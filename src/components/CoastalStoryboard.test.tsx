import {afterEach, expect, it, vi} from 'vitest';
import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import App from '../App';
import {boardReturn, COASTAL_BOARD_LIMIT, loadBoard, readCoastalBoard, saveNewCoastalBoard, serializeCoastalBoard} from '../data/namedBoards';
import type {NamedBoard} from '../data/namedBoards';
import {focusWindow, isTownShot, isTownStill} from '../data/coastalShot';
import {CoastalBoardImport} from './CoastalBoardImport';
import {STUDIO_DRAFT_STORAGE_KEY} from '../utils/studioDraftStorage';

const prefix = 'raven.studio.named-board.v1.';
const still = 'data:image/webp;base64,UklGRj4AAABXRUJQVlA4IDIAAADwAgCdASogABIAPm00lkekIyIhKAgAgA2JZQAARXDkAAD+8dwP//jeP8l39u+ygAAAAA==';
function fixture(): NamedBoard {
  return {version:1,id:'draft-A',name:'Sunlit quay',source:{kind:'alley',piece:'piece-Q'},scenes:[{
    id:'quay-shot',sceneNumber:1,title:'Harbour roof',prompt:'Wait for the light',duration:5,
    camera:'static-tripod',transition:'cut',thumbnail:still,town:{version:1,camera:'roof',buildings:[
      {cell:4,height:2,colors:['#d5d9c6','#a9b4a2','#708a83'],anchor:[420,330]},
      {cell:0,height:1,colors:['#e2b49d','#b99282','#876d70'],anchor:null},
    ]},
  }]};
}

afterEach(() => { cleanup(); localStorage.clear(); history.replaceState(null,'','/'); vi.restoreAllMocks(); });

it('validates camera data, locations, anchors and bounded raster headers before reopening', () => {
  const board = fixture(), shot = board.scenes[0].town!;
  expect(isTownStill(still)).toBe(true);
  expect(isTownStill('data:image/png;base64,'+btoa('<svg/>'))).toBe(false);
  expect(isTownStill('https://outside.invalid/town.webp')).toBe(false);
  expect(isTownStill('data:image/webp;base64,'+btoa(atob(still.split(',')[1]).slice(0,26)+'\xff\x3f\xff\x3f'))).toBe(false);
  for (const camera of ['square','quay','roof']) expect(isTownShot({...shot,camera})).toBe(true);
  for (const bad of [
    {...shot,camera:'other'}, {...shot,camera:['quay']}, {...shot,version:0}, {...shot,focus:0}, {...shot,focus:99},
    {...shot,buildings:[shot.buildings[0],shot.buildings[0]]}, {...shot,buildings:[]},
    ...[{height:3},{cell:15},{cell:14},{colors:['red','blue','green']},{anchor:[-1,500]}].map(patch =>
      ({...shot,buildings:[{...shot.buildings[0],...patch}]})),
  ]) expect(isTownShot(bad)).toBe(false);
  expect(focusWindow([1000,0],640,360)).toEqual({left:320,top:0,width:320,height:180});
  const encoded = serializeCoastalBoard(board,board.scenes);
  if (!encoded.ok) throw new Error('fixture did not encode');
  const file = encoded.json;
  expect(readCoastalBoard(file.replace('"static-tripod"', '["static-tripod"]'))).toBeNull();
  expect(readCoastalBoard(file.replace('"cut"', '["cut"]'))).toBeNull();
  expect(readCoastalBoard(file)).toEqual(board);
  expect(readCoastalBoard(file.replace('quay-shot','../secret'))).toBeNull();
  expect(readCoastalBoard(file.replace('"thumbnail"', '"payload":1,"thumbnail"'))).toBeNull();
  expect(readCoastalBoard(file.replace('"raven-coastal-board"', '"unknown-format"'))).toBeNull();
  expect(readCoastalBoard(file.replace(still,'data:text/html,123'))).toBeNull();
  expect(readCoastalBoard(' '.repeat(COASTAL_BOARD_LIMIT+1))).toBeNull();
  expect(boardReturn({kind:'alley',piece:null},'ar')).toBe('../raven/late-night/ink-alley.html?lang=ar');
});

it('reframes and saves the named shot while leaving other boards and the main Studio project intact', () => {
  const board = fixture(), original = JSON.stringify(board);
  localStorage.setItem(prefix+board.id, original);
  const other = JSON.stringify({...board,id:'draft-B',name:'Earlier cut'});
  localStorage.setItem(prefix+'draft-B',other);
  localStorage.setItem(STUDIO_DRAFT_STORAGE_KEY,'historical settings untouched');
  history.replaceState(null,'','/?nightBoard=draft-A&lang=en');
  const screenA = render(<App/>);
  expect(screen.getByRole('img',{name:'Harbour roof'})).toHaveAttribute('src',still);
  const framing = screen.getByLabelText('Shot framing');
  fireEvent.change(framing,{target:{value:'4'}});
  fireEvent.change(screenA.container.querySelector('[data-town-duration]')!,{target:{value:'8'}});
  fireEvent.change(screen.getByLabelText('Shot direction 1'),{target:{value:'Hold on the second storey'}});
  fireEvent.click(screen.getByRole('button',{name:'Save draft edits'}));
  expect(screen.getByRole('button',{name:'Save draft edits'})).toBeDisabled();
  const edited = loadBoard(board.id)!.board.scenes[0];
  expect(edited.town).toEqual({...board.scenes[0].town,focus:4});
  expect(edited.prompt).toBe('Hold on the second storey'); expect(edited.duration).toBe(8);
  expect(localStorage.getItem(prefix+'draft-B')).toBe(other);
  expect(localStorage.getItem(STUDIO_DRAFT_STORAGE_KEY)).toBe('historical settings untouched');
  screenA.unmount();
  render(<App/>);
  expect(screen.getByLabelText('Shot framing')).toHaveValue('4');
  expect(screen.getByRole('link',{name:'Return to my scene'})).toHaveAttribute('href','../raven/late-night/ink-alley.html?piece=piece-Q&lang=en');
});

it('previews a file, cancels without writing, and opens a confirmed new independent draft', async () => {
  const board = fixture(), original = JSON.stringify(board);
  localStorage.setItem(prefix+board.id,original);
  const onCreated=vi.fn();
  render(<CoastalBoardImport isAr={false} onCreated={onCreated}/>);
  const field = screen.getByLabelText('Choose a scene file (JSON)');
  fireEvent.click(screen.getByText('Open a coastal scene file'));
  const encoded=serializeCoastalBoard(board,board.scenes);
  if (!encoded.ok) throw new Error('fixture did not encode');
  const file=new File([encoded.json],'board.json',{type:'application/json'});
  fireEvent.change(field,{target:{files:[file]}});
  const create=await screen.findByRole('button',{name:'Add a separate draft'});
  expect(create).toHaveFocus(); expect(localStorage.length).toBe(1);
  fireEvent.click(screen.getByRole('button',{name:'Cancel'}));
  expect(localStorage.length).toBe(1);
  fireEvent.change(field,{target:{files:[file]}});
  fireEvent.click(await screen.findByRole('button',{name:'Add a separate draft'}));
  const link=await screen.findByRole('link',{name:'Open the copy in a new tab'});
  const id = new URL((link as HTMLAnchorElement).href).searchParams.get('nightBoard');
  expect(id).not.toBe(board.id); expect(loadBoard(id)?.board.scenes).toEqual(board.scenes);
  expect(localStorage.getItem(prefix+board.id)).toBe(original); expect(onCreated).toHaveBeenCalledOnce();
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('quota');});
  expect(saveNewCoastalBoard(board)).toBeNull(); expect(localStorage.length).toBe(2);
});

it('applies the reader rules and four MiB byte limit before offering JSON for download', () => {
  const board = fixture();
  const extraScene = {...board.scenes[0], title:'x'.repeat(501)};
  expect(serializeCoastalBoard(board,[extraScene])).toEqual({ok:false,reason:'invalid'});
  const unicodeTitle = 'ع'.repeat(COASTAL_BOARD_LIMIT / 2);
  expect(serializeCoastalBoard(board,[{...board.scenes[0],title:unicodeTitle}])).toEqual({ok:false,reason:'size'});
});

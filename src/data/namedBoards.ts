import type {StoryboardScene} from '../types';
import {isTownShot,isTownStill} from './coastalShot';

const prefix='raven.studio.named-board.v1.';
const idOK=(x:unknown):x is string=>typeof x==='string' && /^[a-zA-Z0-9-]{1,90}$/.test(x);
const text=(x:unknown,size:number)=>typeof x==='string' && x.length<=size;
const shot=(x:unknown)=>typeof x==='string'&&['exterior','hand','envelope','lamp'].includes(x);
const camera=['drone-aerial','dolly-zoom','fpv-orbit','pan-right','pan-left','tilt-up','tilt-down','static-tripod'];
type Source={kind:'alley',piece:string|null}|{kind:'director',piece:string}|{kind:'cut',route:string,shots:string[]}|{kind:'manga',activity:'ink-page'|'ink-courier',piece:string};
export type NamedBoard={version:1,id:string,name:string,scenes:StoryboardScene[],source:Source};
export type StoredBoard={board:NamedBoard,raw:string};
type Dict=Record<string,unknown>;
const object=(x:unknown):x is Dict=>Boolean(x)&&typeof x==='object'&&!Array.isArray(x);
function thumbnail(x:unknown,source:Dict):boolean {
  if (source.kind==='alley' && typeof x==='string' && x.startsWith('data:')) return isTownStill(x);
  return typeof x==='string'&&(
    /^\.\.\/raven\/after-show\/assets\/(exterior|hand|envelope|lamp)\.webp$/.test(x) ||
    (source.kind==='manga' && (source.activity==='ink-page'
      ? /^\.\.\/raven\/late-night\/ink\/art\/panel-(window|type|press|drying)\.webp$/.test(x)
      : /^\.\.\/raven\/late-night\/ink\/art\/courier\/print-(departure|letter|crossing|arrival|shelter)\.webp$/.test(x))) ||
    /^(?:\.\/|\/)?visual-lab\/assets\/(01-manor|02-archive|03-desk|04-corridor)\.webp$/.test(x) ||
    (x.length<512000 && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(x))
  );
}
function valid(x:unknown,id:string):x is NamedBoard {
  if(!object(x)||x.version!==1||x.id!==id||!text(x.name,70)||!(x.name as string).trim()||!object(x.source)||!Array.isArray(x.scenes)||x.scenes.length>80)return false;
  const s=x.source,sourceOK=(s.kind==='manga'&&(s.activity==='ink-page'||s.activity==='ink-courier')&&idOK(s.piece))||
    (s.kind==='director'&&idOK(s.piece)) || (s.kind==='alley'&&(s.piece===null||idOK(s.piece)))||(s.kind==='cut'&&['edit','free','duo','daily','custom','brief'].includes(String(s.route))&&Array.isArray(s.shots)&&s.shots.length>0&&s.shots.length<=4&&s.shots.every(shot));
  return sourceOK&&x.scenes.every((v,i)=>object(v)&&idOK(v.id)&&v.sceneNumber===i+1&&text(v.title,500)&&text(v.prompt,8000)&&Number.isInteger(v.duration)&&Number(v.duration)>0&&Number(v.duration)<=120&&camera.includes(String(v.camera))&&['cut','fade','dissolve','whip-pan'].includes(String(v.transition))&&thumbnail(v.thumbnail,s) &&
    (v.town===undefined || (s.kind==='alley' && isTownShot(v.town) && typeof v.thumbnail==='string' && v.thumbnail.startsWith('data:image/'))));
}
export function loadBoard(id:string|null):StoredBoard|null {
  if(!idOK(id))return null;
  try{const raw=localStorage.getItem(prefix+id);if(!raw)return null;const parsed:unknown=JSON.parse(raw);return valid(parsed,id)?{board:parsed,raw}:null;}catch{return null;}
}
export function boardList():{id:string,name:string}[] {
  try{return Object.keys(localStorage).filter(k=>k.startsWith(prefix)).flatMap(k=>{const found=loadBoard(k.slice(prefix.length));return found?[{id:found.board.id,name:found.board.name}]:[];});}catch{return [];}
}
export function saveBoard(previous:StoredBoard,scenes:StoryboardScene[]):StoredBoard|null {
  const board={...previous.board,scenes};
  try{if(!valid(board,board.id)||localStorage.getItem(prefix+board.id)!==previous.raw)return null;
    const raw=JSON.stringify(board);localStorage.setItem(prefix+board.id,raw);
    return localStorage.getItem(prefix+board.id)===raw?{board,raw}:null;
  }catch{return null;}
}
export function boardReturn(source:Source,lang:string):string {
  if(source.kind==='alley')return '../raven/late-night/ink-alley.html?'+new URLSearchParams(source.piece ? {piece:source.piece,lang} : {lang});
  if(source.kind==='manga')return '../raven/late-night/'+source.activity+'.html?'+new URLSearchParams({piece:source.piece,lang});
  return source.kind==='director'?'../raven/late-night/director-sentence.html?'+new URLSearchParams({piece:source.piece,lang}):
    '../raven/after-show/?'+new URLSearchParams({activity:source.route,lang});
}

export const COASTAL_BOARD_LIMIT = 4 * 1024 * 1024;

export function serializeCoastalBoard(board: NamedBoard, scenes: StoryboardScene[]): string {
  return JSON.stringify({format:'raven-coastal-board', version:1, board:{...board, scenes}});
}

// File imports materialize only the recognized fields. Neither origin IDs nor optional
// media paths from other Studio formats are used to mutate an existing project.
export function readCoastalBoard(raw: string): NamedBoard | null {
  if (!raw || raw.length > COASTAL_BOARD_LIMIT || new Blob([raw]).size > COASTAL_BOARD_LIMIT) return null;
  try {
    const packet: unknown = JSON.parse(raw);
    if (!object(packet) || packet.format !== 'raven-coastal-board' || packet.version !== 1 ||
        Object.keys(packet).length !== 3 || !object(packet.board)) return null;
    const b = packet.board;
    if (!idOK(b.id) || !valid(b, b.id) || b.source.kind !== 'alley' ||
        Object.keys(b).length !== 5 || Object.keys(b.source).length !== 2) return null;
    if (new Set(b.scenes.map(scene => scene.id)).size !== b.scenes.length) return null;
    const sceneFields = ['id','sceneNumber','title','prompt','duration','camera','transition','thumbnail','town'];
    if (b.scenes.some(scene => Object.keys(scene).some(key => !sceneFields.includes(key)))) return null;
    return b;
  } catch {
    return null;
  }
}

export function saveNewCoastalBoard(input: NamedBoard): StoredBoard | null {
  try {
    const id = globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    const board = {...input, id};
    if (!valid(board, id) || board.source.kind !== 'alley' || localStorage.getItem(prefix + id) !== null) return null;
    const raw = JSON.stringify(board);
    localStorage.setItem(prefix + id, raw);
    return localStorage.getItem(prefix + id) === raw ? {board, raw} : null;
  } catch {
    return null;
  }
}

import { render, screen, fireEvent, waitFor, within, createEvent } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StudioPreview } from './StudioPreview';
import { RavenSceneLibrary } from './RavenSceneLibrary';
import { RAVEN_PROJECTS, RAVEN_SCENES } from '../data/ravenAssets';
import { createSessionProject, readSessionDraft, serializeSessionDraft } from '../utils/sessionDraftFile';

afterEach(() => vi.restoreAllMocks());

describe('Studio player, library and portable session settings', () => {
  it('uses the focused player shortcuts and leaves other controls and modified keys alone', () => {
    const {container} = render(<StudioPreview isAr={false} project={RAVEN_PROJECTS[0]} cue={null} onSelectProject={vi.fn()} />);
    const player = screen.getByRole('region', {name: 'Project player'});
    const video = container.querySelector('video')!;
    Object.defineProperties(video, { duration: {value: 24}, readyState: {value: 4} });
    const play = vi.spyOn(video,'play').mockResolvedValue();
    video.currentTime = 22;
    fireEvent.keyDown(player,{key:'ArrowRight'}); expect(video.currentTime).toBe(24);
    fireEvent.keyDown(player,{key:'ArrowLeft'}); expect(video.currentTime).toBe(19);
    fireEvent.keyDown(player,{key:'ArrowLeft',altKey:true}); expect(video.currentTime).toBe(19);
    fireEvent.keyDown(player,{key:' '}); expect(play).toHaveBeenCalledTimes(1);
    const child = within(player).getByRole('button',{name:'Enable film sound'});
    const event = createEvent.keyDown(child, {key:' ',cancelable:true});
    fireEvent(child,event);
    expect(event.defaultPrevented).toBe(false); expect(play).toHaveBeenCalledTimes(1);
  });

  it('offers rain captions only for the two reviewed Studio files', () => {
    const [landscape, portrait] = RAVEN_PROJECTS;
    const preview = (project: typeof landscape) => (
      <StudioPreview project={project} isAr={false} cue={null} onSelectProject={vi.fn()} />
    );
    const { rerender } = render(preview(landscape));
    expect(screen.getByLabelText('Sound captions')).toHaveValue('en');
    rerender(preview(portrait));
    expect(screen.getByLabelText('Sound captions')).toHaveValue('en');
    for (const project of [
      { ...portrait, id: 'future-film' },
      { ...landscape, videoUrl: '/other-film.mp4' },
      { ...landscape, videoUrl: portrait.videoUrl },
      { ...landscape, videoUrl: undefined },
    ]) {
      rerender(preview(project));
      expect(screen.queryByLabelText('Sound captions')).toBeNull();
    }
  });

  it('intersects lighting, setting and framing; reports clipboard denial and copies the visible Arabic text when allowed', async () => {
    const writeText = vi.fn().mockRejectedValueOnce(new Error('clipboard unavailable')).mockResolvedValueOnce(undefined);
    const descriptor = Object.getOwnPropertyDescriptor(navigator,'clipboard');
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText}});
    try {
      render(<RavenSceneLibrary isAr search="" onSearch={vi.fn()} onUseScene={vi.fn()}/>);
      fireEvent.change(screen.getByLabelText('المكان'), {target:{value:'interior'}});
      fireEvent.change(screen.getByLabelText('الكادر'), {target:{value:'close'}});
      expect(screen.getAllByRole('article')).toHaveLength(1);
      const copy = screen.getByRole('button',{name:'نسخ وصف اللقطة'});
      fireEvent.click(copy);
      await screen.findByText(/تعذّر النسخ/);
      fireEvent.click(copy);
      await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('تم النسخ.'));
      expect(writeText).toHaveBeenLastCalledWith(RAVEN_SCENES[2].description);
      fireEvent.change(screen.getByLabelText('الإضاءة'), {target:{value:'cool'}});
      expect(screen.queryByRole('article')).toBeNull();
      fireEvent.click(screen.getByRole('button',{name:'عرض جميع المشاهد'}));
      expect(screen.getAllByRole('article')).toHaveLength(4);
    } finally {
      if (descriptor) Object.defineProperty(navigator,'clipboard',descriptor);
      else Reflect.deleteProperty(navigator,'clipboard');
    }
  });

  it('round trips settings into an independent project, rejects oversized files, foreign paths and invalid values', () => {
    const draft = createSessionProject({promptText:'نص المشروع',negativePrompt:'',aspectRatio:'9:16',duration:8,cameraMotion:'pan-left',cameraSpeed:6,activeModel:'raven'},RAVEN_SCENES[2].preview);
    const json = serializeSessionDraft(draft);
    const copy = readSessionDraft(json)!;
    expect(copy.id).not.toBe(draft.id); expect(copy.camera).toEqual(draft.camera);
    expect(copy.promptText).toBe(draft.promptText); expect(copy.thumbnailUrl).toBe(draft.thumbnailUrl);
    expect(copy.videoUrl).toBeUndefined();
    for (const override of [{asset:'https://example.invalid/external.png'}, {schema:'other'}, {cameraSpeed:99}]) {
      expect(readSessionDraft(JSON.stringify({...JSON.parse(json),...override}))).toBeNull();
    }
    expect(readSessionDraft('x'.repeat(257*1024))).toBeNull();
  });
});

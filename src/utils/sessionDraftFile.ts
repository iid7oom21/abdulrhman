import type { VideoProject } from '../types';
import { RAVEN_PROJECTS, RAVEN_SCENES } from '../data/ravenAssets';
import {
  VALID_ASPECT_RATIOS, VALID_CAMERA_MOTIONS, VALID_DURATIONS, VALID_MODELS,
  type StudioSettingsDraft,
} from './studioDraftStorage';

export const SESSION_FILE_LIMIT = 256 * 1024;
const schema = 'raven.studio.session-draft';
const thumbnails = new Map([
  ...RAVEN_PROJECTS.map(({id, thumbnailUrl}) => [id, thumbnailUrl] as const),
  ...RAVEN_SCENES.map(({id, preview}) => [id, preview] as const),
]);

export function createSessionProject(draft: StudioSettingsDraft, thumbnailUrl: string): VideoProject {
  return {
    id: 'proj-' + Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(36)).join('-'),
    title: draft.promptText.slice(0, 42) + (draft.promptText.length > 42 ? '...' : ''),
    promptText: draft.promptText, negativePrompt: draft.negativePrompt || undefined,
    model: draft.activeModel, aspectRatio: draft.aspectRatio, duration: draft.duration,
    camera: { motion: draft.cameraMotion, speed: draft.cameraSpeed, lens: '35mm Street', fps: 24, smoothness: 92 },
    keyframes: [], thumbnailUrl, status: 'idle', progress: 0,
    createdAt: new Date().toISOString(), musicMood: 'Cinematic Noir',
  };
}

export function serializeSessionDraft(project: VideoProject): string {
  const asset = [...thumbnails].find(([,url]) => url === project.thumbnailUrl)?.[0];
  if (project.status !== 'idle' || !asset) throw new Error('unknown draft or image');
  return JSON.stringify({
    schema, version: 1, asset,
    promptText: project.promptText, negativePrompt: project.negativePrompt ?? '',
    cameraMotion: project.camera.motion, cameraSpeed: project.camera.speed,
    duration: project.duration, aspectRatio: project.aspectRatio, activeModel: project.model,
  }, null, 2);
}

export function readSessionDraft(raw: string): VideoProject | null {
  if (raw.length > SESSION_FILE_LIMIT) return null;
  try {
    const d = JSON.parse(raw);
    if (!d || d.schema !== schema || d.version !== 1 || !thumbnails.has(d.asset) ||
        typeof d.promptText !== 'string' || !d.promptText.trim() || d.promptText.length > 20000 ||
        typeof d.negativePrompt !== 'string' || d.negativePrompt.length > 20000 ||
        !VALID_MODELS.includes(d.activeModel) || !VALID_ASPECT_RATIOS.includes(d.aspectRatio) ||
        !VALID_CAMERA_MOTIONS.includes(d.cameraMotion) || !VALID_DURATIONS.includes(d.duration) ||
        !Number.isInteger(d.cameraSpeed) || d.cameraSpeed < 1 || d.cameraSpeed > 10) return null;
    return createSessionProject(d, thumbnails.get(d.asset)!);
  } catch {
    return null;
  }
}

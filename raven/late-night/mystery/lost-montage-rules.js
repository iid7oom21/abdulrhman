// المونتاج المفقود — rules: a continuous take is cut into frames; continuity cues fix the order.
import {rng, shuffle} from './kit.js';

const COUNTS = [4, 5, 6];

// Each frame: step index, cup 0..3 (left to right, 3 = removed), lamp on?, gaze -1 left, 0 camera, 1 right, light 0..2.
export function create(level, seed) {
  const n = COUNTS[level] ?? 6;
  const r = rng((seed ^ Math.imul(level + 53, 0x165667B1)) >>> 0);
  const frames = [];
  let cup = 0, lamp = false, gaze = -1, light = 0;
  for (let i = 0; i < n; i++) {
    if (i > 0) {
      const moves = [];
      if (cup < 3) moves.push('cup');
      if (!lamp && level >= 1) moves.push('lamp');
      if (level >= 2 && gaze < 1) moves.push('gaze');
      if (level >= 1 && light < 2) moves.push('light');
      // Guarantee progress: pick a change; if none possible, advance light beyond.
      const pick = moves.length ? moves[Math.floor(r() * moves.length)] : 'light';
      if (pick === 'cup') cup++;
      else if (pick === 'lamp') lamp = true;
      else if (pick === 'gaze') gaze++;
      else light = Math.min(3, light + 1);
    }
    frames.push({id: i, cup, lamp, gaze, light});
  }
  let start = shuffle(r, frames.map(f => f.id));
  if (start.every((id, i) => id === i)) start = [...start.slice(1), start[0]];
  return {n, frames, start, level};
}

export const fresh = puzzle => ({order: puzzle.start.slice(), selected: null, tries: 0, locked: []});
export function valid(game, puzzle) {
  return Boolean(game && Array.isArray(game.order) && game.order.length === puzzle.n && new Set(game.order).size === puzzle.n
    && game.order.every(id => Number.isInteger(id) && id >= 0 && id < puzzle.n) && Array.isArray(game.locked));
}
export const isSolved = order => order.every((id, i) => id === i);

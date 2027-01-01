// غرفة الصدى — rules: stereo cues from a listener to a hidden sound source.
import {rng, randInt} from './kit.js';

const SIZES = [5, 6, 7];
export const ATTEMPTS = [5, 4, 4];

export function create(level, seed) {
  const size = SIZES[level] ?? 7;
  const r = rng((seed ^ Math.imul(level + 11, 0x85EBCA6B)) >>> 0);
  const listener = {x: Math.floor(size / 2), y: size - 1};
  // Extra listening posts on higher levels let the player triangulate.
  const posts = [listener];
  if (level >= 1) posts.push({x: 0, y: Math.floor(size / 2)});
  if (level >= 2) posts.push({x: size - 1, y: Math.floor(size / 2)});
  let source;
  do { source = {x: randInt(r, size), y: randInt(r, size - 1)}; }
  while (posts.some(p => p.x === source.x && p.y === source.y));
  return {size, listener, posts, source, attempts: ATTEMPTS[level] ?? 4};
}

// Pan -1 (left) .. 1 (right); loudness 0..1; distance in cells.
export function cue(from, source, size) {
  const dx = source.x - from.x, dy = source.y - from.y;
  const dist = Math.hypot(dx, dy);
  const pan = dist === 0 ? 0 : dx / dist;
  const loud = Math.max(0.08, 1 - dist / (size * 1.35));
  return {pan, loud, dist};
}

export const fresh = () => ({post: 0, guess: null, tries: 0, heard: [], visual: false, revealed: false});
export function valid(game, puzzle) {
  if (!game || typeof game !== 'object') return false;
  if (!Number.isInteger(game.post) || game.post < 0 || game.post >= puzzle.posts.length) return false;
  if (game.guess !== null && !(Number.isInteger(game.guess) && game.guess >= 0 && game.guess < puzzle.size * puzzle.size)) return false;
  return Number.isInteger(game.tries) && game.tries >= 0 && Array.isArray(game.heard);
}

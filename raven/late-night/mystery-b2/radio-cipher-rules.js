// شفرة المذياع / Radio Cipher — puzzle rules (no DOM).
import {rng, randInt, shuffle} from './kit.js';

export const DIAL_MIN = 880, DIAL_MAX = 1080; // tenths of a unit, shown as 88.0 … 108.0
export const GRID = 6;
// Each level: signals to find, lock tolerance (tenths), decoy present, noise floor.
export const LEVEL_SPEC = [
  {signals: 2, tol: 4, decoy: false, noise: 0.08},
  {signals: 3, tol: 3, decoy: false, noise: 0.16},
  {signals: 3, tol: 2, decoy: true, noise: 0.24},
];

export function create(level, seed) {
  const spec = LEVEL_SPEC[level];
  const r = rng((seed ^ Math.imul(level + 1, 0x9e3779b1)) >>> 0);
  for (let attempt = 0; attempt < 500; attempt++) {
    const count = spec.signals + (spec.decoy ? 1 : 0);
    const freqs = [];
    let guard = 0;
    while (freqs.length < count && guard++ < 500) {
      const f = DIAL_MIN + 15 + randInt(r, DIAL_MAX - DIAL_MIN - 30);
      if (freqs.every(x => Math.abs(x - f) >= 28)) freqs.push(f);
    }
    if (freqs.length < count) continue;
    freqs.sort((a, b) => a - b);
    const col = 1 + randInt(r, GRID), row = 1 + randInt(r, GRID);
    const values = [col, row];
    if (spec.signals === 3) values.push((col + row) % 7);
    const order = shuffle(r, values.map((_, i) => i));
    const signals = freqs.map((f, i) => ({freq: f, pulses: 0, value: 0, decoy: false}));
    order.forEach((role, i) => { signals[i].pulses = role + 1; signals[i].value = values[role]; });
    if (spec.decoy) {
      const d = signals[spec.signals];
      d.decoy = true;
      d.pulses = 1 + randInt(r, 3);
      let v = randInt(r, 7);
      if (d.pulses === 3 && v === (col + row) % 7) v = (v + 1) % 7;
      if (d.pulses < 3 && v === 0) v = 1 + randInt(r, 6);
      if (d.pulses < 3 && v === values[d.pulses - 1]) v = (v % 6) + 1;
      d.value = v;
    }
    const puzzle = {level, signals: shuffle(r, signals), target: {col, row}, tol: spec.tol, noise: spec.noise, decoy: spec.decoy};
    if (solutions(puzzle).length === 1) return puzzle;
  }
  throw new Error('radio generation failed');
}

// All coordinates consistent with the genuine signals.
export function solutions(puzzle, captured = puzzle.signals) {
  const real = captured.filter(s => !s.decoy);
  const out = [];
  for (let col = 1; col <= GRID; col++) for (let row = 1; row <= GRID; row++) {
    const ok = real.every(s => s.pulses === 1 ? s.value === col : s.pulses === 2 ? s.value === row : (col + row) % 7 === s.value);
    if (ok && real.length) out.push({col, row});
  }
  return out;
}

export const fresh = () => ({dial: DIAL_MIN, captured: [], marks: [], pick: null, log: []});

export function valid(game, puzzle) {
  if (!game || typeof game !== 'object') return false;
  const inDial = n => Number.isInteger(n) && n >= DIAL_MIN && n <= DIAL_MAX;
  if (!inDial(game.dial)) return false;
  if (!Array.isArray(game.captured) || !game.captured.every(i => Number.isInteger(i) && i >= 0 && i < puzzle.signals.length)) return false;
  if (new Set(game.captured).size !== game.captured.length) return false;
  if (!Array.isArray(game.marks) || !game.marks.every(inDial)) return false;
  if (game.pick !== null && !(game.pick && Number.isInteger(game.pick.col) && Number.isInteger(game.pick.row))) return false;
  return true;
}

export function nearest(puzzle, dial) {
  let best = -1, dist = Infinity;
  puzzle.signals.forEach((s, i) => { const d = Math.abs(s.freq - dial); if (d < dist) { dist = d; best = i; } });
  return {index: best, dist};
}

// Signal strength 0..1 at a dial position, with deterministic static.
export function strength(puzzle, dial) {
  let s = puzzle.noise * (0.5 + 0.5 * Math.sin(dial * 1.7) * Math.cos(dial * 0.37));
  for (const sig of puzzle.signals) {
    const d = (dial - sig.freq) / (puzzle.tol * 2.2);
    s = Math.max(s, Math.exp(-d * d));
  }
  return Math.min(1, s);
}

export const fmtFreq = v => (v / 10).toFixed(1);

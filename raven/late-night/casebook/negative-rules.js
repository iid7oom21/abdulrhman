// نيغاتيف / Negative: rules and seeded generator.
// A short word is drawn on a pixel grid, then its lit pixels are split across film layers.
// Each layer is printed as a negative or a positive and shifted. Invert and align the layers
// so the word becomes readable again.
import {rng, randInt, shuffle} from './kit.js';

export const W = 40, H = 18;
export const WORDS = [
  ['دليل', 'CLUE'], ['شاهد', 'PROOF'], ['مفتاح', 'KEY'], ['أثر', 'TRACE'], ['ختم', 'SEAL'], ['سر', 'SECRET'], ['ظل', 'SHADOW'],
];
const GLYPHS = {
  A: ['01110','10001','10001','11111','10001','10001','10001'], C: ['01111','10000','10000','10000','10000','10000','01111'],
  D: ['11110','10001','10001','10001','10001','10001','11110'], E: ['11111','10000','10000','11110','10000','10000','11111'],
  F: ['11111','10000','10000','11110','10000','10000','10000'], H: ['10001','10001','10001','11111','10001','10001','10001'],
  K: ['10001','10010','10100','11000','10100','10010','10001'], L: ['10000','10000','10000','10000','10000','10000','11111'],
  O: ['01110','10001','10001','10001','10001','10001','01110'], P: ['11110','10001','10001','11110','10000','10000','10000'],
  R: ['11110','10001','10001','11110','10100','10010','10001'], S: ['01111','10000','10000','01110','00001','00001','11110'],
  T: ['11111','00100','00100','00100','00100','00100','00100'], U: ['10001','10001','10001','10001','10001','10001','01110'],
  W: ['10001','10001','10001','10101','10101','11011','10001'], Y: ['10001','10001','01010','00100','00100','00100','00100'],
};
// Arabic words as hand-set pixel masks (rows top to bottom).
const ARABIC = {
  'دليل': ['0000000000000000','0000000100000010','0000000100000010','0000011000000010','0000100000000010','0001111101000010','0000000001000010','0000000000000000'],
  'شاهد': ['000000000000000000','000000000010000010','000101010010000010','000101010010000110','000111110010001000','000000000010011110','000000100000000000','000000000000000000'],
  'مفتاح': ['0000000000000000000','0000000000000000010','0000010001000000010','0000010010100000010','0001111011100111110','0001000010000000000','0001111100000000000','0000000000000000000'],
  'أثر': ['0000000000','0000000010','0001000110','0001001000','0001110000','0000000000','0000100000','0000000000'],
  'ختم': ['000000000000','000000000000','000010000000','000000001110','000001111001','000010000001','000011111110','000000000000'],
  'سر': ['00000000','00000000','00000010','00001010','00010010','00010000','00100000','00000000'],
  'ظل': ['000000000','000000010','000010010','000010010','000010010','000011110','000000000','000100000'],
};

export function maskFor(wordIndex, lang) {
  const [ar, en] = WORDS[wordIndex];
  if (lang === 'en') {
    const letters = en.split('');
    const width = letters.length * 6 - 1;
    const left = Math.floor((W - width) / 2), top = Math.floor((H - 7) / 2);
    const mask = new Uint8Array(W * H);
    letters.forEach((ch, i) => GLYPHS[ch].forEach((row, y) => row.split('').forEach((bit, x) => {
      if (bit === '1') mask[(top + y) * W + left + i * 6 + x] = 1;
    })));
    return mask;
  }
  const rows = ARABIC[ar];
  const width = rows[0].length, left = Math.floor((W - width) / 2), top = Math.floor((H - rows.length) / 2);
  const mask = new Uint8Array(W * H);
  rows.forEach((row, y) => row.split('').forEach((bit, x) => { if (bit === '1') mask[(top + y) * W + left + x] = 1; }));
  return mask;
}

export const LIMIT = 4;

export function create(level, seed) {
  const r = rng((seed ^ Math.imul(level + 11, 0x27D4EB2F)) >>> 0);
  const layers = 2 + (level >= 1 ? 1 : 0);
  const word = randInt(r, WORDS.length);
  // Split by vertical bands with ragged edges so no single layer shows the word.
  const pattern = shuffle(r, Array.from({length: layers}, (_, i) => i));
  const width = 3 - Math.min(level, 1);
  const offset = randInt(r, layers);
  const band = [];
  for (let x = 0; x < W; x++) band.push(pattern[(Math.floor(x / width) + offset) % layers]);
  const start = [];
  for (let k = 0; k < layers; k++) {
    let dx = 0, dy = 0;
    while (dx === 0 && dy === 0 && !(level === 0 && k === 0 && false)) { dx = randInt(r, 2 * LIMIT + 1) - LIMIT; dy = level === 0 ? 0 : randInt(r, 5) - 2; }
    start.push({dx, dy, neg: r() < 0.6});
  }
  if (start.every(s => !s.neg)) start[randInt(r, layers)].neg = true;
  return {level, layers, word, band, start, twoD: level >= 1};
}

export function fresh(puzzle) {
  return {layers: puzzle.start.map(s => ({...s})), active: 0, moves: 0, solved: false};
}
export function valid(game, puzzle) {
  return !!game && Array.isArray(game.layers) && game.layers.length === puzzle.layers
    && game.layers.every(s => s && Number.isInteger(s.dx) && Math.abs(s.dx) <= LIMIT && Number.isInteger(s.dy) && Math.abs(s.dy) <= LIMIT && typeof s.neg === 'boolean')
    && Number.isInteger(game.active) && game.active >= 0 && game.active < puzzle.layers && typeof game.solved === 'boolean';
}

// Composite brightness per cell: a positive layer lights its pixels, a negative lights its background.
export function compose(puzzle, layers, lang) {
  const masks = Array.from({length: puzzle.layers}, () => new Uint8Array(W * H));
  const word = maskFor(puzzle.word, lang);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (word[y * W + x]) masks[puzzle.band[x]][y * W + x] = 1;
  const out = new Float32Array(W * H);
  layers.forEach((s, k) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const sx = x - s.dx, sy = y - s.dy;
      const ink = sx >= 0 && sx < W && sy >= 0 && sy < H ? masks[k][sy * W + sx] : 0;
      out[y * W + x] += s.neg ? 1 - ink : ink;
    }
  });
  return out;
}

export const aligned = (puzzle, game) => game.layers.every(s => s.dx === 0 && s.dy === 0 && !s.neg);

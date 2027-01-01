// الرسالة المحترقة / The Burnt Letter — rules (no DOM).
// Arabic is read right to left: column 0 is the rightmost letter of each row.
import {rng, randInt, shuffle} from './kit.js';

export const LEXICON = ['باب','بحر','برج','برد','برق','تمر','جبل','جسر','حبر','حلم','خبر','ختم','دار','درب','درع','رجل','رمز','رمل','ريح','زمن','سعد','سلم','سور','شمس','شمع','صبر','صمت','عطر','عهد','عين','فرح','قلم','قمر','كنز','لحن','ليل','مجد','مقر','ملح','موج','نار','نجم','نهر','نور','وهج','ورق','وعد','طير','يوم','زرع'];

const cache = new Map();
export function squares() {
  if (cache.has('s')) return cache.get('s');
  const out = [];
  for (const a of LEXICON) for (const b of LEXICON) for (const c of LEXICON) {
    const rows = [a, b, c];
    const cols = [0, 1, 2].map(k => rows.map(r => r[k]).join(''));
    if (cols.every(w => LEXICON.includes(w))) out.push({rows, cols});
  }
  cache.set('s', out);
  return out;
}

const LEVELS = [
  {burns: 3, decoys: 1, showCols: true},
  {burns: 5, decoys: 2, showCols: true},
  {burns: 6, decoys: 3, showCols: false},
];

const key = cells => cells.map(c => c ?? '_').join('');

// Count solutions (assignments of fragments to burnt cells, each fragment once) consistent with rows/columns being words.
export function countSolutions(puzzle, limit = 2) {
  const burnt = [];
  puzzle.given.forEach((row, r) => row.forEach((ch, c) => { if (ch === null) burnt.push([r, c]); }));
  const frags = puzzle.fragments;
  const used = new Array(frags.length).fill(false);
  const grid = puzzle.given.map(r => r.slice());
  let count = 0;
  const seen = new Set();
  const rowOk = r => LEXICON.includes(grid[r].join(''));
  const colOk = c => LEXICON.includes(grid.map(r => r[c]).join(''));
  function rec(i) {
    if (count >= limit) return;
    if (i === burnt.length) {
      if ([0, 1, 2].every(rowOk) && [0, 1, 2].every(colOk)) {
        const k = grid.map(r => r.join('')).join('|');
        if (!seen.has(k)) { seen.add(k); count++; }
      }
      return;
    }
    const [r, c] = burnt[i];
    const tried = new Set();
    for (let f = 0; f < frags.length; f++) {
      if (used[f] || tried.has(frags[f])) continue;
      tried.add(frags[f]);
      used[f] = true; grid[r][c] = frags[f];
      const rDone = grid[r].every(Boolean), cDone = grid.every(row => row[c]);
      if ((!rDone || rowOk(r)) && (!cDone || colOk(c))) rec(i + 1);
      used[f] = false; grid[r][c] = null;
      if (count >= limit) return;
    }
  }
  rec(0);
  return count;
}

export function create(level, seed) {
  const spec = LEVELS[level];
  const r = rng((seed ^ Math.imul(level + 7, 0x85ebca6b)) >>> 0);
  const all = squares();
  for (let attempt = 0; attempt < 400; attempt++) {
    const sq = all[randInt(r, all.length)];
    const cells = shuffle(r, [0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, spec.burns);
    const given = sq.rows.map(w => w.split(''));
    const answer = [];
    for (const k of cells) { const rr = Math.floor(k / 3), cc = k % 3; answer.push(given[rr][cc]); given[rr][cc] = null; }
    const letters = [...new Set(LEXICON.join('').split(''))];
    const fragments = answer.slice();
    let guard = 0;
    while (fragments.length < answer.length + spec.decoys && guard++ < 100) {
      const ch = letters[randInt(r, letters.length)];
      fragments.push(ch);
    }
    const puzzle = {level, rows: sq.rows, cols: sq.cols, given, fragments: shuffle(r, fragments), showCols: spec.showCols, answer: sq.rows};
    if (countSolutions(puzzle, 2) === 1) return puzzle;
  }
  throw new Error('letter generation failed');
}

export const fresh = puzzle => ({placed: puzzle.given.flat().map(() => null), selected: null});

export function valid(game, puzzle) {
  if (!game || !Array.isArray(game.placed) || game.placed.length !== 9) return false;
  const total = puzzle.given.flat().filter(c => c === null).length;
  const counts = {};
  for (const f of game.placed) if (f !== null) {
    if (!Number.isInteger(f) || f < 0 || f >= puzzle.fragments.length) return false;
    counts[f] = (counts[f] || 0) + 1;
    if (counts[f] > 1) return false;
  }
  if (game.placed.filter(f => f !== null).length > total) return false;
  return game.selected === null || (Number.isInteger(game.selected) && game.selected >= 0 && game.selected < puzzle.fragments.length);
}

export function gridOf(puzzle, game) {
  return puzzle.given.map((row, r) => row.map((ch, c) => ch ?? (game.placed[r * 3 + c] === null ? null : puzzle.fragments[game.placed[r * 3 + c]])));
}

export function check(puzzle, game) {
  const g = gridOf(puzzle, game);
  if (g.some(row => row.some(ch => ch === null))) return {complete: false};
  const rows = g.map(row => row.join(''));
  const cols = [0, 1, 2].map(c => g.map(row => row[c]).join(''));
  const badRows = rows.map((w, i) => LEXICON.includes(w) ? -1 : i).filter(i => i >= 0);
  const badCols = cols.map((w, i) => LEXICON.includes(w) ? -1 : i).filter(i => i >= 0);
  return {complete: true, ok: !badRows.length && !badCols.length, badRows, badCols, rows, cols};
}

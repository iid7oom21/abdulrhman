// القفل ذو الذاكرة — rules. The lock reports feedback for remembered guesses; exactly one report is a lie.
import {rng, randInt} from './kit.js';

export const CONFIG = [
  {len: 3, symbols: 4, clues: 5, pairs: false},
  {len: 4, symbols: 5, clues: 6, pairs: false},
  {len: 4, symbols: 6, clues: 7, pairs: true},
];

export function allCodes(len, symbols) {
  let out = [[]];
  for (let i = 0; i < len; i++) out = out.flatMap(c => Array.from({length: symbols}, (_, s) => [...c, s + 1]));
  return out;
}

export function feedback(guess, code) {
  let exact = 0;
  const gc = {}, cc = {};
  for (let i = 0; i < code.length; i++) {
    if (guess[i] === code[i]) exact++;
    else { gc[guess[i]] = (gc[guess[i]] || 0) + 1; cc[code[i]] = (cc[code[i]] || 0) + 1; }
  }
  let moved = 0;
  for (const k of Object.keys(gc)) moved += Math.min(gc[k], cc[k] || 0);
  return {exact, moved};
}

const same = (a, b) => a.exact === b.exact && a.moved === b.moved;

// Codes consistent with "exactly one shown report is false".
export function candidates(puzzle) {
  return allCodes(puzzle.len, puzzle.symbols).filter(code => {
    let wrong = 0;
    for (const clue of puzzle.clues) {
      const truth = feedback(clue.guess, code);
      const shown = puzzle.pairs ? {exact: clue.exact, moved: clue.moved} : {exact: clue.exact, moved: truth.moved};
      if (!same(truth, shown)) wrong++;
    }
    return wrong === 1;
  });
}

export function create(level, seed) {
  const cfg = CONFIG[level] ?? CONFIG[2];
  const r = rng((seed ^ Math.imul(level + 37, 0x27D4EB2F)) >>> 0);
  const codes = allCodes(cfg.len, cfg.symbols);
  for (let attempt = 0; attempt < 3000; attempt++) {
    const code = codes[randInt(r, codes.length)];
    const clues = [];
    const used = new Set();
    while (clues.length < cfg.clues) {
      const g = codes[randInt(r, codes.length)];
      const key = g.join('');
      if (used.has(key) || key === code.join('')) continue;
      used.add(key);
      const f = feedback(g, code);
      clues.push({guess: g, exact: f.exact, moved: f.moved});
    }
    const lieIndex = randInt(r, clues.length);
    const truth = clues[lieIndex];
    const options = [];
    if (cfg.pairs) {
      for (let e = 0; e <= cfg.len; e++) for (let m = 0; m <= cfg.len - e; m++) if (e !== truth.exact || m !== truth.moved) options.push({exact: e, moved: m});
    } else {
      for (let e = 0; e <= cfg.len; e++) if (e !== truth.exact) options.push({exact: e, moved: truth.moved});
    }
    const lie = options[randInt(r, options.length)];
    const shown = clues.map((c, i) => i === lieIndex ? {...c, ...lie} : c);
    const puzzle = {...cfg, code, clues: shown, lieIndex};
    const found = candidates(puzzle);
    if (found.length === 1 && found[0].join('') === code.join('')) return puzzle;
  }
  throw new Error('no unique lock');
}

export const fresh = puzzle => ({entry: Array(puzzle.len).fill(null), cursor: 0, tries: 0, flags: puzzle.clues.map(() => null), revealed: false});
export function valid(game, puzzle) {
  return Boolean(game && Array.isArray(game.entry) && game.entry.length === puzzle.len && Array.isArray(game.flags) && game.flags.length === puzzle.clues.length && Number.isInteger(game.tries));
}

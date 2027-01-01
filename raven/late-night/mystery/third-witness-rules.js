// الشاهد الثالث — puzzle rules. Pure functions, shared by the page and the tests.
import {rng, shuffle, randInt} from './kit.js';

export const EVENTS = [
  ['الحارس', 'the guard'], ['الساعي', 'the courier'], ['أمين الأرشيف', 'the archivist'],
  ['المصوّر', 'the photographer'], ['البوّاب', 'the doorman'], ['عامل المصعد', 'the lift operator'],
];
export const WITNESSES = [['الشاهد الأول', 'First witness'], ['الشاهد الثاني', 'Second witness'], ['الشاهد الثالث', 'Third witness']];
const SIZES = [4, 5, 6];
// Evening clock slots, in minutes after 21:00.
const SLOT_MINUTES = [0, 10, 20, 30, 40, 50];

export function permutations(n) {
  const out = [];
  const walk = (cur, left) => {
    if (!left.length) { out.push(cur); return; }
    left.forEach((v, i) => walk([...cur, v], left.filter((_, j) => j !== i)));
  };
  walk([], Array.from({length: n}, (_, i) => i));
  return out;
}

// order[slot] = event index placed at that slot.
export function holds(claim, order) {
  const slotOf = e => order.indexOf(e);
  switch (claim.k) {
    case 'at': return slotOf(claim.e) === claim.s;
    case 'before': return slotOf(claim.a) < slotOf(claim.b);
    case 'right': return slotOf(claim.b) === slotOf(claim.a) + 1;
    case 'first': return slotOf(claim.e) === 0;
    case 'last': return slotOf(claim.e) === order.length - 1;
    default: return false;
  }
}

// Is a claim already decided by a partial placement, and does it clash?
// placed[slot] = event or null.
export function claimState(claim, placed) {
  const n = placed.length;
  const slotOf = e => placed.indexOf(e);
  const open = placed.filter(v => v === null).length;
  const known = e => slotOf(e) !== -1;
  let state = 'open';
  switch (claim.k) {
    case 'at': {
      if (known(claim.e)) state = slotOf(claim.e) === claim.s ? 'fits' : 'clash';
      else if (placed[claim.s] !== null) state = 'clash';
      break;
    }
    case 'before': {
      if (known(claim.a) && known(claim.b)) state = slotOf(claim.a) < slotOf(claim.b) ? 'fits' : 'clash';
      break;
    }
    case 'right': {
      const a = slotOf(claim.a), b = slotOf(claim.b);
      if (a !== -1 && b !== -1) state = b === a + 1 ? 'fits' : 'clash';
      else if (a !== -1 && a + 1 < n && placed[a + 1] !== null) state = 'clash';
      else if (b !== -1 && b - 1 >= 0 && placed[b - 1] !== null) state = 'clash';
      else if (a === n - 1 || b === 0) state = 'clash';
      break;
    }
    case 'first': {
      if (known(claim.e)) state = slotOf(claim.e) === 0 ? 'fits' : 'clash';
      else if (placed[0] !== null) state = 'clash';
      break;
    }
    case 'last': {
      if (known(claim.e)) state = slotOf(claim.e) === n - 1 ? 'fits' : 'clash';
      else if (placed[n - 1] !== null) state = 'clash';
      break;
    }
  }
  void open;
  return state;
}

function allClaims(n, level) {
  const claims = [];
  for (let e = 0; e < n; e++) for (let s = 0; s < n; s++) claims.push({k:'at', e, s});
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) {
    claims.push({k:'before', a, b});
    if (level >= 1) claims.push({k:'right', a, b});
  }
  if (level >= 1) for (let e = 0; e < n; e++) claims.push({k:'first', e}, {k:'last', e});
  return claims;
}

// Solutions consistent with: exactly one witness (the liar) has every statement false,
// and the other two witnesses have every statement true.
export function solutions(puzzle) {
  const perms = permutations(puzzle.n);
  const found = [];
  for (let liar = 0; liar < 3; liar++) {
    for (const order of perms) {
      const ok = puzzle.witnesses.every((w, i) => w.claims.every(c => holds(c, order) === (i !== liar)));
      if (ok) found.push({liar, order});
    }
  }
  return found;
}

export function create(level, seed) {
  const n = SIZES[level] ?? 6;
  const r = rng((seed ^ Math.imul(level + 1, 0x9E3779B1)) >>> 0);
  const pool = allClaims(n, level);
  for (let attempt = 0; attempt < 4000; attempt++) {
    const order = shuffle(r, Array.from({length: n}, (_, i) => i));
    const liar = randInt(r, 3);
    const witnesses = [0, 1, 2].map(() => ({claims: []}));
    const per = level === 0 ? 2 : level === 1 ? 2 : 3;
    for (let w = 0; w < 3; w++) {
      const want = w !== liar;
      const candidates = shuffle(r, pool.filter(c => holds(c, order) === want));
      for (const c of candidates) {
        if (witnesses[w].claims.length >= per) break;
        // Avoid repeating the same statement across witnesses.
        if (witnesses.some(x => x.claims.some(o => JSON.stringify(o) === JSON.stringify(c)))) continue;
        witnesses[w].claims.push(c);
      }
    }
    if (witnesses.some(w => w.claims.length < per)) continue;
    const puzzle = {n, order, liar, witnesses, times: SLOT_MINUTES.slice(0, n), events: shuffle(r, EVENTS).slice(0, n)};
    const sols = solutions(puzzle);
    if (sols.length === 1 && sols[0].liar === liar) return puzzle;
  }
  throw new Error('no unique puzzle');
}

export const fresh = puzzle => ({placed: Array(puzzle.n).fill(null), picked: null, tries: 0, flags: [null, null, null]});
export function valid(game, puzzle) {
  if (!game || !Array.isArray(game.placed) || game.placed.length !== puzzle.n) return false;
  const used = game.placed.filter(v => v !== null);
  if (!used.every(v => Number.isInteger(v) && v >= 0 && v < puzzle.n)) return false;
  if (new Set(used).size !== used.length) return false;
  return Array.isArray(game.flags) && game.flags.length === 3;
}

export function slotLabel(minutes, lang) {
  const h = 21 + Math.floor(minutes / 60), m = minutes % 60;
  const f = new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-arab' : 'en', {minimumIntegerDigits: 2, useGrouping: false});
  return f.format(h) + ':' + f.format(m);
}

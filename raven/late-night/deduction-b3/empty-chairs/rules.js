// مائدة الكراسي الفارغة — circular seating logic with generated, uniquely solvable puzzles.
import {rng, randInt, shuffle} from '../kit.js';

export const GUESTS = [
  ['أمين الأرشيف', 'Archivist'],
  ['حارس البوابة', 'Gatekeeper'],
  ['عامل المنارة', 'Lighthouse keeper'],
  ['عازفة الكمان', 'Violinist'],
  ['رسام الخرائط', 'Cartographer'],
  ['صانعة الساعات', 'Clockmaker'],
];

const LEVELS = [
  {seats: 5, guests: 3},
  {seats: 6, guests: 4},
  {seats: 7, guests: 5},
];

// Seats are numbered 0..n-1 clockwise as drawn from above.
// Seat 0 is drawn at the bottom. A person there faces the centre (upward),
// so their right-hand side is the next seat counter-clockwise.
const right = (s, n, k = 1) => (s - k + n * k) % n;
const left = (s, n, k = 1) => (s + k) % n;
const cwDist = (a, b, n) => (b - a + n) % n;

function clueHolds(clue, place, n) {
  const at = g => place[g];
  const empty = s => !place.includes(s);
  switch (clue.type) {
    case 'rightOf': return at(clue.b) === right(at(clue.a), n);
    case 'leftOf': return at(clue.b) === left(at(clue.a), n);
    case 'beside': { const d = cwDist(at(clue.a), at(clue.b), n); return d === 1 || d === n - 1; }
    case 'notBeside': { const d = cwDist(at(clue.a), at(clue.b), n); return d !== 1 && d !== n - 1; }
    case 'opposite': return n % 2 === 0 && cwDist(at(clue.a), at(clue.b), n) === n / 2;
    case 'twoRight': return at(clue.b) === right(at(clue.a), n, 2);
    case 'emptyRight': return empty(right(at(clue.a), n));
    case 'emptyLeft': return empty(left(at(clue.a), n));
    case 'betweenEmpty': { // the seat between a and b (going clockwise from a) is empty, and they are two apart
      const d = cwDist(at(clue.a), at(clue.b), n);
      return d === 2 && empty(left(at(clue.a), n));
    }
    case 'fixed': return at(clue.a) === clue.seat;
    default: return false;
  }
}

// Count seatings (with the host pinned to seat 0) satisfying the clues, by backtracking.
export function solutions(puzzle, clues = puzzle.clues, limit = 50) {
  const n = puzzle.seats, g = puzzle.guests;
  const found = [];
  const place = Array(g).fill(null);
  const used = new Set();
  const partialOk = () => clues.every(c => {
    const refs = [c.a, c.b].filter(v => v !== undefined);
    if (!refs.every(gst => place[gst] !== null)) {
      // emptyRight/emptyLeft can be checked once the guest is placed, unless the seat is taken by someone else.
      if ((c.type === 'emptyRight' || c.type === 'emptyLeft') && place[c.a] !== null) {
        const s = c.type === 'emptyRight' ? right(place[c.a], n) : left(place[c.a], n);
        return !place.includes(s);
      }
      return true;
    }
    return clueHolds(c, place, n);
  });
  const order = Array.from({length: g}, (_, i) => i);
  const rec = k => {
    if (found.length >= limit) return;
    if (k === g) { found.push(place.slice()); return; }
    const gst = order[k];
    const choices = gst === 0 && puzzle.pinHost ? [0] : Array.from({length: n}, (_, i) => i);
    for (const s of choices) {
      if (used.has(s)) continue;
      place[gst] = s; used.add(s);
      if (partialOk()) rec(k + 1);
      place[gst] = null; used.delete(s);
    }
  };
  rec(0);
  return found;
}

function candidateClues(puzzle, solution, r) {
  const n = puzzle.seats, g = puzzle.guests;
  const out = [];
  for (let a = 0; a < g; a++) for (let b = 0; b < g; b++) {
    if (a === b) continue;
    for (const type of ['rightOf', 'leftOf', 'beside', 'notBeside', 'twoRight', 'opposite', 'betweenEmpty']) out.push({type, a, b});
  }
  for (let a = 0; a < g; a++) for (const type of ['emptyRight', 'emptyLeft']) out.push({type, a});
  if (puzzle.pinHost) out.push({type: 'fixed', a: 0, seat: 0});
  return shuffle(r, out).filter(c => clueHolds(c, solution, n));
}

export function create(level, seed) {
  const spec = LEVELS[level];
  for (let attempt = 0; attempt < 200; attempt++) {
    const r = rng((seed + attempt * 15485863) >>> 0);
    const n = spec.seats, g = spec.guests;
    const names = shuffle(r, GUESTS).slice(0, g);
    const puzzle = {level, seats: n, guests: g, names, pinHost: true, clues: [], solution: null};
    const seats = shuffle(r, Array.from({length: n - 1}, (_, i) => i + 1)).slice(0, g - 1);
    const order = shuffle(r, Array.from({length: g - 1}, (_, i) => i + 1));
    const solution = Array(g);
    solution[0] = 0;
    order.forEach((guest, i) => { solution[guest] = seats[i]; });
    puzzle.solution = solution;
    const pool = candidateClues(puzzle, solution, r).filter(c => c.type !== 'fixed');
    const clues = [{type: 'fixed', a: 0, seat: 0}];
    let sols = solutions(puzzle, clues);
    for (const c of pool) {
      if (sols.length <= 1) break;
      const next = solutions(puzzle, [...clues, c]);
      if (next.length < sols.length) { clues.push(c); sols = next; }
    }
    if (sols.length !== 1) continue;
    // Drop redundant clues so the puzzle stays tight but solvable.
    for (let i = clues.length - 1; i >= 1; i--) {
      const trial = clues.filter((_, j) => j !== i);
      if (solutions(puzzle, trial, 2).length === 1) clues.splice(i, 1);
    }
    // Harder levels should not be trivial.
    if (clues.length < 3) continue;
    puzzle.clues = clues;
    return puzzle;
  }
  throw new Error('could not build a seating');
}

export function fresh(puzzle) {
  return {place: Array.from({length: puzzle.guests}, (_, i) => i === 0 && puzzle.pinHost ? 0 : null), picked: null, solved: false};
}
export function valid(game, puzzle) {
  if (!game || !Array.isArray(game.place) || game.place.length !== puzzle.guests) return false;
  const used = new Set();
  for (const s of game.place) {
    if (s === null) continue;
    if (!Number.isInteger(s) || s < 0 || s >= puzzle.seats || used.has(s)) return false;
    used.add(s);
  }
  if (puzzle.pinHost && game.place[0] !== 0) return false;
  if (!(game.picked === null || (Number.isInteger(game.picked) && game.picked >= 0 && game.picked < puzzle.guests))) return false;
  return typeof game.solved === 'boolean';
}

export function clueText(puzzle, clue) {
  const nm = i => puzzle.names[i];
  const A = nm(clue.a);
  const B = clue.b !== undefined ? nm(clue.b) : null;
  const sits = i => ['عازفة الكمان', 'صانعة الساعات'].includes(nm(i)[0]) ? 'تجلس' : 'يجلس';
  switch (clue.type) {
    case 'fixed': return [A[0] + ' ' + sits(clue.a) + ' في مقعد المضيف (المقعد ١).', A[1] + ' sits in the host chair (seat 1).'];
    case 'rightOf': return [B[0] + ' ' + sits(clue.b) + ' مباشرة على يمين ' + A[0] + '.', B[1] + ' sits immediately to the right of ' + A[1] + '.'];
    case 'leftOf': return [B[0] + ' ' + sits(clue.b) + ' مباشرة على يسار ' + A[0] + '.', B[1] + ' sits immediately to the left of ' + A[1] + '.'];
    case 'beside': return [A[0] + ' و' + B[0] + ' متجاوران.', A[1] + ' and ' + B[1] + ' sit next to each other.'];
    case 'notBeside': return [A[0] + ' لا ' + sits(clue.a) + ' بجوار ' + B[0] + '.', A[1] + ' does not sit next to ' + B[1] + '.'];
    case 'opposite': return [A[0] + ' ' + sits(clue.a) + ' مقابل ' + B[0] + ' تمامًا.', A[1] + ' sits directly opposite ' + B[1] + '.'];
    case 'twoRight': return [B[0] + ' ' + sits(clue.b) + ' في المقعد الثاني على يمين ' + A[0] + '.', B[1] + ' sits two seats to the right of ' + A[1] + '.'];
    case 'emptyRight': return ['المقعد الذي على يمين ' + A[0] + ' مباشرة فارغ.', 'The seat immediately to the right of ' + A[1] + ' is empty.'];
    case 'emptyLeft': return ['المقعد الذي على يسار ' + A[0] + ' مباشرة فارغ.', 'The seat immediately to the left of ' + A[1] + ' is empty.'];
    case 'betweenEmpty': return ['من ' + A[0] + ' في اتجاه عقارب الساعة: كرسي فارغ واحد، ثم ' + B[0] + '.', 'Going clockwise from ' + A[1] + ', exactly one empty chair separates ' + A[1] + ' from ' + B[1] + '.'];
    default: return ['', ''];
  }
}

export function violated(puzzle, place) {
  if (place.some(s => s === null)) return [];
  return puzzle.clues.map((c, i) => clueHolds(c, place, puzzle.seats) ? -1 : i).filter(i => i >= 0);
}
export {clueHolds};

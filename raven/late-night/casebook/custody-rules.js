// سلسلة الحراسة / Chain of Custody: rules and seeded generator.
// Evidence passes through several hands. Each handover is logged with a time, a seal number,
// the seal's condition and the weight. Exactly one handover breaks the chain, and every later
// log keeps the altered weight. Later logs may show a replaced seal that looks intact again.
import {rng, randInt, shuffle} from './kit.js';

export const HANDLERS = [
  ['حارس البوابة', 'Gate guard'], ['أمين المستودع', 'Storeroom keeper'], ['سائق النقل', 'Transport driver'],
  ['فني المختبر', 'Lab technician'], ['كاتب المحضر', 'Records clerk'], ['المناوب الليلي', 'Night duty officer'],
  ['مسؤول الأرشيف', 'Archive officer'], ['حارس المرفأ', 'Harbour guard'],
];

const pad = n => String(n).padStart(2, '0');
export const clock = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);

// level 0: 4 handovers, tampering changes weight and breaks the seal.
// level 1: 5 handovers, tampering may keep the seal intact (resealed with a new number).
// level 2: 6 handovers, plus a clerical slip: one later weight is copied 10 g off, marked "corrected".
export function create(level, seed) {
  const r = rng((seed ^ Math.imul(level + 1, 0x9E3779B1)) >>> 0);
  const count = 4 + level;
  const people = shuffle(r, HANDLERS).slice(0, count + 1);
  const baseWeight = 400 + randInt(r, 50) * 10;
  const sealA = 10 + randInt(r, 80);
  let sealB = 10 + randInt(r, 80);
  if (sealB === sealA) sealB = sealB === 89 ? 10 : sealB + 1;
  const drop = 20 + randInt(r, 9) * 5;
  const tamper = 1 + randInt(r, count - 1); // handover index (1-based) where the chain breaks
  const breakSeal = level === 0 ? true : r() < 0.5;
  let time = 19 * 60 + randInt(r, 6) * 5;
  const rows = [];
  for (let i = 0; i <= count; i++) {
    if (i) time += 10 + randInt(r, 7) * 5;
    rows.push({
      i, from: i ? people[i - 1] : null, to: people[i], time: clock(time),
      seal: i < tamper ? sealA : sealB,
      state: i === tamper && breakSeal ? 'broken' : 'intact',
      weight: i < tamper ? baseWeight : baseWeight - drop,
      slip: false,
    });
  }
  if (level >= 2 && tamper < count) {
    const j = tamper + 1 + randInt(r, count - tamper);
    rows[j].weight += r() < 0.5 ? 10 : -10;
    rows[j].slip = true;
  }
  return {level, count, rows, tamper, baseWeight, drop, sealA, sealB};
}

export const fresh = () => ({picked: null, wrong: [], solved: false});
export function valid(game, puzzle) {
  const ok = n => Number.isInteger(n) && n >= 1 && n <= puzzle.count;
  return !!game && (game.picked === null || ok(game.picked)) && Array.isArray(game.wrong) && game.wrong.every(ok)
    && typeof game.solved === 'boolean';
}

// Which rows disagree with the row before them, and why.
export function changes(puzzle, i) {
  const a = puzzle.rows[i - 1], b = puzzle.rows[i];
  return {weight: a.weight !== b.weight, seal: a.seal !== b.seal, broken: b.state === 'broken'};
}

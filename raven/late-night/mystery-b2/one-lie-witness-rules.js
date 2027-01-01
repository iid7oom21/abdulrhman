// شاهد لا يكذب إلا مرة / The Witness Who Lies Once — rules (no DOM).
import {rng, randInt, shuffle} from './kit.js';

export const SUSPECTS = [
  ['الحارس', 'the guard'], ['الساعي', 'the courier'], ['الكاتب', 'the clerk'], ['البستاني', 'the gardener'], ['البواب', 'the doorman'],
];
export const PLACES = [
  ['المكتبة', 'the library'], ['المرفأ', 'the harbour'], ['المسرح', 'the theatre'], ['المرسم', 'the studio'], ['المحطة', 'the station'],
];

const SPEC = [
  {suspects: 3, places: 3, witnesses: 3, statements: 2, compound: false},
  {suspects: 4, places: 3, witnesses: 3, statements: 3, compound: true},
  {suspects: 4, places: 4, witnesses: 4, statements: 3, compound: true},
];

// Statement kinds evaluate truth against a scenario {s, p}.
function holds(st, sc) {
  switch (st.k) {
    case 'isS': return sc.s === st.a;
    case 'notS': return sc.s !== st.a;
    case 'isP': return sc.p === st.a;
    case 'notP': return sc.p !== st.a;
    case 'or': return (st.a !== undefined && sc.s === st.a) || (st.b !== undefined && sc.p === st.b);
    case 'ifS': return sc.s !== st.a || sc.p === st.b;
    case 'samePair': return (sc.s === st.a) === (sc.p === st.b);
    default: return false;
  }
}

function randomStatement(r, spec) {
  const kinds = spec.compound ? ['isS', 'notS', 'isP', 'notP', 'or', 'ifS', 'samePair'] : ['isS', 'notS', 'isP', 'notP'];
  const k = kinds[randInt(r, kinds.length)];
  const s = randInt(r, spec.suspects), p = randInt(r, spec.places);
  if (k === 'isS' || k === 'notS') return {k, a: s};
  if (k === 'isP' || k === 'notP') return {k, a: p};
  if (k === 'or') return randInt(r, 2) ? {k, a: s, b: p} : (randInt(r, 2) ? {k, a: s} : {k, b: p});
  return {k, a: s, b: p};
}

export function scenarios(puzzle) {
  const out = [];
  for (let s = 0; s < puzzle.suspects; s++) for (let p = 0; p < puzzle.places; p++) out.push({s, p});
  return out;
}

export function lies(witness, sc) {
  return witness.filter(st => !holds(st, sc)).length;
}

export function consistent(puzzle, sc) {
  return puzzle.witnesses.every(w => lies(w, sc) === 1);
}

export function solutions(puzzle) {
  return scenarios(puzzle).filter(sc => consistent(puzzle, sc));
}

export function create(level, seed) {
  const spec = SPEC[level];
  const r = rng((seed ^ Math.imul(level + 11, 0x27d4eb2f)) >>> 0);
  for (let attempt = 0; attempt < 4000; attempt++) {
    const answer = {s: randInt(r, spec.suspects), p: randInt(r, spec.places)};
    const witnesses = [];
    let failed = false;
    for (let w = 0; w < spec.witnesses && !failed; w++) {
      let built = null;
      for (let tries = 0; tries < 200 && !built; tries++) {
        const sts = Array.from({length: spec.statements}, () => randomStatement(r, spec));
        const keys = new Set(sts.map(x => JSON.stringify(x)));
        if (keys.size !== sts.length) continue;
        if (lies(sts, answer) === 1) built = sts;
      }
      if (!built) failed = true; else witnesses.push(built);
    }
    if (failed) continue;
    const puzzle = {level, suspects: spec.suspects, places: spec.places, witnesses, answer};
    if (solutions(puzzle).length === 1) return puzzle;
  }
  throw new Error('witness generation failed');
}

export const fresh = () => ({suspect: null, place: null, crossed: [], tried: []});

export function valid(game, puzzle) {
  if (!game) return false;
  const okS = v => v === null || (Number.isInteger(v) && v >= 0 && v < puzzle.suspects);
  const okP = v => v === null || (Number.isInteger(v) && v >= 0 && v < puzzle.places);
  if (!okS(game.suspect) || !okP(game.place)) return false;
  const total = puzzle.witnesses.reduce((a, w) => a + w.length, 0);
  if (!Array.isArray(game.crossed) || !game.crossed.every(i => Number.isInteger(i) && i >= 0 && i < total)) return false;
  return Array.isArray(game.tried);
}

export function statementText(st) {
  const S = i => SUSPECTS[i], P = i => PLACES[i];
  switch (st.k) {
    case 'isS': return ['أخذ الختمَ ' + S(st.a)[0] + '.', S(st.a)[1][0].toUpperCase() + S(st.a)[1].slice(1) + ' took the seal.'];
    case 'notS': return ['لم يأخذ الختمَ ' + S(st.a)[0] + '.', S(st.a)[1][0].toUpperCase() + S(st.a)[1].slice(1) + ' did not take the seal.'];
    case 'isP': return ['اختفى الختم في ' + P(st.a)[0] + '.', 'The seal disappeared in ' + P(st.a)[1] + '.'];
    case 'notP': return ['لم يختفِ الختم في ' + P(st.a)[0] + '.', 'The seal did not disappear in ' + P(st.a)[1] + '.'];
    case 'or': {
      const ar = [st.a !== undefined ? S(st.a)[0] : null, st.b !== undefined ? P(st.b)[0] : null].filter(Boolean);
      const en = [st.a !== undefined ? S(st.a)[1] : null, st.b !== undefined ? P(st.b)[1] : null].filter(Boolean);
      if (ar.length === 2) return ['إمّا أن ' + ar[0] + ' أخذ الختم، أو أنه اختفى في ' + ar[1] + '.', 'Either ' + en[0] + ' took the seal, or it disappeared in ' + en[1] + '.'];
      return st.a !== undefined ? ['أخذ الختمَ ' + ar[0] + '.', en[0][0].toUpperCase() + en[0].slice(1) + ' took the seal.'] : ['اختفى الختم في ' + ar[0] + '.', 'The seal disappeared in ' + en[0] + '.'];
    }
    case 'ifS': return ['إذا كان ' + S(st.a)[0] + ' هو من أخذ الختم، فقد اختفى في ' + P(st.b)[0] + '.', 'If ' + S(st.a)[1] + ' took the seal, it disappeared in ' + P(st.b)[1] + '.'];
    case 'samePair': return ['يكون ' + S(st.a)[0] + ' هو الآخذ إذا وفقط إذا اختفى الختم في ' + P(st.b)[0] + '.', S(st.a)[1][0].toUpperCase() + S(st.a)[1].slice(1) + ' took the seal if and only if it disappeared in ' + P(st.b)[1] + '.'];
    default: return ['', ''];
  }
}

// الأرشيف المبعثر — discover a hidden sorting rule by testing cards.
import {rng, randInt, shuffle} from '../kit.js';

export const SHAPES = [['دائرة', 'circle'], ['مربع', 'square'], ['مثلث', 'triangle']];
export const INKS = [['أزرق', 'blue'], ['ذهبي', 'gold'], ['أحمر', 'red']];
export const CORNERS = [['مختومة', 'sealed'], ['بلا ختم', 'unsealed']];

// Each card: {shape 0..2, ink 0..2, sealed bool, number 1..6}
const shape = (c) => c.shape, ink = (c) => c.ink;

const RULES = {
  shape1: {level: 0, test: c => c.shape === 0, ar: 'البطاقات الدائرية فقط', en: 'Only circular cards'},
  ink1: {level: 0, test: c => c.ink === 1, ar: 'البطاقات الذهبية فقط', en: 'Only gold cards'},
  sealed: {level: 0, test: c => c.sealed, ar: 'البطاقات المختومة فقط', en: 'Only sealed cards'},
  even: {level: 0, test: c => c.number % 2 === 0, ar: 'البطاقات ذات الرقم الزوجي فقط', en: 'Only cards with an even number'},
  big: {level: 0, test: c => c.number >= 4, ar: 'البطاقات التي رقمها ٤ أو أكثر', en: 'Only cards numbered 4 or more'},
  and1: {level: 1, test: c => c.shape === 2 && c.sealed, ar: 'المثلثات المختومة فقط', en: 'Only sealed triangles'},
  and2: {level: 1, test: c => c.ink === 0 && c.number % 2 === 1, ar: 'البطاقات الزرقاء ذات الرقم الفردي فقط', en: 'Only blue cards with an odd number'},
  or1: {level: 1, test: c => c.shape === 1 || c.ink === 2, ar: 'المربعات أو البطاقات الحمراء', en: 'Squares or red cards'},
  or2: {level: 1, test: c => c.sealed || c.number >= 5, ar: 'المختومة أو التي رقمها ٥ أو ٦', en: 'Sealed cards, or cards numbered 5 or 6'},
  notand: {level: 1, test: c => !(c.shape === 0 && c.ink === 1), ar: 'كل البطاقات ما عدا الدوائر الذهبية', en: 'Every card except gold circles'},
  xor1: {level: 2, test: c => (c.shape === 1) !== c.sealed, ar: 'المربعات غير المختومة، والمختومة غير المربعة (أحدهما فقط)', en: 'Unsealed squares, and sealed non-squares (exactly one of the two)'},
  xor2: {level: 2, test: c => (c.ink === 2) !== (c.number % 2 === 0), ar: 'الحمراء ذات الرقم الفردي، وغير الحمراء ذات الرقم الزوجي', en: 'Red cards with an odd number, and non-red cards with an even number'},
  count2: {level: 2, test: c => [c.shape === 0, c.ink === 1, c.sealed].filter(Boolean).length >= 2, ar: 'البطاقات التي تحقق اثنتين على الأقل من: دائرة، ذهبية، مختومة', en: 'Cards meeting at least two of: circle, gold, sealed'},
  mod3: {level: 2, test: c => (c.number + c.shape) % 3 === 0, ar: 'البطاقات التي يكون فيها (الرقم + ترتيب الشكل) من مضاعفات ٣، وترتيب الشكل: دائرة ٠، مربع ١، مثلث ٢', en: 'Cards where (number + shape index) is a multiple of 3; shape index: circle 0, square 1, triangle 2'},
  cond: {level: 2, test: c => c.sealed ? c.number <= 3 : c.ink === 0, ar: 'المختومة إذا كان رقمها ٣ أو أقل، وغير المختومة إذا كانت زرقاء', en: 'Sealed cards numbered 3 or less, and unsealed cards that are blue'},
};

export const ruleIds = level => Object.keys(RULES).filter(id => RULES[id].level === level);
export const ruleText = id => [RULES[id].ar, RULES[id].en];
export const accepts = (id, card) => RULES[id].test(card);

function deck(r, size) {
  const all = [];
  for (let s = 0; s < 3; s++) for (let i = 0; i < 3; i++) for (const sealed of [true, false]) for (let n = 1; n <= 6; n++) all.push({shape: s, ink: i, sealed, number: n});
  return shuffle(r, all).slice(0, size);
}

const signature = (id, cards) => cards.map(c => accepts(id, c) ? '1' : '0').join('');

export function create(level, seed) {
  for (let attempt = 0; attempt < 300; attempt++) {
    const r = rng((seed + attempt * 104729) >>> 0);
    const size = [8, 9, 10][level];
    const cards = deck(r, size);
    const pool = ruleIds(level);
    const rule = pool[randInt(r, pool.length)];
    const yes = cards.filter(c => accepts(rule, c)).length;
    if (yes < 2 || yes > cards.length - 2) continue;
    // Distractors: same-level rules first, then neighbouring levels, all distinct on this deck.
    const others = shuffle(r, Object.keys(RULES).filter(id => id !== rule))
      .sort((a, b) => Math.abs(RULES[a].level - level) - Math.abs(RULES[b].level - level));
    const seen = new Set([signature(rule, cards)]);
    const distractors = [];
    for (const id of others) {
      const sig = signature(id, cards);
      if (seen.has(sig)) continue;
      seen.add(sig);
      distractors.push(id);
      if (distractors.length === 3) break;
    }
    if (distractors.length < 3) continue;
    const options = shuffle(r, [rule, ...distractors]);
    return {level, cards, rule, options, budget: [6, 6, 5][level]};
  }
  throw new Error('could not build an archive');
}

export function fresh(puzzle) {
  return {tested: {}, picked: null, solved: false};
}
export function valid(game, puzzle) {
  if (!game || typeof game !== 'object' || typeof game.tested !== 'object' || game.tested === null) return false;
  for (const [k, v] of Object.entries(game.tested)) {
    if (!/^\d+$/.test(k) || Number(k) >= puzzle.cards.length || typeof v !== 'boolean') return false;
  }
  if (!(game.picked === null || (Number.isInteger(game.picked) && game.picked >= 0 && game.picked < puzzle.options.length))) return false;
  return typeof game.solved === 'boolean';
}
export const testsUsed = game => Object.keys(game.tested).length;

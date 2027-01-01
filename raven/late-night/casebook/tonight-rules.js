// قضية الليلة / Case of the Night: a generated short case per Riyadh night, in three deduction steps.
// Step 1 (timeline): order three events from before/after statements.
// Step 2 (alibi): find the only person whose movements fit the timeline.
// Step 3 (trace): match the traces left behind to one object.
// Unlike the nightly story pick, the case itself is generated from the date.
import {rng, randInt, shuffle} from './kit.js';

const DAY = 86400000;
const EPOCH = Date.parse('2027-01-01T00:00:00+03:00');

// Calendar day in Saudi Arabia (UTC+3 all year).
export function riyadhDay(now = Date.now()) {
  return Math.floor((now - EPOCH) / DAY);
}
export function dayKey(now = Date.now()) {
  return new Date(EPOCH + riyadhDay(now) * DAY + 3 * 3600000).toISOString().slice(0, 10);
}
export function seedForDay(now = Date.now()) {
  const d = riyadhDay(now) >>> 0;
  return (Math.imul(d ^ 0x5bd1e995, 0x27d4eb2d) >>> 0) || 1;
}
export function untilNextNight(now = Date.now()) {
  return EPOCH + (riyadhDay(now) + 1) * DAY - now;
}

const EVENTS = [
  ['انطفأت أنوار الممر', 'the corridor lights went out'], ['رنّ جرس الباب', 'the doorbell rang'],
  ['سُمع صوت زجاج', 'glass was heard breaking'], ['توقفت ساعة الحائط', 'the wall clock stopped'],
  ['غادر آخر الزوار', 'the last visitor left'], ['فُتح باب المخزن', 'the storeroom door was opened'],
];
const PEOPLE = [
  ['البواب', 'the gatekeeper'], ['أمين المكتبة', 'the librarian'], ['الساعي', 'the courier'],
  ['الحارس الليلي', 'the night guard'], ['عامل النظافة', 'the cleaner'],
];
const PLACES = [['القاعة', 'the hall'], ['الممر', 'the corridor'], ['الفناء', 'the courtyard'], ['المكتب', 'the office']];
const OBJECTS = [
  {name: ['مصباح يدوي', 'a torch'], traits: [1, 0, 1]},
  {name: ['مظلة', 'an umbrella'], traits: [0, 1, 0]},
  {name: ['حقيبة جلدية', 'a leather bag'], traits: [1, 1, 0]},
  {name: ['مفتاح نحاسي', 'a brass key'], traits: [0, 0, 1]},
  {name: ['دفتر', 'a notebook'], traits: [1, 0, 0]},
  {name: ['كوب خزفي', 'a ceramic cup'], traits: [0, 1, 1]},
];
const TRAITS = [
  [['ترك أثرًا معدنيًا', 'left a metal trace'], ['لم يترك أثرًا معدنيًا', 'left no metal trace']],
  [['الأثر مبلل', 'the trace was wet'], ['الأثر جاف', 'the trace was dry']],
  [['الأثر صغير يمكن حمله بيد واحدة', 'the trace was small, carried in one hand'], ['الأثر كبير', 'the trace was large']],
];

function permutations(list) {
  return list.length <= 1 ? [list] : list.flatMap((x, i) => permutations(list.filter((_, j) => j !== i)).map(p => [x, ...p]));
}

export function create(level, seed) {
  const r = rng(seed >>> 0);
  // Step 1: three events, statements "X before Y".
  const events = shuffle(r, EVENTS).slice(0, 3);
  const order = shuffle(r, [0, 1, 2]); // order[position] = event
  const pos = e => order.indexOf(e);
  const pairs = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => pos(a) < pos(b) ? [a, b] : [b, a]);
  const statements = shuffle(r, [[order[0], order[1]], [order[1], order[2]]]);
  // Step 2: people and where they were in each third of the evening.
  const people = shuffle(r, PEOPLE).slice(0, 4);
  const culprit = randInt(r, people.length);
  const scene = randInt(r, PLACES.length);
  const where = people.map((_, p) => [0, 1, 2].map(() => {
    let place = randInt(r, PLACES.length);
    if (p !== culprit && place === scene && r() < 0.5) place = (scene + 1 + randInt(r, PLACES.length - 1)) % PLACES.length;
    return place;
  }));
  where[culprit][1] = scene;
  // Make sure at least one innocent was at the scene at another time, as a decoy.
  const decoy = (culprit + 1) % people.length;
  where[decoy][0] = scene;
  for (let p = 0; p < people.length; p++) if (p !== culprit && where[p][1] === scene) where[p][1] = (scene + 1) % PLACES.length;
  // Step 3: traces
  const objects = shuffle(r, OBJECTS).slice(0, 4);
  const target = randInt(r, objects.length);
  const traits = shuffle(r, [0, 1, 2]).slice(0, 3);
  return {
    events, order, statements, people, where, scene, culprit,
    objects: objects.map(o => ({name: o.name, traits: o.traits})), target, traitClues: traits.map(k => [k, objects[target].traits[k]]),
  };
}

export function fresh() {
  return {step: 0, order: [], picked: [], wrong: 0, answers: [null, null, null], solved: false};
}
export function valid(game) {
  return !!game && Number.isInteger(game.step) && game.step >= 0 && game.step <= 3
    && Array.isArray(game.order) && game.order.every(n => Number.isInteger(n) && n >= 0 && n < 3)
    && Array.isArray(game.answers) && game.answers.length === 3 && typeof game.solved === 'boolean';
}

export function orderCorrect(puzzle, order) {
  return order.length === 3 && order.every((e, i) => puzzle.order[i] === e);
}
export function fitsStatements(puzzle, order) {
  return puzzle.statements.every(([a, b]) => order.indexOf(a) < order.indexOf(b));
}
export {permutations, PLACES, TRAITS};

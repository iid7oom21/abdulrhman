// عدسة المراقبة — two procedurally drawn CCTV frames; find what changed, then explain it.
import {rng, randInt, shuffle} from '../kit.js';

// Objects in the room. Each has a home position on a 100x100 plan.
export const OBJECTS = [
  {id: 'door', ar: 'الباب', en: 'door'},
  {id: 'window', ar: 'النافذة', en: 'window'},
  {id: 'lamp', ar: 'المصباح', en: 'lamp'},
  {id: 'chair', ar: 'الكرسي', en: 'chair'},
  {id: 'box', ar: 'الصندوق', en: 'box'},
  {id: 'clock', ar: 'ساعة الحائط', en: 'wall clock'},
  {id: 'plant', ar: 'النبتة', en: 'plant'},
  {id: 'coat', ar: 'المعطف', en: 'coat'},
  {id: 'cup', ar: 'الكوب', en: 'cup'},
  {id: 'frame', ar: 'اللوحة', en: 'picture'},
];

// Change kinds and the explanation they support.
const CHANGES = {
  doorOpen: {obj: 'door', ar: 'الباب صار مفتوحًا', en: 'the door is now open'},
  windowOpen: {obj: 'window', ar: 'النافذة صارت مفتوحة', en: 'the window is now open'},
  lampOff: {obj: 'lamp', ar: 'المصباح انطفأ', en: 'the lamp is now off'},
  chairMoved: {obj: 'chair', ar: 'الكرسي انتقل من مكانه', en: 'the chair has moved'},
  boxGone: {obj: 'box', ar: 'الصندوق اختفى', en: 'the box is gone'},
  clockLater: {obj: 'clock', ar: 'عقارب الساعة تقدّمت', en: 'the clock hands moved forward'},
  plantTipped: {obj: 'plant', ar: 'النبتة مقلوبة', en: 'the plant is tipped over'},
  coatGone: {obj: 'coat', ar: 'المعطف اختفى من المشجب', en: 'the coat is gone from the hook'},
  cupMoved: {obj: 'cup', ar: 'الكوب انتقل إلى الطرف الآخر من الطاولة', en: 'the cup moved to the other end of the table'},
  frameTilt: {obj: 'frame', ar: 'اللوحة صارت مائلة', en: 'the picture is now tilted'},
};

const STORIES = [
  {needs: ['doorOpen', 'coatGone'], ar: 'شخص دخل من الباب وغادر مرتديًا المعطف.', en: 'Someone came in through the door and left wearing the coat.'},
  {needs: ['windowOpen', 'plantTipped'], ar: 'تيار هواء من النافذة المفتوحة قلب النبتة.', en: 'A draught from the opened window tipped the plant over.'},
  {needs: ['lampOff', 'chairMoved'], ar: 'أحدهم أطفأ المصباح وتعثّر بالكرسي في العتمة.', en: 'Someone switched off the lamp and stumbled into the chair in the dark.'},
  {needs: ['boxGone', 'cupMoved'], ar: 'الصندوق حُمل بعيدًا وأُزيح الكوب لإفساح الطريق.', en: 'The box was carried away and the cup was pushed aside to clear the way.'},
  {needs: ['frameTilt', 'boxGone'], ar: 'فُتحت خزنة خلف اللوحة وأُخذ الصندوق الذي كان فيها.', en: 'A safe behind the picture was opened and the box inside it was taken.'},
  {needs: ['clockLater', 'lampOff'], ar: 'مرّ وقت طويل حتى انطفأ المصباح من تلقاء نفسه.', en: 'Enough time passed that the lamp switched itself off.'},
  {needs: ['chairMoved', 'cupMoved'], ar: 'جلس أحدهم ونقل الكوب ليضع أوراقه.', en: 'Someone sat down and moved the cup to put down papers.'},
  {needs: ['doorOpen', 'chairMoved'], ar: 'خرج أحدهم بسرعة ودفع الكرسي وهو يمر.', en: 'Someone rushed out and pushed the chair while passing.'},
];

const LEVELS = [
  {changes: 2, decoys: 1},
  {changes: 3, decoys: 2},
  {changes: 4, decoys: 3},
];

export function create(level, seed) {
  const spec = LEVELS[level];
  for (let attempt = 0; attempt < 200; attempt++) {
    const r = rng((seed + attempt * 32452843) >>> 0);
    const story = STORIES[randInt(r, STORIES.length)];
    const kinds = Object.keys(CHANGES);
    const chosen = [...story.needs];
    for (const k of shuffle(r, kinds)) {
      if (chosen.length >= spec.changes) break;
      if (!chosen.includes(k)) chosen.push(k);
    }
    const changedObjects = chosen.map(k => CHANGES[k].obj);
    // Layout: positions vary slightly per seed so frames differ between runs.
    const layout = {};
    OBJECTS.forEach((o, i) => { layout[o.id] = {slot: i, jitter: randInt(r, 5) - 2}; });
    const hour = 21 + randInt(r, 3);
    // Explanations: the true story, plus alternatives that mention things that did not change or contradict a change.
    const wrong = [];
    for (const s of shuffle(r, STORIES)) {
      if (s === story) continue;
      // A decoy explanation must not be fully supported by the observed changes.
      if (s.needs.every(n => chosen.includes(n))) continue;
      wrong.push({ar: s.ar, en: s.en});
      if (wrong.length === 3) break;
    }
    if (wrong.length < 3) continue;
    const options = shuffle(r, [{ar: story.ar, en: story.en, truth: true}, ...wrong.map(w => ({...w, truth: false}))]);
    return {
      level, layout, hour, minute: [0, 10, 20, 30][randInt(r, 4)],
      changes: chosen.map(k => ({kind: k, obj: CHANGES[k].obj})),
      changedObjects, options, answer: options.findIndex(o => o.truth),
      decoys: spec.decoys,
    };
  }
  throw new Error('could not build cctv frames');
}

export function changeText(kind) { return [CHANGES[kind].ar, CHANGES[kind].en]; }

export function fresh() {
  return {found: [], marks: [], explained: null, stage: 'find', solved: false};
}
export function valid(game, puzzle) {
  if (!game || !Array.isArray(game.found) || !Array.isArray(game.marks)) return false;
  const ids = OBJECTS.map(o => o.id);
  if (!game.found.every(id => puzzle.changedObjects.includes(id))) return false;
  if (!game.marks.every(id => ids.includes(id))) return false;
  if (!(game.explained === null || (Number.isInteger(game.explained) && game.explained >= 0 && game.explained < puzzle.options.length))) return false;
  if (!['find', 'explain'].includes(game.stage)) return false;
  return typeof game.solved === 'boolean';
}

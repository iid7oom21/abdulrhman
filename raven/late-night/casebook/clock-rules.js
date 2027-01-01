// ساعة بلا عقارب / The Clock Without Hands: rules and seeded generator.
// A stopped clock has no readable hands. Light, sound and tide clues each narrow the time,
// and together they leave exactly one possible time on the level's grid.
import {rng, randInt, shuffle} from './kit.js';

const pad = n => String(n).padStart(2, '0');
export const clock = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);

const START = 18 * 60, END = 24 * 60;
export const HIGH_TIDE = 21 * 60 + 30;

// Each clue: text pair and a predicate over minutes after midnight.
function pool(r) {
  const list = [];
  const add = (ar, en, ok) => list.push({ar, en, ok});
  add('دفتر المنارة: كان المدّ يرتفع.', 'Lighthouse log: the tide was rising.', m => m < HIGH_TIDE);
  add('دفتر المنارة: كان المدّ ينحسر.', 'Lighthouse log: the tide was falling.', m => m > HIGH_TIDE);
  add('الشاهد: كانت الشمس قد غربت، والسماء ما زالت فيها حمرة.', 'Witness: the sun had set, but the sky was still red.', m => m < 19 * 60);
  add('الشاهد: كان الظلام قد حلّ تمامًا.', 'Witness: it was fully dark.', m => m >= 19 * 60);
  add('حارس المرفأ: كانت واجهة المقهى ما زالت مضاءة.', 'Harbour guard: the café front was still lit.', m => m < 22 * 60);
  add('حارس المرفأ: كانت واجهة المقهى مطفأة.', 'Harbour guard: the café front was dark.', m => m >= 22 * 60);
  add('الصياد: كان القمر فوق المنارة.', 'Fisher: the moon stood above the lighthouse.', m => m >= 20 * 60 + 30 && m < 22 * 60 + 30);
  add('الصياد: لم يكن القمر فوق المنارة.', 'Fisher: the moon was not above the lighthouse.', m => m < 20 * 60 + 30 || m >= 22 * 60 + 30);
  add('المذياع: كانت نشرة الأخبار في بدايتها، وهي تبدأ كل ساعة.', 'Radio: the news bulletin, which starts every hour, had just begun.', m => m % 60 < 10);
  add('المذياع: لم تكن هناك نشرة أخبار.', 'Radio: no news bulletin was on.', m => m % 60 >= 10);
  const bell = randInt(r, 2);
  if (bell === 0) add('الساكن: سمعت جرس الكنيسة يدق إعلان الساعة.', 'Resident: I heard the church bell ring the hour.', m => m % 60 === 0);
  else add('الساكن: لم يدق جرس الكنيسة منذ ربع ساعة على الأقل.', 'Resident: the church bell had not rung for at least a quarter of an hour.', m => m % 60 >= 15);
  add('العبّارة: كانت العبّارة راسية عند الرصيف.', 'Ferry: the ferry was moored at the quay.', m => m % 30 >= 20 && m % 30 < 30);
  add('العبّارة: كانت العبّارة في عرض البحر.', 'Ferry: the ferry was out at sea.', m => m % 30 < 20);
  add('الجدول: مرّ قطار الليل قبل أقل من نصف ساعة.', 'Timetable: the night train had passed less than half an hour earlier.', m => (m - (20 * 60 + 45) + 1440) % 60 < 30 && m >= 20 * 60 + 45);
  add('البواب: كان باب المرفأ قد أُغلق، ويُغلق في العاشرة والنصف.', 'Porter: the harbour gate was closed; it closes at half past ten.', m => m >= 22 * 60 + 30);
  add('البواب: كان باب المرفأ ما زال مفتوحًا، ويُغلق في العاشرة والنصف.', 'Porter: the harbour gate was still open; it closes at half past ten.', m => m < 22 * 60 + 30);
  add('المقعد: كان الشاي في الكوب ما زال دافئًا، وقد صُبّ في التاسعة إلا ربعًا.', 'Seat: the tea was still warm; it was poured at quarter to nine.', m => m >= 20 * 60 + 45 && m < 21 * 60 + 15);
  return list;
}

export function grid(level) {
  const step = [15, 10, 5][level];
  const out = [];
  for (let m = START; m < END; m += step) out.push(m);
  return out;
}

export function create(level, seed) {
  const r = rng((seed ^ Math.imul(level + 3, 0xC2B2AE35)) >>> 0);
  const times = grid(level);
  for (let attempt = 0; attempt < 200; attempt++) {
    const answer = times[randInt(r, times.length)];
    const clues = shuffle(r, pool(r)).filter(c => c.ok(answer));
    let left = times.slice();
    const chosen = [];
    for (const c of clues) {
      const next = left.filter(c.ok);
      if (next.length < left.length) { chosen.push(c); left = next; }
      if (left.length === 1) break;
    }
    if (left.length !== 1 || chosen.length < 3) continue;
    // Remove redundant clues one at a time, keeping a unique answer.
    const minimal = chosen.slice();
    for (let i = minimal.length - 1; i >= 0; i--) {
      const rest = minimal.filter((_, j) => j !== i);
      if (times.filter(m => rest.every(o => o.ok(m))).length === 1) minimal.splice(i, 1);
    }
    if (level > 0) {
      const extra = shuffle(r, pool(r)).find(c => c.ok(answer) && !minimal.some(m => m.en === c.en) && times.filter(c.ok).length > 1);
      if (extra) minimal.push(extra);
    }
    const ordered = shuffle(r, minimal);
    return {level, times, answer, clues: ordered.map(({ar, en}) => [ar, en]),
      checks: ordered.map(c => times.map(m => c.ok(m)))};
  }
  throw new Error('no clock puzzle');
}

export const fresh = puzzle => ({hour: 18, minute: 0, wrong: [], solved: false, step: [15, 10, 5][puzzle.level]});
export function valid(game, puzzle) {
  return !!game && Number.isInteger(game.hour) && game.hour >= 18 && game.hour <= 23
    && Number.isInteger(game.minute) && game.minute >= 0 && game.minute < 60
    && Array.isArray(game.wrong) && game.wrong.every(x => typeof x === 'string') && typeof game.solved === 'boolean';
}
export const value = game => game.hour * 60 + game.minute;

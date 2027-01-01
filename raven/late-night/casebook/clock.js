import {startGame, element, button, group} from './kit.js?v=polish-1';
import {create, fresh, valid, clock, value} from './clock-rules.js';

const digits = (text, lang) => lang === 'ar' ? String(text).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(text);
const pad = n => String(n).padStart(2, '0');

function scene(puzzle, t) {
  const NS = 'http://www.w3.org/2000/svg';
  const el = document.createElementNS(NS, 'svg');
  el.setAttribute('viewBox', '0 0 360 150'); el.setAttribute('class', 'b4-svg'); el.setAttribute('role', 'img');
  el.setAttribute('aria-label', t('ساعة حائط متوقفة بلا عقارب فوق مرفأ ليلي.', 'A stopped wall clock without hands above a night harbour.'));
  const add = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text) n.textContent = text; el.append(n); return n; };
  add('rect', {x: 0, y: 0, width: 360, height: 150, fill: '#050b14'});
  add('path', {d: 'M0 118 Q90 110 180 118 T360 118 V150 H0 Z', fill: '#0a1d30'});
  add('path', {d: 'M300 118 L292 60 L312 60 L306 118 Z', fill: '#152a44', stroke: '#8cc4e4', 'stroke-width': 0.8});
  add('circle', {cx: 302, cy: 56, r: 4, fill: '#b2d8eb'});
  add('circle', {cx: 110, cy: 64, r: 46, fill: '#0f1e32', stroke: '#8cc4e4', 'stroke-width': 2});
  add('circle', {cx: 110, cy: 64, r: 40, fill: 'none', stroke: '#1a2b40'});
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    add('line', {x1: 110 + 34 * Math.sin(a), y1: 64 - 34 * Math.cos(a), x2: 110 + 39 * Math.sin(a), y2: 64 - 39 * Math.cos(a), stroke: '#8fa1b3', 'stroke-width': 1.5});
  }
  add('circle', {cx: 110, cy: 64, r: 3, fill: '#b84a41'});
  add('path', {d: 'M96 100 L124 100 L128 112 L92 112 Z', fill: '#1b1b1b'});
  return el;
}

function render(view) {
  const {root, t, lang, puzzle, state} = view;
  const step = [15, 10, 5][puzzle.level];
  root.append(scene(puzzle, t));
  root.append(element('p', t('توقفت ساعة الحائط وسقطت عقاربها. استنتج الوقت الذي توقفت فيه من شهادات الضوء والصوت والمدّ. الوقت من مضاعفات ',
    'The wall clock stopped and its hands fell off. Deduce when it stopped from the clues of light, sound and tide. The time is a multiple of ') + digits(step, lang) + t(' دقائق، من الساعة 18:00 حتى قبل منتصف الليل.', ' minutes, between 18:00 and 23:59.')));
  const clues = element('ul', null, 'b4-clues');
  clues.setAttribute('aria-label', t('الأدلة', 'Clues'));
  for (const c of puzzle.clues) clues.append(element('li', t(...c)));
  root.append(clues);
  const ref = element('details', null, 'b4-panel');
  ref.open = true;
  ref.append(element('summary', t('الجدول المرجعي لليلة', 'Reference timetable for the night')));
  const refList = element('ul', null, 'b4-clues');
  const reference = [["حمرة الغروب حتى 19:00، ثم يحل الظلام.","The red afterglow lasts until 19:00; then it is fully dark."],["أعلى مدّ في 21:30: يرتفع قبله وينحسر بعده.","High tide is at 21:30: the tide rises before it and falls after it."],["واجهة المقهى تُطفأ في 22:00.","The café front lights go out at 22:00."],["القمر فوق المنارة من 20:30 إلى ما قبل 22:30.","The moon is above the lighthouse from 20:30 until just before 22:30."],["نشرة الأخبار أول 10 دقائق من كل ساعة، وجرس الكنيسة مع بداية كل ساعة.","The news airs for the first 10 minutes of every hour, and the church bell rings on the hour."],["العبّارة راسية في الدقائق 20–29 و50–59 من كل ساعة.","The ferry is moored during minutes 20–29 and 50–59 of every hour."],["قطار الليل يمر كل ساعة عند الدقيقة 45، ابتداءً من 20:45.","The night train passes at minute 45 of every hour, starting at 20:45."],["باب المرفأ يُغلق في 22:30، والشاي يبقى دافئًا نصف ساعة بعد صبّه.","The harbour gate closes at 22:30, and tea stays warm for half an hour after it is poured."]];
  for (const pair of reference) refList.append(element('li', digits(t(...pair), lang)));
  ref.append(refList);
  root.append(ref);

  const face = group('b4-clockface');
  const time = element('output', digits(pad(state.hour) + ':' + pad(state.minute), lang), 'b4-time');
  time.setAttribute('aria-label', t('الوقت المختار', 'Selected time'));
  face.append(time);
  const set = (hour, minute, key) => view.update({...state, hour: (hour + 24) % 24, minute: (minute + 60) % 60}, key);
  const stepper = (label, minus, plus, key) => {
    const box = group('b4-stepper');
    box.setAttribute('role', 'group'); box.setAttribute('aria-label', label);
    const m = button('−', minus, '', key + '-minus'); m.setAttribute('aria-label', t('إنقاص ', 'Decrease ') + label);
    const p = button('+', plus, '', key + '-plus'); p.setAttribute('aria-label', t('زيادة ', 'Increase ') + label);
    box.append(m, element('span', label), p);
    return box;
  };
  face.append(stepper(t('الساعة', 'Hour'), () => set(state.hour - 1 < 18 ? 23 : state.hour - 1, state.minute, 'hour-minus'),
    () => set(state.hour + 1 > 23 ? 18 : state.hour + 1, state.minute, 'hour-plus'), 'hour'));
  face.append(stepper(t('الدقيقة', 'Minute'), () => {
    const m = state.minute - step; set(m < 0 ? state.hour - 1 < 18 ? 23 : state.hour - 1 : state.hour, m, 'minute-minus');
  }, () => {
    const m = state.minute + step; set(m >= 60 ? (state.hour + 1 > 23 ? 18 : state.hour + 1) : state.hour, m, 'minute-plus');
  }, 'minute'));
  if (view.phase !== 'play') face.querySelectorAll('button').forEach(b => { b.disabled = true; });
  root.append(face);
  if (state.wrong.length) root.append(element('p', t('محاولات خاطئة: ', 'Wrong attempts: ') + state.wrong.map(w => digits(w, lang)).join(t('، ', ', ')), 'b4-note'));
  const submit = button(t('اعتمد هذا الوقت', 'Submit this time'), () => {
    const v = value(state);
    const shown = clock(v);
    if (v === puzzle.answer) view.win({...state, solved: true}, t('صحيح، هذا وقت التوقف.', 'Correct, that is when it stopped.'));
    else if (!puzzle.times.includes(v)) view.mistake(state, 'clock-submit', t('هذا الوقت ليس من مضاعفات الشبكة.', 'That time is not on the grid.'));
    else {
      
      view.mistake({...state, wrong: state.wrong.includes(shown) ? state.wrong : [...state.wrong, shown]}, 'clock-submit',
        t('الوقت ', 'The time ') + digits(shown, lang) + t(' يناقض واحدًا من الأدلة على الأقل.', ' contradicts at least one clue.'));
    }
  }, 'b4-primary', 'clock-submit');
  submit.disabled = view.phase !== 'play';
  root.append(submit);
}

function hint(game, puzzle, n) {
  const answer = puzzle.answer;
  if (n === 0) return {note: ['ابدأ بالدليل الذي يقسم الليل إلى فترتين كبيرتين، مثل المدّ أو الظلام.', 'Start with the clue that splits the night into two large parts, such as the tide or the darkness.']};
  if (n === 1) {
    const h = Math.floor(answer / 60);
    return {note: ['الوقت بين ' + pad(h) + ':00 و' + pad(h) + ':59.', 'The time is between ' + pad(h) + ':00 and ' + pad(h) + ':59.']};
  }
  return {note: ['الدقائق هي ' + pad(answer % 60) + '، والساعة ' + pad(Math.floor(answer / 60)) + '.', 'The minutes are ' + pad(answer % 60) + ', and the hour is ' + pad(Math.floor(answer / 60)) + '.']};
}
function explain(puzzle, game, t, lang) {
  return t('توقفت الساعة في ', 'The clock stopped at ') + digits(clock(puzzle.answer), lang) + '.';
}

startGame({
  id: 'handless-clock',
  title: ['الساعة الثالثة عشرة', 'The Thirteenth Hour'],
  intro: ['استنتج الوقت الدقيق من أدلة الضوء والصوت والمدّ.', 'Deduce the exact time from clues of light, sound and tide.'],
  rules: [
    ['اقرأ الأدلة كلها قبل أن تختار الوقت.', 'Read all the clues before choosing a time.'],
    ['كل دليل يستبعد بعض الأوقات، ولا يبقى في النهاية إلا وقت واحد.', 'Each clue rules out some times, until only one remains.'],
    ['اضبط الساعة والدقيقة ثم اعتمد الوقت.', 'Set the hour and minute, then submit the time.'],
    ['ثلاث مراحل: شبكة ١٥ ثم ١٠ ثم ٥ دقائق.', 'Three levels: a 15-, then 10-, then 5-minute grid.'],
  ],
  create, fresh, valid, render, hint, explain,
});

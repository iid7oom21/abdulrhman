import {startGame, element, button, group} from './kit.js?v=polish-1';
import {create, fresh, valid, orderCorrect, dayKey, seedForDay, PLACES, TRAITS} from './tonight-rules.js';

const digits = (text, lang) => lang === 'ar' ? String(text).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(text);

function steps(state, t, lang) {
  const list = element('ol', null, 'b4-steps');
  [t('١ · ترتيب الأحداث', '1 · Order of events'), t('٢ · من كان في المكان', '2 · Who was there'), t('٣ · الأثر', '3 · The trace')].forEach((label, i) => {
    const li = element('li', label);
    li.dataset.done = String(state.step > i);
    if (state.step === i) li.setAttribute('aria-current', 'step');
    list.append(li);
  });
  return list;
}

function stepTimeline(view) {
  const {root, t, puzzle, state} = view;
  root.append(element('p', t('الخطوة الأولى: رتّب الأحداث الثلاثة من الأقدم إلى الأحدث حسب الشهادات.', 'Step one: order the three events from earliest to latest using the statements.')));
  const ul = element('ul', null, 'b4-clues');
  for (const [a, b] of puzzle.statements) ul.append(element('li', t('«', '“') + t(...puzzle.events[a]) + t('» حدث قبل «', '” happened before “') + t(...puzzle.events[b]) + t('».', '”.')));
  root.append(ul);
  const chosen = element('ol', null, 'b4-clues');
  chosen.setAttribute('aria-label', t('ترتيبك', 'Your order'));
  state.order.forEach(e => chosen.append(element('li', t(...puzzle.events[e]))));
  if (state.order.length) root.append(chosen);
  const choices = group('b4-choices');
  puzzle.events.forEach((ev, e) => {
    const b = button(t(...ev), () => {
      const order = [...state.order, e];
      if (order.length < 3) return view.update({...state, order}, 'ev-' + e);
      if (orderCorrect(puzzle, order)) return view.update({...state, order, step: 1, answers: [order, null, null]}, 'person-0', t('الترتيب صحيح. انتقل للخطوة الثانية.', 'Correct order. Go to step two.'));
      return view.mistake({...state, order: []}, 'ev-0', t('الترتيب يناقض الشهادات. ابدأ الترتيب من جديد.', 'That order contradicts the statements. Start the order again.'));
    }, '', 'ev-' + e);
    b.disabled = state.order.includes(e) || view.phase !== 'play';
    choices.append(b);
  });
  root.append(choices);
  if (state.order.length) root.append(button(t('امسح الترتيب', 'Clear the order'), () => view.update({...state, order: []}, 'ev-0'), '', 'clear-order'));
}

function stepAlibi(view) {
  const {root, t, lang, puzzle, state} = view;
  const middle = puzzle.order[1];
  root.append(element('p', t('الخطوة الثانية: وقعت الحادثة وقت «', 'Step two: the incident happened when “') + t(...puzzle.events[middle]) + t('»، وهو الحدث الأوسط في ترتيبك. جدول الحراسة يسجل مكان كل شخص وقت كل حدث. الفاعل هو الوحيد الذي كان في ',
    '”, the middle event in your order. The duty log records where each person was at each event. The culprit is the only one who was in ') + t(...PLACES[puzzle.scene]) + t(' وقت الحدث الأوسط.', ' at the middle event.')));
  const table = element('table', null, 'b4-table');
  const head = element('tr');
  head.append(element('th', t('الشخص', 'Person')));
  puzzle.order.forEach((e, i) => head.append(element('th', digits(i + 1, lang) + '. ' + t(...puzzle.events[e]))));
  table.append(head);
  puzzle.people.forEach((p, i) => {
    const tr = element('tr');
    tr.append(element('th', t(...p)));
    puzzle.order.forEach((e, k) => tr.append(element('td', t(...PLACES[puzzle.where[i][k]]))));
    table.append(tr);
  });
  const scroll = group('b4-scroll'); scroll.append(table); root.append(scroll);
  const choices = group('b4-choices');
  puzzle.people.forEach((p, i) => {
    const b = button(t(...p), () => {
      if (i === puzzle.culprit) view.update({...state, step: 2, answers: [state.answers[0], i, null]}, 'object-0', t('صحيح. انتقل للخطوة الثالثة.', 'Correct. Go to step three.'));
      else view.mistake(state, 'person-' + i, t('هذا الشخص لم يكن في مكان الحادثة وقت الحدث الأوسط.', 'This person was not at the scene at the middle event.'));
    }, '', 'person-' + i);
    b.disabled = view.phase !== 'play';
    choices.append(b);
  });
  root.append(choices);
}

function stepTrace(view) {
  const {root, t, puzzle, state} = view;
  root.append(element('p', t('الخطوة الثالثة: طابق آثار الغرض الذي تُرك في المكان مع بطاقات الأغراض.', 'Step three: match the traces left at the scene to the object cards.')));
  const ul = element('ul', null, 'b4-clues');
  for (const [k, v] of puzzle.traitClues) ul.append(element('li', t(...TRAITS[k][v ? 0 : 1])));
  root.append(ul);
  const table = element('table', null, 'b4-table');
  const head = element('tr');
  for (const h of [t('الغرض', 'Object'), t('معدني', 'Metal'), t('مبلل', 'Wet'), t('صغير', 'Small')]) head.append(element('th', h));
  table.append(head);
  puzzle.objects.forEach(o => {
    const tr = element('tr');
    tr.append(element('th', t(...o.name)));
    o.traits.forEach(v => tr.append(element('td', v ? t('نعم', 'yes') : t('لا', 'no'))));
    table.append(tr);
  });
  const scroll = group('b4-scroll'); scroll.append(table); root.append(scroll);
  const choices = group('b4-choices');
  puzzle.objects.forEach((o, i) => {
    const b = button(t(...o.name), () => {
      if (i === puzzle.target) view.win({...state, step: 3, answers: [state.answers[0], state.answers[1], i], solved: true}, t('أُغلقت القضية.', 'The case is closed.'));
      else view.mistake(state, 'object-' + i, t('هذا الغرض لا يطابق كل الآثار.', 'This object does not match every trace.'));
    }, '', 'object-' + i);
    b.disabled = view.phase !== 'play';
    choices.append(b);
  });
  root.append(choices);
}

function render(view) {
  const {root, t, state, puzzle} = view;
  root.append(element('p', t('قضية قصيرة من ثلاث خطوات مترابطة: رتّب الأحداث، ثم اعرف من كان في مكان الحادثة، ثم حدّد الغرض من آثاره.',
    'A short case in three linked steps: order the events, find who was at the scene, then identify the object from its traces.')));
  root.append(steps(state, t));
  if (view.phase !== 'play' && state.solved) {
    root.append(element('p', t('الخلاصة: وقعت الحادثة وقت «', 'Summary: the incident happened when “') + t(...puzzle.events[puzzle.order[1]]) + t('»، وكان ', '”, and ') + t(...puzzle.people[puzzle.culprit]) + t(' في ', ' was in ') + t(...PLACES[puzzle.scene]) + t('، والغرض هو ', ', and the object was ') + t(...puzzle.objects[puzzle.target].name) + '.', 'b4-explain'));
    return;
  }
  if (state.step === 0) stepTimeline(view);
  else if (state.step === 1) stepAlibi(view);
  else stepTrace(view);
}

function hint(game, puzzle, n) {
  if (game.step === 0) {
    const first = puzzle.order[0];
    return {note: ['الحدث الأقدم هو «' + puzzle.events[first][0] + '».', 'The earliest event is “' + puzzle.events[first][1] + '”.']};
  }
  if (game.step === 1) {
    const others = puzzle.people.filter((_, i) => i !== puzzle.culprit);
    const o = others[n % others.length];
    return {note: ['«' + o[0] + '» ليس الفاعل.', '“' + o[1].replace(/^the /, 'The ') + '” is not the culprit.']};
  }
  const [k, v] = puzzle.traitClues[0];
  const eliminated = puzzle.objects.findIndex((o, i) => i !== puzzle.target && o.traits[k] !== v);
  if (eliminated >= 0) return {note: ['«' + puzzle.objects[eliminated].name[0] + '» لا يطابق الأثر الأول.', '“' + puzzle.objects[eliminated].name[1].replace(/^an? /, '') + '” does not match the first trace.']};
  return {note: ['طابق الأثر الأول أولًا.', 'Match the first trace first.']};
}

startGame({
  id: 'tonight-case',
  title: ['ليلة لا تنتهي', 'The Night Without End'],
  intro: ['قضية قصيرة جديدة كل ليلة بتوقيت الرياض، من ثلاث خطوات استدلال.', 'A new short case every night on Riyadh time, in three deduction steps.'],
  rules: [
    ['القضية الرسمية تتغير عند منتصف الليل بتوقيت الرياض، وهي نفسها لكل اللاعبين.', 'The official case changes at midnight Riyadh time and is the same for every player.'],
    ['ثلاث خطوات: ترتيب الأحداث، ثم من كان في المكان، ثم مطابقة الأثر.', 'Three steps: order the events, find who was there, then match the trace.'],
    ['ثلاثة تلميحات فقط للقضية كلها، ولكل تلميح ثمن من النقاط.', 'Only three hints for the whole case, each costing points.'],
    ['«جولة تدريب جديدة» تولّد قضية أخرى للتدريب دون تغيير قضية الليلة.', '“New practice round” generates another case for practice without changing tonight’s case.'],
  ],
  levels: 1,
  nightly: {
    today: () => ({key: dayKey(), seed: seedForDay()}),
    label: (key, t) => '\u2066' + key + '\u2069',
  },
  create, fresh, valid, render, hint,
});

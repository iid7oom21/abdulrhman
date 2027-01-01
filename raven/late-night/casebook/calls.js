import {startGame, element, button, group} from './kit.js?v=polish-1';
import {create, fresh, valid, ALIAS} from './calls-rules.js';

const NS = 'http://www.w3.org/2000/svg';
const digits = (text, lang) => lang === 'ar' ? String(text).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(text);
const STATUS = {'no-answer': ['لم يرد', 'no answer'], busy: ['مشغول', 'busy']};

function svg(tag, attrs) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
}

function nameOf(puzzle, call, side, t) {
  const person = call[side];
  if (call.alias && person === puzzle.answer) return t(...ALIAS);
  return t(...puzzle.people[person]);
}

function graph(puzzle, t, lang) {
  const n = puzzle.people.length;
  const nodes = puzzle.people.map((p, i) => ({label: t(...p), i}));
  if (puzzle.alias) nodes.push({label: t(...ALIAS), i: -1});
  const W = 360, H = 280, cx = W / 2, cy = H / 2, R = 118;
  const pos = nodes.map((_, k) => {
    const a = -Math.PI / 2 + (2 * Math.PI * k) / nodes.length;
    return [cx + 150 * Math.cos(a), cy + R * Math.sin(a)];
  });
  const indexOf = (call, side) => (call.alias && call[side] === puzzle.answer) ? nodes.length - 1 : call[side];
  const el = svg('svg', {viewBox: '0 0 ' + W + ' ' + H, class: 'b4-svg', role: 'img'});
  el.setAttribute('aria-label', t('رسم شبكة المكالمات؛ التفاصيل الكاملة في الجدول أسفله.', 'Call network drawing; full details are in the table below.'));
  for (const c of puzzle.calls) {
    const [x1, y1] = pos[indexOf(c, 'from')], [x2, y2] = pos[indexOf(c, 'to')];
    const line = svg('line', {x1, y1, x2, y2, stroke: c.status === 'answered' ? '#8cc4e4' : '#b84a41', 'stroke-width': c.status === 'answered' ? 1.6 : 1.2, opacity: 0.8});
    if (c.status !== 'answered') line.setAttribute('stroke-dasharray', '4 4');
    el.append(line);
  }
  nodes.forEach((node, k) => {
    const [x, y] = pos[k];
    el.append(svg('circle', {cx: x, cy: y, r: 17, fill: node.i === -1 ? '#3b2630' : '#0f1e32', stroke: '#8cc4e4', 'stroke-width': 1.5}));
    const label = svg('text', {x, y: y + 6, fill: '#e8eef3', 'font-size': 18, 'text-anchor': 'middle'});
    label.textContent = digits(k + 1, lang);
    el.append(label);
  });
  return el;
}

function render(view) {
  const {root, t, lang, puzzle, state} = view;
  root.append(element('p', t('في السجل مكالمات بين أشخاص. الوسيط المخفي هو الشخص الوحيد الذي ربط بين مجموعتين لا تتصل إحداهما بالأخرى مباشرة. المكالمة التي لم يُرد عليها أو كان الخط فيها مشغولًا ليست حديثًا.',
    'The log lists calls between people. The hidden connector is the only person who linked two groups that never talked to each other directly. A call with no answer or a busy line is not a conversation.')));
  if (puzzle.level >= 2) {
    const clueTime = digits(String(Math.floor(puzzle.clue / 60)).padStart(2, '0') + ':' + String(puzzle.clue % 60).padStart(2, '0'), lang);
    root.append(element('p', t('في هذه المرحلة يظهر «الخط الثاني» في السجل، وصاحبه شخص واحد. وقت المكالمة ' + clueTime + ' كان كل شخص في مكالمة أخرى، باستثناء صاحب الخط الثاني والطرف الذي تحدث معه.',
      'At this level a “Second line” appears in the log, belonging to one person. At ' + clueTime + ', everyone was on another call except the owner of the second line and the person they spoke with.'), 'b4-note'));
  }
  root.append(graph(puzzle, t, lang));
  const key = element('ul', null, 'b4-nodes');
  const nodeNames = [...puzzle.people.map(p => t(...p)), ...(puzzle.alias ? [t(...ALIAS)] : [])];
  nodeNames.forEach((name, i) => key.append(element('li', digits(i + 1, lang) + ' · ' + name)));
  root.append(key);
  const legend = group('b4-legend');
  const a = element('span', t('مكالمة تمّت', 'Answered call')); a.style.color = '#8cc4e4';
  const b = element('span', t('لم تتم (لم يرد / مشغول)', 'Not connected (no answer / busy)')); b.style.color = '#e08a82';
  legend.append(a, b); root.append(legend);

  const table = element('table', null, 'b4-table');
  const head = element('tr');
  for (const h of [t('الوقت', 'Time'), t('من', 'From'), t('إلى', 'To'), t('الحالة', 'Status')]) head.append(element('th', h));
  table.append(head);
  for (const c of puzzle.calls) {
    const tr = element('tr');
    tr.append(element('td', digits(c.time, lang)), element('td', nameOf(puzzle, c, 'from', t)), element('td', nameOf(puzzle, c, 'to', t)));
    tr.append(element('td', c.status === 'answered' ? t('تمّت · ', 'answered · ') + digits(c.dur, lang) + t(' د', ' min') : t(...STATUS[c.status])));
    table.append(tr);
  }
  const scroll = group('b4-scroll'); scroll.append(table); root.append(scroll);

  root.append(element('h3', t('من هو الوسيط المخفي؟', 'Who is the hidden connector?')));
  const choices = group('b4-choices');
  puzzle.people.forEach((p, i) => {
    const wrong = state.wrong.includes(i);
    const btn = button(t(...p) + (wrong ? t(' · خطأ', ' · wrong') : ''), () => {
      if (i === puzzle.answer) view.win({...state, picked: i, solved: true}, t('صحيح، هذا هو الوسيط.', 'Correct, that is the connector.'));
      else view.mistake({...state, wrong: [...state.wrong, i]}, 'call-' + i, t('ليس هو. تتبّع المكالمات التي تمّت فقط.', 'Not this one. Follow only the calls that connected.'));
    }, wrong ? 'b4-wrong' : '', 'call-' + i);
    btn.disabled = wrong || view.phase !== 'play';
    btn.setAttribute('aria-pressed', String(state.picked === i));
    choices.append(btn);
  });
  root.append(choices);
}

function hint(game, puzzle, n) {
  const adj = puzzle.people.map(() => new Set());
  for (const c of puzzle.calls) if (c.status === 'answered' && !c.alias) { adj[c.from].add(c.to); adj[c.to].add(c.from); }
  if (n === 0) return {note: ['تجاهل المكالمات التي لم تتم، وارسم خطوط المكالمات التي تمّت فقط.', 'Ignore calls that did not connect, and draw only the calls that were answered.']};
  if (n === 1) return {note: ['ابحث عن الشخص الذي لو حُذف من الشبكة لانقسم الباقون إلى مجموعتين لا تصل إحداهما للأخرى.', 'Look for the person whose removal would split everyone else into two groups that cannot reach each other.']};
  const k = puzzle.answer;
  return {note: ['الوسيط تحدث مع ' + adj[k].size + ' أشخاص من خطه المعروف' + (puzzle.alias ? '، واستخدم الخط الثاني أيضًا.' : '.'),
    'The connector talked with ' + adj[k].size + ' people from their known line' + (puzzle.alias ? ', and also used the second line.' : '.')]};
}

function explain(puzzle, game, t) {
  return t('الوسيط المخفي هو ', 'The hidden connector is ') + t(...puzzle.people[puzzle.answer]) + '.';
}

startGame({
  id: 'last-call',
  title: ['رنين بعد منتصف الليل', 'A Ring After Midnight'],
  intro: ['اقرأ سجل المكالمات كشبكة علاقات، واستنتج من هو الوسيط المخفي.', 'Read the call log as a network of contacts and deduce the hidden connector.'],
  rules: [
    ['كل سطر في السجل مكالمة: الوقت، المتصل، المتلقّي، وهل تمّت.', 'Each log line is a call: time, caller, receiver, and whether it connected.'],
    ['الوسيط هو الشخص الوحيد الذي يصل بين مجموعتين.', 'The connector is the only person linking two groups.'],
    ['المكالمات التي لم يُرد عليها لا تُحسب تواصلًا.', 'Unanswered calls do not count as contact.'],
    ['ثلاث مراحل تتصاعد في الصعوبة، ولكل مرحلة سجل مولّد جديد.', 'Three levels rise in difficulty, each with a newly generated log.'],
  ],
  create, fresh, valid, render, hint, explain,
});

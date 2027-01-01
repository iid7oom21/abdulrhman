// الشاهد الثالث / The Third Witness
import {startGame, element, group, button} from './kit.js';
import {WITNESSES, claimState, slotLabel, create, fresh, valid} from './third-witness-rules.js';

const SVG = 'http://www.w3.org/2000/svg';
const MAX_TRIES = 3;
function svg(tag, attrs = {}) {
  const node = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function claimText(c, puzzle, t, lang) {
  const ev = i => t(...puzzle.events[i]);
  const time = s => slotLabel(puzzle.times[s], lang);
  switch (c.k) {
    case 'at': return t('وصل ' + ev(c.e) + ' الساعة ' + time(c.s) + '.', ev(c.e)[0].toUpperCase() + ev(c.e).slice(1) + ' arrived at ' + time(c.s) + '.');
    case 'before': return t('وصل ' + ev(c.a) + ' قبل ' + ev(c.b) + '.', cap(ev(c.a)) + ' arrived before ' + ev(c.b) + '.');
    case 'right': return t('وصل ' + ev(c.b) + ' بعد ' + ev(c.a) + ' مباشرة.', cap(ev(c.b)) + ' arrived immediately after ' + ev(c.a) + '.');
    case 'first': return t(ev(c.e) + ' أول من وصل.', cap(ev(c.e)) + ' arrived first.');
    case 'last': return t(ev(c.e) + ' آخر من وصل.', cap(ev(c.e)) + ' arrived last.');
  }
  return '';
}
const cap = s => s[0].toUpperCase() + s.slice(1);

function clock(view, state) {
  const {puzzle, t, lang} = view;
  const n = puzzle.n;
  const box = svg('svg', {viewBox: '0 0 320 320', class: 'tw-clock', role: 'group', 'aria-label': t('ساعة الخط الزمني', 'Timeline clock')});
  box.append(svg('circle', {cx: 160, cy: 160, r: 150, fill: '#050b14', stroke: '#1a2b40', 'stroke-width': 2}));
  box.append(svg('circle', {cx: 160, cy: 160, r: 104, fill: 'none', stroke: '#1a2b40', 'stroke-width': 1}));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    box.append(svg('line', {x1: 160 + Math.sin(a) * 140, y1: 160 - Math.cos(a) * 140, x2: 160 + Math.sin(a) * 150, y2: 160 - Math.cos(a) * 150, stroke: '#4f7396', 'stroke-width': i % 3 ? 1 : 3}));
  }
  // Hands fixed at the start of the evening, purely decorative.
  box.append(svg('line', {x1: 160, y1: 160, x2: 160, y2: 112, stroke: '#8cc4e4', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .5}));
  box.append(svg('line', {x1: 160, y1: 160, x2: 128, y2: 178, stroke: '#8cc4e4', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: .5}));
  for (let s = 0; s < n; s++) {
    const a = (s / n) * Math.PI * 2;
    const x = 160 + Math.sin(a) * 104, y = 160 - Math.cos(a) * 104;
    const g = svg('g', {class: 'tw-slot', tabindex: view.phase === 'play' ? 0 : -1, role: 'button'});
    g.dataset.focusKey = 'tw-slot-' + s;
    const who = state.placed[s];
    const label = slotLabel(puzzle.times[s], lang) + ' — ' + (who === null ? t('فارغ', 'empty') : t(...puzzle.events[who]));
    g.setAttribute('aria-label', label);
    g.setAttribute('aria-pressed', String(state.picked !== null && who === null));
    g.append(svg('circle', {cx: x, cy: y, r: 34}));
    const time = svg('text', {x, y: y - 8, class: 'tw-time', 'font-size': 13});
    time.textContent = slotLabel(puzzle.times[s], lang);
    const name = svg('text', {x, y: y + 12, 'font-size': 13});
    name.textContent = who === null ? '—' : t(...puzzle.events[who]);
    g.append(time, name);
    const pick = () => onSlot(view, s);
    g.addEventListener('click', pick);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    box.append(g);
  }
  return box;
}

function onSlot(view, s) {
  if (view.phase !== 'play') return;
  const state = structuredClone(view.state);
  const here = state.placed[s];
  if (state.picked === null) {
    if (here === null) { view.announce(view.t('اختر شخصًا من القائمة أولًا.', 'Pick a person from the list first.')); return; }
    state.placed[s] = null; state.picked = here;
    view.update(state, 'tw-event-' + here, view.t('رُفع ' + view.t(...view.puzzle.events[here]) + ' من الساعة.', cap(view.t(...view.puzzle.events[here])) + ' was lifted off the clock.'));
    return;
  }
  const picked = state.picked;
  const prev = state.placed.indexOf(picked);
  // If the picked person already sits elsewhere and the target is taken, the two swap places.
  if (prev !== -1) state.placed[prev] = here;
  state.placed[s] = picked;
  state.picked = null;
  view.update(state, 'tw-slot-' + s);
}

function render(view) {
  const {root, t, lang, puzzle, state} = view;
  const layout = group('tw-layout');
  const left = group('my-panel');
  left.append(element('h3', t('ساعة الليلة', 'The clock of the night')));
  left.append(element('p', t('اختر شخصًا ثم اختر وقت وصوله على الساعة. اضغط خانة ممتلئة لرفع صاحبها.', 'Pick a person, then pick their arrival time on the clock. Press a filled slot to lift its person.'), 'my-note'));
  left.append(clock(view, state));
  const tray = group('tw-events');
  tray.setAttribute('role', 'group'); tray.setAttribute('aria-label', t('الأشخاص', 'People'));
  puzzle.events.forEach((ev, i) => {
    const placedAt = state.placed.indexOf(i);
    const b = button(t(...ev) + (placedAt !== -1 ? ' · ' + slotLabel(puzzle.times[placedAt], lang) : ''), () => {
      if (view.phase !== 'play') return;
      const next = structuredClone(state);
      next.picked = next.picked === i ? null : i;
      view.update(next, 'tw-event-' + i);
    }, 'my-choice', 'tw-event-' + i);
    b.setAttribute('aria-pressed', String(state.picked === i));
    b.disabled = view.phase !== 'play';
    if (placedAt !== -1) b.classList.add('my-good');
    tray.append(b);
  });
  left.append(tray);
  const actions = group('my-row');
  const submit = button(t('اعتمد الخط الزمني', 'Confirm the timeline'), () => {
    if (state.placed.includes(null)) { view.announce(t('ضع كل الأشخاص على الساعة أولًا.', 'Place everyone on the clock first.')); return; }
    if (state.placed.every((e, s) => e === puzzle.order[s])) view.win(null, t('الخط الزمني صحيح.', 'The timeline is correct.'));
    else {
      const tries = state.tries + 1;
      const next = {...structuredClone(state), tries};
      const msg = t('هذا الترتيب لا يصمد أمام الشهادات. المحاولات المتبقية: ', 'This order does not hold up against the testimonies. Attempts left: ') + view.fmt(MAX_TRIES - tries);
      if (tries >= MAX_TRIES) view.lose({...next, placed: puzzle.order.slice()}, 'my-next', t('انتهت المحاولات. الخط الزمني الصحيح معروض على الساعة.', 'No attempts left. The correct timeline is shown on the clock.'));
      else view.mistake(next, 'tw-submit', msg);
    }
  }, 'my-primary', 'tw-submit');
  submit.disabled = view.phase !== 'play';
  actions.append(submit, element('span', t('المحاولات المتبقية: ', 'Attempts left: ') + view.fmt(MAX_TRIES - state.tries), 'my-note'));
  left.append(actions);

  const right = group('');
  right.append(element('h3', t('الشهادات', 'Testimonies')));
  right.append(element('p', t('شاهدان يقولان الحقيقة كاملة، وواحد كل أقواله كاذبة. لا نعرف من هو.', 'Two witnesses tell the whole truth, and one witness has every statement false. We do not know which.'), 'my-note'));
  puzzle.witnesses.forEach((w, i) => {
    const card = group('my-panel tw-witness');
    const flag = state.flags[i];
    if (flag) card.dataset.flag = flag;
    const head = element('h3', t(...WITNESSES[i]));
    if (flag) head.append(element('span', flag === 'liar' ? t('كاذب', 'lying') : t('صادق', 'truthful'), 'my-tag'));
    card.append(head);
    const list = element('ul');
    for (const c of w.claims) {
      const li = element('li', claimText(c, puzzle, t, lang), 'tw-claim');
      const st = claimState(c, state.placed);
      li.dataset.state = st;
      li.append(element('span', st === 'clash' ? t('يناقض وضعك الحالي', 'contradicts your placement') : st === 'fits' ? t('يتفق مع وضعك', 'fits your placement') : t('لم يُحسم بعد', 'not settled yet'), 'my-tag'));
      list.append(li);
    }
    card.append(list);
    right.append(card);
  });
  layout.append(left, right);
  root.append(layout);
}

function hint(game, puzzle, n) {
  const next = structuredClone(game);
  if (n === 0) {
    const truthful = [0, 1, 2].filter(i => i !== puzzle.liar);
    const w = truthful[0];
    next.flags[w] = 'truth';
    return {game: next, note: [WITNESSES[w][0] + ' يقول الحقيقة.', WITNESSES[w][1] + ' is telling the truth.']};
  }
  if (n === 1) {
    next.flags[puzzle.liar] = 'liar';
    return {game: next, note: [WITNESSES[puzzle.liar][0] + ' هو الكاذب؛ كل أقواله عكس الحقيقة.', WITNESSES[puzzle.liar][1] + ' is the liar; every statement there is false.']};
  }
  const s = next.placed.findIndex((e, slot) => e !== puzzle.order[slot]);
  if (s === -1) return {game: next, note: ['وضعك الحالي صحيح.', 'Your current placement is correct.']};
  const e = puzzle.order[s];
  const prev = next.placed.indexOf(e);
  const displaced = next.placed[s];
  next.placed[s] = e;
  if (prev !== -1) next.placed[prev] = displaced;
  next.picked = null;
  return {game: next, note: ['وُضع ' + puzzle.events[e][0] + ' في وقته الصحيح.', cap(puzzle.events[e][1]) + ' was placed at the correct time.']};
}

startGame({
  id: 'third-witness',
  title: ['الشاهد الثالث', 'The Third Witness'],
  intro: ['أعد بناء ترتيب الوصول على الساعة من ثلاث شهادات متعارضة.', 'Rebuild the order of arrival on the clock from three conflicting testimonies.'],
  rules: [
    ['ثلاثة شهود يصفون ترتيب وصول أشخاص في سهرة واحدة.', 'Three witnesses describe the order in which people arrived at one evening gathering.'],
    ['شاهدان صادقان تمامًا، وشاهد واحد كل أقواله كاذبة، ولا تعرف من هو.', 'Two witnesses are fully truthful; one witness has every statement false, and you do not know which.'],
    ['ضع كل شخص في وقت وصوله على الساعة. القول الذي يناقض وضعك الحالي يُضاء بالأحمر.', 'Place each person at their arrival time on the clock. A statement that contradicts your placement lights up red.'],
    ['اعتمد الخط الزمني حين تقتنع. لك ثلاث محاولات في كل مرحلة.', 'Confirm the timeline when you are sure. You have three attempts per level.'],
    ['كل مرحلة لغز جديد مولّد، والجولة الجديدة تولّد ألغازًا أخرى.', 'Each level is a newly generated puzzle, and a new run generates different ones.'],
  ],
  create, fresh, valid, render, hint,
});

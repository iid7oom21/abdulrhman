// مائدة الكراسي الفارغة — seat the guests using the clues.
import {startGame, element, group, button} from '../kit.js';
import {create, fresh, valid, clueText, violated, solutions} from './rules.js';

function seatPositions(n) {
  const out = [];
  for (let s = 0; s < n; s++) {
    const a = Math.PI / 2 + (s / n) * Math.PI * 2; // seat 0 at the bottom, clockwise on screen
    out.push([50 + Math.cos(a) * 38, 50 + Math.sin(a) * 38]);
  }
  return out;
}

function render(view) {
  const {root, t, puzzle, state, phase, fmt} = view;
  root.append(element('p', t(
    'عدد الكراسي حول المائدة المستديرة: ' + fmt(puzzle.seats) + '، وبعضها فارغ. اختر ضيفًا ثم اختر كرسيه. «اليمين» و«اليسار» كما يراهما الجالس ووجهه نحو وسط المائدة.',
    'A round table with ' + fmt(puzzle.seats) + ' chairs, some of them empty. Pick a guest, then pick a chair. “Right” and “left” are as seen by the seated person facing the centre of the table.')));
  const layout = group('ec-layout');

  const table = group('ec-table');
  table.setAttribute('role', 'group');
  table.setAttribute('aria-label', t('الكراسي حول المائدة', 'Chairs around the table'));
  const disc = element('div', null, 'ec-disc');
  disc.setAttribute('aria-hidden', 'true');
  disc.append(element('span', t('المائدة', 'Table')));
  table.append(disc);
  const pos = seatPositions(puzzle.seats);
  for (let s = 0; s < puzzle.seats; s++) {
    const guest = state.place.indexOf(s);
    const label = t('مقعد ', 'Seat ') + fmt(s + 1) + (s === 0 ? t('، مقعد المضيف', ', host chair') : '') + ': ' +
      (guest >= 0 ? t(...puzzle.names[guest]) : t('فارغ', 'empty'));
    const b = button('', () => {
      if (phase !== 'play') return;
      const place = state.place.slice();
      if (state.picked === null) {
        if (guest > 0) view.update({...state, place: place.map((v, i) => i === guest ? null : v), picked: guest}, 'ec-seat-' + s, t('رُفع الضيف من المقعد. اختر له مقعدًا.', 'Guest lifted. Choose a seat for them.'));
        else if (guest === 0) view.announce(t('صاحب المقعد المضيف ثابت في مقعده.', 'The host-chair guest stays in place.'));
        return;
      }
      if (guest === state.picked) { place[guest] = null; view.update({...state, place, picked: null}, 'ec-seat-' + s); return; }
      if (guest === 0) { view.announce(t('هذا مقعد المضيف.', 'This is the host chair.')); return; }
      if (guest > 0) place[guest] = null;
      place[state.picked] = s;
      view.update({...state, place, picked: null}, 'ec-seat-' + s, label);
    }, 'ec-seat');
    b.style.left = pos[s][0] + '%';
    b.style.top = pos[s][1] + '%';
    b.dataset.focusKey = 'ec-seat-' + s;
    b.dataset.seat = String(s);
    b.setAttribute('aria-label', label);
    if (s === 0) b.dataset.host = 'true';
    if (guest >= 0) b.dataset.filled = 'true';
    b.disabled = phase !== 'play';
    b.append(element('span', fmt(s + 1), 'ec-num'));
    b.append(element('span', guest >= 0 ? t(...puzzle.names[guest]) : (s === 0 ? '' : t('فارغ', 'empty')), 'ec-who'));
    table.append(b);
  }
  layout.append(table);

  const side = group('ec-side');
  const guests = group('my-panel ec-guests');
  guests.append(element('h3', t('الضيوف', 'Guests')));
  const row = group('ec-guest-list');
  puzzle.names.forEach((nm, i) => {
    const seated = state.place[i] !== null;
    const b = button(t(...nm) + (seated ? ' · ' + t('مقعد ', 'seat ') + fmt(state.place[i] + 1) : ''), () => {
      if (phase !== 'play' || i === 0) return;
      view.update({...state, picked: state.picked === i ? null : i}, 'ec-guest-' + i);
    }, 'my-choice ec-guest');
    b.setAttribute('aria-pressed', String(state.picked === i));
    b.dataset.focusKey = 'ec-guest-' + i;
    b.disabled = phase !== 'play' || i === 0;
    row.append(b);
  });
  guests.append(row);
  side.append(guests);

  const clues = group('my-panel ec-clues');
  clues.append(element('h3', t('الأدلة', 'Clues')));
  const ol = element('ol');
  const bad = violated(puzzle, state.place);
  puzzle.clues.forEach((c, i) => {
    const li = element('li', t(...clueText(puzzle, c)));
    if (bad.includes(i)) { li.dataset.state = 'clash'; li.append(element('span', t(' — لا يتحقق في ترتيبك', ' — not met by your seating'), 'my-tag')); }
    else if (state.place.every(v => v !== null)) { li.dataset.state = 'fits'; }
    ol.append(li);
  });
  clues.append(ol);
  side.append(clues);
  layout.append(side);
  root.append(layout);

  if (phase === 'play') {
    root.append(group('my-controls', button(t('اعتمد الترتيب', 'Submit seating'), () => {
      if (state.place.some(v => v === null)) { view.announce(t('أجلس كل الضيوف أولًا.', 'Seat every guest first.')); return; }
      if (violated(puzzle, state.place).length === 0) view.win({...state, solved: true}, t('الترتيب يطابق كل الأدلة.', 'The seating matches every clue.'));
      else view.mistake(null, 'ec-submit', t('بعض الأدلة لا تتحقق. الأدلة المتعارضة معلّمة.', 'Some clues are not met. The conflicting clues are marked.'));
    }, 'my-primary', 'ec-submit')));
  } else if (!state.solved) {
    const sol = puzzle.solution;
    root.append(element('p', t('الترتيب الصحيح: ', 'Correct seating: ') + sol.map((s, i) => t(...puzzle.names[i]) + ' — ' + t('مقعد ', 'seat ') + fmt(s + 1)).join(t('، ', ', ')), 'ec-answer'));
  }
}

function hint(game, puzzle, n) {
  const sol = solutions(puzzle)[0] || puzzle.solution;
  const i = puzzle.names.findIndex((_, k) => k > 0 && game.place[k] !== sol[k]);
  if (i < 0) return {game, note: ['ترتيبك الحالي صحيح، اعتمدْه.', 'Your current seating is correct; submit it.']};
  const place = game.place.slice();
  const occupant = place.indexOf(sol[i]);
  if (occupant > 0) place[occupant] = null;
  place[i] = sol[i];
  const verb = ['عازفة الكمان', 'صانعة الساعات'].includes(puzzle.names[i][0]) ? 'تجلس' : 'يجلس';
  const nm = puzzle.names[i];
  return {game: {...game, place, picked: null}, note: [nm[0] + ' ' + verb + ' في المقعد ' + (sol[i] + 1) + '.', nm[1] + ' sits in seat ' + (sol[i] + 1) + '.']};
}

startGame({
  id: 'empty-chairs',
  title: ['مائدة الكراسي الفارغة', 'The Table of Empty Chairs'],
  intro: ['ضيوف وكراسٍ فارغة حول مائدة مستديرة. الأدلة وحدها تحدد مكان كل ضيف.', 'Guests and empty chairs around a round table. The clues alone fix where each guest sits.'],
  rules: [
    ['ضيف المقعد المضيف (المقعد ١) ثابت، وبقية الضيوف يجلسون حسب الأدلة.', 'The guest in the host chair (seat 1) is fixed; the other guests sit according to the clues.'],
    ['اختر ضيفًا من القائمة ثم اضغط كرسيًا. اضغط كرسيًا مشغولًا بدون اختيار لترفع صاحبه.', 'Pick a guest from the list, then press a chair. Press an occupied chair with no guest picked to lift its occupant.'],
    ['كل لغز له حل واحد فقط. اعتمد الترتيب عندما يطابق كل الأدلة.', 'Every puzzle has exactly one solution. Submit when your seating meets every clue.'],
  ],
  create, fresh, valid, render, hint,
});

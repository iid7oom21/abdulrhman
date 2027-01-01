// سونار الميناء — find hidden objects by firing sonar pulses and reading the results.
import {startGame, element, group, button} from '../kit.js?v=polish-1';
import {create, fire, ports} from './rules.js';

function fresh(puzzle) { return {shots: [], marks: [], solved: false}; }
function valid(game, puzzle) {
  if (!game || !Array.isArray(game.shots) || !Array.isArray(game.marks)) return false;
  const P = ports(puzzle.size).length;
  if (!game.shots.every(s => Number.isInteger(s) && s >= 0 && s < P)) return false;
  if (new Set(game.shots).size !== game.shots.length) return false;
  if (!game.marks.every(m => Number.isInteger(m) && m >= 0 && m < puzzle.size * puzzle.size)) return false;
  return typeof game.solved === 'boolean';
}

function resultText(result, t, fmt) {
  if (result.kind === 'hit') return t('اصطدام', 'Hit');
  if (result.kind === 'reflect') return t('انعكاس', 'Reflection');
  return t('خرج من ', 'Exit ') + fmt(result.port + 1);
}

function render(view) {
  const {root, t, puzzle, state, phase, fmt} = view;
  const size = puzzle.size;
  const P = ports(size);
  root.append(element('p', t(
    'عدد الصناديق الغارقة في قاع الميناء: ' + fmt(puzzle.objects.length) + '. أطلق نبضة من أي منفذ حول الشبكة واقرأ النتيجة: «اصطدام» إن قابل الصندوق مباشرة، «انعكاس» إن عاد من المنفذ نفسه، أو رقم المنفذ الذي خرجت منه بعد انعطافها. النبضات المتاحة: ' + fmt(puzzle.probes) + '.',
    'On the harbour floor lie ' + fmt(puzzle.objects.length) + ' sunken crates. Fire a pulse from any port around the grid and read the result: “Hit” if it meets a crate head-on, “Reflection” if it returns from the same port, or the number of the port it left from after bending. Pulses available: ' + fmt(puzzle.probes) + '.')));
  root.append(element('p', t(
    'قبل أن تدخل النبضة خلية تالية، إذا وُجد صندوق في إحدى الخليتين المجاورتين لليسار أو اليمين تنعطف النبضة بعيدًا عنه بزاوية قائمة. تشير الحروف إلى: H اصطدام، R انعكاس. حدّد أماكن الصناديق ثم اعتمد.',
    'Before a pulse enters the next cell, a crate immediately to the left or right of that cell bends the pulse away at a right angle. H means hit and R means reflection. Mark the crate positions, then submit.'), 'my-note'));

  const layout = group('sn-layout');
  const board = group('sn-board');
  board.dir = 'ltr';
  board.style.setProperty('--sn-size', String(size));
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', t('شبكة السونار', 'Sonar grid'));
  const shotAt = port => state.shots.includes(port);
  const portButton = (p, i) => {
    const b = button('', () => {
      if (phase !== 'play' || shotAt(i)) return;
      if (state.shots.length >= puzzle.probes) { view.announce(t('انتهت النبضات المتاحة. حدّد الصناديق واعتمد.', 'No pulses left. Mark the crates and submit.')); return; }
      const r = fire(puzzle, i);
      view.update({...state, shots: [...state.shots, i]}, 'sn-port-' + i, t('المنفذ ', 'Port ') + fmt(i + 1) + ': ' + resultText(r, t, fmt));
    }, 'sn-port');
    b.dataset.focusKey = 'sn-port-' + i;
    b.dataset.port = String(i);
    const r = shotAt(i) ? fire(puzzle, i) : null;
    if (r) { b.dataset.result = r.kind; if (r.kind === 'exit') b.dataset.exit = String(r.port); }
    b.disabled = phase !== 'play' || shotAt(i);
    b.append(element('span', fmt(i + 1), 'sn-port-num'));
    if (r) b.append(element('span', r.kind === 'hit' ? 'H' : r.kind === 'reflect' ? 'R' : fmt(r.port + 1), 'sn-port-res'));
    b.setAttribute('aria-label', t('منفذ ', 'Port ') + fmt(i + 1) + (r ? ': ' + resultText(r, t, fmt) : t(' — أطلق نبضة', ' — fire a pulse')));
    return b;
  };
  // Build a (size+2) square: ports on the border, cells inside.
  const corner = () => { const c = element('span', '', 'sn-corner'); c.setAttribute('aria-hidden', 'true'); return c; };
  board.append(corner());
  for (let c = 0; c < size; c++) board.append(portButton(P[c], c));
  board.append(corner());
  for (let r = 0; r < size; r++) {
    const leftIdx = P.findIndex(p => p.side === 'left' && p.y === r);
    const rightIdx = P.findIndex(p => p.side === 'right' && p.y === r);
    board.append(portButton(P[leftIdx], leftIdx));
    for (let c = 0; c < size; c++) {
      const idx = r * size + c;
      const marked = state.marks.includes(idx);
      const b = button('', () => {
        if (phase !== 'play') return;
        let marks;
        if (marked) marks = state.marks.filter(m => m !== idx);
        else if (state.marks.length >= puzzle.objects.length) { view.announce(t('حددت كل الصناديق. أزل علامة قبل إضافة غيرها.', 'All crates are marked. Remove a mark before adding another.')); return; }
        else marks = [...state.marks, idx];
        view.update({...state, marks}, 'sn-cell-' + idx);
      }, 'sn-cell');
      b.dataset.focusKey = 'sn-cell-' + idx;
      b.dataset.cell = String(idx);
      b.setAttribute('aria-pressed', String(marked));
      b.setAttribute('aria-label', t('صف ', 'Row ') + fmt(r + 1) + t('، عمود ', ', column ') + fmt(c + 1) + (marked ? t('، معلّم', ', marked') : ''));
      b.disabled = phase !== 'play';
      if (marked) b.append(element('span', '◆', 'sn-mark'));
      if (phase !== 'play') {
        const isObj = puzzle.objects.includes(idx);
        if (isObj) b.dataset.truth = 'object';
        if (marked && !isObj) b.dataset.truth = 'wrong';
      }
      board.append(b);
    }
    board.append(portButton(P[rightIdx], rightIdx));
  }
  board.append(corner());
  for (let c = 0; c < size; c++) {
    const i = P.findIndex(p => p.side === 'bottom' && p.x === c);
    board.append(portButton(P[i], i));
  }
  board.append(corner());
  layout.append(board);

  const log = group('my-panel sn-log');
  log.append(element('h3', t('سجل النبضات', 'Pulse log') + ' · ' + fmt(state.shots.length) + '/' + fmt(puzzle.probes)));
  if (!state.shots.length) log.append(element('p', t('لم تُطلق نبضات بعد.', 'No pulses fired yet.'), 'my-note'));
  const ul = element('ul');
  for (const s of state.shots) ul.append(element('li', t('المنفذ ', 'Port ') + fmt(s + 1) + ': ' + resultText(fire(puzzle, s), t, fmt)));
  log.append(ul);
  log.append(element('p', t('العلامات: ', 'Marks: ') + fmt(state.marks.length) + '/' + fmt(puzzle.objects.length), 'sn-marks'));
  layout.append(log);
  root.append(layout);

  if (phase === 'play') {
    root.append(group('my-controls', button(t('اعتمد المواقع', 'Submit positions'), () => {
      if (state.marks.length !== puzzle.objects.length) { view.announce(t('حدّد كل الصناديق أولًا.', 'Mark every crate first.')); return; }
      const ok = state.marks.every(m => puzzle.objects.includes(m));
      if (ok) view.win({...state, solved: true}, t('وجدت كل الصناديق.', 'You found every crate.'));
      else view.lose({...state}, t('بعض العلامات في غير مكانها. المواقع الصحيحة ظاهرة الآن.', 'Some marks are misplaced. The correct positions are now shown.'));
    }, 'my-primary', 'sn-submit')));
  }
}

function hint(game, puzzle, n) {
  const hidden = puzzle.objects.find(o => !game.marks.includes(o));
  if (hidden === undefined) return {game, note: ['علاماتك صحيحة.', 'Your marks are correct.']};
  const r = Math.floor(hidden / puzzle.size), c = hidden % puzzle.size;
  if (n === 0) return {game, note: ['أحد الصناديق في الصف ' + (r + 1) + '.', 'One crate is in row ' + (r + 1) + '.']};
  return {game, note: ['أحد الصناديق في الصف ' + (r + 1) + ' والعمود ' + (c + 1) + '.', 'One crate is in row ' + (r + 1) + ', column ' + (c + 1) + '.']};
}

startGame({
  id: 'harbour-sonar',
  title: ['صوتٌ من القاع', 'A Sound from the Depths'],
  intro: ['صناديق غارقة تحت شبكة الميناء. أطلق نبضات السونار واقرأ انحرافها لتحدد أماكنها.', 'Sunken crates under the harbour grid. Fire sonar pulses and read their deflections to locate them.'],
  rules: [
    ['اضغط منفذًا على حافة الشبكة لتطلق نبضة، وتظهر النتيجة على المنفذ وفي السجل.', 'Press a port on the edge of the grid to fire a pulse; the result appears on the port and in the log.'],
    ['النبضة تنعطف بزاوية قائمة إذا مرّت بمحاذاة صندوق، وتنعكس إذا انحرفت من الجانبين أو قبل دخولها.', 'A pulse turns at a right angle when it passes beside a crate, and reflects if bent from both sides or before entering.'],
    ['اضغط خلايا الشبكة لتعلّم أماكن الصناديق، ثم اعتمد. الاعتماد الخاطئ ينهي المرحلة.', 'Press grid cells to mark crate positions, then submit. A wrong submission ends the level.'],
  ],
  create, fresh, valid, render, hint,
});

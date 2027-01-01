// الرسالة المحترقة / The Burnt Letter
import {startGame, element, button, group} from './kit.js';
import {create, fresh, valid, gridOf, check, LEXICON} from './burnt-letter-rules.js';

const ROW_NAMES = [['الأول', 'first'], ['الثاني', 'second'], ['الثالث', 'third']];
const COL_NAMES = [['الأيمن', 'right'], ['الأوسط', 'middle'], ['الأيسر', 'left']];

function render(view) {
  const {root, t, puzzle, state, fmt} = view;
  const locked = view.phase !== 'play';
  const grid = gridOf(puzzle, state);
  const used = new Set(state.placed.filter(f => f !== null));

  const letter = group('my-panel bl-letter');
  letter.append(element('h2', t('الرسالة', 'The letter')));
  letter.append(element('p', t('الخانات المحروقة فارغة. اختر شظية ثم اضغط خانة محروقة لوضعها، أو اضغط خانة ممتلئة لاستعادة شظيتها.', 'Burnt cells are empty. Pick a fragment, then tap a burnt cell to place it, or tap a filled cell to take its fragment back.'), 'my-small'));
  const board = element('div', null, 'bl-grid');
  board.dir = 'rtl';
  board.setAttribute('role', 'grid');
  board.setAttribute('aria-label', t('شبكة الرسالة', 'Letter grid'));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const k = r * 3 + c;
    const given = puzzle.given[r][c] !== null;
    const ch = grid[r][c];
    const where = t('الصف ', 'Row ') + fmt(r + 1) + t('، العمود ', ', column ') + fmt(c + 1);
    if (given) {
      const cell = element('div', ch, 'bl-cell bl-given');
      cell.setAttribute('role', 'gridcell');
      cell.setAttribute('aria-label', where + t('، حرف ظاهر: ', ', visible letter: ') + ch);
      board.append(cell);
      continue;
    }
    const b = button(ch ?? '', () => {
      if (state.placed[k] !== null) {
        const placed = state.placed.slice(); placed[k] = null;
        view.update({...state, placed}, 'bl-cell-' + k, t('استعدت الشظية.', 'Fragment taken back.'));
      } else if (state.selected !== null) {
        const placed = state.placed.slice(); placed[k] = state.selected;
        view.update({...state, placed, selected: null}, 'bl-cell-' + k, t('وُضعت الشظية.', 'Fragment placed.'));
      } else {
        view.announce(t('اختر شظية من الصندوق أولًا.', 'Pick a fragment from the box first.'));
      }
    }, 'bl-cell bl-burnt' + (ch ? ' bl-filled' : ''), 'bl-cell-' + k);
    b.setAttribute('aria-label', where + (ch ? t('، شظية: ', ', fragment: ') + ch : t('، محروقة وفارغة', ', burnt and empty')));
    b.disabled = locked;
    board.append(b);
  }
  letter.append(board);
  root.append(letter);

  const box = group('my-panel bl-box');
  box.append(element('h2', t('صندوق الشظايا', 'Fragment box')));
  const tray = group('bl-tray');
  tray.setAttribute('role', 'group');
  tray.setAttribute('aria-label', t('الشظايا المتاحة', 'Available fragments'));
  puzzle.fragments.forEach((ch, f) => {
    if (used.has(f)) return;
    const b = button(ch, () => view.update({...state, selected: state.selected === f ? null : f}, 'bl-frag-' + f), 'bl-frag', 'bl-frag-' + f);
    b.setAttribute('aria-pressed', String(state.selected === f));
    b.setAttribute('aria-label', t('شظية ', 'Fragment ') + ch);
    b.disabled = locked;
    tray.append(b);
  });
  if (!tray.children.length) tray.append(element('p', t('وُضعت كل الشظايا.', 'All fragments are placed.'), 'my-small'));
  box.append(tray);
  root.append(box);

  const rules = group('my-panel bl-rules');
  rules.append(element('h2', t('الشروط المتقاطعة', 'Crossing conditions')));
  const ul = element('ul', null, 'my-rules');
  ul.append(element('li', t('كل صف، مقروءًا من اليمين إلى اليسار، كلمة من قائمة الكلمات.', 'Every row, read from right to left, is a word from the word list.')));
  ul.append(element('li', t('كل عمود، مقروءًا من الأعلى إلى الأسفل، كلمة من قائمة الكلمات نفسها.', 'Every column, read from top to bottom, is a word from the same list.')));
  if (puzzle.showCols) ul.append(element('li', t('الحروف الظاهرة في الصف والعمود المتقاطعين يجب أن تتفق عند الخانة المشتركة.', 'Visible letters in a crossing row and column must agree at the shared cell.')));
  else ul.append(element('li', t('بعض الشظايا دخيلة لا تنتمي إلى الرسالة؛ انتبه لتكرار الحروف.', 'Some fragments are intruders that do not belong to the letter; watch for repeated letters.')));
  rules.append(ul);
  const details = element('details', null, 'bl-lexicon');
  details.append(element('summary', t('قائمة الكلمات (', 'Word list (') + fmt(LEXICON.length) + ')'));
  const words = element('ul', null, 'bl-words');
  words.dir = 'rtl';
  for (const w of LEXICON) words.append(element('li', w));
  details.append(words);
  rules.append(details);
  root.append(rules);

  const seal = button(t('اختم الرسالة', 'Seal the letter'), () => {
    const res = check(puzzle, state);
    if (!res.complete) { view.announce(t('ما زالت هناك خانات محروقة فارغة.', 'Some burnt cells are still empty.')); return; }
    if (res.ok) { view.win(state, t('اكتملت الرسالة.', 'The letter is restored.')); return; }
    const parts = [];
    if (res.badRows.length) parts.push(t('صفوف ليست كلمات: ', 'Rows that are not words: ') + res.badRows.map(i => fmt(i + 1)).join(t('، ', ', ')));
    if (res.badCols.length) parts.push(t('أعمدة ليست كلمات: ', 'Columns that are not words: ') + res.badCols.map(i => t(...COL_NAMES[i])).join(t('، ', ', ')));
    view.mistake(state, 'bl-seal', t('الرسالة لا تحقق الشروط. ', 'The letter breaks the conditions. ') + parts.join(t('؛ ', '; ')));
  }, 'my-primary', 'bl-seal');
  seal.disabled = locked;
  root.append(group('my-controls', seal));
  if (locked) root.append(element('p', t('الرسالة الأصلية: ', 'The original letter: ') + puzzle.answer.join(' / '), 'bl-answer'));
}

startGame({
  id: 'burnt-letter',
  title: ['الرسالة المحترقة', 'The Burnt Letter'],
  intro: ['رمّم رسالة احترقت بعض حروفها، مستعينًا بشظايا الحبر والشروط المتقاطعة.', 'Restore a letter whose letters partly burned, using the ink fragments and the crossing conditions.'],
  rules: [
    ['اختر شظية من الصندوق ثم ضعها في خانة محروقة.', 'Pick a fragment from the box and place it in a burnt cell.'],
    ['كل صف وكل عمود يجب أن يكون كلمة من قائمة الكلمات.', 'Every row and every column must be a word from the word list.'],
    ['بعض الشظايا دخيلة، فاختر ما يحقق الصفوف والأعمدة معًا.', 'Some fragments are intruders, so choose the ones that satisfy rows and columns together.'],
    ['اختم الرسالة للتحقق. كل ختم خاطئ يُحسب محاولة خاطئة.', 'Seal the letter to check it. Each wrong seal counts as a wrong attempt.'],
  ],
  create, fresh, valid, render,
  hint(game, puzzle, n) {
    const open = [];
    puzzle.given.forEach((row, r) => row.forEach((ch, c) => { const k = r * 3 + c; if (ch === null && (game.placed[k] === null || puzzle.fragments[game.placed[k]] !== puzzle.rows[r][c])) open.push([r, c, k]); }));
    if (!open.length) return {note: ['كل الشظايا في مكانها الصحيح؛ اختم الرسالة.', 'Every fragment is in its right place; seal the letter.']};
    const [r, c, k] = open[n % open.length];
    const letter = puzzle.rows[r][c];
    if (n === 0) return {note: ['في الصف ' + (r + 1) + ' اقرأ الكلمة من اليمين: الحرف رقم ' + (c + 1) + ' يساعد العمود ' + ['الأيمن', 'الأوسط', 'الأيسر'][c] + ' على تكوين «' + puzzle.cols[c] + '».', 'In row ' + (r + 1) + ', letter ' + (c + 1) + ' from the right helps the ' + ['right', 'middle', 'left'][c] + ' column form “' + puzzle.cols[c] + '”.']};
    const f = puzzle.fragments.findIndex((ch, i) => ch === letter && !game.placed.includes(i));
    if (n === 1 && f >= 0) {
      const placed = game.placed.slice();
      if (placed[k] !== null) placed[k] = null;
      placed[k] = f;
      return {game: {...game, placed, selected: null}, note: ['وضعنا لك الشظية «' + letter + '» في مكانها الصحيح.', 'We placed the fragment “' + letter + '” in its correct cell for you.']};
    }
    return {note: ['الصف ' + (r + 1) + ' يبدأ بالحرف «' + puzzle.rows[r][0] + '».', 'Row ' + (r + 1) + ' begins with the letter “' + puzzle.rows[r][0] + '”.']};
  },
});

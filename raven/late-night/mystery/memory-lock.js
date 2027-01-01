// القفل ذو الذاكرة / The Lock with a Memory
import {startGame, element, group, button} from './kit.js';
import {create, fresh, valid} from './memory-lock-rules.js';

const MAX_TRIES = 3;
const digits = (list, lang) => list.map(d => d === null ? '·' : new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-arab' : 'en').format(d)).join(' ');

function render(view) {
  const {root, t, lang, puzzle, state} = view;
  const ended = view.phase !== 'play';
  const layout = group('my-grid-2');
  const left = group('my-panel');
  left.append(element('h3', t('ذاكرة القفل', 'The lock’s memory')));
  left.append(element('p', puzzle.pairs
    ? t('كل سطر محاولة سابقة ونتيجتها: «في مكانه» و«موجود لكن في مكان آخر». نتيجة واحدة فقط في الجدول كاذبة.', 'Each line is an earlier attempt and its result: “in place” and “present but elsewhere”. Exactly one result in the table is a lie.')
    : t('كل سطر محاولة سابقة وعدد الأرقام الصحيحة في مكانها الصحيح. نتيجة واحدة فقط في الجدول كاذبة.', 'Each line is an earlier attempt and how many of its digits are correct and in place. Exactly one result in the table is a lie.'), 'my-note'));
  const table = element('table', null, 'ml-log');
  const head = element('tr');
  head.append(element('th', t('المحاولة', 'Attempt')), element('th', t('الرمز', 'Code')), element('th', t('في مكانه', 'In place')));
  if (puzzle.pairs) head.append(element('th', t('موجود بمكان آخر', 'Present elsewhere')));
  table.append(head);
  puzzle.clues.forEach((c, i) => {
    const tr = element('tr');
    const flag = state.flags[i];
    if (flag) tr.dataset.flag = flag;
    tr.append(element('td', view.fmt(i + 1)));
    const code = element('td', digits(c.guess, lang), 'ml-code');
    tr.append(code, element('td', view.fmt(c.exact) + (flag ? ' · ' + (flag === 'lie' ? t('كاذبة', 'lie') : t('صادقة', 'true')) : '')));
    if (puzzle.pairs) tr.append(element('td', view.fmt(c.moved)));
    table.append(tr);
  });
  left.append(table);

  const right = group('my-panel');
  right.append(element('h3', t('افتح القفل', 'Open the lock')));
  const entry = group('ml-entry');
  entry.setAttribute('role', 'group'); entry.setAttribute('aria-label', t('الرمز المدخل', 'Entered code'));
  state.entry.forEach((d, i) => {
    const b = button(d === null ? '·' : digits([d], lang), () => {
      if (ended) return;
      const next = structuredClone(state); next.cursor = i; view.update(next, 'ml-pos-' + i);
    }, 'ml-digit', 'ml-pos-' + i);
    b.setAttribute('aria-label', t('الخانة ', 'Slot ') + view.fmt(i + 1) + ': ' + (d === null ? t('فارغة', 'empty') : digits([d], lang)));
    b.setAttribute('aria-pressed', String(state.cursor === i));
    b.disabled = ended;
    entry.append(b);
  });
  right.append(entry);
  const keys = group('ml-keys');
  for (let s = 1; s <= puzzle.symbols; s++) {
    const b = button(digits([s], lang), () => {
      if (ended) return;
      const next = structuredClone(state);
      const at = next.cursor ?? next.entry.indexOf(null);
      const pos = at === -1 || at === null ? 0 : at;
      next.entry[pos] = s;
      next.cursor = Math.min(puzzle.len - 1, pos + 1);
      view.update(next, 'ml-key-' + s);
    }, '', 'ml-key-' + s);
    b.disabled = ended;
    keys.append(b);
  }
  const clear = button(t('مسح', 'Clear'), () => { if (ended) return; view.update({...structuredClone(state), entry: Array(puzzle.len).fill(null), cursor: 0}, 'ml-clear'); }, '', 'ml-clear');
  clear.disabled = ended;
  keys.append(clear);
  right.append(keys);
  right.addEventListener('keydown', e => {
    if (ended) return;
    const n = Number(e.key.replace(/[٠-٩]/gu, c => String(c.codePointAt(0) - 0x660)).replace(/[۰-۹]/gu, c => String(c.codePointAt(0) - 0x6f0)));
    if (Number.isInteger(n) && n >= 1 && n <= puzzle.symbols && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      root.querySelector('[data-focus-key="ml-key-' + n + '"]')?.click();
    }
  });
  const open = button(t('جرّب الرمز', 'Try the code'), () => {
    if (ended) return;
    if (state.entry.includes(null)) { view.announce(t('أكمل خانات الرمز أولًا.', 'Fill every slot first.')); return; }
    if (state.entry.every((d, i) => d === puzzle.code[i])) { view.win(null, t('فُتح القفل.', 'The lock opened.')); return; }
    const tries = state.tries + 1;
    const next = {...structuredClone(state), tries, entry: Array(puzzle.len).fill(null), cursor: 0};
    if (tries >= MAX_TRIES) view.lose({...next, revealed: true, entry: puzzle.code.slice()}, t('انتهت المحاولات. الرمز الصحيح: ', 'No attempts left. The correct code: ') + digits(puzzle.code, lang));
    else view.mistake(next, 'ml-open', t('القفل لم يُفتح. المحاولات المتبقية: ', 'The lock did not open. Attempts left: ') + view.fmt(MAX_TRIES - tries));
  }, 'my-primary', 'ml-open');
  open.disabled = ended;
  right.append(group('my-row', open, element('span', t('المحاولات المتبقية: ', 'Attempts left: ') + view.fmt(MAX_TRIES - state.tries), 'my-note')));
  layout.append(left, right);
  root.append(layout);
}

function hint(game, puzzle, n) {
  const next = structuredClone(game);
  if (n === 0) {
    const truthful = puzzle.clues.map((_, i) => i).filter(i => i !== puzzle.lieIndex);
    const i = truthful[0];
    next.flags[i] = 'true';
    return {game: next, note: ['نتيجة المحاولة ' + (i + 1) + ' صادقة.', 'The result of attempt ' + (i + 1) + ' is true.']};
  }
  if (n === 1) {
    next.flags[puzzle.lieIndex] = 'lie';
    return {game: next, note: ['نتيجة المحاولة ' + (puzzle.lieIndex + 1) + ' هي الكاذبة.', 'The result of attempt ' + (puzzle.lieIndex + 1) + ' is the lie.']};
  }
  const pos = next.entry.findIndex((d, i) => d !== puzzle.code[i]);
  if (pos !== -1) next.entry[pos] = puzzle.code[pos];
  return {game: next, note: ['كُشف رقم صحيح في موضعه.', 'One correct digit was revealed in its place.']};
}

startGame({
  id: 'memory-lock',
  title: ['القفل ذو الذاكرة', 'The Lock with a Memory'],
  intro: ['اكسر رمز القفل من سجل محاولاته، مع العلم أن نتيجة واحدة فقط كاذبة.', 'Break the lock’s code from its log of attempts, knowing exactly one result is a lie.'],
  rules: [
    ['القفل يتذكر محاولات سابقة ويعرض نتيجة كل محاولة.', 'The lock remembers earlier attempts and shows the result of each one.'],
    ['النتيجة تقول كم رقمًا صحيحًا وفي مكانه الصحيح. في المرحلة الأخيرة تضيف كم رقمًا موجودًا في مكان آخر.', 'A result says how many digits are correct and in place. In the last level it adds how many are present but elsewhere.'],
    ['القفل يكذب مرة واحدة فقط في كل جولة: نتيجة واحدة في السجل غير صحيحة.', 'The lock lies exactly once per round: one result in the log is wrong.'],
    ['استنتج الرمز الوحيد الذي يجعل كل النتائج صادقة إلا واحدة، ثم جرّبه. لك ثلاث محاولات.', 'Deduce the only code that makes every result true except one, then try it. You have three attempts.'],
    ['اكتب بالأرقام من لوحة المفاتيح أو بالأزرار.', 'Type digits on the keyboard or use the buttons.'],
  ],
  create, fresh, valid, render, hint,
});

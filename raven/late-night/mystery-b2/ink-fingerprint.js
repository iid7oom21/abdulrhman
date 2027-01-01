// بصمة الحبر / The Ink Print
import {startGame, element, button, group} from './kit.js?v=polish-1';
import {create, fresh, valid, drawPrint, PATTERNS, CORES, SCARS, differences} from './ink-fingerprint-rules.js';

const MAX_WRONG = 3;
const FEATURE_NAMES = {pattern: ['النمط', 'pattern'], core: ['النواة', 'core'], scar: ['الندبة', 'scar'], ridges: ['نقاط الحبر', 'ink dots']};

function featureText(print, key, fmt) {
  if (key === 'ridges') return fmt(print.ridges);
  const list = key === 'pattern' ? PATTERNS : key === 'core' ? CORES : SCARS;
  return list[print[key]];
}

function canvasFor(print, partial, label, cls) {
  const cv = element('canvas', null, cls);
  cv.setAttribute('aria-hidden', 'true');
  cv.dataset.print = JSON.stringify({print, partial, label});
  return cv;
}
function paintAll(root) {
  for (const cv of root.querySelectorAll('canvas[data-print]')) {
    const {print, partial, label} = JSON.parse(cv.dataset.print);
    drawPrint(cv, print, {partial, label});
  }
}

function describe(print, t, fmt) {
  return t(...PATTERNS[print.pattern]) + t('، نواة: ', ', core: ') + t(...CORES[print.core]) + t('، ', ', ') + t(...SCARS[print.scar]) + t('، نقاط الحبر: ', ', ink dots: ') + fmt(print.ridges);
}

function render(view) {
  const {root, t, puzzle, state, fmt} = view;
  const locked = view.phase !== 'play';

  const ref = group('my-panel fp-ref');
  ref.append(element('h2', t('البصمة المطلوبة', 'The print to match')));
  const refWrap = group('fp-ref-wrap');
  refWrap.append(canvasFor(puzzle.target, false, '', 'fp-canvas fp-target'));
  const guide = element('div', null, 'fp-guide');
  guide.append(element('p', t('قارن أربع خصائص: النمط العام، شكل النواة في المركز، الندبة (الفراغ الفاتح الذي يقطع الخطوط)، وعدد نقاط الحبر الكبيرة أسفل البصمة.', 'Compare four features: the overall pattern, the core shape at the centre, the scar (the pale gap cutting the ridges), and the number of large ink dots at the bottom of the print.'), 'my-small'));
  if (puzzle.partial) guide.append(element('p', t('جزء من البطاقات ملطخ بالحبر، لكن النمط والنواة والنقاط تبقى قابلة للمقارنة.', 'Part of some cards is smudged with ink, but the pattern, core and dots can still be compared.'), 'my-small'));
  guide.append(element('p', t('قد تكون البطاقة مائلة قليلًا؛ الميل لا يغيّر الخصائص.', 'A card may be slightly tilted; tilt does not change the features.'), 'my-small'));
  refWrap.append(guide);
  ref.append(refWrap);
  if (locked) ref.append(element('p', describe(puzzle.target, t, fmt), 'my-small'));
  root.append(ref);

  const cards = group('fp-cards');
  cards.setAttribute('role', 'group');
  cards.setAttribute('aria-label', t('بطاقات البصمات', 'Print cards'));
  puzzle.cards.forEach((card, i) => {
    const box = group('fp-card');
    const ruled = state.ruled.includes(i);
    if (ruled) box.classList.add('fp-ruled');
    const pick = button('', () => view.update({...state, pick: i}, 'fp-card-' + i), 'fp-pick', 'fp-card-' + i);
    pick.setAttribute('aria-pressed', String(state.pick === i));
    pick.setAttribute('aria-label', t('البطاقة ', 'Card ') + fmt(i + 1) + (ruled ? t('، مستبعدة', ', ruled out') : ''));
    pick.append(canvasFor(card, puzzle.partial && i !== puzzle.answer, fmt(i + 1), 'fp-canvas'));
    pick.disabled = locked;
    const out = button(ruled ? t('أعدها', 'Restore') : t('استبعد', 'Rule out'), () => {
      const next = ruled ? state.ruled.filter(x => x !== i) : [...state.ruled, i];
      view.update({...state, ruled: next, pick: !ruled && state.pick === i ? null : state.pick}, 'fp-rule-' + i);
    }, 'fp-rule', 'fp-rule-' + i);
    out.disabled = locked;
    out.setAttribute('aria-label', (ruled ? t('أعد البطاقة ', 'Restore card ') : t('استبعد البطاقة ', 'Rule out card ')) + fmt(i + 1));
    box.append(pick, element('span', t('بطاقة ', 'Card ') + fmt(i + 1), 'fp-num'), out);
    if (locked) box.append(element('p', describe(card, t, fmt) + (i === puzzle.answer ? t(' ✓ مطابقة', ' ✓ match') : t(' — تختلف في: ', ' — differs in: ') + differences(card, puzzle.target).map(k => t(...FEATURE_NAMES[k])).join(t('، ', ', '))), 'my-small fp-explain'));
    cards.append(box);
  });
  root.append(cards);

  const confirm = button(state.pick === null ? t('اختر بطاقة أولًا', 'Choose a card first') : t('طابق البطاقة ', 'Match card ') + fmt(state.pick + 1), () => {
    if (state.pick === puzzle.answer) { view.win(state, t('مطابقة صحيحة.', 'Correct match.')); return; }
    const wrong = state.wrong + 1;
    const diff = differences(puzzle.cards[state.pick], puzzle.target).length;
    const next = {...state, wrong, ruled: state.ruled.includes(state.pick) ? state.ruled : [...state.ruled, state.pick], pick: null};
    const msg = t('ليست مطابقة؛ تختلف في ', 'Not a match; it differs in ') + fmt(diff) + t(diff === 1 ? ' خاصية.' : ' خصائص.', diff === 1 ? ' feature.' : ' features.');
    if (wrong >= MAX_WRONG) view.lose(next, t('ثلاث مطابقات خاطئة.', 'Three wrong matches.'));
    else view.mistake(next, 'fp-confirm', msg);
  }, 'my-primary', 'fp-confirm');
  confirm.disabled = locked || state.pick === null;
  root.append(group('my-controls', confirm));
  root.append(element('p', t('المطابقات الخاطئة: ', 'Wrong matches: ') + fmt(state.wrong) + '/' + fmt(MAX_WRONG), 'my-small'));
  requestAnimationFrame(() => paintAll(root));
}

startGame({
  id: 'ink-fingerprint',
  title: ['بصمة لا تموت', 'The Impression That Remains'],
  intro: ['طابق بصمة الحبر المطلوبة مع بطاقة واحدة بمقارنة خصائصها.', 'Match the required ink print to one card by comparing features.'],
  rules: [
    ['انظر إلى البصمة المطلوبة ثم قارنها بالبطاقات.', 'Look at the required print, then compare it with the cards.'],
    ['الخصائص أربع: النمط، النواة، الندبة، وعدد نقاط الحبر أسفلها.', 'There are four features: pattern, core, scar, and the ink dots at the bottom.'],
    ['استبعد البطاقات المختلفة، ثم اختر المطابقة وأكّد.', 'Rule out cards that differ, then choose the match and confirm.'],
    ['ثلاث مطابقات خاطئة تُنهي المرحلة.', 'Three wrong matches end the level.'],
  ],
  create, fresh, valid, render,
  hint(game, puzzle, n) {
    const wrongCards = puzzle.cards.map((c, i) => i).filter(i => i !== puzzle.answer && !game.ruled.includes(i));
    if (n < 2 && wrongCards.length) {
      const i = wrongCards[0];
      const d = differences(puzzle.cards[i], puzzle.target);
      return {game: {...game, ruled: [...game.ruled, i], pick: game.pick === i ? null : game.pick}, note: ['البطاقة ' + (i + 1) + ' لا تطابق؛ تختلف في ' + d.map(k => FEATURE_NAMES[k][0]).join(' و') + '. استبعدناها.', 'Card ' + (i + 1) + ' does not match; it differs in ' + d.map(k => FEATURE_NAMES[k][1]).join(' and ') + '. It was ruled out.']};
    }
    const left = puzzle.cards.map((c, i) => i).filter(i => i !== puzzle.answer && !game.ruled.includes(i));
    if (left.length) return {game: {...game, ruled: [...game.ruled, ...left]}, note: ['استبعدنا كل البطاقات غير المطابقة.', 'All non-matching cards were ruled out.']};
    return {note: ['لم تبقَ إلا البطاقة المطابقة.', 'Only the matching card remains.']};
  },
});

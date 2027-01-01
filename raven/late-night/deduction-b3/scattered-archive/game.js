// الأرشيف المبعثر — test cards to discover the hidden sorting rule.
import {startGame, element, group, button} from '../kit.js?v=polish-1';
import {SHAPES, INKS, create, fresh, valid, accepts, ruleText, testsUsed} from './rules.js';

const NS = 'http://www.w3.org/2000/svg';
const INK_COLORS = ['#8cc4e4', '#e2c27a', '#d8695f'];

function cardArt(card) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 80 100');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('ar-art');
  const bg = document.createElementNS(NS, 'rect');
  bg.setAttribute('x', 2); bg.setAttribute('y', 2); bg.setAttribute('width', 76); bg.setAttribute('height', 96);
  bg.setAttribute('rx', 5); bg.setAttribute('fill', '#efe6d2'); bg.setAttribute('stroke', '#8a7a5a');
  svg.append(bg);
  const color = INK_COLORS[card.ink];
  let shape;
  if (card.shape === 0) { shape = document.createElementNS(NS, 'circle'); shape.setAttribute('cx', 40); shape.setAttribute('cy', 46); shape.setAttribute('r', 20); }
  else if (card.shape === 1) { shape = document.createElementNS(NS, 'rect'); shape.setAttribute('x', 20); shape.setAttribute('y', 26); shape.setAttribute('width', 40); shape.setAttribute('height', 40); }
  else { shape = document.createElementNS(NS, 'polygon'); shape.setAttribute('points', '40,22 62,64 18,64'); }
  shape.setAttribute('fill', color); shape.setAttribute('stroke', '#1b2430'); shape.setAttribute('stroke-width', 2);
  svg.append(shape);
  const num = document.createElementNS(NS, 'text');
  num.setAttribute('x', 12); num.setAttribute('y', 20); num.setAttribute('font-size', 16); num.setAttribute('font-weight', 700); num.setAttribute('fill', '#1b2430');
  num.textContent = String(card.number);
  svg.append(num);
  if (card.sealed) {
    const seal = document.createElementNS(NS, 'circle');
    seal.setAttribute('cx', 64); seal.setAttribute('cy', 86); seal.setAttribute('r', 8);
    seal.setAttribute('fill', '#8e2f2a'); seal.setAttribute('stroke', '#4a1512');
    svg.append(seal);
  }
  return svg;
}

export function cardLabel(card, t) {
  return t(SHAPES[card.shape][0], SHAPES[card.shape][1]) + ' · ' + t(INKS[card.ink][0], INKS[card.ink][1]) + ' · ' +
    t(card.sealed ? 'مختومة' : 'بلا ختم', card.sealed ? 'sealed' : 'unsealed') + ' · ' + t('رقم ', 'number ') + card.number;
}

function render(view) {
  const {root, t, puzzle, state, phase} = view;
  const used = testsUsed(state);
  root.append(element('p', t(
    'أمين الأرشيف كان يفرز البطاقات حسب قاعدة سرية: بعضها يُحفظ وبعضها يُرفض. اختبر بطاقات لترى قرار القاعدة، ثم اختر القاعدة الصحيحة. الاختبارات المتاحة: ' + puzzle.budget + '.',
    'The archivist sorted cards by a secret rule: some were kept, some rejected. Test cards to see the rule’s decision, then choose the correct rule. Tests available: ' + puzzle.budget + '.')));
  const status = element('p', t('اختبارات مستخدمة: ', 'Tests used: ') + used + ' / ' + puzzle.budget, 'ar-budget');
  root.append(status);
  const grid = group('ar-cards');
  puzzle.cards.forEach((card, i) => {
    const tested = Object.hasOwn(state.tested, i);
    const kept = tested ? state.tested[i] : null;
    const b = button('', () => {
      if (phase !== 'play' || tested) return;
      if (used >= puzzle.budget) { view.announce(t('انتهت الاختبارات المتاحة. اختر القاعدة الآن.', 'No tests left. Choose the rule now.')); return; }
      const result = accepts(puzzle.rule, card);
      view.update({...state, tested: {...state.tested, [i]: result}}, 'ar-card-' + i,
        t('البطاقة ' + (i + 1) + ': ', 'Card ' + (i + 1) + ': ') + (result ? t('حفظتها القاعدة.', 'kept by the rule.') : t('رفضتها القاعدة.', 'rejected by the rule.')));
    }, 'ar-card');
    b.dataset.focusKey = 'ar-card-' + i;
    b.dataset.card = String(i);
    if (tested) b.dataset.result = kept ? 'kept' : 'rejected';
    b.disabled = phase !== 'play' || tested;
    b.setAttribute('aria-label', t('بطاقة ', 'Card ') + (i + 1) + ': ' + cardLabel(card, t) + (tested ? (kept ? t(' — محفوظة', ' — kept') : t(' — مرفوضة', ' — rejected')) : t(' — اختبرها', ' — test it')));
    b.append(cardArt(card));
    const cap = element('span', tested ? (kept ? t('محفوظة', 'Kept') : t('مرفوضة', 'Rejected')) : t('اختبر', 'Test'), 'ar-cap');
    b.append(cap);
    const desc = element('span', cardLabel(card, t), 'ar-desc');
    b.append(desc);
    grid.append(b);
  });
  root.append(grid);

  const form = group('my-panel ar-rules');
  form.append(element('h3', t('ما القاعدة السرية؟', 'What is the secret rule?')));
  const opts = group('ar-options');
  opts.setAttribute('role', 'radiogroup');
  opts.setAttribute('aria-label', t('القواعد المقترحة', 'Proposed rules'));
  puzzle.options.forEach((id, i) => {
    const b = button(t(...ruleText(id)), () => {
      if (phase !== 'play') return;
      view.update({...state, picked: i}, 'ar-rule-' + i);
    }, 'my-choice ar-option');
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(state.picked === i));
    b.dataset.focusKey = 'ar-rule-' + i;
    b.disabled = phase !== 'play';
    if (phase !== 'play') b.dataset.truth = String(id === puzzle.rule);
    opts.append(b);
  });
  form.append(opts);
  if (phase === 'play') {
    const submit = button(t('هذه هي القاعدة', 'This is the rule'), () => {
      if (state.picked === null) { view.announce(t('اختر قاعدة أولًا.', 'Choose a rule first.')); return; }
      if (puzzle.options[state.picked] === puzzle.rule) view.win({...state, solved: true}, t('صحيح، هذه قاعدة الأرشيف.', 'Correct, that is the archive rule.'));
      else view.mistake(null, 'ar-submit', t('هذه القاعدة لا تفسّر كل البطاقات. اختبر بطاقة تفرّق بينها.', 'That rule does not explain every card. Test a card that separates the rules.'));
    }, 'my-primary', 'ar-submit');
    form.append(group('my-controls', submit));
  } else {
    form.append(element('p', t('القاعدة الصحيحة: ', 'The correct rule: ') + t(...ruleText(puzzle.rule)), 'ar-answer'));
  }
  root.append(form);
}

function hint(game, puzzle, n) {
  // Point at an untested card whose result separates the remaining candidate rules.
  const candidates = puzzle.options.filter(id => puzzle.cards.every((c, i) => !Object.hasOwn(game.tested, i) || accepts(id, c) === game.tested[i]));
  let best = -1;
  for (let i = 0; i < puzzle.cards.length; i++) {
    if (Object.hasOwn(game.tested, i)) continue;
    const yes = candidates.filter(id => accepts(id, puzzle.cards[i])).length;
    if (yes > 0 && yes < candidates.length) { best = i; break; }
    if (best < 0) best = i;
  }
  if (n >= 2 || best < 0) {
    return {game, note: ['القاعدة الصحيحة هي: ' + ruleText(puzzle.rule)[0], 'The correct rule is: ' + ruleText(puzzle.rule)[1]]};
  }
  const c = puzzle.cards[best];
  return {game, note: [
    'جرّب البطاقة ' + (best + 1) + ' (' + cardLabel(c, (a) => a) + ')؛ نتيجتها تفرّق بين القواعد المتبقية.',
    'Try card ' + (best + 1) + ' (' + cardLabel(c, (a, e) => e) + '); its result separates the remaining rules.',
  ]};
}

startGame({
  id: 'scattered-archive',
  title: ['ملفات لا تُغلق', 'Files Never Closed'],
  intro: ['بطاقات مبعثرة وقاعدة فرز سرية. اختبر، لاحظ، ثم اكتشف القاعدة.', 'Scattered cards and a secret sorting rule. Test, observe, then discover the rule.'],
  rules: [
    ['كل بطاقة لها شكل ولون حبر ورقم، وقد تحمل ختمًا أحمر في الزاوية.', 'Each card has a shape, an ink colour and a number, and may carry a red seal in the corner.'],
    ['اضغط بطاقة لتختبرها: يظهر هل كانت القاعدة تحفظها أم ترفضها. عدد الاختبارات محدود.', 'Press a card to test it: you see whether the rule kept or rejected it. The number of tests is limited.'],
    ['استنتج القاعدة من النتائج، ثم اخترها من القواعد المقترحة واعتمدها.', 'Infer the rule from the results, then pick it from the proposed rules and submit.'],
  ],
  create, fresh, valid, render, hint,
});

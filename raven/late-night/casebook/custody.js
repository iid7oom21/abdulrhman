import {startGame, element, button, group} from './kit.js?v=polish-1';
import {create, fresh, valid} from './custody-rules.js';

const digits = (text, lang) => lang === 'ar' ? String(text).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(text);
const grams = (n, t, lang) => digits(n, lang) + ' ' + t('غ', 'g');

function rowText(row, t, lang) {
  const who = row.i === 0
    ? t('التسجيل الأول عند ', 'First record with ') + t(...row.to)
    : t('التسليم ', 'Handover ') + digits(row.i, lang) + t(': من ', ': from ') + t(...row.from) + t(' إلى ', ' to ') + t(...row.to);
  return who;
}

function render(view) {
  const {root, t, lang, puzzle, state} = view;
  root.append(element('p', t('الدليل انتقل بين عدة أيدٍ، وسُجّل عند كل تسليم الوقت ورقم الختم وحالته والوزن. عُبث بالدليل مرة واحدة: الوزن يتغير عندها ويبقى متغيرًا بعدها. حدّد التسليم الذي حدث فيه العبث.',
    'The evidence passed through several hands. Each handover logs the time, seal number, seal condition and weight. It was tampered with once: the weight changes there and stays changed afterwards. Find the handover where it happened.')));
  if (puzzle.level >= 1) root.append(element('p', t('انتبه: قد يُستبدل الختم المكسور بختم جديد يبدو سليمًا، لكن رقمه يختلف.', 'Note: a broken seal may be replaced by a new one that looks intact, but its number differs.'), 'b4-note'));
  if (puzzle.level >= 2) root.append(element('p', t('في هذه المرحلة قد يحتوي سجل لاحق على خطأ نسخ في الوزن، وهو معلَّم «صُحّح لاحقًا».', 'At this level a later log may contain a copying slip in the weight, marked “corrected later”.'), 'b4-note'));

  const list = element('ol', null, 'b4-chain');
  list.setAttribute('aria-label', t('سجل سلسلة الحراسة', 'Chain of custody log'));
  for (const row of puzzle.rows) {
    const li = element('li');
    const card = group('b4-panel');
    card.append(element('strong', rowText(row, t, lang)));
    const meta = group('b4-meta');
    meta.append(element('span', t('الوقت: ', 'Time: ') + digits(row.time, lang)));
    const seal = element('span', t('الختم رقم ', 'Seal no. ') + digits(row.seal, lang) + ' · ' + (row.state === 'broken' ? t('مكسور', 'broken') : t('سليم', 'intact')), 'b4-seal');
    seal.dataset.state = row.state;
    meta.append(seal);
    meta.append(element('span', t('الوزن: ', 'Weight: ') + grams(row.weight, t, lang) + (row.slip ? t(' (صُحّح لاحقًا)', ' (corrected later)') : '')));
    card.append(meta);
    li.append(card);
    if (row.i > 0) {
      const wrong = state.wrong.includes(row.i);
      const b = button((state.picked === row.i ? '✓ ' : '') + t('العبث حدث عند هذا التسليم', 'The tampering happened at this handover') + (wrong ? t(' · جرّبته وكان خطأ', ' · tried, wrong') : ''), () => {
        if (row.i === puzzle.tamper) view.win({...state, picked: row.i, solved: true}, t('صحيح، هنا انكسرت السلسلة.', 'Correct, the chain broke here.'));
        else view.mistake({...state, wrong: [...state.wrong, row.i]}, 'custody-' + row.i, t('ليس هنا: قارن الوزن ورقم الختم بما قبله وبما بعده.', 'Not here: compare the weight and seal number with the logs before and after.'));
      }, 'b4-link' + (wrong ? ' b4-wrong' : ''), 'custody-' + row.i);
      b.disabled = wrong || view.phase !== 'play';
      b.setAttribute('aria-pressed', String(state.picked === row.i));
      li.append(b);
    }
    list.append(li);
  }
  root.append(list);
}

function hint(game, puzzle, n) {
  const tamper = puzzle.tamper;
  if (n === 0) return {note: ['تتبّع الوزن من أول سجل: العبث عند أول تسليم ينقص فيه الوزن ولا يعود بعدها إلى الوزن الأصلي.', 'Follow the weight from the first record: the tampering is the first handover where the weight drops and never returns to the original.']};
  if (n === 1) return {note: ['قارن رقم الختم الأصلي ' + puzzle.sealA + ' بأرقام الأختام في كل تسليم، حسب ترتيب الوقت.',
    'Compare the original seal no. ' + puzzle.sealA + ' with the seal number at each handover, in time order.']};
  const at = puzzle.rows[tamper];
  return {note: ['حدث العبث عند التسليم ' + tamper + ' الساعة ' + at.time + '، حين استلم الدليل ' + at.to[0] + '.',
    'The tampering happened at handover ' + tamper + ' at ' + at.time + ', when the ' + at.to[1].toLowerCase() + ' received the evidence.']};
}

function explain(puzzle, game, t, lang) {
  const at = puzzle.rows[puzzle.tamper];
  return t('انكسرت السلسلة عند التسليم ', 'The chain broke at handover ') + digits(puzzle.tamper, lang) + t(' إلى ', ' to ') + t(...at.to) + t(' الساعة ', ' at ') + digits(at.time, lang) + '.';
}

startGame({
  id: 'custody-chain',
  title: ['من لمس الدليل؟', 'Who Touched the Evidence?'],
  intro: ['تتبّع الدليل بين الأيدي عبر الأوقات والأختام والأوزان، واعثر على موضع العبث.', 'Trace the evidence through every hand by times, seals and weights, and find where it was tampered with.'],
  rules: [
    ['اقرأ سجل كل تسليم: الوقت، رقم الختم، حالته، والوزن.', 'Read each handover log: time, seal number, condition and weight.'],
    ['العبث يغيّر الوزن، ويبقى الوزن الجديد في كل السجلات التالية.', 'Tampering changes the weight, and the new weight stays in every later log.'],
    ['الختم المكسور قد يُستبدل لاحقًا بختم سليم برقم مختلف، فلا تعتمد على كلمة «سليم» وحدها.', 'A broken seal may later be replaced by an intact seal with a different number, so do not rely on the word “intact” alone.'],
    ['اختر التسليم الذي تظن أن العبث حدث عنده. ثلاث مراحل تتصاعد في الصعوبة.', 'Choose the handover where you think the tampering happened. Three levels rise in difficulty.'],
  ],
  create, fresh, valid, render, hint, explain,
});

// شاهد لا يكذب إلا مرة / The Witness Who Lies Once
import {startGame, element, button, group} from './kit.js';
import {create, fresh, valid, SUSPECTS, PLACES, statementText, lies} from './one-lie-witness-rules.js';

const MAX_WRONG = 3;
const ORDINALS = [['الأول', 'first'], ['الثاني', 'second'], ['الثالث', 'third'], ['الرابع', 'fourth']];

function render(view) {
  const {root, t, puzzle, state, fmt} = view;
  const locked = view.phase !== 'play';
  const wrong = state.tried.length;

  const intro = group('my-panel wl-case');
  intro.append(element('h2', t('القضية', 'The case')));
  intro.append(element('p', t('اختفى ختم الأرشيف. كل شاهد أدلى بعدة أقوال، وكل شاهد يكذب في قول واحد فقط من أقواله ويصدق في الباقي. حدّد من أخذ الختم وأين اختفى.', 'The archive seal has vanished. Each witness made several statements, and each witness lies in exactly one of them and tells the truth in the rest. Decide who took the seal and where it vanished.')));
  intro.append(element('p', t('المحاولات الخاطئة: ', 'Wrong accusations: ') + fmt(wrong) + '/' + fmt(MAX_WRONG) + t('. اضغط على أي قول لتشطبه كملاحظة خاصة بك.', '. Tap any statement to cross it out as your own note.'), 'my-small'));
  root.append(intro);

  let index = 0;
  puzzle.witnesses.forEach((w, wi) => {
    const card = group('my-panel wl-witness');
    card.append(element('h3', t('الشاهد ', 'Witness ') + t(...ORDINALS[wi])));
    const list = element('ul', null, 'wl-statements');
    for (const st of w) {
      const i = index++;
      const li = element('li');
      const crossed = state.crossed.includes(i);
      const b = button(t(...statementText(st)), () => {
        const next = crossed ? state.crossed.filter(x => x !== i) : [...state.crossed, i];
        view.update({...state, crossed: next}, 'wl-st-' + i);
      }, 'wl-statement' + (crossed ? ' wl-crossed' : ''), 'wl-st-' + i);
      b.setAttribute('aria-pressed', String(crossed));
      b.disabled = locked;
      li.append(b);
      list.append(li);
    }
    card.append(list);
    if (locked) {
      const truth = w.map(st => lies([st], puzzle.answer) === 1);
      card.append(element('p', t('القول الكاذب: ', 'The lie: ') + truth.map((x, i) => x ? fmt(i + 1) : null).filter(Boolean).join(t('، ', ', ')), 'my-small'));
    }
    root.append(card);
  });

  const accuse = group('my-panel wl-accuse');
  accuse.append(element('h2', t('الاتهام', 'Accusation')));
  const pick = (label, names, count, field, prefix) => {
    const fs = element('fieldset', null, 'wl-pick');
    fs.append(element('legend', label));
    const row = group('wl-options');
    for (let i = 0; i < count; i++) {
      const b = button(t(...names[i]), () => view.update({...state, [field]: state[field] === i ? null : i}, prefix + i), '', prefix + i);
      b.setAttribute('aria-pressed', String(state[field] === i));
      b.disabled = locked;
      row.append(b);
    }
    fs.append(row);
    return fs;
  };
  accuse.append(pick(t('من أخذ الختم؟', 'Who took the seal?'), SUSPECTS, puzzle.suspects, 'suspect', 'wl-s-'));
  accuse.append(pick(t('أين اختفى؟', 'Where did it vanish?'), PLACES, puzzle.places, 'place', 'wl-p-'));
  const submit = button(t('قدّم الاتهام', 'Make the accusation'), () => {
    if (state.suspect === puzzle.answer.s && state.place === puzzle.answer.p) {
      view.win(state, t('صحيح، هذه الرواية الوحيدة المتسقة.', 'Correct, this is the only consistent account.'));
      return;
    }
    const tried = [...state.tried, {s: state.suspect, p: state.place}];
    const next = {...state, tried};
    if (tried.length >= MAX_WRONG) view.lose(next, t('ثلاث اتهامات خاطئة. الرواية الصحيحة تظهر أدناه.', 'Three wrong accusations. The correct account is shown below.'));
    else view.mistake(next, 'wl-submit', t('هذا الاتهام لا يتفق مع قاعدة الكذبة الواحدة لكل شاهد.', 'This accusation does not fit the one-lie-per-witness rule.'));
  }, 'my-primary', 'wl-submit');
  submit.disabled = locked || state.suspect === null || state.place === null;
  accuse.append(submit);
  if (state.tried.length) {
    const ul = element('ul', null, 'wl-tried');
    for (const x of state.tried) ul.append(element('li', t(...SUSPECTS[x.s]) + ' · ' + t(...PLACES[x.p])));
    accuse.append(element('p', t('اتهامات سابقة خاطئة:', 'Earlier wrong accusations:'), 'my-small'), ul);
  }
  if (locked) accuse.append(element('p', t('الرواية الصحيحة: ', 'The correct account: ') + t(...SUSPECTS[puzzle.answer.s]) + t('، في ', ', in ') + t(...PLACES[puzzle.answer.p]), 'wl-answer'));
  root.append(accuse);
}

startGame({
  id: 'one-lie-witness',
  title: ['شاهد لا يكذب إلا مرة', 'The Witness Who Lies Once'],
  intro: ['كل شاهد يكذب مرة واحدة فقط. استنتج من أخذ الختم وأين اختفى.', 'Each witness lies exactly once. Deduce who took the seal and where it vanished.'],
  rules: [
    ['اقرأ أقوال كل شاهد: قول واحد منها كاذب والبقية صادقة.', 'Read each witness’s statements: exactly one is a lie and the rest are true.'],
    ['رواية واحدة فقط تجعل كل شاهد كاذبًا مرة واحدة بالضبط.', 'Only one account makes every witness lie exactly once.'],
    ['اختر الشخص والمكان ثم قدّم الاتهام. ثلاث اتهامات خاطئة تُنهي المرحلة.', 'Choose the person and the place, then accuse. Three wrong accusations end the level.'],
    ['يمكنك شطب الأقوال كملاحظات، والشطب لا يؤثر في الحكم.', 'You may cross out statements as notes; crossing out does not affect the verdict.'],
  ],
  create, fresh, valid, render,
  hint(game, puzzle, n) {
    const a = puzzle.answer;
    if (n === 0) {
      const w = puzzle.witnesses[0];
      const i = w.findIndex(st => lies([st], a) === 1);
      return {note: ['في أقوال الشاهد الأول، القول رقم ' + (i + 1) + ' هو الكاذب.', 'Among the first witness’s statements, statement ' + (i + 1) + ' is the lie.']};
    }
    if (n === 1) return {note: ['من أخذ الختم هو ' + SUSPECTS[a.s][0] + '.', 'The seal was taken by ' + SUSPECTS[a.s][1] + '.']};
    return {note: ['اختفى الختم في ' + PLACES[a.p][0] + '.', 'The seal vanished in ' + PLACES[a.p][1] + '.']};
  },
});

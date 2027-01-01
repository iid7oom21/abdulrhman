// ألغاز المحقق: شفرة وخرائط — hub for batch-2 mystery games.
import {mount, element, link} from '../night-shell.js';

const GAMES = [
  ['radio-cipher', 'شفرة المذياع', 'Radio Cipher', 'اضبط الترددات وفكّ الإشارات إلى إحداثيات.', 'Tune frequencies and decode signals into coordinates.'],
  ['burnt-letter', 'الرسالة المحترقة', 'The Burnt Letter', 'رمّم الرسالة بشظايا تحقق شروط الصفوف والأعمدة.', 'Restore the letter with fragments that satisfy rows and columns.'],
  ['inverted-room', 'الغرفة المقلوبة', 'The Inverted Room', 'أدر الغرفة لتوصل القطعة إلى المخرج بالجاذبية.', 'Rotate the room to slide the piece to the exit.'],
  ['one-lie-witness', 'شاهد لا يكذب إلا مرة', 'The Witness Who Lies Once', 'كل شاهد يكذب مرة واحدة؛ استنتج الرواية الصحيحة.', 'Each witness lies once; deduce the true account.'],
  ['ink-fingerprint', 'بصمة الحبر', 'The Ink Print', 'طابق البصمة بمقارنة النمط والنواة والندبة ونقاط الحبر.', 'Match the print by pattern, core, scar and ink dots.'],
];

mount({id: 'mystery-b2', title: ['ألغاز المحقق: شفرة وخرائط', 'Investigator puzzles: ciphers and maps'],
  intro: ['خمس ألعاب ألغاز مستقلة، لكل منها ثلاث مراحل ونتيجة.', 'Five standalone puzzle games, each with three levels and a result.'],
  render({root, t, url}) {
    const list = element('ul', null, 'my-b2-list');
    for (const [id, ar, en, dar, den] of GAMES) {
      const li = element('li');
      const a = link('', url(id + '.html'));
      a.append(element('strong', t(ar, en)), element('span', t(dar, den)));
      li.append(a); list.append(li);
    }
    root.append(list);
    root.append(element('p', t('يُحفظ تقدم كل لعبة محليًا في هذا المتصفح على هذا الجهاز فقط.', 'Each game’s progress is saved locally in this browser, on this device only.'), 'my-store'));
  }});

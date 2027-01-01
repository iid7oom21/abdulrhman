import {cinemaThumb} from '../cinema.js';
// ألغاز المحقق: شفرة وخرائط — hub for batch-2 mystery games.
import {mount, element, link} from '../night-shell.js?v=polish-1';

const GAMES = [
  ['radio-cipher', 'موجة صامتة', 'Silent Frequency', 'إشارات مشفّرة بين تشويش المذياع. التقطها، وفكّها، واعرف أي مربع في المرفأ تقصده.', 'Coded signals hidden in radio static. Catch them, decode them, and learn which harbour square they point to.'],
  ['burnt-letter', 'حبرٌ ورماد', 'Ink and Ash', 'رسالة احترقت أطرافها، وشظايا أكثر مما تحتاج. أعد الكلمات، واقرأ ما أراد أحدهم أن يحرقه.', 'A letter burned at the edges, and more fragments than you need. Restore the words, and read what someone wanted burned.'],
  ['inverted-room', 'السقف تحت قدميك', 'The Ceiling Beneath Your Feet', 'غرفة تدور، والجاذبية معها. أوصل القطعة إلى المخرج قبل أن تبتلعها الفجوات.', 'A room that turns, and gravity with it. Guide the piece to the exit before the pits swallow it.'],
  ['one-lie-witness', 'كذبة واحدة تكفي', 'One Lie Is Enough', 'اختفى الختم، وكل شاهد يكذب مرة واحدة فقط. من أخذ الختم، وأين اختفى؟', 'The seal has vanished, and each witness lies exactly once. Who took it, and where did it go?'],
  ['ink-fingerprint', 'بصمة لا تموت', 'The Impression That Remains', 'بصمة حبر على عقد موقّع. بطاقات كثيرة تشبهها، وواحدة فقط تطابقها.', 'An ink print on a signed contract. Many cards resemble it, and only one matches.'],
];

mount({id: 'mystery-b2', title: ['ألغاز المحقق: شفرة وخرائط', 'Investigator puzzles: ciphers and maps'],
  intro: ['خمس ألعاب ألغاز مستقلة، لكل منها ثلاث مراحل ونتيجة.', 'Five standalone puzzle games, each with three levels and a result.'],
  render({root, t, url}) {
    const list = element('ul', null, 'my-b2-list');
    for (const [id, ar, en, dar, den] of GAMES) {
      const li = element('li');
      const a = link('', url(id + '.html'));
      a.append(cinemaThumb(id), element('strong', t(ar, en)), element('span', t(dar, den)));
      li.append(a); list.append(li);
    }
    root.append(list);
    root.append(element('p', t('يُحفظ تقدم كل لعبة محليًا في هذا المتصفح على هذا الجهاز فقط.', 'Each game’s progress is saved locally in this browser, on this device only.'), 'my-store'));
  }});

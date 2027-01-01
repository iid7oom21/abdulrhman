import {cinemaThumb} from '../cinema.js';
// دفتر قضايا الليل / Night Casebook: entry page for the five batch-4 deduction games.
import {mount, element, link} from '../night-shell.js?v=polish-1';

const GAMES = [
  ['custody-chain', 'من لمس الدليل؟', 'Who Touched the Evidence?', 'دليل انتقل بين عدة أيدٍ، وعُبث به مرة واحدة. الأختام والأوزان تعرف أين انكسرت السلسلة.', 'Evidence passed through several hands, and tampered with once. The seals and weights know where the chain broke.', 'تتبّع السلسلة', 'Trace the chain'],
  ['last-call', 'رنين بعد منتصف الليل', 'A Ring After Midnight', 'مجموعتان لا تتصل إحداهما بالأخرى. شخص واحد فقط يصل بينهما. من هو الوسيط المخفي؟', 'Two groups that never call each other. Only one person links them. Who is the hidden connector?', 'اقرأ السجل', 'Read the log'],
  ['handless-clock', 'الساعة الثالثة عشرة', 'The Thirteenth Hour', 'ساعة حائط سقطت عقاربها. المدّ والجرس والضوء يعرفون متى توقفت.', 'A wall clock whose hands fell off. The tide, the bell and the light know when it stopped.', 'استنتج الوقت', 'Deduce the time'],
  ['negative-film', 'الوجه الآخر للصورة', 'The Other Side of the Picture', 'كلمة موزعة على طبقات فيلم، بعضها سالب ومزاح. اعكس وطابق، حتى تظهر الرسالة.', 'A word split across film layers, some negative and shifted. Invert and align, until the message appears.', 'طابق الطبقات', 'Align the layers'],
  ['tonight-case', 'ليلة لا تنتهي', 'The Night Without End', 'قضية جديدة كل ليلة. رتّب الأحداث، واعرف من كان في المكان، وحدّد الغرض من أثره.', 'A new case every night. Order the events, find who was there, and identify the object from its trace.', 'افتح قضية الليلة', 'Open tonight’s case'],
];

mount({
  id: 'casebook',
  title: ['دفتر قضايا الليل', 'Night Casebook'],
  intro: ['خمس ألعاب استدلال قصيرة بألغاز مولّدة ونتيجة لكل جولة.', 'Five short deduction games, each with levels and a result.'],
  render({root, t, url}) {
    const grid = element('div', null, 'night-grid');
    for (const [id, ar, en, dar, den, aar, aen] of GAMES) {
      const card = link('', url(id + '.html'), 'night-card b4-case-card');
      card.dataset.case = id;
      const caption = element('div');
      caption.append(element('h3', t(ar, en)), element('small', t(dar, den)), element('span', t(aar + ' ←', aen + ' →'), 'b4-case-go'));
      card.append(cinemaThumb(id), caption);
      grid.append(card);
    }
    root.append(grid);
    root.append(element('p', t('يُحفظ تقدم كل لعبة محليًا في هذا المتصفح على هذا الجهاز فقط.', 'Each game’s progress is saved locally in this browser, on this device only.'), 'b4-store'));
  },
});

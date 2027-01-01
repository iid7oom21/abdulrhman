import {cinemaThumb} from '../cinema.js';
import {mount, element, link} from '../night-shell.js?v=polish-1';

const GAMES = [
  ['train-2340', 'آخر رصيف', 'The Last Platform', 'الساعة 23:40 فُتح صندوق الأمانات. اقرأ الجدول والمشاهدات، واعرف من كان يمكن أن يكون هناك.', 'At 23:40 the left-luggage locker was opened. Read the timetable and the sightings, and learn who could have been there.'],
  ['scattered-archive', 'ملفات لا تُغلق', 'Files Never Closed', 'بطاقات مبعثرة، وأمين أرشيف كان يفرزها بقاعدة لم يكتبها. اختبر، واكتشف القاعدة.', 'Scattered cards, and an archivist who sorted them by a rule never written down. Test, and discover the rule.'],
  ['cctv-lens', 'عينٌ لا تنام', 'The Eye That Never Sleeps', 'لقطتان لغرفة واحدة قبل الحادثة وبعدها. جد ما تغيّر، ثم اختر التفسير الوحيد الذي تدعمه التغييرات.', 'Two frames of one room, before and after. Find what changed, then choose the only explanation the changes support.'],
  ['empty-chairs', 'ضيوف بلا وجوه', 'Faceless Guests', 'مائدة مستديرة، وكراسٍ أكثر من الضيوف. الأدلة وحدها تحدد أين جلس كل واحد.', 'A round table, and more chairs than guests. Only the clues decide where each one sat.'],
  ['harbour-sonar', 'صوتٌ من القاع', 'A Sound from the Depths', 'صناديق غارقة في قاع المرفأ. أطلق نبضات السونار، واقرأ أين تنعطف، لتعرف أين ترقد.', 'Sunken crates on the harbour floor. Fire sonar pulses and read where they bend, to learn where the crates lie.'],
];

mount({
  id: 'deduction-b3',
  title: ['ألغاز الاستنتاج', 'Deduction puzzles'],
  intro: ['خمس ألعاب مستقلة، لكل منها ثلاث مراحل تتصاعد في الصعوبة.', 'Five independent games, each with three levels of rising difficulty.'],
  render({root, t, url}) {
    const list = element('ul', null, 'b3-lobby');
    for (const [id, ar, en, dar, den] of GAMES) {
      const li = element('li', null, 'my-panel');
      li.append(cinemaThumb(id), link(t(ar, en), url(id + '.html'), 'b3-lobby-link'), element('p', t(dar, den), 'my-note'));
      list.append(li);
    }
    root.append(list);
    root.append(element('p', t('يُحفظ تقدم كل لعبة محليًا في هذا المتصفح على هذا الجهاز فقط.', 'Each game’s progress is saved locally in this browser, on this device only.'), 'my-store'));
  },
});

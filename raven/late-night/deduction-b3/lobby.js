import {mount, element, link} from '../night-shell.js';

const GAMES = [
  ['train-2340', 'قطار 23:40', 'The 23:40 Train', 'من كان يمكن أن يكون في المحطة؟ اقرأ الجدول والمشاهدات.', 'Who could have been at the station? Read the timetable and sightings.'],
  ['scattered-archive', 'الأرشيف المبعثر', 'The Scattered Archive', 'اختبر البطاقات واكتشف قاعدة الفرز السرية.', 'Test the cards and discover the secret sorting rule.'],
  ['cctv-lens', 'عدسة المراقبة', 'The Surveillance Lens', 'قارن لقطتين، جد التغييرات، ثم اختر التفسير.', 'Compare two frames, find the changes, then choose the explanation.'],
  ['empty-chairs', 'مائدة الكراسي الفارغة', 'The Table of Empty Chairs', 'أجلس الضيوف حول المائدة حسب الأدلة.', 'Seat the guests around the table using the clues.'],
  ['harbour-sonar', 'سونار الميناء', 'Harbour Sonar', 'أطلق نبضات السونار واقرأ انحرافها لتجد الصناديق.', 'Fire sonar pulses and read their deflections to find the crates.'],
];

mount({
  id: 'deduction-b3',
  title: ['ألغاز الاستنتاج', 'Deduction puzzles'],
  intro: ['خمس ألعاب مستقلة، لكل منها ثلاث مراحل تتصاعد في الصعوبة.', 'Five independent games, each with three levels of rising difficulty.'],
  render({root, t, url}) {
    const list = element('ul', null, 'b3-lobby');
    for (const [id, ar, en, dar, den] of GAMES) {
      const li = element('li', null, 'my-panel');
      li.append(link(t(ar, en), url(id + '.html'), 'b3-lobby-link'), element('p', t(dar, den), 'my-note'));
      list.append(li);
    }
    root.append(list);
    root.append(element('p', t('يُحفظ تقدم كل لعبة محليًا في هذا المتصفح على هذا الجهاز فقط.', 'Each game’s progress is saved locally in this browser, on this device only.'), 'my-store'));
  },
});

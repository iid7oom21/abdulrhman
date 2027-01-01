// دفتر قضايا الليل / Night Casebook: entry page for the five batch-4 deduction games.
import {mount, element, link} from '../night-shell.js';

const GAMES = [
  ['custody-chain', 'سلسلة الحراسة', 'Chain of Custody', 'تتبّع الدليل بين الأيدي عبر الأوقات والأختام والأوزان.', 'Trace the evidence through every hand by times, seals and weights.', 'تتبّع السلسلة', 'Trace the chain'],
  ['last-call', 'المكالمة الأخيرة', 'The Last Call', 'سجل مكالمات يُقرأ كشبكة علاقات لإيجاد الوسيط المخفي.', 'A call log read as a network, to find the hidden connector.', 'اقرأ السجل', 'Read the log'],
  ['handless-clock', 'ساعة بلا عقارب', 'The Clock Without Hands', 'استنتج الوقت من أدلة الضوء والصوت والمدّ.', 'Deduce the time from clues of light, sound and tide.', 'استنتج الوقت', 'Deduce the time'],
  ['negative-film', 'نيغاتيف', 'Negative', 'اعكس طبقات الفيلم وطابقها حتى تظهر الرسالة.', 'Invert and align film layers until the message appears.', 'طابق الطبقات', 'Align the layers'],
  ['tonight-case', 'قضية الليلة', 'Case of the Night', 'قضية جديدة كل ليلة بتوقيت الرياض، من ثلاث خطوات استدلال.', 'A new case every night on Riyadh time, in three deduction steps.', 'افتح قضية الليلة', 'Open tonight’s case'],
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
      card.append(caption);
      grid.append(card);
    }
    root.append(grid);
    root.append(element('p', t('يُحفظ تقدم كل لعبة محليًا في هذا المتصفح على هذا الجهاز فقط.', 'Each game’s progress is saved locally in this browser, on this device only.'), 'b4-store'));
  },
});

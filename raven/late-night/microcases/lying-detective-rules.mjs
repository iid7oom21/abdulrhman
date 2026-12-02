// An original, independent micro-mystery: The Envelope at the Lantern Gallery.
// Everything authoritative is also rendered as bilingual text, never hidden in artwork.
export const SELECTION_LIMIT = 3;
export const MISLEADING_IDS = Object.freeze(['p2', 'p4', 'p7']);
export const SOLUTION_VERDICT = 'salma-only';

const bilingual = (ar, en) => Object.freeze([ar, en]);
const report = (id, ar, en, evidenceId) => Object.freeze({id, text: bilingual(ar, en), evidenceId});
export const REPORT = Object.freeze([
  report('p1', 'كان ظرف إيصال التبرع الأصلي داخل خزانة معرض الفانوس عند 21:10.', 'The original donation-receipt envelope was inside the Lantern Gallery cabinet at 21:10.', 'inventory'),
  report('p2', 'انقطعت الكهرباء عن المبنى كله من 21:10 حتى 21:20.', 'The entire building lost electrical power from 21:10 until 21:20.', 'power'),
  report('p3', 'غادرت موظفة المعرض سلمى المبنى عبر البوابة عند 21:12.', 'Gallery attendant Salma left the building through the gate at 21:12.', 'gate'),
  report('p4', 'كان مفتاح سلمى هو المفتاح الوحيد القادر على فتح الخزانة تلك الليلة.', 'Salma’s key was the only key capable of opening the cabinet that night.', 'keys'),
  report('p5', 'لم تُظهر معاينة الخزانة عند 21:20 أي كسر أو تلف في القفل.', 'The cabinet inspection at 21:20 found no breakage or damage to the lock.', 'inventory'),
  report('p6', 'كان الظرف مفقودًا من الخزانة عند معاينتها في 21:20.', 'The envelope was missing from the cabinet when it was inspected at 21:20.', 'inventory'),
  report('p7', 'يُظهر التسجيل المتصل لكاميرا الممر أن أحدًا لم يدخل غرفة المعرض بين 21:12 و21:20.', 'The continuous corridor-camera recording shows that nobody entered the gallery room between 21:12 and 21:20.', 'camera'),
  report('p8', 'استُعيد الظرف الأصلي من خزانة مقتنيات المدير مازن عند 21:32.', 'The original envelope was recovered from director Mazen’s personal locker at 21:32.', 'recovery'),
]);

const row = (arLabel, enLabel, arValue, enValue) => Object.freeze({
  label: bilingual(arLabel, enLabel), value: bilingual(arValue, enValue),
});
const evidence = (id, code, ar, en, rows) => Object.freeze({id, code, title: bilingual(ar, en), rows: Object.freeze(rows)});
export const EVIDENCE = Object.freeze([
  evidence('inventory', 'A', 'محضر الجرد والمعاينة', 'Inventory and inspection record', [
    row('21:10', '21:10', 'صورة جرد مؤرخة: الظرف الأصلي رقم L-14 داخل الخزانة، وأغلقها أمين الجرد أمام شاهدين.', 'Timestamped inventory photograph: original envelope L-14 inside the cabinet, which the inventory officer closed in front of two witnesses.'),
    row('21:20', '21:20', 'الظرف غير موجود؛ القفل والباب سليمان ولا توجد آثار كسر أو عبث.', 'Envelope absent; lock and door intact, with no signs of force or tampering.'),
  ]),
  evidence('power', 'B', 'سجل التغذية الكهربائية', 'Electrical supply log', [
    row('21:10–21:20', '21:10–21:20', 'دخل التغذية الرئيسي وجميع دوائر المبنى، بما فيها المعرض، تعمل باستمرار بلا انقطاع.', 'The incoming mains supply and every building circuit, including the gallery, remain powered continuously without interruption.'),
    row('فحص السجل', 'Log check', 'صفر أعطال أو انقطاعات؛ لا توجد بيانات مفقودة في الفترة المذكورة.', 'Zero faults or outages; no missing data during this interval.'),
  ]),
  evidence('gate', 'C', 'سجل بوابة الدخول', 'Gate access record', [
    row('21:12', '21:12', 'بطاقة سلمى: خروج، وأكد حارس البوابة هويتها عند العبور.', 'Salma’s card: exit, with her identity confirmed by the gate guard as she passed.'),
    row('21:12–21:32', '21:12–21:32', 'لم تعد سلمى عبر البوابة؛ هذه البوابة هي الطريق الوحيد من خارج المبنى.', 'Salma did not return through the gate; it is the only route into the building from outside.'),
  ]),
  evidence('keys', 'D', 'دفتر تسليم المفاتيح', 'Key custody register', [
    row('K-1', 'K-1', 'مفتاح سلمى للخزانة؛ تسلّمته عند 17:00 ولم تسلّمه قبل مغادرتها.', 'Salma’s cabinet key; issued at 17:00 and not returned before she left.'),
    row('K-2', 'K-2', 'نسخة مطابقة للقفل نفسه؛ تسلّمها المدير مازن بتوقيعه عند 17:30 ولم تُعد حتى 21:32.', 'A duplicate for the same lock; signed out by director Mazen at 17:30 and not returned by 21:32.'),
    row('فحص 17:30', '17:30 check', 'اختُبر المفتاحان أمام أمين الجرد وفتح كلاهما الخزانة؛ لم يُبدّل القفل بعد الفحص.', 'Both keys were tested in front of the inventory officer and each opened the cabinet; the lock was not changed afterwards.'),
  ]),
  evidence('camera', 'E', 'تفريغ كاميرا الممر', 'Corridor-camera transcript', [
    row('21:12–21:20', '21:12–21:20', 'تسجيل أصلي متصل بلا فجوات يغطي المدخل الوحيد لغرفة المعرض.', 'An original continuous recording with no gaps covers the gallery room’s only entrance.'),
    row('21:16', '21:16', 'دخل مازن غرفة المعرض وخرج عند 21:18 حاملًا ظرف L-14؛ أكد حارس البوابة هوية مازن من وجهه الظاهر في التسجيل.', 'Mazen entered the gallery room and left at 21:18 carrying envelope L-14; the gate guard confirmed Mazen’s identity from his visible face in the recording.'),
  ]),
  evidence('recovery', 'F', 'محضر استعادة الظرف', 'Envelope recovery record', [
    row('21:32', '21:32', 'وجد فريق الجرد ظرف L-14 داخل خزانة مقتنيات مازن؛ طابق رقمه وختمه الصورة الأصلية عند 21:10.', 'The inventory team found envelope L-14 in Mazen’s personal locker; its number and seal matched the original 21:10 photograph.'),
    row('المحتوى', 'Contents', 'إيصال التبرع الأصلي موجود داخل الظرف؛ لم يُفقد قبل عرضه.', 'The original donation receipt is inside the envelope; it was not lost before being displayed.'),
  ]),
]);

export const VERDICTS = Object.freeze([
  Object.freeze({id: 'salma-only', text: bilingual('سلمى وحدها استطاعت أخذ الظرف، والمدير مستبعد.', 'Only Salma could have taken the envelope, excluding the director.')}),
  Object.freeze({id: 'forced-entry', text: bilingual('دخيل كسر قفل الخزانة لأخذ الظرف.', 'An intruder broke the cabinet lock to take the envelope.')}),
  Object.freeze({id: 'never-present', text: bilingual('الظرف فُقد قبل العرض ولم يدخل الخزانة أصلًا.', 'The envelope was lost before the display and was never in the cabinet.')}),
]);
export const HINTS = Object.freeze([
  bilingual('لا تختَر جملة لأنها تبدو مريبة؛ ابحث عن واقعة تناقضها مباشرة في سجل مستقل.', 'Do not select a sentence because it sounds suspicious; find a fact that directly contradicts it in an independent record.'),
  bilingual('قارن زمن انقطاع الكهرباء وعدد المفاتيح وما تُظهره الكاميرا بسجلات B وD وE.', 'Compare the claimed power outage, key count and camera account with records B, D and E.'),
  bilingual('الفقرات 2 و4 و7 تخالف الأدلة؛ اسأل أي استنتاج يجعل سلمى الخيار الوحيد ويُخرج مازن من الصورة.', 'Paragraphs 2, 4 and 7 contradict the evidence; ask which conclusion makes Salma the only possibility and takes Mazen out of the picture.'),
]);

const STATE_KEYS = ['schemaVersion', 'selected', 'verdict'];
const PARAGRAPH_IDS = new Set(REPORT.map(item => item.id));
const VERDICT_IDS = new Set(VERDICTS.map(item => item.id));
const has = (value, key) => Object.prototype.hasOwnProperty.call(value, key);

export function initialState() {
  return {schemaVersion: 1, selected: [], verdict: null};
}

export function validateState(state) {
  if (state === null || typeof state !== 'object' || Array.isArray(state) ||
      ![Object.prototype, null].includes(Object.getPrototypeOf(state))) return false;
  if (Reflect.ownKeys(state).length !== STATE_KEYS.length || !STATE_KEYS.every(key => has(state, key)) ||
      state.schemaVersion !== 1) return false;
  const selected = state.selected;
  if (!Array.isArray(selected) || selected.length > SELECTION_LIMIT ||
      Reflect.ownKeys(selected).length !== selected.length + 1) return false;
  for (let index = 0; index < selected.length; index++) {
    if (!has(selected, index) || typeof selected[index] !== 'string' || !PARAGRAPH_IDS.has(selected[index])) return false;
  }
  return new Set(selected).size === selected.length &&
    (state.verdict === null || (typeof state.verdict === 'string' && VERDICT_IDS.has(state.verdict)));
}

function requireState(state) {
  if (!validateState(state)) throw new TypeError('Invalid lying-detective state');
}

export function toggleParagraph(state, id) {
  requireState(state);
  if (!PARAGRAPH_IDS.has(id)) throw new RangeError('Unknown report paragraph');
  if (state.selected.includes(id)) return {...state, selected: state.selected.filter(selected => selected !== id)};
  if (state.selected.length === SELECTION_LIMIT) return state;
  return {...state, selected: [...state.selected, id]};
}

export function chooseVerdict(state, id) {
  requireState(state);
  if (!VERDICT_IDS.has(id)) throw new RangeError('Unknown verdict');
  return {...state, selected: [...state.selected], verdict: id};
}

export function canSubmit(state) {
  return validateState(state) && state.selected.length === SELECTION_LIMIT && state.verdict !== null;
}

export function evaluate(state) {
  requireState(state);
  if (!canSubmit(state)) return {
    ready: false, correct: false,
    explanation: bilingual('حدّد ثلاث فقرات بالضبط واختر الاستنتاج الذي حاول التقرير تمريره قبل إصدار الحكم.', 'Select exactly three paragraphs and choose the conclusion the report tried to promote before issuing a verdict.'),
  };
  const paragraphsCorrect = MISLEADING_IDS.every(id => state.selected.includes(id));
  const verdictCorrect = state.verdict === SOLUTION_VERDICT;
  const facts = bilingual(
    'الفقرات 2 و4 و7 هي الأكاذيب الثلاث: سجل B يثبت استمرار الكهرباء، ودفتر D يثبت أن مازن يحمل مفتاحًا ثانيًا صالحًا، وتسجيل E يثبت دخوله عند 21:16 وخروجه بالظرف؛ أما الفقرات 1 و3 و5 و6 و8 فتؤكدها السجلات A وC وF.',
    'Paragraphs 2, 4 and 7 are the three lies: record B proves uninterrupted power, register D proves Mazen held a second working key, and recording E proves he entered at 21:16 and left with the envelope; records A, C and F confirm paragraphs 1, 3, 5, 6 and 8.',
  );
  const conclusion = bilingual(
    'الاستنتاج المتلاعب به هو أن سلمى وحدها استطاعت أخذ الظرف وأن المدير مستبعد؛ هذه ليست حقيقة رابعة في التقرير بل النتيجة التي صُممت الأكاذيب لتمريرها، والأدلة تضع مازن في الغرفة ثم تضع الظرف في خزانته.',
    'The manipulated conclusion is that only Salma could have taken the envelope, excluding the director; this is not a fourth factual claim in the report but the conclusion the lies were designed to promote, while the evidence places Mazen in the room and then the envelope in his locker.',
  );
  const prefix = paragraphsCorrect && verdictCorrect
    ? bilingual('كشفت التلاعب.', 'You exposed the manipulation.')
    : !paragraphsCorrect && !verdictCorrect
      ? bilingual('اختيار الفقرات والاستنتاج لا يطابق الأدلة.', 'The selected paragraphs and conclusion do not match the evidence.')
      : !paragraphsCorrect
        ? bilingual('الاستنتاج صحيح، لكن ليست كل الفقرات المختارة كاذبة.', 'The conclusion is right, but not all selected paragraphs are false.')
        : bilingual('حدّدت الأكاذيب، لكن اخترت استنتاجًا غير الذي تخدمه.', 'You identified the lies, but chose a different conclusion from the one they serve.');
  return {
    ready: true, correct: paragraphsCorrect && verdictCorrect,
    explanation: bilingual(`${prefix[0]} ${facts[0]} ${conclusion[0]}`, `${prefix[1]} ${facts[1]} ${conclusion[1]}`),
  };
}

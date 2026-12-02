// Original standalone microcase: The Empty Plinth. No DOM, clock or random evidence.
export const FILM_LIMIT = 4;
export const SCHEMA_VERSION = 1;

function freezePairs(entry) {
  for (const value of Object.values(entry)) if (Array.isArray(value)) Object.freeze(value);
  return Object.freeze(entry);
}

export const VIEWPOINTS = Object.freeze([
  freezePairs({
    id: 'key-board',
    name: ['لوحة تسليم المفاتيح', 'Key checkout board'],
    preview: ['زاوية قريبة تقرأ سجل التسليم وشكل كل مفتاح.', 'A close view of the checkout log and each key shape.'],
    partial: ['تظهر أسماء ثلاثة أشخاص وبجوارها رموز مفاتيح.', 'Three names emerge beside key symbols.'],
    clue: ['السجل: نور سلّم مفتاحه للمخزن عند 22:50 وغادر. رامي تسلّم المفتاح الأزرق، الذي يفتح الباب الأمامي فقط. مها تسلّمت المفتاح النحاسي المربّع، الذي يفتح الفتحة الخلفية فقط. لا نسخ أخرى، ولا تبديل للمفاتيح بعد التسليم.', 'The log: Noor returned his key to the key safe at 22:50 and left. Rami checked out the blue key, which opens only the front door. Maha checked out the square brass key, which opens only the rear hatch. There are no duplicates and no keys changed hands after checkout.'],
    implication: ['سجل المفاتيح يربط الفتحة الخلفية بمها، لا برامي أو نور.', 'The key log ties the rear hatch to Maha, not Rami or Noor.'],
  }),
  freezePairs({
    id: 'front-seal',
    name: ['قفل الواجهة', 'Front-door lock'],
    preview: ['لقطة مستقيمة للختم الورقي ورقم القطعة المعروضة.', 'A straight view of the paper seal and the exhibit item number.'],
    partial: ['يتضح شريط ورقي يعبر القفل وحافة الباب.', 'A paper strip becomes visible across the lock and door edge.'],
    clue: ['بطاقة العرض: «الميدالية النحاسية R-06». الختم رقم 81 يمتد عبر الباب الأمامي وقفلِه؛ سليم بلا قطع. تعليماته المطبوعة: «يفسد نهائيًا عند فتح الباب؛ لا يمكن إعادة لصقه». لا كسر في الزجاج أو الهيكل. القاعدة فارغة.', 'The exhibit label reads “Copper medallion R-06.” Seal 81 bridges the front door and lock; it is unbroken. Its printed instructions say “Permanently breaks when the door opens; cannot be reattached.” The glass and cabinet body are intact. The plinth is empty.'],
    implication: ['الختم السليم والهيكل غير المكسور يستبعدان إخراج الميدالية من الباب الأمامي.', 'The intact seal and unbroken cabinet rule out removal through the front door.'],
  }),
  freezePairs({
    id: 'rear-hatch',
    name: ['الفتحة الخلفية', 'Rear service hatch'],
    preview: ['زاوية خلف الخزانة تكشف طريق الخدمة دون لمس القفل.', 'A view behind the cabinet shows the service route without touching the lock.'],
    partial: ['يظهر مزلاج مربّع وخط قصير من فتات الشمع.', 'A square latch and a short trail of wax emerge.'],
    clue: ['الفتحة الخلفية تكفي لمرور الميدالية. بطاقة الصيانة: «مزلاج بمفتاح مربّع؛ لا يفتح من الداخل». شمع الفحص المؤرّخ 23:00، قبل الانقطاع، مكسور حديثًا. أثر في الشمع على هيئة حافة الميدالية يمتد من القاعدة إلى الفتحة، لا بالعكس. لا كسر في المزلاج.', 'The rear hatch is large enough for the medallion. The maintenance label says “Square-key latch; cannot open from inside.” Inspection wax dated 23:00, before the blackout, is freshly broken. A medallion-rim impression in the wax runs from the plinth toward the hatch, not the other way around. The latch is undamaged.'],
    implication: ['أثر الميدالية وشمع الفحص يثبتان إخراجها عبر الفتحة ذات المفتاح المربّع.', 'The medallion trail and inspection wax establish removal through the square-key hatch.'],
  }),
  freezePairs({
    id: 'archive-case',
    name: ['حقيبة الأرشيف A7', 'Archive case A7'],
    preview: ['لقطة من أعلى لجيب الحقيبة الشفاف وإيصال النقل.', 'An overhead view of the case’s transparent pocket and transfer receipt.'],
    partial: ['تظهر قطعة نحاسية وإيصال يحمل خانة توقيع.', 'A copper object and a receipt with a signature emerge.'],
    clue: ['داخل الجيب الشفاف ميدالية محفور عليها R-06، لا صورة لها. الإيصال المثبّت: «23:11 — نقل مؤقت من خزانة العرض إلى حقيبة الأرشيف A7 لحماية القطعة أثناء الانقطاع؛ لم تُخرَج من القاعة». توقيع مها بخطها، ومعه ختم مكتب الأرشيف. الحقيبة ما زالت في القاعة.', 'Inside the transparent pocket is a medallion engraved R-06, not a photograph of it. The attached receipt reads “23:11 — temporary transfer from display cabinet to archive case A7 to protect the item during the blackout; not removed from the hall.” Maha’s handwritten signature and the archive-office stamp are present. The case is still in the hall.'],
    implication: ['الميدالية R-06 موجودة في A7، وإيصال مها يوثّق نقلًا للحماية لا خروجًا من القاعة.', 'R-06 is in A7, and Maha’s receipt records a protective transfer, not removal from the hall.'],
  }),
  freezePairs({
    id: 'programme',
    name: ['لوحة برنامج الأمسية', 'Evening programme'],
    preview: ['زاوية المدخل تقرأ جدول الجمهور ومواعيد الإغلاق.', 'The entrance view reads the audience schedule and closing times.'],
    partial: ['يظهر عنوان الأمسية وجدول مطبوع.', 'The evening title and a printed schedule emerge.'],
    clue: ['البرنامج: خروج الجمهور 22:45؛ إغلاق القاعة 23:30. توجد جلسة مراجعة للعاملين بين الموعدين. الجدول لا يسجل مَن لمس الخزانة، ولا مكان الميدالية.', 'The programme: audience departure at 22:45; hall closes at 23:30. A staff review takes place between those times. This schedule does not record who touched the cabinet or where the medallion went.'],
    implication: ['البرنامج يشرح بقاء العاملين فقط؛ لا يحدد الناقل أو الطريق أو الوجهة.', 'The programme explains why staff stayed; it does not identify the mover, route or destination.'],
  }),
  freezePairs({
    id: 'ceiling-clock',
    name: ['ساعة السقف', 'Ceiling clock'],
    preview: ['زاوية واسعة للساعة ولوحة التغذية الكهربائية.', 'A wide view of the clock and its power-supply label.'],
    partial: ['تظهر عقارب متوقفة ولوحة صغيرة أسفل الساعة.', 'Stopped clock hands and a small label below emerge.'],
    clue: ['الساعة الكهربائية متوقفة عند 23:08. اللوحة: «تتوقف عند قطع التيار، ولا تسجّل الحركة». تتوافق مع وقت الانقطاع المذكور في البلاغ، لكنها لا تثبت فعل أي شخص.', 'The electric clock is stopped at 23:08. Its label says “Stops when power is lost; does not record movement.” It matches the reported blackout time but establishes no person’s actions.'],
    implication: ['الساعة تؤكد وقت الانقطاع فقط، وليست شاهدًا على نقل الميدالية.', 'The clock confirms only the blackout time; it is not a witness to the transfer.'],
  }),
]);

export const CONCLUSIONS = Object.freeze([
  freezePairs({id: 'maha-transfer', text: ['مها نقلت الميدالية من الفتحة الخلفية إلى حقيبة الأرشيف A7 لحمايتها.', 'Maha moved the medallion through the rear hatch into archive case A7 for protection.']}),
  freezePairs({id: 'rami-theft', text: ['رامي فتح الباب الأمامي وسرق الميدالية في حقيبة أدواته.', 'Rami opened the front door and stole the medallion in his tool bag.']}),
  freezePairs({id: 'noor-swap', text: ['نور فتح الباب الأمامي واستبدل الميدالية قبل مغادرته.', 'Noor opened the front door and swapped the medallion before leaving.']}),
  freezePairs({id: 'unresolved', text: ['لا أملك سلسلة أدلة كاملة؛ أنهي التحقيق دون اتهام.', 'I do not have a complete evidence chain; close the investigation without an accusation.']}),
]);

export const REQUIRED_VIEWS = Object.freeze(['key-board', 'front-seal', 'rear-hatch', 'archive-case']);
const viewIds = new Set(VIEWPOINTS.map(view => view.id));
const conclusionIds = new Set(CONCLUSIONS.map(choice => choice.id));
const keysAre = (value, keys) => value !== null && typeof value === 'object' && !Array.isArray(value)
  && Object.getPrototypeOf(value) === Object.prototype
  && Reflect.ownKeys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));

export function initialState() {
  return {version: SCHEMA_VERSION, viewpoint: 'key-board', prints: [], conclusion: null};
}

export function validateState(state) {
  if (!keysAre(state, ['version', 'viewpoint', 'prints', 'conclusion'])
      || state.version !== SCHEMA_VERSION || !viewIds.has(state.viewpoint)
      || !Array.isArray(state.prints) || state.prints.length > FILM_LIMIT
      || Reflect.ownKeys(state.prints).length !== state.prints.length + 1) return false;
  const seen = new Set();
  for (let index = 0; index < state.prints.length; index++) {
    const print = state.prints[index];
    if (!keysAre(print, ['viewpoint', 'stage']) || !viewIds.has(print.viewpoint)
        || seen.has(print.viewpoint) || !Number.isInteger(print.stage) || print.stage < 0 || print.stage > 2
        || (index < state.prints.length - 1 && print.stage !== 2)) return false;
    seen.add(print.viewpoint);
  }
  return state.conclusion === null || (conclusionIds.has(state.conclusion)
    && state.prints.length === FILM_LIMIT && state.prints.every(print => print.stage === 2));
}

function assertState(state) {
  if (!validateState(state)) throw new TypeError('Invalid Instant Camera state');
}
function copyState(state) {
  return {...state, prints: state.prints.map(print => ({...print}))};
}
export function remainingFilm(state) {
  assertState(state);
  return FILM_LIMIT - state.prints.length;
}
export function canCapture(state, viewpoint = state.viewpoint) {
  return validateState(state) && viewIds.has(viewpoint) && state.prints.length < FILM_LIMIT
    && state.prints.every(print => print.stage === 2)
    && !state.prints.some(print => print.viewpoint === viewpoint);
}
export function selectViewpoint(state, viewpoint) {
  assertState(state);
  if (!viewIds.has(viewpoint)) throw new RangeError('Unknown viewpoint');
  return {...copyState(state), viewpoint};
}
export function capture(state, immediate = false) {
  assertState(state);
  if (typeof immediate !== 'boolean') throw new TypeError('Immediate reveal must be boolean');
  if (!canCapture(state)) throw new RangeError('No exposure available at this viewpoint');
  return {...copyState(state), conclusion: null,
    prints: [...state.prints.map(print => ({...print})), {viewpoint: state.viewpoint, stage: immediate ? 2 : 0}]};
}
export function advanceDevelopment(state, viewpoint, immediate = false) {
  assertState(state);
  if (!viewIds.has(viewpoint) || typeof immediate !== 'boolean') throw new TypeError('Invalid development request');
  const print = state.prints.find(entry => entry.viewpoint === viewpoint);
  if (!print) throw new RangeError('Cannot develop unearned evidence');
  // Repeated timer/skip requests are idempotent. They can never add a print or reset a stage.
  return {...copyState(state), prints: state.prints.map(entry => ({...entry,
    stage: entry.viewpoint === viewpoint ? (immediate ? 2 : Math.min(2, entry.stage + 1)) : entry.stage}))};
}
export function canConclude(state) {
  return validateState(state) && state.prints.length === FILM_LIMIT && state.prints.every(print => print.stage === 2);
}
export function chooseConclusion(state, conclusion) {
  assertState(state);
  if (!conclusionIds.has(conclusion)) throw new RangeError('Unknown conclusion');
  if (!canConclude(state)) throw new RangeError('Develop exactly four exposures before concluding');
  return {...copyState(state), conclusion};
}
export function observation(state, viewpoint) {
  assertState(state);
  const print = state.prints.find(entry => entry.viewpoint === viewpoint);
  if (!print) return null;
  const view = VIEWPOINTS.find(entry => entry.id === viewpoint);
  return print.stage === 2 ? view.clue : print.stage === 1 ? view.partial
    : Object.freeze(['الصورة خرجت من الكاميرا؛ لم يتضح الوصف بعد.', 'The print has left the camera; its description has not emerged yet.']);
}
export function evaluate(state) {
  assertState(state);
  const earnedViews = state.prints.filter(print => print.stage === 2).map(print => print.viewpoint);
  if (!canConclude(state) || state.conclusion === null) return {ready: false, correct: false, reason: 'incomplete', earnedViews};
  const supported = REQUIRED_VIEWS.every(viewpoint => earnedViews.includes(viewpoint));
  const correct = supported && state.conclusion === 'maha-transfer';
  return {ready: true, correct, reason: correct ? 'supported' : state.conclusion === 'unresolved'
    ? 'unresolved' : !supported ? 'insufficient-evidence' : 'contradicted', earnedViews};
}
export function resultExplanation(state) {
  const result = evaluate(state);
  if (!result.ready) throw new RangeError('Investigation is not ready to finish');
  const numberOf = id => state.prints.findIndex(print => print.viewpoint === id) + 1;
  if (result.correct) {
    return [
      `ثبت النقل، لا السرقة. الصورة ${numberOf('front-seal')} تستبعد الباب الأمامي؛ الصورة ${numberOf('rear-hatch')} تثبت طريق الفتحة الخلفية. الصورة ${numberOf('key-board')} تجعل مفتاحها في حيازة مها وحدها. الصورة ${numberOf('archive-case')} تُظهر R-06 في A7 وإيصال مها لحمايتها. استنتاجك مدعوم بالصور الأربع المكتسبة.`,
      `A transfer, not a theft, is established. Print ${numberOf('front-seal')} rules out the front door; print ${numberOf('rear-hatch')} establishes the rear-hatch route. Print ${numberOf('key-board')} gives Maha sole possession of its key. Print ${numberOf('archive-case')} shows R-06 in A7 and Maha’s protective-transfer receipt. Your account is supported by all four earned prints.`,
    ];
  }
  const lead = result.reason === 'unresolved'
    ? ['أُغلق التحقيق دون اتهام. هذا ليس حلًا مثبتًا للغز.', 'The investigation closed without an accusation. This is not an established solution.']
    : result.reason === 'insufficient-evidence'
      ? ['لم تُثبت روايتك: ينقص ألبومك رابط في سلسلة الشخص والطريق والوجهة. التخمين لا يعوّض صورة لم تُلتقط.', 'Your account was not established: this album lacks a link in the person, route and destination chain. A guess cannot replace an unearned photograph.']
      : ['الرواية المختارة تناقض أدلة ألبومك.', 'The selected account contradicts the evidence in your album.'];
  const constraints = result.earnedViews.map(id => {
    const view = VIEWPOINTS.find(entry => entry.id === id);
    return [`الصورة ${numberOf(id)}: ${view.implication[0]}`, `Print ${numberOf(id)}: ${view.implication[1]}`];
  });
  return [0, 1].map(language => [lead[language], ...constraints.map(pair => pair[language]),
    language === 0 ? 'يمكنك إعادة اللعب بفيلم جديد من زر الإعادة؛ لم نكشف أي صورة غير مكتسبة.'
      : 'Use Replay for a new pack of film; no unearned photograph has been revealed.'].join(' '));
}

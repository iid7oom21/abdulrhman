import {mount, element, action} from '../night-shell.js';

// Design-only prototype. No provider request, story solution, or progress write.
const cases = [
  {id: 'floor-13', number: '01', title: ['مصعد الطابق 13', 'Floor 13'], meta: ['إنتركوم / إفادات متقاطعة', 'INTERCOM / CROSS-EXAMINATION'], time: ['متوسط · نحو 5 دقائق', 'Intermediate · about 5 minutes']},
  {id: 'instant-camera', number: '02', title: ['كاميرا الفوريّة', 'Instant Camera'], meta: ['أربعة أفلام / نظرة ثانية', 'FOUR EXPOSURES / A SECOND LOOK'], time: ['متوسط · نحو 4 دقائق', 'Intermediate · about 4 minutes']},
  {id: 'lying-detective', number: '03', title: ['المحقق الكاذب', 'The Lying Detective'], meta: ['تقرير رسمي / ثلاث أكاذيب', 'OFFICIAL REPORT / THREE LIES'], time: ['متوسط · نحو 6 دقائق', 'Intermediate · about 6 minutes']},
  {id: 'torn-confession', number: '04', title: ['المذكرة الممزقة', 'Torn Confession'], meta: ['قصاصات / اعتراف غير مكتمل', 'FRAGMENTS / AN UNFINISHED CONFESSION'], time: ['مبتدئ · نحو 4 دقائق', 'Beginner · about 4 minutes']},
];
let selected = 0;
let voice = 0;
let developed = false;
const struck = new Set();
let scraps = [0, 1, 2, 3];
let ui;

function group(cls, ...children) {
  const node = element('div', null, cls);
  node.append(...children);
  return node;
}
function temporaryImage(src, caption, t) {
  const figure = element('figure', null, 'scene-window');
  const image = element('img');
  image.src = src;
  image.alt = '';
  image.decoding = 'async';
  image.addEventListener('error', () => {
    image.hidden = true;
    figure.prepend(element('p', t('المشهد النهائي قيد التجهيز.', 'Final scene artwork is pending.'), 'scene-caption'));
  }, {once: true});
  figure.append(image, element('figcaption', caption, 'scene-caption'));
  return figure;
}
function status(root, text) {
  const output = element('p', text, 'preview-status');
  output.setAttribute('role', 'status');
  root.append(output);
  return output;
}
function consoleFooter(console, t, label) {
  const row = group('console-foot');
  const finish = action(t(label, 'Submit conclusion'), () => {}, 'primary');
  finish.disabled = true;
  finish.setAttribute('aria-describedby', 'prototype-incomplete');
  row.append(finish, action(t('تلميح', 'Hint'), () => {
    const note = console.querySelector('.case-hint');
    note.textContent = t('في النسخة الكاملة: ثلاث درجات تلميح، من الإشارة إلى ربط الأدلة. هذا نموذج تصميم فقط.', 'The finished game will offer three hint levels, from a nudge to connecting evidence. This is a design preview.');
  }));
  console.append(row, element('p', t('القرار النهائي والحفظ والتلميحات قيد التنفيذ.', 'Conclusion, progress saving and hints are not implemented yet.'), 'case-hint'));
}
function lift(t) {
  const scene = temporaryImage('./assets/photo/memory-lift.webp', t('صورة مؤقتة من أصول الموقع؛ مشهد داخل الكابينة سيُجهّز للعبة.', 'Temporary site artwork; an interior cabin scene will be prepared for the game.'), t);
  const display = element('div', '13', 'floor-display');
  display.dir = 'ltr';
  display.append(element('small', 'SIGNAL LOST'));
  scene.append(display);
  const console = group('case-console');
  console.append(element('h3', t('من يتكلم خلف السلك؟', 'Who is on the other end?')),
    element('p', t('اختر خطًا للإنتركوم. في اللعبة، تقارن الإفادات مع سجل الكهرباء قبل اتهام أي شخص.', 'Choose an intercom line. In the game, compare statements with the power log before accusing anyone.')));
  const choices = group('voice-choices');
  const names = [['الحارس', 'Guard'], ['الصيانة', 'Maintenance'], ['الزائر', 'Visitor']];
  const message = group('voice-message');
  const who = element('small');
  const quote = element('p');
  const samples = [
    ['«وصلني التنبيه بعد ما توقف المصعد.»', '“The alert reached me after the lift stopped.”'],
    ['«السجل يقول إن الانقطاع ما كان عامًا.»', '“The log says this was not a building-wide outage.”'],
    ['«سمعت الباب… بس ما شفت من فتحه.»', '“I heard the door, but did not see who opened it.”'],
  ];
  function choose(index) {
    voice = index;
    [...choices.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === voice)));
    who.textContent = t(...names[voice]);
    quote.textContent = t(...samples[voice]);
  }
  names.forEach((name, index) => choices.append(action(t(...name), () => choose(index))));
  message.append(who, quote);
  console.append(choices, message);
  choose(voice);
  consoleFooter(console, t, 'أصدر استنتاجك');
  return group('case-workspace', scene, console);
}
function camera(t) {
  const table = group('print-table');
  const print = element('figure', null, 'instant-print');
  const image = element('img');
  image.src = './assets/photo/darkroom-minute.webp';
  image.alt = t('صورة مؤقتة لتمثال بجوار نافذة، ليست دليل اللعبة.', 'Temporary image of a bust beside a window, not a game clue.');
  print.append(image, element('figcaption', t('معاينة التحميض · صورة مؤقتة', 'Development preview · temporary image')));
  print.classList.toggle('is-developed', developed);
  table.append(print);
  const console = group('case-console');
  console.append(element('h3', t('كل صورة قرار.', 'Every frame is a decision.')),
    element('p', t('أربع فرص لالتقاط ما لم تره. ستختار موضع التصوير وتفحص ما يظهر بعد التحميض.', 'Four chances to catch what you missed. Choose a viewpoint and inspect what develops.')));
  const film = group('film-remaining');
  film.setAttribute('aria-label', t('أربعة أفلام متاحة في اللعبة', 'Four exposures available in the game'));
  for (let i = 1; i <= 4; i++) film.append(element('span', String(i)));
  console.append(film, action(t('جرّب شكل التحميض', 'Preview the development effect'), () => {
    developed = !developed;
    print.classList.toggle('is-developed', developed);
  }, 'primary'), element('p', t('الصورة هنا لعرض الشكل فقط. مواضع التصوير والأدلة النهائية لم تُركّب بعد.', 'This image demonstrates the layout only. Viewpoints and final evidence are not in place yet.'), 'case-hint'));
  consoleFooter(console, t, 'اربط الصور');
  return group('case-workspace camera-workspace', table, console);
}
function report(t) {
  const paper = group('paper-report');
  paper.append(group('paper-topline', element('span', 'RAVEN / REPORT'), element('span', t('مسودة تصميم', 'DESIGN DRAFT'))),
    element('h3', t('ما الذي لا يطابق الأدلة؟', 'What does not fit the evidence?')));
  const samples = [
    ['ذكر التقرير أن الكهرباء انقطعت عن المبنى كله.', 'The report states that the entire building lost power.'],
    ['يُفترض مقارنة هذا السطر بسجل الكهرباء المكتسب.', 'This line will be compared with the earned power log.'],
    ['هذا مثال لشكل فقرة قابلة للشطب، وليس دليلًا نهائيًا.', 'This is a sample of a redaction-ready paragraph, not final evidence.'],
  ];
  samples.forEach((text, i) => {
    const paragraph = group('report-paragraph', element('small', t('فقرة نموذجية ', 'Sample paragraph ') + (i + 1)));
    const button = action(t(...text), () => {
      if (struck.has(i)) struck.delete(i); else struck.add(i);
      button.setAttribute('aria-pressed', String(struck.has(i)));
    });
    button.setAttribute('aria-pressed', String(struck.has(i)));
    paragraph.append(button);
    paper.append(paragraph);
  });
  const guide = group('document-guide');
  guide.append(element('h3', t('التقرير ليس الحقيقة.', 'A report is not the truth.')),
    element('p', t('في اللعبة المكتملة: ثماني فقرات وثلاث جمل مضلّلة. انقر الفقرات النموذجية لتشوف شكل الشطب.', 'The finished game has eight paragraphs and three misleading sentences. Click a sample paragraph to preview its marked state.')),
    group('evidence-placeholder', element('strong', t('مساحة الأدلة المقارنة', 'Comparison evidence')), element('small', t('السجلات والإفادات النهائية قيد الكتابة.', 'Final logs and statements are pending.'))));
  consoleFooter(guide, t, 'ثبّت الجمل الثلاث');
  return group('case-workspace', paper, guide);
}
function fragments(t) {
  const table = group('scrap-table');
  table.append(element('p', t('جرّب إعادة الترتيب بزر التقديم. النصوص مؤقتة لعرض الشكل.', 'Try reordering with the move-up button. The text is temporary layout copy.')));
  const list = group('scraps');
  const lines = [['عندما انطفأ الضوء…', 'When the light went out…'], ['لم تكن الرسالة لي.', 'The letter was not for me.'], ['ومن بقي خلف الباب؟', 'And who remained behind the door?'], ['[قصاصة تحتاج إلى فحص]', '[A fragment awaiting inspection]']];
  function draw() {
    list.replaceChildren();
    scraps.forEach((id, index) => {
      const row = group('scrap-row', element('span', String(index + 1).padStart(2, '0'), 'scrap-number'), element('p', t(...lines[id]), 'scrap-copy'));
      row.tabIndex = -1;
      const up = action(t('قدّم', 'Move up'), () => {
        if (index < 1) return;
        [scraps[index - 1], scraps[index]] = [scraps[index], scraps[index - 1]];
        draw();
        list.children[index - 1]?.focus({preventScroll: true});
      });
      up.disabled = index === 0;
      up.setAttribute('aria-label', t('قدّم القصاصة ', 'Move fragment up: ') + t(...lines[id]));
      row.append(up);
      list.append(row);
    });
  }
  draw();
  table.append(list);
  const guide = group('document-guide');
  guide.append(element('h3', t('الترتيب يغيّر الاعتراف.', 'Order changes the confession.')),
    element('p', t('ستعيد بناء الرسالة وتستبعد القصاصة المزورة. الأزرار تجعلها قابلة للعب من الجوال ولوحة المفاتيح.', 'Rebuild the letter and exclude the forged fragment. Button controls support touch and keyboard play.')),
    group('evidence-placeholder', element('strong', t('قصاصة واحدة لا تنتمي للرسالة', 'One fragment does not belong')), element('small', t('علامات التزوير والأدلة النهائية قيد التجهيز.', 'Forgery markers and final clues are pending.'))));
  consoleFooter(guide, t, 'أعد بناء الاعتراف');
  return group('case-workspace', table, guide);
}
function archiveDialog(t) {
  const dialog = element('dialog', null, 'archive-dialog');
  dialog.setAttribute('aria-labelledby', 'archive-title');
  const title = element('h2', t('اسأل الأرشيف', 'Ask the Archive'));
  title.id = 'archive-title';
  const close = action(t('إغلاق', 'Close'), () => dialog.close());
  dialog.append(group('archive-top', group('', title, element('small', 'GOOGLE GEMINI / RAVEN')), close));
  const body = group('archive-body');
  body.append(element('p', t('عندك دقيقتين، ولا تبحث عن قضية لليلة كاملة؟ أنا هنا أرشدك داخل RAVEN، بدون ما أحرق عليك الحقيقة.', 'Two minutes to spare, or a full evening to explore? I can guide you through RAVEN without spoiling the truth.')),
    element('p', t('معاينة واجهة فقط. مفتاح Gemini تم التحقق من اتصاله في جلسة التطوير؛ خادم الموقع الحي لم يُربط بعد. لا توجد إجابات مولّدة في هذا النموذج.', 'Interface preview only. Gemini connectivity was checked in the development session; the live site backend is not connected yet. This prototype contains no generated replies.'), 'service-state'));
  const form = element('form', null, 'archive-form');
  const label = element('label', t('سؤالك للأرشيف', 'Your question for the Archive'));
  label.htmlFor = 'archive-question';
  const input = element('textarea');
  input.id = 'archive-question';
  input.placeholder = t('وش تنصحني أبدأ فيه الليلة؟', 'Where should I begin tonight?');
  input.maxLength = 1200;
  const suggestions = group('archive-suggestions');
  [['عندي دقيقتين، رشّح لي تجربة.', 'I have two minutes. Suggest an experience.'], ['كيف أحقق بدون تلميحات؟', 'How do I investigate without hints?']].forEach(copy => suggestions.append(action(t(...copy), () => {input.value = t(...copy); input.focus();})));
  const send = element('button', t('إرسال بعد ربط الخادم', 'Send once the backend is connected'), 'primary');
  send.type = 'submit';
  send.disabled = true;
  form.addEventListener('submit', event => event.preventDefault());
  form.append(label, input, send);
  body.append(suggestions, form, element('p', t('التصميم لا يقرأ دفترك أو يرسل أي بيانات. في النسخة الحية، يرسل سؤالك إلى Gemini فقط عند اختيار الإرسال.', 'This preview does not read your notebook or transmit any data. The live version sends your question to Gemini only when you choose Send.'), 'archive-privacy'));
  dialog.append(body);
  return dialog;
}
function render(context) {
  ui = context;
  const {root, t} = ui;
  root.replaceChildren();
  const line = group('prototype-line', element('b', t('معاينة التصميم / v0.1', 'DESIGN PREVIEW / v0.1')), element('span', t('أربع ألعاب مستقلة · لا تغيّر القصة الرئيسية', 'Four independent games · main story unchanged')));
  root.append(line);
  const nav = group('case-picks');
  nav.setAttribute('role', 'group');
  nav.setAttribute('aria-label', t('اختر شاشة المعاينة', 'Select a preview screen'));
  cases.forEach((entry, i) => {
    const button = action('', () => {
      selected = i;
      render(ui);
      root.querySelector('[data-case="' + entry.id + '"]')?.focus({preventScroll: true});
    });
    button.append(element('span', entry.number), element('b', t(...entry.title)));
    button.setAttribute('aria-pressed', String(selected === i));
    button.dataset.case = entry.id;
    nav.append(button);
  });
  root.append(nav);
  const entry = cases[selected];
  const lead = group('', element('p', t(...entry.meta), 'case-meta'), element('h2', t(...entry.title)));
  root.append(group('case-head', lead, element('span', t(...entry.time), 'case-time')));
  root.append([lift, camera, report, fragments][selected](t));
  const incomplete = status(root, t('معاينة شكل وتفاعل أولي؛ ليست لعبة مكتملة ولا نتيجة تحقيق.', 'Layout and interaction preview; not a finished game or an investigation result.'));
  incomplete.id = 'prototype-incomplete';
  const assumptions = element('details', null, 'preview-assumptions');
  assumptions.append(element('summary', t('وش الموجود ووش باقي؟', 'What is included and what is pending?')),
    element('p', t('الموجود: التنقل بين الأربع، عرض الحوار، تأثير تحميض، شطب تجريبي، ترتيب قصاصات، وواجهة مساعد الموقع. الباقي: المنطق والأدلة الأصلية والنهايات والحفظ والتلميحات، ثم خادم Gemini والدمج بالموقع. الصور والنصوص هنا مؤقتة؛ لا تعتبرها أدلة أو أحداثًا معتمدة من عالم القضية.', 'Included: four-screen navigation, statement display, development effect, sample redaction, fragment ordering and a site-assistant interface. Pending: rules, original clues, endings, saving and hints, followed by the Gemini backend and site integration. Artwork and text are temporary, not approved case evidence or canon.')));
  root.append(assumptions);
  const dialog = archiveDialog(t);
  const launch = action('', () => dialog.showModal(), 'archive-launch');
  launch.append(element('span', 'R'), document.createTextNode(t('جرّب شكل مساعد الزائر', 'Preview the visitor assistant')));
  root.append(launch, dialog);
  return () => {if (dialog.open) dialog.close();};
}
mount({
  id: 'microcases-preview',
  title: ['أربع ملفات. كل واحد يخفي شيئًا.', 'Four files. Each hides something.'],
  intro: ['نموذج مبدئي لألعابك الأربع، ومعها مساعد Gemini للزائر في المشروع كامل. اختر ملفًا وجرّب شكل التجربة.', 'An early preview of your four games and a site-wide Gemini visitor assistant. Choose a file and explore its layout.'],
  render,
});

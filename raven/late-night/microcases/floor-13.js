import {mountMicrocase, element, action, group, sceneImage} from './common.js';
import {initialState, validateState, selectVoice, selectSuspect, selectReason, canSubmit, evaluate, CASE_FACTS} from './floor-13-rules.mjs';

const VOICES = [
  {
    id: 'guard', name: ['الحارس', 'Guard'], location: ['الاستقبال · R1', 'Reception · R1'],
    lines: [
      ['«وصلني التنبيه بعد ما توقف المصعد؛ ظهر عندي 23:42:19. ما ضغطت زر الإيقاف.»', '“The alert reached me after the lift stopped; my screen showed 23:42:19. I did not press the hold button.”'],
      ['«كنت وحدي عند الاستقبال من 23:40 إلى 23:46، ومفتاحي معي طوال الوقت. لكن R1 في السجل يعني محطة السطح، مو الاستقبال. يمكن الصيانة قطعت الكهرباء.»', '“I was alone at reception from 23:40 to 23:46 and kept my key the entire time. But R1 in the log means the roof station, not reception. Perhaps maintenance cut the power.”'],
    ],
  },
  {
    id: 'maintenance', name: ['الصيانة', 'Maintenance'], location: ['السطح · M2', 'Roof · M2'],
    lines: [
      ['«أنا عند محطة M2 على السطح. معي K-M2 فقط؛ ما يشتغل في R1. ما كان فيه اختبار إيقاف ولا أمر آلي الليلة.»', '“I am at roof station M2. I have only K-M2; it does not work at R1. No hold test or automated command was scheduled tonight.”'],
      ['«السجل يقول إن الانقطاع ما كان عامًا. HOLD أمر يدوي، مو عطل كهرباء. تنبيه الاستقبال يتأخر ثلاث ثوانٍ عن قبول الأمر، مهما كان مصدره.»', '“The log says this was not a building-wide outage. HOLD is a manual command, not a power fault. Reception receives the alert three seconds after a command is accepted, regardless of its source.”'],
    ],
  },
  {
    id: 'visitor', name: ['الزائر', 'Visitor'], location: ['داخل الكابينة · C', 'Inside the cabin · C'],
    lines: [
      ['«كنت رايح أسلّم ظرفًا للطابق 13. ضغطت 13 قبل التوقف، وبعده ضغطت جرس الاتصال. الضوء ما انطفأ وباب الكابينة ظل مقفولًا.»', '“I was delivering an envelope to floor 13. I pressed 13 before the stop, then the call bell afterward. The light stayed on and the cabin door remained locked.”'],
      ['«قبل ما أركب سمعت باب خزانة قرب الاستقبال يقفل، بس ما شفت من فتحه. ما سمعت باب المصعد ينفتح وقت التوقف، وما معي أي مفتاح خدمة.»', '“Before boarding I heard a locker door near reception close, but did not see who opened it. I did not hear the lift door open during the stop, and I have no service key.”'],
    ],
  },
];

const REASONS = [
  {id: 'manual-station', text: ['أمر HOLD اليدوي من R1 عند 23:42:16، مع تعريف المحطة وسجل عهدة مفتاحها والتغذية المستقرة.', 'The manual HOLD from R1 at 23:42:16, corroborated by the station directory, key custody register and stable supply.']},
  {id: 'blackout', text: ['انقطاع عام للكهرباء عند 23:42:16 يثبت أن من كان خارج الكابينة أوقفها.', 'A building-wide blackout at 23:42:16 proves that someone outside the cabin stopped it.']},
  {id: 'door-sound', text: ['صوت باب الخزانة وحده يثبت أن الزائر ضغط زر الإيقاف.', 'The locker door sound alone proves that the visitor pressed hold.']},
  {id: 'any-key', text: ['مفتاح الصيانة يعمل في كل المحطات، لذا يكفي امتلاكه لإثبات الإيقاف.', 'The maintenance key works at every station, so possessing it is enough to prove responsibility.']},
];

function list(t, entries, cls) {
  const node = element('ul', null, cls);
  entries.forEach(entry => node.append(element('li', t(...entry))));
  return node;
}

function panel(t) {
  const section = element('section', null, 'f13-panel');
  section.setAttribute('aria-labelledby', 'f13-panel-title');
  const display = group('f13-floor-display', element('span', '13'), element('small', t('توقف خدمة · HOLD', 'Service hold · HOLD')));
  display.setAttribute('aria-label', t('اللوحة تعرض 13 وتوقف خدمة', 'Display: 13, service hold'));
  section.append(element('h2', t('لوحة الكابينة ودليل المحطات', 'Cabin panel & station directory'), 'f13-section-title'), display);
  section.querySelector('h2').id = 'f13-panel-title';
  section.append(list(t, [
    ['حالة الكابينة: متوقفة قبل محاذاة باب الطابق 13. الإنارة والإنتركوم يعملان؛ الأبواب مغلقة آليًا أثناء HOLD.', 'Cabin status: stopped before aligning with the floor 13 landing. Lights and intercom work; doors lock automatically during HOLD.'],
    ['أزرار الكابينة C: اختيار الطابق، فتح الباب عند المحاذاة، وجرس الاتصال فقط. لا زر إيقاف خدمة داخل الكابينة.', 'Cabin C controls: floor selection, door opening when aligned, and call bell only. There is no cabin service-hold button.'],
    ['R1 = محطة الاستقبال · المفتاح K-R1. M2 = محطة السطح · المفتاح K-M2. كل مفتاح مخصص لمحطته وحدها.', 'R1 = reception station · key K-R1. M2 = roof station · key K-M2. Each key works only at its assigned station.'],
    ['لإرسال HOLD: تدوير مفتاح المحطة والضغط المتواصل ثلاث ثوانٍ. لا إرسال عن بُعد ولا مؤقت؛ لا يمكن أن يرسل فتح خزانة أو جرس الاتصال هذا الأمر.', 'To issue HOLD: turn the station key and hold the button for three continuous seconds. No remote triggering or timer; opening a locker or ringing the call bell cannot send it.'],
    ['المفتاحان وحيدان ولا توجد نسخ. سجل العهدة الموثّق: K-R1 مع الحارس وحده من 23:40 إلى 23:46 دون تسليم؛ K-M2 مع الصيانة وحدها في الفترة نفسها. لا شخص آخر عند أي محطة في هذه الفترة.', 'Both keys are unique, with no copies. Verified custody register: K-R1 remained exclusively with the guard from 23:40 to 23:46 with no handover; K-M2 remained exclusively with maintenance over the same period. No one else was at either station during that interval.'],
  ], 'f13-clue-list'));
  section.append(element('p', t('الدليل وسجل العهدة حقائق موثّقة داخل هذا اللغز الخيالي، وليسا إفادة من أي مشتبه به.', 'The directory and custody register are verified facts in this fictional puzzle, not a suspect’s statement.'), 'f13-note'));
  return section;
}

function powerLog(t) {
  const section = element('section', null, 'f13-log');
  section.setAttribute('aria-labelledby', 'f13-log-title');
  const heading = element('h2', t('سجل الكهرباء والتحكم', 'Power & control log'), 'f13-section-title');
  heading.id = 'f13-log-title';
  const table = element('table');
  table.append(element('caption', t('قراءة كاملة للفترة الحاسمة · الساعة المحلية متزامنة', 'Complete critical-interval extract · synchronized local clocks')));
  const header = element('thead');
  const headerRow = element('tr');
  [t('الوقت', 'Time'), t('الحدث المؤكّد', 'Verified event')].forEach(text => {
    const cell = element('th', text); cell.scope = 'col'; headerRow.append(cell);
  });
  header.append(headerRow); table.append(header);
  const body = element('tbody');
  const rows = [
    ['23:42:00', ['التغذية 230 فولت · تشغيل طبيعي · لا عطل.', 'Supply 230 V · normal running · no fault.']],
    [CASE_FACTS.stopTime, ['قُبل HOLD · المصدر R1 · مفتاح المحطة مُدار وزرها مضغوط 3 ثوانٍ · توقفت الحركة.', 'HOLD accepted · source R1 · station key turned and button held 3 s · movement stopped.']],
    ['23:42:17', ['التغذية 230 فولت · لا انقطاع ولا فصل حماية · الأبواب مغلقة.', 'Supply 230 V · no outage or protective trip · doors locked.']],
    ['23:42:19', ['أُرسل تنبيه التوقف إلى شاشة الاستقبال.', 'Stop alert delivered to the reception screen.']],
    ['23:43:00', ['التغذية 230 فولت · HOLD مستمر · لا أمر من M2 أو C.', 'Supply 230 V · HOLD remains active · no command from M2 or C.']],
  ];
  rows.forEach(([time, event]) => {
    const row = element('tr');
    const cell = element('th', time); cell.scope = 'row'; cell.dir = 'ltr';
    row.append(cell, element('td', t(...event))); body.append(row);
  });
  table.append(body);
  section.append(heading, table, element('p', t('سجل ثابت غير قابل للتعديل في هذا اللغز. HOLD لا يعني انقطاع التغذية. تأخير التنبيه الموثّق: 3 ثوانٍ.', 'This puzzle’s log is fixed and cannot be altered. HOLD does not mean loss of supply. Verified alert delay: 3 seconds.'), 'f13-note'));
  return section;
}

function voiceArticle(t, voice, live = false) {
  const article = element('article', null, 'f13-voice-message');
  article.setAttribute('aria-labelledby', `f13-voice-title-${voice.id}`);
  if (live) {article.setAttribute('aria-live', 'polite'); article.setAttribute('aria-atomic', 'true');}
  const heading = element('h3', t(...voice.name)); heading.id = `f13-voice-title-${voice.id}`;
  article.append(heading, element('small', t(...voice.location)));
  voice.lines.forEach(line => article.append(element('p', t(...line))));
  return article;
}

function radios(ctx, name, legendText, choices, selected, select) {
  const fieldset = element('fieldset', null, 'f13-options');
  fieldset.disabled = ctx.finished;
  fieldset.append(element('legend', legendText));
  choices.forEach(choice => {
    const id = `f13-${name}-${choice.id}`;
    const input = element('input');
    input.type = 'radio'; input.name = `floor-13-${name}`; input.value = choice.id;
    input.id = id; input.checked = selected === choice.id;
    input.dataset.focusKey = id;
    input.addEventListener('change', () => {
      if (!ctx.finished && input.checked) ctx.update(select(ctx.state, choice.id), id);
    });
    const label = element('label', null, 'f13-option'); label.htmlFor = id;
    label.append(input, element('span', ctx.t(...choice.text)));
    fieldset.append(label);
  });
  return fieldset;
}

mountMicrocase({
  id: 'floor-13',
  title: ['مصعد الطابق 13', 'Floor 13'],
  intro: ['توقف مصعد مبنى البريد الليلي قبل باب الطابق 13. ثلاثة أشخاص يجيبون عبر الإنتركوم. قارن أقوالهم بلوحة الكابينة وسجل الكهرباء: من أوقفه عمدًا، وما الواقعة التي تثبت ذلك؟ لغز خيالي أصلي · نحو 5 دقائق بلا حد زمني.', 'The night-mail building’s lift stopped just short of floor 13. Three people respond by intercom. Compare their statements with the cabin panel and power log: who deliberately stopped it, and which fact proves it? Original fictional mystery · about 5 minutes, with no time limit.'],
  initialState,
  validateState,
  hints: [
    ['افصل بين توقف حركة المصعد وانقطاع الكهرباء. أيّهما يثبته السجل؟', 'Distinguish stopped movement from lost power. Which does the log actually establish?'],
    ['اقرأ مصدر HOLD ثم طابق R1 مع دليل المحطات وسجل عهدة المفاتيح، لا مع كلام الحارس.', 'Read the HOLD source, then match R1 to the station directory and key custody register, not the guard’s claim.'],
    ['R1 هو الاستقبال، وK-R1 بقي مع الحارس وحده. الأمر يتطلب ضغطًا متعمدًا ثلاث ثوانٍ؛ اختَر الحارس وسبب أمر المحطة اليدوي.', 'R1 is reception, and only the guard held K-R1. The command requires a deliberate three-second hold: choose the guard and the manual-station reason.'],
  ],
  render(ctx) {
    const {t, root, state, finished} = ctx;
    const workspace = group('mc-floor-13');
    workspace.append(element('p', t('إنتركوم / إفادات متقاطعة · ملف واحد، ثلاث إفادات', 'INTERCOM / CROSS-EXAMINATION · One file, three statements'), 'f13-meta'));
    const scene = group('f13-scene');
    scene.append(sceneImage('floor-13', t('صورة أجواء فنية فقط. جميع الأدلة مكتوبة أدناه؛ الصورة ليست قرينة.', 'Atmosphere artwork only. Every clue is written below; the image is not evidence.')), panel(t), powerLog(t));
    const console = element('section', null, 'f13-console');
    console.setAttribute('aria-labelledby', 'f13-intercom-title');
    const heading = element('h2', t('من يتكلم خلف السلك؟', 'Who is on the other end?'), 'f13-section-title');
    heading.id = 'f13-intercom-title';
    console.append(heading, element('p', t('هذه إفادات نصّية خيالية عبر الإنتركوم؛ لا ملفات صوتية ولا تسجيلات. يمكنك إعادة قراءتها بلا تكلفة.', 'These are fictional textual intercom statements, not audio files or recordings. Re-read them without any cost.'), 'f13-note'));
    if (finished) {
      VOICES.forEach(voice => console.append(voiceArticle(t, voice)));
    } else {
      const choices = group('f13-voice-choices');
      choices.setAttribute('role', 'group'); choices.setAttribute('aria-label', t('خطوط الإنتركوم', 'Intercom lines'));
      VOICES.forEach(voice => {
        const key = `f13-line-${voice.id}`;
        const button = action(t(...voice.name), () => {
          if (!finished) ctx.update(selectVoice(state, voice.id), key);
        });
        button.dataset.focusKey = key;
        button.setAttribute('aria-pressed', String(state.activeVoice === voice.id));
        button.setAttribute('aria-controls', 'f13-active-voice');
        choices.append(button);
      });
      const active = voiceArticle(t, VOICES.find(voice => voice.id === state.activeVoice), true);
      active.id = 'f13-active-voice';
      console.append(choices, active, element('p', t(`اطّلعت على ${state.readVoices.length} من 3 إفادات. التبديل لا يغيّر إجابتك.`, `${state.readVoices.length} of 3 statements viewed. Switching lines does not change your answer.`), 'f13-note'));
    }
    console.append(element('h2', t('استنتاجك والدليل المؤيّد', 'Your conclusion & corroboration'), 'f13-section-title'), element('p', t('اختَر شخصًا وسببًا واحدًا. امتلاك فرصة أو سماع صوت لا يكفي وحده؛ اربط الفعل بواقعة موثّقة.', 'Select one person and one reason. Opportunity or a sound alone is not enough; connect the act to a verified fact.'), 'f13-note'));
    console.append(radios(ctx, 'suspect', t('1. من أوقفه عمدًا؟', '1. Who deliberately stopped it?'), VOICES.map(voice => ({id: voice.id, text: voice.name})), state.suspect, selectSuspect));
    console.append(radios(ctx, 'reason', t('2. ما الواقعة المؤيّدة؟', '2. Which fact corroborates it?'), REASONS, state.reason, selectReason));
    const instructions = element('p', finished ? t('انتهت المحاولة. الأدلة والإفادات كاملة متاحة للمراجعة؛ استخدم إعادة المحاولة في شريط اللعبة لبدء محاولة جديدة.', 'Attempt finished. All clues and statements remain available for review; use the game bar’s retry action for a new attempt.') : t('يمكنك تغيير الاختيارين حتى تصدر الاستنتاج. لا يلزم استنتاج دافع غير مذكور.', 'You may change both choices until submitting. Do not infer an unstated motive.'), 'f13-note');
    instructions.id = 'f13-submit-note';
    const submit = action(t('أصدر استنتاجك', 'Submit conclusion'), () => {
      if (finished || !canSubmit(state)) return;
      const result = evaluate(state);
      if (result.complete) ctx.finish({correct: result.correct, explanation: result.explanation});
    }, 'primary');
    submit.dataset.focusKey = 'f13-submit';
    submit.disabled = finished || !canSubmit(state);
    submit.setAttribute('aria-describedby', 'f13-submit-note f13-selection-status');
    const status = element('p', finished ? t('الاختيارات مقفلة لهذه المحاولة.', 'Selections are locked for this attempt.') : canSubmit(state) ? t('الشخص والسبب محددان؛ الاستنتاج جاهز للإرسال.', 'Suspect and reason selected; ready to submit.') : t('حدّد الشخص والسبب لتفعيل إصدار الاستنتاج.', 'Select a suspect and a reason to enable submission.'), 'f13-selection-status');
    status.id = 'f13-selection-status'; status.setAttribute('role', 'status');
    console.append(instructions, submit, status);
    workspace.append(group('f13-layout', scene, console));
    root.append(workspace);
    return () => {};
  },
});

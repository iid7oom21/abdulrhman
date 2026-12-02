import {mountMicrocase, element, action, group, sceneImage} from './common.js';
import {
  FILM_LIMIT, VIEWPOINTS, CONCLUSIONS, initialState, validateState, remainingFilm,
  canCapture, selectViewpoint, capture, advanceDevelopment, canConclude,
  chooseConclusion, observation, evaluate, resultExplanation,
} from './instant-camera-rules.mjs';

const translation = (t, pair) => t(pair[0], pair[1]);
const focusKey = (node, key) => { node.dataset.focusKey = key; return node; };

function render(ctx) {
  const {root, t, state, finished} = ctx;
  let active = true;
  let timer;
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const pending = state.prints.find(print => print.stage < 2);
  const filmLeft = remainingFilm(state);
  const complete = canConclude(state);
  const label = (ar, en) => t(ar, en);
  const update = (next, key) => {
    if (active && !finished) ctx.update(next, key);
  };
  const preserveFocus = () => document.activeElement?.getAttribute('data-focus-key') || undefined;

  root.classList.add('mc-instant-camera');
  const meta = group('ic-meta', element('span', label('ملف مستقل / القاعدة الفارغة', 'STANDALONE FILE / THE EMPTY PLINTH')),
    element('span', label('نحو 4 دقائق · بلا مهلة إجبارية', 'About 4 minutes · no time limit')));
  root.append(meta);

  const brief = element('section', null, 'ic-brief');
  brief.setAttribute('aria-labelledby', 'ic-brief-title');
  const briefTitle = element('h2', label('اختفت من العرض. هل سُرقت؟', 'Gone from display. Was it stolen?'));
  briefTitle.id = 'ic-brief-title';
  brief.append(briefTitle,
    element('p', label('في قاعة معرض صغيرة، شوهدت الميدالية النحاسية R-06 داخل الخزانة عند فحص 23:00. انقطع التيار عند 23:08، وبعد عودته كانت القاعدة فارغة. لم يغادر أحد من العاملين القاعة بين الفحص ووصولك عند 23:15.', 'In a small exhibition hall, copper medallion R-06 was seen inside its cabinet during the 23:00 inspection. Power failed at 23:08; after it returned, the plinth was empty. No staff member left the hall between the inspection and your arrival at 23:15.')),
    element('p', label('نور مسؤول العرض وغادر قبل الفحص؛ رامي فنّي الإضاءة؛ مها أمينة الأرشيف. كل شيء بقي كما وُجد عند وصولك. اسأل: مَن نقل الميدالية، من أي طريق، وإلى أين؟', 'Noor is the exhibit keeper and left before the inspection; Rami is the lighting technician; Maha is the archivist. Everything remains as found on arrival. Establish who moved the medallion, by which route, and where it went.')));
  root.append(brief);

  const workspace = group('ic-workspace');
  const table = element('section', null, 'ic-print-table');
  table.setAttribute('aria-labelledby', 'ic-album-title');
  const albumTitle = element('h2', label('ألبومك: أربع صور فقط', 'Your album: exactly four prints'));
  albumTitle.id = 'ic-album-title';
  table.append(albumTitle, element('p', label('الوصف النصي هو الدليل. الرسم للجو فقط، ولا يخفي أي علامة تحتاج إلى رؤيتها.', 'The written description is the evidence. Artwork is atmosphere only; no clue requires inspecting its pixels.'), 'ic-note'));

  const album = group('ic-album');
  for (let index = 0; index < FILM_LIMIT; index++) {
    const print = state.prints[index];
    if (!print) {
      const empty = group('ic-empty-print', element('span', String(index + 1).padStart(2, '0'), 'ic-number'),
        element('p', label('تعريض لم يُستخدم', 'Unused exposure')));
      album.append(empty);
      continue;
    }
    const view = VIEWPOINTS.find(entry => entry.id === print.viewpoint);
    const card = element('article', null, 'ic-print' + (print.stage === 2 ? ' is-developed' : ''));
    const title = focusKey(element('h3', label('الصورة ', 'Print ') + (index + 1) + ' · ' + translation(t, view.name)), 'print-' + view.id);
    title.tabIndex = -1;
    title.id = 'ic-print-title-' + view.id;
    card.setAttribute('aria-labelledby', title.id);
    // Each print uses the same decorative camera artwork, never an evidence reconstruction.
    const artwork = sceneImage('instant-camera', label('رسم توضيحي متكرر، ليس صورة الدليل. الوصف أدناه هو المرجع.', 'Repeated illustration, not the evidence photograph. The description below is authoritative.'));
    artwork.classList.add('ic-print-art');
    artwork.setAttribute('aria-hidden', 'true');
    const status = element('p', print.stage === 2 ? label('التحميض مكتمل · دليل مقروء', 'Developed · readable evidence')
      : print.stage === 1 ? label('تظهر الخطوط · مرحلة 2 من 3', 'Details emerging · stage 2 of 3')
        : label('الورق يتفاعل · مرحلة 1 من 3', 'The paper is reacting · stage 1 of 3'), 'ic-development-status');
    const caption = element('p', translation(t, observation(state, view.id)), 'ic-clue');
    const description = group('ic-description', status, caption);
    description.setAttribute('aria-live', 'polite');
    description.setAttribute('aria-atomic', 'true');
    card.append(title, artwork, description);
    if (print.stage < 2) {
      const skip = focusKey(action(label('أظهر الوصف كاملًا الآن', 'Reveal the full description now'), () => {
        update(advanceDevelopment(state, view.id, true), 'print-' + view.id);
      }), 'develop-' + view.id);
      skip.disabled = finished;
      card.append(skip);
    }
    album.append(card);
  }
  table.append(album);
  workspace.append(table);

  const console = element('section', null, 'ic-console');
  console.setAttribute('aria-labelledby', 'ic-camera-title');
  const cameraTitle = element('h2', label('كل صورة قرار.', 'Every frame is a decision.'));
  cameraTitle.id = 'ic-camera-title';
  console.append(cameraTitle,
    element('p', label('اختر من ست زوايا ثم اضغط الالتقاط. اختيار الزاوية وحده لا يستهلك فيلمًا. لكل زاوية وصف ثابت؛ لا يمكن تكرارها في الألبوم نفسه.', 'Choose one of six viewpoints, then press the shutter. Choosing a viewpoint alone uses no film. Every viewpoint has a fixed description; a viewpoint cannot be repeated in the same album.')));
  const film = group('ic-film');
  film.setAttribute('aria-hidden', 'true');
  for (let index = 0; index < FILM_LIMIT; index++) {
    film.append(element('span', index < state.prints.length ? label('مستخدم', 'Used') : String(index + 1), index < state.prints.length ? 'is-used' : ''));
  }
  const resourceStatus = element('p', label('التقطت ', 'Captured ') + state.prints.length + label(' من 4 · المتبقي: ', ' of 4 · remaining: ') + filmLeft, 'ic-film-status');
  resourceStatus.setAttribute('role', 'status');
  console.append(film, resourceStatus);

  const viewpoints = group('ic-viewpoints');
  viewpoints.setAttribute('role', 'group');
  viewpoints.setAttribute('aria-label', label('اختر زاوية التصوير؛ الاختيار لا يستهلك فيلمًا', 'Choose a viewpoint; selection uses no film'));
  VIEWPOINTS.forEach(view => {
    const taken = state.prints.some(print => print.viewpoint === view.id);
    const button = focusKey(action('', () => update(selectViewpoint(state, view.id), 'view-' + view.id)), 'view-' + view.id);
    button.setAttribute('aria-pressed', String(state.viewpoint === view.id));
    button.disabled = finished || taken || filmLeft === 0;
    button.append(element('strong', translation(t, view.name)), element('small', translation(t, view.preview)));
    if (taken) button.append(element('span', label('تم تصويرها', 'Photographed'), 'ic-taken'));
    viewpoints.append(button);
  });
  console.append(viewpoints);
  const shutter = focusKey(action(label('التقط من هذه الزاوية · تعريض واحد', 'Take this viewpoint · one exposure'), () => {
    if (!active || finished || !canCapture(state)) return;
    const immediate = Boolean(motion?.matches);
    update(capture(state, immediate), (immediate ? 'print-' : 'develop-') + state.viewpoint);
  }, 'primary'), 'capture');
  shutter.disabled = finished || !canCapture(state);
  shutter.setAttribute('aria-describedby', 'ic-shutter-help');
  const help = element('p', finished ? label('التحقيق انتهى. ألبوم الأدلة يبقى قابلًا للقراءة.', 'Investigation finished. Your evidence album remains readable.')
    : pending ? label('تنتظر الصورة تحميضها. يمكنك تخطي الانتظار بزر إظهار الوصف، بلا استهلاك فيلم إضافي.', 'A print is developing. Skip the wait with Reveal description; this uses no extra film.')
      : filmLeft === 0 ? label('نفد الفيلم. اختر استنتاجًا أدناه؛ إذا لم تكفِ الصور، يمكنك إنهاء التحقيق دون اتهام ثم الإعادة.', 'Film exhausted. Choose a conclusion below; if your prints are insufficient, close without an accusation, then replay.')
        : state.prints.some(print => print.viewpoint === state.viewpoint) ? label('هذه الزاوية في ألبومك. اختر زاوية أخرى للصورة التالية.', 'This viewpoint is already in your album. Choose another for your next print.')
          : label('التحميض يكشف النص تدريجيًا خلال ثانيتين. الحركة المخفّضة تُظهره فورًا. لا توجد مهلة للحل.', 'Development reveals text gradually over two seconds. Reduced motion reveals it immediately. There is no solution time limit.'), 'ic-note');
  help.id = 'ic-shutter-help';
  console.append(shutter, help);
  workspace.append(console);
  root.append(workspace);

  const conclusion = element('form', null, 'ic-conclusion');
  conclusion.setAttribute('aria-labelledby', 'ic-conclusion-title');
  const conclusionTitle = element('h2', label('اربط الصور. لا تخمّن بدلًا عنها.', 'Connect the prints. Do not guess around them.'));
  conclusionTitle.id = 'ic-conclusion-title';
  const instructions = element('p', complete
    ? label('اختر رواية تدعمها صورك الأربع: الشخص، طريق النقل، والوجهة. الروايات هنا احتمالات وليست أدلة. حتى التخمين الصحيح لا يُحسب حلًا إن لم تلتقط أدلته.', 'Choose an account supported by your four prints: person, transfer route and destination. These accounts are possibilities, not evidence. Even the right guess does not count without its photographs.')
    : label('يتاح القرار بعد التقاط أربع صور وتحميضها. لا يمكن تعويض زاوية فائتة في هذا الألبوم، لكن يمكنك إنهاء نتيجة غير محسومة وإعادة اللعب بفيلم جديد.', 'The decision unlocks after exactly four prints are taken and developed. A missed viewpoint cannot be replaced in this album, but an unresolved outcome can be finished and replayed with fresh film.'), 'ic-note');
  instructions.id = 'ic-conclusion-help';
  const choices = element('fieldset');
  choices.disabled = finished || !complete;
  choices.setAttribute('aria-describedby', instructions.id);
  choices.append(element('legend', label('أي رواية تثبتها الأدلة؟', 'Which account does the evidence establish?')));
  CONCLUSIONS.forEach(choice => {
    const row = element('label', null, 'ic-conclusion-choice');
    const radio = focusKey(element('input'), 'conclusion-' + choice.id);
    radio.type = 'radio';
    radio.name = 'ic-conclusion';
    radio.value = choice.id;
    radio.checked = state.conclusion === choice.id;
    radio.addEventListener('change', () => {
      if (radio.checked && complete) update(chooseConclusion(state, choice.id), 'conclusion-' + choice.id);
    });
    row.append(radio, element('span', translation(t, choice.text)));
    choices.append(row);
  });
  const submit = focusKey(element('button', label('ثبّت الاستنتاج وأنهِ التحقيق', 'Submit conclusion and finish'), 'primary'), 'submit-conclusion');
  submit.type = 'submit';
  submit.disabled = finished || !complete || state.conclusion === null;
  submit.setAttribute('aria-describedby', instructions.id);
  conclusion.addEventListener('submit', event => {
    event.preventDefault();
    if (!active || finished) return;
    const result = evaluate(state);
    if (result.ready) ctx.finish({correct: result.correct, explanation: resultExplanation(state)});
  });
  conclusion.append(conclusionTitle, instructions, choices, submit);
  root.append(conclusion);

  const developPending = immediate => {
    if (active && !finished && pending) update(advanceDevelopment(state, pending.viewpoint, immediate), preserveFocus());
  };
  if (pending && !finished) {
    timer = window.setTimeout(() => developPending(Boolean(motion?.matches)), motion?.matches ? 0 : 1000);
  }
  const motionChanged = event => { if (event.matches) developPending(true); };
  motion?.addEventListener?.('change', motionChanged);
  return () => {
    active = false;
    window.clearTimeout(timer);
    motion?.removeEventListener?.('change', motionChanged);
  };
}

mountMicrocase({
  id: 'instant-camera',
  title: ['كاميرا الفوريّة', 'Instant Camera'],
  intro: ['أربع فرص، ست زوايا، وقطعة اختفت. لغز مستقل لا يعتمد على صور أو قصة أخرى.', 'Four exposures, six viewpoints, one missing item. An independent mystery; no other story or image inspection required.'],
  initialState,
  validateState,
  hints: [
    ['الموعد وحده لا يحدد الفاعل. ابحث عن الشخص والطريق والوجهة، واقرأ وصف كل زاوية قبل صرف الفيلم.', 'Time alone does not identify the mover. Look for person, route and destination; read each viewpoint description before spending film.'],
    ['سجل المفاتيح يحدد مَن يستطيع الفتح. الختم يختبر الطريق الأمامي، والفتحة الخلفية تختبر طريق الخدمة. تحتاج كذلك إلى مكان القطعة الآن.', 'The key log establishes access. The seal tests the front route; the rear hatch tests the service route. You also need the item’s present location.'],
    ['السلسلة الكاملة تحتاج صور لوحة المفاتيح وقفل الواجهة والفتحة الخلفية وحقيبة A7. إن فاتتك زاوية، أنهِ الألبوم الحالي ثم أعد اللعب؛ لا يُستعاد فيلم مستهلك.', 'The full chain needs the key board, front lock, rear hatch and case A7. If you missed a viewpoint, finish this album and replay; spent film cannot be reclaimed.'],
  ],
  render,
});

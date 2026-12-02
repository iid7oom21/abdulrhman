import {mountMicrocase, element, action, group, sceneImage} from './common.js';
import {
  FRAGMENTS, EVIDENCE, initialState, validateState,
  moveFragment, selectForgedFragment, authenticOrder, evaluate,
} from './torn-confession-rules.mjs';

const fragmentsById = new Map(FRAGMENTS.map(fragment => [fragment.id, fragment]));

function render(ctx) {
  const {root, t, state, finished} = ctx;
  root.classList.add('mc-torn-confession');

  const evidence = element('section', null, 'tc-evidence');
  evidence.setAttribute('aria-labelledby', 'tc-evidence-title');
  const evidenceTitle = element('h2', t('قبل أن ترتّب الورق', 'Before you arrange the paper'));
  evidenceTitle.id = 'tc-evidence-title';
  evidence.append(evidenceTitle);
  EVIDENCE.forEach(copy => evidence.append(element('p', t(...copy))));
  evidence.append(element('p', t(
    'مبتدئ · نحو 4 دقائق · لا يوجد حدّ زمني. الأدلة كلها متاحة هنا منذ البداية.',
    'Beginner · about 4 minutes · no time limit. All evidence is available here from the start.',
  ), 'tc-time'));
  root.append(evidence);

  const work = group('tc-work');
  const form = element('form', null, 'tc-table');
  const fieldset = element('fieldset');
  fieldset.append(element('legend', t('رتّب الرسالة واستبعد قصاصة واحدة', 'Arrange the letter and exclude one fragment')));
  const instructions = element('p', t(
    'تُقرأ الرسالة من أعلى إلى أسفل. استخدم «لأعلى» و«لأسفل»، ثم اختر قصاصة واحدة باعتبارها مزورة. تبقى القصاصة المستبعدة ظاهرة للفحص، لكنها لا تُحتسب ضمن ترتيب الخمس الباقية. يمكن تعديل القرار حتى التسليم.',
    'Read the letter from top to bottom. Use Move up and Move down, then select one fragment as forged. The excluded fragment stays visible for examination but is not counted in the remaining five-fragment sequence. You can change your conclusion until you submit.',
  ), 'tc-instructions');
  instructions.id = 'tc-instructions';
  fieldset.append(instructions);

  const list = element('ol', null, 'tc-fragments');
  list.setAttribute('aria-label', t('القصاصات الست بترتيبك الحالي', 'The six fragments in your current order'));
  const remaining = authenticOrder(state);
  state.order.forEach((id, index) => {
    const fragment = fragmentsById.get(id);
    const excluded = state.forgedId === id;
    const row = element('li', null, 'tc-fragment' + (excluded ? ' is-excluded' : ''));
    const title = element('h3', t('قصاصة ', 'Fragment ') + id);
    title.id = 'tc-fragment-' + id;
    const position = excluded
      ? t('مستبعدة من الاعتراف', 'Excluded from the confession')
      : t('موضع ', 'Position ') + (remaining.indexOf(id) + 1) + ' / ' + remaining.length;
    row.append(group('tc-fragment-head', title, element('span', position, 'tc-position')));
    const copy = element('p', t(...fragment.text), 'tc-copy');
    copy.id = 'tc-copy-' + id;
    const observation = element('p', t('ملاحظة الفحص: ', 'Examination: ') + t(...fragment.observation), 'tc-material');
    observation.id = 'tc-material-' + id;
    row.append(copy, observation);

    const controls = group('tc-fragment-controls');
    [-1, 1].forEach(direction => {
      const focusKey = 'tc-move-' + id + (direction === -1 ? '-up' : '-down');
      const atBoundary = direction === -1 ? index === 0 : index === state.order.length - 1;
      const label = direction === -1 ? t('لأعلى', 'Move up') : t('لأسفل', 'Move down');
      const button = action(label, () => {
        if (finished || atBoundary) return;
        ctx.update(moveFragment(state, id, direction), focusKey);
      }, 'tc-move');
      button.type = 'button';
      button.dataset.focusKey = focusKey;
      button.disabled = finished;
      // Keep boundary buttons focusable. Reaching the first/last position must
      // not destroy the very control to which common.js restores focus.
      button.setAttribute('aria-disabled', String(finished || atBoundary));
      button.setAttribute('aria-label', label + ': ' + t('قصاصة ', 'fragment ') + id + ', ' + position);
      controls.append(button);
    });

    const choice = element('label', null, 'tc-forged-choice');
    choice.htmlFor = 'tc-forged-' + id;
    const radio = element('input');
    radio.type = 'radio';
    radio.name = 'tc-forged-fragment';
    radio.id = 'tc-forged-' + id;
    radio.value = id;
    radio.checked = excluded;
    radio.required = true;
    radio.disabled = finished;
    radio.dataset.focusKey = 'tc-forged-' + id;
    radio.setAttribute('aria-describedby', 'tc-material-' + id + ' tc-instructions');
    radio.addEventListener('change', () => {
      if (!finished && radio.checked) ctx.update(selectForgedFragment(state, id), 'tc-forged-' + id);
    });
    choice.append(radio, element('span', t('استبعد هذه القصاصة كمزورة', 'Exclude this fragment as forged')));
    controls.append(choice);
    row.append(controls);
    list.append(row);
  });
  fieldset.append(list);
  form.append(fieldset);

  const decision = group('tc-decision');
  decision.append(element('h3', t('ترتيب الاعتراف المقترح', 'Proposed confession order')));
  if (state.forgedId !== null) {
    const sequence = element('p', remaining.join(' → '), 'tc-sequence');
    sequence.dir = 'ltr';
    sequence.setAttribute('aria-label', t('الترتيب من البداية إلى النهاية: ', 'Order from beginning to end: ') + remaining.join(', '));
    decision.append(sequence, element('p', t('القصاصة المستبعدة: ', 'Excluded fragment: ') + state.forgedId));
  } else {
    decision.append(element('p', t(
      'اختر قصاصة مزورة واحدة أولًا؛ سيظهر هنا ترتيب الخمس الباقية.',
      'Choose one forged fragment first; the order of the remaining five will appear here.',
    )));
  }
  const submissionNote = element('p', t(
    finished ? 'القرار مسجّل. يمكنك مراجعة الأدلة؛ أدوات التعديل مغلقة.' : 'التسليم يقيّم ترتيب الخمس الباقية وهوية المزورة معًا، ثم يثبّت النتيجة.',
    finished ? 'Your conclusion is recorded. Evidence remains readable; editing is locked.' : 'Submission checks both the remaining five-fragment order and the forgery’s identity, then records the result.',
  ), 'tc-submission-note');
  submissionNote.id = 'tc-submission-note';
  decision.append(submissionNote);
  const submit = element('button', t('أعد بناء الاعتراف', 'Submit reconstructed confession'), 'primary');
  submit.type = 'submit';
  submit.disabled = finished || state.forgedId === null;
  submit.dataset.focusKey = 'tc-submit';
  submit.setAttribute('aria-describedby', 'tc-submission-note');
  decision.append(submit);
  form.append(decision);
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (finished || state.forgedId === null) return;
    ctx.finish(evaluate(state));
  });

  const guide = element('aside', null, 'tc-guide');
  guide.setAttribute('aria-labelledby', 'tc-guide-title');
  const guideTitle = element('h2', t('الترتيب يغيّر الاعتراف', 'Order changes the confession'));
  guideTitle.id = 'tc-guide-title';
  guide.append(guideTitle, element('p', t(
    'المصباح، المفتاح، الشريط، الظرف، ثم صوت الأنبوب: اتبع ما تقوله القصاصات عن «قبل» و«بعد»، لا حروف الجرد.',
    'The lamp, key, ribbon, envelope and hollow tube: follow what the fragments say about “before” and “after”, not the inventory letters.',
  )));
  guide.append(sceneImage('torn-confession', t(
    'مشهد جوي فقط؛ دليل الورق والحبر مكتوب أسفل كل قصاصة.',
    'Atmosphere only; the paper and ink evidence is written beneath each fragment.',
  )));
  guide.append(element('h3', t('الخمس الأصلية وواحدة دخيلة', 'Five originals and one intruder')),
    element('p', t(
      'لا يكفي استبعاد قصاصة لا تعجبك قصتها. قارن مادتها بمرجع الفحص، ثم تحقّق من أن الرسالة الباقية لها افتتاح، وصلات واضحة وخاتمة.',
      'Do not exclude a fragment merely because you dislike its account. Compare its material to the examination reference, then check that the remaining letter has an opening, clear connections and an ending.',
    )));
  work.append(form, guide);
  root.append(work);
}

mountMicrocase({
  id: 'torn-confession',
  title: ['المذكرة الممزقة', 'Torn Confession'],
  intro: [
    'ست قصاصات على الطاولة. خمس منها اعتراف أمين الفهرس، وواحدة تحاول تغيير من يتحمّل المسؤولية. رتّب الأصل واعزل التزوير.',
    'Six fragments lie on the table. Five form the index clerk’s confession; one tries to shift the blame. Reconstruct the original and isolate the forgery.',
  ],
  initialState,
  validateState,
  hints: [
    ['حروف القصاصات علامات جرد لا ترتيب. ابحث عن تحية الافتتاح وعن الفقرة التي تقول إنها الأخيرة.', 'Fragment letters are inventory labels, not an order. Look for the opening address and the paragraph that says it is the last.'],
    ['صل إطفاء المصباح بالمفتاح، ثم طيّ الشريط بإخفاء الظرف، ثم إخفاء الظرف بإعادة الأنبوب. قارن الورق والحبر بمرجع الفحص.', 'Connect the extinguished lamp to the key, the folded ribbon to the hidden envelope, and the hidden envelope to the returned tube. Compare paper and ink to the examination reference.'],
    ['استبعد F: ورق أبيض أملس وحبر أزرق. رتب الباقي C ثم A ثم E ثم B ثم D وفق القراءة من البداية إلى النهاية: المصباح، المفتاح والشريط، الظرف، الأنبوب، الخاتمة.', 'Exclude F: smooth white paper and blue ink. Order the rest C, A, E, B, D from beginning to end: lamp, key and ribbon, envelope, tube, closing confession.'],
  ],
  render,
});

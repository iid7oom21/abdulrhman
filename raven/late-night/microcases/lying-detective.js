import {mountMicrocase, element, action, group, sceneImage} from './common.js';
import {
  REPORT, EVIDENCE, VERDICTS, HINTS, SELECTION_LIMIT,
  initialState, validateState, toggleParagraph, chooseVerdict, canSubmit, evaluate,
} from './lying-detective-rules.mjs';

// Extension of approved v0: tactile ivory, readable redactions, dark comparison panel.
// Variance 4 / motion 2 / density 7 / assets 2 / fidelity 10: evidence drives the UI.
export function renderDetective(ctx) {
  const {root, t, state, finished} = ctx;
  const workspace = group('mc-lying-detective');
  const brief = group('mc-ld-brief');
  brief.append(
    element('p', t('معرض الفانوس / ظرف إيصال التبرع', 'LANTERN GALLERY / THE DONATION ENVELOPE'), 'mc-ld-kicker'),
    element('p', t(
      'اختفى ظرف من خزانة المعرض، وقدّم المحقق نديم تقريرًا يدفع الشبهة نحو سلمى؛ راجع النسخ المستقلة التي جُمعت بعد التقرير لتكشف ثلاث أكاذيب والاستنتاج الذي تخدمه.',
      'An envelope disappeared from the gallery cabinet, and detective Nadim filed a report directing suspicion toward Salma; review the independent records collected after his report to uncover three lies and the conclusion they serve.',
    )),
    element('p', t('نحو 6 دقائق · لا حدّ زمني · قضية قصيرة مستقلة', 'About 6 minutes · No time limit · An independent micro-mystery'), 'mc-ld-time'),
  );
  const layout = group('mc-ld-layout');
  const paper = element('section', null, 'mc-ld-paper');
  paper.setAttribute('aria-labelledby', 'mc-ld-report-heading');
  paper.append(group('mc-ld-topline',
    element('span', 'RAVEN / REPORT'),
    element('span', t('موقّع: المحقق نديم', 'SIGNED: DETECTIVE NADIM')),
  ));
  const heading = element('h2', t('تقرير واقعة الظرف', 'The envelope incident report'));
  heading.id = 'mc-ld-report-heading';
  const instructions = element('p', t(
    'ثماني فقرات، كل منها جملة واقعية واحدة؛ ثلاث فقط كاذبة وتناقضها سجلات مستقلة مباشرة، وليست مجرد شكوك أو تكهنات.',
    'Eight paragraphs, each a single factual sentence; exactly three are false and directly contradicted by independent records, not merely suspicious or speculative.',
  ), 'mc-ld-instructions');
  instructions.id = 'mc-ld-report-instructions';
  paper.append(heading, instructions);
  const atLimit = state.selected.length === SELECTION_LIMIT;
  const count = element('p', t(
    `حدّدت ${state.selected.length} من ${SELECTION_LIMIT} فقرات${atLimit ? '؛ ألغِ شطب فقرة لتبديلها.' : '؛ اضغط الجملة لشطبها أو إلغاء شطبها.'}`,
    `Marked ${state.selected.length} of ${SELECTION_LIMIT} paragraphs${atLimit ? '; unmark a paragraph to replace it.' : '; press a sentence to mark or unmark it.'}`,
  ), 'mc-ld-count');
  count.id = 'mc-ld-selection-status';
  count.setAttribute('role', 'status');
  count.setAttribute('aria-live', 'polite');
  count.setAttribute('aria-atomic', 'true');
  paper.append(count);

  REPORT.forEach((item, index) => {
    const selected = state.selected.includes(item.id);
    const paragraph = group('mc-ld-paragraph');
    const label = element('small', t(`فقرة ${index + 1}`, `Paragraph ${index + 1}`), 'mc-ld-paragraph-label');
    const mark = element('span', t(selected ? 'مشطوبة' : 'غير مشطوبة', selected ? 'Marked' : 'Unmarked'), 'mc-ld-mark');
    mark.setAttribute('aria-hidden', 'true');
    label.append(mark);
    // A real paragraph, with a native toggle button containing exactly one sentence.
    const line = element('p', null, 'mc-ld-sentence');
    const button = action(t(...item.text), () => {
      if (ctx.finished) return;
      ctx.update(toggleParagraph(ctx.state, item.id), `ld-${item.id}`);
    }, 'mc-ld-redact');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', t(`فقرة ${index + 1}: ${item.text[0]}`, `Paragraph ${index + 1}: ${item.text[1]}`));
    button.setAttribute('aria-describedby', 'mc-ld-report-instructions mc-ld-selection-status');
    button.dataset.focusKey = `ld-${item.id}`;
    button.disabled = finished || (atLimit && !selected);
    line.append(button);
    paragraph.append(label, line);
    paper.append(paragraph);
  });
  paper.append(element('p', t('نهاية التقرير · 8 فقرات', 'END OF REPORT · 8 PARAGRAPHS'), 'mc-ld-paper-end'));

  const side = element('aside', null, 'mc-ld-evidence');
  side.setAttribute('aria-labelledby', 'mc-ld-evidence-heading');
  const evidenceHeading = element('h2', t('التقرير ليس الحقيقة.', 'A report is not the truth.'));
  evidenceHeading.id = 'mc-ld-evidence-heading';
  side.append(evidenceHeading,
    element('p', t(
      'هذه نسخ كاملة موثّقة؛ ساعات السجلات والكاميرا متزامنة، ولا توجد فجوات أو سجلات بديلة في هذه القضية.',
      'These are complete verified records; the logs and camera clocks are synchronized, with no gaps or alternative records in this case.',
    ), 'mc-ld-evidence-note'),
  );
  EVIDENCE.forEach(item => {
    const card = element('section', null, 'mc-ld-card');
    const title = element('h3', null);
    const code = element('bdi', item.code, 'mc-ld-evidence-code');
    code.setAttribute('dir', 'ltr');
    title.append(code, document.createTextNode(' ' + t(...item.title)));
    title.id = `mc-ld-evidence-${item.id}`;
    card.setAttribute('aria-labelledby', title.id);
    const rows = element('dl', null, 'mc-ld-record');
    item.rows.forEach(row => {
      rows.append(element('dt', t(...row.label)), element('dd', t(...row.value)));
    });
    card.append(title, rows);
    side.append(card);
  });
  const atmosphere = sceneImage('lying-detective', t(
    'مشهد جوي فقط؛ الأدلة هي نصوص السجلات أعلاه.',
    'Atmosphere only; the evidence is the record text above.',
  ));
  atmosphere.classList.add('mc-ld-atmosphere');
  side.append(atmosphere);

  layout.append(paper, side);
  const verdictArea = element('section', null, 'mc-ld-verdict');
  const verdictHeading = element('h2', t('أي استنتاج حاول التقرير تمريره؟', 'Which conclusion did the report try to promote?'));
  verdictHeading.id = 'mc-ld-verdict-heading';
  verdictArea.setAttribute('aria-labelledby', verdictHeading.id);
  verdictArea.append(verdictHeading,
    element('p', t(
      'اختر الاستنتاج الذي تخدمه الأكاذيب الثلاث، لا الاستنتاج الذي تؤيده الأدلة؛ هذه الخيارات خارج الفقرات الثماني ولا تُشطب.',
      'Choose the conclusion served by the three lies, not the conclusion supported by the evidence; these options are separate from the eight report paragraphs and are not redactions.',
    ), 'mc-ld-verdict-note'),
  );
  const choices = group('mc-ld-verdict-choices');
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-labelledby', verdictHeading.id);
  VERDICTS.forEach(item => {
    const button = action(t(...item.text), () => {
      if (ctx.finished) return;
      ctx.update(chooseVerdict(ctx.state, item.id), `ld-verdict-${item.id}`);
    }, 'mc-ld-verdict-choice');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(state.verdict === item.id));
    button.dataset.focusKey = `ld-verdict-${item.id}`;
    button.disabled = finished;
    choices.append(button);
  });
  const readiness = element('p', t(
    finished ? 'أُصدر الحكم؛ يمكنك مراجعة التقرير وجميع الأدلة، وللمحاولة الجديدة استخدم إعادة المحاولة.' :
      canSubmit(state) ? 'جاهز: ثلاث فقرات واستنتاج واحد؛ إصدار الحكم نهائي لهذه المحاولة.' : 'لإصدار الحكم: حدّد ثلاث فقرات بالضبط واختر استنتاجًا واحدًا.',
    finished ? 'Verdict issued; review the report and all evidence, or use retry for a new attempt.' :
      canSubmit(state) ? 'Ready: three paragraphs and one conclusion; issuing the verdict is final for this attempt.' : 'To issue a verdict, select exactly three paragraphs and one conclusion.',
  ), 'mc-ld-readiness');
  readiness.id = 'mc-ld-verdict-status';
  readiness.setAttribute('role', 'status');
  const submit = action(t('أصدر الحكم', 'Issue verdict'), () => {
    if (ctx.finished || !canSubmit(ctx.state)) return;
    const outcome = evaluate(ctx.state);
    ctx.finish({correct: outcome.correct, explanation: [...outcome.explanation]});
  }, 'primary mc-ld-submit');
  submit.type = 'button';
  submit.dataset.focusKey = 'ld-submit';
  submit.setAttribute('aria-describedby', readiness.id);
  submit.disabled = finished || !canSubmit(state);
  verdictArea.append(choices, group('mc-ld-verdict-foot', readiness, submit));
  workspace.append(brief, layout, verdictArea);
  root.append(workspace);
  return () => {};
}

mountMicrocase({
  id: 'lying-detective',
  title: ['المحقق الكاذب', 'The Lying Detective'],
  intro: ['تقرير رسمي، ثماني فقرات، وثلاث أكاذيب مثبتة؛ اشطبها ثم اكشف الاستنتاج المتلاعب به.', 'An official report, eight paragraphs and three provable lies; mark them, then expose the manipulated conclusion.'],
  initialState, validateState, hints: HINTS,
  render: renderDetective,
});

import {mount, element, action} from '../night-shell.js';
import {initialEnvelope, validateEnvelope, validResult, earnedCleanBadge} from './session-rules.mjs';
export {element, action};
export function group(cls, ...children) {
  const node = element('div', null, cls);
  node.append(...children);
  return node;
}
export function sceneImage(id, caption) {
  const figure = element('figure', null, 'mc-scene');
  const image = element('img');
  image.src = new URL('../assets/photo/' + id + '.webp', import.meta.url).href;
  image.alt = ''; image.width = 1200; image.height = 800; image.decoding = 'async';
  image.addEventListener('error', () => {image.hidden = true;}, {once:true});
  figure.append(image);
  if (caption) figure.append(element('figcaption', caption));
  return figure;
}
export function mountMicrocase(config) {
  if (!Array.isArray(config.hints) || config.hints.length !== 3) throw new TypeError('Three hint levels required');
  let envelope, initialized = false, incompatible = false, saveState = null;
  let context, cleanup, resetDialog;
  const clone = value => JSON.parse(JSON.stringify(value));
  const fresh = () => initialEnvelope(config.initialState);
  const validate = value => validateEnvelope(value, config.validateState);
  if (!validate(fresh())) throw new TypeError('Invalid initial game state');
  function persist(replace = false) {
    if (incompatible && !replace) {saveState = false; return false;}
    const ok = replace ? context.replaceDraft(clone(envelope)) : context.save(clone(envelope));
    saveState = ok;
    if (ok) {
      incompatible = false;
      context.setFinished?.(envelope.result !== null);
    }
    return ok;
  }
  function clean() {
    if (typeof cleanup === 'function') cleanup();
    cleanup = undefined;
    if (resetDialog?.open) resetDialog.close();
  }
  function draw(focusKey) {
    clean();
    const {root, t} = context;
    root.replaceChildren();
    const note = element('p', t('ملف خيالي مستقل · الأدلة المكتوبة هي المرجع · الحفظ على جهازك فقط',
      'Independent fictional case · written clues are authoritative · saved only on your device'), 'mc-context');
    const storage = element('p', incompatible
      ? t('المسودة غير متوافقة. اللعب مؤقت؛ اختر «إعادة اللعب» لاستبدال مسودة هذه اللعبة فقط.', 'The saved draft is incompatible. Play is temporary; choose Replay to replace only this game’s draft.')
      : saveState === true ? t('حُفظ تقدم هذه الجولة على الجهاز.', 'This run’s progress was saved on this device.')
      : saveState === false ? t('لم يتأكد الحفظ. تقدر تكمل هنا، لكن قد يضيع هذا التقدم بعد المغادرة.', 'Saving was not confirmed. You can continue, but this progress may be lost when you leave.')
      : t('التقدم يُحفظ في هذا المتصفح بعد كل قرار. دفتر الأدلة يبقى على الجهاز.', 'Progress saves in this browser after each decision. The notebook stays on this device.'), 'mc-storage');
    storage.setAttribute('role', 'status');
    const workspace = group('mc-workspace mc-' + config.id);
    workspace.tabIndex = -1;
    root.append(note, storage, workspace);
    cleanup = config.render({root:workspace, t, url:context.url, lang:context.lang,
      state:clone(envelope.game), finished:envelope.result !== null,
      update(next, nextFocusKey) {
        if (envelope.result) return false;
        const candidate = {...envelope, game:clone(next)};
        if (!validate(candidate)) throw new TypeError('Invalid game update');
        envelope = candidate; persist(); draw(nextFocusKey); return true;
      },
      finish(result) {
        if (envelope.result || !validResult(result) || result === null) return false;
        envelope = {...envelope, result:clone(result)};
        persist(); draw('mc-result');
        if(result.correct)window.RavenCheckpoint?.({
          award:config.id, title:t(...config.title), tier:earnedCleanBadge(envelope)?'gold':'silver'
        });
        return true;
      }
    });
    const controls = group('mc-controls');
    const hint = action(envelope.hints < 3
      ? t('تلميح ', 'Hint ') + (envelope.hints + 1) + '/3'
      : t('اكتملت التلميحات', 'All hints revealed'), () => {
        if (envelope.result || envelope.hints >= 3) return;
        envelope = {...envelope, hints:envelope.hints + 1}; persist(); draw('mc-hint');
      });
    hint.disabled = envelope.result !== null || envelope.hints >= 3;
    hint.dataset.focusKey = 'mc-hint';
    const reset = action(t('إعادة اللعب', 'Replay'), () => resetDialog.showModal());
    reset.dataset.focusKey = 'mc-replay';
    controls.append(hint, reset);
    root.append(controls);
    window.RavenCheckpoint?.({id:config.id,slot:root,state:envelope.result?'finished':'playing'});
    const hints = element('section', null, 'mc-hints');
    hints.setAttribute('aria-label', t('التلميحات المستخدمة', 'Hints used'));
    hints.setAttribute('aria-live', 'polite');
    config.hints.slice(0, envelope.hints).forEach((copy, i) => {
      hints.append(element('p', (i + 1) + '. ' + t(...copy)));
    });
    if (envelope.hints) root.append(hints);
    context.scene?.(envelope.result?(envelope.result.correct?'win':'danger'):envelope.hints?'clue':'play');
    if (envelope.result) {
      const result = element('section', null, 'mc-result');
      result.tabIndex = -1; result.dataset.focusKey = 'mc-result'; result.setAttribute('aria-label', t('نتيجة التحقيق', 'Investigation result'));
      result.append(element('h2', envelope.result.correct ? t('الملف مغلق.', 'Case closed.') : t('الدليل يقول شيئًا آخر.', 'The evidence says otherwise.')),
        element('p', t(...envelope.result.explanation)));
      if (earnedCleanBadge(envelope)) result.append(element('strong', t('شارة: استنتاج صحيح بلا تلميحات', 'Badge: correct conclusion without hints'), 'mc-badge'));
      else result.append(element('p', envelope.result.correct ? t('وصلت للاستنتاج الصحيح باستخدام التلميحات.', 'You reached the correct conclusion with hints.') : t('راجع تفسير الأدلة، ثم جرّب جولة جديدة.', 'Read the evidence explanation, then try a new run.')));
      root.append(result);
    }
    resetDialog = element('dialog', null, 'mc-reset-dialog');
    const heading = element('h2', t('نبدأ جولة جديدة؟', 'Start a new run?'));
    heading.id = 'mc-reset-title'; resetDialog.setAttribute('aria-labelledby', heading.id);
    resetDialog.append(heading, element('p', t('يُستبدل تقدم هذه اللعبة وتلميحاتها ونتيجتها فقط. دفتر أعمالك وبقية الألعاب ما تتغير.', 'Only this game’s progress, hints and result are replaced. Your portfolio and other games stay unchanged.')));
    const cancel = action(t('احتفظ بالجولة', 'Keep this run'), () => resetDialog.close());
    const accept = action(t('ابدأ من جديد', 'Start again'), () => {
      envelope = fresh(); persist(true); draw('mc-replay');
    }, 'primary');
    resetDialog.append(group('mc-controls', cancel, accept)); root.append(resetDialog);
    if (focusKey) {
      const target = [...root.querySelectorAll('[data-focus-key]')].find(node => node.dataset.focusKey === focusKey);
      if (target && !target.disabled) target.focus({preventScroll:true});
      else (workspace.querySelector('[tabindex="-1"]') || workspace).focus({preventScroll:true});
    }
  }
  return mount({id:config.id, title:config.title, intro:config.intro, render(ui) {
    context = ui;
    if (!initialized) {
      const saved = ui.load();
      incompatible = saved !== null && !validate(saved);
      envelope = saved !== null && validate(saved) ? clone(saved) : fresh();
      if (envelope.result) ui.setFinished?.(true);
      initialized = true;
    }
    draw();
    return clean;
  }});
}

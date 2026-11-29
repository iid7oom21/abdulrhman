// An optional player-owned response. No case state, account, request or analytics.
(() => {
  'use strict';
  const panel = document.getElementById('player-feedback');
  if (!panel) return;
  const key = 'raven_deleted_name_player_feedback_v1';
  const limit = 1200;
  const fields = ['stop', 'moment', 'unclear'];
  const copy = {
    ar: {
      title:'رأيك في التجربة', scope:'ثلاثة أسئلة اختيارية. اكتب من دون اسم أو تفاصيل شخصية. احفظ إجاباتك على هذا المتصفح أو نزّلها لنفسك. لا تُرسل تلقائيًا إلى RAVEN.',
      stop:'أين توقفت؟', moment:'ما أفضل لحظة؟', unclear:'ما الشيء غير الواضح؟',
      save:'احفظ المسودة على جهازي', download:'نزّل إجاباتي (TXT)', share:'شارك نسخة…', reload:'افتح المسودة المحفوظة',
      saved:'تأكد حفظ مسودتك في هذا المتصفح.', reopened:'فتحت مسودتك المحفوظة في هذا المتصفح.', changed:'تعديلاتك في هذه الصفحة حتى تختار حفظ المسودة.',
      denied:'تعذّر تأكيد الحفظ في هذا المتصفح. يمكنك مواصلة الكتابة وتنزيل نسخة قبل المغادرة.',
      corrupt:'تعذّرت قراءة المسودة القديمة. يمكنك كتابة إجابات جديدة وتنزيلها. زر الحفظ يستبدل المسودة القديمة.',
      conflict:'تغيّرت المسودة المحفوظة في تبويب آخر. نزّل كتابتك الحالية أو افتح المسودة المحفوظة.',
      empty:'اكتب إجابة واحدة على الأقل.', exported:'طُلب تنزيل ملف نصي بإجاباتك.',
      shareHint:'زر المشاركة يفتح قائمة جهازك لتختار الوجهة بنفسك.', cancelled:'أُلغيت المشاركة.', shared:'أُغلق مربع المشاركة على جهازك.', shareError:'تعذّرت المشاركة من هذا الجهاز. يمكنك تنزيل إجاباتك.'
    },
    en: {
      title:'Your feedback', scope:'Three optional questions. Leave out names and personal details. Save a draft in this browser or download it for yourself. Nothing is sent to RAVEN automatically.',
      stop:'Where did you stop?', moment:'What was the best moment?', unclear:'What was unclear?',
      save:'Save draft on this device', download:'Download my answers (TXT)', share:'Share a copy…', reload:'Open the saved draft',
      saved:'Your draft was saved in this browser.', reopened:'Opened the draft saved in this browser.', changed:'Edits stay on this page until you save the draft.',
      denied:'This browser could not confirm saving. You can keep writing and download a copy before leaving.',
      corrupt:'The previous draft could not be read. You can write new answers and download them. Saving will replace the previous draft.',
      conflict:'Another tab changed the saved draft. Download your current answers or open the saved draft.',
      empty:'Write at least one answer.', exported:'A text file with your answers was requested for download.',
      shareHint:'Sharing opens your device’s menu so you can choose the destination.', cancelled:'Sharing was cancelled.', shared:'The device sharing dialog closed.', shareError:'This device could not share your answers. You can download them.'
    }
  };
  const lang = () => document.documentElement.lang === 'en' ? 'en' : 'ar';
  const elem = (tag, parent) => parent.appendChild(document.createElement(tag));
  const summary = elem('summary',panel);
  let labels = [], inputs = [], statusCode = '', actions = {}, hint, description, status;
  let loadedRaw, initialized = false, conflicting = false;
  const nativeShare = typeof navigator.share === 'function' && window.isSecureContext &&
    (!navigator.canShare || navigator.canShare({text:'RAVEN'}));

  function notice(code) {
    statusCode = code;
    status.textContent = code ? copy[lang()][code] : '';
    actions.reload.hidden = !conflicting;
  }
  function translate() {
    const t = copy[lang()];
    summary.textContent = t.title;
    if (!initialized) return;
    description.textContent = t.scope;
    fields.forEach((field,i) => { labels[i].textContent = t[field]; });
    for (const [id, control] of Object.entries(actions)) control.textContent = t[id];
    hint.textContent = t.shareHint;
    notice(statusCode);
  }
  function loadDraft() {
    let raw;
    try {raw = localStorage.getItem(key);} catch {notice('denied');return;}
    loadedRaw = raw;conflicting = false;
    if (raw === null) {
      inputs.forEach(input => { input.value = ''; });
      notice('');
      return;
    }
    try {
      if (raw.length > 24 * 1024) throw new Error();
      const saved = JSON.parse(raw);
      if (saved?.version !== 1 || !Array.isArray(saved.answers) || saved.answers.length !== fields.length ||
          !saved.answers.every(answer => typeof answer === 'string' && answer.length <= limit)) throw new Error();
      inputs.forEach((input,i) => { input.value = saved.answers[i]; });notice('reopened');
    } catch {
      notice('corrupt');
    }
  }
  function answers() {
    const values = inputs.map(input => input.value);
    if (values.some(value => value.trim())) return values;
    notice('empty');inputs[0].focus();return null;
  }
  function save() {
    const values = answers();if (!values) return;
    try {
      const current = localStorage.getItem(key);
      // A failed initial read cannot authorize replacement of an unknown draft.
      if (current !== loadedRaw && !(loadedRaw === undefined && current === null)) {conflicting = true;notice('conflict');return;}
      const raw = JSON.stringify({version:1,answers:values});
      localStorage.setItem(key,raw);
      if (localStorage.getItem(key) !== raw) {notice('denied');return;}
      loadedRaw = raw;conflicting = false;notice('saved');
    } catch {notice('denied');}
  }
  function responseText() {
    const values = answers();if (!values) return null;
    const t=copy[lang()];
    return [t.title,...fields.map((field,i) => t[field]+'\n'+values[i].trim())].join('\n\n')+'\n';
  }
  function download() {
    const text = responseText();if (!text) return;
    const blob = new Blob([text],{type:'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob), link = document.createElement('a');
    link.href=url;link.download='raven-player-feedback-'+lang()+'.txt';panel.append(link);link.click();link.remove();
    setTimeout(() => URL.revokeObjectURL(url),1000);notice('exported');
  }
  async function share() {
    const text = responseText();if (!text) return;
    try {await navigator.share({title:copy[lang()].title,text});notice('shared');}
    catch (error) {notice(error?.name === 'AbortError' ? 'cancelled' : 'shareError');}
  }
  function initialize() {
    if (initialized || !panel.open) return;
    initialized = true;
    const body = elem('div',panel);body.className='player-feedback-body';
    description=elem('p',body);
    for (const field of fields) {
      const label = elem('label',body), input = elem('textarea',body);
      input.id = 'player-feedback-'+field;label.htmlFor=input.id;input.dir='auto';input.maxLength=limit;input.rows=2;
      input.addEventListener('input',() => {
        if (conflicting) notice('conflict');
        else if (!['denied','corrupt'].includes(statusCode)) notice('changed');
      });
      labels.push(label);inputs.push(input);
    }
    const buttons=elem('div',body);buttons.className='player-feedback-actions';
    for (const [id,handler] of Object.entries({save,download,...(nativeShare ? {share} : {}),reload:loadDraft})) {
      const control=elem('button',buttons);control.id='player-feedback-'+id;control.type='button';control.addEventListener('click',handler);actions[id]=control;
    }
    hint=elem('p',body);hint.hidden=!nativeShare;
    status=elem('p',body);status.id='player-feedback-status';status.setAttribute('role','status');
    translate();loadDraft();
  }
  summary.textContent=copy[lang()].title;
  panel.addEventListener('toggle',initialize);
  document.addEventListener('raven:language',translate);
  panel.hidden=false;
})();

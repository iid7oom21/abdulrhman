// Public visitor assistance only. This module never reads game state or owns audio.
export const LIMITS = Object.freeze({ prompt: 1200, reply: 2400, history: 8, historyChars: 9600, turns: 12, timeout: 25000 });
const ROOT_SELECTOR = '[data-raven-visitor-widget]';
const SITE_ROOT = new URL('../../', import.meta.url);

export function language(value) {
  return typeof value === 'string' && /^en(?:-|$)/i.test(value) ? 'en' : 'ar';
}

export function validateConfig(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.schemaVersion !== 1 ||
      typeof value.endpoint !== 'string' || Object.keys(value).some(key => !['schemaVersion', 'endpoint'].includes(key))) {
    throw new VisitorError('config');
  }
  if (value.endpoint === '') return { schemaVersion: 1, endpoint: '' };
  let url;
  try { url = new URL(value.endpoint); } catch { throw new VisitorError('config'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash ||
      value.endpoint.trim() !== value.endpoint || !url.pathname.endsWith('/api/visitor/chat') ||
      /[\\%\s]/.test(value.endpoint)) throw new VisitorError('config');
  return { schemaVersion: 1, endpoint: url.href };
}

export function statusEndpoint(endpoint) {
  const config = validateConfig({ schemaVersion: 1, endpoint });
  return config.endpoint ? config.endpoint.replace(/\/chat$/, '/status') : '';
}

// Strip all query/hash data, reject foreign and unknown paths, and collapse personal
// notebook screens to their public section. The caller passes a URL, never history.state.
export function publicPath(value, base = SITE_ROOT.href) {
  const root = new URL(base);
  const fallback = new URL('raven/', root).pathname;
  let url;
  try { url = new URL(value, root); } catch { return fallback; }
  if (!['https:', 'http:'].includes(url.protocol) || url.origin !== root.origin ||
      !url.pathname.startsWith(root.pathname)) return fallback;
  const relative = url.pathname.slice(root.pathname.length).replace(/(?:index|content)\.html$/, '');
  if (!/^[a-zA-Z0-9/_-]*(?:\.html)?$/.test(relative) || relative.includes('//')) return fallback;
  if (relative === '' || relative === 'raven/' || relative === 'raven') return fallback;
  if (/^studio\/(?:visual-lab\/)?$/.test(relative)) return new URL('studio/', root).pathname;
  if (/^raven\/(?:episodes|investigation-lab|dialogue|after-show)\/?$/.test(relative) ||
      /^raven\/deleted-name\/(?:play\/?)?$/.test(relative)) return root.pathname + relative.replace(/\/?$/, '/');
  if (relative === 'raven/deleted-name.html') return new URL('raven/deleted-name/', root).pathname;
  if (/^raven\/late-night\/(?:[a-z0-9-]+\.html)?$/.test(relative)) {
    if (/\/(?:my-notebook|puzzle-owner|night-tests|microcases-preview)\.html$/.test(relative)) {
      return new URL('raven/late-night/', root).pathname;
    }
    return root.pathname + relative;
  }
  if (/^raven\/after-show-25\/(?:[a-z0-9-]+\.html)?$/.test(relative)) return root.pathname + relative;
  return fallback;
}

function safeText(value, max) {
  return typeof value === 'string' && value.length <= max && value.trim().length > 0 &&
    !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value) &&
    !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(value);
}

export function buildPayload(message, history, lang, page, base = SITE_ROOT.href) {
  const text = typeof message === 'string' ? message.trim() : '';
  if (!safeText(text, LIMITS.prompt)) throw new VisitorError('input');
  if (!Array.isArray(history) || history.length % 2 || history.some((entry, index) =>
    !entry || entry.role !== (index % 2 ? 'assistant' : 'user') ||
    !safeText(entry.text, entry.role === 'user' ? LIMITS.prompt : LIMITS.reply))) {
    throw new VisitorError('history');
  }
  const recent = history.slice(-LIMITS.history).map(({ role, text: entryText }) => ({ role, text: entryText }));
  let chars = recent.reduce((sum, entry) => sum + entry.text.length, 0);
  while (chars > LIMITS.historyChars) {
    chars -= recent[0].text.length + recent[1].text.length;
    recent.splice(0, 2);
  }
  return {
    message: text,
    history: recent,
    lang: language(lang),
    page: publicPath(page, base),
  };
}

export class VisitorError extends Error {
  constructor(code) {
    super('Visitor assistant request failed');
    this.name = 'VisitorError';
    this.code = code;
  }
}

// Injectable fetch and timeout permit offline Node tests. No provider SDK or secrets.
export async function requestJSON(url, { method = 'GET', body, signal, timeout = LIMITS.timeout,
  fetchImpl = globalThis.fetch } = {}) {
  const controller = new AbortController();
  let timedOut = false;
  let timer;
  let rejectAbort;
  const aborted = new Promise((_, reject) => { rejectAbort = reject; });
  const onAbort = () => {
    controller.abort();
    rejectAbort(new VisitorError(timedOut ? 'timeout' : 'cancelled'));
  };
  signal?.addEventListener('abort', onAbort, { once: true });
  timer = setTimeout(() => { timedOut = true; onAbort(); }, timeout);
  try {
    if (signal?.aborted) throw new VisitorError('cancelled');
    const operation = (async () => {
      const response = await fetchImpl(url, {
        method,
        headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        signal: controller.signal,
        credentials: 'omit',
        cache: 'no-store',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
      });
      if (!response.ok) {
        throw new VisitorError(response.status === 429 ? 'rate-limit' :
          [408, 504].includes(response.status) ? 'timeout' :
          [403, 404, 503].includes(response.status) ? 'unavailable' : 'network');
      }
      if (!/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type') || '')) {
        throw new VisitorError('response');
      }
      // Bound both declared length and streamed bytes, not just the final string.
      if (Number(response.headers.get('content-length')) > 65536) throw new VisitorError('response');
      let raw;
      if (response.body?.getReader) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let bytes = 0;
        raw = '';
        try {
          while (true) {
            const chunk = await reader.read();
            if (chunk.done) break;
            bytes += chunk.value.byteLength;
            if (bytes > 65536) throw new VisitorError('response');
            raw += decoder.decode(chunk.value, { stream: true });
          }
          raw += decoder.decode();
        } finally {
          try { await reader.cancel(); } catch { /* Already aborted or exhausted. */ }
          reader.releaseLock();
        }
      } else {
        raw = await response.text();
        if (raw.length > 65536) throw new VisitorError('response');
      }
      try { return JSON.parse(raw); } catch { throw new VisitorError('response'); }
    })();
    return await Promise.race([operation, aborted]);
  } catch (error) {
    if (error instanceof VisitorError) throw error;
    throw new VisitorError(timedOut ? 'timeout' : signal?.aborted ? 'cancelled' : 'network');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
    controller.abort();
  }
}

export function availableStatus(value) {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value) &&
    value.ok !== false && value.enabled !== false &&
    (value.available === true || (value.enabled === true && value.available !== false)));
}

export function readReply(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.ok === false) throw new VisitorError('response');
  // `reply` is the preferred contract; current visitor server uses `text`.
  const reply = value.reply === undefined ? value.text : value.reply;
  if (!safeText(reply, LIMITS.reply)) throw new VisitorError('response');
  return reply.trim();
}

export function hasParentWidget(view) {
  let parent = view;
  try {
    while (parent.parent !== parent) {
      const next = parent.parent;
      if (next.location.origin !== view.location.origin) break;
      const doc = next.document;
      if (doc.querySelector(ROOT_SELECTOR) || next.RavenSite ||
          [...doc.querySelectorAll('script[type="module"][src]')].some(script => {
            try { return new URL(script.src, doc.baseURI).pathname.endsWith('/assistant/widget.js'); }
            catch { return false; }
          })) return true;
      parent = next;
    }
  } catch { /* Cross-origin embedding cannot inspect or delegate to its host. */ }
  return false;
}

const COPY = {
  ar: {
    launcher: 'اسأل الأرشيف', title: 'اسأل الأرشيف', kicker: 'مساعد RAVEN للزائر', close: 'إغلاق المساعد',
    intro: 'اسأل عن المشروع أو اختر تجربة تناسب وقتك. هذا مساعد آلي، وقد يخطئ؛ ليس مصدرًا لحلول القضايا.',
    privacy: 'لا يقرأ المساعد دفترك أو تقدمك. عند الإرسال، يُرسل سؤالك وسياق المحادثة الأخير ومسار الصفحة العام إلى الخادم ومزوّد الذكاء الاصطناعي. لا تُدخل معلومات شخصية. تبقى المحادثة في ذاكرة هذه الزيارة فقط، ولا يحفظها المتصفح.',
    empty: 'لا توجد محادثة بعد. ابدأ بسؤال عن RAVEN أو تجاربه.',
    label: 'سؤالك للأرشيف', placeholder: 'مثلًا: أي تجربة تناسب خمس دقائق؟', send: 'أرسل السؤال',
    clear: 'مسح المحادثة', clearConfirm: 'مسح هذه المحادثة من ذاكرة الزيارة؟', confirm: 'امسح المحادثة', keep: 'احتفظ بها',
    log: 'المحادثة', user: 'أنت', assistant: 'الأرشيف · رد آلي', pending: 'لم يكتمل الإرسال',
    check: 'تحقق من التوفر', retry: 'أعد إرسال السؤال', cancel: 'إلغاء الطلب',
    checking: 'جارٍ التحقق من توفر المساعد…', ready: 'المساعد متاح. اكتب سؤالك.', sending: 'جارٍ انتظار رد الأرشيف…',
    unconfigured: 'المساعد غير مفعّل بعد: لم يُضبط عنوان الخادم. لا تُرسل الأسئلة ولا تُنشأ ردود تجريبية.',
    unavailable: 'المساعد غير متاح الآن. يمكنك متابعة الموقع أو التحقق مرة أخرى.',
    config: 'تعذّر تحميل إعدادات المساعد. لم يُرسل سؤالك؛ يمكنك إعادة التحقق.',
    timeout: 'انتهت مهلة انتظار الرد. بقي سؤالك هنا؛ أعد المحاولة إذا أردت.',
    cancelled: 'أُلغي الطلب في هذه الصفحة. قد يكون الخادم قد بدأ معالجته؛ لا توجد إعادة إرسال تلقائية.',
    network: 'تعذّر الحصول على رد. بقي سؤالك هنا؛ تحقق من اتصالك وأعد المحاولة.',
    response: 'وصل رد غير صالح للعرض. بقي سؤالك هنا؛ يمكنك إعادة المحاولة.',
    rate: 'بلغ المساعد حد الاستخدام المؤقت. انتظر قليلًا قبل المحاولة مرة أخرى.',
    input: 'اكتب سؤالًا من 1 إلى 1200 حرف.', limit: 'بلغت هذه المحادثة 12 سؤالًا. امسحها لبدء محادثة جديدة.',
    done: 'وصل رد الأرشيف.', count: 'حرف من 1200', unsupported: 'متصفحك لا يدعم نافذة المساعد. جرّب متصفحًا حديثًا.',
  },
  en: {
    launcher: 'Ask the archive', title: 'Ask the archive', kicker: 'RAVEN visitor assistant', close: 'Close assistant',
    intro: 'Ask about the project or find an experience for your time. This AI assistant can make mistakes; it is not a source of case solutions.',
    privacy: 'The assistant does not read your notebook or progress. Sending shares your question, recent conversation and public page path with the server and AI provider. Do not enter personal information. The conversation stays only in memory for this visit; your browser does not save it.',
    empty: 'No conversation yet. Start with a question about RAVEN or its experiences.',
    label: 'Your question for the archive', placeholder: 'For example: what can I play in five minutes?', send: 'Send question',
    clear: 'Clear conversation', clearConfirm: 'Clear this conversation from this visit’s memory?', confirm: 'Clear conversation', keep: 'Keep it',
    log: 'Conversation', user: 'You', assistant: 'Archive · AI reply', pending: 'Send not completed',
    check: 'Check availability', retry: 'Resend question', cancel: 'Cancel request',
    checking: 'Checking assistant availability…', ready: 'The assistant is available. Write your question.', sending: 'Waiting for the archive’s reply…',
    unconfigured: 'The assistant is not enabled yet: no server address is configured. Questions are not sent and no demo replies are generated.',
    unavailable: 'The assistant is unavailable right now. Continue exploring or check again.',
    config: 'Could not load the assistant settings. Your question was not sent; you can check again.',
    timeout: 'The reply timed out. Your question is still here; retry if you wish.',
    cancelled: 'The request was cancelled in this page. The server may already have started processing it; nothing is resent automatically.',
    network: 'Could not get a reply. Your question is still here; check your connection and retry.',
    response: 'The reply could not be safely displayed. Your question is still here; you can retry.',
    rate: 'The assistant has reached a temporary usage limit. Wait a little before trying again.',
    input: 'Write a question between 1 and 1200 characters.', limit: 'This conversation has reached 12 questions. Clear it to start a new conversation.',
    done: 'The archive replied.', count: 'characters of 1200', unsupported: 'Your browser does not support the assistant dialog. Try a current browser.',
  },
};

export function mountWidget(view = window) {
  const doc = view.document;
  if (hasParentWidget(view) || doc.querySelector(ROOT_SELECTOR)) return null;
  const root = doc.createElement('div');
  root.setAttribute('data-raven-visitor-widget', '');
  // Mount synchronously so a later same-origin child finds the host instance.
  doc.body.append(root);
  const sheet = doc.createElement('link');
  sheet.rel = 'stylesheet';
  sheet.href = new URL('./widget.css', import.meta.url).href;
  doc.head.append(sheet);

  const node = (tag, className, text) => {
    const result = doc.createElement(tag);
    if (className) result.className = className;
    if (text !== undefined) result.textContent = text;
    return result;
  };
  const button = className => {
    const result = node('button', className);
    result.type = 'button';
    return result;
  };
  const launcher = button('rvw-launcher');
  const mark = node('img', 'rvw-mark');
  mark.src = new URL('../assets/favicon.svg', import.meta.url).href;
  mark.alt = '';
  mark.width = 24;
  mark.height = 24;
  const launcherText = node('span');
  launcher.append(mark, launcherText);
  launcher.setAttribute('aria-haspopup', 'dialog');
  launcher.setAttribute('aria-controls', 'raven-visitor-dialog');
  launcher.setAttribute('aria-expanded', 'false');
  const dialog = node('dialog', 'rvw-dialog');
  dialog.id = 'raven-visitor-dialog';
  dialog.setAttribute('aria-labelledby', 'raven-visitor-title');
  dialog.setAttribute('aria-describedby', 'raven-visitor-intro');
  const header = node('header', 'rvw-header');
  const heading = node('div', 'rvw-heading');
  const kicker = node('p', 'rvw-kicker');
  const title = node('h2', 'rvw-title');
  title.id = 'raven-visitor-title';
  const close = button('rvw-close');
  heading.append(kicker, title);
  header.append(heading, close);
  const content = node('div', 'rvw-content');
  const intro = node('p', 'rvw-intro');
  intro.id = 'raven-visitor-intro';
  const privacy = node('p', 'rvw-privacy');
  privacy.id = 'raven-visitor-privacy';
  const transcript = node('div', 'rvw-transcript');
  transcript.setAttribute('role', 'log');
  transcript.setAttribute('aria-live', 'polite');
  transcript.setAttribute('aria-relevant', 'additions');
  transcript.setAttribute('tabindex', '0');
  const empty = node('p', 'rvw-empty');
  const status = node('p', 'rvw-status');
  status.id = 'raven-visitor-status';
  status.setAttribute('role', 'status');
  const error = node('p', 'rvw-error');
  error.id = 'raven-visitor-error';
  error.setAttribute('role', 'alert');
  const form = node('form', 'rvw-form');
  form.noValidate = true;
  const label = node('label', 'rvw-label');
  label.htmlFor = 'raven-visitor-question';
  const input = node('textarea', 'rvw-input');
  input.id = 'raven-visitor-question';
  input.name = 'message';
  input.rows = 3;
  input.maxLength = LIMITS.prompt;
  input.required = true;
  input.autocomplete = 'off';
  input.dir = 'auto';
  input.setAttribute('aria-describedby', 'raven-visitor-privacy raven-visitor-count raven-visitor-status raven-visitor-error');
  const count = node('p', 'rvw-count');
  count.id = 'raven-visitor-count';
  const actions = node('div', 'rvw-actions');
  const send = button('rvw-send');
  send.type = 'submit';
  const retry = button('rvw-retry');
  const cancel = button('rvw-cancel');
  actions.append(send, retry, cancel);
  form.append(label, input, count, actions);
  const footer = node('div', 'rvw-footer');
  const clear = button('rvw-clear');
  const confirmation = node('div', 'rvw-confirm');
  const confirmText = node('p');
  const confirm = button('rvw-confirm-yes');
  const keep = button('rvw-confirm-no');
  confirmation.append(confirmText, confirm, keep);
  confirmation.hidden = true;
  footer.append(clear, confirmation);
  content.append(intro, privacy, transcript, status, error, form, footer);
  dialog.append(header, content);
  root.append(launcher, dialog);

  let lang = language(doc.documentElement.lang);
  let config = null;
  let service = 'unchecked';
  let note = '';
  let errorKey = '';
  let history = []; // Successful text-only pairs; never persistent.
  let pending = null; // One unsuccessful/current question; excluded from POST history.
  let task = null;
  let generation = 0;
  let disposed = false;
  let returnFocus = launcher;
  let confirming = false;
  const listeners = [];
  const listen = (target, type, handler) => {
    target.addEventListener(type, handler);
    listeners.push(() => target.removeEventListener(type, handler));
  };
  const t = key => COPY[lang][key];
  const errorCopy = code => ({ 'rate-limit': 'rate', history: 'input' })[code] || code;

  function renderLog() {
    const scrollBottom = transcript.scrollHeight - transcript.scrollTop - transcript.clientHeight < 64;
    transcript.replaceChildren();
    if (!history.length && !pending) {
      empty.textContent = t('empty');
      transcript.append(empty);
    }
    const entries = [...history, ...(pending ? [{ role: 'user', text: pending.text, lang: pending.lang, pending: true }] : [])];
    for (const entry of entries) {
      const bubble = node('article', 'rvw-message rvw-' + entry.role);
      const who = node('p', 'rvw-speaker', t(entry.role));
      const body = node('p', 'rvw-message-text', entry.text);
      body.dir = 'auto';
      body.lang = entry.lang;
      bubble.append(who, body);
      if (entry.pending && !task) bubble.append(node('p', 'rvw-pending', t('pending')));
      transcript.append(bubble);
    }
    if (scrollBottom) transcript.scrollTop = transcript.scrollHeight;
  }

  function sync() {
    if (disposed) return;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    launcherText.textContent = t('launcher');
    kicker.textContent = t('kicker');
    title.textContent = t('title');
    close.textContent = t('close');
    intro.textContent = t('intro');
    privacy.textContent = t('privacy');
    transcript.setAttribute('aria-label', t('log'));
    label.textContent = t('label');
    input.placeholder = t('placeholder');
    count.textContent = `${input.value.length} / 1200 — ${t('count')}`;
    send.textContent = t('send');
    cancel.textContent = t('cancel');
    clear.textContent = t('clear');
    confirmText.textContent = t('clearConfirm');
    confirm.textContent = t('confirm');
    keep.textContent = t('keep');
    const full = history.length / 2 >= LIMITS.turns;
    const ready = service === 'ready' && !full && !confirming;
    input.disabled = !ready;
    input.readOnly = Boolean(task);
    send.disabled = !ready || Boolean(task) || !input.value.trim() || input.value.trim().length > LIMITS.prompt;
    clear.disabled = Boolean(task) || (!history.length && !pending && !input.value);
    retry.hidden = Boolean(task) || (service === 'ready' && !pending && !errorKey);
    retry.disabled = full || confirming;
    confirm.disabled = Boolean(task);
    keep.disabled = Boolean(task);
    retry.textContent = t(pending && service === 'ready' ? 'retry' : 'check');
    cancel.hidden = !task;
    confirmation.hidden = !confirming;
    clear.hidden = confirming;
    form.setAttribute('aria-busy', task ? 'true' : 'false');
    status.textContent = t(task?.type === 'chat' ? 'sending' : task ? 'checking' : full ? 'limit' :
      note || ({ unchecked: 'checking', ready: 'ready', unconfigured: 'unconfigured', unavailable: 'unavailable', 'config-error': 'config' })[service] || 'checking');
    error.textContent = errorKey ? t(errorKey) || t('network') : '';
    error.hidden = !errorKey;
    input.setAttribute('aria-invalid', errorKey === 'input' ? 'true' : 'false');
  }

  function stopRequest() {
    if (!task) return;
    ++generation;
    task.controller.abort();
    task = null;
    if (service === 'checking') service = config?.endpoint ? 'unavailable' : config ? 'unconfigured' : 'config-error';
    note = 'cancelled';
    errorKey = '';
    sync();
    renderLog();
  }

  function closeDialog() {
    if (!dialog.open) return;
    stopRequest();
    dialog.close();
  }

  async function checkAvailability() {
    if (task || disposed || !dialog.open) return;
    const id = ++generation;
    task = { type: 'status', controller: new AbortController() };
    const signal = task.controller.signal;
    service = 'checking';
    note = '';
    errorKey = '';
    sync();
    try {
      if (!config || !config.endpoint) {
        const data = await requestJSON(new URL('./config.json', import.meta.url).href, { signal });
        if (id !== generation || disposed) return;
        config = validateConfig(data);
      }
      if (!config.endpoint) {
        service = 'unconfigured';
      } else {
        const data = await requestJSON(statusEndpoint(config.endpoint), { signal });
        if (id !== generation || disposed) return;
        service = availableStatus(data) ? 'ready' : 'unavailable';
      }
    } catch (failure) {
      if (id !== generation || disposed) return;
      service = config?.endpoint ? 'unavailable' : 'config-error';
      errorKey = config?.endpoint ? errorCopy(failure.code) : 'config';
    } finally {
      if (id === generation && !disposed) {
        task = null;
        sync();
      }
    }
  }

  async function sendMessage(message) {
    if (task || service !== 'ready' || history.length / 2 >= LIMITS.turns || disposed || !dialog.open) return;
    let payload;
    try {
      payload = buildPayload(message, history, lang, view.location.href);
    } catch {
      errorKey = 'input';
      sync();
      input.focus({ preventScroll: true });
      return;
    }
    const id = ++generation;
    task = { type: 'chat', controller: new AbortController() };
    pending = { text: payload.message, lang };
    input.value = payload.message;
    note = '';
    errorKey = '';
    sync();
    renderLog();
    try {
      const data = await requestJSON(config.endpoint, { method: 'POST', body: payload, signal: task.controller.signal });
      const reply = readReply(data);
      if (id !== generation || disposed) return;
      history.push({ role: 'user', text: pending.text, lang: pending.lang }, { role: 'assistant', text: reply, lang: payload.lang });
      pending = null;
      input.value = '';
      note = 'done';
    } catch (failure) {
      if (id !== generation || disposed) return;
      errorKey = errorCopy(failure.code);
      if (failure.code === 'unavailable') service = 'unavailable';
    } finally {
      if (id === generation && !disposed) {
        task = null;
        sync();
        renderLog();
        // Only return focus if the visitor stayed at the composer; do not steal
        // it from Close, the scrollable transcript, or another dialog control.
        if (dialog.open && (doc.activeElement === send || doc.activeElement === retry || doc.activeElement === input)) {
          (input.disabled ? clear : input).focus({ preventScroll: true });
        }
      }
    }
  }

  listen(launcher, 'click', () => {
    if (typeof dialog.showModal !== 'function') {
      launcherText.textContent = t('unsupported');
      return;
    }
    // Pointer activation does not focus buttons in every browser; this is the opener.
    returnFocus = launcher;
    try { dialog.showModal(); } catch { return; }
    launcher.setAttribute('aria-expanded', 'true');
    close.focus({ preventScroll: true });
    if (service !== 'ready') void checkAvailability();
  });
  listen(close, 'click', closeDialog);
  listen(dialog, 'cancel', event => { event.preventDefault(); closeDialog(); });
  listen(dialog, 'close', () => {
    stopRequest();
    confirming = false;
    launcher.setAttribute('aria-expanded', 'false');
    sync();
    if (!disposed) (returnFocus?.isConnected ? returnFocus : launcher).focus?.({ preventScroll: true });
  });
  listen(dialog, 'click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeDialog();
  });
  listen(input, 'input', () => { if (errorKey === 'input') errorKey = ''; sync(); });
  // Enter creates a newline in the textarea; submission uses the native form.
  listen(form, 'submit', event => { event.preventDefault(); void sendMessage(input.value); });
  listen(retry, 'click', () => {
    if (pending && service === 'ready') void sendMessage(pending.text);
    else void checkAvailability();
  });
  listen(cancel, 'click', () => {
    const type = task?.type;
    stopRequest();
    if (type === 'chat' && !input.disabled) input.focus({ preventScroll: true });
    else retry.focus({ preventScroll: true });
  });
  listen(clear, 'click', () => { confirming = true; sync(); keep.focus({ preventScroll: true }); });
  listen(keep, 'click', () => { confirming = false; sync(); clear.focus({ preventScroll: true }); });
  listen(confirm, 'click', () => {
    stopRequest();
    history = [];
    pending = null;
    input.value = '';
    note = '';
    errorKey = '';
    confirming = false;
    sync();
    renderLog();
    (input.disabled ? retry : input).focus({ preventScroll: true });
  });
  const observer = new view.MutationObserver(() => {
    const next = language(doc.documentElement.lang);
    if (next === lang) return;
    lang = next;
    sync();
    renderLog();
  });
  observer.observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });

  function destroy() {
    if (disposed) return;
    stopRequest();
    disposed = true;
    if (dialog.open) dialog.close();
    observer.disconnect();
    listeners.splice(0).forEach(remove => remove());
    history = [];
    pending = null;
    input.value = '';
    root.remove();
    sheet.remove();
  }
  // bfcache keeps the in-memory conversation, but no network request runs hidden.
  listen(view, 'pagehide', event => { closeDialog(); if (!event.persisted) destroy(); });
  sync();
  renderLog();
  return { root, destroy };
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => mountWidget(window), { once: true });
  } else mountWidget(window);
}

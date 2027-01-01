import {attachPanelMove} from '../assets/move-panel.js?v=touch-2';
// Public visitor assistance only. This module never reads game state or owns audio.
export const LIMITS = Object.freeze({ prompt: 1200, reply: 2400, history: 8, historyChars: 9600, turns: 12,
  timeout: 45000, visitorQuestions: 10, visitorWindow: 10 * 60 * 1000 });
export const QUOTA_STORAGE_KEY = 'raven_visitor_question_timestamps_v1';
const ROOT_SELECTOR = '[data-raven-visitor-widget]';
const SITE_ROOT = new URL('../../', import.meta.url);
const REQUEST_KEY = /^[A-Za-z0-9_-]{16,96}$/;
const memoryQuotas = new WeakMap();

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
  constructor(code, retryable = code === 'network' || code === 'timeout') {
    super('Visitor assistant request failed');
    this.name = 'VisitorError';
    this.code = code;
    this.retryable = retryable;
  }
}

export function createRequestKey(cryptoImpl = globalThis.crypto) {
  try {
    const bytes = new Uint8Array(24);
    cryptoImpl.getRandomValues(bytes);
    return [...bytes].map(value => value.toString(16).padStart(2, '0')).join('');
  } catch { throw new VisitorError('secure'); }
}

// This is a visitor convenience, not an anti-abuse boundary. The server's IP
// limit is authoritative; browser storage can be denied, cleared or modified.
export function createVisitorQuota(view, now = () => Date.now()) {
  let storage;
  let persistent = true;
  try {
    storage = view.localStorage;
    if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') throw new Error();
  } catch { persistent = false; }
  function read() {
    let timestamps = memoryQuotas.get(view) || [];
    if (persistent) {
      try {
        const raw = storage.getItem(QUOTA_STORAGE_KEY);
        if (raw !== null) {
          if (raw.length > 65536) throw new Error();
          const parsed = JSON.parse(raw);
          if (!Array.isArray(parsed) || parsed.some(value => !Number.isFinite(value) || value < 0)) throw new Error();
          timestamps = parsed;
        }
      } catch { persistent = false; }
    }
    timestamps = timestamps.filter(value => value > now() - LIMITS.visitorWindow && value <= now()).sort((a, b) => a - b)
      .slice(-LIMITS.visitorQuestions);
    memoryQuotas.set(view, timestamps);
    return timestamps;
  }
  return {
    snapshot() {
      const timestamps = read();
      return { remaining: LIMITS.visitorQuestions - timestamps.length, persistent,
        resetAt: timestamps.length ? timestamps[0] + LIMITS.visitorWindow : 0 };
    },
    consume() {
      const timestamps = read();
      if (timestamps.length >= LIMITS.visitorQuestions) return false;
      timestamps.push(now());
      memoryQuotas.set(view, timestamps);
      if (persistent) {
        try { storage.setItem(QUOTA_STORAGE_KEY, JSON.stringify(timestamps)); }
        catch { persistent = false; }
      }
      return true;
    },
  };
}

// Injectable fetch and timeout permit offline Node tests. No provider SDK or secrets.
export async function requestJSON(url, { method = 'GET', body, signal, timeout = LIMITS.timeout,
  requestKey, fetchImpl = globalThis.fetch } = {}) {
  if (signal?.aborted) throw new VisitorError('cancelled');
  if (requestKey !== undefined && (method !== 'POST' || typeof requestKey !== 'string' || !REQUEST_KEY.test(requestKey))) {
    throw new VisitorError('input');
  }
  const controller = new AbortController();
  let abortCode = '';
  let timer;
  let rejectAbort;
  const aborted = new Promise((_, reject) => { rejectAbort = reject; });
  const abort = code => {
    if (abortCode) return;
    abortCode = code;
    // Settle our race before native fetch can reject from controller.abort().
    rejectAbort(new VisitorError(code));
    controller.abort();
  };
  const onAbort = () => abort('cancelled');
  signal?.addEventListener('abort', onAbort, { once: true });
  if (signal?.aborted) onAbort();
  timer = setTimeout(() => abort('timeout'), timeout);
  try {
    const operation = (async () => {
      if (abortCode) throw new VisitorError(abortCode);
      const response = await fetchImpl(url, {
        method,
        headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
          ...(requestKey === undefined ? {} : { 'Idempotency-Key': requestKey }) },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        signal: controller.signal,
        credentials: 'omit',
        cache: 'no-store',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
      });
      if (!response.ok) {
        const retryable = [502, 503, 504].includes(response.status);
        throw new VisitorError(response.status === 429 ? 'rate-limit' :
          [400, 422].includes(response.status) ? 'input' :
          [408, 504].includes(response.status) ? 'timeout' :
          [502, 503].includes(response.status) ? 'busy' :
          [401, 403, 404].includes(response.status) ? 'unavailable' : 'network', retryable);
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
    const result = await Promise.race([operation, aborted]);
    if (abortCode || signal?.aborted) throw new VisitorError(abortCode || 'cancelled');
    return result;
  } catch (error) {
    if (abortCode || signal?.aborted) throw new VisitorError(abortCode || 'cancelled');
    if (error instanceof VisitorError) throw error;
    throw new VisitorError('network');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
    controller.abort();
  }
}

function retryPause(signal, delay) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(new VisitorError('cancelled')); return; }
    const finish = error => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      if (error) reject(error); else resolve();
    };
    const onAbort = () => finish(new VisitorError('cancelled'));
    const timer = setTimeout(() => finish(), delay);
    signal?.addEventListener('abort', onAbort, { once: true });
    if (signal?.aborted) onAbort();
  });
}

export async function requestWithRetry(url, { retryDelay = 3000, ...options } = {}) {
  for (let attempt = 0; attempt < 2; attempt++) {
    if (options.signal?.aborted) throw new VisitorError('cancelled');
    try { return await requestJSON(url, options); }
    catch (failure) {
      // Never replay a paid POST without a validated, stable deduplication key.
      const replaySafe = (options.method || 'GET') === 'GET' ||
        (options.method === 'POST' && typeof options.requestKey === 'string' && REQUEST_KEY.test(options.requestKey));
      if (options.signal?.aborted) throw new VisitorError('cancelled');
      if (attempt || !failure.retryable || !replaySafe) throw failure;
      await retryPause(options.signal, retryDelay);
    }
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
    guide: 'مرشدك في عالم رايفن', minimize: 'تصغير المحادثة', unread:'وصل الرد', waiting:'بانتظار الرد', checkChat:'راجع المحادثة',
    details:'الخصوصية وحدود الأسئلة', disclosure:'يُرسل سؤالك لمزوّد الذكاء الاصطناعي. تجنّب البيانات الشخصية.',
    launcher: 'اسأل الأرشيف', title: 'اسأل الأرشيف', kicker: 'مساعد رايفن التجريبي', close: 'إغلاق المساعد',
    intro: 'ضعت؟ أدلّك وين تبدأ بدون حرق. ممكن أخطئ.',
    privacy: 'لا يقرأ المساعد دفترك أو تقدمك. عند الإرسال، يُرسل سؤالك وسياق المحادثة الأخير ومسار الصفحة العام إلى الخادم ومزوّد الذكاء الاصطناعي. لا تُدخل معلومات شخصية. تبقى نصوص المحادثة في ذاكرة هذه الزيارة فقط ولا تُحفظ في تخزين المتصفح.',
    quotaPrivacy: 'يُحفظ محليًا توقيت الأسئلة فقط لحد ١٠ أسئلة خلال ١٠ دقائق، دون نصوص أو دفتر. مسح المحادثة لا يصفّر هذا الحد. حد عنوان IP على الخادم هو الحماية المعتمدة.',
    quotaMemory: 'تخزين المتصفح غير متاح؛ تُحفظ أوقات الأسئلة في ذاكرة هذه الصفحة فقط وقد يزول الحد المحلي عند إعادة التحميل. مسح المحادثة لا يصفّره. حد عنوان IP على الخادم هو الحماية المعتمدة.',
    empty: 'لا توجد محادثة بعد. ابدأ بسؤال عن RAVEN أو تجاربه.',
    label: 'سؤالك للأرشيف', placeholder: 'مثلًا: أي تجربة تناسب خمس دقائق؟', send: 'أرسل السؤال',
    clear: 'مسح المحادثة', clearConfirm: 'مسح هذه المحادثة من ذاكرة الزيارة؟', confirm: 'امسح المحادثة', keep: 'احتفظ بها',
    log: 'المحادثة', user: 'أنت', assistant: 'الأرشيف · رد آلي', pending: 'لم يكتمل الإرسال',
    check: 'تحقق من التوفر', retry: 'حاول مرة أخرى', cancel: 'إلغاء الطلب',
    checking: 'الأرشيف يستيقظ… تقدر تكمل التصفّح.',
    ready: 'تقدر ترسل سؤالك الآن. إذا تعذّر الرد يبقى سؤالك هنا.', sending: 'جارٍ انتظار رد الأرشيف…',
    unconfigured: 'المساعد غير مفعّل بعد: لم يُضبط عنوان الخادم. لا تُرسل الأسئلة ولا تُنشأ ردود تجريبية.',
    disabled: 'مساعد الأرشيف معطّل حاليًا. يمكنك متابعة الموقع والتحقق لاحقًا.',
    busy: 'خادم الأرشيف نائم أو مشغول مؤقتًا. انتظر قليلًا ثم حاول مرة أخرى؛ يمكنك متابعة الموقع.',
    unavailable: 'المساعد غير متاح أو عنوان خدمته غير مفعّل. يمكنك متابعة الموقع أو إعادة التحقق.',
    config: 'تعذّر تحميل إعدادات المساعد. لم يُرسل سؤالك؛ يمكنك إعادة التحقق.',
    timeout: 'انتهت مهلة انتظار الرد. بقي سؤالك هنا؛ أعد المحاولة إذا أردت.',
    cancelled: 'أُلغي الطلب في هذه الصفحة. قد يكون الخادم قد بدأ معالجته؛ لا توجد إعادة إرسال تلقائية.',
    network: 'تعذّر الحصول على رد. بقي سؤالك هنا؛ تحقق من اتصالك وأعد المحاولة.',
    response: 'وصل رد غير صالح للعرض. بقي سؤالك هنا؛ يمكنك إعادة المحاولة.',
    rate: 'بلغ المساعد حد الاستخدام المؤقت. انتظر قليلًا قبل المحاولة مرة أخرى.',
    localRate: 'بلغت حد هذا الزائر: ١٠ أسئلة خلال ١٠ دقائق. انتظر انتهاء النافذة؛ مسح المحادثة لا يصفّر الحد.',
    count: 'حرف', quotaCount: 'أسئلة متبقية',
    quick: 'اختصارات الأرشيف', terminal: 'الطرفية السرية',
    prompts: [
      ['🎯 رشّح لي تجربة (2–5 د)', 'عندي من دقيقتين إلى خمس دقائق ومزاجي غموض. رشّح لي 3 تجارب من مكتبة رايفن، ورتّبها حسب الوقت مع سبب قصير لكل ترشيح.'],
      ['🕵️ تلميح عادل للقضية', 'أعطني تلميحًا عادلًا لافتتاح «الاسم المحذوف». اسألني عمّا لاحظت وساعدني أفرّق بين الدليل والافتراض، بدون حرق أو اختلاق حل.'],
      ['🎬 ناقد بعد العرض', 'في تحدّي قطع اللقطة من «بعد العرض»، قارن بين افتتاح المشهد بلقطة واسعة، أو من خلف الكتف، أو بتفصيل الورق والهاتف. أيها يبني التوتر أفضل خلال 12–20 ثانية، ولماذا؟'],
    ],
    secure: 'تعذّر إنشاء مفتاح طلب آمن في هذا المتصفح. لم يُرسل السؤال لتجنب طلبات مكررة. استخدم HTTPS ومتصفحًا حديثًا ثم حاول مجددًا.',
    input: 'اكتب سؤالًا من 1 إلى 1200 حرف.', limit: 'بلغت هذه المحادثة 12 سؤالًا. امسحها لبدء محادثة جديدة.',
    done: 'وصل رد الأرشيف.', unsupported: 'متصفحك لا يدعم نافذة المساعد. جرّب متصفحًا حديثًا.',
  },
  en: {
    guide: 'Your RAVEN guide', minimize: 'Minimize chat', unread:'Reply ready', waiting:'Waiting for a reply', checkChat:'Check chat',
    details:'Privacy and question limits', disclosure:'Your question goes to an AI provider. Avoid personal information.',
    launcher: 'Ask the archive', title: 'Ask the archive', kicker: 'RAVEN assistant · Beta', close: 'Close assistant',
    intro: 'Lost? I can guide you without spoilers. I may be wrong.',
    privacy: 'The assistant does not read your notebook or progress. Sending shares your question, recent conversation and public page path with the server and AI provider. Do not enter personal information. Conversation text stays only in memory for this visit and is not saved in browser storage.',
    quotaPrivacy: 'Only question timestamps are saved locally for the 10-question rolling 10-minute limit, never text or notebook contents. Clearing the conversation does not reset it. The server IP limit is the authoritative protection.',
    quotaMemory: 'Browser storage is unavailable; question timestamps stay only in page memory and the local limit may reset on reload. Clearing the conversation does not reset it. The server IP limit is the authoritative protection.',
    empty: 'No conversation yet. Start with a question about RAVEN or its experiences.',
    label: 'Your question for the archive', placeholder: 'For example: what can I play in five minutes?', send: 'Send question',
    clear: 'Clear conversation', clearConfirm: 'Clear this conversation from this visit’s memory?', confirm: 'Clear conversation', keep: 'Keep it',
    log: 'Conversation', user: 'You', assistant: 'Archive · AI reply', pending: 'Send not completed',
    check: 'Check availability', retry: 'Try again', cancel: 'Cancel request',
    checking: 'Checking availability… You can keep browsing.',
    ready: 'You can ask a question now. If the reply fails, your draft stays here.', sending: 'Waiting for the archive’s reply…',
    unconfigured: 'The assistant is not enabled yet: no server address is configured. Questions are not sent and no demo replies are generated.',
    disabled: 'The archive assistant is currently disabled. Continue exploring and check again later.',
    busy: 'The archive server is temporarily asleep or busy. Wait a little, then try again; you can keep exploring.',
    unavailable: 'The assistant is unavailable or its service address is not enabled. Continue exploring or check again.',
    config: 'Could not load the assistant settings. Your question was not sent; you can check again.',
    timeout: 'The reply timed out. Your question is still here; retry if you wish.',
    cancelled: 'The request was cancelled in this page. The server may already have started processing it; nothing is resent automatically.',
    network: 'Could not get a reply. Your question is still here; check your connection and retry.',
    response: 'The reply could not be safely displayed. Your question is still here; you can retry.',
    rate: 'The assistant has reached a temporary usage limit. Wait a little before trying again.',
    localRate: 'This visitor has reached 10 questions in 10 minutes. Wait for the rolling window; clearing the conversation does not reset it.',
    count: 'chars', quotaCount: 'left',
    quick: 'Archive shortcuts', terminal: 'Secret terminal',
    prompts: [
      ['🎯 Pick an experience (2–5 min)', 'I have 2–5 minutes and I’m in the mood for mystery. Recommend 3 experiences from the RAVEN library, sorted by time, with a short reason for each.'],
      ['🕵️ Fair case hint', 'Give me a fair hint for the opening of The Deleted Name. Ask what I noticed and help separate evidence from assumptions without spoilers or invented solutions.'],
      ['🎬 After-Show critic', 'For the After-Show cut challenge, compare opening with a wide shot, an over-the-shoulder shot, or a detail of the paper and phone. Which builds tension best in 12–20 seconds, and why?'],
    ],
    secure: 'This browser could not create a secure request key. Your question was not sent, to avoid duplicate requests. Use HTTPS and a current browser, then try again.',
    input: 'Write a question between 1 and 1200 characters.', limit: 'This conversation has reached 12 questions. Clear it to start a new conversation.',
    done: 'The archive replied.', unsupported: 'Your browser does not support the assistant dialog. Try a current browser.',
  },
};

export function mountWidget(view = window, { onDemand = false } = {}) {
  const doc = view.document;
  if (hasParentWidget(view) || doc.querySelector(ROOT_SELECTOR)) return null;
  const root = doc.createElement('div');
  root.setAttribute('data-raven-visitor-widget', '');
  // Mount synchronously so a later same-origin child finds the host instance.
  doc.body.append(root);
  if (!doc.querySelector('#site-stage')) doc.body.prepend?.(root);
  const sheet = doc.createElement('link');
  sheet.rel = 'stylesheet';
  sheet.href = new URL('./widget.css?v=eden-1', import.meta.url).href;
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
  // A polite label change does not create a second activity status in the page.
  launcherText.setAttribute('aria-live', 'polite');
  launcherText.setAttribute('aria-atomic', 'true');
  const guide = node('span', 'rvw-guide');
  launcher.append(mark, launcherText, guide);
  launcher.setAttribute('aria-haspopup', 'dialog');
  launcher.setAttribute('aria-controls', 'raven-visitor-dialog');
  launcher.setAttribute('aria-expanded', 'false');
  const dialog = node('dialog', 'rvw-dialog');
  dialog.id = 'raven-visitor-dialog';
  dialog.setAttribute('aria-modal', 'false');
  dialog.setAttribute('aria-labelledby', 'raven-visitor-title');
  dialog.setAttribute('aria-describedby', 'raven-visitor-intro');
  const header = node('header', 'rvw-header');
  const heading = node('div', 'rvw-heading');
  const kicker = node('p', 'rvw-kicker');
  const title = node('h2', 'rvw-title');
  title.id = 'raven-visitor-title';
  const close = button('rvw-close');
  const minimize = button('rvw-minimize');
  minimize.textContent = '−';
  close.textContent = '×';
  const reset = button('rvw-reset');
  reset.textContent = '↻';
  reset.hidden = true;
  heading.tabIndex = 0;
  heading.setAttribute('role','group');
  heading.append(title, kicker);
  header.append(heading, reset, minimize, close);
  const movement = attachPanelMove({panel:dialog, header, handle:heading, reset, right:()=>root.dir === 'ltr'});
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
  const quickBar = node('div', 'rvw-quick-bar');
  quickBar.setAttribute('role', 'group');
  const shortcuts = COPY.ar.prompts.map(() => button('rvw-quick-chip'));
  const terminal = node('a', 'rvw-quick-chip');
  const symbol = node('bdi', '', '>_');
  symbol.dir = 'ltr';
  const terminalLabel = node('span');
  terminal.append(symbol, terminalLabel);
  quickBar.append(...shortcuts, terminal);
  const label = node('label', 'rvw-label');
  label.htmlFor = 'raven-visitor-question';
  const input = node('textarea', 'rvw-input');
  input.id = 'raven-visitor-question';
  input.name = 'message';
  input.rows = 1;
  input.maxLength = LIMITS.prompt;
  input.required = true;
  input.autocomplete = 'off';
  input.dir = 'auto';
  input.setAttribute('aria-describedby', 'raven-visitor-privacy raven-visitor-count raven-visitor-status raven-visitor-error');
  const count = node('p', 'rvw-count');
  count.id = 'raven-visitor-count';
  // Keep each ratio in reading order inside the surrounding Arabic text.
  const characters = node('bdi');
  const questions = node('bdi');
  characters.dir = questions.dir = 'ltr';
  const characterUnit = node('span');
  const questionUnit = node('span');
  count.append(characters, characterUnit, questions, questionUnit);
  const actions = node('div', 'rvw-actions');
  const send = button('rvw-send');
  send.type = 'submit';
  const retry = button('rvw-retry');
  const cancel = button('rvw-cancel');
  actions.append(send, retry, cancel);
  const quick = node('details', 'rvw-topics');
  const topics = node('summary');
  quick.append(topics, quickBar);
  const info = node('details', 'rvw-info');
  const policy = node('summary');
  const disclosure = node('p', 'rvw-disclosure');
  info.append(policy, privacy);
  form.append(label, input, actions, count, quick);
  const footer = node('div', 'rvw-footer');
  const clear = button('rvw-clear');
  const confirmation = node('div', 'rvw-confirm');
  const confirmText = node('p');
  const confirm = button('rvw-confirm-yes');
  const keep = button('rvw-confirm-no');
  confirmation.append(confirmText, confirm, keep);
  confirmation.hidden = true;
  footer.append(clear, confirmation);
  footer.append(info);
  content.append(intro, transcript, status, error, disclosure, form, footer);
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
  let pageHidden = false;
  const quota = createVisitorQuota(view);
  let quotaTimer;
  let returnFocus = launcher;
  let minimized = false;
  let notice = '';
  let confirming = false;
  const listeners = [];
  const listen = (target, type, handler) => {
    target.addEventListener(type, handler);
    listeners.push(() => target.removeEventListener(type, handler));
  };
  const t = key => COPY[lang][key];
  const errorCopy = code => ({ 'rate-limit': 'rate', history: 'input' })[code] || code;

  function samePendingPayload() {
    if (!pending?.requestKey) return false;
    try { return pending.signature === JSON.stringify(buildPayload(input.value, history, lang, view.location.href)); }
    catch { return false; }
  }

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

  function fullChat() { return history.length / 2 >= LIMITS.turns; }

  function sync() {
    if (disposed) return;
    clearTimeout(quotaTimer);
    const allowance = quota.snapshot();
    if (allowance.resetAt && !pageHidden) {
      quotaTimer = setTimeout(sync, Math.max(1, allowance.resetAt - Date.now() + 10));
    }
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    const hint = notice || (task?.type === 'chat' ? 'waiting' : 'guide');
    launcherText.textContent = t('launcher');
    guide.textContent = t(hint);
    guide.setAttribute('aria-live', 'polite');
    launcher.setAttribute('aria-label', t('launcher') + ' · ' + t(hint));
    launcher.setAttribute('data-notice', notice);
    kicker.textContent = t('kicker');
    title.textContent = t('title');
    heading.title = lang === 'ar' ? 'اسحب لتحريك النافذة' : 'Drag to move this window';
    heading.setAttribute('aria-label', lang === 'ar' ? 'حرّك النافذة بالأسهم وأعدها بمفتاح Home' : 'Move with arrow keys or reset with Home');
    reset.title = lang === 'ar' ? 'إعادة النافذة لمكانها' : 'Reset window position';
    reset.setAttribute('aria-label',reset.title);
    for (const [control,key] of [[minimize,'minimize'], [close,'close']]) {
      control.setAttribute('aria-label', t(key));
      control.title = t(key);
    }
    disclosure.textContent = t('disclosure');
    policy.textContent = t('details');
    topics.textContent = t('quick');
    intro.textContent = t('intro');
    intro.hidden = Boolean(history.length || pending);
    transcript.hidden = !history.length && !pending;
    disclosure.hidden = Boolean(history.length || pending);
    status.hidden = service === 'ready' && !task && !fullChat() && allowance.remaining > 0 && (!note || note === 'done');
    privacy.textContent = t('privacy') + ' ' + t(allowance.persistent ? 'quotaPrivacy' : 'quotaMemory');
    transcript.setAttribute('aria-label', t('log'));
    label.textContent = t('label');
    input.placeholder = t('placeholder');
    characters.textContent = `${input.value.length} / ${LIMITS.prompt}`;
    characterUnit.textContent = ` ${t('count')} · `;
    questions.textContent = `${allowance.remaining} / ${LIMITS.visitorQuestions}`;
    questionUnit.textContent = ` ${t('quotaCount')}`;
    send.textContent = t('send');
    cancel.textContent = t('cancel');
    clear.textContent = t('clear');
    confirmText.textContent = t('clearConfirm');
    confirm.textContent = t('confirm');
    keep.textContent = t('keep');
    const full = fullChat();
    const ready = service === 'ready' && !full && !confirming;
    const quotaBlocked = !allowance.remaining && !samePendingPayload();
    input.disabled = !ready;
    input.readOnly = Boolean(task);
    for (const chip of shortcuts) chip.disabled = input.disabled || input.readOnly;
    send.disabled = !ready || Boolean(task) || quotaBlocked || !input.value.trim() || input.value.trim().length > LIMITS.prompt;
    clear.disabled = Boolean(task) || (!history.length && !pending && !input.value);
    retry.hidden = Boolean(task) || (service === 'ready' && !pending && !errorKey);
    retry.disabled = full || confirming || (service === 'ready' && Boolean(pending) && quotaBlocked);
    confirm.disabled = Boolean(task);
    keep.disabled = Boolean(task);
    retry.textContent = t('retry');
    cancel.hidden = !task;
    confirmation.hidden = !confirming;
    clear.hidden = confirming;
    form.setAttribute('aria-busy', task ? 'true' : 'false');
    status.textContent = t(task?.type === 'chat' ? 'sending' : task ? 'checking' : full ? 'limit' :
      quotaBlocked && service === 'ready' ? 'localRate' :
      note || ({ unchecked: 'checking', ready: 'ready', unconfigured: 'unconfigured', disabled: 'disabled',
        busy: 'busy', unavailable: 'unavailable', 'config-error': 'config' })[service] || 'checking');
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
    minimized = false;
    stopRequest();
    dialog.close();
  }

  async function checkAvailability(proactive = false) {
    if (task || disposed || pageHidden || (!proactive && !dialog.open)) return;
    const id = ++generation;
    task = { type: 'status', silent: proactive, controller: new AbortController() };
    const signal = task.controller.signal;
    service = 'checking';
    note = '';
    errorKey = '';
    sync();
    try {
      if (!config || !config.endpoint) {
        const data = await requestWithRetry(new URL('./config.json', import.meta.url).href, { signal });
        if (id !== generation || disposed) return;
        config = validateConfig(data);
      }
      if (!config.endpoint) {
        service = 'unconfigured';
      } else {
        // Reuse this availability path: one silent load-time GET, not a polling
        // loop. Only a visitor's explicit availability check may retry a GET.
        const data = await (proactive ? requestJSON : requestWithRetry)(statusEndpoint(config.endpoint), { signal });
        if (id !== generation || disposed) return;
        service = availableStatus(data) ? 'ready' : data?.enabled === false ? 'disabled' : 'unavailable';
      }
    } catch (failure) {
      if (id !== generation || disposed) return;
      service = config?.endpoint ? failure.code === 'busy' ? 'busy' : 'unavailable' : 'config-error';
      errorKey = config?.endpoint ? errorCopy(failure.code) : 'config';
    } finally {
      if (id === generation && !disposed) {
        task = null;
        sync();
      }
    }
  }

  async function sendMessage(message) {
    if (task || service !== 'ready' || history.length / 2 >= LIMITS.turns || disposed || pageHidden || !dialog.open) return;
    let payload;
    try {
      payload = buildPayload(message, history, lang, view.location.href);
    } catch {
      errorKey = 'input';
      sync();
      input.focus({ preventScroll: true });
      return;
    }
    const signature = JSON.stringify(payload);
    const reuse = pending?.signature === signature && pending.requestKey;
    let requestKey;
    try { requestKey = reuse || createRequestKey(view.crypto ?? null); }
    catch {
      errorKey = 'secure';
      sync();
      return;
    }
    if (!reuse && !quota.consume()) {
      note = 'localRate';
      errorKey = '';
      sync();
      return;
    }
    const id = ++generation;
    task = { type: 'chat', controller: new AbortController() };
    quick.open = false;
    pending = { text: payload.message, lang, signature, requestKey };
    input.value = payload.message;
    note = '';
    errorKey = '';
    sync();
    renderLog();
    try {
      const data = await requestWithRetry(config.endpoint, {
        method: 'POST', body: payload, requestKey, signal: task.controller.signal,
      });
      const reply = readReply(data);
      if (id !== generation || disposed) return;
      history.push({ role: 'user', text: pending.text, lang: pending.lang }, { role: 'assistant', text: reply, lang: payload.lang });
      pending = null;
      input.value = '';
      note = 'done';
      if (minimized) notice = 'unread';
    } catch (failure) {
      if (id !== generation || disposed) return;
      errorKey = errorCopy(failure.code);
      if (minimized) notice = 'checkChat';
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

  function collapse() {
    if (!dialog.open) return;
    minimized = true;
    dialog.close();
  }
  listen(minimize, 'click', collapse);
  listen(launcher, 'click', () => {
    if (dialog.open) return collapse();
    if (typeof dialog.show !== 'function') {
      launcherText.textContent = t('unsupported');
      return;
    }
    // Pointer activation does not focus buttons in every browser; this is the opener.
    returnFocus = launcher;
    // Non-modal by design. Browsing must remain possible while waiting.
    try { dialog.show(); } catch { return; }
    movement?.reflow();
    minimized = false;
    notice = '';
    sync();
    transcript.scrollTop = transcript.scrollHeight;
    launcher.setAttribute('aria-expanded', 'true');
    minimize.focus({ preventScroll: true });
    if (service === 'unchecked') void checkAvailability();
  });
  listen(close, 'click', closeDialog);
  listen(dialog, 'cancel', event => { event.preventDefault(); closeDialog(); });
  listen(dialog, 'keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    collapse();
  });
  listen(dialog, 'close', () => {
    if (dialog.open) return;
    movement?.suspend();
    if (!minimized) stopRequest();
    confirming = false;
    launcher.setAttribute('aria-expanded', 'false');
    sync();
    if (!disposed && (!doc.activeElement || doc.activeElement === doc.body || dialog.contains?.(doc.activeElement))) {
      (returnFocus?.isConnected ? returnFocus : launcher).focus?.({ preventScroll: true });
    }
  });
  listen(dialog, 'click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeDialog();
  });
  function translateShortcuts() {
    quickBar.setAttribute('aria-label', t('quick'));
    shortcuts.forEach((chip, i) => { chip.textContent = t('prompts')[i][0]; });
    terminalLabel.textContent = ' ' + t('terminal');
    terminal.href = new URL('../terminal-preview/' + (lang === 'en' ? '?lang=en' : ''), import.meta.url).href;
  }
  translateShortcuts();
  function draftChanged() {
    if (errorKey === 'input') errorKey = '';
    sync();
  }
  shortcuts.forEach((chip, i) => listen(chip, 'click', () => {
    if (chip.disabled) return;
    quick.open = false;
    input.value = t('prompts')[i][1];
    draftChanged();
    input.focus();
  }));
  // Keep the soundtrack and conversation alive in the persistent site player.
  listen(terminal, 'click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = new URL('../dispatch/#terminal', import.meta.url);
    target.searchParams.set('lang', lang);
    if (view.RavenSite?.navigate?.(target.href)) {
      event.preventDefault();
      closeDialog();
    }
  });
  listen(input, 'input', draftChanged);
  // Enter creates a newline in the textarea; submission uses the native form.
  listen(form, 'submit', event => { event.preventDefault(); void sendMessage(input.value); });
  listen(retry, 'click', () => {
    if (service === 'ready' && (pending || errorKey === 'secure')) void sendMessage(input.value);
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
    translateShortcuts();
    sync();
    renderLog();
  });
  observer.observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });

  function destroy() {
    if (disposed) return;
    stopRequest();
    disposed = true;
    clearTimeout(quotaTimer);
    if (dialog.open) dialog.close();
    observer.disconnect();
    movement?.destroy();
    listeners.splice(0).forEach(remove => remove());
    history = [];
    pending = null;
    input.value = '';
    root.remove();
    sheet.remove();
  }
  // bfcache keeps the in-memory conversation, but no network request runs hidden.
  listen(view, 'pagehide', event => {
    pageHidden = true;
    stopRequest(); // Also cancels proactive GETs while the dialog is still closed.
    clearTimeout(quotaTimer);
    closeDialog();
    if (!event.persisted) destroy();
  });
  listen(view, 'pageshow', () => { pageHidden = false; sync(); });
  listen(view, 'storage', event => { if (event.key === QUOTA_STORAGE_KEY || event.key === null) sync(); });
  sync();
  renderLog();
  if (!onDemand && !doc.querySelector("[data-visitor-on-demand]")) void checkAvailability(true);
  return { root, destroy };
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  // Public pages can be read and played offline. Wait for an explicit open.
  const start = () => mountWidget(window, { onDemand: true });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else start();
}

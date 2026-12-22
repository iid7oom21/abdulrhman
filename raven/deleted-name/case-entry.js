// The static opening remains local. Continuing explicitly offers its small,
// versioned choice summary to the separate written-case session, on this origin
// or, from the static site, through the hand-off link to the case server.
(() => {
  'use strict';
  const hook = document.getElementById('hook');
  const ending = document.getElementById('hook-ending');
  if (!hook || !ending) return;
  const key = 'raven.case.opening.v1';
  // The written case needs its server on the same origin. A static host (GitHub
  // Pages) has none, so it hands the player to the case server instead.
  const CASE_SERVER = 'https://raven-ai-dialogue-preview.onrender.com';
  const VERSION = 'paper-opening-2026-11-05-r2';
  // The free case server sleeps when idle and can take about a minute to wake.
  // Before offering the hand-off, ask it directly whether it is awake and offers
  // the case; keep asking during that window instead of promising a continuation.
  const WAKE_LIMIT_MS = 75000, WAKE_NOTICE_MS = 8000, PROBE_TIMEOUT_MS = 20000, PROBE_PAUSE_MS = 4000;
  let availability = null;
  let pending = null;
  // checking | waking | ready | disabled | offline | down; null before the first check.
  let remote = null;
  let remoteRun = 0;
  const english = () => document.documentElement.lang === 'en';
  function snapshot() {
    const choice = hook.dataset.choice;
    if (!['precise','wait','refuse','lie'].includes(choice)) return null;
    const written = ['precise','lie'].includes(choice);
    const recipient = written ? hook.dataset.share : null;
    if (written && !['jonas','both','draft'].includes(recipient)) return null;
    return {version:VERSION,choice,recipient};
  }
  // Storage belongs to one origin, so the summary travels in the link itself:
  // the version, the response and the recipient, nothing else. It sits in the
  // fragment, which the browser does not send to the server; the case page reads
  // it, removes it from the address and asks the player to review it first.
  function handoffHref() {
    const url = new URL('/raven/deleted-name/play/', CASE_SERVER);
    if (english()) url.searchParams.set('lang', 'en');
    const value = snapshot();
    if (value) url.hash = 'opening=' + [value.version, value.choice, value.recipient || 'none'].join('.');
    return url.href;
  }
  function render() {
    const focusedId = document.activeElement?.id;
    document.getElementById('case-continuation')?.remove();
    if (hook.dataset.phase !== 'done' || !availability) return;
    if (!availability.enabled) { renderUnavailable(focusedId); return; }
    const box = document.createElement('section');
    box.id = 'case-continuation';
    box.className = 'hook-review';
    const title = document.createElement('h3');
    title.textContent = english() ? 'Continue the case' : 'متابعة القضية';
    const note = document.createElement('p');
    note.textContent = english()
      ? 'Review your opening choice before continuing into the written case. A private draft stays private. Any receipt belongs to the story.'
      : 'راجع اختيارك من الافتتاح قبل متابعة القضية المكتوبة. المسودة الخاصة تبقى خاصة، وأي إيصال لاحق يخص أحداث القصة.';
    const link = document.createElement('button');
    link.type = 'button';
    link.id = 'case-continue-link';
    link.textContent = english() ? 'Continue from this opening' : 'أكمل من هذا الافتتاح';
    link.addEventListener('click', () => {
      const value = snapshot();
      try { if (value) sessionStorage.setItem(key, JSON.stringify(value)); }
      catch {
        note.textContent = english()
          ? 'Your browser could not keep the choice summary. Open the case and choose how to continue there.'
          : 'تعذّر الاحتفاظ بملخص الاختيار في المتصفح. افتح القضية واختر طريقة المتابعة هناك.';
        if (!box.querySelector('[data-case-without-import]')) {
          const direct = document.createElement('a');
          direct.dataset.caseWithoutImport = '';
          direct.href = './play/?opening=none' + (english() ? '&lang=en' : '');
          direct.textContent = english() ? 'Open the case' : 'افتح القضية';
          box.append(direct);
          direct.focus();
        }
        return;
      }
      // A button stores the summary before invoking the persistent shell route.
      const target = new URL('./play/' + (english() ? '?lang=en' : ''), location.href).href;
      if (!window.ravenNavigate?.(target)) location.assign(target);
    });
    box.append(title, note, link);
    ending.append(box);
    if (focusedId === 'case-continue-link' || focusedId === 'case-retry-availability') link.focus({preventScroll:true});
  }
  function renderUnavailable(focusedId) {
    const box = document.createElement('section');
    box.id = 'case-continuation';
    box.className = 'hook-review';
    box.setAttribute('aria-busy', String(Boolean(pending)));
    const title = document.createElement('h3');
    const note = document.createElement('p');
    // No server answered here at all: this is the static site. The case runs on
    // the case server; check that it answers before sending the player there.
    const remoteHandoff = Boolean(availability.noServer) && location.origin !== CASE_SERVER;
    const checking = remoteHandoff && (!remote || ['checking','waking'].includes(remote.state));
    if (remoteHandoff) {
      renderRemote(box, title, note);
      box.setAttribute('aria-busy', String(checking));
      if (remote?.state === 'ready') {
        ending.append(box);
        if (focusedId === 'case-server-link' || focusedId === 'case-retry-availability') box.querySelector('#case-server-link').focus({preventScroll:true});
        return;
      }
    } else {
      // A server answered but is not offering the case, or this is the case
      // server itself and it could not be reached: say so instead of going blank.
      title.textContent = english() ? 'The written case is not available right now' : 'القضية المكتوبة غير متاحة الآن';
      note.textContent = english()
        ? 'The opening ends here. The case server is not offering the written case at the moment. Please try again later.'
        : 'ينتهي الافتتاح هنا. خادم القضية لا يقدّم القضية المكتوبة في الوقت الحالي. حاول مرة أخرى لاحقًا.';
      box.append(title, note);
    }
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.id = 'case-retry-availability';
    retry.className = 'hook-secondary';
    const busy = Boolean(pending) || checking;
    retry.setAttribute('aria-disabled', String(busy));
    retry.textContent = busy
      ? (english() ? 'Checking availability…' : 'جارٍ التحقق…')
      : (english() ? 'Try again' : 'أعد المحاولة');
    retry.addEventListener('click', () => {
      if (busy) return;
      // Check this host again first, then the case server if it still has none.
      if (remoteHandoff) { remoteRun++; remote = null; }
      inspect(true);
    });
    const controls = document.createElement('p');
    controls.append(retry);
    box.append(controls);
    ending.append(box);
    if (focusedId === 'case-server-link') box.querySelector('#case-server-link')?.focus({preventScroll:true});
    if (focusedId === 'case-retry-availability') retry.focus({preventScroll:true});
  }
  function renderRemote(box, title, note) {
    const state = remote?.state || 'checking';
    const en = english();
    note.setAttribute('role', 'status');
    if (state === 'ready') {
      const carries = Boolean(snapshot());
      title.textContent = en ? 'Continue the case' : 'متابعة القضية';
      note.textContent = carries
        ? (en ? 'The case server is ready. Your opening choice, only the response and its recipient, goes with you so you can review it there before you start. Your private notes stay here.'
              : 'خادم القضية جاهز. ينتقل معك اختيارك من الافتتاح، الرد والمستلم فقط، لتراجعه هناك قبل أن تبدأ. ملاحظاتك الخاصة تبقى هنا.')
        : (en ? 'The case server is ready. You will choose how to begin there.'
              : 'خادم القضية جاهز. ستختار طريقة البدء هناك.');
      const link = document.createElement('a');
      link.id = 'case-server-link';
      link.href = handoffHref();
      link.target = '_top'; // This page runs inside the site shell's frame; leave it.
      link.rel = 'noopener';
      link.textContent = en ? 'Continue the case on its server' : 'تابع القضية على خادمها';
      box.append(title, note, link);
      return;
    }
    const copy = {
      checking: [en ? 'Continue the case' : 'متابعة القضية',
        en ? 'Checking that the case server is ready before sending you there…' : 'نتحقق من أن خادم القضية جاهز قبل أن ننقلك إليه…'],
      waking: [en ? 'The case server is waking up' : 'خادم القضية يستيقظ',
        en ? 'The case server was asleep and is starting now. This can take up to a minute. Stay on this page; your choice is kept here.'
           : 'كان خادم القضية نائمًا ويبدأ الآن، وقد يستغرق ذلك حتى دقيقة. ابقَ في هذه الصفحة؛ اختيارك محفوظ فيها.'],
      offline: [en ? 'You appear to be offline' : 'يبدو أنك غير متصل بالإنترنت',
        en ? 'Your device seems to have no connection, so the case server could not be checked. The opening ends here for now; your choice stays on this page. Try again once you are back online.'
           : 'يبدو أن جهازك بلا اتصال، فلم نستطع التحقق من خادم القضية. ينتهي الافتتاح هنا مؤقتًا، واختيارك باقٍ في هذه الصفحة. أعد المحاولة بعد عودة الاتصال.'],
      down: [en ? 'The case server is not responding' : 'خادم القضية لا يستجيب الآن',
        en ? 'We waited about a minute and the case server did not answer. Your connection seems fine, so the problem is on the server. What you played is the opening only; the case itself is unsolved. Try again later.'
           : 'انتظرنا قرابة دقيقة ولم يرد خادم القضية. يبدو أن اتصالك يعمل، فالمشكلة من الخادم لا منك. ما لعبته هو الافتتاح فقط، والقضية نفسها لم تُحل بعد. أعد المحاولة لاحقًا.'],
      disabled: [en ? 'The written case is not available right now' : 'القضية المكتوبة غير متاحة الآن',
        en ? 'The opening ends here. The case server answered but is not offering the written case at the moment. What you played is the opening only; the case itself is unsolved. Please try again later.'
           : 'ينتهي الافتتاح هنا. رد خادم القضية لكنه لا يقدّم القضية المكتوبة في الوقت الحالي. ما لعبته هو الافتتاح فقط، والقضية نفسها لم تُحل بعد. حاول مرة أخرى لاحقًا.'],
    }[state];
    title.textContent = copy[0];
    note.textContent = copy[1];
    box.append(title, note);
  }
  // Answers 'enabled', 'disabled' (the server answered but offers no case) or
  // 'unreachable' (no readable answer yet: asleep, starting, down or offline).
  async function readRemoteConfig() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
    try {
      const response = await fetch(CASE_SERVER + '/api/case/config', {mode:'cors', credentials:'omit', cache:'no-store', signal:controller.signal});
      // Only the server's own JSON answer counts. An error or a page in front of
      // it (a host's wake-up page, a proxy error) means it is not ready yet.
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return 'unreachable';
      let config;
      try { config = await response.json(); } catch { return 'unreachable'; }
      return config && typeof config === 'object' && !Array.isArray(config) && config.enabled === true ? 'enabled' : 'disabled';
    } catch { return 'unreachable'; }
    finally { clearTimeout(timer); }
  }
  async function probeRemote() {
    const run = ++remoteRun, started = Date.now();
    const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
    remote = {state: navigator.onLine === false ? 'offline' : 'checking'};
    render();
    if (remote.state === 'offline') return;
    const notice = setTimeout(() => {
      if (run === remoteRun && remote.state === 'checking') { remote = {state:'waking'}; render(); }
    }, WAKE_NOTICE_MS);
    try {
      for (;;) {
        const result = await readRemoteConfig();
        if (run !== remoteRun) return;
        if (result !== 'unreachable') { remote = {state: result === 'enabled' ? 'ready' : 'disabled'}; break; }
        if (navigator.onLine === false) { remote = {state:'offline'}; break; }
        if (Date.now() - started + PROBE_PAUSE_MS >= WAKE_LIMIT_MS) { remote = {state:'down'}; break; }
        await pause(PROBE_PAUSE_MS);
        if (run !== remoteRun) return;
      }
    } finally { clearTimeout(notice); }
    render();
  }
  function inspect(force = false) {
    if (hook.dataset.phase !== 'done') return;
    if (pending) { render(); return; }
    if (availability !== null && force !== true) { render(); return; }
    pending = (async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      try {
        const response = await fetch('/api/case/config', {credentials:'same-origin',cache:'no-store',signal:controller.signal});
        if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
          let config;
          try { config = await response.json(); } catch { config = null; }
          // A JSON response alone is not proof that this host offers the case.
          // Keep an invalid response visible as unavailable, without trusting
          // truthy strings or treating a responding server as a static host.
          availability = config && typeof config === 'object' && !Array.isArray(config) && typeof config.enabled === 'boolean'
            ? {enabled:config.enabled} : {enabled:false};
        } else availability = {enabled:false, noServer:true};
      } catch { availability = {enabled:false, noServer:true}; }
      finally {
        clearTimeout(timer); pending = null;
        if (availability.noServer && location.origin !== CASE_SERVER && remote === null) probeRemote();
        else render();
      }
    })();
    render();
  }
  hook.addEventListener('raven:opening-render', inspect);
  document.addEventListener('raven:language', render);
  window.addEventListener('online', () => { if (remote?.state === 'offline' && hook.dataset.phase === 'done') probeRemote(); });
  inspect();
})();

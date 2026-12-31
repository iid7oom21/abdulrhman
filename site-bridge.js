// Same-origin content pages delegate navigation and sound to their persistent host.
(() => {
  const script = document.currentScript?.src;
  // Engines alone know whether a move actually won. Never infer a win from a
  // storage revision, a click, a route, an observed DOM change or an iframe load.
  if (script && !window.RavenCheckpoint) {
    const trophies = new URL('raven/assets/raven-trophies.js?v=2', script);
    window.RavenCheckpoint = detail => {
      document.dispatchEvent(new CustomEvent('raven:checkpoint', {detail}));
      if (!detail.award) return;
      // A failed optional notification must not block saving or the next move.
      const route = location.href;
      return import(trophies.href).then(api => {
        if (route === location.href) return api.grant(detail);
      }).catch(() => false);
    };
  }
  // Preserve the visit trail per tab. No visitor identifier or text leaves the browser.
  const root = document.documentElement;
  // A same-origin sheet also works in games that forbid inline styles.
  if (script) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = new URL('raven/assets/site-motion.css?v=1', script).href;
    document.head.append(css);
  }
  // A framed page uses the player’s preference, even with storage blocked.
  // Apply the reading palette to editorial surfaces only. Game canvases,
  // cinema playback and independent world palettes stay under their own CSS.
  if (script) {
    const base = new URL('raven/', script);
    const path = location.pathname.slice(base.pathname.length).replace(/(?:index|content)\.html$/, '');
    const screens = {
      '': 'home', 'episodes/': 'episodes', 'deleted-name/': 'opening',
      'deleted-name/taif/': 'taif', 'dispatch/': 'archive',
      'late-night/': 'night', 'late-night/ink-studio.html': 'ink',
      'after-show/': 'workshop', 'lab/': 'lab',
      'deleted-name/play/': 'case', 'investigation-lab/': 'case'
    };
    const surface = location.pathname.startsWith(base.pathname) && screens[path];
    if (surface) {
      root.dataset.rvnScreen = surface;
      function applyDisplay() {
        let theme, large;
        try {
          const owner = window !== parent && parent.document.documentElement;
          if (owner?.dataset?.reading) {
            theme = owner.dataset.reading;
            large = owner.hasAttribute('data-large-type');
          } else {
            const prefs = JSON.parse(localStorage.getItem('raven.reading.v1'));
            theme = prefs?.theme;
            large = prefs?.large;
          }
        } catch {}
        root.dataset.reading = theme === 'night' || theme === 'amber' ? theme : 'velvet';
        root.toggleAttribute('data-large-type', large === true);
        for (const child of document.querySelectorAll('iframe')) {
          try {
            if (child.contentDocument?.documentElement.dataset.rvnScreen)
              child.contentWindow.dispatchEvent(new child.contentWindow.Event('raven:reading'));
          } catch {}
        }
      }
      applyDisplay();
      // Select saved amber art as the parser inserts the pictures, before
      // lazy images enter the viewport. covers.js handles later changes.
      if ((surface === 'home' || surface === 'episodes') && root.dataset.reading === 'amber') {
        const firstLight = new MutationObserver(() => {
          if (root.dataset.reading !== 'amber') return;
          for (const source of document.querySelectorAll('source[data-amber][media="not all"]'))
            source.media = source.dataset.amber;
        });
        firstLight.observe(root, {childList:true, subtree:true});
        document.addEventListener('DOMContentLoaded', () => firstLight.disconnect(), {once:true});
      }
      addEventListener('raven:reading', applyDisplay);
      addEventListener('storage', event => {
        if (event.key === 'raven.reading.v1' || event.key === null) applyDisplay();
      });
      // The player and the content frame share one palette, even on a direct visit.
      for (const name of ['reading-controls','raven-reading']) {
        const sheet = document.createElement('link');
        sheet.rel = 'stylesheet';
        sheet.href = new URL('assets/' + name + '.css?v=moon-1', base).href;
        document.head.append(sheet);
      }
      if (window === parent && ['night','ink','lab'].includes(surface)) {
        document.addEventListener('DOMContentLoaded', () => {
          import(new URL('site-reading.js?v=moon-1', script).href);
        }, {once:true});
      }
    }
  }
  const applyQuiet = () => {
    try { root.toggleAttribute('data-quiet', localStorage.getItem('raven.dispatch.quiet')==='true'); } catch {}
  };
  applyQuiet();
  addEventListener('storage',applyQuiet);
  try {
    const path=location.pathname.replace(/(?:content|index)\.html$/,'');
    const page=path.match(/\/raven\/(?:((?:episodes|deleted-name))\/)?$/);
    if(page){
      const key='raven.dispatch.trail';
      const old=JSON.parse(sessionStorage.getItem(key)||'[]');
      sessionStorage.setItem(key,JSON.stringify([...new Set([...(Array.isArray(old)?old:[]),page[1]||'home'])]));
    }
    const night=path.match(/\/raven\/late-night\/([a-z0-9-]+\.html)$/);
    if(night) localStorage.setItem('raven.dispatch.night',JSON.stringify({path:night[1],at:Date.now()}));
  }catch{}
  let host;
  try {
    if (window.parent === window) {
      rejoin();
      return;
    }
    if (window.parent.location.origin !== location.origin) return;
    host = window.parent.RavenSite;
  } catch {
    // A standalone page may also be embedded by an unrelated origin.
    return;
  }
  // Refreshing a page that was open inside the player brings the player back
  // around it, at the same place. A page opened on its own stays on its own.
  function rejoin() {
    const state = history.state;
    if (!state?.ravenShell || !script) return;
    window.stop();
    history.replaceState({ ...state, page: location.href }, '', new URL('raven/', script));
    location.reload();
  }
  if (!host || !['navigate', 'childRoute', 'ready'].every(name => typeof host[name] === 'function')) return;
  const snapshot = () => ({
    x: scrollX,
    y: scrollY,
    focusId: document.activeElement?.id || null,
    library: window.RavenLibrary?.snapshot(),
  });
  const remember = () => {
    if (!restoringView) host.rememberView?.(window, snapshot());
  };
  const sameOriginUrl = value => {
    try {
      const url = new URL(value, location.href);
      return ['http:', 'https:'].includes(url.protocol) && url.origin === location.origin ? url : null;
    } catch { return null; }
  };
  let viewFrame = 0;
  let restoringView = false;
  let restoreId = 0;
  let stopReturning = null;
  const scheduleRemember = () => {
    if (viewFrame || restoringView) return;
    viewFrame = requestAnimationFrame(() => {
      viewFrame = 0;
      if (!restoringView) remember();
    });
  };
  const replace = history.replaceState.bind(history);
  const arrival = host.arrival?.(window);
  const publicUrl = new URL(arrival?.href || location.href);
  publicUrl.pathname = publicUrl.pathname.replace(/content\.html$/, '');
  replace(arrival ? arrival.state : history.state, '', publicUrl);
  history.pushState = (state, unused, value) => {
    const url = new URL(value || location.href, location.href);
    remember();
    replace(state, '', url);
    host.childRoute(url.href, state, true);
  };
  history.replaceState = (state, unused, value) => {
    const url = new URL(value || location.href, location.href);
    replace(state, '', url);
    host.childRoute(url.href, state);
  };
  window.RavenPage = {
    snapshot,
    restore(value, state, view) {
      const id = ++restoreId;
      stopReturning?.();
      const previous = location.href;
      restoringView = Boolean(view);
      replace(state, '', value);
      if (view?.library) window.RavenLibrary?.restore(view.library);
      dispatchEvent(new PopStateEvent('popstate', { state }));
      if (new URL(previous).hash !== location.hash) {
        dispatchEvent(new HashChangeEvent('hashchange', { oldURL: previous, newURL: location.href }));
        let id = location.hash.slice(1);
        try { id = decodeURIComponent(id); } catch { /* Keep malformed fragments literal. */ }
        if (!view) {
          if (id) document.getElementById(id)?.scrollIntoView();
          else window.scrollTo(0, 0);
        }
      }
      if (view) {
        requestAnimationFrame(() => {
          if (id !== restoreId) return;
          const target = typeof view.focusId === 'string' && document.getElementById(view.focusId);
          // Reveal a previously focused field before measuring its position.
          // A summary can stay focused while its own disclosure remains closed.
          for (let ancestor = target?.parentElement; ancestor; ancestor = ancestor.parentElement) {
            if (ancestor.localName !== 'details' || ancestor.open) continue;
            const summary = Array.from(ancestor.children).find(child => child.localName === 'summary');
            if (!summary?.contains(target)) ancestor.open = true;
          }
          if (target && target.getClientRects().length) target.focus?.({ preventScroll: true });
          returnTo(Number.isFinite(view.x) ? view.x : 0, Number.isFinite(view.y) ? view.y : 0, () => {
            if (id !== restoreId) return;
            restoringView = false;
            remember();
          });
        });
      }
    }
  };
  // A page can still be too short for its saved place when it builds itself after
  // loading, and late styles and fonts move its lines. Hold the place until the
  // page has settled there, or until the visitor moves.
  function returnTo(left, top, done) {
    const moves = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    let loaded = document.readyState === 'complete' && document.fonts.status === 'loaded';
    let timer;
    const growth = new ResizeObserver(settle);
    function stop() {
      if (stopReturning !== stop) return;
      stopReturning = null;
      growth.disconnect();
      clearTimeout(timer);
      moves.forEach(name => removeEventListener(name, stop, true));
      done();
    }
    function settle() {
      if (stopReturning !== stop) return;
      window.scrollTo({ left, top, behavior: 'instant' });
      if (loaded && Math.abs(scrollY - top) < 2) stop();
    }
    stopReturning = stop;
    settle();
    if (stopReturning !== stop) return;
    timer = setTimeout(stop, 4000);
    moves.forEach(name => addEventListener(name, stop, { capture: true, passive: true }));
    [document.documentElement, document.body].forEach(box => growth.observe(box));
    const finish = () => document.fonts.ready.then(() => { loaded = true; settle(); });
    if (document.readyState === 'complete') finish();
    else addEventListener('load', finish, { once: true });
  }
  window.ravenNavigate = value => {
    const target = sameOriginUrl(value);
    if (!target) return false;
    remember();
    return host.navigate(target.href);
  };
  const held = new Set();
  window.RavenArchiveAudio = {
    occupied: () => held.size > 0 || audibleMedia.length > 0,
    playTrack: position => host.playTrack?.(window, position),
    pulse: () => host.pulse?.(window),
    // Speech and synthesised sound have no media element to observe, so the page
    // says when the song should wait for them.
    hold(source, active) {
      if (active) held.add(source);
      else held.delete(source);
      syncMedia();
    }
  };
  let depthFrame = 0;
  const sendDepth = () => {
    depthFrame = 0;
    const available = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    host.setDepth?.(window, Math.max(0, Math.min(1, scrollY / available)));
  };
  const scheduleDepth = () => {
    if (!depthFrame) depthFrame = requestAnimationFrame(sendDepth);
  };
  // Keep the document token: an iframe's WindowProxy survives navigation.
  const mediaDocument = document;
  let audibleMedia = [];
  const mediaObserver = new MutationObserver(() => syncMedia());
  function syncMedia() {
    // A removed player must not keep sounding after its view has closed.
    audibleMedia.filter(media => !media.isConnected).forEach(media => media.pause());
    audibleMedia = [...mediaDocument.querySelectorAll('audio, video')].filter(media =>
      !media.paused && !media.ended && !media.error && !media.muted && media.volume > 0
    );
    host.setMediaActive?.(window, mediaDocument, held.size > 0 || audibleMedia.length > 0);
    if (audibleMedia.length) mediaObserver.observe(mediaDocument, { childList: true, subtree: true });
    else mediaObserver.disconnect();
  }
  ['play', 'playing', 'pause', 'ended', 'volumechange', 'emptied', 'error'].forEach(name => {
    document.addEventListener(name, event => {
      if (event.target instanceof HTMLMediaElement) syncMedia();
    }, true);
  });
  addEventListener('pagehide', () => {
    mediaObserver.disconnect();
    held.clear();
    host.setMediaActive?.(window, mediaDocument, false);
  });
  document.addEventListener('click', event => {
    host.gesture?.(event);
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
        link.hasAttribute('download') || (link.target && !['_self', '_top'].includes(link.target)) ||
        link.matches('[data-raven-language], [data-rvn-lang]')) return;
    const target = new URL(link.href);
    if (!['http:', 'https:'].includes(target.protocol)) {
      if (['javascript:', 'data:', 'vbscript:'].includes(target.protocol)) event.preventDefault();
      return;
    }
    if (target.origin !== location.origin) {
      if (!link.target) link.target = '_top';
      return;
    }
    // Local anchors keep the page's own drawer, focus and scroll behavior.
    const legacyFilmsLink = ['#films', '#episodeModal'].includes(target.hash) && !document.body.hasAttribute('data-screening-gallery');
    if (target.pathname === location.pathname && target.search === location.search && !legacyFilmsLink) return;
    remember();
    if (host.navigate(target.href)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    } else if (!link.target) link.target = '_top';
  }, true);
  document.addEventListener('keydown', event => host.gesture?.(event));
  document.addEventListener('click', event => {
    if (event.target.closest?.('[data-music-toggle]')) host.toggleMusic?.();
  });
  const syncRoute = () => host.childRoute(location.href, history.state);
  addEventListener('hashchange', syncRoute);
  addEventListener('popstate', syncRoute);
  addEventListener('scroll', scheduleRemember, { passive: true });
  addEventListener('scroll', scheduleDepth, { passive: true });
  addEventListener('resize', scheduleDepth);
  document.addEventListener('focusin', scheduleRemember);
  document.addEventListener('raven:theater', event => {
    host.setWatching?.(window, Boolean(event.detail?.open));
  });
  document.addEventListener('DOMContentLoaded', () => {
    host.ready(window);
    syncMedia();
    scheduleDepth();
  }, { once: true });
  // Let every page component translate its title and metadata before the host copies them.
  document.addEventListener('raven:language', () => queueMicrotask(() => host.ready(window)));
})();

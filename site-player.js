// The host owns one soundtrack while the content document changes.
import { createSoundtrack } from './site-audio.js?v=midnight-1';
import { createPrologue, prologueDue } from './site-prologue.js?v=arrival-1';

import './site-reading.js?v=moon-1';

const root = new URL('./', import.meta.url);
function readingMode(){
  try { document.documentElement.toggleAttribute('data-quiet', localStorage.getItem('raven.dispatch.quiet')==='true'); } catch {}
}
readingMode();
window.addEventListener('storage',readingMode);
// History navigation changes the document base even though the shell stays mounted.
const icon = document.querySelector('link[rel="icon"]');
if (icon) icon.href = new URL(icon.getAttribute('href'), document.baseURI).href;
const contentVersion = new URL(import.meta.url).searchParams.get('v');
const frame = document.querySelector('#site-content');
const recovery = document.querySelector('#site-recovery');
const loadMessage = document.querySelector('#site-load-message');
const retry = document.querySelector('#site-retry');
const direct = document.querySelector('#site-direct');
const soundtrack = createSoundtrack(root);
const musicSettings = document.querySelector('#music-settings');
musicSettings?.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !musicSettings.open) return;
  musicSettings.open = false;
  musicSettings.querySelector('summary')?.focus();
});
const homePath = new URL('raven/', root).pathname;
const episodesPath = new URL('raven/episodes/', root).pathname;
const routes = [homePath, episodesPath, ...['raven/dispatch/', 'raven/short-cases/', 'raven/deleted-name/', 'raven/deleted-name/play/', 'raven/deleted-name/taif/', 'raven/investigation-lab/', 'raven/after-show/'].map(path => new URL(path, root).pathname)];
// Whole pages use their public URLs directly in the persistent frame.
const studioPath = new URL('studio/', root).pathname;
const labPath = new URL('raven/lab/', root).pathname;
const onairPath = new URL('raven/onair/', root).pathname;
const kinPath = new URL('raven/kin/', root).pathname;
const gamesPath = new URL('raven/games/', root).pathname;
const worlds = [
  [studioPath, /^(?:visual-lab\/)?$/],
  [new URL('raven/after-show-25/', root).pathname, /^(?:[\w-]+\.html)?$/],
  [new URL('raven/arcade/', root).pathname, /^$/],
  [new URL('raven/late-night/', root).pathname, /^(?:[\w-]+\.html)?$/],
  [labPath, /^(?:[\w-]+\/)?$/],
  [onairPath, /^$/],
  [kinPath, /^$/],
  [gamesPath, /^(?:[\w-]+\/(?:index\.html)?)?$/],
];
const isWorld = path => worlds.some(([base, page]) => path.startsWith(base) && page.test(path.slice(base.length)));
// Shell content follows a new query without reloading. A whole page reads its query once.
const samePage = (a, b) => Boolean(a && b) && a.pathname === b.pathname && (a.search === b.search || !isWorld(a.pathname));
const pageMetadata = [
  'meta[name="description"]', 'meta[property^="og:"]', 'meta[name^="twitter:"]',
  'link[rel="canonical"]', 'link[rel="alternate"][hreflang]',
  'script[type="application/ld+json"]'
].join(',');
let destination;
let loadedDocument = null;
let departingDocument = null;
let pending = null;
let latestView = null;
let libraryView = null;
let viewTimer;
let restoring = false;
let reconciling = false;
let loadTimer;
let loadFailed = false;
let introDialog = null;
let childPlaying = false;
let pendingFilm = null;

function route(value) {
  let url;
  try { url = new URL(value, location.href); } catch { return null; }
  if (!['http:', 'https:'].includes(url.protocol) || url.origin !== location.origin) return null;
  const page = url.pathname.replace(/(?:index|content)\.html$/, '');
  if (isWorld(page)) {
    url.pathname = page;
    return url;
  }
  const path = page.replace(/\/?$/, '/');
  if (isWorld(path)) {
    url.pathname = path;
    return url;
  }
  if (!routes.includes(path)) return null;
  url.pathname = path;
  const oldFilmsAnchor = ['#films', '#episodeModal'].includes(url.hash);
  if (path === homePath && (oldFilmsAnchor || url.searchParams.has('episode'))) url.pathname = episodesPath;
  if (url.pathname === episodesPath) {
    if (oldFilmsAnchor) url.hash = '';
    const episode = Number(url.searchParams.get('episode'));
    if (![1, 2, 3].includes(episode)) url.searchParams.delete('episode');
  }
  return url;
}

function currentChild() {
  try {
    return !pending && loadedDocument && frame.contentDocument === loadedDocument;
  } catch { return false; }
}

function syncLoading() {
  const english = document.documentElement.lang === 'en';
  loadMessage.textContent = loadFailed
    ? (english ? 'The page could not finish loading.' : 'تعذّر إكمال تحميل الصفحة.')
    : (english ? 'Opening the page…' : 'جارٍ فتح الصفحة…');
  retry.textContent = english ? 'Try again' : 'أعد المحاولة';
  direct.textContent = english ? 'Open the page directly' : 'افتح الصفحة مباشرة';
}

function rememberView(child, view) {
  if (restoring || !currentChild() || child !== frame.contentWindow || !view) return;
  const x = Number.isFinite(view.x) ? view.x : 0;
  const y = Number.isFinite(view.y) ? view.y : 0;
  const focusId = typeof view.focusId === 'string' ? view.focusId : '';
  latestView = { x, y, focusId };
  if (view.library) {
    latestView.library = view.library;
    if (view.library.inView) libraryView = latestView;
  }
  // Safari refuses more than 100 history changes in a few seconds, and a refused
  // change would also break the next link. Scrolling is written once it settles.
  clearTimeout(viewTimer);
  viewTimer = setTimeout(writeView, 200);
}

function writeView() {
  clearTimeout(viewTimer);
  if (!latestView) return;
  history.replaceState({ ...history.state, view: latestView }, '', location.href);
  latestView = null;
}

function forgetView() {
  clearTimeout(viewTimer);
  latestView = null;
}

function saveView() {
  if (currentChild()) rememberView(frame.contentWindow, frame.contentWindow.RavenPage?.snapshot());
  writeView();
}

function updateHistory(url, push, childState = null, view = null) {
  history[push ? 'pushState' : 'replaceState']({ ravenShell: true, childState, view }, '', url);
}

function restoreChild() {
  restoring = true;
  frame.contentWindow.RavenPage.restore(
    destination.url.href, destination.childState, destination.view
  );
  // An in-place route change updates the child title without another iframe load.
  const title = frame.contentDocument.title;
  if (title) document.title = frame.title = title;
  // Let the child restore its scroll/focus before saving its next position.
  requestAnimationFrame(() => requestAnimationFrame(() => { restoring = false; }));
}

// Arriving moves the reading position and the keyboard to the page. The ring that
// marks a focused control would otherwise be drawn around the whole page.
function focusPage(source) {
  const main = source.querySelector('main');
  if (!main) {
    frame.focus({ preventScroll: true });
    return;
  }
  if (!main.hasAttribute('tabindex')) {
    main.setAttribute('tabindex', '-1');
    main.style.outline = 'none';
  }
  main.focus({ preventScroll: true });
}

function show(url, childState = null, view = null, force = false, focus = false) {
  destination = { url, childState, view, focus };
  document.body.classList.toggle('is-hall', url.pathname === homePath);
  document.body.classList.toggle('is-tales', url.pathname.endsWith('/raven/short-cases/'));
  document.body.classList.toggle('is-taif', url.pathname.endsWith('/raven/deleted-name/taif/'));
  const content = new URL(url);
  if (!isWorld(url.pathname)) content.pathname += 'content.html';
  if (contentVersion) content.searchParams.set('v', contentVersion);
  direct.href = content.href;
  // A whole page already has its own public address.
  if (isWorld(url.pathname)) direct.href = url.href;
  if (!force && currentChild() && samePage(route(frame.contentWindow.location.href), url)) {
    restoreChild();
    return;
  }
  // While a document is loading, retain the latest requested hash and query.
  if (!force && samePage(pending, url)) return;
  document.body.classList.remove('is-watching', 'is-gaming');
  departingDocument = frame.contentDocument;
  soundtrack.setDepth?.(0, null);
  loadedDocument = null;
  pending = url;
  departingDocument?.querySelectorAll('audio, video').forEach(media => media.pause());
  childPlaying = false;
  introDialog?.close();
  soundtrack.setMediaActive(false);
  frame.title = 'RAVEN — الرئيسية';
  loadFailed = false;
  retry.hidden = true;
  recovery.hidden = false;
  recovery.classList.add('is-loading');
  syncLoading();
  clearTimeout(loadTimer);
  // Readiness comes from the page bridge, not iframe load (which also fires
  // for HTTP errors). Offer manual recovery after eight seconds, even if the
  // document parsed but its scripts stalled. A late ready still clears this UI.
  loadTimer = setTimeout(() => {
    loadFailed = true;
    retry.hidden = false;
    recovery.classList.remove('is-loading');
    syncLoading();
  }, 8000);
  // Replacing an identical URL with a fragment can be a same-document jump,
  // even when that document is an HTTP error. A manual retry must fetch it again.
  let sameContent = false;
  try { sameContent = frame.contentWindow.location.href === content.href; } catch { /* An error page can be opaque. */ }
  if (force && sameContent) frame.contentWindow.location.reload();
  else frame.contentWindow.location.replace(content.href);
}

// First let the gallery own the child document in the browser's joint history.
// Once it is ready, opening the selected film adds the playable entry above it.
function arriveViaGallery(url, pushGallery) {
  pendingFilm = url;
  const gallery = new URL(url);
  gallery.searchParams.delete('episode');
  updateHistory(gallery, pushGallery);
  show(gallery);
}

function navigate(value) {
  const url = route(value);
  if (!url) return false;
  pendingFilm = null;
  if (url.href === location.href) return true;
  saveView();
  let state = null;
  if (url.pathname === episodesPath && url.searchParams.has('episode')) {
    if (destination.url.pathname !== episodesPath) {
      arriveViaGallery(url, true);
      return true;
    }
    state = {rvnTheaterEntry:true};
    updateHistory(url, !destination.url.searchParams.has('episode'), state);
  } else updateHistory(url, true);
  show(url, state, null, false, true);
  return true;
}

// Replay from the menu must come from the active home frame.
function playIntro(child) {
  if (!currentChild() || child !== frame.contentWindow || destination.url.pathname !== homePath) return false;
  return openIntro(false);
}

// On entry the film starts in the host while the home frame loads behind it.
// The frame sees entryOpen before its own muted cover can start.
function openIntro(automatic) {
  if (typeof HTMLDialogElement === 'undefined' || window.RavenDoor?.open === false) return false;
  if (introDialog?.open) return true;
  const dialog = document.createElement('dialog');
  dialog.id = 'raven-intro-film';
  dialog.className = 'archive-entry';
  dialog.lang = automatic ? (destination.url.searchParams.get('lang') === 'en' ? 'en' : 'ar') : document.documentElement.lang;
  dialog.dir = dialog.lang === 'en' ? 'ltr' : 'rtl';
  dialog.setAttribute('aria-label', dialog.lang === 'en' ? 'RAVEN introduction' : 'مقدمة رايفن');
  const origin = loadedDocument;
  const film = createPrologue({root, dialog, landing:dialog, onClose: () => dialog.close()});
  dialog.addEventListener('close', () => {
    film.dispose();
    dialog.remove();
    if (introDialog !== dialog) return;
    introDialog = null;
    soundtrack.setMediaActive(childPlaying);
    const home = frame.contentDocument;
    if (home && destination.url.pathname === homePath && (automatic || home === origin)) {
      home.dispatchEvent(new Event('raven:intro-complete'));
      if (!automatic) home.getElementById('ravenMenuToggle')?.focus({preventScroll:true});
    }
  }, {once:true});
  document.body.append(dialog);
  try { dialog.showModal(); } catch { dialog.remove(); return false; }
  introDialog = dialog;
  soundtrack.setMediaActive(true);
  origin?.getElementById('ravenHeroMotion')?.pause();
  film.play({sound:true});
  return true;
}

window.RavenSite = {
  get entryOpen() { return Boolean(introDialog?.open); },
  playIntro,
  navigate,
  gesture: soundtrack.gesture,
  toggleMusic: soundtrack.toggleMusic,
  playTrack(child, position) {
    if (currentChild() && child === frame.contentWindow && destination.url.pathname === homePath) {
      soundtrack.playTrack(position);
    }
  },
  state: soundtrack.state,
  setMediaActive(child, source, active) {
    if (currentChild() && child === frame.contentWindow && source === loadedDocument) {
      childPlaying = Boolean(active);
      soundtrack.setMediaActive(childPlaying || Boolean(introDialog?.open));
    }
  },
  setWatching(child, open) {
    if (currentChild() && child === frame.contentWindow) {
      document.body.classList.toggle('is-watching', Boolean(open));
      document.body.classList.toggle('is-gaming', open && loadedDocument.body.classList.contains('rvnGaming'));
    }
  },
  setDepth(child, value) {
    if (currentChild() && child === frame.contentWindow) soundtrack.setDepth?.(value, frame.contentDocument);
  },
  pulse(child) {
    if (currentChild() && child === frame.contentWindow) soundtrack.pulse?.();
  },
  rememberView,
  // A whole page finds its own address and history entry before its scripts run.
  arrival(child) {
    if (child !== frame.contentWindow) return null;
    const target = route(child.location.href);
    // Studio's draft switcher uses location.assign. The child owns that
    // history entry and the return trip, so adopt the arriving page and
    // its query before the bridge reads it, without adding another entry.
    if (!pending && target && isWorld(target.pathname) && child.document !== loadedDocument &&
        (target.pathname === studioPath || destination.url.pathname === studioPath)) {
      forgetView();
      destination = {url:target, childState:child.history.state, view:null, focus:true};
    }
    if (!isWorld(destination.url.pathname) || target?.pathname !== destination.url.pathname) return null;
    return { href: destination.url.href, state: destination.childState };
  },
  childRoute(value, state, push = false) {
    const url = route(value);
    if (!currentChild() || url?.pathname !== destination.url.pathname) return;
    if (push) saveView();
    updateHistory(url, push, state, push ? null : history.state?.view);
    destination.url = url;
    destination.childState = state;
  },
  ready(child) {
    if (reconciling || child !== frame.contentWindow) return;
    const source = child.document;
    if (source === departingDocument || source.readyState === 'loading' ||
        route(child.location.href)?.pathname !== destination.url.pathname || !child.RavenPage) return;
    reconciling = true;
    const arrived = source !== loadedDocument;
    // It may have settled its own address and history entry while it started.
    if (arrived && isWorld(destination.url.pathname)) {
      if (!pending || pending.href === destination.url.href) destination.url = route(child.location.href);
      destination.childState = child.history.state;
      updateHistory(destination.url, false, destination.childState, destination.view);
    }
    loadedDocument = source;
    pending = null;
    departingDocument = null;
    if (arrived && (child.location.href !== destination.url.href || destination.view)) restoreChild();
    document.title = source.title;
    document.documentElement.lang = source.documentElement.lang;
    document.documentElement.dir = source.documentElement.dir;
    frame.title = source.title;
    libraryButton.hidden = destination.url.pathname === homePath;
    libraryButton.title = source.documentElement.lang === 'en' ? 'RAVEN library' : 'مكتبة رايفن';
    libraryButton.setAttribute('aria-label', libraryButton.title);
    document.head.querySelectorAll(pageMetadata).forEach(node => node.remove());
    source.head.querySelectorAll(pageMetadata).forEach(node => document.head.appendChild(node.cloneNode(true)));
    clearTimeout(loadTimer);
    recovery.hidden = true;
    loadFailed = false;
    syncLoading();
    soundtrack.sync();
    this.setWatching(child, source.body.classList.contains('rvnViewing'));
    document.body.classList.toggle('is-lab', destination.url.pathname.startsWith(labPath) || destination.url.pathname.startsWith(gamesPath));
    if (arrived && destination.focus && !destination.view &&
        !source.body.classList.contains('rvnViewing') && !introDialog?.open && !document.activeElement?.closest('.site-player')) {
      focusPage(source);
    }
    reconciling = false;
    if (pendingFilm && destination.url.pathname === episodesPath) navigate(pendingFilm.href);
  }
};

// A single return control stays beside the player, even in the studio and cinema.
const libraryButton = document.createElement('button');
libraryButton.id = 'site-library';
libraryButton.type = 'button';
libraryButton.hidden = true;
libraryButton.addEventListener('click', () => {
  musicSettings.open = false;
  const url = new URL('raven/#home-arcade', root);
  url.searchParams.set('lang', document.documentElement.lang === 'en' ? 'en' : 'ar');
  pendingFilm = null;
  saveView();
  updateHistory(url, true, null, libraryView);
  show(url, null, libraryView, false, true);
});
document.querySelector('.site-player').append(libraryButton);

retry.addEventListener('click', () => show(destination.url, destination.childState, destination.view, true));
// A page script may still send the frame to an unsupported destination.
frame.addEventListener('load', () => {
  let href;
  try { href = frame.contentWindow.location.href; } catch { return; }
  if (/^https?:/.test(href) && !route(href)) location.replace(href);
});
history.scrollRestoration = 'manual';
window.addEventListener('popstate', event => {
  introDialog?.close();
  pendingFilm = null;
  forgetView();
  const url = route(location.href);
  if (url) show(url, event.state?.childState, event.state?.view, false, true);
});
// A refreshed world page names itself here; see site-bridge.js.
const initial = route(history.state?.page || location.href) || new URL('raven/', root);
const freshHome = initial.pathname === homePath && !initial.hash && !history.state?.ravenShell;
if (initial.pathname === episodesPath && initial.searchParams.has('episode') && !history.state?.ravenShell) arriveViaGallery(initial, false);
else {
  updateHistory(initial, false, history.state?.childState, history.state?.view);
  show(initial, history.state?.childState, history.state?.view);
}
if (freshHome) {
  const startIntro = () => {
    if (window.RavenDoor?.open === false) return;
    document.removeEventListener('raven:access', startIntro);
    if (destination.url === initial && prologueDue(initial.searchParams.get('intro') === '1')) openIntro(true);
  };
  if (window.RavenDoor?.open === false) document.addEventListener('raven:access', startIntro);
  else startIntro();
}

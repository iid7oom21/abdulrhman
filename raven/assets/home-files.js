// ملفات الظل on the homepage, and the window that opens every archive file over it.
// Links keep their archive address for a new tab or a shared bookmark; a plain tap stays here.
import { groups, groupOf, items, shadowTitle, shadowCover } from '../dispatch/third/catalog.js?v=home-1';
import { store } from '../dispatch/state.js';

const $ = id => document.getElementById(id);
const en = () => document.documentElement.lang === 'en';
const text = (ar, english) => en() ? english : ar;
const archive = new URL('./dispatch/', location.href).pathname;
const section = $('shadow-files');
const dialog = $('file-dialog');
const view = $('file-view');
const fullscreen = $('file-fullscreen');

// The archive's own addresses. Files keep theirs on the homepage; its other pages take a prefix,
// because the homepage has sections of its own.
const FILE = 'entry-(?:1(?:0[1-9]|[1-9]\\d)|2[0-4]\\d|250)(?:~[A-Za-z0-9_-]{1,38})?';
const PAGE = 'case-(?:[1-9]|1\\d|2[0-5])|short-(?:5[1-9]|6\\d|7[0-5])|club-(?:7[6-9]|[89]\\d|100)|' +
  'patrol|bell|desk|dunes|cases|terminal|archive|shorts|community|map|guide|eye|reward|season';
const known = new RegExp('^(?:' + FILE + '|' + PAGE + ')$');
const outer = route => '#' + (route.startsWith('entry-') ? '' : 'open-') + route;
const address = new RegExp('^#(?:(' + FILE + ')|open-(' + PAGE + '))$');
const inner = hash => { const match = hash.match(address); return match?.[1] || match?.[2] || ''; };
const names = [
  [/^entry-2(?:0[1-9]|[1-4]\d|50)$/, 'ملفات الظل', 'Shadow files'],
  [/^(?:entry-|dunes)/, 'ليالي الطريق', 'Road nights'],
  [/^patrol/, 'الوردية الأخيرة', 'The Last Shift'],
  [/^bell/, 'مفتاح النزيل', 'The Guest Key'],
  [/^case/, 'ملفات التحقيق', 'Case files'],
  [/^short/, 'مقاطع رايفن', 'RAVEN shorts'],
  [/^(?:club|community)/, 'مجتمع رايفن', 'Community'],
  [/^/, 'أرشيف منتصف الليل', 'Midnight archive']
];

/* The section */
const order = [2, 0, 1, 3, 4];
const rooms = $('shadow-rooms'), shelf = $('shadow-shelf');
let room = order[0];
const finished = () => new Set([].concat(store('vault.v1', [])).filter(Number.isInteger));
function progress() {
  const done = finished(), n = items.filter(({id}) => done.has(id)).length;
  for (const card of shelf.children) {
    const id = Number(card.dataset.file);
    card.querySelector('bdi').textContent = done.has(id) ? id + ' ✓' : id;
  }
  $('shadow-count').textContent = n
    ? text('أنجزت ' + n.toLocaleString('ar-SA') + ' من ٥٠', n + ' of 50 completed')
    : text('٥٠ ملفًا · ٥ غرف', '50 files · 5 rooms');
}
function cards() {
  shelf.dir = text('rtl', 'ltr');
  shelf.replaceChildren(...items.filter(({id}) => groupOf(id) === room).map(({id, desc}) => {
    const link = document.createElement('a'), art = new Image(480, 300);
    link.className = 'shadowItem' + (room === 2 ? ' scene' : '');
    link.id = 'shadow-file-' + id;
    link.dataset.file = id;
    link.href = './dispatch/?lang=' + text('ar', 'en') + '#entry-' + id;
    art.alt = '';
    art.loading = 'lazy';
    art.decoding = 'async';
    art.src = './dispatch/' + shadowCover(id).slice(2);
    const words = document.createElement('span'), title = document.createElement('strong'), hint = document.createElement('small');
    title.textContent = shadowTitle(id, en());
    hint.textContent = text(desc, '');
    words.append(title, hint);
    link.append(art, document.createElement('bdi'), words);
    return link;
  }));
  shelf.scrollLeft = 0;
  progress();
}
function translate() {
  $('shadow-title').textContent = text('ملفات الظل', 'Shadow files');
  // The same name leads here from under the poster and from the top menu.
  $('hall-shadow').textContent = $('vault-nav').textContent = $('shadow-title').textContent;
  $('shadow-text').textContent = text('عشرة مشاهد تشغّلها وتقرّر فيها كمخرج، وتحقيقات قصيرة ومعمل أدلة وألعاب ميدان وأدوات كتابة.',
    'Ten scenes to play and direct, with short interrogations, a forensics lab, field games and writing tools. The files are in Arabic.');
  $('shadow-play').href = './dispatch/?lang=' + text('ar', 'en') + '#entry-221';
  $('shadow-play').querySelector('span').textContent = text('شغّل «باب الأرشيف»', 'Play “The Archive Door”');
  $('shadow-any').querySelector('span').textContent = text('اختر لي ملفًا', 'Surprise me');
  rooms.setAttribute('aria-label', text('غرف ملفات الظل', 'Shadow file rooms'));
  rooms.replaceChildren(...order.map(index => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = index === 2 ? text('المشاهد', 'Scenes') : groups[index][text(1, 2)];
    button.setAttribute('aria-pressed', String(index === room));
    button.setAttribute('aria-controls', 'shadow-shelf');
    button.onclick = () => {
      if (room === index) return;
      room = index;
      for (const other of rooms.children) other.setAttribute('aria-pressed', String(other === button));
      button.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
      cards();
    };
    return button;
  }));
  $('file-close').querySelector('span').textContent = text('رايفن', 'RAVEN');
  $('file-notes').title = $('file-notes').ariaLabel = text('دفتر الشكوك', 'Notebook');
  fullscreen.ariaLabel = text('ملء الشاشة', 'Full screen');
  cards();
  field();
}
// The ten field games also stand with the site's own games.
function field() {
  const games = $('field-shelf');
  $('field-title').textContent = groups[3][text(1, 2)];
  games.dir = text('rtl', 'ltr');
  games.replaceChildren(...items.filter(({id}) => groupOf(id) === 3).map(({id}) => {
    const link = document.createElement('a'), tile = document.createElement('span'), art = new Image(450, 450), title = document.createElement('strong');
    link.id = 'field-game-' + id;
    link.className = 'gameIcon';
    link.href = './dispatch/?lang=' + text('ar', 'en') + '#entry-' + id;
    tile.className = 'gameArt';
    art.alt = '';
    art.loading = 'lazy';
    art.decoding = 'async';
    art.src = './dispatch/' + shadowCover(id).slice(2);
    title.textContent = shadowTitle(id, en());
    tile.append(art);
    link.append(tile, title);
    return link;
  }));
}
$('shadow-any').onclick = event => {
  const done = finished();
  const files = items.filter(({id}) => id !== 250), rest = files.filter(({id}) => !done.has(id));
  const pool = rest.length ? rest : files;
  open('entry-' + pool[Math.floor(Math.random() * pool.length)].id, event.currentTarget);
};

/* The window */
let active = '', closing = false, opener = null, cue = false, late = 0;
function theater(open) {
  document.body.classList.toggle('rvnReading', open);
  // A file can hand over to a game. That window looks after the page from there.
  if (!open && document.querySelector('#game-dialog[open]')) return;
  document.body.classList.toggle('rvnViewing', open);
  document.dispatchEvent(new CustomEvent('raven:theater', {detail:{open, dialog}}));
}
function label() {
  const [, ar, english] = names.find(([test]) => test.test(active));
  $('file-name').textContent = text(ar, english);
  if (view.firstChild) view.firstChild.title = $('file-name').textContent;
}
function open(route, from) {
  if (active) return;
  opener = from;
  cue = !!from?.matches?.('#shadow-play, .shadowItem.scene');
  // The shell stores this place, and the focused cover, with the entry Back returns to.
  if (from?.id) from.focus({preventScroll:true});
  history.pushState({fromHall:true}, '', outer(route));
  sync();
}
function leave() {
  if (!active || closing) return;
  closing = true;
  if (history.state?.fromHall) {
    history.back();
    late = setTimeout(() => { if (closing) land(); }, 1500);
  } else land();
}
// A shared link has no homepage behind it yet. Closing it arrives at the right shelf.
function land() {
  const shelfId = /^entry-2(?!00)/.test(active) ? 'shadow-files' : 'home-arcade';
  history.replaceState(null, '', '#' + shelfId);
  sync();
  $(shelfId).scrollIntoView({behavior:'instant'});
}
function sync() {
  const route = inner(location.hash);
  if (route === active) return;
  closing = false;
  clearTimeout(late);
  if (!route) {
    active = '';
    const target = opener;
    opener = null;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    view.replaceChildren();
    dialog.close();
    window.RavenArchiveAudio?.hold('open-file', false);
    theater(false);
    progress();
    if (target?.isConnected) target.focus({preventScroll:true});
    return;
  }
  const first = !active;
  active = route;
  const inside = view.firstChild?.contentWindow?.RavenInside;
  if (inside) inside.go(route);
  else {
    const frame = document.createElement('iframe');
    frame.allow = 'autoplay; fullscreen; gamepad; clipboard-write; web-share';
    frame.allowFullscreen = true;
    frame.src = './dispatch/content.html?embed=1&v=home-1&lang=' + text('ar', 'en') + '#' + route;
    frame.addEventListener('load', () => { if (frame.isConnected) frame.focus({preventScroll:true}); });
    view.replaceChildren(frame);
  }
  label();
  if (first) {
    dialog.showModal();
    theater(true);
  }
}
// The open file calls these. It moves within one history entry, so Back always comes home.
window.RavenFiles = {
  close: leave,
  plays() { const start = cue; cue = false; return start; },
  moved(route) {
    if (!active || closing || route === active || !known.test(route)) return;
    active = route;
    label();
    history.replaceState(history.state, '', outer(route));
  },
  index() {
    if (opener?.closest('#shadow-files') || !history.state?.fromHall) leave();
    else window.RavenFiles.visit(new URL('#shadow-files', location.href).href);
  },
  visit(href) {
    const url = new URL(href), page = path => path.replace(/(?:content|index)\.html$/, '');
    if (page(url.pathname) === page(location.pathname) && !url.search) url.search = location.search;
    if (!window.ravenNavigate?.(url.href)) top.location.href = url.href;
  }
};
// The library's mixtape editor and the site bridge listen first and last: a pick stays a pick,
// and the bridge leaves a link alone once it is handled here.
window.addEventListener('click', event => {
  if (event.defaultPrevented || event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const link = event.target.closest?.('a[href]');
  if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
  const url = new URL(link.href);
  const route = url.hash.slice(1) || 'desk';
  if (url.origin !== location.origin || url.pathname !== archive || !known.test(route)) return;
  event.preventDefault();
  open(route, link);
}, true);
$('file-close').onclick = leave;
$('file-notes').onclick = () => view.firstChild?.contentDocument?.getElementById('wave-float')?.click();
dialog.addEventListener('cancel', event => { event.preventDefault(); leave(); });
dialog.addEventListener('close', () => { if (active) leave(); });
fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await dialog.querySelector('.gameScreen').requestFullscreen();
  } catch { fullscreen.hidden = true; }
};
window.addEventListener('hashchange', sync);
window.addEventListener('storage', progress);
document.addEventListener('raven:language', () => queueMicrotask(translate));
document.addEventListener('DOMContentLoaded', () => { translate(); sync(); });

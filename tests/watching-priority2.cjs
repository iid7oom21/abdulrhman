// Priority 2 controller regression: production scripts, minimal DOM/media doubles.
// No browser, network, media decoding, dependency install, or production duration claims.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const root = join(__dirname, '..');
const source = name => readFileSync(join(root, 'raven/assets', name), 'utf8');
class CustomEvent extends Event {
  constructor(type, options = {}) { super(type); this.detail = options.detail; }
}
function fixture({ episode = 2, language = 'ar', data = new Map() } = {}) {
  let document;
  class Element extends EventTarget {
    constructor(tag = 'div', id = '') {
      super(); this.tagName = tag.toUpperCase(); this.id = id; this.dataset = {};
      this.style = {}; this.children = []; this.attributes = new Map(); this.hidden = false;
      this.textContent = ''; this.value = ''; this.isConnected = true;
      const classes = new Set();
      this.classList = { add: x => classes.add(x), remove: x => classes.delete(x), contains: x => classes.has(x), toggle: (x, yes) => yes ? classes.add(x) : classes.delete(x) };
    }
    append(...nodes) { nodes.forEach(node => { node.parentElement = this; this.children.push(node); }); }
    appendChild(node) { this.append(node); return node; }
    setAttribute(name, value) { this.attributes.set(name, String(value)); }
    getAttribute(name) { return this.attributes.get(name) ?? null; }
    hasAttribute(name) { return this.attributes.has(name); }
    removeAttribute(name) { this.attributes.delete(name); }
    closest(selector) { return selector === '.rvnVisualEpisode' ? this.card || null : null; }
    querySelector(selector) { return selector === '[data-visual-episode]' ? this.children[0] : null; }
    querySelectorAll() { return []; }
    getClientRects() { return this.hidden ? [] : [{}]; }
    focus() { document.activeElement = this; }
    scrollIntoView() {}
    click() { this.dispatchEvent(new Event('click')); }
  }
  const nodes = new Map();
  const add = (id, tag = 'div') => { const node = new Element(tag, id); nodes.set(id, node); return node; };
  document = new EventTarget();
  document.body = new Element('body'); document.body.setAttribute('data-screening-gallery', '');
  document.documentElement = new Element('html'); document.documentElement.lang = language;
  document.documentElement.dataset.ravenLocale = language; document.activeElement = document.body;
  document.readyState = 'loading'; document.createElement = tag => new Element(tag);
  document.getElementById = id => nodes.get(id) || null;
  const modal = add('episodeModal'), close = add('close', 'button'), dialog = add('dialog');
  const cards = [1, 2, 3].map(id => {
    const card = new Element('article'), link = new Element('a');
    link.dataset.visualEpisode = String(id); link.card = card; card.append(link); return card;
  });
  const tabs = [1, 2, 3].map(id => { const tab = new Element('button'); tab.dataset.rvnEpisode = String(id); return tab; });
  for (const id of ['rvnEpisodeStatus', 'rvnNowEpisode', 'rvnResumeNote', 'rvnPrevEpisode', 'rvnNextEpisode', 'rvnShareEpisode', 'rvnAfterCredits', 'rvnAfterTitle', 'rvnAfterNext', 'rvnAfterReplay', 'rvnAfterLater', 'rvnAfterLaterFeedback', 'rvnFilmSaveStatus', 'rvnEndNote', 'rvnEndNoteStatus', 'rvnDuration', 'rvnRetryVideo', 'rvnVideoError', 'rvnVideoLoading']) add(id);
  for (const id of ['rvnAfterCredits', 'rvnVideoError', 'rvnVideoLoading', 'rvnAfterLaterFeedback']) nodes.get(id).hidden = true;
  const errorCopy = add('errorCopy', 'span'); errorCopy.dataset.rvnV2 = 'videoError';
  const player = add('ravenEpisodePlayer', 'video');
  Object.assign(player, { paused: true, ended: false, error: null, readyState: 0, currentTime: 0, duration: 180, plays: 0, loads: 0, pauses: 0 });
  player.setAttribute('controls', ''); player.setAttribute('preload', 'none');
  Object.defineProperty(player, 'src', { get() { return this.getAttribute('src'); }, set(value) { this.setAttribute('src', value); } });
  player.src = 'https://res.cloudinary.com/du88n6b83/video/upload/v1789985712/raven17/episode-1.mp4';
  player.play = () => { player.plays++; player.paused = false; player.ended = false; player.dispatchEvent(new Event('play')); return Promise.resolve(); };
  player.pause = () => { player.pauses++; const changed = !player.paused; player.paused = true; if (changed) player.dispatchEvent(new Event('pause')); };
  player.load = () => { player.loads++; player.error = null; player.readyState = 0; player.paused = true; player.ended = false; player.currentTime = 0; player.dispatchEvent(new Event('loadstart')); };
  const aliases = { '.episodeClose': close, '.episodeDialog': dialog };
  document.querySelector = selector => selector.startsWith('#') && !selector.includes(' ') ? nodes.get(selector.slice(1)) || null : aliases[selector] || null;
  document.querySelectorAll = selector => {
    if (selector === '[data-visual-episode]') return cards.map(card => card.children[0]);
    if (selector === '[data-rvn-episode]') return tabs;
    if (selector === '[data-rvn-v2]') return [errorCopy];
    return [];
  };
  const storage = {
    mode: '',
    getItem(key) { if (this.mode === 'unreadable' && key.startsWith('raven17_watch_later_')) throw new Error('storage unavailable'); return data.get(key) ?? null; },
    setItem(key, value) { if (key.startsWith('raven17_watch_later_')) { if (this.mode === 'throw') throw new Error('storage write refused'); if (this.mode === 'silent') return; } data.set(key, String(value)); },
    removeItem(key) { if (key.startsWith('raven17_watch_later_')) { if (this.mode === 'throw') throw new Error('storage removal refused'); if (this.mode === 'silent') return; } data.delete(key); }
  };
  const location = new URL('https://raven.test/raven/episodes/' + (episode ? '?episode=' + episode : ''));
  location.assign = value => { location.href = value; };
  const window = new EventTarget(), callbacks = [], prior = [];
  const history = {
    state: null, backCalls: 0,
    replaceState(state, unused, url) { this.state = state; location.href = String(url); },
    pushState(state, unused, url) { prior.push({ href: location.href, state: this.state }); this.replaceState(state, unused, url); },
    back() { this.backCalls++; const old = prior.pop(); if (old) { this.replaceState(old.state, '', old.href); window.dispatchEvent(new Event('popstate')); } }
  };
  const RavenI18n = {
    language: () => document.documentElement.lang,
    route(path, lang) { const url = new URL(path, location); url.searchParams.set('lang', lang); return url.href; },
    subscribe(callback) { callbacks.push(callback); },
    setLanguage(lang) { document.documentElement.lang = lang; document.documentElement.dataset.ravenLocale = lang; callbacks.forEach(callback => callback(lang)); document.dispatchEvent(new CustomEvent('raven:language', { detail: { language: lang } })); }
  };
  Object.assign(window, { RavenI18n, matchMedia: () => ({ matches: true }), addEventListener: window.addEventListener.bind(window) });
  const context = vm.createContext({ window, document, location, history, localStorage: storage, navigator: {}, URL, URLSearchParams, CustomEvent, Event, console, requestAnimationFrame: callback => callback(), queueMicrotask, setTimeout, clearTimeout, getComputedStyle: () => ({ visibility: 'visible' }), matchMedia: window.matchMedia });
  for (const name of ['raven-enhancements-v1.js', 'raven-refinement-v2.js', 'raven-home-resume.js']) {
    document.currentScript = { src: 'https://raven.test/raven/assets/' + name };
    vm.runInContext(source(name), context, { filename: name });
  }
  document.dispatchEvent(new Event('DOMContentLoaded'));
  const fire = (type, values = {}) => { Object.assign(player, values); player.dispatchEvent(new Event(type)); };
  const dispatch = (type, detail) => document.dispatchEvent(new CustomEvent(type, { detail }));
  const later = id => cards[id - 1].children.at(-1).children.find(node => node.dataset.filmLater);
  const feedback = id => cards[id - 1].children.at(-1).children.at(-1);
  return { window, document, nodes, player, storage, data, location, history, cards, tabs, close, modal, later, feedback, fire, dispatch, language: RavenI18n.setLanguage, node: id => nodes.get(id) };
}
function marked(button, selected, label, name) {
  assert.equal(button.textContent, label);
  assert.equal(button.getAttribute('aria-pressed'), String(selected));
  assert.equal(button.getAttribute('aria-label'), name);
}
test('save/unsave text and accessible name agree with confirmed markers in AR/EN and after reload', () => {
  const data = new Map([['raven17_episode_1_progress', '31'], ['raven_episode_note_1', 'private note'], ['unrelated', 'keep']]);
  const f = fixture({ data });
  marked(f.later(1), false, 'للمشاهدة لاحقًا', 'الحلقة 1 — للمشاهدة لاحقًا');
  f.later(1).click(); marked(f.later(1), true, 'محفوظة للمشاهدة', 'الحلقة 1 — محفوظة للمشاهدة');
  assert.equal(data.get('raven17_watch_later_1'), '1');
  f.language('en'); marked(f.later(1), true, 'Saved to watch', 'Episode 1 — Saved to watch');
  const reload = fixture({ language: 'en', data });
  marked(reload.later(1), true, 'Saved to watch', 'Episode 1 — Saved to watch');
  reload.later(1).click(); marked(reload.later(1), false, 'Watch later', 'Episode 1 — Watch later');
  reload.language('ar'); marked(reload.later(1), false, 'للمشاهدة لاحقًا', 'الحلقة 1 — للمشاهدة لاحقًا');
  assert.equal(data.has('raven17_watch_later_1'), false);
  assert.deepEqual([...data], [['raven17_episode_1_progress', '31'], ['raven_episode_note_1', 'private note'], ['unrelated', 'keep']]);
});
test('credits and card controls share confirmed copy, restore their original unselected labels, and hide on episode 3', () => {
  const f = fixture({ episode: 1 }); const after = f.node('rvnAfterLater');
  marked(after, false, 'الحلقة 2 للمشاهدة لاحقًا', 'الحلقة 2 للمشاهدة لاحقًا');
  after.click(); marked(after, true, 'الحلقة 2 — محفوظة للمشاهدة', 'الحلقة 2 — محفوظة للمشاهدة');
  marked(f.later(2), true, 'محفوظة للمشاهدة', 'الحلقة 2 — محفوظة للمشاهدة');
  f.language('en'); marked(after, true, 'Episode 2 — Saved to watch', 'Episode 2 — Saved to watch');
  after.click(); marked(after, false, 'Watch episode 2 later', 'Watch episode 2 later');
  assert.equal(f.player.plays, 0); assert.equal(f.location.searchParams.get('episode'), '1');
  f.window.ravenSelectEpisode(3, false); assert.equal(after.hidden, true);
});
test('silent and throwing writes/removals retain truthful visible text; unreadable storage makes no state claim', () => {
  for (const mode of ['silent', 'throw']) {
    const f = fixture(); f.storage.mode = mode;
    f.later(1).click(); marked(f.later(1), false, 'للمشاهدة لاحقًا', 'الحلقة 1 — للمشاهدة لاحقًا');
    assert.equal(f.feedback(1).hidden, false);
    f.data.set('raven17_watch_later_1', '1'); f.later(1).click();
    marked(f.later(1), true, 'محفوظة للمشاهدة', 'الحلقة 1 — محفوظة للمشاهدة');
    assert.equal(f.feedback(1).hidden, false); f.language('en'); assert.match(f.feedback(1).textContent, /Could not confirm/);
    f.storage.mode = 'unreadable'; f.later(1).click();
    assert.equal(f.later(1).getAttribute('aria-pressed'), null); assert.equal(f.later(1).textContent, 'Watch later');
    assert.equal(f.feedback(1).hidden, false);
    f.storage.mode = ''; f.later(1).click(); assert.equal(f.feedback(1).hidden, true);
    marked(f.later(1), false, 'Watch later', 'Episode 1 — Watch later');
  }
});
test('cross-tab marker updates repaint localized text without playback', () => {
  const f = fixture({ language: 'en' }); f.data.set('raven17_watch_later_2', '1');
  const event = new Event('storage'); event.key = 'raven17_watch_later_2'; f.window.dispatchEvent(event);
  marked(f.later(2), true, 'Saved to watch', 'Episode 2 — Saved to watch');
  assert.equal(f.player.plays, 0);
});
test('direct episode 2 is visibly identified, localized, native-controlled and paused; direct close removes only episode', () => {
  const f = fixture();
  assert.equal(f.node('rvnNowEpisode').textContent, 'RAVEN 17 — الحلقة 2');
  assert.equal(f.player.getAttribute('aria-label'), 'RAVEN 17 — الحلقة 2');
  assert.match(f.player.src, /v1789985735\/raven17\/episode-2\.mp4$/);
  assert.equal(f.player.hasAttribute('controls'), true); assert.equal(f.player.paused, true); assert.equal(f.player.plays, 0);
  f.language('en'); assert.equal(f.node('rvnNowEpisode').textContent, 'RAVEN 17 — Episode 2');
  assert.equal(f.player.getAttribute('aria-label'), 'RAVEN 17 — Episode 2');
  f.close.click(); assert.equal(f.modal.classList.contains('open'), false);
  assert.equal(f.location.searchParams.has('episode'), false); assert.equal(f.history.backCalls, 0);
});
test('opening from gallery then closing retains back navigation and adds no autoplay', () => {
  const f = fixture({ episode: null }); f.window.openEpisodes(null, 2);
  assert.equal(f.history.state.rvnTheaterEntry, true); assert.equal(f.modal.classList.contains('open'), true);
  f.close.click(); assert.equal(f.history.backCalls, 1); assert.equal(f.location.searchParams.has('episode'), false);
  assert.equal(f.player.plays, 0);
});
test('episode 1 completion waits for next choice; selection moves to original episode 2 with isolated notes/progress', () => {
  const f = fixture({ episode: 1, data: new Map([['raven17_episode_1_progress', '31'], ['raven17_episode_2_progress', '42'], ['raven_episode_note_1', 'first'], ['raven_episode_note_2', 'second']]) });
  f.fire('ended', { readyState: 4, ended: true, currentTime: 180, paused: true });
  assert.equal(f.node('rvnAfterCredits').hidden, false); assert.equal(f.player.plays, 0);
  assert.equal(f.data.has('raven17_episode_1_progress'), false);
  assert.equal(f.data.get('raven17_episode_2_progress'), '42');
  f.node('rvnAfterNext').click(); assert.match(f.player.src, /episode-2\.mp4$/);
  assert.equal(f.player.plays, 1); assert.equal(f.location.searchParams.get('episode'), '2');
  assert.equal(f.node('rvnEndNote').value, 'second'); assert.equal(f.data.get('raven_episode_note_1'), 'first');
});
test('slow loading and buffering are localized waiting statuses, never retry errors, and events do not start/reload video', () => {
  const f = fixture(); const loading = f.node('rvnVideoLoading'), error = f.node('rvnVideoError');
  f.fire('loadstart'); assert.equal(loading.hidden, true, 'paused preload is not reported as active waiting');
  f.fire('play', { paused: false }); assert.equal(loading.hidden, false); assert.match(loading.textContent, /جارٍ تحميل الفيديو/);
  const calls = [f.player.plays, f.player.loads];
  for (const type of ['waiting', 'stalled']) { f.fire(type); assert.equal(error.hidden, true); assert.equal(loading.hidden, false); }
  f.language('en'); assert.match(loading.textContent, /Loading video.*slow connection/);
  f.fire('loadedmetadata', { readyState: 1 }); assert.equal(loading.hidden, false);
  f.fire('canplay', { readyState: 3 }); assert.equal(loading.hidden, true);
  f.fire('waiting', { readyState: 2, currentTime: 17 }); assert.equal(loading.hidden, false); assert.match(loading.textContent, /Buffering video/);
  f.language('ar'); assert.match(loading.textContent, /تحميل المزيد/);
  f.fire('playing', { readyState: 4 }); assert.equal(loading.hidden, true);
  assert.equal(error.hidden, true); assert.deepEqual([f.player.plays, f.player.loads], calls);
});
test('real error alone exposes existing retry; manual recovery retains source and saved position', async () => {
  const f = fixture({ data: new Map([['raven17_episode_2_progress', '42'], ['raven_episode_note_2', 'keep']]) });
  const loading = f.node('rvnVideoLoading'), error = f.node('rvnVideoError');
  f.fire('play', { paused: false }); f.fire('error', { error: { code: 2 } });
  assert.equal(error.hidden, false); assert.equal(loading.hidden, true);
  f.language('en'); assert.match(f.node('errorCopy').textContent, /could not load/);
  f.fire('stalled'); assert.equal(error.hidden, false); assert.equal(loading.hidden, true);
  const src = f.player.src, calls = [f.player.loads, f.player.plays];
  f.node('rvnRetryVideo').click(); await Promise.resolve();
  assert.equal(f.player.src, src); assert.equal(f.player.loads, calls[0] + 1); assert.equal(f.player.plays, calls[1] + 1);
  assert.equal(error.hidden, true); assert.equal(loading.hidden, false);
  f.fire('loadedmetadata', { readyState: 1 }); assert.equal(f.player.currentTime, 42);
  assert.equal(f.node('rvnEndNote').value, 'keep'); f.fire('loadeddata', { readyState: 2 }); assert.equal(loading.hidden, true);
});
test('blocked/aborted play rejection and stale media events do not masquerade as a failed video', async () => {
  const f = fixture();
  for (const name of ['NotAllowedError', 'AbortError']) {
    f.window.ravenRetryEpisode = () => Promise.reject(Object.assign(new Error('fixture rejection'), { name }));
    f.node('rvnRetryVideo').click(); await Promise.resolve(); await Promise.resolve();
    assert.equal(f.node('rvnVideoError').hidden, true);
  }
  f.fire('error', { error: null }); assert.equal(f.node('rvnVideoError').hidden, true);
  f.fire('waiting', { paused: false, readyState: 1 }); assert.equal(f.node('rvnVideoLoading').hidden, false);
  f.fire('pause', { paused: true }); assert.equal(f.node('rvnVideoLoading').hidden, true);
  f.fire('stalled'); assert.equal(f.node('rvnVideoLoading').hidden, true);
  f.fire('waiting', { paused: false }); f.window.ravenSelectEpisode(3, false);
  assert.equal(f.node('rvnVideoLoading').hidden, true); assert.equal(f.node('rvnVideoError').hidden, true);
  assert.equal(f.player.plays, 0);
});

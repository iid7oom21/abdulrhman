import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import {
  LIMITS, VisitorError, language, validateConfig, statusEndpoint, publicPath,
  buildPayload, requestJSON, availableStatus, readReply, hasParentWidget, mountWidget,
} from '../raven/assistant/widget.js';

const source = readFileSync(new URL('../raven/assistant/widget.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../raven/assistant/widget.css', import.meta.url), 'utf8');
const config = JSON.parse(readFileSync(new URL('../raven/assistant/config.json', import.meta.url), 'utf8'));
const base = 'https://iid7oom21.github.io/abdulrhman/';
const endpoint = 'https://visitor.example/api/visitor/chat';
const code = expected => error => error instanceof VisitorError && error.code === expected && !error.message.includes('secret');
const json = (value, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

// These are Node-only source/pure/network tests, not browser acceptance or screenshots.
test('shipped verified HTTPS config derives status; empty config still supports honest disabling', () => {
  assert.deepEqual(config, { schemaVersion: 1, endpoint: 'https://raven-visitor-assistant.onrender.com/api/visitor/chat' });
  assert.deepEqual(validateConfig(config), config);
  assert.deepEqual(validateConfig({schemaVersion:1,endpoint:''}), {schemaVersion:1,endpoint:''});
  assert.equal(statusEndpoint(''), '');
  assert.equal(statusEndpoint(endpoint), 'https://visitor.example/api/visitor/status');
  assert.equal(statusEndpoint('https://visitor.example/prefix/api/visitor/chat'), 'https://visitor.example/prefix/api/visitor/status');
});

test('invalid schemas, insecure and credential-bearing endpoints are rejected', () => {
  for (const value of [null, [], {}, { schemaVersion: 2, endpoint: '' }, { schemaVersion: 1, endpoint: 4 },
    { schemaVersion: 1, endpoint: '', key: 'secret' },
    ...['/api/visitor/chat', 'http://visitor.example/api/visitor/chat', 'https://u:p@visitor.example/api/visitor/chat',
      endpoint + '?secret=x', endpoint + '#token', endpoint + '/', ' ' + endpoint, 'https://visitor.example/api/visitor/%63hat',
      'https://visitor.example/api/visitor/case'].map(endpoint => ({ schemaVersion: 1, endpoint }))]) {
    assert.throws(() => validateConfig(value), code('config'));
  }
});

test('language normalizes English variants and otherwise defaults to Arabic', () => {
  for (const lang of ['en', 'EN', 'en-US']) assert.equal(language(lang), 'en');
  for (const lang of ['ar', 'ar-SA', '', null, 'english', 'fr']) assert.equal(language(lang), 'ar');
});

test('public context strips queries and fragments, preserving only known page paths', () => {
  const cases = [
    ['raven/content.html?session=secret&lang=en#private-note', '/abdulrhman/raven/'],
    ['raven/episodes/index.html?episode=2&token=secret', '/abdulrhman/raven/episodes/'],
    ['raven/deleted-name/play/content.html?session=secret#scene', '/abdulrhman/raven/deleted-name/play/'],
    ['raven/late-night/floor-13.html?progress=secret#answer', '/abdulrhman/raven/late-night/floor-13.html'],
    ['raven/late-night/my-notebook.html?note=secret', '/abdulrhman/raven/late-night/'],
    ['studio/visual-lab/index.html?draft=secret', '/abdulrhman/studio/'],
    ['raven/after-show-25/01-last-send.html?choice=secret', '/abdulrhman/raven/after-show-25/01-last-send.html'],
    ['https://foreign.example/raven/', '/abdulrhman/raven/'],
    ['javascript:alert(1)', '/abdulrhman/raven/'],
    ['/private/pack.json?secret=1', '/abdulrhman/raven/'],
    ['raven/assets/private.json', '/abdulrhman/raven/'],
    ['raven/deleted-name/play/session-123/', '/abdulrhman/raven/'],
    ['raven/terminal-preview/case-017/', '/abdulrhman/raven/'],
    ['raven/late-night/%6dy-notebook.html', '/abdulrhman/raven/'],
  ];
  for (const [path, expected] of cases) {
    assert.equal(publicPath(new URL(path, base).href, base), expected, path);
  }
});

test('payload is exact and bounded, only successful text pairs enter recent history', () => {
  const history = Array.from({ length: 12 }, (_, index) => ({
    role: index % 2 ? 'assistant' : 'user', text: String(index), lang: 'ar', privateMetadata: 'not sent',
  }));
  const result = buildPayload('  مرحبًا  ', history, 'en-US', base + 'raven/late-night/floor-13.html?secret=1', base);
  assert.deepEqual(Object.keys(result), ['message', 'history', 'lang', 'page']);
  assert.equal(result.message, 'مرحبًا');
  assert.equal(result.lang, 'en');
  assert.equal(result.page, '/abdulrhman/raven/late-night/floor-13.html');
  assert.equal(result.history.length, LIMITS.history);
  assert.deepEqual(result.history[0], { role: 'user', text: '4' });
  result.history[0].text = 'mutated';
  assert.equal(history[4].text, '4', 'Payload does not mutate in-memory conversation');
  assert.equal(buildPayload('a'.repeat(1200), [], 'ar', base, base).message.length, 1200);
  for (const message of ['', '   ', 'a'.repeat(1201), null]) assert.throws(() => buildPayload(message, [], 'ar', base, base), code('input'));
  for (const entries of [null, [{ role: 'user', text: 'a' }], [{ role: 'assistant', text: 'a' }, { role: 'user', text: 'b' }],
    [{ role: 'user', text: 'a' }, { role: 'assistant', text: '<x>'.repeat(2000) }],
    [{ role: 'user', text: '' }, { role: 'assistant', text: 'b' }]]) {
    assert.throws(() => buildPayload('hello', entries, 'ar', base, base), code('history'));
  }
});

test('status honors explicit disabled/unavailable flags; replies are text only and bounded', () => {
  for (const value of [{ enabled: true }, { enabled: true, available: true }, { available: true }]) assert.equal(availableStatus(value), true);
  for (const value of [null, [], {}, { enabled: false, available: true }, { enabled: true, available: false }, { ok: false, enabled: true }]) {
    assert.equal(availableStatus(value), false);
  }
  assert.equal(readReply({ reply: '  <script>alert(1)</script> https://example.com  ' }), '<script>alert(1)</script> https://example.com');
  assert.equal(readReply({ text: 'Current backend reply' }), 'Current backend reply');
  assert.equal(readReply({ reply: 'ع'.repeat(LIMITS.reply) }).length, LIMITS.reply);
  for (const value of [{ reply: '' }, { reply: ' ' }, { reply: 7 }, { reply: 'a'.repeat(LIMITS.reply + 1) },
    { text: '\u0000unsafe' }, { reply: '\ud800' }, { ok: false, reply: 'secret' }]) {
    assert.throws(() => readReply(value), code('response'));
  }
});

test('real fetch contract uses POST JSON, no credentials or query-bearing referrer', async () => {
  let call;
  const payload = buildPayload('hello', [], 'en', base + 'raven/?secret=1', base);
  const result = await requestJSON(endpoint, { method: 'POST', body: payload, fetchImpl: async (url, options) => {
    call = { url, options };
    return json({ reply: 'Hello' });
  } });
  assert.deepEqual(result, { reply: 'Hello' });
  assert.equal(call.url, endpoint);
  assert.equal(call.options.method, 'POST');
  assert.deepEqual(JSON.parse(call.options.body), payload);
  assert.equal(call.options.credentials, 'omit');
  assert.equal(call.options.referrerPolicy, 'no-referrer');
  assert.equal(call.options.cache, 'no-store');
  assert.equal(call.options.redirect, 'error');
  assert.equal(call.options.headers['Content-Type'], 'application/json');
  assert.ok(call.options.signal instanceof AbortSignal);
});

test('real loopback HTTP transport sends exact status/chat requests without referrer', async () => {
  const requests = [];
  const server = createServer(async (request, response) => {
    let body = '';
    for await (const chunk of request) body += chunk;
    requests.push({ method: request.method, path: request.url, body, referrer: request.headers.referer });
    response.setHeader('content-type', 'application/json');
    response.end(JSON.stringify(request.url.endsWith('/status') ? { enabled: true } : { reply: 'Local fixture reply' }));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const origin = `http://127.0.0.1:${server.address().port}`;
    assert.equal(availableStatus(await requestJSON(origin + '/api/visitor/status')), true);
    const payload = buildPayload('أخبرني عن RAVEN', [], 'ar', base + 'raven/?token=secret', base);
    assert.equal(readReply(await requestJSON(origin + '/api/visitor/chat', { method: 'POST', body: payload })), 'Local fixture reply');
    assert.equal(requests[0].method, 'GET');
    assert.equal(requests[0].body, '');
    assert.equal(requests[1].method, 'POST');
    assert.equal(requests[1].path, '/api/visitor/chat');
    assert.deepEqual(JSON.parse(requests[1].body), payload);
    assert.ok(requests.every(request => request.referrer === undefined));
    assert.ok(!requests[1].body.includes('secret'));
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});

test('GET status has no body, and unsuccessful responses never expose backend error text', async () => {
  await requestJSON(statusEndpoint(endpoint), { fetchImpl: async (_, options) => {
    assert.equal(options.method, 'GET');
    assert.ok(!Object.hasOwn(options, 'body'));
    return json({ enabled: true });
  } });
  for (const [status, expected] of [[429, 'rate-limit'], [403, 'unavailable'], [404, 'unavailable'], [503, 'unavailable'],
    [408, 'timeout'], [504, 'timeout'], [500, 'network']]) {
    await assert.rejects(requestJSON(endpoint, { fetchImpl: async () => json({ secret: 'provider key' }, status) }), code(expected));
  }
  await assert.rejects(requestJSON(endpoint, { fetchImpl: async () => { throw new Error('secret API key'); } }), code('network'));
});

test('rejects HTML, malformed JSON and oversized declared or streamed replies', async () => {
  for (const response of [new Response('<html>not JSON</html>'),
    new Response('{broken', { headers: { 'content-type': 'application/json' } }),
    new Response('{}', { headers: { 'content-type': 'application/json', 'content-length': '65537' } }),
    json({ reply: 'x'.repeat(70000) })]) {
    await assert.rejects(requestJSON(endpoint, { fetchImpl: async () => response }), code('response'));
  }
});

test('25s default, bounded timeout even when fetch ignores cancellation, and manual abort', async () => {
  assert.equal(LIMITS.timeout, 25000);
  let requestSignal;
  await assert.rejects(requestJSON(endpoint, { timeout: 10, fetchImpl: (_, options) => {
    requestSignal = options.signal;
    return new Promise(() => {});
  } }), code('timeout'));
  assert.equal(requestSignal.aborted, true);
  const controller = new AbortController();
  const request = requestJSON(endpoint, { signal: controller.signal, fetchImpl: () => new Promise(() => {}) });
  controller.abort();
  await assert.rejects(request, code('cancelled'));
  let called = false;
  await assert.rejects(requestJSON(endpoint, { signal: controller.signal, fetchImpl: () => { called = true; } }), code('cancelled'));
  assert.equal(called, false);
});

test('same-origin ancestors suppress duplicates, including earlier parent script and host', () => {
  const top = { location: { origin: 'https://site.example' } };
  top.parent = top;
  top.document = { querySelector: () => null, querySelectorAll: () => [], baseURI: 'https://site.example/raven/' };
  const child = { location: top.location, parent: top };
  assert.equal(hasParentWidget(top), false);
  assert.equal(hasParentWidget(child), false);
  top.RavenSite = {};
  assert.equal(hasParentWidget(child), true);
  delete top.RavenSite;
  top.document.querySelector = () => ({});
  assert.equal(hasParentWidget(child), true);
  top.document.querySelector = () => null;
  top.document.querySelectorAll = () => [{ src: 'https://site.example/raven/assistant/widget.js?v=2' }];
  assert.equal(hasParentWidget(child), true);
  const foreign = { location: { origin: 'https://foreign.example' } };
  foreign.parent = foreign;
  assert.equal(hasParentWidget({ location: top.location, parent: foreign }), false);
  const blocked = { location: top.location };
  Object.defineProperty(blocked, 'parent', { get() { throw new Error('SecurityError'); } });
  assert.equal(hasParentWidget(blocked), false);
});

test('scoped assets exist, source has native modal, text-only rendering, labels, and cleanup', () => {
  assert.match(source, /new URL\('\.\/widget\.css', import\.meta\.url\)/);
  assert.match(source, /new URL\('\.\/config\.json', import\.meta\.url\)/);
  for (const asset of ['../raven/assets/favicon.svg', '../raven/terminal-preview/assets/ibm-plex-arabic.woff2']) {
    assert.ok(existsSync(new URL(asset, import.meta.url)), asset);
  }
  assert.doesNotMatch(source, /\b(?:localStorage|sessionStorage|indexedDB|navigator\.sendBeacon|innerHTML|outerHTML|insertAdjacentHTML|eval)\b/);
  assert.doesNotMatch(source, /generativelanguage\.googleapis|GEMINI_API_KEY|\/api\/(?:case|dialogue)|savePiece|\.snapshot\(/);
  assert.match(source, /node\('dialog'/);
  assert.match(source, /dialog\.showModal\(\)/);
  assert.match(source, /'cancel', event => \{ event\.preventDefault\(\); closeDialog\(\)/);
  assert.match(source, /returnFocus\?\.isConnected/);
  assert.match(source, /attributeFilter: \['lang'\]/);
  assert.match(source, /role', 'alert'/);
  assert.match(source, /htmlFor = 'raven-visitor-question'/);
  assert.match(source, /controller\.abort\(\)/);
  assert.match(source, /observer\.disconnect\(\)/);
  assert.ok(source.indexOf('doc.body.append(root)') < source.indexOf('async function checkAvailability'));
  assert.match(css, /\[data-raven-visitor-widget\] \.rvw-dialog::backdrop/);
  assert.match(css, /min-height: 44px/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /forced-colors/);
  assert.match(css, /100dvh/);
  assert.doesNotMatch(css, /(?:^|\n)(?:body|html|:root|button|textarea|dialog)\s*[{,]/);
});

// Small hand-written DOM doubles allow lifecycle logic to run in Node. They do
// not model browser layout, native dialog focus trapping, or screen readers.
class ElementDouble extends EventTarget {
  constructor(tag, doc) {
    super(); this.tag = tag; this.ownerDocument = doc; this.children = []; this.attrs = {};
    this.className = ''; this.textContent = ''; this.value = ''; this.hidden = false; this.disabled = false;
    this.open = false; this.isConnected = true; this.scrollTop = 0; this.scrollHeight = 100; this.clientHeight = 100;
  }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(key, value) { this.attrs[key] = value; }
  remove() { this.isConnected = false; }
  focus() { this.ownerDocument.activeElement = this; }
  showModal() { this.open = true; }
  close() { this.open = false; this.dispatchEvent(new Event('close')); }
  getBoundingClientRect() { return { left: 0, top: 0, right: 500, bottom: 500 }; }
}
function fakeView() {
  const view = new EventTarget();
  view.location = { origin: 'https://site.example', href: 'https://site.example/raven/?session=secret' };
  view.parent = view;
  const doc = {
    activeElement: null,
    documentElement: { lang: 'ar' },
    createElement: tag => new ElementDouble(tag, doc),
    querySelector: () => null,
  };
  doc.body = new ElementDouble('body', doc);
  doc.head = new ElementDouble('head', doc);
  doc.activeElement = doc.body;
  view.document = doc;
  view.MutationObserver = class {
    constructor(fn) { view.changeLanguage = fn; }
    observe() {}
    disconnect() { view.observerDisconnected = true; }
  };
  return view;
}
function byClass(root, name) {
  if (root.className.split(' ').includes(name)) return root;
  for (const child of root.children) { const found = byClass(child, name); if (found) return found; }
  return null;
}
const tick = () => new Promise(resolve => setTimeout(resolve, 0));
async function flush() { for (let i = 0; i < 8; i++) await tick(); }

test('Node lifecycle: empty config disables sending, mounts immediately, and translates', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async url => { calls.push(url); return json({schemaVersion:1,endpoint:''}); };
  const view = fakeView();
  let mounted;
  try {
    mounted = mountWidget(view);
    assert.ok(mounted.root.attrs['data-raven-visitor-widget'] === '');
    assert.equal(calls.length, 0, 'No config or backend request before opening');
    assert.equal(view.document.body.children[0], mounted.root, 'Root mounted synchronously');
    const launcher = byClass(mounted.root, 'rvw-launcher');
    const dialog = byClass(mounted.root, 'rvw-dialog');
    launcher.focus();
    launcher.dispatchEvent(new Event('click'));
    await flush();
    assert.equal(calls.length, 1, 'Only config GET; no backend call for empty endpoint');
    assert.equal(byClass(mounted.root, 'rvw-input').disabled, true);
    assert.equal(byClass(mounted.root, 'rvw-send').disabled, true);
    assert.match(byClass(mounted.root, 'rvw-status').textContent, /لم يُضبط عنوان الخادم/);
    view.document.documentElement.lang = 'en-US';
    view.changeLanguage();
    assert.equal(mounted.root.dir, 'ltr');
    assert.equal(byClass(mounted.root, 'rvw-title').textContent, 'Ask the archive');
    assert.match(byClass(mounted.root, 'rvw-status').textContent, /no server address/);
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    assert.equal(dialog.open, false);
    assert.equal(view.document.activeElement, launcher);
  } finally {
    mounted?.destroy();
    globalThis.fetch = originalFetch;
  }
  assert.equal(view.observerDisconnected, true);
  assert.equal(mounted.root.isConnected, false);
});

test('Node lifecycle: successful request, safe text, cancel, no stale reply, explicit retry and clear', async () => {
  const originalFetch = globalThis.fetch;
  const view = fakeView();
  const posts = [];
  let release;
  let mounted;
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/config.json')) return json({ schemaVersion: 1, endpoint });
    if (url.endsWith('/status')) return json({ enabled: true });
    posts.push(JSON.parse(options.body));
    if (posts.length === 1) return json({ reply: '<img src=x onerror=alert(1)>' });
    if (posts.length === 2) return new Promise(resolve => { release = resolve; });
    return json({ reply: 'Retry reply' });
  };
  try {
    mounted = mountWidget(view);
    const find = name => byClass(mounted.root, name);
    const launcher = find('rvw-launcher');
    launcher.focus(); launcher.dispatchEvent(new Event('click'));
    await flush();
    const input = find('rvw-input');
    const form = find('rvw-form');
    input.value = 'First question'; input.dispatchEvent(new Event('input'));
    input.focus(); form.dispatchEvent(new Event('submit', { cancelable: true }));
    await flush();
    assert.equal(posts.length, 1);
    assert.deepEqual(posts[0].history, []);
    assert.deepEqual(Object.keys(posts[0]), ['message', 'history', 'lang', 'page']);
    assert.ok(!JSON.stringify(posts[0]).includes('secret'));
    assert.equal(find('rvw-assistant').children[1].textContent, '<img src=x onerror=alert(1)>');
    assert.equal(input.value, '');
    input.value = 'Second question'; input.dispatchEvent(new Event('input'));
    input.focus(); form.dispatchEvent(new Event('submit', { cancelable: true }));
    await flush();
    assert.equal(find('rvw-send').disabled, true);
    assert.equal(find('rvw-clear').disabled, true);
    assert.equal(input.readOnly, true);
    find('rvw-close').dispatchEvent(new Event('click'));
    assert.equal(find('rvw-dialog').open, false);
    assert.equal(input.value, 'Second question');
    release(json({ reply: 'Stale reply must not appear' }));
    await flush();
    launcher.dispatchEvent(new Event('click'));
    await flush();
    assert.equal(posts.length, 2, 'Reopening never automatically resubmits');
    view.document.documentElement.lang = 'en'; view.changeLanguage();
    find('rvw-retry').dispatchEvent(new Event('click'));
    await flush();
    assert.equal(posts.length, 3);
    assert.equal(posts[2].lang, 'en');
    assert.equal(posts[2].history.length, 2, 'Failed attempt never enters history');
    assert.equal(posts[2].message, 'Second question');
    const text = JSON.stringify(find('rvw-transcript').children.map(entry => entry.children.map(child => child.textContent)));
    assert.ok(!text.includes('Stale reply'));
    assert.ok(text.includes('Retry reply'));
    find('rvw-clear').dispatchEvent(new Event('click'));
    assert.equal(find('rvw-confirm').hidden, false);
    assert.equal(find('rvw-send').disabled, true);
    find('rvw-confirm-yes').dispatchEvent(new Event('click'));
    assert.equal(find('rvw-transcript').children.length, 1);
    assert.match(find('rvw-empty').textContent, /No conversation yet/);
  } finally {
    mounted?.destroy();
    globalThis.fetch = originalFetch;
  }
});

test('Node lifecycle: unavailable status recovers and malformed replies remain retryable', async () => {
  const originalFetch = globalThis.fetch;
  let statusChecks = 0;
  let chats = 0;
  const view = fakeView();
  let mounted;
  globalThis.fetch = async url => {
    if (url.endsWith('/config.json')) return json({ schemaVersion: 1, endpoint });
    if (url.endsWith('/status')) return json({ enabled: ++statusChecks > 1 });
    if (++chats === 1) return json({ reply: { unsafe: 'not text' } });
    return json({ reply: 'Recovered answer' });
  };
  try {
    mounted = mountWidget(view);
    const find = name => byClass(mounted.root, name);
    find('rvw-launcher').dispatchEvent(new Event('click'));
    await flush();
    assert.equal(find('rvw-input').disabled, true);
    find('rvw-retry').dispatchEvent(new Event('click'));
    await flush();
    assert.equal(find('rvw-input').disabled, false);
    const input = find('rvw-input');
    input.value = 'Retry this question'; input.dispatchEvent(new Event('input'));
    find('rvw-form').dispatchEvent(new Event('submit', { cancelable: true }));
    await flush();
    assert.equal(input.value, 'Retry this question');
    assert.equal(find('rvw-error').hidden, false);
    assert.equal(find('rvw-retry').hidden, false);
    assert.equal(find('rvw-assistant'), null, 'Malformed response is not presented as an answer');
    find('rvw-retry').dispatchEvent(new Event('click'));
    await flush();
    assert.equal(chats, 2);
    assert.equal(find('rvw-error').hidden, true);
    assert.equal(find('rvw-assistant').children[1].textContent, 'Recovered answer');
  } finally {
    mounted?.destroy(); globalThis.fetch = originalFetch;
  }
});

test('Node lifecycle: 12-turn cap, recent 8-message history, and reset restores composer', async () => {
  const originalFetch = globalThis.fetch;
  const posts = [];
  const view = fakeView();
  let mounted;
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/config.json')) return json({ schemaVersion: 1, endpoint });
    if (url.endsWith('/status')) return json({ enabled: true });
    posts.push(JSON.parse(options.body));
    return json({ reply: 'Answer ' + posts.length });
  };
  try {
    mounted = mountWidget(view);
    const find = name => byClass(mounted.root, name);
    find('rvw-launcher').dispatchEvent(new Event('click'));
    await flush();
    for (let turn = 1; turn <= 12; turn++) {
      find('rvw-input').value = 'Question ' + turn;
      find('rvw-input').dispatchEvent(new Event('input'));
      find('rvw-form').dispatchEvent(new Event('submit', { cancelable: true }));
      await flush();
    }
    assert.equal(posts.length, 12);
    assert.equal(posts[11].history.length, 8);
    assert.equal(posts[11].history[0].text, 'Question 8');
    assert.equal(find('rvw-input').disabled, true);
    assert.equal(find('rvw-send').disabled, true);
    assert.equal(find('rvw-transcript').children.length, 24);
    find('rvw-form').dispatchEvent(new Event('submit', { cancelable: true }));
    await flush();
    assert.equal(posts.length, 12, 'No request after turn limit');
    find('rvw-clear').dispatchEvent(new Event('click'));
    find('rvw-confirm-yes').dispatchEvent(new Event('click'));
    assert.equal(find('rvw-input').disabled, false);
    find('rvw-input').value = 'New conversation'; find('rvw-input').dispatchEvent(new Event('input'));
    find('rvw-form').dispatchEvent(new Event('submit', { cancelable: true }));
    await flush();
    assert.deepEqual(posts[12].history, []);
  } finally {
    mounted?.destroy(); globalThis.fetch = originalFetch;
  }
});

test('Node lifecycle: cancel stays open; bfcache hides/aborts and nonpersisted pagehide disposes', async () => {
  const originalFetch = globalThis.fetch;
  const view = fakeView();
  let signal;
  let mounted;
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/config.json')) return json({ schemaVersion: 1, endpoint });
    if (url.endsWith('/status')) return json({ enabled: true });
    signal = options.signal;
    return new Promise(() => {});
  };
  try {
    mounted = mountWidget(view);
    const find = name => byClass(mounted.root, name);
    find('rvw-launcher').dispatchEvent(new Event('click'));
    await flush();
    find('rvw-input').value = 'Keep this draft'; find('rvw-input').dispatchEvent(new Event('input'));
    find('rvw-form').dispatchEvent(new Event('submit', { cancelable: true }));
    await flush();
    find('rvw-cancel').dispatchEvent(new Event('click'));
    await flush();
    assert.equal(signal.aborted, true);
    assert.equal(find('rvw-dialog').open, true);
    assert.equal(find('rvw-input').value, 'Keep this draft');
    assert.equal(find('rvw-retry').hidden, false);
    find('rvw-retry').dispatchEvent(new Event('click'));
    await flush();
    const cacheEvent = new Event('pagehide');
    Object.defineProperty(cacheEvent, 'persisted', { value: true });
    view.dispatchEvent(cacheEvent);
    await flush();
    assert.equal(signal.aborted, true);
    assert.equal(find('rvw-dialog').open, false);
    assert.equal(mounted.root.isConnected, true, 'Cached page retains only its in-memory draft');
    assert.equal(find('rvw-input').value, 'Keep this draft');
    view.dispatchEvent(new Event('pagehide'));
    assert.equal(view.observerDisconnected, true);
    assert.equal(mounted.root.isConnected, false);
    assert.equal(find('rvw-input').value, '', 'Final disposal drops draft');
  } finally {
    mounted?.destroy(); globalThis.fetch = originalFetch;
  }
});

test('backend-compatible history character budget keeps whole safe pairs', () => {
  const history = Array.from({ length: 8 }, (_, index) => ({
    role: index % 2 ? 'assistant' : 'user', text: String(index).repeat(index % 2 ? LIMITS.reply : LIMITS.prompt),
  }));
  const payload = buildPayload('hello', history, 'en', base + 'raven/', base);
  assert.equal(payload.history.length, 4);
  assert.equal(payload.history[0].role, 'user');
  assert.equal(payload.history[0].text[0], '4');
  assert.ok(payload.history.reduce((sum, entry) => sum + entry.text.length, 0) <= LIMITS.historyChars);
  for (const message of ['a\u0000b', '\ud800', '\udc00']) {
    assert.throws(() => buildPayload(message, [], 'ar', base, base), code('input'));
  }
  assert.equal(buildPayload('Emoji is safe: 😀\nSecond line', [], 'en', base, base).message, 'Emoji is safe: 😀\nSecond line');
});

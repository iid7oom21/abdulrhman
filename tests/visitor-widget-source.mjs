import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { webcrypto } from 'node:crypto';
import {
  LIMITS, VisitorError, language, validateConfig, statusEndpoint, publicPath,
  buildPayload, requestJSON, requestWithRetry, availableStatus, readReply, hasParentWidget, mountWidget,
  createRequestKey, createVisitorQuota, QUOTA_STORAGE_KEY,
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
    requests.push({ method: request.method, path: request.url, body, referrer: request.headers.referer,
      requestKey: request.headers['idempotency-key'] });
    response.setHeader('content-type', 'application/json');
    response.end(JSON.stringify(request.url.endsWith('/status') ? { enabled: true } : { reply: 'Local fixture reply' }));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const origin = `http://127.0.0.1:${server.address().port}`;
    assert.equal(availableStatus(await requestJSON(origin + '/api/visitor/status')), true);
    const payload = buildPayload('أخبرني عن RAVEN', [], 'ar', base + 'raven/?token=secret', base);
    assert.equal(readReply(await requestJSON(origin + '/api/visitor/chat', {
      method: 'POST', body: payload, requestKey: 'loopback_request_key_123',
    })), 'Local fixture reply');
    assert.equal(requests[0].method, 'GET');
    assert.equal(requests[0].body, '');
    assert.equal(requests[1].method, 'POST');
    assert.equal(requests[1].path, '/api/visitor/chat');
    assert.deepEqual(JSON.parse(requests[1].body), payload);
    assert.equal(requests[0].requestKey, undefined);
    assert.equal(requests[1].requestKey, 'loopback_request_key_123');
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
  for (const [status, expected] of [[429, 'rate-limit'], [401, 'unavailable'], [403, 'unavailable'], [404, 'unavailable'],
    [502, 'busy'], [503, 'busy'],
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

test('45s per-attempt default, bounded timeout even when fetch ignores cancellation, and manual abort', async () => {
  assert.equal(LIMITS.timeout, 45000);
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

test('scoped assets exist, source has a non-modal guide, text-only rendering, labels, and cleanup', () => {
  assert.match(source, /new URL\('\.\/widget\.css(?:\?v=[\w-]+)?', import\.meta\.url\)/);
  assert.match(source, /new URL\('\.\/config\.json', import\.meta\.url\)/);
  for (const asset of ['../raven/assets/favicon.svg', '../raven/terminal-preview/assets/ibm-plex-arabic.woff2']) {
    assert.ok(existsSync(new URL(asset, import.meta.url)), asset);
  }
  assert.doesNotMatch(source, /\b(?:sessionStorage|indexedDB|navigator\.sendBeacon|innerHTML|outerHTML|insertAdjacentHTML|eval)\b/);
  assert.match(source, /storage\.getItem\(QUOTA_STORAGE_KEY\)/);
  assert.match(source, /storage\.setItem\(QUOTA_STORAGE_KEY, JSON\.stringify\(timestamps\)\)/);
  assert.doesNotMatch(source, /generativelanguage\.googleapis|GEMINI_API_KEY|\/api\/(?:case|dialogue)|savePiece|(?<!quota)\.snapshot\(/);
  assert.match(source, /node\('dialog'/);
  assert.match(source, /dialog\.show\(\)/);
  assert.doesNotMatch(source, /dialog\.showModal\(\)/);
  assert.match(source, /'cancel', event => \{ event\.preventDefault\(\); closeDialog\(\)/);
  assert.match(source, /returnFocus\?\.isConnected/);
  assert.match(source, /attributeFilter: \['lang'\]/);
  assert.match(source, /role', 'alert'/);
  assert.match(source, /htmlFor = 'raven-visitor-question'/);
  assert.match(source, /controller\.abort\(\)/);
  assert.match(source, /observer\.disconnect\(\)/);
  assert.ok(source.indexOf('doc.body.append(root)') < source.indexOf('async function checkAvailability'));
  assert.match(css, /\[data-raven-visitor-widget\] \.rvw-dialog\[open\]/);
  assert.doesNotMatch(css, /\.rvw-dialog::backdrop/);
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
  // Read nested text too, including the isolated ratios in the bilingual counter.
  get textContent() { return this.text + this.children.map(child => child.textContent).join(''); }
  set textContent(value) { this.text = value; this.children = []; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(key, value) { this.attrs[key] = value; }
  remove() { this.isConnected = false; }
  contains(node) { return this === node || this.children.some(child=>child.contains?.(node)); }
  focus() { this.ownerDocument.activeElement = this; }
  show() { this.open = true; }
  close() { this.open = false; this.dispatchEvent(new Event('close')); }
  getBoundingClientRect() { return { left: 0, top: 0, right: 500, bottom: 500 }; }
}
function memoryStorage() {
  const data = new Map();
  return { data, getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
}
function fakeView(storage = memoryStorage()) {
  const view = new EventTarget();
  view.location = { origin: 'https://site.example', href: 'https://site.example/raven/?session=secret' };
  view.parent = view;
  view.crypto = webcrypto;
  view.localStorage = storage;
  const doc = {
    activeElement: null,
    documentElement: { lang: 'ar' },
    createElement: tag => new ElementDouble(tag, doc),
    querySelector: selector => selector === '[data-raven-visitor-widget]' ?
      doc.body.children.find(element => element.isConnected && Object.hasOwn(element.attrs, 'data-raven-visitor-widget')) || null : null,
    querySelectorAll: () => [],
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
    assert.equal(calls.length, 1, 'Proactive config GET starts without opening');
    assert.equal(view.document.body.children[0], mounted.root, 'Root mounted synchronously');
    const launcher = byClass(mounted.root, 'rvw-launcher');
    const dialog = byClass(mounted.root, 'rvw-dialog');
    assert.equal(dialog.open, false, 'Warmup does not open the dialog');
    assert.equal(view.document.activeElement, view.document.body, 'Warmup does not steal focus');
    assert.equal(launcher.children[1].textContent, 'اسأل الأرشيف', 'Silent warmup does not announce a waking state');
    assert.equal(launcher.children[1].attrs['aria-live'], 'polite');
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
    assert.equal(chats, 1, 'A malformed semantic reply is never automatically retried');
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
  const originalNow = Date.now;
  let time = originalNow();
  Date.now = () => time;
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
      if (turn === 11) time += LIMITS.visitorWindow + 1;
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
    mounted?.destroy(); globalThis.fetch = originalFetch; Date.now = originalNow;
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

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function waitFor(predicate, message = 'Expected state was not reached') {
  for (let i = 0; i < 1200; i++) {
    if (predicate()) return;
    await delay(5);
  }
  assert.ok(predicate(), message);
}
function submit(root, message) {
  const input = byClass(root, 'rvw-input');
  input.value = message;
  input.dispatchEvent(new Event('input'));
  byClass(root, 'rvw-form').dispatchEvent(new Event('submit', { cancelable: true }));
}
function storedTimes(view) { return JSON.parse(view.localStorage.getItem(QUOTA_STORAGE_KEY) || '[]'); }

test('request keys use secure random bytes, meet the backend contract, and never fall back to weak randomness', () => {
  const keys = new Set(Array.from({ length: 100 }, () => createRequestKey(webcrypto)));
  assert.equal(keys.size, 100);
  for (const key of keys) assert.match(key, /^[A-Za-z0-9_-]{16,96}$/);
  for (const crypto of [null, {}, { getRandomValues() { throw new Error('denied'); } }]) {
    assert.throws(() => createRequestKey(crypto), code('secure'));
  }
  assert.doesNotMatch(source, /Math\.random/);
});

test('requestJSON exposes only validated Idempotency-Key, not arbitrary custom headers', async () => {
  for (const requestKey of ['a'.repeat(16), 'z_-'.repeat(32)]) {
    await requestJSON(endpoint, { method: 'POST', body: {}, requestKey,
      headers: { Authorization: 'must-not-be-forwarded', 'X-Other': 'unsafe' },
      fetchImpl: async (_, options) => {
        assert.deepEqual(options.headers, { Accept: 'application/json', 'Content-Type': 'application/json', 'Idempotency-Key': requestKey });
        return json({ reply: 'Safe' });
      } });
  }
  let calls = 0;
  for (const requestKey of ['', 'short', 'x'.repeat(97), 'x'.repeat(16) + '\r\nInjected: yes', {}, null]) {
    await assert.rejects(requestJSON(endpoint, { method: 'POST', requestKey,
      fetchImpl: async () => { calls++; return json({}); } }), code('input'));
  }
  await assert.rejects(requestJSON(endpoint, { requestKey: 'a'.repeat(16) }), code('input'));
  assert.equal(calls, 0);
});

test('one automatic retry only for transient network, 502/503/504, and a fresh timeout per attempt', async () => {
  for (const mode of ['network', 502, 503, 504, 'timeout']) {
    const calls = [];
    const result = await requestWithRetry(endpoint, {
      method: 'POST', requestKey: 'stable_request_key_123', body: { message: 'Same question' }, timeout: 8, retryDelay: 0,
      fetchImpl: async (_, options) => {
        calls.push(options);
        if (calls.length > 1) return json({ reply: 'Recovered' });
        if (mode === 'network') throw new TypeError('Network interrupted');
        if (mode === 'timeout') return new Promise(() => {});
        return json({ private: 'must not be shown' }, mode);
      },
    });
    assert.equal(result.reply, 'Recovered', String(mode));
    assert.equal(calls.length, 2, String(mode));
    assert.equal(calls[0].headers['Idempotency-Key'], calls[1].headers['Idempotency-Key']);
    assert.equal(calls[0].body, calls[1].body);
    assert.notEqual(calls[0].signal, calls[1].signal, 'Each attempt has a fresh cancellation/timeout controller');
    assert.equal(calls[0].signal.aborted, true);
  }
  for (const mode of ['network', 502, 503, 504, 'timeout']) {
    let calls = 0;
    await assert.rejects(requestWithRetry(endpoint, {
      method: 'POST', requestKey: 'stable_request_key_123', timeout: 5, retryDelay: 0,
      fetchImpl: async () => {
        calls++;
        if (mode === 'network') throw new TypeError('Offline');
        if (mode === 'timeout') return new Promise(() => {});
        return json({}, mode);
      },
    }), error => error instanceof VisitorError && error.retryable);
    assert.equal(calls, 2, 'Exactly two total attempts for ' + mode);
  }
});

test('automatic retry excludes 429, validation, authorization/not-found, other HTTP failures, and malformed responses', async () => {
  for (const status of [400, 401, 403, 404, 408, 422, 429, 500]) {
    let calls = 0;
    await assert.rejects(requestWithRetry(endpoint, {
      method: 'POST', requestKey: 'stable_request_key_123', retryDelay: 0,
      fetchImpl: async () => { calls++; return json({ error: 'private detail' }, status); },
    }), error => error instanceof VisitorError && !error.retryable);
    assert.equal(calls, 1, 'No automatic replay for HTTP ' + status);
  }
  for (const response of [new Response('<html>bad</html>'),
    new Response('{bad', { headers: { 'content-type': 'application/json' } }),
    json({ reply: 'x'.repeat(70000) })]) {
    let calls = 0;
    await assert.rejects(requestWithRetry(endpoint, {
      method: 'POST', requestKey: 'stable_request_key_123', retryDelay: 0,
      fetchImpl: async () => { calls++; return response; },
    }), code('response'));
    assert.equal(calls, 1);
  }
  let unsafePosts = 0;
  await assert.rejects(requestWithRetry(endpoint, { method: 'POST', retryDelay: 0,
    fetchImpl: async () => { unsafePosts++; throw new TypeError('offline'); } }), code('network'));
  assert.equal(unsafePosts, 1, 'An unkeyed POST must never auto-replay');
  let gets = 0;
  await assert.rejects(requestWithRetry(endpoint, { retryDelay: 0,
    fetchImpl: async () => { gets++; return json({}, 503); } }), code('busy'));
  assert.equal(gets, 2, 'A lightweight GET can retry once without a key');
});

test('abort races are bounded: synchronous fetch abort, stalled body read, and cancellation between attempts', async () => {
  const synchronous = new AbortController();
  await assert.rejects(requestJSON(endpoint, { signal: synchronous.signal, fetchImpl: async () => {
    synchronous.abort();
    return json({ reply: 'Already stale' });
  } }), code('cancelled'));
  const bodyController = new AbortController();
  let reading = false;
  const readingRequest = requestJSON(endpoint, { signal: bodyController.signal, fetchImpl: async () => ({
    ok: true, headers: new Headers({ 'content-type': 'application/json' }),
    text() { reading = true; return new Promise(() => {}); },
  }) });
  await waitFor(() => reading);
  bodyController.abort();
  await assert.rejects(readingRequest, code('cancelled'));
  const between = new AbortController();
  let calls = 0;
  const retrying = requestWithRetry(endpoint, { method: 'POST', requestKey: 'stable_request_key_123',
    signal: between.signal, retryDelay: 50,
    fetchImpl: async () => { calls++; return json({}, 503); },
  });
  await flush();
  between.abort();
  await assert.rejects(retrying, code('cancelled'));
  await delay(60);
  assert.equal(calls, 1, 'Cancelling the retry pause prevents the second POST');
  const preAborted = new AbortController(); preAborted.abort();
  await assert.rejects(requestWithRetry(endpoint, { signal: preAborted.signal,
    fetchImpl: async () => { calls++; return json({}); } }), code('cancelled'));
  assert.equal(calls, 1);
});

test('Node proactive warmup: config and status GET before opening, no provider claim, and no host/child duplicates', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  const view = fakeView();
  let mounted;
  let releaseStatus;
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    if (url.endsWith('/config.json')) return json({ schemaVersion: 1, endpoint });
    return new Promise(resolve => { releaseStatus = () => resolve(json({ enabled: true })); });
  };
  try {
    mounted = mountWidget(view);
    const child = fakeView(); child.parent = view;
    assert.equal(mountWidget(child), null, 'A child delegates to its already mounted host');
    assert.equal(mountWidget(view), null, 'Repeated initialization does not warm up twice');
    await flush();
    assert.equal(calls.length, 2);
    assert.ok(calls[0].url.endsWith('/config.json'));
    assert.equal(calls[1].url, statusEndpoint(endpoint));
    assert.ok(calls.every(({ options }) => options.method === 'GET' && !Object.hasOwn(options, 'body') && !options.headers['Idempotency-Key']));
    assert.equal(byClass(mounted.root, 'rvw-launcher').children[1].textContent, 'اسأل الأرشيف');
    assert.equal(byClass(mounted.root, 'rvw-launcher').attrs['aria-label'], 'اسأل الأرشيف · مرشدك في عالم رايفن');
    assert.equal(byClass(mounted.root, 'rvw-dialog').open, false);
    assert.equal(view.document.activeElement, view.document.body);
    assert.equal(storedTimes(view).length, 0, 'The warmup never spends a question');
    byClass(mounted.root, 'rvw-launcher').dispatchEvent(new Event('click'));
    await flush();
    assert.equal(calls.length, 2, 'Opening during warmup does not start another GET');
    assert.match(byClass(mounted.root, 'rvw-status').textContent, /الأرشيف يستيقظ/);
    releaseStatus();
    await flush();
    assert.match(byClass(mounted.root, 'rvw-status').textContent, /إذا تعذّر الرد يبقى سؤالك هنا/);
    byClass(mounted.root, 'rvw-close').dispatchEvent(new Event('click'));
    byClass(mounted.root, 'rvw-launcher').dispatchEvent(new Event('click'));
    await flush();
    assert.equal(calls.length, 2, 'Opening does not repeat a completed warmup');
    const hide = new Event('pagehide'); Object.defineProperty(hide, 'persisted', { value: true });
    view.dispatchEvent(hide); view.dispatchEvent(new Event('pageshow'));
    await flush();
    assert.equal(calls.length, 2, 'bfcache restoration never repeats the warmup');
    assert.equal(storedTimes(view).length, 0);
    view.document.documentElement.lang = 'en'; view.changeLanguage();
    assert.match(byClass(mounted.root, 'rvw-status').textContent, /If the reply fails, your draft stays here/);
  } finally { mounted?.destroy(); globalThis.fetch = originalFetch; }
});

test('Node proactive warmup: failed status stays single and silent; explicit retry recovers, AR/EN busy copy', async () => {
  const originalFetch = globalThis.fetch;
  const view = fakeView();
  let checks = 0;
  let posts = 0;
  let mounted;
  globalThis.fetch = async (url, options) => {
    if (options.method === 'POST') posts++;
    if (url.endsWith('/config.json')) return json({ schemaVersion: 1, endpoint });
    return ++checks === 1 ? json({ private: 'PRIVATE_BACKEND_DETAIL' }, 503) : json({ enabled: true });
  };
  try {
    mounted = mountWidget(view);
    view.document.documentElement.lang = 'en'; view.changeLanguage();
    assert.equal(byClass(mounted.root, 'rvw-launcher').children[1].textContent, 'Ask the archive');
    await waitFor(() => !byClass(mounted.root, 'rvw-retry').hidden);
    assert.equal(checks, 1);
    assert.equal(posts, 0);
    assert.equal(storedTimes(view).length, 0);
    assert.equal(byClass(mounted.root, 'rvw-dialog').open, false);
    assert.equal(view.document.activeElement, view.document.body);
    assert.equal(byClass(mounted.root, 'rvw-retry').textContent, 'Try again');
    assert.match(byClass(mounted.root, 'rvw-error').textContent, /asleep or busy/);
    assert.doesNotMatch(byClass(mounted.root, 'rvw-error').textContent, /PRIVATE_BACKEND_DETAIL|disabled|not enabled/);
    byClass(mounted.root, 'rvw-launcher').dispatchEvent(new Event('click'));
    await flush();
    assert.equal(checks, 1, 'No hidden extra retry on opening after a failed proactive check');
    view.document.documentElement.lang = 'ar'; view.changeLanguage();
    assert.match(byClass(mounted.root, 'rvw-error').textContent, /نائم أو مشغول/);
    byClass(mounted.root, 'rvw-retry').dispatchEvent(new Event('click'));
    await flush();
    assert.equal(checks, 2, 'Only the explicit check starts another GET');
    assert.equal(byClass(mounted.root, 'rvw-input').disabled, false);
    assert.equal(storedTimes(view).length, 0);
  } finally { mounted?.destroy(); globalThis.fetch = originalFetch; }
});

test('Node lifecycle: pagehide aborts proactive GET even with closed dialog; late config cannot start status', async () => {
  const originalFetch = globalThis.fetch;
  const view = fakeView();
  const calls = [];
  let release;
  let mounted;
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return new Promise(resolve => { release = resolve; });
  };
  try {
    mounted = mountWidget(view);
    assert.equal(calls.length, 1);
    const event = new Event('pagehide');
    Object.defineProperty(event, 'persisted', { value: true });
    view.dispatchEvent(event);
    assert.equal(calls[0].options.signal.aborted, true);
    release(json({ schemaVersion: 1, endpoint }));
    await flush();
    assert.equal(calls.length, 1, 'A stale config must not initiate a status GET');
    assert.equal(byClass(mounted.root, 'rvw-dialog').open, false);
    assert.equal(mounted.root.isConnected, true);
    view.dispatchEvent(new Event('pageshow'));
    await flush();
    assert.equal(calls.length, 1, 'bfcache restoration never auto-submits');
  } finally { mounted?.destroy(); globalThis.fetch = originalFetch; }
});

test('Node lifecycle: automatic and identical manual retry reuse one key and quota slot; new prompt/history gets new keys', async () => {
  const originalFetch = globalThis.fetch;
  const view = fakeView();
  const posts = [];
  let mounted;
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/config.json')) return json({ schemaVersion: 1, endpoint });
    if (url.endsWith('/status')) return json({ enabled: true });
    posts.push({ body: JSON.parse(options.body), key: options.headers['Idempotency-Key'] });
    return posts.length <= 4 ? json({ error: 'PRIVATE_BACKEND_DETAIL' }, 503) : json({ reply: 'Answered safely' });
  };
  try {
    mounted = mountWidget(view);
    const find = name => byClass(mounted.root, name);
    await flush(); find('rvw-launcher').dispatchEvent(new Event('click'));
    submit(mounted.root, 'Original question');
    await waitFor(() => posts.length === 2 && !find('rvw-retry').hidden);
    assert.equal(find('rvw-retry').textContent, 'حاول مرة أخرى');
    assert.equal(find('rvw-error').hidden, false);
    assert.ok(!find('rvw-error').textContent.includes('PRIVATE_BACKEND_DETAIL'));
    assert.equal(storedTimes(view).length, 1);
    find('rvw-retry').dispatchEvent(new Event('click'));
    await waitFor(() => posts.length === 4 && !find('rvw-retry').hidden);
    assert.equal(new Set(posts.map(post => post.key)).size, 1);
    assert.ok(posts.every(post => JSON.stringify(post.body) === JSON.stringify(posts[0].body)));
    assert.equal(storedTimes(view).length, 1, 'All automatic and identical manual attempts count once');
    submit(mounted.root, 'Changed question');
    await flush();
    assert.equal(posts.length, 5);
    assert.notEqual(posts[4].key, posts[0].key);
    assert.equal(storedTimes(view).length, 2);
    submit(mounted.root, 'Original question');
    await flush();
    assert.equal(posts.length, 6);
    assert.notEqual(posts[5].key, posts[0].key, 'The same text with changed history is a new logical question');
    assert.equal(posts[5].body.history.length, 2);
    assert.equal(storedTimes(view).length, 3);
  } finally { mounted?.destroy(); globalThis.fetch = originalFetch; }
});

test('Node lifecycle: cancel, close, and pagehide stop a queued automatic POST retry', async () => {
  const originalFetch = globalThis.fetch;
  try {
    for (const action of ['cancel', 'close', 'pagehide']) {
      const view = fakeView();
      let mounted;
      let posts = 0;
      globalThis.fetch = async url => {
        if (url.endsWith('/config.json')) return json({ schemaVersion: 1, endpoint });
        if (url.endsWith('/status')) return json({ enabled: true });
        posts++;
        return json({}, 503);
      };
      try {
        mounted = mountWidget(view);
        const find = name => byClass(mounted.root, name);
        await flush(); find('rvw-launcher').dispatchEvent(new Event('click'));
        submit(mounted.root, 'Do not resend after ' + action);
        await flush();
        assert.equal(posts, 1);
        if (action === 'pagehide') {
          const event = new Event('pagehide'); Object.defineProperty(event, 'persisted', { value: true });
          view.dispatchEvent(event);
        } else find('rvw-' + action).dispatchEvent(new Event('click'));
        await delay(3050);
        assert.equal(posts, 1, action + ' prevents the second POST');
        assert.equal(find('rvw-assistant'), null);
        assert.equal(storedTimes(view).length, 1);
        if (action === 'pagehide') view.dispatchEvent(new Event('pageshow'));
        if (!find('rvw-dialog').open) find('rvw-launcher').dispatchEvent(new Event('click'));
        await flush();
        assert.equal(posts, 1, 'Reopening/restoring never submits a question');
      } finally { mounted?.destroy(); }
    }
  } finally { globalThis.fetch = originalFetch; }
});

test('Node lifecycle: unavailable secure crypto fails closed before POST or quota consumption, in both languages', async () => {
  const originalFetch = globalThis.fetch;
  const view = fakeView(); view.crypto = null;
  let posts = 0;
  let mounted;
  globalThis.fetch = async (url, options) => {
    if (options.method === 'POST') posts++;
    return json(url.endsWith('/config.json') ? { schemaVersion: 1, endpoint } : { enabled: true });
  };
  try {
    mounted = mountWidget(view);
    const find = name => byClass(mounted.root, name);
    await flush(); find('rvw-launcher').dispatchEvent(new Event('click'));
    submit(mounted.root, 'Do not spend without secure randomness');
    await flush();
    assert.equal(posts, 0);
    assert.equal(storedTimes(view).length, 0);
    assert.match(find('rvw-error').textContent, /لم يُرسل السؤال/);
    assert.equal(find('rvw-retry').textContent, 'حاول مرة أخرى');
    view.document.documentElement.lang = 'en'; view.changeLanguage();
    assert.match(find('rvw-error').textContent, /question was not sent/);
    find('rvw-retry').dispatchEvent(new Event('click'));
    await flush();
    assert.equal(posts, 0);
    view.crypto = webcrypto;
    find('rvw-retry').dispatchEvent(new Event('click'));
    await flush();
    assert.equal(posts, 1, 'An explicit retry after restoring secure crypto may send');
  } finally { mounted?.destroy(); globalThis.fetch = originalFetch; }
});

test('rolling visitor quota stores only timestamps in its own key, survives a new view, and expires one question at a time', () => {
  const storage = memoryStorage();
  storage.setItem('personal-notebook', 'DO_NOT_READ_NOTEBOOK');
  const getItem = storage.getItem;
  const setItem = storage.setItem;
  storage.getItem = key => { assert.equal(key, QUOTA_STORAGE_KEY); return getItem(key); };
  storage.setItem = (key, value) => { assert.equal(key, QUOTA_STORAGE_KEY); setItem(key, value); };
  let now = 10000000;
  const view = { localStorage: storage };
  const quota = createVisitorQuota(view, () => now);
  const first = now;
  for (let i = 0; i < 10; i++) { assert.equal(quota.consume(), true); now += 1000; }
  assert.equal(quota.consume(), false);
  assert.equal(quota.snapshot().remaining, 0);
  const timestamps = JSON.parse(getItem(QUOTA_STORAGE_KEY));
  assert.equal(timestamps.length, 10);
  assert.ok(timestamps.every(value => typeof value === 'number'));
  assert.equal(getItem('personal-notebook'), 'DO_NOT_READ_NOTEBOOK');
  const reloaded = createVisitorQuota({ localStorage: storage }, () => now);
  assert.equal(reloaded.snapshot().remaining, 0);
  now = first + LIMITS.visitorWindow;
  assert.equal(reloaded.snapshot().remaining, 1, 'Only the oldest timestamp expires at the rolling boundary');
  assert.equal(reloaded.consume(), true);
  assert.equal(reloaded.snapshot().remaining, 0);
});

test('quota handles denied storage getter/read/write and corrupt values with an honest memory fallback', () => {
  const views = [
    Object.defineProperty({}, 'localStorage', { get() { throw new Error('denied getter'); } }),
    { localStorage: { getItem() { throw new Error('denied read'); }, setItem() { throw new Error('not reached'); } } },
    { localStorage: { getItem() { return null; }, setItem() { throw new Error('denied write'); } } },
    { localStorage: { getItem() { return '{broken'; }, setItem() { throw new Error('not reached'); } } },
    { localStorage: { getItem() { return '["not a timestamp"]'; }, setItem() { throw new Error('not reached'); } } },
  ];
  for (const view of views) {
    const quota = createVisitorQuota(view);
    for (let i = 0; i < 10; i++) assert.equal(quota.consume(), true);
    assert.equal(quota.consume(), false);
    assert.equal(quota.snapshot().persistent, false);
    assert.equal(quota.snapshot().remaining, 0);
    assert.equal(createVisitorQuota(view).snapshot().remaining, 0, 'Same page memory still enforces the quota');
  }
});

test('Node local quota: 10 questions, disabled send and readable copy, clear/reload preserve quota, expiry restores sending', async () => {
  const originalFetch = globalThis.fetch;
  const originalNow = Date.now;
  let time = originalNow(); Date.now = () => time;
  const storage = memoryStorage();
  const view = fakeView(storage);
  let posts = 0;
  let mounted;
  let reloaded;
  globalThis.fetch = async url => {
    if (url.endsWith('/config.json')) return json({ schemaVersion: 1, endpoint });
    if (url.endsWith('/status')) return json({ enabled: true });
    posts++;
    return json({ reply: 'Public answer' });
  };
  try {
    mounted = mountWidget(view);
    let find = name => byClass(mounted.root, name);
    await flush(); find('rvw-launcher').dispatchEvent(new Event('click'));
    for (let i = 0; i < 10; i++) { submit(mounted.root, 'Question ' + i); await flush(); }
    assert.equal(posts, 10);
    assert.equal(find('rvw-send').disabled, true);
    assert.match(find('rvw-status').textContent, /١٠ أسئلة خلال ١٠ دقائق/);
    submit(mounted.root, 'Eleventh question'); await flush();
    assert.equal(posts, 10);
    find('rvw-clear').dispatchEvent(new Event('click'));
    find('rvw-confirm-yes').dispatchEvent(new Event('click'));
    submit(mounted.root, 'Clear must not bypass quota'); await flush();
    assert.equal(posts, 10);
    assert.equal(storedTimes(view).length, 10);
    assert.deepEqual([...storage.data.keys()], [QUOTA_STORAGE_KEY]);
    assert.ok(!storage.getItem(QUOTA_STORAGE_KEY).includes('Question'));
    mounted.destroy();
    const nextView = fakeView(storage);
    reloaded = mountWidget(nextView);
    find = name => byClass(reloaded.root, name);
    await flush(); find('rvw-launcher').dispatchEvent(new Event('click'));
    assert.match(find('rvw-privacy').textContent, /توقيت الأسئلة فقط/);
    nextView.document.documentElement.lang = 'en'; nextView.changeLanguage();
    submit(reloaded.root, 'Reload must not bypass quota'); await flush();
    assert.equal(posts, 10);
    assert.equal(find('rvw-send').disabled, true);
    assert.match(find('rvw-status').textContent, /10 questions in 10 minutes/);
    assert.match(find('rvw-privacy').textContent, /Only question timestamps/);
    time += LIMITS.visitorWindow + 1;
    find('rvw-input').dispatchEvent(new Event('input'));
    assert.equal(find('rvw-send').disabled, false);
    submit(reloaded.root, 'After rolling expiry'); await flush();
    assert.equal(posts, 11);
    assert.equal(storedTimes(nextView).length, 1);
  } finally {
    mounted?.destroy(); reloaded?.destroy(); globalThis.fetch = originalFetch; Date.now = originalNow;
  }
});

test('Node quota memory fallback is disclosed bilingually and clearing chat cannot reset its counter', async () => {
  const originalFetch = globalThis.fetch;
  const view = fakeView();
  Object.defineProperty(view, 'localStorage', { get() { throw new Error('denied'); } });
  let mounted;
  globalThis.fetch = async url => json(url.endsWith('/config.json') ? { schemaVersion: 1, endpoint } :
    url.endsWith('/status') ? { enabled: true } : { reply: 'Answer' });
  try {
    mounted = mountWidget(view);
    const find = name => byClass(mounted.root, name);
    await flush(); find('rvw-launcher').dispatchEvent(new Event('click'));
    assert.match(find('rvw-privacy').textContent, /تخزين المتصفح غير متاح/);
    assert.match(find('rvw-privacy').textContent, /حد عنوان IP على الخادم/);
    submit(mounted.root, 'Only in memory'); await flush();
    assert.match(find('rvw-count').textContent, /9 \/ 10/);
    find('rvw-clear').dispatchEvent(new Event('click'));
    find('rvw-confirm-yes').dispatchEvent(new Event('click'));
    assert.match(find('rvw-count').textContent, /9 \/ 10/);
    view.document.documentElement.lang = 'en'; view.changeLanguage();
    assert.match(find('rvw-privacy').textContent, /local limit may reset on reload/);
    assert.match(find('rvw-privacy').textContent, /server IP limit is the authoritative protection/);
  } finally { mounted?.destroy(); globalThis.fetch = originalFetch; }
});

test('Node HTML-safe rendering keeps prompt and provider text literal without creating HTML elements', async () => {
  const originalFetch = globalThis.fetch;
  const view = fakeView();
  let mounted;
  const prompt = '<script>prompt()</script><a href="javascript:bad()">link</a>';
  const reply = '<svg onload="reply()"><foreignObject>HTML</foreignObject></svg>';
  const tags = [];
  const create = view.document.createElement;
  view.document.createElement = tag => { tags.push(tag); return create(tag); };
  globalThis.fetch = async url => json(url.endsWith('/config.json') ? { schemaVersion: 1, endpoint } :
    url.endsWith('/status') ? { enabled: true } : { reply });
  try {
    mounted = mountWidget(view);
    await flush(); byClass(mounted.root, 'rvw-launcher').dispatchEvent(new Event('click'));
    // The one static navigation link is present before any message is rendered.
    const bar = byClass(mounted.root, 'rvw-quick-bar');
    const terminal = bar.children.find(child => child.tag === 'a');
    assert.equal(terminal.href, new URL('../raven/terminal-preview/', import.meta.url).href);
    assert.deepEqual(tags.filter(tag => ['script', 'svg', 'foreignObject', 'a'].includes(tag)), ['a']);
    tags.length = 0;
    submit(mounted.root, prompt); await flush();
    assert.equal(byClass(mounted.root, 'rvw-user').children[1].textContent, prompt);
    assert.equal(byClass(mounted.root, 'rvw-user').children[1].children.length, 0);
    assert.equal(byClass(mounted.root, 'rvw-assistant').children[1].textContent, reply);
    assert.equal(byClass(mounted.root, 'rvw-assistant').children[1].children.length, 0);
    assert.ok(tags.every(tag => !['script', 'svg', 'foreignObject', 'a'].includes(tag)));
    assert.ok(storedTimes(view).every(value => typeof value === 'number'));
  } finally { mounted?.destroy(); globalThis.fetch = originalFetch; }
});

test('Node quota boundary: an identical failed tenth question can retry with the same key without an eleventh quota charge', async () => {
  const originalFetch = globalThis.fetch;
  const view = fakeView();
  view.localStorage.setItem(QUOTA_STORAGE_KEY, JSON.stringify(Array(9).fill(Date.now())));
  const keys = [];
  let mounted;
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/config.json')) return json({ schemaVersion: 1, endpoint });
    if (url.endsWith('/status')) return json({ enabled: true });
    keys.push(options.headers['Idempotency-Key']);
    return json(keys.length === 1 ? { reply: { malformed: true } } : { reply: 'Recovered tenth answer' });
  };
  try {
    mounted = mountWidget(view);
    const find = name => byClass(mounted.root, name);
    await flush(); find('rvw-launcher').dispatchEvent(new Event('click'));
    submit(mounted.root, 'Tenth logical question'); await flush();
    assert.equal(keys.length, 1);
    assert.equal(storedTimes(view).length, 10);
    assert.equal(find('rvw-retry').disabled, false);
    find('rvw-retry').dispatchEvent(new Event('click')); await flush();
    assert.equal(keys.length, 2);
    assert.equal(keys[0], keys[1]);
    assert.equal(storedTimes(view).length, 10);
    submit(mounted.root, 'New eleventh question'); await flush();
    assert.equal(keys.length, 2);
    assert.equal(find('rvw-send').disabled, true);
  } finally { mounted?.destroy(); globalThis.fetch = originalFetch; }
});

test('default retry really waits 3000ms after both HTTP 502 and 503; identical keyed POST succeeds', async t => {
  for (const status of [502, 503]) {
    const attempts = [];
    const result = await requestWithRetry(endpoint, {
      method: 'POST', requestKey: 'stable_request_key_123', body: { message: 'One logical question' },
      fetchImpl: async (url, options) => {
        attempts.push({ url, options, at: performance.now() });
        return attempts.length === 1 ? json({ error: 'PRIVATE_BACKEND_DETAIL' }, status) : json({ reply: 'Awake' });
      },
    });
    assert.equal(result.reply, 'Awake');
    assert.equal(attempts.length, 2);
    const elapsed = attempts[1].at - attempts[0].at;
    assert.ok(elapsed >= 2990, `HTTP ${status}: retry happened too early (${elapsed}ms)`);
    t.diagnostic(`local only: HTTP ${status} -> success; default retry gap ${elapsed.toFixed(1)}ms`);
    assert.equal(attempts[0].options.body, attempts[1].options.body);
    assert.equal(attempts[0].options.headers['Idempotency-Key'], attempts[1].options.headers['Idempotency-Key']);
    assert.equal(attempts[0].options.signal.aborted, true);
    assert.notEqual(attempts[0].options.signal, attempts[1].options.signal);
  }
});

test('Node warmup ownership: pending HOST script and RavenSite suppress all child GETs; otherwise child owns once', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  let mounted;
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return json(url.endsWith('/config.json') ? { schemaVersion: 1, endpoint } : { enabled: true });
  };
  try {
    const host = fakeView();
    const child = fakeView(); child.parent = host;
    host.document.querySelectorAll = () => [{ src: 'https://site.example/raven/assistant/widget.js?v=m3' }];
    assert.equal(mountWidget(child), null, 'Child does not race a declared but not yet mounted HOST widget');
    assert.equal(calls.length, 0, 'Neither backend status nor config is fetched by the delegated child');
    assert.equal(child.document.body.children.length, 0);
    host.document.querySelectorAll = () => [];
    host.RavenSite = {};
    assert.equal(mountWidget(child), null, 'An owning site host suppresses the child');
    assert.equal(calls.length, 0);
    delete host.RavenSite;
    mounted = mountWidget(child);
    assert.ok(mounted, 'A child without an owning host may own the widget');
    await flush();
    assert.equal(calls.length, 2);
    assert.equal(calls.filter(call => call.url === statusEndpoint(endpoint)).length, 1);
    assert.equal(mountWidget(child), null);
    await flush();
    assert.equal(calls.length, 2);
    assert.equal(storedTimes(child).length, 0);
  } finally { mounted?.destroy(); globalThis.fetch = originalFetch; }
});

test('Node budget 0: warmup is one uncharged GET; disabled/unconfigured/busy/errors stay distinct AR/EN without crash', async () => {
  const originalFetch = globalThis.fetch;
  const scenarios = [
    { name: 'disabled', status: () => json({ enabled: false, available: true }), ar: /معطّل حاليًا/, en: /currently disabled/ },
    { name: 'unconfigured', empty: true, ar: /لم يُضبط عنوان الخادم/, en: /no server address/ },
    { name: 'HTTP 502', status: () => json({ error: 'PRIVATE_BACKEND_DETAIL' }, 502), ar: /نائم أو مشغول/, en: /asleep or busy/ },
    { name: 'HTTP 503', status: () => json({ error: 'PRIVATE_BACKEND_DETAIL' }, 503), ar: /نائم أو مشغول/, en: /asleep or busy/ },
    { name: 'HTTP 401', status: () => json({}, 401), ar: /عنوان خدمته غير مفعّل/, en: /service address is not enabled/ },
    { name: 'HTTP 403', status: () => json({}, 403), ar: /عنوان خدمته غير مفعّل/, en: /service address is not enabled/ },
    { name: 'HTTP 404', status: () => json({}, 404), ar: /عنوان خدمته غير مفعّل/, en: /service address is not enabled/ },
    { name: 'null status', status: () => json(null), ar: /غير متاح/, en: /unavailable/ },
    { name: 'array status', status: () => json([]), ar: /غير متاح/, en: /unavailable/ },
    { name: 'malformed JSON', status: () => new Response('{bad', { headers: { 'Content-Type': 'application/json' } }), ar: /رد غير صالح/, en: /could not be safely displayed/ },
    { name: 'network failure', status: () => { throw new TypeError('PRIVATE_BACKEND_DETAIL'); }, ar: /تحقق من اتصالك/, en: /check your connection/ },
  ];
  try {
    for (const scenario of scenarios) {
      const view = fakeView();
      const saved = JSON.stringify(Array(LIMITS.visitorQuestions).fill(Date.now()));
      view.localStorage.setItem(QUOTA_STORAGE_KEY, saved);
      const calls = [];
      let mounted;
      globalThis.fetch = async (url, options) => {
        calls.push({ url, options });
        assert.equal(options.method, 'GET', `${scenario.name}: no POST at zero budget`);
        if (url.endsWith('/config.json')) return json({ schemaVersion: 1, endpoint: scenario.empty ? '' : endpoint });
        assert.equal(url, statusEndpoint(endpoint));
        return scenario.status();
      };
      try {
        mounted = mountWidget(view);
        const find = name => byClass(mounted.root, name);
        await waitFor(() => !find('rvw-retry').hidden);
        assert.equal(calls.length, scenario.empty ? 1 : 2, scenario.name + ': single load-time status GET');
        assert.equal(find('rvw-dialog').open, false);
        assert.equal(find('rvw-launcher').children[1].textContent, 'اسأل الأرشيف');
        find('rvw-launcher').dispatchEvent(new Event('click'));
        await flush();
        const visible = () => find('rvw-status').textContent + ' ' + find('rvw-error').textContent;
        assert.match(visible(), scenario.ar, scenario.name);
        assert.doesNotMatch(visible(), /PRIVATE_BACKEND_DETAIL/);
        assert.equal(find('rvw-send').disabled, true);
        assert.equal(find('rvw-input').disabled, true);
        submit(mounted.root, 'Must not send at budget zero');
        await flush();
        view.document.documentElement.lang = 'en'; view.changeLanguage();
        assert.match(visible(), scenario.en, scenario.name);
        assert.equal(find('rvw-retry').textContent, 'Try again');
        assert.equal(calls.length, scenario.empty ? 1 : 2, 'Opening and form events do not repeat warmup or send');
        assert.equal(view.localStorage.getItem(QUOTA_STORAGE_KEY), saved, 'Warmup does not write or consume question timestamps');
      } finally { mounted?.destroy(); }
    }
  } finally { globalThis.fetch = originalFetch; }
});

test('local only cold-server simulation: one submitted tenth question recovers after 503 with budget zero and one stable key', async t => {
  const originalFetch = globalThis.fetch;
  const view = fakeView();
  view.localStorage.setItem(QUOTA_STORAGE_KEY, JSON.stringify(Array(9).fill(Date.now())));
  const requests = [];
  let mounted;
  globalThis.fetch = async (url, options) => {
    requests.push({ url, options, at: performance.now() });
    if (url.endsWith('/config.json')) return json({ schemaVersion: 1, endpoint });
    if (url.endsWith('/status')) return json({ enabled: true });
    assert.equal(url, endpoint);
    const posts = requests.filter(request => request.options.method === 'POST');
    return posts.length === 1 ? json({}, 503) : json({ reply: 'Local mock recovered answer — not live Render acceptance' });
  };
  try {
    mounted = mountWidget(view);
    const find = name => byClass(mounted.root, name);
    await flush(); find('rvw-launcher').dispatchEvent(new Event('click'));
    assert.equal(storedTimes(view).length, 9, 'The status warmup did not spend the tenth slot');
    submit(mounted.root, 'One question after simulated sleep');
    await flush();
    assert.equal(storedTimes(view).length, 10);
    assert.equal(find('rvw-send').disabled, true, 'Budget reaches zero before the delayed retry');
    await waitFor(() => find('rvw-assistant') !== null, 'Automatic retry should deliver the answer after 3 seconds');
    const posts = requests.filter(request => request.options.method === 'POST');
    assert.equal(posts.length, 2, 'One logical question, two transport attempts');
    assert.equal(posts[0].options.headers['Idempotency-Key'], posts[1].options.headers['Idempotency-Key']);
    assert.equal(posts[0].options.body, posts[1].options.body);
    const elapsed = posts[1].at - posts[0].at;
    assert.ok(elapsed >= 2990, `Automatic widget retry was too early (${elapsed}ms)`);
    t.diagnostic(`local only: simulated cold server, one question, 503 -> reply; gap ${elapsed.toFixed(1)}ms; 1 quota slot`);
    assert.equal(requests.filter(request => request.url === statusEndpoint(endpoint)).length, 1);
    assert.equal(storedTimes(view).length, 10);
    assert.equal(find('rvw-error').hidden, true);
    assert.equal(find('rvw-input').value, '');
    assert.match(find('rvw-assistant').children[1].textContent, /not live Render acceptance/);
    submit(mounted.root, 'Eleventh question is blocked'); await flush();
    assert.equal(requests.filter(request => request.options.method === 'POST').length, 2);
    assert.match(find('rvw-status').textContent, /١٠ أسئلة خلال ١٠ دقائق/);
  } finally { mounted?.destroy(); globalThis.fetch = originalFetch; }
});

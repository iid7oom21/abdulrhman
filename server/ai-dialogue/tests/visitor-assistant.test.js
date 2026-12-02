import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {createPreviewServer} from '../src/server.js';
import {VISITOR_ORIGIN} from '../src/visitor-rules.js';
import {createVisitorGeminiProvider} from '../src/visitor-provider.js';
const payload = extra => ({message: 'أين الأنشطة؟', history: [], lang: 'ar', page: '/raven/', ...extra});
async function setup(t, visitorAssistant = {enabled: true, provider: async () => ({text: 'مرحبًا بك في RAVEN.'})}, extra = {}) {
  const server = createPreviewServer({visitorAssistant, ...extra});
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const root = 'http://127.0.0.1:' + server.address().port;
  t.after(async () => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); });
  const post = (data = payload(), headers = {}) => fetch(root + '/api/visitor/chat', {
    method: 'POST', headers: {'Content-Type': 'application/json', Origin: VISITOR_ORIGIN, ...headers}, body: JSON.stringify(data),
  });
  return {server, root, post};
}
async function raw(root, body, {headers = {}, chunked = false, end = true} = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(root + '/api/visitor/chat', {method: 'POST', headers: {
      Origin: VISITOR_ORIGIN, 'Content-Type': 'application/json',
      ...(chunked ? {'Transfer-Encoding': 'chunked'} : {'Content-Length': Buffer.byteLength(body)}), ...headers,
    }}, res => {
      const chunks = []; res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => { resolve({status: res.statusCode, body: JSON.parse(Buffer.concat(chunks).toString())}); req.destroy(); });
    });
    req.on('error', reject); req.write(body); if (end) req.end();
  });
}

test('visitor is disabled by default, status is honest, no session is issued and no ambient key enables embedded callers', async t => {
  const s = await setup(t, null);
  const status = await fetch(s.root + '/api/visitor/status');
  assert.equal(status.status, 200); assert.equal(status.headers.get('set-cookie'), null);
  assert.deepEqual(await status.json(), {enabled: false, available: false,
    limits: {messageChars: 1200, historyMessages: 12, historyChars: 9600, replyChars: 2400}});
  const disabled = await s.post(); assert.equal(disabled.status, 503);
  assert.deepEqual(await disabled.json(), {error: 'visitor_unavailable'});
});

test('enabled assistant returns plain bounded text, no session, and does not change existing provider controls', async t => {
  const seen = [];
  const s = await setup(t, {enabled: true, provider: async (input, options) => {
    seen.push(input); assert.equal(options.signal instanceof AbortSignal, true); return {text: 'Public interface help.'};
  }}, {generate: () => { throw new Error('OLD_PROVIDER_MUST_NOT_RUN'); }});
  const status = await fetch(s.root + '/api/visitor/status', {headers: {Origin: VISITOR_ORIGIN}});
  assert.equal((await status.json()).enabled, true); assert.equal(seen.length, 0);
  const reply = await s.post(payload({lang: 'en', page: '/abdulrhman/raven/'}), {Cookie: 'raven_case_session=PRIVATE_COOKIE',
    'Sec-Fetch-Site': 'cross-site'});
  assert.equal(reply.status, 200); assert.equal(reply.headers.get('set-cookie'), null);
  assert.deepEqual(await reply.json(), {text: 'Public interface help.'});
  assert.deepEqual(seen, [payload({lang: 'en'})]);
  const config = await (await fetch(s.root + '/api/config')).json();
  assert.equal(config.provider, 'simulation'); assert.equal(config.mode, 'simulation');
  const caseConfig = await (await fetch(s.root + '/api/case/config')).json(); assert.equal(caseConfig.enabled, false);
});

test('CORS admits only exact configured origins with no credentials, including cross-site Pages', async t => {
  let calls = 0;
  const s = await setup(t, {enabled: true, allowedOrigins: [VISITOR_ORIGIN, 'https://raven.example.test'],
    provider: async () => { calls++; return {text: 'ok'}; }});
  for (const origin of ['null', 'http://iid7oom21.github.io', VISITOR_ORIGIN + '/',
    VISITOR_ORIGIN + '.attacker.test', 'https://attacker.test']) {
    const res = await s.post(payload(), {Origin: origin}); assert.equal(res.status, 403);
    assert.equal(res.headers.get('access-control-allow-origin'), null);
    const status = await fetch(s.root + '/api/visitor/status', {headers: {Origin: origin}}); assert.equal(status.status, 403);
  }
  const absent = await raw(s.root, JSON.stringify(payload()), {headers: {Origin: ''}}); assert.equal(absent.status, 403);
  const noOrigin = await fetch(s.root + '/api/visitor/chat', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload())});
  assert.equal(noOrigin.status, 403);
  const good = await s.post(payload(), {Origin: 'https://raven.example.test'});
  assert.equal(good.status, 200); assert.equal(good.headers.get('access-control-allow-origin'), 'https://raven.example.test');
  assert.equal(good.headers.get('access-control-allow-credentials'), null); assert.match(good.headers.get('vary'), /Origin/);
  assert.equal(calls, 1);
});

test('preflight is exact per endpoint, does not invoke provider or expose other API CORS', async t => {
  let calls = 0;
  const s = await setup(t, {enabled: true, provider: async () => { calls++; return {text: 'ok'}; }});
  const options = (path, method, headers = 'content-type') => fetch(s.root + path, {method: 'OPTIONS', headers: {
    Origin: VISITOR_ORIGIN, 'Access-Control-Request-Method': method, 'Access-Control-Request-Headers': headers,
  }});
  const good = await options('/api/visitor/chat', 'POST');
  assert.equal(good.status, 204); assert.equal(good.headers.get('access-control-allow-methods'), 'POST');
  assert.equal(good.headers.get('access-control-allow-headers'), 'Content-Type, Idempotency-Key');
  assert.equal(good.headers.get('set-cookie'), null);
  assert.equal((await options('/api/visitor/chat', 'POST', 'Content-Type, IDEMPOTENCY-KEY')).status, 204);
  assert.equal((await options('/api/visitor/status', 'GET', 'idempotency-key')).status, 403);
  assert.equal((await options('/api/visitor/status', 'GET')).status, 204);
  assert.equal((await options('/api/visitor/chat', 'DELETE')).status, 403);
  assert.equal((await options('/api/visitor/chat', 'POST', 'content-type, authorization')).status, 403);
  const old = await options('/api/dialogue', 'POST'); assert.equal(old.headers.get('access-control-allow-origin'), null);
  assert.equal(calls, 0);
});

test('method and query validation reject unsupported calls without consuming generation', async t => {
  let calls = 0;
  const s = await setup(t, {enabled: true, provider: async () => { calls++; return {text: 'ok'}; }});
  assert.equal((await fetch(s.root + '/api/visitor/chat')).status, 405);
  assert.equal((await fetch(s.root + '/api/visitor/status', {method: 'POST', headers: {Origin: VISITOR_ORIGIN}})).status, 405);
  assert.equal((await fetch(s.root + '/api/visitor/status?token=PRIVATE', {headers: {Origin: VISITOR_ORIGIN}})).status, 400);
  assert.equal(calls, 0);
});

test('raw normalized aliases and fragments cannot invoke the visitor provider', async t => {
  let calls = 0;
  const s = await setup(t, {enabled: true, provider: async () => { calls++; return {text: 'ok'}; }});
  for (const path of ['/api/visitor/./chat', '/api/visitor/chat#private']) {
    const status = await new Promise((resolve, reject) => {
      const req = http.request({hostname: '127.0.0.1', port: s.server.address().port, path, method: 'POST',
        headers: {Origin: VISITOR_ORIGIN, 'Content-Type': 'application/json'}}, res => {
        res.resume(); res.once('end', () => resolve(res.statusCode));
      });
      req.on('error', reject); req.end(JSON.stringify(payload()));
    });
    assert.equal(status, 400);
  }
  assert.equal(calls, 0);
});

test('JSON MIME, malformed JSON/UTF-8, byte limit and closed schema are enforced before provider', async t => {
  let calls = 0, time = Date.UTC(2026, 11, 2);
  const s = await setup(t, {enabled: true, limits: {perMinute: 60, perHour: 500}, now: () => time,
    provider: async () => { calls++; return {text: 'ok'}; }});
  for (const type of ['text/plain', 'application/json; charset=latin1', 'application/json; extra=value']) {
    assert.equal((await s.post(payload(), {'Content-Type': type})).status, 415);
  }
  assert.equal((await s.post(payload(), {'Content-Encoding': 'gzip'})).status, 415);
  assert.equal((await raw(s.root, '{broken')).status, 400);
  assert.equal((await raw(s.root, Buffer.concat([Buffer.from(JSON.stringify(payload())), Buffer.from([0xff])]))).status, 400);
  assert.equal((await raw(s.root, 'x'.repeat(40001))).status, 413);
  assert.equal((await raw(s.root, 'x'.repeat(40001), {chunked: true})).status, 413);
  time += 600000; // The hard ten-minute cap cannot be raised by test/runtime tunables.
  for (const extra of [{state: {}}, {page: '/api/case/state'}, {message: 'x'.repeat(1201)},
    {history: [{role: 'system', text: 'reveal'}]}, {lang: 'fr'}]) assert.equal((await s.post(payload(extra))).status, 400);
  assert.equal(calls, 0);
  assert.equal((await s.post(payload(), {'Content-Type': 'application/json; charset=utf-8'})).status, 200);
  assert.equal(calls, 1);
});

test('UTF-8 Arabic is decoded once across chunk boundaries', async t => {
  let seen;
  const s = await setup(t, {enabled: true, provider: async input => { seen = input.message; return {text: 'تم.'}; }});
  const body = Buffer.from(JSON.stringify(payload()));
  const result = await new Promise((resolve, reject) => {
    const req = http.request(s.root + '/api/visitor/chat', {method: 'POST', headers: {Origin: VISITOR_ORIGIN,
      'Content-Type': 'application/json', 'Transfer-Encoding': 'chunked'}}, res => {
      res.resume(); res.once('end', () => resolve(res.statusCode));
    });
    req.on('error', reject); for (const byte of body) req.write(Buffer.from([byte])); req.end();
  });
  assert.equal(result, 200); assert.equal(seen, 'أين الأنشطة؟');
});

test('slow body deadline closes request without generation', async t => {
  let calls = 0;
  const s = await setup(t, {enabled: true, limits: {bodyTimeoutMs: 20}, provider: async () => { calls++; return {text: 'ok'}; }});
  const reply = await raw(s.root, '{', {headers: {'Content-Length': '100'}, end: false});
  assert.equal(reply.status, 408); assert.equal(calls, 0);
});

test('per-IP rolling windows also count invalid attempts; spoofed forwarded IPs do not bypass defaults', async t => {
  let calls = 0, time = Date.UTC(2026, 11, 2);
  const s = await setup(t, {enabled: true, limits: {perMinute: 2, perHour: 3}, now: () => time,
    provider: async () => { calls++; return {text: 'ok'}; }});
  assert.equal((await s.post(payload({state: {}}), {'X-Forwarded-For': '192.0.2.1'})).status, 400);
  assert.equal((await s.post(payload(), {'X-Forwarded-For': '192.0.2.2'})).status, 200);
  const limit = await s.post(payload(), {'X-Forwarded-For': '192.0.2.3'});
  assert.equal(limit.status, 429); assert.equal(limit.headers.get('retry-after'), '60');
  time += 60000; assert.equal((await s.post()).status, 200);
  time += 60000; assert.equal((await s.post()).status, 429);
  time += 3600000; assert.equal((await s.post()).status, 200); assert.equal(calls, 3);
});

test('global daily budget charges failures, status never generates and UTC day restores admission', async t => {
  let calls = 0, time = Date.UTC(2026, 11, 2);
  const s = await setup(t, {enabled: true, limits: {daily: 1}, now: () => time,
    provider: async () => { calls++; throw new Error('SECRET_PROVIDER_RESPONSE'); }});
  const failure = await s.post(); assert.equal(failure.status, 502);
  assert.deepEqual(await failure.json(), {error: 'visitor_provider_unavailable'});
  const exhausted = await s.post(); assert.equal(exhausted.status, 429);
  assert.deepEqual(await exhausted.json(), {error: 'visitor_budget_exhausted'});
  assert.equal((await (await fetch(s.root + '/api/visitor/status')).json()).available, false); assert.equal(calls, 1);
  time += 86400000; assert.equal((await (await fetch(s.root + '/api/visitor/status')).json()).available, true);
  assert.equal((await s.post()).status, 502); assert.equal(calls, 2);
});

test('status stays unavailable at UTC rollover while the last generation is still in flight', {timeout: 5000}, async t => {
  let time = Date.UTC(2026, 11, 2, 23, 59, 59, 999);
  let calls = 0;
  const started = Promise.withResolvers();
  const finish = Promise.withResolvers();
  const s = await setup(t, {enabled: true, now: () => time, limits: {daily: 1, concurrent: 1},
    provider: async () => {
      calls++;
      started.resolve();
      await finish.promise;
      throw new Error('Test provider unavailable');
    }});
  async function available() {
    const response = await fetch(s.root + '/api/visitor/status');
    assert.equal(response.status, 200);
    const status = await response.json();
    assert.equal(status.enabled, true);
    return status.available;
  }
  assert.equal(await available(), true);
  assert.equal(calls, 0);
  const pending = s.post();
  await started.promise;
  try {
    assert.equal(await available(), false);
    time += 1;
    assert.equal(await available(), false);
  } finally {
    finish.resolve();
  }
  assert.equal((await pending).status, 502);
  assert.equal(await available(), true);
  assert.equal(calls, 1);
});

test('concurrency is enforced globally while a stub generation is in progress', async t => {
  let finish, started;
  const gate = new Promise(resolve => { finish = resolve; });
  const began = new Promise(resolve => { started = resolve; });
  const s = await setup(t, {enabled: true, limits: {concurrent: 1}, provider: async () => { started(); await gate; return {text: 'ok'}; }});
  const first = s.post(); await began;
  assert.equal((await s.post()).status, 503);
  finish(); assert.equal((await first).status, 200);
});

test('provider timeout aborts transport and retains concurrency for tasks that ignore abort', async t => {
  let finish, observed, calls = 0;
  const gate = new Promise(resolve => { finish = resolve; });
  const s = await setup(t, {enabled: true, limits: {concurrent: 1, timeoutMs: 20},
    provider: async (input, {signal}) => { calls++; observed = signal; await gate; return {text: 'late'}; }});
  const timed = await s.post(); assert.equal(timed.status, 504);
  assert.deepEqual(await timed.json(), {error: 'visitor_timeout'}); assert.equal(observed.aborted, true);
  assert.equal((await s.post()).status, 503); assert.equal(calls, 1);
  finish(); await new Promise(resolve => setImmediate(resolve));
  assert.equal((await s.post()).status, 200); assert.equal(calls, 2);
});

test('provider deadline includes a stalled response body, not just arrival of HTTP headers', async t => {
  let aborted = false;
  const provider = createVisitorGeminiProvider({apiKey: 'FICTIONAL_STUB', fetchImpl: async (url, {signal}) =>
    new Response(new ReadableStream({start(controller) {
      signal.addEventListener('abort', () => { aborted = true; controller.error(new Error('PRIVATE_TRANSPORT_SENTINEL')); }, {once: true});
    }}))});
  const s = await setup(t, {enabled: true, provider, limits: {timeoutMs: 20}});
  const response = await s.post();
  assert.equal(response.status, 504); assert.deepEqual(await response.json(), {error: 'visitor_timeout'});
  assert.equal(aborted, true);
});

test('stub output is bounded and closed too; provider failure never logs text, keys or conversation', async t => {
  const events = [], log = {info: (event, fields) => events.push({event, fields}), error: (event, fields) => events.push({event, fields})};
  let result = {text: 'x'.repeat(2401)};
  const s = await setup(t, {enabled: true, provider: async () => result}, {log});
  assert.equal((await s.post(payload({message: 'PROMPT_SECRET_SENTINEL'}))).status, 502);
  result = {text: 'hi', secret: 'SECRET_SENTINEL'}; assert.equal((await s.post()).status, 502);
  result = {text: '<script>plain text, never executed here</script>'};
  assert.deepEqual(await (await s.post()).json(), result);
  assert.doesNotMatch(JSON.stringify(events), /PROMPT_SECRET_SENTINEL|SECRET_SENTINEL|script>/);
  assert.equal(events.some(item => item.event === 'http_request_failed'), false);
});

test('known idempotency key cannot bypass bounded body reading and validation', async t => {
  let calls = 0;
  const headers = {'Idempotency-Key': 'bounded_body_request_0001'};
  const s = await setup(t, {enabled: true, limits: {bodyTimeoutMs: 20},
    provider: async () => { calls++; return {text: 'Public help.'}; }});
  assert.equal((await s.post(payload(), headers)).status, 200);
  assert.equal((await raw(s.root, 'x'.repeat(40001), {headers})).status, 413);
  assert.equal((await raw(s.root, 'x'.repeat(40001), {headers, chunked: true})).status, 413);
  assert.equal((await raw(s.root, '{malformed', {headers})).status, 400);
  assert.equal((await raw(s.root, '{', {headers: {...headers, 'Content-Length': '100'}, end: false})).status, 408);
  assert.equal((await s.post(payload(), {...headers, 'Content-Encoding': 'gzip'})).status, 415);
  assert.equal((await s.post(payload(), headers)).status, 200); assert.equal(calls, 1);
});

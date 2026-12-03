import test from 'node:test';
import assert from 'node:assert/strict';
import {inspect} from 'node:util';
import {createPreviewServer} from '../src/server.js';
import {visitorAssistantFromEnv} from '../src/visitor-assistant.js';
import {createVisitorGeminiProvider} from '../src/visitor-provider.js';
import {VISITOR_ORIGIN, VisitorError} from '../src/visitor-rules.js';

const apiKey = 'test-key-not-real';

async function startChat(t, visitorAssistant, log) {
  const server = createPreviewServer({visitorAssistant, log});
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.closeAllConnections();
    return new Promise(resolve => server.close(resolve));
  });
  return message => fetch(`http://127.0.0.1:${server.address().port}/api/visitor/chat`, {
    method: 'POST', headers: {Origin: VISITOR_ORIGIN, 'Content-Type': 'application/json'},
    body: JSON.stringify({message, lang: 'en', history: [], page: '/raven/'}),
  });
}

function captureLogs(t) {
  const logs = [];
  const record = (...args) => logs.push(args);
  for (const method of ['debug', 'info', 'log', 'warn', 'error', 'trace', 'dir', 'table']) {
    t.mock.method(console, method, (...args) => record('console.' + method, ...args));
  }
  return {logs, log: {info: record, error: record}};
}

test('Gemini failures return only the public 502 error and keep upstream details out of HTTP responses and logs', async t => {
  const upstreamDetail = 'PRIVATE_UPSTREAM_BODY';
  const visitorURL = 'https://visitor.example.test/help';
  const candidate = {finishReason: 'STOP', content: {parts: [{text: upstreamDetail}]}};
  const cases = [
    ['HTTP 500', () => new Response(upstreamDetail + apiKey, {status: 500}), true],
    ['upstream HTTP 429', () => new Response(upstreamDetail + apiKey, {status: 429})],
    ['transport error', () => { throw new Error(upstreamDetail + apiKey); }],
    ['unknown upstream code', () => { throw new VisitorError(upstreamDetail, 418); }],
    ['invalid JSON', () => new Response('{' + upstreamDetail), true],
    ['response exceeds 65536 bytes', () => new Response(JSON.stringify({candidates: [candidate]}) + ' '.repeat(65536))],
    ['safety stop', () => Response.json({candidates: [{...candidate, finishReason: 'SAFETY'}]})],
    ['multiple candidates', () => Response.json({candidates: [candidate, candidate]})],
    ['non-text part', () => Response.json({candidates: [{...candidate, content: {parts: [{inlineData: {data: upstreamDetail}}]}}]})],
  ];
  const upstreamRequests = [];
  const {logs, log} = captureLogs(t);
  let respond, time = Date.UTC(2026, 11, 2);
  const provider = createVisitorGeminiProvider({apiKey, fetchImpl: async (url, options) => {
    upstreamRequests.push({url, options});
    return respond();
  }});
  const post = await startChat(t, {enabled: true, provider, now: () => time, limits: {concurrent: 1}}, log);

  for (const [label, response, checkSlot] of cases) {
    respond = response;
    time += 3600000;
    const reply = await post('Where can I find ' + visitorURL + '?');
    assert.equal(reply.status, 502, label);
    assert.deepEqual(await reply.json(), {error: 'visitor_provider_unavailable'}, label);
    assert.doesNotMatch(JSON.stringify([...reply.headers]), /test-key-not-real|PRIVATE_UPSTREAM_BODY|generativelanguage\.googleapis\.com/);

    if (checkSlot) {
      respond = () => Response.json({candidates: [{finishReason: 'STOP', content: {parts: [{text: 'Ready'}]}}]});
      const retry = await post('Try again');
      assert.equal(retry.status, 200, 'Slot available immediately after ' + label);
      assert.deepEqual(await retry.json(), {text: 'Ready'});
    }
  }

  assert.equal(upstreamRequests.length, cases.length + 2);
  for (const {url, options} of upstreamRequests) {
    assert.equal(new URL(url).origin, 'https://generativelanguage.googleapis.com');
    assert.equal(options.headers['x-goog-api-key'], apiKey);
    assert.ok(!url.includes(apiKey) && !url.includes(visitorURL));
    assert.ok(!options.body.includes(apiKey));
  }
  assert.equal(logs.filter(([event, fields]) => event === 'http_request' && fields.status === 502).length, cases.length);
  const serializedLogs = inspect(logs, {depth: null});
  for (const privateValue of [apiKey, visitorURL, upstreamDetail, upstreamRequests[0].url]) {
    assert.ok(!serializedLogs.includes(privateValue), 'Logs must contain only public request metadata');
  }
});

test('HTTP timeout logs the 504 without exposing credentials or upstream details', {timeout: 5000}, async t => {
  t.mock.timers.enable({apis: ['setTimeout']});
  const timeoutMs = 25;
  const started = Promise.withResolvers();
  const {logs, log} = captureLogs(t);
  const visitorURL = 'https://visitor.example.test/timeout';
  const upstreamDetail = 'PRIVATE_TIMEOUT_DETAIL';
  const provider = createVisitorGeminiProvider({apiKey, fetchImpl: (url, {headers, signal}) => {
    return new Promise((resolve, reject) => {
      const failure = new Error([upstreamDetail, url, headers['x-goog-api-key']].join(' '));
      signal.addEventListener('abort', () => reject(failure), {once: true});
      started.resolve({url, signal});
    });
  }});
  const post = await startChat(t, {enabled: true, provider, limits: {timeoutMs}}, log);
  const pending = post('Where can I find ' + visitorURL + '?');
  const {url, signal} = await started.promise;
  t.mock.timers.tick(timeoutMs);
  assert.equal(signal.aborted, true);
  const reply = await pending;
  assert.equal(reply.status, 504);
  assert.deepEqual(await reply.json(), {error: 'visitor_timeout'});
  assert.equal(logs.filter(([event, fields]) => event === 'http_request' && fields.status === 504).length, 1);
  const observed = JSON.stringify([...reply.headers]) + inspect(logs, {depth: null});
  for (const privateValue of [apiKey, visitorURL, upstreamDetail, url]) {
    assert.ok(!observed.includes(privateValue), 'Timeout headers and logs must contain only public metadata');
  }
});

test('markup in a Gemini text part reaches the visitor as a JSON string', async t => {
  const text = '<em>Public help</em>';
  const provider = createVisitorGeminiProvider({apiKey, fetchImpl: async () =>
    Response.json({candidates: [{finishReason: 'STOP', content: {parts: [{text}]}}]})});
  const post = await startChat(t, {enabled: true, provider});
  const reply = await post('Where is the studio?');
  assert.equal(reply.status, 200);
  assert.equal(reply.headers.get('content-type'), 'application/json; charset=utf-8');
  assert.deepEqual(await reply.json(), {text});
});

test('environment enablement is literal and the visitor credential length limit is inclusive', () => {
  const env = {VISITOR_AI_ENABLED: 'true', VISITOR_GEMINI_API_KEY: apiKey};
  for (const flag of ['TRUE', 'True', ' true', 'true ', true]) {
    assert.deepEqual(visitorAssistantFromEnv({...env, VISITOR_AI_ENABLED: flag}), {enabled: false});
  }
  for (const key of ['test key', 'x'.repeat(513)]) {
    assert.deepEqual(visitorAssistantFromEnv({...env, VISITOR_GEMINI_API_KEY: key}), {enabled: false});
  }
  assert.equal(visitorAssistantFromEnv({...env, VISITOR_GEMINI_API_KEY: 'x'.repeat(512)}).enabled, true);
  for (const model of ['other-model', 'gemini-', 'gemini-name_1', 'gemini-' + 'x'.repeat(75)]) {
    assert.deepEqual(visitorAssistantFromEnv({...env, VISITOR_GEMINI_MODEL: model}), {enabled: false});
  }
  assert.equal(visitorAssistantFromEnv({...env, VISITOR_GEMINI_MODEL: 'gemini-' + 'x'.repeat(74)}).enabled, true);
});

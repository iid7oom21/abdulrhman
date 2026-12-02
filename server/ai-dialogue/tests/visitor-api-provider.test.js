import test from 'node:test';
import assert from 'node:assert/strict';
import {createPreviewServer} from '../src/server.js';
import {visitorAssistantFromEnv} from '../src/visitor-assistant.js';
import {createVisitorGeminiProvider} from '../src/visitor-provider.js';
import {VISITOR_ORIGIN} from '../src/visitor-rules.js';

const apiKey = 'test-key-not-real';

test('Gemini failures return only the public 502 error and keep upstream details out of HTTP responses and logs', async t => {
  const upstreamDetail = 'PRIVATE_UPSTREAM_BODY';
  const visitorURL = 'https://visitor.example.test/help';
  const candidate = {finishReason: 'STOP', content: {parts: [{text: upstreamDetail}]}};
  const cases = [
    ['HTTP 500', () => new Response(upstreamDetail + apiKey, {status: 500})],
    ['transport error', () => { throw new Error(upstreamDetail + apiKey); }],
    ['invalid JSON', () => new Response('{' + upstreamDetail)],
    ['response exceeds 65536 bytes', () => new Response(JSON.stringify({candidates: [candidate]}) + ' '.repeat(65536))],
    ['safety stop', () => Response.json({candidates: [{...candidate, finishReason: 'SAFETY'}]})],
    ['multiple candidates', () => Response.json({candidates: [candidate, candidate]})],
    ['non-text part', () => Response.json({candidates: [{...candidate, content: {parts: [{inlineData: {data: upstreamDetail}}]}}]})],
  ];
  const upstreamRequests = [], logs = [];
  const log = {info: (...args) => logs.push(args), error: (...args) => logs.push(args)};
  let respond, time = Date.UTC(2026, 11, 2);
  const provider = createVisitorGeminiProvider({apiKey, fetchImpl: async (url, options) => {
    upstreamRequests.push({url, options});
    return respond();
  }});
  const server = createPreviewServer({visitorAssistant: {enabled: true, provider, now: () => time}, log});
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));

  for (const [label, response] of cases) {
    respond = response;
    time += 3600000;
    const reply = await fetch(`http://127.0.0.1:${server.address().port}/api/visitor/chat`, {
      method: 'POST', headers: {Origin: VISITOR_ORIGIN, 'Content-Type': 'application/json'},
      body: JSON.stringify({message: 'Where can I find ' + visitorURL + '?', lang: 'en', history: [], page: '/raven/'}),
    });
    assert.equal(reply.status, 502, label);
    assert.deepEqual(await reply.json(), {error: 'visitor_provider_unavailable'}, label);
    assert.doesNotMatch(JSON.stringify([...reply.headers]), /test-key-not-real|PRIVATE_UPSTREAM_BODY|generativelanguage\.googleapis\.com/);
  }

  assert.equal(upstreamRequests.length, cases.length);
  for (const {url, options} of upstreamRequests) {
    assert.equal(new URL(url).origin, 'https://generativelanguage.googleapis.com');
    assert.equal(options.headers['x-goog-api-key'], apiKey);
    assert.ok(!url.includes(apiKey) && !url.includes(visitorURL));
    assert.ok(!options.body.includes(apiKey));
  }
  assert.equal(logs.filter(([event, fields]) => event === 'http_request' && fields.status === 502).length, cases.length);
  const serializedLogs = JSON.stringify(logs);
  for (const privateValue of [apiKey, visitorURL, upstreamDetail, upstreamRequests[0].url]) {
    assert.ok(!serializedLogs.includes(privateValue), 'Logs must contain only public request metadata');
  }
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
  assert.deepEqual(visitorAssistantFromEnv({...env, VISITOR_GEMINI_MODEL: 'other-model'}), {enabled: false});
});

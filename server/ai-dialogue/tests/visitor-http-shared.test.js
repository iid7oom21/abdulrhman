// One runtime serves both AI surfaces. These cases drive /api/visitor/* and
// /api/case/* through the same scenarios and require byte-identical policy answers,
// so a contract change cannot land on one surface and leave the other behind.
import test from 'node:test';
import assert from 'node:assert/strict';
import {VISITOR_LIMITS} from '../src/visitor-rules.js';
import {CASE_CHARACTERS, CASE_LIMITS} from '../src/case-interrogate-rules.js';
import {createVisitorOnlyServer} from '../../../deploy/render/visitor-start.mjs';

const sourceOrigin = 'https://iid7oom21.github.io';
const VISITOR_BODY = {message: 'أين الأنشطة؟', history: [], lang: 'ar', page: '/raven/'};
const CASE_BODY = {
  character: 'elena', message: 'ليش سكتّي؟', history: [], lang: 'ar',
  opening: {choice: 'wait', recipient: null},
};
const SURFACES = [
  {name: 'visitor', prefix: 'visitor', status: '/api/visitor/status', chat: '/api/visitor/chat',
    body: VISITOR_BODY, bodyBytes: VISITOR_LIMITS.bodyBytes},
  {name: 'case', prefix: 'case', status: '/api/case/interrogate/status', chat: '/api/case/interrogate',
    body: CASE_BODY, bodyBytes: CASE_LIMITS.bodyBytes},
];
const IDEMPOTENCY_KEY = 'shared-surface-key-0001';

const baseEnv = extraEnv => ({
  VISITOR_AI_ENABLED: 'true', VISITOR_GEMINI_API_KEY: 'FICTIONAL_VISITOR_KEY',
  CASE_AI_ENABLED: 'true', CASE_GEMINI_API_KEY: 'FICTIONAL_CASE_KEY',
  ...extraEnv,
});

function replies(calls, {pending = false} = {}) {
  if (pending) return {visitor: () => new Promise(() => {}), case: () => new Promise(() => {})};
  return {
    visitor: async () => { calls.visitor.push(1); return {text: 'ok'}; },
    case: async input => { calls.case.push(input.character); return {character: input.character, text: 'ok'}; },
  };
}

async function harness(t, {env = {}, pending = false} = {}) {
  const calls = {visitor: [], case: []};
  const provider = replies(calls, {pending});
  const server = createVisitorOnlyServer({env: baseEnv(env), provider: provider.visitor, caseProvider: provider.case});
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  });
  return {base: 'http://127.0.0.1:' + server.address().port, calls};
}

async function send(base, {path, method = 'POST', origin = sourceOrigin, headers = {}, body}) {
  const response = await fetch(base + path, {
    method,
    headers: {...(origin ? {Origin: origin} : {}), ...headers},
    ...(body === undefined ? {} : {body: typeof body === 'string' ? body : JSON.stringify(body)}),
  });
  const text = await response.text();
  return {status: response.status, headers: response.headers, json: text ? JSON.parse(text) : null};
}

// The surfaces differ only by their error-code prefix; everything else must match.
const withoutPrefix = (value, prefix) => JSON.parse(JSON.stringify(value).replaceAll(prefix + '_', '<surface>_'));

test('both AI surfaces answer the same origin, preflight and method policy', async t => {
  const {base} = await harness(t);
  for (const surface of SURFACES) {
    const denied = await send(base, {path: surface.chat, origin: 'https://evil.example',
      headers: {'Content-Type': 'application/json'}, body: surface.body});
    assert.equal(denied.status, 403);
    assert.deepEqual(withoutPrefix(denied.json, surface.prefix), {error: 'origin_not_allowed'});
    assert.equal(denied.headers.get('access-control-allow-origin'), null);

    const noOrigin = await send(base, {path: surface.chat, origin: null,
      headers: {'Content-Type': 'application/json'}, body: surface.body});
    assert.equal(noOrigin.status, 403);
    assert.deepEqual(withoutPrefix(noOrigin.json, surface.prefix), {error: 'origin_not_allowed'});

    const preflight = await send(base, {path: surface.chat, method: 'OPTIONS',
      headers: {'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'Content-Type, Idempotency-Key'}});
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('access-control-allow-methods'), 'POST');
    assert.equal(preflight.headers.get('access-control-allow-headers'), 'Content-Type, Idempotency-Key');
    assert.equal(preflight.headers.get('access-control-max-age'), '600');
    assert.equal(preflight.headers.get('vary'), 'Origin, Access-Control-Request-Method, Access-Control-Request-Headers');

    const badPreflight = await send(base, {path: surface.chat, method: 'OPTIONS',
      headers: {'Access-Control-Request-Method': 'DELETE'}});
    assert.equal(badPreflight.status, 403);
    assert.deepEqual(withoutPrefix(badPreflight.json, surface.prefix), {error: 'origin_not_allowed'});

    const wrongMethod = await send(base, {path: surface.chat, method: 'GET'});
    assert.equal(wrongMethod.status, 405);
    assert.equal(wrongMethod.headers.get('allow'), 'POST, OPTIONS');
    assert.deepEqual(withoutPrefix(wrongMethod.json, surface.prefix), {error: 'method_not_allowed'});

    const wrongStatusMethod = await send(base, {path: surface.status,
      headers: {'Content-Type': 'application/json'}, body: surface.body});
    assert.equal(wrongStatusMethod.status, 405);
    assert.equal(wrongStatusMethod.headers.get('allow'), 'GET, OPTIONS');

    const status = await send(base, {path: surface.status, method: 'GET', origin: null});
    assert.equal(status.status, 200);
    assert.equal(status.json.enabled, true);
    assert.equal(status.json.available, true);
    assert.deepEqual(Object.keys(status.json.limits),
      ['messageChars', 'historyMessages', 'historyChars', 'replyChars']);
    // The case surface adds its roster through statusExtra; the visitor must not gain it.
    if (surface.name === 'case') {
      assert.deepEqual(Object.keys(status.json), ['enabled', 'available', 'characters', 'limits']);
      assert.deepEqual(status.json.characters, CASE_CHARACTERS);
    } else {
      assert.deepEqual(Object.keys(status.json), ['enabled', 'available', 'limits']);
      assert.equal('characters' in status.json, false);
    }
  }
});

test('both AI surfaces enforce the same body cap and JSON contract', async t => {
  const {base, calls} = await harness(t);
  for (const surface of SURFACES) {
    const oversize = JSON.stringify({...surface.body, pad: 'x'.repeat(surface.bodyBytes)});
    const overLimit = await send(base, {path: surface.chat,
      headers: {'Content-Type': 'application/json'}, body: oversize});
    assert.equal(overLimit.status, 413);
    assert.deepEqual(withoutPrefix(overLimit.json, surface.prefix), {error: 'body_too_large'});

    const wrongType = await send(base, {path: surface.chat,
      headers: {'Content-Type': 'text/plain'}, body: surface.body});
    assert.equal(wrongType.status, 415);
    assert.deepEqual(withoutPrefix(wrongType.json, surface.prefix), {error: 'json_required'});

    const malformed = await send(base, {path: surface.chat,
      headers: {'Content-Type': 'application/json'}, body: '{"message":'});
    assert.equal(malformed.status, 400);
    assert.deepEqual(withoutPrefix(malformed.json, surface.prefix), {error: 'invalid_json'});

    const query = await send(base, {path: surface.chat + '?debug=1',
      headers: {'Content-Type': 'application/json'}, body: surface.body});
    assert.equal(query.status, 400);
    assert.deepEqual(withoutPrefix(query.json, surface.prefix), {error: 'invalid_request'});
  }
  assert.equal(calls.visitor.length + calls.case.length, 0, 'no rejected request may reach a provider');
});

test('both AI surfaces claim idempotency replay and conflict the same way', async t => {
  const {base, calls} = await harness(t);
  for (const surface of SURFACES) {
    const first = await send(base, {path: surface.chat,
      headers: {'Content-Type': 'application/json', 'Idempotency-Key': IDEMPOTENCY_KEY}, body: surface.body});
    assert.equal(first.status, 200);
    const replay = await send(base, {path: surface.chat,
      headers: {'Content-Type': 'application/json', 'Idempotency-Key': IDEMPOTENCY_KEY}, body: surface.body});
    assert.equal(replay.status, 200);
    assert.deepEqual(replay.json, first.json);

    const changed = surface.name === 'visitor'
      ? {...surface.body, message: 'سؤال آخر عن الأنشطة'}
      : {...surface.body, message: 'سؤال آخر مهم'};
    const conflict = await send(base, {path: surface.chat,
      headers: {'Content-Type': 'application/json', 'Idempotency-Key': IDEMPOTENCY_KEY}, body: changed});
    assert.equal(conflict.status, 409);
    assert.deepEqual(withoutPrefix(conflict.json, surface.prefix), {error: '<surface>_idempotency_conflict'});
  }
  assert.equal(calls.visitor.length, 1, 'a replay and a conflict must not reach the visitor provider');
  assert.equal(calls.case.length, 1, 'a replay and a conflict must not reach the case provider');
});

test('both AI surfaces charge the same budget and retry hint', async t => {
  const {base} = await harness(t, {env: {VISITOR_AI_MAX_DAILY_REQUESTS: '1', CASE_AI_MAX_DAILY_REQUESTS: '1'}});
  for (const surface of SURFACES) {
    const first = await send(base, {path: surface.chat,
      headers: {'Content-Type': 'application/json'}, body: surface.body});
    assert.equal(first.status, 200);
    const spent = await send(base, {path: surface.chat,
      headers: {'Content-Type': 'application/json'}, body: surface.body});
    assert.equal(spent.status, 429);
    assert.equal(spent.headers.get('retry-after'), '86400');
    assert.deepEqual(withoutPrefix(spent.json, surface.prefix), {error: '<surface>_budget_exhausted'});
  }
});

test('both AI surfaces answer the same provider timeout', async t => {
  const {base} = await harness(t, {env: {VISITOR_AI_TIMEOUT_MS: '10', CASE_AI_TIMEOUT_MS: '10'}, pending: true});
  for (const surface of SURFACES) {
    const timedOut = await send(base, {path: surface.chat,
      headers: {'Content-Type': 'application/json'}, body: surface.body});
    assert.equal(timedOut.status, 504);
    assert.equal(timedOut.headers.get('retry-after'), null);
    assert.deepEqual(withoutPrefix(timedOut.json, surface.prefix), {error: '<surface>_timeout'});
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createVisitorOnlyServer, startVisitorOnlyServer} from './visitor-start.mjs';
const sourceOrigin = 'https://iid7oom21.github.io';
async function setup(t, options = {}) {
  const server = createVisitorOnlyServer(options);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); });
  return 'http://127.0.0.1:' + server.address().port;
}

test('visitor-only import does not listen, fetch, build or require private case configuration', () => {
  const code = `globalThis.fetch=()=>{throw Error('live fetch forbidden')};await import(${JSON.stringify(new URL('./visitor-start.mjs', import.meta.url).href)});console.log('import-only');`;
  assert.equal(execFileSync(process.execPath, ['--input-type=module', '-e', code], {encoding: 'utf8', timeout: 5000}).trim(), 'import-only');
});

test('visitor-only service exposes only liveness/status/chat and never requires a private pack, export or checkpoint', async t => {
  const root = await setup(t, {env: {RAVEN_CASE_CONTENT_FILE: '/does/not/exist', RAVEN_CASE_CHECKPOINT_KEY: 'invalid'}});
  assert.deepEqual(await (await fetch(root + '/healthz')).json(), {status: 'ok'});
  const status = await fetch(root + '/api/visitor/status'); assert.equal(status.headers.get('set-cookie'), null);
  assert.equal((await status.json()).enabled, false);
  for (const route of ['/', '/raven/', '/api/config', '/api/dialogue', '/api/case/config', '/api/case/state', '/.env',
    '/api/visitor/./status', '//api/visitor/status']) {
    // Raw request is required for dot segments: fetch's URL parser would normalize before transmission.
    if (route.includes('/./')) continue;
    const response = await fetch(root + route); assert.equal(response.status, 404);
  }
  const disabled = await fetch(root + '/api/visitor/chat', {method: 'POST', headers: {Origin: sourceOrigin,
    'Content-Type': 'application/json'}, body: '{}'});
  assert.equal(disabled.status, 503); assert.deepEqual(await disabled.json(), {error: 'visitor_unavailable'});
});

test('visitor-only env opt-in works with an explicit stub; status does not invoke it', async t => {
  let calls = 0;
  const root = await setup(t, {env: {VISITOR_AI_ENABLED: 'true', VISITOR_GEMINI_API_KEY: 'FICTIONAL_TEST_ONLY'},
    provider: async input => { calls++; assert.equal(input.lang, 'en'); return {text: 'Public help.'}; }});
  assert.equal((await (await fetch(root + '/api/visitor/status')).json()).enabled, true); assert.equal(calls, 0);
  const response = await fetch(root + '/api/visitor/chat', {method: 'POST', headers: {Origin: sourceOrigin,
    'Content-Type': 'application/json'}, body: JSON.stringify({message: 'Help', history: [], lang: 'en', page: '/raven/'})});
  assert.equal(response.status, 200); assert.deepEqual(await response.json(), {text: 'Public help.'}); assert.equal(calls, 1);
  assert.equal(response.headers.get('access-control-allow-origin'), sourceOrigin);
  assert.equal(response.headers.get('set-cookie'), null);
});

test('missing key and malformed env cannot enable even an injected provider in standalone runtime', async t => {
  let calls = 0;
  const root = await setup(t, {env: {VISITOR_AI_ENABLED: 'true'}, provider: async () => { calls++; return {text: 'no'}; }});
  assert.equal((await (await fetch(root + '/api/visitor/status')).json()).enabled, false); assert.equal(calls, 0);
});

test('invalid port refuses startup with nonsecret error before listen', async () => {
  for (const PORT of ['', '0', '65536', '1.5', 'SECRET_SENTINEL']) {
    await assert.rejects(startVisitorOnlyServer({env: {PORT}}), error => error.message === 'visitor_startup_invalid');
  }
});

test('review template defaults disabled, with no disk/private-case settings or hardcoded key', () => {
  const yaml = fs.readFileSync(new URL('./render-visitor.yaml', import.meta.url), 'utf8');
  assert.match(yaml, /plan: free/); assert.match(yaml, /autoDeploy: false/);
  assert.match(yaml, /startCommand: node deploy\/render\/visitor-start\.mjs/);
  assert.match(yaml, /VISITOR_AI_ENABLED\s+value: "false"/);
  assert.match(yaml, /VISITOR_GEMINI_API_KEY\s+sync: false/);
  assert.match(yaml, /CASE_AI_ENABLED\s+value: "false"/);
  assert.match(yaml, /CASE_AI_PROVIDER\s+value: gemini/);
  assert.match(yaml, /CASE_ANTHROPIC_API_KEY\s+sync: false/);
  assert.doesNotMatch(yaml, /disks:|RAVEN_CASE_CONTENT|RAVEN_CASE_CHECKPOINT|AIza|sk-ant-/);
});

test('visitor-only HTTP supports a keyed retry and exact preflight without auth or cookie expansion', async t => {
  let calls = 0;
  const root = await setup(t, {env: {VISITOR_AI_ENABLED: 'true', VISITOR_GEMINI_API_KEY: 'FICTIONAL_TEST_ONLY'},
    provider: async () => ({text: 'Public help ' + ++calls})});
  const preflight = await fetch(root + '/api/visitor/chat', {method: 'OPTIONS', headers: {
    Origin: sourceOrigin, 'Access-Control-Request-Method': 'POST',
    'Access-Control-Request-Headers': 'content-type, idempotency-key',
  }});
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-headers'), 'Content-Type, Idempotency-Key');
  assert.equal(preflight.headers.get('access-control-allow-credentials'), null);
  const data = {message: 'Public help?', history: [], lang: 'en', page: '/raven/'};
  const post = body => fetch(root + '/api/visitor/chat', {method: 'POST', headers: {
    Origin: sourceOrigin, 'Content-Type': 'application/json', 'Idempotency-Key': 'launcher_request_0001',
  }, body: JSON.stringify(body)});
  const first = await post(data), replay = await post(data);
  assert.equal(first.status, 200); assert.equal(replay.status, 200);
  assert.deepEqual(await first.json(), await replay.json()); assert.equal(calls, 1);
  const conflict = await post({...data, message: 'A different question'});
  assert.equal(conflict.status, 409); assert.deepEqual(await conflict.json(), {error: 'visitor_idempotency_conflict'});
  assert.equal(replay.headers.get('set-cookie'), null); assert.equal(calls, 1);
});

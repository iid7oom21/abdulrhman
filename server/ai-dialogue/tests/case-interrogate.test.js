import test from 'node:test';
import assert from 'node:assert/strict';
import {validateCaseInterrogateRequest, CASE_CHARACTERS} from '../src/case-interrogate-rules.js';
import {buildCaseSystemInstruction, createCaseGeminiProvider} from '../src/case-interrogate-provider.js';
import {caseInterrogateFromEnv} from '../src/case-interrogate.js';
import {createVisitorOnlyServer} from '../../../deploy/render/visitor-start.mjs';

const sourceOrigin = 'https://iid7oom21.github.io';

async function setup(t, options = {}) {
  const server = createVisitorOnlyServer(options);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); });
  return 'http://127.0.0.1:' + server.address().port;
}

test('case interrogation env opt-in is strictly isolated from visitor key', () => {
  assert.equal(caseInterrogateFromEnv({
    VISITOR_AI_ENABLED: 'true',
    VISITOR_GEMINI_API_KEY: 'FICTIONAL_VISITOR_ONLY',
  }).enabled, false);
  assert.equal(caseInterrogateFromEnv({
    CASE_AI_ENABLED: 'true',
    VISITOR_GEMINI_API_KEY: 'FICTIONAL_VISITOR_ONLY',
  }).enabled, false);
  const enabled = caseInterrogateFromEnv({
    CASE_AI_ENABLED: 'true',
    CASE_GEMINI_API_KEY: 'FICTIONAL_CASE_ONLY',
  });
  assert.equal(enabled.enabled, true);
  assert.equal(enabled.model, 'gemini-3.5-flash-lite');
});

test('validation enforces character roster, recipient-choice consistency and bounded history', () => {
  const valid = validateCaseInterrogateRequest({
    character: 'elena',
    message: 'ليش سكتّي؟',
    history: [{role: 'user', text: 'مرحبًا'}, {role: 'character', text: 'تفضل.'}],
    lang: 'ar',
    opening: {choice: 'precise', recipient: 'jonas'},
  });
  assert.equal(valid.character, 'elena');
  assert.equal(valid.opening.recipient, 'jonas');

  assert.throws(() => validateCaseInterrogateRequest({
    character: 'victor',
    message: 'مرحبا',
    history: [],
    lang: 'ar',
    opening: {choice: 'wait', recipient: null},
  }));
  assert.throws(() => validateCaseInterrogateRequest({
    character: 'jonas',
    message: 'مرحبا',
    history: [],
    lang: 'ar',
    opening: {choice: 'wait', recipient: 'jonas'},
  }));
  assert.throws(() => validateCaseInterrogateRequest({
    character: 'jonas',
    message: 'مرحبا',
    history: [],
    lang: 'ar',
    opening: {choice: 'precise', recipient: null},
  }));
});

test('system instruction strictly enforces four-layer character knowledge isolation', () => {
  const jonasPrompt = buildCaseSystemInstruction({
    character: 'jonas',
    lang: 'ar',
    opening: {choice: 'precise', recipient: 'jonas'},
  });
  const clairePrompt = buildCaseSystemInstruction({
    character: 'claire',
    lang: 'ar',
    opening: {choice: 'precise', recipient: 'jonas'},
  });
  const mateoPrompt = buildCaseSystemInstruction({
    character: 'mateo',
    lang: 'ar',
    opening: {choice: 'lie', recipient: 'both'},
  });
  const privateDraftPrompt = buildCaseSystemInstruction({
    character: 'jonas',
    lang: 'ar',
    opening: {choice: 'lie', recipient: 'draft'},
  });

  assert.match(jonasPrompt, /You RECEIVED the player's written draft clarification/);
  assert.match(clairePrompt, /You did NOT receive any written draft/);
  assert.match(mateoPrompt, /NOTHING\. You were not in the hall/);
  assert.match(privateDraftPrompt, /kept it to themselves\. You did NOT receive it/);
});

test('case Gemini provider uses header key, gemini-3.5-flash-lite thinkingConfig MINIMAL, and wraps all turns', async () => {
  let captured;
  const provider = createCaseGeminiProvider({
    apiKey: 'FICTIONAL_CASE_SENTINEL',
    fetchImpl: async (url, options) => {
      captured = {url, options};
      return new Response(JSON.stringify({
        candidates: [{finishReason: 'STOP', content: {parts: [{text: 'ما فيه مقارنة الليلة.', thoughtSignature: 'sig_1'}]}}],
      }), {status: 200, headers: {'content-type': 'application/json'}});
    },
  });
  const reply = await provider({
    character: 'claire',
    message: 'وش صار؟',
    history: [{role: 'user', text: 'مساء الخير'}, {role: 'character', text: 'تفضل.'}],
    lang: 'ar',
    opening: {choice: 'wait', recipient: null},
  }, {signal: new AbortController().signal});

  assert.deepEqual(reply, {character: 'claire', text: 'ما فيه مقارنة الليلة.'});
  assert.equal(captured.url, 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent');
  assert.equal(captured.options.headers['x-goog-api-key'], 'FICTIONAL_CASE_SENTINEL');
  const body = JSON.parse(captured.options.body);
  assert.deepEqual(body.generationConfig.thinkingConfig, {thinkingLevel: 'MINIMAL'});
  assert.match(body.contents[0].parts[0].text, /^<player_input>.*<\/player_input>$/);
  assert.match(body.contents[1].parts[0].text, /^<prior_reply>.*<\/prior_reply>$/);
  assert.match(body.contents[2].parts[0].text, /^<player_input>.*<\/player_input>$/);
});

test('standalone server serves isolated /api/case/interrogate routes with CORS, status, and idempotency', async t => {
  let caseCalls = 0;
  let visitorCalls = 0;
  const root = await setup(t, {
    env: {
      VISITOR_AI_ENABLED: 'true',
      VISITOR_GEMINI_API_KEY: 'FICTIONAL_VISITOR_KEY',
      CASE_AI_ENABLED: 'true',
      CASE_GEMINI_API_KEY: 'FICTIONAL_CASE_KEY',
    },
    provider: async () => ({text: 'Visitor ' + ++visitorCalls}),
    caseProvider: async input => ({character: input.character, text: 'رد ' + input.character + ' #' + ++caseCalls}),
  });

  const statusRes = await fetch(root + '/api/case/interrogate/status', {headers: {Origin: sourceOrigin}});
  assert.equal(statusRes.status, 200);
  const statusJson = await statusRes.json();
  assert.equal(statusJson.enabled, true);
  assert.deepEqual(statusJson.characters, [...CASE_CHARACTERS]);
  assert.equal(statusRes.headers.get('access-control-allow-origin'), sourceOrigin);
  assert.equal(caseCalls, 0);

  const preflight = await fetch(root + '/api/case/interrogate', {
    method: 'OPTIONS',
    headers: {
      Origin: sourceOrigin,
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type, idempotency-key',
    },
  });
  assert.equal(preflight.status, 204);

  const payload = {
    character: 'elena',
    message: 'ليش سكتّي؟',
    history: [],
    lang: 'ar',
    opening: {choice: 'precise', recipient: 'jonas'},
  };
  const post = body => fetch(root + '/api/case/interrogate', {
    method: 'POST',
    headers: {Origin: sourceOrigin, 'Content-Type': 'application/json', 'Idempotency-Key': 'case_interrogate_req_0001'},
    body: JSON.stringify(body),
  });
  const first = await post(payload);
  const replay = await post(payload);
  assert.equal(first.status, 200);
  assert.equal(replay.status, 200);
  assert.deepEqual(await first.json(), {character: 'elena', text: 'رد elena #1'});
  assert.deepEqual(await replay.json(), {character: 'elena', text: 'رد elena #1'});
  assert.equal(caseCalls, 1);
  assert.equal(visitorCalls, 0);

  const badOrigin = await fetch(root + '/api/case/interrogate', {
    method: 'POST',
    headers: {Origin: 'https://evil.example', 'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
  });
  assert.equal(badOrigin.status, 403);
});

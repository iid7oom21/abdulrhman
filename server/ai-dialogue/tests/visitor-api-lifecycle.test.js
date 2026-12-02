import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {Readable} from 'node:stream';
import {createVisitorAssistant} from '../src/visitor-assistant.js';
import {createVisitorGeminiProvider} from '../src/visitor-provider.js';
import {VISITOR_ORIGIN, VISITOR_LIMITS} from '../src/visitor-rules.js';

// Supply the same request events as HTTP without opening a listening socket.
async function chat(assistant, headers = {}) {
  const path = '/api/visitor/chat';
  const body = {message: 'Where are the activities?', history: [], lang: 'en', page: '/raven/'};
  const req = Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]), {
    method: 'POST', url: path, socket: {remoteAddress: '127.0.0.1'},
    headers: {origin: VISITOR_ORIGIN, 'content-type': 'application/json', ...headers},
  });
  let status, data;
  const res = Object.assign(new EventEmitter(), {
    setHeader() {},
    writeHead(code) { status = code; },
    end(text) { data = JSON.parse(text); this.writableEnded = true; },
  });
  assert.equal(await assistant.handle(req, res, new URL(path, VISITOR_ORIGIN)), true);
  return {status, data};
}

test('close aborts active generation, discards a late success and rejects subsequent chat', async t => {
  const started = Promise.withResolvers(), late = Promise.withResolvers();
  let calls = 0;
  const assistant = createVisitorAssistant({enabled: true, now: () => 0, provider: (_, {signal}) => {
    calls++;
    started.resolve(signal);
    return late.promise;
  }});
  t.after(() => { assistant.close(); late.resolve({text: 'Finished after close'}); });
  const pending = chat(assistant);
  const signal = await started.promise;
  assistant.close();
  assert.equal(signal.aborted, true);
  late.resolve({text: 'Finished after close'});
  const unavailable = {status: 503, data: {error: 'visitor_unavailable'}};
  assert.deepEqual(await chat(assistant), unavailable);
  assert.deepEqual(await pending, unavailable);
  assert.equal(calls, 1);
});

test('the fake deadline aborts Gemini fetch and frees its slot once the transport settles', async t => {
  t.mock.timers.enable({apis: ['setTimeout', 'Date'], now: 0});
  const started = Promise.withResolvers();
  let calls = 0;
  const provider = createVisitorGeminiProvider({apiKey: 'test-key-not-real', fetchImpl: (_, {signal}) => {
    if (++calls === 1) {
      return new Promise((resolve, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason), {once: true});
        started.resolve(signal);
      });
    }
    return Response.json({candidates: [{finishReason: 'STOP', content: {parts: [{text: 'Ready'}]}}]});
  }});
  const assistant = createVisitorAssistant({enabled: true, provider, now: Date.now, limits: {concurrent: 1}});
  t.after(() => assistant.close());
  const pending = chat(assistant);
  const signal = await started.promise;
  t.mock.timers.tick(VISITOR_LIMITS.timeoutMs - 1);
  assert.equal(signal.aborted, false);
  t.mock.timers.tick(1);
  assert.equal(signal.aborted, true);
  assert.deepEqual(await pending, {status: 504, data: {error: 'visitor_timeout'}});
  assert.deepEqual(await chat(assistant), {status: 200, data: {text: 'Ready'}});
  assert.equal(calls, 2);
});

test('close completes a keyed pending request even while its provider is still settling', async t => {
  t.mock.timers.enable({apis: ['setTimeout']});
  const started = Promise.withResolvers(), late = Promise.withResolvers();
  const assistant = createVisitorAssistant({enabled: true, now: () => 0, provider: () => {
    started.resolve();
    return late.promise;
  }});
  t.after(() => { assistant.close(); late.resolve({text: 'Late reply'}); });
  const pending = chat(assistant, {'idempotency-key': 'pending_request_01'});
  await started.promise;
  assistant.close();
  // If shutdown leaves the claim waiting, its deadline would return 504.
  t.mock.timers.tick(VISITOR_LIMITS.timeoutMs);
  assert.deepEqual(await pending, {status: 503, data: {error: 'visitor_unavailable'}});
});

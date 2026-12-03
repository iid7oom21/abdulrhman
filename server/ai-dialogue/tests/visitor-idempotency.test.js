import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {createPreviewServer} from '../src/server.js';
import {VISITOR_LIMITS, VISITOR_ORIGIN} from '../src/visitor-rules.js';
import {createVisitorReplayCache, visitorIdempotencyKey, VISITOR_REPLAY_LIMITS} from '../src/visitor-idempotency.js';

const payload = extra => ({message: 'Public help?', history: [], lang: 'en', page: '/raven/', ...extra});
const key = number => 'request_' + String(number).padStart(16, '0');
const keyed = number => ({'Idempotency-Key': key(number)});
const deferred = () => {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return {promise, resolve};
};
async function setup(t, options = {}) {
  const server = createPreviewServer({visitorAssistant: {enabled: true, provider: async () => ({text: 'Public help.'}), ...options}});
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); });
  const root = 'http://127.0.0.1:' + server.address().port;
  const post = (data = payload(), headers = {}, localAddress = '127.0.0.1') => new Promise((resolve, reject) => {
    const req = http.request(root + '/api/visitor/chat', {method: 'POST', localAddress, headers: {
      Origin: VISITOR_ORIGIN, 'Content-Type': 'application/json', ...headers,
    }}, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({status: res.statusCode, headers: res.headers,
        data: JSON.parse(Buffer.concat(chunks).toString('utf8'))}));
    });
    req.on('error', reject); req.end(JSON.stringify(data));
  });
  return {server, root, post};
}

test('real HTTP hard ten-request rolling ten-minute cap survives minute rollover and spoofed forwarding', async t => {
  const start = Date.UTC(2026, 11, 2, 0, 9, 30);
  let time = start, calls = 0;
  const s = await setup(t, {now: () => time, provider: async () => { calls++; return {text: 'Public help.'}; }});
  for (let i = 0; i < 6; i++) assert.equal((await s.post()).status, 200);
  const seventh = await s.post();
  assert.equal(seventh.status, 429);
  assert.deepEqual(seventh.data, {error: 'visitor_rate_limited'});
  assert.equal(seventh.headers['retry-after'], '60');
  assert.equal((await s.post(payload(), {}, '127.0.0.2')).status, 200);
  time = start + 59999;
  assert.equal((await s.post()).status, 429);
  time = start + 60000;
  for (let i = 0; i < 4; i++) assert.equal((await s.post(payload(), {'X-Forwarded-For': '192.0.2.' + i})).status, 200);
  const limited = await s.post(payload(), {'X-Forwarded-For': '198.51.100.99'});
  assert.equal(limited.status, 429); assert.deepEqual(limited.data, {error: 'visitor_rate_limited'});
  assert.equal(limited.headers['retry-after'], '60');
  time = start + 599999; assert.equal((await s.post()).status, 429);
  time = start + 600000; assert.equal((await s.post()).status, 200);
  assert.equal(calls, 12);
});

test('a full IP table reports busy without evicting a rate-limited client', async t => {
  let time = 0, calls = 0;
  const s = await setup(t, {now: () => time, limits: {trackedIPs: 1, perMinute: 1},
    provider: async () => { calls++; return {text: 'Ready'}; }});
  assert.equal((await s.post()).status, 200);
  const other = await s.post(payload(), {}, '127.0.0.2');
  assert.equal(other.status, 503);
  assert.deepEqual(other.data, {error: 'visitor_busy'});
  const original = await s.post();
  assert.equal(original.status, 429);
  assert.deepEqual(original.data, {error: 'visitor_rate_limited'});
  assert.equal(calls, 1);
  time += 3600000;
  assert.equal((await s.post(payload(), {}, '127.0.0.2')).status, 200);
  assert.equal(calls, 2);
});

test('the default hourly limit admits 30 starts and reopens exactly one hour after the first batch', async t => {
  const start = Date.UTC(2026, 11, 2);
  let time = start, calls = 0;
  const s = await setup(t, {now: () => time, provider: async () => ({text: 'Reply ' + ++calls})});
  for (let batch = 0; batch < 5; batch++) {
    time = start + batch * 600000;
    for (let i = 0; i < 6; i++) assert.equal((await s.post()).status, 200);
  }
  time = start + 3600000 - 1;
  const limited = await s.post();
  assert.equal(limited.status, 429);
  assert.deepEqual(limited.data, {error: 'visitor_rate_limited'});
  assert.equal(limited.headers['retry-after'], '60');
  assert.equal(calls, 30);
  time++;
  assert.equal((await s.post()).status, 200);
  assert.equal(calls, 31);
});

test('two concurrent provider starts are admitted by default and the third receives visitor_busy', async t => {
  const bothStarted = deferred(), release = deferred();
  let calls = 0;
  const s = await setup(t, {now: () => 0, provider: async () => {
    calls++;
    if (calls === 2) bothStarted.resolve();
    if (calls <= 2) await release.promise;
    return {text: 'Public help.'};
  }});
  const first = s.post(), second = s.post();
  try {
    // An early response also wakes the test if the configured ceiling regresses below two.
    await Promise.race([bothStarted.promise, first, second]);
    assert.equal(calls, 2);
    const third = await s.post();
    assert.equal(third.status, 503);
    assert.deepEqual(third.data, {error: 'visitor_busy'});
    assert.equal(calls, 2);
  } finally {
    release.resolve();
    await Promise.all([first, second]);
  }
  assert.equal((await first).status, 200);
  assert.equal((await second).status, 200);
  assert.equal((await s.post()).status, 200);
});

test('concurrent normalized duplicates share one pending call and one IP/daily/concurrency charge', async t => {
  const began = deferred(), gate = deferred();
  let calls = 0;
  const s = await setup(t, {limits: {perMinute: 1, concurrent: 1, daily: 1}, provider: async () => {
    calls++; began.resolve(); await gate.promise; return {text: 'One public response.'};
  }});
  t.after(() => gate.resolve());
  const first = s.post(payload({message: '  Public help?  ', page: '/abdulrhman/raven/'}), keyed(1));
  await began.promise;
  let duplicateFinished = false;
  const duplicateRead = deferred();
  s.server.once('request', req => req.once('end', duplicateRead.resolve));
  const second = s.post({page: '/raven/', lang: 'en', history: [], message: 'Public help?'}, keyed(1))
    .then(response => { duplicateFinished = true; return response; });
  await duplicateRead.promise;
  const conflict = await s.post(payload({message: 'Different payload'}), keyed(1));
  assert.equal(conflict.status, 409); assert.deepEqual(conflict.data, {error: 'visitor_idempotency_conflict'});
  assert.equal(duplicateFinished, false); assert.equal(calls, 1);
  gate.resolve();
  const [one, two] = await Promise.all([first, second]);
  assert.equal(one.status, 200);
  assert.equal(two.status, 200);
  assert.deepEqual(two.data, one.data);
  assert.equal((await s.post(payload(), keyed(1))).status, 200);
  const fresh = await s.post(payload(), keyed(2));
  assert.equal(fresh.status, 429); assert.deepEqual(fresh.data, {error: 'visitor_rate_limited'});
  assert.equal(calls, 1);
});

test('same key cannot change message, history, language or page, even after IP quota is spent', async t => {
  let calls = 0;
  const s = await setup(t, {limits: {perMinute: 1}, provider: async () => ({text: 'Reply ' + ++calls})});
  const original = await s.post(payload(), keyed(1)); assert.equal(original.status, 200);
  for (const changed of [{message: 'New question'}, {lang: 'ar'}, {page: '/studio/'},
    {history: [{role: 'user', text: 'New'}, {role: 'assistant', text: 'History'}]}]) {
    const response = await s.post(payload(changed), keyed(1));
    assert.equal(response.status, 409); assert.deepEqual(response.data, {error: 'visitor_idempotency_conflict'});
  }
  assert.deepEqual((await s.post(payload(), keyed(1))).data, original.data);
  assert.equal((await s.post(payload(), keyed(2))).status, 429); assert.equal(calls, 1);
});

test('public provider errors and admission errors are cached with their original HTTP headers', async t => {
  let calls = 0, time = Date.UTC(2026, 11, 2);
  const s = await setup(t, {limits: {daily: 1}, now: () => time, provider: async () => {
    calls++; throw new Error('PRIVATE_TRANSPORT_DETAILS');
  }});
  const first = await s.post(payload(), keyed(1));
  assert.equal(first.status, 502); assert.deepEqual(first.data, {error: 'visitor_provider_unavailable'});
  assert.deepEqual((await s.post(payload(), keyed(1))).data, first.data); assert.equal(calls, 1);
  const exhausted = await s.post(payload(), keyed(2));
  assert.equal(exhausted.status, 429); assert.deepEqual(exhausted.data, {error: 'visitor_budget_exhausted'});
  assert.equal(exhausted.headers['retry-after'], '86400');
  time += 600000;
  const replayed = await s.post(payload(), keyed(2));
  assert.equal(replayed.status, exhausted.status); assert.deepEqual(replayed.data, exhausted.data);
  assert.equal(replayed.headers['retry-after'], '86400'); assert.equal(calls, 1);
});

test('a cached timeout cannot start a second call while an abort-ignoring provider still occupies its slot', async t => {
  t.mock.timers.enable({apis: ['setTimeout']});
  const started = deferred(), gate = deferred();
  let calls = 0;
  const s = await setup(t, {limits: {concurrent: 1}, provider: async (input, {signal}) => {
    calls++; started.resolve(signal); await gate.promise; return {text: 'Late response.'};
  }});
  t.after(() => gate.resolve());
  const pending = s.post(payload(), keyed(1));
  const signal = await started.promise;
  t.mock.timers.tick(VISITOR_LIMITS.timeoutMs);
  const timeout = await pending; assert.equal(timeout.status, 504);
  assert.deepEqual(timeout.data, {error: 'visitor_timeout'}); assert.equal(signal.aborted, true);
  const replay = await s.post(payload(), keyed(1)); assert.equal(replay.status, 504);
  assert.deepEqual(replay.data, timeout.data); assert.equal(calls, 1);
  const busy = await s.post(payload(), keyed(2)); assert.equal(busy.status, 503);
  gate.resolve(); await new Promise(resolve => setImmediate(resolve));
  assert.equal((await s.post(payload(), keyed(2))).status, 503); // Admission errors are cached too.
  assert.equal((await s.post(payload(), keyed(3))).status, 200); assert.equal(calls, 2);
});

test('origin, network IP and distinct key isolate responses; arbitrary forwarded IP cannot change scope', async t => {
  let calls = 0;
  const secondOrigin = 'https://raven.example.test';
  const s = await setup(t, {allowedOrigins: [VISITOR_ORIGIN, secondOrigin],
    provider: async () => ({text: 'Public response ' + ++calls})});
  const first = await s.post(payload(), keyed(1));
  const otherOrigin = await s.post(payload(), {...keyed(1), Origin: secondOrigin});
  const otherIP = await s.post(payload(), keyed(1), '127.0.0.2');
  const otherKey = await s.post(payload(), keyed(2));
  assert.equal(first.data.text, 'Public response 1'); assert.equal(otherOrigin.data.text, 'Public response 2');
  assert.equal(otherIP.data.text, 'Public response 3'); assert.equal(otherKey.data.text, 'Public response 4');
  const spoof = await s.post(payload(), {...keyed(1), 'X-Forwarded-For': '127.0.0.2'});
  assert.deepEqual(spoof.data, first.data);
  assert.deepEqual((await s.post(payload(), {...keyed(1), Origin: secondOrigin})).data, otherOrigin.data);
  assert.equal(first.headers['set-cookie'], undefined); assert.equal(first.headers['access-control-allow-credentials'], undefined);
  assert.equal(calls, 4);
});

test('completion TTL is fifteen minutes, replay does not extend it, and expiry allows a fresh body', async t => {
  let calls = 0, time = Date.UTC(2026, 11, 2);
  const start = time;
  const s = await setup(t, {now: () => time, provider: async () => ({text: 'Public response ' + ++calls})});
  const first = await s.post(payload(), keyed(1));
  time = start + VISITOR_REPLAY_LIMITS.ttlMs - 1;
  assert.deepEqual((await s.post(payload(), keyed(1))).data, first.data); assert.equal(calls, 1);
  time++;
  const fresh = await s.post(payload({message: 'Another public question'}), keyed(1));
  assert.equal(fresh.status, 200); assert.equal(fresh.data.text, 'Public response 2'); assert.equal(calls, 2);
});

test('pending claims do not expire; TTL starts when the shared public response completes', async t => {
  const began = deferred(), gate = deferred();
  let calls = 0, time = Date.UTC(2026, 11, 2);
  const s = await setup(t, {now: () => time, provider: async () => {
    calls++; began.resolve(); await gate.promise; return {text: 'Public response.'};
  }});
  t.after(() => gate.resolve());
  const first = s.post(payload(), keyed(1)); await began.promise;
  time += VISITOR_REPLAY_LIMITS.ttlMs + 1;
  const second = s.post(payload(), keyed(1));
  assert.equal((await s.post(payload({message: 'Conflict while pending'}), keyed(1))).status, 409);
  gate.resolve();
  assert.equal((await first).status, 200); assert.equal((await second).status, 200);
  time += VISITOR_REPLAY_LIMITS.ttlMs - 1;
  assert.equal((await s.post(payload(), keyed(1))).status, 200); assert.equal(calls, 1);
});

test('1000-entry HTTP cache fails closed without evicting live success/errors, then bounded cleanup admits work', async t => {
  let calls = 0, time = Date.UTC(2026, 11, 2);
  const s = await setup(t, {limits: {perMinute: 1}, now: () => time,
    provider: async () => ({text: 'Public response ' + ++calls})});
  assert.equal((await s.post(payload(), keyed(0))).status, 200);
  for (let i = 1; i < VISITOR_REPLAY_LIMITS.entries; i++) {
    const response = await s.post(payload(), keyed(i));
    assert.equal(response.status, 429); assert.deepEqual(response.data, {error: 'visitor_rate_limited'});
  }
  const saturated = await s.post(payload(), keyed(1000));
  // Saturation takes precedence over IP limits; it must not start untracked work.
  assert.equal(saturated.status, 503); assert.deepEqual(saturated.data, {error: 'visitor_busy'});
  assert.equal((await s.post(payload(), keyed(0))).status, 200);
  assert.equal((await s.post(payload(), keyed(999))).status, 429);
  assert.equal((await s.post(payload({message: 'Different body'}), keyed(0))).status, 409);
  assert.equal(calls, 1);
  time += VISITOR_REPLAY_LIMITS.ttlMs;
  assert.equal((await s.post(payload(), keyed(1000))).status, 200); assert.equal(calls, 2);
});

test('key syntax is closed, body validation still applies to hits, and no-key legacy calls remain independent', async t => {
  let calls = 0, time = Date.UTC(2026, 11, 2);
  const s = await setup(t, {now: () => time, provider: async () => ({text: 'Public response ' + ++calls})});
  for (const invalid of ['', 'a'.repeat(15), 'a'.repeat(97), 'contains spaces here', 'has.dot.in.this.key', [key(1), key(2)]]) {
    assert.equal((await s.post(payload(), {'Idempotency-Key': invalid})).status, 400);
  }
  const limited = await s.post(payload(), keyed(1));
  assert.equal(limited.status, 429);
  assert.deepEqual(limited.data, {error: 'visitor_rate_limited'});
  assert.equal(calls, 0);
  time += 600000;
  assert.equal((await s.post(payload(), {'Idempotency-Key': 'a'.repeat(16)})).status, 200);
  assert.equal((await s.post(payload(), {'Idempotency-Key': 'Z_-'.repeat(32)})).status, 200);
  assert.equal((await s.post(payload({extra: true}), {'Idempotency-Key': 'a'.repeat(16)})).status, 400);
  const legacy1 = await s.post(), legacy2 = await s.post();
  assert.equal(legacy1.status, 200); assert.equal(legacy2.status, 200);
  assert.notDeepEqual(legacy1.data, legacy2.data); assert.equal(calls, 4);
});

test('eight pending requests fill the default body admission cap while sharing a single provider call', async t => {
  const began = deferred(), gate = deferred();
  let calls = 0;
  const s = await setup(t, {provider: async () => {
    calls++; began.resolve(); await gate.promise; return {text: 'Public response.'};
  }});
  t.after(() => gate.resolve());
  const pending = [s.post(payload(), keyed(1))];
  await began.promise;
  let replies;
  try {
    for (let i = 1; i < 8; i++) {
      const read = deferred();
      s.server.once('request', req => req.once('end', read.resolve));
      pending.push(s.post(payload(), keyed(1)));
      await read.promise;
    }
    const bounded = await s.post(payload(), keyed(1));
    assert.equal(bounded.status, 503); assert.deepEqual(bounded.data, {error: 'visitor_busy'});
  } finally {
    gate.resolve();
    replies = await Promise.all(pending);
  }
  for (const reply of replies) assert.equal(reply.status, 200);
  assert.equal((await s.post(payload(), keyed(1))).status, 200); assert.equal(calls, 1);
});

test('keyed work survives first HTTP disconnect, allowing a retry to receive the only provider result', async t => {
  const began = deferred(), gate = deferred();
  let calls = 0, signal;
  const s = await setup(t, {provider: async (input, options) => {
    calls++; signal = options.signal; began.resolve(); await gate.promise; return {text: 'Public response.'};
  }});
  t.after(() => gate.resolve());
  const disconnected = deferred();
  const req = http.request(s.root + '/api/visitor/chat', {method: 'POST', headers: {
    Origin: VISITOR_ORIGIN, 'Content-Type': 'application/json', ...keyed(1),
  }});
  req.on('error', () => {}); req.on('close', disconnected.resolve); req.end(JSON.stringify(payload()));
  await began.promise; req.destroy(); await disconnected.promise;
  const retry = s.post(payload(), keyed(1));
  gate.resolve(); const reply = await retry;
  assert.equal(reply.status, 200); assert.equal(signal.aborted, false); assert.equal(calls, 1);
});

test('unit cache never evicts pending claims at capacity, and only hash equality can replay', async () => {
  let time = 0;
  const cache = createVisitorReplayCache(() => time), claims = [];
  assert.equal(visitorIdempotencyKey(undefined), null);
  for (const invalid of [null, 42, 'a,b', 'é'.repeat(16)]) assert.throws(() => visitorIdempotencyKey(invalid), /invalid_request/);
  for (let i = 0; i < VISITOR_REPLAY_LIMITS.entries; i++) claims.push(cache.claim('ip', VISITOR_ORIGIN, key(i), payload()));
  time += VISITOR_REPLAY_LIMITS.ttlMs * 2;
  assert.throws(() => cache.claim('ip', VISITOR_ORIGIN, key(1000), payload()), /visitor_busy/);
  const replay = cache.claim('ip', VISITOR_ORIGIN, key(0), payload());
  assert.equal(replay.fresh, false); assert.equal(replay.promise, claims[0].promise);
  claims[0].complete({status: 200, data: {text: 'Public response.'}});
  assert.deepEqual(await replay.promise, {status: 200, data: {text: 'Public response.'}});
  time += VISITOR_REPLAY_LIMITS.ttlMs;
  assert.equal(cache.claim('ip', VISITOR_ORIGIN, key(1000), payload()).fresh, true);
  cache.clear();
  assert.equal(cache.claim('ip', VISITOR_ORIGIN, key(0), payload()).fresh, true);
});

test('default global daily ceiling is 100 provider starts, while replay of an admitted result stays free', async t => {
  let calls = 0, time = Date.UTC(2026, 11, 2);
  const s = await setup(t, {now: () => time, provider: async () => ({text: 'Public response ' + ++calls})});
  for (let i = 0; i < 100; i++) {
    assert.equal((await s.post(payload(), keyed(i))).status, 200);
    time += 600000; // Stay inside one UTC day while leaving each rolling IP window.
  }
  const exhausted = await s.post(payload(), keyed(100));
  assert.equal(exhausted.status, 429); assert.deepEqual(exhausted.data, {error: 'visitor_budget_exhausted'});
  assert.equal(exhausted.headers['retry-after'], '86400'); assert.equal(calls, 100);
  assert.equal((await s.post(payload(), keyed(99))).status, 200); assert.equal(calls, 100);
  time = Date.UTC(2026, 11, 3) - 1;
  const beforeReset = await s.post(payload(), {}, '127.0.0.2');
  assert.equal(beforeReset.status, 429);
  assert.deepEqual(beforeReset.data, {error: 'visitor_budget_exhausted'});
  assert.equal(beforeReset.headers['retry-after'], '86400');
  assert.equal(calls, 100);
  time++;
  assert.equal((await s.post(payload(), keyed(101))).status, 200);
  assert.equal(calls, 101);
});

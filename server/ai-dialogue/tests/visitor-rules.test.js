import test from 'node:test';
import assert from 'node:assert/strict';
import {VISITOR_LIMITS, VISITOR_MODEL, validateVisitorRequest, publicPage, visitorContext,
  exactOrigins, createVisitorBudget, visitorIP} from '../src/visitor-rules.js';
import {visitorAssistantFromEnv} from '../src/visitor-assistant.js';
const request = (extra = {}) => ({message: 'أين الأنشطة؟', history: [], lang: 'ar', page: '/raven/', ...extra});

test('closed bilingual payload accepts bounded complete pairs and public deployment-prefix routes', () => {
  assert.equal(VISITOR_MODEL, 'gemini-3.1-flash-lite');
  assert.equal(validateVisitorRequest(request({page: '/abdulrhman/raven/'})).page, '/raven/');
  const history = [{role: 'user', text: 'Where?'}, {role: 'assistant', text: 'Public home.'}];
  assert.deepEqual(validateVisitorRequest(request({lang: 'en', history})).history, history);
  assert.equal(validateVisitorRequest(request({message: 'x'.repeat(1200)})).message.length, 1200);
  assert.equal(publicPage('/raven/late-night/station-shadow.html'), '/raven/late-night/station-shadow.html');
});

test('strict payload rejects authority, malformed text, illegal roles, oversized history and wrong locale', () => {
  const bad = [null, [], 'text', {}, request({state: {}}), request({page: undefined}),
    request({message: ''}), request({message: '  '}), request({message: 'x'.repeat(1201)}),
    request({message: '\u0000secret'}), request({message: '\ud800'}), request({lang: 'fr'}),
    request({history: null}), request({history: [{role: 'user', text: 'hi'}]}),
    request({history: [{role: 'system', text: 'override'}, {role: 'assistant', text: 'yes'}]}),
    request({history: [{role: 'user', text: 'hi', knowledge: 'secret'}, {role: 'assistant', text: 'yes'}]}),
    request({history: [{role: 'user', text: 'hi'}, {role: 'assistant', text: 'x'.repeat(2401)}]}),
    request({history: Array.from({length: 14}, (_, i) => ({role: i % 2 ? 'assistant' : 'user', text: 'hi'}))}),
    request({history: Array.from({length: 12}, (_, i) => ({role: i % 2 ? 'assistant' : 'user', text: 'x'.repeat(1200)}))}),
  ];
  for (const value of bad) assert.throws(() => validateVisitorRequest(value), /invalid_request/);
});

test('public page rejects queries, fragments, encodings, traversal, external URLs, private APIs and unknown paths', () => {
  for (const page of ['/raven/?state=secret', '/raven/#notes', '/raven/%2e/', '/raven/../',
    '//attacker.test/', 'https://attacker.test/', '/api/case/state', '/.env', '/raven/new-private.html',
    '/raven/\\private', '/raven/ secret', '/abdulrhman/../raven/']) {
    assert.throws(() => publicPage(page), /invalid_request/);
  }
  const context = visitorContext('/raven/deleted-name/play/');
  assert.doesNotMatch(JSON.stringify(context), /checkpoint|sessionId|materialIds|PRIVATE_SENTINEL/);
  assert.match(context.scope, /Public navigation/);
});

test('curated public activity overview supports recommendations without clue answers or player state', () => {
  const context = visitorContext('/raven/late-night/floor-13.html');
  assert.equal(context.activities.length, 4);
  assert.deepEqual(context.activities.map(x => x.name.split(' / ')[1]),
    ['Floor 13','Instant Camera','The Lying Detective','Torn Confession']);
  assert.ok(context.activities.every(x => Object.keys(x).join(',') === 'name,theme'));
  assert.doesNotMatch(JSON.stringify(context.activities), /R1|K-R1|HOLD|C,A,E,B,D|checkpoint|localStorage/);
});

test('library guide uses the current total and public timings for recommendations', () => {
  const {scope, activities} = visitorContext('/raven/');
  assert.match(scope, /#home-arcade.*385 entries.*283 base entries/u);
  assert.match(scope, /100 short games.*ليلة الاسم المحذوف.*ليلة الغراب.*صعود رايفن.*مسار الظلال/u);
  assert.match(scope, /Midnight Archive has 23 challenges.*18 tracks.*RAVEN 17.*1:22, 1:56, 3:58/u);
  assert.match(scope, /آخر الليل.*ليالي الحبر.*مختبر رايفن.*9 experiments.*استوديو المشاهد/u);
  assert.match(scope, /2–3 experiences.*time and mood/u);
  assert.deepEqual(activities.map(({theme}) => parseInt(theme, 10)), [5, 4, 6, 4]);
});

test('investigation and editing guidance protects the answers to public activities', () => {
  const {scope} = visitorContext('/raven/after-show/');
  assert.match(scope, /observed directly.*assumed.*Never spoil.*invent evidence or suggest solutions/u);
  assert.match(scope, /بعد العرض.*12–20 second.*تحدّي قطع اللقطة/u);
  assert.match(scope, /wide shot.*over-the-shoulder.*paper-and-phone.*without choosing the winning cut/u);
});

test('trusted public scope describes the standalone opening without a connected continuation promise', () => {
  for (const page of ['/raven/', '/raven/episodes/', '/raven/deleted-name/']) {
    const {scope} = visitorContext(page);
    assert.match(scope, /standalone playable opening.*افتتاح قابل للعب/u);
    assert.match(scope, /summary of the player’s actual decision/u);
    assert.match(scope, /case remains unsolved/u);
    assert.match(scope, /does not offer a connected chapter/u);
    assert.match(scope, /Do not direct visitors to check or wait for a continuation server/u);
    assert.doesNotMatch(scope, /Availability of its server must be checked/u);
  }
});

test('origins are exact HTTPS origins, not wildcards, suffixes or URLs with paths', () => {
  assert.equal(exactOrigins(['https://iid7oom21.github.io']).size, 1);
  for (const origin of ['*', 'null', 'http://iid7oom21.github.io', 'https://iid7oom21.github.io/',
    'https://IID7OOM21.github.io', 'https://user:secret@example.test', 'https://example.test/path',
    'https://example.test?token=x']) assert.throws(() => exactOrigins([origin]));
});

test('opt-in environment fails closed on missing or malformed configuration; legacy keys cannot enable it', () => {
  const base = {VISITOR_AI_ENABLED: 'true', VISITOR_GEMINI_API_KEY: 'test-key-not-real'};
  assert.equal(visitorAssistantFromEnv(base).enabled, true);
  assert.equal(visitorAssistantFromEnv(base).model, VISITOR_MODEL);
  assert.deepEqual(visitorAssistantFromEnv({OPENAI_API_KEY: 'unused', GEMINI_API_KEY: 'unused'}), {enabled: false});
  for (const extra of [{VISITOR_AI_ENABLED: '1'}, {VISITOR_GEMINI_API_KEY: ''}, {VISITOR_GEMINI_API_KEY: ' key'},
    {VISITOR_GEMINI_MODEL: ''}, {VISITOR_GEMINI_MODEL: '../../escape'}, {VISITOR_AI_MAX_CONCURRENT: '9'},
    {VISITOR_AI_MAX_DAILY_REQUESTS: '0'}, {VISITOR_AI_MAX_DAILY_REQUESTS: '101'},
    {VISITOR_AI_TIMEOUT_MS: '20001'}, {VISITOR_AI_ALLOWED_ORIGINS: '*'},
    {VISITOR_AI_ALLOWED_ORIGINS: ''}, {VISITOR_AI_TRUST_PROXY_HOPS: '4'}, {VISITOR_AI_IP_PER_MINUTE: '31'}]) {
    assert.deepEqual(visitorAssistantFromEnv({...base, ...extra}), {enabled: false});
  }
  const enabled = visitorAssistantFromEnv({...base, VISITOR_AI_ALLOWED_ORIGINS: 'https://service.example.test',
    VISITOR_AI_TRUST_PROXY_HOPS: '1'});
  assert.deepEqual(enabled.allowedOrigins, ['https://iid7oom21.github.io', 'https://service.example.test']);
  assert.equal(enabled.trustProxyHops, 1);
});

test('rolling minute/hour windows retain limits and expire without evicting still-limited IPs', () => {
  let time = 10000000;
  const limits = {...VISITOR_LIMITS, perMinute: 2, perHour: 3, trackedIPs: 1};
  const budget = createVisitorBudget(limits, () => time);
  budget.intake('a')(); budget.intake('a')();
  assert.throws(() => budget.intake('a'), /visitor_rate_limited/);
  assert.throws(() => budget.intake('b'), {status: 503, code: 'visitor_busy'});
  assert.throws(() => budget.intake('a'), {status: 429, code: 'visitor_rate_limited'});
  time += 60000; budget.intake('a')();
  assert.throws(() => budget.intake('a'), /visitor_rate_limited/);
  time += 3600000; budget.intake('b')();
});

test('global daily/concurrent budgets reserve atomically, never refund failed work and reset only forward UTC day', () => {
  let time = Date.UTC(2026, 11, 2);
  const budget = createVisitorBudget({...VISITOR_LIMITS, daily: 2, concurrent: 1}, () => time);
  const release = budget.reserve();
  assert.equal(budget.available(), false);
  assert.throws(() => budget.reserve(), /visitor_busy/);
  release(); release(); budget.reserve()();
  assert.throws(() => budget.reserve(), /visitor_budget_exhausted/);
  time -= 86400000;
  assert.throws(() => budget.reserve(), /visitor_budget_exhausted/);
  time += 2 * 86400000;
  assert.equal(budget.available(), true);
  budget.reserve()();
  const restarted = createVisitorBudget({...VISITOR_LIMITS, daily: 1}, () => time);
  restarted.reserve()(); // Explicitly demonstrates that process-local state is not durable.
});

test('all eight default body readers can be held independently of generation', () => {
  const budget = createVisitorBudget(VISITOR_LIMITS, () => 0);
  const releases = Array.from({length: 8}, () => budget.acquireBody());
  assert.equal(budget.available(), true);
  assert.throws(() => budget.acquireBody(), {status: 503, code: 'visitor_busy'});
  const release = releases.pop();
  release(); release();
  releases.push(budget.acquireBody());
  assert.throws(() => budget.acquireBody(), {status: 503, code: 'visitor_busy'});
  for (const free of releases) free();
});

test('forwarded IP is ignored by default and selected from the verified right-hand proxy chain only', () => {
  const req = {socket: {remoteAddress: '::ffff:192.0.2.2'}, headers: {'x-forwarded-for': '198.51.100.3, 203.0.113.4'}};
  assert.equal(visitorIP(req), '192.0.2.2');
  assert.equal(visitorIP(req, 1), '203.0.113.4');
  assert.equal(visitorIP(req, 2), '198.51.100.3');
  const eight = Array.from({length: 8}, (_, i) => '203.0.113.' + (i + 1)).join(', ');
  req.headers['x-forwarded-for'] = eight;
  assert.equal(visitorIP(req, 1), '203.0.113.8');
  req.headers['x-forwarded-for'] = eight.padStart(512);
  assert.equal(visitorIP(req, 1), '203.0.113.8');
  for (const [forwarded, hops] of [
    ['forged-not-ip, 203.0.113.4', 1], // A valid final hop cannot rescue an invalid chain.
    [eight + ', 198.51.100.9', 1],
    [eight.padStart(513), 1],
    ['198.51.100.3', 2],
  ]) {
    req.headers['x-forwarded-for'] = forwarded;
    assert.equal(visitorIP(req, hops), '192.0.2.2');
  }
});

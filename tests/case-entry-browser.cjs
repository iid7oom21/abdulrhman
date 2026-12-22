const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

// Public opening -> real public play UI, with only a fictional availability API.
// No private case pack, provider, account, external service or paid request is used.
const ROOT = path.resolve(__dirname, '..');
const OPENING_PATH = '/raven/deleted-name/';
const PLAY_PATH = '/raven/deleted-name/play/';
const KEY = 'raven.case.opening.v1';
const VERSION = 'paper-opening-2026-11-05-r2';
const PRIVATE_SENTINEL = 'PRIVATE-NOTE-DO-NOT-IMPORT';
const malformedConfigs = {null:null, 'string-disabled':{enabled:'false'}, primitive:true, array:[]};
// The real case server is never contacted: its config URL is answered here.
const CASE_SERVER = 'https://raven-ai-dialogue-preview.onrender.com';
const REMOTE_CONFIG = CASE_SERVER + '/api/case/config';
const HANDOFF = CASE_SERVER + PLAY_PATH;
const audioSnapshot = page => page.evaluate(() => ({
  sameDocument: window.__entryDocument === document,
  sameAudio: window.__entryAudio === document.querySelector('#site-soundtrack'),
  audioCount: document.querySelectorAll('audio').length,
  trackCount: document.querySelectorAll('#music-track-picker option').length,
  muted: document.querySelector('#site-soundtrack').muted,
  paused: document.querySelector('#site-soundtrack').paused,
}));

function fixture(mode = 'enabled') {
  const requests = [];
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://fixture.local');
    if (url.pathname.startsWith('/api/')) {
      requests.push({ method: req.method, pathname: url.pathname });
      if (url.pathname === '/api/case/config') {
        if (mode === 'unavailable') {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({error:'temporarily_unavailable'}));
        }
        if (mode === 'missing' || mode === 'html') {
          res.writeHead(mode === 'missing' ? 404 : 200, { 'Content-Type': 'text/html' });
          return res.end('<!doctype html><title>Static site fixture</title>');
        }
        res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        if (mode === 'broken-json') return res.end('{broken');
        if (Object.hasOwn(malformedConfigs, mode)) return res.end(JSON.stringify(malformedConfigs[mode]));
        return res.end(JSON.stringify({ enabled: mode === 'enabled', contentVersion: 'entry-browser-fixture-v1', locales: ['ar', 'en'], scope: 'written-story' }));
      }
      // Reaching play must present a user-controlled start/import decision.
      // It must not create a case session merely by following the opening link.
      res.writeHead(url.pathname === '/api/case/state' ? 401 : 405, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: url.pathname === '/api/case/state' ? 'no_session' : 'unexpected_write' }));
    }
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405); return res.end(); }
    let file;
    try {
      const pathname = decodeURIComponent(url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname);
      file = path.resolve(ROOT, '.' + pathname);
    } catch { res.writeHead(400); return res.end(); }
    if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end(); }
    const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
  return { server, requests, setMode(value) { mode = value; } };
}

test('opening continuation: explicit import, persistent shell and unavailable-server boundaries', async t => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  t.after(() => browser.close());

  async function check(options, run) {
    const api = fixture(options.mode);
    // A remote mode: enabled/disabled JSON with CORS, 'no-cors' (an HTML page such
    // as a sleeping host's interstitial) or 'abort' (no answer). A list is consumed
    // one request at a time and its last entry repeats.
    let remote = options.remote || 'enabled';
    const remoteRequests = [];
    api.remoteRequests = remoteRequests;
    api.setRemote = value => { remote = value; };
    await new Promise(resolve => api.server.listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + api.server.address().port;
    const context = await browser.newContext({ viewport: { width: options.width || 390, height: 844 }, reducedMotion: 'reduce' });
    await context.addInitScript(({ key, privateNote, blockSession, previousOpening }) => {
      const originalSet = Storage.prototype.setItem;
      try {
        if (window === window.top) {
          window.__entryStorageCalls = [];
          originalSet.call(localStorage, 'other_app_preferences', 'keep');
          originalSet.call(localStorage, 'raven_music_muted_v1', 'on');
          originalSet.call(sessionStorage, 'other_session_preferences', 'keep-session');
          originalSet.call(sessionStorage, 'private-notebook-fixture', privateNote);
          if (previousOpening) originalSet.call(sessionStorage, key, JSON.stringify(previousOpening));
        }
      } catch { /* Initial about:blank has no storage origin. */ }
      for (const method of ['setItem', 'removeItem', 'clear']) {
        const original = Storage.prototype[method];
        Storage.prototype[method] = function (...args) {
          const area = this === window.sessionStorage ? 'session' : 'local';
          try { window.top.__entryStorageCalls?.push({ method, area, args }); } catch { /* No cross-origin access is required. */ }
          if (blockSession && area === 'session' && method === 'setItem') throw new DOMException('Fixture: session storage blocked', 'SecurityError');
          return original.apply(this, args);
        };
      }
    }, { key: KEY, privateNote: PRIVATE_SENTINEL, blockSession: Boolean(options.blockSession), previousOpening: options.previousOpening || null });
    const page = await context.newPage(), errors = [], networkWrites = [];
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => errors.push(error.message));
    await context.route('**/*', route => {
      const request = route.request();
      if (!['GET', 'HEAD'].includes(request.method())) networkWrites.push({ method: request.method(), url: request.url(), body: request.postData() });
      if (request.url() === REMOTE_CONFIG) {
        const headers = request.headers();
        remoteRequests.push({ method: request.method(), origin: headers.origin, cookie: headers.cookie || null });
        const mode = Array.isArray(remote) ? (remote.length > 1 ? remote.shift() : remote[0]) : remote;
        if (mode === 'abort') return route.abort();
        if (mode === 'no-cors') return route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Application loading</title>' });
        return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': base, Vary: 'Origin', 'Cache-Control': 'no-store' },
          body: JSON.stringify({ enabled: mode === 'enabled', contentVersion: 'remote-fixture-v1', locales: ['ar', 'en'], scope: 'written-story' }) });
      }
      return request.url().startsWith(base + '/') ? route.continue() : route.abort();
    });
    try {
      await page.goto(base + OPENING_PATH + '?lang=' + (options.language || 'ar'), { waitUntil: 'domcontentloaded' });
      const frame = page.frameLocator('#site-content');
      await frame.locator('#hook').waitFor();
      await page.waitForFunction(() => window.RavenSite && document.querySelector('#site-recovery').hidden);
      await page.evaluate(() => { window.__entryDocument = document; window.__entryAudio = document.querySelector('#site-soundtrack'); });
      const before = await audioSnapshot(page);
      assert.equal(before.audioCount, 1); assert.equal(before.trackCount, 18);
      assert.equal(before.muted, true); assert.equal(before.paused, true);
      await run({ api, base, page, frame, networkWrites });
      assert.deepEqual(errors, [], 'no unhandled browser errors');
      assert.deepEqual(networkWrites, [], 'entry and review do not POST or start a session automatically');
      assert.ok(api.requests.every(request => request.method === 'GET'), 'the availability fixture received only read requests');
      assert.ok(remoteRequests.every(request => request.method === 'GET' && request.origin === base && request.cookie === null), 'the case server is only read, without cookies');
      const preserved = await page.evaluate(() => ({ other: localStorage.getItem('other_app_preferences'), session: sessionStorage.getItem('other_session_preferences'), privateNote: sessionStorage.getItem('private-notebook-fixture') }));
      assert.deepEqual(preserved, { other: 'keep', session: 'keep-session', privateNote: PRIVATE_SENTINEL });
    } finally {
      await context.close();
      await new Promise(resolve => api.server.close(resolve));
    }
  }

  async function finish({ api, frame }, choice, recipient) {
    const action = id => frame.locator('[data-hook-action="' + id + '"]');
    for (const id of ['open', 'enter', 'continue']) await action(id).click();
    await action(choice).click();
    if (['precise', 'lie'].includes(choice)) {
      await action('recipient-' + recipient).click();
      await action('confirm').click();
    } else {
      assert.equal(await frame.locator('[data-hook-action^="recipient-"]').count(), 0, 'wait/refuse creates no written recipient choice');
      assert.equal(await frame.locator('#hook-share-review').count(), 0, 'a spoken-only response skips the written preview');
      assert.equal(await action('confirm').count(), 0, 'a spoken-only response needs no written confirmation');
      const layers = await frame.locator('#hook').evaluate(el => JSON.parse(el.dataset.layers));
      assert.equal(layers.draftWritten, null);
      assert.equal(layers.sceneShared, null);
      assert.deepEqual(layers.recipientKnowledge, { jonas: [], claire: [], elena: [] });
    }
    assert.equal(await frame.locator('#hook').getAttribute('data-phase'), 'after');
    assert.equal(await frame.locator('#case-continue-link').count(), 0, 'continuation is not offered before the ending');
    assert.equal(api.requests.length, 0, 'availability is not checked before the player finishes the opening');
    await action('record').click();
    assert.equal(await frame.locator('#hook').getAttribute('data-phase'), 'done');
  }

  const cases = [
    { choice: 'precise', recipient: 'jonas' },
    { choice: 'precise', recipient: 'both' },
    { choice: 'lie', recipient: 'draft' },
    { choice: 'wait', recipient: null },
    { choice: 'refuse', recipient: null },
  ];
  for (const language of ['ar', 'en']) for (const scenario of cases) {
    await t.test(language + ': ' + scenario.choice + ' / ' + (scenario.recipient || 'no recipient') + ' transfers only the versioned summary in the same shell', async () => check({ language }, async ({ api, page, frame }) => {
      await finish({ api, frame }, scenario.choice, scenario.recipient);
      await frame.locator('#case-continue-link').waitFor();
      assert.equal(await frame.locator('#case-continue-link').innerText(), language === 'en' ? 'Continue from this opening' : 'أكمل من هذا الافتتاح');
      assert.equal(await page.evaluate(key => sessionStorage.getItem(key), KEY), null, 'finishing the opening alone does not import a choice');
      const expected = { version: VERSION, choice: scenario.choice, recipient: scenario.recipient };
      await frame.locator('#case-continue-link').click();
      await page.waitForURL(url => url.pathname === PLAY_PATH);
      await frame.locator('#opening-summary').waitFor();
      assert.equal(await frame.locator('html').getAttribute('lang'), language);
      if (language === 'en') assert.equal(new URL(page.url()).searchParams.get('lang'), 'en');
      assert.deepEqual(await audioSnapshot(page), { sameDocument: true, sameAudio: true, audioCount: 1, trackCount: 18, muted: true, paused: true });
      assert.equal(await frame.locator('audio').count(), 0, 'play does not create another soundtrack');
      const stored = await page.evaluate(key => JSON.parse(sessionStorage.getItem(key)), KEY);
      assert.deepEqual(stored, expected);
      assert.deepEqual(Object.keys(stored).sort(), ['choice', 'recipient', 'version']);
      assert.doesNotMatch(JSON.stringify(stored), new RegExp(PRIVATE_SENTINEL));
      const writes = await page.evaluate(key => window.__entryStorageCalls.filter(call => call.area === 'session' && call.method === 'setItem' && call.args[0] === key), KEY);
      assert.equal(writes.length, 1, 'one explicit click stores one compact summary');
      assert.deepEqual(JSON.parse(writes[0].args[1]), expected);
      assert.equal(await frame.locator('#case-start').innerText(), language === 'en' ? 'Start with this choice' : 'ابدأ بهذا الاختيار');
      assert.equal(await frame.locator('#case-start-without-opening').isVisible(), true, 'the case lets the player decline the import');
      assert.match(await frame.locator('#opening-summary').innerText(), language === 'en' ? /not proof of earlier delivery to the server/ : /ليس إثباتًا لإرسال سابق إلى الخادم/);
      if (scenario.recipient === null) assert.match(await frame.locator('#opening-summary').innerText(), language === 'en' ? /No recipient/ : /لا مستلم/);
      assert.deepEqual(api.requests.map(request => request.pathname), ['/api/case/config', '/api/case/config', '/api/case/state']);
    }));
  }

  // An unavailable case used to leave a blank ending. A static host with no case
  // server (missing/html) checks the case server and, once it answers, hands the
  // player over with the choice summary in the link; a server that answers but has
  // the case off says it is unavailable. Neither stores, imports or writes here.
  for (const [mode, language] of [['disabled', 'ar'], ['missing', 'ar'], ['html', 'ar'], ['missing', 'en']]) {
    const noServer = mode !== 'disabled';
    await t.test(language + ': ' + mode + ' availability ' + (noServer ? 'hands over to the ready case server' : 'says the case is unavailable') + ' without a continue button or writes', async () => check({ mode, language }, async ({ api, page, frame }) => {
      const response = page.waitForResponse(response => new URL(response.url()).pathname === '/api/case/config');
      await finish({ api, frame }, 'wait', null);
      await (await response).finished();
      await frame.locator('#hook').evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.equal(await frame.locator('#case-continuation').count(), 1, 'the ending explains the state instead of going blank');
      assert.equal(await frame.locator('#case-continue-link').count(), 0);
      if (noServer) {
        const link = frame.locator('#case-server-link');
        await link.waitFor();
        assert.equal(await link.getAttribute('href'), HANDOFF + (language === 'en' ? '?lang=en' : '') + '#opening=' + VERSION + '.wait.none');
        assert.equal(await link.getAttribute('target'), '_top', 'the link leaves the site shell frame');
        assert.equal(await link.innerText(), language === 'en' ? 'Continue the case on its server' : 'تابع القضية على خادمها');
        assert.match(await frame.locator('#case-continuation p').innerText(), language === 'en' ? /only the response and its recipient/ : /الرد والمستلم فقط/);
        assert.doesNotMatch(await frame.locator('#case-continuation').innerText(), language === 'en' ? /make it again/ : /ستعيده/);
        assert.equal(await frame.locator('#case-retry-availability').count(), 0, 'a ready server needs no retry');
        assert.equal(api.remoteRequests.length, 1, 'one read of the case server before the hand-off');
      } else {
        assert.equal(await frame.locator('#case-server-link').count(), 0, 'a server that answers is not sent elsewhere');
        assert.equal(await frame.locator('#case-continuation h3').innerText(), 'القضية المكتوبة غير متاحة الآن');
      }
      assert.equal(await frame.locator('#hook-ending').isVisible(), true);
      assert.equal(await frame.locator('[data-hook-action="replay"]').isVisible(), true);
      assert.equal(await page.evaluate(key => sessionStorage.getItem(key), KEY), null);
      assert.deepEqual(api.requests, [{ method: 'GET', pathname: '/api/case/config' }]);
      if (!noServer) assert.equal(api.remoteRequests.length, 0, 'a server that answers here is not checked elsewhere');
      assert.equal(new URL(page.url()).pathname, OPENING_PATH);
    }));
  }

  for (const mode of [...Object.keys(malformedConfigs), 'broken-json']) {
    await t.test(mode + ' config stays visibly unavailable without offering or importing a case', async () => check({ mode }, async ({ api, page, frame }) => {
      const response = page.waitForResponse(response => new URL(response.url()).pathname === '/api/case/config');
      await finish({ api, frame }, 'wait', null);
      await (await response).finished();
      await frame.locator('#case-continuation h3').waitFor();
      assert.equal(await frame.locator('#case-continuation h3').innerText(), 'القضية المكتوبة غير متاحة الآن');
      assert.equal(await frame.locator('#case-continue-link').count(), 0, 'malformed data cannot enable local play');
      assert.equal(await frame.locator('#case-server-link').count(), 0, 'a malformed JSON reply does not prove this is a static host');
      assert.equal(await frame.locator('#hook-ending').isVisible(), true);
      assert.equal(await frame.locator('[data-hook-action="replay"]').isVisible(), true);
      assert.equal(await page.evaluate(key => sessionStorage.getItem(key), KEY), null);
      assert.deepEqual(api.requests, [{ method: 'GET', pathname: '/api/case/config' }]);
    }));
  }

  for (const options of [
    {mode:'disabled', language:'ar', width:320},
    {mode:'broken-json', language:'ar'},
    {mode:'string-disabled', language:'en'},
    // From a static host, a failed local read also asks the case server; here
    // it answers without the case, so the retry stays on screen.
    {mode:'unavailable', language:'en', remote:'disabled'},
  ]) {
    await t.test(options.language + ': manual retry recovers from ' + options.mode + ' without replaying or transferring the opening', async () => check(options, async ({api, page, frame}) => {
      await finish({api, frame}, 'precise', 'both');
      await frame.locator('#case-continuation h3').waitFor();
      const before = await frame.locator('#hook').evaluate(el => ({phase:el.dataset.phase,choice:el.dataset.choice,share:el.dataset.share,layers:el.dataset.layers}));
      const retry = frame.locator('#case-retry-availability');
      assert.equal(await retry.count(), 1, 'failed availability offers an explicit retry without restarting the opening');
      assert.equal(await retry.innerText(), options.language === 'en' ? 'Try again' : 'أعد المحاولة');
      assert.ok((await retry.boundingBox()).height >= 44, 'the retry retains the opening controls’ mobile target size');
      assert.equal(await frame.locator('html').evaluate(el => el.scrollWidth <= innerWidth + 1), true, 'the retry does not overflow the viewport');
      api.setMode('enabled');
      await retry.click();
      await frame.locator('#case-continue-link').waitFor();
      assert.equal(await frame.locator('#case-continue-link').evaluate(el => document.activeElement === el), true, 'retry focus moves to the recovered continuation');
      assert.deepEqual(await frame.locator('#hook').evaluate(el => ({phase:el.dataset.phase,choice:el.dataset.choice,share:el.dataset.share,layers:el.dataset.layers})), before);
      assert.equal(await frame.locator('html').getAttribute('lang'), options.language);
      assert.equal(await page.evaluate(key => sessionStorage.getItem(key), KEY), null, 'availability retry does not import a choice');
      assert.deepEqual(api.requests, [{method:'GET',pathname:'/api/case/config'},{method:'GET',pathname:'/api/case/config'}]);
      assert.equal(await frame.locator('#case-retry-availability').count(), 0);
    }));
  }

  await t.test('retry is single-flight, preserves language focus and remains available after repeated failure', async () => check({mode:'unavailable', remote:'disabled'}, async ({api, base, page, frame}) => {
    await finish({api, frame}, 'wait', null);
    await frame.locator('#case-continuation h3').waitFor();
    assert.equal(await frame.locator('#case-retry-availability').count(), 1);
    const before = await frame.locator('#hook').evaluate(el => JSON.stringify({...el.dataset}));
    let intercepted = 0, release;
    const hold = new Promise(resolve => { release = resolve; });
    await page.route(base + '/api/case/config', async route => {intercepted++;await hold;await route.continue();});
    try {
      await frame.locator('#case-retry-availability').evaluate(button => {button.focus();button.click();button.click();});
      await frame.locator('#case-retry-availability[aria-disabled="true"]').waitFor();
      assert.equal(await frame.locator('#case-continuation').getAttribute('aria-busy'), 'true');
      assert.equal(await frame.locator('#case-retry-availability').innerText(), 'جارٍ التحقق…');
      await frame.locator('#case-retry-availability').evaluate(button => button.click());
      await frame.locator('#lang-switch').evaluate(button => button.click());
      assert.equal(await frame.locator('#case-retry-availability').innerText(), 'Checking availability…');
      assert.equal(await frame.locator('#case-retry-availability').evaluate(el => document.activeElement === el), true, 'a language render during the pending read preserves retry focus');
      await frame.locator('#lang-switch').evaluate(button => button.click());
      assert.equal(await frame.locator('#case-retry-availability').innerText(), 'جارٍ التحقق…');
      await frame.locator('#lang-switch').click();
      assert.equal(await frame.locator('#case-retry-availability').innerText(), 'Checking availability…');
      assert.equal(await frame.locator('#lang-switch').evaluate(el => document.activeElement === el), true);
    } finally { release(); }
    await frame.locator('#case-retry-availability[aria-disabled="false"]').waitFor();
    assert.equal(intercepted, 1, 'double activation and an in-flight click share one read');
    assert.equal(await frame.locator('#case-continuation').getAttribute('aria-busy'), 'false');
    assert.equal(await frame.locator('#lang-switch').evaluate(el => document.activeElement === el), true, 'completion does not steal focus after the user moved it');
    assert.equal(await frame.locator('#case-retry-availability').innerText(), 'Try again');
    assert.equal(await frame.locator('#case-continue-link').count(), 0);
    assert.equal(await frame.locator('#hook').evaluate(el => JSON.stringify({...el.dataset})), before);
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), KEY), null);
    await page.unroute('**/api/case/config');
    api.setMode('enabled');
    await frame.locator('#case-retry-availability').click();
    await frame.locator('#case-continue-link').waitFor();
    assert.equal(api.requests.length, 3, 'only explicit attempts read availability');
  }));

  await t.test('the external gateway keeps keyboard focus and language, and carries only the choice summary in its link', async () => check({ mode:'missing' }, async ({ api, page, frame }) => {
    await finish({ api, frame }, 'wait', null);
    await frame.locator('#case-server-link').waitFor();
    const choice = await frame.locator('#hook').evaluate(el => el.dataset.layers);
    for (const language of ['ar', 'en']) {
      if (language === 'en') {
        await frame.locator('#lang-switch').click();
        assert.equal(await frame.locator('#lang-switch').evaluate(el => document.activeElement === el), true, 'rendering must not steal focus from the language switch');
      }
      const link = frame.locator('#case-server-link');
      assert.equal(await link.getAttribute('href'), HANDOFF + (language === 'en' ? '?lang=en' : '') + '#opening=' + VERSION + '.wait.none');
      await link.focus();
      await link.evaluate(() => document.dispatchEvent(new CustomEvent('raven:language', {detail:{language:document.documentElement.lang}})));
      assert.equal(await frame.locator('#case-server-link').evaluate(el => document.activeElement === el), true, 'rebuilding the focused gateway must restore keyboard focus');
      assert.equal(await frame.locator('#hook').evaluate(el => el.dataset.layers), choice);
      assert.equal(await page.evaluate(key => sessionStorage.getItem(key), KEY), null);
    }
    assert.deepEqual(api.requests, [{ method: 'GET', pathname: '/api/case/config' }]);
    assert.equal(api.remoteRequests.length, 1, 'a language change does not read the case server again');
  }));

  for (const [choice, recipient, token] of [['precise','jonas','precise.jonas'],['precise','both','precise.both'],['lie','draft','lie.draft'],['refuse',null,'refuse.none']]) {
    await t.test('static host: ' + choice + ' / ' + (recipient || 'no recipient') + ' travels as one fragment token and nothing private', async () => check({ mode:'missing' }, async ({ api, page, frame }) => {
      await finish({ api, frame }, choice, recipient);
      const link = frame.locator('#case-server-link');
      await link.waitFor();
      const href = new URL(await link.getAttribute('href'));
      assert.equal(href.origin + href.pathname, HANDOFF);
      assert.equal(href.search, '');
      assert.equal(href.hash, '#opening=' + VERSION + '.' + token);
      assert.doesNotMatch(href.href, new RegExp(PRIVATE_SENTINEL));
      assert.equal(await page.evaluate(key => sessionStorage.getItem(key), KEY), null, 'the static site stores nothing for another origin');
    }));
  }

  // Arriving on the case server through the site shell: the summary is read
  // from the link, removed from both addresses, kept across a reload and only
  // offered for review. Nothing is started or written.
  await t.test('arriving with a hand-off: reviewed in the shell, removed from the address, kept on reload', async () => check({ mode:'enabled' }, async ({ base, page }) => {
    await page.goto(base + PLAY_PATH + '?lang=en#opening=' + VERSION + '.lie.draft', { waitUntil: 'domcontentloaded' });
    const play = page.frameLocator('#site-content');
    await play.locator('#opening-summary').waitFor();
    await page.waitForFunction(() => !location.hash);
    assert.equal(new URL(page.url()).search, '?lang=en');
    const child = page.frames().find(frame => frame !== page.mainFrame());
    await child.waitForFunction(() => !location.hash);
    assert.deepEqual(JSON.parse(await page.evaluate(key => sessionStorage.getItem(key), KEY)), { version: VERSION, choice: 'lie', recipient: 'draft' });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.frameLocator('#site-content').locator('#opening-summary').waitFor();
    assert.equal(new URL(page.url()).hash, '');
  }));

  // The free case server sleeps. While it starts, the page says so; it never offers
  // the hand-off before the server answers, and it tells an offline player apart
  // from a server that does not answer. The clock is simulated; nothing waits a minute.
  await t.test('a sleeping case server: waking notice, then the hand-off once it answers', async () => check({ mode:'missing', remote:['no-cors','abort','abort','enabled'] }, async ({ api, page, frame }) => {
    await page.clock.install();
    await finish({ api, frame }, 'precise', 'jonas');
    await frame.locator('#case-continuation h3').waitFor();
    assert.equal(await frame.locator('#case-server-link').count(), 0, 'no hand-off before the server answers');
    assert.equal(await frame.locator('#case-continuation').getAttribute('aria-busy'), 'true');
    assert.equal(await frame.locator('#case-retry-availability').getAttribute('aria-disabled'), 'true');
    await page.clock.runFor(9000);
    await frame.locator('#case-continuation h3').getByText('خادم القضية يستيقظ').waitFor();
    assert.match(await frame.locator('#case-continuation p[role="status"]').innerText(), /حتى دقيقة/);
    await page.clock.runFor(10000);
    const link = frame.locator('#case-server-link');
    await link.waitFor();
    assert.equal(await link.getAttribute('href'), HANDOFF + '#opening=' + VERSION + '.precise.jonas');
    assert.equal(api.remoteRequests.length, 4);
  }));

  await t.test('a case server that never answers: a respectful ending that says only the opening was played', async () => check({ mode:'missing', remote:'abort', language:'en' }, async ({ api, page, frame }) => {
    await page.clock.install();
    await finish({ api, frame }, 'wait', null);
    await frame.locator('#case-continuation h3').waitFor();
    // Step the simulated clock so each read settles before the next pause.
    for (let elapsed = 0; elapsed < 80000; elapsed += 2000) { await page.clock.runFor(2000); await page.waitForTimeout(15); }
    await frame.locator('#case-continuation h3').getByText('The case server is not responding').waitFor();
    const text = await frame.locator('#case-continuation').innerText();
    assert.match(text, /opening only; the case itself is unsolved/);
    assert.match(text, /problem is on the server/);
    assert.equal(await frame.locator('#case-server-link').count(), 0);
    assert.equal(await frame.locator('#hook-ending').isVisible(), true);
    assert.equal(await frame.locator('[data-hook-action="replay"]').isVisible(), true);
    const reads = api.remoteRequests.length;
    assert.ok(reads >= 10 && reads <= 25, 'about one read every four seconds for the waking window: ' + reads);
    const retry = frame.locator('#case-retry-availability');
    assert.equal(await retry.getAttribute('aria-disabled'), 'false');
    api.setRemote('enabled');
    await retry.focus();
    await retry.click();
    await frame.locator('#case-server-link').waitFor();
    assert.equal(await frame.locator('#case-server-link').evaluate(el => document.activeElement === el), true, 'retry focus moves to the hand-off');
    assert.deepEqual(api.requests, [{ method: 'GET', pathname: '/api/case/config' }, { method: 'GET', pathname: '/api/case/config' }], 'a retry checks this host once more, then the case server');
  }));

  await t.test('a case server that answers without the case: unavailable, with a retry', async () => check({ mode:'missing', remote:'disabled' }, async ({ api, page, frame }) => {
    await finish({ api, frame }, 'wait', null);
    await frame.locator('#case-continuation h3').getByText('القضية المكتوبة غير متاحة الآن').waitFor();
    assert.match(await frame.locator('#case-continuation p[role="status"]').innerText(), /الافتتاح فقط، والقضية نفسها لم تُحل بعد/);
    assert.equal(await frame.locator('#case-server-link').count(), 0);
    api.setRemote('enabled');
    await frame.locator('#case-retry-availability').click();
    await frame.locator('#case-server-link').waitFor();
  }));

  await t.test('an offline player is told so, and the check resumes when the connection returns', async () => check({ mode:'missing', language:'en' }, async ({ api, page, frame }) => {
    const action = id => frame.locator('[data-hook-action="' + id + '"]');
    for (const id of ['open', 'enter', 'continue', 'wait']) await action(id).click();
    // The opening's files are loaded; only the final step happens without a connection.
    await page.context().setOffline(true);
    await action('record').click();
    await frame.locator('#case-continuation h3').getByText('You appear to be offline').waitFor();
    assert.match(await frame.locator('#case-continuation p[role="status"]').innerText(), /no connection/);
    assert.doesNotMatch(await frame.locator('#case-continuation').innerText(), /not responding|problem is on the server/, 'offline is not reported as a server failure');
    assert.equal(api.remoteRequests.length, 0, 'an offline device does not poll the case server');
    assert.equal(await frame.locator('#case-server-link').count(), 0);
    await page.context().setOffline(false);
    await frame.locator('#case-server-link').waitFor();
    assert.equal(await frame.locator('#case-server-link').getAttribute('href'), HANDOFF + '?lang=en#opening=' + VERSION + '.wait.none');
    assert.equal(api.remoteRequests.length, 1);
  }));

  for (const language of ['ar', 'en']) {
    await t.test(language + ': blocked session storage offers a direct link without claiming choice transfer', async () => check({ language, blockSession: true }, async ({ api, page, frame }) => {
      await finish({ api, frame }, 'precise', 'both');
      await frame.locator('#case-continue-link').waitFor();
      await frame.locator('#case-continue-link').click();
      const direct = frame.locator('[data-case-without-import]');
      await direct.waitFor();
      assert.match(await frame.locator('#case-continuation p').innerText(), language === 'en' ? /could not keep the choice summary/ : /تعذّر الاحتفاظ بملخص الاختيار/);
      assert.equal(new URL(page.url()).pathname, OPENING_PATH, 'a failed save does not navigate as if import succeeded');
      assert.equal(await direct.evaluate(node => document.activeElement === node), true);
      assert.equal(await page.evaluate(key => sessionStorage.getItem(key), KEY), null);
      await direct.click();
      await page.waitForURL(url => url.pathname === PLAY_PATH);
      await frame.locator('#case-start').waitFor();
      assert.equal(await frame.locator('html').getAttribute('lang'), language);
      assert.equal(await frame.locator('#opening-summary').count(), 0);
      assert.equal(await frame.locator('#case-start-without-opening').count(), 0);
      assert.equal(await frame.locator('#case-start').innerText(), language === 'en' ? 'Start or resume my session' : 'ابدأ أو تابع جلستي');
      assert.deepEqual(await audioSnapshot(page), { sameDocument: true, sameAudio: true, audioCount: 1, trackCount: 18, muted: true, paused: true });
    }));
  }

  await t.test('changing language at the ending preserves the choice and does not duplicate availability reads', async () => check({}, async ({ api, page, frame }) => {
    await finish({ api, frame }, 'precise', 'both');
    await frame.locator('#case-continue-link').waitFor();
    await frame.locator('#lang-switch').click();
    assert.equal(await frame.locator('#case-continue-link').innerText(), 'Continue from this opening');
    assert.deepEqual(api.requests, [{ method: 'GET', pathname: '/api/case/config' }]);
    assert.equal(await page.evaluate(key => sessionStorage.getItem(key), KEY), null);
    await frame.locator('#case-continue-link').click();
    await frame.locator('#opening-summary').waitFor();
    assert.equal(await frame.locator('html').getAttribute('lang'), 'en');
    assert.deepEqual(await page.evaluate(key => JSON.parse(sessionStorage.getItem(key)), KEY), { version: VERSION, choice: 'precise', recipient: 'both' });
    assert.deepEqual(await audioSnapshot(page), { sameDocument: true, sameAudio: true, audioCount: 1, trackCount: 18, muted: true, paused: true });
  }));

  await t.test('storage failure cannot silently reuse an earlier opening through the fallback link', async () => {
    const previousOpening = { version: VERSION, choice: 'lie', recipient: 'jonas' };
    await check({ language: 'en', blockSession: true, previousOpening }, async ({ api, page, frame }) => {
      await finish({ api, frame }, 'wait', null);
      await frame.locator('#case-continue-link').waitFor();
      await frame.locator('#case-continue-link').click();
      const direct = frame.locator('[data-case-without-import]');
      await direct.waitFor();
      assert.match(await frame.locator('#case-continuation p').innerText(), /could not keep the choice summary/);
      await direct.click();
      await page.waitForURL(url => url.pathname === PLAY_PATH);
      await frame.locator('#case-start').waitFor();
      assert.equal(await frame.locator('#opening-summary').count(), 0, 'the fallback must not offer the earlier lie/recipient as if it were the current wait choice');
      assert.equal(await frame.locator('#case-start').innerText(), 'Start or resume my session');
    });
  });
});

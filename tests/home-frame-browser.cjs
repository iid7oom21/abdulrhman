// M4: local-only integration checks. No server on 8786 and no live provider calls.
// NODE_PATH=<existing Playwright installation> node --test tests/home-frame-browser.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const MOUNT = '/abdulrhman';
const HOME = MOUNT + '/raven/';
const ARTIFACTS = process.env.RAVEN_M4_ARTIFACTS;

test('M4 persistent shell: local recovery, deep links, history and native audio', async t => {
  const server = http.createServer((req, res) => {
    let name = new URL(req.url, 'http://local').pathname;
    if (!name.startsWith(MOUNT + '/')) { res.writeHead(404); return res.end(); }
    name = name.slice(MOUNT.length);
    if (name.endsWith('/')) name += 'index.html';
    const file = path.resolve(ROOT, '.' + name);
    if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end(); }
    const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.webp':'image/webp', '.jpg':'image/jpeg', '.png':'image/png', '.svg':'image/svg+xml', '.mp3':'audio/mpeg', '.mp4':'video/mp4', '.woff2':'font/woff2' };
    try {
      const size = fs.statSync(file).size;
      res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
      res.setHeader('Accept-Ranges', 'bytes');
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
      const start = range ? Number(range[1]) : 0;
      const end = range && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
      if (start > end) { res.writeHead(416); return res.end(); }
      if (range) { res.statusCode = 206; res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`); }
      res.setHeader('Content-Length', end - start + 1);
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ headless:true, executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium', args:['--no-sandbox', '--disable-background-networking'] });
  const results = [];
  if (ARTIFACTS) fs.mkdirSync(ARTIFACTS, { recursive:true });
  t.after(async () => {
    if (ARTIFACTS) fs.writeFileSync(path.join(ARTIFACTS, 'm4-browser-results.json'), JSON.stringify({ browser:browser.version(), base, liveExternalRequestsAllowed:0, results }, null, 2) + '\n');
    await browser.close();
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  });

  async function session(options = {}) {
    const context = await browser.newContext({ viewport:{ width:options.width || 360, height:900 }, reducedMotion:'reduce', serviceWorkers:'block' });
    const requests = [], errors = [], held = [];
    const control = { mode:options.mode || 'healthy', attempts:0 };
    context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
    await context.addInitScript(({ firstVisit, origin }) => {
      // Chromium also evaluates init scripts in the initial opaque about:blank.
      if (location.origin !== origin) return;
      if (!firstVisit) sessionStorage.setItem('raven_studio_ident_v1', '1');
      localStorage.setItem('raven_music_cinematic_v1', 'off');
      // Even a previous enabled preference must not silently restart playback.
      sessionStorage.setItem('raven_music_enabled_v2', 'on');
      window.__m4MediaCalls = [];
      const nativePlay = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function (...args) {
        window.__m4MediaCalls.push({ id:this.id, muted:this.muted, method:'play' });
        return nativePlay.apply(this, args);
      };
    }, { firstVisit:Boolean(options.firstVisit), origin:base });
    await context.route('**/*', async route => {
      const request = route.request(), url = new URL(request.url());
      const record = { method:request.method(), path:url.pathname, external:url.origin !== base, action:'' };
      requests.push(record);
      // Catch status/chat regardless of host, before any external continuation.
      if (/\/api\/visitor\/(status|chat)$/.test(url.pathname)) {
        record.action = 'mock-provider';
        return route.fulfill({ status:200, contentType:'application/json', body:JSON.stringify(url.pathname.endsWith('/status') ? { ok:true, enabled:true } : { reply:'Local fixture only.' }) });
      }
      if (url.origin !== base) { record.action = 'blocked'; return route.abort(); }
      if (/\/api\//.test(url.pathname)) { record.action = 'mock-local-api'; return route.fulfill({ status:404, contentType:'application/json', body:'{}' }); }
      if (url.pathname === HOME + 'content.html') {
        control.attempts++;
        if (control.mode === 'hold') { record.action = 'held'; held.push(route); return; }
        if (control.mode === 'abort') { record.action = 'network-failure'; return route.abort('failed'); }
        if (control.mode === 'fail') { record.action = 'http-503'; return route.fulfill({ status:503, contentType:'text/html', body:'<!doctype html><title>Local 503 fixture</title><p>Unavailable</p>' }); }
      }
      if (control.mode === 'script-hold' && url.pathname.endsWith('/raven-visual-home.js')) { record.action = 'held-script'; held.push(route); return; }
      record.action = 'local';
      return route.continue();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    if (options.clock) {
      const time = new Date('2026-12-02T10:00:00Z');
      await page.clock.install({ time });
      await page.clock.pauseAt(time);
    }
    const frame = page.frameLocator('#site-content');
    async function finish(evidence = {}) {
      assert.deepEqual(errors, [], 'no uncaught page errors');
      assert.ok(requests.filter(r => r.external).every(r => ['blocked', 'mock-provider'].includes(r.action)), 'no external network request continued');
      assert.equal(requests.filter(r => r.method === 'POST').length, 0, 'loading/navigation never submits chat or game actions');
      results.push({ ...options, evidence, requests, errors, result:'PASS' });
      await context.close();
    }
    return { context, page, frame, control, held, requests, finish };
  }
  const ready = page => page.waitForFunction(() => window.RavenSite && document.querySelector('#site-recovery').hidden);
  const audioPaused = page => page.locator('#site-soundtrack').evaluate(a => a.paused && a.currentTime === 0);
  const tick = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));

  await t.test('real-time delayed iframe: recovery appears at eight seconds, keyboard retry reloads only the frame', async () => {
    const s = await session({ mode:'hold', width:360 });
    const { page, frame, control } = s;
    await page.goto(base + HOME + '?lang=ar#deleted-name-experience', { waitUntil:'domcontentloaded' });
    await page.waitForFunction(() => Boolean(window.RavenSite));
    await page.evaluate(() => { window.__m4Audio = document.querySelector('#site-soundtrack'); window.__m4Started = performance.now(); });
    assert.equal(await page.locator('#site-retry').isHidden(), true);
    await page.locator('#site-retry').waitFor({ state:'visible' });
    const elapsed = await page.evaluate(() => performance.now() - window.__m4Started);
    assert.ok(elapsed >= 7400 && elapsed < 10000, 'real eight-second deadline: ' + elapsed);
    assert.equal(control.attempts, 1);
    assert.equal(await page.locator('#site-recovery').count(), 1);
    assert.equal(await page.locator('#site-retry').innerText(), 'أعد المحاولة');
    assert.equal(await page.locator('#site-direct').innerText(), 'افتح الصفحة مباشرة');
    const direct = new URL(await page.locator('#site-direct').getAttribute('href'));
    assert.equal(direct.hash, '#deleted-name-experience');
    assert.equal(direct.searchParams.get('lang'), 'ar');
    const version = await page.locator('script[src*="site-player.js"]').evaluate(script => new URL(script.src).searchParams.get('v'));
    assert.equal(direct.searchParams.get('v'), version);
    if (ARTIFACTS) await page.screenshot({ path:path.join(ARTIFACTS, 'm4-timeout-360.png') });
    control.mode = 'healthy';
    await page.locator('#site-retry').focus();
    await page.keyboard.press('Enter');
    await ready(page);
    await frame.locator('#dialogue-preview').waitFor();
    assert.equal(control.attempts, 2);
    assert.equal(await page.evaluate(() => window.__m4Audio === document.querySelector('#site-soundtrack')), true);
    assert.equal(await audioPaused(page), true, 'retry is not consent to play music');
    await s.finish({ elapsedMs:elapsed, attempts:control.attempts, direct:direct.href });
  });

  await t.test('HTTP 503 iframe does not count as ready; 7999/8000ms boundary and manual direct escape', async () => {
    const s = await session({ mode:'fail', clock:true, width:768 });
    const { page, control } = s;
    await page.goto(base + HOME + '?lang=en#deleted-name-experience');
    await page.waitForFunction(() => Boolean(window.RavenSite));
    await page.clock.runFor(7999);
    assert.equal(await page.locator('#site-retry').isHidden(), true);
    await page.clock.runFor(1);
    assert.equal(await page.locator('#site-retry').isVisible(), true);
    await page.clock.runFor(60000);
    assert.equal(control.attempts, 1, 'timeouts never automatically retry');
    control.mode = 'healthy';
    await page.locator('#site-direct').click();
    await page.waitForURL(url => url.pathname === HOME + 'content.html');
    await page.locator('#dialogue-preview').waitFor();
    assert.equal(new URL(page.url()).hash, '#deleted-name-experience');
    assert.equal(new URL(page.url()).searchParams.get('lang'), 'en');
    assert.equal(await page.locator('meta[name="googlebot"]').getAttribute('content'), 'noindex, indexifembedded');
    assert.equal(await page.locator('#site-soundtrack').count(), 0, 'direct escape is a standalone page, not a second shell');
    await s.finish({ boundaryMs:[7999,8000], automaticRetries:0 });
  });

  await t.test('an aborted iframe network load can retry from an opaque browser error document', async () => {
    const s = await session({ mode:'abort', clock:true });
    const { page, control } = s;
    await page.goto(base + HOME + '#deleted-name-experience');
    await page.waitForFunction(() => Boolean(window.RavenSite));
    await page.clock.runFor(8000);
    assert.equal(await page.locator('#site-retry').isVisible(), true);
    control.mode = 'healthy';
    await page.locator('#site-retry').click();
    await ready(page);
    assert.equal(control.attempts, 2);
    assert.equal(await audioPaused(page), true);
    await s.finish({ abortedNetwork:true, manualRetry:true, attempts:control.attempts });
  });

  await t.test('a late successful iframe clears the failure and does not retry or start audio', async () => {
    const s = await session({ mode:'hold', clock:true });
    await s.page.goto(base + HOME + '#deleted-name-experience', { waitUntil:'domcontentloaded' });
    await s.page.waitForFunction(() => Boolean(window.RavenSite));
    await s.page.clock.runFor(8000);
    assert.equal(await s.page.locator('#site-retry').isVisible(), true);
    s.control.mode = 'healthy';
    await s.held[0].continue();
    await ready(s.page);
    assert.equal(s.control.attempts, 1);
    await s.page.clock.runFor(20000);
    assert.equal(await s.page.locator('#site-recovery').isHidden(), true);
    assert.equal(await audioPaused(s.page), true);
    await s.finish({ recoveredLate:true });
  });

  await t.test('parsed iframe with a stalled deferred script still offers recovery at 8000ms', async () => {
    const s = await session({ mode:'script-hold', clock:true });
    await s.page.goto(base + HOME + '#deleted-name-experience', { waitUntil:'domcontentloaded' });
    await s.frame.locator('#dialogue-preview').waitFor();
    await s.page.waitForFunction(() => document.querySelector('#site-content').contentDocument.readyState === 'interactive');
    await s.page.clock.runFor(7999);
    assert.equal(await s.page.locator('#site-retry').isHidden(), true);
    await s.page.clock.runFor(1);
    assert.equal(await s.page.locator('#site-retry').isVisible(), true, 'a parsed document must not extend the deadline to 60s');
    s.control.mode = 'healthy';
    await s.held[0].continue();
    await ready(s.page);
    assert.equal(await audioPaused(s.page), true);
    await s.finish({ parsed:true, deadlineMs:8000, lateReady:true });
  });

  for (const width of [360,768,1280]) await t.test(width + 'px: deep initial fragment, same-page anchors and browser back/forward', async () => {
    const s = await session({ width });
    const { page, frame } = s;
    await page.goto(base + HOME + '?lang=ar#deleted-name-experience');
    await ready(page);
    assert.equal(await page.locator('#archive-entry-gate').count(), 0, 'shared deep link bypasses entrance');
    assert.equal(await frame.locator('meta[name="googlebot"]').getAttribute('content'), 'noindex, indexifembedded');
    assert.equal(await page.locator('meta[name="googlebot"]').count(), 0, 'noindex does not leak to the shell');
    await frame.locator('#deleted-name-experience').waitFor({ state:'attached' });
    const top = await frame.locator('#dialogue-preview').evaluate(el => el.getBoundingClientRect().top);
    assert.ok(top >= -100 && top < 400, 'initial deep destination in viewport: ' + top);
    assert.equal(await audioPaused(page), true);
    await page.evaluate(() => { window.__m4Audio = document.querySelector('#site-soundtrack'); });
    if (width < 800) await frame.locator('#ravenMenuToggle').click();
    await frame.locator('[data-rvn-v2="studio"]:visible').first().click();
    await page.waitForURL(url => url.hash === '#studio');
    await page.goBack();
    await page.waitForURL(url => url.hash === '#deleted-name-experience');
    await page.goForward();
    await page.waitForURL(url => url.hash === '#studio');
    assert.equal(await page.evaluate(() => window.__m4Audio === document.querySelector('#site-soundtrack')), true);
    assert.equal(await audioPaused(page), true, 'ordinary navigation gestures do not start playback');
    assert.equal(await page.evaluate(() => window.__m4MediaCalls.filter(c => c.id === 'site-soundtrack').length), 0);
    if (ARTIFACTS) await page.screenshot({ path:path.join(ARTIFACTS, `m4-history-${width}.png`) });
    await s.finish({ initialTargetTop:top, back:true, forward:true });
  });

  await t.test('cross-page history preserves reading focus/scroll and the same native playing MP3 position', async () => {
    const s = await session({ width:1280 });
    const { page, frame } = s;
    await page.goto(base + HOME + '#deleted-name-experience');
    await ready(page);
    assert.equal(await audioPaused(page), true);
    await page.locator('#music-toggle').click();
    await page.waitForFunction(() => { const a = document.querySelector('#site-soundtrack'); return !a.paused && a.currentTime > .2 && a.readyState >= 3; });
    await page.evaluate(() => {
      window.__m4Audio = document.querySelector('#site-soundtrack');
      window.__m4AudioEvents = [];
      for (const name of ['pause','emptied','loadstart','ended']) window.__m4Audio.addEventListener(name, () => window.__m4AudioEvents.push(name));
    });
    const enter = frame.locator('#dialogue-preview [data-dn-k="enter"]');
    await enter.focus();
    await tick(page);
    const view = await frame.locator('html').evaluate(() => ({ y:scrollY, id:document.activeElement.id }));
    const before = await page.locator('#site-soundtrack').evaluate(a => a.currentTime);
    await page.keyboard.press('Enter');
    await page.waitForURL(url => url.pathname === HOME + 'deleted-name/');
    await ready(page);
    await frame.locator('#hook').waitFor();
    assert.equal(await page.evaluate(() => window.__m4Audio === document.querySelector('#site-soundtrack')), true);
    const during = await page.locator('#site-soundtrack').evaluate(a => ({ time:a.currentTime, paused:a.paused, ready:a.readyState }));
    assert.equal(during.paused, false);
    assert.ok(during.time >= before);
    // Use an existing focusable ID in the opening, then verify restoration there.
    await frame.locator('.opening-navigation a[href="#t-rules"]').evaluate(link => link.focus({preventScroll:true}));
    await page.keyboard.press('Enter');
    await page.waitForURL(url => url.hash === '#t-rules');
    await tick(page);
    const opening = await frame.locator('html').evaluate(() => ({ y:scrollY, id:document.activeElement.id, height:document.documentElement.scrollHeight, viewport:innerHeight, targetTop:document.activeElement.getBoundingClientRect().top }));
    // Invoke the real shell router without Playwright first scrolling up to the
    // brand link: that would correctly save the new top-of-page position.
    await page.evaluate(() => window.RavenSite.navigate(new URL('../', location.href).href));
    await page.waitForURL(url => url.pathname === HOME);
    await ready(page);
    await page.goBack();
    await page.waitForURL(url => url.pathname === HOME + 'deleted-name/' && url.hash === '#t-rules');
    await ready(page);
    // Late styles and fonts still move the lines, so the place is final once the page has loaded.
    await frame.locator('html').evaluate(async () => {
      if (document.readyState !== 'complete') await new Promise(resolve => addEventListener('load', resolve, { once:true }));
      await document.fonts.ready;
    });
    await tick(page);
    const restored = await frame.locator('html').evaluate(() => ({ y:scrollY, id:document.activeElement.id, height:document.documentElement.scrollHeight, viewport:innerHeight, targetTop:document.activeElement.getBoundingClientRect().top }));
    const savedView = await page.evaluate(() => history.state.view);
    assert.equal(restored.id, opening.id, 'back restores reading focus');
    assert.ok(Math.abs(savedView.y - opening.y) < 3, 'history retains the requested reading position');
    // Opening state is intentionally in-memory: a new content document can be
    // shorter (e.g. the visited-places section). Native scroll clamps to its end.
    const expectedY = Math.min(opening.y, restored.height - restored.viewport);
    assert.ok(Math.abs(restored.y - expectedY) < 3, `back restores the valid reading position: ${JSON.stringify({ opening, restored })}`);
    assert.ok(Math.abs(restored.targetTop - opening.targetTop) < 3, 'the focused reading heading returns to the same viewport position');
    assert.equal(await frame.locator('#optional-rules').evaluate(details => details.open), true, 'focused reading disclosure is reopened');
    assert.equal(await page.evaluate(() => window.__m4Audio === document.querySelector('#site-soundtrack')), true);
    const after = await page.locator('#site-soundtrack').evaluate(a => ({ time:a.currentTime, paused:a.paused, src:a.currentSrc }));
    assert.equal(after.paused, false);
    assert.ok(after.time >= during.time);
    assert.deepEqual(await page.evaluate(() => window.__m4AudioEvents), [], 'navigation must not pause, reload or empty native audio');
    assert.equal(await page.locator('audio').count(), 1);
    await s.finish({ before, during, after, homeView:view, opening, restored, nativeAudio:true });
  });

  await t.test('a failed frame navigation and keyboard retry never pause or recreate playing native audio', async () => {
    const s = await session({ width:768 });
    const { page, control } = s;
    await page.goto(base + HOME + 'deleted-name/');
    await ready(page);
    await page.locator('#music-toggle').click();
    await page.waitForFunction(() => { const a = document.querySelector('#site-soundtrack'); return !a.paused && a.currentTime > .2 && a.readyState >= 3; });
    const before = await page.evaluate(() => {
      window.__m4Audio = document.querySelector('#site-soundtrack');
      window.__m4AudioEvents = [];
      for (const name of ['pause','emptied','loadstart']) window.__m4Audio.addEventListener(name, () => window.__m4AudioEvents.push(name));
      return window.__m4Audio.currentTime;
    });
    control.mode = 'fail';
    await page.evaluate(() => window.RavenSite.navigate(new URL('../#deleted-name-experience', location.href).href));
    await page.locator('#site-retry').waitFor({ state:'visible' });
    const failed = await page.locator('#site-soundtrack').evaluate(a => ({ time:a.currentTime, paused:a.paused }));
    assert.equal(failed.paused, false);
    assert.ok(failed.time > before + 6, 'real MP3 playback progresses during the eight-second iframe timeout');
    control.mode = 'healthy';
    const historyLength = await page.evaluate(() => history.length);
    await page.locator('#site-retry').focus();
    await page.keyboard.press('Enter');
    await ready(page);
    assert.equal(control.attempts, 2, 'retry of an HTTP error at the identical fragment URL must make a new document request');
    assert.equal(await page.evaluate(() => history.length), historyLength, 'manual retry does not add a spurious back entry');
    const after = await page.locator('#site-soundtrack').evaluate(a => ({ time:a.currentTime, paused:a.paused }));
    assert.equal(after.paused, false);
    assert.ok(after.time >= failed.time);
    assert.equal(await page.evaluate(() => window.__m4Audio === document.querySelector('#site-soundtrack')), true);
    assert.deepEqual(await page.evaluate(() => window.__m4AudioEvents), []);
    await s.finish({ before, failed, after, nativeAudio:true });
  });

  await t.test('a direct first visit, reload and saved preferences never autoplay soundtrack', async () => {
    const s = await session({ firstVisit:true, width:360 });
    const { page } = s;
    await page.goto(base + HOME);
    await page.frameLocator('#site-content').locator('#hall-taif').waitFor();
    assert.equal(await audioPaused(page), true);
    assert.equal(await page.locator('#archive-entry-gate').count(),0);
    await ready(page);
    assert.equal(await audioPaused(page), true);
    await page.reload();
    await ready(page);
    assert.equal(await audioPaused(page), true);
    assert.equal(await page.evaluate(() => window.__m4MediaCalls.filter(c => c.id === 'site-soundtrack').length), 0);
    await s.finish({ direct:true, dismiss:false, reload:true, soundtrackPlayCalls:0 });
  });
});

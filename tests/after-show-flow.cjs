// CHROMIUM_PATH=/usr/bin/chromium node --test tests/after-show-flow.cjs
// Optional: AFTER_SHOW_QA_DIR=/tmp/screenshots to capture the played result on mobile.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, expect } = require('playwright/test');

// Block the worker in fault-injection contexts so Playwright sees the aborted
// image and module. tests/raven-pwa.cjs covers a real installed worker.
const project = path.resolve(__dirname, '..');
const mount = '/abdulrhman/';
const shots = ['exterior', 'hand', 'envelope'];
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg'
};

async function localSite(t) {
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://fixture').pathname;
    if (!pathname.startsWith(mount)) {
      res.writeHead(404).end();
      return;
    }
    const relative = pathname.slice(mount.length) + (pathname.endsWith('/') ? 'index.html' : '');
    const file = path.resolve(project, relative);
    if (!file.startsWith(project + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    if (req.method === 'HEAD') res.end();
    else fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  return 'http://127.0.0.1:' + server.address().port;
}

async function activityFrame(page, selector) {
  let frame;
  await expect.poll(() => {
    frame = page.frames().find(candidate => candidate.parentFrame() === page.mainFrame() && candidate.url().includes('/raven/after-show/'));
    return Boolean(frame);
  }).toBe(true);
  await expect(frame.locator(selector).first()).toBeVisible();
  return frame;
}

async function place(frame, shot, slot) {
  await frame.locator('[data-shot="' + shot + '"]').click();
  await frame.locator('[data-slot="' + slot + '"]').click();
}

async function screen(frame, order, matchesBrief, {missingMiddle = false, replay = false} = {}) {
  const observed = [];
  const started = Date.now();
  await frame.locator(replay ? '[data-edit-action="replay"]' : '[data-edit-action="play"]').click();
  for (const id of order) {
    const visible = frame.locator('[data-current-shot="' + id + '"]');
    await expect(visible).toBeVisible({timeout:9000});
    if (id === 'hand' && missingMiddle) {
      await expect(visible.locator('.cut-fallback strong')).not.toBeEmpty();
      await expect(visible.locator('[data-edit-action="retry-image"]')).toBeVisible();
    }
    observed.push({shot:id, elapsedMs:Date.now()-started});
  }
  // A previous verdict stays readable while replaying. The Replay control returns only when
  // this particular playback has reached its end.
  await expect(frame.locator('[data-edit-action="replay"]')).toBeVisible({timeout:9000});
  const result = frame.locator('[data-edit-result]');
  await expect(result).toBeVisible({ timeout: 9000 });
  await expect(result).toHaveAttribute('data-time', 'true');
  await expect(result).toHaveAttribute('data-order', String(matchesBrief));
  const durationMs = Date.now() - started;
  assert.ok(durationMs >= 11750, 'the visitor saw twelve seconds of real-time playback');
  return {durationMs, observed, missingMiddle, replay};
}

test('a first-time visitor can play Last Transmission directly from the mobile entrance', async t => {
  const origin = await localSite(t);
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox']});
  t.after(() => browser.close());
  for (const [lang, width, reducedMotion] of [['ar', 320, 'reduce'], ['en', 390, 'no-preference']]) {
    await t.test(lang + ' ' + width + 'px', async t => {
      const context = await browser.newContext({viewport: {width, height: 800}, hasTouch: true, reducedMotion});
      t.after(() => context.close());
      await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
      const page = await context.newPage();
      await page.goto(origin + mount + 'raven/?lang=' + lang, {waitUntil: 'domcontentloaded'});
      if (reducedMotion !== 'reduce') await page.locator('.prologue-skip').tap();
      await expect(page.locator('#archive-entry-gate, .prologue')).toHaveCount(0);
      const play = page.frameLocator('#site-content').locator('[data-after-show-play]');
      await expect(play).toHaveText(lang === 'ar' ? 'العب آخر إرسال' : 'Play Last Transmission');
      await expect(play).toHaveJSProperty('href', origin + mount + 'raven/after-show/?activity=edit&lang=' + lang);
      await play.scrollIntoViewIfNeeded();
      const box = await play.boundingBox();
      assert.ok(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= 800);
      assert.equal(await page.evaluate(() => sessionStorage.getItem('raven_studio_ident_v1')), null);
      if (process.env.AFTER_SHOW_QA_DIR) {
        fs.mkdirSync(process.env.AFTER_SHOW_QA_DIR, {recursive:true});
        await page.screenshot({path:path.join(process.env.AFTER_SHOW_QA_DIR, 'welcome-edit-' + lang + '-' + width + '.png')});
      }
      await play.tap();
      await expect(page).toHaveURL(origin + mount + 'raven/after-show/?activity=edit&lang=' + lang);
      await expect(page.locator('dialog[open]')).toHaveCount(0);
      const frame = await activityFrame(page, '[data-shot="exterior"]');
      await expect(frame.locator('html')).toHaveAttribute('lang', lang);
      await frame.locator('[data-shot="exterior"]').tap();
      await frame.locator('[data-slot="0"]').tap();
      await expect(frame.locator('[data-slot="0"]')).toContainText(lang === 'ar' ? 'واجهة المبنى' : 'The exterior');
      await page.goBack();
      await expect(page.frameLocator('#site-content').locator('[data-after-show-play]')).toBeVisible();
      await expect(page.locator('dialog[open]')).toHaveCount(0);
    });
  }
});

test('a visitor edits and screens a timed cut through the real Pages project mount', { timeout: 210000, concurrency: 2 }, async t => {
  const origin = await localSite(t);
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox'], headless: true
  });
  t.after(() => browser.close());
  const out = process.env.AFTER_SHOW_QA_DIR;
  if (out) fs.mkdirSync(out, { recursive: true });

  const scenarios = [['ar',320,false], ['en',390,true], ['en',320,false], ['ar',390,true]];
  await Promise.all(scenarios.map(([lang,width,block]) =>
    t.test(lang + ' ' + width + 'px ' + (block ? 'without the middle still' : 'with local stills'), async t => {
      const context = await browser.newContext({ serviceWorkers:'block', viewport: { width, height: 844 }, reducedMotion:'reduce', hasTouch: true });
      t.after(() => context.close());
      const localRequests = [];
      const networkWrites = [];
      const appErrors = [];
      const denied = [];
      let blockMiddle = block;
      await context.route('**/*', route => {
        const req = route.request();
        const url = new URL(req.url());
        if (url.origin !== origin) return route.abort();
        localRequests.push(url.pathname);
        if (!['GET','HEAD'].includes(req.method())) networkWrites.push(req.method() + ' ' + url.pathname);
        if (blockMiddle && url.pathname.endsWith('/after-show/assets/hand.webp')) {
          denied.push(url.pathname);
          return route.abort();
        }
        return route.continue();
      });
      await context.addInitScript(() => {
        if (!location.protocol.startsWith('http')) return;
        sessionStorage.setItem('raven_studio_ident_v1', '1');
        sessionStorage.setItem('raven_music_enabled_v2', 'off');
        if (localStorage.getItem('unchanged-test-case-value') === null) {
          localStorage.setItem('unchanged-test-case-value', 'existing case state');
        }
      });
      const page = await context.newPage();
      page.setDefaultTimeout(12000);
      page.on('pageerror', err => appErrors.push(err.message));
      await page.goto(origin + mount + 'raven/?lang=' + lang);
      const home = page.frameLocator('#site-content');
      const launch = home.locator('[data-after-show-play]');
      await expect(launch).toBeVisible();
      // The home library imports the workshop directory. No editor or workbench runs here.
      assert.deepEqual(localRequests.filter(p => /\/after-show\/.*\.js$/.test(p)), [mount + 'raven/after-show/workshops.js']);
      await launch.click();
      let frame = await activityFrame(page, '[data-shot="exterior"]');
      await expect(frame.locator('html')).toHaveAttribute('lang', lang);
      for (let i = 0; i < shots.length; i++) await place(frame, shots[i], i);
      await expect(frame.locator('[data-edit-result]')).toHaveCount(0);
      assert.equal(await frame.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      const screenings = [await screen(frame, shots, true, {missingMiddle:blockMiddle})];
      if (out) {
        await frame.locator('[data-edit-result]').scrollIntoViewIfNeeded();
        await page.screenshot({path:path.join(out,'edit-' + lang + '-' + width + '.png')});
      }
      if (block) assert.ok(denied.length > 0, 'middle still actually failed');
      else assert.ok(localRequests.includes(mount + 'raven/after-show/assets/hand.webp'));

      screenings.push(await screen(frame, shots, true, {missingMiddle:blockMiddle, replay:true}));

      // The selected 12-second cut must still exist in the other language and after a reload.
      await frame.locator('#as-language').click();
      frame = await activityFrame(page, '[data-slot="2"]');
      await expect(frame.locator('html')).toHaveAttribute('lang', lang === 'ar' ? 'en' : 'ar');
      blockMiddle = true;
      await page.reload();
      frame = await activityFrame(page, '[data-slot="2"]');
      await expect(frame.locator('[data-edit-action="play"]')).toBeEnabled();
      await place(frame, 'envelope', 0);
      screenings.push(await screen(frame, ['envelope', 'hand', 'exterior'], false, {missingMiddle:true}));
      if (out) fs.writeFileSync(path.join(out,'montage-'+lang+'-'+width+'.json'),JSON.stringify(screenings,null,2)+'\n');
      if (lang === 'ar' && width === 320) {
        // The explicit preview transfers only the chosen shots to the normal English studio.
        await frame.locator('[data-edit-action="studio"]').click();
        const transfer = frame.locator('[data-edit-studio-confirm]');
        await expect(transfer).toBeVisible();
        const handoff = new URL(await transfer.getAttribute('href'));
        assert.equal(handoff.searchParams.get('afterShow'), 'envelope,hand,exterior');
        await transfer.click();
        await page.waitForURL(url => url.pathname === mount + 'studio/');
        const studio = page.frameLocator('#site-content');
        await studio.getByRole('button', {name:'Use shots in storyboard'}).click();
        const direction = studio.getByRole('textbox', {name:'Shot direction 1'});
        await direction.fill('A new direction, written in the studio.');
        const downloadEvent = page.waitForEvent('download');
        await studio.getByRole('button', {name:'Export JSON'}).click();
        const artifact = await downloadEvent;
        const storyboard = JSON.parse(fs.readFileSync(await artifact.path(), 'utf8'));
        assert.match(JSON.stringify(storyboard), /A new direction, written in the studio/);
        await studio.getByRole('link', {name:'Return to my round'}).click();
        frame = await activityFrame(page, '[data-slot="0"]');
        await expect(frame.locator('[data-edit-result]')).toHaveAttribute('data-order', 'false');
      }
      assert.deepEqual(networkWrites, [], 'editing and viewing have no network side effects');
      assert.deepEqual(appErrors, []);
      assert.equal(await page.evaluate(() => localStorage.getItem('unchanged-test-case-value')), 'existing case state');
    })
  ));
});

test('a failed editor module retries; switching language keeps the playing or paused cut and completes it once', {timeout: 70000}, async t => {
  const origin = await localSite(t);
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  const page = await browser.newPage({serviceWorkers:'block',viewport: {width:1280,height:900}, reducedMotion:'reduce'});
  await page.addInitScript(() => {
    window.screenedCuts = [];
    document.addEventListener('aftershow:cut', event => window.screenedCuts.push(event.detail));
  });
  const attempts = [];
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname.endsWith('/after-show/edit.js')) {
      attempts.push(url.search);
      if (attempts.length === 1) return route.abort('failed');
    }
    if (url.pathname.endsWith('/after-show/assets/hand.webp')) return route.abort('failed');
    return route.continue();
  });
  await page.goto(origin + mount + 'raven/?lang=en');
  await page.frameLocator('#site-content').locator('[data-after-show-play]').press('Enter');
  const frame = page.frameLocator('#site-content');
  await frame.getByRole('button', {name:'Retry activity'}).press('Enter');
  for (const [index,shot] of shots.entries()) {
    await frame.locator('[data-shot="'+shot+'"]').press('Enter');
    await frame.locator('[data-slot="'+index+'"]').press('Space');
  }
  assert.equal(attempts.length, 2);
  assert.notEqual(attempts[0], attempts[1]);
  const started = Date.now();
  await frame.locator('[data-edit-action=play]').press('Enter');
  await expect(frame.locator('[data-current-shot=hand] .cut-fallback')).toBeVisible({timeout:9500});
  const progress = frame.locator('.cut-progress');
  const point = () => progress.evaluate(el => el.value);
  let last = await point();
  assert.ok(last >= 5);
  for (let i = 0; i < 10; i++) {
    await frame.locator('#as-language').press('Enter');
    await expect(frame.locator('html')).toHaveAttribute('lang', i % 2 ? 'en' : 'ar');
    const next = await point();
    assert.ok(next >= last, 'switching language must not restart the current shot');
    last = next;
  }
  const pause = frame.locator('[data-edit-action=pause]');
  await pause.press('Space');
  const paused = await point();
  await page.goBack();
  await expect(frame.locator('html')).toHaveAttribute('lang', 'ar');
  await page.goForward();
  await expect(frame.locator('html')).toHaveAttribute('lang', 'en');
  assert.equal(await point(), paused);
  await expect(pause).toHaveText('Resume');
  await pause.press('Enter');
  await expect(frame.locator('[data-edit-result]')).toHaveAttribute('data-order', 'true', {timeout:9500});
  const verdict = await frame.locator('html').evaluate(() => window.screenedCuts);
  assert.equal(verdict.length, 1);
  assert.deepEqual(verdict[0].shots, shots);
  assert.equal(verdict[0].seconds, 12);
  if (process.env.AFTER_SHOW_QA_DIR) {
    const file = path.join(process.env.AFTER_SHOW_QA_DIR, 'montage-language-1280.json');
    fs.writeFileSync(file, JSON.stringify({width:1280, attempts, paused, seconds:(Date.now()-started)/1000, verdict}, null, 2)+'\n');
  }
});

test('the same music player preserves the visitor’s intent through the editor, history and episode retry', {timeout:90000}, async t => {
  const origin = await localSite(t);
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  for (const [sound,lang,width] of [[false,'ar',320],[true,'en',390]]) {
    await t.test(sound ? 'music on' : 'silent', async t => {
      const context = await browser.newContext({viewport:{width,height:844}, hasTouch:true});
      t.after(() => context.close());
      let episodeRequests = 0;
      let retryAllowed = false;
      await context.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin === origin) return route.continue();
        if (url.pathname.endsWith('/raven17/episode-1.mp4')) {
          episodeRequests++;
          if (!retryAllowed) return route.abort('failed');
          // Test the native retry and audio handoff offline with the existing local Studio film.
          return route.fulfill({path:path.join(project,'studio/visual-lab/media/raven-landscape.mp4'),contentType:'video/mp4'});
        }
        return route.abort('failed');
      });
      const page = await context.newPage();
      await page.goto(origin + mount + 'raven/?lang='+lang);
      const music = page.locator('#site-soundtrack');
      expect(await music.evaluate(a=>a.paused)).toBe(true);
      await page.locator('.prologue-skip').tap();
      await expect(page.locator('#archive-entry-gate, .prologue')).toHaveCount(0);
      if (sound) await page.locator('#music-toggle').tap();
      const child = page.frameLocator('#site-content');
      const home = child.locator('[data-after-show-play]');
      const editor = child.locator('[data-shot=hand]');
      await home.waitFor();
      await music.evaluate(a => { window.initialMusicElement = a; });
      await expect.poll(()=>music.evaluate(a=>a.paused)).toBe(!sound);
      if (sound) await expect.poll(()=>music.evaluate(a=>a.currentTime)).toBeGreaterThan(0);
      await home.tap();
      await editor.waitFor();
      await page.goBack();
      await home.waitFor();
      await page.goForward();
      await editor.waitFor();
      await expect(child.locator('html')).toHaveAttribute('lang', lang);
      await expect(page).toHaveURL(new RegExp('activity=edit&lang='+lang+'$'));
      await page.goBack();
      await child.locator('.rvnHeroWatch').tap();
      await child.locator('[data-gallery-play="1"]').tap();
      const video = child.locator('#ravenEpisodePlayer');
      await expect(video).toBeVisible();
      await video.press('Space');
      await expect(child.locator('#rvnRetryVideo')).toBeVisible();
      retryAllowed = true;
      await child.locator('#rvnRetryVideo').tap();
      await expect.poll(()=>video.evaluate(v=>v.readyState)).toBeGreaterThanOrEqual(2);
      await video.evaluate(v=>v.play());
      await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(0);
      await expect.poll(()=>music.evaluate(a=>a.paused)).toBe(true);
      await video.evaluate(v=>v.pause());
      await expect.poll(()=>music.evaluate(a=>a.paused)).toBe(!sound);
      assert.ok(episodeRequests >= 2);
      assert.equal(await page.locator('audio#site-soundtrack').count(), 1);
      assert.equal(await child.locator('#site-content').count(), 0);
      assert.equal(await music.evaluate(a=>a===window.initialMusicElement), true);
    });
  }
});

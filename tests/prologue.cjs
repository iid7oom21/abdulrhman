// Run: CHROMIUM_PATH=/usr/bin/chromium node --test tests/prologue.cjs
// The owner's complete film opens the first home visit and remains available from the menu.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');

const root = path.resolve(__dirname, '..');
const film = 'assets/intro/raven-worlds.mp4';
const mime = {'.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.mp4':'video/mp4', '.woff2':'font/woff2'};

test('the published film is the file the owner supplied, byte for byte', () => {
  const bytes = fs.readFileSync(path.join(root, film));
  assert.equal(bytes.length, 14630236);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), '49ba465f1b1ccb4e91d278ee92b8f6232232c2eb3bfc05c46a481777e9422f0d');
});

test('the introduction starts on entry, can be skipped and stays available on demand', {concurrency:2}, async t => {
  const server = http.createServer((request, response) => {
    let pathname = decodeURIComponent(new URL(request.url, 'http://local').pathname);
    if (pathname.endsWith('/')) pathname += 'index.html';
    const file = path.resolve(root, '.' + pathname);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { response.writeHead(404); return response.end(); }
    const size = fs.statSync(file).size, type = mime[path.extname(file)] || 'application/octet-stream';
    // Pages answers byte ranges, and a film needs them to move.
    const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range || '');
    const start = range ? Number(range[1]) : 0, end = range && range[2] ? Number(range[2]) : size - 1;
    response.writeHead(range ? 206 : 200, {'Content-Type':type, 'Content-Length':end - start + 1, 'Accept-Ranges':'bytes', ...(range && {'Content-Range':`bytes ${start}-${end}/${size}`})});
    fs.createReadStream(file, {start, end}).on('error', () => response.destroy()).pipe(response);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium', args:['--no-sandbox']});
  t.after(async () => { await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); });

  async function requestIntro(page) {
    const frame = page.frameLocator('#site-content');
    await frame.locator('#ravenMenuToggle').click();
    await frame.locator('#raven-watch-intro').click();
  }

  async function visit(t, {width = 390, height = 844, motion = 'no-preference', address = 'raven/', init, answer, automatic = true} = {}) {
    const touch = width < 1000;
    const context = await browser.newContext({viewport:{width,height}, isMobile:touch, hasTouch:touch, reducedMotion:motion});
    t.after(() => context.close());
    const page = await context.newPage(), films = [], faults = [];
    page.setDefaultTimeout(15000);
    page.on('pageerror', error => faults.push(error.message));
    await context.route('**/*', route => {
      const url = route.request().url();
      if (!url.startsWith(base)) return route.abort();
      if (/\/assets\/(?:intro|film)\/[^?]*\.mp4/.test(url)) films.push(url.slice(base.length).split('?')[0]);
      if (answer && url.includes(film)) return answer(route);
      return route.continue();
    });
    // A new visitor's browser refuses sound until they press something. The test
    // driver lets it through by itself, so the refusal is put back here.
    await context.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play;
      let pressed = false;
      addEventListener('click', () => { pressed = true; }, true);
      HTMLMediaElement.prototype.play = function () {
        return this.closest('.prologue') && !this.muted && !pressed ? Promise.reject(new DOMException('refused', 'NotAllowedError')) : play.call(this);
      };
    });
    if (init) await context.addInitScript(init);
    await page.goto(base + address, {waitUntil:'domcontentloaded'});
    await page.frameLocator('#site-content').locator('#hall-taif').waitFor({state:'attached'});
    assert.equal(await page.locator('#archive-entry-gate').count(), 0);
    if (!automatic) {
      assert.equal(await page.locator('#raven-intro-film, .prologue').count(), 0);
      assert.ok(!films.includes(film), 'direct destinations and motion or data preferences avoid the download');
    }
    const state = () => page.evaluate(() => {
      const video = document.querySelector('.prologue video'), loop = document.querySelector('#site-content').contentDocument.querySelector('#ravenHeroMotion');
      return {
        intro:Boolean(document.querySelector('.archive-entry.is-prologue')), layers:document.querySelectorAll('.prologue').length,
        time:video?.currentTime, muted:video?.muted, paused:video?.paused, size:video && [video.videoWidth, video.videoHeight], length:video?.duration,
        gate:Boolean(document.querySelector('#archive-entry-gate[open]')), focus:document.activeElement.id || document.activeElement.className,
        inert:document.querySelectorAll('#archive-entry-gate > [inert]').length, loop:loop?.classList.contains('is-playing'), rests:!loop || loop.paused
      };
    });
    const playing = (after = 0) => page.waitForFunction(after => {
      const video = document.querySelector('.prologue video');
      return video && !video.paused && video.currentTime > after && video.readyState > 2;
    }, after);
    const welcomed = () => page.waitForFunction(() =>
      !document.querySelector('#raven-intro-film, #archive-entry-gate'));
    return {page, films, faults, state, playing, welcomed};
  }
  const seek = (page, time) => page.evaluate(time => { document.querySelector('.prologue video').currentTime = time; }, time);

  await Promise.all([
    ['320x568', 320, 568], ['390x844', 390, 844], ['844x390', 844, 390], ['820x1180', 820, 1180], ['1440x900', 1440, 900], ['1920x700', 1920, 700]
  ].map(([name, width, height]) => t.test(`${name}: the whole picture fits and its last frame returns to the project`, async t => {
    const {page, films, faults, state, playing, welcomed} = await visit(t, {width, height});
    await playing();
    const opened = await state();
    assert.deepEqual(opened.size, [1280, 720]);
    assert.ok(Math.abs(opened.length - 45.07) < .1, `${opened.length} seconds`);
    assert.deepEqual([opened.intro, opened.muted, opened.focus, opened.rests], [true, true, 'prologue-skip', true]);
    assert.ok(films.includes(film), 'a fresh visitor sees the introduction without pressing anything');
    assert.ok(!films.some(path => path.includes('/raven-wings-')), 'the cover waits for the intro');
    const box = await page.evaluate(() => {
      const of = selector => { const {left, top, right, bottom, width, height} = document.querySelector(selector).getBoundingClientRect(); return {left, top, right, bottom, width, height}; };
      return {picture:of('.prologue-picture'), sound:of('.prologue-sound'), skip:of('.prologue-skip'), wide:of('.prologue-wide'), across:document.documentElement.scrollWidth};
    });
    assert.ok(box.picture.left > -.6 && box.picture.top > -.6 && box.picture.right < width + .6 && box.picture.bottom < height + .6, 'nothing is cut');
    assert.ok(Math.abs(box.picture.width / box.picture.height - 16 / 9) < .01, 'nothing is stretched');
    assert.ok(Math.abs(box.picture.width - width) < 1 || Math.abs(box.picture.height - height) < 1, 'it is as large as the screen allows');
    assert.equal(box.wide.width > 0, height > width, 'a wider view is offered where turning the phone helps');
    for (const button of [box.sound, box.skip, ...(box.wide.width ? [box.wide] : [])]) {
      assert.ok(button.height >= 44 && button.width >= 44 && button.left >= 0 && button.right <= width && button.bottom <= height, JSON.stringify(button));
    }
    assert.ok(box.sound.left >= box.skip.right || box.skip.left >= box.sound.right, 'the two buttons stand apart');
    assert.ok(box.across <= width, 'no sideways scrolling');
    // A blur behind the film once cost it one frame in five.
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.prologue, .prologue *')].filter(node => { const style = getComputedStyle(node); return style.filter !== 'none' || style.backdropFilter !== 'none'; }).length), 0, 'nothing around the film is filtered');
    // The project remains mounted and returns focus when the film ends.
    const handle = await page.frameLocator('#site-content').locator('#hall-taif').elementHandle();
    await seek(page, 44.4);
    await welcomed();
    const after = await state();
    assert.deepEqual([after.gate, after.inert, after.layers], [false, 0, 0]);
    assert.ok(await handle.evaluate(link => link.isConnected));
    assert.deepEqual(faults, []);
  })));

  await Promise.all([
    t.test('sound and skip are accessible on a shared home link, and refresh does not replay it', async t => {
      const {page, films, state, playing, welcomed} = await visit(t, {address:'raven/?lang=ar&v=eden-8'});
      await playing(.3);
      const [sound, skip] = [page.locator('.prologue-sound'), page.locator('.prologue-skip')];
      assert.deepEqual([await sound.textContent(), await skip.textContent()], ['تشغيل الصوت', 'تخطي المقدمة']);
      assert.ok(await page.locator('#raven-intro-film').evaluate(el => el.matches(':modal')), 'native modal protects the background');
      const before = (await state()).time;
      await sound.tap();
      await page.waitForFunction(() => document.querySelector('.prologue-sound').textContent === 'كتم الصوت');
      const heard = await state();
      assert.ok(heard.muted === false && heard.time >= before, 'sound joins the film where it is');
      await sound.tap();
      assert.equal((await state()).muted, true);
      await skip.tap();
      await welcomed();
      assert.equal((await state()).gate, false, 'skipping returns directly to the project');
      await page.waitForFunction(() => document.querySelector('#site-content').contentDocument.querySelector('#ravenHeroMotion')?.currentTime > 0);
      assert.equal(await page.locator('#site-soundtrack').evaluate(audio => audio.paused), true);
      films.length = 0;
      await page.reload({waitUntil:'domcontentloaded'});
      await page.frameLocator('#site-content').locator('#hall-taif').waitFor();
      assert.deepEqual([(await state()).layers, (await state()).gate], [0, false]);
      assert.ok(!films.includes(film), 'a fresh visit does not download it again');
    }),
    t.test('where sound is held back, the first press anywhere gives it', async t => {
      const {page, state, playing} = await visit(t);
      await playing(.3);
      assert.equal((await state()).muted, true);
      assert.equal(await page.locator('.needs-sound .prologue-sound').isVisible(), true);
      const time = (await state()).time;
      await page.locator('.prologue-picture').tap();
      await page.waitForFunction(() => !document.querySelector('.prologue video').muted);
      assert.ok((await state()).time >= time, 'first tap keeps the current frame');
      await playing(time);
      assert.equal(await page.locator('.needs-sound').count(), 0);
      await page.locator('.prologue-sound').tap();
      await page.locator('.prologue-picture').tap();
      assert.equal((await state()).muted, true, 'a mute the visitor chose stays');
    }),
    t.test('where the browser allows sound, it starts with it', async t => {
      const free = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium', args:['--no-sandbox', '--autoplay-policy=no-user-gesture-required']});
      t.after(() => free.close());
      const page = await free.newPage();
      await page.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
      await page.goto(base + 'raven/', {waitUntil:'domcontentloaded'});
      await page.waitForFunction(() => { const video = document.querySelector('.prologue video'); return video && !video.paused && video.currentTime > .3; });
      assert.equal(await page.evaluate(() => document.querySelector('.prologue video').muted), false);
      assert.equal(await page.locator('.needs-sound').count(), 0);
      assert.equal(await page.locator('#site-soundtrack').evaluate(audio => audio.paused), true);
    }),
    t.test('the direct film link works after an ordinary visit, even without canvas effects', async t => {
      const {page, films, playing, welcomed} = await visit(t, {automatic:false, init:() => {
        sessionStorage.setItem('raven_prologue_v1', '1');
        if (window === top) HTMLCanvasElement.prototype.getContext = () => null;
      }});
      assert.ok(!films.includes(film));
      await page.goto(base + 'raven/?lang=ar&intro=1', {waitUntil:'domcontentloaded'});
      await playing(.25);
      assert.ok(films.includes(film));
      await page.locator('.prologue-skip').tap();
      await welcomed();
      films.length = 0;
      await page.reload({waitUntil:'domcontentloaded'});
      await page.frameLocator('#site-content').locator('#hall-taif').waitFor();
      assert.ok(!films.includes(film), 'a refresh never forces the film again');
      await page.locator('#site-content').waitFor();
      await page.goBack({waitUntil:'domcontentloaded'});
      await page.frameLocator('#site-content').locator('#hall-taif').waitFor();
      assert.equal(await page.locator('.prologue').count(), 0);
    }),
    t.test('a future sign-in screen gets priority over the automatic introduction', async t => {
      const {page, playing, films} = await visit(t, {automatic:false, init:() => {
        if (window === top) window.RavenDoor = {open:false};
      }});
      assert.ok(!films.includes(film));
      await page.evaluate(() => {
        window.RavenDoor.open = true;
        document.dispatchEvent(new Event('raven:access'));
      });
      await playing(.25);
      assert.equal(await page.locator('#raven-intro-film').count(), 1);
    }),
    t.test('it can be watched again from its start, with its sound', async t => {
      const {page, state, playing, welcomed} = await visit(t, {address:'raven/?lang=en'});
      await playing(.3);
      assert.deepEqual(await page.locator('.prologue button:visible').allTextContents(), ['Full screen', 'Turn sound on', 'Skip intro']);
      await page.keyboard.press('Escape');
      await welcomed();
      assert.equal((await state()).gate, false, 'Escape returns to the project');
      const frame = page.frameLocator('#site-content');
      await frame.locator('#ravenMenuToggle').tap();
      const again = frame.locator('#raven-watch-intro');
      assert.match(await again.textContent(), /Watch the intro/);
      await again.tap();
      await playing();
      const now = await state();
      assert.ok(now.time < 5 && now.rests, JSON.stringify(now));
      assert.equal(await page.evaluate(() => document.querySelector('#raven-intro-film').scrollTop), 0);
      await page.locator('.prologue-skip').tap();
      await welcomed();
    }),
    t.test('reduced motion, a slow line and a direct link are not made to watch or download it', async t => {
      const calm = await visit(t, {motion:'reduce', automatic:false});
      const slow = await visit(t, {automatic:false, init:() => Object.defineProperty(navigator, 'connection', {value:{effectiveType:'3g', saveData:false}})});
      const linked = await visit(t, {address:'raven/#games', automatic:false});
      const saved = await visit(t, {automatic:false, init:() => Object.defineProperty(navigator, 'connection', {value:{effectiveType:'4g', saveData:true}})});
      await linked.page.frameLocator('#site-content').locator('#games').waitFor({state:'attached'});
      await linked.page.waitForTimeout(500);
      for (const {films, state} of [calm, slow, linked, saved]) {
        assert.equal((await state()).layers, 0);
        assert.ok(!films.includes(film));
      }
      assert.equal((await linked.state()).gate, false);
      // Asking for it by hand is a different matter.
      await requestIntro(calm.page);
      await calm.playing();
      await calm.page.locator('.prologue-skip').tap();
      await calm.welcomed();
    }),
    t.test('a film the browser refuses waits for one press, and then has its sound', async t => {
      const {page, state, playing} = await visit(t, {init:() => {
        const play = HTMLMediaElement.prototype.play;
        let pressed = false;
        addEventListener('click', () => { pressed = true; }, true);
        HTMLMediaElement.prototype.play = function () {
          return this.closest('.prologue') && !pressed ? Promise.reject(new DOMException('refused', 'NotAllowedError')) : play.call(this);
        };
      }});
      const start = page.locator('.prologue-play');
      await start.waitFor();
      assert.equal(await start.textContent(), 'تشغيل المقدمة');
      assert.equal((await state()).paused, true);
      await start.tap();
      await playing();
      assert.equal((await state()).muted, false);
      await start.waitFor({state:'hidden'});
    }),
    t.test('a missing or frozen film gives way to the project', async t => {
      const missing = await visit(t, {answer:route => route.fulfill({status:404, body:''})});
      await missing.welcomed();
      await missing.page.frameLocator('#site-content').locator('#hall-taif').waitFor();
      // The intro can show its loading message before the home frame is ready.
      // Observe it from the start, then let the real twelve-second deadline run.
      const frozen = await visit(t, {answer:() => {}, init:() => {
        if (window !== top) return;
        const observer = new MutationObserver(() => {
          if (document.querySelector('.prologue-wait')?.textContent === 'جارٍ التحميل…') {
            window.introWaitSeen = true;
            observer.disconnect();
          }
        });
        observer.observe(document, {childList:true, subtree:true});
      }});
      await frozen.page.waitForFunction(() => window.introWaitSeen);
      await frozen.welcomed();
      await frozen.page.frameLocator('#site-content').locator('#hall-taif').waitFor();
      for (const {state, faults} of [missing, frozen]) {
        assert.deepEqual([(await state()).gate, (await state()).inert], [false, 0]);
        assert.deepEqual(faults, []);
      }
    }),
    t.test('another tab pauses it, and full screen shows only the film', async t => {
      const {page, state, playing, welcomed} = await visit(t);
      await playing(.3);
      const look = hidden => page.evaluate(hidden => {
        Object.defineProperty(document, 'hidden', {configurable:true, get:() => hidden});
        document.dispatchEvent(new Event('visibilitychange'));
      }, hidden);
      await look(true);
      const left = await state();
      assert.equal(left.paused, true);
      await page.waitForTimeout(300);
      assert.ok(await page.locator('.prologue-play').isHidden(), 'nobody is there to press it');
      await look(false);
      await playing(left.time);
      const wide = page.locator('.prologue-wide');
      await wide.tap();
      await page.waitForFunction(() => document.fullscreenElement?.classList.contains('prologue') && document.querySelector('.prologue-wide').textContent === 'تصغير الشاشة');
      await page.locator('.prologue-skip').tap();
      await welcomed();
      assert.equal(await page.evaluate(() => document.fullscreenElement), null);
    })
  ]);
});

// The homepage, creative tools and activity pages share one soundtrack.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '..');
const executablePath = process.env.CHROMIUM_PATH || '/usr/bin/chromium';
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.ogg':'audio/ogg','.mp4':'video/mp4','.woff2':'font/woff2'};
const night = fs.readdirSync(path.join(root, 'raven/late-night')).filter(name => name.endsWith('.html') && name !== 'night-tests.html');
const labs = fs.readdirSync(path.join(root, 'raven/lab'), {withFileTypes:true}).filter(entry => entry.isDirectory() && fs.existsSync(path.join(root, 'raven/lab', entry.name, 'index.html'))).map(entry => entry.name);
const cinema = fs.readdirSync(path.join(root, 'raven/after-show-25')).filter(name => name.endsWith('.html'));
const pages = ['../studio/', '../studio/visual-lab/', ...cinema.map(name => 'after-show-25/' + (name === 'index.html' ? '' : name)), 'arcade/', ...night.map(name => 'late-night/' + (name === 'index.html' ? '' : name)), 'lab/', ...labs.map(name => 'lab/' + name + '/')];

function serve() {
  const server = http.createServer((req, res) => {
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://local').pathname); } catch { return res.writeHead(400).end(); }
    if (pathname.endsWith('/')) pathname += 'index.html';
    const file = path.resolve(root, '.' + pathname);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end();
    const size = fs.statSync(file).size, range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    const headers = {'Content-Type':types[path.extname(file)] || 'application/octet-stream','Accept-Ranges':'bytes'};
    if (!range) { res.writeHead(200, {...headers,'Content-Length':size}); return fs.createReadStream(file).pipe(res); }
    const start = Number(range[1]), end = Math.min(range[2] ? Number(range[2]) : size - 1, size - 1);
    if (start > end) return res.writeHead(416, {'Content-Range':`bytes */${size}`}).end();
    res.writeHead(206, {...headers,'Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':end - start + 1});
    fs.createReadStream(file, {start, end}).pipe(res);
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

test('every world page brings the player bridge before its own scripts', () => {
  assert.ok(night.length >= 63 && labs.length === 9 && cinema.length === 26, 'the worlds are where this test expects them');
  for (const page of pages) {
    const file = path.join('raven', page.endsWith('/') ? page + 'index.html' : page);
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    const first = /<script\b[^>]*>/.exec(html)?.[0] || '';
    const source = /src="([^"?]+site-bridge\.js)\?v=[^"]+"/.exec(first)?.[1];
    assert.ok(source, file + ' loads the bridge first');
    assert.ok(!/\b(?:defer|async|type)\b/.test(first), file + ' runs it before the page');
    assert.equal(path.normalize(path.join(path.dirname(file), source)), 'site-bridge.js', file + ' points at the shared bridge');
  }
});

test('one song plays through the worlds', {timeout:240000}, async t => {
  const server = await serve(), base = `http://127.0.0.1:${server.address().port}/raven/`;
  const browser = await chromium.launch({executablePath, args:['--no-sandbox','--autoplay-policy=user-gesture-required']});
  t.after(async () => { await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); });

  async function visit({width=390, height=844, lang='ar', music=true, setup} = {}, run) {
    const touch = width < 1000;
    const context = await browser.newContext({viewport:{width,height}, hasTouch:touch, isMobile:touch, reducedMotion:'reduce'});
    if (setup) await context.addInitScript(setup);
    const page = await context.newPage(), errors = [], missing = [];
    page.setDefaultTimeout(15000);
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400 && !response.url().includes('/api/')) missing.push(response.url()); });
    // Read-only visit: nothing leaves this machine.
    await page.route('**/*', route => route.request().url().startsWith(new URL(base).origin) ? route.continue() : route.abort());
    await page.goto(base + '?lang=' + lang);
    await page.frameLocator('#site-content').locator('#hall-taif').waitFor();
    assert.equal(await page.locator('#archive-entry-gate').count(), 0);
    if (music) await page.locator('#music-toggle').click();
    const shell = {
      page, context, base, frame:page.frameLocator('#site-content'),
      song:() => page.locator('#site-soundtrack').evaluate(audio => ({playing:!audio.paused, at:audio.currentTime, same:audio.dataset.first === 'yes'})),
      settled:() => page.waitForFunction(() => {
        const child = document.querySelector('#site-content')?.contentWindow;
        return window.RavenSite && document.querySelector('#site-recovery').hidden && child?.RavenPage && child.document.readyState !== 'loading' && child.location.pathname === location.pathname;
      }),
      async open(target) {
        assert.equal(await page.evaluate(url => window.RavenSite.navigate(url), new URL(target, base).href), true, target + ' opens in the player');
        await shell.settled();
      },
      place:() => page.evaluate(() => location.pathname.split('/raven/')[1] + location.search)
    };
    if (music) await page.waitForFunction(() => { const audio = document.querySelector('#site-soundtrack'); audio.dataset.first = 'yes'; return !audio.paused && audio.currentTime > .1; });
    await run(shell);
    assert.deepEqual([errors, missing], [[], []], 'no page errors or missing files');
    await context.close();
  }

  await Promise.all([
    t.test('tapping from the homepage keeps the same song in all three worlds, and Back returns', () => visit({}, async ({page, frame, song, settled, place}) => {
      let last = (await song()).at;
      const heard = async where => {
        await page.waitForFunction(at => document.querySelector('#site-soundtrack').currentTime > at, last);
        const now = await song();
        assert.deepEqual([now.playing, now.same], [true, true], where + ': the same recording is still playing');
        assert.ok(now.at > last, where + ': it moved on instead of starting again');
        last = now.at;
      };
      for (const [tile, inner] of [['late-night/?lang=ar','echo-last-seat.html'], ['late-night/ink-studio.html?lang=ar','ink-'], ['lab/','chords/']]) {
        await frame.locator('.worlds .world a').filter({visible:true}).and(frame.locator(`a[href$="${tile}"]`)).click();
        await page.waitForURL(url => (url.pathname + url.search).endsWith(tile)); await settled(); await heard(tile);
        assert.ok(await page.locator('.site-player').isVisible(), 'the player stays in reach');
        assert.equal(await frame.locator('html').evaluate(html => { const main = html.querySelector('main'); return main && html.ownerDocument.activeElement === main ? getComputedStyle(main).outlineStyle : 'none'; }), 'none', 'arriving draws no ring around the page');
        const link = frame.locator(`a[href*="${inner}"]`).filter({visible:true}).first();
        await link.click(); await page.waitForURL(url => url.pathname.includes(inner)); await settled(); await heard(inner);
        await page.goBack(); await page.waitForURL(url => (url.pathname + url.search).endsWith(tile)); await settled(); await heard('back to ' + tile);
        await page.goBack(); await page.waitForURL(url => url.pathname.endsWith('/raven/')); await frame.locator('.worlds').waitFor(); await settled(); await heard('back home');
      }
      assert.equal(await place(), '?lang=ar');
    })),

    t.test('all ' + pages.length + ' world pages open in the player without an error', async () => {
      await Promise.all([0,1,2,3].map(lane => visit({width:lane % 2 ? 1280 : 390, height:800, lang:lane < 2 ? 'ar' : 'en'}, async ({page, open, song}) => {
        for (const target of pages.filter((_, index) => index % 4 === lane)) {
          await open(target + '?lang=' + (lane < 2 ? 'ar' : 'en'));
          const facts = await page.evaluate(() => {
            const child = document.querySelector('#site-content').contentWindow;
            return {address:location.href === child.location.href, title:document.title === child.document.title, lang:document.documentElement.lang === child.document.documentElement.lang};
          });
          assert.deepEqual(facts, {address:true,title:true,lang:true}, target);
          const now = await song();
          assert.deepEqual([now.playing, now.same], [true, true], target + ' keeps the song');
        }
      })));
    }),

    t.test('refreshing returns to the player at the same place, while a shared link opens alone', () => visit({height:640}, async ({page, context, frame, open, settled, place, base}) => {
      await open('late-night/?lang=ar'); await open('late-night/echo-last-seat.html?lang=ar');
      await frame.locator('.night-bench').waitFor();
      await frame.locator('html').evaluate(html => html.ownerDocument.defaultView.scrollTo(0, 420));
      await page.waitForFunction(() => history.state?.view?.y > 300);
      const y = await frame.locator('html').evaluate(() => scrollY);
      // On a slow line the page builds itself well after it has loaded.
      await page.route(/late-night\/sims\/(?!main\.js)[\w-]+\.js/, async route => { await new Promise(done => setTimeout(done, 700)); await route.continue(); });
      await page.route(/late-night\/scene-kit\/scene\.css/, async route => {
        await new Promise(done => setTimeout(done, 450)); await route.continue();
      });
      await page.reload(); await settled();
      assert.equal(await place(), 'late-night/echo-last-seat.html?lang=ar');
      assert.ok(await page.locator('.site-player').isVisible(), 'the player is back around the page');
      await page.waitForFunction(at => Math.abs(document.querySelector('#site-content').contentWindow.scrollY - at) < 3, y);
      await frame.locator('.rs-guide').waitFor();
      assert.ok(await frame.locator('.rs-guide').evaluate(el => getComputedStyle(el).containerType === 'inline-size'));
      assert.ok(Math.abs(await frame.locator('html').evaluate(() => scrollY) - y) < 3);
      // The earlier entries still open their own pages.
      await page.goBack(); await page.waitForURL(url => url.pathname.endsWith('/late-night/')); await settled();
      await page.goBack(); await page.waitForURL(url => url.pathname.endsWith('/raven/')); await frame.locator('.worlds').waitFor();
      const alone = await context.newPage();
      await alone.goto(base + 'late-night/echo-last-seat.html?lang=ar'); await alone.locator('.night-bench').waitFor();
      assert.equal(await alone.locator('#site-soundtrack').count(), 0, 'a link someone sent opens the page itself');
      await alone.reload(); await alone.locator('.night-bench').waitFor();
      assert.ok(alone.url().endsWith('late-night/echo-last-seat.html?lang=ar'));
    })),

    t.test('a page keeps its own address, language and private state inside the player', () => visit({music:false}, async ({page, frame, open, settled, place}) => {
      await open('late-night/dome-sky.html?lang=ar');
      await frame.locator('[data-night-language]').click();
      await page.waitForFunction(() => document.documentElement.lang === 'en' && document.documentElement.dir === 'ltr' && /Late Night/.test(document.title));
      assert.equal(await place(), 'late-night/dome-sky.html?lang=en');
      // The same page with another query is another visit, not the same document.
      await open('late-night/ink-apology.html?lang=ar');
      await frame.locator('a[href*="mode=author-reader"]').click();
      await page.waitForURL(url => url.searchParams.get('mode') === 'author-reader');
      const act = id => frame.locator(`[data-duo="${id}"]`);
      await act('intent').selectOption('closed-pass');
      await page.reload(); await settled();
      assert.equal(await act('intent').inputValue(), 'closed-pass', 'the author keeps an unfinished brief after a refresh');
      await act('pass').click(); await frame.locator('[data-duo-phase="handoff"]').waitFor();
      await page.reload(); await settled(); await frame.locator('[data-duo-phase="handoff"]').waitFor();
      assert.equal(await act('intent').count(), 0, 'after the handoff a refresh does not reopen the brief');
      await page.goBack(); await frame.locator('#apology-play').waitFor();
      await page.goForward(); await frame.locator('[data-duo-phase="handoff"]').waitFor();
      assert.equal(await act('intent').count(), 0);
    })),

    t.test('the song waits for sound made by a page, then comes back', () => visit({width:1280, height:800, setup:() => {
      const voice = {name:'Test',lang:'ar-SA',localService:true};
      const speech = {current:null, getVoices:() => [voice], speak(u) { speech.current = u; }, cancel() { speech.current = null; }};
      Object.defineProperty(window, 'speechSynthesis', {configurable:true, get:() => speech});
      window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    }}, async ({page, frame, open, song}) => {
      const waits = playing => page.waitForFunction(on => document.querySelector('#site-soundtrack').paused !== on, playing);
      await open('lab/chords/');
      await frame.locator('#playBtn').click(); await waits(false);
      await frame.locator('#playBtn').click(); await waits(true);
      await open('late-night/nightshift-seat.html?lang=ar'); await waits(true);
      await frame.locator('html').evaluate(async html => {
        const doc = html.ownerDocument, {excerpt} = await doc.defaultView.eval("import('./nightshift/seat-audio.js')");
        const box = doc.createElement('section'); box.id = 'excerpt-check'; doc.querySelector('main').prepend(box);
        doc.defaultView.__close = excerpt({t:ar => ar}, box);
      });
      await frame.locator('#excerpt-check [data-excerpt]').click(); await waits(false);
      await frame.locator('html').evaluate(html => html.ownerDocument.defaultView.__close()); await waits(true);
      await open('late-night/ink-room03.html?lang=ar');
      await frame.locator('html').evaluate(async html => {
        const view = html.ownerDocument.defaultView, {createRoomSound} = await view.eval("import('./room03/foley.js')");
        view.__room = createRoomSound(); view.__room.setScene({running:true,projectorOn:false}); await view.__room.setEnabled(true);
      });
      await waits(false);
      await frame.locator('html').evaluate(html => html.ownerDocument.defaultView.__room.setScene({running:false,projectorOn:false})); await waits(true);
      await frame.locator('html').evaluate(async html => {
        const view = html.ownerDocument.defaultView; view.__room.destroy();
        (await view.eval("import('./night-store.js')")).recordEvent('echo-last-seat', {ar:'حدث للتجربة',en:'Test event'});
      });
      await open('late-night/city-radio.html?lang=ar');
      const listen = frame.locator('[data-creative="listen"]');
      await listen.click(); await waits(false);
      await listen.click(); await waits(true);
      assert.equal((await song()).same, true);
    })),

    t.test('cinema and Studio retain one player and browser Back returns to #games', () =>
      visit({lang:'en'}, async ({page, frame, open, settled, song, base, context}) => {
        const check = async target => {
          await page.waitForURL(new URL(target, base).href);
          await settled();
          assert.equal(await frame.locator('html').evaluate(() => location.href), page.url());
          assert.equal(await frame.locator('[data-raven-visitor-widget]').count(), 0);
          const track = await song();
          assert.ok(track.playing && track.same, 'the same song continues in ' + target);
        };
        const gallery = '?lang=en#games';
        await open(gallery);
        await open('after-show-25/?lang=en');
        await check('after-show-25/?lang=en');
        const cards = frame.locator('.game-card');
        assert.equal(await cards.count(), 25);
        await cards.first().tap();
        await check('after-show-25/01-last-send.html?lang=en');
        await frame.locator('button.shot').first().tap();
        await frame.locator('button.slot').first().tap();
        await page.goBack();
        await check('after-show-25/?lang=en');
        await page.goBack();
        await check(gallery);
        await open('../studio/visual-lab/?lang=en');
        await check('../studio/visual-lab/?lang=en');
        await frame.locator('.footer a[href^="../"]').tap();
        await check('../studio/?lang=en');
        await frame.locator('#project-preview').waitFor();
        await page.waitForFunction(() => document.documentElement.lang === 'en');
        await page.goBack();
        await check('../studio/visual-lab/?lang=en');
        await page.goBack();
        await check(gallery);
        const direct = await context.newPage();
        await direct.goto(new URL('../studio/?lang=en', base).href);
        await direct.locator('#project-preview').waitFor();
        assert.equal(await direct.locator('#site-content').count(), 0, 'a standalone link stays standalone');
        await direct.close();
      })),

    t.test('named Studio drafts keep their address when switching drafts and going Back', () =>
      visit({lang:'en'}, async ({page, frame, open, settled, song}) => {
        const handoff = 'late-night/idea-to-studio.html?shots=exterior,hand,envelope&from=free&lang=en';
        async function draft(name) {
          await open(handoff);
          await frame.locator('#board-name').fill(name);
          await frame.locator('.connect-form button').tap();
          await page.waitForURL(url => url.pathname.endsWith('/studio/') && url.searchParams.has('nightBoard'));
          await frame.getByRole('textbox',{name:'Shot direction 1'}).waitFor();
          return new URL(page.url()).searchParams.get('nightBoard');
        }
        const selected = async id => {
          await page.waitForURL(url => url.pathname.endsWith('/studio/') &&
            url.searchParams.get('lang') === 'en' && url.searchParams.get('nightBoard') === id);
          await settled();
          assert.equal(await menu.inputValue(), id);
        };
        const first = await draft('Test cut A');
        const second = await draft('Test cut B');
        assert.notEqual(first, second);
        const menu = frame.getByRole('combobox', {name:'Named drafts'});
        await menu.selectOption(first);
        await selected(first);
        await page.goBack();
        await selected(second);
        assert.ok((await song()).same);
      })),

    t.test('the lab keeps its corners and a direct Studio handoff retains the shell', () => visit({width:1280, height:800, music:false}, async ({page, frame, open, base, settled}) => {
      const launcher = page.locator('.rvw-launcher'); await launcher.waitFor();
      await open('lab/game-of-life/'); await launcher.waitFor({state:'hidden'});
      await open('late-night/?lang=ar'); await launcher.waitFor({state:'visible'});
      // A link that asks for the whole window stays in the player when the player knows the page.
      await frame.locator('html').evaluate(html => {
        const link = html.ownerDocument.createElement('a'); link.id = 'whole-window'; link.target = '_top'; link.href = './dome-sky.html?lang=ar'; link.textContent = 'x';
        html.ownerDocument.querySelector('main').prepend(link);
      });
      await frame.locator('#whole-window').click(); await page.waitForURL(url => url.pathname.endsWith('dome-sky.html'));
      await settled();
      assert.ok(await page.locator('.site-player').isVisible());
      await frame.locator('html').evaluate(html => html.ownerDocument.defaultView.location.assign('../../studio/?lang=ar'));
      await page.waitForURL(url => url.pathname.endsWith('/studio/'));
      await frame.locator('#root button').first().waitFor();
      assert.ok(await page.locator('.site-player').isVisible());
      assert.equal(await frame.locator('html').evaluate(() => location.href), page.url());
      await page.goBack();
      await page.waitForURL(url => url.pathname.endsWith('dome-sky.html'));
      await settled();
      await page.goto(base + 'lab/'); assert.equal(await page.locator('#site-content').count(), 0);
    })),

    t.test('a long scroll leaves room in Safari’s history allowance for the next tap', () => visit({music:false, setup:() => {
      // Safari refuses history changes after the first 100 in ten seconds.
      let start = performance.now(), count = 0; window.refused = 0;
      for (const name of ['pushState','replaceState']) {
        const real = History.prototype[name];
        History.prototype[name] = function (...args) {
          if (performance.now() - start > 10000) { start = performance.now(); count = 0; }
          if (++count > 100) { window.refused++; throw new DOMException('Attempt to use history.' + name + '() more than 100 times per 10 seconds', 'SecurityError'); }
          return real.apply(this, args);
        };
      }
    }}, async ({page, frame, settled}) => {
      await frame.locator('.worlds').waitFor();
      await frame.locator('html').evaluate(async html => {
        const view = html.ownerDocument.defaultView;
        for (let step = 0; step < 200; step++) { view.scrollBy(0, step < 100 ? 9 : -9); await new Promise(done => view.requestAnimationFrame(done)); }
      });
      await frame.locator('.worlds .world a').first().click();
      await page.waitForURL(url => url.pathname.endsWith('/episodes/')); await settled();
      assert.equal(await page.evaluate(() => window.refused), 0);
      assert.equal(await frame.locator('#site-soundtrack').count(), 0, 'no second player opens inside the first');
    }))
  ]);
});

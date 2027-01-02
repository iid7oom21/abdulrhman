// The homepage hall: one screen, its light, and the six featured games around it.
// NODE_PATH=<existing Playwright installation> node --test tests/home-stage.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const {chromium, expect} = require('playwright/test');

const root = path.resolve(__dirname, '..');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2',
  '.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.mp4':'video/mp4','.mp3':'audio/mpeg'};

test('the homepage hall', async t => {
  const server = http.createServer(async (request, response) => {
    const route = new URL(request.url, 'http://localhost').pathname;
    const file = path.resolve(root, '.' + route, route.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(root + path.sep)) return response.writeHead(404).end();
    try { response.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream'); response.end(await fs.readFile(file)); }
    catch { response.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium', args:['--no-sandbox']});
  t.after(async () => { await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); });

  async function visit(options, run) {
    const {width = 390, height = 844, touch = width < 1000, lang = 'ar', motion = 'no-preference', seen = true, storage = {}, block = null, route = 'raven/'} = options;
    const context = await browser.newContext({viewport:{width,height}, hasTouch:touch, isMobile:touch, locale:lang === 'en' ? 'en-US' : 'ar-SA', reducedMotion:motion});
    await context.addInitScript(({seen, storage}) => {
      if (seen) sessionStorage.setItem('raven_studio_ident_v1', '1');
      // Cover motion is independent of the optional film in prologue.cjs.
      sessionStorage.setItem('raven_prologue_v1', '1');
      for (const [key, value] of Object.entries(storage)) if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
    }, {seen, storage});
    const page = await context.newPage(), errors = [], outside = [];
    page.setDefaultTimeout(12000);
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', request => {
      const url = request.request().url();
      if (block?.test(url)) return request.abort();
      if (url.startsWith(origin + '/')) return request.continue();
      outside.push(url);
      return request.abort();
    });
    try {
      await page.goto(`${origin}/${route}?lang=${lang}`, {waitUntil:'load'});
      await run({page, home:page.frameLocator('#site-content'), outside});
      assert.deepEqual(errors, [], 'no runtime page errors');
    } finally { await context.close(); }
  }
  const lightOf = home => home.locator('#ravenHallLight').evaluate(canvas => {
    const {data} = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    let sum = 0, corner = 0;
    for (let i = 0; i < data.length; i += 4) sum += (data[i] + data[i + 1] + data[i + 2]) * data[i + 3] / 255;
    for (const i of [0, (canvas.width - 1) * 4, data.length - canvas.width * 4, data.length - 4]) corner += data[i + 3];
    return {lit:canvas.classList.contains('is-lit'), sum:Math.round(sum), corner};
  });

  for (const [width, height, lang] of [[320,568,'en'],[320,568,'ar'],[375,667,'ar'],[1024,768,'ar'],[390,844,'ar'],[390,844,'en'],[768,1024,'ar'],[1366,768,'en'],[1440,900,'ar']]) {
    await t.test(`${width}×${height} ${lang}: the whole poster and all six games stand in the first screen`, () => visit({width,height,lang,motion:'reduce'}, async ({home}) => {
      await expect(home.locator('#ravenHeroMotion')).toBeInViewport({ratio:1});
      await expect(home.locator('#ninth-line a')).toBeInViewport({ratio:1});
      await expect(home.locator('#hero-games .pick')).toHaveCount(6);
      await expect(home.locator('#worlds .world')).toHaveCount(6);
      const view = await home.locator('html').evaluate(async html => {
        await document.fonts.ready;
        await Promise.all([...document.querySelectorAll('#hero-games img')].map(image => image.decode()));
        return {height:innerHeight, overflow:html.scrollWidth - innerWidth,
          bottoms:[...document.querySelectorAll('#hero-games .pick')].map(world => world.getBoundingClientRect().bottom),
          targets:[...document.querySelectorAll('#hero-games a')].map(link => { const box = link.closest('.pick').getBoundingClientRect(); return Math.min(box.width, box.height); })};
      });
      assert.ok(view.overflow <= 0, 'no sideways scrolling');
      assert.ok(Math.max(...view.bottoms) <= view.height, `games end at ${Math.max(...view.bottoms)} of ${view.height}`);
      assert.ok(Math.min(...view.targets) >= 44, 'every game is a full-size target');
    }));
  }

  await t.test('the light follows the playing film, fades out before its edges, and stays still for reduced motion', async () => {
    await visit({width:1440, height:900}, async ({home}) => {
      await expect.poll(async () => (await lightOf(home)).lit).toBe(true);
      await expect.poll(() => home.locator('#ravenHeroMotion').evaluate(film => film.currentTime)).toBeGreaterThan(.3);
      const first = await lightOf(home);
      assert.ok(first.sum > 0, 'the poster gives off light');
      assert.equal(first.corner, 0, 'the light ends before the canvas does, so no edge can show');
      await expect.poll(async () => (await lightOf(home)).sum !== first.sum, {timeout:8000}).toBe(true);
    });
    await visit({motion:'reduce'}, async ({page, home}) => {
      await expect.poll(async () => (await lightOf(home)).lit).toBe(true);
      const still = await lightOf(home);
      await page.waitForTimeout(700);
      assert.deepEqual(await lightOf(home), still);
      assert.equal(await home.locator('#ravenHeroMotion').evaluate(film => film.paused), true);
    });
  });

  await t.test('without the poster and its film the page is only darker: every door still opens', () => visit({block:/raven-wings-(tall|wide)\./}, async ({page, home}) => {
    await expect(home.locator('.hallWatch')).toBeVisible();
    await page.waitForTimeout(500);
    assert.equal((await lightOf(home)).lit, false);
    await home.locator('.hallWatch').tap();
    await page.waitForURL(url => url.pathname === '/raven/episodes/' && url.searchParams.get('episode') === '1');
  }));

  for (const lang of ['ar','en']) await t.test(`${lang}: text at 200% keeps the menu on a phone's screen`, () => visit({lang, motion:'reduce'}, async ({home}) => {
    await home.locator('html').evaluate(html => { html.style.fontSize = '200%'; });
    assert.ok(await home.locator('html').evaluate(html => html.scrollWidth <= innerWidth), 'no sideways scrolling');
    const box = await home.locator('#ravenMenuToggle').boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= 390 && box.width >= 44 && box.height >= 44, JSON.stringify(box));
    await home.locator('#ravenMenuToggle').tap();
    await expect(home.locator('#ravenNavPanel a[href="./lab/"]')).toBeVisible();
  }));

  await t.test('each frame shows what this device watched, and the homepage itself saves nothing', () => {
    const storage = {raven17_episode_1_progress:'41', raven17_episode_3_progress:'119'};
    return visit({storage, motion:'reduce'}, async ({page, home}) => {
      const frames = home.locator('[data-home-episode]');
      const share = index => frames.nth(index).locator('.reelSeen').evaluate(bar => bar.hidden ? null : Number(getComputedStyle(bar).getPropertyValue('--seen')));
      assert.deepEqual([await share(0), await share(1), await share(2)], [.5, null, .5]);
      await expect(frames.nth(0)).toHaveAttribute('aria-label', 'الحلقة الأولى، كمّل من 0:41');
      await expect(frames.nth(1)).not.toHaveAttribute('aria-label', /./);
      await home.locator('[data-raven-language="en"]').tap();
      await expect(home.locator('[data-home-episode="3"]')).toHaveAttribute('aria-label', 'Episode three, continue from 1:59');
      const kept = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([key]) => key.startsWith('raven17_'))));
      assert.deepEqual(kept, storage);
    });
  });

  await t.test('a clip opens with its own controls and offers pause while it runs', () => visit({}, async ({home}) => {
    const card = name => home.locator(`[data-atmosphere-card="${name}"]`);
    await expect(home.locator('[data-atmosphere-video][controls]')).toHaveCount(0);
    for (const name of ['over-shoulder','archive-opening']) {
      await card(name).locator('[data-atmosphere-play]').tap();
      await expect(card(name)).toHaveAttribute('data-phase', 'playing');
      await expect(card(name).locator('[data-atmosphere-play]')).toHaveText('أوقف المقطع مؤقتًا');
      await expect(home.locator('[data-atmosphere-video][controls]')).toHaveCount(1);
      await expect(card(name).locator('[data-atmosphere-status]')).toBeInViewport();
    }
    await expect(card('over-shoulder')).toHaveAttribute('data-phase', 'paused');
  }));

  await t.test('the page brings its own type and styles: no font or icon service is contacted', () => visit({motion:'reduce'}, async ({page, home, outside}) => {
    await home.locator('html').evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    assert.deepEqual(outside.filter(url => /fonts\.g|cdnjs|font-?awesome|\.css(?:\?|$)|\.woff2?(?:\?|$)/i.test(url)), []);
    const sheets = await home.locator('link[rel="stylesheet"]').evaluateAll(links => links.map(link => new URL(link.href).pathname.split('/').pop()));
    assert.ok(sheets.includes('raven-home-stage.css'));
    assert.deepEqual(sheets.filter(name => /raven-(homepage-v6|home-focus|redesign-v1|polish-v2|visual-home)\.css/.test(name)), [], 'the retired layers stay unlinked');
  }));

  for (const [width, height, lang = 'ar'] of [[844,390],[915,412],[667,375,'en'],[320,640],[320,568]]) await t.test(`${width}×${height} ${lang}: the first screen keeps its choices clear of the bar and every door in reach`, () => visit({width, height, lang, touch:true, seen:false}, async ({page,home}) => {
    await expect(home.locator('#hall-taif')).toBeVisible();
    await expect(page.locator('#archive-entry-gate, .prologue')).toHaveCount(0);
    await home.locator('html').evaluate(root=>root.ownerDocument.fonts.ready);
    assert.ok(await home.locator('html').evaluate(el=>el.scrollWidth<=el.clientWidth));
    await expect(home.locator('#ninth-line a')).toBeInViewport({ratio:1});
    for (const link of await home.locator('.posterDoors a').all()) {
      await link.scrollIntoViewIfNeeded();
      await expect(link).toBeInViewport({ratio:1});
      const bounds=await link.boundingBox();
      assert.ok(bounds.height>=44 && bounds.x>=0 && bounds.x+bounds.width<=width);
    }
    await home.locator('#ravenMenuToggle').tap();
    const last = home.locator('#ravenNavPanel a').last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ratio:1});
  }));

  for (const lang of ['ar','en']) await t.test(`${lang}: reduced motion keeps the episode library's skip link away from the logo`, () => visit({lang, motion:'reduce', route:'raven/episodes/'}, async ({page, home}) => {
    const skip = home.locator('.rvnSkipLink');
    await home.locator('header [data-gallery-home]').waitFor();
    assert.ok(await skip.evaluate(link => link.getBoundingClientRect().bottom <= 0), 'the skip link waits above the page');
    await skip.focus();
    assert.ok(await skip.evaluate(link => link.getBoundingClientRect().top >= 0), 'keyboard focus brings it into view');
    await skip.evaluate(link => link.blur());
    await home.locator('header [data-gallery-home]').tap();
    await page.waitForURL(url => url.pathname === '/raven/' && (url.searchParams.get('lang') === 'en') === (lang === 'en'));
    await expect(home.locator('#ravenHeroMotion')).toBeVisible();
  }));
});

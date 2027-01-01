// Shared helpers for the batch 3 deduction games.
// Run from a Pages checkout: NODE_PATH=<playwright> CHROMIUM_PATH=<chrome> node --test tests/deduction-b3-<game>.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

let chromium;
try {
  ({chromium} = require(process.env.PLAYWRIGHT_TEST_MODULE || 'playwright'));
} catch {
  ({chromium} = require('playwright-core'));
}

const site = path.resolve(__dirname, '..');
const prefix = '/abdulrhman/';
const types = {'.html':'text/html; charset=utf-8', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.webp':'image/webp',
  '.png':'image/png', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.json':'application/json', '.jpg':'image/jpeg'};

async function serve(t) {
  const server = http.createServer(async (req, res) => {
    const {pathname} = new URL(req.url, 'http://localhost');
    if (!pathname.startsWith(prefix)) return res.writeHead(404).end();
    const relative = decodeURIComponent(pathname.slice(prefix.length));
    const file = path.resolve(site, relative, pathname.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(site + path.sep)) return res.writeHead(404).end();
    try {
      const bytes = await fs.readFile(file);
      res.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream'}).end(bytes);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections?.(); }));
  return 'http://127.0.0.1:' + server.address().port + prefix;
}

async function overflow(h, where) {
  for (const [width, height] of [[320, 700], [390, 844]]) {
    await h.page.setViewportSize({width, height});
    for (const lang of ['ar', 'en']) {
      if (await h.page.evaluate(() => document.documentElement.lang) !== lang) await h.page.locator('[data-night-language]').click();
      for (const size of ['', '200%']) {
        if (size === '200%') {
          await h.page.evaluate(() => {
            const nodes = [...document.querySelectorAll('body, body *')].filter(n => !(n instanceof SVGElement));
            const base = nodes.map(n => parseFloat(getComputedStyle(n).fontSize));
            nodes.forEach((n, i) => { n.dataset.b3Font = n.style.fontSize; n.style.fontSize = (base[i] * 2) + 'px'; });
          });
        }
        const result = await h.page.evaluate(() => {
          const w = innerWidth;
          const bad = [...document.querySelectorAll('body *')].filter(n => {
            if (n instanceof SVGElement && n.tagName !== 'svg') return false;
            const r = n.getBoundingClientRect();
            return r.width > 0 && (r.right > w + 1 || r.left < -1);
          }).slice(0, 8).map(n => n.tagName + '.' + n.className + ':' + Math.round(n.getBoundingClientRect().left) + '-' + Math.round(n.getBoundingClientRect().right));
          return {w, sw: document.documentElement.scrollWidth, bad};
        });
        assert.ok(result.sw <= result.w + 1, where + ' ' + width + ' ' + lang + ' ' + (size || '100%') + ' ' + JSON.stringify(result));
      }
      await h.page.evaluate(() => {
        document.documentElement.style.fontSize = '';
        for (const n of document.querySelectorAll('[data-b3-font]')) { n.style.fontSize = n.dataset.b3Font; delete n.dataset.b3Font; }
      });
    }
  }
  await h.page.setViewportSize({width:390, height:844});
  if (await h.page.evaluate(() => document.documentElement.lang) !== 'ar') await h.page.locator('[data-night-language]').click();
}

function define(id, cfg) {
  const rules = import(pathToFileURL(path.join(site, 'raven/late-night/deduction-b3', id, 'rules.js')).href);

  test(id, {timeout: 600000}, async t => {
    const R = await rules;
    const base = await serve(t);
    const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args:['--no-sandbox']});
    t.after(() => browser.close());

    async function open(lang) {
      const ctx = await browser.newContext({viewport:{width:390, height:844}, reducedMotion:'reduce', hasTouch:true});
      t.after(() => ctx.close());
      const page = await ctx.newPage();
      page.setDefaultTimeout(30000);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('request', r => {
        const u = new URL(r.url());
        if (!['data:', 'blob:'].includes(u.protocol) && !r.url().startsWith(base)) errors.push('external request ' + r.url());
      });
      const h = {ctx, page, errors, R};
      h.el = key => page.locator('[data-focus-key="' + key + '"]');
      h.click = key => h.el(key).click();
      h.phase = () => page.locator('.my-game').getAttribute('data-phase');
      h.draft = () => page.evaluate(key => JSON.parse(localStorage.getItem(key) || 'null')?.value ?? null, 'raven.late-night.v1.draft.' + id);
      h.puzzle = async () => {
        const g = page.locator('.my-game');
        return R.create(Number(await g.getAttribute('data-level')) - 1, Number(await g.getAttribute('data-seed')));
      };
      await page.goto(base + 'raven/late-night/' + id + '.html' + (lang ? '?lang=' + lang : ''));
      await page.locator('.my-game').waitFor();
      return h;
    }

    await t.test('hub entry and lobby lead to the game; keyboard starts a new run', async () => {
      const h = await open();
      const p = h.page;
      assert.equal(await h.phase(), 'intro');
      assert.equal(await p.evaluate(() => document.documentElement.dir), 'rtl');
      await p.goto(base + 'raven/late-night/');
      await p.locator('[data-b3-entry] a').click();
      await p.waitForURL(/deduction-b3\.html/);
      const lobby = p.locator('a[href*="' + id + '.html"]');
      await lobby.waitFor();
      assert.equal(await p.locator('.b3-lobby a').count(), 5);
      await lobby.click();
      await p.waitForURL(new RegExp(id + '\\.html'));
      const start = h.el('my-start');
      await start.focus();
      await p.keyboard.press('Enter');
      assert.equal(await h.phase(), 'play');
      await p.evaluate(() => new Promise(requestAnimationFrame));
      const first = p.locator('.my-stage button:enabled').first();
      await first.focus();
      assert.notEqual(await first.evaluate(n => getComputedStyle(n).outlineStyle), 'none');
      assert.equal(await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), true);
      assert.match(await p.locator('.my-store').innerText(), /هذا المتصفح/);
      assert.deepEqual(h.errors, []);
    });

    await t.test('full win through three levels, language switch and reload', async () => {
      const h = await open();
      const p = h.page;
      await h.el('my-start').tap();
      assert.equal(await h.phase(), 'play');
      for (let level = 1; level <= 3; level++) {
        assert.equal(await p.locator('.my-game').getAttribute('data-level'), String(level));
        await cfg.partial(h, await h.puzzle());
        if (level === 1) {
          if (process.env.RAVEN_B3_SHOTS) {
            await p.evaluate(() => document.fonts.ready);
            await p.locator(cfg.shot).scrollIntoViewIfNeeded();
            await p.evaluate(sel => {
              const n = document.querySelector(sel);
              window.scrollTo(0, window.scrollY + n.getBoundingClientRect().top - 80);
            }, cfg.shot);
            await fs.mkdir(process.env.RAVEN_B3_SHOTS, {recursive:true});
            await p.screenshot({path: path.join(process.env.RAVEN_B3_SHOTS, id + '-390x844.png')});
          }
          const before = await h.draft();
          await p.locator('[data-night-language]').click();
          assert.equal(await p.evaluate(() => document.documentElement.lang), 'en');
          assert.equal(await p.evaluate(() => document.documentElement.dir), 'ltr');
          assert.equal(await p.locator('h1').innerText(), cfg.en);
          assert.deepEqual(await h.draft(), before);
          await p.reload();
          await p.locator('.my-game').waitFor();
          assert.equal(await h.phase(), 'play');
          assert.equal(await p.evaluate(() => document.documentElement.lang), 'en');
          assert.deepEqual(await h.draft(), before);
          await p.locator('[data-night-language]').click();
          assert.equal(await p.locator('h1').innerText(), cfg.ar);
        }
        await cfg.solve(h, await h.puzzle());
        assert.equal(await h.phase(), 'won', 'level ' + level);
        assert.equal((await h.draft()).scores[level - 1], 100);
        await h.click('my-next');
      }
      assert.equal(await h.phase(), 'done');
      assert.match(await p.locator('.my-total').innerText(), /٣٠٠/);
      await p.reload();
      await p.locator('.my-results').waitFor();
      const old = (await h.draft()).seed;
      await h.page.locator('button[data-focus-key="my-again"]').click();
      assert.equal(await h.phase(), 'play');
      assert.equal((await h.draft()).level, 0);
      assert.notEqual((await h.draft()).seed, old);
      assert.deepEqual(h.errors, []);
    });

    await t.test('hint costs points and a mistake or loss is recorded', async () => {
      const h = await open('en');
      await h.click('my-start');
      await h.click('my-hint');
      let d = await h.draft();
      assert.equal(d.hints, 1);
      assert.equal(await h.page.locator('.my-hints p').count(), 1);
      await cfg.fail(h, await h.puzzle());
      d = await h.draft();
      if (cfg.loses) {
        assert.equal(await h.phase(), 'lost');
        assert.equal(d.scores[0], 0);
        assert.equal(await h.page.locator('.sn-cell[data-truth="object"]').count(), (await h.puzzle()).objects.length);
      } else {
        assert.equal(d.mistakes, 1);
        assert.equal(await h.phase(), 'play');
        await cfg.solve(h, await h.puzzle());
        assert.equal(await h.phase(), 'won');
        d = await h.draft();
        assert.equal(d.scores[0], 70);
      }
      await h.page.reload();
      await h.page.locator('.my-game').waitFor();
      assert.deepEqual((await h.draft()).scores, d.scores);
      await h.click('my-new');
      await h.page.locator('dialog[open]').waitFor();
      await h.page.getByRole('button', {name:'Start again'}).click();
      assert.equal(await h.phase(), 'play');
      assert.equal((await h.draft()).hints, 0);
      assert.deepEqual(h.errors, []);
    });

    await t.test('mobile layout fits 320 and 390 in Arabic and English at normal and 200% text', async () => {
      const h = await open();
      await overflow(h, id + ' intro');
      await h.click('my-start');
      for (let level = 1; level <= 3; level++) {
        await cfg.partial(h, await h.puzzle());
        await h.click('my-hint');
        await overflow(h, id + ' level ' + level);
        if (cfg.secondPhase) {
          await cfg.secondPhase(h, await h.puzzle());
          await overflow(h, id + ' level ' + level + ' explanation');
        }
        await cfg.solve(h, await h.puzzle());
        assert.equal(await h.phase(), 'won');
        await h.click('my-next');
      }
      await overflow(h, id + ' results');
      assert.deepEqual(h.errors, []);
    });
  });
}

module.exports = {define};

// Shared browser-test helper for the Night Casebook games.
// Run: NODE_PATH=/path/to/node_modules CHROMIUM_PATH=/usr/bin/chromium node --test tests/casebook-*.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

const site = path.resolve(__dirname, '../..');
const prefix = '/abdulrhman/';
const types = {'.html':'text/html; charset=utf-8', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css',
  '.webp':'image/webp', '.png':'image/png', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.json':'application/json', '.jpg':'image/jpeg'};

function executable() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  return ['/usr/bin/chromium', '/usr/bin/google-chrome'].find(p => fs.existsSync(p));
}

function defineGame(g) {
  const key = 'raven.late-night.v1.draft.' + g.id;
  let rules;

  async function fixture(t, options = {}) {
    rules ||= await import(pathToFileURL(path.join(site, 'raven/late-night/casebook', g.rules + '-rules.js')).href);
    const server = http.createServer(async (req, res) => {
      const {pathname} = new URL(req.url, 'http://localhost');
      if (!pathname.startsWith(prefix)) return res.writeHead(404).end();
      const file = path.resolve(site, '.' + path.sep + decodeURIComponent(pathname.slice(prefix.length)), pathname.endsWith('/') ? 'index.html' : '');
      try {
        const bytes = await fsp.readFile(file);
        res.writeHead(200, {'Content-Type':types[path.extname(file)] || 'application/octet-stream'}).end(bytes);
      } catch { res.writeHead(404).end(); }
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + server.address().port;
    const browser = await chromium.launch({executablePath:executable(), args:['--no-sandbox']});
    const errors = [];
    t.after(async () => {
      await browser.close();
      await new Promise(resolve => server.close(resolve));
    });
    const ctx = await browser.newContext({viewport:{width:390, height:844}, hasTouch:true, reducedMotion:'reduce'});
    ctx.setDefaultTimeout(20000); ctx.setDefaultNavigationTimeout(40000);
    await ctx.route('**/*', route => {
      const url = route.request().url();
      if (url.startsWith(base + '/') || url.startsWith('data:')) return route.continue();
      errors.push('external request ' + url);
      return route.abort();
    });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
    page.on('request', r => { if (r.method() !== 'GET') errors.push(r.method() + ' ' + r.url()); });
    if (options.time) await page.clock.install({time:new Date(options.time)});
    const url = base + prefix + 'raven/late-night/' + g.id + '.html';
    await page.goto(url);
    await page.locator('.b4-game').waitFor();

    const h = {
      page, ctx, rules, base, errors, url,
      b: k => page.locator('[data-focus-key="' + k + '"]'),
      click: async k => { await page.locator('[data-focus-key="' + k + '"]').click(); },
      saved: () => page.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null')?.value ?? null, key),
      phase: () => page.locator('.b4-game').getAttribute('data-phase'),
      async puzzle() {
        const run = await h.saved();
        return rules.create(run.level, run.seed);
      },
      async start() {
        await h.b('b4-start').focus();
        await page.keyboard.press('Enter');
        assert.equal(await h.phase(), 'play');
      },
      async level(level, seed = 12345) {
        const p = rules.create(level, seed);
        const run = {v:1, seed, level, phase:'play', scores:[], hints:0, mistakes:0, hintNotes:[], game:rules.fresh(p)};
        if (g.id === 'tonight-case') {
          const now = await page.evaluate(() => Date.now());
          run.night = rules.dayKey(now);
          run.practice = true;
        }
        await page.evaluate(({key, run}) => localStorage.setItem(key, JSON.stringify({version:1, value:run})), {key, run});
        await page.reload();
        await page.locator('.b4-game[data-phase="play"]').waitFor();
      },
      async solve() { await g.solve(h, await h.puzzle()); },
      async wrong() { await g.wrong(h, await h.puzzle()); },
    };
    return h;
  }

  async function checkWidth(h, where) {
    const result = await h.page.evaluate(() => {
      const w = innerWidth;
      const offenders = [...document.querySelectorAll('.b4-game *, .b4-case-card, .night-bar *, .night-heading *')]
        .filter(el => {
          if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && (r.right > w + 1 || r.left < -1);
        })
        .slice(0, 6)
        .map(el => el.tagName + '.' + el.className + ':' + (el.textContent || '').trim().slice(0, 40));
      return {w, sw:document.documentElement.scrollWidth, bw:document.body.scrollWidth, offenders};
    });
    assert.ok(result.sw <= result.w && result.bw <= result.w && result.offenders.length === 0,
      where + ' overflows: ' + JSON.stringify(result));
  }

  test(g.en + ': start with keyboard and win every level', async t => {
    const h = await fixture(t);
    const {page} = h;
    assert.equal(await page.locator('html').getAttribute('lang'), 'ar');
    assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
    assert.equal(await h.phase(), 'intro');
    await h.start();
    assert.equal(await page.evaluate(() => document.activeElement?.dataset.focusKey), 'b4-stage');

    const levels = g.id === 'tonight-case' ? 1 : 3;
    for (let level = 0; level < levels; level++) {
      assert.equal((await h.saved()).level, level);
      await h.solve();
      assert.equal(await h.phase(), 'won', 'level ' + (level + 1));
      await h.click('b4-next');
    }
    assert.equal(await h.phase(), 'done');
    assert.equal(await page.locator('.b4-total').innerText(), g.id === 'tonight-case' ? 'المجموع: ١٠٠ / ١٠٠' : 'المجموع: ٣٠٠ / ٣٠٠');
    const seed = (await h.saved()).seed;
    await h.click('b4-again');
    assert.equal(await h.phase(), 'play');
    assert.notEqual((await h.saved()).seed, seed);
    assert.deepEqual(h.errors, []);
  });

  test(g.en + ': mistakes and hints cost points across all three generated levels', async t => {
    const h = await fixture(t);
    const levels = g.id === 'tonight-case' ? 1 : 3;
    for (let level = 0; level < levels; level++) {
      await h.level(level, 200 + level);
      if (g.id === 'negative-film') {
        await h.wrong();
        assert.equal((await h.saved()).hints, 1);
      } else {
        await h.wrong();
        const afterWrong = await h.saved();
        assert.equal(afterWrong.mistakes, 1);
        assert.equal(await h.phase(), 'play');
        assert.ok((await h.page.locator('.b4-live').innerText()).length > 0);
      }
      await h.click('b4-hint');
      assert.equal(await h.page.locator('.b4-hints p').count(), g.id === 'negative-film' ? 2 : 1);
      await h.solve();
      assert.equal(await h.phase(), 'won');
      assert.equal((await h.saved()).scores[level], g.id === 'negative-film' ? 60 : 70);
    }
    await h.level(levels - 1, 999);
    for (let i = 0; i < 3; i++) {
      if (await h.phase() === 'play') await h.click('b4-hint');
    }
    assert.equal((await h.saved()).hints, 3);
    if (await h.phase() === 'play') assert.equal(await h.b('b4-hint').isDisabled(), true);
    else assert.equal(await h.phase(), 'won');
    assert.deepEqual(h.errors, []);
  });

  test(g.en + ': language switch and reload preserve progress', async t => {
    const h = await fixture(t);
    const {page} = h;
    await h.start();
    await h.click('b4-hint');
    await h.wrong();
    if (process.env.RAVEN_SCREENSHOT_DIR) {
      await page.evaluate(() => document.fonts.ready);
      await page.locator('.b4-stage').evaluate(el => {
        const target = el.querySelector('canvas, svg, .b4-chain, .b4-clues') || el;
        scrollTo(0, target.getBoundingClientRect().top + scrollY - 150);
      });
      fs.mkdirSync(process.env.RAVEN_SCREENSHOT_DIR, {recursive:true});
      await page.screenshot({path:path.join(process.env.RAVEN_SCREENSHOT_DIR, g.number + '-' + g.id + '.png')});
    }
    const before = await h.saved();
    await page.locator('[data-night-language]').click();
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    assert.equal(await page.locator('html').getAttribute('dir'), 'ltr');
    assert.equal(await page.locator('h1').innerText(), g.en);
    assert.match(await page.locator('.b4-store').innerText(), /saved locally in this browser/);
    assert.deepEqual(await h.saved(), before);
    await page.reload();
    await page.locator('.b4-game[data-phase="play"]').waitFor();
    assert.deepEqual(await h.saved(), before);
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    assert.equal(await page.locator('.b4-hints p').count(), before.hints);
    await page.locator('[data-night-language]').click();
    assert.equal(await page.locator('html').getAttribute('lang'), 'ar');
    assert.deepEqual(await h.saved(), before);
    assert.equal(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), true);
    assert.deepEqual(h.errors, []);
  });

  test(g.en + ': no horizontal overflow at 320x700 and 390x844, including English at 200%', async t => {
    const h = await fixture(t);
    const {page} = h;
    const failures = [];
    async function checkAll(label) {
      for (const [width, height] of [[320, 700], [390, 844]]) {
        await page.setViewportSize({width, height});
        for (const lang of ['ar', 'en']) {
          if (await page.locator('html').getAttribute('lang') !== lang) await page.locator('[data-night-language]').click();
          for (const size of ['', '200%']) {
            await page.evaluate(size => { document.documentElement.style.fontSize = size; }, size);
            try { await checkWidth(h, label + ' ' + width + 'x' + height + ' ' + lang + ' ' + (size || '100%')); }
            catch (e) { failures.push(e.message); }
          }
        }
      }
      await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
    }
    await checkAll('intro');
    const levels = g.id === 'tonight-case' ? 1 : 3;
    for (let level = 0; level < levels; level++) {
      await h.level(level, 300 + level);
      await h.click('b4-hint');
      if (g.overflowSteps) {
        await g.overflowSteps(h, checkAll);
      } else {
        await checkAll('level ' + (level + 1));
      }
    }
    if (await h.phase() === 'play') await h.solve();
    await checkAll('solved');
    await h.click('b4-next');
    await checkAll('results');
    assert.deepEqual(failures, []);
    assert.deepEqual(h.errors, []);
  });

  test(g.en + ': generated puzzles have a unique solution', async () => {
    rules ||= await import(pathToFileURL(path.join(site, 'raven/late-night/casebook', g.rules + '-rules.js')).href);
    const levels = g.id === 'tonight-case' ? 1 : 3;
    for (let level = 0; level < levels; level++) for (let seed = 0; seed < 150; seed++) {
      const p = rules.create(level, seed);
      assert.deepEqual(p, rules.create(level, seed));
      assert.ok(rules.valid(rules.fresh(p), p));
      g.verify(rules, p, assert, 'level ' + level + ' seed ' + seed);
    }
  });

  return {fixture, checkWidth};
}

module.exports = {defineGame};

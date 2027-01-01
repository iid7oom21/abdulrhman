// Shared helpers for the batch-2 RAVEN mystery game browser tests (games 6-10).
// Run from a Pages checkout: NODE_PATH=<playwright> CHROMIUM_PATH=<chrome> node --test tests/mystery-b2-<game>.cjs
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');

const site = path.resolve(__dirname, '..');
const types = {'.html':'text/html; charset=utf-8', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.webp':'image/webp',
  '.png':'image/png', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.json':'application/json', '.jpg':'image/jpeg'};

async function serve(t) {
  const server = http.createServer(async (req, res) => {
    const {pathname} = new URL(req.url, 'http://localhost');
    const file = path.resolve(site, '.' + decodeURIComponent(pathname), pathname.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(site + path.sep)) return res.writeHead(404).end();
    try {
      const bytes = await fs.readFile(file);
      res.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream'}).end(bytes);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  return 'http://127.0.0.1:' + server.address().port;
}

async function launch(t) {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox']});
  t.after(() => browser.close());
  return browser;
}

async function open(browser, base, id, {width = 390, height = 844, lang = 'ar'} = {}) {
  const ctx = await browser.newContext({viewport: {width, height}, reducedMotion: 'reduce', hasTouch: width < 600});
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon\.ico/.test(m.location()?.url || '')) errors.push('console: ' + m.text()); });
  page.on('request', r => { const u = new URL(r.url()); if (u.origin !== base && !u.protocol.startsWith('data')) errors.push('external request ' + r.url()); });
  page.on('response', r => { if (r.status() >= 400) if (!r.url().endsWith('/favicon.ico')) errors.push(r.status() + ' ' + r.url()); });
  await page.goto(base + '/raven/late-night/' + (id === 'index' ? '' : id + '.html') + '?lang=' + lang, {timeout: 60000});
  await page.locator(id === 'index' ? '.night-links' : '.my-game, .my-b2-list').first().waitFor();
  return {ctx, page, errors};
}

const draft = (page, id) => page.evaluate(key => JSON.parse(localStorage.getItem(key) || 'null')?.value ?? null, 'raven.late-night.v1.draft.' + id);
const phase = page => page.locator('.my-game').getAttribute('data-phase');
const level = async page => Number(await page.locator('.my-game').getAttribute('data-level'));
const seed = async page => Number(await page.locator('.my-game').getAttribute('data-seed'));
const key = (page, k) => page.locator('[data-focus-key="' + k + '"]');

async function start(page, assert) {
  assert.equal(await phase(page), 'intro');
  await key(page, 'my-start').focus();
  await page.keyboard.press('Enter');
  assert.equal(await phase(page), 'play');
}

async function overflow(page) {
  return page.evaluate(() => ({w: innerWidth, sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth}));
}

// 320x700 and 390x844, Arabic and English, normal and 200% text.
async function checkMobile(page, assert) {
  for (const [width, height] of [[320, 700], [390, 844]]) {
    await page.setViewportSize({width, height});
    for (const lang of ['ar', 'en']) {
      if ((await page.evaluate(() => document.documentElement.lang)) !== lang) await page.locator('[data-night-language]').click();
      await page.waitForTimeout(150);
      for (const size of ['', '200%']) {
        await page.evaluate(v => { document.documentElement.style.fontSize = v; }, size);
        await page.waitForTimeout(100);
        const o = await overflow(page);
        assert.ok(o.sw <= o.w && o.bw <= o.w, width + 'x' + height + ' ' + lang + ' ' + (size || '100%') + ' overflows: ' + JSON.stringify(o));
      }
      await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
    }
  }
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'ar') await page.locator('[data-night-language]').click();
  await page.setViewportSize({width: 390, height: 844});
}

async function switchLanguageKeepsState(page, assert, enTitle) {
  const before = await phase(page), lvl = await level(page);
  await page.locator('[data-night-language]').click();
  assert.equal(await page.evaluate(() => document.documentElement.dir), 'ltr');
  assert.match(await page.locator('h1').innerText(), enTitle);
  assert.equal(await phase(page), before);
  assert.equal(await level(page), lvl);
  await page.locator('[data-night-language]').click();
  assert.equal(await page.evaluate(() => document.documentElement.dir), 'rtl');
}

async function shot(page, name) {
  const dir = process.env.B2_SHOTS;
  if (!dir) return;
  await fs.mkdir(dir, {recursive: true});
  await page.setViewportSize({width: 390, height: 844});
  await page.screenshot({path: path.join(dir, name + '-390x844.png'), fullPage: false});
}

module.exports = {serve, launch, open, draft, phase, level, seed, key, start, overflow, checkMobile, switchLanguageKeepsState, shot};

// Shared helpers for the RAVEN mystery game browser tests.
// Run from a Pages checkout: NODE_PATH=<playwright> CHROMIUM_PATH=<chrome> node --test tests/<file>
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
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox']});
  t.after(() => browser.close());
  return browser;
}

async function open(browser, base, id, {width = 390, height = 844, lang = 'ar'} = {}) {
  const ctx = await browser.newContext({viewport: {width, height}, reducedMotion: 'reduce'});
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { const u = new URL(r.url()); if (u.origin !== base && !u.protocol.startsWith('data')) errors.push('external request ' + r.url()); });
  await page.goto(base + '/raven/late-night/' + id + '.html?lang=' + lang);
  await page.locator('.my-game').waitFor();
  return {ctx, page, errors};
}

const draft = (page, id) => page.evaluate(key => JSON.parse(localStorage.getItem(key) || 'null')?.value ?? null, 'raven.late-night.v1.draft.' + id);
const phase = page => page.locator('.my-game').getAttribute('data-phase');
const seed = async page => Number(await page.locator('.my-game').getAttribute('data-seed'));

async function overflow(page) {
  return page.evaluate(() => ({w: innerWidth, sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth}));
}

async function checkMobile(page, assert) {
  for (const [width, height] of [[320, 700], [390, 844]]) {
    await page.setViewportSize({width, height});
    for (const lang of ['ar', 'en']) {
      const current = await page.evaluate(() => document.documentElement.lang);
      if (current !== lang) await page.locator('[data-night-language]').click();
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      const o = await overflow(page);
      assert.ok(o.sw <= o.w && o.bw <= o.w, width + 'x' + height + ' ' + lang + ' 200% overflows: ' + JSON.stringify(o));
      await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
    }
  }
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'ar') await page.locator('[data-night-language]').click();
  await page.setViewportSize({width: 390, height: 844});
}

module.exports = {serve, launch, open, draft, phase, seed, overflow, checkMobile};

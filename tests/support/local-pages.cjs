// Offline Pages mount. The browser must never submit anything to a service.
const { before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright/test');
const { resolve, sep } = require('node:path');
const { readFile } = require('node:fs/promises');
const project = resolve(__dirname, '../..');
const mount = 'http://127.0.0.1/abdulrhman/';
const home = mount + 'raven/';
let browser;
before(async () => { browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium' }); });
after(() => browser.close());
async function visit(t, path, width = 390, init) {
  const ctx = await browser.newContext({
    reducedMotion:'reduce', viewport:{width,height:width<700?844:800}, hasTouch:width<700, isMobile:width<700
  });
  const errors = [], outside = [];
  ctx.setDefaultTimeout(8000);
  ctx.on('page', p => p.on('pageerror', e => errors.push(e.name)));
  t.after(async () => { await ctx.close(); assert.deepEqual(errors, []); });
  await ctx.route('**/*', async r => {
    const url = new URL(r.request().url());
    if (!url.href.startsWith(mount) || r.request().method() !== 'GET') {
      outside.push(url.hostname);
      return r.abort();
    }
    if (r.request().resourceType() === 'media' && !url.pathname.endsWith('/intro/raven-worlds.mp4')) return r.abort();
    const name = decodeURIComponent(url.pathname.slice('/abdulrhman/'.length));
    const file = resolve(project, name, name.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(project + sep)) return r.abort();
    try { await readFile(file); } catch { return r.fulfill({status:404,body:''}); }
    return r.fulfill({path:file});
  });
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  await page.goto(home + path, {waitUntil:'domcontentloaded'});
  return {page, frame:page.frameLocator('#site-content'), ctx, outside};
}
module.exports = { visit, project, home };

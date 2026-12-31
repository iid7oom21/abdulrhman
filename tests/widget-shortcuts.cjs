// CHROMIUM_PATH=/usr/bin/chromium node --test tests/widget-shortcuts.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {resolve, sep} = require('node:path');
const {chromium, expect} = require('playwright/test');
const root = resolve(__dirname, '..');
const mount = 'https://raven.test/abdulrhman/';

test('archive shortcuts draft localized questions without spending the visitor quota', async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:320,height:640}, reducedMotion:'reduce'});
  page.setDefaultTimeout(10000);
  const messages = [];
  await page.context().route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname.endsWith('/assistant/config.json')) {
      return route.fulfill({json:{schemaVersion:1, endpoint:url.origin + '/api/visitor/chat'}});
    }
    if (url.pathname === '/api/visitor/status') return route.fulfill({json:{enabled:true}});
    if (url.pathname === '/api/visitor/chat') {
      messages.push(request.postDataJSON().message);
      return route.fulfill({json:{reply:'Local fixture'}});
    }
    if (!url.href.startsWith(mount) || request.resourceType() === 'media') return route.abort();
    const name = url.pathname.slice(new URL(mount).pathname.length);
    const path = resolve(root, name, name.endsWith('/') ? 'index.html' : '');
    if (!path.startsWith(root + sep)) return route.abort();
    return route.fulfill({path});
  });

  // A nested page must still resolve the terminal relative to the RAVEN root.
  await page.goto(mount + 'raven/after-show/');
  await page.locator('.rvw-launcher').click();
  const input = page.locator('.rvw-input');
  const count = page.locator('.rvw-count');
  const bar = page.locator('.rvw-form .rvw-quick-bar');
  const topics = page.locator('.rvw-topics summary');
  const buttons = bar.locator('button');
  const terminal = bar.locator('a');
  await expect(input).toBeEditable();
  await expect(buttons).toHaveCount(3);
  await expect(bar.locator('.rvw-quick-chip')).toHaveCount(4);
  await expect(buttons).toHaveText(['🎯 رشّح لي تجربة (2–5 د)', '🕵️ تلميح عادل للقضية', '🎬 ناقد بعد العرض']);
  await expect(terminal).toHaveText('>_ الطرفية السرية');
  await expect(count).toHaveCSS('direction', 'rtl');
  await expect(count).toHaveCSS('unicode-bidi', 'isolate');
  await expect(count.locator('bdi[dir="ltr"]')).toHaveText(['0 / 1200', '10 / 10']);
  await page.evaluate(() => document.fonts.ready);
  for (const lang of ['ar','en']) {
    const ar = lang === 'ar';
    const counter = size => ar ? `${size} / 1200 حرف · 10 / 10 أسئلة متبقية` : `${size} / 1200 chars · 10 / 10 left`;
    const questionsByTopic = ar ? [/رايفن/, /الاسم المحذوف/, /الهاتف/] : [/RAVEN/i, /The Deleted Name/i, /phone/i];
    await page.evaluate(lang => { document.documentElement.lang = lang; }, lang);
    await input.clear();
    await expect(count).toHaveText(counter(0));
    if (!ar) {
      await expect(buttons).toHaveText([/[a-z]/i, /hint/i, /critic/i]);
      await expect(terminal).toHaveText(/terminal/i);
    }
    await topics.click();
    const overflow = page.locator('.rvw-dialog, .rvw-content, .rvw-form, .rvw-quick-bar');
    assert.equal(await overflow.evaluateAll(nodes => nodes.some(n => n.scrollWidth > n.clientWidth)), false);
    for (const [index, topic] of questionsByTopic.entries()) {
      if(index) await topics.click();
      const button = buttons.nth(index);
      await expect(button).toHaveAttribute('type', 'button');
      await button.click();
      await expect(input).toBeFocused();
      const draft = await input.inputValue();
      assert.match(draft, topic);
      assert.equal(await count.textContent(), counter(draft.length));
      assert.deepEqual(messages, []);
    }
    if (ar) await page.setViewportSize({width:1280,height:800});
  }
  const question = await input.inputValue();
  await page.locator('.rvw-send').click();
  await expect(count).toHaveText('0 / 1200 chars · 9 / 10 left');
  assert.deepEqual(messages, [question]);
  const fallback = await terminal.evaluate(a => a.href);
  assert.equal(fallback, mount + 'raven/terminal-preview/?lang=en');
  const soundtrack = await page.locator('#site-soundtrack').elementHandle();
  await topics.click();
  await terminal.click();
  const destination = mount + 'raven/dispatch/?lang=en#terminal';
  await page.waitForURL(destination);
  await expect(page.frameLocator('#site-content').locator('#din')).toBeVisible();
  assert.ok(await soundtrack.evaluate(audio => audio.isConnected), 'in-app navigation retains the soundtrack');
  await page.goto(fallback);
  await page.waitForURL(destination);
});

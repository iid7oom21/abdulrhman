const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const script = fs.readFileSync(path.join(__dirname, '../raven/investigation-lab/progress-guard.js'), 'utf8');

test('investigation guard warns only for unfinished draft', async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.setContent('<iframe id="site-content"></iframe>');
    await page.addScriptTag({ content: script });
    await page.locator('iframe').evaluate(frame => {
      frame.srcdoc = '<html><body data-investigation-lab><form id="lab-link-form"><textarea id="lab-link-note"></textarea><button type="submit">Save</button></form></body></html>';
    });
    const child = page.frameLocator('iframe');
    await child.locator('#lab-link-note').waitFor();
    await child.locator('#lab-link-note').fill('Unsaved hypothesis');
    const warning = await page.evaluate(() => {
      const event = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    });
    assert.equal(warning, true);
    await child.locator('#lab-link-note').fill('');
    const clear = await page.evaluate(() => {
      const event = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    });
    assert.equal(clear, false);
  } finally { await browser.close(); }
});
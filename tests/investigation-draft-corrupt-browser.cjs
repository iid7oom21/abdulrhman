const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const script = fs.readFileSync(path.join(__dirname, '../raven/investigation-lab/draft-recovery.js'), 'utf8');

test('corrupt session draft is removed and new draft can be saved', async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('http://<scrubbed-url-domain>/**', route => route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>RAVEN test</title>' }));
    await page.goto('http://<scrubbed-url-domain>');
    await page.setContent('<iframe id="site-content"></iframe>');
    const key = 'raven.investigation.draft.v1.' + encodeURIComponent(JSON.stringify(['case1', 'v1', 'sessionA']));
    await page.evaluate(k => sessionStorage.setItem(k, '{invalid-json'), key);
    await page.addScriptTag({ content: script });
    const frame = page.frameLocator('#site-content');
    await page.locator('#site-content').evaluate(node => {
      node.srcdoc = '<html><body data-investigation-lab><form id="lab-link-form"><textarea id="lab-link-note"></textarea></form></body></html>';
    });
    await frame.locator('#lab-link-note').waitFor();
    await frame.locator('#lab-link-note').evaluate(() => document.dispatchEvent(new CustomEvent('raven:case-view', { detail: { caseId: 'case1', contentVersion: 'v1', sessionId: 'sessionA' } })));
    assert.equal(await page.evaluate(k => sessionStorage.getItem(k), key), null);
    await frame.locator('#lab-link-note').fill('RECOVERED_NOTE');
    const saved = await page.evaluate(k => sessionStorage.getItem(k), key);
    assert.equal(JSON.parse(saved).note, 'RECOVERED_NOTE');
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

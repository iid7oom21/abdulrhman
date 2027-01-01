const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const script = fs.readFileSync(path.join(__dirname, '../raven/investigation-lab/draft-recovery.js'), 'utf8');

test('switching investigation scope never exposes previous session draft', async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('http://<scrubbed-url-domain>/**', route => route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>RAVEN test</title>' }));
    await page.goto('http://<scrubbed-url-domain>');
    await page.setContent('<iframe id="site-content"></iframe>');
    await page.addScriptTag({ content: script });
    const frame = page.frameLocator('#site-content');
    await page.locator('#site-content').evaluate(node => {
      node.srcdoc = '<html><body data-investigation-lab><form id="lab-link-form"><textarea id="lab-link-note"></textarea></form></body></html>';
    });
    await frame.locator('#lab-link-note').waitFor();
    const scope = async id => frame.locator('#lab-link-note').evaluate((el, sessionId) => {
      document.dispatchEvent(new CustomEvent('raven:case-view', { detail: { caseId: 'case1', contentVersion: 'v1', sessionId } }));
    }, id);
    await scope('sessionA');
    await frame.locator('#lab-link-note').fill('PRIVATE_SESSION_A');
    await scope('sessionB');
    assert.equal(await frame.locator('#lab-link-note').inputValue(), '');
    await frame.locator('#lab-link-note').fill('PRIVATE_SESSION_B');
    await scope('sessionA');
    assert.equal(await frame.locator('#lab-link-note').inputValue(), 'PRIVATE_SESSION_A');
    await scope('sessionB');
    assert.equal(await frame.locator('#lab-link-note').inputValue(), 'PRIVATE_SESSION_B');
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

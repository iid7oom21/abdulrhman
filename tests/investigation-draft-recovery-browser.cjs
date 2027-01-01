const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const script = fs.readFileSync(path.join(__dirname, '../raven/investigation-lab/draft-recovery.js'), 'utf8');
const inner = '<html><body data-investigation-lab><form id="lab-link-form"><textarea id="lab-link-note"></textarea><button>Save</button></form></body></html>';

test('private draft recovers only in matching case session and clears after submission', async () => {
  const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end('<html><body><iframe id="site-content"></iframe></body></html>');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`<scrubbed-url-domain>().port}/`);
    await page.addScriptTag({ content: script });
    const frame = page.frameLocator('#site-content');
    async function load() {
      await page.locator('#site-content').evaluate((node, html) => { node.srcdoc = html; }, inner);
      await frame.locator('#lab-link-note').waitFor();
      await frame.locator('#lab-link-note').evaluate(el => {
        document.dispatchEvent(new CustomEvent('raven:case-view', { detail: { caseId: 'case1', contentVersion: 'v1', sessionId: 'session1' } }));
      });
    }
    await load();
    await frame.locator('#lab-link-note').fill('Private unfinished note');
    await page.waitForFunction(() => Object.keys(sessionStorage).some(k => k.startsWith('raven.investigation.draft.v1.')));
    await load();
    await frame.locator('#lab-link-note').waitFor({ state: 'visible' });
    assert.equal(await frame.locator('#lab-link-note').inputValue(), 'Private unfinished note');
    await frame.locator('#lab-link-note').evaluate(el => { el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.waitForFunction(() => !Object.keys(sessionStorage).some(k => k.startsWith('raven.investigation.draft.v1.')));
    await load();
    assert.equal(await frame.locator('#lab-link-note').inputValue(), '');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});
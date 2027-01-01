const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const script = fs.readFileSync(path.join(__dirname, '../raven/investigation-lab/draft-recovery.js'), 'utf8');
const key = 'raven.investigation.draft.v1.' + encodeURIComponent(JSON.stringify(['case1','v1','sessionA']));
const html = '<!doctype html><iframe id="site-content"></iframe>';
async function attach(page) {
  await page.addScriptTag({ content: script });
  await page.locator('#site-content').evaluate(el => { el.srcdoc = '<body data-investigation-lab><form id="lab-link-form"><textarea id="lab-link-note"></textarea></form></body>'; });
  const note = page.frameLocator('#site-content').locator('#lab-link-note');
  await note.waitFor();
  await note.evaluate(() => document.dispatchEvent(new CustomEvent('raven:case-view', { detail: { caseId:'case1', contentVersion:'v1', sessionId:'sessionA' } })));
  return note;
}
test('cloned child draft is discarded once, but child navigation keeps its own draft', async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const context = await browser.newContext();
    await context.route('http://<scrubbed-url-domain>/**', route => route.fulfill({ status: 200, contentType: 'text/html', body: html }));
    const parent = await context.newPage();
    await parent.goto('http://<scrubbed-url-domain>');
    const parentNote = await attach(parent);
    await parentNote.fill('PARENT_ONLY');
    const [child] = await Promise.all([context.waitForEvent('page'), parent.evaluate(() => window.open('http://<scrubbed-url-domain>', '_blank'))]);
    await child.waitForLoadState();
    const childNote = await attach(child);
    assert.equal(await childNote.inputValue(), '');
    assert.equal(await child.evaluate(k => sessionStorage.getItem(k), key), null);
    await childNote.fill('CHILD_ONLY');
    await child.goto('http://<scrubbed-url-domain>/next');
    const restored = await attach(child);
    assert.equal(await restored.inputValue(), 'CHILD_ONLY');
    assert.equal(JSON.parse(await parent.evaluate(k => sessionStorage.getItem(k), key)).note, 'PARENT_ONLY');
  } finally { await browser.close(); }
});

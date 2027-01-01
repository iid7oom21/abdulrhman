const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const script = fs.readFileSync(path.join(__dirname, '../raven/investigation-lab/draft-recovery.js'), 'utf8');
const html = '<!doctype html><iframe id="site-content"></iframe>';
const key = 'raven.investigation.draft.v1.' + encodeURIComponent(JSON.stringify(['case1', 'v1', 'sessionA']));
async function init(page) {
  await page.addScriptTag({ content: script });
  await page.locator('#site-content').evaluate(frame => {
    frame.srcdoc = '<html><body data-investigation-lab><form id="lab-link-form"><textarea id="lab-link-note"></textarea></form></body></html>';
  });
  const note = page.frameLocator('#site-content').locator('#lab-link-note');
  await note.waitFor();
  await note.evaluate(() => document.dispatchEvent(new CustomEvent('raven:case-view', { detail: { caseId: 'case1', contentVersion: 'v1', sessionId: 'sessionA' } })));
  return note;
}
test('window.open child does not inherit parent draft, while parent retains it', async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const context = await browser.newContext();
    await context.route('http://<scrubbed-url-domain>/**', route => route.fulfill({ status: 200, contentType: 'text/html', body: html }));
    const parent = await context.newPage();
    await parent.goto('http://<scrubbed-url-domain>');
    const parentNote = await init(parent);
    await parentNote.fill('PARENT_PRIVATE');
    assert.equal(JSON.parse(await parent.evaluate(k => sessionStorage.getItem(k), key)).note, 'PARENT_PRIVATE');
    const [child] = await Promise.all([
      context.waitForEvent('page'),
      parent.evaluate(() => window.open('http://<scrubbed-url-domain>', '_blank'))
    ]);
    await child.waitForLoadState();
    const childNote = await init(child);
    assert.equal(await childNote.inputValue(), '');
    assert.equal(await child.evaluate(k => sessionStorage.getItem(k), key), null);
    assert.equal(await parentNote.inputValue(), 'PARENT_PRIVATE');
    await childNote.fill('CHILD_PRIVATE');
    assert.equal(JSON.parse(await child.evaluate(k => sessionStorage.getItem(k), key)).note, 'CHILD_PRIVATE');
    assert.equal(JSON.parse(await parent.evaluate(k => sessionStorage.getItem(k), key)).note, 'PARENT_PRIVATE');
  } finally { await browser.close(); }
});

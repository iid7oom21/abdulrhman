const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const script = fs.readFileSync(path.join(__dirname, '../raven/investigation-lab/draft-recovery.js'), 'utf8');
const key = 'raven.investigation.draft.v1.' + encodeURIComponent(JSON.stringify(['case1','v1','sessionA']));
const origin = 'http://<scrubbed-url-domain>';
const html = '<!doctype html><iframe id="site-content"></iframe>';
async function attach(page) {
  await page.addScriptTag({ content: script });
  await page.locator('#site-content').evaluate(el => new Promise(resolve => {
    el.addEventListener('load', resolve, { once: true });
    el.srcdoc = '<body data-investigation-lab><form id="lab-link-form"><textarea id="lab-link-note"></textarea></form></body>';
  }));
  const note = page.frameLocator('#site-content').locator('#lab-link-note');
  await note.waitFor();
  await note.evaluate(() => document.dispatchEvent(new CustomEvent('raven:case-view', { detail: { caseId:'case1', contentVersion:'v1', sessionId:'sessionA' } })));
  return note;
}
test('cloned child draft is discarded once, but child navigation keeps its own draft', async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  try {
    const context = await browser.newContext();
    await context.route(`${origin}/**`, route => route.fulfill({ status: 200, contentType: 'text/html', body: html }));
    const parent = await context.newPage();
    await parent.goto(origin + '/');
    const parentNote = await attach(parent);
    await parentNote.fill('PARENT_ONLY');
    const [child] = await Promise.all([context.waitForEvent('page'), parent.evaluate(url => window.open(url, '_blank'), origin + '/')]);
    await child.waitForLoadState();
    const childNote = await attach(child);
    assert.equal(await childNote.inputValue(), '');
    assert.equal(await child.evaluate(k => sessionStorage.getItem(k), key), null);
    await childNote.fill('CHILD_ONLY');
    await child.goto(origin + '/next');
    const restored = await attach(child);
    assert.equal(await restored.inputValue(), 'CHILD_ONLY');
    assert.equal(JSON.parse(await parent.evaluate(k => sessionStorage.getItem(k), key)).note, 'PARENT_ONLY');
  } finally { await browser.close(); }
});

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const script = fs.readFileSync(path.join(__dirname, '../raven/investigation-lab/draft-recovery.js'), 'utf8');
const html = '<!doctype html><iframe id="site-content" srcdoc="<html><body data-investigation-lab><form id=&quot;lab-link-form&quot;><textarea id=&quot;lab-link-note&quot;></textarea></form></body></html>"></iframe>';

async function ready(page) {
  await page.goto('http://<scrubbed-url-domain>');
  const note = page.frameLocator('#site-content').locator('#lab-link-note');
  await note.waitFor();
  await page.addScriptTag({ content: script });
  // Reload iframe to ensure the draft-recovery load listener attaches.
  await page.locator('#site-content').evaluate(frame => { frame.srcdoc = frame.srcdoc; });
  await note.waitFor();
  await note.evaluate(() => document.dispatchEvent(new CustomEvent('raven:case-view', { detail: { caseId: 'case1', contentVersion: 'v1', sessionId: 'sameSession' } })));
  return note;
}

test('independent tabs keep drafts separate and reload restores only own draft', async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const context = await browser.newContext();
    await context.route('http://<scrubbed-url-domain>/**', route => route.fulfill({ status: 200, contentType: 'text/html', body: html }));
    const a = await context.newPage();
    const b = await context.newPage();
    const noteA = await ready(a);
    const noteB = await ready(b);
    await noteA.fill('TAB_A_PRIVATE');
    assert.equal(await noteB.inputValue(), '');
    await noteB.fill('TAB_B_PRIVATE');
    assert.equal(await noteA.inputValue(), 'TAB_A_PRIVATE');
    await a.reload();
    const restoredA = await ready(a);
    assert.equal(await restoredA.inputValue(), 'TAB_A_PRIVATE');
    assert.equal(await noteB.inputValue(), 'TAB_B_PRIVATE');
  } finally { await browser.close(); }
});

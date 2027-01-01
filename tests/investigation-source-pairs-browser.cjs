const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const script = fs.readFileSync(path.join(__dirname, '../raven/investigation-lab/hypothesis-review.js'), 'utf8');

test('source cross-check counts repeated pairs, not unverified contradictions', async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.setContent('<iframe id="site-content"></iframe>');
    await page.addScriptTag({ content: script });
    await page.locator('iframe').evaluate(frame => {
      frame.srcdoc = '<html lang="ar"><body data-investigation-lab><ol id="lab-links"></ol></body></html>';
    });
    const child = page.frameLocator('iframe');
    const review = child.locator('#raven-hypothesis-review');
    await review.waitFor();
    await review.locator('summary').click();
    await child.locator('#lab-links').evaluate(list => {
      for (const [a, b] of [['أ', 'ب'], ['ب', 'أ'], ['أ', 'ج']]) {
        const li = document.createElement('li'); li.className = 'lab-link';
        const kind = document.createElement('span'); kind.className = 'lab-link-kind'; kind.textContent = 'فرضية';
        const sources = document.createElement('div'); sources.className = 'lab-link-sources';
        for (const name of [a, b]) { const span = document.createElement('span'); span.textContent = name; sources.append(span); }
        const note = document.createElement('p'); note.textContent = 'اختبار';
        li.append(kind, sources, note); list.append(li);
      }
    });
    await review.getByText(/1 أزواج مصادر/).waitFor();
    assert.match(await review.innerText(), /التكرار وحده لا يثبت/);
    await child.locator('#lab-links li').first().evaluate(node => node.remove());
    await review.getByText(/0 أزواج مصادر/).waitFor();
    assert.equal(await review.locator('ol > li').count(), 2);
  } finally { await browser.close(); }
});
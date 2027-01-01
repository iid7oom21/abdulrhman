const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const script = fs.readFileSync(path.join(__dirname, '../raven/investigation-lab/keyboard.js'), 'utf8');
const inner = `<!doctype html><html lang="ar"><body data-investigation-lab>
<section id="lab-workbench"><ol id="lab-links">
<li class="lab-link"><span class="lab-link-kind">سؤال مفتوح</span><p>رسالة من المكتب</p></li>
<li class="lab-link"><span class="lab-link-kind">فرضية</span><p>خريطة الممر</p></li>
<li class="lab-link"><span class="lab-link-kind">ملاحظة</span><p>تسجيل صوتي</p></li>
</ol></section></body></html>`;

test('evidence filters preserve links and support search, type and language', async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setContent('<iframe id="site-content"></iframe>');
    await page.addScriptTag({ content: script });
    await page.locator('#site-content').evaluate((frame, html) => { frame.srcdoc = html; }, inner);
    const frame = page.frameLocator('#site-content');
    await frame.locator('#raven-board-search').waitFor();
    assert.equal(await frame.locator('.lab-link:visible').count(), 3);
    await frame.locator('#raven-board-search').fill('خريطة');
    assert.equal(await frame.locator('.lab-link:visible').count(), 1);
    assert.match(await frame.locator('#raven-board-filter').innerText(), /المعروض 1 من 3/);
    await frame.locator('#raven-board-search').fill('');
    await frame.locator('#raven-board-kind').selectOption('hypothesis');
    assert.equal(await frame.locator('.lab-link:visible').count(), 1);
    assert.match(await frame.locator('.lab-link:visible').innerText(), /خريطة/);
    await frame.locator('#raven-board-kind').selectOption('');
    assert.equal(await frame.locator('.lab-link:visible').count(), 3);
    assert.equal(await frame.locator('.lab-link').count(), 3, 'filtering must not delete evidence');
    assert.deepEqual(errors, []);
    await page.close();
  } finally { await browser.close(); }
});

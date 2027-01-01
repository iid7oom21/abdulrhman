const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const script = fs.readFileSync(path.join(__dirname, '../raven/investigation-lab/hypothesis-review.js'), 'utf8');
const fixture = `<!doctype html><html lang="ar"><body data-investigation-lab><ol id="lab-links">
<li class="lab-link"><span class="lab-link-kind">فرضية</span><div class="lab-link-sources"><span>الرسالة</span> ↔ <span>الخريطة</span></div><p>تعارض في التوقيت</p></li>
<li class="lab-link"><span class="lab-link-kind">سؤال مفتوح</span><div class="lab-link-sources">مصدر آخر</div><p>سؤال خاص</p></li>
</ol></body></html>`;

test('hypothesis review preserves source attribution and renders untrusted text safely', async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setContent('<iframe id="site-content"></iframe>');
    await page.addScriptTag({ content: script });
    await page.locator('#site-content').evaluate((frame, html) => { frame.srcdoc = html; }, fixture);
    const child = page.frameLocator('#site-content');
    const review = child.locator('#raven-hypothesis-review');
    await review.waitFor();
    await review.locator('summary').click();
    const status = review.locator('[role="status"]');
    assert.match(await status.innerText(), /1 فرضية/);
    assert.match(await review.locator('ol').innerText(), /الرسالة/);
    assert.match(await review.locator('ol').innerText(), /الخريطة/);
    assert.match(await review.locator('ol').innerText(), /تعارض في التوقيت/);
    assert.doesNotMatch(await review.locator('ol').innerText(), /سؤال خاص/);
    await child.locator('#lab-links').evaluate(list => {
      const item = document.createElement('li');
      item.className = 'lab-link';
      const kind = document.createElement('span'); kind.className = 'lab-link-kind'; kind.textContent = 'فرضية';
      const sources = document.createElement('div'); sources.className = 'lab-link-sources'; sources.textContent = '<img src=x onerror="window.injected=true">';
      const note = document.createElement('p'); note.textContent = '<script>window.injected=true</script>';
      item.append(kind, sources, note); list.append(item);
    });
    await status.getByText('2 فرضية', { exact: false }).waitFor();
    assert.equal(await review.locator('img,script').count(), 0);
    assert.equal(await child.locator('body').evaluate(() => Boolean(window.injected)), false);
    assert.equal(await review.locator('ol > li').count(), 2);
    await child.locator('#lab-links .lab-link').last().evaluate(node => node.remove());
    await status.getByText('1 فرضية', { exact: false }).waitFor();
    assert.equal(await review.locator('ol > li').count(), 1);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});
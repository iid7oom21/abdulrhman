// CHROMIUM_PATH=/usr/bin/chromium node --test tests/dispatch-shorts.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium, expect} = require('playwright/test');

const base = 'http://127.0.0.1/abdulrhman/';
const root = path.resolve(__dirname, '..');

test('RAVEN shorts 51–75 play with Arabic captions inside the Pages shell', async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:375, height:812}, hasTouch:true, isMobile:true});
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  // Keep the Pages prefix and load the real shell, bridge and media without a server.
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (!url.href.startsWith(base)) return route.abort();
    const relative = url.pathname.slice(new URL(base).pathname.length);
    const file = path.resolve(root, relative, relative.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(root + path.sep)) return route.abort();
    return route.fulfill({path:file});
  });

  await page.goto(base + 'raven/dispatch/#shorts');
  const desk = page.frameLocator('#site-content');
  const cards = desk.locator('.rs-cover');
  await expect(cards).toHaveCount(25);
  const durations = await cards.evaluateAll(links => Promise.all(links.map(async link => {
    const img = link.querySelector('img');
    img.loading = 'eager';
    await img.decode();
    return [link.hash, Number(link.querySelector('time').textContent.split(':')[1])];
  })));
  await desk.getByRole('button', {name:'حكاية', exact:true}).tap();
  const filtered = await desk.locator('.rs-cover:visible').count();
  assert.ok(filtered > 0 && filtered < 25);
  await desk.getByRole('button', {name:'الكل', exact:true}).tap();
  await expect(desk.locator('.rs-cover:visible')).toHaveCount(25);

  await cards.first().tap();
  for (let id = 51; id <= 75; id++) {
    const [hash, duration] = durations[id - 51];
    assert.equal(hash, '#short-' + id);
    await page.waitForURL(url => url.hash === hash);
    const video = desk.locator('video[src$="/' + id + '.mp4"]');
    await video.evaluate(v => {
      v.textTracks[0].mode = 'hidden';
      return v.play();
    });
    await expect.poll(() => video.evaluate(v => v.currentTime > 0 && v.textTracks[0].cues?.length > 0)).toBe(true);
    const stats = await video.evaluate(v => {
      v.pause();
      return [v.videoWidth, v.videoHeight, Math.round(v.duration), v.textTracks[0].language,
        v.textTracks[0].cues.length, document.documentElement.scrollWidth <= innerWidth];
    });
    assert.deepEqual(stats, [540, 960, duration, 'ar', await desk.locator('[data-start]').count(), true], hash);
    if (id === 61 || id === 71) {
      const choice = desk.locator('.rs-extra button').first();
      await choice.tap();
      await expect(choice).toHaveAttribute('aria-pressed', 'true');
    }
    if (id < 75) await desk.locator('a[rel=next]').tap();
  }
  await desk.locator('.rs-navigation a[href="#shorts"]').tap();
  await expect(cards).toHaveCount(25);
  assert.deepEqual(errors, []);
});

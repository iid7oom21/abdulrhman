// CHROMIUM_PATH=/usr/bin/chromium node --test tests/library.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {stat} = require('node:fs/promises');
const path = require('node:path');
const {chromium, expect} = require('playwright/test');

const root = path.resolve(__dirname, '..');
const mount = 'http://127.0.0.1/abdulrhman/';
const hall = mount + 'raven/';
function localFile(url) {
  const name = new URL(url).pathname.slice(new URL(mount).pathname.length);
  const file = path.resolve(root, name, name.endsWith('/') ? 'index.html' : '');
  assert.ok(file.startsWith(root + path.sep));
  return file;
}
test('the integrated RAVEN library', async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const url = route.request().url();
    if (!url.startsWith(mount)) return route.abort();
    if (route.request().resourceType() === 'media' && !url.includes('/assets/audio/raven/')) return route.abort();
    return route.fulfill({path:localFile(url)});
  });
  const frame = page.frameLocator('#site-content');
  const filter = frame.locator('#home-filter');
  const query = frame.locator('#home-query');
  const tiles = frame.locator('#home-shelf > a');
  await page.goto(hall);
  await page.locator('#archive-library').tap();
  await page.waitForURL(url => url.hash === '#home-arcade');
  await expect(tiles).toHaveCount(258);
  const inventory = await tiles.evaluateAll(links => links.map(a => ({
    path:a.href, image:a.querySelector('img')?.src, label:a.innerText, id:a.id,
    target:a.hash && !a.hash.startsWith('#game-') ? !!document.getElementById(a.hash.slice(1)) : true
  })));
  assert.equal(new Set(inventory.map(item => item.id)).size, 258);
  assert.equal(new Set(inventory.map(item => item.path)).size, 258);
  for (const item of inventory) {
    assert.ok(item.target && item.label && item.path.startsWith(mount), item.id);
    assert.ok((await stat(localFile(item.path))).isFile(), item.path);
    if (item.image?.startsWith(mount)) assert.ok((await stat(localFile(item.image))).isFile(), item.image);
  }
  assert.equal(await frame.locator('html').evaluate(node => node.scrollWidth <= innerWidth), true);
  for (const [group, count] of Object.entries({
    games:104, screen:6, case:2, studio:4, night:35, ink:14, workshops:35, cinema:25, lab:9, extras:6, music:18
  })) {
    await filter.selectOption(group);
    await expect(tiles).toHaveCount(count);
    await expect(frame.locator('#library-groups [data-choice="'+group+'"]')).toHaveAttribute('aria-pressed','true');
  }
  const song = page.locator('#site-soundtrack');
  const original = await song.elementHandle();
  await frame.locator('#entry-song-1').tap();
  await expect(song).toHaveAttribute('src', /14\.mp3$/);
  await page.waitForFunction(() => !document.querySelector('#site-soundtrack').paused);
  await filter.selectOption('all');
  await query.fill('صعود رايفن');
  await expect(tiles).toHaveCount(1);
  await expect(tiles.first()).toHaveAttribute('href', '#game-ravnrise');
  await query.fill('٩١');
  await expect(tiles.first()).toHaveAttribute('href', '#game-91');
  await query.clear();
  await filter.selectOption('cinema');
  await query.fill('طاولة');
  await frame.locator('#entry-cinema-03-light').tap();
  await expect(frame.locator('.workbench')).toBeEnabled();
  await page.locator('#site-library').tap();
  await expect(query).toHaveValue('طاولة');
  await expect(filter).toHaveValue('cinema');
  await expect(tiles).toHaveCount(1);
  await expect(tiles.first()).toBeInViewport();
  await query.clear();
  await frame.locator('#library-groups [data-choice="studio"]').tap();
  await frame.locator('#entry-studio').tap();
  await expect(frame.locator('#root button').first()).toBeVisible();
  await page.goBack();
  await expect(filter).toHaveValue('studio');
  await expect(frame.locator('#entry-studio')).toBeInViewport();
  assert.ok(await original.evaluate(a => a === document.querySelector('#site-soundtrack') && !a.paused));
  await frame.locator('[data-raven-language="en"]').first().tap();
  await expect(frame.locator('#home-arcade-title')).toHaveText('RAVEN library');
  await expect(frame.locator('#entry-visual-lab')).toHaveAttribute('href', /visual-lab\/\?lang=en/);
  assert.deepEqual(errors, []);
});

// CHROMIUM_PATH=/usr/bin/chromium node --test tests/my-list.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium, expect} = require('playwright/test');

// Use the Pages URL so a copied link can be followed verbatim. All resources
// are fulfilled from the checkout or blocked; no requests go to the live site.
const root = path.resolve(__dirname, '..');
const mount = 'https://iid7oom21.github.io/abdulrhman/';
const home = mount + 'raven/';
const library = home + '#home-arcade';
const ids = ['short-5', 'entry-road-121', 'entry-song-1'];

async function fixture(route) {
  const url = new URL(route.request().url());
  if (!url.href.startsWith(mount)) return route.abort();
  const name = url.pathname.slice(new URL(mount).pathname.length);
  const file = path.resolve(root, name, name.endsWith('/') ? 'index.html' : '');
  assert.ok(file.startsWith(root + path.sep));
  return route.fulfill({path:file});
}

async function visit(context, url, errors) {
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', fixture);
  const frame = page.frameLocator('#site-content');
  const shelf = frame.locator('#home-shelf');
  const cards = shelf.locator(':scope > a');
  const edit = frame.locator('#list-edit');
  const show = frame.locator('#list-show');
  const query = frame.locator('#home-query');
  const pick = id => shelf.locator('#' + id);
  async function checkList(expected) {
    await expect(cards).toHaveCount(expected.length);
    // A preset and a personal tape can contain the same number of entries.
    // Wait for the actual ordered IDs after the hash has changed.
    await expect.poll(() => cards.evaluateAll(nodes => nodes.map(node => node.id))).toEqual(expected);
    assert.ok(await frame.locator('html').evaluate(html => html.scrollWidth <= innerWidth));
  }
  await page.goto(url);
  await expect(edit).toBeAttached();
  return {page, frame, shelf, cards, edit, show, query, pick, checkList};
}

test('saved RAVEN lists are personal until a recipient explicitly imports one', async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  // A page route cannot fulfil a service worker's own fetches. Keep even
  // repeated visits on this checkout. Offline navigation has its own PWA test.
  const phone = {serviceWorkers:'block', viewport:{width:375,height:812}, isMobile:true, hasTouch:true, reducedMotion:'reduce'};
  const author = await browser.newContext(phone);
  const recipient = await browser.newContext(phone);
  const errors = [];
  await author.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {value:{writeText:async url => {
      if (window.blockCopy) throw new Error('clipboard unavailable');
      window.copiedList = url;
    }}});
    window.songStarts = 0;
    document.addEventListener('play', e => {if (e.target.id === 'site-soundtrack') window.songStarts++;}, true);
  });

  const a = await visit(author, library, errors);
  await expect(a.shelf).toHaveAttribute('dir','rtl');
  await expect(a.edit).toHaveAttribute('aria-pressed','false');
  const song = a.page.locator('#site-soundtrack');
  const track = await song.getAttribute('src');
  await a.edit.tap();
  await expect(a.edit).toHaveAttribute('aria-pressed','true');
  for (const [i, term] of ['٥','راديو منتصف الليل','Bring Me the Roses Now'].entries()) {
    await a.query.fill(term);
    const tile = a.pick(ids[i]);
    await expect(tile).toHaveAttribute('aria-pressed','false');
    await tile.locator('strong').tap();
    await expect(tile).toHaveAttribute('aria-pressed','true');
    if (i === 0) {
      await tile.press('Space');
      await expect(tile).toHaveAttribute('aria-pressed','false');
      await tile.press('Enter');
      await expect(tile).toHaveAttribute('aria-pressed','true');
    }
    await expect(a.page).toHaveURL(library);
    await expect(a.frame.locator('#game-dialog')).toBeHidden();
  }
  assert.equal(await song.getAttribute('src'), track);
  assert.equal(await a.page.evaluate(() => window.songStarts), 0);
  await a.edit.tap();
  await expect(a.edit).toHaveAttribute('aria-pressed','false');
  // A filtered view must still share every saved item, with no search string.
  await a.query.fill('٥');
  await expect(a.cards).toHaveCount(1);
  await a.frame.locator('#list-share').tap();
  const copied = () => a.shelf.evaluate(() => window.copiedList);
  await expect.poll(copied).toBe(home + '#mix=5,road-121,song-1');
  const shared = await copied();
  await a.shelf.evaluate(() => {window.blockCopy = true;});
  await a.frame.locator('#list-share').tap();
  await expect(a.frame.locator('#list-feedback input[readonly]')).toHaveValue(shared);
  await a.query.clear();
  await a.show.tap();
  await expect(a.show).toHaveAttribute('aria-pressed','true');
  await a.checkList(ids);
  const titles = await a.cards.locator('strong').allTextContents();
  await a.show.tap();
  await expect(a.show).toHaveAttribute('aria-pressed','false');
  await expect(a.pick('short-8')).toBeAttached();

  const preview = await visit(recipient, shared, errors);
  await preview.checkList(ids);
  await expect(preview.cards.locator('strong')).toHaveText(titles);
  await expect(preview.frame.locator('#list-import')).toBeVisible();
  await preview.pick('short-5').tap();
  await expect(preview.frame.locator('#game-dialog')).toBeVisible();
  await preview.page.goBack();
  await expect(preview.frame.locator('#game-dialog')).toBeHidden();
  await expect(preview.page).toHaveURL(shared);
  await preview.checkList(ids);
  // Entering edit mode leaves the preview. It must not have saved any of it.
  await preview.edit.tap();
  await expect(preview.edit).toHaveAttribute('aria-pressed','true');
  for (const id of ids) await expect(preview.pick(id)).toHaveAttribute('aria-pressed','false');
  for (const n of [8,5]) {
    await preview.query.fill(String(n));
    await preview.pick('short-' + n).tap();
  }
  await preview.edit.tap();
  await preview.page.close();

  const bad = await visit(recipient, home + '#mix=0,road-999,unknown', errors);
  await expect(bad.frame.locator('#list-feedback')).toContainText(/رابط/);
  await expect(bad.frame.locator('#list-import')).toBeHidden();
  await expect(bad.pick('short-1')).toBeAttached();
  await bad.show.tap();
  await bad.checkList(['short-8','short-5']);
  await bad.page.close();

  const b = await visit(recipient, shared + ',road-121,unknown,5', errors);
  await b.checkList(ids);
  await b.frame.locator('#list-import').tap();
  await expect(b.show).toHaveAttribute('aria-pressed','true');
  const merged = ['short-8', ...ids];
  await b.checkList(merged);
  await b.page.close();

  const saved = await visit(recipient, library, errors);
  await saved.show.tap();
  await saved.checkList(merged);
  await saved.frame.locator('[data-raven-language="en"]').first().tap();
  await expect(saved.shelf).toHaveAttribute('dir','ltr');
  await expect(saved.show).toContainText('My tape');
  await saved.checkList(merged);
  await expect(saved.pick('short-5')).toContainText('Impossible Lift');
  await expect(saved.edit).toHaveAttribute('aria-pressed','false');
  await saved.pick('entry-road-121').tap();
  await saved.page.waitForURL(url => url.pathname.endsWith('/raven/') && url.hash === '#entry-121');
  await expect(saved.frame.frameLocator('#file-view iframe').locator('.wave-soundlab')).toBeVisible();
  await saved.page.goBack();
  await expect(saved.show).toHaveAttribute('aria-pressed','true');
  await saved.checkList(merged);

  // A preset is also a preview and must leave the existing tape intact.
  await saved.frame.locator('#list-presets').tap();
  const preset = saved.frame.locator('#tapes-panel a').first();
  const hash = await preset.getAttribute('href');
  assert.match(hash, /^#mix=.+,.+/);
  await preset.tap();
  await saved.page.waitForURL(url => url.hash === hash);
  const presetIds = hash.slice('#mix='.length).split(',');
  await saved.checkList(presetIds.map(id => (/^\d+$/.test(id) ? 'short-' : 'entry-') + id));
  await saved.show.tap();
  await saved.checkList(merged);
  await saved.edit.tap();
  for (const id of merged) await saved.pick(id).tap();
  // Deleting the final pick restores the whole shelf for the next selection.
  await expect(saved.show).toHaveAttribute('aria-pressed','false');
  await expect(saved.shelf.locator(':scope > a')).toHaveCount(473);
  await expect(saved.frame.locator('#list-share')).toBeHidden();
  await saved.pick('entry-bell').tap();
  await saved.edit.tap();
  await saved.show.tap();
  await saved.checkList(['entry-bell']);
  assert.deepEqual(errors, []);
});

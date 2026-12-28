// CHROMIUM_PATH=/usr/bin/chromium node --test tests/featured-games.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFile} = require('node:fs/promises');
const path = require('node:path');
const {chromium, expect} = require('playwright/test');

const root = path.resolve(__dirname, '..');
const base = 'http://127.0.0.1/abdulrhman/';
const home = base + 'raven/';
const games = [
  ['games/deleted-name-night/', 'ليلة الاسم المحذوف', 'The Deleted Name Night'],
  ['games/night-of-the-raven/', 'ليلة الغراب', 'Night of the Raven'],
  ['ravnrise/', 'صعود رايفن', 'RAVEN Rise'],
  ['games/space-worm/', 'مسار الظلال', 'Trail of Shadows']
];

// Serve the actual entry documents and bridge. Omit just the game engines
// so routing tests require neither WebGL nor a large Godot/WASM download.
async function fixture(route) {
  const url = new URL(route.request().url());
  if (!url.href.startsWith(base) || route.request().resourceType() === 'media') return route.abort();
  if (route.request().resourceType() === 'image' && !url.pathname.includes('/game-icons/') && !url.pathname.includes('/game-covers/')) return route.abort();
  const pathname = url.pathname.slice(new URL(base).pathname.length);
  const file = path.resolve(root, pathname, pathname.endsWith('/') ? 'index.html' : '');
  if (!file.startsWith(root + path.sep)) return route.abort();
  if (games.some(([dest]) => pathname === 'raven/' + dest)) {
    const html = await readFile(file, 'utf8');
    const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,
      tag => tag.includes('site-bridge.js') ? tag : '');
    return route.fulfill({contentType:'text/html;charset=utf-8', body});
  }
  return route.fulfill({path:file});
}

async function checkIcons(container, lang, columns, standalone = false) {
  // ملفات الظل stands beside the four games on the entrance; home-files.cjs covers it.
  const links = container.locator('a.gameIcon[data-game]');
  await expect(links).toHaveCount(4);
  await expect(links.locator('strong')).toHaveText(games.map(row => row[lang === 'en' ? 2 : 1]));
  // The covers are lazy: they load as the visitor comes near them.
  await links.first().scrollIntoViewIfNeeded();
  const artwork = await links.evaluateAll(async links => {
    await Promise.all(links.map(link => link.querySelector('img').decode()));
    return links.map(link => {
      const image = link.querySelector('img');
      const rect = image.getBoundingClientRect();
      return {href:link.href, target:link.target, src:image.currentSrc,
        width:rect.width, height:rect.height, top:Math.round(rect.top)};
    });
  });
  for (const [i, image] of artwork.entries()) {
    const [dest] = games[i];
    const target = new URL(image.href);
    if (standalone) {
      assert.equal(target.href, home + dest);
      assert.equal(image.target, dest === 'ravnrise/' ? '_top' : '');
    } else {
      assert.equal(target.origin + target.pathname, home);
      assert.equal(target.hash, '#game-' + dest.split('/').at(-2));
      assert.ok(!image.target || image.target === '_self');
    }
    const art = home + 'assets/game-icons/' + dest.split('/').at(-2);
    assert.ok([art + '.webp', art + '-sm.webp'].includes(image.src), image.src);
    assert.ok(image.width >= 44 && Math.abs(image.width - image.height) < 1, dest);
  }
  assert.equal(artwork.filter(item => item.top === artwork[0].top).length, columns);
}

function atHome(hash) {
  return url => url.origin + url.pathname === home && url.hash === hash;
}

async function openGame(page, slug) {
  const hall = page.frameLocator('#site-content');
  await page.waitForURL(atHome('#game-' + slug));
  await expect(page.locator('#archive-entry-gate')).toHaveCount(0);
  const dialog = hall.locator('#game-dialog[open]');
  await expect(dialog.locator('#game-close')).toBeVisible();
  assert.equal(await dialog.evaluate(el => el.inert), false, 'the active dialog must accept pointer and keyboard input');
  await expect(dialog.locator('iframe')).toBeVisible();
  await expect(page.locator('.site-player')).toBeHidden();
  return dialog.frameLocator('iframe');
}

async function backToGrid(page) {
  const hall = page.frameLocator('#site-content');
  await page.waitForURL(atHome('#games'));
  await expect(hall.locator('#game-dialog')).toBeHidden();
  await expect(hall.locator('#game-dialog iframe')).toHaveCount(0);
  await expect(page.locator('.site-player')).toBeVisible();
  await expect(hall.locator('#games')).toBeInViewport();
}

test('RAVEN plays featured and arcade games inside the homepage', async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  async function visit(t, width, lang = 'ar') {
    const touch = width < 640;
    const page = await browser.newPage({
      viewport:{width, height:touch ? 800 : 768}, deviceScaleFactor:touch ? 2 : 1,
      hasTouch:touch, isMobile:touch, reducedMotion:'reduce', locale:lang
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    t.after(async () => {
      await page.close();
      assert.deepEqual(errors, []);
    });
    page.setDefaultTimeout(9000);
    await page.route('**/*', fixture);
    return page;
  }

  await t.test('a fresh games link opens just the games in English', async t => {
    const page = await visit(t, 390, 'en');
    await page.goto(home + '?lang=en#games');
    const hall = page.frameLocator('#site-content');
    await expect(hall.locator('#library-groups [data-choice="games"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(hall.locator('#home-shelf > a')).toHaveCount(104);
    await expect(hall.locator('#home-count')).toContainText('/ 104');
  });

  await t.test('the 104 games shortcut filters the shelf and preserves search through game history', async t => {
    const page = await visit(t, 360);
    await page.goto(home + '?v=hall-1');
    const arcadeLink = page.locator('#archive-arcade');
    const target = new URL(await arcadeLink.getAttribute('href'), page.url());
    assert.equal(target.origin + target.pathname + target.hash, home + '#games');
    await arcadeLink.tap();
    await backToGrid(page);
    const hall = page.frameLocator('#site-content');
    const arcade = hall.locator('#games #home-arcade');
    const cards = arcade.locator('#home-shelf a.game');
    await expect(arcade.locator('#home-filter')).toHaveValue('games');
    await expect(arcade.locator('#home-shelf > a')).toHaveCount(104);
    await expect(arcade.locator('#home-shelf [data-group="games"]')).toHaveCount(4);
    await expect(cards).toHaveCount(100);
    await expect(cards.locator('img')).toHaveCount(100);
    const inventory = await cards.evaluateAll(async cards => {
      // Decode even the offscreen lazy artwork without scrolling the entire library.
      const images = cards.map(card => card.querySelector('img').src);
      await Promise.all(images.map(src => {
        const image = new Image();
        image.src = src;
        return image.decode();
      }));
      return {routes:cards.map(card => card.origin + card.pathname + card.hash),
        artwork:images};
    });
    assert.deepEqual(inventory.artwork, Array.from({length:100}, (_, i) =>
      home + 'assets/game-covers/' + String(i + 1).padStart(3, '0') + '.webp'));
    assert.deepEqual(inventory.routes, Array.from({length:100}, (_, i) => home + '#game-' + (i + 1)));
    const expand = arcade.locator('#home-expand');
    await expand.tap();
    await expect(expand).toHaveAttribute('aria-expanded', 'true');
    assert.ok(await cards.evaluateAll(items => items.at(-1).offsetTop - items[0].offsetTop > items[0].offsetHeight * 2));
    await expand.tap();
    await expect(expand).toHaveAttribute('aria-expanded', 'false');
    const filter = arcade.locator('#home-filter');
    await filter.selectOption('0');
    await expect(cards).toHaveCount(10);
    await filter.selectOption('all');
    await expect(cards).toHaveCount(100);
    const query = arcade.locator('#home-query');
    await query.fill('٧٩');
    await expect(cards).toHaveCount(1);
    const card = arcade.locator('a.game[href$="#game-79"]');
    await card.locator('img').tap();
    const game = await openGame(page, '79');
    await expect(game.locator('#stage .rn-table')).toBeVisible();
    await page.goBack();
    await backToGrid(page);
    await expect(filter).toHaveValue('all');
    await expect(query).toHaveValue('٧٩');
    await expect(card).toBeInViewport({ratio:1});
    await page.goForward();
    const reopened = await openGame(page, '79');
    await expect(reopened.locator('#stage .rn-table')).toBeVisible();
    await hall.locator('#game-close').tap();
    await backToGrid(page);
    await expect(card).toBeFocused();
    await expect(card).toBeInViewport({ratio:1});
    await query.clear();
    await expect(cards).toHaveCount(100);
  });

  await t.test('a shared game link opens directly and a victory reaches the home gallery', async t => {
    const page = await visit(t, 360);
    await page.goto(home + '#game-19');
    const game = await openGame(page, '19');
    // Match both sundial readings using the actual game controls.
    const hands = game.locator('#controls button');
    await hands.nth(1).tap();
    await hands.nth(2).tap();
    await expect(game.locator('#win')).toBeVisible();
    await game.locator('#next').tap();
    const next = await openGame(page, '20');
    await expect(next.locator('#serial')).toHaveText('20 / 100');
    const hall = page.frameLocator('#site-content');
    await hall.locator('#game-close').tap();
    await backToGrid(page);
    await expect(hall.locator('#home-progress')).toContainText('1 / 100');
    await hall.locator('#home-filter').selectOption('done');
    const completed = hall.locator('#home-shelf a.game');
    await expect(completed).toHaveCount(1);
    await expect(completed).toHaveAttribute('href', /#game-19$/);
    await page.reload();
    await expect(hall.locator('#home-progress')).toContainText('1 / 100');
  });

  for (const width of [360, 1366]) for (const lang of ['ar','en']) {
    const touch = width < 640;
    const gate = touch ? lang === 'ar' : lang === 'en';
    await t.test((gate ? 'gate' : 'hall') + ' · ' + width + ' · ' + lang, async t => {
      const page = await visit(t, width, lang);
      const welcome = page.locator('#archive-entry-gate .featuredGames');
      const hall = page.frameLocator('#site-content');
      const featured = hall.locator('#games #featured-games');
      for (const [index, [dest]] of games.entries()) {
        if (gate || index === 0) {
          await page.goto(home + '?v=hall-1&lang=' + lang);
          await checkIcons(welcome, lang, 4);
          if (!gate) await page.locator('#archive-skip').click();
        }
        if (!gate) await checkIcons(featured, lang, touch ? 2 : 4);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        const soundtrack = await page.locator('#site-soundtrack').elementHandle();
        const icon = (gate ? welcome : featured).locator('[data-game] .gameArt').nth(index);
        if (touch) await icon.tap(); else await icon.click();
        const game = await openGame(page, dest.split('/').at(-2));
        const canvas = ['games/night-of-the-raven/', 'ravnrise/'].includes(dest) ? '#canvas' : '#game';
        await expect(game.locator(canvas)).toBeAttached();
        assert.equal(await game.locator('body').evaluate(() => location.pathname), new URL(home + dest).pathname);
        await hall.locator('#game-close').click();
        await backToGrid(page);
        if (touch) await expect(featured).toBeInViewport({ratio:1});
        assert.ok(await soundtrack.evaluate(track => track === document.querySelector('#site-soundtrack')));
        await soundtrack.dispose();
        if (gate) await page.evaluate(() => sessionStorage.removeItem('raven_studio_ident_v1'));
      }
    });
  }

  await t.test('missing widescreen covers fall back to the correct original artwork', async t => {
    const page = await visit(t, 390);
    await page.route('**/game-covers/*.webp', route => route.abort());
    await page.goto(home + '#home-arcade');
    const frame = page.frameLocator('#site-content');
    await frame.locator('#home-filter').selectOption('games');
    const first = frame.locator('#short-1 img');
    const rise = frame.locator('#entry-ravnrise img');
    await rise.scrollIntoViewIfNeeded();
    await expect(first).toHaveAttribute('src', /^data:image\/svg/);
    await expect(rise).toHaveAttribute('src', /game-icons\/ravnrise-sm\.webp$/);
    await first.evaluate(image => image.decode());
    await rise.evaluate(image => image.decode());
  });

  await t.test('standalone arcade links still play and return to the selected card', async t => {
    const page = await visit(t, 360);
    await page.goto(home + 'arcade/');
    await checkIcons(page.locator('#library .featuredGames'), 'ar', 2, true);
    await expect(page.locator('#shelf .game img')).toHaveCount(100);
    const card = page.locator('.game[href="#79"]');
    await card.locator('img').tap();
    await expect(page.locator('#stage .rn-table')).toBeVisible();
    await page.locator('#back').tap();
    await expect(card).toBeFocused();
    await expect(card).toBeInViewport({ratio:1});
  });
});

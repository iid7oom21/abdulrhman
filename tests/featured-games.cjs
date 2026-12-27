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
  if (route.request().resourceType() === 'image' && !url.pathname.includes('/game-icons/')) return route.abort();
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

async function checkIcons(container, lang, columns) {
  const links = container.locator('a.gameIcon');
  await expect(links).toHaveCount(4);
  await expect(links.locator('strong')).toHaveText(games.map(row => row[lang === 'en' ? 2 : 1]));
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
    assert.equal(image.href, home + dest);
    assert.equal(image.target, dest === 'ravnrise/' ? '_top' : '');
    const art = home + 'assets/game-icons/' + dest.split('/').at(-2);
    assert.ok([art + '.webp', art + '-sm.webp'].includes(image.src), image.src);
    assert.ok(image.width >= 44 && Math.abs(image.width - image.height) < 1, dest);
  }
  assert.equal(artwork.filter(item => item.top === artwork[0].top).length, columns);
}

test('the first visit and the hall offer four direct game routes', async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(() => browser.close());
  await t.test('the arcade shows all icons and returns to the selected game', async () => {
    const page = await browser.newPage({viewport:{width:360,height:780}, hasTouch:true, isMobile:true, reducedMotion:'reduce'});
    try {
      await page.route('**/*', fixture);
      await page.goto(home + '?v=hall-1');
      await page.locator('#archive-arcade').tap();
      const frame = page.frameLocator('#site-content');
      await checkIcons(frame.locator('#library .featuredGames'), 'ar', 2);
      await expect(frame.locator('#shelf .game img')).toHaveCount(100);
      const card = frame.locator('.game[href="#79"]');
      await card.locator('img').tap();
      await expect(frame.locator('#stage .rn-table')).toBeVisible();
      await frame.locator('#back').tap();
      await expect(card).toBeFocused();
      await expect(card).toBeInViewport({ratio:1});
    } finally {
      await page.close();
    }
  });
  for (const width of [360, 1366]) for (const lang of ['ar','en']) {
    const touch = width < 640;
    const gate = touch ? lang === 'ar' : lang === 'en';
    await t.test((gate ? 'gate' : 'hall') + ' · ' + width + ' · ' + lang, async () => {
      const context = await browser.newContext({
        viewport:{width, height:touch ? 800 : 768}, deviceScaleFactor:touch ? 2 : 1,
        hasTouch:touch, isMobile:touch, reducedMotion:'reduce'
      });
      try {
        await context.route('**/*', fixture);
        const page = await context.newPage();
        page.setDefaultTimeout(7000);
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        for (const [index, [dest]] of games.entries()) {
          await page.goto(home + '?v=hall-1&lang=' + lang);
          const welcome = page.locator('#archive-entry-gate .featuredGames');
          const frame = page.frameLocator('#site-content');
          const hall = frame.locator('#featured-games');
          if (gate || index === 0) await checkIcons(welcome, lang, 4);
          if (!gate) await page.locator('#archive-skip').click();
          if (!gate) await checkIcons(hall, lang, touch ? 2 : 4);
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          await page.evaluate(() => {window.entryTrack = document.querySelector('#site-soundtrack');});
          const icon = (gate ? welcome : hall).locator('.gameArt').nth(index);
          if (touch) await icon.tap(); else await icon.click();
          await page.waitForURL(home + dest);
          if (dest === 'ravnrise/') {
            await expect(page.locator('#canvas')).toBeAttached();
            await expect(page.locator('#site-content')).toHaveCount(0);
          } else {
            await expect(frame.locator(dest === 'games/night-of-the-raven/' ? '#canvas' : '#game')).toBeAttached();
            assert.equal(await frame.locator('body').evaluate(() => location.pathname), new URL(home + dest).pathname);
            await expect(page.locator('#archive-entry-gate')).toHaveCount(0);
            assert.equal(await page.evaluate(() => window.entryTrack && window.entryTrack === document.querySelector('#site-soundtrack')), true);
          }
          await page.evaluate(() => sessionStorage.removeItem('raven_studio_ident_v1'));
        }
        assert.deepEqual(errors, []);
      } finally {
        await context.close();
      }
    });
  }
});

// Hall layout v2 and the games & plans section on raven/content.html.
// Presentation only: the hero film, its sources, and every media reference
// must stay byte-identical to the published page.
// NODE_PATH=<Playwright installation> node --test tests/hall-layout-games.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium, expect } = require('playwright/test');

const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg' };
const HERO_SOURCES = [
  '../assets/film/raven-wings-tall.av1.mp4?v=flight-2',
  '../assets/film/raven-wings-tall.hevc.mp4?v=flight-2',
  '../assets/film/raven-wings-tall.mp4?v=flight-2',
  '../assets/film/raven-wings-wide.av1.mp4?v=flight-2',
  '../assets/film/raven-wings-wide.hevc.mp4?v=flight-2',
  '../assets/film/raven-wings-wide.mp4?v=flight-2',
];

test('hall layout v2: games and plans, clear footer, untouched film', async t => {
  const server = http.createServer(async (request, response) => {
    const route = new URL(request.url, 'http://localhost').pathname;
    const file = path.resolve(root, '.' + route, route.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(root + path.sep)) return response.writeHead(404).end();
    try { response.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream'); response.end(await fs.readFile(file)); }
    catch { response.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  t.after(async () => { await browser.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); });

  async function visit({ width = 1366, height = 768, lang = 'ar' }, run) {
    const touch = width < 1000;
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, locale: lang === 'en' ? 'en-US' : 'ar-SA', reducedMotion: 'reduce' });
    await context.addInitScript(() => sessionStorage.setItem('raven_studio_ident_v1', '1'));
    const page = await context.newPage(), errors = [];
    page.setDefaultTimeout(12000);
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
    try {
      await page.goto(`${origin}/raven/?lang=${lang}`, { waitUntil: 'load' });
      await run(page.frameLocator('#site-content'));
      assert.deepEqual(errors, [], 'no runtime page errors');
    } finally { await context.close(); }
  }

  await t.test('ar desktop: six game cards, three plan steps, film untouched', () => visit({}, async home => {
    await expect(home.locator('#games-plans-title')).toHaveText('ألعاب وخطط رايفن');
    await expect(home.locator('.visitPlan li')).toHaveCount(3);
    await expect(home.locator('.gp-card')).toHaveCount(6);
    const hrefs = await home.locator('.gp-card').evaluateAll(cards => cards.map(card => card.getAttribute('href')));
    assert.ok(hrefs[1].includes('./after-show/?lang=ar'), hrefs[1]);
    assert.ok(hrefs[3].includes('lang=ar'), hrefs[3]);
    assert.ok(hrefs[5].includes('lang=ar'), hrefs[5]);
    const sources = await home.locator('#ravenHeroMotion source').evaluateAll(nodes => nodes.map(node => node.getAttribute('src')));
    assert.deepEqual(sources, HERO_SOURCES);
    // Character names are already each card's <strong>; alt must not repeat them.
    assert.equal(await home.locator('img[data-dn-alt="jonasName"]').getAttribute('alt'), '');
    assert.equal(await home.locator('img[data-dn-alt="claireName"]').getAttribute('alt'), '');
    assert.notEqual(await home.locator('img[data-dn-alt="tableAlt"]').getAttribute('alt'), '');
    // Discord copies a username: a button, never a link to "#".
    await expect(home.locator('button[data-rvn-discord-copy]')).toHaveCount(1);
    await expect(home.locator('a[data-rvn-discord-copy]')).toHaveCount(0);
    await expect(home.locator('#ravenNavPanel a[href="#games-plans"]')).toHaveCount(1);
    await expect(home.locator('#rvnSeriesToggle,#rvnSeriesPanel')).toHaveCount(0);
    await expect(home.locator('#eden .edenDoor')).toBeVisible();
    await expect(home.locator('#eden-play')).toHaveText('العب مع الذكاء الاصطناعي');
    await expect(home.locator('#eden-name')).toContainText('إيدن');
    await expect(home.locator('#raven-17 .rvnHeroWatch')).toBeVisible();
    await expect(home.locator('.episodeRow')).toBeHidden();
    await home.locator('#visit-routes > summary').click();
    await expect(home.locator('.episodeRow')).toBeVisible();
    await expect(home.locator('.episodeRow .reelFrame')).toHaveCount(3);
  }));

  await t.test('ar desktop: footer privacy link remains readable above the player', () => visit({}, async home => {
    const view = await home.locator('html').evaluate(async html => {
      await document.fonts.ready;
      html.scrollTo(0, html.scrollHeight);
      const link = document.querySelector('.rvnFootPrivacy');
      const box = link.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return {
        clearance: innerHeight - box.bottom,
        linkBottom: box.bottom, hitIsLink: !!link.contains(hit) || hit === link,
      };
    });
    assert.ok(view.clearance >= 16, `space below the link ${view.clearance}`);
    assert.ok(view.hitIsLink, 'privacy link is the top element at its centre');
  }));

  await t.test('en desktop: the new section translates with the page', () => visit({ lang: 'en' }, async home => {
    await expect(home.locator('#games-plans-title')).toHaveText('RAVEN games and plans');
    await expect(home.locator('#rvnSeriesToggle')).toHaveCount(0);
    await expect(home.locator('#eden-name')).toContainText('Eden');
    await expect(home.locator('#eden-play')).toContainText('Play with RAVEN AI');
    await expect(home.locator('.gp-card')).toHaveCount(6);
    const hrefs = await home.locator('.gp-card').evaluateAll(cards => cards.map(card => card.getAttribute('href')));
    assert.ok(hrefs[3].includes('lang=en'), hrefs[3]);
  }));

  await t.test('ar phone: cards stack in one column without sideways scrolling', () => visit({ width: 390, height: 844 }, async home => {
    await home.locator('#visit-routes > summary').click();
    const view = await home.locator('html').evaluate(html => ({
      overflow: html.scrollWidth - innerWidth,
      tops: [...document.querySelectorAll('.gp-card')].map(card => card.offsetTop),
    }));
    assert.ok(view.overflow <= 0, 'no sideways scrolling');
    assert.equal(new Set(view.tops).size, 6, 'every card on its own row');
  }));
});

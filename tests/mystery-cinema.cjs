// Verify what a player actually sees, including a language change mid-puzzle.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {serve, launch} = require('./mystery-helpers.cjs');

const collections = ['mystery', 'mystery-b2', 'deduction-b3', 'casebook'];

test('each of the twenty mysteries has a bilingual card, cover, story, stage and hint', {timeout: 180000}, async t => {
  const site = await serve(t) + '/raven/late-night/';
  const browser = await launch(t);
  const page = await browser.newPage({viewport:{width:320, height:700}, reducedMotion:'reduce', hasTouch:true});
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('response', res => { if (res.status() >= 400) errors.push(res.url()); });
  const changeLanguage = () => page.locator('[data-night-language]').click();
  const slugs = new Set();
  for (const collection of collections) {
    const {default: stories} = await import('../raven/late-night/' + collection + '/stories.js');
    assert.equal(Object.keys(stories).length, 5);
    const hub = collection === 'mystery' ? '' : collection + '.html';
    await page.goto(site + hub + '?lang=ar');
    for (const lang of ['ar', 'en']) {
      for (const [id, story] of Object.entries(stories)) {
        const card = page.locator('.night-bench a[href*="/' + id + '.html?"]').last();
        assert.ok((await card.textContent()).includes(story.title[lang]), id + ' ' + lang);
        const thumb = page.locator('img[src*="/thumbs/' + id + '.webp"]').last();
        assert.equal(await thumb.evaluate(async img => {
          img.loading = 'eager';
          await img.decode();
          return img.naturalWidth;
        }), 520, id);
      }
      if (lang === 'ar') await changeLanguage();
    }
    for (const [id, story] of Object.entries(stories)) {
      slugs.add(id);
      await page.goto(site + id + '.html?lang=ar');
      const hero = page.locator('.night-location');
      assert.deepEqual(await hero.evaluate(async img => {
        await img.decode();
        return [new URL(img.src).pathname.split('/').pop(), img.naturalWidth, img.naturalHeight];
      }), [id + '.webp', 1280, 720], id);
      for (const lang of ['ar','en']) {
        assert.equal(await page.locator('h1').textContent(), story.title[lang], id);
        const opening = await page.locator('.cinema-story').textContent();
        for (const line of [...story.hook, story.stakes]) assert.ok(opening.includes(line[lang]), id);
        assert.ok(!opening.includes(story.twist[lang]), id + ' must not reveal the ending');
        if (lang === 'ar') await changeLanguage();
      }
      await page.locator('[data-focus-key$="-start"]').first().click();
      const stage = page.locator('.cinema-stage');
      assert.ok((await stage.evaluate(el => getComputedStyle(el).backgroundImage))
        .includes('/art/' + id + '/scene-1.webp'), id);
      await page.locator('[data-focus-key$="-hint"]').first().click();
      for (const lang of ['en','ar']) {
        assert.equal(await page.locator('.cinema-level p').last().textContent(), story.levels[0].intro[lang], id);
        assert.equal(await page.locator('.cinema-flavor').textContent(), story.hint[lang], id);
        assert.ok(await page.locator('.cinema-flavor + p').count(), id + ' retains the puzzle clue');
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id + ' ' + lang);
        if (lang === 'en') await changeLanguage();
      }
    }
  }
  assert.equal(slugs.size, 20);
  assert.deepEqual(errors, []);
});

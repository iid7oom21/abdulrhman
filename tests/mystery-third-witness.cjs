// الشاهد الثالث browser test. See mystery-helpers.cjs for the run command.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {serve, launch, open, draft, phase, seed, checkMobile} = require('./mystery-helpers.cjs');
const rules = () => import('../raven/late-night/mystery/third-witness-rules.js');
const ID = 'third-witness';

async function placeSolution(page, puzzle) {
  for (let s = 0; s < puzzle.n; s++) {
    const d = await draft(page, ID);
    if (d.game.placed[s] === puzzle.order[s]) continue;
    const e = puzzle.order[s];
    if (d.game.placed.includes(e)) {
      await page.locator('[data-focus-key="tw-slot-' + d.game.placed.indexOf(e) + '"]').click();
    }
    if ((await draft(page, ID)).game.picked !== e) await page.locator('[data-focus-key="tw-event-' + e + '"]').click();
    await page.locator('[data-focus-key="tw-slot-' + s + '"]').click();
  }
}

test('الشاهد الثالث: start, hint, failure, win all levels, language, reload, mobile overflow', {timeout: 180000}, async t => {
  const base = await serve(t);
  const browser = await launch(t);
  const {create} = await rules();
  const {page, errors} = await open(browser, base, ID);

  // Start
  assert.equal(await phase(page), 'intro');
  await page.locator('[data-focus-key="my-start"]').click();
  assert.equal(await phase(page), 'play');
  assert.equal(await page.locator('.tw-slot').count(), 4);
  assert.equal(await page.locator('.tw-witness').count(), 3);

  // Hint costs score later and marks a truthful witness.
  await page.locator('[data-focus-key="my-hint"]').click();
  assert.equal((await draft(page, ID)).hints, 1);
  assert.equal(await page.locator('.tw-witness[data-flag="truth"]').count(), 1);

  // Failure path: place a wrong timeline and confirm; contradictions light up.
  const s0 = await seed(page);
  let puzzle = create(0, s0);
  for (let s = 0; s < puzzle.n; s++) {
    const wrong = puzzle.order[(s + 1) % puzzle.n];
    const d = await draft(page, ID);
    if (d.game.placed.includes(wrong)) await page.locator('[data-focus-key="tw-slot-' + d.game.placed.indexOf(wrong) + '"]').click();
    await page.locator('[data-focus-key="tw-event-' + wrong + '"]').click();
    await page.locator('[data-focus-key="tw-slot-' + s + '"]').click();
  }
  assert.ok(await page.locator('.tw-claim[data-state="clash"]').count() > 0, 'contradictions light up');
  await page.locator('[data-focus-key="tw-submit"]').click();
  assert.equal(await phase(page), 'play');
  assert.equal((await draft(page, ID)).mistakes, 1);

  // Reload keeps the run.
  const before = await draft(page, ID);
  await page.reload();
  await page.locator('.my-game').waitFor();
  assert.equal(await phase(page), 'play');
  assert.deepEqual((await draft(page, ID)).game.placed, before.game.placed);
  assert.equal(await seed(page), s0);

  // Language switch keeps progress.
  await page.locator('[data-night-language]').click();
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
  assert.match(await page.locator('h1').innerText(), /Third Witness/);
  assert.deepEqual((await draft(page, ID)).game.placed, before.game.placed);
  await page.locator('[data-night-language]').click();

  // Full win path across three levels.
  for (let level = 0; level < 3; level++) {
    puzzle = create(level, await seed(page));
    assert.equal(await page.locator('.tw-slot').count(), puzzle.n);
    await placeSolution(page, puzzle);
    await page.locator('[data-focus-key="tw-submit"]').click();
    assert.equal(await phase(page), 'won', 'level ' + (level + 1));
    await page.locator('[data-focus-key="my-next"]').click();
  }
  assert.equal(await phase(page), 'done');
  const scores = (await draft(page, ID)).scores;
  assert.equal(scores.length, 3);
  assert.equal(scores[0], 100 - 20 - 10, 'hint and mistake cost score');
  assert.match(await page.locator('.my-results').innerText(), /النتيجة/);

  await checkMobile(page, assert);
  assert.deepEqual(errors, []);
});

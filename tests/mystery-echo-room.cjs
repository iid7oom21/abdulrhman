// غرفة تتنفّس browser test. See mystery-helpers.cjs for the run command.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {serve, launch, open, draft, phase, seed, checkMobile} = require('./mystery-helpers.cjs');
const ID = 'echo-room';

test('غرفة تتنفّس: start, visual mode, hint, failure, win all levels, language, reload, mobile overflow', {timeout: 180000}, async t => {
  const base = await serve(t);
  const browser = await launch(t);
  const {create} = await import('../raven/late-night/mystery/echo-room-rules.js');
  const {page, errors} = await open(browser, base, ID);

  assert.equal(await phase(page), 'intro');
  await page.locator('[data-focus-key="my-start"]').focus();
  await page.keyboard.press('Enter');
  assert.equal(await phase(page), 'play');
  let puzzle = create(0, await seed(page));
  assert.equal(await page.locator('.er-cell').count(), puzzle.size * puzzle.size);

  // Visual-only mode works without audio and shows meters after a ping.
  await page.locator('[data-focus-key="er-mode"]').click();
  assert.equal((await draft(page, ID)).game.visual, true);
  await page.locator('[data-focus-key="er-listen"]').click();
  assert.equal((await draft(page, ID)).game.heard.length, 1);
  assert.equal(await page.locator('.er-bar').count(), 3);

  // Hint
  await page.locator('[data-focus-key="my-hint"]').click();
  assert.equal((await draft(page, ID)).hints, 1);
  assert.equal(await page.locator('.my-hints p').count(), 1);

  // Failure path: exhaust attempts on wrong cells.
  const src = puzzle.source.y * puzzle.size + puzzle.source.x;
  const wrong = src === 0 ? 1 : 0;
  for (let i = 0; i < puzzle.attempts; i++) {
    await page.locator('[data-focus-key="er-cell-' + wrong + '"]').click();
    await page.locator('[data-focus-key="er-confirm"]').click();
  }
  assert.equal(await phase(page), 'lost');
  assert.equal(await page.locator('.er-cell[data-reveal="source"]').count(), 1);
  await page.locator('[data-focus-key="my-next"]').click();
  assert.equal(await page.locator('.my-game').getAttribute('data-level'), '2');

  // Reload keeps level and visual mode.
  await page.reload();
  await page.locator('.my-game').waitFor();
  assert.equal(await page.locator('.my-game').getAttribute('data-level'), '2');
  assert.equal((await draft(page, ID)).game.visual, true);

  // Language switch
  await page.locator('[data-night-language]').click();
  assert.equal(await page.evaluate(() => document.documentElement.dir), 'ltr');
  assert.match(await page.locator('h1').innerText(), /The Breathing Room/);
  assert.equal(await page.locator('.my-game').getAttribute('data-level'), '2');
  await page.locator('[data-night-language]').click();

  // Win levels 2 and 3, using side listening posts and keyboard on the grid.
  for (let level = 1; level < 3; level++) {
    puzzle = create(level, await seed(page));
    assert.ok(puzzle.posts.length >= 2);
    await page.locator('[data-focus-key="er-post-1"]').click();
    await page.locator('[data-focus-key="er-listen"]').click();
    const cell = page.locator('[data-focus-key="er-cell-' + (puzzle.source.y * puzzle.size + puzzle.source.x) + '"]');
    await cell.focus();
    await page.keyboard.press('Enter');
    await page.locator('[data-focus-key="er-confirm"]').click();
    assert.equal(await phase(page), 'won', 'level ' + (level + 1));
    await page.locator('[data-focus-key="my-next"]').click();
  }
  assert.equal(await phase(page), 'done');
  const scores = (await draft(page, ID)).scores;
  assert.deepEqual(scores.slice(1), [100, 100]);
  assert.equal(scores[0], 0);

  await checkMobile(page, assert);
  assert.deepEqual(errors, []);
});

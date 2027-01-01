// بصمة لا تموت browser test. See mystery-b2-helpers.cjs for the run command.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {serve, launch, open, draft, phase, level, seed, key, start, checkMobile, switchLanguageKeepsState, shot} = require('./mystery-b2-helpers.cjs');
const ID = 'ink-fingerprint';

test('بصمة لا تموت: start, hint, three wrong matches, keyboard, win all levels, language, reload, mobile overflow', {timeout: 300000}, async t => {
  const base = await serve(t);
  const browser = await launch(t);
  const rules = await import('../raven/late-night/mystery-b2/ink-fingerprint-rules.js');
  const {page, errors} = await open(browser, base, ID);
  await start(page, assert);
  const sd = await seed(page);
  let puzzle = rules.create(0, sd);
  assert.equal(await page.locator('.fp-card').count(), puzzle.cards.length);
  assert.ok(puzzle.cards.every(c => c.ridges >= 1 && c.ridges <= 4), 'ink dots are countable 1-4');
  await page.waitForTimeout(300);
  // Canvases are painted (not blank).
  const painted = await page.locator('.fp-target').evaluate(cv => {
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    const colors = new Set();
    for (let i = 0; i < d.length; i += 16) colors.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]);
    return colors.size;
  });
  assert.ok(painted > 3, 'print is drawn');

  // Rule out and restore a card.
  const other = puzzle.answer === 0 ? 1 : 0;
  await key(page, 'fp-rule-' + other).click();
  assert.deepEqual((await draft(page, ID)).game.ruled, [other]);
  await key(page, 'fp-rule-' + other).click();
  assert.deepEqual((await draft(page, ID)).game.ruled, []);

  // Hint rules out a wrong card.
  await key(page, 'my-hint').click();
  assert.equal((await draft(page, ID)).hints, 1);
  assert.equal((await draft(page, ID)).game.ruled.length, 1);
  await shot(page, ID);

  // Failure: three wrong matches.
  const wrong = puzzle.cards.map((_, i) => i).filter(i => i !== puzzle.answer);
  for (let i = 0; i < 3; i++) {
    const card = wrong[i % wrong.length];
    if ((await draft(page, ID)).game.ruled.includes(card)) await key(page, 'fp-rule-' + card).click();
    await key(page, 'fp-card-' + card).click();
    await key(page, 'fp-confirm').click();
  }
  assert.equal(await phase(page), 'lost');
  await key(page, 'my-next').click();
  assert.equal(await level(page), 2);

  for (let l = 1; l < 3; l++) {
    puzzle = rules.create(l, sd);
    if ((await draft(page, ID)).game.ruled.includes(puzzle.answer)) await key(page, 'fp-rule-' + puzzle.answer).click();
    await key(page, 'fp-card-' + puzzle.answer).focus();
    await page.keyboard.press('Enter');
    await key(page, 'fp-confirm').click();
    assert.equal(await phase(page), 'won', 'level ' + (l + 1));
    await key(page, 'my-next').click();
  }
  assert.equal(await phase(page), 'done');
  assert.deepEqual((await draft(page, ID)).scores, [0, 100, 100]);

  await page.reload({timeout: 60000});
  await page.locator('.my-game').waitFor();
  assert.equal(await phase(page), 'done');
  await switchLanguageKeepsState(page, assert, /The Impression That Remains/);
  await checkMobile(page, assert);
  assert.deepEqual(errors, []);
});

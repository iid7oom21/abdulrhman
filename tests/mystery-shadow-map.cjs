// حيث يسقط الظل browser test. See mystery-helpers.cjs for the run command.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {serve, launch, open, draft, phase, seed, checkMobile} = require('./mystery-helpers.cjs');
const ID = 'shadow-map';

test('حيث يسقط الظل: start, hint, failure, win all levels, language, reload, mobile overflow', {timeout: 180000}, async t => {
  const base = await serve(t);
  const browser = await launch(t);
  const {create, answerDir, HOURS, POINTS} = await import('../raven/late-night/mystery/shadow-map-rules.js');
  const {page, errors} = await open(browser, base, ID);

  assert.equal(await phase(page), 'intro');
  await page.locator('[data-focus-key="my-start"]').click();
  assert.equal(await phase(page), 'play');
  let puzzle = create(0, await seed(page));
  const drawn = await page.locator('canvas.my-canvas').evaluate(c => {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    const set = new Set();
    for (let i = 0; i < d.length; i += 400) set.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]);
    return set.size;
  });
  assert.ok(drawn > 4, 'scene is drawn');

  await page.locator('[data-focus-key="my-hint"]').click();
  assert.equal((await draft(page, ID)).hints, 1);

  // Failure path: three wrong deductions end the level.
  const badHour = HOURS[0].find(h => h !== puzzle.hour);
  const badDir = POINTS[0].find(d => d !== answerDir(puzzle));
  for (let i = 0; i < 3; i++) {
    await page.locator('[data-focus-key="sm-hour-' + badHour + '"]').click();
    await page.locator('[data-focus-key="sm-dir-' + badDir + '"]').click();
    await page.locator('[data-focus-key="sm-submit"]').click();
  }
  assert.equal(await phase(page), 'lost');
  await page.locator('[data-focus-key="my-next"]').click();

  await page.reload();
  await page.locator('.my-game').waitFor();
  assert.equal(await page.locator('.my-game').getAttribute('data-level'), '2');

  await page.locator('[data-night-language]').click();
  assert.match(await page.locator('h1').innerText(), /Where the Shadow Falls/);
  await page.locator('[data-night-language]').click();

  for (let level = 1; level < 3; level++) {
    puzzle = create(level, await seed(page));
    await page.locator('[data-focus-key="sm-hour-' + puzzle.hour + '"]').click();
    await page.locator('[data-focus-key="sm-dir-' + answerDir(puzzle) + '"]').click();
    await page.locator('[data-focus-key="sm-submit"]').click();
    assert.equal(await phase(page), 'won', 'level ' + (level + 1));
    await page.locator('[data-focus-key="my-next"]').click();
  }
  assert.equal(await phase(page), 'done');
  assert.deepEqual((await draft(page, ID)).scores, [0, 100, 100]);

  await checkMobile(page, assert);
  assert.deepEqual(errors, []);
});

// الثانية المفقودة browser test. See mystery-helpers.cjs for the run command.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {serve, launch, open, draft, phase, seed, checkMobile} = require('./mystery-helpers.cjs');
const ID = 'lost-montage';
const sorted = order => order.every((id, i) => id === i);

async function sortFrames(page) {
  for (let guard = 0; guard < 40; guard++) {
    const order = (await draft(page, ID)).game.order;
    const i = order.findIndex((id, idx) => id !== idx);
    if (i === -1) return;
    const j = order.indexOf(i);
    await page.locator('[data-focus-key="lm-frame-' + i + '"]').click();
    await page.locator('[data-focus-key="lm-frame-' + j + '"]').click();
  }
  throw new Error('could not sort');
}

test('الثانية المفقودة: start, hint, failure, win all levels, language, reload, mobile overflow', {timeout: 180000}, async t => {
  const base = await serve(t);
  const browser = await launch(t);
  const {create} = await import('../raven/late-night/mystery/lost-montage-rules.js');
  const {page, errors} = await open(browser, base, ID);

  assert.equal(await phase(page), 'intro');
  await page.locator('[data-focus-key="my-start"]').click();
  assert.equal(await phase(page), 'play');
  let puzzle = create(0, await seed(page));
  assert.equal(await page.locator('.lm-frame').count(), puzzle.n);
  const shuffled = (await draft(page, ID)).game.order;
  assert.ok(!sorted(shuffled), 'frames start shuffled');

  // Keyboard move: focus a move button and press Enter.
  await page.locator('[data-focus-key="lm-next-0"]').focus();
  await page.keyboard.press('Enter');
  assert.equal((await draft(page, ID)).game.order[1], shuffled[0]);

  // Hint locks the first frame.
  await page.locator('[data-focus-key="my-hint"]').click();
  assert.equal((await draft(page, ID)).hints, 1);
  assert.equal(await page.locator('.lm-frame[data-locked="true"]').count(), 1);

  // Failure: submit wrong orders until attempts run out.
  for (let i = 0; i < 3 && (await phase(page)) === 'play'; i++) {
    if (sorted((await draft(page, ID)).game.order)) {
      // Swap two unlocked frames so the order becomes wrong.
      await page.locator('[data-focus-key="lm-next-1"]').click();
    }
    assert.ok(!sorted((await draft(page, ID)).game.order));
    await page.locator('[data-focus-key="lm-submit"]').click();
  }
  assert.equal(await phase(page), 'lost');
  await page.locator('[data-focus-key="my-next"]').click();

  await page.reload();
  await page.locator('.my-game').waitFor();
  assert.equal(await page.locator('.my-game').getAttribute('data-level'), '2');

  await page.locator('[data-night-language]').click();
  assert.match(await page.locator('h1').innerText(), /The Missing Second/);
  await page.locator('[data-night-language]').click();

  for (let level = 1; level < 3; level++) {
    puzzle = create(level, await seed(page));
    assert.equal(await page.locator('.lm-frame').count(), puzzle.n);
    await sortFrames(page);
    await page.locator('[data-focus-key="lm-submit"]').click();
    assert.equal(await phase(page), 'won', 'level ' + (level + 1));
    await page.locator('[data-focus-key="my-next"]').click();
  }
  assert.equal(await phase(page), 'done');
  const scores = (await draft(page, ID)).scores;
  assert.equal(scores[0], 0);
  assert.equal(scores[1], 100);
  assert.equal(scores[2], 100);

  await checkMobile(page, assert);
  assert.deepEqual(errors, []);
});

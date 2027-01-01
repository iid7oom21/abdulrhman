// الخزنة تتذكّر browser test. See mystery-helpers.cjs for the run command.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {serve, launch, open, draft, phase, seed, checkMobile} = require('./mystery-helpers.cjs');
const ID = 'memory-lock';

async function enter(page, code, keyboard) {
  for (let i = 0; i < code.length; i++) {
    if (keyboard) await page.keyboard.press(String(code[i]));
    else await page.locator('[data-focus-key="ml-key-' + code[i] + '"]').click();
  }
}

test('الخزنة تتذكّر: start, hint, failure, win all levels, language, reload, mobile overflow', {timeout: 180000}, async t => {
  const base = await serve(t);
  const browser = await launch(t);
  const {create, candidates} = await import('../raven/late-night/mystery/memory-lock-rules.js');
  const {page, errors} = await open(browser, base, ID);

  assert.equal(await phase(page), 'intro');
  await page.locator('[data-focus-key="my-start"]').click();
  assert.equal(await phase(page), 'play');
  let puzzle = create(0, await seed(page));
  assert.equal(candidates(puzzle).length, 1, 'exactly one code fits one lie');
  assert.equal(await page.locator('.ml-log tr').count(), puzzle.clues.length + 1);

  await page.locator('[data-focus-key="my-hint"]').click();
  assert.equal((await draft(page, ID)).hints, 1);
  assert.equal(await page.locator('.ml-log tr[data-flag="true"]').count(), 1);

  const wrong = puzzle.code.map(d => (d % puzzle.symbols) + 1);
  for (let i = 0; i < 3; i++) {
    await enter(page, wrong, false);
    await page.locator('[data-focus-key="ml-open"]').click();
  }
  assert.equal(await phase(page), 'lost');
  assert.match(await page.locator('.my-live').innerText(), /انتهت المحاولات/);
  assert.equal(await page.locator('.my-level-end .cinema-story').count(), 1);
  await page.locator('[data-focus-key="my-next"]').click();

  await page.reload();
  await page.locator('.my-game').waitFor();
  assert.equal(await page.locator('.my-game').getAttribute('data-level'), '2');

  await page.locator('[data-night-language]').click();
  assert.match(await page.locator('h1').innerText(), /The Safe Remembers/);
  await page.locator('[data-night-language]').click();

  for (let level = 1; level < 3; level++) {
    puzzle = create(level, await seed(page));
    assert.equal(candidates(puzzle).length, 1);
    await page.locator('[data-focus-key="ml-pos-0"]').click();
    await enter(page, puzzle.code, level === 2);
    assert.deepEqual((await draft(page, ID)).game.entry, puzzle.code);
    await page.locator('[data-focus-key="ml-open"]').click();
    assert.equal(await phase(page), 'won', 'level ' + (level + 1));
    await page.locator('[data-focus-key="my-next"]').click();
  }
  assert.equal(await phase(page), 'done');
  const {default: stories} = await import('../raven/late-night/mystery/stories.js');
  assert.equal(await page.locator('.cinema-twist p').textContent(), stories[ID].twist.ar);
  await page.locator('[data-night-language]').click();
  assert.equal(await page.locator('.cinema-twist p').textContent(), stories[ID].twist.en);
  assert.deepEqual((await draft(page, ID)).scores, [0, 100, 100]);

  await checkMobile(page, assert);
  assert.deepEqual(errors, []);
});

// شاهد لا يكذب إلا مرة browser test. See mystery-b2-helpers.cjs for the run command.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {serve, launch, open, draft, phase, level, seed, key, start, checkMobile, switchLanguageKeepsState, shot} = require('./mystery-b2-helpers.cjs');
const ID = 'one-lie-witness';

async function accuse(page, s, p, keyboard = false) {
  const pick = async (k, kb) => { if ((await key(page, k).getAttribute('aria-pressed')) === 'true') return; if (kb) { await key(page, k).focus(); await page.keyboard.press('Enter'); } else await key(page, k).click(); };
  await pick('wl-s-' + s, keyboard);
  await pick('wl-p-' + p, false);
  await key(page, 'wl-submit').click();
}

test('شاهد لا يكذب إلا مرة: start, hint, three wrong accusations, keyboard, win, language, reload, mobile overflow', {timeout: 300000}, async t => {
  const base = await serve(t);
  const browser = await launch(t);
  const rules = await import('../raven/late-night/mystery-b2/one-lie-witness-rules.js');
  const {page, errors} = await open(browser, base, ID);
  await start(page, assert);
  const sd = await seed(page);
  let puzzle = rules.create(0, sd);
  assert.equal(await page.locator('.wl-witness').count(), puzzle.witnesses.length);

  // Crossing out a statement is a note only.
  await key(page, 'wl-st-0').click();
  assert.deepEqual((await draft(page, ID)).game.crossed, [0]);
  assert.equal(await key(page, 'wl-st-0').getAttribute('aria-pressed'), 'true');

  // Hint
  await key(page, 'my-hint').click();
  assert.equal((await draft(page, ID)).hints, 1);
  await shot(page, ID);

  // Failure: three wrong accusations.
  const wrong = [];
  for (let s = 0; s < puzzle.suspects; s++) for (let p = 0; p < puzzle.places; p++) if (s !== puzzle.answer.s || p !== puzzle.answer.p) wrong.push([s, p]);
  for (let i = 0; i < 3; i++) await accuse(page, ...wrong[i]);
  assert.equal(await phase(page), 'lost');
  assert.equal((await draft(page, ID)).scores[0], 0);
  await key(page, 'my-next').click();
  assert.equal(await level(page), 2);

  for (let l = 1; l < 3; l++) {
    puzzle = rules.create(l, sd);
    await accuse(page, puzzle.answer.s, puzzle.answer.p, true);
    assert.equal(await phase(page), 'won', 'level ' + (l + 1));
    await key(page, 'my-next').click();
  }
  assert.equal(await phase(page), 'done');
  assert.deepEqual((await draft(page, ID)).scores, [0, 100, 100]);

  await page.reload({timeout: 60000});
  await page.locator('.my-game').waitFor();
  assert.equal(await phase(page), 'done');
  await switchLanguageKeepsState(page, assert, /Witness Who Lies Once/);
  await checkMobile(page, assert);
  assert.deepEqual(errors, []);
});

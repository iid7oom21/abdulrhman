// موجة صامتة browser test. See mystery-b2-helpers.cjs for the run command.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {serve, launch, open, draft, phase, level, seed, key, start, checkMobile, switchLanguageKeepsState, shot} = require('./mystery-b2-helpers.cjs');
const ID = 'radio-cipher';

async function tuneAndLock(page, freq) {
  await page.locator('.rc-slider').fill(String(freq));
  assert.equal(await page.locator('.rc-slider').inputValue(), String(freq));
  await key(page, 'rc-lock').click();
}

async function winLevel(page, puzzle) {
  for (let i = 0; i < puzzle.signals.length; i++) {
    if (puzzle.signals[i].decoy) continue;
    const d = await draft(page, ID);
    if (d.game.captured.includes(i)) continue;
    await tuneAndLock(page, puzzle.signals[i].freq);
  }
  const {col, row} = puzzle.target;
  await key(page, 'rc-cell-' + col + '-' + row).click();
  await key(page, 'rc-confirm').click();
  assert.equal(await phase(page), 'won');
}

test('موجة صامتة: start, visual-only, hint, wrong square, keyboard, win all levels, language, reload, mobile overflow', {timeout: 180000}, async t => {
  const base = await serve(t);
  const browser = await launch(t);
  const rules = await import('../raven/late-night/mystery-b2/radio-cipher-rules.js');
  const {page, errors} = await open(browser, base, ID);
  await start(page, assert);
  let puzzle = rules.create(0, await seed(page));

  // The dial runs left to right even on the Arabic RTL page.
  assert.equal(await page.locator('.rc-slider').evaluate(e => getComputedStyle(e).direction), 'ltr');
  const box = await page.locator('.rc-slider').boundingBox();
  await page.mouse.click(box.x + box.width - 3, box.y + box.height / 2);
  assert.ok(Number(await page.locator('.rc-slider').inputValue()) > 1060, 'clicking the right end tunes to the top of the band');

  // Visual-only mode is a pressed toggle and needs no audio.
  await key(page, 'rc-visual').click();
  assert.equal(await key(page, 'rc-visual').getAttribute('aria-pressed'), 'true');
  assert.equal((await draft(page, ID)).settings.visualOnly, true);

  // Keyboard tuning on the slider.
  await page.locator('.rc-slider').focus();
  const before = Number(await page.locator('.rc-slider').inputValue());
  await page.keyboard.press('ArrowRight');
  assert.equal(Number(await page.locator('.rc-slider').inputValue()), Math.min(rules.DIAL_MAX, before + 1));

  // Hint costs score and is recorded.
  await key(page, 'my-hint').click();
  assert.equal((await draft(page, ID)).hints, 1);
  assert.equal(await page.locator('.my-hints p').count(), 1);

  // Lock every genuine signal, then confirm a wrong square.
  for (let i = 0; i < puzzle.signals.length; i++) if (!puzzle.signals[i].decoy) await tuneAndLock(page, puzzle.signals[i].freq);
  assert.equal((await draft(page, ID)).game.captured.length, puzzle.signals.filter(s => !s.decoy).length);
  assert.equal(await page.locator('.rc-log li').count(), (await draft(page, ID)).game.captured.length);
  const wrongCol = puzzle.target.col === 1 ? 2 : 1;
  await key(page, 'rc-cell-' + wrongCol + '-' + puzzle.target.row).click();
  await key(page, 'rc-confirm').click();
  assert.equal(await phase(page), 'play');
  assert.equal((await draft(page, ID)).mistakes, 1);
  await shot(page, ID);

  await key(page, 'rc-cell-' + puzzle.target.col + '-' + puzzle.target.row).click();
  await key(page, 'rc-confirm').click();
  assert.equal(await phase(page), 'won');
  assert.equal((await draft(page, ID)).scores[0], 70);

  // Reload keeps the won level; language switch keeps state.
  await page.reload();
  await page.locator('.my-game').waitFor();
  assert.equal(await phase(page), 'won');
  assert.equal((await draft(page, ID)).settings.visualOnly, true);
  await switchLanguageKeepsState(page, assert, /Silent Frequency/);

  await key(page, 'my-next').click();
  assert.equal(await level(page), 2);
  for (let l = 1; l < 3; l++) {
    puzzle = rules.create(l, await seed(page));
    if (l === 2) {
      // Level 3 has a decoy: logging it is allowed, the deduction still has one answer.
      const decoy = puzzle.signals.findIndex(s => s.decoy);
      assert.ok(decoy >= 0);
      await tuneAndLock(page, puzzle.signals[decoy].freq);
    }
    await winLevel(page, puzzle);
    await key(page, 'my-next').click();
  }
  assert.equal(await phase(page), 'done');
  assert.deepEqual((await draft(page, ID)).scores, [70, 100, 100]);
  assert.match(await page.locator('.my-results').innerText(), /النتيجة/);
  await page.reload();
  await page.locator('.my-game').waitFor();
  assert.equal(await phase(page), 'done');

  await checkMobile(page, assert);
  assert.deepEqual(errors, []);
});

test('ألغاز المحقق hub links the five batch-2 games and is reachable from the Late Night directory', {timeout: 60000}, async t => {
  const base = await serve(t);
  const browser = await launch(t);
  const {page, errors} = await open(browser, base, 'index');
  const entry = page.locator('[data-mystery-b2-entry] a');
  await entry.waitFor();
  await entry.click();
  await page.locator('.my-b2-list').waitFor();
  assert.equal(await page.locator('.my-b2-list a').count(), 5);
  for (const a of await page.locator('.my-b2-list a').all()) {
    const href = await a.getAttribute('href');
    const res = await page.request.get(new URL(href, page.url()).href);
    assert.equal(res.status(), 200, href);
  }
  await page.locator('[data-night-language]').click();
  await page.waitForTimeout(200);
  assert.match(await page.locator('.my-b2-list').innerText(), /Silent Frequency/);
  await checkMobile(page, assert);
  assert.deepEqual(errors, []);
});

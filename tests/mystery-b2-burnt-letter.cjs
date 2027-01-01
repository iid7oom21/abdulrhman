// الرسالة المحترقة browser test. See mystery-b2-helpers.cjs for the run command.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {serve, launch, open, draft, phase, level, seed, key, start, checkMobile, switchLanguageKeepsState, shot} = require('./mystery-b2-helpers.cjs');
const ID = 'burnt-letter';

async function place(page, puzzle, k, letter) {
  const d = await draft(page, ID);
  const used = new Set(d.game.placed.filter(f => f !== null));
  const f = puzzle.fragments.findIndex((ch, i) => !used.has(i) && ch === letter);
  assert.ok(f >= 0, 'fragment ' + letter + ' ' + JSON.stringify({k, frags: puzzle.fragments, placed: d.game.placed, rows: puzzle.rows, given: puzzle.given}));
  await key(page, 'bl-frag-' + f).click();
  await key(page, 'bl-cell-' + k).click();
}

async function clearAll(page, puzzle) {
  for (let k = 0; k < 9; k++) {
    const d = await draft(page, ID);
    if (puzzle.given.flat()[k] === null && d.game.placed[k] !== null) await key(page, 'bl-cell-' + k).click();
  }
}

async function solve(page, puzzle) {
  await clearAll(page, puzzle);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const k = r * 3 + c;
    if (puzzle.given[r][c] !== null) continue;
    const d = await draft(page, ID);
    if (d.game.placed[k] !== null) await key(page, 'bl-cell-' + k).click();
    await place(page, puzzle, k, puzzle.rows[r][c]);
  }
}

// Make a correctly filled letter wrong without depending on which decoy letters were generated:
// swap two placed fragments that carry different letters, or, if every placed fragment shows the
// same letter, exchange one of them for an unused decoy that shows a different letter.
async function spoil(page, puzzle) {
  const d = await draft(page, ID);
  const cells = [];
  for (let k = 0; k < 9; k++) if (puzzle.given.flat()[k] === null && d.game.placed[k] !== null) cells.push(k);
  const letterAt = k => puzzle.fragments[d.game.placed[k]];
  let a = -1, b = -1;
  for (const x of cells) for (const y of cells) if (a < 0 && x < y && letterAt(x) !== letterAt(y)) { a = x; b = y; }
  if (a >= 0) {
    const fa = d.game.placed[a], fb = d.game.placed[b];
    await key(page, 'bl-cell-' + a).click();
    await key(page, 'bl-cell-' + b).click();
    await key(page, 'bl-frag-' + fb).click();
    await key(page, 'bl-cell-' + a).click();
    await key(page, 'bl-frag-' + fa).click();
    await key(page, 'bl-cell-' + b).click();
    return;
  }
  const used = new Set(d.game.placed.filter(f => f !== null));
  const decoy = puzzle.fragments.findIndex((ch, i) => !used.has(i) && ch !== letterAt(cells[0]));
  assert.ok(decoy >= 0, 'a spoiling fragment exists');
  await key(page, 'bl-cell-' + cells[0]).click();
  await key(page, 'bl-frag-' + decoy).click();
  await key(page, 'bl-cell-' + cells[0]).click();
}

test('الرسالة المحترقة: start, hint, wrong seal, keyboard, win all levels, language, reload, mobile overflow', {timeout: 180000}, async t => {
  const base = await serve(t);
  const browser = await launch(t);
  const rules = await import('../raven/late-night/mystery-b2/burnt-letter-rules.js');
  const {page, errors} = await open(browser, base, ID);
  await start(page, assert);
  let puzzle = rules.create(0, await seed(page));
  assert.equal(await page.locator('.bl-cell').count(), 9);

  // Keyboard: focus a fragment and press Enter.
  const firstBurnt = puzzle.given.flat().findIndex(ch => ch === null);
  await key(page, 'bl-frag-0').focus();
  await page.keyboard.press('Enter');
  assert.equal((await draft(page, ID)).game.selected, 0);
  await key(page, 'bl-cell-' + firstBurnt).focus();
  await page.keyboard.press('Enter');
  assert.equal((await draft(page, ID)).game.placed[firstBurnt], 0);

  // Hint
  await key(page, 'my-hint').click();
  assert.equal((await draft(page, ID)).hints, 1);
  assert.equal(await page.locator('.my-hints p').count(), 1);

  // Wrong seal
  await solve(page, puzzle);
  await spoil(page, puzzle);
  await key(page, 'bl-seal').click();
  assert.equal(await phase(page), 'play');
  assert.equal((await draft(page, ID)).mistakes, 1);
  await shot(page, ID);

  await solve(page, puzzle);
  await key(page, 'bl-seal').click();
  assert.equal(await phase(page), 'won');

  await page.reload();
  await page.locator('.my-game').waitFor();
  assert.equal(await phase(page), 'won');
  await switchLanguageKeepsState(page, assert, /Burnt Letter/);
  await key(page, 'my-next').click();

  for (let l = 1; l < 3; l++) {
    assert.equal(await level(page), l + 1);
    puzzle = rules.create(l, await seed(page));
    await solve(page, puzzle);
    await key(page, 'bl-seal').click();
    assert.equal(await phase(page), 'won', 'level ' + (l + 1));
    await key(page, 'my-next').click();
  }
  assert.equal(await phase(page), 'done');
  const scores = (await draft(page, ID)).scores;
  assert.equal(scores[0], 70);
  assert.deepEqual(scores.slice(1), [100, 100]);
  await checkMobile(page, assert);
  assert.deepEqual(errors, []);
});

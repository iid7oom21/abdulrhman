// السقف تحت قدميك browser test. See mystery-b2-helpers.cjs for the run command.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {serve, launch, open, draft, phase, level, seed, key, start, checkMobile, switchLanguageKeepsState, shot} = require('./mystery-b2-helpers.cjs');
const ID = 'inverted-room';

// Replay the saved history the way the game does: settle at start, then turn with the room and slide down.
function replay(rules, puzzle, history) {
  let pos = rules.startPos(puzzle), rot = 0;
  for (const dir of history) {
    pos = rules.turnPos(pos, (dir - rot + 4) % 4, puzzle.size);
    rot = dir;
    const res = rules.slide(rules.boardAt(puzzle, rot), pos, 0);
    if (res.result !== 'pit') pos = res.pos;
  }
  return {pos, rot};
}

async function play(page, deltas, keyboard = false) {
  for (const delta of deltas) {
    const k = delta === 1 ? 'ir-cw' : 'ir-ccw';
    if (keyboard) { await key(page, k).focus(); await page.keyboard.press('Enter'); }
    else await key(page, k).click();
    if ((await phase(page)) !== 'play') return;
  }
}

test('السقف تحت قدميك: start, hint, pit failure, keyboard, undo, win all levels, language, reload, mobile overflow', {timeout: 300000}, async t => {
  const base = await serve(t);
  const browser = await launch(t);
  const rules = await import('../raven/late-night/mystery-b2/inverted-room-rules.js');
  const {page, errors} = await open(browser, base, ID);
  await start(page, assert);
  let sd = await seed(page);
  let puzzle = rules.create(0, sd);
  // Some rooms have a pit no sequence of turns can reach; start a new run until one does.
  for (let tries = 0; tries < 20 && !rules.quarterTurnSolution(puzzle, rules.startPos(puzzle), 0, true); tries++) {
    await key(page, 'my-new').click();
    await page.locator('.my-dialog button').last().click();
    sd = await seed(page);
    puzzle = rules.create(0, sd);
  }
  assert.ok(rules.quarterTurnSolution(puzzle, rules.startPos(puzzle), 0, true), 'found a room with a reachable pit');

  // Rotate labels stay on one line at 390px.
  for (const k of ['ir-cw', 'ir-ccw']) {
    const lines = await key(page, k).evaluate(b => { const cs = getComputedStyle(b); return Math.round((b.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / parseFloat(cs.lineHeight)); });
    assert.ok(lines <= 1, k + ' label wraps: ' + lines);
  }

  // Keyboard rotation with E/Q, then undo with Enter.
  {
    const pos = rules.startPos(puzzle);
    const cw = rules.slide(rules.boardAt(puzzle, 1), rules.turnPos(pos, 1, puzzle.size), 0).result !== 'pit';
    await key(page, cw ? 'ir-cw' : 'ir-ccw').focus();
    await page.keyboard.press(cw ? 'e' : 'q');
    assert.equal((await draft(page, ID)).game.history.length, 1);
    await key(page, 'ir-undo').focus();
    await page.keyboard.press('Enter');
    assert.equal((await draft(page, ID)).game.history.length, 0);
    assert.equal((await draft(page, ID)).game.rot, 0);
  }

  // Hint
  await key(page, 'my-hint').click();
  assert.equal((await draft(page, ID)).hints, 1);
  await shot(page, ID);

  // Failure path: drop into a pit three times.
  for (let fall = 1; fall <= 3; fall++) {
    const d = await draft(page, ID);
    const {pos, rot} = replay(rules, puzzle, d.game.history);
    const path = rules.quarterTurnSolution(puzzle, pos, rot, true);
    assert.ok(path, 'pit reachable');
    await play(page, path);
    const after = await draft(page, ID);
    assert.equal(after.game.fallen, fall);
    assert.equal(after.phase, fall === 3 ? 'lost' : 'play');
  }
  assert.equal((await draft(page, ID)).scores[0], 0);
  await key(page, 'my-next').click();
  assert.equal(await level(page), 2);

  for (let l = 1; l < 3; l++) {
    puzzle = rules.create(l, sd);
    const path = rules.quarterTurnSolution(puzzle, rules.startPos(puzzle), 0);
    assert.ok(path && path.length);
    await play(page, path, true);
    assert.equal(await phase(page), 'won', 'level ' + (l + 1));
    await key(page, 'my-next').click();
  }
  assert.equal(await phase(page), 'done');
  assert.deepEqual((await draft(page, ID)).scores, [0, 100, 100]);

  await page.reload({timeout: 60000});
  await page.locator('.my-game').waitFor();
  assert.equal(await phase(page), 'done');
  await switchLanguageKeepsState(page, assert, /The Ceiling Beneath Your Feet/);
  await checkMobile(page, assert);
  assert.deepEqual(errors, []);
});

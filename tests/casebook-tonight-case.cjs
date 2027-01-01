const assert = require('node:assert/strict');
const {test} = require('node:test');
const {defineGame} = require('./support/casebook.cjs');

const game = defineGame({
  number:20, id:'tonight-case', rules:'tonight', en:'The Night Without End',
  async solve(h,p) {
    let run = await h.saved();
    if (run.game.step === 0) {
      if (run.game.order.length) await h.click('clear-order');
      for (const e of p.order) await h.click('ev-' + e);
      run = await h.saved();
    }
    if (run.game.step === 1) { await h.click('person-' + p.culprit); run = await h.saved(); }
    if (run.game.step === 2) await h.click('object-' + p.target);
  },
  async wrong(h,p) {
    const step = (await h.saved()).game.step;
    if (step === 0) for (const e of p.order.slice().reverse()) await h.click('ev-' + e);
    else if (step === 1) await h.click('person-' + ((p.culprit + 1) % p.people.length));
    else await h.click('object-' + ((p.target + 1) % p.objects.length));
  },
  async overflowSteps(h, checkAll) {
    const p = await h.puzzle();
    await checkAll('timeline');
    for (const e of p.order) await h.click('ev-' + e);
    await checkAll('alibi');
    await h.click('person-' + p.culprit);
    await checkAll('trace');
  },
  verify(r,p,a,where) {
    const orders = r.permutations([0,1,2]).filter(o => r.fitsStatements(p,o));
    a.deepEqual(orders, [p.order], where);
    a.deepEqual(p.where.map((w,i) => w[1] === p.scene ? i : -1).filter(i => i >= 0), [p.culprit], where);
    const objects = p.objects.map((o,i) => p.traitClues.every(([k,v]) => o.traits[k] === v) ? i : -1).filter(i => i >= 0);
    a.deepEqual(objects, [p.target], where);
  },
});

test('The Night Without End: changes at midnight in Riyadh and preserves the official case during practice', async t => {
  const h = await game.fixture(t, {time:'2026-12-31T20:59:30Z'});
  const {page, rules} = h;
  await h.start();
  assert.equal(await page.locator('.b4-game').getAttribute('data-night'), '2026-12-31');
  const official = await h.saved();
  assert.equal(official.seed, rules.seedForDay(Date.parse('2026-12-31T20:59:30Z')));

  await h.click('b4-hint');
  const saved = await h.saved();
  await h.click('b4-practice');
  assert.equal((await h.saved()).practice, true);
  await page.reload();
  await page.locator('.b4-game').waitFor();
  await h.click('b4-tonight');
  assert.deepEqual(await h.saved(), saved);

  await page.clock.setSystemTime(new Date('2026-12-31T21:00:01Z'));
  await page.clock.runFor(31000);
  await h.b('b4-tonight').waitFor();
  assert.equal((await h.saved()).night, '2026-12-31', 'the open case stays until the player changes it');
  await h.click('b4-tonight');
  assert.equal(await page.locator('.b4-game').getAttribute('data-night'), '2027-01-01');
  const next = await h.saved();
  assert.equal(next.seed, rules.seedForDay(Date.parse('2027-01-01T00:00:00+03:00')));
  assert.notEqual(next.seed, official.seed);
  assert.deepEqual(h.errors, []);
});

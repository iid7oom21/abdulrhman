const {define} = require('./deduction-b3-helper.cjs');
const assert = require('node:assert/strict');
async function seat(h, guest, s) {
  const d = await h.draft();
  if (d.game.place[guest] === s) return;
  if (d.game.picked !== guest) await h.click('ec-guest-' + guest);
  await h.click('ec-seat-' + s);
}
define('empty-chairs', {
  ar:'مائدة الكراسي الفارغة', en:'The Table of Empty Chairs', shot:'.ec-table',
  async partial(h, p) {
    assert.equal(await h.page.locator('.ec-seat').count(), p.seats);
    const sols = h.R.solutions(p);
    assert.equal(sols.length, 1);
    await seat(h, 1, sols[0][1]);
  },
  async solve(h, p) {
    const sol = h.R.solutions(p)[0];
    for (let g = 1; g < p.guests; g++) await seat(h, g, sol[g]);
    await h.click('ec-submit');
  },
  async fail(h, p) {
    // Clear the table, then place guests in a wrong arrangement.
    const d = await h.draft();
    if (d.game.picked !== null) await h.click('ec-guest-' + d.game.picked);
    for (let g = 1; g < p.guests; g++) {
      const s = (await h.draft()).game.place[g];
      if (s !== null) {
        await h.click('ec-seat-' + s);
        await h.click('ec-guest-' + g);
      }
    }
    const sol = h.R.solutions(p)[0];
    for (let g = 1; g < p.guests; g++) await seat(h, g, sol[g === p.guests - 1 ? 1 : g + 1]);
    await h.click('ec-submit');
  },
});

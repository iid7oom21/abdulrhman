const {define} = require('./deduction-b3-helper.cjs');
const assert = require('node:assert/strict');
async function setMarks(h, wanted) {
  const d = await h.draft();
  for (const m of d.game.marks) if (!wanted.includes(m)) await h.click('sn-cell-' + m);
  for (const m of wanted) if (!(await h.draft()).game.marks.includes(m)) await h.click('sn-cell-' + m);
}
define('harbour-sonar', {
  ar:'صوتٌ من القاع', en:'A Sound from the Depths', shot:'.sn-board', loses:true,
  async partial(h, p) {
    assert.equal(await h.page.locator('.sn-cell').count(), p.size * p.size);
    for (const port of [0, p.size]) {
      if (!(await h.draft()).game.shots.includes(port)) await h.click('sn-port-' + port);
      assert.equal(await h.el('sn-port-' + port).getAttribute('data-result'), h.R.fire(p, port).kind);
    }
    if (!(await h.draft()).game.marks.includes(p.objects[0])) await h.click('sn-cell-' + p.objects[0]);
  },
  async solve(h, p) { await setMarks(h, p.objects); await h.click('sn-submit'); },
  async fail(h, p) {
    const wrong = Array.from({length:p.size * p.size}, (_, i) => i).filter(i => !p.objects.includes(i)).slice(0, p.objects.length);
    await h.click('sn-submit');
    assert.equal(await h.phase(), 'play');
    await setMarks(h, wrong);
    await h.click('sn-submit');
  },
});

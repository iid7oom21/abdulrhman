const {define} = require('./deduction-b3-helper.cjs');
const assert = require('node:assert/strict');
async function findAll(h, p) {
  for (const id of p.changedObjects) {
    if (!(await h.draft()).game.found.includes(id)) await h.click('cc-obj-' + id);
  }
}
define('cctv-lens', {
  ar:'عينٌ لا تنام', en:'The Eye That Never Sleeps', shot:'.cc-frames',
  async partial(h, p) {
    assert.equal(await h.page.locator('.cc-frame').count(), 2);
    const frames = await h.page.locator('.cc-frame').evaluateAll(nodes => nodes.map(n => n.innerHTML));
    assert.notEqual(frames[0], frames[1]);
    const id = p.changedObjects[0];
    if (!(await h.draft()).game.found.includes(id)) await h.click('cc-obj-' + id);
    assert.equal(await h.el('cc-obj-' + id).getAttribute('aria-pressed'), 'true');
  },
  secondPhase: findAll,
  async solve(h, p) {
    await findAll(h, p);
    await h.click('cc-opt-' + p.answer);
    await h.click('cc-submit');
  },
  async fail(h, p) {
    const same = h.R.OBJECTS.find(o => !p.changedObjects.includes(o.id));
    await h.click('cc-obj-' + same.id);
  },
});

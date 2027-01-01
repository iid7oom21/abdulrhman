const {define} = require('./deduction-b3-helper.cjs');
const assert = require('node:assert/strict');
async function mark(h, p, invert) {
  const ans = h.R.answer(p);
  for (let i = 0; i < p.people.length; i++) {
    const yes = invert ? !ans[i] : ans[i];
    const key = 'tr-' + i + '-' + (yes ? 'yes' : 'no');
    if (await h.el(key).getAttribute('aria-pressed') !== 'true') await h.click(key);
  }
}
define('train-2340', {
  ar:'آخر رصيف', en:'The Last Platform', shot:'.tr-layout',
  async partial(h, p) {
    assert.equal(await h.page.locator('.tr-train').count(), p.trains.length);
    assert.equal(await h.page.locator('.tr-person').count(), p.people.length);
    await h.click('tr-0-' + (h.R.answer(p)[0] ? 'yes' : 'no'));
  },
  async solve(h, p) { await mark(h, p, false); await h.click('tr-submit'); },
  async fail(h, p) { await mark(h, p, true); await h.click('tr-submit'); },
});

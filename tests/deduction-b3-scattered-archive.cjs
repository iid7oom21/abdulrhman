const {define} = require('./deduction-b3-helper.cjs');
const assert = require('node:assert/strict');
define('scattered-archive', {
  ar:'الأرشيف المبعثر', en:'The Scattered Archive', shot:'.ar-cards',
  async partial(h, p) {
    for (const i of [0, 1]) {
      if (!(await h.el('ar-card-' + i).getAttribute('data-result'))) await h.click('ar-card-' + i);
      assert.equal(await h.el('ar-card-' + i).getAttribute('data-result'), h.R.accepts(p.rule, p.cards[i]) ? 'kept' : 'rejected');
    }
  },
  async solve(h, p) {
    await h.click('ar-rule-' + p.options.indexOf(p.rule));
    await h.click('ar-submit');
  },
  async fail(h, p) {
    await h.click('ar-rule-' + p.options.findIndex(id => id !== p.rule));
    await h.click('ar-submit');
  },
});

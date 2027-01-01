const {defineGame} = require('./support/casebook.cjs');

defineGame({
  number:16, id:'custody-chain', rules:'custody', en:'Who Touched the Evidence?',
  solve:(h,p) => h.click('custody-' + p.tamper),
  wrong:(h,p) => h.click('custody-' + (p.tamper === 1 ? 2 : 1)),
  verify(r,p,a,where) {
    const seals = p.rows.filter(row => row.i > 0 && row.seal !== p.rows[row.i - 1].seal).map(row => row.i);
    a.deepEqual(seals, [p.tamper], where);
    a.equal(p.rows.find(row => row.weight !== p.baseWeight).i, p.tamper, where);
  },
});

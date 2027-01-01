const assert = require('node:assert/strict');
const {defineGame} = require('./support/casebook.cjs');

defineGame({
  number:19, id:'negative-film', rules:'negative', en:'The Other Side of the Picture',
  async solve(h) {
    for (let guard = 0; guard < 200; guard++) {
      if (await h.phase() === 'won') return;
      const game = (await h.saved()).game;
      const k = game.layers.findIndex(s => s.dx || s.dy || s.neg);
      assert.notEqual(k, -1);
      if (game.active !== k) { await h.click('layer-' + k); continue; }
      const s = game.layers[k];
      if (s.neg) await h.click('invert');
      else {
        await h.b('film').focus();
        await h.page.keyboard.press(s.dx > 0 ? 'ArrowLeft' : s.dx < 0 ? 'ArrowRight' : s.dy > 0 ? 'ArrowUp' : 'ArrowDown');
      }
    }
    throw new Error('negative film did not finish');
  },
  async wrong(h) {
    // Moving away from alignment leaves the film unsolved; then use another hint below.
    await h.click('layer-0');
    await h.click('b4-hint');
  },
  verify(r,p,a,where) {
    const g = r.fresh(p);
    a.equal(r.aligned(p,g), false, where);
    a.equal(g.layers.length, p.level === 0 ? 2 : 3, where);
    if (p.level === 0) a.ok(g.layers.every(s => s.dy === 0), where);
    a.equal(r.aligned(p,{...g,layers:g.layers.map(() => ({dx:0,dy:0,neg:false}))}), true, where);
  },
});

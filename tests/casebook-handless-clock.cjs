const {defineGame} = require('./support/casebook.cjs');

async function setTime(h, minutes) {
  const step = [15, 10, 5][(await h.saved()).level];
  let run = await h.saved();
  while (run.game.hour !== Math.floor(minutes / 60)) {
    await h.click('hour-plus');
    run = await h.saved();
  }
  while (run.game.minute !== minutes % 60) {
    const target = minutes % 60;
    await h.click(run.game.minute < target ? 'minute-plus' : 'minute-minus');
    run = await h.saved();
  }
  require('node:assert/strict').equal(run.game.minute % step, 0);
  await h.click('clock-submit');
}

defineGame({
  number:18, id:'handless-clock', rules:'clock', en:'The Clock Without Hands',
  solve:(h,p) => setTime(h, p.answer),
  wrong:(h,p) => setTime(h, p.times.find(m => m !== p.answer)),
  verify(r,p,a,where) {
    const solutions = p.times.filter((m,j) => p.checks.every(c => c[j]));
    a.deepEqual(solutions, [p.answer], where);
    a.equal(p.clues.length, p.checks.length, where);
    for (const [i, pair] of p.clues.entries()) {
      const tideUp = pair[1] === 'Lighthouse log: the tide was rising.';
      const dark = pair[1] === 'Witness: it was fully dark.';
      p.times.forEach((m,j) => {
        if (tideUp) a.equal(p.checks[i][j], m < 21 * 60 + 30, where);
        if (dark) a.equal(p.checks[i][j], m >= 19 * 60, where);
      });
    }
  },
});

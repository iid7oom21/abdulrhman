const {defineGame} = require('./support/casebook.cjs');

defineGame({
  number:17, id:'last-call', rules:'calls', en:'A Ring After Midnight',
  solve:(h,p) => h.click('call-' + p.answer),
  wrong:(h,p) => h.click('call-' + ((p.answer + 1) % p.people.length)),
  verify(r,p,a,where) {
    a.deepEqual(r.connectors(p), [p.answer], where);
    if (p.alias) {
      const call = p.calls.find(c => c.alias && c.at === p.clue);
      const other = call.from === p.answer ? call.to : call.from;
      const free = p.people.map((_,i) => i).filter(i => !p.calls.some(c =>
        !c.alias && c.status === 'answered' && (c.from === i || c.to === i) && c.at <= call.at && c.at + c.dur > call.at));
      a.deepEqual(free.filter(i => i !== other), [p.answer], where);
      a.ok(free.includes(other), where);
    }
  },
});

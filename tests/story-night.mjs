import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tales} from '../raven/short-cases/catalog.js';
import {nightly, untilNextNight} from '../raven/short-cases/nightly.js';

const day = 86400000;
test('Riyadh midnight changes the pick exactly once, with the same choice worldwide',()=>{
  const start=Date.parse('2027-01-01T00:00:00+03:00');
  assert.equal(untilNextNight(start-1),1);
  assert.equal(untilNextNight(start),day);
  assert.equal(untilNextNight(start+7200000),day-7200000);
  assert.notEqual(nightly(start-1).id,nightly(start).id);
  assert.equal(nightly(start).id,nightly(Date.parse('2026-12-31T13:00:00-08:00')).id);
  assert.equal(nightly(start).id,nightly(start+day-1).id);
});
test('any consecutive 30-day window visits each story exactly once, including leap day',()=>{
  for(const start of ['2028-02-20','2024-12-19','2026-11-10','2027-06-08']) {
    const sequence=Array.from({length:30},(_,n)=>nightly(Date.parse(start)+n*day).id);
    assert.deepEqual(sequence.sort(),tales.map(t=>t.id).sort());
    assert.equal(nightly(Date.parse(start)+30*day).id,nightly(Date.parse(start)).id);
  }
});

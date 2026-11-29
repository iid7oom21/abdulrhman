import test from 'node:test';
import assert from 'node:assert/strict';
import {firstWatch, restoreWatch, feedAt, rewindWatch, evaluateWatch} from '../raven/after-show/reports/camera-0214.js';

test('only the platform object and description change at second six', () => {
  for (const id of ['platform','tickets','hall','harbour']) {
    for (let second=1;second<=12;second++) {
      const before=feedAt(id,second-1), after=feedAt(id,second);
      if (id==='platform' && second===6) {
        assert.equal(before.trolley,'left'); assert.equal(after.trolley,'right');
        assert.notEqual(after.description[0],before.description[0]);
        assert.notEqual(after.description[1],before.description[1]);
      } else assert.deepEqual(after,before);
    }
  }
});

test('a review from the end crosses the event and consumes exactly one charge', () => {
  const atEnd={...firstWatch(), second:12};
  const reviewed=rewindWatch(atEnd);
  assert.equal(reviewed.second,4); assert.equal(reviewed.reviews,1);
  assert.deepEqual(rewindWatch({...reviewed,second:2}),{...reviewed,second:0,reviews:0});
  for (const state of [firstWatch(), {...atEnd, reviews:0}, {...atEnd,mode:'frames'}, {...atEnd,report:'platform'}])
    assert.equal(rewindWatch(state),state);
});
test('only an observable matching feed receives a successful report', () => {
  assert.equal(evaluateWatch('platform',5),'early');assert.equal(evaluateWatch('platform',6),'matched');
  assert.equal(evaluateWatch('tickets',8),'unchanged');assert.equal(evaluateWatch('x',7),'missing');
  assert.equal(evaluateWatch('platform',35),'missing');assert.equal(feedAt('hall',-1),null);
});
test('restore whitelists public fields and rejects impossible or stale states', () => {
  const done={...firstWatch(),second:7,mode:'frames',selected:'platform',report:'platform'};
  assert.deepEqual(restoreWatch({...done,unknown:'ignored'}),done);
  for(const invalid of [null,{...done,second:2},{...done,reviews:-1},{...done,mode:'bad'},
    {...done,version:0},{...done,report:'hall'},{...done,selected:'unknown'}])
    assert.deepEqual(restoreWatch(invalid),firstWatch());
});

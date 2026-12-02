import test from 'node:test';
import assert from 'node:assert/strict';
import {initialEnvelope, validateEnvelope, earnedCleanBadge, validResult} from '../raven/late-night/microcases/session-rules.mjs';
const initial = () => ({step:0});
const validGame = state => state && Object.keys(state).length === 1 && Number.isInteger(state.step) && state.step >= 0 && state.step <= 4;
test('fresh local game envelopes are versioned and independent', () => {
  const a = initialEnvelope(initial), b = initialEnvelope(initial);
  assert.equal(validateEnvelope(a, validGame), true);
  a.game.step = 2;
  assert.equal(b.game.step, 0);
  assert.equal(earnedCleanBadge(a), false);
});
test('damaged, foreign and future saves are rejected', () => {
  const good = initialEnvelope(initial);
  for (const bad of [null, [], {}, {...good,schemaVersion:2}, {...good,hints:-1}, {...good,hints:4}, {...good,hints:1.5}, {...good,game:{step:7}}, {...good,extra:'foreign'}, {...good,result:{correct:'yes',explanation:['a','b']}}]) {
    assert.equal(validateEnvelope(bad, validGame), false);
  }
  assert.equal(validateEnvelope(good, () => {throw Error('bad');}), false);
});
test('the clean-run badge requires a correct conclusion and zero hints', () => {
  const result = {correct:true,explanation:['تفسير الدليل','Evidence explanation']};
  const good = {...initialEnvelope(initial), result};
  assert.equal(validateEnvelope(good,validGame),true);
  assert.equal(earnedCleanBadge(good),true);
  assert.equal(earnedCleanBadge({...good,hints:1}),false);
  assert.equal(earnedCleanBadge({...good,result:{...result,correct:false}}),false);
  assert.equal(validResult({...result,private:'not permitted'}),false);
  assert.equal(validResult({correct:true,explanation:['','']}),false);
});

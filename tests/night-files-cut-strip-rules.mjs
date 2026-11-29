import test from 'node:test';
import assert from 'node:assert/strict';
import {readCut,reviewCut} from '../raven/after-show/reports/cut-strip.js';

test('the three chosen images must establish, contradict and resolve the curtain claim in recorded order',()=>{
  assert.equal(reviewCut(['wide','open','close']),'proved');
  assert.equal(reviewCut(['close','open','wide']),'sequence');
  assert.equal(reviewCut(['wide','lamp','close']),'unseen');
  assert.equal(reviewCut(['foyer','open','close']),'before');
  assert.equal(reviewCut(['wide','open','reel']),'after');
  assert.equal(reviewCut(['open','open','open']),'incomplete');
  assert.equal(reviewCut(['wide','unknown','close']),'incomplete');
});

test('drafts retain chosen order and valid playback position; old or impossible drafts start cleanly',()=>{
  const saved={v:1,cut:['close','wide','open'],phase:'play',timed:true,remaining:17201,frame:1,frameLeft:403,paused:true};
  assert.deepEqual(readCut(saved),saved);
  for(const cut of [['wide','wide'],['wide','unlisted'],['wide','open','close','foyer']])
    assert.deepEqual(readCut({...saved,cut}).cut,[]);
  assert.deepEqual(readCut({...saved,v:0}).cut,[]);
  assert.equal(readCut({...saved,cut:['wide']}).phase,'edit');
  assert.equal(readCut({...saved,remaining:-6,frame:8}).remaining,0);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {restoreCall, reception, readCall, dispatchVerdict} from '../raven/after-show/reports/last-call.js';

test('the two filters remove different components of the recorded interference',()=>{
  const raw=reception(0,false),humCut=reception(4,false),hissCut=reception(0,true),both=reception(4,true);
  assert.equal(both.centre,220);assert.equal(both.cut,2600);
  assert.equal(both.hum,0);assert.ok(raw.hum>.8);
  assert.equal(humCut.hiss,raw.hiss);assert.equal(hissCut.hum,raw.hum);
  assert.ok(hissCut.hiss<.2);assert.ok(raw.hiss>.9);
  assert.ok(raw.clarity<humCut.clarity && humCut.clarity<both.clarity);
  assert.equal(raw.level,0);assert.equal(both.level,2);
});
test('the silent signal, times and handover verdict reflect the same recording',()=>{
  for(const lang of ['ar','en']){
    const raw=readCall(0,false,lang),clean=readCall(4,true,lang);
    assert.deepEqual(clean.map(x=>x.at),[.25,3.4,6.4,10.45,13.35]);
    assert.ok(!raw[2].text.includes(lang==='ar'?'شباك التذاكر':'ticket window'));
    assert.ok(clean[2].text.includes(lang==='ar'?'شباك التذاكر':'ticket window'));
    assert.ok(!raw[4].text.includes(lang==='ar'?'مرساة':'anchor'));
    assert.ok(clean[4].text.includes(lang==='ar'?'مرساة':'anchor'));
    assert.ok(clean[3].text.includes(lang==='ar'?'جرس الإغلاق':'closing bell'));
  }
  assert.deepEqual(dispatchVerdict('booth','bell','anchor'),{placeOK:false,timeOK:true,wordOK:true});
  assert.deepEqual(dispatchVerdict('window','open','anchor'),{placeOK:true,timeOK:false,wordOK:true});
  assert.deepEqual(dispatchVerdict('window','bell','lamp'),{placeOK:true,timeOK:true,wordOK:false});
});
test('damaged or stale drafts never imply a reviewed call or a valid dispatch',()=>{
  const draft=restoreCall(null);assert.deepEqual(restoreCall({version:0,submitted:true}),draft);
  assert.deepEqual(restoreCall({version:1,dial:99,position:450,place:'remote',time:'x',submitted:true}),draft);
  const right={...draft,dial:4,lowpass:true,place:'window',time:'bell',word:'anchor',reviewed:true,fullText:true,position:3.4,submitted:true};
  assert.deepEqual(restoreCall(right),right);
});

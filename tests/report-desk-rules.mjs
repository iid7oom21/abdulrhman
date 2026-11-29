import assert from 'node:assert/strict';
import {test} from 'node:test';
import {newPaper, revealStrip, assessPaper, restorePaper} from '../raven/after-show/reports/redacted-paper.js';
import {newInterview, addTurn, evaluateInterview, interviewPressure, restoreInterview} from '../raven/after-show/reports/pressure-room.js';

function paper(ids, place='counter', time='late', decision='send') {
  return {...ids.reduce((s,id)=>revealStrip(s,id),newPaper()),place,time,decision};
}
test('two independent location readings and two time readings prove the approved order',()=>{
  for (const loc of ['place','map']) for (const when of ['time','cue']) {
    const s=paper([loc,when,'seal']);
    assert.equal(assessPaper(s).result,'confirmed');
    assert.deepEqual(restorePaper(JSON.parse(JSON.stringify(s))),s);
  }
});
test('three distinct reveals actual evidence, with verifiable limits on sending or holding',()=>{
  let s=newPaper();
  s=revealStrip(s,'map');
  assert.equal(revealStrip(s,'map'),s);
  assert.equal(revealStrip(s,'foreign'),s);
  s=revealStrip(revealStrip(s,'cue'),'seal');
  assert.equal(revealStrip(s,'envelope'),s);
  assert.equal(assessPaper({...s,place:'pier',time:'late',decision:'send'}).result,'conflict');
  assert.equal(assessPaper(paper(['map','cue','envelope'])).result,'unverified');
  assert.equal(assessPaper(paper(['map','cue','envelope'],'','','hold')).result,'held-open');
  assert.equal(assessPaper(paper(['map','cue','seal'],'','','hold')).result,'held-ready');
  for(const bad of [0,{}, {...s, v:2}, {...s,open:['seal','seal']}, {...s, open:['<img>']}, {...s,decision:'send'}])
    assert.deepEqual(restorePaper(bad),newPaper());
});

function started() {
  return {...newInterview(),open:['plan','gate','receipt'],selected:'plan'};
}
test('a planner, movement record and handover receipt support different findings',()=>{
  const s=started();
  const question=addTurn(s,'ask');
  const plan=addTurn(question,'challenge','plan');
  const gate=addTurn(plan,'challenge','gate');
  const receipt=addTurn(gate,'challenge','receipt');
  const conclude=(state,finding)=>evaluateInterview({...state,finding});
  assert.deepEqual([question,plan,gate,receipt].map(state=>interviewPressure(state.turns)),[0,0,1,2]);
  assert.equal(interviewPressure(addTurn(gate,'challenge','gate').turns),1);
  assert.equal(conclude(plan,'received'),'unsupported');
  assert.equal(conclude(plan,'unverified'),'qualified');
  assert.equal(conclude(gate,'after'),'bounded');
  assert.equal(conclude(gate,'received'),'unsupported');
  assert.equal(conclude(receipt,'received'),'confirmed');
  assert.equal(conclude(receipt,'unverified'),'left-open');
  assert.equal(addTurn(receipt,'ask'),receipt);
  assert.deepEqual(restoreInterview(JSON.parse(JSON.stringify(receipt))),receipt);
});
test('withdrawal follows actual repeated accusations and stops the interview',()=>{
  let s=addTurn(started(),'press');
  assert.equal(evaluateInterview(s),'open');
  s=addTurn(s,'challenge','receipt');
  s=addTurn(s,'press');
  assert.equal(evaluateInterview(s),'withdrawn');
  assert.equal(addTurn(s,'challenge','receipt'),s);
  assert.deepEqual(restoreInterview(s),s);
  assert.deepEqual(restoreInterview({...s, finding:'received'}),newInterview());
  assert.deepEqual(restoreInterview({...s, turns:[...s.turns,{kind:'ask',source:''}]}),newInterview());
});
test('an unreviewed, unknown or corrupt source cannot become evidence',()=>{
  const s=newInterview();
  for(const key of ['gate','constructor','not-a-source'])assert.equal(addTurn(s,'challenge',key),s);
  assert.equal(addTurn(s,'ask','gate'),s);
  for(const bad of [{...s,open:['gate','gate']},{...s,selected:'gate'},{...s,open:['plan']},{...s,finding:'received'}, {...s,turns:[{kind:'challenge',source:'gate'}]}, {...s,turns:[false]}, {...s,v:99}])
    assert.deepEqual(restoreInterview(bad),newInterview());
});

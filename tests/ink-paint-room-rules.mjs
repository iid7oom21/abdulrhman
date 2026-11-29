import test from 'node:test';
import assert from 'node:assert/strict';
import {ENTRANCE,EXIT,newRoom,paint,step,undo,complete,validPaintPlan} from '../raven/late-night/ink/paint-room-rules.js';

test('two distinct paths around the real furnishings reach the booth',()=>{
  for (const route of [[12,6,7,8,2,3,4,5],[19,20,14,8,9,3,4,5]]) {
    let plan=route.reduce(paint,newRoom());
    for (const cell of route) {
      const result=step(plan,cell); assert.equal(result.kind,cell===EXIT?'complete':'step');plan=result.plan;
    }
    assert.ok(complete(plan) && validPaintPlan(plan));
    assert.deepEqual(plan.path,[ENTRANCE,...route]);
    assert.equal(step(plan,4).kind,'finished');
    assert.ok(validPaintPlan(JSON.parse(JSON.stringify(plan))));
  }
});
test('obstruction, blank paper, jumps and row wrapping cannot move a visitor',()=>{
  const clean=newRoom();
  assert.equal(step(clean,12).kind,'unseen');
  const ink=[19,13,17].reduce(paint,clean);
  assert.equal(step(ink,17).kind,'distant');
  const at19=step(ink,19).plan;
  assert.deepEqual(step(at19,13),{kind:'blocked',prop:'stool',plan:at19});
  assert.equal(step(at19,ENTRANCE).kind,'visited');
  assert.equal(undo(at19,'route').path.at(-1),ENTRANCE);
  assert.strictEqual(undo(step(paint(clean,19),19).plan,'brush').painted.length,2);
  assert.strictEqual(paint(clean,ENTRANCE),clean);
});
test('untrusted files must describe a possible versioned room in the local catalog',()=>{
  const good=[12,6,7].reduce(paint,newRoom());
  assert.ok(validPaintPlan(good));
  for(const bad of [{...good,version:2},{...good,layout:'remote-room'},{...good,painted:[18,99]},
    {...good,painted:[18,6,6]},{...good,path:[18,7]},{...good,path:[18,12,6,7,8]},
    {...good,painted:[18,19,13],path:[18,19,13]},{...good,html:'unexpected'}]){
    assert.equal(validPaintPlan(bad),false);
  }
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {course,newStarPath,validStarPath,reserve} from '../raven/late-night/stars/rules.js';

const arc=['NE','NE','E','E','E','NE','NE','SE','SE'];
test('the arc is flown by the actual moves with a finite reserve and reversible prefixes',()=>{
  const full=course(arc);
  assert.equal(full.current.status,'complete');
  assert.deepEqual(full.touched,[0,1,2,3]);
  assert.equal(full.current.fuel,6);
  assert.equal(full.trail.length,arc.length+1);
  for(let i=0;i<=arc.length;i++)assert.deepEqual(course(arc.slice(0,i)).current,full.frames[i]);
  assert.deepEqual(course(['E','E']).trail,[{x:1,y:6},{x:2,y:6},{x:3,y:6}]);
  assert.equal(course(['E','E']).current.fuel,reserve-2);
  assert.equal(course(['E','W']).current.fuel,reserve-3);
});
test('reaching an edge or exhausting the fuel terminates play without adding a phantom position',()=>{
  const edge=course(['W','W']);
  assert.equal(edge.current.status,'edge');assert.deepEqual(edge.trail,[{x:1,y:6},{x:0,y:6}]);
  const bounce=Array.from({length:13},(_,i)=>i%2?'W':'E');
  const empty=course(bounce);assert.equal(empty.current.status,'empty');assert.equal(empty.current.fuel,0);
  assert.deepEqual(empty.trail.at(-1),{x:1,y:6});
  assert.equal(course([...bounce,'N']),null);
  assert.equal(course([...arc,'N']),null);
});
test('a file accepts only bounded sampled controls and reconstructs earned lights and fuel',()=>{
  const save={...newStarPath(),name:'الرصيف',moves:arc};
  assert.ok(validStarPath(save));assert.ok(validStarPath(newStarPath()));
  for(const bad of [{...save,nodes:[1,2,3,4]},{...save,version:2},{...save,name:'a'.repeat(61)},
    {...save,moves:['toString']},{...save,pace:'toString'},{...save,moves:new Array(1)},
    {...save,moves:[...arc,'W']},{...save,moves:Array(25).fill('N')}])assert.equal(validStarPath(bad),false);
  assert.deepEqual(course(JSON.parse(JSON.stringify(save)).moves),course(arc));
});

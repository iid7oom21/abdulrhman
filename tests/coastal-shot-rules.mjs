import test from 'node:test';
import assert from 'node:assert/strict';
import {createPlan,setHouse,WIDTH} from '../raven/late-night/ink/alley-rules.js';
import {buildingColors} from '../raven/late-night/ink/alley-materials.js';
import {townGeometry,townFile} from '../raven/late-night/ink/alley-shot.js';

test('transfer includes actual occupied cells with their current heights and a copy of the drawing colours',()=>{
  const plan=setHouse(setHouse(createPlan(),6,2),8,1);
  const scene=townGeometry(plan);
  assert.equal(scene.version,1);
  assert.equal(scene.camera,plan.camera);
  assert.deepEqual(scene.buildings.map(b=>[b.cell,b.height]),[[6,2],[8,1]]);
  for(const b of scene.buildings) {
    assert.deepEqual(b.colors,buildingColors(b.cell));
    assert.notEqual(b.colors,buildingColors(b.cell));
    assert.ok(b.anchor.every(coordinate=>Number.isInteger(coordinate)&&coordinate>=0&&coordinate<=1000));
  }
  assert.notDeepEqual(scene.buildings[0].anchor,scene.buildings[1].anchor);
  assert.deepEqual(plan.cells.filter(Boolean),[2,1]);
});

test('changing the camera changes frame anchors, and first-person captures retain offscreen houses',()=>{
  const plan=setHouse(setHouse(createPlan(),18,1),9,2);
  const views=['quay','roof','square'].map(camera=>townGeometry({...plan,camera}));
  assert.deepEqual(views.map(v=>v.camera),['quay','roof','square']);
  assert.notDeepEqual(views[0].buildings[0].anchor,views[1].buildings[0].anchor);
  assert.equal(views[2].buildings.find(b=>b.cell===18).anchor,null);
  assert.ok(views[2].buildings.find(b=>b.cell===9).anchor);
  assert.equal(views[2].buildings.length,2);
});

test('unbuilt and malformed towns do not yield shots; portable copy identifies its schema',()=>{
  const plan=createPlan();
  assert.equal(townGeometry(plan),null);
  assert.equal(townGeometry({...plan,cells:[...plan.cells,1]}),null);
  assert.equal(townGeometry({...plan,cells:plan.cells.map((v,i)=>i===3*WIDTH?1:v)}),null);
  assert.equal(townGeometry({...plan,camera:'unknown'}),null);
  assert.deepEqual(townFile({id:'example'}),{format:'raven-coastal-board',version:1,board:{id:'example'}});
});

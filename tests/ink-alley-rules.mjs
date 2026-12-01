import assert from 'node:assert/strict';
import test from 'node:test';
import {
  WIDTH, HEIGHT, CINEMA, SQUARE, createPlan, validAlleyPlan, setHouse,
  createSession, edit, configure, undo, inspectPlan
} from '../raven/late-night/ink/alley-rules.js';

const build = (...plots) => plots.reduce((plan, [cell, level]) => setHouse(plan, cell, level), createPlan());
const adjacent = (a, b) => Math.abs(a % WIDTH - b % WIDTH) +
  Math.abs(Math.floor(a / WIDTH) - Math.floor(b / WIDTH)) === 1;
function checkRoute(plan, route) {
  assert.equal(route[0], CINEMA);
  assert.equal(route.at(-1), SQUARE);
  for (const [index, cell] of route.entries()) {
    assert.equal(plan.cells[cell], 0);
    if (index) assert.ok(adjacent(route[index - 1], cell));
  }
}

test('a blank plan has a pedestrian route and a view but cannot earn the commission', () => {
  const plan = createPlan();
  assert.deepEqual(plan, {version:1, cells:Array(WIDTH * HEIGHT).fill(0), name:'', camera:'quay', mode:'free'});
  const result = inspectPlan(plan);
  checkRoute(plan, result.route);
  assert.equal(result.houses, 0);
  assert.equal(result.upstairs, 0);
  assert.deepEqual(result.sightline, [9,4]);
  assert.equal(result.blockedSight, null);
  assert.equal(result.complete, false);
});

test('a bridge needs two two-storey houses and an open cell; balconies follow their frontage', () => {
  const oneLower = build([6,2],[8,1]);
  assert.deepEqual(inspectPlan(oneLower).bridges, []);
  const houses = setHouse(oneLower,8,2);
  assert.equal(inspectPlan(houses).houses,2);
  assert.equal(inspectPlan(houses).upstairs,2);
  assert.deepEqual(inspectPlan(houses).bridges,[{from:6,over:7,to:8}]);
  assert.deepEqual(inspectPlan(houses).balconies,[{cell:6,front:11},{cell:8,front:13}]);
  const infill = setHouse(houses,7,1);
  assert.deepEqual(inspectPlan(infill).bridges, []);
  const closedFront = setHouse(houses,11,1);
  assert.deepEqual(inspectPlan(closedFront).balconies,[{cell:8,front:13}]);
  assert.deepEqual(setHouse(closedFront,11,0),houses);
  assert.deepEqual(houses.cells[7],0);
});

test('two different street layouts succeed, with a legal route and a clear north sightline', () => {
  for (const [first, second, middle] of [[6,8,7],[1,11,6]]) {
    const plan = build([first,2],[second,2]);
    const result = inspectPlan(plan);
    assert.deepEqual(result.bridges,[{from:first,over:middle,to:second}]);
    assert.equal(result.complete,true);
    checkRoute(plan,result.route);
    assert.deepEqual(inspectPlan(plan),inspectPlan(JSON.parse(JSON.stringify(plan))));
  }
  assert.deepEqual(inspectPlan(build([4,2],[6,2])).bridges,[]);
  assert.deepEqual(inspectPlan(build([17,2])).balconies,[]);
});

test('a bridge can stay in place while the street is blocked or the view is lost', () => {
  const plan = build([6,2],[8,2]);
  const blockedDoor = setHouse(setHouse(plan,10,1),16,1);
  assert.equal(inspectPlan(blockedDoor).bridges.length,1);
  assert.deepEqual(inspectPlan(blockedDoor).route,[]);
  assert.equal(inspectPlan(blockedDoor).complete,false);
  const blockedView = setHouse(setHouse(plan,4,1),9,1);
  checkRoute(blockedView,inspectPlan(blockedView).route);
  assert.equal(inspectPlan(blockedView).blockedSight,9);
  assert.equal(inspectPlan(blockedView).complete,false);
  const clearNear = setHouse(blockedView,9,0);
  assert.equal(inspectPlan(clearNear).blockedSight,4);
  assert.equal(inspectPlan(setHouse(clearNear,4,0)).complete,true);
});

test('the walking route can go underneath an upper bridge', () => {
  // With all other cells occupied this corridor is the only route; blocking the middle severs it.
  const corridor = [15,16,11,12,13,14];
  let plan = createPlan();
  for (let i=0; i<WIDTH*HEIGHT; i++) if (!corridor.includes(i)) plan=setHouse(plan,i,1);
  plan=setHouse(setHouse(plan,7,2),17,2);
  const result=inspectPlan(plan);
  assert.ok(result.bridges.some(b=>b.over===12));
  assert.deepEqual(result.route,corridor);
  assert.deepEqual(inspectPlan(setHouse(plan,12,1)).route,[]);
});

test('placement previews and undo restore exact cells, camera, name and mode across deletes and overrides', () => {
  const external = createPlan();
  let current = createSession(external);
  external.cells[0] = 1;
  assert.equal(current.plan.cells[0],0);
  const commits=[current.plan];
  const remember=s=>{current=s; commits.push(current.plan);};
  const preview=setHouse(current.plan,6,1);
  assert.equal(preview.cells[6],1);assert.equal(current.plan.cells[6],0);
  remember(edit(current,6,1));remember(edit(current,6,2));remember(edit(current,8,2));
  remember(configure(current,{name:'زقاق السينما',camera:'roof',mode:'commission'}));
  const named = JSON.parse(JSON.stringify(current.plan));
  assert.ok(validAlleyPlan(named));assert.equal(inspectPlan(named).complete,true);
  assert.deepEqual(createSession(named).plan,current.plan);
  remember(edit(current,6,0));
  for(const expected of commits.slice(0,-1).reverse()) {
    current=undo(current);
    assert.deepEqual(current.plan,expected);
  }
  assert.equal(undo(current),current);
});

test('invalid options, rebuilt protected squares and repeated operations do not create undo entries', () => {
  const s=createSession();
  for (const pos of [CINEMA,SQUARE,-1,20,1.5,'3']) assert.equal(edit(s,pos,1),s);
  for (const level of [-1,3,'2',null]) assert.equal(edit(s,2,level),s);
  assert.equal(edit(s,2,0),s);
  for (const patch of [{name:''},{mode:'sandbox'}, {camera:'roof',unknown:true},
    {name:'x'.repeat(61)},{name:'a\nb'},{camera:'from-a-url'},null]) assert.equal(configure(s,patch),s);
});

test('portable schema accepts only an exact 5×4 editable plan with known options', () => {
  const plan=createPlan();
  const malformed=[null, [], 'data', {...plan,version:2},{...plan,extra:true},{...plan,html:'anything'},
    {...plan,camera:'quayside'},{...plan,mode:'online'},{...plan,name:[]},{...plan,name:'a\tb'},
    {...plan,name:'x'.repeat(61)},{...plan,cells:[]},{...plan,cells:Array(21).fill(0)},
    {...plan,cells:[...Array(19).fill(0),5]},{...plan,cells:[...Array(19).fill(0),'1']}];
  for(const field of ['version','name','camera','mode','cells']) {
    const missing={...plan};delete missing[field];malformed.push(missing);
  }
  for(const cell of [CINEMA,SQUARE]) { const d=createPlan();d.cells[cell]=1;malformed.push(d); }
  const withArrayField=createPlan();withArrayField.cells.caption='extra';malformed.push(withArrayField);
  const sparse=createPlan();delete sparse.cells[3];malformed.push(sparse);
  for(const v of malformed) assert.equal(validAlleyPlan(v),false);
  assert.ok(validAlleyPlan({...plan,name:'a'.repeat(60)}));
  assert.throws(()=>createSession({...plan,version:9}),TypeError);
});

test('the square sightline traces each landmark against occupied building volumes', async () => {
  const {seaMarks,blockerFromSquare}=await import('../raven/late-night/ink/alley-rules.js');
  const lamp=seaMarks.find(mark=>mark.id==='light'), buoy=seaMarks.find(mark=>mark.id==='buoy');
  const low=build([3,1],[4,1]);
  assert.equal(blockerFromSquare(low,lamp),null);
  assert.equal(blockerFromSquare(setHouse(low,3,2),lamp),3);
  assert.equal(blockerFromSquare(low,buoy),4);
  assert.equal(blockerFromSquare(setHouse(low,9,1),buoy),9);
  const elevated={...buoy,z:1.8};
  assert.equal(blockerFromSquare(low,elevated),null);
  assert.equal(blockerFromSquare(setHouse(low,4,2),elevated),4);
  assert.equal(blockerFromSquare(low,{...buoy,y:1.8}),null);
});

test('the sea commission accepts different house heights and layouts while preserving the cinema footpath and central buoy', () => {
  for (const p of [build([3,1],[8,1]),build([1,2],[11,2])]) {
    assert.ok(inspectPlan(p).seaComplete);
    assert.equal(inspectPlan(setHouse(p,4,1)).seaComplete,false);
    assert.equal(inspectPlan(setHouse(setHouse(p,16,1),10,1)).seaComplete,false);
    const square=configure(createSession(p),{mode:'sea-view',camera:'square'});
    assert.ok(validAlleyPlan(JSON.parse(JSON.stringify(square.plan))));
    assert.deepEqual(undo(square).plan,p);
  }
  assert.equal(inspectPlan(build([6,2])).seaComplete,false);
});

test('the studio receives an on-screen facade anchor only for buildings visible from the square', async () => {
  const {squareAnchor}=await import('../raven/late-night/ink/alley-square.js');
  let p=build([4,1],[17,2]);
  const anchor=squareAnchor(p,4);
  assert.equal(anchor[0],500);
  assert.ok(anchor[1]>0 && anchor[1]<1000);
  assert.equal(squareAnchor(p,17),null);
  p=setHouse(p,9,2);
  assert.equal(squareAnchor(p,4),null);
  assert.ok(squareAnchor(p,9));
});

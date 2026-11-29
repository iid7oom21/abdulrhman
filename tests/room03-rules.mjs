import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,act,remaining,elapsed,validState,hintText,slideView,lamps,nextTile,DURATION_MS,SLIDE_MARK,SCRAMBLE,GOAL,SWITCHES,PUZZLES,TICKETS} from '../raven/late-night/room03/rules.js';

const startAt=1_800_000_000_000;
function player(mode='timed') {
  let state=initial(mode,startAt);
  const send=(action,at=startAt+2000)=>{
    const before=structuredClone(state);
    const old=state;
    state=act(state,action,at);
    assert.deepEqual(old,before,'actions do not mutate their input');
    assert.ok(validState(state),'invalid state after '+JSON.stringify(action));
    return state;
  };
  send({type:'start',mode},startAt);
  return {send,get state(){return state;}};
}
function getToPanel() {
  const p=player();
  for(const a of [
    {type:'inspect',object:'tickets'},{type:'code',puzzle:'tickets',value:'٧٢٩٤'},
    {type:'take',item:'drawer-key'},{type:'use',item:'drawer-key'},{type:'take',item:'manual'},
    {type:'inspect',object:'manual'},{type:'take',item:'transparency'},{type:'use',item:'transparency'},
    {type:'pose',...SLIDE_MARK},{type:'code',puzzle:'slide',value:'3916'},{type:'take',item:'projector-part'},
    {type:'use',item:'projector-part'},{type:'lower-screen'},{type:'project'}
  ])p.send(a);
  return p;
}
function getToBox() {
  const p=getToPanel();
  for(const button of ['B','D','A'])p.send({type:'switch',button});
  p.send({type:'test-panel'});
  return p;
}
function getKey(p) {
  for(let i=0;i<20&&!p.state.solved.includes('tiles');i++)p.send({type:'move-tile',tile:nextTile(p.state.tiles)});
  p.send({type:'take',item:'exit-key'});
  return p;
}

test('entering a timed room does not start it: deadline is fixed only on explicit start',()=>{
  const ready=initial('timed',startAt);
  assert.equal(ready.status,'ready');assert.equal(ready.deadline,null);
  assert.equal(remaining(ready,startAt+7_200_000),DURATION_MS);
  assert.strictEqual(act(ready,{type:'tick'},startAt+7_200_000),ready);
  const started=act(ready,{type:'start'},startAt+7_200_000),deadline=started.deadline;
  assert.equal(deadline,startAt+7_200_000+DURATION_MS);
  const restored=JSON.parse(JSON.stringify(started));
  assert.ok(validState(restored));
  assert.equal(remaining(restored,deadline-750),750);
  assert.equal(act(restored,{type:'pause'},deadline-500).last.reason,'training-only');
  const expired=act(restored,{type:'inspect',object:'tickets'},deadline);
  assert.equal(expired.status,'expired');assert.equal(expired.endedAt,deadline);assert.deepEqual(expired.seen,[]);
  assert.equal(expired.challengeResult,'expired');assert.strictEqual(act(expired,{type:'tick'},deadline+6000),expired);
  const training=act(expired,{type:'continue-training'},deadline+9000);
  assert.equal(training.mode,'training');assert.equal(training.challengeResult,'expired');assert.equal(remaining(training,deadline+9000),null);
  const restarted=act(training,{type:'restart',mode:'timed'},deadline+10000);
  assert.deepEqual(restarted,initial('timed',deadline+10000));
});

test('manual assistance and errors require explicit actions: observation, navigation and duplicates cost nothing',()=>{
  const p=player();
  assert.equal(p.send({type:'open-door'}).last.reason,'take-exit-key');
  assert.equal(p.send({type:'take',item:'projector-part'}).last.reason,'open-compartment');
  assert.equal(p.send({type:'hint',puzzle:'tiles'}).last.kind,'blocked');
  assert.equal(p.send({type:'code',puzzle:'tickets',value:'7294'}).last.reason,'read-tickets');
  const note='<study> my paper note';
  p.send({type:'note',text:note});assert.equal(p.state.notes,note);
  p.send({type:'inspect',object:'tickets'});p.send({type:'inspect',object:'tickets'});
  assert.deepEqual(p.state.seen,['tickets']);
  assert.equal(p.send({type:'code',puzzle:'tickets',value:'7'}).last.reason,'four-digits');
  assert.equal(p.state.mistakes,0);
  p.send({type:'code',puzzle:'tickets',value:'7249'});assert.equal(p.state.mistakes,1);
  for(let i=0;i<5;i++)p.send({type:'hint',puzzle:'tickets'});
  assert.equal(p.state.hints.tickets,3);assert.equal(p.state.mistakes,1);
  assert.equal(new Set([1,2,3].map(level=>hintText(p.state,'tickets',level)[1])).size,3);
  assert.deepEqual(TICKETS.map(t=>t.time).sort(),['18:10','18:25','18:40','18:55']);
  p.send({type:'code',puzzle:'tickets',value:'۷۲۹۴'});assert.deepEqual(p.state.solved,['tickets']);
  assert.deepEqual(p.state.inventory,[]);p.send({type:'take',item:'drawer-key'});p.send({type:'take',item:'drawer-key'});
  assert.deepEqual(p.state.inventory,['drawer-key']);p.send({type:'use',item:'drawer-key'});p.send({type:'use',item:'drawer-key'});
  assert.deepEqual(p.state.used,['drawer-key']);assert.equal(p.state.notes,note);
});

test('the four digit cutouts sample actual rotated and translated cells, with a single registered alignment',()=>{
  let registered=0;
  const readings=new Set(), windowLayouts=new Set();
  for(let rotation=0;rotation<4;rotation++)for(let x=0;x<3;x++)for(let y=0;y<3;y++){
    const pose={x,y,rotation},projection=slideView(pose);
    assert.equal(projection.cells.length,25);
    const exposed=projection.cells.filter(c=>c.window!==null).sort((a,b)=>a.window-b.window);
    assert.deepEqual(exposed.map(c=>c.window),[1,2,3,4]);
    assert.equal(projection.digits,exposed.map(c=>c.digit).join(''));
    readings.add(projection.digits);windowLayouts.add(exposed.map(c=>c.x+','+c.y).join('/'));
    if(projection.aligned){registered++;assert.deepEqual(pose,SLIDE_MARK);assert.equal(projection.digits,'3916');}
  }
  assert.equal(registered,1);assert.equal(windowLayouts.size,36);assert.ok(readings.size>28);
  const p=player();p.send({type:'inspect',object:'tickets'});p.send({type:'code',puzzle:'tickets',value:'7294'});
  p.send({type:'take',item:'drawer-key'});p.send({type:'use',item:'drawer-key'});
  p.send({type:'take',item:'transparency'});p.send({type:'use',item:'transparency'});
  const wrong=p.send({type:'code',puzzle:'slide',value:'3916'});
  assert.equal(wrong.last.reason,'slide-marks');assert.equal(wrong.mistakes,1);
  p.send({type:'pose',...SLIDE_MARK});p.send({type:'code',puzzle:'slide',value:'3910'});
  assert.equal(p.state.last.reason,'slide-digits');assert.equal(p.state.mistakes,2);
  p.send({type:'code',puzzle:'slide',value:'٣٩١٦'});assert.deepEqual(p.state.solved,['tickets','slide']);
});

test('the projected switch diagram agrees with all sixteen switch patterns; only confirming the matching one unlocks the box',()=>{
  const outcomes=[];
  for(let mask=0;mask<16;mask++){
    const p=getToPanel();const expected=[false,false,false,false,false];
    for(const [i,button] of ['A','B','C','D'].entries())if((mask&(1<<i))!==0){
      for(const lamp of SWITCHES[button])expected[lamp-1]=!expected[lamp-1];
      p.send({type:'switch',button});
    }
    assert.deepEqual(lamps(p.state.panelMask),expected);assert.equal(p.state.mistakes,0);
    assert.equal(p.state.solved.includes('panel'),false);
    const matches=expected.join(',')===[true,false,true,true,true].join(',');
    p.send({type:'test-panel'});assert.equal(p.state.solved.includes('panel'),matches);
    assert.equal(p.state.mistakes,matches?0:1);
    if(matches)outcomes.push(mask);
  }
  assert.deepEqual(outcomes,[11]);
  const p=getToPanel(),original=p.state.panelMask;
  p.send({type:'switch',button:'C'});p.send({type:'switch',button:'C'});assert.equal(p.state.panelMask,original);
});

test('reset circuit clears only unconfirmed switches, with no penalty and no backwards unlock',()=>{
  const early=player();
  assert.equal(early.send({type:'reset-panel'}).last.reason,'run-projector');
  const p=getToPanel();
  p.send({type:'switch',button:'C'});p.send({type:'switch',button:'D'});
  const before=p.state,after=p.send({type:'reset-panel'});
  assert.equal(after.panelMask,0);
  assert.deepEqual(after,{...before,panelMask:0,last:after.last});
  assert.equal(after.last.kind,'ok');
  assert.strictEqual(p.send({type:'reset-panel'}),after);
  const sealed=getToBox(),saved=sealed.state;
  assert.strictEqual(sealed.send({type:'reset-panel'}),saved);
});

test('the slider starts ten legal moves away; every dynamic hint shortens an independently measured path',()=>{
  const neighbours=b=>{
    const space=b.indexOf(0),choices=[];
    for(let i=0;i<9;i++)if(Math.abs(i%3-space%3)+Math.abs(Math.floor(i/3)-Math.floor(space/3))===1){
      const n=[...b];[n[space],n[i]]=[n[i],n[space]];choices.push(n);
    }
    return choices;
  };
  const pool=[[...GOAL]],dist=new Map([[GOAL.join(''),0]]);
  for(let i=0;i<pool.length&&dist.get(pool[i].join(''))<12;i++){
    const b=pool[i],d=dist.get(b.join(''));
    for(const n of neighbours(b))if(!dist.has(n.join(''))){dist.set(n.join(''),d+1);pool.push(n);}
  }
  assert.equal(dist.get(SCRAMBLE.join('')),10);
  const p=getToBox();
  assert.equal(p.send({type:'move-tile',tile:4}).last.reason,'adjacent-only');
  assert.equal(p.state.mistakes,0);p.send({type:'test-tiles'});assert.equal(p.state.mistakes,1);
  p.send({type:'move-tile',tile:2});assert.notDeepEqual(p.state.tiles,SCRAMBLE);
  assert.match(hintText(p.state,'tiles',3)[1],new RegExp('tile '+nextTile(p.state.tiles)+' '));
  p.send({type:'reset-tiles'});assert.deepEqual(p.state.tiles,SCRAMBLE);assert.equal(p.state.mistakes,1);
  for(let depth=10;depth>0;depth--){
    assert.equal(dist.get(p.state.tiles.join('')),depth);
    const guess=nextTile(p.state.tiles);
    p.send({type:'move-tile',tile:guess});
    assert.equal(dist.get(p.state.tiles.join('')),depth-1);
  }
  assert.equal(nextTile(p.state.tiles),0);assert.deepEqual(p.state.tiles,GOAL);
  assert.deepEqual(p.state.solved,['tickets','slide','panel','tiles']);assert.equal(p.state.inventory.includes('exit-key'),false);
  assert.throws(()=>nextTile([2,1,3,4,5,6,7,8,0]),TypeError);
});

test('the exit key must be picked up and used explicitly, and a last-millisecond win cannot be claimed after expiry',()=>{
  const p=getKey(getToBox());const s=p.state,deadline=s.deadline;
  const early=act(s,{type:'open-door'},deadline-1);
  assert.ok(validState(early));assert.deepEqual(early.solved,PUZZLES);assert.equal(early.status,'escaped');assert.equal(early.challengeResult,'escaped');
  assert.equal(remaining(early,deadline+9000),1);assert.strictEqual(act(early,{type:'tick'},deadline+9000),early);
  const late=act(s,{type:'open-door'},deadline+1);assert.equal(late.status,'expired');assert.equal(late.used.includes('exit-key'),false);
  const training=act(late,{type:'continue-training'},deadline+9000);
  const practiced=act(training,{type:'open-door'},deadline+9900);
  assert.ok(validState(practiced));assert.equal(practiced.status,'escaped');assert.equal(practiced.challengeResult,'expired');
});

test('training pauses independently, preserves notes, and excludes the pause from active elapsed time',()=>{
  const p=player('training');p.send({type:'note',text:'My note'});
  p.send({type:'pause'},startAt+2000);assert.equal(elapsed(p.state,startAt+40000),2000);
  const paused=p.state;p.send({type:'take',item:'manual'},startAt+30000);assert.strictEqual(p.state,paused);
  p.send({type:'resume'},startAt+42000);assert.equal(elapsed(p.state,startAt+43000),3000);
  assert.equal(p.state.notes,'My note');assert.equal(p.state.deadline,null);assert.equal(remaining(p.state),null);
  p.send({type:'restart',mode:'training'},startAt+45000);assert.equal(p.state.status,'ready');assert.equal(p.state.notes,'');
});

test('import validation rejects impossible dependencies, deadlines, unknown fields and unsolvable boards',()=>{
  const initialRun=player().state;
  for(const mutate of [
    s=>s.deadline++,s=>s.panelMask=17,s=>s.inventory.push('exit-key'),s=>s.inventory.push('../key'),
    s=>s.solved.push('panel'),s=>s.flags.projectorOn=true,s=>s.flags.drawerOpen=true,
    s=>s.piece='<button>',s=>s.notes='x'.repeat(2001),s=>s.hints.tiles=1,s=>s.pausedMs=10,
    s=>s.tiles=[2,1,3,4,5,6,7,8,0],s=>s.used.push('exit-key'),s=>s.endedAt=startAt,
    s=>s.pose.rotation=7,s=>s.last.reason='http://example.invalid'
  ]) {const s=structuredClone(initialRun);mutate(s);assert.equal(validState(s),false);}
  assert.equal(validState(undefined),false);assert.equal(validState('{}'),false);
  assert.ok(validState(JSON.parse(JSON.stringify(getKey(getToBox()).state))));
});

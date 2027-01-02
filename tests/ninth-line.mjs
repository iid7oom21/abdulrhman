// Story graph checks use public choices, never a list of puzzle solutions.
import test from 'node:test'
import assert from 'node:assert/strict'
import { access } from 'node:fs/promises'
import { initial, validState, chapter, scene, transition, journal, otherSide, tapeTitle } from '../raven/games/ninth-line/story.js'
import { routes as callers, people, endings } from '../raven/games/ninth-line/calls.js'
import { start, use, validDraft, devices, solved } from '../raven/games/ninth-line/devices.js'
import { renderDevice } from '../raven/games/ninth-line/equipment.js'
import { actors } from '../raven/games/ninth-line/view.js'
import { network, routes, center } from '../raven/games/ninth-line/wires.js'
import { onPlan } from '../raven/games/ninth-line/route-map.js'

const permutations=items=>!items.length?[[]]:items.flatMap(x=>
  permutations(items.filter(y=>y!==x)).map(tail=>[x,...tail]))
const two=([ar,en])=>{
  assert.ok(typeof ar==='string'&&/[\u0600-\u06ff]/.test(ar),ar)
  assert.ok(typeof en==='string'&&/[a-z]/i.test(en),en)
}

test('Every call order supports nine chapters, bilingual dialogue, and every ending',()=>{
  const orders=permutations(callers)
  assert.equal(orders.length,6)
  for(const order of orders){
    const finished=new Set()
    for(let take=0;take<3;take++){
      for(const connect of [true,false]){
        const s=initial(),seen=new Set(),read=new Set()
        let actions=0
        while(++actions<=155){
          const saved=JSON.parse(JSON.stringify(s))
          assert.ok(validState(saved),s.at)
          const v=scene(saved)
          assert.deepEqual(v,scene(s))
          two(chapter(s))
          if(v.bg)assert.ok(actors[v.bg],v.bg)
          seen.add(s.ch)
          if(v.kind==='ending')break
          let next=v.next
          if(v.kind==='knock'){
            if(s.at==='wake'){
              s.knocks=[[24,45,0],[71,30,350],[43,52,164]]
              if(!connect)next={to:'firstBack',note:'otherHand'}
            }else{
              assert.equal(s.at,'ringBack')
              assert.equal(s.knocks.length,3)
              if(!connect)next={to:'itsKnock',note:'letIt'}
            }
          }
          if(v.kind==='talk'){
            for(const [i,[actor,ar,en,bg]] of v.lines.entries()){
              assert.ok(people[actor],actor)
              assert.ok(validState({...s,step:i}),s.at)
              if(bg)assert.ok(actors[bg],bg)
              two([ar,en])
            }
            if(v.choices.length){
              v.choices.forEach(two)
              next=v.choices[v.choices.length===3?take:connect?0:1][2]
            }
          }
          if(v.kind==='room'){
            two(v.goal);two(v.hint)
            v.spots.forEach(spot=>two(spot.name))
            next=v.spots.find(p=>p.id===v.target)?.to
          }
          if(v.kind==='puzzle'){
            assert.ok(devices[v.id])
            read.add(v.id)
          }
          if(v.kind==='maze')assert.ok(routes[v.id])
          if(v.kind==='choose')next=v.choices.find(q=>q.id===order[s.order.length])?.to
          if(v.kind==='pair'){
            two(v.question)
            v.answers.forEach(two)
            next=v.answers.find(row=>Boolean(row[2].save)===connect)[2]
          }
          assert.ok(next,'Unreachable next action for '+s.at)
          transition(s,next)
        }
        assert.equal(s.at,'ending')
        assert.equal(seen.size,9)
        assert.ok(s.notes.includes(connect?'warnSelf':'letIt'))
        assert.equal(read.size,8)
        assert.deepEqual(s.order,order)
        assert.equal(s.safe.length,connect?3:0)
        finished.add(s.ending)
      }
    }
    assert.equal(finished.size,4)
  }
})

test('The journals and scenes use complete bilingual entries and local artwork',async()=>{
  two(tapeTitle)
  for(const [person,ar,en,bg] of otherSide.lines){
    two([ar,en])
    assert.ok(people[person])
    assert.ok(actors[bg])
  }
  for(const row of Object.values(journal)){two(row);two(row.slice(2))}
  for(const row of endings){two(row);assert.ok(actors[row[2]])}
  for(const [sheet] of Object.values(actors)){
    await access(new URL('../raven/games/ninth-line/art/'+sheet+'.webp',import.meta.url))
  }
})

test('Devices resume legal moves and reject incomplete or damaged saves',()=>{
  assert.equal(Object.keys(devices).length,8)
  for(const [id,description] of Object.entries(devices)){
    description.forEach(two)
    const d=start(id)
    assert.ok(validDraft(d,id))
    assert.equal(solved(d),false)
    for(const index of [0,1]){
      const html=renderDevice(d,(...text)=>text[index])
      assert.ok(html.includes(description[0][index]))
      assert.doesNotMatch(html,/undefined|NaN/)
    }
    assert.equal(validDraft({...d,values:[-1]},id),false)
    assert.equal(validDraft({...d,attempts:-1},id),false)
    if(id!=='road'){
      use(d,1)
      assert.ok(validDraft(JSON.parse(JSON.stringify(d)),id),id)
    }
  }
  const s=initial()
  for(const patch of [{notes:['bogus']},{step:99},{at:'missing'},{order:[false]},{ch:0},{safe:['lift']},{trust:[null]},{ch:5}]){
    assert.equal(validState({...s,...patch}),false)
  }
})

test('All five passages have continuous, bounded routes and consistent plan hit targets',()=>{
  assert.equal(Object.keys(routes).length,5)
  for(const [id,map] of Object.entries(routes)){
    const n=network(id)
    assert.ok(map.every(line=>line.length===n.cols))
    assert.ok(n.switches.length>0)
    for(const k of ['S','R','P','O'])assert.equal(n.tunnels.filter(c=>c.type===k).length,1)
    for(const cell of n.tunnels){
      const walk=n.path(n.spawn,cell)
      assert.ok(walk)
      let prev=n.spawn
      for(const waypoint of walk){
        assert.notEqual(waypoint.type,'#')
        assert.equal(Math.abs(prev.x-waypoint.x)+Math.abs(prev.y-waypoint.y),1)
        prev=waypoint
      }
      assert.equal(prev,cell)
      assert.equal(n.reachable(center(cell),cell),true)
    }
    const pos=center(n.spawn)
    for(let j=0;j<80;j++)n.move(pos,-.06,-.06)
    assert.ok(pos.x>1&&pos.y>1)
    assert.equal(n.at(pos),n.spawn)
    const canvas={width:n.cols+1,height:n.rows+1,
      getBoundingClientRect:()=>({width:640,height:240,left:0,top:0})}
    const size=240/(n.rows+1)
    for(const c of n.targets){
      const clientX=320+(c.x+.5-n.cols/2)*size
      const clientY=120+(c.y+.5-n.rows/2)*size
      assert.equal(onPlan(canvas,n,{clientX,clientY}),c)
    }
    assert.equal(onPlan(canvas,n,{clientX:0,clientY:0}),null)
  }
})

test('Apartment observations keep bearings, tools and separate ways back to each room',async()=>{
  const {inventory}=await import('../raven/games/ninth-line/apartment.js')
  const s=initial()
  assert.deepEqual(inventory(s),[])
  transition(s,'peek')
  assert.equal(scene(s).exit,'room')
  s.focus=2;s.zoomed=true
  assert.ok(validState(s))
  assert.ok(!validState({...s,focus:3}))
  transition(s,scene(s).exit)
  assert.equal(s.focus,undefined)
  Object.assign(s,{at:'hub',notes:['wire','glass','lock']})
  transition(s,'watch')
  assert.equal(scene(s).exit,'hub')
  const sets=new Set()
  for(const ch of [1,2,3,4,8]){
    s.ch=ch
    s.order=callers.slice(0,ch-1)
    for(const at of ['peek','watch']){
      s.at=at
      const v=scene(s)
      assert.ok(validState(s))
      sets.add(v.bg)
      assert.equal(v.points.length,3)
      assert.equal(v.exit,ch===8?'lastRoom':'hub')
      for(const point of v.points){
        two(point.name)
        two(point.caption)
        if(point.actor)assert.ok(people[point.actor])
      }
      if(v.item)assert.ok(inventory(s).includes(v.item))
    }
  }
  assert.equal(sets.size,5)
  assert.ok(!inventory(s).includes('brass'))
  s.notes.push('brass')
  assert.equal(inventory(s).length,4)
  const ending=flags=>scene({...s,ch:9,at:'outcome',ending:1,flags}).lines
  assert.notDeepEqual(ending(['blind']),ending(['warned']))
  assert.equal(ending([]).length+1,ending(['warned']).length)
})

test('All listening scenes allow a full breath between audible cues',async()=>{
  const {encounters,moment}=await import('../raven/games/ninth-line/still.js')
  for(const [id,spec] of Object.entries(encounters)){
    let elapsed=0
    for(const [i,[a,h,b]] of spec.cycles.entries()){
      assert.ok(a+h<6.6 && b>1.8,id)
      assert.equal(moment(spec.cycles,elapsed+.1).phase,'approach')
      assert.equal(moment(spec.cycles,elapsed+a+.1).phase,'hold')
      assert.equal(moment(spec.cycles,elapsed+a+h+.1).phase,'rest')
      assert.equal(moment(spec.cycles,elapsed+a+.1).i,i)
      elapsed+=a+h+b
    }
    assert.equal(moment(spec.cycles,elapsed+.1).phase,'safe')
  }
})


test('Door signature has bounded coordinates and gaps and keeps old dialogue saves playable',async()=>{
  const {beatPoint}=await import('../raven/games/ninth-line/knock.js')
  const run=initial()
  const knocks=[beatPoint(.23,.77,2246,true),beatPoint(1.23,.5,0),beatPoint(.64,-1,32000)]
  assert.deepEqual(knocks,[[23,77,0],[100,50,100],[64,0,1200]])
  assert.ok(validState({...run,knocks}))
  for(const invalid of [null,'1,2',[[1,2,20]],[...knocks,[1,1,150]],[[101,0,0]],[[1,2,0],[3,4,56000]]]){
    assert.equal(validState({...run,knocks:invalid}),false)
  }
  delete run.knocks
  run.step=2
  assert.ok(validState(run))
  assert.equal(scene(run).kind,'talk')
  transition(run,scene(run).next)
  assert.equal(scene(run).kind,'room')
})

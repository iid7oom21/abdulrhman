// node --test tests/short-cases-rules.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { tales } from '../raven/short-cases/catalog.js';
import { boards } from '../raven/short-cases/boards.js';
import { fresh, play, points, summarize, localNight, createJournal } from '../raven/raven-upgrades.js';

test('each new library entry has a local cover, three exhibits, a puzzle, and one reachable ending', async () => {
  assert.equal(tales.length, 30);
  assert.equal(new Set(tales.map(t => t.ar)).size, 30);
  assert.equal(new Set(tales.map(t => t.id)).size, 30);
  assert.equal(Object.keys(boards).length, tales.length);
  for (const kind of ['pair','order','match'])
    assert.equal(Object.values(boards).filter(b => b.kind === kind).length, 10);
  for (const {id, ar, en, hook, art} of tales) {
    assert.match(id, /^\d{2}$/);
    assert.match(art, /^[a-z0-9/-]+\.webp$/);
    assert.ok((await stat(new URL('../raven/' + art, import.meta.url))).size > 1024);
    const b = boards[id];
    assert.ok(ar && en && hook && b.prompt && b.question);
    for (const field of ['evidence','paths','hints']) assert.equal(b[field].length, 3);
    assert.equal(new Set(b.hints).size, 3);
    assert.equal(b.paths.filter(p => p.ending).length, 1);
    assert.equal(b.paths.filter(p => p.retry).length, 2);
    assert.equal(new Set(b.paths.map(p => p.label)).size, 3);
    assert.equal(new Set(b.evidence.map(e => e.label)).size, 3);
    if (b.kind === 'match') assert.equal(new Set(b.evidence.map(e => e.role)).size, 3);
    if (b.kind === 'order') assert.equal(new Set(b.sequence).size, 3);
    if (b.kind === 'pair') assert.equal(b.evidence.filter(e => e.revisit).length, 1);
  }
});

const move = (b,s,type,i) => play(b,s,{type,i}).state;
const examine = (b,s) => [0,1,2].reduce((r,i) => move(b,r,'open',i),s);
function attempt(b, s, order) {
  for (const i of order) s = move(b,s,'pick',i);
  return play(b,s,{type:'check'});
}

test('every board has a unique deduction, retry is possible, and neither revealing nor replaying farms a reward', () => {
  for (const b of Object.values(boards)) {
    const unseen = fresh();
    for (const action of ['check','judge','connect','pick'])
      assert.deepEqual(move(b,unseen,action,0), unseen);
    let s = move(b,examine(b, unseen),'connect');
    assert.equal(s.chapter, 2);
    const orders = b.kind === 'pair' ? [[0,1],[1,2],[0,2]]
      : [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
    const attempts = orders.map(o => attempt(b,s,o));
    assert.equal(attempts.filter(a => a.state.chapter===3).length,1);
    const miss = attempts.find(a => a.state.chapter===2);
    assert.ok(miss.feedback);
    s = move(b,miss.state,'clear');
    assert.deepEqual(s.picks, []);
    s = attempts.find(a => a.state.chapter===3).state;
    const paths = b.paths.map((p,i) => play(b,s,{type:'judge',i}));
    assert.equal(paths.filter(r => r.state.solved).length, 1);
    for (const {state, feedback} of paths) {
      if (state.solved) {
        assert.equal(points(state),60);
        assert.deepEqual(move(b,state,'judge',0),state);
        assert.deepEqual(move(b,state,'hint'),state);
        assert.deepEqual(move(b,state,'reveal'),state);
      } else {
        assert.ok(feedback);
        assert.equal(state.chapter,3);
        assert.equal(points(state),0);
      }
    }
    let hinted=s;
    for(let i=0;i<6;i++) hinted=move(b,hinted,'hint');
    assert.equal(hinted.hintsUsed,3);
    assert.equal(points(hinted),0);
    assert.equal(points(move(b,hinted,'judge',b.paths.findIndex(p=>p.ending))),55);
    const read = move(b,s,'reveal');
    assert.equal(points(read),0);
    assert.equal(read.chapter,4);
    assert.deepEqual(move(b,read,'judge',b.paths.findIndex(p=>p.ending)),read);
  }
});

const memory = () => {
  const db = new Map();
  return {getItem:k=>db.get(k)??null, setItem:(k,v)=>db.set(k,v), removeItem:k=>db.delete(k)};
};
const storyKey='raven_progress_tale-01';
test('a damaged save or denied storage is kept intact and play continues in memory', () => {
  for (const text of ['{bad', 'null', '{"v":2}', '{"v":1,"chapter":4,"solved":true}', JSON.stringify({...fresh(),solved:true})]) {
    const db = memory();
    db.setItem(storyKey,text);
    const journal = createJournal(tales, boards, db);
    assert.ok(journal.warning());
    assert.equal(journal.stats().points, 0);
    journal.apply('01',{type:'open',i:0});
    assert.equal(journal.get('01').seen,1);
    assert.equal(db.getItem(storyKey),text);
  }
  const blocked = createJournal(tales,boards,null);
  blocked.apply('02',{type:'open',i:2});
  assert.equal(blocked.get('02').seen,4);
  assert.ok(blocked.warning());
});

test('a local night crosses midnight, day visits do not count, and nights are distinct',()=>{
  assert.equal(localNight(new Date(2026,5,1,12)), '');
  assert.equal(localNight(new Date(2026,5,1,22)),localNight(new Date(2026,5,2,4)));
  assert.notEqual(localNight(new Date(2026,5,1,22)),localNight(new Date(2026,5,2,22)));
  assert.equal(summarize([{...fresh(),nights:['2026-06-01']},{...fresh(),nights:['2026-06-01']}]).nights,1);
});

test('re-entry and parallel tabs reuse one result per tale and never rewrite legacy scores or player records',()=>{
  const db=memory();
  for (const k of ['raven_points','raven_done','raven_pts','raven.patrol.v1','raven.taif.t1']) db.setItem(k,'4711');
  const a=createJournal(tales,boards,db), b=createJournal(tales,boards,db);
  a.apply('01',{type:'open',i:1},450);
  b.apply('01',{type:'open',i:2},100);
  assert.equal(b.get('01').seen,6);
  a.apply('01',{type:'reveal'});
  b.apply('01',{type:'hint'});
  assert.equal(b.get('01').chapter,4);
  assert.equal(b.get('01').hintsUsed,0);
  const saved=JSON.parse(db.getItem(storyKey));
  assert.equal(saved.elapsed,550);
  assert.equal(b.stats().points,0);
  for (const k of ['raven_points','raven_done','raven_pts','raven.patrol.v1','raven.taif.t1']) assert.equal(db.getItem(k),'4711');
});

test('active play time, not idle page opens or free ending reads, drives the local badges',()=>{
  const db=memory();
  const j=createJournal(tales,boards,db);
  const when=(day,hour)=>new Date(2026,4,day,hour);
  j.pause('01',100000);
  assert.equal(j.get('01').elapsed,0);
  j.apply('03',{type:'reveal'},0,when(4,21));
  assert.equal(j.stats().nights,0);
  j.apply('01',{type:'open',i:1},250,when(6,18));
  j.pause('01',750);
  j.apply('01',{type:'open',i:2},500,when(7,5));
  assert.equal(j.stats().nights,1);
  j.apply('01',{type:'open',i:0},250,when(7,6));
  assert.equal(j.stats().nights,1);
  j.apply('01',{type:'connect'},1250,when(7,23));
  assert.equal(j.get('01').elapsed,3000);
  for(const id of ['04','05','06','07'])for(let i=0;i<4;i++)
    j.apply(id,{type:'hint'},0,when(8,19));
  j.reload();
  assert.equal(j.stats().nights,3);
  assert.equal(j.stats().hints,12);
  assert.equal(j.get('01').elapsed,3000);
  j.apply('01',{type:'reveal'},150);
  j.pause('01',9000);
  assert.equal(j.get('01').elapsed,3150);
  assert.equal(j.stats().points,0);
});

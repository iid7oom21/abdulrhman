import test from 'node:test';
import assert from 'node:assert/strict';
import {openRole,deals} from '../raven/short-cases/duo.js';
import {boards} from '../raven/short-cases/boards.js';
import {tales} from '../raven/short-cases/catalog.js';

const maps=[[0,1,2],[1,2,0],[2,0,1],[2,1,0],[0,2,1],[1,0,2]];
const slots=[0,1,2];
const assign=(role,map)=>map.forEach((j,i)=>role.move('link',i,j));
const store=()=>{
  const data=new Map();
  return {data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
};

test('each short case has three distinct question prompts and exactly one reciprocal match among all six possibilities on both devices',()=>{
  const combinations=new Set(), prompts=new Set();
  for (const {id} of tales) {
    const board=boards[id];
    const order=deals(id);
    for (const piece of board.evidence) {
      assert.match(piece.ask,/^[^<>]+؟$/u);
      prompts.add(piece.ask);
    }
    assert.notDeepEqual(order.a,order.b);
    let reciprocal;
    for (const side of ['a','b']) {
      let wins=0;
      for (const map of maps) {
        const game=openRole(id,board,side);
        assert.deepEqual(game.own.slice().sort(),slots);
        game.move('judge',board.paths.findIndex(p=>p.ending));
        assert.equal(game.state.phase,'match');
        assign(game,map);
        game.move('check');
        const expected=map.every((n,i)=>order[side][i]===order[game.other][n]);
        assert.equal(game.state.phase,expected?'judge':'match');
        if (!expected) continue;
        wins++;
        if (side==='a') {
          combinations.add(map.join(''));
          reciprocal=map;
        } else for(const i of slots)assert.equal(map[reciprocal[i]],i);
        for (const i of slots) {
          if (!board.paths[i].retry) continue;
          for(let k=0;k<2;k++)assert.equal(game.move('judge',i),board.paths[i].retry);
          assert.equal(game.state.phase,'judge');
        }
        assert.equal(game.state.ruledOut.length,2);
        game.move('judge',board.paths.findIndex(p=>p.ending));
        assert.equal(game.state.phase,'won');
        const done=game.state;
        for(const op of ['clear','link','check','judge'])game.move(op,0,0);
        assert.equal(game.state,done);
      }
      assert.equal(wins,1);
    }
  }
  assert.equal(prompts.size,tales.length*3);
  assert.equal(combinations.size,5);
});

test('moves are one-to-one, cancel safely and never write to solo, another story or the opposite role',()=>{
  const tab=store();
  const open=(id='07',side='a')=>openRole(id,boards[id],side,tab);
  const original=open();
  assert.equal(tab.data.size,0);
  assert.throws(()=>open('07','x'));
  assert.throws(()=>open('bad'));
  for (const value of [null,5,-1,'2',Infinity,NaN]) {
    original.move('link',value,0);original.move('link',0,value);
  }
  assert.equal(tab.data.size,0);
  original.move('link',0,2);
  original.move('link',1,2);
  assert.deepEqual(open().state.pairs,[null,2,null]);
  original.move('link',1,2);
  original.move('link',2,1);
  original.move('check');
  assert.equal(original.state.phase,'match');
  assert.deepEqual(open().state.pairs,[null,null,1]);
  assert.deepEqual(open('07','b').state.pairs,[null,null,null]);
  assert.deepEqual(open('08').state.pairs,[null,null,null]);
  original.move('clear');
  assert.deepEqual(open().state.pairs,[null,null,null]);
  assert.deepEqual([...tab.data.keys()],['raven.duo.v1.07.a']);
});

test('a tab can resume verdict and replay after a win, while malformed or blocked storage is left intact',()=>{
  const base=store();
  const id='11', b=boards[id], order=deals(id);
  const load=s=>openRole(id,b,'a',s);
  const link=g=>assign(g,order.a.map(item=>order.b.indexOf(item)));
  const g=load(base);
  link(g);g.move('check');g.move('judge',b.paths.findIndex(p=>p.retry));
  assert.equal(load(base).state.phase,'judge');
  const again=load(base);
  assert.deepEqual(again.state.ruledOut,g.state.ruledOut);
  again.move('restart');
  assert.equal(again.state.phase,'judge');
  again.move('judge',b.paths.findIndex(p=>p.ending));
  assert.equal(load(base).state.phase,'won');
  const won=load(base);
  won.move('restart');
  assert.equal(load(base).state.phase,'match');
  const key=[...base.data.keys()][0];
  const bad=[null,undefined,{}, {...g.state,v:2},{...g.state,phase:'invalid'},
    {...g.state,phase:'match'},{...g.state,ruledOut:[b.paths.findIndex(p=>p.ending)]},
    {...g.state,pairs:[0,0,2]},{...g.state,pairs:[2,1,null]},{...g.state,pairs:[0,1,2]}];
  for (const text of ['{','null',...bad.map(x=>String(JSON.stringify(x)))]) {
    base.setItem(key,text);
    const game=load(base);
    assert.equal(game.temporary,true);
    assert.equal(game.state.phase,'match');
    link(game);game.move('check');
    assert.equal(game.state.phase,'judge');
    assert.equal(base.getItem(key),text);
  }
  for(const tab of [undefined,{getItem(){throw Error('blocked')}},{getItem:()=>null,setItem:()=>{throw Error('quota')}}]){
    const game=load(tab);link(game);game.move('check');
    game.move('judge',b.paths.findIndex(p=>p.ending));
    assert.equal(game.state.phase,'won');
    assert.equal(game.temporary,true);
  }
});

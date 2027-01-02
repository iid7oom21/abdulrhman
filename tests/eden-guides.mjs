import test from 'node:test'
import assert from 'node:assert/strict'
import {games} from '../raven/arcade/catalog.js'
import {activities} from '../raven/assets/world-catalog.js'
import {gameGuide} from '../raven/assets/game-guides.js'

test('Eden has a local starting point and three legible hints for every catalogue game', () => {
  const keys = [
    ...games.map(game=>String(game.id)),
    ...activities.map(({path})=>path.replace(/^\.\//,'').replace('?activity=','').replace(/\.html$|\/$/,'')),
    'pier-home','pier-film','pier-radio','pier-ink','pier-rescue',
    'night-of-the-raven','deleted-name-night','ravnrise','space-worm','ninth-line'
  ]
  assert.equal(new Set(keys).size, keys.length)
  for (const key of keys) {
    const card = gameGuide(key)
    assert.ok(card,key)
    assert.equal(card.hints.length,3,key)
    assert.equal(card.hints[0].length,3,key)
    for (const row of [card.name,card.start,...card.hints.flat()]) {
      assert.equal(typeof row,'string',key)
      assert.ok(row.trim().length>0,key)
      assert.doesNotMatch(row,/undefined|https?:\/\//,key)
    }
  }
  for(const key of [null,'','0','101','__proto__','after-show/toString','pier-radio?text=question']) {
    assert.equal(gameGuide(key),undefined)
  }
})

test('Archive clues use only public catalogue rows and never accept a shared variant',async()=>{
  const {archiveGuide}=await import('../raven/assets/archive-guides.js')
  const {material}=await import('../raven/assets/game-guides.js')
  const keys=['bell']
  for(const [prefix,first,last] of [['entry',101,250],['case',1,25],['club',76,100],['short',51,75]]){
    for(let n=first;n<=last;n++)keys.push(prefix+'-'+n)
  }
  for(const entry of keys){
    const raw=archiveGuide('dispatch/'+entry)
    assert.ok(raw,entry)
    const card=material(raw)
    for(const line of [card.name,card.start,...card.hints.flat()]){
      assert.equal(typeof line,'string',entry)
      assert.ok(line.trim(),entry)
      assert.doesNotMatch(line,/undefined|https?:\/\//,entry)
    }
  }
  assert.equal(keys.length,226)
  for(const key of ['dispatch/entry-113~note','dispatch/entry-99','dispatch/short-100','dispatch/case-26','dispatch/club-75']){
    assert.equal(archiveGuide(key),undefined,key)
  }
})

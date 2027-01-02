import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {games} from '../raven/arcade/catalog.js'
import {fieldNotes} from '../raven/arcade/field-notes.js'
import {nightNotes} from '../raven/late-night/field-notes.js'
import {items} from '../raven/late-night/ink/catalog.js'
import {catalog} from '../raven/after-show/workshops.js'
import {prompts,shortNotes} from '../raven/after-show/cues.js'
import {missions} from '../raven/late-night/scene-kit/missions.js'
import {named} from '../raven/late-night/scene-kit/scene.js'

const read=file=>readFileSync(new URL('../raven/'+file,import.meta.url))
function image(file){
  const bytes=read(file)
  assert.equal(bytes.toString('ascii',8,12),'WEBP',file)
  assert.ok(bytes.length>=bytes.readUInt32LE(4)+8,file)
}
function bilingual([ar,en]){
  assert.match(ar,/\p{Script=Arabic}/u)
  assert.match(en,/[a-z]/i)
}

test('arcade rounds and night pages have individual field notes and matching local artwork',()=>{
  assert.equal(fieldNotes.length,games.length)
  assert.equal(new Set(fieldNotes).size,games.length)
  for(const {id,group} of games){
    assert.ok(named(group))
    assert.match(fieldNotes[id-1],/\p{Script=Arabic}/u)
    image('assets/game-covers/'+String(id).padStart(3,'0')+'.webp')
  }
  const covers=new Map(items.map(i=>[i.page,i.cover]))
  const pages=Object.entries(nightNotes)
  assert.ok(pages.length>=69)
  for(const [id,[actor,ar,en]] of pages){
    assert.ok(named(actor))
    bilingual([ar,en])
    assert.ok(read('late-night/'+id+'.html').length)
    const art=id==='ink-ferry'?'ink/art/ferry-pier':covers.has(id)?'ink/art/'+covers.get(id):'thumbs/'+id
    image('late-night/'+art+'.webp')
  }
  for(const lang of [1,2])assert.equal(new Set(pages.map(([,note])=>note[lang])).size,pages.length)
})

test('workshop editions have a matching crew and translated direction',()=>{
  for(const name of Object.keys(catalog)){
    const [row,ar,en]=prompts[name]
    assert.ok(row>=0&&row<4)
    bilingual([ar,en])
  }
  assert.equal(shortNotes.length,25)
  for(const [name,ar,en] of shortNotes){
    assert.ok(prompts[name],name)
    bilingual([ar,en])
  }
  for(const file of ['guides','guides-clear','guides-danger','instruments','after-dark','studio-film','mission-film']){
    image('late-night/scene-kit/'+file+'.webp')
  }
  image('dispatch/cases/midnight.webp')
  image('after-show-25/takes.webp')
})

test('each optional episode has an entry point, inventory, beat window and bilingual ending',()=>{
  assert.equal(new Set(Object.values(missions).map(m=>m.row)).size,4)
  for(const [id,m] of Object.entries(missions)){
    const path=id==='ravnrise'?id:'games/'+id
    assert.ok(read(path+'/index.html').toString().includes('data-raven-mission="'+id+'"'))
    image('assets/game-icons/'+id+'-sm.webp')
    assert.ok(named(m.actor))
    assert.ok(m.gate[0]>0&&m.gate[0]<m.gate[1]&&m.gate[1]<100)
    assert.ok(m.beat*(m.gate[1]-m.gate[0])/100>=400)
    assert.ok(m.options.length>1&&m.options[m.correct])
    for(const pair of [m.title,m.hint,m.scene,m.choice,...m.options,m.miss,m.loss,m.suspense,m.action,m.done])bilingual(pair)
  }
})

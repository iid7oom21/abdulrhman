import assert from 'node:assert/strict'
import test from 'node:test'
import {readFile,readdir} from 'node:fs/promises'
import {posix} from 'node:path'
import {publicSettings,prepareHtml,visitor} from '../scripts/raven-access.mjs'
import {composePlace,kinds,validPlace,tag} from '../raven/access/places.js'
import {activities} from '../raven/assets/world-catalog.js'
import {games} from '../raven/arcade/catalog.js'

const root=new URL('../',import.meta.url)
const sample={
  projectId:'raven-unit-test',
  databaseURL:'https://raven-unit-test-default-rtdb.europe-west1.firebasedatabase.app/',
  apiKey:'AIza'+'x'.repeat(35), appId:'1:1234567:web:1234abcd',
  authDomain:'raven-unit-test.firebaseapp.com'
}
const clean=publicSettings(sample)

test('Only a consistent public web configuration is accepted',()=>{
  assert.equal(clean.databaseURL,sample.databaseURL.slice(0,-1))
  assert.deepEqual(publicSettings({...sample,measurementId:'ignored'}),clean)
  assert.doesNotThrow(()=>publicSettings({...sample,databaseURL:'https://raven-unit-test.firebaseio.com'}))
  for(const patch of [
    {apiKey:''},{serviceAccount:{}},{private_key:'no'},{client_secret:'no'},
    {databaseURL:undefined},{databaseURL:'https://other-default-rtdb.firebaseio.com/'},
    {databaseURL:sample.databaseURL+'markers'},{databaseURL:'http://raven-unit-test.firebaseio.com/'},
    {databaseURL:'https://raven-unit-test.firebaseio.com.invalid'},{authDomain:'other.firebaseapp.com'},
    {projectId:'demo-test'},{authDomain:'a" onclick="foo'},{appId:'not-web'}
  ])assert.throws(()=>publicSettings({...sample,...patch}))
})

test('All visitor pages can be gated, upgraded and disabled without changing their content',async()=>{
  let pages=0
  for (const folder of ['raven','studio']) {
    const dir=new URL(folder+'/',root)
    for(const name of await readdir(dir,{recursive:true})){
      if(!name.endsWith('.html')) continue
      const file=folder+'/'+name.replaceAll('\\','/')
      const source=await readFile(new URL(file,root),'utf8')
      const plain=prepareHtml(file,source,null)
      if(!visitor(file,source)){
        assert.equal(prepareHtml(file,source,clean),source,file)
        continue
      }
      ++pages
      const guarded=prepareHtml(file,plain,clean)
      assert.equal(prepareHtml(file,guarded,clean),guarded,file)
      assert.equal(prepareHtml(file,guarded,null),plain,file)
      assert.equal(guarded.match(/data-raven-access=/g)?.length,1,file)
      const header=guarded.match(/<script data-raven-access="raven-unit-test" src="([^"]+)"/)
      assert.ok(header,file)
      const target=posix.join(posix.dirname(file),header[1].split('?')[0])
      assert.equal(target,'raven/access/start.js',file)
      assert.ok(guarded.indexOf('data-entry-shield') < guarded.toLowerCase().indexOf('<body'),file)
      assert.ok(!guarded.includes(clean.apiKey),file)
      if(file==='raven/index.html'){
        assert.match(guarded,/frame-src 'self' https:\/\/raven-unit-test\.firebaseapp\.com;/)
        assert.match(guarded,/script-src 'self' 'unsafe-inline' https:\/\/www\.gstatic\.com\/firebasejs\/ https:\/\/apis\.google\.com;/)
        assert.match(guarded,/connect-src 'self' https: wss:\/\/\*\.firebaseio\.com wss:\/\/\*\.firebasedatabase\.app;/)
        assert.doesNotMatch(guarded,/unsafe-eval|127\.0\.0\.1/)
        assert.ok(guarded.indexOf('Content-Security-Policy')<guarded.indexOf('data-entry-shield'))
      }
    }
  }
  assert.ok(pages>=154)
})

const base=new URL('https://example.org/abdulrhman/raven/')
const at=(path,spot)=>composePlace(new URL(path,base),base,spot)
test('Every quick game, engine, and public activity has its own allowed location',async()=>{
  const rules=JSON.parse(await readFile(new URL('tools/raven-access/database.rules.json',root),'utf8'))
  const conditions=rules.rules.raven.v1.$place['.validate']
  const filters=Array.from(conditions.matchAll(/matches\(\/(.*?)\/\)/g),m=>new RegExp(m[1]))
  assert.ok(filters.length)
  const places=new Set()
  for(const p of [
    ...activities.map(item=>at(item.path)),
    ...games.map(({id})=>at('./arcade/?embed=1#'+id)),
    ...['night-of-the-raven','deleted-name-night','space-worm','pier-seven','ninth-line'].map(name=>at('./games/'+name+'/')),
    at('./ravnrise/')
  ]){
    assert.ok(validPlace(p),p)
    assert.ok(filters.some(re=>re.test(p)),p)
    assert.ok(!places.has(p),p)
    places.add(p)
  }
  for(const {id} of games) assert.equal(at('./content.html?lang=en#game-'+id),'game-'+id)
  for (const name of ['film','radio'])for(let i=0;i<3;i++){
    const id='pier-'+name+'-'+i
    assert.equal(at('games/pier-seven/',id),id)
    assert.ok(filters.some(re=>re.test(id)))
  }
  const range=(min,max)=>Array.from({length:max-min+1},(_,i)=>i+min)
  for(const entry of [
    ...range(1,25).map(n=>'case-'+n), ...range(51,75).map(n=>'short-'+n),
    ...range(76,100).map(n=>'club-'+n),...range(101,250).map(n=>'entry-'+n),'bell','patrol'
  ]){
    const id=at('./dispatch/content.html?lang=en#'+entry)
    assert.equal(id,'dispatch-'+entry)
    assert.ok(filters.some(re=>re.test(id)),id)
  }
  for(const n of range(1,30)){
    const number=String(n).padStart(2,'0')
    const story=at('./short-cases/?story='+number+'&side=a')
    assert.equal(story,'story-'+number)
    assert.equal(at('./short-cases/?lang=en&side=b&story='+number),story)
    assert.ok(filters.some(re=>re.test(story)))
  }
  for (const n of [1,2,3]) assert.equal(at('./episodes/?episode='+n),'episode-'+n)
  assert.equal(at('./dispatch/#entry-118~private_VARIANT'),'dispatch-entry-118')
  for (const bad of ['case-26','entry-100','entry-251','short-76','club-75','entry-225~note','entry-110~'])
    assert.equal(at('./dispatch/#'+bad),'archive')
  assert.equal(at('./?lang=en#game-story-12'),'gate')
  assert.equal(at('./short-cases/?story=user'),'stories')
  assert.equal(at('../studio/'),'studio')
  assert.equal(at('./games/pier-seven/?mission=ink','pier-ink-1-24'),'pier-ink-1-24')
  assert.equal(at('./games/pier-seven/?mission=ink','pier-ink-3-14'),'pier')
})

test('Personal text and arbitrary links never enter database paths',()=>{
  assert.equal(at('https://example.net/abdulrhman/raven/games/pier-seven/'),'gate')
  assert.equal(at('content.html?user=someone#game-secret'),'gate')
  assert.equal(at('deleted-name/taif/?question=abc'),'case')
  assert.equal(at('after-show/?activity=somebody'),'workshops')
  assert.equal(at('games/pier-seven/?mission=private','../user'),'pier')
  assert.equal(at('arcade/#101'),'gate')
  for(const name of ['light','feather','caution']) {
    assert.ok(kinds.includes(name))
    assert.equal(tag('pier',name),'raven/v1/pier')
  }
  for(const name of ['text','user','../light',null,undefined])assert.throws(()=>tag('pier',name))
  for(const name of ['pier-user','game-0','pier-ink-2-26','../../','name@example.org'])assert.throws(()=>tag(name,'light'))
})

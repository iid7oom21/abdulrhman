// Pure rules tests with server increments expanded to their post-write value.
// Run the emulator suite as well before enabling a real database.
const {test} = require('node:test')
const assert = require('node:assert/strict')
const {database} = require('targaryen')
const rules = require('./database.rules.json')
const google = (uid, provider='google.com', email_verified=true) => ({
  uid, token:{firebase:{sign_in_provider:provider},email_verified}
})
const spot = 'raven/v1/pier-ink-2-14'
const initial = database(rules,{})
const first = google('first'), later = google('later')
const cast = (uid,kind='light',count=1) => ({['marks/'+kind]:count,['by/'+uid]:kind})
const planted = initial.as(first).update(spot,cast('first')).newDatabase

test('A second visitor can see the totals, never the list of accounts or another receipt', () => {
  const db = planted.as(later)
  assert.equal(db.read(spot+'/marks').allowed,true)
  assert.equal(db.read(spot+'/by/later').allowed,true)
  for (const path of ['', 'raven',spot,spot+'/by',spot+'/by/first']) assert.equal(db.read(path).allowed,false,path)
  assert.equal(db.update(spot,cast('later','light',2)).allowed,true)
  for (const kind of ['caution','feather']) assert.equal(db.update(spot,cast('later',kind)).allowed,true)
})

test('Only verified Google sessions can read or place a sign', () => {
  for(const actor of [null, google('later','password'), google('later','anonymous'), google('later','google.com',false)]) {
    // Targaryen .as(null) retains a prior user. Clone the data only for this case.
    const db = actor ? planted.as(actor) : database(rules,planted.root)
    assert.equal(db.read(spot+'/marks').auth,actor)
    assert.equal(db.read(spot+'/marks').allowed,false)
    assert.equal(db.read(spot+'/by/later').allowed,false)
    assert.equal(db.update(spot,cast('later','light',2)).allowed,false)
  }
})

test('A deposit and its receipt are inseparable and neither can be re-used, edited or deleted', () => {
  const db = planted.as(later)
  for (const bad of [
    {'marks/light':2},{'by/later':'light'},cast('first','light',2),cast('other','light',2),
    cast('later','light',1),cast('later','light',3),cast('later','message'),cast('later','feather',-1),
    {'marks/light':2,'by/later':'feather'}, {...cast('later','feather'),'marks/light':2},
    {...cast('later','feather'),text:'hi'}, {...cast('later','feather'),'by/third':'feather'},
    {'marks/light':null},{'by/first':null},{'by/first':'feather'}, {'marks/light/name':'first'},
    {'by/later':{name:'test'}}, {'marks/light':{'.value':2,'.priority':1},'by/later':'light'}
  ]) assert.equal(db.update(spot,bad).allowed,false,JSON.stringify(bad))
  assert.equal(db.write(spot,{marks:{light:60}}).allowed,false)
  assert.equal(planted.as(first).update(spot,cast('first','light',2)).allowed,false)
  assert.equal(planted.as(first).update(spot,cast('first','feather')).allowed,false)
  assert.equal(planted.as(first).write(spot+'/by/first',null).allowed,false)
  assert.equal(planted.as(first).update('raven/v1/gate',cast('first','feather')).allowed,true)
})

test('Only the defined locations and in-bounds game and tile numbers accept marks', () => {
  for(const id of ['game-1','game-100','pier-ink-0-0','pier-ink-1-24','pier-radio-2','late-night-ash-harbor','after-show-edit','dispatch-entry-250','story-30','dispatch-bell']) {
    assert.equal(initial.as(first).update('raven/v1/'+id,cast('first')).allowed,true,id)
  }
  for (const id of ['hello','game-0','game-101','pier-ink-3-14','pier-ink-1-25','pier-ink-1-001','after-show-spam','gate/nope','story-31','dispatch-case-26','dispatch-entry-101~id']) {
    assert.equal(initial.as(first).update('raven/v1/'+id,cast('first')).allowed,false,id)
  }
})

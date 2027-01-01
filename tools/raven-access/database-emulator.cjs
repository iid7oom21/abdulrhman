// Run only with the local Database emulator. No project credentials or cloud writes.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {initializeTestEnvironment,assertFails,assertSucceeds}=require('@firebase/rules-unit-testing')
const {increment}=require('firebase/database')

test('A verified traveller can leave one sign, new visitors can see it, and simultaneous writes cannot lose it',async t=>{
  assert.match(process.env.FIREBASE_DATABASE_EMULATOR_HOST || '', /^127\.0\.0\.1:9000$/, 'Use npm run test:emulator')
  const env=await initializeTestEnvironment({
    projectId:'demo-raven-access',
    database:{host:'127.0.0.1',port:9000,rules:readFileSync(join(__dirname,'database.rules.json'),'utf8')}
  })
  t.after(()=>env.cleanup())
  await env.clearDatabase()
  const spot='raven/v1/pier-ink-0-2'
  const account=(id,provider='google.com',verified=true)=>env.authenticatedContext(id,{
    email_verified:verified,firebase:{sign_in_provider:provider,identities:{}}
  }).database().ref(spot)
  const deposit=(id,kind='light')=>({['by/'+id]:kind,['marks/'+kind]:increment(1)})
  const a=account('a'), b=account('b'), late=account('late')
  for (const ref of [env.unauthenticatedContext().database().ref(spot),account('a','password'),account('a','google.com',false)]) {
    await assertFails(ref.update(deposit('a')))
    await assertFails(ref.child('marks').once('value'))
  }
  await assertFails(a.update({'marks/light':increment(1)}))
  await assertFails(a.update({'by/a':'light'}))
  await assertFails(a.update(deposit('b')))
  await Promise.all([assertSucceeds(a.update(deposit('a'))),assertSucceeds(b.update(deposit('b')))])
  assert.deepEqual((await assertSucceeds(late.child('marks').once('value'))).val(),{light:2})
  assert.equal((await assertSucceeds(a.child('by/a').once('value'))).val(),'light')
  await assertFails(late.child('by').once('value'))
  await assertFails(late.child('by/a').once('value'))
  await assertFails(a.update(deposit('a','feather')))
  await assertFails(b.child('by/b').remove())
  await assertFails(late.update({'marks/light':17,'by/late':'light'}))
  await assertFails(late.update({...deposit('late','feather'),text:'test'}))
  await assertSucceeds(late.update(deposit('late','caution')))
  assert.deepEqual((await a.child('marks').once('value')).val(),{light:2,caution:1})
})

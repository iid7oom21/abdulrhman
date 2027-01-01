// Browser checks serve an isolated copy of the Pages tree. No external login or account is used.
const {test, before, after}=require('node:test')
const assert=require('node:assert/strict')
const {readFile,stat}=require('node:fs/promises')
const {resolve,sep}=require('node:path')
const {chromium,expect}=require('playwright/test')
const base='http://127.0.0.1/abdulrhman/'
const root=resolve(__dirname,'..')
const sample={
  projectId:'raven-browser-test', authDomain:'raven-browser-test.firebaseapp.com',
  databaseURL:'https://raven-browser-test-default-rtdb.firebaseio.com',
  apiKey:'AIza'+'x'.repeat(35),appId:'1:1234567:web:1234abcd'
}
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})})
after(async()=>browser.close())

async function visit(t,route,enable=false){
  const {prepareHtml}=await import('../scripts/raven-access.mjs')
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,
    reducedMotion:'reduce',serviceWorkers:'block'})
  const errors=[],visits=[],outside=[]
  const p=await ctx.newPage()
  t.after(async()=>{await ctx.close();assert.deepEqual(errors,[])})
  p.on('pageerror',error=>errors.push(error.message))
  await ctx.route('**/*',async r=>{
    const url=new URL(r.request().url())
    if(!url.href.startsWith(base)){outside.push(url.host);return r.abort()}
    let key=decodeURIComponent(url.pathname.slice('/abdulrhman/'.length))
    if(key.endsWith('/'))key+='index.html'
    const file=resolve(root,key)
    visits.push(key)
    if (!file.startsWith(root+sep)||!await stat(file).then(s=>s.isFile(),()=>false))return r.fulfill({status:404,body:''})
    if(r.request().resourceType()==='media')return r.abort()
    if(key==='raven/access/firebase.js')return r.abort()
    if(enable && key==='raven/access/project.js')return r.fulfill({
      contentType:'text/javascript',body:'export default '+JSON.stringify(sample)
    })
    if(key.endsWith('.html'))return r.fulfill({contentType:'text/html; charset=utf-8',
      body:prepareHtml(key,await readFile(file,'utf8'),enable?sample:null)})
    return r.fulfill({path:file})
  })
  await p.addInitScript(()=>{
    // Do not read or modify the user's clipboard.
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{
      if(window.denyCopy)throw Error('Clipboard unavailable')
      window.copied=text
    }}})
  })
  await p.goto(base+route,{waitUntil:'domcontentloaded'})
  return {p,visits,outside,frame:p.frameLocator('#site-content'),door:p.locator('#raven-access-root')}
}

test('With the gate disabled, the public hall opens without contacting Firebase',async t=>{
  const {frame,door,visits,outside}=await visit(t,'raven/?lang=ar')
  await expect(frame.locator('#hero-games .pick')).toHaveCount(6)
  assert.equal(await door.count(),0)
  assert.ok(!visits.some(path=>path.startsWith('raven/access/')))
  assert.ok(!outside.some(host=>/firebase|googleapis|gstatic/.test(host)))
})

test('One lock covers the shell and its child when the identity service cannot load',async t=>{
  const {p,door,frame,visits}=await visit(t,'raven/?lang=ar',true)
  await expect(door.locator('#retry')).toBeVisible()
  await expect(door.locator('#google')).toBeDisabled()
  await expect(door.locator('#door-title')).toContainText('أهلًا بك في رايفن')
  assert.equal(await frame.locator('#raven-access-root').count(),0)
  await expect(frame.locator('#hero-games')).toHaveCount(1)
  await expect(frame.locator('#hero-games')).toBeHidden()
  assert.equal(await p.evaluate(()=>window.RavenDoor.open),false)
  await p.keyboard.press('Escape')
  await expect(door.locator('#door')).toBeVisible()
  assert.equal(visits.filter(x=>x==='raven/access/firebase.js').length,1)
  await door.locator('#retry').tap()
  await expect.poll(()=>visits.filter(x=>x==='raven/access/firebase.js').length).toBe(2)
  await expect(door.locator('#retry')).toBeVisible()
})

test('The mobile setup guide copies exactly the published rules, including with clipboard permission denied',async t=>{
  const {p,outside}=await visit(t,'tools/raven-access/')
  const rules=JSON.parse(await readFile(resolve(root,'tools/raven-access/database.rules.json'),'utf8'))
  for (const width of [320,390,1280]){
    await p.setViewportSize({width,height:760})
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  }
  await p.setViewportSize({width:390,height:844})
  await p.locator('[data-copy="domain"]').tap()
  assert.equal(await p.evaluate(()=>window.copied),'iid7oom21.github.io')
  await p.locator('[data-copy="rules"]').tap()
  await expect.poll(()=>p.evaluate(()=>window.copied?.startsWith('{'))).toBe(true)
  assert.deepEqual(JSON.parse(await p.evaluate(()=>window.copied)),rules)
  await p.evaluate(()=>{window.denyCopy=true})
  await p.locator('[data-copy="rules"]').tap()
  await expect(p.locator('dialog')).toBeVisible()
  const selected=await p.locator('textarea').evaluate(area=>area.value.slice(area.selectionStart,area.selectionEnd))
  assert.deepEqual(JSON.parse(selected),rules)
  await p.locator('#close').tap()
  await expect(p.locator('dialog')).toBeHidden()
  assert.deepEqual(outside,[])
})

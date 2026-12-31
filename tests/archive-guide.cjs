// Local fixtures only. The visitor service is never contacted.
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {resolve,sep}=require('node:path');
const {chromium,expect}=require('playwright/test');
const root=resolve(__dirname,'..');
const mount='https://pages.test/abdulrhman/';
let browser;
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})});
after(()=>browser.close());

async function open(t,w,h,path,mode='ok'){
  const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:w<700,reducedMotion:'reduce'});
  const p=await ctx.newPage(),errors=[],messages=[],checks=[];
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>errors.push(e.name+' '+e.message.slice(0,60)));
  t.after(async()=>{await ctx.close();assert.deepEqual(errors,[])});
  let release;
  const gate=new Promise(ok=>{release=ok});
  t.after(release);
  await ctx.route('**/*',async r=>{
    const request=r.request(),u=new URL(request.url());
    if(u.pathname.endsWith('/assistant/config.json'))return r.fulfill({json:{schemaVersion:1,endpoint:'https://guide.test/api/visitor/chat'}});
    if(u.hostname==='guide.test'&&u.pathname.endsWith('/status')){
      checks.push(1);
      return r.fulfill({json:{enabled:mode!=='off'}});
    }
    if(u.hostname==='guide.test'&&u.pathname.endsWith('/chat')){
      messages.push(request.postDataJSON());
      if(mode==='delay')await gate;
      if(mode==='limit')return r.fulfill({status:429,json:{error:'rate_limited'}});
      return r.fulfill({json:{reply:'رد من الاختبار المحلي'}});
    }
    if(!u.href.startsWith(mount)||request.resourceType()==='media'||request.method()!=='GET')return r.abort();
    const path=decodeURIComponent(u.pathname.slice('/abdulrhman/'.length));
    const file=resolve(root,path,path.endsWith('/')?'index.html':'');
    if(!file.startsWith(root+sep))return r.abort();
    await r.fulfill({path:file}).catch(()=>r.fulfill({status:404,body:''}).catch(()=>{}));
  });
  await p.goto(mount+'raven/'+path,{waitUntil:'domcontentloaded'});
  const f=path.startsWith('content')?p:p.frameLocator('#site-content');
  await f.locator('#home-shelf a').first().waitFor();
  const launcher=p.locator('.rvw-launcher'),chat=p.locator('.rvw-dialog');
  await expect(launcher).toBeVisible();
  return {p,f,launcher,chat,checks,messages,release};
}

for(const [w,h,path] of [[320,568,'?lang=ar#top'],[390,844,'?lang=ar#top'],[1280,800,'?lang=en#top'],[844,390,'content.html?lang=en#top']]){
  test('a top guide leaves the page interactive at '+w,async t=>{
    const {p,f,launcher,chat,checks}=await open(t,w,h,path);
    const at=await launcher.boundingBox();
    assert.ok(at.y<64 && at.height>=44,'guide belongs at the top');
    await expect(launcher).toContainText(/مرشدك|guide/i);
    if(f!==p)await expect(f.locator('script[src*="assistant/widget.js"]')).toHaveCount(0);
    assert.equal(checks.length,0);
    await launcher.tap();
    await expect(p.locator('.rvw-input')).toBeEditable();
    const size=await chat.boundingBox();
    assert.ok(size.width<=390&&size.height<=h*.7,JSON.stringify(size));
    assert.ok(size.y>=0&&size.y+size.height<=h);
    assert.equal(await chat.evaluate(n=>n.matches(':modal')),false);
    assert.equal(await chat.evaluate(n=>n.scrollWidth>n.clientWidth+1),false);
    await f.locator('#ravenMenuToggle').tap();
    await expect(f.locator('#ravenNavPanel')).toBeVisible();
    await expect(chat).toBeVisible();
    await f.locator('#ravenMenuToggle').tap();
    await p.locator('.rvw-input').fill('مسودة محلية');
    await p.keyboard.press('Escape');
    await expect(chat).toBeHidden();
    await expect(launcher).toBeFocused();
    await launcher.tap();
    await expect(p.locator('.rvw-input')).toHaveValue('مسودة محلية');
    assert.equal(checks.length,1);
  });
}
test('minimizing during a request preserves the answer and never interrupts navigation',async t=>{
  const {p,f,launcher,chat,messages,release}=await open(t,390,844,'?lang=ar#top','delay');
  await launcher.tap();
  const input=p.locator('.rvw-input');
  await input.fill('وين ألقى ملفات الظل؟');
  await p.locator('.rvw-send').tap();
  await expect.poll(()=>messages.length).toBe(1);
  await p.locator('.rvw-minimize').tap();
  await expect(chat).toBeHidden();
  await f.locator('.hallWatch').tap();
  await p.waitForURL(u=>u.pathname.endsWith('/raven/episodes/'));
  release();
  await expect(launcher).toContainText('وصل الرد');
  assert.equal(await chat.isVisible(),false);
  assert.notEqual(await p.evaluate(()=>document.activeElement?.className),'rvw-input');
  await launcher.tap();
  await expect(chat.locator('.rvw-assistant')).toContainText('رد من الاختبار المحلي');
  assert.equal(messages.length,1);
  assert.equal(await p.evaluate(()=>JSON.stringify(localStorage).includes('وين ألقى')),false);
});
for(const mode of ['off','limit'])test('guide failure is local to the panel · '+mode,async t=>{
  const {p,f,launcher,messages}=await open(t,390,844,'?lang=ar#top',mode);
  await launcher.tap();
  const input=p.locator('.rvw-input');
  if(mode==='limit'){
    await input.fill('سؤال تجريبي');
    await p.locator('.rvw-send').click();
    await expect(p.locator('.rvw-error')).toContainText('حد');
    await expect(input).toHaveValue('سؤال تجريبي');
    assert.equal(messages.length,1);
  }else{
    await expect(p.locator('.rvw-status')).toContainText(/معطّل حاليًا/);
    await expect(input).toBeDisabled();
    assert.equal(messages.length,0);
  }
  await p.locator('.rvw-minimize').click();
  await f.locator('#hall-taif').click();
  await expect(f.locator('.start .primary')).toBeVisible();
});

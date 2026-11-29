// Exercise role privacy with the actual editor, game rules, browser history, portfolio and artwork.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createServer}=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium,expect}=require('playwright/test');
const base=path.resolve(__dirname,'..'), prefix='/abdulrhman/';
const evidence=process.env.AUTHOR_READER_OUTPUT;
const soloKey='raven.late-night.v1.draft.ink-apology';
const roundKey='raven.late-night.v1.tab.author-reader';
const button=(p,id)=>p.locator('[data-duo="'+id+'"]');

async function start(t){
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2'};
  const server=createServer(async(req,res)=>{
    const url=new URL(req.url,'http://localhost'),file=path.resolve(base,url.pathname.slice(prefix.length));
    if(!url.pathname.startsWith(prefix)||!file.startsWith(base+path.sep))return res.writeHead(404).end();
    try{const contents=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(contents);}
    catch{res.writeHead(404).end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  if(evidence)await fs.mkdir(evidence,{recursive:true});
  return {url:'http://127.0.0.1:'+server.address().port+prefix+'raven/late-night/ink-apology.html',browser};
}
async function noBrief(p,privateStrings){
  const serialized=await p.locator('body').innerHTML(), accessible=await p.locator('body').ariaSnapshot();
  const history=await p.evaluate(()=>JSON.stringify(window.history.state));
  for(const text of privateStrings){
    assert.ok(!serialized.includes(text),'secret in DOM or attribute');
    assert.ok(!accessible.includes(text),'secret in accessibility tree');
    assert.ok(!history.includes(text),'secret in history');
    assert.ok(!decodeURIComponent(p.url()).includes(text),'secret in location');
  }
  await expect(p.locator('#apology-brief,#apology-download,#apology-import,[download],[data-duo="intent"],[data-duo="keep"]')).toHaveCount(0);
}

test('Author and reader share four visible panels and keep the private brief off the reader’s device screen',{timeout:180000},async t=>{
  const {url,browser}=await start(t);
  for(const [lang,width] of [['ar',390],['en',320],['ar',1280],['en',1280]]){
    await t.test(lang+' '+width+' full handoff, history, language, neutral reveal and role swap',async()=>{
      const touch=width<500;
      const ctx=await browser.newContext({viewport:{width,height:touch?844:900},isMobile:touch,hasTouch:touch,reducedMotion:'reduce',locale:lang});
      try{
        const p=await ctx.newPage(),faults=[];p.on('pageerror',e=>faults.push(e.message));
        if(lang==='en' && width===320)await p.route('**/folio-letter-*.webp',r=>r.abort('failed'));
        const activate=x=>touch?x.tap():x.press('Enter');
        await p.goto(url+'?lang='+lang);await p.locator('#apology-intended').selectOption('nadim');
        const original=await p.evaluate(k=>localStorage.getItem(k),soloKey);assert.ok(original);
        await activate(p.locator('a[href*="mode=author-reader"]'));
        await expect(button(p,'intent')).toBeVisible();
        const secrets=await p.evaluate(async()=> (await import('./ink/apology-script.js')).briefs['closed-pass']);
        await button(p,'intent').selectOption('closed-pass');
        await activate(button(p,'relay-earlier'));await button(p,'relay').selectOption('pass');
        await button(p,'reader').selectOption('hala');
        await p.reload();await expect(button(p,'intent')).toHaveValue('closed-pass');
        await expect(button(p,'relay')).toHaveValue('pass');
        await activate(button(p,'pass'));await expect(p.locator('[data-duo-phase="handoff"]')).toBeVisible();
        await expect(p.locator('#duo-stage')).toBeFocused();await noBrief(p,secrets);
        await p.reload();await expect(p.locator('[data-duo-phase="handoff"]')).toBeVisible();await noBrief(p,secrets);
        await activate(button(p,'accept'));await expect(p.locator('.apology-spread li')).toHaveCount(4);await noBrief(p,secrets);
        await expect(button(p,'reveal')).toBeDisabled();
        const langButton=p.locator('[data-night-language]');await activate(langButton);await noBrief(p,secrets);await activate(langButton);
        await expect(p.locator('html')).toHaveAttribute('lang',lang);
        const note=lang==='ar'?'رأيت الظرف ينتقل قبل القراءة.':'The sealed envelope changed hands first.';
        await button(p,'note').fill(note);
        await activate(langButton);await expect(button(p,'note')).toHaveValue(note);await activate(langButton);
        if(lang==='en' && width===320)await expect(p.locator('.apology-spread .apology-still-fallback').first()).toBeVisible();
        await p.goBack();await expect(p.locator('#apology-play')).toBeVisible();
        await p.goForward();await expect(p.locator('[data-duo-phase="reader"]')).toBeVisible();await noBrief(p,secrets);
        await p.reload();await expect(button(p,'note')).toHaveValue(note);
        await button(p,'reading').selectOption('letter');
        await p.setViewportSize({width:touch?844:700,height:touch?390:900});await noBrief(p,secrets);
        await p.setViewportSize({width,height:touch?844:900});
        const fit=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);assert.ok(fit<=1);
        if(width===320){
          await p.addStyleTag({content:'html{font-size:200% !important}'});
          assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
        }
        if(evidence&&width===390){await p.locator('#duo-stage').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(evidence,'reader-ar-390.png')});}
        await activate(button(p,'reveal'));await expect(p.locator('.duo-pair')).toContainText(secrets[lang==='ar'?0:1]);
        await expect(p.locator('.duo-pair')).toContainText(note);await expect(p.locator('#duo-stage')).toBeFocused();
        await activate(button(p,'keep'));
        const saved=await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('raven.late-night.v1.piece.'));return JSON.parse(localStorage.getItem(k)).value;});
        assert.deepEqual(saved.data.order,['place','relay','read','apology']);assert.equal(saved.type,'apology-page');assert.equal(saved.data.choices.relay,'pass');
        assert.ok(!JSON.stringify(saved).includes('closed-pass'));assert.ok(!JSON.stringify(saved).includes(note));
        assert.equal(await p.evaluate(k=>localStorage.getItem(k),soloKey),original);
        if(lang==='ar' && width===390){
          await activate(p.locator('.night-notice a[href*="my-notebook"]'));
          await expect(p.locator('#night-work-import')).toBeVisible();
          await activate(p.locator('a[href*="ink-apology.html"][href*="piece="]').first());
          await expect(p.locator('#apology-relay')).toHaveValue('pass');
          assert.equal(await p.locator('.apology-edit-panel').nth(1).getAttribute('data-panel'),'relay');
          await p.goBack();await p.goBack();await expect(p.locator('[data-duo-phase="reveal"]')).toBeVisible();
        }
        await activate(button(p,'again'));await noBrief(p,secrets);
        await activate(button(p,'accept'));await expect(button(p,'note')).toHaveValue('');
        await expect(button(p,'reading')).toHaveValue('');await button(p,'reading').selectOption('presence');
        await activate(button(p,'reveal'));await expect(p.locator('.duo-pair')).not.toContainText(note);
        await activate(button(p,'swap'));await expect(button(p,'intent')).toHaveValue('');await expect(button(p,'pass')).toBeDisabled();
        await expect(button(p,'note')).toHaveCount(0);assert.deepEqual(faults,[]);
      }finally{await ctx.close();}
    });
  }
  await t.test('a failed handoff write cannot resurrect the author’s private controls on reload',async()=>{
    const ctx=await browser.newContext();try{
      const p=await ctx.newPage();await p.goto(url+'?mode=author-reader&lang=en');await button(p,'intent').selectOption('overhear');
      await p.evaluate(key=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===key)throw new DOMException('full','QuotaExceededError');return set.call(this,k,v);};},roundKey);
      await button(p,'pass').click();await button(p,'accept').click();await expect(button(p,'note')).toBeVisible();
      await expect(p.locator('.apology-status')).toContainText('temporary');await p.reload();
      await expect(button(p,'new')).toBeVisible();await expect(button(p,'intent')).toHaveCount(0);
      assert.ok(!await p.evaluate(k=>sessionStorage.getItem(k),roundKey));
    }finally{await ctx.close();}
  });
});

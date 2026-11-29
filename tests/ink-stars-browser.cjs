const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const {chromium,expect}=require('playwright/test');
const root=path.resolve(__dirname,'..'),prefix='/abdulrhman/';
const output=process.env.RAVEN_STAR_EVIDENCE;
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp'};
async function serve(t) {
  if(process.env.RAVEN_STAR_BASE)return process.env.RAVEN_STAR_BASE;
  const server=http.createServer(async(req,res)=>{
    const target=new URL(req.url,'http://local').pathname;
    const relative=target.slice(prefix.length);
    const file=path.resolve(root,relative.endsWith('/')?relative+'index.html':relative);
    if(!target.startsWith(prefix)||!file.startsWith(root+path.sep))return res.writeHead(404).end();
    try{
      const data=await fs.readFile(file);
      res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
      if(file.endsWith('ink-stars.html'))res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; script-src-attr 'none'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'");
      res.end(data);
    }catch{res.writeHead(404).end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>{server.closeAllConnections();server.close();});
  return 'http://127.0.0.1:'+server.address().port+prefix+'raven/late-night/';
}
async function downloadFile(page,click){
  const [item]=await Promise.all([page.waitForEvent('download'),click()]);
  const stream=await item.createReadStream(),chunks=[];
  for await(const part of stream)chunks.push(part);
  return Buffer.concat(chunks);
}
test('steer the real sky, replay its own samples, export, reopen in the portfolio and fly a different ending', {timeout:290000},async t=>{
  const home=await serve(t), rows=[];
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  if(output)await fs.mkdir(output,{recursive:true});
  for(const [width,lang] of [[320,'ar'],[390,'en'],[1280,'en']]){
    await t.test(lang+' '+width,async()=>{
      const touch=width<600,ctx=await browser.newContext({viewport:{width,height:touch?844:900},isMobile:touch,hasTouch:touch,locale:lang,acceptDownloads:true,reducedMotion:'reduce'});
      try{
        const p=await ctx.newPage(),errs=[];
        p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{window.csp=[];document.addEventListener('securitypolicyviolation',e=>window.csp.push(e.effectiveDirective));});
        await p.goto(home+'ink-studio.html?lang='+lang);
        const enter=p.locator('a[href*="ink-stars.html"]').first();
        const choose=async e=>{if(touch)await e.tap();else{await e.focus();await e.press('Enter');}};
        await choose(enter);
        const b=k=>p.locator('[data-stars="'+k+'"]'),direction=d=>p.locator('[data-stars-heading="'+d+'"]'),work=p.locator('[data-stars-state]');
        await expect(work).toHaveAttribute('data-stars-fuel','24');
        const move=async(d,times)=>{
          await choose(direction(d));
          for(let i=0;i<times;i++)await choose(b('step'));
        };
        await move('NE',2);await expect(work).toHaveAttribute('data-stars-hits','1');
        if(output){await p.locator('.star-view').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(output,'in-flight-'+lang+'-'+width+'.png')});}
        const steer=p.locator('[data-night-language]');await choose(steer);
        await expect(work).toHaveAttribute('data-stars-fuel','20');await choose(steer);
        await move('E',3);await move('NE',2);await move('SE',2);
        await expect(work).toHaveAttribute('data-stars-state','complete');
        await expect(work).toHaveAttribute('data-stars-fuel','6');
        await expect(p.locator('[data-stars-result]')).toBeFocused();
        // Hold each sampled frame while checking both its position and its fuel.
        await p.clock.install({time:new Date('2026-10-01T12:00:00Z')});
        await p.clock.pauseAt(new Date('2026-10-01T12:05:00Z'));
        await b('replay').focus();
        await p.keyboard.press('Enter');
        await p.clock.runFor(1024);
        await expect(work).toHaveAttribute('data-stars-shown','2');
        await expect(work).toHaveAttribute('data-stars-fuel','20');
        await p.clock.runFor(3600);
        await expect(work).toHaveAttribute('data-stars-shown','9');
        await expect(work).toHaveAttribute('data-stars-fuel','6');
        await p.clock.resume();
        await choose(b('edit'));
        const files=p.locator('details').filter({has:b('name')});
        await choose(files.locator('summary'));await b('name').fill('رصيف النجوم');await b('name').press('Tab');
        await choose(b('save'));await expect(p.locator('.night-notice a[href*="my-notebook.html"]')).toBeVisible();
        const json=await downloadFile(p,()=>choose(b('json'))),packet=JSON.parse(json);
        assert.equal(packet.activity,'ink-stars');assert.equal(packet.kind,'plan');assert.equal(packet.type,'star-path');
        assert.equal(packet.data.name,'رصيف النجوم');assert.deepEqual(packet.data.moves,['NE','NE','E','E','E','NE','NE','SE','SE']);
        const png=await downloadFile(p,()=>choose(b('png')));
        const actual=await p.evaluate(async src=>{const img=new Image();img.src=src;await img.decode();
          const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;const c=canvas.getContext('2d');c.drawImage(img,0,0);
          const sample=(x,y)=>[...c.getImageData(x,y,1,1).data];return {w:img.width,h:img.height,sky:sample(50,30),sea:sample(50,490)};},'data:image/png;base64,'+png.toString('base64'));
        assert.equal(actual.w,960);assert.equal(actual.h,540);assert.notDeepEqual(actual.sky,actual.sea);
        await b('import').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...packet,data:{...packet.data,fuel:1000}}))});
        await expect(p.locator('[data-stars-result]')).toContainText(lang==='ar'?'تعذّرت قراءة':'could not be read');
        await expect(work).toHaveAttribute('data-stars-fuel','6');
        await choose(b('restart'));await expect(work).toHaveAttribute('data-stars-fuel','24');
        await b('import').setInputFiles({name:'stars.json',mimeType:'application/json',buffer:json});
        await expect(b('import-preview')).toContainText('رصيف النجوم');await expect(work).toHaveAttribute('data-stars-fuel','24');
        await choose(b('import-apply'));await expect(b('copy-note')).toBeVisible();
        await expect(work).toHaveAttribute('data-stars-state','complete');await expect(b('name')).toHaveValue('رصيف النجوم');
        if(output){
          await p.locator('.star-view').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(output,'stars-'+lang+'-'+width+'.png')});
        }
        await p.goto(home+'my-notebook.html?lang='+lang);
        await choose(p.locator('a[href*="ink-stars.html?piece="]').first());
        await expect(work).toHaveAttribute('data-stars-state','complete');
        await choose(b('undo'));await expect(work).toHaveAttribute('data-stars-hits','3');
        await move('N',1);await expect(work).toHaveAttribute('data-stars-hits','3');
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth),true);
        assert.deepEqual(await p.evaluate(()=>csp),[]);assert.deepEqual(errs,[]);
        rows.push({width,lang,input:touch?'touch':'keyboard',completedSteps:9,remaining:6,replayed:true,edited:true,openedPNG:actual,importedJSON:true});
      }finally{await ctx.close();}
    });
  }
  if(output)await fs.writeFile(path.join(output,'read-edit-journeys.json'),JSON.stringify({browser:browser.version(),results:rows},null,2)+'\n');
});

test('continuous flight follows live steering, a single clock, keyboard fallback and storage denial',async t=>{
  const home=await serve(t),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});t.after(()=>b.close());
  const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  t.after(()=>ctx.close());const p=await ctx.newPage();
  await p.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('Quota reached','QuotaExceededError');};});
  await p.goto(home+'ink-stars.html?lang=en');const work=p.locator('[data-stars-state]'),key=k=>p.locator('[data-stars="'+k+'"]');
  await key('step').waitFor();
  await p.clock.install({time:new Date('2026-10-01T10:00:00Z')});
  await p.clock.pauseAt(new Date('2026-10-01T10:05:00Z'));
  await key('pace').selectOption('quick');await key('sail').evaluate(el=>el.click());await p.clock.runFor(900);
  await expect(work).toHaveAttribute('data-stars-hits','1');await expect(work).toHaveAttribute('data-stars-shown','2');
  for(let i=0;i<4;i++)await p.locator('[data-night-language]').evaluate(b=>b.click());
  await p.locator('[data-stars-heading=E]').evaluate(b=>b.click());await p.clock.runFor(440);
  await key('sail').evaluate(b=>b.click());await expect(work).toHaveAttribute('data-stars-shown','3');
  await expect(work).toHaveAttribute('data-stars-fuel','18');await p.clock.runFor(4000);
  await expect(work).toHaveAttribute('data-stars-shown','3');await expect(work).toHaveAttribute('data-stars-state','open');
  await key('restart').evaluate(b=>b.click());
  const compass=p.locator('[data-stars-heading=E]');await compass.focus();await p.keyboard.press('ArrowLeft');await p.keyboard.press('Space');await p.keyboard.press('Space');
  await expect(work).toHaveAttribute('data-stars-state','edge');
  await expect(p.locator('[data-stars-result]')).toBeFocused();
  await key('undo').evaluate(b=>b.click());await expect(work).toHaveAttribute('data-stars-state','open');
  await p.locator('details').filter({has:key('name')}).locator('summary').evaluate(b=>b.click());await key('save').evaluate(b=>b.click());
  await expect(p.locator('[data-stars-result]')).toContainText('could not be confirmed');
  await expect(p.locator('.night-notice')).not.toContainText('Saved on this device.');
  assert.equal(await p.evaluate(async()=> (await import('./night-store.js')).pieces().filter(piece=>piece.activity==='ink-stars').length),0);
});

test('a blocked module can reload; a text-only sky can fly with enlarged type, restore a draft and save a portable copy',async t=>{
  const home=await serve(t),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});t.after(()=>b.close());
  const ctx=await b.newContext({viewport:{width:320,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});t.after(()=>ctx.close());
  const p=await ctx.newPage();await p.addInitScript(()=>{
    const native=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='2d'?null:native.call(this,type,...args);};
  });
  await p.route('**/stars/app.js',route=>route.abort());
  await p.goto(home+'ink-stars.html?lang=en');const reload=p.getByRole('button',{name:'Retry loading'});
  await expect(reload).toBeVisible();await p.unroute('**/stars/app.js');await reload.tap();
  const dom=p.locator('[data-stars-state]'),tap=s=>p.locator('[data-stars="'+s+'"]').tap();
  await p.locator('[data-stars=step]').waitFor();await expect(p.locator('.star-view figcaption')).toContainText('Text view');
  await tap('step');await tap('step');await expect(dom).toHaveAttribute('data-stars-hits','1');
  await p.reload();await expect(dom).toHaveAttribute('data-stars-fuel','20');
  await p.locator('.star-record details').first().locator('summary').tap();
  await expect(p.locator('.star-map li').first()).toContainText('Lit');
  await p.locator('.star-record details').last().locator('summary').tap();
  await expect(p.locator('[data-stars=png]')).toBeDisabled();
  const file=JSON.parse(await downloadFile(p,()=>tap('json')));assert.deepEqual(file.data.moves,['NE','NE']);
  for(const lang of ['en','ar']){
    if(lang==='ar')await p.locator('[data-night-language]').tap();
    await p.locator('.star-record details').last().evaluate(e=>e.open=true);
    // CDP-injected user style emulates the enlarged root even under the page’s strict author CSP.
    const session=await ctx.newCDPSession(p);await session.send('DOM.enable');await session.send('CSS.enable');
    const {frameTree}=await session.send('Page.getFrameTree');
    const {styleSheetId}=await session.send('CSS.createStyleSheet',{frameId:frameTree.frame.id});
    await session.send('CSS.setStyleSheetText',{styleSheetId,text:'html{font-size:200% !important}'});
    assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).fontSize),'32px');
    const widths=await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth]);
    assert.deepEqual(widths,[320,320]);await session.detach();
  }
});

test('typing, reviewing two files, switching language and editing a detached copy preserve the active draft',async t=>{
  const home=await serve(t),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,acceptDownloads:true});
  await p.goto(home+'ink-stars.html?lang=en');const key=id=>p.locator('[data-stars="'+id+'"]'),stage=key('import-preview');
  const controls=p.locator('details').filter({has:key('name')});
  const file=packet=>({name:packet.title+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(packet))});
  const packet=(name,moves)=>({format:'raven-late-night-work',version:1,activity:'ink-stars',type:'star-path',kind:'plan',title:name,data:{version:1,name,pace:'slow',moves}});
  const a=packet('West moon',['W']),c=packet('Beyond the pier',['NE','NE']);
  await key('step').tap();await controls.locator('summary').tap();await key('name').fill('Focused draft');
  await expect(key('name')).toBeFocused();await p.reload();await controls.locator('summary').tap();await expect(key('name')).toHaveValue('Focused draft');
  await key('import').setInputFiles(file(a));await expect(stage).toContainText('West moon');await expect(key('name')).toHaveValue('Focused draft');
  await p.locator('[data-night-language]').tap();await expect(stage).toContainText('الوهج المتبقي');await expect(stage).toContainText('West moon');
  await key('name').fill('My amended draft');await key('import').setInputFiles(file(c));await expect(stage).toContainText('Beyond the pier');
  await expect(key('name')).toHaveValue('My amended draft');
  await key('import').setInputFiles(file({...a,data:{...a.data,stars:24}}));await expect(stage).toContainText('الملف السابق');await expect(stage).toContainText('Beyond the pier');
  await key('import-cancel').tap();await expect(stage).toBeHidden();await expect(key('import')).toBeFocused();
  await expect(key('name')).toHaveValue('My amended draft');
  await expect(p.locator('[data-stars-state]')).toHaveAttribute('data-stars-fuel','22');
  // The browser can finish reading a selected file after a second selection or language change.
  await p.evaluate(()=>{
    const native=File.prototype.text;
    File.prototype.text=async function(){
      if(this.name==='West moon.json')await new Promise(resolve=>{window.finishFirstFile=resolve;});
      return native.call(this);
    };
  });
  await key('import').setInputFiles(file(a));await p.waitForFunction(()=>!!window.finishFirstFile);
  await p.locator('[data-night-language]').tap();await expect(stage).toContainText('Reading the file');
  await key('import').setInputFiles(file(c));await expect(stage).toContainText('Beyond the pier');
  await p.evaluate(()=>window.finishFirstFile());await expect(stage).toContainText('Beyond the pier');
  await key('import-apply').tap();await expect(stage).toBeHidden();await expect(key('copy-note')).toContainText('temporary copy');
  await expect(key('name')).toHaveValue('Beyond the pier');await expect(p.locator('[data-stars-state]')).toHaveAttribute('data-stars-fuel','20');
  await key('name').fill('Saved as a separate piece');await key('save').tap();await p.reload();
  await controls.locator('summary').tap();await expect(key('name')).toHaveValue('My amended draft');
  await p.goto(home+'my-notebook.html?lang=en');await p.locator('a[href*="ink-stars.html?piece="]').first().tap();
  await controls.locator('summary').tap();await expect(key('name')).toHaveValue('Saved as a separate piece');
  await key('name').fill('Temporary edit to saved copy');await expect(key('copy-note')).toContainText('Save a new portfolio piece');
  await p.reload();await controls.locator('summary').tap();await expect(key('name')).toHaveValue('Saved as a separate piece');
});

test('a storage denial while typing keeps the current name exportable and the next successful input restores normal autosave',async t=>{
  const home=await serve(t),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});t.after(()=>browser.close());
  const p=await browser.newPage({viewport:{width:320,height:844},hasTouch:true,acceptDownloads:true});
  await p.addInitScript(()=>{
    const native=Storage.prototype.setItem;Storage.prototype.setItem=function(...args){if(window.denyDraft||(window.denyPiece&&String(args[0]).includes('piece.')))throw new DOMException('Quota reached','QuotaExceededError');return native.apply(this,args);};
  });
  await p.goto(home+'ink-stars.html?lang=en');const key=id=>p.locator('[data-stars="'+id+'"]');
  const files=p.locator('details').filter({has:key('name')});await files.locator('summary').tap();
  await p.evaluate(()=>window.denyDraft=true);await key('name').fill('Fog draft');
  await expect(key('copy-note')).toContainText('could not be saved');await expect(key('json')).toBeEnabled();
  const downloaded=JSON.parse(await downloadFile(p,()=>key('json').tap()));assert.deepEqual(downloaded.data.moves,[]);assert.equal(downloaded.data.name,'Fog draft');
  await p.locator('[data-night-language]').tap();await expect(key('name')).toHaveValue('Fog draft');
  await p.evaluate(()=>window.denyDraft=false);await key('name').fill('نسخة محفوظة');
  await expect(key('copy-note')).toBeHidden();await expect(key('name')).toBeFocused();
  await expect(p.locator('.night-notice')).toBeHidden();
  await p.reload();await files.locator('summary').tap();await expect(key('name')).toHaveValue('نسخة محفوظة');
  await key('step').tap();await p.evaluate(()=>window.denyPiece=true);await key('save').tap();
  await expect(p.locator('.night-notice')).toContainText('مساحة الجهاز ممتلئة');
  await key('name').fill('تعديل المسودة');await expect(key('copy-note')).toBeHidden();
  await expect(p.locator('.night-notice')).toContainText('مساحة الجهاز ممتلئة');
  const records=await p.evaluate(async()=>{const store=await import('./night-store.js');return [store.loadDraft('ink-stars').name,store.pieces().length];});
  assert.deepEqual(records,['تعديل المسودة',0]);
});

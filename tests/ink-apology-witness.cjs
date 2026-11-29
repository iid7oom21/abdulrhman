const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const {chromium,expect} = require('playwright/test');

async function serve(t) {
  if(process.env.INK_QA_SITE) return process.env.INK_QA_SITE;
  const root=path.resolve(__dirname,'..'), prefix='/abdulrhman/';
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp'};
  const server=http.createServer(async(req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const file=path.resolve(root,url.pathname.slice(prefix.length),url.pathname.endsWith('/')?'index.html':'');
    if(!url.pathname.startsWith(prefix)||!file.startsWith(root+path.sep))return res.writeHead(404).end();
    try{const data=await fs.readFile(file);res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(data);}
    catch{res.writeHead(404).end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>{server.closeAllConnections();server.close();});
  return 'http://127.0.0.1:'+server.address().port+prefix+'raven/late-night/';
}

test('the witness comparison replays the actual four panels and can be adopted, undone and reopened', {timeout:180000}, async t=>{
  const base=await serve(t);
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  t.after(()=>browser.close());
  const directory=process.env.APOLOGY_QA_DIR,report=[];
  if(directory)await fs.mkdir(directory,{recursive:true});
  for(const width of [320,390,1280])for(const lang of ['ar','en'])await t.test(lang+' '+width,async()=>{
    const ctx=await browser.newContext({viewport:{width,height:width<500?844:900},hasTouch:width<500,reducedMotion:'reduce',acceptDownloads:true});
    const p=await ctx.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(6500);
    const ctl=id=>p.locator('#apology-'+id), click=el=>width<500?el.tap():el.press('Enter');
    try{
      await p.goto(base+'ink-studio.html?lang='+lang);
      const card=p.locator('[data-ink-route="apology"]');
      await expect(card).toHaveCount(1);await click(card);
      await click(ctl('play'));await expect(ctl('result')).toHaveAttribute('data-ending','wrong-unseen');
      await expect(ctl('compare')).toBeVisible();
      await ctl('relay').selectOption('aloud');await click(ctl('play'));
      await click(ctl('compare'));
      await expect(ctl('comparison')).toBeFocused();
      const cut=id=>ctl('comparison').locator('[data-take="'+id+'"]');
      await expect(cut('current')).toHaveAttribute('data-followup','file-name');
      await expect(cut('alternative')).toHaveAttribute('data-followup','request-review');
      await expect(ctl('witness')).toHaveValue('alone');
      for(const take of ['current','alternative']){
        await click(cut(take).getByRole('button'));
        for(let step=1;step<=4;step++){
          await expect(ctl('replay-frame')).toHaveAttribute('data-step',String(step));
          if(step<4)await click(ctl('replay-next'));
        }
        await expect(ctl('replay-frame')).toHaveAttribute('data-event','spoken');
        await expect(ctl('replay-frame')).toHaveAttribute('data-witness-count',take==='current'?'1':'2');
        await click(ctl('replay-close'));await expect(cut(take).getByRole('button')).toBeFocused();
      }
      if(directory){
        await ctl('comparison').scrollIntoViewIfNeeded();
        await ctl('comparison').locator('img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
        await p.screenshot({path:path.join(directory,'witness-'+lang+'-'+width+'.png')});
      }
      await click(p.locator('[data-night-language]'));await expect(ctl('comparison')).toBeVisible();
      await click(p.locator('[data-night-language]'));await click(ctl('adopt'));
      await expect(ctl('witness')).toHaveValue('both');
      await expect(ctl('result')).toHaveAttribute('data-ending','wrong-known');
      await click(p.locator('.apology-brief > summary'));
      await ctl('brief').selectOption('overhear');await expect(ctl('brief-result')).toHaveAttribute('data-met','true');
      await ctl('brief').selectOption('closed-pass');await expect(ctl('brief-result')).toHaveAttribute('data-met','false');
      await ctl('brief').selectOption('reunite');await expect(ctl('brief-result')).toHaveAttribute('data-met','false');
      await ctl('brief').selectOption('');
      await click(ctl('undo'));await expect(ctl('witness')).toHaveValue('alone');
      await click(ctl('play'));await expect(ctl('result')).toHaveAttribute('data-ending','wrong-unseen');
      await click(ctl('compare'));await click(ctl('adopt'));
      await click(ctl('save'));
      const saveLink=p.locator('.night-notice a[href*="my-notebook"]');
      await expect(saveLink).toBeVisible();
      const pending=p.waitForEvent('download');await click(ctl('download'));const file=await pending;
      const bytes=await fs.readFile(await file.path());const packet=JSON.parse(bytes);
      assert.equal(packet.data.version,1);assert.equal(packet.data.choices.witness,'both');assert.equal(packet.data.choices.relay,'aloud');assert.equal(packet.activity,'ink-apology');
      assert.deepEqual(Object.keys(packet.data).sort(),['choices','order','version']);
      if(directory&&width===390&&lang==='ar')await fs.writeFile(path.join(directory,'raven-apology.json'),bytes);
      await click(saveLink);await expect(p.locator('#night-work-import')).toBeVisible();
      await click(p.locator('a[href*="ink-apology.html?piece="]'));
      await expect(ctl('witness')).toHaveValue('both');
      await ctl('witness').selectOption('alone');
      await expect(ctl('import')).toHaveAttribute('aria-describedby','apology-import-hint');
      await expect(ctl('import-hint')).toBeVisible();
      const upload=()=>ctl('import').setInputFiles({name:file.suggestedFilename(),mimeType:'application/json',buffer:bytes});
      await upload();await expect(ctl('witness')).toHaveValue('both');
      await click(ctl('undo'));await expect(ctl('witness')).toHaveValue('alone');
      await upload();
      await expect(ctl('witness')).toHaveValue('both');await click(ctl('play'));
      await expect(ctl('result')).toHaveAttribute('data-ending','wrong-known');
      await click(ctl('compare'));await expect(cut('current')).toHaveAttribute('data-followup','request-review');
      await expect(cut('alternative')).toHaveAttribute('data-followup','file-name');
      const retained=await p.evaluate(async()=>(await import('./night-store.js')).loadDraft('ink-apology'));
      assert.equal(retained.choices.witness,'both','editing a saved piece preserves its separate existing workshop draft');
      await p.addStyleTag({content:'html {font-size: 200% !important}'});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
      assert.deepEqual(errors,[]);
      report.push({lang,width,input:width<500?'touch':'keyboard',begin:'ink-studio → ink-apology',panelCount:4,changed:'presence of Hala only',actionBefore:'file-name',actionAfter:'request-review',originalEnding:'wrong-unseen',adoptedEnding:'wrong-known',undoRestoredOriginal:true,export:file.suggestedFilename(),reopened:true,overflowAt200Percent:false});
    }finally{await ctx.close();}
  });
  if(directory)await fs.writeFile(path.join(directory,'witness-journeys.json'),JSON.stringify({browser:browser.version(),hardware:'Chromium with mobile viewport and touch emulation',checks:report},null,2)+'\n');
});

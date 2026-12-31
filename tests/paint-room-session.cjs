// Optional pre-mounted site: RAVEN_PAINT_HOME=http://localhost:PORT/abdulrhman/raven/
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {chromium,expect}=require('playwright/test');

const draftKey='raven.late-night.v1.draft.ink-paint-room';
const route=[12,6,7,8,2,3,4,5];
const id=key=>'[data-paint="'+key+'"]';
const mode=key=>'[data-paint-mode="'+key+'"]';
const cell=n=>'[data-paint-cell="'+n+'"]';
const proof=process.env.INK_QA_DIR;
async function mounted(t){
  if(process.env.RAVEN_PAINT_HOME)return process.env.RAVEN_PAINT_HOME;
  const prefix='/abdulrhman/',project=path.resolve(__dirname,'..');
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
  const server=http.createServer(async(req,res)=>{
    const name=new URL(req.url,'http://fixture').pathname;
    const file=path.resolve(project,name.slice(prefix.length),name.endsWith('/')?'index.html':'');
    if(!name.startsWith(prefix)||!file.startsWith(project+path.sep))return res.writeHead(404).end();
    try{const bytes=await fs.readFile(file);res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});res.end(bytes);}
    catch{res.writeHead(404).end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  return 'http://127.0.0.1:'+server.address().port+prefix+'raven/';
}
async function inspectPixel(page,cell){
  return page.locator('.paint-map canvas').evaluate((c,n)=>{
    const size=c.width/6;
    return [...c.getContext('2d').getImageData((n%6+.5)*size,(Math.floor(n/6)+.5)*size,1,1).data];
  },cell);
}
async function screenshot(page,name){
  if(!proof)return;
  await fs.mkdir(proof,{recursive:true});
  await page.screenshot({path:path.join(proof,name+'.png'),animations:'disabled'});
}

test('paint from the project entrance, practise, finish, save a partial plan and reopen it', {timeout:240000},async t=>{
  const home=await mounted(t);
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const visits=[];
  for(const width of [320,390,1280])for(const lang of ['ar','en']){
    await t.test(lang+' '+width,async()=>{
      const touch=width<600;
      const context=await browser.newContext({viewport:{width,height:844},hasTouch:touch,isMobile:touch,reducedMotion:'reduce',acceptDownloads:true});
      try {
        const p=await context.newPage(),errors=[];
        p.setDefaultTimeout(11000);p.on('pageerror',e=>errors.push(e.message));
        const activate=selector=>touch?p.locator(selector).tap():p.locator(selector).press('Enter');
        const readDraft=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key))?.value??null,draftKey);
        const result=p.locator('[data-paint-result]'),room=p.locator('[data-paint-room]');
        const clicks=[];
        await p.goto(home+'?lang='+lang);
        // The doors open inside the site player. The same address opened in an empty tab is the page tested below.
        const player=p.frameLocator('#site-content');
        for(const door of [player.locator('#late-night-title a'),player.locator('[data-ink-program]'),player.locator('[data-ink-route="paint-room"]')]){
          clicks.push((await door.innerText()).trim());
          await (touch?door.tap():door.press('Enter'));
        }
        await expect(player.locator('[data-paint-room]')).toBeVisible();
        const address=p.url();
        await p.goto('about:blank');await p.goto(address);
        await expect(room).toBeVisible();
        assert.equal(await readDraft(),null);
        await activate('.paint-lesson summary');await activate(id('lesson-step'));
        await expect(p.locator('.paint-lesson')).toHaveAttribute('data-lesson','painted');
        await activate('[data-night-language]');await expect(p.locator('.paint-lesson')).toBeVisible();
        await activate(id('lesson-step'));await expect(p.locator('.paint-lesson')).toHaveAttribute('data-lesson','walked');
        await activate('[data-night-language]');await activate(id('lesson-step'));await activate('.paint-lesson summary');
        assert.equal(await readDraft(),null);await expect(room).toHaveAttribute('data-position','18');
        await expect(room).toHaveAttribute('data-painted','1');
        const unpainted=await inspectPixel(p,12), untouched=await inspectPixel(p,22);
        await activate(cell(12));
        assert.notDeepEqual(await inspectPixel(p,12),unpainted);
        assert.deepEqual(await inspectPixel(p,22),untouched);
        await activate(cell(13));await activate(mode('route'));await expect(p.locator(cell(18))).toBeFocused();
        await expect(p.locator('.paint-cells button[tabindex="0"]')).toHaveCount(1);
        await activate(cell(12));
        await activate(cell(13));await expect(result).toHaveAttribute('data-kind','blocked');
        await activate(id('save'));
        await expect(p.locator('.night-notice a')).toBeFocused();
        const partial={...(await readDraft()).plan};
        assert.deepEqual(partial.path,[18,12]);
        let downloaded=p.waitForEvent('download');await activate(id('download'));const d=await downloaded;
        const packet=JSON.parse(await fs.readFile(await d.path(),'utf8'));assert.deepEqual(packet.data,partial);
        const earlier=await readDraft();
        await Promise.all([p.waitForURL('**/my-notebook.html*'),activate('.night-notice a[href*="my-notebook"]')]);
        const editLink='a[href*="ink-paint-room.html?piece="]';
        await expect(p.locator(editLink)).toBeVisible();
        await expect(p.locator('#night-work-import')).toBeVisible();
        await Promise.all([p.waitForURL('**/ink-paint-room.html?piece=*'),activate(editLink)]);
        await expect(room).toHaveAttribute('data-position','12');
        await activate(id('new-route'));await expect(room).toHaveAttribute('data-position','18');
        assert.deepEqual(await readDraft(),earlier,'editing a portfolio piece must not replace the active draft');
        await p.locator(id('import')).setInputFiles({name:'partial.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(packet))});
        await expect(room).toHaveAttribute('data-position','12');await expect(p.locator(mode('route'))).toHaveAttribute('aria-pressed','true');
        const invalid={...packet,data:{...partial,path:[18,5]}};
        await p.locator(id('import')).setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(invalid))});
        await expect(result).toHaveAttribute('data-kind','invalid');await expect(room).toHaveAttribute('data-position','12');
        await activate(id('restore-before-import'));await expect(room).toHaveAttribute('data-position','18');
        await expect(result).toBeFocused();assert.deepEqual(await readDraft(),earlier);
        await p.goto(new URL('late-night/ink-paint-room.html?lang='+lang,home).href);
        await expect(room).toHaveAttribute('data-position','12');
        await activate(mode('brush'));await p.reload();
        await expect(p.locator(mode('brush'))).toHaveAttribute('aria-pressed','true');
        for(const n of route.slice(1))await activate(cell(n));
        await activate(mode('route'));
        await expect(p.locator(id('enter-booth'))).toBeHidden();
        for(const n of route.slice(1,-1))await activate(cell(n));
        await expect(room).toHaveAttribute('data-position','4');
        await expect(p.locator(id('enter-booth'))).toBeVisible();
        if(width===390){
          await p.locator('.paint-map').evaluate(n=>n.scrollIntoView({block:'start'}));
          await screenshot(p,'paint-route-'+lang+'-'+width);
        }
        await activate(id('enter-booth'));await expect(result).toBeFocused();await expect(result).toHaveAttribute('data-kind','complete');
        await expect(room).toHaveAttribute('data-position','5');await expect(p.locator(id('enter-booth'))).toBeHidden();
        await activate(id('download')); // export updates no route or event
        const events=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('raven.late-night.v1.event.')).map(k=>JSON.parse(localStorage[k]).value));
        assert.equal(events.filter(e=>e.activity==='ink-paint-room').length,1);
        await activate(id('new-route'));await expect(p.locator(cell(18))).toBeFocused();await expect(room).toHaveAttribute('data-position','18');
        const repainted=await readDraft();assert.ok(repainted.plan.painted.includes(5));
        await p.evaluate("document.documentElement.style.fontSize='200%'");
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'200% reflow');
        assert.deepEqual(errors,[]);
        visits.push({width,lang,input:touch?'emulated touch':'keyboard',firstThreeTaps:clicks,partialPath:partial.path,fullRoute:[18,...route],accepted:true});
      } finally {await context.close();}
    });
  }
  if(proof)await fs.writeFile(path.join(proof,'paint-sessions.json'),JSON.stringify({fixture:home,chromium:browser.version(),visits},null,2)+'\n');
});

test('the textual room and bridge to the result remain usable without canvas',async t=>{
  const home=await mounted(t);
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});t.after(()=>browser.close());
  const context=await browser.newContext({viewport:{width:320,height:844},reducedMotion:'reduce'});t.after(()=>context.close());
  await context.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>{throw new DOMException('Unavailable','NotSupportedError');};});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(new URL('late-night/ink-paint-room.html?lang=en',home).href);
  await expect(p.locator('.paint-desk')).toContainText('Drawing is unavailable');
  await p.locator('.paint-guide:not(.paint-lesson) summary').press('Enter');
  for(const n of route)await p.locator(cell(n)).press('Enter');
  await p.locator(mode('route')).press('Enter');
  for(const n of route.slice(0,-1))await p.locator(cell(n)).press('Enter');
  await p.locator(id('enter-booth')).press('Enter');
  await expect(p.locator('[data-paint-result]')).toBeFocused();
  await expect(p.locator('[data-paint-result]')).toContainText('8 steps');
  assert.deepEqual(errors,[]);
});

test('a late file read cannot replace a newer brush stroke; artwork retry retains keyboard focus',async t=>{
  const home=await mounted(t),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const p=await browser.newPage({viewport:{width:390,height:844}});
  await p.addInitScript(()=>{
    const read=File.prototype.text;
    File.prototype.text=async function(){
      if(this.name==='slow.json')await new Promise(resolve=>{window.releasePaintImport=resolve;});
      return read.call(this);
    };
  });
  const art='**/assets/folio-paint-room.svg';
  await p.route(art,req=>req.abort());
  await p.goto(new URL('late-night/ink-paint-room.html?lang=en',home).href);
  const retry=p.getByRole('button',{name:'Retry workshop illustration'});
  await expect(retry).toBeVisible();await p.unroute(art);await retry.press('Enter');
  await expect(p.locator('.paint-desk figcaption')).toBeFocused();
  const packet={format:'raven-late-night-work',version:1,kind:'plan',activity:'ink-paint-room',type:'paint-room-plan',title:'A local plan',
    data:{version:1,layout:'box-office',painted:[18,19],path:[18,19]}};
  await p.locator(id('import')).setInputFiles({name:'slow.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(packet))});
  await expect.poll(()=>p.evaluate(()=>typeof window.releasePaintImport)).toBe('function');
  await p.locator(cell(12)).press('Enter');
  await p.evaluate(async()=>{window.releasePaintImport();await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);});
  await expect(p.locator(cell(12))).toHaveAttribute('data-painted','true');
  await expect(p.locator(cell(19))).toHaveAttribute('data-painted','false');
  await expect(p.locator('[data-paint-room]')).toHaveAttribute('data-position','18');
});

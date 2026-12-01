const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');

const root = path.resolve(__dirname,'..');
const evidence = process.env.RAVEN_ALLEY_EVIDENCE;
const types = {'.js':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2','.json':'application/json'};
const prefix='/abdulrhman/';
const policy="default-src 'none'; script-src 'self'; script-src-attr 'none'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'";
async function localSite(t) {
  if(process.env.RAVEN_ALLEY_BASE)return process.env.RAVEN_ALLEY_BASE;
  const server=http.createServer(async (req,res)=>{
    const pathname=new URL(req.url,'http://localhost').pathname;
    const rel=pathname.slice(prefix.length), file=path.resolve(root,rel.endsWith('/')?rel+'index.html':rel);
    if(!pathname.startsWith(prefix)||!file.startsWith(root+path.sep)){res.writeHead(404).end();return;}
    try {
      const body=await fs.readFile(file);
      const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream'};
      if(file.endsWith('.html')&&file.includes('/late-night/'))headers['Content-Security-Policy']=policy;
      res.writeHead(200,headers).end(body);
    } catch{res.writeHead(404).end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  return 'http://127.0.0.1:'+server.address().port+prefix+'raven/late-night/';
}
async function screenshot(page,name) {
  if(!evidence)return;
  await fs.mkdir(evidence,{recursive:true});
  await page.screenshot({path:path.join(evidence,name)});
}
async function downloaded(page, trigger) {
  const [item]=await Promise.all([page.waitForEvent('download'),trigger()]);
  const stream=await item.createReadStream(), buffers=[];
  for await(const data of stream)buffers.push(data);
  return Buffer.concat(buffers);
}

test('the working alley can be built, framed, walked, saved, reopened and edited',async t=>{
  const home=await localSite(t);
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const results=[];
  for(const [width,lang] of [[320,'ar'],[390,'en'],[1280,'en']]){
    const touch=width<600;
    const ctx=await browser.newContext({viewport:{width,height:touch?844:900},locale:lang,hasTouch:touch,isMobile:touch,reducedMotion:'reduce',acceptDownloads:true});
    try {
      const page=await ctx.newPage(), errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(home+'ink-alley.html?lang='+lang);
      const locator=(selector)=>page.locator(selector);
      const button=id=>locator('[data-alley="'+id+'"]');
      const choose=async b=>{if(touch)await b.tap();else{await b.focus();await b.press('Enter');}};
      const cell=i=>locator('[data-alley-cell="'+i+'"]');
      const canvas=locator('.alley-stage canvas');
      await button('build').waitFor();
      await choose(locator('[data-alley-mode="commission"]'));
      await choose(button('build'));
      await choose(cell(8));await choose(button('build'));
      assert.equal(await locator('[data-alley-goal]').getAttribute('data-complete'),'true');
      const original=await canvas.evaluate(c=>c.toDataURL());
      await choose(locator('[data-alley-camera="roof"]'));
      assert.notEqual(await canvas.evaluate(c=>c.toDataURL()),original);
      await choose(locator('[data-night-language]'));
      assert.equal(await locator('html').getAttribute('dir'),lang==='en'?'rtl':'ltr');
      assert.equal(await cell(6).getAttribute('data-level'),'2');
      await choose(button('delete'));
      assert.equal(await locator('[data-alley-goal]').getAttribute('data-complete'),'false');
      await choose(button('undo'));
      await choose(cell(9));await choose(button('build'));
      assert.equal(await locator('[data-alley-goal]').getAttribute('data-complete'),'false');
      await choose(button('undo'));
      await choose(cell(14));assert.equal(await button('build').isDisabled(),true);
      await choose(cell(8));await choose(locator('[data-night-language]'));
      await locator('#alley-name').fill('رصيف الفجر · Dawn quay');
      await locator('#alley-name').press('Tab');
      await choose(button('save'));
      const json=await downloaded(page,()=>choose(button('json')));
      const plan=JSON.parse(json);
      assert.equal(plan.activity,'ink-alley');assert.equal(plan.kind,'plan');
      assert.equal(plan.data.name,'رصيف الفجر · Dawn quay');assert.equal(plan.data.camera,'roof');
      assert.equal(plan.data.cells[6],2);assert.equal(plan.data.cells[8],2);assert.equal(plan.data.cells.filter(Boolean).length,2);
      const png=await downloaded(page,()=>choose(button('png')));
      assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
      const decoded=await page.evaluate(async bytes=>{
        const image=await createImageBitmap(new Blob([Uint8Array.from(bytes)],{type:'image/png'}));
        const answer=[image.width,image.height];image.close();return answer;
      },[...png]);
      assert.deepEqual(decoded,[960,540]);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      await page.evaluate(()=>window.scrollTo(0,0));await screenshot(page,'alley-built-'+lang+'-'+width+'.png');
      if(evidence&&width===390){
        await fs.writeFile(path.join(evidence,'chosen-alley.png'),png);
        await fs.writeFile(path.join(evidence,'chosen-alley.json'),json);
      }
      const originalFrame=await canvas.evaluate(c=>c.toDataURL());
      await choose(button('reset'));
      assert.equal(await cell(6).getAttribute('data-level'),'0');
      await button('import').setInputFiles({name:'alley.json',mimeType:'application/json',buffer:json});
      await page.waitForSelector('[data-alley-cell="8"][data-level="2"]');
      await choose(cell(8));
      assert.equal(await canvas.evaluate(c=>c.toDataURL()),originalFrame);
      await button('import').setInputFiles({name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{"version":1}')});
      await page.locator('[data-alley-result]').filter({hasText:lang==='en'?'could not be read':'تعذّرت قراءة'}).waitFor();
      assert.equal(await cell(8).getAttribute('data-level'),'2');
      await page.goto(home+'my-notebook.html?lang='+lang);
      await choose(page.locator('a[href*="ink-alley.html?piece="]').first());
      await page.waitForSelector('[data-alley-cell="8"][data-level="2"]');
      assert.equal(await locator('#alley-name').inputValue(),plan.data.name);
      await choose(cell(8));await choose(button('delete'));
      assert.equal(await cell(8).getAttribute('data-level'),'0');
      assert.deepEqual(errors,[]);
      results.push({width,lang,startAndReturn:true,interaction:touch?'emulated touch':'keyboard',savedAndEdited:true,importRoundTrip:true,png:decoded});
    }finally{await ctx.close();}
  }
  if(evidence){
    await fs.writeFile(path.join(evidence,'alley-browser.json'),JSON.stringify({browser:browser.version(),results},null,2));
  }
});

test('storage denied, drawing unavailable, or failed entry script still offer a route forward',async t=>{
  const home=await localSite(t);
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const ctx=await browser.newContext({viewport:{width:320,height:800},hasTouch:true,reducedMotion:'reduce'}),page=await ctx.newPage();
  await page.addInitScript(()=>{
    HTMLCanvasElement.prototype.getContext=()=>null;
    Storage.prototype.setItem=()=>{throw new DOMException('Quota','QuotaExceededError');};
  });
  await page.goto(home+'ink-alley.html?lang=en');
  await page.locator('[data-alley=build]').tap();
  await page.locator('[data-alley=save]').tap();
  assert.equal(await page.locator('[data-alley=png]').isDisabled(),true);
  assert.match(await page.locator('.night-notice').innerText(),/could not be confirmed/);
  const json=await downloaded(page,()=>page.locator('[data-alley=json]').tap());
  assert.equal(JSON.parse(json).data.cells.filter(Boolean).length,1);
  await page.route('**/ink/alley.js',r=>r.abort());await page.reload();
  await page.getByRole('button',{name:'Retry loading'}).waitFor();
  await page.unroute('**/ink/alley.js');await page.getByRole('button',{name:'Retry loading'}).tap();
  await page.locator('[data-alley=build]').waitFor();
  await ctx.close();
});

test('an alley name survives reload before blur, undoes as one edit, and stays isolated in an imported or saved plan',async t=>{
  const home=await localSite(t), browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,locale:'ar',reducedMotion:'reduce'});
  try{
    const page=await context.newPage(), url=home+'ink-alley.html?lang=ar';
    const key='raven.late-night.v1.draft.ink-alley';
    const name=page.locator('#alley-name'),button=id=>page.locator('[data-alley="'+id+'"]');
    const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).value,key);
    await page.goto(url);await button('build').tap();
    await name.focus();
    for(const part of ['زقاق',' ','نور',' ','الميناء'])await page.keyboard.insertText(part);
    assert.equal(await name.evaluate(el=>document.activeElement===el),true);
    assert.equal((await saved()).name,'زقاق نور الميناء');
    await page.reload();await name.waitFor();assert.equal(await name.inputValue(),'زقاق نور الميناء');
    // A single edit may contain multiple input events and intentional spacing.
    await name.fill('');for(const part of ['بحر',' ',' ','الفجر',' '])await page.keyboard.insertText(part);
    assert.equal((await saved()).name,'بحر  الفجر ');
    await name.evaluate(el=>el.setSelectionRange(3,3));
    await page.keyboard.insertText('نا');
    assert.equal((await saved()).name,'بحرنا  الفجر ');
    assert.equal(await name.evaluate(el=>el.selectionStart),5);
    await button('undo').tap();assert.equal(await name.inputValue(),'زقاق نور الميناء');
    assert.equal((await saved()).cells[6],2);assert.equal(await button('undo').isDisabled(),true);
    await button('save').tap();
    const exported=await downloaded(page,()=>button('json').tap());
    const pieceKey=await page.evaluate(()=>Object.keys(localStorage).find(k=>k.startsWith('raven.late-night.v1.piece.')));
    const originalPiece=await page.evaluate(k=>localStorage.getItem(k),pieceKey);
    await name.fill('اسم المسودة المستقلة');
    const regular=await saved();
    await button('import').setInputFiles({name:'plan.json',mimeType:'application/json',buffer:exported});
    await page.waitForFunction(()=>document.getElementById('alley-name').value==='زقاق نور الميناء');
    await name.fill('اسم النسخة المستوردة');assert.deepEqual(await saved(),regular);
    const fileData=await downloaded(page,()=>button('json').tap());
    assert.equal(JSON.parse(fileData).data.name,'اسم النسخة المستوردة');
    const id=JSON.parse(originalPiece).value.id;
    await page.goto(url+'&piece='+encodeURIComponent(id));await name.waitFor();
    assert.equal(await name.inputValue(),'زقاق نور الميناء');await name.fill('تعديل قطعة الدفتر');
    assert.deepEqual(await saved(),regular);assert.equal(await page.evaluate(k=>localStorage.getItem(k),pieceKey),originalPiece);
    await page.goto(url);await name.waitFor();assert.equal(await name.inputValue(),'اسم المسودة المستقلة');
  }finally{await context.close();}
});

test('from the square a second storey hides the lamp; the central buoy has its own sightline',async t=>{
  const home=await localSite(t), browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  await page.goto(home+'ink-alley.html?lang=en');
  const choose=selector=>page.locator(selector).tap();
  const goal=page.locator('[data-alley-sea-goal]');
  const marks=page.locator('.alley-marks');
  const house=cell=>choose('[data-alley-cell="'+cell+'"]');
  const build=()=>choose('[data-alley=build]');
  const canvas=page.locator('.alley-stage canvas');
  // The western lamp and the centre buoy are rendered from their rule coordinates.
  const lampPixel=()=>canvas.evaluate(c=>[...c.getContext('2d').getImageData(235,93,1,1).data]);
  await choose('[data-alley-mode="sea-view"]');
  assert.equal(await page.locator('[data-alley-camera=square]').getAttribute('aria-pressed'),'true');
  await marks.locator('summary').tap();
  await choose('[data-alley-height="1"]');await house(3);await build();
  assert.match(await marks.innerText(),/Lighthouse lamp to the west · Visible/);
  const lamp=await lampPixel(); assert.ok(lamp[0]>245 && lamp[1]>215 && lamp[2]<190);
  await choose('[data-alley-height="2"]');await build();
  assert.match(await marks.innerText(),/Lighthouse lamp to the west · Hidden by the house on Plot 4/);
  assert.notDeepEqual(await lampPixel(),lamp);
  await house(6);await build();
  assert.equal(await goal.getAttribute('data-complete'),'true');
  await house(9);await build();
  assert.equal(await goal.getAttribute('data-complete'),'false');
  assert.equal(await page.locator('[data-alley-square-sight]').getAttribute('data-blocker'),'9');
  await choose('[data-alley=undo]');
  assert.equal(await goal.getAttribute('data-complete'),'true');
  const png=await canvas.evaluate(c=>c.toDataURL());
  await choose('[data-night-language]');
  assert.equal(await canvas.evaluate(c=>c.toDataURL()),png);
  assert.equal(await goal.getAttribute('data-complete'),'true');
  await page.reload();
  assert.equal(await canvas.evaluate(c=>c.toDataURL()),png);
  assert.equal(await page.locator('[data-alley-mode="sea-view"]').getAttribute('aria-pressed'),'true');
});

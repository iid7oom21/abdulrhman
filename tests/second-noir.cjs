// CHROMIUM_PATH=/usr/bin/chromium node --test tests/second-noir.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {resolve,sep,extname}=require('node:path');
const {createServer}=require('node:http');
const {readFile}=require('node:fs/promises');
const {chromium,expect}=require('playwright/test');

const root=resolve(__dirname,'..');
const mime={
  '.html':'text/html','.css':'text/css','.js':'text/javascript','.mp3':'audio/mpeg','.mp4':'video/mp4',
  '.woff2':'font/woff2','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.pdf':'application/pdf'
};

// Chromium downloads need a real origin. Keep the Pages prefix, iframe bridge and media ranges.
function fixture(req,res){
  const url=new URL(req.url,'http://127.0.0.1');
  const relative=url.pathname.slice('/abdulrhman/'.length);
  const path=resolve(root,relative,relative.endsWith('/')?'index.html':'');
  if(!url.pathname.startsWith('/abdulrhman/')||!path.startsWith(root+sep)){
    res.writeHead(404).end();return;
  }
  readFile(path).then(data=>{
    const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    const headers={'Content-Type':mime[extname(path)]||'application/octet-stream','Accept-Ranges':'bytes'};
    if(range){
      const from=Number(range[1]),to=Math.min(data.length-1,Number(range[2]||data.length-1));
      if(from>to){res.writeHead(416).end();return}
      headers['Content-Range']='bytes '+from+'-'+to+'/'+data.length;
      data=data.subarray(from,to+1);
    }
    headers['Content-Length']=data.length;
    res.writeHead(range?206:200,headers).end(data);
  },()=>res.writeHead(404).end());
}

test('Desert noir 101–120 • mobile Pages shell, discoveries, playback and downloads',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:345,height:812},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(6500);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' '+m.location().url)});
  const server=createServer(fixture);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  const base='http://127.0.0.1:'+server.address().port+'/abdulrhman/';
  await page.route('**/*',route=>{
    const url=route.request().url();
    if(url.startsWith(base))return route.continue();
    if(new URL(url).pathname==='/api/visitor/status')return route.fulfill({headers:{'access-control-allow-origin':'*'},json:{available:false}});
    return route.abort();
  });
  await page.goto(base+'raven/dispatch/#entry-101');
  const shell=page.frameLocator('#site-content');
  const field=shell.locator('.wave-noir');
  const message=field.locator('.w-answer');
  const button=name=>field.getByRole('button',{name,exact:true});
  const press=async(...names)=>{for(const name of names)await button(name).tap()};
  const set=(name,value)=>field.getByRole('slider',{name,exact:true}).fill(String(value));
  const wins=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('raven.dispatch.wave.v1')||'[]'));
  const pending=async id=>assert.equal((await wins()).includes(id),false,'premature completion '+id);
  const fit=async()=>assert.ok(await field.evaluate(s=>s.scrollWidth<=s.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1),'mobile overflow');
  async function visit(id){
    const hash='#entry-'+id;
    await shell.locator('body').evaluate((_,value)=>{location.hash=value},hash);
    await expect(shell.locator('.wave-bar bdi')).toContainText('R / '+id);
    await expect(field.locator('.ws')).toBeVisible();
    await field.locator('.w-still').evaluateAll(stills=>Promise.all(stills.map(img=>img.decode())));
    await fit();
  }
  async function play(id,fn){
    await t.test('entry '+id,async()=>{
      await visit(id);
      await fn();
      await expect.poll(wins).toContain(id);
      if(id!==108)await expect(shell.locator('.wave-bar bdi')).toHaveText('R / '+id+' ✓');
      await fit();
    });
  }
  async function download(link,filename,path){
    const [file]=await Promise.all([page.waitForEvent('download'),link.tap()]);
    assert.equal(file.suggestedFilename(),filename);
    const actual=await readFile(await file.path());
    const expected=await readFile(resolve(root,'raven/dispatch/noir',path));
    assert.ok(actual.equals(expected),'download bytes: '+filename);
  }
  async function album(total){
    const shown=new Set();
    for(let i=0;i<total;i++){
      if(i)await press('التالي');
      const img=field.locator('figure img');
      shown.add(await img.evaluate(async el=>{await el.decode();return el.src}));
      await expect(field.locator('figcaption bdi')).toContainText((i+1)+' / '+total);
    }
    assert.equal(shown.size,total);
  }
  async function cat(count){
    const target=button('القط الأسود');
    await target.tap();
    await expect(target).toBeDisabled();
    await expect(message).toContainText(count+' من 3');
  }
  const cdp=await page.context().newCDPSession(page);
  async function pen(target,x,y){
    await target.scrollIntoViewIfNeeded();
    const box=await target.boundingBox();
    const point={x:box.x+box.width*x,y:box.y+box.height*y,pointerType:'pen',button:'left',clickCount:1};
    await cdp.send('Input.dispatchMouseEvent',{...point,type:'mousePressed',buttons:1});
    await cdp.send('Input.dispatchMouseEvent',{...point,type:'mouseReleased',buttons:0});
  }

  await play(101,async()=>{
    const dash=field.locator('.rn-speed');
    const fork=button('الاستراحة · معدن →');
    await expect(fork).toBeHidden();
    await set('التوجيه',2);
    await press('شغّل المحرّك');
    await expect(dash).toContainText('⚠');
    await press('توقّف');
    await expect(dash).toHaveText(/·\s+0 km\/h$/);
    await set('التوجيه',0);
    await press('تابع السير');
    await expect(fork).toBeVisible({timeout:16000});
    assert.ok(parseInt(await dash.textContent(),10)>=150);
    await press('← الاستراحة · ورق');
    await pending(101);
    await expect(fork).toBeHidden();
    await press('ابدأ من جديد');
    await expect(fork).toBeVisible({timeout:16000});
    await fork.tap();
    await expect(message).toContainText('وصلت');
  });
  await play(102,async()=>{
    await expect(field.locator('.rn-cat')).toHaveCount(0);
    await album(3);
    await cat(1);
    await download(field.locator('.rn-save'),'RAVEN-4.webp','stills/4.webp');
    await press('السابق');
    await expect(field.locator('.rn-cat')).toHaveCount(0);
  });
  await play(103,async()=>{
    await press('السيارة');
    await pending(103);
    await expect(button('السيارة')).toHaveAttribute('aria-pressed','false');
    await press('الشاحنة');
  });
  await play(104,async()=>{await press('00:00','03:00');await pending(104);await press('21:00')});
  await play(105,async()=>{
    await cat(2);
    await press('الضوء','الكشك');
    await expect(button('١٧٤')).toHaveCount(0);
    await press('المضخّة','١٧٢');
    await pending(105);
    await press('١٧٤');
  });
  await play(106,()=>album(3));
  await play(107,async()=>{
    await expect(button('731')).toBeDisabled();
    const fog=field.locator('.rn-fog');
    const alpha=()=>fog.evaluate(c=>c.getContext('2d').getImageData(254,264,1,1).data[3]);
    assert.equal(await alpha(),255);
    const before=await page.evaluate(()=>performance.now());
    await pen(fog,.5,.785);
    assert.equal(await alpha(),0);
    await expect.poll(alpha,{timeout:3000}).toBe(255);
    assert.ok(await page.evaluate(stamp=>performance.now()-stamp>700,before),'fog returned too soon');
    await press('امسح موضع اللوحة');
    assert.equal(await alpha(),0);
    await press('713');
    await pending(107);
    await press('731');
  });
  await play(108,async()=>{
    const regions=field.locator('.rn-regions a');
    assert.deepEqual(await regions.evaluateAll(links=>links.map(a=>a.hash)),['#entry-119','#entry-101','#entry-141']);
    await regions.first().tap();
    await expect(shell.locator('.wave-bar bdi')).toContainText('119');
    await page.waitForURL(url=>url.hash==='#entry-119');
    await pending(119);
  });
  await play(109,async()=>{
    await press('سماء الصحراء','إسفلت المطر','ظل الاستوديو');
    await expect(message).toContainText('#110f12');
  });
  await play(110,async()=>{
    const wind=field.locator('audio');
    await press('صوت الريح');
    await expect.poll(()=>wind.evaluate(a=>a.currentTime)).toBeGreaterThan(0);
    await press('إسكات الريح','اللقطة التالية','اللقطة التالية');
    assert.ok(await wind.evaluate(a=>a.paused));
    await pending(110);
    await press('اللقطة التالية');
    await expect(field.locator('.rn-caption')).toContainText('الفنجان');
  });
  await visit(111);
  await expect(message).toContainText('2 من 3');
  await pending(111);
  await play(112,async()=>{
    await press('تلميح');
    await pending(112);
    await press('افحص القطعة المعدنية');
    await expect(message).toContainText('USB');
  });
  await play(113,async()=>{
    await set('الريح',55);
    await expect(message).toContainText('الريح');
    await set('الرطوبة',78);
    await expect(message).toContainText('البخار');
    await set('الغبار',94);
    await expect(message).toContainText('غبار');
  });
  await play(114,async()=>{
    await set('أفقي',40);await set('رأسي',51);
    await press('ثبّت الموقع');
    await pending(114);
    await pen(field.locator('.rn-scope'),.857,.124);
    await press('ثبّت الموقع');
    await expect(message).toContainText('هوائي');
  });
  await play(115,async()=>{
    await press('الباب 1');
    for(let i=1;i<=6;i++)await press('الباب '+i);
    await pending(115);
    await press('الباب 7');
    await expect(field.locator('[aria-pressed=true]')).toHaveCount(7);
    await expect(message).toContainText('7 / 7');
  });
  await play(116,async()=>{
    const video=field.locator('video');
    await download(field.locator('[download]'),'Raven-Dusk.mp4','dusk.mp4');
    await pending(116);
    await video.evaluate(v=>v.play());
    await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(0);
    assert.equal(await video.evaluate(v=>Math.round(v.duration)),12);
    await video.evaluate(v=>{v.currentTime=v.duration-.18});
    await expect.poll(()=>video.evaluate(v=>v.ended)).toBe(true);
  });
  await play(117,async()=>{
    await press('ثبّت زاوية الشاهد','الصورة القديمة');
    await set('موضع الكاميرا بالدرجات',12);
    await press('ثبّت زاوية الشاهد');
    await pending(117);
    await press('الصورة الحديثة','ثبّت زاوية الشاهد');
  });
  await play(118,async()=>{
    await cat(3);
    const letters=field.locator('.w-controls button');
    const claim='اختر الظرف المفتوح';
    await press(claim);
    await expect(message).toContainText('افتح الأظرف');
    for(let i=0;i<3;i++)await letters.nth(i).tap();
    await press(claim);
    await pending(118);
    await letters.nth(1).tap();
    await press(claim);
  });
  await page.reload();
  await play(111,async()=>{
    await expect(message).toContainText('اكتملت المراقبة');
    await expect(field.locator('.rn-regions strong').filter({hasText:'✓'})).toHaveCount(3);
  });
  await play(119,async()=>{
    await press('خط سطح الماء');
    await expect(field.locator('.rn-line')).toBeVisible();
    await press('مصدر ضوء ثانٍ');
    await pending(119);
    await press('انعكاس');
  });
  await play(120,async()=>{
    await download(field.locator('a[download$=".pdf"]'),'RAVEN-Lookbook.pdf','lookbook.pdf');
    await pending(120);
    await album(15);
  });
  assert.deepEqual((await wins()).sort((a,b)=>a-b),Array.from({length:20},(_,i)=>101+i));
  await shell.locator('.wave-bar a').tap();
  await shell.locator('.w-tabs [data-group="-1"]').tap();
  const posters=shell.locator('.w-card img');
  await expect(posters).toHaveCount(100);
  assert.equal(new Set(await posters.evaluateAll(images=>images.map(i=>i.src))).size,100);
  await shell.locator('.w-tabs [data-group="0"]').tap();
  const completed=shell.locator('.w-card bdi');
  await expect(completed).toHaveCount(20);
  assert.ok((await completed.allTextContents()).every(title=>title.includes('✓')));
  await shell.getByRole('searchbox').fill('١١١');
  await expect(completed).toHaveText('111 ✓');
  await shell.locator('.w-card').tap();
  await page.waitForURL(url=>url.hash==='#entry-111');
  await expect(message).toContainText('اكتملت المراقبة');
  assert.deepEqual(errors,[]);
});

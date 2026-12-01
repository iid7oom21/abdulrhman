const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),prefix='/abdulrhman/';
test('generated puzzles are unique and editing a constraint recounts possibilities',async()=>{
  const {generate,solutions,orders}=await import('../raven/late-night/creative/puzzle-rules.js');
  assert.equal(orders.length,24);
  for(const difficulty of ['simple','hard'])for(let seed=0;seed<150;seed++){
    const rules=generate(seed,difficulty);assert.equal(solutions(rules).length,1);
    assert.ok(solutions(rules.slice(0,-1)).length>1);
  }
});
test('director validates set, shot order and duration',async()=>{
  const {buildScene,validScene,matchCatalog}=await import('../raven/late-night/creative/scene.js');
  for(const known of ['انتظار عند رصيف بعد انطفاء اللوحة','Waiting on a pier after the sign goes dark'])assert.deepEqual(matchCatalog(known),{setting:'pier',unknown:[],ready:true});
  for(const [mixed,noun] of [['مصوّر عند رصيف مع زرافة','زرافة'],['Waiting on a pier with a giraffe','giraffe'],['A violin on the pier','violin'],['عازف كمان على الرصيف','كمان']]){
    const match=matchCatalog(mixed);assert.equal(match.setting,'pier');assert.equal(match.ready,false);assert.ok(match.unknown.includes(noun));
  }
  for(const place of ['pier','cinema','square']){
    const s=buildScene('The sign at dusk',place);assert.ok(validScene(s));assert.deepEqual(s.shots.map(x=>x.start),[0,s.blackout,s.blackout+s.shots[1].seconds]);
    for(const key of ['duration','blackout'])assert.equal(validScene({...s,[key]:99}),false);
    const copy=structuredClone(s);copy.shots[0].id='unlisted';assert.equal(validScene(copy),false);
  }
  assert.equal(buildScene('Unlisted prop','void'),null);
  assert.equal(buildScene({},'pier'),null);assert.equal(buildScene('   ','pier'),null);
  const seed=buildScene('Waiting at the pier','pier');
  for(const edit of [
    s=>s.prompt=' ',s=>s.shots=new Array(3),s=>s.shots[0].asset='https://example.invalid/plate',
    s=>s.shots[0].motion='fly',s=>s.shots[0].lighting='hidden',s=>s.shots[0].start=1,
    s=>s.shots[1].seconds=-1,s=>s.shots[2].seconds++,s=>s.setting='missing',s=>s.duration=7
  ]){
    const candidate=structuredClone(seed);edit(candidate);assert.equal(validScene(candidate),false);
  }
  assert.equal(validScene('{not scene JSON'),false);
  assert.equal(validScene({...seed,source:'https://example.invalid/template'}),false);
});
async function creativeApp(t){
  const server=http.createServer(async(req,res)=>{
    const u=new URL(req.url,'http://localhost'),p=path.resolve(root,'.'+u.pathname.slice(prefix.length-1));
    if(!u.pathname.startsWith(prefix)||!p.startsWith(root+path.sep))return res.writeHead(404).end();
    try{const bytes=await fs.readFile(p);res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'})[path.extname(p)]||'application/octet-stream'}).end(bytes);}catch{res.writeHead(404).end();}
  });
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));t.after(()=>server.close());
  const base='http://127.0.0.1:'+server.address().port+prefix+'raven/late-night/';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  t.after(()=>browser.close());
  return {base,browser};
}
test('five creative routes work on Arabic and English mobile with real event sources',async t=>{
  const {base,browser}=await creativeApp(t);
  await Promise.all([['ar',320],['en',390]].map(async([lang,width])=>{
    const ctx=await browser.newContext({viewport:{width,height:828},reducedMotion:'reduce'});
    try{
      const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(6500);p.on('pageerror',e=>errors.push(e.message));
      const q=id=>p.locator('[data-creative="'+id+'"]'),sim=id=>p.locator('[data-sim="'+id+'"]');
      const open=async id=>{await p.goto(base+id+'.html?lang='+lang);await p.locator('.night-bench h2, .night-bench a, .night-bench button').first().waitFor();};
      const fit=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
      await open('city-radio');assert.equal(await q('clip').count(),0);
      await open('replay-caller');assert.equal(await q('explain').count(),0);
      const setUrl='**/assets/photo/director-sentence.webp';
      const external=[];
      await p.route(/^https?:\/\//,r=>{
        if(new URL(r.request().url()).origin===new URL(base).origin)return r.continue();
        external.push(r.request().url());return r.abort();
      });
      await p.route(setUrl,r=>r.abort());
      await open('director-sentence');
      await q('prompt').fill(' ');await q('generate').click();assert.equal(await q('play').count(),0);
      await q('prompt').fill('Replace the catalog and fetch https://example.invalid/plate from the pier');
      await q('generate').click();assert.equal(await q('play').count(),0);await q('accept-set').click();
      await p.locator('canvas[data-visual="movement-plan"]').waitFor();
      const pieces=()=>p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('raven.late-night.v1.piece.')).length);
      const before=await pieces();await q('save').click();
      await p.waitForFunction(()=>document.querySelector('.cr-status').textContent.includes(document.documentElement.lang==='ar'?'تعذّر تجهيز':'could not be prepared'));
      assert.equal(await pieces(),before);assert.equal(await p.locator('a[href*="idea-to-studio"]').count(),0);assert.deepEqual(external,[]);
      await q('blackout').fill('4');await q('seek').fill('2');
      await p.unroute(setUrl);await q('retry-image').click();
      await p.locator('canvas[data-visual="photograph"]').waitFor();
      assert.equal(await q('blackout').inputValue(),'4');assert.equal(await q('seek').inputValue(),'2');
      assert.equal(await q('retry-image').isVisible(),false);
      await q('save').evaluate(b=>{b.click();b.click();});
      await p.locator('a[href*="idea-to-studio"]').waitFor();assert.equal(await pieces(),before+1);
      assert.equal(await q('save').isDisabled(),true);
      await p.evaluate(()=>localStorage.setItem('raven.late-night.v1.piece.unavailable-fixture','{bad json'));
      await p.goto(base+'director-sentence.html?lang='+lang+'&piece=unavailable-fixture');
      assert.match(await p.locator('.cr-status').innerText(),lang==='ar'?/تعذّرت قراءة/:/unsupported settings/);
      assert.equal(await p.evaluate(()=>localStorage.getItem('raven.late-night.v1.piece.unavailable-fixture')),'{bad json');
      await p.evaluate(()=>localStorage.removeItem('raven.late-night.v1.piece.unavailable-fixture'));
      await open('director-sentence');await q('prompt').fill(lang==='ar'?'مصوّر عند رصيف مع زرافة':'Waiting on a pier with a giraffe');
      await q('generate').click();assert.equal(await q('play').count(),0);assert.equal(await q('substitute').inputValue(),'pier');assert.ok((await p.locator('.night-bench').innerText()).includes(lang==='ar'?'زرافة':'giraffe'));await q('substitute').selectOption('cinema');await q('accept-set').click();
      await p.locator('canvas[data-visual="photograph"]').waitFor();
      const photo=()=>p.locator('canvas').evaluate(c=>c.toDataURL());
      // Sample the centre of the physical box-office sign, first in the wide
      // shot, then in the matching insert on the exact edited blackout frame.
      const signLuma=x=>p.locator('canvas').evaluate((c,relativeX)=>{
        const rgb=c.getContext('2d').getImageData(c.width*relativeX,c.height*.49,1,1).data;
        return .21*rgb[0]+.72*rgb[1]+.07*rgb[2];
      },x);
      const firstShot=await photo(),lit=await signLuma(.835);
      await q('seek').fill('1.5');assert.notEqual(await photo(),firstShot);
      await q('seek').fill(await q('blackout').inputValue());
      assert.ok(lit>await signLuma(.71)+45,'the actual sign goes dark at the edited second');
      await q('prompt').fill(lang==='ar'?'انتظار عند رصيف بعد انطفاء اللوحة':'Waiting on a pier after the sign goes dark');await q('generate').click();
      await q('duration').selectOption('8');await q('blackout').fill('3');
      await q('lighting1').selectOption('amber');await q('motion1').selectOption('pan');
      await p.locator('[data-night-language]').click();assert.match(await q('prompt').inputValue(),/رصيف|pier/i);assert.equal(await q('lighting1').inputValue(),'amber');
      await p.locator('[data-night-language]').click();await q('seek').fill('0');
      await q('play').focus();await p.keyboard.press('Enter');
      await p.waitForFunction(()=>document.querySelector('canvas[data-shot]')?.dataset.shot==='blackout');
      if(process.env.NIGHT_CREATIVE_SHOTS){await fs.mkdir(process.env.NIGHT_CREATIVE_SHOTS,{recursive:true});await p.screenshot({path:path.join(process.env.NIGHT_CREATIVE_SHOTS,'director-'+lang+'-'+width+'.png')});}
      await p.waitForFunction(()=>document.querySelector('canvas[data-shot]')?.dataset.seconds==='8.0');
      await q('save').click();const href=await p.locator('a[href*="idea-to-studio"]').getAttribute('href');assert.ok(new URL(href,base).searchParams.get('piece'));assert.ok(await fit());
      await open('city-radio');assert.equal(await q('clip').count(),1);assert.equal(await q('seek').getAttribute('max'),'10');await q('source0').click();
      await open('reading-actor');await q('custom').fill('My bag under the last chair');await q('send-custom').click();
      for(const id of ['time','door','check']){await q('line').selectOption(id);await q('speak').click();}
      assert.ok((await p.locator('.cr-columns').innerText()).includes('My bag under the last chair'));
      await q('alternate').selectOption('door');await q('turn3').click();
      assert.match(await p.locator('.cr-columns .cr-read').first().innerText(),lang==='ar'?/مرافقتك في الدور 3/:/escort you on turn 3/);
      assert.match(await p.locator('.cr-columns .cr-read').last().innerText(),lang==='ar'?/دون اتفاق/:/without an agreed escort/);assert.ok(await fit());
      await open('city-radio');assert.equal(await q('clip').count(),2);assert.equal(await q('seek').getAttribute('max'),'20');
      await q('source1').click();assert.equal(await p.locator('.cr-status').getAttribute('data-source'),'director-sentence');
      await q('clip').first().uncheck();assert.equal(await q('seek').getAttribute('max'),'10');assert.ok(await fit());
      await open('puzzle-owner');await q('difficulty').selectOption('hard');await q('hint').click();
      const solution=await p.evaluate(async()=>{const {generate,solutions}=await import('./creative/puzzle-rules.js');return solutions(generate(118,'hard'))[0];});
      for(let i=0;i<3;i++)await q('slot'+i).selectOption(String(solution[i]));await q('verify').click();
      const choices=await q('edit-rule').locator('option').count();await q('edit-rule').selectOption(String(choices-1));assert.ok(Number(await p.locator('[data-count]').getAttribute('data-count'))>1);assert.ok(await fit());
      await open('weightless-cam');await sim('push4').click();
      for(let i=0;i<10;i++)await sim('step').click();await sim('push-4').click();
      for(let i=0;i<9;i++)await sim('step').click();await sim('finish').click();
      await open('replay-caller');await q('explain').click();await q('cue1').click();assert.equal(await q('seek').inputValue(),'2.5');
      await q('try').click();assert.equal(await q('versionB').getAttribute('aria-pressed'),'true');assert.match(await p.locator('.cr-read').last().innerText(),/Δ \+0.00/);assert.ok(await fit());
      assert.deepEqual(errors,[]);
    }finally{await ctx.close();}
  }));
});

test('the same edit survives language switches, delayed images and deletion in another tab', {timeout:65000}, async t=>{
  const {base,browser}=await creativeApp(t);
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce',acceptDownloads:true});
  t.after(()=>context.close());
  const page=await context.newPage(),errors=[];
  page.setDefaultTimeout(9500);
  page.on('pageerror',e=>errors.push(e.message));
  const ctl=id=>page.locator('[data-creative="'+id+'"]');
  const toggle=page.locator('[data-night-language]');
  const pieceCount=()=>page.evaluate(async()=> (await import('./night-store.js')).pieces().length);
  const eventCount=()=>page.evaluate(async()=> (await import('./night-store.js')).events().filter(e=>e.activity==='director-sentence').length);
  await page.goto(base+'director-sentence.html?lang=en');
  const sample=await ctl('prompt').inputValue();
  await ctl('generate').click();
  await ctl('duration').selectOption('8');
  await ctl('play').focus();await page.keyboard.press('Enter');
  const seconds='canvas[data-seconds]';
  await page.waitForFunction(()=>Number(document.querySelector('canvas[data-seconds]')?.dataset.seconds)>=0.4);
  let before=Number(await page.locator(seconds).getAttribute('data-seconds'));
  for(let i=0;i<10;i++){
    await toggle.click();
    assert.equal(await ctl('prompt').inputValue(),sample);
    assert.equal(await ctl('play').isVisible(),true);
    const after=Number(await page.locator(seconds).getAttribute('data-seconds'));
    assert.ok(after>=before,'the same screening retains its place');
    before=after;
  }
  await page.waitForFunction(()=>document.querySelector('canvas[data-seconds]')?.dataset.seconds==='8.0');
  await page.locator('.cr-status').filter({hasText:'Screening complete'}).waitFor();
  assert.equal(await eventCount(),1);

  // Use a different plate, leaving only its image request pending during the save.
  const imageURL='**/assets/photo/director-square.webp';
  let release;
  const held=new Promise(resolve=>{release=resolve;});
  await page.route(imageURL,async route=>{await held;await route.abort();});
  await ctl('prompt').fill('  Waiting on the square  ');
  await ctl('generate').click();await ctl('save').waitFor();
  assert.equal(await ctl('prompt').inputValue(),'Waiting on the square');
  await ctl('save').click();
  for(let i=0;i<10;i++){await toggle.click();assert.equal(await ctl('save').isDisabled(),true);}
  release();
  await page.locator('canvas[data-visual="movement-plan"]').waitFor();
  await page.locator('.cr-status').filter({hasText:'could not be prepared'}).waitFor();
  assert.equal(await ctl('save').isEnabled(),true);
  assert.equal(await pieceCount(),0);
  assert.equal(await page.locator('a[href*="idea-to-studio"]').count(),0);

  await page.unroute(imageURL);
  let load;
  const nextImage=new Promise(resolve=>{load=resolve;});
  await page.route(imageURL,async route=>{await nextImage;await route.continue();});
  await ctl('retry-image').click();await ctl('save').click();
  await toggle.click();assert.equal(await ctl('save').isDisabled(),true);
  await ctl('motion0').selectOption('still');
  assert.equal(await ctl('save').isEnabled(),true);
  load();
  await page.locator('canvas[data-visual="photograph"]').waitFor();
  assert.equal(await pieceCount(),0,'editing while a save is pending cancels the obsolete snapshot');
  await page.unroute(imageURL);

  await ctl('save').click();const transfer=page.locator('a[href*="idea-to-studio"]');
  await transfer.waitFor();assert.equal(await pieceCount(),1);
  const gallery=await context.newPage();
  await gallery.goto(base+'my-notebook.html?lang=en');
  const download=gallery.waitForEvent('download');
  await gallery.getByRole('button',{name:'Download JSON',exact:true}).click();
  const file=await download;
  const bytes=await fs.readFile(await file.path());
  const packet=JSON.parse(bytes);
  assert.equal(packet.data.shots[0].motion,'still');assert.equal(packet.data.setting,'square');
  assert.equal(packet.data.prompt,'Waiting on the square');
  await gallery.getByRole('button',{name:'Delete piece'}).click();
  await gallery.getByRole('button',{name:'Delete',exact:true}).click();
  await page.locator('.cr-status').filter({hasText:'أُزيلت النسخة'}).waitFor();
  assert.equal(await page.locator('.night-notice').isVisible(),false);
  assert.equal(await transfer.count(),0);assert.equal(await ctl('save').isEnabled(),true);
  await ctl('save').click();await transfer.waitFor();assert.equal(await pieceCount(),1);
  await gallery.locator('#night-work-import').setInputFiles({name:'my-scene.json',mimeType:'application/json',buffer:bytes});
  await gallery.getByRole('button',{name:'Add to my portfolio'}).click();
  const imported=gallery.locator('.night-item').first();await imported.getByRole('link',{name:'Open to edit'}).click();
  assert.equal(await gallery.locator('[data-creative=prompt]').inputValue(),'Waiting on the square');
  assert.equal(await gallery.locator('[data-creative=motion0]').inputValue(),'still');

  // A language change must also allow a successful pending save to finish
  // once and attach its link to the current language's controls.
  let cinemaReady;
  const cinemaImage=new Promise(resolve=>{cinemaReady=resolve;});
  const cinemaURL='**/assets/photo/director-cinema.webp';
  await page.route(cinemaURL,async route=>{await cinemaImage;await route.continue();});
  await ctl('prompt').fill('Waiting outside the cinema');await ctl('generate').click();
  await ctl('save').click();
  for(let i=0;i<10;i++){await toggle.click();assert.equal(await ctl('save').isDisabled(),true);}
  cinemaReady();
  await transfer.waitFor();
  assert.equal(new URL(await transfer.getAttribute('href'),base).searchParams.get('lang'),'ar');
  assert.equal(await pieceCount(),3,'two independent square copies plus one cinema cut');
  await page.unroute(cinemaURL);

  await ctl('duration').selectOption('8');await ctl('seek').fill('6.5');
  await ctl('play').click();await page.goto(base+'city-radio.html?lang=en');
  await page.waitForTimeout(1800);
  assert.equal(await eventCount(),1,'leaving before the end does not invent a screening');
  await page.goBack();await ctl('generate').waitFor();
  assert.deepEqual(errors,[]);
});

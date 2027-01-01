// The entry gate opens with the owner's chosen song, using the real shell and the real MP3 files.
// RAVEN_MUSIC_ARTIFACTS=<dir> also writes screenshots of the playing state.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const artifacts=process.env.RAVEN_MUSIC_ARTIFACTS;
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg','.mp4':'video/mp4'};
const OPENING='/assets/audio/raven/15.mp3';
const SECOND='/assets/audio/raven/14.mp3';

function serve(){
  // Range requests let the media element seek, as GitHub Pages allows.
  return http.createServer((req,res)=>{
    const name=decodeURIComponent(new URL(req.url,'http://local').pathname);
    const file=path.resolve(root,'.'+(name.endsWith('/')?name+'index.html':name));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
    const size=fs.statSync(file).size,type=mime[path.extname(file)]||'application/octet-stream';
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
    if(range){
      const start=Number(range[1]),end=range[2]?Math.min(Number(range[2]),size-1):size-1;
      if(start>=size){res.writeHead(416,{'Content-Range':`bytes */${size}`});return res.end();}
      res.writeHead(206,{'Content-Type':type,'Accept-Ranges':'bytes','Content-Length':end-start+1,'Content-Range':`bytes ${start}-${end}/${size}`});
      return fs.createReadStream(file,{start,end}).pipe(res);
    }
    res.writeHead(200,{'Content-Type':type,'Accept-Ranges':'bytes','Content-Length':size});
    fs.createReadStream(file).pipe(res);
  });
}

const playing=page=>page.waitForFunction(()=>{const a=document.getElementById('site-soundtrack');return !a.paused&&a.readyState>=3&&a.currentTime>0.3;},null,{timeout:20000});
const nowPlaying=page=>page.evaluate(()=>{
  const a=document.getElementById('site-soundtrack'),d=document.querySelector('.music-download');
  return {src:new URL(a.currentSrc).pathname,duration:a.duration,title:document.getElementById('music-track-title').textContent,
    number:document.getElementById('music-track-number').textContent,picker:document.getElementById('music-track-picker').value,
    download:d&&{href:new URL(d.href).pathname,name:d.getAttribute('download')}};
});

test('the entry gate opens with One More Chair, then Bring Me the Roses Now',async t=>{
  const server=serve();
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base=`http://127.0.0.1:${server.address().port}`;
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  t.after(async()=>{await browser.close();await new Promise(r=>server.close(r));});
  if(artifacts)fs.mkdirSync(artifacts,{recursive:true});

  async function visit({viewport,touch=false,seed={},seen=false,lang='ar'},fn){
    const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch});
    await context.addInitScript(({seed,seen})=>{
      if(sessionStorage.getItem('opening-song-seeded'))return;
      sessionStorage.setItem('opening-song-seeded','1');
      for(const [key,value] of Object.entries(seed))localStorage.setItem(key,value);
      if(seen)sessionStorage.setItem('raven_prologue_v1','1');
    },{seed,seen});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    try{
      await page.goto(`${base}/raven/${lang==='en'?'?lang=en':''}`,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(n=>document.querySelectorAll('#music-track-picker option').length===n,18);
      if(!seen) {
        assert.equal(await page.locator('#site-soundtrack').evaluate(a=>a.paused),true);
        await page.locator('.prologue-skip').click();
        await page.locator('#raven-intro-film').waitFor({state:'detached'});
      }
      // The shell takes its language from the page once it is ready.
      if(lang==='en')await page.waitForFunction(()=>document.documentElement.lang==='en'&&/^Track /.test(document.getElementById('music-track-number').textContent));
      await fn(page);
      assert.deepEqual(errors,[]);
    }finally{await context.close();}
  }

  await t.test('the list leads with the five new songs and keeps the original thirteen',()=>visit({viewport:{width:1280,height:900},seen:true},async page=>{
    const options=await page.locator('#music-track-picker option').allTextContents();
    assert.equal(options.length,18);
    assert.deepEqual(options.slice(0,5),['1. One More Chair','2. Bring Me the Roses Now','3. They Call It a Living','4. Bring Me the Roses Now (II)','5. One More Chair (II)']);
    assert.equal(options[5],'6. Raven: Return of the Shadows');
    assert.equal(options[17],'18. RAVEN — Keep Me Guessing (III)');
    assert.equal(await page.evaluate(()=>document.getElementById('site-soundtrack').paused),true,'pages still start paused');
    const fresh=await nowPlaying(page);
    assert.equal(fresh.picker,'0','a first visit selects the opening song');
    assert.equal(fresh.number,'1 من 18');
    assert.deepEqual(fresh.download,{href:OPENING,name:'RAVEN-01.mp3'});
  }));

  await t.test('390px Arabic, touch: pressing the music control plays One More Chair, and it ends into Bring Me the Roses Now',()=>visit({viewport:{width:390,height:844},touch:true},async page=>{
    assert.equal(await page.locator('#archive-entry-gate').count(),0);
    assert.equal(await page.locator('#site-soundtrack').evaluate(a=>a.paused),true);
    await page.locator('#music-toggle').tap();
    await playing(page);
    const first=await nowPlaying(page);
    assert.equal(first.src,OPENING);
    assert.equal(first.title,'One More Chair');
    assert.equal(first.number,'1 من 18');
    assert.ok(Math.abs(first.duration-234.05)<0.6,'opening song length (3:54) '+first.duration);
    assert.deepEqual(first.download,{href:OPENING,name:'RAVEN-01.mp3'});
    if(artifacts)await page.screenshot({path:path.join(artifacts,'opening-song-ar-390.png')});
    // Let the opening song reach its natural end.
    await page.evaluate(()=>{const a=document.getElementById('site-soundtrack');a.currentTime=a.duration-1.2;});
    await page.waitForFunction(src=>new URL(document.getElementById('site-soundtrack').currentSrc).pathname===src,SECOND,{timeout:20000});
    await playing(page);
    const second=await nowPlaying(page);
    assert.equal(second.title,'Bring Me the Roses Now');
    assert.equal(second.number,'2 من 18');
    assert.ok(Math.abs(second.duration-226.4)<0.6,'Bring Me the Roses Now length '+second.duration);
    if(artifacts)await page.screenshot({path:path.join(artifacts,'second-song-ar-390.png')});
  }));

  await t.test('1280px English: the soundtrack respects the remembered track on explicit play',()=>visit({viewport:{width:1280,height:900},lang:'en',seed:{raven_music_track_v2:'assets/audio/raven/07.mp3'}},async page=>{
    assert.equal((await nowPlaying(page)).number,'Track 12 of 18','the remembered file is selected before entering');
    assert.equal(await page.locator('#archive-entry-gate').count(),0);
    assert.equal(await page.locator('#site-soundtrack').evaluate(a=>a.paused),true);
    await page.locator('#music-toggle').click();
    await playing(page);
    const now=await nowPlaying(page);
    assert.ok(now.src.endsWith('/07.mp3'));
    assert.equal(now.number,'Track 12 of 18');
    assert.equal(await page.evaluate(()=>localStorage.getItem('raven_music_track_v2')),'assets/audio/raven/07.mp3');
    if(artifacts)await page.screenshot({path:path.join(artifacts,'opening-song-en-1280.png')});
  }));

  await t.test('a position saved by the old player still names the same song, without the gate',()=>visit({viewport:{width:390,height:844},seen:true,seed:{raven_music_track_v1:'4'}},async page=>{
    const before=await nowPlaying(page);
    assert.equal(before.number,'10 من 18');
    assert.equal(before.picker,'9');
    await page.locator('#music-toggle').click();
    await playing(page);
    assert.equal((await nowPlaying(page)).src,'/assets/audio/raven/05.mp3');
  }));
});

// CHROMIUM_PATH=/usr/bin/chromium node --test tests/short-cases.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {expect}=require('playwright/test');
const {visit,home}=require('./support/local-pages.cjs');
const gallery='#home-shelf [data-group="tales"]';
const key=id=>'raven_progress_tale-'+id;
const saved=(p,id)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key(id));
const allOrders=[[0,1,2],[2,0,1],[0,2,1],[2,1,0],[1,2,0],[1,0,2]];
const press=(f,button)=>f.locator(button).press('Enter');
const tap=(f,button)=>f.locator(button).tap();
const opened=(f,n)=>expect(f.locator('.exhibit.opened')).toHaveCount(n);

function init() {
  window.awards=[];
  document.addEventListener('raven:trophy',event=>window.awards.push(event.detail.id));
}

async function examine(f,activate=tap) {
  await expect(f.locator('#do-connect')).toBeDisabled();
  for(let i=0;i<3;i++) {
    await activate(f,'#open-'+i);
    await opened(f,i+1);
  }
  await activate(f,'#do-connect');
  await expect(f.locator('#board')).toHaveAttribute('data-step','2');
}

// Drive the visible controls without carrying a private answer sheet. Board
// logic is also exhaustively checked in short-cases-rules.mjs.
async function solve(f,b,activate=tap) {
  const options=b.kind==='pair'?[[0,2],[1,2],[0,1]]:allOrders;
  const order=options.find(p=>b.kind==='pair'?p.every(i=>!b.evidence[i].revisit):p.every((id,i)=>id===i));
  for(const id of order)await activate(f,'#pick-'+id);
  await activate(f,'#do-check');
  await expect(f.locator('#board')).toHaveAttribute('data-step','3');
  await expect(f.locator('#step-title')).toHaveText(b.question);
  const correct='#judge-'+b.paths.findIndex(p=>p.ending);
  const position=await f.locator(correct).evaluate(btn=>Array.from(btn.parentElement.children).indexOf(btn));
  await activate(f,correct);
  await expect(f.locator('.conclusion')).toHaveText(b.paths.find(p=>p.ending).ending);
  return position;
}

test('real hall, search, deep link, reload, Back and Forward keep the player and library filter',async t=>{
  const {page,frame}=await visit(t,'?lang=ar#home-arcade',390);
  await expect(frame.locator('#explore [data-night-route="./short-cases/"]')).toHaveAttribute('href','/abdulrhman/raven/short-cases/?lang=ar');
  await frame.locator('[data-choice="tales"]').tap();
  await expect(frame.locator(gallery)).toHaveCount(30);
  assert.equal(await frame.locator(gallery).evaluateAll(links=>new Set(links.map(l=>l.href)).size),30);
  await frame.locator('#home-query').fill('البئر');
  await expect(frame.locator(gallery)).toHaveCount(1);
  const music=await page.locator('#site-soundtrack').elementHandle();
  await frame.locator(gallery).tap();
  await expect(frame.locator('#open-0')).toBeVisible();
  await expect(page).toHaveURL(home+'short-cases/?story=07&lang=ar');
  await tap(frame,'#open-0');
  await page.goBack();
  await expect(frame.locator('#home-filter')).toHaveValue('tales');
  await expect(frame.locator('#home-query')).toHaveValue('البئر');
  await expect(frame.locator(gallery)).toHaveCount(1);
  await page.goForward();
  await opened(frame,1);
  assert.ok(await music.evaluate(e=>e===document.getElementById('site-soundtrack')));
  await page.reload();
  await opened(frame,1);
  await expect(frame.locator('#site-content')).toHaveCount(0);
  await tap(frame,'#all-tales');
  await expect(frame.locator('#featured')).toContainText('كمّل');
  await expect(page).toHaveTitle('ألغاز الحكايات · RAVEN',{timeout:1200});
  await tap(frame,'#featured');
  await opened(frame,1);
});

test('the 30 stories reach their original endings inside one persistent shell and issue 30 unique trophies', {timeout:210000}, async t=>{
  const {page,frame, outside}=await visit(t,'short-cases/?lang=ar',390,init);
  const {tales}=await import('../raven/short-cases/catalog.js');
  const {boards}=await import('../raven/short-cases/boards.js');
  const handles=frame.locator('[data-story]');
  const placements=[0,0,0];
  await expect(handles).toHaveCount(30);
  // The nightly recommendation rotates, so start the complete run at the first card.
  await tap(frame,'#tale-01');
  for(const [index,tale] of tales.entries()) {
    const b=boards[tale.id];
    await expect(frame.locator('.case-text h1')).toHaveText(tale.ar);
    await expect(frame.locator('.case-text .kicker+p, .case-text h1+p')).toHaveText(tale.hook);
    await expect(frame.locator('.case-art img')).toBeVisible();
    await frame.locator('.case-art img').evaluate(img=>img.decode());
    await expect(frame.locator('.exhibit strong')).toHaveText(b.evidence.map(e=>e.label));
    await examine(frame);
    if (index%2) await tap(frame,'#do-hint');
    placements[await solve(frame,b)]++;
    await expect.poll(()=>frame.locator('body').evaluate(()=>window.awards.length)).toBe(index+1);
    const check = await saved(page,tale.id);
    assert.equal(check.solved,true);
    assert.equal(check.hintsUsed,index%2);
    assert.equal(check.chapter,4);
    const recap=frame.locator('#recap');
    await expect(recap.locator('p')).toBeHidden();
    await tap(frame,'#recap summary');
    await expect(recap.locator('p')).toHaveText(b.paths.find(p=>p.ending).label);
    await expect(recap.locator('.rejected')).toHaveCount(0);
    if (b.kind==='order') await expect(recap.locator('li')).toHaveText(b.sequence);
    else if (b.kind==='match') await expect(recap.locator('dt')).toHaveText(b.evidence.map(e=>e.label+' · '+e.role));
    else {
      await expect(recap.locator('dl').first().locator('dt')).toHaveText(check.picks.map(i=>b.evidence[i].label));
      await expect(recap.locator('dl').last().locator('dd')).toHaveText(b.evidence.find(e=>e.revisit).revisit);
    }
    assert.ok(await frame.locator('html').evaluate(n=>n.scrollWidth<=innerWidth));
    await tap(frame,'#next-story');
  }
  await expect(frame.locator('.achievements')).toBeVisible();
  assert.equal(await page.evaluate(()=>localStorage.getItem('raven_points')),'1725');
  const earned=await frame.locator('body').evaluate(()=>window.awards);
  assert.deepEqual(earned,tales.map(t=>'tale-'+t.id));
  assert.deepEqual(placements,[10,10,10]);
  await expect(frame.locator('.earned')).toHaveCount(3);
  assert.deepEqual(outside,[]);
});

test('keyboard, wrong links, wrong interpretation, hints, alias, badges and local-only guide without score farming',async t=>{
  const {page,frame,outside}=await visit(t,'short-cases/?story=01',1280,init);
  const {boards}=await import('../raven/short-cases/boards.js');
  const b=boards['01'];
  await press(frame,'[data-investigator-edit]');
  await frame.locator('[data-investigator-input]').fill('زائر');
  await press(frame,'[data-investigator-apply]');
  await expect(frame.locator('[data-investigator-name]')).toHaveText('زائر');
  await page.locator('#rai-launch').click();
  await expect(page.locator('#rai-game')).toHaveValue('tales');
  await expect(page.locator('#rai-local')).toBeChecked();
  const generic=await page.evaluate(()=>RAVEN_AI.ask('كيف ألعب؟'));
  assert.ok(generic.includes('الأدلة'));
  assert.match(await page.evaluate(()=>RAVEN_AI.ask('عطني الحل')),/بيحرق/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#rai-panel')).toBeHidden();
  await examine(frame,press);
  const decoy=b.evidence.findIndex(e=>e.revisit);
  for(const j of [decoy,(decoy+1)%3]) await press(frame,'#pick-'+j);
  await press(frame,'#do-check');
  await expect(frame.locator('#feedback')).toHaveText(b.evidence[decoy].revisit);
  await press(frame,'#do-clear');
  for(let i=0;i<3;i++) await press(frame,'#do-hint');
  await expect(frame.locator('#hints li')).toHaveText(b.hints);
  await expect(frame.locator('#do-hint')).toHaveCount(0);
  await expect(frame.locator('#hints')).toBeFocused({timeout:1200});
  await page.reload();
  await expect(frame.locator('#hints li')).toHaveCount(3);
  await expect(frame.locator('[data-investigator-name]')).toHaveText('زائر');
  await expect(frame.locator('#score')).toContainText('٠');
  for(const [i,e] of b.evidence.entries()) if(!e.revisit) await press(frame,'#pick-'+i);
  await press(frame,'#do-check');
  for(const [i,p] of b.paths.entries()) if(p.retry) {
    await press(frame,'#judge-'+i);
    await expect(frame.locator('#feedback')).toHaveText(p.retry);
  }
  await expect(frame.locator('.conclusion,.rvn-trophy-toast')).toHaveCount(0);
  await press(frame,'#judge-'+b.paths.findIndex(p=>p.ending));
  await expect(frame.locator('.rvn-trophy-toast')).toBeVisible();
  await expect(frame.locator('#score')).toContainText('٥٥');
  assert.equal(await frame.locator('body').evaluate(()=>awards.length),1);
  const first=await saved(page,'01');
  await press(frame,'#recap summary');
  await expect(frame.locator('#recap .rejected dt')).toHaveText(b.paths.filter(p=>p.retry).map(p=>p.label));
  await page.reload();
  await press(frame,'#recap summary');
  await expect(frame.locator('#recap .rejected dd')).toHaveText(b.paths.filter(p=>p.retry).map(p=>p.retry));
  assert.deepEqual(await saved(page,'01'),first);
  await press(frame,'#do-replay');
  await examine(frame,press);await solve(frame,b,press);
  assert.deepEqual(await saved(page,'01'),first);
  assert.equal(await page.evaluate(()=>localStorage.getItem('raven_points')),'55');
  assert.equal(await frame.locator('body').evaluate(()=>awards.length),0); // Reload and practice give no second award.
  assert.deepEqual(outside,[]);
});

test('reading takes explicit confirmation, remains scoreless, and never unlocks a win on replay',async t=>{
  const {page,frame}=await visit(t,'short-cases/?story=14',360,init);
  const {boards}=await import('../raven/short-cases/boards.js');
  await tap(frame,'#open-0');
  await tap(frame,'#do-confirm');
  await expect(frame.locator('dialog[open]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(frame.locator('#do-confirm')).toBeFocused();
  assert.equal((await saved(page,'14')).chapter,1);
  await tap(frame,'#do-confirm');
  await tap(frame,'#read-ending');
  await expect(frame.locator('.ending')).toContainText('قراءة فقط');
  await expect(frame.locator('#recap')).toHaveCount(0);
  await expect(frame.locator('.rvn-trophy-toast')).toHaveCount(0);
  await page.reload();
  await expect(frame.locator('.ending')).toContainText('قراءة فقط');
  await expect(frame.locator('#recap')).toHaveCount(0);
  await tap(frame,'#do-replay');
  await examine(frame);await solve(frame,boards['14']);
  assert.equal((await saved(page,'14')).solved,false);
  assert.equal(await frame.locator('body').evaluate(()=>awards.length),0);
  await expect(frame.locator('#score')).toContainText('٠');
  await tap(frame,'#badges');
  await expect(frame.locator('.badge.earned')).toHaveCount(0);
});

test('share only passes the public story id; copy fallback works and cancellation sends nothing',async t=>{
  const {frame}=await visit(t,'short-cases/?story=05&session=fake#note',390,()=>{
    window.previews=[];
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>previews.push(text)}});
    Object.defineProperty(navigator,'share',{configurable:true,value:async data=>previews.push(data)});
  });
  await tap(frame,'#do-share');
  const previews=()=>frame.locator('body').evaluate(()=>window.previews);
  const url='https://iid7oom21.github.io/abdulrhman/raven/short-cases/?story=05';
  assert.deepEqual(await previews(),[{title:'سوق البلد · RAVEN',url}]);
  await frame.locator('body').evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,
    value:async()=>{throw new DOMException('cancel','AbortError')}}));
  await tap(frame,'#do-share');
  assert.equal((await previews()).length,1);
  await frame.locator('body').evaluate(()=>delete navigator.share);
  await tap(frame,'#do-share');
  assert.equal((await previews())[1],url);
  await expect(frame.locator('#share-status')).toContainText('نسخت');
});

test('restricted storage and corrupt records get a warning, while current play and earlier data survive',async t=>{
  for(const mode of ['corrupt','blocked','quota']) {
    const {page,frame}=await visit(t,'short-cases/?story=03&test='+mode,390,()=>{
      const mode=new URL(location.href).searchParams.get('test');
      if (mode==='corrupt') localStorage.setItem('raven_progress_tale-03','{');
      else if (mode==='blocked') Object.defineProperty(window,'localStorage',{get(){throw new DOMException('denied','SecurityError')}});
      else if (mode==='quota') {
        const original=Storage.prototype.setItem;
        Storage.prototype.setItem=function(k,v) {
          if(k.startsWith('raven_progress_tale-'))throw new DOMException('full','QuotaExceededError');
          return original.call(this,k,v);
        };
      }
    });
    const {boards}=await import('../raven/short-cases/boards.js');
    await examine(frame);
    await expect(frame.locator('#storage-warning')).toBeVisible();
    await expect(frame.locator('.storage-caption')).toContainText('مؤقّت',{timeout:1200});
    await solve(frame,boards['03']);
    if(mode==='corrupt')assert.equal(await page.evaluate(()=>localStorage.getItem('raven_progress_tale-03')),'{');
  }
});

test('two tabs share progress; stale input cannot reopen a solved case or earn another trophy',async t=>{
  const {ctx,page,frame}=await visit(t,'short-cases/?story=02',390,init);
  const other=await ctx.newPage();
  await other.goto(home+'short-cases/?story=02');
  const second=other.frameLocator('#site-content');
  await opened(second,0);
  await tap(frame,'#open-0');
  await opened(second,1);
  await tap(second,'#open-1');
  await opened(frame,2);
  await tap(frame,'#open-2');await tap(frame,'#do-connect');
  await expect(second.locator('#board')).toHaveAttribute('data-step','2');
  const {boards}=await import('../raven/short-cases/boards.js');
  for(let i=0;i<3;i++)await tap(frame,'#pick-'+i);
  await tap(frame,'#do-check');
  const decision='#judge-'+boards['02'].paths.findIndex(p=>p.ending);
  await expect(second.locator(decision)).toBeVisible();
  await Promise.all([frame,second].map(f=>f.locator('#board').evaluate((b,id)=>b.querySelector(id)?.click(),decision)));
  for (const f of [frame,second]) await expect(f.locator('.ending')).toBeVisible();
  await expect.poll(async()=>{
    const totals=await Promise.all([frame,second].map(f=>f.locator('body').evaluate(()=>awards.length)));
    return totals[0]+totals[1];
  }).toBe(1);
  assert.equal(await page.evaluate(()=>localStorage.getItem('raven_points')),'60');
});

test('standalone document, invalid stories, search, touch layout and the local alias',async t=>{
  const {page}=await visit(t,'short-cases/content.html?story=bad&lang=en',320);
  await expect(page.locator('#story-list a')).toHaveCount(30);
  await expect(page.locator('main .warning')).toContainText('not found');
  await expect(page.locator('html')).toHaveAttribute('dir','ltr');
  await page.locator('#search').fill('غرفة ١٣');
  await expect(page.locator('#story-list a')).toHaveCount(1);
  await tap(page,'#tale-19');
  const frame=page.frameLocator('#site-content');
  await expect(frame.locator('html')).toHaveAttribute('dir','ltr');
  await expect(frame.locator('.play')).toHaveAttribute('lang','ar');
  await expect(frame.locator('.translation')).toContainText('Arabic');
  await expect(frame.locator('#site-content')).toHaveCount(0);
  await expect(page.locator('#raven-ai-root')).toHaveCount(1);
  await expect(frame.locator('#raven-ai-root')).toHaveCount(0);
  for (const [width,height] of [[320,640],[390,844],[844,390],[768,1024],[1366,768]]) {
    await page.setViewportSize({width,height});
    await expect.poll(()=>frame.locator('html').evaluate(n=>n.scrollWidth<=innerWidth)).toBe(true);
    assert.ok(await frame.locator('button:visible').evaluateAll(btn=>btn.every(b=>b.getBoundingClientRect().height>=44)));
    await expect.poll(async()=>{
      const ai=await page.locator('#rai-launch').boundingBox(), guide=await page.locator('.rvw-launcher').boundingBox();
      const game=await page.locator('#site-content').boundingBox();
      return ai && guide && game && (ai.x+ai.width<=guide.x) && (ai.y+ai.height<=game.y+1);
    }).toBe(true);
  }
});

test('a first solve emits a real Web Audio signal only with trophy sound enabled and player unmuted',async t=>{
  const {page,frame}=await visit(t,'short-cases/?story=01',1280,()=>{
    // Observe a copy of the output sent to the real destination in this frame.
    const connect=AudioNode.prototype.connect;
    window.chimes=[];
    AudioNode.prototype.connect=function(destination,...args) {
      const result=connect.call(this,destination,...args);
      if (destination===this.context.destination) {
        const analyser=this.context.createAnalyser();
        connect.call(this,analyser);
        const record={peak:0};
        window.chimes.push(record);
        const samples=new Float32Array(analyser.fftSize);
        const start=performance.now();
        function capture() {
          analyser.getFloatTimeDomainData(samples);
          for(const n of samples) record.peak=Math.max(record.peak,Math.abs(n));
          if(performance.now()-start<1400) requestAnimationFrame(capture);
          else analyser.disconnect();
        }
        capture();
      }
      return result;
    };
  });
  const {boards}=await import('../raven/short-cases/boards.js');
  const finish=async id=>{
    await examine(frame,press);
    await solve(frame,boards[id],press);
    await expect(frame.locator('.rvn-trophy-toast')).toBeVisible();
  };
  const readSignal=()=>frame.locator('body').evaluate(()=>window.chimes.map(c=>c.peak));
  await finish('01');
  assert.deepEqual(await readSignal(),[]);
  const toggle=page.locator('#music-settings-label');
  await toggle.click();
  await page.locator('#trophy-notifications').check();
  await toggle.click();
  await press(frame,'#next-story');
  await finish('02');
  await expect.poll(async()=>(await readSignal())[0] || 0).toBeGreaterThan(0.0001);
  await toggle.click();
  await page.locator('#music-mute').click();
  await expect(page.locator('#music-mute')).toHaveAttribute('aria-pressed','true');
  await toggle.click();
  await press(frame,'#next-story');
  await finish('03');
  assert.equal((await readSignal()).length,1);
});

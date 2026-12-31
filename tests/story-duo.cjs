// Both players use the real page through the persistent player. All invites
// are intercepted locally; no personal info, real messages or remote traffic.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {expect}=require('playwright/test');
const {visit,home}=require('./support/local-pages.cjs');

function hook() {
  window.outbox=[];window.grants=[];
  Object.defineProperty(navigator,'share',{configurable:true,value:async data=>outbox.push(data)});
  document.addEventListener('raven:trophy',e=>{
    window.grants.push(e.detail.id);
    if (top!==window) top.grants.push(e.detail.id);
  });
}
const press=(f,s)=>f.locator(s).press('Enter');
const tap=(f,s)=>f.locator(s).tap();
const actor=(f)=>f.locator('body');
const match=(f,i,j,act=press)=>act(f,'#link-'+i+'-'+j);
const partners=async id=>{
  const {boards}=await import('../raven/short-cases/boards.js');
  const {deals}=await import('../raven/short-cases/duo.js');
  const {a,b}=deals(id);
  return {board:boards[id],a,b};
};
async function linkAll(frame,own,other,act=press) {
  for (const [i,index] of own.entries())await match(frame,i,other.indexOf(index),act);
  await act(frame,'#do-check');
  await expect(frame.locator('#board')).toHaveAttribute('data-phase','judge');
}
const correct=b=>'#judge-'+b.paths.findIndex(p=>p.ending);
const storyProgress=p=>p.evaluate(()=>Object.entries(localStorage)
  .filter(([k])=>k.startsWith('raven_progress_tale-')||k==='raven_points'));
const sheet=async(frame,board,own,side)=>{
  await expect(frame.locator('.exchange')).toHaveAttribute('data-side',side);
  const messages=frame.locator('.exchange-row p');
  if (side==='a') await expect(messages).toHaveText(own.map(i=>board.evidence[i].label+board.evidence[i].ask));
  else await expect(messages).toHaveText(own.map(i=>board.evidence[i].note));
  const text=await frame.locator('#board').textContent();
  for (const e of board.evidence) assert.equal(text.includes(side==='a'?e.note:e.ask),false);
  await expect(frame.locator('#do-check')).toBeDisabled();
  await expect(frame.locator('.conclusion, #judge-0, #notes, #do-confirm, #recap')).toHaveCount(0);
};

test('two separate players trade an invite, fix wrong links and wrong verdicts, refresh and replay without touching solo', {timeout:60000},async t=>{
  const {page,frame,outside}=await visit(t,'short-cases/?story=07&source=ignored#ignore',390,hook);
  await tap(frame,'#open-1');
  await tap(frame,'#play-duo');
  const {board,a,b}=await partners('07');
  await sheet(frame,board,a,'a');
  const before=await storyProgress(page);
  assert.equal(before.length,1);
  await tap(frame,'#do-share');
  const sent=await actor(frame).evaluate(()=>outbox);
  assert.equal(sent.length,1);
  assert.equal(sent[0].url,home+'short-cases/?story=07&side=b');
  const guest=await visit(t,sent[0].url.slice(home.length),1280,hook);
  await sheet(guest.frame,board,b,'b');
  await press(guest.frame,'#do-share');
  assert.equal(await actor(guest.frame).evaluate(()=>outbox[0].url),home+'short-cases/?story=07&side=a');
  await page.locator('#rai-launch').tap();
  await expect(page.locator('#rai-local')).toBeChecked();
  assert.match(await page.evaluate(()=>RAVEN_AI.ask('كيف ألعب؟')),/الملاحظات/);
  assert.match(await page.evaluate(()=>RAVEN_AI.ask('تلميح ٢')),/سؤال/);
  await page.keyboard.press('Escape');
  for(const n of [0,1,2])await match(frame,n,n,tap);
  await tap(frame,'#do-check');
  await expect(frame.locator('#feedback')).toContainText('ربط');
  await expect(frame.locator('#judge-0')).toHaveCount(0);
  await tap(frame,'#do-clear');
  await match(frame,0,b.indexOf(a[0]),tap);
  await page.reload();
  await expect(frame.locator('.link-set [aria-pressed=true]')).toHaveCount(1);
  await expect(guest.frame.locator('.link-set [aria-pressed=true]')).toHaveCount(0);
  for (const n of [1,2])await match(frame,n,b.indexOf(a[n]),tap);
  await tap(frame,'#do-check');
  await expect(frame.locator('#notes .links-made dd')).toHaveText(a.map(i=>board.evidence[i].note));
  await linkAll(guest.frame,b,a);
  const miss=board.paths.findIndex(p=>p.retry);
  await tap(frame,'#judge-'+miss);
  await expect(frame.locator('#feedback')).toHaveText(board.paths[miss].retry);
  await expect(guest.frame.locator('.ruled')).toHaveCount(0);
  await page.reload();
  await expect(frame.locator('.ruled')).toHaveCount(1);
  await tap(frame,correct(board));
  await press(guest.frame,correct(board));
  for (const f of [frame,guest.frame]) {
    await expect(f.locator('.conclusion')).toHaveText(board.paths.find(p=>p.ending).ending);
    await expect(f.locator('.results')).toContainText('بدون نقاط');
    await press(f,'#recap summary');
    await expect(f.locator('#recap .links-made dd')).toHaveCount(3);
    await expect.poll(()=>actor(f).evaluate(()=>grants)).toEqual(['tales-partner']);
  }
  await expect(frame.locator('.rejected dd')).toHaveText(board.paths[miss].retry);
  await expect(guest.frame.locator('.rejected')).toHaveCount(0);
  await page.reload();
  await expect(frame.locator('.conclusion')).toBeVisible();
  await tap(frame,'#do-restart');
  await linkAll(frame,a,b,tap);
  await tap(frame,correct(board));
  await expect(frame.locator('.conclusion')).toBeVisible();
  assert.deepEqual(await storyProgress(page),before);
  assert.deepEqual(await storyProgress(guest.page),[]);
  assert.deepEqual(await actor(frame).evaluate(()=>grants),[]);
  await tap(frame,'#solo-link');
  await expect(frame.locator('#open-1')).toHaveAttribute('aria-expanded','true');
  assert.deepEqual(outside.concat(guest.outside),[]);
});

test('both roles reach the original ending of every story in sequence without any shared storage, page reload or repeat trophy', {timeout:210000},async t=>{
  const actors=await Promise.all(['a','b'].map((side,i)=>visit(t,'short-cases/?story=01&side='+side,i?1280:390,hook)));
  const {tales}=await import('../raven/short-cases/catalog.js');
  const players=await Promise.all(actors.map(d=>d.page.locator('#site-soundtrack').elementHandle()));
  for(const {id,ar} of tales) {
    const {board,a,b}=await partners(id);
    await Promise.all(actors.map(async({frame,page},n)=>{
      const own=n?b:a, other=n?a:b;
      await expect(frame.locator('.case-text h1')).toHaveText(ar);
      await sheet(frame,board,own,n?'b':'a');
      await linkAll(frame,own,other);
      await press(frame,correct(board));
      await expect(frame.locator('.conclusion')).toHaveText(board.paths.find(p=>p.ending).ending);
      await press(frame,'#recap summary');
      await expect(frame.locator('#recap .links-made dd')).toHaveText(own.map(i=>board.evidence[i].note));
      // The host stays mounted even if a particular browser replaces its child.
      await expect.poll(()=>page.evaluate(()=>grants)).toEqual(['tales-partner']);
      assert.ok(await frame.locator('html').evaluate(el=>el.scrollWidth<=innerWidth));
      assert.deepEqual(await storyProgress(page),[]);
      await press(frame,'#next-story');
    }));
  }
  for (const [n,d] of actors.entries()) {
    await expect(d.frame.locator('.conclusion')).toBeVisible();
    assert.ok(await players[n].evaluate(e=>e===document.getElementById('site-soundtrack')));
    assert.deepEqual(d.outside,[]);
  }
});

test('the nightly invite can be copied manually, cancelled, restored with history and switched between RTL and LTR layouts',async t=>{
  const {page,frame}=await visit(t,'short-cases/?lang=en',390,()=>{
    Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw new DOMException('dismissed','AbortError')}});
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('denied')}}});
  });
  const story=await frame.locator('#night-pick').getAttribute('data-night');
  await tap(frame,'#night-duo');
  await expect(page).toHaveURL(home+'short-cases/?story='+story+'&side=a&lang=en');
  await expect(frame.locator('html')).toHaveAttribute('dir','ltr');
  await expect(frame.locator('.play')).toHaveAttribute('dir','rtl');
  await expect(frame.locator('.translation')).toContainText('Arabic');
  await tap(frame,'#do-share');
  await expect(frame.locator('dialog')).toHaveCount(0);
  await actor(frame).evaluate(()=>delete navigator.share);
  await tap(frame,'#do-share');
  await expect(frame.locator('dialog[open] input')).toHaveValue(home+'short-cases/?story='+story+'&side=b');
  await page.keyboard.press('Escape');
  await expect(frame.locator('#do-share')).toBeFocused();
  await actor(frame).evaluate(()=>{navigator.clipboard.writeText=async v=>{window.linkOnly=v}});
  await press(frame,'#do-share');
  await expect(frame.locator('#share-status')).toContainText('الدور الثاني');
  assert.equal(await actor(frame).evaluate(()=>linkOnly),home+'short-cases/?story='+story+'&side=b');
  await match(frame,0,1,tap);
  await page.goBack();
  await expect(frame.locator('#night-duo')).toBeVisible();
  await page.goForward();
  await expect(frame.locator('#link-0-1')).toHaveAttribute('aria-pressed','true');
  await match(frame,1,1);
  await expect(frame.locator('#link-0-1')).toHaveAttribute('aria-pressed','false');
  await expect(frame.locator('#link-1-1')).toBeFocused();
  for(const [width,height] of [[320,640],[390,844],[844,390],[768,1024],[1366,768]]) {
    await page.setViewportSize({width,height});
    // Sample the requested size, not a stale width from the last orientation.
    // Include both dimensions in failures so a delayed resize is distinguishable
    // from content overflowing an already-resized frame.
    await expect.poll(()=>frame.locator('html').evaluate(async el=>{
      await document.fonts.ready;
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      return {viewport:innerWidth,content:el.scrollWidth};
    }),{message:'partner role at '+width+' × '+height}).toEqual({viewport:width,content:width});
    assert.equal(await frame.locator('.link-set button').evaluateAll(btn=>btn.every(b=>{
      const r=b.getBoundingClientRect(); return r.height>=44 && r.width>=44;
    })),true);
  }
  await expect(frame.locator('#site-content')).toHaveCount(0);
  await tap(frame,'#solo-link');
  await expect(frame.locator('#open-0')).toBeVisible();
  await expect(frame.locator('#score')).toBeVisible();
});

test('partner invitations stay on the same preview, clear unrelated parameters and open the opposite role',async t=>{
  const {ctx,page,frame,outside}=await visit(t,'short-cases/',390,hook);
  const preview='https://review.raven.test';
  const root=new URL(home);
  const base=preview+root.pathname+'short-cases/';
  // Serve this reserved test domain entirely from our offline Pages mount.
  await ctx.route(preview+'/**',r=>r.fallback({url:root.origin+r.request().url().slice(preview.length)}));
  await page.goto(base+'?story=03&side=a&lang=en&ref=omit#omit');
  await tap(frame,'#do-share');
  const url=await actor(frame).evaluate(()=>outbox[0].url);
  assert.equal(url,base+'?story=03&side=b');
  await page.goto(url);
  await expect(frame.locator('.exchange')).toHaveAttribute('data-side','b');
  await tap(frame,'#do-share');
  assert.equal(await actor(frame).evaluate(()=>outbox[0].url),base+'?story=03&side=a');
  assert.deepEqual(outside,[]);
});

test('invalid partner links stay on the shelf rather than accidentally exposing a finished solo story',async t=>{
  const {page,frame}=await visit(t,'short-cases/?side=a');
  for (const query of ['side=a','story=01&side=','story=01&side=c','story=01&story=02&side=b','story=01&side=a&side=b']) {
    await page.goto(home+'short-cases/?'+query);
    await expect(frame.locator('main .warning')).toContainText('رابط الدور');
    await expect(frame.locator('[data-story]')).toHaveCount(30);
    await expect(frame.locator('.play')).toHaveCount(0);
  }
  assert.deepEqual(await storyProgress(page),[]);
});

test('denied, full and unreadable tab storage do not block play or change existing records',async t=>{
  for(const mode of ['blocked','quota','unreadable']) {
    const {page,frame}=await visit(t,'short-cases/?story=04&side=b&mode='+mode,390,()=>{
      const mode=new URL(location.href).searchParams.get('mode');
      if (mode==='blocked')Object.defineProperty(window,'sessionStorage',{get(){throw new DOMException('unavailable','SecurityError')}});
      if (mode==='quota') {
        const setter=Storage.prototype.setItem;
        Storage.prototype.setItem=function(k,v){
          if(k.startsWith('raven.duo.'))throw new DOMException('quota','QuotaExceededError');
          return setter.call(this,k,v);
        };
      }
      if(mode==='unreadable')sessionStorage.setItem('raven.duo.v1.04.b','bad');
    });
    const {a,b,board}=await partners('04');
    await linkAll(frame,b,a);
    await expect(frame.locator('#save-caption[role=alert]')).toContainText('غير متاح');
    await press(frame,correct(board));
    await expect(frame.locator('.conclusion')).toHaveText(board.paths.find(p=>p.ending).ending);
    assert.deepEqual(await storyProgress(page),[]);
    if(mode==='unreadable')assert.equal(await page.evaluate(()=>sessionStorage.getItem('raven.duo.v1.04.b')),'bad');
  }
});

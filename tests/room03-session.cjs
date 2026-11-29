// Integration checks on the real engine and the browser's actual Web Locks and localStorage.
// The empty fixture page intentionally avoids a second copy of the room UI claiming the same lock.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {createServer}=require('node:http');
const {chromium,expect}=require('playwright/test');

async function site(t){
  const root=path.resolve(__dirname,'..'),prefix='/abdulrhman/';
  const server=createServer(async(req,res)=>{
    const name=new URL(req.url,'http://fixture').pathname;
    if(name===prefix+'raven/late-night/session-check.html'){
      res.writeHead(200,{'Content-Type':'text/html'});return res.end('<!doctype html><meta charset="utf-8"><title>Room session check</title>');
    }
    const file=path.resolve(root,name.slice(prefix.length));
    if(!name.startsWith(prefix)||!file.startsWith(root+path.sep))return res.writeHead(404).end();
    const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2'};
    try {const bytes=await fs.readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(bytes);}
    catch {res.writeHead(404).end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  return 'http://127.0.0.1:'+server.address().port+prefix+'raven/late-night/session-check.html';
}
async function attach(page,url,at=1800000000000){
  await page.goto(url);
  await page.evaluate(async at=>{
    const {openRoomSession,SESSION_KEY,MAX_SESSION_BYTES}=await import('./room03/session.js');
    const {initial,act,validState,remaining}=await import('./room03/rules.js');
    window.clock=at;
    window.key=SESSION_KEY;window.limit=MAX_SESSION_BYTES;
    window.initial=initial;window.act=act;window.remaining=remaining;
    window.start=mode=>act(initial(mode,clock),{type:'start',mode},clock);
    window.issue=[];
    window.openSession=()=>openRoomSession({validate:validState,settle:(s,now)=>act(s,{type:'tick'},now),now:()=>clock,onConflict:r=>issue.push(r)});
    window.store=await openSession();
  },at);
}

test('Room 03 saves and recovers the same run across tabs, expiry, denial and damaged data', {timeout:120000},async t=>{
  const url=await site(t),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  await t.test('two tabs cannot advance two copies of the timer; notes, focus and deadline survive ownership changes',async()=>{
    const ctx=await browser.newContext();try{
      const p=await ctx.newPage(),q=await ctx.newPage();await attach(p,url);
      assert.equal(await p.evaluate(()=>store.saveView({section:'notebook',focus:'room03-notes'})),false);
      assert.deepEqual(await p.evaluate(()=>{
        const s=act(start('timed'),{type:'note',text:'sound cue'},clock);
        return [store.save(s),store.saveView({section:'notebook',focus:'room03-notes',camera:'projection',quality:'low',brightness:115}),store.status,s.deadline-s.startedAt];
      }),[true,true,'saved',1800000]);
      await attach(q,url);
      assert.deepEqual(await q.evaluate(()=>[store.status,store.read().notes,store.save(start('training'))]),['conflict','sound cue',false]);
      assert.equal(await p.evaluate(()=>store.read().mode),'timed');
      await p.evaluate(()=>store.close());
      await expect.poll(()=>q.evaluate(()=>store.retry())).toBe(true);
      assert.deepEqual(await q.evaluate(()=>store.readView()),{section:'notebook',focus:'room03-notes',camera:'projection',quality:'low',brightness:115});
      const expiry=await q.evaluate(()=>{
        const before=store.read();clock=before.deadline-1000;
        const left=remaining(store.read(),clock);
        clock=before.deadline;
        const ended=store.read(),written=store.save(ended);
        return {left,base:before.deadline,expired:ended.status,recorded:ended.challengeResult,written,remaining:remaining(ended,clock)};
      });
      assert.deepEqual(expiry,{left:1000,base:1800001800000,expired:'expired',recorded:'expired',written:true,remaining:0});
      const backup=await q.evaluate(()=>store.exportFile(store.read()));
      assert.equal(backup.state.notes,'sound cue');
      assert.equal(backup.state.challengeResult,'expired');
      assert.ok(!('view' in backup));
      await q.reload();await attach(q,url);await q.evaluate(()=>{clock=1800001800001;});
      assert.equal(await q.evaluate(()=>store.read().status),'expired');
    }finally{await ctx.close();}
  });
  await t.test('quota and denied writes keep the last confirmed record, with a portable in-memory rescue',async()=>{
    for(const kind of ['QuotaExceededError','SecurityError']){
      const ctx=await browser.newContext();try{
        const p=await ctx.newPage();await attach(p,url);
        const behavior=await p.evaluate(kind=>{
          const original=start('training');store.save(original);
          const saved=localStorage.getItem(key),set=Storage.prototype.setItem;
          Storage.prototype.setItem=function(k,value){if(k===key)throw new DOMException('blocked',kind);return set.call(this,k,value);};
          const changed=act(original,{type:'note',text:'download this note'},clock);
          const ok=store.save(changed),backup=store.exportFile(store.read());
          const parsed=store.importFile(JSON.stringify(backup));
          const reported=store.status;Storage.prototype.setItem=set;
          return {ok,reported,oldRetained:localStorage.getItem(key)===saved,restoredNote:parsed.notes};
        },kind);
        assert.deepEqual(behavior,{ok:false,reported:'memory',oldRetained:true,restoredNote:'download this note'});
      }finally{await ctx.close();}
    }
  });
  await t.test('reopening after every tab was closed durably records expiry at the original deadline',async()=>{
    const ctx=await browser.newContext();try{
      const p=await ctx.newPage();await attach(p,url);
      const deadline=await p.evaluate(()=>{const s=start('timed');store.save(s);return s.deadline;});
      await p.close();const again=await ctx.newPage();await attach(again,url,deadline+120000);
      const outcome=await again.evaluate(()=>{
        const raw=JSON.parse(localStorage.getItem(key)).value.state;
        return [store.read().status,raw.status,raw.challengeResult,raw.endedAt,raw.deadline];
      });
      assert.deepEqual(outcome,['expired','expired','expired',deadline,deadline]);
    }finally{await ctx.close();}
  });
  await t.test('raw legacy engine saves are preserved; corrupt and future records require a conscious replacement',async()=>{
    const ctx=await browser.newContext();try{
      const p=await ctx.newPage();await attach(p,url);
      const old=await p.evaluate(async()=>{
        store.close();
        const s=act(start('training'),{type:'note',text:'old note'},clock);
        const raw=JSON.stringify({version:1,value:s});
        localStorage.setItem(key,raw);store=await openSession();
        return [store.read().notes,localStorage.getItem(key)===raw];
      });
      assert.deepEqual(old,['old note',true]);
      for(const damaged of ['{cut',JSON.stringify({version:9,value:{}}),' '.repeat(65537)]){
        const result=await p.evaluate(async bad=>{
          store.close();localStorage.setItem(key,bad);store=await openSession();
          const atOpen=store.status,missing=store.read()===null,blocked=!store.save(start('training'));
          const retained=localStorage.getItem(key)===bad;
          const explicit=store.save(start('training'),{replace:true});
          return [atOpen,missing,blocked,retained,explicit,store.status];
        },damaged);
        assert.deepEqual(result,['corrupt',true,true,true,true,'saved']);
      }
    }finally{await ctx.close();}
  });
  await t.test('imports are size- and schema-checked and do not write or extend a timed session',async()=>{
    const ctx=await browser.newContext();try{
      const p=await ctx.newPage();await attach(p,url);
      const results=await p.evaluate(()=>{
        const s=start('timed');store.save(s);const raw=localStorage.getItem(key),file=store.exportFile(s);
        const before=clock;clock=s.deadline+1000;
        const loaded=store.importFile(JSON.stringify(file));
        const still=localStorage.getItem(key)===raw;
        clock=before;
        const untrusted=['{', ' '.repeat(limit+1), JSON.stringify({...file,version:98}),JSON.stringify({...file,remote:'https://example.invalid'}),
          JSON.stringify({...file,state:{...s,status:'unknown'}}),
          JSON.stringify({...file,state:act(initial('timed',clock+100000),{type:'start',mode:'timed'},clock+100000)})];
        return [loaded.status,loaded.challengeResult,still,untrusted.map(text=>{try{store.importFile(text);return false;}catch{return true;}})];
      });
      assert.deepEqual(results,['expired','expired',true,[true,true,true,true,true,true]]);
    }finally{await ctx.close();}
  });
  await t.test('without Web Locks play stays in memory and cannot overwrite another writer',async()=>{
    const ctx=await browser.newContext();try{
      await ctx.addInitScript(()=>Object.defineProperty(navigator,'locks',{value:undefined}));
      const p=await ctx.newPage();await attach(p,url);
      const result=await p.evaluate(()=>[store.status,store.save(start('training')),store.read().status,localStorage.getItem(key),store.exportFile(store.read()).format]);
      assert.deepEqual(result,['memory',false,'playing',null,'raven-room03-session']);
    }finally{await ctx.close();}
  });
  await t.test('an external replacement invalidates a writer and retry reloads the new run',async()=>{
    const ctx=await browser.newContext();try{
      const p=await ctx.newPage(),q=await ctx.newPage();await attach(p,url);
      await p.evaluate(()=>store.save(start('training')));
      await q.goto(url);const revised=await p.evaluate(()=>act(start('training'),{type:'note',text:'later revision'},clock));
      await q.evaluate(({key,state})=>localStorage.setItem(key,JSON.stringify({version:1,value:state})),{key:await p.evaluate(()=>key),state:revised});
      await expect.poll(()=>p.evaluate(()=>store.status)).toBe('conflict');
      assert.equal(await p.evaluate(()=>store.save(start('training'),{replace:true})),false);
      assert.deepEqual(await p.evaluate(async()=>[await store.retry(),store.read().notes,issue.length]),[true,'later revision',1]);
    }finally{await ctx.close();}
  });
  await t.test('a restored cached page cannot write over a tab that acquired its released lock',async()=>{
    const ctx=await browser.newContext();try{
      const p=await ctx.newPage(),q=await ctx.newPage();await attach(p,url);
      await p.evaluate(()=>{store.save(start('training'));dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));});
      await attach(q,url);
      await expect.poll(()=>q.evaluate(()=>store.retry())).toBe(true);
      await p.evaluate(()=>dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
      await expect.poll(()=>p.evaluate(()=>issue.length)).toBe(1);
      assert.deepEqual(await p.evaluate(()=>[store.status,store.save(start('timed'))]),['conflict',false]);
      assert.equal(await q.evaluate(()=>store.read().mode),'training');
    }finally{await ctx.close();}
  });
  await t.test('mobile room controls download and reopen actual run JSON and recover the latest note from another tab',async()=>{
    const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'ar',reducedMotion:'reduce'});
    const page=await ctx.newPage(),other=await ctx.newPage();
    const link=new URL('ink-room03.html?lang=ar',url).href;
    const key='raven.late-night.v1.draft.ink-room03';
    const notes=page.locator('#room03-notes');
    const button=(p,id)=>p.locator('[data-r03="'+id+'"]');
    const saved=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key))?.value?.state,key);
    try{
      await page.goto(link);
      await button(page,'training').tap();
      await page.locator('button[data-room-view="projection"]').tap();
      await page.locator('.room03-view-settings summary').tap();
      await page.locator('select[data-room-quality]').selectOption('low');
      await page.locator('input[data-room-brightness]').press('End');
      await button(page,'notebook').tap();
      await notes.fill('وقت عرضي الأول');
      await button(page,'save-notes').tap();
      await expect(page.locator('#room03-storage')).toContainText('حُفظت');
      await page.reload();
      await expect(notes).toHaveValue('وقت عرضي الأول');
      await expect(page.locator('button[data-room-view="projection"]')).toHaveAttribute('aria-pressed','true');
      await expect(page.locator('select[data-room-quality]')).toHaveValue('low');
      await expect(page.locator('input[data-room-brightness]')).toHaveValue('140');
      await expect(button(page,'retry-load')).toHaveCount(0);
      if(process.env.ROOM03_SESSION_SHOT){
        await notes.scrollIntoViewIfNeeded();
        await page.screenshot({path:process.env.ROOM03_SESSION_SHOT});
      }
      await page.locator('#room03-files summary').tap();
      const downloading=page.waitForEvent('download');
      await button(page,'export').tap();
      const download=await downloading;
      assert.equal(download.suggestedFilename(),'raven-room03.json');
      const buffer=await fs.readFile(await download.path());
      const file=JSON.parse(buffer);
      assert.equal(file.format,'raven-room03-session');
      assert.equal(file.state.notes,'وقت عرضي الأول');
      await notes.fill('آخر مسودة مؤكدة');
      await button(page,'save-notes').tap();
      await button(page,'import').setInputFiles({name:'room03.json',mimeType:'application/json',buffer});
      await expect(button(page,'confirm-import')).toBeVisible();
      assert.equal((await saved(page)).notes,'آخر مسودة مؤكدة');
      await button(page,'confirm-import').tap();
      assert.equal((await saved(page)).notes,'وقت عرضي الأول');
      await other.goto(link.replace('lang=ar','lang=en'));
      await expect(other.locator('[data-room-status]')).toHaveAttribute('data-room-status','recovery');
      await expect(button(other,'training')).toHaveCount(0);
      await page.close();
      await button(other,'retry-save').tap();
      await expect(other.locator('[data-room-status]')).toHaveAttribute('data-room-status','playing');
      await button(other,'notebook').tap();
      await expect(other.locator('#room03-notes')).toHaveValue('وقت عرضي الأول');
      await other.evaluate(key=>{
        const write=Storage.prototype.setItem;
        Storage.prototype.setItem=function(k,v){
          if(k===key)throw new DOMException('full','QuotaExceededError');
          return write.call(this,k,v);
        };
      },key);
      await other.locator('#room03-notes').fill('A temporary note');
      await expect(other.locator('#room03-storage')).toContainText('could not be confirmed');
      assert.equal((await saved(other)).notes,'وقت عرضي الأول');
    }finally{await ctx.close();}
  });
});

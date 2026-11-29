const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');

const root = path.resolve(__dirname,'..');
const key = 'raven_deleted_name_player_feedback_v1';
const ar = ['أين توقفت؟','ما أفضل لحظة؟','ما الشيء غير الواضح؟'];
const en = ['Where did you stop?','What was the best moment?','What was unclear?'];
const replies = ['عند مقارنة السطرين.','تبديل لغة القراءة.','<b>plain text</b> & <script>window.feedbackRan=true</script>'];
const ids = ['stop','moment','unclear'];

test('optional player feedback is private, editable, downloadable plain text',async t => {
  const server=http.createServer((req,res) => {
    let p=new URL(req.url,'http://local').pathname;
    if (!p.startsWith('/abdulrhman/') || !['GET','HEAD'].includes(req.method)) {res.writeHead(404);return res.end();}
    p=p.slice('/abdulrhman'.length);if (p.endsWith('/')) p+='index.html';
    const target=path.resolve(root,'.'+p);
    if (!target.startsWith(root+path.sep) || p.split('/').some(part=>part.startsWith('.')) || !fs.existsSync(target) || !fs.statSync(target).isFile()) {res.writeHead(404);return res.end();}
    const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
    res.writeHead(200,{'content-type':types[path.extname(target)] || 'application/octet-stream'});fs.createReadStream(target).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>{server.closeAllConnections();server.close(resolve);}));
  const base='http://127.0.0.1:'+server.address().port+'/abdulrhman/raven/deleted-name/';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox']});
  t.after(()=>browser.close());
  async function open(page,file='content.html?lang=ar') {
    await page.goto(base+file,{waitUntil:'domcontentloaded'});
    const panel=page.locator('#player-feedback');
    await panel.locator('summary').click();
    await panel.locator('textarea').last().waitFor();
    return panel;
  }
  async function exportAnswers(page,panel,locale) {
    const pending=page.waitForEvent('download');
    await panel.locator('#player-feedback-download').click();const file=await pending;
    assert.equal(file.suggestedFilename(),'raven-player-feedback-'+locale+'.txt');
    return fs.readFileSync(await file.path(),'utf8');
  }
  await t.test('Arabic and English share an opt-in draft across case pages; actual file contains answers only',async()=>{
    const ctx=await browser.newContext({viewport:{width:320,height:740},hasTouch:true,acceptDownloads:true});
    const requests=[];
    ctx.on('request',req=>requests.push([req.url(),req.method(),req.postData()]));
    try {
      const page=await ctx.newPage(),panel=await open(page);
      assert.deepEqual(await panel.locator('label').allTextContents(),ar);
      assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);
      for (let i=0;i<ids.length;i++) await panel.locator('#player-feedback-'+ids[i]).fill(replies[i]);
      assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null,'typing alone does not persist or send');
      await panel.locator('#player-feedback-save').click();
      assert.match(await panel.locator('[role=status]').innerText(),/تأكد حفظ/);
      assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),{version:1,answers:replies});
      const file=await exportAnswers(page,panel,'ar');
      assert.equal(file,['رأيك في التجربة',...ar.map((q,i)=>q+'\n'+replies[i])].join('\n\n')+'\n');
      assert.equal(await page.evaluate(()=>window.feedbackRan),undefined);
      assert.equal(await panel.locator('script,b,img').count(),0);
      await page.reload();
      if (await panel.getAttribute('open')===null) await panel.locator('summary').click();
      await panel.locator('textarea').first().waitFor();
      assert.equal(await panel.locator('textarea').first().inputValue(),replies[0]);
      await open(page,'play/content.html?lang=en');
      assert.deepEqual(await panel.locator('label').allTextContents(),en);
      assert.deepEqual(await panel.locator('textarea').evaluateAll(areas=>areas.map(n=>n.value)),replies);
      await panel.locator('textarea').first().fill('An edited answer.');
      await page.locator('#language-ar').click();
      assert.deepEqual(await panel.locator('label').allTextContents(),ar);
      assert.equal(await panel.locator('textarea').first().inputValue(),'An edited answer.');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
      await panel.locator('#player-feedback-save').click();
      assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).answers[0],key),'An edited answer.');
      assert.equal(requests.some(([url,method,body])=>method!=='GET' || (body && replies.some(r=>body.includes(r))) || url.includes('feedbackRan')),false);
    } finally {await ctx.close();}
  });
  await t.test('closed panel and live response remain usable when storage is denied or silently drops a write',async()=>{
    for (const fail of ['denied','quota','dropped']) {
      const ctx=await browser.newContext({acceptDownloads:true});
      await ctx.addInitScript(({key,fail})=>{
        const get=Storage.prototype.getItem, set=Storage.prototype.setItem;
        Storage.prototype.getItem=function(k){
          if(k===key && fail==='denied') throw new DOMException('blocked','SecurityError');
          return get.call(this,k);
        };
        Storage.prototype.setItem=function(k,v){
          if(k===key && fail==='quota') throw new DOMException('full','QuotaExceededError');
          if(k===key && fail==='dropped')return;
          return set.call(this,k,v);
        };
      },{key,fail});
      try {
        const page=await ctx.newPage(),panel=await open(page,'play/content.html?lang=en');
        await panel.locator('textarea').nth(1).fill('Keep this when storage fails.');
        await panel.locator('#player-feedback-save').click();
        assert.match(await panel.locator('[role=status]').innerText(),/could not confirm/);
        assert.match(await exportAnswers(page,panel,'en'),/Keep this when storage fails\./);
      } finally {await ctx.close();}
    }
  });
  await t.test('damaged drafts wait for an explicit replacement and conflicting tabs preserve both versions',async()=>{
    const ctx=await browser.newContext({acceptDownloads:true});
    try {
      const first=await ctx.newPage();
      await first.goto(base+'play/content.html?lang=en');
      await first.evaluate(k=>{localStorage.setItem(k,'{broken');localStorage.setItem('fictional-unrelated-case','untouched');},key);
      const panel=await open(first,'play/content.html?lang=en');
      assert.match(await panel.locator('[role=status]').innerText(),/could not be read/);
      assert.equal(await first.evaluate(k=>localStorage.getItem(k),key),'{broken');
      await panel.locator('textarea').first().fill('One');await panel.locator('#player-feedback-save').click();
      const second=await ctx.newPage(),other=await open(second,'play/content.html?lang=en');
      await other.locator('textarea').first().fill('Two');await other.locator('#player-feedback-save').click();
      await panel.locator('textarea').first().fill('My other reading');await panel.locator('#player-feedback-save').click();
      assert.match(await panel.locator('[role=status]').innerText(),/Another tab/);
      assert.match(await exportAnswers(first,panel,'en'),/My other reading/);
      await panel.locator('#player-feedback-reload').click();
      assert.equal(await panel.locator('textarea').first().inputValue(),'Two');
      assert.equal(await first.evaluate(()=>localStorage.getItem('fictional-unrelated-case')),'untouched');
    } finally {await ctx.close();}
  });
  await t.test('native share is explicitly invoked, uses only the text, and handles cancellation',async()=>{
    const ctx=await browser.newContext({viewport:{width:390,height:844}});
    await ctx.addInitScript(()=>{
      window.sharedFixture=[];
      Object.defineProperty(navigator,'canShare',{configurable:true,value:() => true});
      Object.defineProperty(navigator,'share',{configurable:true,value:async payload=>{
        window.sharedFixture.push(payload);throw new DOMException('cancelled','AbortError');
      }});
    });
    try {
      const page=await ctx.newPage(),panel=await open(page);
      if (!(await panel.locator('#player-feedback-share').count())) throw new Error('Native-share fixture was not shown in this top-level secure context');
      await panel.locator('textarea').first().fill('توقفت عند الورقة.');
      await panel.locator('textarea').nth(1).fill('فتح الملاحظة بجانب المصدر.');
      await panel.locator('textarea').nth(2).fill('كيف أرجع إلى السطر الذي قرأته؟');
      assert.deepEqual(await page.evaluate(()=>window.sharedFixture),[]);
      await panel.locator('#player-feedback-share').click();
      assert.equal(await panel.locator('[role=status]').innerText(),'أُلغيت المشاركة.');
      const shared=await page.evaluate(()=>window.sharedFixture);
      assert.equal(shared.length,1);assert.deepEqual(Object.keys(shared[0]).sort(),['text','title']);
      assert.match(shared[0].text,/توقفت عند الورقة/);
      if (process.env.RAVEN_FEEDBACK_EVIDENCE) {
        const actualFile=await exportAnswers(page,panel,'ar');
        fs.writeFileSync(path.join(process.env.RAVEN_FEEDBACK_EVIDENCE,'downloaded-ar.txt'),actualFile);
        await panel.locator('summary').scrollIntoViewIfNeeded();
        await panel.screenshot({path:path.join(process.env.RAVEN_FEEDBACK_EVIDENCE,'player-panel-ar-390.png')});
      }
    } finally {await ctx.close();}
  });
});

// CHROMIUM_PATH=/usr/bin/chromium node --test tests/second-cutroom.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFile,stat}=require('node:fs/promises');
const path=require('node:path');
const {chromium,expect}=require('playwright/test');

const repo=path.resolve(__dirname,'..');
const origin='http://127.0.0.1/abdulrhman/';
const base=origin+'raven/dispatch/';
function local(href){
  const part=new URL(href).pathname.slice(new URL(origin).pathname.length);
  const file=path.resolve(repo,part,part.endsWith('/')?'index.html':'');
  assert.ok(file.startsWith(repo+path.sep));
  return file;
}

test('cutting room on Pages: real media, local editing and production downloads',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:360,height:800},hasTouch:true,isMobile:true});
  page.setDefaultTimeout(9000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const href=route.request().url();
    return href.startsWith(origin)?route.fulfill({path:local(href)}):route.abort();
  });
  const desk=page.frameLocator('#site-content');
  const room=desk.locator('.wave-cutroom');
  const button=name=>room.getByRole('button',{name,exact:true});
  async function visit(id){
    await page.goto(base+'#entry-'+id);
    await expect(desk.locator('.wave-bar bdi')).toContainText(String(id));
    await expect(room.locator('.cr-status')).toBeAttached();
  }
  async function download(control){
    const [dl]=await Promise.all([page.waitForEvent('download'),control.click()]);
    return readFile(await dl.path());
  }
  await t.test('all twenty phone layouts and linked assets',async()=>{
    for(let id=161;id<=180;id++){
      await visit(id);
      assert.ok(await room.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+id);
      for(const href of await room.locator('a[download]').evaluateAll(nodes=>nodes.map(node=>node.href))){
        assert.ok((await stat(local(href))).size>50,href);
      }
      const clip=room.locator('video[controls]').first();
      if(await clip.count()){
        await clip.evaluate(v=>v.play());
        const meta=await clip.evaluate(v=>{v.pause();return [v.videoWidth,v.videoHeight,v.duration];});
        assert.ok(meta[0]&&meta[1]&&meta[2]>0,'unplayable '+id);
        const durations={161:60,162:15,168:12,169:15,179:21};
        if(durations[id])assert.equal(Math.round(meta[2]),durations[id]);
      }
    }
  });
  await t.test('guest consent, local trial records and reference sheet',async()=>{
    await button('نزّل بطاقة الضيف').click();
    await expect(room.locator('.cr-status')).toContainText('الإذن');
    await room.locator('textarea').nth(1).fill('ضيف تجريبي');
    await room.locator('textarea').nth(2).fill('أغلق النافذة قبل القطع.');
    await room.locator('[type=checkbox]').check();
    const card=await download(button('نزّل بطاقة الضيف'));
    assert.equal(card.toString('ascii',1,4),'PNG');
    await visit(174);
    await button('نزّل السجل المكتمل').click();
    await expect(room.locator('.cr-status')).toContainText('أكمل');
    await visit(163);
    await room.locator('textarea').first().fill('معطف من الصوف');
    assert.match((await download(button('نزّل بطاقة الشخصية'))).toString(),/معطف من الصوف/);
  });
  await t.test('aspect crop, local timeline, audio challenge',async()=>{
    await visit(176);
    await button('9:16').tap();
    await room.locator('video').evaluate(v=>v.play());
    const crop=await download(button('احفظ الإطار بلا خطوط'));
    assert.deepEqual([crop.readUInt32BE(16),crop.readUInt32BE(20)],[540,960]);
    await visit(172);
    await button('بدّل مع التالية').first().click();
    const edl=await download(button('نزّل EDL'));
    assert.match(edl.toString(),/001\s+ARCHIVE.*00:00:05:00\s+00:00:10:00/);
    await button('عاين المونتاج').tap();
    await expect(room.locator('output')).toContainText('00:01');
    await button('إيقاف').tap();
    await visit(178);
    await expect(button('سجّل نسخة محلية')).toBeDisabled();
    await room.locator('input[type=file]').setInputFiles(path.join(repo,'raven/dispatch/cutroom/media/172.mp3'));
    await expect(button('سجّل نسخة محلية')).toBeEnabled();
    await button('سجّل نسخة محلية').tap();
    await expect(room.locator('output')).toContainText('00:01');
    await button('إيقاف').tap();
  });
  assert.deepEqual(errors,[]);
});

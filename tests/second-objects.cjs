// CHROMIUM_PATH=/usr/bin/chromium node --test tests/second-objects.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const path=require('node:path');
const {chromium,expect}=require('playwright/test');

const repo=path.resolve(__dirname,'..');
const publicDesk='https://iid7oom21.github.io/abdulrhman/raven/dispatch/';
const prefix='http://127.0.0.1/abdulrhman/';
const desk=prefix+'raven/dispatch/content.html';

// Read only this QR's fixed, pristine SVG format (version 6-Q, mask 5, byte mode).
// Confirm its actual encoded link, independently of the fallback link beside it.
function phonePayload(svg) {
  const matrix=Array.from({length:41},()=>Array(41).fill(0));
  for(const [,x,y] of svg.matchAll(/M(\d+) (\d+)h1v1h-1z/g))matrix[y-4][x-4]=1;
  let bits='',up=true;
  for(let col=40;col>0;col-=2){
    if(col===6)col--;
    for(let row=0;row<41;row++){
      const y=up?40-row:row;
      for(const x of [col,col-1]){
        if(x===6||y===6||(x<9&&(y<9||y>32))||(y<9&&x>32))continue;
        if(Math.abs(x-34)<=2&&Math.abs(y-34)<=2)continue;
        bits+=matrix[y][x]^(x*y%6===0);
      }
    }
    up=!up;
  }
  const bytes=bits.match(/.{8}/g);
  const data=Array.from({length:76},(_,i)=>bytes[(i%19)*4+Math.floor(i/19)]).join('');
  assert.equal(data.slice(0,4),'0100');
  const length=parseInt(data.slice(4,12),2);
  return Buffer.from(data.slice(12,12+length*8).match(/.{8}/g).map(s=>parseInt(s,2))).toString();
}

test('evidence room 141–160: phone, timers, sharing, notes and local tools',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:360,height:812},isMobile:true,hasTouch:true,timezoneId:'Asia/Riyadh'});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const href=route.request().url();
    if(!href.startsWith(prefix))return route.abort();
    const file=path.resolve(repo,new URL(href).pathname.slice(new URL(prefix).pathname.length));
    if(!file.startsWith(repo+path.sep))return route.abort();
    return route.fulfill({path:file});
  });
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text;}}});
  });
  const room=page.locator('.wave-objects'),board=room.locator('.ws'),answer=room.locator('.w-answer');
  const btn=name=>room.getByRole('button',{name,exact:typeof name==='string'});
  const advance=ms=>page.clock.fastForward(ms);
  async function visit(id,suffix=''){
    await page.goto(desk+'#entry-'+id+suffix);
    await expect(page.locator('.wave-bar bdi')).toContainText('R / '+id);
    await expect(board).toBeAttached();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+id);
  }
  async function download(control) {
    const [file]=await Promise.all([page.waitForEvent('download'),control.click()]);
    return readFile(await file.path());
  }
  await page.clock.install({time:new Date('2027-02-28T20:59:20Z')});
  await visit(150);
  await page.clock.pauseAt(new Date('2027-02-28T20:59:58Z'));

  await t.test('local midnight, attendance and the fax calendar',async()=>{
    await expect(board).toContainText('2027-02-28');
    await advance(2500);
    await expect(board).toContainText('2027-03-01');
    await expect(board).toContainText('╌╌╌╌');
    await advance(3600000);
    await expect(board).not.toContainText('╌╌╌╌');
    await btn('أمس').click();
    await expect(board).toContainText('2027-02-28');
    await btn('لحظة التمزّق').click();
    await expect(board).toContainText('2027-03-01');
    await expect(board).toContainText('╌╌╌╌');
    await btn('الآن').click();
    await expect(board).toContainText('2027-03-01');
    await visit(142);
    await btn('استقبل الفاكس').click();
    await expect(btn('طباعة')).toBeHidden();
    await advance(2400);
    await expect(btn('طباعة')).toBeVisible();
    const hint=await board.locator('p').nth(2).innerText();
    await visit(158);
    await room.locator('[aria-current=date]').click();
    await expect(answer).toContainText(hint);
    await room.locator('.w-controls').getByText('السابق',{exact:true}).click();
    await expect(room.locator('.wo-calendar button')).toHaveCount(28);
    await btn('ليلة الافتتاح').click();
    await btn('27').click();
    await expect(answer.locator('a')).toHaveAttribute('href','#cases');
  });

  await t.test('phone clues, adverts, timed surveillance and receipt',async()=>{
    await visit(141);
    const notices=board.getByRole('button');
    await expect(notices).toHaveCount(6);
    for(const notice of await notices.all())await notice.click();
    await answer.locator('img').evaluate(img=>img.decode());
    await expect(page.locator('.wave-bar')).toContainText('✓');
    await visit(143);
    await btn(/للتبادل/).click();await expect(answer).not.toHaveClass(/solved/);
    await btn(/مفقود/).click();await expect(answer).toHaveClass(/solved/);
    await visit(144);
    const feeds=board.locator('img');
    const sources=()=>feeds.evaluateAll(images=>images.map(img=>img.src));
    const first=await sources();
    await advance(9600);assert.deepEqual(await sources(),first);
    await advance(400);
    assert.deepEqual((await sources()).map((v,i)=>v!==first[i]),[false,true,false,false]);
    await board.getByRole('button').nth(1).click();
    await expect(answer).toHaveClass(/solved/);
    await visit(149);
    await btn(/بطارية/).tap();
    await expect(answer).toContainText('بعد الإقفال');
  });

  await t.test('both PNG generators and two-screen QR route',async()=>{
    for(const id of [145,147]){
      await visit(id);
      await room.locator('input').fill('عابر من الطائف');
      await room.locator('select').selectOption({index:id===145?2:23});
      await expect(board.locator('canvas')).toHaveAttribute('aria-label',/عابر من الطائف/);
      const png=await download(btn('حفظ بطاقة PNG'));
      assert.deepEqual([png.toString('ascii',1,4),png.readUInt32BE(16),png.readUInt32BE(20)],['PNG',1120,660]);
    }
    await visit(146);
    await room.locator('.wo-qr').evaluate(img=>img.decode());
    const qr=phonePayload(await readFile(path.join(repo,'raven/dispatch/objects/qr-146.svg'),'utf8'));
    assert.equal(qr,publicDesk+'#entry-146~phone');
    await btn('نسخ رابط الجوال').click();
    assert.equal(await page.evaluate(()=>window.copied),qr);
    await room.locator('a[href="#entry-146~phone"]').click();
    await expect(board).toContainText('◈ — خزانة الحارس');
    await btn('افتح شاشة السؤال').click();
    await btn('خزانة الحارس').click();
    await expect(answer).toHaveClass(/solved/);
  });

  await t.test('moon toggle, five-second memory and mirror reset',async()=>{
    await visit(148);
    await btn('إيقاف إضاءة القمر').click();
    assert.equal(await page.evaluate(()=>Number(document.documentElement.style.getPropertyValue('--lunar'))),0);
    await btn('تفعيل إضاءة القمر').click();
    await visit(151);
    // The same plate may already be decoded from the phone's camera roll.
    await page.reload();
    await page.route('**/noir/stills/5.webp',route=>route.abort(),{times:1});
    await btn('ابدأ الخمس ثواني').click();
    await expect(answer).toContainText('تعذّر تحميل الصورة');
    await expect(btn('ابدأ الخمس ثواني')).toBeEnabled();
    await expect(page.locator('.wave-bar')).not.toContainText('✓');
    await btn('ابدأ الخمس ثواني').click();
    await expect(board.locator('img')).toBeVisible();
    await advance(4999);await expect(board.locator('img')).toBeVisible();
    await advance(1);await expect(board.locator('img')).toHaveCount(0);
    await btn('اثنتان').click();await expect(answer).toHaveClass(/solved/);
    await visit(157);
    await btn('عكس المرآة').click();
    await advance(3499);await expect(btn('عكس المرآة')).toBeDisabled();
    await advance(1);await expect(btn('عكس المرآة')).toBeEnabled();
  });

  await t.test('progress links restore the exact cards, reject repeats and allow undo',async()=>{
    await visit(152);
    const list=board.locator('li');
    await expect(btn('انسخ رابط تقدّمي')).toBeDisabled();
    await btn(/فتح الدرج/).click();await btn(/انطفأ الضوء/).click();
    await btn('انسخ رابط تقدّمي').click();
    const url=await page.evaluate(()=>window.copied);
    assert.equal(url,publicDesk+'#entry-152~01');
    await visit(152,'~001');await expect(list).toHaveCount(0);
    await visit(152,'~04');await expect(list).toHaveCount(0);
    await page.goto(desk+new URL(url).hash);
    await expect(list).toHaveCount(2);await expect(btn(/فتح الدرج/)).toBeDisabled();
    await btn(/عادت الكهرباء/).click();await btn(/دوّن الحارس/).click();
    await expect(answer).toContainText('غير صحيح');
    await btn('تراجع').click();await btn('تراجع').click();
    await btn(/دوّن الحارس/).click();await btn(/عادت الكهرباء/).click();
    await expect(answer).toHaveClass(/solved/);
  });

  await t.test('calculator, adjustable grade and pausable timers',async()=>{
    await visit(153);
    const seconds=room.locator('input').first();
    const bpm=room.locator('input').nth(1);
    for(const invalid of ['', '0', '7201']){
      await seconds.fill(invalid);
      await expect(board).toContainText('تحقّق');
      await expect(page.locator('.wave-bar')).not.toContainText('✓');
    }
    await bpm.fill('301');
    await seconds.fill('60');
    await expect(board).toContainText('تحقّق');
    await expect(page.locator('.wave-bar')).not.toContainText('✓');
    await bpm.fill('90');
    await room.locator('select').selectOption('3');
    await expect(board).toContainText('30 لقطة');
    await expect(page.locator('.wave-bar')).toContainText('✓');
    await visit(156);
    await room.locator('input[type=range]').fill('100');
    assert.equal(await board.evaluate(b=>b.style.getPropertyValue('--split')),'100%');
    await board.tap({position:{x:45,y:45}});
    assert.ok(Number(await room.locator('input').inputValue())<50);
    for(const [id,duration] of [[154,900],[155,20]]){
      await visit(id);
      if(id===155)await btn('كتم الصوت').click();
      await btn('ابدأ').click();await advance(5000);
      await btn('إيقاف مؤقت').click();
      const paused=await board.innerText();
      await advance(10000);assert.equal(await board.innerText(),paused);
      await btn('متابعة').click();await advance((duration-5)*1000);
      await expect(board).toContainText('00:00');await expect(answer).toHaveClass(/solved/);
      if(id===155)await expect(btn('افتح ملف الشاهد')).toBeVisible();
      await btn('إعادة').click();await expect(btn('ابدأ')).toBeEnabled();
      await expect(btn('افتح ملف الشاهد')).toBeHidden();
    }
  });

  await t.test('notebook synchronises with the global drawer and fog clock cleans up',async()=>{
    await visit(159);
    const field=board.locator('textarea');
    await field.fill('سجلّ خاص لليلة');
    await btn('افتح الدرج').click();
    const drawer=page.locator('#wave-notes');
    await expect(drawer.locator('textarea')).toHaveValue('سجلّ خاص لليلة');
    const value='الساعة 03:17\n<ملاحظة شخصية>';
    await drawer.locator('textarea').fill(value);
    await drawer.locator('button').click();
    await expect(field).toHaveValue(value);
    assert.equal((await download(btn('احفظ نسخة نصّية'))).toString(),value);
    await visit(160);
    await page.locator('#wave-float').click();
    await expect(drawer.locator('textarea')).toHaveValue(value);
    await page.keyboard.press('Escape');
    await btn('اعرض الساعة').click();
    const screen=room.locator('dialog');
    await expect(screen).toBeVisible();
    const before=await screen.locator('time').innerText();
    await advance(1000);assert.notEqual(await screen.locator('time').innerText(),before);
    await btn('عودة').click();await expect(screen).toBeHidden();
    await btn('اعرض الساعة').click();await expect(screen).toBeVisible();
    await visit(159);await expect(field).toHaveValue(value);
    await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(false);
  });
  assert.deepEqual(errors,[]);
});

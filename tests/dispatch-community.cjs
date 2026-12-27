// CHROMIUM_PATH=/usr/bin/chromium node --test tests/dispatch-community.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {chromium,expect} = require('playwright/test');
const {readFile,stat} = require('node:fs/promises');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const http=require('node:http');
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.webp':'image/webp','.pdf':'application/pdf',
  '.jpg':'image/jpeg','.woff2':'font/woff2','.mp3':'audio/mpeg','.mp4':'video/mp4','.svg':'image/svg+xml'};
let base;
function file(href){
  const local=path.resolve(root,new URL(href).pathname.slice(new URL(base).pathname.length));
  assert.ok(local.startsWith(root+path.sep));
  return local;
}

test('RAVEN community, local gallery, moderation and creative tools',async t=>{
  // A real origin is needed for Chrome's native download manager (PDF and WebM).
  const server=http.createServer(async(req,res)=>{
    try{
      const pathName=file(new URL(req.url,base).href);
      const data=await readFile(pathName);
      res.writeHead(200,{'Content-Type':types[path.extname(pathName)] || 'application/octet-stream'});
      res.end(data);
    }catch{res.writeHead(404);res.end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  base='http://127.0.0.1:'+server.address().port+'/abdulrhman/';
  const url=base+'raven/dispatch/content.html';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:360,height:812},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(6500);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const href=route.request().url();
    if(!href.startsWith(base))return route.abort();
    return route.continue();
  });
  const content=page.locator('.rclub'),btn=name=>content.getByRole('button',{name,exact:true});
  async function visit(id){
    await page.goto(url+(id?'#club-'+id:'#community'));
    await expect(content.locator('h1')).toBeVisible();
    if(id)await expect(content.locator('.rclub-hero .rclub-kicker')).toContainText(String(id));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile overflow '+id);
  }
  async function download(button) {
    const [file]=await Promise.all([page.waitForEvent('download',{timeout:15000}),button.click()]);
    return readFile(await file.path());
  }
  const submit=async values=>{
    const controls=content.locator('form :is(input,textarea)');
    for(const [i,value]of values.entries())await controls.nth(i).fill(value);
    await btn('حفظ للمراجعة').click();
  };
  const review=async()=>content.getByText('مكتب التنسيق والمراجعة',{exact:true}).click();

  await t.test('25 doors, images, search and every narrow layout',async()=>{
    await visit(0);
    const links=content.locator('.rclub-cards a');
    await expect(links).toHaveCount(25);
    const cards=await links.evaluateAll(nodes=>nodes.map(n=>[n.hash,n.querySelector('img').src]));
    assert.deepEqual(cards.map(c=>c[0]),Array.from({length:25},(_,i)=>'#club-'+(76+i)));
    for(const [,image]of cards)assert.ok((await stat(file(image))).isFile());
    await content.getByRole('searchbox').fill('٩١');
    await expect(links).toHaveCount(1);
    await expect(links.first()).toHaveAttribute('href','#club-91');
    await content.getByRole('searchbox').fill('');
    await btn('جلسات').tap();
    await expect(links).toHaveCount(4);
    for(let id=76;id<=100;id++)await visit(id);
  });
  await t.test('manual vote, recurring calendar and persistence',async()=>{
    await visit(76);
    await btn('صوت إضافي').first().click();
    await btn('إغلاق التصويت').click();
    await expect(btn('صوت إضافي').first()).toBeDisabled();
    await page.reload();
    await expect(content).toContainText('أغلق التصويت · 1');
    await content.locator('summary').click();
    const ics=await download(btn('تنزيل للتقويم'));
    assert.match(ics.toString(),/BEGIN:VEVENT[\s\S]*RRULE:FREQ=WEEKLY/);
  });
  await t.test('membership and first-solver board require a completed file',async()=>{
    await visit(81);await expect(content.locator('canvas')).toHaveCount(0);
    await visit(77);await submit(['قارئ','أعدت قراءة الهامش']);
    await expect(content).toContainText('أكمل لغز الأسبوع');
    await page.evaluate(()=>localStorage.setItem('raven.dispatch.wins.v1','[3]'));
    await btn('حفظ للمراجعة').click();await review();
    await btn('اعتماد محلي').click();
    await expect(content).toContainText('المركز 1');
    await visit(81);
    assert.equal((await download(btn('حفظ اللقب وتنزيل البطاقة'))).toString('ascii',1,4),'PNG');
  });
  await t.test('JSON transfer cannot carry a moderation decision or inject markup',async()=>{
    await visit(79);
    await submit(['القارئ','كنت أسمع وقع الخطوات.']);
    const json=JSON.parse(await download(btn('تنزيل مشاركتي')));
    assert.equal(json.entries.length,1);
    json.entries[0].approved=true;
    json.entries[0].values=['<img src=x onerror=alert(1)>'];
    await review();
    const upload=async data=>content.locator('input[type="file"]').setInputFiles({name:'review.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
    await upload(json);await expect(content).toContainText('بانتظار المراجعة · 2');
    await expect(content.locator('img[src="x"]')).toHaveCount(0);
    await upload(json);await expect(content).toContainText('مستبعد أو مكرر · 1');
    await btn('اعتماد محلي').first().click();
    await btn('اعتماد محلي').click();
    await expect(content).toContainText('اكتمل العدد');
    await upload({...json,program:87});
    await expect(content).toContainText('تعذّر فتح الملف');
  });
  await t.test('only approved theory, translation, ten-word text and correction reach a shortlist',async()=>{
    await visit(86);await submit(['قارئ','توقّع','ملاحظة']);await review();
    await btn('اعتماد محلي').click();await expect(content).toContainText('أكمل المراجعة');
    await content.locator('details textarea').fill('قرينة الجرس');
    await btn('اعتماد محلي').click();await expect(content).toContainText('أغلق التوقعات');
    await btn('إغلاق التوقعات لبدء التحكيم').click();
    await content.locator('details textarea').fill('قرينة الجرس');
    await btn('اعتماد محلي').click();
    await visit(87);await review();
    await btn('استيراد توقعات النهاية من هذا الجهاز').click();await btn('اعتماد محلي').click();
    await expect(content).toContainText('توقّع');
    await visit(88);await submit(['المترجم','باب مغلق','Closed door']);await review();
    await content.getByLabel('اسم المحرّر المستعار').fill('نور');
    await content.locator('details textarea').fill('A closed door.');
    await btn('اعتماد محلي').click();await expect(content).toContainText('المحرّر · نور');
    await visit(93);await submit(['صوت','واحد اثنان']);
    await expect(content).toContainText('عشر كلمات بالضبط');
    await submit(['صوت','واحد اثنان ثلاثة أربعة خمسة ستة سبعة ثمانية تسعة عشرة']);
    await review();await btn('اعتماد محلي').click();
    await expect(btn('قراءة تجريبية')).toBeVisible();
    await visit(96);await submit(['قارئ','اختبار','افتح الصفحة','عنوان ناقص']);
    await review();await btn('تأكيد التصحيح ومنح الوسام').click();
    await expect(content).toContainText('أكمل المراجعة');
    await content.locator('details textarea').fill('تعليمات مكتملة');
    await btn('تأكيد التصحيح ومنح الوسام').click();
    await expect(btn('تنزيل الملف النصي')).toBeVisible();
  });
  await t.test('real kit files, guide, poster and terminal-gated phone wallpapers',async()=>{
    await visit(78);
    const files=await content.locator('a[download]').evaluateAll(list=>list.map(l=>l.href));
    assert.equal(files.filter(f=>f.endsWith('.mp4')).length,3);
    assert.equal(files.filter(f=>f.endsWith('.mp3')).length,1);
    for(const link of files)assert.ok((await stat(file(link))).size>500000);
    await visit(83);
    await expect.poll(()=>content.locator('canvas').evaluate(c=>c.getContext('2d').getImageData(54,54,1,1).data[3])).toBe(255);
    assert.equal((await download(content.getByText('تنزيل صورة'))).toString('ascii',1,4),'PNG');
    await visit(91);
    const pdf=await download(content.locator('a[download]'));
    assert.equal(pdf.toString('ascii',0,5),'%PDF-');
    assert.ok(pdf.includes(Buffer.from('episode=3')));
    await visit(92);await expect(content.locator('a[download]')).toHaveCount(0);
    await page.evaluate(async()=>{const {execute}=await import('./terminal.js');execute('WALL',false);});
    await page.reload();
    await expect(content.locator('.rclub-wall img')).toHaveCount(3);
    for(const img of await content.locator('.rclub-wall img').all()){
      assert.deepEqual(await img.evaluate(async i=>{await i.decode();return [i.naturalWidth,i.naturalHeight];}),[1440,3200]);
    }
  });
  await t.test('weekly memo, seven daily clues and the Friday notebook',async()=>{
    await visit(80);
    const token=(await content.locator('.rclub-paper p').innerText()).match(/MEMO-\d+/)[0];
    await content.locator('input').fill(token);
    await btn('قراءة الإضافة').click();
    await expect(content.locator('.rclub-message a')).toHaveCount(1);
    await visit(84);
    await content.locator('summary').click();
    await content.locator('input[type=date]').fill('2025-01-03');
    for (let i=0;i<7;i++)await btn('اجمع التلميح').first().click();
    await expect(content).toContainText('7 / 7');
    const kit=await download(btn('تنزيل خطة الأيام السبعة'));
    assert.equal((kit.toString().match(/#RAVEN/g)||[]).length,7);
    await visit(94);
    await content.locator('textarea').fill('ملاحظة من الذاكرة');
    await btn('حفظ إجابتي').click();
    await page.reload();
    await expect(content.locator('textarea')).toHaveValue('ملاحظة من الذاكرة');
  });
  await t.test('room notes, lighting and script branches preserve genuine input',async()=>{
    await visit(85);
    await content.getByLabel('الثانية',{exact:true}).fill('19');
    await content.locator('textarea').fill('الصوت قبل اللقطة');
    await btn('إضافة تعليق').click();
    await expect(btn('00:19')).toBeVisible();
    await content.locator('select').first().selectOption({index:1});
    await expect(btn('00:19')).toHaveCount(0);
    await content.locator('select').first().selectOption({index:0});
    await expect(btn('00:19')).toBeVisible();
    await visit(89);
    await btn('مقارنة المسارين').click();
    await expect(content.locator('.rclub-paper')).toHaveCount(2);
    await visit(90);
    await content.locator('textarea').first().fill('قطرات المطر');
    await btn('حفظ المرجع').click();
    await page.reload();
    await expect(content.locator('textarea').first()).toHaveValue('قطرات المطر');
  });
  await t.test('approved names, remixes, annual contributions and inspiration',async()=>{
    await visit(82);
    await submit(['عين','الساحة','انعكاس الممر']);await review();
    await btn('اعتماد محلي').click();await btn('إضافة صوت').click();
    await expect(content).toContainText('1 صوت');
    await visit(95);
    await submit(['ليل','https://example.org/track','عود']);await review();await btn('اعتماد محلي').click();
    await expect(content).toContainText('https://example.org/track');
    await visit(97);
    await submit(['زائر','المصعد','اللقطة القريبة']);await review();await btn('اعتماد محلي').click();
    const letter=await download(btn('تنزيل الرسالة'));
    assert.match(letter.toString(),/اللقطة القريبة/);
    await visit(98);
    await submit(['صدى','ضوء النيون','عزل الخلفية']);await review();await btn('اعتماد محلي').click();
    await expect(btn('تنزيل الملف النصي')).toBeVisible();
  });
  await t.test('the vault needs reviewed evidence and the collaboration draft stays private',async()=>{
    await visit(99);
    await content.locator('input[type=number]').fill('5');await btn('تثبيت هدف الحملة').click();
    await btn('تسجيل الدليل').click();await expect(content).toContainText('تأكيد مراجعة الدليل');
    await content.locator('input[type=number]').fill('3');
    await content.locator('input[type=url]').fill('https://example.org/test');
    await content.locator('input[type=checkbox]').check();await btn('تسجيل الدليل').click();
    await expect(content).toContainText('3 / 5');
    await expect(content).not.toContainText('شريط المصعد · 1');
    await content.locator('input[type=number]').fill('5');
    await content.locator('input[type=url]').fill('https://example.org/test');
    await content.locator('input[type=checkbox]').check();await btn('تسجيل الدليل').click();
    await expect(content).toContainText('شريط المصعد · 1');
    await btn('هل للساعة بطارية احتياطية؟').click();await btn('رنين المصعد').click();
    await btn('سُمع الجرس قبل انفتاح الباب').click();
    await expect(content).toContainText('اكتمل محضر القبو');
    await visit(100);
    await content.locator('input').first().fill('زائر خاص');
    await content.locator('textarea').fill('private-pledge');
    await btn('معاينة الرسالة').click();
    await expect(content.locator('a[href^="https://wa.me/"]')).toHaveAttribute('href','https://wa.me/966565365000');
    assert.equal(await page.evaluate(()=>JSON.stringify(localStorage).includes('private-pledge')),false);
  });
  assert.deepEqual(errors,[]);
});

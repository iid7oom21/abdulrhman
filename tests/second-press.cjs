// CHROMIUM_PATH=/usr/bin/chromium node --test tests/second-press.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFile,stat} = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const {chromium,expect} = require('playwright/test');

test('dispatch 181–200 · press downloads, local editors, reading room and report',async t=>{
  const root=path.resolve(__dirname,'..');
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.webp':'image/webp',
    '.svg':'image/svg+xml','.pdf':'application/pdf','.zip':'application/zip','.mp3':'audio/mpeg','.woff2':'font/woff2'};
  const local=href=>{
    const name=path.resolve(root,new URL(href).pathname.slice('/abdulrhman/'.length));
    assert.ok(name.startsWith(root+path.sep));
    return name;
  };
  const server=http.createServer(async(req,res)=>{
    try{
      const file=local(new URL(req.url,base).href);
      const data=await readFile(file);
      res.writeHead(200,{'Content-Type':types[path.extname(file)] || 'application/octet-stream'});
      res.end(data);
    }catch{res.writeHead(404);res.end()}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  const base='http://127.0.0.1:'+server.address().port+'/abdulrhman/';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:360,height:800},isMobile:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const press=page.locator('.wave-press');
  const btn=name=>press.getByRole('button',{name,exact:true});
  async function visit(id) {
    await page.goto(base+'raven/dispatch/content.html#entry-'+id);
    await expect(page.locator('.wave-bar bdi')).toContainText('R / '+id);
    await expect(press.locator('> *').first()).toBeVisible();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow in '+id);
    for(const url of await press.locator('a,img,audio').evaluateAll(ns=>ns.map(n=>n.href||n.src))){
      if(url.startsWith(base))assert.ok((await stat(local(url))).size>0,url);
    }
    assert.doesNotMatch(await press.innerText(),/undefined|\[object |NaN/);
  }
  const download=async control=>{
    const [file]=await Promise.all([page.waitForEvent('download'),control.click()]);
    return readFile(await file.path());
  };
  for(let id=181;id<=200;id++) {
    await visit(id);
    const pdf=press.locator('a[download][href$=".pdf"]');
    if(await pdf.count()) {
      const data=await download(pdf);
      assert.equal(data.subarray(0,4).toString(),'%PDF');
      assert.equal((data.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,
        ({181:2,184:5,186:1,187:12,190:2,197:1})[id]);
    }
    if([182,185,199].includes(id)){
      const data=await download(press.locator('[download][href$=".zip"]'));
      assert.equal(data.subarray(0,2).toString(),'PK');
      const entries=data.toString('latin1').match(/PK\x01\x02/g);
      assert.equal(entries.length,({182:7,185:11,199:3})[id]);
    }
    switch(id) {
      case 181:
        await btn('English').click();
        await expect(press.locator('[lang=en]')).toContainText('Abdulrahman');
        break;
      case 183:{
        const exportBtn=btn('تنزيل عرض الرعاية');
        await expect(exportBtn).toBeDisabled();
        await press.locator('[type=date]').fill('2025-01-01');
        for(const [i,value] of ['70','100','25'].entries())await press.locator('[type=number]').nth(i).fill(value);
        for(const input of await press.locator('[type=text]').all())await input.fill('test');
        await expect(press).toContainText('25.00٪');
        assert.match((await download(exportBtn)).toString(),/25\.00/);
        break;
      }
      case 184:
        await press.locator('select').first().selectOption('1');
        await expect(press.locator('.pr-reading')).toContainText('أزرق');
        break;
      case 185:await expect(press.locator('audio')).toHaveCount(10);break;
      case 188:await expect(press.locator('audio')).toHaveCount(1);break;
      case 189:
        await expect(page.locator('.dh')).toBeHidden();
        await expect(press.locator('.pr-works a')).toHaveCount(3);
        break;
      case 190:await expect(page.locator('.dh')).toBeVisible();break;
      case 193:case 200:{
        await press.locator('summary').click();
        await press.locator('[type=text]').fill('<i>example</i>');
        await btn('إضافة').click();
        await expect(press.locator('.pr-edits')).toBeEmpty();
        await press.locator('input[type=checkbox]').check();
        await btn('إضافة').click();
        await expect(press.locator('.pr-edits')).toContainText('<i>example</i>');
        await expect(press.locator('i')).toHaveCount(0);
        await page.reload();
        await expect(press.locator('.pr-edits')).toContainText('example');
        break;
      }
      case 194:{
        await press.locator('select').selectOption('2');
        await expect(press.getByRole('status')).toContainText('125');
        await press.locator('input').fill('souvenirs');
        await expect(press.locator('.pr-pair a')).toHaveAttribute('href','../arcade/#100');
        await page.evaluate(()=>{
          localStorage.setItem('raven.dispatch.activity.v2',JSON.stringify({'2001-12':{
            'case-1':{opens:4,done:1},'case-2':{opens:2,done:2},'cmd-HELP':{opens:3,done:1},
            'cmd-private':{opens:1,done:1},'short-55':{opens:3,done:0}}}));
        });
        break;
      }
      case 195:{
        await press.locator('select').selectOption({label:'2001-12'});
        await expect(press.locator('.pr-card').first().locator('small')).toContainText('المفقودة');
        const text=(await download(btn('تنزيل التقرير المحلي'))).toString();
        assert.match(text,/HELP.*33\.3%/);assert.doesNotMatch(text,/private/);
        break;
      }
      case 197:
        await press.locator('[type=text]').fill('محلي');
        await press.locator('[type=datetime-local]').fill('2031-01-01T21:30');
        await expect(btn('تنزيل الدعوة')).toBeEnabled();
        break;
      case 198:
        await press.locator('input').press('Home');
        await expect(press.locator('.pr-compare')).toHaveCSS('--reveal','0%');
        break;
      case 199:{
        const source=await download(press.locator('a[download][href$="sample.js"]'));
        assert.match(source.toString(),/MIT License[\s\S]*Permission is hereby granted/);
        await press.locator('input').fill('TRACE');
        await btn('تنفيذ').click();
        await expect(press.getByRole('log')).toContainText('03:17');
        break;
      }
    }
  }
  assert.deepEqual(errors,[]);
});

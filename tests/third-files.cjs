// CHROMIUM_PATH=/usr/bin/chromium node --test tests/third-files.cjs
// Volume 03 · ملفات الظل (201–250), opened inside the live player shell at phone size.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium,expect}=require('playwright/test');
const root=resolve(__dirname,'..');
const mount='http://127.0.0.1/abdulrhman/';
const third=resolve(root,'raven/dispatch/third');

test('fifty consecutive files, each with a title, a line and a picture',async()=>{
  const {items,groups}=await import(pathToFileURL(resolve(third,'catalog.js')));
  assert.equal(items.length,50);assert.equal(groups.length,5);
  assert.deepEqual(items.map(x=>x.id),Array.from({length:50},(_,i)=>201+i));
  assert.equal(new Set(items.map(x=>x.title)).size,50);
  for(const x of items)assert.ok(x.title.trim()&&x.desc.trim(),String(x.id));
  for(let id=221;id<=230;id++)assert.ok((await readFile(resolve(third,'covers',id+'.webp'))).length>2000);
});

test('volume 03 in the shell',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(12000);
  const errors=[],missing=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const u=route.request().url();
    if(!u.startsWith(mount))return route.abort();
    const name=new URL(u).pathname.slice(new URL(mount).pathname.length);
    const path=resolve(root,name,name.endsWith('/')?'index.html':'');
    if(!path.startsWith(root+'/'))return route.abort();
    return route.fulfill({path}).catch(()=>{missing.push(name);return route.abort()});
  });
  const frame=page.frameLocator('#site-content'),el=s=>frame.locator(s);
  const go=async id=>{
    await page.goto('about:blank');
    await page.goto(mount+'raven/dispatch/#entry-'+id);
    await expect(el('.wave-third .ws')).toBeVisible();
  };
  const {items}=await import(pathToFileURL(resolve(third,'catalog.js')));

  await t.test('the home page leads to the volume',async()=>{
    await page.goto(mount+'raven/#home-arcade');
    await expect(el('#vault-door')).toHaveAttribute('href',/#vault$/);
    // The two volume doors share one row, so the game shelf stays where it was.
    const box=await el('.deskDoor').evaluate(d=>({h:d.offsetHeight,main:d.querySelector('.doorMain').offsetWidth/d.offsetWidth,
      row:document.getElementById('wave-door').offsetTop===document.getElementById('vault-door').offsetTop}));
    assert.ok(box.h<=130&&box.main>.5&&box.row,JSON.stringify(box));
    await el('#vault-door').click();
    await expect(el('.v-cover h1')).toHaveText('ملفات الظل');
    await expect(el('.w-card')).toHaveCount(50);
  });
  await t.test('tabs and search narrow the index',async()=>{
    await el('.w-tabs button').nth(3).click();
    await expect(el('.w-card')).toHaveCount(10);
    await el('.w-tools input').fill('٢٢٧');
    await expect(el('.w-card')).toHaveCount(1);
    await expect(el('.w-card')).toHaveAttribute('href','#entry-227');
  });
  await t.test('every file opens under its own title without errors or sideways scroll',async()=>{
    for(const {id,title} of items){
      await go(id);
      await expect(el('.wave-head h1')).toHaveText(title);
      const over=await el('body').evaluate(()=>document.documentElement.scrollWidth-innerWidth);
      assert.ok(over<=1,id+' overflows by '+over);
      assert.ok(await el('.wave-third').evaluate(n=>n.textContent.trim().length+n.querySelectorAll('svg,canvas,input,button').length)>1,id+' is empty');
      assert.deepEqual(errors,[],'errors by '+id);
    }
  });
  await t.test('a scene plays, pauses, resumes and ends on the decision',async()=>{
    await go(229);
    const play=el('.v-play'),shot=()=>el('.v-film canvas').evaluate(c=>c.toDataURL('image/jpeg',.4));
    await expect(play).toHaveAttribute('aria-label','شغّل المشهد');
    await expect(el('.v-ask')).toBeHidden();
    await play.click();
    await expect(play).toHaveAttribute('aria-pressed','true');
    const a=await shot();await page.waitForTimeout(700);assert.notEqual(await shot(),a);
    await expect(el('figcaption bdi')).toContainText('٢ / ٤',{timeout:9000});
    await play.click();
    const b=await shot();await page.waitForTimeout(500);assert.equal(await shot(),b,'a paused scene stays still');
    await play.click();
    await expect(el('.v-ask')).toBeVisible({timeout:30000});
    await expect(play).toHaveAttribute('aria-pressed','false');
    await expect(el('.w-answer')).toHaveText('انتهى المشهد. القرار لك.');
  });
  await t.test('stepping by hand reveals the same decision, and the win is kept',async()=>{
    await go(225);
    for(let i=0;i<3;i++)await el('.w-controls').getByText('اللقطة التالية',{exact:true}).click();
    await expect(el('.v-ask')).toBeVisible();
    const right=await el('body').evaluate(async()=>{const {scenes}=await import('./third/board.js');return scenes[4][5]});
    await el('.v-ask button').nth(right).click();
    await expect(el('.w-answer')).toHaveClass(/solved/);
    await expect(el('.wave-bar bdi')).toContainText('✓');
    assert.ok((await el('body').evaluate(()=>localStorage.getItem('raven.dispatch.vault.v1'))).includes('225'));
  });
  await t.test('the dark maze can be walked to its exit',async()=>{
    await go(238);
    const press=name=>el(`.w-controls button[aria-label="${name}"]`).click();
    for(const [c,n] of [['يمين',2],['أسفل',2],['يمين',2],['أعلى',2],['يمين',2],['أسفل',6]])for(let i=0;i<n;i++)await press(c);
    await expect(el('.w-answer')).toHaveClass(/solved/);
  });
  await t.test('a wrong answer does not count, the right one does',async()=>{
    await go(223);
    for(let i=0;i<3;i++)await el('.w-controls').getByText('اللقطة التالية',{exact:true}).click();
    const right=await el('body').evaluate(async()=>{const {scenes}=await import('./third/board.js');return scenes[2][5]});
    await el('.v-ask button').nth((right+1)%3).click();
    await expect(el('.w-answer')).not.toHaveClass(/solved/);
    await expect(el('.wave-bar bdi')).not.toContainText('✓');
    await el('.v-ask button').nth(right).click();
    await expect(el('.wave-bar bdi')).toContainText('✓');
  });
  assert.deepEqual(missing,[]);assert.deepEqual(errors,[]);
});

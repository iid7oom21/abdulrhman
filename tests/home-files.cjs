// CHROMIUM_PATH=/usr/bin/chromium node --test tests/home-files.cjs
// ملفات الظل on the homepage, and the window that opens every archive file over it.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium,expect}=require('playwright/test');
const root=resolve(__dirname,'..');
const mount='http://127.0.0.1/abdulrhman/',home=mount+'raven/',archive=home+'dispatch/';
const phone={viewport:{width:390,height:844},isMobile:true,hasTouch:true},desk={viewport:{width:1280,height:800}};
let browser;
test.before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})});
test.after(()=>browser.close());

async function visit(t,options=phone,hash='#shadow-files',lang=''){
  const context=await browser.newContext(options);
  t.after(()=>context.close());
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  const errors=[],missing=[];
  await context.route('**/*',route=>{
    const u=route.request().url();
    if(!u.startsWith(mount))return route.abort();
    const name=decodeURIComponent(new URL(u).pathname.slice(new URL(mount).pathname.length));
    const path=resolve(root,name,name.endsWith('/')?'index.html':'');
    if(!path.startsWith(root+'/'))return route.abort();
    return route.fulfill({path}).catch(()=>{missing.push(name);return route.abort()});
  });
  const page=await context.newPage();
  // These begin at the welcome. The introduction before it has prologue.cjs.
  await page.addInitScript(()=>sessionStorage.setItem('raven_prologue_v1','1'));
  page.setDefaultTimeout(12000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(home+lang+hash);
  const hall=page.frameLocator('#site-content'),file=hall.frameLocator('#file-view iframe');
  await expect(hall.locator('#shadow-shelf .shadowItem')).toHaveCount(50);
  return {context,page,hall,file,box:hall.locator('#file-dialog'),name:hall.locator('#file-name'),
    title:file.locator('.wave-head h1'),
    clean(){assert.deepEqual(missing,[]);assert.deepEqual(errors,[])}};
}
const at=(page,end)=>page.waitForURL(url=>url.pathname+url.hash==='/abdulrhman/raven/'+end);

test('the fifty stand in a section of the homepage, all in view, in five rooms',async t=>{
  const {items}=await import(pathToFileURL(resolve(root,'raven/dispatch/third/catalog.js')));
  for(const options of [phone,desk]){
    const {hall,clean}=await visit(t,options);
    const rooms=hall.locator('#shadow-shelf .shadowRoom');
    await expect(rooms).toHaveCount(5);
    await expect(rooms.locator('h3')).toHaveText(['المشاهد','ألعاب الميدان','غرفة الاستجواب','المعمل الجنائي','أدوات الصانع']);
    for(let i=0;i<5;i++)await expect(rooms.nth(i).locator('.shadowItem')).toHaveCount(10);
    const seen=await hall.locator('#shadow-shelf .shadowItem').evaluateAll(all=>all.map(x=>[+x.dataset.file,x.querySelector('strong').textContent]));
    assert.deepEqual(seen.sort((a,b)=>a[0]-b[0]),items.map(x=>[x.id,x.title]));
    await expect.poll(()=>hall.locator('#shadow-shelf img').evaluateAll(all=>{
      all.forEach(x=>{x.loading='eager'});
      return all.every(x=>x.complete&&x.naturalWidth===720);
    })).toBe(true);
    // Nothing waits behind a button or a swipe: every one is inside the page's width.
    assert.equal(await hall.locator('#shadow-shelf .shadowItem').evaluateAll(all=>all.filter(x=>{
      const box=x.getBoundingClientRect();
      return box.width>=44&&box.height>=44&&box.left>=0&&box.right<=innerWidth;
    }).length),50);
    // A direct Shadow bookmark expands the shelf below the library. The short case still comes first.
    assert.deepEqual(await hall.locator('main').evaluate(main=>{
      const top=id=>document.getElementById(id).getBoundingClientRect().top;
      return [top('last-shift')<top('games'),top('games')<top('shadow-files'),document.documentElement.scrollWidth-innerWidth<=1];
    }),[true,true,true]);
    await expect(hall.locator('#vault-menu')).toHaveAttribute('href','#shadow-files');
    clean();
  }
});

test('a cover opens over the homepage, and one Back returns to it',async t=>{
  const {page,hall,file,box,name,title,clean}=await visit(t);
  const cover=hall.locator('#shadow-file-203');
  await cover.scrollIntoViewIfNeeded();
  const place=await hall.locator('html').evaluate(()=>scrollY);
  await cover.tap();
  await expect(title).toHaveText('خط الزمن المكسور');
  await at(page,'#entry-203');
  await expect(name).toHaveText('ملفات الظل');
  // RAVEN's own bar and player frame it. The archive's header, tabs, footer and helper stay out.
  for(const part of ['.dh','.dfoot','.skip'])await expect(file.locator(part)).toBeHidden();
  assert.equal(await file.locator('[data-raven-visitor-widget]').count(),0);
  await expect(page.locator('.site-player')).toBeVisible();
  const sizes=await hall.locator('#file-view').evaluate(n=>[n.getBoundingClientRect().bottom-innerHeight,n.firstChild.offsetWidth-innerWidth,getComputedStyle(document.documentElement).overflowY]);
  assert.ok(Math.abs(sizes[0])<=1&&Math.abs(sizes[1])<=1&&sizes[2]==='hidden',String(sizes));
  // Two more files, still one step from home.
  await file.locator('.wave-tail a').last().tap();
  await expect(title).toHaveText('من كتب الرسالة؟');
  await at(page,'#entry-204');
  await file.locator('.wave-tail a').last().tap();
  await at(page,'#entry-205');
  await page.goBack();
  await at(page,'#shadow-files');
  await expect(box).toBeHidden();
  await expect(cover).toBeFocused();
  assert.ok(Math.abs(await hall.locator('html').evaluate(()=>scrollY)-place)<=2,'the homepage keeps its place');
  // The close button and Escape do the same as Back.
  await cover.tap();
  await expect(title).toHaveText('خط الزمن المكسور');
  await hall.locator('#file-close').tap();
  await expect(box).toBeHidden();
  await at(page,'#shadow-files');
  await cover.tap();
  await expect(title).toHaveText('خط الزمن المكسور');
  await page.keyboard.press('Escape');
  await expect(box).toBeHidden();
  await expect(cover).toBeFocused();
  clean();
});

test('a shared link opens its file directly and closes on the section',async t=>{
  const {page,hall,file,box,title,clean}=await visit(t,phone,'#entry-236');
  await expect(title).toHaveText('ذاكرة المشهد');
  await file.locator('.wave-tail button').tap();
  await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe('https://iid7oom21.github.io/abdulrhman/raven/#entry-236');
  await hall.locator('#file-close').tap();
  await expect(box).toBeHidden();
  await at(page,'#shadow-files');
  await expect(hall.locator('#shadow-title')).toBeInViewport();
  // The archive's own address still opens the archive.
  await page.goto(archive+'#entry-236');
  await expect(hall.locator('.wave-head h1')).toHaveText('ذاكرة المشهد');
  await expect(hall.locator('.dh')).toBeVisible();
  await hall.locator('.wave-tail button').tap();
  await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe('https://iid7oom21.github.io/abdulrhman/raven/dispatch/#entry-236');
  clean();
});

test('a scene starts from its play sign, and the song waits for its sound',async t=>{
  const {page,hall,file,box,clean}=await visit(t);
  const song=page.locator('#site-soundtrack'),quiet=()=>song.evaluate(a=>a.paused);
  await page.evaluate(()=>window.RavenSite.toggleMusic());
  await expect.poll(quiet).toBe(false);
  await hall.locator('#shadow-play').tap();
  const play=file.locator('.v-play');
  await expect(play).toHaveAttribute('aria-pressed','true');
  await expect.poll(quiet).toBe(true);
  await play.tap();
  await expect(play).toHaveAttribute('aria-pressed','false');
  await expect.poll(quiet).toBe(false);
  // Stepping on inside the window waits for a tap.
  await play.tap();
  await expect.poll(quiet).toBe(true);
  await file.locator('.wave-tail a').last().tap();
  await expect(file.locator('.wave-head h1')).toHaveText('مطر على الزجاج');
  await expect(play).toHaveAttribute('aria-pressed','false');
  await play.tap();
  await expect.poll(quiet).toBe(true);
  // Closing during a scene stops it and gives the song back.
  await hall.locator('#file-close').tap();
  await expect(box).toBeHidden();
  await expect.poll(quiet).toBe(false);
  clean();
});

test('the index link, finished files and the picker belong to the homepage',async t=>{
  const {page,hall,file,box,title,clean}=await visit(t);
  await expect(hall.locator('#shadow-count')).toHaveText('٥٠ ملفًا');
  await hall.locator('#shadow-file-223').tap();
  await expect(title).toHaveText('سطح الحيّ القديم');
  await file.locator('.v-play').tap();
  for(let i=0;i<3;i++)await file.getByText('اللقطة التالية',{exact:true}).tap();
  const right=await file.locator('body').evaluate(async()=>{const {scenes}=await import('./third/board.js?v=home-1');return scenes[2][5]});
  await file.locator('.v-ask button').nth(right).tap();
  await expect(file.locator('.wave-bar bdi')).toContainText('✓');
  await file.locator('.wave-bar a').tap();
  await expect(box).toBeHidden();
  await at(page,'#shadow-files');
  await expect(hall.locator('#shadow-count')).toHaveText('أنجزت ١ من ٥٠');
  await expect(hall.locator('#shadow-file-223 bdi')).toHaveText('223 ✓');
  await hall.locator('#shadow-any').tap();
  await expect(title).not.toHaveText('');
  await expect(name(hall)).toHaveText('ملفات الظل');
  await page.goBack();
  await expect(hall.locator('#shadow-any')).toBeFocused();
  clean();
});
const name=hall=>hall.locator('#file-name');

test('nights, cases and the two investigations open the same way',async t=>{
  const {page,hall,file,box,title,clean}=await visit(t,desk,'#home-arcade');
  const query=hall.locator('#home-query'),tiles=hall.locator('#home-shelf > a');
  const pick=async(term,end,heading)=>{
    await query.fill(term);
    await expect(tiles).toHaveCount(1);
    await tiles.first().click();
    await expect(heading).toBeVisible();
    await at(page,end);
    await expect(file.locator('.dh')).toBeHidden();
    await page.goBack();
    await expect(box).toBeHidden();
    await expect(query).toHaveValue(term);
    await expect(tiles.first()).toBeFocused();
  };
  await pick('١٢١','#entry-121',title);
  await pick('مفتاح النزيل','#open-bell',file.locator('main h1').first());
  await pick('الوردية الأخيرة','#open-patrol',file.locator('.pt-game h1'));
  await pick('ملفات الظل 244','#entry-244',title);
  await query.fill('');
  await hall.locator('#entry-file-3').evaluate(a=>a.click());
  await at(page,'#open-case-3');
  await expect(file.locator('main :is(h1,h2)').first()).toBeVisible();
  // From the library the index goes to the section.
  await hall.locator('#file-close').click();
  await query.fill('244');
  await tiles.first().click();
  await expect(title).toHaveText('ميزان العدل');
  await file.locator('.wave-bar a').first().click();
  await expect(box).toBeHidden();
  await at(page,'#shadow-files');
  await expect(hall.locator('#shadow-title')).toBeInViewport();
  // The whole archive opens in the window too, with its tabs.
  await hall.locator('.doorMain').click();
  await at(page,'#open-desk');
  await expect(name(hall)).toHaveText('أرشيف منتصف الليل');
  await expect(file.locator('#dnav')).toBeVisible();
  await expect(file.locator('.dfoot')).toBeHidden();
  await file.locator('#dnav a[href="#cases"]').click();
  await at(page,'#open-cases');
  await file.locator('#dnav a[href="#vault"]').click();
  await expect(box).toBeHidden();
  await at(page,'#shadow-files');
  clean();
});

test('English, new tabs, the notebook and mixtape picks keep working',async t=>{
  const {context,page,hall,file,box,title,clean}=await visit(t,desk,'#shadow-files','?lang=en');
  await expect(hall.locator('#shadow-title')).toHaveText('Shadow files');
  await expect(hall.locator('#shadow-shelf h3')).toHaveText(['Scenes','Field games','Interrogation','Forensics lab','Maker tools']);
  await expect(hall.locator('#shadow-shelf')).toHaveAttribute('dir','ltr');
  await expect(hall.locator('#shadow-file-221 strong')).toHaveText('The Archive Door');
  await hall.locator('#shadow-file-222').click();
  await expect(file.locator('html')).toHaveAttribute('lang','en');
  await expect(title).toBeVisible();
  await expect(name(hall)).toHaveText('Shadow files');
  await hall.locator('#file-notes').click();
  await expect(file.locator('#wave-notes')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(file.locator('#wave-notes')).toBeHidden();
  await expect(box).toBeVisible();
  await page.goBack();
  await expect(box).toBeHidden();
  // Asking for a new tab gets one, at the file's own address.
  await expect(hall.locator('#shadow-file-224')).toHaveAttribute('href','./dispatch/?lang=en#entry-224');
  const [tab]=await Promise.all([context.waitForEvent('page'),hall.locator('#shadow-file-224').click({modifiers:['Control']})]);
  await tab.close();
  await expect(box).toBeHidden();
  // While a tape is being edited a tap on a cover picks it.
  await hall.locator('#home-query').fill('224');
  await hall.locator('#list-edit').click();
  await hall.locator('#entry-shadow-224').click();
  await expect(hall.locator('#entry-shadow-224')).toHaveAttribute('aria-pressed','true');
  await expect(box).toBeHidden();
  clean();
});

test('the archive in the window reaches the player, and a link out comes back to it',async t=>{
  const {page,hall,file,box,clean}=await visit(t,desk);
  await hall.locator('.doorMain').click();
  await expect(file.locator('.dhero')).toBeVisible();
  // The night setting covers the file, the homepage and the player together.
  const night=()=>Promise.all([file,hall,page].map(x=>x.locator('html').evaluate(n=>n.hasAttribute('data-quiet'))));
  await file.locator('#dquiet').click();
  await expect.poll(night).toEqual([true,true,true]);
  await file.locator('#dquiet').click();
  await expect.poll(night).toEqual([false,false,false]);
  await page.keyboard.press('m');
  await expect.poll(()=>page.locator('#site-soundtrack').evaluate(a=>a.paused)).toBe(false);
  await page.keyboard.press('m');
  await expect.poll(()=>page.locator('#site-soundtrack').evaluate(a=>a.paused)).toBe(true);
  await file.locator('#dnav a[href="#map"]').click();
  await at(page,'#open-map');
  await file.locator('#desk-main a[href="../episodes/"]').click();
  await page.waitForURL(url=>url.pathname==='/abdulrhman/raven/episodes/');
  await expect(hall.locator('#file-dialog')).toHaveCount(0);
  await page.goBack();
  await at(page,'#open-map');
  await expect(file.locator('#dnav a[href="#map"]')).toHaveAttribute('aria-current','page');
  await page.goBack();
  await at(page,'#shadow-files');
  await expect(box).toBeHidden();
  clean();
});

test('the plain homepage address leads to the files from its first screens',async t=>{
  for(const [options,lang,words,news,count] of [[phone,'?v=c561066','ملفات الظل','٥٠ ملفًا','٥٠'],[desk,'?lang=en','Shadow files','50 files','50']]){
    const {page,hall,file,box,title,clean}=await visit(t,options,'',lang);
    const gate=page.locator('#archive-entry-gate[open]'),first=gate.locator('.featuredGames > a').first();
    // The entrance: first in the row of games, in view without scrolling.
    await expect(gate.locator('.featuredGames > a')).toHaveCount(5);
    await expect(first).toHaveAttribute('id','archive-shadow');
    await expect(first).toContainText(words);
    await expect(first).toContainText(news);
    await expect(first).toBeInViewport({ratio:1});
    await expect.poll(()=>first.locator('img').evaluate(x=>x.complete&&x.naturalWidth)).toBe(320);
    await first.click();
    await expect(gate).toHaveCount(0);
    await at(page,'#shadow-files');
    await expect(hall.locator('#shadow-title')).toBeInViewport();
    // Keep the existing files shortcut in the secondary navigation.
    await hall.locator('html').evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    await hall.locator('#ravenMenuToggle').click();
    const door=hall.locator('#hall-shadow');
    await expect(door).toHaveText(words+' '+count);
    await door.scrollIntoViewIfNeeded();
    await expect(door).toBeInViewport({ratio:1});
    await expect(hall.locator('.hallWatch')).toBeInViewport({ratio:1});
    await door.click();
    await expect(hall.locator('#shadow-title')).toBeInViewport();
    // With the site's own games: the ten field games open in place.
    await expect(hall.locator('#featured-games > a')).toHaveCount(4);
    await expect(hall.locator('#field-shelf > a')).toHaveCount(10);
    assert.equal(new Set(await hall.locator('#field-shelf .gameArt').evaluateAll(a=>a.map(x=>Math.round(x.getBoundingClientRect().width)))).size,1);
    const game=hall.locator('#field-game-232');
    await game.scrollIntoViewIfNeeded();
    const place=await hall.locator('html').evaluate(()=>Math.round(scrollY));
    await game.click();
    await expect(title).toHaveText('لوحة القواطع');
    await at(page,'#entry-232');
    await page.goBack();
    await expect(box).toBeHidden();
    await expect(game).toBeFocused();
    assert.ok(Math.abs(await hall.locator('html').evaluate(()=>scrollY)-place)<=2);
    assert.equal(await hall.locator('html').evaluate(()=>document.documentElement.scrollWidth-innerWidth<=1),true);
    clean();
  }
});

// CHROMIUM_PATH=/usr/bin/chromium node --test tests/midnight.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFile,stat} = require('node:fs/promises');
const {resolve} = require('node:path');
const {chromium,expect} = require('playwright/test');
const root=resolve(__dirname,'..');
const mount='http://127.0.0.1/abdulrhman/';
const home=mount+'raven/';
const archive=home+'dispatch/';

test('static social cards have distinct artwork and specific deep links',async()=>{
  const images=new Set();
  for(let id=0;id<=25;id++){
    const name=id?'case-'+id:'arcade';
    const path=resolve(root,'raven/dispatch/share',name);
    const markup=await readFile(path+'.html','utf8');
    const address='https://iid7oom21.github.io/abdulrhman/raven/dispatch/share/'+name;
    for (const target of ['og:image','twitter:image'])assert.ok(markup.includes(target+'" content="'+address+'.jpg"'));
    assert.ok(markup.includes('href="'+(id?'../#case-'+id:'../../#home-arcade')+'"'));
    assert.ok((await stat(path+'.jpg')).size>10000);
    images.add((await readFile(path+'.jpg')).toString('base64'));
  }
  assert.equal(images.size,26);
});

test('midnight archive inside the live player shell',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[];
  page.setDefaultTimeout(12000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const u=route.request().url();
    if(!u.startsWith(mount))return route.abort();
    const name=new URL(u).pathname.slice(new URL(mount).pathname.length);
    const path=resolve(root,name,name.endsWith('/')?'index.html':'');
    if(!path.startsWith(root+'/'))return route.abort();
    return route.fulfill({path});
  });
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'share',{value:async data=>window.lastShare=data});
    Object.defineProperty(navigator,'connection',{value:{saveData:true,effectiveType:'2g'}});
  });
  const frame=page.frameLocator('#site-content');
  const el=s=>frame.locator(s);
  const inside=s=>frame.frameLocator('#file-view iframe').locator(s);
  const open=hash=>el('#dnav a[href="#'+hash+'"]').tap();
  const cmd=async value=>{
    await el('#din').fill(value);
    await el('#dform button').tap();
  };
  await t.test('share entry lands at the shelf, then reopens a saved exercise',async()=>{
    await page.goto(archive+'share/arcade.html');
    await expect(el('#desk-share')).toBeInViewport();
    await el('#desk-share').tap();
    assert.equal(await el('body').evaluate(()=>window.lastShare.url),archive+'share/arcade.html');
    // From the homepage the archive opens in a window over it.
    await el('.doorMain').tap();
    await expect(inside('.dhero')).toBeVisible();
    await page.goto(archive);
    await expect(el('.dhero')).toBeVisible();
    await open('cases');
    await el('.dispatch-content [href="#case-8"]').first().tap();
    const reels=el('[data-reel]');
    await expect(reels).toHaveCount(3);
    await reels.nth(0).tap();
    const saved=await reels.nth(0).textContent();
    await open('desk');
    await el('.dhero a[href$="#case-8"]').tap();
    await expect(reels.first()).toHaveText(saved);
    for(let i=0;i<3;i++) for(let j=i===0?1:0;j<3;j++)await reels.nth(i).tap();
    await el('#verify').tap();
    await expect(el('#extra textarea')).toBeVisible();
    await el('#share-file').tap();
    assert.equal(await el('body').evaluate(()=>window.lastShare.url),archive+'share/case-8.html');
    await open('desk');
    await expect(el('.dmeter progress')).toHaveAttribute('value','1');
    await expect(el('.dhero a[href$="#case-8"]')).toHaveCount(0);
  });
  await t.test('terminal, referral code, night setting, RTL/LTR and three real visits',async()=>{
    await page.goto(archive+'#terminal');
    await cmd('TRACE');
    await expect(el('#dout')).toContainText('03:17');
    await cmd('RAVEN-08');
    await expect(el('#dout a')).toHaveAttribute('href',archive+'#case-8');
    await cmd('invalid');
    assert.equal(await el('#dout').evaluate(n=>n.getAnimations().length),0);
    await el('#dquiet').tap();
    await expect(el('html')).toHaveAttribute('data-quiet','');
    await el('#dlang').tap();
    await expect(el('html')).toHaveAttribute('dir','ltr');
    await cmd('eye');
    await expect(el('#dout a')).toHaveAttribute('href',/#map$/);
    for(const path of ['#home-arcade','episodes/','deleted-name/']){
      await page.goto(home+path);
      await el('body').waitFor();
      await expect(el('html')).toHaveAttribute('data-quiet','');
    }
    await page.goto(archive+'?lang=en#terminal');
    await cmd('eye');
    await expect(el('#dout a')).toHaveAttribute('href',/#eye$/);
    await el('#dout a').tap();
    await expect(el('h1')).toHaveText('RAVEN-EYE-17');
    await el('#dquiet').tap();
    await open('terminal');
    const night=await el('body').evaluate(async()=>{
      const {execute}=await import('./terminal.js');
      return [3,14].map(h=>execute('night',true,new Date(2026,0,1,h)).line);
    });
    assert.match(night[0],/Shift over/);
    assert.match(night[1],/Return/);
  });
  await t.test('fade, mood selection, audio spectrum and uninterrupted navigation',async()=>{
    await page.goto(archive+'#map');
    await expect(el('.dmap')).toBeVisible();
    const track=await page.locator('#site-soundtrack').elementHandle();
    await page.locator('#music-toggle').tap();
    await page.waitForFunction(()=>!document.querySelector('#site-soundtrack').paused);
    await page.locator('#music-settings-label').tap();
    await page.locator('#music-explain').tap();
    await expect(page.locator('#music-tip')).toBeVisible();
    await page.locator('#music-explain').tap();
    await page.locator('.mix-tools summary').tap();
    await page.locator('#music-fade').check();
    await page.locator('#music-scope').check();
    await page.locator('#music-mood').selectOption('2');
    await expect(page.locator('#music-track-picker')).toHaveValue('5');
    await expect(page.locator('#music-mood')).toHaveValue('2');
    await expect(page.locator('#music-track-picker option')).toHaveCount(6);
    await page.waitForFunction(()=>document.querySelector('.mix-tools canvas').getContext('2d').getImageData(0,0,608,99).data.some(Boolean));
    await page.locator('#music-next').tap();
    await expect(page.locator('#music-track-picker')).toHaveValue('8');
    await expect(page.locator('.mix-tools output')).toHaveText('2');
    await page.locator('#music-settings-label').tap();
    await open('shorts');
    await expect(el('.rs-cover')).toHaveCount(25);
    assert.ok(await track.evaluate(node=>node===document.querySelector('#site-soundtrack')&&!node.paused));
    await page.locator('#music-toggle').tap();
  });
  await t.test('standalone and homepage shortcuts avoid writing fields',async()=>{
    await page.goto(home+'#home-arcade');
    await el('#home-query').fill('tmen');
    await expect(el('#rvnTerminal')).toBeHidden();
    await el('#desk-share').focus();
    await page.keyboard.press('t');
    await expect(el('#rvnTerminal')).toBeVisible();
    await el('#rvnTermInput').fill('RAVEN-03');
    await el('#rvnTermInput').press('Enter');
    await expect(el('#rvnTermOutput a')).toHaveAttribute('href',archive+'#case-3');
    await el('#rvnTermOutput a').tap();
    await expect(inside('.dc-head')).toBeVisible();
    await page.goto(home+'lab/palette/');
    await page.locator('#pal button').first().waitFor({state:'attached'});
    const prevented=await page.evaluate(()=>['body','#pal','#pal button','#gen'].map(sel=>{
      const event=new KeyboardEvent('keydown',{bubbles:true,cancelable:true,code:'Space',key:' '});
      document.querySelector(sel).dispatchEvent(event);
      return event.defaultPrevented;
    }));
    assert.deepEqual(prevented,[false,true,false,false]);
  });
  await t.test('night drafts survive reload, completed sessions leave the resume list',async()=>{
    const base=home+'late-night/';
    const resume=()=>page.evaluate(async()=>(await import('../dispatch/state.js')).resume());
    await page.goto(base+'floor-13.html');
    await page.locator('[data-focus-key="mc-hint"]').click();
    await page.locator('#f13-suspect-guard').check();
    await page.reload();
    await expect(page.locator('#f13-suspect-guard')).toBeChecked();
    await expect(page.locator('.mc-hints p')).toHaveCount(1);
    assert.equal(await resume(),base+'floor-13.html');
    await page.locator('#f13-reason-manual-station').check();
    await page.locator('[data-focus-key="f13-submit"]').click();
    await expect(page.locator('.mc-result')).toBeVisible();
    assert.equal(await resume(),'');
    await page.reload();
    await expect(page.locator('.mc-result')).toBeVisible();
    assert.equal(await resume(),'');
    await page.locator('[data-focus-key="mc-replay"]').click();
    await page.locator('.mc-reset-dialog .primary').click();
    assert.equal(await resume(),base+'floor-13.html');
  });
  assert.deepEqual(errors,[]);
});

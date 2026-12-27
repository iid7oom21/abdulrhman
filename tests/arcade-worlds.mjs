// node --test tests/arcade-worlds.mjs. Optional ARCADE_URL targets a running server.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
import {base, serveArcade} from './arcade-fixture.cjs'

test('the arcade directory, ten interactive worlds, and earned endings on a small phone',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:320,height:720},hasTouch:true,isMobile:true})
  await serveArcade(page)
  page.setDefaultTimeout(5200)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const el=s=>page.locator(s)
  const tap=label=>page.getByRole('button',{name:label,exact:true}).tap()
  const width=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const move=async (box,x,y)=>page.mouse.move(box.x+x*box.width,box.y+y*box.height,{steps:8})
  await page.goto(base)
  await width()
  assert.equal(await el('#shelf a').count(),100)
  const portraits=await el('#shelf .game img').evaluateAll(async images=>{
    await Promise.all(images.map(img=>{img.loading='eager';return img.decode()}))
    return new Set(images.map(img=>img.currentSrc)).size
  })
  assert.equal(portraits,100)
  await el('#filter').selectOption('9')
  assert.equal(await el('#shelf a').count(),10)
  await el('#filter').selectOption('all')
  await el('#query').fill('١٠٠')
  assert.equal(await el('#shelf a').count(),1)
  await el('#shelf a').tap()
  await el('#controls a').first().waitFor()
  assert.equal(await el('#controls a').count(),3)
  await el('#back').tap()
  await el('#query').fill('الغراب')
  await el('#shelf a[href="#91"]').tap()
  for(let id=91;id<=100;id++)await t.test('game '+id,async()=>{
    if(!page.url().endsWith('#'+id))await page.goto(base+'#'+id)
    await page.waitForFunction(id=>location.hash==='#'+id && document.querySelector('#serial').textContent===id+' / 100' && document.querySelector('#stage.world'),id)
    await width()
    switch(id){
      case 91:
        for(let i=0;i<3;i++)await el('.guide').first().tap()
        break
      case 92:
        for(const label of ['اقترب من اللوحة','ادخل اللوحة','المصباح','اخرج من اللوحة','علّق المصباح'])await tap(label)
        break
      case 93:{
        const box=await el('canvas').boundingBox()
        assert.ok(box.width<=320)
        await move(box,95/800,374/500)
        await page.mouse.down()
        for(const [x,y] of [[173,152],[346,202],[477,93],[547,330],[706,294]])await move(box,x/800,y/500)
        await page.mouse.up()
        break
      }
      case 94:
        for(let i=0;i<3;i++){
          await el('.drop').nth(i).tap()
          await tap('ارجع للنافذة')
        }
        break
      case 95:
        await tap('ارفع الجناحين')
        await tap('ثبّت الريشة')
        assert.equal(await el('#stage g').nth(1).locator('path').count(),5)
        break
      case 96:{
        const box=await el('#stage').boundingBox()
        for(const [x,y] of [[.11,.35],[.89,.65]]){
          await move(box,x,y)
          await page.mouse.down()
          await move(box,.5,y)
          await page.mouse.up()
        }
        break
      }
      case 97:
        for(let i=0;i<3;i++)await el('.portal').first().tap()
        break
      case 98:
        for(const label of ['المفتاح','الورقة','عين الغراب']){
          await tap(label)
          await el('video').waitFor()
          if(label==='المفتاح'){
            await tap('صوت اللعبة')
            assert.ok(await el('audio').evaluate(a=>a.muted))
            await tap('الصوت مغلق')
          }
          await tap('ارجع للغلاف')
          assert.ok(await el('audio').evaluate(a=>a.paused))
        }
        break
      case 99:
        await tap('الشمس')
        await el('#controls input').focus()
        for(let i=0;i<14;i++)await page.keyboard.press('ArrowUp')
        for(const name of ['الشمس','العين','الساعة'])await tap(name)
        break
      case 100:
        for(let i=0;i<3;i++)await tap('ضع القطعة')
        await tap('اعكس الترتيب')
        await tap('اعرض النهاية')
        assert.equal(await el('.finish').textContent(),'RAVEN')
        break
    }
    await el('#win').waitFor()
    assert.equal(await el('#progress').textContent(),(id-90)+' / 100')
    await width()
    if(id<100)await el('#next').tap()
  })
  const ending=await el('#win p').textContent()
  await page.reload()
  for(let i=0;i<3;i++)await tap('ضع القطعة')
  await tap('اعرض النهاية')
  assert.notEqual(await el('#win p').textContent(),ending)
  await el('#back').tap()
  await el('#filter').selectOption('done')
  assert.equal(await el('.game.done').count(),10)
  assert.deepEqual(errors,[])
})

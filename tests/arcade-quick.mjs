// node --test tests/arcade-quick.mjs. Optional ARCADE_URL targets a running server.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
import {base, serveArcade} from './arcade-fixture.cjs'

test('all ten quick challenges can be completed on mobile',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
  t.after(()=>browser.close())
  const ctx=await browser.newContext({viewport:{width:360,height:800},hasTouch:true,isMobile:true})
  // Fix wind, colour and optical sequences while leaving the actual physics intact.
  await ctx.addInitScript(()=>{Math.random=()=>0})
  await serveArcade(ctx)
  for(let id=81;id<=90;id++)await t.test('game '+id,async()=>{
    const page=await ctx.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(3000)
    try{
      const start=new Date('2026-02-03T10:00:00Z')
      await page.clock.install({time:start})
      await page.clock.pauseAt(new Date(+start+2000))
      await page.goto(base+'#'+id)
      await page.locator('#stage :is(canvas,button)').first().waitFor()
      await page.clock.runFor(80)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      const button=page.locator('#controls button').first()
      async function tap(el,x=.5,y=.5){
        const box=await el.boundingBox()
        await page.touchscreen.tap(box.x+x*box.width,box.y+y*box.height)
      }
      const canvas=(x,y)=>tap(page.locator('#stage canvas'),x/720,y/420)
      const tick=ms=>page.clock.runFor(ms)
      if(id===81){
        await canvas(360,280);await tick(550);await tap(button);await tick(550);await canvas(360,280)
        await tick(600)
        await button.focus();await page.keyboard.down('Space');await tick(1010);await page.keyboard.up('Space')
        await tick(560)
        await tap(button);await tick(120);await tap(button);await tick(710);await tap(button);await tick(120);await tap(button)
      }else if(id===82){
        await tap(button)
        for(let n=1;n<6;n++){
          const fall=(368-38*n-95)/480
          const delay=(590-360-60*fall)/206
          await tick(Math.round((delay+(fall+38/480))*1000)+8)
          await tap(button)
        }
        await tick(500)
      }else if(id===83){
        await tap(button)
        for(let n=0;n<12;n++)await canvas(280,135)
      }else if(id===84){
        await canvas(140,98);await tap(button);await tick(8400)
      }else if(id===85){
        for(const [x,y] of [[0,0],[1,0],[3,0],[2,2],[0,3]])await canvas(65+x*78,91+y*78)
      }else if(id===86){
        await tap(button)
        for(let i=0;i<5;i++)await canvas(130+i%4*152,145+Math.floor(i/4)*174)
      }else if(id===87){
        for(const [from,to] of [[0,1],[0,2],[2,0],[1,2]]){
          assert.equal(await page.locator('#win').isVisible(),false)
          await canvas(118+from*240,287);await canvas(118+to*240,287)
        }
      }else if(id===88){
        await canvas(202,293);await canvas(452,293);await tap(button);await tick(2200)
      }else{
        const path=id===89?[7,2,1,6,5,10,11,16,17,12]:[10,13,23,24]
        for(const i of path)await tap(page.locator('#stage button').nth(i))
      }
      await page.locator('#win').waitFor()
      assert.deepEqual(errors,[])
    }finally{await page.close()}
  })
  const totals=await ctx.newPage()
  await totals.goto(base)
  assert.equal(await totals.locator('#progress').textContent(),'10 / 100')
  await totals.close()
})

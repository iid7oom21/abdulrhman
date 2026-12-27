// node --test tests/arcade-spaces.mjs. Optional ARCADE_URL targets a running server.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium} = createRequire(import.meta.url)('playwright')
import {base, serveArcade} from './arcade-fixture.cjs'

// Zero-based button positions in DOM order. Each route is played through the UI.
const routes={
  2:'101012110111',3:'11112224',4:'0023',5:'2031',8:'0323',9:'033233033',
  10:'333001110033334',11:'0011110000',12:'11334',13:'010011001100',14:'0212',
  15:'11123211',16:'2021',17:'12333',18:'1300',19:'12',20:'00001121',
  21:'30103232',22:'0122101',24:'0220022',25:'01000',26:'2002202',27:'00011011',
  28:'001122333',29:'1002201',30:'0002111111110000'
}

test('all thirty spatial, time and driving challenges can be completed on a phone', async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:360,height:800},hasTouch:true,isMobile:true})
  await serveArcade(page)
  const errors=[]
  page.on('pageerror',exception=>errors.push(exception.message))
  page.setDefaultTimeout(3000)
  const buttons=page.locator('#controls button')
  const press=i=>buttons.nth(Number(i)).tap()
  const play=async route=>{for(const i of route)await press(i)}
  for(let id=1;id<=30;id++)await t.test('game '+id,async()=>{
    await page.goto(base+'#'+id)
    await page.waitForFunction(id=>document.querySelector('#serial').textContent.startsWith(String(id).padStart(2,'0'))&&document.querySelector('#controls button'),id)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(id===1){
      for(const i of '010101'){await press(i);await page.waitForTimeout(690)}
    }else if(id===6){
      for(let index=0;index<3;index++){
        await page.waitForFunction(i=>document.querySelectorAll('#stage svg g rect')[i*2].getAttribute('stroke')==='#8ce4c2',index,{timeout:4500})
        await press(0)
      }
    }else if(id===7){
      const box=await page.locator('#stage svg').boundingBox()
      const point=(x,y)=>[box.x+x*box.width/720,box.y+y*box.height/460]
      for(const [start,...steps] of [[[140,229],[580,229]],[[140,318],[400,300],[580,135]]]){
        await page.mouse.move(...point(...start))
        await page.mouse.down()
        for(const step of steps)await page.mouse.move(...point(...step),{steps:8})
        await page.mouse.up()
      }
    }else if(id===23){
      for(const [i,d] of [...'0211220'].entries()){
        if(i)await page.waitForFunction(n=>document.querySelector('#stage svg g rect:last-of-type').getAttribute('x')==String(49+86*n),i)
        await press(d)
      }
    }else await play(routes[id])
    await page.locator('#win').waitFor({timeout:id===12?12500:3500})
    assert.equal(await page.locator('#stage').getAttribute('inert'),'')
  })
  assert.deepEqual(errors,[])
  assert.equal(await page.locator('#progress').textContent(),'30 / 100')
})

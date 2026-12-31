// Play through all night and multiplayer games, including real touch targets,
// hidden hand-offs, time-based role changes and keyboard cooperation.
// CHROMIUM_PATH=/usr/bin/chromium node --test tests/arcade-night.mjs
// Set ARCADE_URL to run against a deployed copy instead of the local files.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
import {base, serveArcade} from './arcade-fixture.cjs'

test('night mysteries and shared-device arcade', async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
  t.after(()=>browser.close())

  async function game(id, play) {
    await t.test('game '+id, async()=>{
      const page=await browser.newPage({viewport:{width:360,height:800},hasTouch:true,isMobile:true})
      try {
        const errors=[]
        page.on('pageerror',error=>errors.push(error.message))
        page.setDefaultTimeout(3500)
        await serveArcade(page)
        // Reproducible visitors, house shifts and item distribution.
        await page.addInitScript(n=>{Math.random=()=>n}, id===59?.99:0)
        if(id===73)await page.clock.install()
        await page.goto(base+'#'+id)
        await page.locator('.rn-table').waitFor()
        const button=(s,within=page)=>within.getByRole('button',{name:s,exact:true}).first().tap()
        const series=async(...actions)=>{for(const s of actions)await button(s)}
        const tiles=async route=>{
          for (const index of route)await page.locator('.rn-floor>*').nth(index).tap()
        }
        const layout=async()=>assert.ok(await page.locator('#stage').evaluate(e=>e.scrollWidth<=e.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth),'mobile layout fits')
        await layout()
        await play({page,button,series,tiles,layout})
        await page.locator('#win').waitFor()
        if (id>=51 && id<=60) {
          const endings = [
            "كلّ من عبر الباب طابق ختمه سجلّ السكان.",
            "من نافذة القطار، كان تبدّل رمزين كافيًا لتعرف أين تنزل.",
            "يتوقف صرير الخشب. بقي كرسيان لا اسم لهما.",
            "تركت الغرف تتبدّل وراءك، ووجدت أخيرًا بابًا تعرف إلى أين يؤدّي.",
            "التفصيلان اللذان كادا يختفيان هما ما أعاد للغرفة ملامحها.",
            "على رفّ الغد، لم تبقَ حتى المظلّة.",
            "اتّفقت العدّادات الثلاثة على رقم واحد، وبقي النور مضاءً.",
            "بخطوةٍ خلفك، كان ظلك يصل إلى ما مررتَ به دون أن تراه.",
            "عند المخرج، خطوتَ خطوةً لم يسبقك صوت المذيع إليها.",
            "يرفع الضيف الغطاء ويبدأ بالعزف. عاد عازف الفندق بعد غياب ثلاثين عامًا."
          ]
          assert.ok((await page.locator('#win p').first().textContent()).endsWith(endings[id-51]))
        }
        await layout()
        assert.deepEqual(errors,[])
        assert.equal(await page.locator('#progress').textContent(),'1 / 100')
      } finally { await page.close() }
    })
  }

  await game(51,async({series})=>series('ارفض الدخول','افتح الباب','ارفض الدخول','افتح الباب','افتح الباب'))
  await game(52,async({series})=>series('اركب القطار','ابقَ','انزل','الخط التالي','ابقَ','انزل'))
  await game(53,async({page,button})=>{
    for(let i=0;i<3;i++){
      const people=(await page.locator('.rn-head').last().textContent()).split(' ثم ')
      for(const name of people.slice(1)){await button(name);await button('فارغ')}
      await button('قدّم العشاء')
    }
  })
  await game(54,async({tiles,button})=>{await button('ضع علامة');await tiles([3,4,7,4,1,2])})
  await game(55,async({page,button})=>{
    for(let i=0;i<2;i++){
      await button('أدر ظهرك')
      await page.locator('.rn-grid button').first().tap()
    }
  })
  await game(56,async({page,button})=>{
    for(const [day,i] of [['بعد غد',0],['غدًا',0],['اليوم',1],['غدًا',0],['بعد غد',0],['اليوم',0]]){
      await button(day)
      await page.locator('.rn-grid').last().locator('button').nth(i).tap()
    }
  })
  await game(57,async({page,button})=>{
    for(let i=0;i<3;i++)await button('+',page.locator('.rn-card').first())
    await button('جرّب مجددًا')
    assert.equal(await page.locator('#controls button').count(),0)
    for(const [i,delta] of [[0,-2],[1,2],[2,3]]){
      for(let j=0;j<Math.abs(delta);j++)await button(delta<0?'−':'+',page.locator('.rn-card').nth(i))
    }
  })
  await game(58,async({tiles})=>tiles([5,10,11,12,17,22,23,24,19,14,9,14,19,24,23,22,17,12,11]))
  await game(59,async({tiles})=>tiles([15,10,5,0,1,2,3,4]))
  await game(60,async({page,button})=>{
    for(const pairs of [[4,0,1,2],[3,5,4,1],[1,5]]){
      for(const i of pairs)await page.locator('.rn-grid button').nth(i).tap()
      await button('استقبل الضيف')
    }
  })
  await game(71,async({series})=>series('جاهز','أخفِ الخريطة','جاهز','→','↓','↓','→','→','↓','→','↓'))
  await game(72,async({series})=>series('حبـل · 4','تمر · 1','ماء · 3','غطاء · 2','انطلقوا'))
  await game(73,async({page,series,layout})=>{
    await series('ابدأ الوردية')
    await layout()
    await series('لحم','شواية','دقيق','مقلاة','خضار','قدر','خضار','قدر','خضار','قدر')
    await page.clock.fastForward(30200)
    assert.match(await page.locator('.rn-grid .rn-card').first().innerText(),/الطبخ/)
    await series('خضار','قدر')
  })
  await game(74,async({page,series})=>{
    await series('جاهز')
    const bounds=await page.locator('canvas').boundingBox()
    await page.mouse.move(bounds.x+20,bounds.y+30)
    await page.mouse.down()
    await page.mouse.move(bounds.x+100,bounds.y+80)
    await page.mouse.up()
    await series('أخفِ الاسم','جاهز','برج الشمس')
  })
  await game(75,async({page,series})=>{
    await series('جاهز','أزرق فقط','جاهز')
    for(const i of [0,3])await page.locator('.rn-grid').first().locator('button').nth(i).tap()
    await series('أزرق فقط')
  })
  await game(76,async({series})=>{
    for(let i=0;i<3;i++)await series('جاهز','1','جاهز','0',i===2?'النتيجة':'الصندوق التالي')
  })
  await game(77,async({page,series})=>{
    for(const [i,j] of [[2,2],[1,0],[0,0]]){
      for(const n of [i,j]){
        await series('جاهز')
        await page.locator('.rn-table button').nth(n).tap()
      }
      if(i!==0)await series('المعبر التالي')
    }
  })
  await game(78,async({page,layout})=>{
    await layout()
    for(const k of 'waassassaa')await page.keyboard.press(k)
  })
  await game(79,async({page,button})=>{
    for(const line of ['في ليلة قمر','قمر فوق مدينة','مدينة بلا شوارع','شوارع من ضوء']){
      await page.locator('.rn-input').fill(line);await button('أضف السطر')
    }
    await button('اختم الحكاية')
  })
  await game(80,async({page})=>{
    for(const [first,second,n] of [['d','ArrowRight',3],['w','ArrowUp',1],['a','ArrowLeft',2],['s','ArrowDown',3],['d','ArrowRight',3],['w','ArrowUp',1]]){
      for(let i=0;i<n;i++){await page.keyboard.press(first);await page.keyboard.press(second)}
    }
  })
})

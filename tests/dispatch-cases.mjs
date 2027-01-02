// Exercise the archive through the same dispatch router and local assets used on Pages.
// CHROMIUM_PATH=/usr/bin/chromium node --test tests/dispatch-cases.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFile } from 'node:fs/promises'
const { chromium }=createRequire(import.meta.url)('playwright')
const site='http://127.0.0.1/raven/dispatch/content.html'
const root=fileURLToPath(new URL('../',import.meta.url))

test('dispatch case exercises, records, replay, notes and local card export',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:340,height:800},hasTouch:true,isMobile:true})
  page.setDefaultTimeout(4500)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/*',route=>{
    const {origin,pathname}=new URL(route.request().url())
    const path=resolve(root,'.'+pathname)
    if(origin!==new URL(site).origin||!path.startsWith(root))return route.abort()
    // Run the full standalone layout without contacting the optional remote assistant.
    if(pathname==='/raven/assistant/config.json')return route.fulfill({json:{schemaVersion:1,endpoint:''}})
    return route.fulfill({path})
  })
  await page.addInitScript(()=>{
    window.won=[]
    window.notes=0
    const playNote=OscillatorNode.prototype.start
    OscillatorNode.prototype.start=function(...args){
      window.notes++
      return playNote.apply(this,args)
    }
    window.sounds=[]
    addEventListener('dispatch-win',evt=>window.won.push(evt.detail.id))
    document.addEventListener('play',evt=>window.sounds.push(evt.target.src),true)
    const original=HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play=function(){
      this.addEventListener('playing',()=>window.sounds.push(this.currentSrc),{once:true})
      return original.call(this)
    }
    Math.random=()=>.12
  })
  await page.clock.install()
  await page.goto(site+'#cases')
  const loc=selector=>page.locator(selector)
  const btn=name=>page.getByRole('button',{name,exact:true})
  const click=async(...labels)=>{for(const label of labels)await btn(label).first().tap()}
  const nth=(selector,i)=>loc(selector).nth(i).tap()
  const range=async(index,value)=>loc('input[type=range]').nth(index).fill(String(value))
  const checkLayout=async()=>{
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('.dc').scrollWidth<=document.querySelector('.dc').clientWidth+1),'mobile layout fits')
  }
  const open=async id=>{
    await page.evaluate(id=>{location.hash='case-'+id},id)
    await loc('.dc-head .dc-tag').filter({hasText:String(id).padStart(2,'0')}).waitFor()
    await checkLayout()
  }
  const game=async(id,play)=>{
    await t.test('case '+id,async()=>{
      await open(id)
      await play()
      await loc('.dc-result').waitFor()
      await checkLayout()
      assert.equal(await page.evaluate(()=>window.won.at(-1)),id)
      assert.ok(await page.evaluate(id=>JSON.parse(localStorage['raven.dispatch.wins.v1']).includes(id),id))
      assert.equal(await page.evaluate(id=>JSON.parse(localStorage['raven.dispatch.progress.v1']||'{}')[id],id),undefined)
    })
  }
  await loc('.dc-tile').first().waitFor()
  assert.equal(await loc('.dc-tile').count(),25)
  await checkLayout()
  await click('صوت')
  assert.equal(await loc('.dc-tile').count(),4)
  await game(1,async()=>{
    await click('ابدأ · 20 ثانية')
    await page.clock.runFor(20500)
    await click('تدريب بلا مؤقّت')
    await nth('.dc-shot',1)
  })
  await game(2,async()=>{
    for(const i of [2,3,1]){
      await click('استمع إلى المقطع '+i)
      await page.waitForFunction(i=>window.sounds.some(src=>src.endsWith('whisper-'+(i-1)+'.mp3')),i)
      await click('أضف '+i)
    }
    await click('اسمع الترتيب','ثبّت التسجيل')
  })
  await game(3,async()=>{
    const b=await loc('.dc-paper').boundingBox()
    await page.touchscreen.tap(b.x+b.width*.27,b.y+b.height*.82)
    await click('اقرأ الهامش')
  })
  await game(4,async()=>{
    await click('ابدأ الدقيقتين')
    const shot=()=>loc('.dc-watch-frame').getAttribute('data-shot')
    assert.equal(await shot(),'0')
    await click('اكتم الصوت')
    const muted=await page.evaluate(()=>window.notes)
    assert.ok(muted>0)
    await page.clock.runFor(60000)
    assert.equal(await shot(),'3')
    assert.equal(await loc('.rs-guide').getAttribute('data-rs-mood'),'danger')
    await click('أتتبّع الإشعار')
    await page.clock.runFor(19000)
    assert.equal(await shot(),'6')
    await page.clock.runFor(41000)
    assert.equal(await page.evaluate(()=>window.notes),muted,'watch mute covers the ending music')
  })
  await game(5,async()=>{
    await nth('.dc-point',0)
    await page.reload()
    await loc('.dc-found').first().waitFor()
    assert.equal(await loc('.dc-found').count(),2,'both prints marked on reload')
    await nth('.dc-point',2)
    await nth('.dc-point',5)
  })
  await game(6,async()=>click('الحارس','أعد الحركة من هذه الزاوية','شريط الحارس'))
  await game(7,async()=>{
    await click('شغّل إشارة الرصيف')
    await page.clock.runFor(8500)
    assert.equal(await loc('.dc-lights span').count(),3)
    await click('نور')
  })
  await game(9,async()=>{
    for(const i of [0,3,1,4,2,5])await nth('.dc-stringboard button',i)
    await click('الرصيف ثم المكتب ثم البهو')
  })
  await game(10,async()=>{
    await click('ابدأ الدقيقتين','تقدّم إلى الحدث')
    assert.equal(await loc('.dc-watch-frame').getAttribute('data-shot'),'10')
    assert.doesNotMatch(await loc('.dc-caption').innerText(),/على جرسك/)
    await click('أقرع الجرس','تقدّم إلى الحدث','ألتقط الورقة','تقدّم إلى الحدث','أنتظر في الرصيف','تقدّم إلى الحدث')
    assert.match(await loc('.dc-result').innerText(),/صاحب التذكرة/)
  })
  await game(11,async()=>{
    await nth('.dc-dialogue',2)
    await click('اعتمد القطع')
  })
  await game(12,async()=>{
    await click('كاميرا المدخل الشمالي','شهادة الزائر')
    await btn('شهادة الزائر').last().tap()
  })
  await game(13,async()=>{
    await range(0,6.3)
    await click('شغّل المونتاج')
    await page.clock.runFor(8500)
    await click('ثبّت القطع')
  })
  await game(14,async()=>{
    for(let i=0;i<5;i++)await click(i%2?'دليل كافٍ':'مجرّد انطباع',i===4?'أغلق الملف':'الحكم التالي')
  })
  await game(15,async()=>{
    for(const i of [3,1,2,0])await nth('.dc-frames:first-of-type button',i)
    await click('اعرض النسخة')
    await page.clock.runFor(4000)
  })
  await game(16,async()=>{
    await click('تكبير تذكرة مثقوبة','اعزل هذا الغرض')
  })
  await game(17,async()=>click('يونس','أين كنت عند الثالثة؟','من وقّع سجلّ البوابة؟','هل وقّعت عن بُعد؟','سجّل التناقض'))
  await game(18,async()=>click('الجسر المكشوف · 3 د','ممرّ الصالة · 4 د','نفق المشاة · 4 د','اعتمد السجلّ'))
  await game(19,async()=>{
    await nth('.dc-shot',1)
    await click('اعتمد الافتتاحية')
  })
  await game(20,async()=>{
    await click('استمع إلى التسجيل')
    await nth('.dc-map',2)
  })
  await game(21,async()=>{
    await range(0,-13)
    await click('جرّب فتح الخزنة')
  })
  await game(22,async()=>{
    await nth('.dc-duo button',2)
    await nth('.dc-duo button',3)
    await click('مروان')
  })
  await game(23,async()=>{
    for(let i=0;i<3;i++)await click('استمع إلى أ','استمع إلى ب','اختر أ')
  })
  await t.test('private notes, saved draft and comparison',async()=>{
    await loc('.dc textarea').fill('السطر الأول <img>')
    await click('احفظ فرضيتي')
    await loc('.dc textarea').fill('مسودة ثانية')
    await open(24)
    await loc('select.dc-input').selectOption('case-23')
    assert.equal(await loc('.dc textarea').inputValue(),'مسودة ثانية')
    await click('احفظ فرضيتي')
    assert.equal(await loc('.dc-note').count(),2)
    assert.equal(await loc('.dc-note img').count(),0)
    await btn('حذف').first().tap()
    await click('تأكيد الحذف')
    assert.equal(await loc('.dc-note').count(),1)
  })
  await t.test('ranks count distinct solves, PNG has portrait dimensions',async()=>{
    await open(25)
    assert.equal(await loc('.dc-checks .dc-main').count(),22)
    assert.match(await loc('.dc-emblem').innerText(),/أمين أرشيف/)
    const [file]=await Promise.all([page.waitForEvent('download'),click('نزّل بطاقة PNG')])
    const data=await readFile(await file.path())
    assert.equal(data.readUInt32BE(16),1080)
    assert.equal(data.readUInt32BE(20),1350)
    await open(4)
    await click('تقدّم إلى الحدث','أطفئ الشاشة','تقدّم إلى الحدث')
    await open(25)
    assert.equal(await loc('.dc-checks .dc-main').count(),22)
  })
  assert.deepEqual(errors,[])
})

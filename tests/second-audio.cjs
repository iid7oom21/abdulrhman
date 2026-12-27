const test=require('node:test')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {resolve}=require('node:path')
const {readFileSync}=require('node:fs')
const {execFileSync}=require('node:child_process')
const root=resolve(__dirname,'..')
const site='http://127.0.0.1/raven/dispatch/content.html'

test('second series • soundlab recordings have the declared lengths',()=>{
  for(const [name,d] of Object.entries({ring1:5,ring2:5,ring3:5,story:300,pod:180,unfolded:6,backwards:6,mail1:15,mail2:15,mail3:15,mail4:17,chapter:72.88,side:28})){
    const data=execFileSync('ffmpeg',['-v','error','-i',resolve(root,'raven/dispatch/soundlab/audio',name+'.mp3'),'-ac','2','-ar','8000','-f','s16le','pipe:1'],{maxBuffer:12e6})
    assert.equal(data.length,32000*d,name)
    if(name==='side'){
      const side=(start,n,channel)=>{
        let value=0
        for(let i=start*8000;i<(start+n)*8000;i++)value+=Math.abs(data.readInt16LE(i*4+2*channel))
        return value
      }
      assert.ok(side(0,4,1)>side(0,4,0)*2)
      assert.ok(side(22,4,0)>side(22,4,1)*2)
    }
  }
})

test('second series • play all 20 soundlab experiences through the dispatch router',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:340,height:790},isMobile:true,hasTouch:true})
  page.setDefaultTimeout(7000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',entry=>{if(entry.type()==='error')errors.push(entry.text()+' '+entry.location().url)})
  await page.route('**/*',async route=>{
    const request=route.request()
    const {origin,pathname}=new URL(request.url())
    const path=resolve(root,'.'+pathname)
    if(pathname==='/api/visitor/status')return route.fulfill({headers:{'access-control-allow-origin':'*'},json:{available:false}})
    if(origin!==new URL(site).origin||!path.startsWith(root+'/'))return route.abort()
    if(path.endsWith('.mp3')){
      const data=readFileSync(path)
      const range=request.headers().range?.match(/bytes=(\d+)-/)
      if(range){
        const a=Number(range[1])
        return route.fulfill({status:206,headers:{'content-range':'bytes '+a+'-'+(data.length-1)+'/'+data.length,'accept-ranges':'bytes'},contentType:'audio/mpeg',body:data.subarray(a)})
      }
    }
    return route.fulfill({path})
  })
  const field=page.locator('.wave-soundlab')
  const tap=name=>field.getByRole('button',{name,exact:true}).first().tap()
  const press=async(...buttons)=>{for(const b of buttons)await tap(b)}
  const waitText=text=>field.getByText(text,{exact:true}).first().waitFor()
  const play=async (name='تشغيل')=>{
    await tap(name)
    await page.waitForFunction(()=>{const a=document.querySelector('.sl-media');return a&&!a.paused&&a.currentTime>0})
  }
  const fit=async()=>assert.ok(await field.evaluate(e=>e.scrollWidth<=e.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth))
  await page.goto(site+'#entry-121')
  const check=async(id,actions)=>{
    await t.test('entry '+id,async()=>{
      await page.evaluate(id=>{location.hash='entry-'+id},id)
      await page.locator('.wave-bar').filter({hasText:String(id)}).waitFor()
      await field.locator('.sl-stack').first().waitFor()
      await fit()
      await actions()
      await fit()
      await page.waitForFunction(id=>JSON.parse(localStorage['raven.dispatch.wave.v1']||'[]').includes(id),id)
    })
  }
  await check(121,async()=>{
    await tap('شغّل المذياع')
    await waitText('أطفئ المذياع')
    await press('89.3','97.6','104.2')
    await tap('أطفئ المذياع')
  })
  await check(122,async()=>{
    for(let i=0;i<4;i++){
      await field.locator('.sl-boxes button').nth(i).tap()
      await page.waitForFunction(()=>{const a=document.querySelector('.sl-media');return !a.paused&&a.currentTime>0})
      await field.locator('audio').evaluate(a=>{a.currentTime=a.duration-.09})
      await page.waitForFunction(()=>document.querySelector('.sl-media').ended)
    }
  })
  await check(123,async()=>{
    await tap('تشغيل المزيج')
    await waitText('أوقف الصوت')
    await field.locator('.sl-range').first().fill('72')
    await tap('احفظ التوازن')
  })
  await check(124,async()=>{
    await play('اللحن المفرد')
    await field.locator('.sl-range').fill('8')
    await play('التوزيع السينمائي')
    assert.ok(await field.locator('.sl-media').evaluate(a=>a.currentTime>7.9))
  })
  await check(125,async()=>{await play('شغّل بالعكس');await tap('المنارة')})
  await check(126,async()=>{
    assert.equal(await field.locator('a[download]').count(),3)
    const [file]=await Promise.all([page.waitForEvent('download'),field.locator('a[download]').nth(2).tap()])
    assert.equal(file.suggestedFilename(),'RAVEN-ring3.mp3')
  })
  await check(127,async()=>{await play();await tap('الطابق 3')})
  await check(128,()=>play())
  await check(129,async()=>{await play();assert.ok(await field.locator('audio').evaluate(a=>a.loop))})
  await check(130,async()=>{
    await tap('اسمع الطبقة')
    await waitText('أوقف الصوت')
    await press('نبض الآلة','صدى الرصيف')
  })
  await check(131,async()=>{
    await play('PLAY')
    await press('FF','REW','EJECT')
    assert.equal(await field.locator('.sl-media').evaluate(a=>a.paused),true)
    await tap('إدخال الشريط')
  })
  await check(132,async()=>{await play();await tap('4')})
  await check(133,async()=>{await play('بيانو صافٍ');await play('قطع وصدى')})
  await check(134,()=>play())
  await check(135,async()=>{
    await tap('فعّل نقرات المفاتيح')
    await field.locator('.sl-command').fill('TRACE')
    await tap('اكتم نقرات المفاتيح')
  })
  await check(136,async()=>{
    await play()
    await tap('لا يختفي الأثر')
    await field.locator('input[type=file]').nth(0).setInputFiles(resolve(root,'raven/dispatch/soundlab/audio/ring1.mp3'))
    await field.locator('input[type=file]').nth(1).setInputFiles({name:'test.lrc',mimeType:'text/plain',buffer:Buffer.from('[00:00.00]تجربة\n[00:04.00]ثانية')})
    await play()
    await waitText('تجربة')
    const [file]=await Promise.all([page.waitForEvent('download'),tap('نزّل التوقيت LRC')])
    assert.match(readFileSync(await file.path(),'utf8'),/تجربة/)
  })
  await check(137,()=>play())
  await check(138,async()=>{
    for(const [i,n] of [2,0,1].entries()){
      await play('اسمع '+(i+1))
      await field.locator('select').nth(i).selectOption({index:n+1})
    }
    await tap('اختبر الأقفال')
  })
  await check(139,async()=>{await play();await field.locator('.sl-btn').filter({hasText:'الشاشة'}).last().tap()})
  await check(140,async()=>{
    assert.equal(await field.locator('.sl-range').first().inputValue(),'72')
    await press('دراسة','احفظ التوازن')
  })
  await page.evaluate(()=>{location.hash='terminal'})
  const keyboard=page.locator('.soundlab-key-switch')
  await keyboard.waitFor()
  assert.equal(await keyboard.getAttribute('aria-pressed'),'false')
  await keyboard.tap()
  await page.locator('#din').fill('HELP')
  await page.evaluate(()=>{location.hash='entry-135'})
  await field.locator('.sl-command').waitFor()
  assert.equal(await keyboard.getAttribute('aria-pressed'),'true')
  await keyboard.tap()
  assert.deepEqual(errors,[])
})

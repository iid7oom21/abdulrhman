import {btn,main,row,group,el,code,text,label,slider,clipURL,mark} from './deck.js'
import {cues} from './cues.js'

// Buffer loops stay sample-accurate and use per-channel gains on mobile browsers.
function loops(g,names,levels,onStart=()=>{},onStop=()=>{}){
  let context,channels=[],buffers,active=false,disposed=false
  const button=main('تشغيل المزيج',async()=>{
    if(active){stop();return}
    button.disabled=true
    button.textContent='جارٍ التحضير…'
    g.say('')
    try{
      context ||= new (window.AudioContext||window.webkitAudioContext)()
      await context.resume()
      buffers ||= await Promise.all(names.map(async name=>{
        const response=await fetch(clipURL(name),{signal:g.api.signal})
        if(!response.ok)throw Error('missing clip')
        return context.decodeAudioData(await response.arrayBuffer())
      }))
      if(disposed)return
      g.api.hold(true)
      active=true
      const start=context.currentTime+.04
      channels=buffers.map((buffer,i)=>{
        const gain=context.createGain()
        gain.gain.value=levels[i]
        gain.connect(context.destination)
        const source=context.createBufferSource()
        source.buffer=buffer
        source.loop=true
        source.connect(gain)
        source.start(start)
        return {source,gain}
      })
      button.textContent='أوقف الصوت'
      onStart(i=>Math.max(0,context.currentTime-start)%buffers[i].duration)
    }catch{
      if(!disposed){stop();g.say('تعذّر تحضير الصوت. تحقّق من تحميل المقاطع وأعد المحاولة.')}
    }finally{button.disabled=false}
  })
  function stop(){
    if(active)g.api.hold(false)
    for(const {source} of channels)source.stop()
    channels=[]
    active=false
    button.textContent='تشغيل المزيج'
    onStop()
  }
  function volume(i,v){
    levels[i]=v
    if(active)channels[i].gain.gain.setTargetAtTime(v,context.currentTime,.06)
  }
  g.clean(()=>{disposed=true;stop();context?.close().catch(()=>{})})
  return {button,volume,get active(){return active}}
}

function radio(g){
  const display=code('91.4 MHz')
  const gauge=slider('تردّد المحطّة',875,1080,914)
  const news=[
    [893,'الرّصيف','news1'],[976,'الميناء','news2'],[1042,'دار السينما','news3']
  ]
  const call=label('ابحث عن البثّ')
  const report=text('')
  const saved=el('div','sl-tiles')
  const dial=el('div','sl-dial',display,el('div','sl-scale'),gauge)
  const heard=new Set()
  let station=-1,phase
  const radioBus=loops(g,['radio',...news.map(n=>n[2])],[.52,0,0,0],clock=>{
    phase=clock
    radioBus.button.textContent='أطفئ المذياع'
    tune()
  },()=>{phase=null;report.textContent='';radioBus.button.textContent='شغّل المذياع'})
  radioBus.button.textContent='شغّل المذياع'
  function tune(){
    const f=Number(gauge.value)
    display.textContent=(f/10).toFixed(1)+' MHz'
    dial.style.setProperty('--pc',(f-875)/205*100+'%')
    station=news.findIndex(([k])=>Math.abs(k-f)<=3)
    let quality=0
    news.forEach(([k],i)=>{
      const gain=Math.max(0,1-Math.abs(f-k)/9)
      quality=Math.max(quality,gain)
      radioBus.volume(i+1,gain*.85)
    })
    radioBus.volume(0,.33*(1-quality))
    if(station>=0){
      call.textContent='محطّة '+news[station][1]
      if(radioBus.active){
        heard.add(station)
        saved.children[station].classList.add('sl-tuned')
        if(heard.size===3){g.done();g.say('التقطت نشرات المحطّات الثلاث.')}
      }
    }else call.textContent=quality>0?'البثّ قريب…':'تشويش بين المحطّات'
    update()
  }
  function update(){
    report.textContent=phase&&station>=0?cues[news[station][2]].findLast(([t])=>t<=phase(station+1))?.[1]||'…':''
  }
  const shift=step=>{gauge.value=Number(gauge.value)+step;tune()}
  gauge.oninput=tune
  news.forEach(([k])=>saved.append(btn(code((k/10).toFixed(1)),()=>{gauge.value=k;tune()})))
  const timer=setInterval(update,170)
  g.clean(()=>clearInterval(timer))
  tune()
  g.add(dial,row(btn('− 0.1',()=>shift(-1)),radioBus.button,btn('+ 0.1',()=>shift(1))),call,report,
    label('تردّدات محفوظة · نشرات خيالية بصوت مُولّد'),saved)
}

const balanceKey='raven.dispatch.soundlab.balance.v1'
const defaultMix=[49,23,18]
function mixer(g){
  let values=defaultMix.slice(),restored=false
  try{
    const data=JSON.parse(localStorage.getItem(balanceKey))
    if(Array.isArray(data)&&data.length===3&&data.every(v=>Number.isFinite(v)&&v>=0&&v<=100)){
      values=data
      restored=true
    }
  }catch{}
  const lab=loops(g,['rain','clock','radio'],values.map(v=>v/100),()=>{if(g.id===123)g.done()})
  const set=group()
  const knobs=[]
  const meter=label(restored?'استُعيد توازنك من هذا الجهاز.':'توازن مقترح للقراءة')
  const save=()=>{
    try{
      localStorage.setItem(balanceKey,JSON.stringify(values))
      meter.textContent='حُفظ التوازن. ستجده في التجربتين 123 و140.'
      g.done()
    }catch{meter.textContent='التخزين غير متاح. الأرقام صالحة للجلسة الحالية.'}
  }
  ;['مطر على السقف','تكتكة الساعة','همهمة الراديو'].forEach((title,i)=>{
    const bar=slider(title,0,100,values[i])
    const percent=code(values[i]+'%')
    const mute=btn('كتم',()=>{
      if(knobs[i].muted)bar.value=knobs[i].before
      else{knobs[i].before=Number(bar.value)||defaultMix[i];bar.value=0}
      update()
    })
    function update(){
      const value=Number(bar.value)
      values[i]=value
      percent.textContent=value+'%'
      lab.volume(i,value/100)
      mute.textContent=value?'كتم':'استعد'
      knobs[i].muted=!value
      meter.textContent='تغيّر المزيج. احفظه لاستعادته لاحقًا.'
    }
    if(!values[i])mute.textContent='استعد'
    knobs.push({bar,before:defaultMix[i],muted:!values[i],update})
    bar.oninput=update
    set.append(el('div','sl-channel',el('strong','',title),percent,mute,bar))
  })
  function preset(v){knobs.forEach(({bar,update},i)=>{bar.value=v[i];update()})}
  g.add(meter,set,row(lab.button,btn('احفظ التوازن',save)),row(btn('دراسة',()=>preset([58,8,12])),btn('مكتب ليلي',()=>preset([23,37,29])),
    btn('الوضع الأوّل',()=>preset(defaultMix))),
    btn(g.id===123?'ذاكرة التوازن':'العودة إلى الطبقات',()=>g.api.go(g.id===123?140:123)))
}

function spectra(g){
  const bands=[
    ['همهمة الراديو','radio','50 · 100 · 175 Hz','ثلاث ذبذبات منخفضة مع ضجيج متقطّع. تمنح الأذن إحساس جهاز بقي موصولًا بعد نهاية البثّ.'],
    ['نبض الآلة','clock','201 · 267 Hz','يتعاقب جسمان صوتيان مع طقّة معدنية أعلى. نحسب الثواني من فرق النبرة بين الضربتين.'],
    ['صدى الرصيف','bell','585 Hz','نمدّ صوت الجرس الأساسي ونضيف رنينًا أعلى عند 825 هرتز تقريبًا، مع انعكاس يعود بعد 48 ملي ثانية.']
  ]
  const controls=row()
  const graph=el('div','sl-scope')
  const info=group()
  const levels=[.62,0,0]
  const lab=loops(g,bands.map(b=>b[1]),levels,g.done,()=>{lab.button.textContent='اسمع الطبقة'})
  function choose(i){
    mark(controls,i)
    bands.forEach((b,j)=>lab.volume(j,j===i ? .62 : 0))
    const [,name,frequencies,explanation]=bands[i]
    info.replaceChildren(code(frequencies),text(explanation))
    const freq=[[50,100,175],[201,267],[585,825,1164]][i]
    graph.replaceChildren()
    for(let n=0;n<52;n++){
      const bar=el('i','')
      const peak=Math.max(...freq.map((f,j)=>Math.exp(-Math.abs(n*25-f)/32)*(1-.14*j)))
      bar.style.height=(4+peak*94)+'%'
      graph.append(bar)
    }
    graph.setAttribute('aria-label','قمم تقريبية لتردّدات '+bands[i][0])
  }
  bands.forEach(([title],i)=>controls.append(btn(title,()=>choose(i))))
  choose(0)
  lab.button.textContent='اسمع الطبقة'
  g.add(label('تفكيك أصوات صمّمناها لهذا المختبر'),controls,graph,info,lab.button)
}
export const studio={121:radio,123:mixer,130:spectra,140:mixer}

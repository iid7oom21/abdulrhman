import { button, main, el, tag, row, line, num, clock } from './ui.js'

const night={
  frames:[0,1,2,3,4,5],
  cues:[
    [0,'يبدأ سجلّ الحارس. الشـاشة مفتوحة على طابق الوثائق.','bell'],
    [15,'مرّت عربة الصناديق وتركت الممر خاليًا.','steps'],
    [35,'انغلق الباب الداخلي. لم يعد في الطابق أحد.','door'],
    [60,'إشعار عاجل · فُتح ملفّ الاستلام عند 03:17.','bell'],
    [78,'عاد الممر مظلمًا.','steps'],
    [102,'انتهت آخر جولة للحارس.','door']
  ],
  decisions:[[60,'لا أحد في الطابق. هل تُطفئ الشاشة أم تتبع الإشعار؟','أطفئ الشاشة','أتتبّع الإشعار']],
  branch:(elapsed,choices)=>elapsed>=78?(choices[0]?'ظهر مصدر الفتح على الشاشة · قارئ في قاعة خارج الطابق.':'انطفأ ضوء المكتب. لم يُحفظ مصدر الإشعار.'):null,
  end:choices=>choices[0]?'تركتَ الشاشة تعمل. قبل نهاية المناوبة ظهر طلب من قارئ القاعة، فأرفقت مصدر الفتح بالتقرير.':
    'أغلقت محطة الموظفين في الوقت المحدّد. بقي فتح 03:17 في السجلّ دون مصدر، وسُلّم الملف إلى المناوبة التالية.'
}

const pier={
  frames:[8,9,10,11,12,13,5,14,15],
  cues:[
    [0,'المطر يعزل آخر رصيف عن المدينة.','rain'],
    [11,'بوق من جهة الماء. يقترب قارب بلا ضوء.','boat'],
    [20,'تصطدم عوامة معدنية بالحاجز.','bell'],
    [38,'أربع خطوات تتوقّف تحت السقف.','steps'],
    [60,'ينفتح باب الكشك على صوت الموج.','door'],
    [74,'يشتدّ صوت المطر على حافّة المظلّة.','rain'],
    [88,'تقترب الخطوات من جديد.','steps'],
    [100,'يُسمع نداء الرحلة الأخيرة.','boat'],
    [112,'يدقّ الجرس للمرّة الأخيرة.','bell']
  ],
  decisions:[
    [20,'تومض إشارة من القارب. كيف تردّ؟','أقرع الجرس','أبقى صامتًا'],
    [60,'تهرب ورقة من الكشك باتجاه الماء.','ألتقط الورقة','أحتمي داخل الكشك'],
    [100,'القارب على وشك المغادرة.','أصعد إليه','أنتظر في الرصيف']
  ],
  branch:(elapsed,choices)=>{
    if(elapsed<20)return null
    if(elapsed<60)return choices[0]?'يدور القارب بحثًا عن المرسى.':'تردّ عوامة بعيدة على جرسك.'
    if(elapsed<100)return choices[1]?'ينقطع المطر وراء زجاج الكشك.':'تحمل الورقة اسم مسافر واحد.'
    return choices[2]?'تبتعد أضواء المركب.':'ينفصل الحبل عن الرصيف.'
  },
  end:([quiet,shelter,wait])=>[
    quiet?'لم يتعرّف الربّان إلى صاحب الإشارة.':'تذكّر الربّان رنّة جرسك.',
    shelter?'وجدتَ في الكشك مفتاحًا للغد.':'أنقذت تذكرة المسافر الأخير.',
    wait?(shelter?'عُدت لتفتح الكشك مع أوّل ضوء.':'انتظرتَ حتى وصل صاحب التذكرة.'):
      (shelter?'أبحرتَ قبل أن تعرف أيّ باب يفتحه المفتاح.':'قادك رقم المقعد إلى صاحب التذكرة في القارب.')
  ].join(' ')
}

function watchGame(g){
  const story=g.id===4?night:pier
  const {elapsed=0,choices=[]}=g.state
  let time=elapsed,running=false,muted=g.watchMuted
  const meter=el('progress','dc-meter')
  meter.max=120
  meter.setAttribute('aria-label','الزمن المنقضي')
  const display=num(''),duration=num('')
  const still=el('div','dc-watch-frame')
  still.setAttribute('aria-hidden','true')
  const description=line()
  const stage=el('div','dc-scene dc-watch',still,el('div','dc-caption',display,description))
  description.setAttribute('aria-live','polite')
  const previous=el('div','dc-log')
  const control=row()
  const decisions=el('div','dc-stack')
  const start=main(elapsed?'تابع المناوبة':'ابدأ الدقيقتين',()=>{
    running=!running
    if(!running)g.audio.stop()
    else {g.audio.ready();ambient(true)}
    paint()
  })
  const next=button('تقدّم إلى الحدث',()=>{
    g.audio.ready()
    time=story.decisions[choices.length]?.[0]??120
    tick()
  })
  const mute=button(muted?'شغّل الصوت':'اكتم الصوت',()=>{
    muted=!muted
    g.muteWatch(muted)
    if(muted)g.audio.stop()
    else if(running)ambient(true)
    mute.textContent=muted?'شغّل الصوت':'اكتم الصوت'
    mute.setAttribute('aria-pressed',muted)
  })
  mute.setAttribute('aria-pressed',muted)
  const cue=()=>story.cues.filter(([at])=>at<=time).at(-1)
  const waiting=()=>story.decisions[choices.length]?.[0]===time
  function ambient(force=false){
    if(muted)return
    if(force||time%5===0){
      if(g.id===10){
        g.audio.hiss(540,5.8,choices[1] ? .04 : .11)
        g.audio.hiss(3100,5.8,choices[1] ? .02 : .08)
      }
      g.audio.tone(g.id===4?60:73,5.8,.05,0,'sine',g.id===4?62:70)
    }
    if(cue()[0]===time||force)g.audio.event(cue()[2])
  }
  function paint(){
    const current=story.decisions[choices.length]
    display.textContent=g.id===4?'03:'+clock(16*60+time):clock(time)
    duration.textContent=clock(120-time)
    meter.value=time
    const [at,text]=cue()
    const frame=g.id===4&&at===78?(choices[0]?6:7):story.frames[story.cues.findIndex(c=>c[0]===at)]
    if(still.dataset.shot!==String(frame)){
      still.dataset.shot=frame
      still.style.backgroundPosition=(frame%4*100/3)+'% '+(Math.floor(frame/4)*100/3)+'%'
    }
    const hold=waiting()
    if(stage.toggleAttribute('data-decision',hold))g.react('danger')
    else if(time||running)g.react('play')
    const branch=hold?null:story.branch(time,choices)
    const subtitle=text+(branch?' '+branch:'')
    if(description.textContent!==subtitle)description.textContent=subtitle
    start.textContent=running?'إيقاف مؤقت':time?'تابع المناوبة':'ابدأ الدقيقتين'
    if(control.childNodes.length && Boolean(decisions.childNodes.length)===waiting())return
    control.replaceChildren()
    decisions.replaceChildren()
    if(waiting()){
      const choose=i=>{
        choices.push(i)
        g.save({elapsed:time,choices})
        running=true
        if(!muted)g.audio.event((g.id===4?['door','bell']:['bell','steps'])[i])
        paint()
      }
      decisions.append(tag('توقّف الوقت لقرارك'),line(current[1]),row(button(current[2],()=>choose(0)),button(current[3],()=>choose(1))))
    }else control.append(start,next)
    control.append(mute)
    previous.replaceChildren(...choices.map((answer,i)=>tag(story.decisions[i][answer+2])))
  }
  function tick(){
    if(time>=120){g.win(story.end(choices));return}
    if(waiting())running=false
    g.save({elapsed:time,choices})
    if(running||waiting())ambient()
    paint()
  }
  g.add(stage,meter,row(tag('الوقت المتبقّي'),duration),decisions,control,previous,
    line('تتوقّف الساعة عند كل قرار. يمكنك تقديم المشهد إلى القرار التالي أو النهاية.'))
  paint()
  g.every(()=>{
    if(!running)return
    time++
    tick()
  },1000)
  g.on(document,'visibilitychange',()=>{
    if(document.hidden){
      running=false
      g.audio.stop()
      paint()
    }
  })
}

export const watch={4:watchGame,10:watchGame}

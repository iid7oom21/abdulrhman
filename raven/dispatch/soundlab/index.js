import {btn,main,row,group,el,label,text,code,drawer,mark,deck,download,time} from './deck.js'
import {cues} from './cues.js'
import {studio} from './studio.js'
import {lyrics} from './lyrics.js'
import {installKeys} from './keys.js'

function mailbox(g){
  const senders=['02:41','02:46','03:08','03:17']
  const tray=el('div','sl-boxes')
  const heard=new Set()
  const player=deck(g,'mail1','الرسالة الأولى',{ended(key){
    heard.add(key)
    tray.children[Number(key.at(-1))-1].classList.add('sl-tuned')
    if(heard.size===4){g.say('سمعت الرسائل الأربع. انقطع الخطّ بعد ظهور المفتاح.');g.done()}
    else g.say('سمعت '+heard.size+' من أربع رسائل.')
  }})
  senders.forEach((at,i)=>{
    tray.append(btn([code(at),label('رسالة '+(i+1))],()=>{
      mark(tray,i)
      player.select('mail'+(i+1),'الرسالة '+(i+1))
      player.start()
    }))
  })
  mark(tray,0)
  g.add(tray,player.holder)
}

function comparison(g){
  const piano=g.id===133
  const options=piano?[['piano','بيانو صافٍ'],['cut','قطع وصدى']]:[['reed','اللحن المفرد'],['desert','التوزيع السينمائي']]
  const tabs=row()
  const heard=new Set()
  const player=deck(g,options[0][0],options[0][1],{started(key){
    heard.add(key)
    if(heard.size===2)g.done()
  }})
  options.forEach(([name,title],i)=>tabs.append(btn(title,()=>{
    const position=player.audio.ended?0:player.audio.currentTime
    mark(tabs,i)
    player.select(name,title,position)
    player.start()
  })))
  mark(tabs,0)
  g.add(tabs,player.holder,text(piano?'بدّل النسخة أثناء العزف. قُطع ذيل النغمة ثم عاد على أربع دفعات يفصل بينها 374 جزءًا من الثانية.':
    'تجربة آلية أصلية على إيقاع الشيلة. بدّل بين اللحن وحده ومشهدٍ صحراوي بقرار منخفض وطبلة ثقيلة عند 60 نبضة في الدقيقة.'))
}

function reverse(g){
  let heard=false
  const player=deck(g,'backwards','الوجه الأوّل',{started(name){if(name==='unfolded')heard=true},ended(){}})
  const switchSide=btn('شغّل بالعكس',()=>{
    const reverse=player.name==='backwards'
    player.select(reverse?'unfolded':'backwards',reverse?'الصوت بعد العكس':'الوجه الأوّل')
    switchSide.textContent=reverse?'عُد إلى الأصل':'شغّل بالعكس'
    player.start()
  })
  g.add(player.holder,switchSide,label('ما الكلمة التي ظهرت؟'),
    row(...['المطار','المنارة','العبّارة'].map((word,index)=>btn(word,()=>{
      if(!heard){g.say('جرّب الوجه المعكوس أولًا.');return}
      if(index===1){g.done();g.say('المنارة. كانت الكلمة في منتصف المقطع بين موجات التشويش.')}
      else g.say('أعد الاستماع بعد ثانيتين، أو افتح التلميح.')
    }))),drawer('تلميح نصّي',text('برج يرشد السفن بالضوء.')))
}

function tones(g){
  const player=deck(g,'ring1','نداء الرصيف')
  const list=group()
  ;['نداء الرصيف','موعد القطار','ضوء الميناء'].forEach((title,i)=>{
    const key='ring'+(i+1)
    const save=download(key)
    save.addEventListener('click',g.done)
    list.append(el('div','sl-track',btn(title,()=>{player.select(key,title);player.start()}),code('00:05'),save))
  })
  g.add(player.holder,list)
}

function count(g){
  const stairs=g.id===127
  let heard=false
  const player=deck(g,stairs?'stair':'call',stairs?'تسجيل بئر الدرج':'تحويل المكالمة',{started(){heard=true},ended(){}})
  const choices=el('div',stairs?'sl-stairs':'sl-boxes')
  for(let i=1;i<5;i++){
    const n=stairs?5-i:i+1
    const button=btn(stairs?[label('الطابق '+n),el('span','sl-steps')]:String(n),()=>{
      if(!heard){g.say('شغّل التسجيل أولًا.');return}
      if(n===(stairs?3:4)){
        g.done()
        mark(choices,i-1)
        g.say(stairs?'ثلاث مجموعات من أربع خطوات. توقّف الزائر في الطابق الثالث.':'أربع رنّات مزدوجة، ثم إشارتا انقطاع الخطّ.')
      }else g.say(stairs?'ميّز فترات التوقّف بين مجموعات الخطوات.':'لا تَعُدّ نغمة انقطاع الخطّ المنخفضة.')
    })
    if(stairs)button.style.width=(68+8*(i-1))+'%'
    choices.append(button)
  }
  g.add(player.holder,text(stairs?'انطلق من الأرضيّ، وفي كل طابق أربع درجات. أين توقّف؟':'كم رنّة مزدوجة سمعت قبل انقطاع المكالمة؟ كل زوج متقارب يُحسب رنّة واحدة.'),choices,
    drawer('إشارة مرئية بديلة',code(stairs?'••••   /   ••••   /   ••••':'♫♫   ·   ♫♫   ·   ♫♫   ·   ♫♫   /   ━ ━')))
}

function feature(g){
  const info={
    128:['story','فنجان عند النافذة','صوت مُولّد هادئ ومطر خفيف. ابدأ بمستوى منخفض واترك المشهد يتلاشى بعد خمس دقائق.'],
    129:['focus','مسافة بين سطرين','ثمانون ثانية متّصلة في حلقة تلقائية حتى تضغط الإيقاف المؤقت.'],
    134:['end','بعد إغلاق الباب','ثلاثة أنفاس، يصرّ بعدها الباب، ثم يحلّ السكون.'],
    137:['side','إلى يسارك','استخدم سمّاعتين. تتنقّل الخطوات والمطر خلف الصوت بين القناتين.'],
    139:['pod','الصفّ الذي صفّق مرّتين','حكاية خيالية في ثلاث دقائق. اختر فصلًا للانتقال إليه.']
  }
  const [key,title,hint]=info[g.id]
  const stage=el('div','sl-stage')
  const marker=el('i','')
  if(g.id===137)stage.append(code('L'),el('div','sl-pan',marker),code('R'))
  if(g.id===134)stage.append(el('div','sl-door'))
  const player=deck(g,key,title,{loop:g.id===129,started:g.done,update(t){
    if(g.id===137)marker.style.left=(97-Math.min(94,t/26*94))+'%'
    if(g.id===134){
      stage.style.setProperty('--aperture',Math.max(0,1-Math.max(0,t-14.43)/1.73))
      stage.style.setProperty('--breath',t>14?0:.35+.35*Math.sin(t*Math.PI/2.44))
    }
  }})
  const chapters=row()
  if(g.id===139)for(const [i,title] of [[0,'الصالة'],[8,'الشريط'],[16,'الشاشة']]){
    const at=cues.pod[i][0]
    chapters.append(btn([code(time(at)),title],()=>{player.seek(at);player.start()}))
  }
  g.add(text(hint),stage,player.holder,chapters)
}

function cassette(g){
  let ejected=false
  const tape=el('div','sl-cassette',el('div','sl-window',el('div','sl-reel'),code('R / 17'),el('div','sl-reel')))
  const player=deck(g,'tape','مقابلة مع عامل العرض',{playing(active){tape.classList.toggle('sl-rolling',active)}})
  const skip=delta=>()=>player.seek(player.audio.currentTime+delta)
  const buttons=[btn('REW',skip(-5)),main('PLAY',()=>player.toggle()),btn('FF',skip(5))]
  const eject=btn('EJECT',()=>{
    ejected=!ejected
    tape.classList.toggle('sl-empty',ejected)
    player.audio.pause()
    player.seek(0)
    player.holder.hidden=ejected
    for(const b of buttons)b.disabled=ejected
    eject.textContent=ejected?'إدخال الشريط':'EJECT'
    g.say(ejected?'أخرجت الشريط. أعد إدخاله لتبدأ المقابلة من جديد.':'')
  })
  const keys=el('div','sl-hardware',...buttons,eject)
  keys.dir='ltr'
  player.commands.hidden=true
  player.audio.addEventListener('play',()=>{buttons[1].textContent='PAUSE';g.done()})
  player.audio.addEventListener('pause',()=>{buttons[1].textContent='PLAY'})
  g.add(tape,keys,text('إرجاع أو تقديم خمس ثوانٍ في كل ضغطة.'),player.holder)
}

function typewriter(g){
  const input=el('input','sl-command')
  input.placeholder='TRACE'
  input.dir='ltr'
  input.autocomplete='off'
  input.setAttribute('aria-label','حقل تجربة نقرات المفاتيح')
  const box=group(input)
  g.add(text('ينطبق اختيارك على محطة الأوامر هنا وفي الصفحة الرئيسية. اكتب في الحقل لتجربة الصوت دون تنفيذ أيّ أمر.'),box)
  g.clean(installKeys(input))
  input.addEventListener('input',g.done)
  const link=el('a','sl-btn','افتح محطّة الأوامر')
  link.href='#terminal'
  g.add(link)
}

function locks(g){
  const options=['باب سيارة','خزنة معدنية','باب خشبي قديم']
  const order=[1,3,2]
  const selections=[null,null,null],heard=new Set()
  const list=group()
  const player=deck(g,'lock1','القفل 1',{started(name){heard.add(name)},ended(){}})
  order.forEach((n,i)=>{
    const select=el('select','sl-choice')
    select.setAttribute('aria-label','نوع القفل '+(i+1))
    select.add(new Option('اختر نوع القفل',''))
    for(const title of options)select.add(new Option(title,title))
    select.addEventListener('change',()=>{selections[i]=select.value})
    const play=btn('اسمع '+(i+1),()=>{
      player.select('lock'+n,'القفل '+(i+1))
      player.start()
    })
    list.append(el('div','sl-track',play,select))
  })
  g.add(player.holder,list,main('اختبر الأقفال',()=>{
    if(heard.size<3){g.say('شغّل الأقفال الثلاثة قبل التحقّق.');return}
    const score=selections.filter((answer,i)=>answer===options[3-order[i]]).length
    if(score===3){g.say('تعرّفت على الصرير الخشبي والتنبيه الإلكتروني وصدى المعدن.');g.done()}
    else g.say('طابقت '+score+' من ثلاثة. قارن الصرير بالتنبيه القصير.')
  }),drawer('وصف سمعي',text('الأول يصدر صريرًا ممتدًّا، والثاني صفيرتين إلكترونيتين، والثالث سلسلة طقطقات وصدى ثقيل.')))
}

const activities={...studio,122:mailbox,124:comparison,125:reverse,126:tones,127:count,128:feature,129:feature,
  131:cassette,132:count,133:comparison,134:feature,135:typewriter,136:lyrics,137:feature,138:locks,139:feature}

export function mount(root,id,api){
  const status=el('div','sl-status')
  status.setAttribute('role','status')
  const cleanups=[]
  const panel=group()
  root.replaceChildren(panel,status)
  activities[id]({id,api,done:api.done,add:(...nodes)=>panel.append(...nodes),
    say:value=>{status.textContent=value},clean:fn=>cleanups.push(fn)})
  return ()=>{for(const fn of cleanups.splice(0))fn()}
}

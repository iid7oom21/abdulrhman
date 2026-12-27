import { button, main, el, stack, row, tag, num, line, scene, picture, slider, clock, drawing } from './ui.js'

function cut(g){
  const {state:s}=g
  const cards=[
    ['replay-caller','تضيء الشاشة باسم المتّصل الذي دُفن أمس.'],
    ['instant-camera','لقطة خلفية لزميل يختبر جهاز محاكاة المكالمات.'],
    ['lying-detective','تتحرّك ورقة تحت الهاتف، ويبدأ رنين ثانٍ.']
  ]
  if(s.left==null){
    g.add(scene('reel-run',tag('غرفة المونتاج'),line('اترك المتفرّج يشكّ في مصدر الرنين حتى آخر كادر.')),
      row(main('ابدأ · 20 ثانية',()=>g.run({left:20})),button('تدريب بلا مؤقّت',()=>g.run({left:-1}))))
    return
  }
  const time=num(s.left<0?'∞':clock(s.left))
  const progress=el('progress','dc-meter')
  Object.assign(progress,{max:20,value:s.left})
  progress.setAttribute('aria-label','الوقت المتبقّي')
  const strip=el('div','dc-strip')
  cards.forEach(([file,desc],i)=>{
    const b=button([picture(file),stack(tag('احذف '+(i+1)),line(desc))],()=>{
      if(i===1)g.win('أبقيت الرنين بلا تفسير. ينتظر المتفرّج اتصالًا آخر بدل أن ينهي المشهد وهو مطمئن.')
      else {
        g.run({left:undefined})
        g.say(i===0?'اختفى سبب الخوف. احتفظ باسم المتّصل.':'خسرت التصعيد. جرّب حذف التفسير المريح.')
      }
    },'dc-shot')
    strip.append(b)
  })
  g.add(row(tag('احذف اللقطة التي تفسّر الرنين'),time),...(s.left<0?[]:[progress]),strip)
  if(s.left>0)g.every(()=>{
    if(document.hidden)return
    if(s.left<=1){
      g.run({left:undefined})
      g.say('انتهى الوقت. يمكنك التدرّب من دون مؤقّت.')
      return
    }
    g.save({left:s.left-1})
    time.textContent=clock(s.left)
    progress.value=s.left
  },1000)
}

function witness(g){
  const {state:s}=g
  const views=[
    {title:'المصوّر',photo:'station-shadow',tape:[[10,'رصيف خالٍ'],[11,'يصل عامل بحقيبة'],[12,'يمرّرها إلى يد خلف العمود'],[13,'يغادر بلا حقيبة']]},
    {title:'الحارس',photo:'station-shadow',tape:[[10,'العامل خلفي'],[11,'الحقيبة في يده'],[13,'لا شيء في يده']]},
  ]
  const seen=s.seen||[]
  let activeReplay=0
  const monitor=el('div','dc-monitor')
  const log=el('div','dc-timeline')
  const choose=row()
  const accuse=row()
  function redraw(){
    const view=views[s.view||0]
    const [sec,caption]=view.tape[s.step||0]
    log.replaceChildren()
    const actor=picture('station-porter')
    actor.className='dc-actor'
    const action=el('div','dc-action'+(s.view?' dc-reverse':''),
      actor,drawing('حقيبة برّاقة',76,52,`
        <path d="M25 15V5H51V15" fill="none" stroke="#d8be82" stroke-width="4"/>
        <rect x="3" y="13" width="70" height="37" rx="4" fill="#774722" stroke="#dfa05a" stroke-width="2"/>
        <path d="M6 25H70 M17 13V48 M60 13V48" stroke="#d6b689" stroke-width="3"/>`))
    action.dataset.second=sec
    const frame=scene(view.photo,num('03:17:'+sec),line(caption))
    frame.prepend(action)
    monitor.replaceChildren(frame)
    view.tape.forEach(([t],i)=>log.append(button(':'+t,()=>{activeReplay++;g.save({step:i});redraw()},i===(s.step||0)?'dc-main':'')))
    choose.replaceChildren()
    accuse.replaceChildren()
    views.forEach(({title},i)=>{
      choose.append(button(title+(seen.includes(i)?' · شوهد':''),()=>{
        activeReplay++
        if(!seen.includes(i))seen.push(i)
        g.save({view:i,step:0,seen})
        redraw()
      },i===(s.view||0)?'dc-on':''))
      accuse.append(button('شريط '+title,()=>i===1?
        g.win('اقتُطعت الثانية 12 من شريط الحارس وحده. أخفى القطع لحظة التسليم.'):
        g.say('عدّ أرقام الثواني في هذا الشريط. أيّهما قفز فوق لحظة التسليم؟'),'',seen.length!==2))
    })
  }
  if(!seen.length){seen.push(0)}
  redraw()
  g.add(line('الكاميرتان متزامنتان وتعملان بلا انقطاع. تنقّل بين الثواني في كل شريط.'),choose,monitor,log,
    button('أعد الحركة من هذه الزاوية',()=>{
      const view=views[s.view||0], replay=++activeReplay
      let cursor=0
      function step(){
        if(replay!==activeReplay)return
        g.save({step:cursor++})
        redraw()
        if(cursor<view.tape.length)g.later(step,750)
      }
      step()
    }),line('أيّ شريط قَصّ صاحبه ثانيةً من التسجيل؟'),accuse)
}

function dialogue(g){
  const rows=[
    ['المتّصل','هل أغلقت الباب الخلفي؟'],
    ['ليلى','من أين تعرف أن له بابًا خلفيًا؟'],
    ['المتّصل','أعمل في الصيانة، والمخطّط أمامي.'],
    ['المتّصل','أعد المحاولة. المزلاج لم يتحرّك.']
  ]
  const draft=el('div','dc-lines')
  const select=g.state.cut
  rows.forEach(([person,text],i)=>{
    const b=button([tag(person),line(text)],()=>g.run({cut:i===select?null:i}),'dc-dialogue'+(i===select?' dc-strike':''))
    b.setAttribute('aria-pressed',i===select)
    draft.append(b)
  })
  const play=button('عاين الحوار',()=>{
    const kept=Array.from(draft.children).filter((_,i)=>i!==select)
    play.disabled=true
    kept.forEach((item,i)=>g.later(()=>{
      draft.querySelector('.dc-on')?.classList.remove('dc-on')
      item.classList.add('dc-on')
      g.audio.tone(i%2?315:164,.41)
    },i*1250))
    g.later(()=>{play.disabled=false;draft.querySelector('.dc-on')?.classList.remove('dc-on')},kept.length*1250)
  })
  g.add(line('اختر جملة تحذفها ليظلّ المتّصل مجهولًا وتبقى إشارتا الباب والمزلاج.'),draft,row(play,
    main('اعتمد القطع',()=>select===2?
      g.win('انقطع التبرير بين السؤال والتهديد. صار من يراقب المزلاج أقرب إلى الباب ممّا نحبّ.'):
      g.say('تتبّع ما يعرفه المتّصل. أيّ سطر يعرض علينا عذرًا؟'),select==null)))
}

function silence(g){
  const {state:s}=g
  const stills=[
    [0,'floor-13','خلوّ الممر'],
    [2,'memory-lift','ينفتح المصعد'],
    [4,'instant-camera','يد تمتدّ إلى المكتب'],
    [6,'lying-detective','يلامس المفتاح القفل'],
    [7,'floor-13','طَقّة المفتاح'],
    [8,'echo-last-seat','سواد']
  ]
  const stamp=num('00:00.0')
  const screen=el('div')
  let cut=Number(s.cut??4.5)
  const marker=slider('توقيت قطع الموسيقى بالثواني',0,8,cut,t=>{
    cut=t
    g.save({cut})
    show(t)
  },.1)
  function show(t){
    const [frame,photo,description]=stills.filter(([time])=>time<=t).at(-1)
    if(screen.dataset.frame!==String(frame)){
      screen.dataset.frame=frame
      screen.replaceChildren(scene(photo,tag('الكادر الحالي'),line(description)))
    }
    stamp.textContent=clock(t)+'.'+Math.round((t-Math.floor(t))*10)
  }
  show(cut)
  const scrub=delta=>button(delta<0?'− 0.1':'+ 0.1',()=>{
    if(marker.disabled)return
    if(delta<0)marker.stepDown()
    else marker.stepUp()
    marker.dispatchEvent(new Event('input'))
  })
  const preview=button('شغّل المونتاج',()=>{
    g.audio.stop()
    marker.disabled=preview.disabled=submit.disabled=true
    for(let i=0;i<cut;i+=.5){
      g.audio.tone([110,165,220,147][Math.round(i*2)%4],Math.min(.48,cut-i),.1,i,'triangle')
    }
    g.audio.tone(1150,.19,.17,7,'triangle',315)
    g.audio.hiss(2200,.13,.27,7.1)
    for(let i=0;i<=80;i++)g.later(()=>{
      show(i/10)
      preview.textContent=i/10<cut?'تعزف الموسيقى':'صمت الموسيقى'
    },i*100)
    g.later(()=>{
      show(cut)
      marker.disabled=preview.disabled=submit.disabled=false
      preview.textContent='شغّل المونتاج'
    },8400)
  })
  const submit=main('ثبّت القطع',()=>cut>=6&&cut<=6.5?
    g.win('سكتت الموسيقى عند ملامسة القفل. صار صوت المفتاح أول صوت نسمعه في الفراغ.'):
    g.say(cut<6?'الصمت مبكّر. انتظر حتى يلامس المفتاح القفل.':'اترك نصف ثانية صمت على الأقل قبل الطقّة.'))
  g.add(line('اسحب المؤشّر. اقطع الموسيقى عند ملامسة القفل واترك بين نصف ثانية وثانية صمت قبل الطقّة.'),screen,
    row(scrub(-1),stamp,scrub(1)),marker,
    row(preview,submit))
}

function frames(g){
  const sequence=[
    ['echo-two','ينتظر القارب في نهاية الرصيف'],
    ['director-sentence','يهرب باتجاه بوابة الميناء'],
    ['harbour-cinema','يعبر شارع الميناء نحو الرصيف'],
    ['director-cinema','يقفز خارج باب السينما']
  ]
  const order=g.state.order||[]
  const result=el('div','dc-frames')
  const tray=el('div','dc-frames')
  for(let i=0;i<4;i++){
    const index=order[i]
    if(index==null)result.append(el('div','dc-slot',num(i+1)))
    else result.append(button(picture(...sequence[index]),()=>{
      g.run({order:order.filter((_,j)=>j!==i)})
    },'dc-frame'))
  }
  sequence.forEach(([file,caption],i)=>{
    const b=button(picture(file,caption),()=>g.run({order:[...order,i]}),'dc-frame',order.includes(i))
    b.title=caption
    tray.append(b)
  })
  const captions=el('div','dc-describe')
  tray.addEventListener('focusin',e=>{captions.textContent=e.target.title||''})
  tray.addEventListener('pointerover',e=>{captions.textContent=e.target.closest('button')?.title||''})
  g.add(line('يبدأ من باب السينما، يهرب باتجاه الميناء، يعبر الشارع، وينتظر القارب. اضغط الكادرات بالترتيب من اليمين.'),
    tray,captions,tag('نسختك · المس كادرًا لإعادته'),result,line(order.map(i=>sequence[i][1]).join(' ← ')),
    row(button('أفرغ الشريط',()=>g.run({order:[]})),main('اعرض النسخة',()=>{
      if(order.join()!=='3,1,2,0'){g.say('تفقّد ترتيب الباب والبوابة والشارع.');return}
      const room=el('div')
      g.panel.replaceChildren(room)
      order.forEach((index,i)=>g.later(()=>room.replaceChildren(scene(sequence[index][0],num(i+1+' / 4'))),i*900))
      g.later(()=>g.win('تصغر المسافة بين اللقطات حتى ينقطع الاندفاع عند القارب. صار الهارب ينتظر.'),3750)
    },order.length!==4)))
}

function opening(g){
  const versions=[
    ['echo-two','من بعيد','نبدأ بالمكان. يراقب المشاهد القارب قبل أن يرى الراكب، فيسأل من أين سيأتي.'],
    ['reading-actor','على الوجه','نرى التردّد أولًا. يصبح صوت الميناء خارج الكادر وعدًا بمغادرة لم تقع بعد.'],
    ['lost-and-found','على الغرض','تسبق المظلّة صاحبها. سيتحوّل كل وجه نراه بعد ذلك إلى صاحب محتمل لها.']
  ]
  const {choice}=g.state
  const view=choice==null?null:versions[choice]
  g.add(line('امرأة تركت مظلّتها قبل موعد إبحارها. بماذا تبدأ فيلمك؟'),
    el('div','dc-strip',versions.map(([file,title],i)=>button([picture(file),el('strong','',title)],()=>g.run({choice:i}),'dc-shot'+(i===choice?' dc-on':'')))))
  if(view)g.add(scene(view[0],tag('تعليق المخرج'),line(view[2])),main('اعتمد الافتتاحية',()=>g.win(view[2])))
}

export const editing={1:cut,6:witness,11:dialogue,13:silence,15:frames,19:opening}

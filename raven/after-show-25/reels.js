const frames=[
  ['exterior','واجهة السينما','Cinema exterior'],
  ['hand','اليد','The hand'],
  ['envelope','الظرف','The envelope'],
  ['lamp','ضوء المصباح','Lamplight']
]
const names=[
  ['دفتر مغلق','Closed notebook'],['دفتر مفتوح','Open notebook'],['مطر على النافذة','Rain on glass'],
  ['السوق','The market'],['يد عند البسطة','Hand at a stall'],['مظلّة','Umbrella'],
  ['الميكروفون','Microphone'],['الختم','Wax seal'],['علامة التصوير','Clapperboard'],
  ['الصالة','Auditorium'],['الزائرة','The visitor'],['الستارة','Curtain']
]
function frame(i){
  const el=document.createElement('i')
  el.className='rush-image'
  el.setAttribute('aria-hidden','true')
  if(i<4)el.style.backgroundImage='url("../after-show/assets/'+frames[i][0]+'.webp")'
  else{
    el.classList.add('rush-photo')
    el.style.backgroundPosition=((i-4)%3)*50+'% '+Math.floor((i-4)/3)*100/3+'%'
  }
  return el
}
const nameOf=i=>i<4?frames[i].slice(1):names[i-4]
export function reels(id,label,on,message,scene){
  const qs=selector=>document.querySelector(selector)
  const bench=qs('.workbench')
  const screen=document.createElement('div')
  screen.className='rush'
  qs('#msg').before(screen)
  const newRow=()=>{
    const el=document.createElement('div')
    el.className='rush-row'
    screen.append(el)
    return el
  }
  function item(row,pair,click,img){
    const el=document.createElement(click?'button':'span')
    if(click){el.type='button';el.className='ghost';el.addEventListener('click',click)}
    if(img!==undefined)el.append(frame(img))
    const span=document.createElement('span')
    label(span,...pair)
    el.append(span)
    row.append(el)
    return el
  }
  const tiles=order=>{
    const row=newRow()
    for(const i of order)item(row,nameOf(i),null,i)
    return row
  }
  const report=(ok,yes,no)=>message(...(ok?yes:no),ok?'win':'danger')
  // A fresh physical order keeps repeat rounds about the pictures, not
  // memorising a fixed sequence of button positions.
  function shuffle(choices){
    const a=[...choices]
    for(let i=a.length-1;i>0;i--){
      const x=Math.floor(Math.random()*(i+1))
      const tmp=a[x];a[x]=a[i];a[i]=tmp
    }
    return a
  }
  function puzzle(target,{timed=false,hidden=false}={}){
    screen.replaceChildren()
    const picked=[]
    const prompt=document.createElement('p')
    const controls=newRow()
    const progress=newRow()
    screen.prepend(prompt)
    label(prompt,...(hidden?['رجّع ترتيب الصور من ذاكرتك.','Rebuild the shots from memory.']:['ركّب اللقطات، من أول مشهد للنتيجة.','Put the shots in order, from setting to result.']))
    let started=false,seconds=30,timer=null
    const list=shuffle(target)
    const actions=[]
    const clock=qs('#t')
    const finish=qs('[data-action=ok]')
    const reveal=qs('[data-action=h]')
    const stamp=()=>{
      progress.replaceChildren()
      for(let i=0;i<3;i++){
        const shot=picked[i]
        const el=item(progress,shot===undefined?[String(i+1),String(i+1)]:nameOf(shot),null,shot)
        el.dataset.filled=shot!==undefined
      }
    }
    const stop=()=>{if(timer!==null)clearInterval(timer);timer=null}
    function reset(){
      stop()
      started=false;seconds=30;picked.length=0;stamp()
      if(timed)clock.textContent='30'
      actions.forEach(el=>{el.disabled=false})
      message('جاهز لنسخة ثانية.','Ready for another cut.','play')
    }
    function submit(){
      if(picked.length<3){
        message('اختر ثلاث لقطات أولًا.','Choose three shots first.','step')
        return
      }
      stop()
      const ok=picked.every((i,k)=>i===target[k])&&seconds>0
      report(ok,timed?['جهّزت اللقطة وبقي '+seconds+' ثانية.','Cut ready with '+seconds+' seconds left.']:
        ['ركّبت اللقطات بالترتيب.','Shots in sequence.'],
        ['انقطع تسلسل اللقطات. جرّب من جديد.','The shots tell a different story. Try again.'])
    }
    for(const i of list){
      const el=item(controls,nameOf(i),()=>{
        if(timed&&!started){
          started=true
          timer=setInterval(()=>{
            if(document.hidden)return
            clock.textContent=String(--seconds)
            if(!seconds){
              stop();actions.forEach(a=>{a.disabled=true})
              message('خلص الوقت. أعد المحاولة متى ما جهزت.','Time is up. Reset when you are ready.','danger')
            }
          },1000)
        }
        el.disabled=true
        picked.push(i);stamp()
        if(picked.length===3&&!timed)submit()
        else if(picked.length===3)message('اضغط «ركّبت» قبل ما يخلص الوقت.','Press “Finish my cut” before time runs out.')
        else message('اختر اللقطة التالية.','Choose the next shot.')
      },i)
      el.dataset.frame=i
      actions.push(el)
    }
    stamp()
    const buttons=newRow()
    const restart=item(buttons,['أعد الترتيب','Reset order'],reset)
    if(timed){
      buttons.prepend(finish);finish.onclick=submit
      window.addEventListener('pagehide',event=>{if(!event.persisted)stop()})
    }
    if(hidden){
      const peek=newRow()
      let timeout
      function conceal(){
        clearTimeout(timeout)
        peek.replaceChildren()
        peek.hidden=true
        controls.hidden=false
        progress.hidden=false
        prompt.hidden=false
        restart.hidden=false
        reveal.disabled=false
      }
      function remember(){
        reset()
        clearTimeout(timeout)
        peek.replaceChildren()
        target=shuffle(list)
        for(const i of target)item(peek,nameOf(i),null,i)
        peek.hidden=false
        controls.hidden=progress.hidden=prompt.hidden=restart.hidden=true
        reveal.disabled=true
        message('احفظ الصور قبل ما تختفي.','Remember the order before it fades.')
        timeout=setTimeout(()=>{
          conceal()
          message('وش شفت أول؟','Which shot did you see first?')
        },3500)
      }
      peek.hidden=controls.hidden=progress.hidden=prompt.hidden=restart.hidden=true
      buttons.append(reveal)
      reveal.onclick=remember
    }
  }
  if(id===4||id===20){
    const stamp=id===20, mark=qs('#t'),target=stamp?3.2:2
    const clip=tiles([stamp?11:2])
    const strip=document.createElement('div')
    strip.className='rush-strip'
    strip.setAttribute('aria-hidden','true')
    strip.style.setProperty('--beat',(target/5)*100+'%')
    const readout=document.createElement('p')
    screen.append(strip,readout)
    function show(){
      clip.classList.remove('rush-contact')
      const cue=Number(mark.value).toFixed(1)
      strip.style.setProperty('--cue',(cue/5)*100+'%')
      if(stamp)label(readout,'ينزل الختم عند ٣٫٢ ث · مؤثّرك عند '+cue+' ث.','Stamp at 3.2 s · cue at '+cue+' s.')
      else qs('#v').textContent=cue
    }
    mark.addEventListener('input',show)
    show()
    on(stamp?'s':'tst',()=>{
      const diff=Number(mark.value)-target
      const ok=Math.abs(diff)<(stamp?.11:.251)
      clip.classList.toggle('rush-contact',ok)
      report(ok,stamp?['الختم والصوت في لحظة واحدة.','Stamp and sound land together.']:['متزامن مع الورقة.','In sync with the paper.'],
        diff>0?['متأخر. قدّم الصوت.','Too late. Move the cue earlier.']:['مبكّر. أخّر الصوت.','Too early. Move the cue later.'])
      scene(ok?'win':'danger',{effect:stamp?'seal':'paper',diff})
    })
  }
  if(id===6){
    bench.prepend(tiles([4,5]))
  }
  if(id===8){
    on('m',n=>{
      const buttons=bench.querySelectorAll('[data-action=m]')
      for(const el of buttons)el.hidden=true
      screen.replaceChildren()
      const row=newRow()
      item(row,['أنا المونتير','I’m the editor'],()=>{
        row.replaceChildren()
        message(n?'سمعت ضجيج سوق. أي لقطة تكمل المشهد؟':'سمعت المطر. أي لقطة تكمل المشهد؟',n?'You hear a market. Pick the matching shot.':'You hear rain. Pick the matching shot.','play')
        const answers=newRow()
        for(const [i,k] of [6,8].entries())item(answers,nameOf(k),()=>{
          answers.remove()
          tiles(n?[7,8]:[6,4])
          report(n===i,['تفكيرك نفس المخرج.','You and the director agree.'],['المخرج كان يقصد هالمشهد. جرّبوا دورًا ثانيًا.','Here is the director’s cut. Swap roles and try again.'])
          item(newRow(),['بدّلوا الأدوار','Swap roles'],()=>{
            for(const el of buttons)el.hidden=false
            screen.replaceChildren();message('المخرج يختار.','Director’s turn.','play')
          })
        },k)
      })
      message('سلّم الجهاز للمونتير.','Pass the device to the editor.')
    })
  }
  if(id===9||id===11){
    let take=Math.floor(Date.now()/86400000)%3
    if(id===9){
      const date=new Date().toISOString().slice(0,10)
      label(qs('#d'),'اليوم · '+date,'Today · '+date)
    }
    const choices=[
      [[0,1,2],'مين ترك الظرف؟ ابدأ من برّا السينما.','Who left the envelope? Start outside the cinema.'],
      [[7,8,9],'سوق، يد، وشيء منسي في الزقاق.','A market, a hand, something left in an alley.'],
      [[13,14,15],'الصالة فاضية. أحد وصل قبل إسدال الستارة.','An empty theatre. Someone arrives before the curtain falls.']
    ]
    on(id===9?'go':'g',()=>{
      const [target,ar,en]=choices[take]
      if(id===11)take=(take+1)%choices.length
      puzzle(target);message(ar,en)
    })
  }
  if(id===10){
    const row=newRow()
    let done=0
    on('f',n=>{
      if(done===3){row.replaceChildren();done=0}
      if(n!==done+1)return message('ابدأ بالمونتاج، واضبط الضوء قبل الصوت.','Edit first, then set the light before sound.','danger')
      done++
      const i=[1,3,10][n-1]
      item(row,nameOf(i),null,i)
      if(done===3)message('اكتملت ليلة العرض.','Screening night is complete.','win')
      else message('جهّزت '+done+' من ٣ فصول.','Completed '+done+' of 3 chapters.')
    })
  }
  if(id===12){
    tiles([2,1,0])
    on('s',()=>{
      screen.replaceChildren()
      const row=newRow()
      message('اختر النسخة اللي تعرّفنا بالمكان أولًا.','Choose the cut that establishes the location first.')
      for(const k of [1,0])item(row,nameOf(k),()=>{
        screen.replaceChildren()
        tiles(k?[1,0,2]:[0,1,2])
        report(!k,['شفنا المكان قبل ما توصل الرسالة.','The place is clear before the letter arrives.'],['بدأنا باليد قبل ما نعرف وين إحنا.','The hand appeared before the setting.'])
      },k)
    })
  }
  if(id===13)on('b',()=>{puzzle([0,1,2]);message('دخل السينما، ترك ظرفًا واختفى. رتّب اللقطات.','He came to the cinema, left an envelope and vanished. Order the shots.')})
  if(id===15){
    const speech=qs('#a'),music=qs('#b')
    const row=newRow()
    const left=item(row,['الحوار','Dialogue'],null,10)
    const right=item(row,['الموسيقى','Music'],null,13)
    const show=()=>{
      left.style.setProperty('--level',speech.value+'%')
      right.style.setProperty('--level',music.value+'%')
    }
    speech.addEventListener('input',show)
    music.addEventListener('input',show)
    show()
    on('m',()=>{
      const a=Number(speech.value),b=Number(music.value),ok=a>b+10
      report(ok,['الحوار واضح.','Dialogue is clear.'],['ارفع الحوار فوق الموسيقى.','Raise the dialogue above the music.'])
      scene(ok?'win':'danger',{effect:'mix',speech:a/100,music:b/100})
    })
  }
  if(id===16)puzzle([0,1,2],{timed:true})
  if(id===17)puzzle(shuffle([0,1,2,3,6,7,9,10,11,12,14,15]).slice(0,3),{hidden:true})
  if(id===18){
    const meter=newRow()
    meter.classList.add('rhythm-dots')
    for(let n=0;n<5;n++)meter.append(document.createElement('i'))
    let taps=[]
    on('h',()=>{
      if(taps.length===5||performance.now()-taps.at(-1)>4000)taps=[]
      taps.push(performance.now())
      Array.from(meter.children).forEach((el,i)=>{el.classList.toggle('lit',i<taps.length)})
      if(taps.length===5){
        const gaps=taps.slice(1).map((v,i)=>v-taps[i])
        const mean=(taps[4]-taps[0])/4
        const consistent=mean>=150&&gaps.every(g=>Math.abs(g-mean)<Math.max(85,mean*.23))
        const bpm=Math.round(60000/Math.max(1,mean))
        report(consistent,['ثابت · '+bpm+' نبضة بالدقيقة.','Steady · '+bpm+' BPM.'],['تغيّر البُعد بين النقرات. ابدأ بنبضة أبطأ.','Uneven gaps. Restart with a slower beat.'])
      }else{
        message(taps.length+'/5',taps.length+'/5')
        scene('step','step')
      }
    })
  }
  if(id===23){
    const path=[['الردهة','Lobby'],['المونتاج','Editing'],['الضوء','Lighting'],['الصوت','Sound'],['العرض','Screening']]
    on('g',()=>{
      let step=0
      screen.replaceChildren();const buttons=newRow(),map=newRow()
      message('ابدأ من الردهة. مرّ بالمونتاج قبل الضوء، والصوت آخر خطوة قبل العرض.','Start at the lobby. Edit before lighting. Sound comes just before screening.')
      for(const i of [3,1,4,0,2]){
        const btn=item(buttons,path[i],()=>{
          if(i!==step)return message('باب الغرفة مقفول. ارجع لمسار التحضير.','That door is locked. Follow the preparation order.','danger')
          btn.disabled=true;step++
          item(map,path[i],null,[13,1,3,10,14][i])
          if(step===5)message('وصلت للعرض.','You made it to the screening.','win')
          else message('باقي '+(5-step)+' محطّات.','Stops left · '+(5-step))
        })
      }
    })
  }
  if(id===24){
    const row=tiles([13])
    let second=false
    on('e',()=>{
      row.replaceChildren()
      item(row,nameOf(second?15:14),null,second?15:14)
      if(second)message('نزلت الستارة. مين حضر عرضك؟','Curtain down. Who came to your screening?','win')
      else message('انتظر. أحد جلس في آخر صف. أسدل الستارة مرّة ثانية.','Wait. Someone just took the back row. Lower the curtain once more.','danger','walk')
      second=!second
    })
  }
  if(id===25){
    const options=[['a','06-continuity','عين الاستمرارية','Continuity Eye'],['b','03-light','طاولة الضوء','Light Table'],['c','08-duo','المخرج والمونتير','Director and Editor']]
    for(const [name,path,ar,en] of options)on(name,()=>{
      screen.replaceChildren()
      const a=document.createElement('a')
      a.dataset.route=''
      a.href='./'+path+'.html?lang='+document.documentElement.lang
      label(a,'افتح '+ar,'Open '+en);screen.append(a)
      message('جرّب '+ar+'.','Try '+en+'.')
    })
  }
}

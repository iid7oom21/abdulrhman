import { row, button, main, line, el, num, tag, stack, drawing, details, scene, wave } from './ui.js'

function whispers(g){
  const clips=['لأحد','لا تفتح','الباب']
  const {order=[],heard=[]}=g.state
  const tape=el('div','dc-tapes')
  const answer=el('div','dc-timeline dc-words')
  const caption=el('div','dc-transcript')
  caption.setAttribute('role','status')
  const play=indices=>{
    const words=indices.map(i=>clips[i]).join(' ')
    caption.textContent=words
    g.audio.whisper(indices,()=>{caption.textContent='تعذّر تشغيل التسجيل · '+words})
  }
  clips.forEach((_,index)=>{
    const add=button('أضف '+(index+1),()=>g.run({order:[...order,index]}),'',order.includes(index)||!heard.includes(index))
    const name=tag(heard.includes(index)?clips[index]:'ثانية '+(index+1))
    const sound=button([wave(index),name],()=>{
      if(!heard.includes(index)){heard.push(index);g.save({heard})}
      name.textContent=clips[index]
      add.disabled=order.includes(index)
      play([index])
    },'dc-audio')
    sound.setAttribute('aria-label','استمع إلى المقطع '+(index+1))
    tape.append(stack(sound,add))
  })
  for(let i=0;i<3;i++){
    if(order[i]==null)answer.append(el('span','dc-slot',num(i+1)))
    else answer.append(button(clips[order[i]],()=>g.run({order:order.filter((_,j)=>j!==i)}),'dc-on'))
  }
  g.add(line('شغّل المقاطع ثم أضفها بالترتيب. يبدأ التحذير بفعل منهيّ عنه وينتهي بمن يقصده.'),tape,caption,
    tag('المس المقطع لحذفه من الشريط'),answer,
    row(button('اسمع الترتيب',()=>play(order),'',!order.length),main('ثبّت التسجيل',()=>{
      if(order.join()==='1,2,0')g.win('«لا تفتح الباب لأحد». عادت الثواني الثلاث إلى مكانها قبل أول طرقة.')
      else g.say('حاول وضع اسم الشيء الذي لن تفتحه بعد الفعل مباشرة.')
    },order.length!==3)))
}

function signals(g){
  const alphabet=[['ر','.-.'],['و','.--'],['ن','-.']]
  const word=[2,1,0]
  const lamp=el('div','dc-lamp')
  const harbor=scene('echo-two',lamp)
  const transcript=el('div','dc-lights')
  transcript.dir='ltr'
  function record(index,pattern){
    let cell=transcript.children[index]
    if(!cell){cell=el('span');transcript.append(cell)}
    cell.textContent=pattern.replaceAll('.','•').replaceAll('-','━')
  }
  const options=row(...['رون','نور','ورن'].map(value=>button(value,()=>{
    if(!g.state.played){g.say('استقبل الإشارة من الرصيف أولًا.');return}
    if(value==='نور')g.win('فُتح ملفّ «نور». ملاحظة الرصيف تقول إن المصباح كان يتغذّى من بطارية القارب.')
    else g.say('اقرأ مجموعات الضوء من اليسار، ثم انطق الحروف بالترتيب.')
  })))
  if(g.state.played)word.forEach((value,i)=>record(i,alphabet[value][1]))
  const play=main('شغّل إشارة الرصيف',()=>{
    play.disabled=true
    transcript.replaceChildren()
    let delay=150
    word.forEach((k,i)=>{
      const pattern=alphabet[k][1]
      Array.from(pattern).forEach((code,j)=>{
        const duration=code==='.'?190:550
        g.later(()=>{
          lamp.classList.add('dc-lit')
          record(i,pattern.slice(0,j+1))
          g.audio.tone(660,duration/1000,.08)
        },delay)
        delay+=duration
        g.later(()=>lamp.classList.remove('dc-lit'),delay)
        delay+=230
      })
      delay+=660
    })
    g.later(()=>{play.disabled=false;g.save({played:true});g.say('اكتمل الاستقبال. اختر اسم الملف.')},delay-650)
  })
  const key=row(...alphabet.map(([letter,pattern])=>el('div','dc-tab',letter,' ',num(pattern.replaceAll('.','•').replaceAll('-','━')))))
  g.add(harbor,line('الومضة القصيرة نقطة، والطويلة خط. تُسجّل الإشارة من اليسار إلى اليمين.'),key,transcript,play,options)
}

function earMap(g){
  const sym={
    rain:'<path d="M-12 6l-4 9 M-2 6l-4 9 M8 6l-4 9 M18 6l-4 9 M-18 0q-5-12 8-12q7-15 18-3q14-3 10 15z"/>',
    door:'<path d="M-12 16v-34h24v34z M-12-18l14 5v28l-14 1 M-3 2h2"/>',
    steps:'<ellipse cx="-8" cy="-5" rx="5" ry="10"/><ellipse cx="8" cy="4" rx="5" ry="10"/><path d="M-11 10h6 M5 18h6"/>'
  }
  const labels={rain:'مطر',door:'باب',steps:'خطوات'}
  const routes=[['rain','door','steps'],['steps','door','rain'],['rain','steps','door']]
  const play=main('استمع إلى التسجيل',()=>{
    g.save({heard:true})
    g.audio.stop()
    g.audio.event('rain')
    g.audio.event('steps',2.5)
    g.audio.event('door',4.55)
    play.disabled=true
    g.later(()=>{play.disabled=false},5500)
  })
  const maps=stack()
  routes.forEach((route,i)=>{
    const desc=route.map(k=>labels[k]).join(' ثم ')
    const map=drawing(desc,300,78,`
      <path d="M264 41H40m15-6-15 6 15 6" stroke="#e7be94" fill="none" stroke-dasharray="6 4"/>
      ${route.map((k,j)=>`<g transform="translate(${260-j*110} 40)" stroke="currentColor" stroke-width="2" fill="#0e1c2c"><circle r="31"/>${sym[k]}</g>`).join('')}`)
    maps.append(button([map,line(desc)],()=>{
      if(!g.state.heard){g.say('شغّل التسجيل أولًا أو افتح الوصف النصّي.');return}
      if(i===2)g.win('بدأ التسجيل في الساحة الممطرة، عبر ممشىً مسقوفًا، وانتهى عند باب المخزن.')
      else g.say(i===0?'هل سمعتَ الصرير قبل وقع الخطوات؟':'اسمع البداية. هل تتوزّع الضربات فيها بإيقاع منتظم؟')
    },'dc-map'))
  })
  const caption=details('الوصف السمعي',line('ضجيج مطر يتلاشى، أربع ضربات متعاقبة على البلاط، ثم صرير مفصّلة وصفقة قصيرة.'))
  caption.addEventListener('toggle',()=>{if(caption.open)g.save({heard:true})})
  g.add(row(play,caption),tag('اختر طريق المسجّل من اليمين إلى اليسار'),maps)
}

function illusion(g){
  const {stage=0,order=[Math.random()<.5?0:1,Math.random()<.5?0:1,Math.random()<.5?0:1],heard=[]}=g.state
  const base=[330,440,554][stage]
  const high=[392,466,570][stage]
  const frequencies=[0,1].map(i=>i===order[stage]?high:base)
  const instruments=el('div','dc-duo')
  const transcript=el('div','dc-row')
  frequencies.forEach((freq,i)=>{
    const name=['أ','ب'][i]
    const pick=button('اختر '+name,()=>{
      if(heard.length<2){g.say('استمع إلى النغمتين أولًا.');return}
      if(i!==order[stage]){g.say('هذه هي الدرجة المرجعية. قارنها بالأعلى مرّة أخرى.');return}
      if(stage===2){g.win('ميّزتَ ثلاث درجات دخيلة. في الجولة الأخيرة كان الفارق 16 هرتز فقط.');return}
      g.run({stage:stage+1,order,heard:[]})
    })
    const play=button([tag('نغمة '+name),wave(i)],()=>{
      g.audio.stop()
      g.audio.tone(freq,1.4,.12)
      if(!heard.includes(i)){heard.push(i);g.save({order,heard})}
      play.classList.add('dc-on')
      g.later(()=>play.classList.remove('dc-on'),1400)
    },'dc-audio')
    play.setAttribute('aria-label','استمع إلى '+name)
    instruments.append(stack(play,pick))
    transcript.append(line(name+' · '+freq+' هرتز'))
  })
  g.add(row(tag('الجولة '+(stage+1)+' من 3'),button('المرجع · '+base+' هرتز',()=>{g.audio.stop();g.audio.tone(base,1.4,.12)})),
    line('اسمع النغمتين، ثم اختر التردّد الأعلى من المرجع. يقلّ الفارق مع كل جولة.'),instruments,
    details('قراءة مرئية لمقياس التردّد',transcript))
}

export const listening={2:whispers,7:signals,20:earMap,23:illusion}

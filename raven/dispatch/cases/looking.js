import { row, stack, button, main, line, el, num, tag, drawing, picture, slider } from './ui.js'

const signature='M21 81Q62 68 83 41Q120 0 96 48C76 83 97 96 123 58S122 89 151 64Q165 47 151 47Q132 74 180 64Q240 55 213 35Q205 28 198 42M53 88Q87 100 233 59M172 39l3-1'
function signed(ink){
  return drawing('توقيع بالقلم',258,108,`<path d="${signature}" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`)
}

function uv(g){
  const {x=55,y=33,found=false}=g.state
  const stamp=el('div','dc-stamp','نُسخة')
  const margin=el('div','dc-ink','راجع ظهر الورقة')
  margin.setAttribute('aria-hidden','true')
  const reveal=el('div','dc-reveal',margin)
  const lamp=el('div','dc-uv')
  const paper=el('div','dc-paper',el('div','dc-letterhead',num('04 / 17'),el('strong','','محضر الاستلام')),
    line('استُلِمت الموادّ قبل مغادرة آخر قطار.'),
    el('div','dc-signs',signed('#584635'),signed('#322d2b'),signed('#535248'),el('div','dc-blank','التوقيع الرابع')),
    stamp,reveal,lamp)
  const confirm=main('اقرأ الهامش',()=>g.win('«راجع ظهر الورقة». كان مكان التوقيع الرابع فارغًا، لكن الحبر الخفي قادك إلى الوجه الثاني.'),!found)
  const scan=(x,y)=>{
    x=Math.min(100,Math.max(0,Math.round(x)))
    y=Math.min(100,Math.max(0,Math.round(y)))
    paper.style.setProperty('--uvx',x+'%')
    paper.style.setProperty('--uvy',y+'%')
    horizontal.value=x
    vertical.value=y
    const hit=Math.hypot(x-27,y-82)<15
    if(hit&&confirm.disabled){
      confirm.disabled=false
      g.say('ظهر حبر أخضر في الهامش السفلي. اضغط لقراءة السطر كاملًا.')
      g.audio.tone(712)
    }
    g.save({x,y,found:!confirm.disabled})
  }
  const horizontal=slider('موضع الكشّاف أفقيًّا',0,100,x,v=>scan(v,Number(vertical.value)))
  const vertical=slider('موضع الكشّاف رأسيًّا',0,100,y,v=>scan(Number(horizontal.value),v))
  const point=e=>{
    const box=paper.getBoundingClientRect()
    scan((e.clientX-box.left)/box.width*100,(e.clientY-box.top)/box.height*100)
  }
  paper.addEventListener('pointerdown',e=>{paper.setPointerCapture(e.pointerId);point(e)})
  paper.addEventListener('pointermove',e=>{if(paper.hasPointerCapture(e.pointerId))point(e)})
  paper.style.setProperty('--uvx',x+'%')
  paper.style.setProperty('--uvy',y+'%')
  g.add(line('مرّر الضوء على هوامش الوثيقة. يمكنك أيضًا تحريكه بالمؤشّرين.'),paper,
    el('div','dc-axis',el('span','','أفقي'),horizontal,el('span','','رأسي'),vertical),confirm)
}

function lightTable(g){
  const {marked=[]}=g.state
  const points=[
    ['ساعة الحائط','03:12','03:17',15,23],
    ['مصباح الممر','I','I',50,14],
    ['لوحة اليوم','الأحد','الاثنين',85,28],
    ['رقم الباب','D-4','D-4',18,72],
    ['مؤشّر المصعد','↑ 7','↑ 7',50,55],
    ['مؤقّت الخروج','0:09','0:04',84,78]
  ]
  const photos=el('div','dc-compare')
  for(const index of [0,1]){
    const frame=el('div','dc-hall',picture('floor-13'))
    points.forEach(([name,a,b,x,y],i)=>{
      const value=index===0?a:b
      const hit=marked.includes(i)
      const cell=button(num(value),()=>{
        if(a===b){g.say(name+' مطابق في الصورتين. قارن أرقام الساعات والتاريخ.');return}
        const next=[...marked,i]
        if(next.length===3){
          g.win('تعدّت ساعة الحائط خمس دقائق، وتراجع المؤقّت خمس ثوانٍ، وتغيّر اسم اليوم. لا تصف الصورتان مرور الزمن نفسه.')
          return
        }
        g.run({marked:next})
        g.say(name+' تغيّر. بقي '+(3-next.length)+' من ثلاثة.')
      },'dc-point'+(hit?' dc-found':''),hit)
      cell.style.left=x+'%'
      cell.style.top=y+'%'
      cell.setAttribute('aria-label',name+' · '+value)
      frame.append(cell)
    })
    photos.append(el('div','dc-print',frame,tag('السالب '+(index+1))))
  }
  g.add(row(tag('حدّد الاختلافات في أيّ من الصورتين'),num(marked.length+' / 3')),photos)
}

// Same four props on the desk and under the inspection lens.
function objectAt(index){
  const items=[
    `<rect x="13" y="9" width="94" height="64" rx="4" fill="#ead7aa" stroke="#81532b"/>
     <path d="M19 15H101V67H19Z M28 30H92M28 54H92" fill="none" stroke="#996633"/>
     <path d="M45 21H75L60 26Z" fill="#b16c3a"/>
     <text x="60" y="48" text-anchor="middle" font-size="13" font-family="monospace" fill="#583a26">12.03.94</text>`,
    `<path d="M24 18L98 14 113 54 25 72Z" fill="#171719" stroke="#817760"/>
     <path d="M32 25L97 21 108 49 36 59Z" fill="#65412f"/>
     <path d="M28 21L97 17M38 66L110 52" fill="none" stroke-dasharray="4 5" stroke-width="3" stroke="#e1b185"/>
     <rect x="29" y="8" width="46" height="60" rx="5" fill="#202226" stroke="#d3b685"/>
     <path d="M32 14H72V62H32Z" fill="#ae6d32"/><path d="M38 15H66V61H38Z" fill="#e0bb59"/>
     <ellipse cx="52" cy="9" rx="23" ry="4" fill="#3b3532" stroke="#edd4aa"/>
     <text x="52" y="43" text-anchor="middle" font-size="12" font-family="monospace" fill="#2e211a">02/94</text>`,
    `<path d="M6 16H114V33a8 8 0 0 0 0 16V66H6V49a8 8 0 0 0 0-16Z" fill="#b8d4c9" stroke="#42665a"/>
     <path d="M82 16V66" stroke="#366659" stroke-dasharray="4 3"/>
     <path d="M21 25H72M21 56H72" stroke="#216455"/>
     <text x="46" y="45" text-anchor="middle" font-size="12" font-family="monospace" fill="#18362d">14.03.94</text>
     <circle cx="96" cy="39" r="6" fill="#332419" stroke="#e3e8d8"/>`,
    `<path d="M21 5H100V74L91 70 81 74 71 70 61 74 51 70 41 74 31 70 21 74Z" fill="#efe0c1"/>
     <path d="M31 15H91M31 22H91M31 29H68M31 36H91" stroke="#705748" opacity=".7"/>
     <path d="M30 45H90V62H30Z" fill="none" stroke="#a64e35"/>
     <text x="60" y="58" text-anchor="middle" font-size="11" font-family="monospace" fill="#973c26">10.03.94</text>`
  ]
  return drawing('وثيقة '+(index+1),120,82,items[index])
}
function desk(g){
  const {index=0}=g.state
  const evidence=[
    ['بطاقة السبت','السبت 12 مارس 1994','دعوة إلى حفل أقيم على الرصيف.'],
    ['لفافة الفيلم','فبراير 1994','تاريخ تعبئة الفيلم داخل العلبة.'],
    ['تذكرة مثقوبة','14 مارس 1994','تاريخ استعمال التذكرة عند البوابة.'],
    ['إيصال التحميض','10 مارس 1994','تاريخ استلام صور الرحلة الماضية.']
  ]
  const stage=el('div','dc-desk',picture('reel-board'))
  const zoom=el('div','dc-lens')
  const buttons=[]
  const heading=el('strong'),date=el('bdi'),hint=line()
  function focus(i){
    const [name,day,desc]=evidence[i]
    zoom.replaceChildren(objectAt(i))
    heading.textContent=name
    date.textContent=day
    hint.textContent=desc
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
  }
  evidence.forEach(([name],i)=>{
    const b=button([objectAt(i),num('0'+(i+1))],()=>{g.save({index:i});focus(i)},'dc-target')
    b.setAttribute('aria-label','تكبير '+name)
    buttons.push(b)
    stage.append(b)
  })
  const lens=el('div','dc-detail',zoom,stack(heading,date,hint))
  focus(index)
  g.add(line('التُقطت الصورة مساء 12 مارس 1994. افحص أركانها لاختيار غرض يستحيل وجوده يومها.'),stage,lens,
    main('اعزل هذا الغرض',()=>g.state.index===2?
      g.win('التذكرة مثقوبة في الرابع عشر. لا يمكن أن تكون قد استُخدمت قبل التقاط الصورة بيومين.'):
      g.say('الغرض الأقدم يمكن أن يبقى على المكتب. ابحث عن أثر استخدام لاحق للصورة.')))
}

function angle(g){
  const target=-13
  const initial=g.state.angle??14
  const trace=drawing('أثر توقيع ذهبي، فوقه توقيع أزرق قابل للدوران',258,145,`
    <path d="M8 88H250 M8 112H250 M8 64H250" stroke="#d8c299" stroke-opacity=".25" stroke-dasharray="2 4"/>
    <g transform="translate(0,12)" stroke-linecap="round" fill="none">
      <path d="${signature}" transform="rotate(${target} 128 60)" stroke="#ecbd7c" stroke-width="4"/>
      <path d="${signature}" stroke="#a6e4ff" stroke-width="2.6" opacity=".91"/>
    </g>`)
  trace.classList.add('dc-trace')
  const value=num(''),distance=el('small')
  const pen=trace.querySelector('path:last-child')
  const update=v=>{
    const delta=Math.abs(v-target)
    pen.setAttribute('transform','rotate('+v+' 128 60)')
    value.textContent=v+'°'
    distance.textContent=delta<=1?'أثر واحد':delta<5?'الحواف متقاربة':delta<14?'خطّان متجاوران':'التوقيعان متباعدان'
  }
  const range=slider('ميل التوقيع',-35,35,initial,v=>{g.save({angle:v});update(v)})
  const step=delta=>()=>{
    if(delta>0)range.stepUp()
    else range.stepDown()
    range.dispatchEvent(new Event('input'))
  }
  update(initial)
  g.add(line('حرّك الخط الأزرق حتى ينطبق على الذهب. يقبل القفل فرق درجة واحدة.'),trace,
    row(button('− 1°',step(-1)),value,button('+ 1°',step(1))),range,distance,
    main('جرّب فتح الخزنة',()=>{
      if(Math.abs(Number(range.value)-target)<=1)g.win('تطابق الميل. «هذه الورقة نُسخت وهي لا تزال على اللوح المائل».')
      else g.say(Number(range.value)>target?'خفّض الزاوية قليلًا.':'ارفع الزاوية قليلًا.')
    }))
}

export const looking={3:uv,5:lightTable,16:desk,21:angle}

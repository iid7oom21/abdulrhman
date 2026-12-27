import {table,el,btn,tag,head,note,row,card,grid,floor,next,arrow,pick,mix,input} from './night-kit.js'
import {monster,arms} from './night-arena.js'

export const teams = [map,bag,kitchen,drawWord,rule,auction,bridge,monster,story,arms]
const names=['اللاعب الأول','اللاعب الثاني']

function map(g){
  const ui=table(g,'tide-harbor')
  const pattern=pick([
    ['..#..','#.#.#','#...#','###..','...#.'],
    ['.#...','.#.#.','...##','.#...','###..'],
    ['...##','##...','...#.','.###.','..#..']
  ]).join('')
  let pos=0, fuel=16
  function see(){
    ui.show(tag('المرشد · صف الطريق لشريكك'),floor(5,i=>el('div','',i===pos?'●':i===24?'★':pattern[i]==='#'?'▧':'·')))
    g.say('● موقع المسافر، ★ المخرج، ▧ حاجز. احفظ الطريق قبل تسليم الجهاز.')
    g.actions(['أخفِ الخريطة',()=>ui.pass('المسافر',walk)])
  }
  function walk(message='اتبع تعليمات المرشد.'){
    ui.show(tag('وقود · '+fuel),head('المسافر'),card(note('الصف '+(1+Math.floor(pos/5))+' · العمود '+(pos%5+1)+' من اليسار'),
      row(...arrow.map((a,d)=>btn(a,()=>{
        const dest=next(pos,d,5)
        const clear=dest>=0 && pattern[dest]!== '#'
        if(clear)pos=dest
        if(pos===24)return ui.win('بلغتما المنارة في الضباب.',fuel)
        if(!--fuel)return ui.retry('نفد الوقود. اتفقا على طريق أقصر.',()=>{pos=0;fuel=16;ui.pass('المرشد',see)})
        walk(clear?'مررت بسلام.':'حاجز، جرّب اتجاهًا آخر.')
      })))))
    g.say(message)
    g.actions(['أعد الجهاز للمرشد',()=>ui.pass('المرشد',see)])
  }
  ui.pass('المرشد',see)
}

function bag(g){
  const ui=table(g,'lost-and-found')
  // Each teammate has a different shelf. Only the contents of the bag travel.
  const items=[['ماء',3,4],['حبـل',4,0],['خيمة',5,1],['موقد',3,0],
    ['غطاء',2,1],['عصير',2,4],['خبز',3,2],['تمر',1,2]]
  let packed=[], turn=0
  function draw(){
    const used=packed.reduce((sum,i)=>sum+items[i][1],0)
    const flags=packed.reduce((bits,i)=>bits|items[i][2],0)
    const label=i=>items[i][0]+' · '+items[i][1]
    const supplies=['مأوى','طعام','شراب','تسلّق']
    if(packed.includes(1))supplies[3]='تسلّق ✓'
    ui.show(tag('حقيبة مشتركة · '+used+' / 10'),
      row(...Array.from({length:10},(_,i)=>el('span','rn-path'+(i<used?' lit':'')))),
      card(row(...supplies.map((s,i)=>tag(s+((flags&(1<<i))?' ✓':'')))),
        packed.length?row(...packed.map(i=>btn(label(i)+' ×',()=>{
          packed=packed.filter(x=>x!==i);turn=1-turn;draw()
        },'is-on'))):note('الحقيبة فارغة')),
      head('رفّ '+names[turn]),
      grid(2,...items.map((x,i)=>btn(label(i),()=>{
        if(used+x[1]>10)return g.say('الحقيبة ممتلئة. اضغط على غرض لإخراجه.')
        packed.push(i);turn=1-turn;draw()
      },packed.includes(i)?'locked':'')).slice(turn*4,turn*4+4)))
    g.say('اجمعوا المؤن الأربع بلا زيادة. سلّموا الدور بعد كل تغيير، أو اتركوا الفرصة للشريك.')
    g.actions(['مرّر الدور',()=>{turn=1-turn;draw()}],['انطلقوا',()=>{
      if(flags===7&&packed.includes(1))return ui.win('بلغ الفريق القمة بكل المؤن.',11-used)
      g.say('علامة ✓ تعني أن الحاجة متوفرة. للتسلق تحتاجون الحبل.')
    }])
  }
  draw()
}

function kitchen(g){
  const ui=table(g,'curtain-party')
  const dishes=['شوربة','برغر','معكرونة']
  const ingredients=['خضار','لحم','دقيق']
  const tools=['قدر','شواية','مقلاة']
  let startTime, queue, tray, served, fouls, role, clock, active=false
  function start(){
    active=true;queue=mix([0,1,2]);tray=-1;served=0;fouls=0;role=0
    startTime=performance.now()
    draw()
  }
  function draw(){
    clock=head('')
    const station=(person,task,list,action)=>card(tag(names[person]),head(task),...list.map((s,i)=>btn(s,()=>action(i),tray===i && task==='التجهيز'?'is-on':'')))
    const prep=station(role,'التجهيز',ingredients,i=>{tray=i;draw()})
    const cook=station(1-role,'الطبخ',tools,i=>{
      if(tray<0)return g.say('انتظر اختيار المكوّن.')
      if(i===queue[0]&&tray===i){
        served++;g.tone(520,.14)
        queue.shift();queue.push(pick([0,1,2]))
        if(role&&served>=6){active=false;return ui.win('سلّم الشريكان الطلبات بعد تبادل الأدوار.',served)}
      } else if(++fouls>=3){
        active=false;return ui.retry('أُعيدت ثلاثة أطباق.',start)
      }
      tray=-1
      draw()
    })
    ui.show(row(tag('مكتمل '+served),clock,tag('مرتجع '+fouls+' / 3')),
      head(queue.map(i=>dishes[i]).join('  ←  ')),
      note('الأول يحتاج '+ingredients[queue[0]]+' ثم '+tools[queue[0]]),
      grid(2,...(role?[cook,prep]:[prep,cook])))
    g.say(served>=6?'اكتمل العدد. تابعوا العمل وسلّموا طبقًا بعد تبديل الأدوار.':'سلّموا ٦ أطباق على الأقل، منها طبق بعد تبديل الأدوار.')
    tick()
  }
  function tick(){
    if(!active)return
    const time=Math.floor((performance.now()-startTime)/1000)
    if(time>=60){active=false;return ui.retry('انتهت الوردية قبل تسليم الطلبات.',start)}
    if(time>=30&&!role){role=1;g.tone(780,.5);draw();return}
    clock.textContent=(role?'النهاية ':'التبديل ')+(30-time%30)+' ث'
  }
  g.every(tick,200)
  ui.show(card(head('وردية دقيقة واحدة'),note('الأول يجهّز المكوّن والثاني يختار أداة الطبخ. تتبدّل المهمتان بعد ٣٠ ثانية وتستمر قائمة الطلبات.')))
  g.say('لاعبان على الشاشة نفسها.')
  g.actions(['ابدأ الوردية',()=>{g.actions();start()}])
}

function drawWord(g){
  const ui=table(g,'instant-camera')
  const prompts=['برج الشمس','غابة القمر','قلعة الغيوم','مدينة الجسور','جزيرة النجوم','جبل العيون']
  let word=pick(prompts)
  const canvas=el('canvas','rn-wide')
  canvas.width=640;canvas.height=400
  canvas.style.cssText='display:block;touch-action:none;background:#041324;border:1px solid #57708c;width:100%;border-radius:8px;cursor:crosshair'
  const ctx=canvas.getContext('2d')
  ctx.strokeStyle='#ceeaff';ctx.lineWidth=5;ctx.lineCap='round'
  let lines=[],anchor=null, drawing=true
  function render(end){
    ctx.clearRect(0,0,640,400)
    for(const [a,b] of end?[...lines,[anchor,end]]:lines){
      ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()
    }
  }
  function point(e){
    const r=canvas.getBoundingClientRect()
    return [(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*400/r.height]
  }
  g.on(canvas,'pointerdown',e=>{
    if(!drawing||lines.length>=5||!e.isPrimary)return
    canvas.setPointerCapture(e.pointerId)
    anchor=point(e)
  })
  g.on(canvas,'pointermove',e=>{if(anchor&&e.isPrimary)render(point(e))})
  g.on(canvas,'pointercancel',()=>{anchor=null;render()})
  g.on(canvas,'pointerup',e=>{
    if(!anchor||!e.isPrimary)return
    lines.push([anchor,point(e)])
    anchor=null
    render()
    sketch()
  })
  function sketch(){
    ui.show(tag('سرّ الرسام · '+word),canvas)
    g.say('اسحب لرسم خط مستقيم · المتبقي '+(5-lines.length))
    g.actions(['تراجع',()=>{lines.pop();render();sketch()},!lines.length],
      ['أخفِ الاسم',()=>{drawing=false;ui.pass('فريق التخمين',guess)},!lines.length])
  }
  function guess(){
    ui.show(canvas,grid(2,...mix(prompts).map(option=>btn(option,()=>{
      if(option===word)return ui.win('عرف الفريق المكان. عدد الخطوط المستخدمة '+lines.length,6-lines.length)
      ui.retry('المكان كان «'+word+'».',()=>{
        word=pick(prompts.filter(p=>p!==word))
        lines=[]
        anchor=null
        drawing=true
        render()
        ui.pass('الرسام',sketch)
      })
    }))))
    g.say('اختر اسم المكان الذي رسمه شريكك.')
    g.actions()
  }
  ui.pass('الرسام',sketch)
}

function rule(g){
  const ui=table(g,'dome-disc')
  const criteria=['أزرق فقط','ذهبي فقط','دائرة فقط','مثلث فقط','مربّع فقط','أزرق أو دائرة','ذهبي ومربّع']
  const examples=mix([0,1,2,3,4,5])
  const token=i=>{
    const color=i<3?'أزرق':'ذهبي'
    const n=el('span','', ['●','▲','■'][i%3]+' '+color)
    n.style.color=i<3?'#7fdcff':'#ffcb73'
    return n
  }
  let chosen, shown
  function host(){
    ui.show(head('اختر قاعدة التصنيف سرًّا'),grid(2,...criteria.map((c,i)=>btn(c,()=>{
      chosen=i;shown=[];ui.pass('فريق الاستنتاج',test)
    }))))
    g.say('سيختبر الفريق الأشكال قبل إعلان القاعدة.')
    g.actions()
  }
  function accepts(i){
    return [i<3,i>=3,i%3===0,i%3===1,i%3===2,i<3||i%3===0,i>=3&&i%3===2][chosen]
  }
  function test(){
    ui.show(tag('افحص الأشكال واحدًا واحدًا'),
      grid(2,...examples.map(i=>btn(el('span','',token(i),note(shown.includes(i)?(accepts(i)?'ينتمي ✓':'مرفوض ×'):'؟')),()=>{
        shown.push(i);test()
      },shown.includes(i)?'locked':''))),
      ...(shown.length>1?[head('ما القاعدة؟'),grid(2,...criteria.map((c,i)=>btn(c,()=>{
        if(i===chosen)return ui.win('استنتجتم القاعدة بعد '+shown.length+' أمثلة.',7-shown.length)
        ui.retry('القاعدة كانت «'+criteria[chosen]+'».',()=>ui.pass('صاحب القاعدة',host))
      })))]:[]))
    g.say('اختبر شكلين على الأقل. كلما قلّت الأمثلة زادت النقاط.')
    g.actions()
  }
  ui.pass('صاحب القاعدة',host)
}

function auction(g){
  const ui=table(g,'auction-lots')
  const boxes=mix([['عملة منسية',3],['مفتاح قديم',6],['ياقوتة',9]])
  const coins=[10,10],value=[0,0],bids=[]
  let roundNo=0
  function offer(player){
    const amount=boxes[roundNo][1]
    const info=player===0?(amount>4?'أغلى من أربع قطع':'أرخص من أربع قطع'):(amount>=8?'لا يقل عن ثماني قطع':'أقل من ثماني قطع')
    ui.show(card(tag('الصندوق '+(roundNo+1)+' / 3'),head('▣'),note('تلميحك وحدك · '+info)),tag('رصيدك '+coins[player]),
      grid(4,...Array.from({length:coins[player]+1},(_,n)=>btn(String(n),()=>{
        bids[player]=n
        if(!player)return ui.pass(names[1],()=>offer(1))
        settle()
      }))))
    g.say('قدّم عرضك سرًّا. الصفر انسحاب. التعادل يترك الصندوق في المزاد.')
    g.actions()
  }
  function settle(){
    const [item,price]=boxes[roundNo]
    const winner=bids[0]>bids[1]?0:1
    const sold=bids[0]!==bids[1]
    if(sold){coins[winner]-=bids[winner];value[winner]+=price}
    const totals=value.map((v,i)=>v+coins[i])
    ui.show(head(item+' · '+price),tag(sold?'فاز '+names[winner]:'لم يُبع'),
      grid(2,...names.map((name,i)=>card(tag(name),note('عرض '+bids[i]),note('رصيد '+coins[i]),note('الثروة '+totals[i])))))
    roundNo++
    g.say('الثروة تجمع قيمة المقتنيات والرصيد المتبقي.')
    g.actions(roundNo<3?['الصندوق التالي',()=>ui.pass(names[0],()=>offer(0))]:
      ['النتيجة',()=>ui.win(totals[0]===totals[1]?'تعادل المزايدان.':'صاحب أعلى ثروة هو '+names[totals[1]>totals[0]?1:0],Math.max(...totals))])
  }
  ui.pass(names[0],()=>offer(0))
}

function bridge(g){
  const ui=table(g,'harbour-watch')
  let pieces=[],level=0
  const heights=[[1,3],[2,1],[3,1]]
  const symbols=['╲ نزول','─ مستوٍ','╱ صعود']
  function choose(i){
    const [from,to]=heights[level]
    ui.show(tag('المعبر '+(level+1)+' / 3'),card(head('الضفة اليسرى '+from+'  ·  اليمنى '+to),
      note('كل قطعة تغيّر الارتفاع درجة واحدة أو تبقيه. يضع الأول القطعة اليسرى.')),
      ...symbols.map((s,n)=>btn(s,()=>{
        pieces[i]=n-1
        if(i===0)return ui.pass(names[1],()=>choose(1))
        reveal()
      })))
    g.say('اتفقا على الخطّة ثم اختارا القطعتين سرًّا من اليسار إلى اليمين.')
    g.actions()
  }
  function reveal(){
    const [from,to]=heights[level]
    const success=pieces[0]+pieces[1]+from===to
    const path=[from,from+pieces[0],from+pieces[0]+pieces[1]]
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('viewBox','0 0 450 240')
    const y=h=>190-36*h
    svg.innerHTML='<rect y="210" width="450" height="30" fill="#184362"/><g fill="#58718a"><rect width="85" y="'+y(from)+'" height="250"/><rect x="365" width="85" y="'+y(to)+'" height="250"/></g><path d="M85 '+y(path[0])+' L225 '+y(path[1])+' L365 '+y(path[2])+'" fill="none" stroke="#efbd7b" stroke-width="9" stroke-linejoin="round"/>'
    ui.show(svg,head(success?'اتصل الجسر':'انقطع الطريق'))
    g.say('الارتفاع النهائي '+path[2]+' والمطلوب '+to)
    if(success&&++level===3)return ui.win('عبر الفريق الجسور الثلاثة.',3)
    g.actions([success?'المعبر التالي':'أعيدا الاختيار',()=>ui.pass(names[0],()=>choose(0))])
  }
  ui.pass(names[0],()=>choose(0))
}

function story(g){
  const ui=table(g,'torn-confession')
  const lines=[]
  function write(){
    const required=lines.length?lines.at(-1)[2]:''
    const field=input('ثلاث كلمات')
    const message=note(required?'ابدأ بكلمة «'+required+'»':'ابدأ أي حكاية من ثلاث كلمات.')
    ui.show(tag(names[lines.length%2]+' · '+(lines.length+1)+' / 4'),...lines.map(a=>card(a.join(' '))),message,field)
    g.say('آخر كلمة في كل دور تصبح أول كلمة في الدور التالي. لا تكرّر كلمة داخل السطر.')
    function send(){
      const words=field.value.trim().split(/\s+/)
      if(words.length!==3||new Set(words).size<3||words.some(w=>!/[\p{L}]/u.test(w)))return g.say('اكتب ثلاث كلمات مختلفة.')
      if(required&&words[0]!==required)return g.say('الكلمة الأولى يجب أن تكون «'+required+'».')
      lines.push(words)
      if(lines.length<4)return write()
      ui.show(head('الحكاية المكتملة'),...lines.map(a=>card(a.join(' '))))
      g.say('اقرأوا حكايتكم معًا.')
      g.actions(['اختم الحكاية',()=>ui.win('اكتملت الحكاية في اثنتي عشرة كلمة.',12)])
    }
    field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)send()}
    g.actions(['أضف السطر',send])
  }
  write()
}

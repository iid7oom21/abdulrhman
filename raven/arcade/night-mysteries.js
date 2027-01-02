import {portrait} from '../late-night/scene-kit/scene.js'
import {table,still,el,btn,tag,head,note,row,card,grid,floor,next,moves,arrow,pick,mix} from './night-kit.js'

export const mysteries = [door,train,banquet,house,glance,found,service,shadow,radio,guest]

function door(g) {
  const ui = table(g,'seven-windows')
  const tenants = [
    ['سلمى','١٤','◆','أزرق'], ['فواز','١٧','◉','أخضر'],
    ['نور','٢٢','◆','أخضر'], ['سامي','٢٨','✦','أزرق']
  ]
  const residents={'سلمى':14,'فواز':15,'نور':12,'سامي':0}
  const badge = ([name,flat,seal,color],visitor=false) => {
    const mark = head(seal)
    mark.style.color = color === 'أخضر' ? '#7ffabb' : '#6ebcff'
    // A duplicate borrows the same face. Only the original visual clues
    // matter, and the portrait never reveals a correct decision.
    const id=card(portrait(residents[name]),mark,tag(name+' · '+flat),note('ختم '+color))
    id.classList.add(visitor?'rn-visitor':'rn-id')
    return id
  }
  let queue
  function start(){
    queue = Array.from({length:5},(_,i)=>{
      const person = [...pick(tenants)]
      if (i%2) {
        const k = pick([1,2,3])
        person[k] = pick(tenants.filter(a=>a[k]!==person[k]))[k]
      }
      return person
    })
    queue = mix(queue)
    show()
  }
  function show(){
    if (!queue.length) return ui.win('أغلق الحارس المدخل ولم تتسلل أي نسخة. كلّ من عبر الباب طابق ختمه سجلّ السكان.',5)
    const visitor = queue[0]
    const beat=5-queue.length
    ui.show(still(0,['ثلاث طرقات. لم يرنّ الجرس.','سمعتَ الباب يغلق. الطرق مستمر.','صوتك من خلف الباب يقول «افتح».','انطفأ نور الدرج.','آخر زائر. يده على المقبض.'][beat]),
      tag('طرق الباب · '+(beat+1)+' / 5'),badge(visitor,true),
      head('سجل السكان'),grid(2,...tenants.map(person=>badge(person))))
    g.say('طابق الاسم والشقة وشكل الختم ولونه، ثم قرّر.')
    if(beat)g.moment(beat===4?'لا تتعجل. قارن الختم للمرة الأخيرة.':'لا تثق بالوجه وحده. النسخة تحمل الملامح نفسها.','knock',beat>=3)
    function decide(allow) {
      const honest = tenants.some(a=>a.every((x,k)=>x===visitor[k]))
      if (honest!==allow) return ui.retry(honest?'منعت ساكنًا يحمل ختمًا مطابقًا.':'دخلت نسخة تحمل بطاقة مزوّرة.',start)
      queue.shift()
      show()
    }
    g.actions(['افتح الباب',()=>decide(true)],['ارفض الدخول',()=>decide(false)])
  }
  start()
}

function train(g){
  const ui = table(g,'station-shadow')
  let signs, round, stop, target
  function start(){
    round=0
    signs=mix(['◯','◈','△','◉','◇','☾']).slice(0,5)
    ui.show(still(1,'الحارس الذي أغلق الباب يقف الآن داخل عربتك.'),head('محطة الانطلاق'),board(signs),note('احفظ رموز نوافذ الرصيف وترتيبها.'))
    g.say('ستمر بخمس محطات. انزل عند أول تغيير، ثم كرّرها في الخط الثاني.')
    g.actions(['اركب القطار',line])
  }
  function board(values) {
    const rail = grid(5,...values.map(v=>card(head(v))))
    rail.dir='ltr'
    return rail
  }
  function line(){
    stop=0
    target=pick([2,3,4,5])
    arrive()
  }
  function arrive(){
    stop++
    const display=[...signs]
    if (stop===target) {
      const i=pick([0,1,2,3])
      ;[display[i],display[i+1]]=[display[i+1],display[i]]
    }
    ui.show(still(1,['صوت المقصّ أول العربة.','تذكرة تُثقب في الظلام.','خطوات تقترب من مقعدك.','ظلّ خلف الزجاج.','يد على مسند مقعدك.'][stop-1]),tag('الخط '+(round+1)+' · رصيف '+stop),board(display),
      row(...Array.from({length:5},(_,i)=>el('span','rn-path'+(i<stop?' lit':'')))))
    g.tone(390,.3)
    g.say('إذا تبدّل ترتيب رمزين انزل، وإلا ابق في القطار.')
    g.moment(stop>2?'تسمع وقع حذائه. راقب النوافذ ولا تلتفت.':'ما زال الحارس يعدّ الركاب. راقب الترتيب.',stop===3?'walk':'bell',stop>2)
    function decide(exit){
      if(exit!==(stop===target))return ui.retry(exit?'الرموز لا تزال كما كانت.':'فاتت المحطة، تبدّل رمزان.',start)
      if(!exit)return arrive()
      if(++round===2)return ui.win('أبواب المحطة الحقيقية تنفتح. من نافذة القطار، كان تبدّل رمزين كافيًا لتعرف أين تنزل.',2)
      signs=display
      ui.show(head('بدّل الخط'),board(signs))
      g.say('احفظ ترتيب هذا الرصيف الجديد.')
      g.actions(['الخط التالي',line])
    }
    g.actions(['انزل',()=>decide(true)],['ابقَ',()=>decide(false)])
  }
  start()
}

function banquet(g){
  const ui=table(g,'echo-last-seat')
  const guests={'عمر':3,'سحر':14,'زيد':15,'هند':12}
  let night=0, count=4, seats, chosen, order
  function setup(){
    order=mix(['عمر','سحر','زيد','هند'])
    seats=Array(count).fill('')
    seats[0]=order[0]
    chosen=''
    draw()
  }
  function draw(){
    const dinner=el('div','rn-wide')
    dinner.style.cssText='position:relative;aspect-ratio:1;max-width:340px;align-self:center'
    const cloth=card(tag('الليلة '+(night+1)),head('☕'))
    cloth.style.cssText='position:absolute;inset:17%;border-radius:50%;background:radial-gradient(#433024,#1d1511);border:4px double #b28559'
    dinner.append(cloth)
    seats.forEach((name,i)=>{
      const seat=btn(name || 'فارغ',()=>{
        if (!i) return
        if(!chosen && !name) return g.say('اختر ضيفًا أولًا.')
        seats[i]=chosen
        chosen=''
        draw()
      },name?'is-on':'')
      const a=2*Math.PI*i/count
      seat.style.cssText='position:absolute;transform:translate(-50%,-50%);left:'+(50+37*Math.sin(a))+'%;top:'+(50-37*Math.cos(a))+'%;width:25%;padding:4px'
      if(name)seat.prepend(portrait(guests[name]))
      dinner.append(seat)
    })
    const waiting=order.slice(1).sort().filter(n=>!seats.includes(n))
    ui.show(still(2,['أربعة يتعشّون. من أين يأتي صرير الكرسي؟','ظهر مقعد خامس. لا تضع عليه اسمًا.','يتحرك كرسيان تحت المائدة. يدا الضيوف فوقها.'][night]),tag('المقاعد · '+count+'   |   الضيوف · 4'),dinner,
      note('بدءًا من الأعلى مع عقارب الساعة، بلا فراغات'),
      head(order.join(' ثم ')),
      row(...waiting.map(n=>{
        const key=btn(n,()=>{chosen=n;draw()},chosen===n?'is-on':'')
        key.prepend(portrait(guests[n]))
        return key
      })))
    g.say(chosen?'اختر مقعدًا لـ'+chosen:'اختر اسمًا ثم كرسيًا. اضغط على الجالس لإعادته.')
    g.actions(['قدّم العشاء',()=>{
      if(!order.every((name,i)=>seats[i]===name)) return g.say('راجع ترتيب المقاعد بدءًا من الأعلى.')
      if(++night===3)return ui.win('يتوقف صرير الخشب. بقي كرسيان لا اسم لهما.',3)
      count++
      setup()
      g.moment('صار على المائدة مقعد آخر. الأربعة لم يرفعوا عيونهم.','chill',true)
    }])
  }
  setup()
}

function house(g){
  const ui=table(g,'memory-lift')
  const rooms=mix(['مفتاح','مفتاح','مخرج','خزانة','ردهة','مرسم','معرض','مكتب','نافذة'])
    .map(name=>({name,marked:false}))
  let pos=4, keys=0, turns=0
  function enter(){
    const room=rooms[pos]
    if(room.name==='مفتاح'){keys++;room.name='خزنة فارغة'}
    if(room.name==='مخرج' && keys===2) return ui.win('وجدت المفتاحين وعبرت الباب. تركت الغرف تتبدّل وراءك، ووجدت أخيرًا بابًا تعرف إلى أين يؤدّي.', Math.max(1,30-turns))
    const adjacent=moves(pos,3)
    const plan=floor(3,i=>{
      const here=rooms[i]
      const label=i===pos?'●':here.marked?(here.name==='مخرج'?'⇱':'✦'):'؟'
      const cell=btn(label,()=>{
        if(!adjacent.includes(i))return
        pos=i;turns++
        // Only a vacant row moves. Room objects keep their own markers.
        const offset=((Math.floor(pos/3)+1)%3)*3
        rooms.splice(offset,0,rooms.splice(offset+2,1)[0])
        enter()
      },i===pos?'is-on':adjacent.includes(i)?'is-go':'locked')
      return cell
    })
    ui.show(still(3,['ثلاثة أبواب تمرّ من مكان الباب الذي جئت منه.','صوت معدن خلف الجدار. معك مفتاح واحد.','يدور القفل بنفسه. أين المخرج؟'][keys]),tag('مفاتيح '+keys+' / 2 · خطوات '+turns),head(room.name),plan,
      note('● أنت   ·   ✦ علامة   ·   ⇱ مخرج معلّم'))
    g.say('علّم الغرف وزر المربعات المجاورة حتى تجمع مفتاحين وتصل للمخرج. يتحرك الصف التالي مع كل خطوة.')
    if(turns&&room.name==='خزنة فارغة')g.moment('خذ علامة على المكان قبل أن يبتعد الصف عنك.','gear')
    g.actions([room.marked?'امسح العلامة':'ضع علامة',()=>{room.marked=!room.marked;enter()}])
  }
  enter()
}

function glance(g){
  const ui=table(g,'scene-props')
  let objects, look, hits, changed
  function start(){
    objects=mix(['⚿','☼','♧','✧','☾','☂','♙','✈','♢','♜','✂','♬'])
    hits=0
    look=0
    changed=-1
    draw()
  }
  function draw(){
    ui.show(still(4,changed<0?'في الزجاج، شخص يقف وراء كتفك.':'توقفت الخطوات. أي غرض لم يكن هنا؟'),tag('التغيّر '+look+' / 3   ·   اكتشاف '+hits+' / 2'),
      grid(4,...objects.map((v,i)=>{
        const prop=btn(head(v),()=>{
          if(changed<0) return g.say('أدر ظهرك أولًا.')
          if(i===changed){
            if(++hits===2)return ui.win('عادت الغرفة كما كانت قبل أن تضيع التفاصيل. التفصيلان اللذان كادا يختفيان هما ما أعاد للغرفة ملامحها.',4-look)
            g.say('أحسنت، احفظ الترتيب الجديد.')
          } else {
            g.say('تغيّر الرمز المحدد بالذهبي. راقب جيدًا في المرة التالية.')
          }
          const old=changed
          changed=-1
          if(look===3)return ui.retry('التبدّل الثالث أغلق الغرفة.',start)
          draw()
          ui.root.querySelectorAll('.rn-btn')[old].classList.add('is-on')
        })
        prop.style.fontFamily='serif'
        return prop
      })))
    if(changed===-1){
      if(!look)g.say('احفظ الرموز. اكتشف تغيّرين خلال ثلاث محاولات.')
      g.actions(['أدر ظهرك',()=>{
        g.actions()
        const words=['وقع قدمين…','خطوة واحدة تفصلك عنه…','صمتٌ تامّ.'][look]
        ui.show(still(4,words,true))
        g.moment(words,'walk',true)
        g.after(()=>{
          changed=pick(objects.map((_,i)=>i))
          objects[changed]=pick(['♜','♢','♬','✈','♧','☂','✿','☯','✉','☽','✸','♕','☁','❖','♣'].filter(x=>!objects.includes(x)))
          look++
          g.say('أي غرض تغيّر؟ اضغط موضعه.')
          draw()
        },1480)
      }])
    }
  }
  start()
}

function found(g){
  const ui=table(g,'lost-items')
  const goods=[
    ['كاميرا','◉','أحبس لحظة في صورة.',0],
    ['ساعة','◷','عقرباي يتوقفان بعد الغد.',2],
    ['مظلة','☂','أفتحها عندما يصل مطر الغد.',1],
    ['خاتم','◎','دائرة صغيرة فقدتها من إصبعي.',0],
    ['مفتاح','⚿','سيفتح صندوقي غدًا.',1],
    ['دفتر','▥','كتبت فيه موعدي بعد غد.',2]
  ]
  const queue=mix(goods)
  const days=['اليوم','غدًا','بعد غد']
  let day=0
  function display(){
    if(!queue.length)return ui.win('عاد كل غرض إلى صاحبه في الزمن الصحيح. على رفّ الغد، لم تبقَ حتى المظلّة.',6)
    const target=queue[0]
    const shelf=goods.filter(item=>item[3]===day && queue.includes(item))
    const speaker=portrait([12,13,15,1,6,0][goods.indexOf(target)])
    ui.show(still(5,queue.length<3?'اليد الممدودة لا تظهر في زجاج الخزانة.':'تصل البلاغات قبل أن تضيع الأشياء.'),tag('بلاغ '+(7-queue.length)+' / 6'),
      el('div','rn-witness',speaker,head('«'+target[2]+'»')),
      grid(3,...days.map((text,i)=>btn(text,()=>{day=i;display()},i===day?'is-on':''))),
      shelf.length?grid(2,...shelf.map(item=>btn(el('span','',head(item[1]),item[0]),()=>{
        if(item!==target)return g.say('رفض صاحب البلاغ هذا الغرض. اقرأ الوصف مجددًا.')
        queue.shift();display()
      }))):note('هذا الرف فارغ.'))
    g.say('افتح رف التاريخ المناسب وسلّم الغرض.')
  }
  display()
}

function service(g){
  const ui=table(g,'reel-board')
  let systems
  const labels=['ضغط الماء','جهد المصعد','هواء الطابق']
  function start(){
    systems=mix([2,7,3]).map((v,i)=>({v,liar:i===1}))
    draw()
  }
  function draw(){
    const critical=systems.some(s=>s.v===1||s.v===9)
    ui.show(still(6,critical?'صريرٌ حادّ. درجة واحدة تفصلك عن انقطاع التيار.':'يهمس صوت من شبكة التهوية بعكس ما تراه.'),head('نقطة الأمان ٥'),...systems.map((s,i)=>{
      const delta=Math.sign(5-s.v)*(s.liar?-1:1)
      return card(tag(labels[i]+' · '+s.v+' / 10'),
        row(...Array.from({length:10},(_,k)=>el('span','rn-path'+(s.v>k?' lit':'')))),
        row(btn('−',()=>adjust(i,-1)),note(!delta?'مستقر':delta>0?'التعميم ↑ ارفع':'التعميم ↓ اخفض'),btn('+',()=>adjust(i,1))))
    }))
    g.say('اضبط العدادات على ٥. تجاهل التعميم إذا ناقض المؤشر. عند ٠ أو ١٠ ينقطع التيار.')
  }
  function adjust(i,d){
    const s=systems[i]
    s.v+=d
    g.tone(140+35*s.v,.1)
    if(!s.v||s.v===10)return ui.retry('انقطع التيار. أعد ضبط الطابق.',start)
    draw()
    if(s.v===1||s.v===9)g.moment('نظرة أخيرة على المؤشر قبل الظلام.','chill',true)
    if(systems.every(s=>s.v===5))ui.win('استقر الطابق وتوقف التعميم المزيّف. اتّفقت العدّادات الثلاثة على رقم واحد، وبقي النور مضاءً.',3)
  }
  start()
}

function shadow(g){
  const ui=table(g,'darkroom-minute')
  const walls=[2,6,8,13,16,18,21]
  const relics=mix([3,5,9,11,17,22,24]).slice(0,3)
  let pos=0, trail=[0,0], steps=0
  function draw(){
    const shade=trail[0], target=relics[0]
    const delta=target%5-shade%5
    const hint=target===shade?'•':delta===0?(target>shade?'↓':'↑'):delta>0?'→':'←'
    const near=moves(pos,5).filter(i=>!walls.includes(i))
    ui.show(still(7,['الظل واقف. أنت الوحيد الذي يتحرك الآن.','هل تأخّر، أم كان يبحث عن شيء؟','بقي أثر. يدك عند خاصرتك، ويده تشير.'][3-relics.length]),tag('أثر '+(3-relics.length)+' / 3 · خطوة '+steps),floor(5,i=>{
      if(walls.includes(i))return el('div','','▧')
      const symbol=i===shade?'◐'+hint:i===pos?'●':near.includes(i)?'·':''
      return btn(symbol,()=>{
        if(!near.includes(i))return
        trail.push(pos);trail.shift();pos=i;steps++
        if(pos===target){
          relics.shift()
          g.tone(588)
          if(!relics.length)return ui.win('أرشدك ظلك إلى الآثار الثلاثة. بخطوةٍ خلفك، كان ظلك يصل إلى ما مررتَ به دون أن تراه.', Math.max(1,60-steps))
        }
        draw()
      },i===pos?'is-on':near.includes(i)?'is-go':'locked')
    }),note('● موضعك الذهبي · ◐ الظل · ▧ جدار'))
    g.say('اضغط خانة مجاورة. يتأخر الظل خطوتين ويشير من موضعه إلى أثر خفي، أفقيًا ثم رأسيًا.')
  }
  draw()
}

function radio(g){
  const ui=table(g,'city-radio')
  let pos, mistakes, turns, freq
  function start(){pos=20;mistakes=turns=0;freq=0;broadcast()}
  function broadcast(previous){
    const choices=moves(pos,5)
    const forecast=pick(choices.filter(i=>i!==previous))
    const dir=arrow.findIndex((_,i)=>next(pos,i,5)===forecast)
    ui.show(still(8,['تعرف صوت المذيع. إنه صوتك.','سمعتَ صراخك قبل أن تفتح فمك.','آخر عودة. المذياع يكمل عنك الكلمات.'][mistakes]),tag('FM  97.'+freq+' · عودات '+mistakes),head('«الآن سيتحرك '+arrow[dir]+'»'),
      floor(5,i=>btn(i===pos?'◉':i===4?'⇱':i===forecast?'✧':'·',()=>{
        if(!choices.includes(i))return
        if(i===forecast){
          if(++mistakes===3)return ui.retry('علق صوتك في البث.',start)
          pos=20
        } else pos=i
        if(pos===4)return ui.win('خرجت من نطاق البث. عند المخرج، خطوتَ خطوةً لم يسبقك صوت المذيع إليها.',Math.max(1,40-turns))
        turns++;freq=(freq+1)%10;broadcast()
        if(i===forecast)g.moment('سمعك. لا تكرّر الخطوة التي يتنبّأ بها.','chill',true)
      },pos===i?'is-on':choices.includes(i)?'is-go':'locked')))
    g.say('انتقل إلى خانة مجاورة حتى تصل إلى ⇱. اتّباع صوت المذيع يعيدك للبداية. غيّر التردد لتبديل التوقع.')
    g.actions(['غيّر التردد',()=>{freq=(freq+1)%10;g.tone(211+freq*19);broadcast(forecast)}])
  }
  start()
}

function guest(g){
  const ui=table(g,'curtain-closed')
  const furniture=['البيانو','المقعد','المصباح','المرآة','الساعة','الستارة']
  const order=[5,3,4,0,1,2]
  const places=['قرب الشباك','وسط القاعة','عند الباب','قرب السرير','قرب الرف','فوق المنصّة']
  const clues=['قرّب المقعد من الشباك، والمرآة من الباب.','أريد المصباح قرب السرير والساعة قرب الرف.','ضع البيانو وسط القاعة والستارة فوق المنصّة.']
  const rules=[[1,0],[3,2],[2,3],[4,4],[0,1],[5,5]]
  let night=0, first=-1
  function draw(){
    ui.show(still(9,['على الكرسي أثر معطف مبتل.','عُزفت نغمة في الطابق المهجور.','يطلب المفتاح الأخير. لا تنسَ وصاياه.'][night]),tag('ليلة '+(night+1)+' / 3'),...clues.slice(0,night+1).map(c=>note(c)),
      grid(2,...order.map((id,i)=>btn(el('span','',tag(places[i]),head(furniture[id])),()=>{
        if(first===-1)first=i
        else { [order[i],order[first]]=[order[first],order[i]]; first=-1 }
        draw()
      },i===first?'is-on':''))))
    g.say('اضغط على قطعتين لتبديلهما. حافظ على ترتيب الليالي السابقة.')
    g.actions(['استقبل الضيف',()=>{
      if(!rules.slice(0,2*(night+1)).every(([id,place])=>order[place]===id))return g.say('لم يرتح الزائر. راجع ملاحظاته.')
      first=-1
      if(++night===3)return ui.win('يرفع الضيف الغطاء ويبدأ بالعزف. عاد عازف الفندق بعد غياب ثلاثين عامًا.',3)
      draw()
      g.moment('عودة أخرى. ما زالت نغمة واحدة ناقصة.','bell')
    }])
  }
  draw()
}

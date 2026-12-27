import { el, row, stack, line, tag, num, button, main, drawing, scene, picture } from './ui.js'

function strings(g){
  const cards=[
    ['بطاقة السفر','قطار 17 · 03:10'],['بطاقة الخزانة','خزانة 9 · 03:24'],
    ['إيصال الأمانات','حقيبة 52 · 03:18'],['سجلّ الوصول','قطار 17 · الرصيف'],
    ['مفتاح نحاسي','خزانة 9 · البهو'],['قسيمة الاستلام','حقيبة 52 · المكتب']
  ]
  const {pairs=[],pending=null}=g.state
  const grid=el('div','dc-stringboard')
  const buttons=[]
  const wires=drawing('الخيوط بين البطاقات',100,100,pairs.map(([a,b],i)=>{
    const x=n=>n%2===0?76:24
    const y=n=>17+33*Math.floor(n/2)
    return `<line x1="${x(a)}" y1="${y(a)}" x2="${x(b)}" y2="${y(b)}" stroke="${['#ffac84','#abdcfb','#d6bef9'][i]}" stroke-width="1.6" stroke-linecap="round"/>`
  }).join(''))
  wires.firstChild.setAttribute('preserveAspectRatio','none')
  function choose(i){
    const existing=pairs.findIndex(pair=>pair.includes(i))
    if(existing>=0)g.run({pairs:pairs.filter((_,j)=>j!==existing),pending:null})
    else if(pending==null||pending===i)g.run({pending:pending===i?null:i})
    else g.run({pairs:[...pairs,[pending,i]],pending:null})
  }
  cards.forEach(([title,desc],i)=>{
    const link=pairs.findIndex(pair=>pair.includes(i))
    const b=button([tag(title),line(desc),el('i','',link>=0?String(link+1):'')],()=>choose(i),pending===i?'dc-on':'')
    if(link>=0)b.setAttribute('aria-label',title+' '+desc+' · الخيط '+(link+1))
    buttons.push(b)
  })
  grid.append(...buttons,wires)
  g.add(line('اضغط بطاقتين تحملان الرقم نفسه لمدّ خيط. المس بطاقة موصولة لفكّه.'),grid)
  if(pairs.length<3){g.say(pending==null?'مددت '+pairs.length+' من ثلاثة خيوط.':'اختر الطرف الآخر للخيط.');return}
  if(!pairs.every(([a,b])=>Math.abs(a-b)===3)){
    g.say('خيط واحد على الأقل لا يطابق رقم المرجع. فكّه وحاول مجددًا.')
    return
  }
  g.add(line('ما مسار الحقيبة بحسب التوقيت؟'),row(...['البهو ثم المكتب ثم الرصيف','الرصيف ثم المكتب ثم البهو','المكتب ثم البهو ثم الرصيف'].map((answer,i)=>
    button(answer,()=>i===1?g.win('وصلت الحقيبة بالقطار 17، ثم استلمها المكتب، وبعد ست دقائق استقرّت في خزانة البهو.'):
      g.say('ابدأ من البطاقة التي تحمل أبكر توقيت.')))))
}

function contradiction(g){
  const rows=[
    ['إيصال مقهى الرصيف','03:13','دُفعت الفاتورة نقدًا عند الصندوق.','lying-detective'],
    ['كاميرا المدخل الشمالي','03:17','أُغلق الباب ولم يُفتح بعدها.','floor-13'],
    ['شهادة الزائر','—','«غادرتُ المقهى بعد الدفع، ودخلتُ من الباب الشمالي قبل إغلاقه».','station-porter']
  ]
  const {seen=[],view=0}=g.state
  const tabs=row()
  rows.forEach(([name],i)=>tabs.append(button(name,()=>g.run({seen:[...new Set([0,...seen,i])],view:i}),i===view?'dc-on':'')))
  const [name,time,desc,photo]=rows[view]
  const choices=row()
  rows.forEach(([title],i)=>choices.append(button(title,()=>i===2?
    g.win('لم تمرّ سوى أربع دقائق بين الدفع والإغلاق. كان أقرب وصول ممكن عند 03:20، بعد إغلاق الباب بثلاث دقائق.'):
    g.say('الإيصال والكاميرا مؤرّخان من مصدر موثوق. قابل توقيتهما بما رواه الزائر.'),'',seen.length<3)))
  g.add(line('أقصر طريق من المقهى إلى الباب سبع دقائق مشيًا. الساعتان متزامنتان، والزائر كان يسير على قدميه.'),tabs,
    scene(photo,num(time),tag(name),line(desc)),tag(seen.length<3?'افتح المستندات الثلاثة أولًا':'أيّ مصدر يحمل رواية مستحيلة؟'),choices)
}

function logic(g){
  const tests=[
    ['instant-camera','يظهر العقرب فوق الثالثة في الصورة.','كانت الساعة تعمل لحظة التقاط الصورة.',false,'موضع العقرب لا يخبرنا إن كان يتحرّك.'],
    ['lost-and-found','أحصى الموظف مظلّتين في السجلّ، وثلاثًا على الرف.','عدد المظلّات لا يطابق السجلّ.',true,'يمكن التحقّق من الفرق بالعدّ.'],
    ['director-cinema','ظلّ ضوء الصالة مشتعلًا حتى الفجر.','قضى الحارس ليلته في الصالة.',false,'يمكن أن يبقى المصباح مضاءً والمكان فارغ.'],
    ['torn-confession','التسجيل متصل، ويظهر الظرف مختومًا في كل كادر.','لم يظهر الظرف مفتوحًا في التسجيل.',true,'الحكم محصور بما يظهر في الكادرات.'],
    ['echo-two','صدر صوت محرّك ثم اختفت إضاءة القارب.','المحرّك الذي سمعناه هو محرّك القارب.',false,'التزامن لا يحدّد مصدر الصوت.']
  ]
  const {cursor=0,results=[]}=g.state
  const [file,observation,claim,answer,why]=tests[cursor]
  const choose=value=>g.run({results:[...results,value===answer]})
  g.add(row(tag('هل يثبته ما نعرفه؟'),num((cursor+1)+' / 5')),scene(file,tag('ما نعرفه'),line(observation)),line('الحكم · '+claim))
  if(results.length===cursor){
    g.add(row(button('دليل كافٍ',()=>choose(true)),button('مجرّد انطباع',()=>choose(false))))
    return
  }
  const total=results.filter(Boolean).length
  g.add(line((results[cursor]?'أصبت. ':'راجع الحكم. ')+why),tag('الصحيح · '+total+' / '+results.length))
  if(cursor<4)g.add(main('الحكم التالي',()=>g.run({cursor:cursor+1})))
  else if(total>=4)g.add(main('أغلق الملف',()=>g.win('أصبت في '+total+' أحكام من خمسة. قوّة الاستنتاج تتوقّف على ما يمكن إثباته.')))
  else g.add(line('تحتاج إلى أربعة أحكام صحيحة على الأقل.'),main('أعد الأحكام',g.restart))
}

function interview(g){
  const suspects=[
    ['يونس','station-porter',[
      ['أين كنت عند الثالثة؟','في استراحة الموظفين. لم أغادرها حتى الرابعة.'],
      ['ما لون الحقيبة؟','بنيّ. كلّ الحقائب هنا متشابهة.'],
      ['من وقّع سجلّ البوابة؟','أنا، عند الثالثة والربع. السجلّ مثبّت عند البوابة.'],
      ['هل وقّعت عن بُعد؟','لا. كتبت اسمي أمام الحارس. مررت بالبوابة فعلًا.'],
      ['من يعمل في الوردية؟','لم أقرأ جدول اليوم.']
    ],[0,2,3],'حصر نفسه في الاستراحة، ثم أقرّ بأنه وقف عند البوابة ليوقّع.'],
    ['كلير','reading-actor',[
      ['متى رأيت الطرد؟','لم أرَ الطرد قبل فتحه في المكتب.'],
      ['من وضع الشريط الأزرق؟','أنا. لففته حول الطرد بيدي قبل خروجه من المحطة.'],
      ['أين تقفين الآن؟','في ردهة الاستقبال.'],
      ['كم كان وزن الطرد؟','لم أزنه.'],
      ['أيّ طرد غلّفتِ؟','نفسه الذي فتحوه في المكتب. رأيته في المحطة إذن.']
    ],[0,1,4],'تعرّفت إلى الطرد الذي لفّته بيدها، فانهار ادّعاء أنها رأته للمرة الأولى في المكتب.']
  ]
  const {person,asked=[]}=g.state
  if(person==null){
    g.add(line('اختر شاهدًا في هذا التدريب المستقل. ثبّت روايته ثم اختبرها واستوضح التناقض في ثلاثة أسئلة.'),
      el('div','dc-duo',suspects.map(([name,file],i)=>button([picture(file),el('strong','',name)],()=>g.run({person:i}),'dc-shot'))))
    return
  }
  const [name,,items,needed,conclusion]=suspects[person]
  const list=stack()
  for(const i of asked)list.append(el('div','dc-note',tag(items[i][0]),line(items[i][1])))
  g.add(row(tag(name),num(asked.length+' / 3')),list)
  if(asked.length===3){
    if(needed.every(i=>asked.includes(i)))g.add(main('سجّل التناقض',()=>g.win(conclusion)))
    else g.add(line('انتهت أسئلتك. ابدأ برواية الشاهد ثم اختبرها بقرينة مادية واطلب توضيحًا.'),main('أعد المقابلة',g.restart))
    return
  }
  items.forEach(([prompt],i)=>{
    if(asked.includes(i)||i===needed[2]&&!asked.includes(needed[1]))return
    g.add(button(prompt,()=>g.run({asked:[...asked,i]})))
  })
}

function post(g){
  const routes=[
    ['الميناء','echo-two','الرسالة الزرقاء',8,['الجسر المكشوف',3],['العبّارة',6]],
    ['السينما','harbour-cinema','الرسالة البيضاء',9,['الشارع المغمور',6],['ممرّ الصالة',4]],
    ['المحطّة','station-shadow','الرسالة الحمراء',13,['نفق المشاة',4],['طريق الساحة',7]]
  ]
  const {hops=[]}=g.state
  let elapsed=0
  const arrivals=hops.map((k,i)=>elapsed+=routes[i][k+4][1])
  const log=stack()
  arrivals.forEach((arrival,i)=>log.append(row(tag(routes[i][2]),num('03:'+String(arrival).padStart(2,'0')),line('الموعد '+routes[i][3]+' د'))))
  g.add(row(tag('انطلقت عند 03:00'),num('03:'+String(elapsed).padStart(2,'0'))),log)
  if(hops.length<3){
    const [name,file,letter,deadline,...roads]=routes[hops.length]
    g.add(scene(file,tag(name),line(letter+' · آخر موعد بعد '+deadline+' دقائق من الانطلاق')),
      line('تضاف مدة الطريق إلى الوقت الذي مرّ. أيّ طريق ستسلك تحت المطر؟'),
      row(...roads.map(([label,time],i)=>button(label+' · '+time+' د',()=>g.run({hops:[...hops,i]})))))
    return
  }
  const {selected=[]}=g.state
  const delayed=arrivals.map((t,i)=>t>routes[i][3]?i:-1).filter(i=>i>=0)
  g.add(line('اختر كل رسالة وصلت بعد موعدها، أو اترك القائمة فارغة إن وصل الجميع في الوقت.'),
    row(...routes.map(([, ,name],i)=>button(name,()=>g.run({selected:selected.includes(i)?selected.filter(n=>n!==i):[...selected,i]}),selected.includes(i)?'dc-on':''))),
    main('اعتمد السجلّ',()=>{
      if(selected.length===delayed.length&&delayed.every(i=>selected.includes(i))){
        g.win(delayed.length?'تأخّرت '+delayed.map(i=>routes[i][2]).join(' و')+'. غيّر مسارك في جولة أخرى لإنقاذ الوقت.':'وصلت الرسائل كلّها في موعدها قبل تسليم الوردية.')
      }else g.say('قارن وقت الوصول بالموعد. الوصول في الدقيقة المحدّدة مقبول.')
    }))
}

function price(g){
  const files=[
    ['لقطة الوصول',3,'لم يدخل المخزن أحد قبل 03:10.'],
    ['إيداع المفتاح',4,'أُعيد مفتاح المخزن عند 03:14، وبقيت النافذة مختومة.'],
    ['توقيع التسليم',2,'المستلم هو صاحب البطاقة 27.'],
    ['سجلّ البطاقات',3,'27 لمروان، و17 لفارس، و72 لليلى.'],
    ['لون الطرد',1,'الطرد مغطّى بقماش أزرق.']
  ]
  const {opened=[]}=g.state
  const remaining=8-opened.reduce((sum,i)=>sum+files[i][1],0)
  const drawer=el('div','dc-duo')
  files.forEach(([title,cost,text],i)=>{
    const active=opened.includes(i)
    drawer.append(button([tag(title),line(active?text:'− '+cost+' دقائق')],()=>g.run({opened:[...opened,i]}),active?'dc-on':'',active||remaining<cost))
  })
  g.add(row(tag('من تسلّم الطرد؟'),num(remaining+' / 8')),line('كل ملف مفتوح قفزة تستهلك من الدقائق الثماني. أثبت الاسم بأقل عدد من القفزات.'),drawer,
    row(...['ليلى','فارس','مروان'].map((name,i)=>button(name,()=>{
      if(!opened.includes(2)||!opened.includes(3)){g.say('تحتاج رقم بطاقة المستلم واسم صاحبها معًا. إن نفد الوقت فأعد الجولة.');return}
      if(i===2)g.win('تسلّم مروان الطرد. '+(opened.length===2?'حللتها بقفزتين، وهو أقصر طريق.':'استعملت '+opened.length+' قفزات. جرّب الاكتفاء بقفزتين.'))
      else g.say('قارن أرقام البطاقات بالتوقيع مرّة أخرى.')
    }))),button('أعد الميزانية',g.restart))
}

export const deduction={9:strings,12:contradiction,14:logic,17:interview,18:post,22:price}

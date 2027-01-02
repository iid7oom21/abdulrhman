// Each sightline corresponds to a physical feature in the still. The order
// stays left-to-right in both languages, matching the architecture outside.
const place=(x,y,ar,en,caption,fx,actor)=>({x,y,name:[ar,en],caption,fx,actor})
const door=['عين الباب','Peephole']
const windowName=['الشبّاك','Window']
const firstDoors=[
  place(19,48,'شقة ١٨','Flat 18',['حذاء المطر الأحمر. جيراني سافروا أمس وأخذوه معهم.','The red boots. My neighbours packed those when they left yesterday.'],'knock'),
  place(50,45,'المصعد','Lift',['المصعد واقف في دوري. الموية على الأرض توصل للدرج.','The lift is on my floor. A wet trail leads to the stairs.'],'lift'),
  place(82,62,'الدرج','Stairs',['مظلّتي الصفراء مقلوبة. آثار حافية تبدأ من تحت بابي.','My yellow umbrella, inside out. Bare footprints start right at my door.'],'footfall')
]
const lastDoors=[
  place(19,50,'شقة ١٨','Flat 18',['اختفى الحذاء. يطرق الجيران على الحائط من داخل شقّة فاضية.','The boots are gone. My neighbours knock from an empty flat.'],'twice'),
  place(50,49,'المصعد','Lift',['ماسكة سماعتي. إذا رفعت يدي ترفع يدها قبلي.','She’s holding my receiver. She raises her hand a beat before I do.'],'lift','reem'),
  place(83,60,'الدرج','Stairs',['الحين الآثار راجعة من الدرج. آخر خطوة باتجاه المصعد.','The prints come back up the stairs. The last one points at the lift.'],'footfall')
]
const firstWindows=[
  place(17,52,'غرفة النوم','Bedroom',['الشاشة تشوّش مع كل طقّة من الباب. واحد. اثنين. ثلاث.','Static rolls up the TV with each knock. One. Two. Three.'],'wire'),
  place(53,49,'المطبخ','Kitchen',['فيرا جارتي تلوّح لي من المطبخ. قاعدة تكتب تحذير على الزجاج.','My neighbour Vera waves from her kitchen. She’s writing a warning on the window.'],'twice','vera'),
  place(83,54,'الراديو','Radio',['الراديو مضيء. قبل العاصفة شلت بطارياته بنفسي.','The radio is on. I took its batteries out before the storm.'],'tune')
]
const shiftedWindows=[
  place(18,55,'غرفة النوم','Bedroom',['فيرا عند الستارة الحمرا. ومضتان قصيرتان. إشارتنا القديمة.','Vera, by the red curtain. Two short flashes. Our old signal.'],'twice','vera'),
  place(55,55,'المطبخ','Kitchen',['هذا معطفي. تقول أمّي ما فيه غيره في غرايمور.','My coat. Mum says it’s the only one in Greymoor.'],'breath','reem'),
  place(83,56,'الراديو','Radio',['الإبرة تتحرّك يمين ويسار مع نفسي.','The needle swings back and forth as I breathe.'],'tune')
]
const lateWindows=[
  place(18,54,'غرفة النوم','Bedroom',['خلف الستارة، أسمع حافلة تشتغل. ما فيه شارع في هالجهة.','I hear a bus start behind the curtain. There’s no road on that side.'],'horn'),
  place(50,48,'المطبخ','Kitchen',['الأسلاك في مطبخ فيرا مشبوكة في سقف شقّتي.','The wires in Vera’s kitchen run straight into my ceiling.'],'wire'),
  place(85,54,'الراديو','Radio',['فيرا حاطة أذنها على الراديو. بتصدّق النشرة إذا سمعتها.','Vera has her ear to the radio. She’ll believe that bulletin if it airs.'],'tune','vera')
]
export const gear={
  torch:[0,'المصباح','Torch','ومضتان تردّ بهما على فيرا.','Flash twice to answer Vera.'],
  camera:[1,'الكاميرا','Camera','فيلم لصورة واحدة من عين الباب.','One exposure through the peephole.'],
  cutters:[2,'القصّافة','Cutters','مقبضان معزولان لقطع النحاس الحيّ.','Insulated handles for cutting live wire.'],
  brass:[3,'مفتاح الطوارئ','Dial key','يفكّ قفل قرص الهاتف.','Releases the telephone dial.']
}
export function inventory(s){
  // Pre-apartment chapter saves could already be past the open drawer.
  return [...(s.ch>1||s.notes.includes('wire')?['torch','camera','cutters']:[]),...(s.notes.includes('brass')?['brass']:[])]
}
export function observation(s){
  const n=s.order.length,late=s.ch===8,home=s.at==='peek'
  const changed=home?n>=2:n>=1
  const exit=late?'lastRoom':n||s.flags.includes('connected')?'hub':'room'
  const result={
    kind:'watch',name:home?door:windowName,exit,home,
    bg:home?(changed?'hallShift':'hall'):(late?'courtLast':changed?'courtShift':'court'),
    points:home?(changed?lastDoors:firstDoors):(late?lateWindows:changed?shiftedWindows:firstWindows),
    hint:['اسحب المشهد أو اختر مكانًا. قرّب الصورة عشان تدقّق بالتفاصيل.','Swipe the view or choose a location. Zoom in to inspect it.'],
    next:exit,objective:-1
  }
  function task(objective,label,next,hint,item){
    return {...result,objective,label,next,hint,item}
  }
  if(home){
    if(!s.notes.includes('lock')&&exit==='room')
      return task(2,['تتبّع الآثار','Follow the prints'],'door',['اتبع الآثار المبلّلة إلى الدرج يمين المصعد.','Follow the wet tracks to the stairs on the right.'])
    if(n===2&&!s.flags.includes('knob')&&!s.notes.includes('evidence'))
      return task(1,['صوّرها','Take the photo'],{to:'print',note:'evidence'},['قرّب المصعد واستخدم الكاميرا على اللي ماسكة السماعة.','Find the woman in the lift and use your camera.'],'camera')
    if(n===3&&!late)
      return task(1,['واجهها','Face her'],'visitor',['ارجع للمصعد. شوف مين طلع.','Face the lift and see who got out.'])
    if(late)return task(1,['افحص العتبة','Check the threshold'],'threshold',result.hint)
    if(exit==='hub')return task(0,['اختبر المزلاج','Check the lock'],'lamps',result.hint)
  }else{
    if(!s.notes.includes('glass')&&exit==='room')
      return task(1,['اطرق الزجاج','Tap the glass'],'window',['راقب اللي تلوّح بيدها في المطبخ بالنص.','Watch the woman waving from the middle window.'])
    if(n===1&&!s.flags.includes('glass'))
      return task(0,['أرسل ومضتين','Flash twice'],{to:'signal',note:'reply'},['الستارة الحمرا على اليسار. استخدم مصباحك للردّ على فيرا.','Find the red curtain on the left. Signal Vera with your torch.'],'torch')
    if(late&&!s.flags.includes('blind')&&!s.flags.includes('warned'))
      return task(2,['نادِ فيرا','Reach Vera'],'warning',['انتقل للراديو في آخر شبّاك على اليمين.','Focus on the radio in the right window.'])
    if(exit==='hub')return task(2,['انظر إلى الشارع','Look down'],'reflection',result.hint)
  }
  return result
}

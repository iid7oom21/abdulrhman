import {sceneKit} from '../../late-night/scene-kit/scene.js'

const sheet=new URL('./art/crew.webp',import.meta.url).href
const scenes=[
  ['لوّن ضوء واحد طرف الشريط.','One light catches the edge of the film.'],
  ['تحرّك القارب الثاني عكس اتجاه الأول.','The second boat heads the other way.'],
  ['ثلاثة غادروا. ظلّ على شاشتي قاربان فقط.','Three went out. My screen shows only two.'],
  ['الشمع سليم. بأوصّلها قبل ما يبتلّ الحبر.','The seal is intact. I can keep the ink dry.'],
  ['وصل المدّ تحت قدمي.','The tide is at my feet.'],
  ['آخر رسالة. الماء أسرع منّي.','One letter left. The water is faster than I am.'],
  ['في التشويش نداء خافت.','There’s a call under the static.'],
  ['انطفأ المستقبل في نصّ النداء.','The receiver cut out mid-call.'],
  ['أشوف المنارة. الطاقم ينتظر ردّنا.','I see the light. They’re waiting for a reply.'],
  ['أعطني الشعار والمكان وإشارة الضوء.','I need the crest, position and light signal.'],
  ['فقدنا أثرهم. عدّل الأمر قبل الموجة الجاية.','We lost them. Correct the order before the next wave.'],
  ['شدّ يدك على يدي. وصلنا.','Hold on to my hand. You’re safe.']
]
const hints={
  home:['استلم أي محطة. كل محطة تحفظ دليلًا واحدًا في سجل الميناء.','Choose any desk. Each files a single clue in the harbour log.'],
  film:['أوقف الشريط قبل دخول القارب إلى الإطار. استعمل + و− لضبط أعشار الثانية.','Pause before the boat enters the frame. Use + and − to advance by tenths.'],
  ink:['خطط لطريقك بالقلم. إذا وصلت إلى الماء وقت المدّ، قارن تكلفة الانتظار وتكلفة الالتفاف.','Sketch a route with the pen. At high tide, compare waiting with a detour.'],
  radio:['راقب شدة الإشارة، ثم تتبّع النحاس المتصل من اليسار. يمكنك قراءة النبضات أيضًا.','Watch the signal strength, then follow the copper from the left. The pulses also have a visual readout.'],
  rescue:['طابق كل خانة مع سجلّ الميناء أسفل الأمر. اعتمد ترتيب النبضات من اليسار.','Match each field to the log below the order. Read pulses from the left.']
}
export function crew({host,surface,desk,level,sound,en,rescued}){
  const actor={film:12,ink:7,radio:4}[desk]??10
  const filed=level===3
  const row={film:0,ink:3,radio:6}[desk]??9
  const done=filed||desk==='rescue'&&rescued
  const index=desk==='home'?9:rescued&&desk==='rescue'?11:row+Math.min(2,level??0)
  const text=n=>scenes[n][+en]
  const line=desk==='home'?(en?'All stations, report.':'كل المحطات، أسمعكم.'):
    filed?(en?'Filed. Take this lead to the captain.':'حفظت الدليل. خذه للقبطان.'):text(index)
  const help=()=>hints[desk][+en]
  const kit=sceneKit({host,surface,actor,photo:sheet,en,mode:'bar',channel:'pier-crew',intro:line,hint:help,
    melody:desk!=='radio',ink:desk==='ink'||desk==='film'||desk==='radio',soundEnabled:sound})
  const wide=kit.aside.querySelector('.rs-art')
  wide.querySelector('img').hidden=true
  const tile=kit.aside.querySelector('.rs-setting')
  function still(n){
    for(const el of [wide,tile]){
      el.style.backgroundImage='url("'+sheet+'")'
      el.style.backgroundPosition=(n%3)*50+'% '+Math.floor(n/3)*100/3+'%'
      el.style.backgroundSize='300% 400%'
      el.dataset.still=n
    }
  }
  still(index)
  if(sound())kit.audio.unlock()
  if(done)kit.express('win')
  else if(desk!=='home'&&level){
    kit.express('step')
    if(desk!=='radio')kit.audio.play('bell')
  }else if(desk==='rescue')kit.audio.play('chill')
  function caution(){
    if(desk==='rescue'){
      still(10)
      kit.express('danger',text(10))
    }else kit.express('danger')
  }
  function update(){
    if(kit.aside.dataset.rsMood==='danger')kit.express('play',line)
  }
  return {destroy:kit.destroy,audio:kit.audio,caution,update}
}

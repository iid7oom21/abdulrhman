import { observation } from './apartment.js?v=evelyn-1'
import { people, circuits, routes, endings } from './calls.js?v=apartment-1'

// A save is a position, an inventory and a list of decisions. No live DOM,
// translated dialogue, pathfinding object or account identifier is persisted.
// The old build wrote the whole run again when its tab closed. Keep its
// slot read-only so even a still-open old build cannot undo a new game.
export const legacyKey = 'raven.ninth-line.v1'
export const key = 'raven.ninth-line.v2'
export const initial = () => ({
  at:'wake', knocks:[], step:0, ch:1, order:[], notes:[], flags:[], trust:[], safe:[],
  draft:null, retries:0, walk:null, ending:null
})
export function chapter(s, n = s.ch) {
  return [
    [], ['الشقّة ١٧','Apartment 17'],
    ...[0,1,2].map(i => circuits[s.order[i]]?.chapter || ['خطّ مجهول','An unknown line']),
    ['الكلمة المقصوصة','The Missing Word'],
    ['ثلاثة أصوات مستعارة','Three Borrowed Voices'],
    ['أمّي في السلك','Mother in the Wire'],
    ['جوف الردّاد','Inside the Repeater'],
    ['النشرة الأخيرة','The Last Bulletin']
  ][n]
}
export const journal = {
  otherMe:['وجهي في الممرّ','My face in the hall','دقّيت ثلاث مرّات عشان أحد يفتح لي. وحدة بوجهي ردّت من الممرّ بنفس الدقّات. بعدها سمعت دقّة رابعة من تلفوني وراي.','I knocked three times for help. A woman with my face copied all three in the hall. Then a fourth came from the phone behind me.'],
  otherHand:['يد عند التلفون','A hand by the phone','دقّيت ثلاث مرّات أطلب المساعدة. أحد قلّدني من الممرّ، ثم سمعت دقّة رابعة من تلفوني. شفت وحدة بمعطفي ويد على كتفها.','I knocked three times for help. Someone in the hall copied me. A fourth knock came from the phone. I saw my coat and a hand on its shoulder.'],
  warnSelf:['الدقّة الرابعة','The fourth knock','وصلت الخطّ التاسع بشقّتي قبل ساعتين. دقّيت على السماعة أحذّر نفسي. كنت أنا اللي سمعتها في البداية.','Line Nine reached my apartment two hours ago. I tapped the receiver to warn myself. It was me I heard at the start.'],
  letIt:['الدقّة الرابعة','The fourth knock','ما دقّيت. يد الردّاد نزلت على السماعة قبلي. من أول دقيقة في الشقّة وهو معي.','I held still. The Repeater tapped the receiver instead. It was in the room with me from the start.'],
  reply:['ومضتان','Two flashes','أجابت فيرا من خلف الستارة. المعطف الأصفر ما زال في المطبخ.','Vera answered from behind the curtain. The yellow coat stayed in the kitchen.'],
  evidence:['الصورة الوحيدة','One exposure','أنا في المصعد. البلاط مبلّل إلا تحت رجليّ. السماعة في الصورة بلا سلك.','Me, in the lift. The floor is wet except under my feet. There is no cord on the receiver.'],
  signal:['آخر إشارة','One last signal','ومضة طويلة، بعدها ومضتان. تحذير غرايمور من فيضان الطريق السفلي.','A long flash, then two short. Greymoor’s warning for a flooded road.'],
  lock:['قفل الطوارئ','Emergency lock','ثلاث لمبات حمراء على قفل بابي. السلك اللي يغذّيها راجع لبدّالة الطوارئ.','Three red lamps on my door. The cable that powers them leads back to the emergency switchboard.'],
  glass:['تحذير فيرا','Vera’s warning','فيرا جارتي في العمارة المقابلة شافت وحدة تشبهني عند بابي. حذّرتني من فتح الباب.','Vera lives across the street. She saw someone who looks like me at my door and warned me to keep it shut.'],
  forecast:['الساعة ٥:١٢','The 05:12 call','صوتي أعلن انتهاء الإخلاء قبل موعده بساعتين. أمّي روث قالت إن قفل بابي مربوط بثلاثة خطوط. لازم أنقذ أصحابها.','My own all-clear arrived two hours early. Mum says my door lock is wired to three lines. I have to rescue the people on them.'],
  wire:['بطاقة الصيانة','Service tag','كل خط علوي يكمل تسعة مع خط سفلي. اترك ٤ و٥ مفصولين.','Each top number and its bottom partner must add to nine. Leave 4 and 5 empty.'],
  record:['خطوط الأمان','Safety circuits','محطة التلفريك ٢، الفخّار ٥، الحافلة ٧. عند فكّ القفل أدر القرص بترتيب السجل هذا.','Cable station 2, pottery 5, bus 7. Dial in this ledger order when unlocking the door.'],
  paradox:['نسختان من الغرفة','Two rooms','جسدي لا يزال على الكرسي. صرت أشوف عبر النحاس. لا أقدر أطلع من هنا بصوت أحد غيري.','My body is still in the chair. I can see through copper now. I cannot escape in someone else’s voice.'],
  archive:['بكرة ١٩٩٢','1992 reel','قبل التشغيل اختبر الشريط. ترتيب العلامات من الأقدم إلى الأحدث، بما فيها القطعة المقصوصة.','Test the tape. Sort the cue times from earliest to latest, including the cutting.'],
  word:['كلمة «تجربة»','The word “drill”','تجربة إخلاء سُجّلت بصوتي. حُذفت أوّل كلمة. ظنّ الناس أن الطريق آمن.','An evacuation drill in my voice. Someone cut the first word. People thought the road was safe.'],
  current:['لوحة الطوارئ','Emergency panel','المؤشرات الثلاثة من اليسار إلى اليمين، اثنان ثم أربعة ثم ثلاثة. العجلة تنقل درجة إلى جارتها أيضًا.','Read left to right. Two, four, three. Turning one dial advances its neighbour too.'],
  voice:['شهادة روث','Ruth’s testimony','احتفظتُ بالتسجيل الذي تشرح فيه أمي من قصّ الكلمة. سمحت لي ببثّه.','I kept Mum’s recorded account of who cut the word. She gave me permission to broadcast it.'],
  seal:['الشريط المختوم','A sealed recording','قفلت التسجيل على وعد لأمي. ما أقدر أذيع صوتها.','I sealed the tape on a promise to Mum. I can’t broadcast her voice.'],
  brass:['مفتاح الطوارئ','Emergency key','فتح لي قفل القرص. باقي أرقام السجل الثلاثة، بالترتيب المطبوع.','The key releases the dial. I still need the three numbers in their printed order.'],
  'fragment-lift':['بكرة صفراء','Yellow spool','أحدهم يتدرّب على تقليد احتكاك عجلة التلفريك. في نهاية الشريط يتعثّر ويضحك.','Someone rehearses the squeal of the cable wheel. At the end they stumble and laugh.'],
  'fragment-clay':['شريط طابعة','Printer ribbon','بين الحروف المنتظمة طبعة إصبع مبتلّ بالطين. لا يستطيع الردّاد أن ينسخ ملمسها.','A clay thumbprint sits between perfect letters. The Repeater cannot copy its texture.'],
  'fragment-bus':['آخر تذكرة','Last ticket','تذكرة ذهاب باسمي بتاريخ الغد. في خانة الوجهة مكتوب «خارج الغرفة».','A one-way ticket in my name for tomorrow. Destination “outside the room”.'],
  'fragment-archive':['طلب قديم','An old request','صوتي في الشريط يقول «يمّه، لا تخلّينهم يسمعوني»، ثم أحد عشر عامًا من التشويش.','My voice on the tape says “Mum, don’t let them hear me.” Then eleven years of static.'],
  'fragment-heart':['فم من خزف','Porcelain mouth','من داخل القناع أسمع أنفاس كل من انتظر على الخط. أوقف التسجيل فتستمرّ.','Every caller on hold breathes inside the mask. I stop recording. The breathing continues.']
}
for (const id of routes) {
  const c = circuits[id]
  journal['memory-'+id]=[people[id][1], people[id][2], ...c.memory]
  journal['relic-'+id]=c.souvenir
  journal['clue-'+id]=c.clue
}
const unique = (list,value) => { if (value && !list.includes(value)) list.push(value) }
export function transition(s, action) {
  const a = typeof action === 'string' ? {to:action} : action
  if(s.at==='hub') unique(s.flags,'connected')
  delete s.focus
  delete s.zoomed
  if (a.line) unique(s.order,a.line)
  if (a.note) unique(s.notes,a.note)
  if (a.flag) unique(s.flags,a.flag)
  if (a.trust) unique(s.trust,a.trust)
  if (a.save) unique(s.safe,a.save)
  if (a.ch) s.ch=a.ch
  if (a.ending!=null) s.ending=a.ending
  Object.assign(s,{at:a.to,step:0,draft:null,walk:null})
}

const talk=(bg,lines,next,choices=[]) => ({kind:'talk',bg,lines,next,choices})
// The second side plays from the gallery, independently of the current run.
export const tapeTitle=['الوجه الثاني للشريط','The other side of the tape']
export const otherSide=talk('keepsake',[
  ['tape','على البكرة خمس وصلات. عند آخر وصلة، ثلاث طقّات. زرّ على خشب، شظيّة على زجاج، غطاء على حافّة كوب.','Five splices. At the last one, three taps. A button on wood, a shard on glass, a flask cap on the rim of a cup.','keepsake','taps'],
  ['reem','يمّه، خلّينا نجرب مرّة ثانية. أخاف إذا أحد طلب النجدة يروح صوتي.','Mum, let’s try again. What if someone needs help and I can’t get my voice out?','training'],
  ['nawal','دقّي على السماعة مرّتين. حتى لو ما قدرتِ تتكلّمين، أعرف إنّك هنا.','Knock twice on the receiver. Even if you can’t speak, I’ll know you’re there.','training'],
  ['tape','دقّتان. بعدها إحدى عشرة ثانية من الفراغ. ثم ينفتح خطّ ما كان موصولًا.','Two knocks. Eleven seconds of blank tape. Then a line opens. Nothing is plugged into it.','phone','twice'],
  ['nawal','خذي وقتك يا إيفلين. أنا معك. ما راح أحطّك على الانتظار.','Take your time, Evelyn. I’m here. I won’t put you on hold.','training'],
  ['tape','تنتهي البكرة. تدور في مكانها. في الغرفة نفسها، بعد إحدى عشرة سنة، يردّ أحد بدقّتين.','The tape runs out. The reel keeps turning. In the same room, eleven years later, two knocks come back.','keepsake','twice'],
  ['echo','خذوا وقتكم. أنا معكم.','Take your time. I’m here.','keepsake']
])
export const mementos=s=>s.notes.filter(n=>n.startsWith('relic-')||n.startsWith('fragment-')).length
const puzzle=(bg,id,next) => ({kind:'puzzle',bg,id,next})
const maze=(id,to) => ({kind:'maze',id,next:to})
const spotNote=(line,i)=>['memory-','clue-','relic-'][line==='clay' ? [1,0,2][i] : i]+line
const spot=(id,x,y,ar,en,to,done=false) => ({id,x,y,name:[ar,en],to,done})
const room=(bg,name,goal,hint,spots) => ({kind:'room',bg,name,goal,hint,spots})
const here=['الشقّة ١٧','Apartment 17']
const goRoom=(note) => ({to:'room',note})
const returnTo=(flag) => ({to:'hub',flag})
export const times=['','03:09','03:18','03:37','03:55','04:12','04:23','04:38','04:54','05:11']
export function scene(s) {
  const flags = key => s.flags.includes(key)
  const read = id => s.notes.includes(id)
  const order=s.order, line=order.at(-1), c=circuits[line]

  const cabinet=read('wire'), book=read('record'), phone=read('forecast')
  const mimic=s.safe.length
  switch (s.at) {
    case 'peek':
    case 'watch': return observation(s)
    case 'wake':
      // Older runs can already be partway through the original three lines.
      if(s.knocks)return {kind:'knock',bg:'knockDoor',next:{to:'firstEye',note:'otherMe'}}
      return talk('locked',[
      ['sound','الساعة ثلاث وتسع دقايق. أصحى في صالتي على صوت باب شقّتي يقفل من برّا.','03:09. I wake on my sofa to the sound of someone locking my apartment from outside.','locked','bolt'],
      ['reem','أنا إيفلين كارتر. نقلوا بدّالة غرايمور لبيتي لين يهدأ السيل. آخر من استلم المناوبة أمّي.','I’m Evelyn Carter. They moved the Greymoor switchboard into my flat until the flood passes. Mum had the last shift.','title','rain'],
      ['reem','أحاول ألفّ المقبض. فيه يد تلفّه من الجهة الثانية… بنفس رجفة يدي. مين واقف عند باب شقّة ١٧؟','I try the handle. Someone on the other side turns it with the very same tremor as my hand. Who’s outside number 17?','bolt','knock']
    ],'room')
    case 'firstEye': return talk('outside',[
      ['reem','اللي قلّدت دقّاتي واقفة برا… لها نفس وجهي! تأشّر لي أسكت.','The woman who knocked back is right outside. She has my face! She’s telling me to keep quiet.','outside','breath']
    ],'room')
    case 'firstBack': return talk('backHere',[
      ['reem','أنا عند الباب. مين اللي لابسة معطفي عند التلفون؟ وش هاليد على كتفها؟','I’m at the door. Who’s wearing my coat by the phone? Whose hand is on her shoulder?','backHere','wire']
    ],'room')
    case 'room': {
      const target = !read('lock') ? 'door' : !read('glass') ? 'window' : !phone ? 'phone' : !cabinet ? 'drawer' : !book ? 'log' : 'board'
      const aim = {
        door:read('otherMe')?['شوف وين راحت من عين الباب','Check the peephole. Where did she go?']:['شوف مين برا من عين الباب','Check who’s outside through the peephole'],
        window:['نادِ جارتك فيرا من الشبّاك','Signal your neighbour Vera at the window'],
        phone:s.knocks?['الهاتف الأحمر يرنّ. شوف مين يتّصل','The red phone is ringing. Check the caller']:['اطلب النجدة من الهاتف الأحمر','Call for help on the red phone'],
        drawer:['خذ أدوات أمّك من درج الملفات','Get Mum’s tools from the filing drawer'],
        log:['اقرأ سجلّ الخطوط','Read the line register'],
        board:['أعد توصيل البدّالة','Reconnect the board']
      }[target]
      const tips={
        door:['عين الباب فوق المزلاج، يمين الصالة.','The peephole is above the lock on the right.'],
        window:['الشباك فوق الكنبة على يسارك.','Try the window above the sofa on the left.'],
        phone:['السماعة الحمرا على طرف المكتب اليسار.','The red phone is on the left.'],
        drawer:['الدرج المفتوح بين اللوحة والباب.','Look in the open drawer between the board and door.'],
        log:['الدفتر الكبير قدّام الكرسي.','The big book in front of the chair.'],
        board:['اختر لوحة الأسلاك. بطاقة الصيانة محفوظة في دفترك.','Select the panel. Your journal holds the service tag.']
      }
      const open=(id, to) => id===target || read(({door:'lock',window:'glass',phone:'forecast',drawer:'wire',log:'record'})[id]) ? to : null
      return {...room('locked',here,aim,tips[target],[
        spot('door',88,26,'عين الباب','Peephole','peek',read('lock')),
        spot('window',18,26,'الشباك','Window','watch',read('glass')),
        spot('phone',13,72,'الهاتف','Phone',open('phone','phone'),phone),
        spot('drawer',57,54,'درج الملفات','Drawer',open('drawer','drawer'),cabinet),
        spot('log',55,77,'السجلّ','Register',open('log','ledger'),book),
        spot('board',47,41,'البدّالة','Switchboard',open('board','wire'))
      ]),target}
    }
    case 'door':
      if(s.knocks)return talk('bolt',[
        ['reem',read('otherMe')?'اختفت من الممرّ… بس أسمعها تتنفّس تحت الباب.':'الممرّ فاضي… بس أسمع أحد يتنفّس تحت الباب.',read('otherMe')?'She’s gone from the hall. But I can hear her breathing under the door.':'The hall is empty. But I can hear someone breathing under the door.','gap','breath']
      ],'listenDoor')
      return talk('bolt',[
      ['reem','ثلاث لمبات فوق المزلاج. السلك يمتدّ من تحت الباب ويرجع للبدّالة.','Three lamps on the bolt. The wire goes under the door and back to the switchboard.','bolt','bolt'],
      ['sound','أضرب الحديد بقبضتي. ترجع لي الضربة قبل ما تلمس يدي الباب.','I swing my fist at the door. The knock comes back before my hand lands.','bolt','knock']
    ],'listenDoor')
    case 'listenDoor': return {kind:'still',bg:'gap',id:'door',next:goRoom('lock')}
    case 'listenVault': return {kind:'still',bg:'feet',id:'vault',next:'memory'}
    case 'listenLine': return {kind:'still',bg:'hunter',id:'line',next:'reverse'}
    case 'window':
      if(s.knocks)return talk('palm',[
        ['vera','«إيفلين، لا تفتحين! شفت وحدة تشبهك عند بابك».','“Evelyn, keep the door shut! I saw your double in the hall.”','vera','twice'],
        ['reem','الحين فيه كفّ على شبّاكي من برّا. أنا في الدور الرابع!','Now there’s a hand outside my window. I live on the fourth floor!','palm','knock']
      ],goRoom('glass'))
      return talk('palm',[
      ['vera','تكتب فيرا بإصبعها على بخار الشباك. «لا تفتحي له». تمسح آخر حرف وتكتب «لها».','Vera writes in the condensation. “Don’t open it for him.” She rubs out the last word. “Her.”','vera','twice'],
      ['reem','الزجاج مسلّح. أدق بطرف المفكّ. كفّ من برّا تنطبق على كفّي.','Wire mesh inside the glass. I tap it with a screwdriver. A hand covers mine on the outside.','palm','knock'],
      ['reem','أنا بالدور الرابع. والكُمّ اللي ورا القزاز… أصفر مثل كُمّي.','Four floors up. And the sleeve on the other side… yellow like mine.','palm']
    ],goRoom('glass'))
    case 'incoming':
      return talk('title',[
        ...(flags('declined')?[['reem','قفلت الخطّ. يد من تحت المكتب رفعت السماعة.','I hang up. A hand under the desk picks up.','wireHand','bolt']]:[]),
        ['unknown','هنا إيفلين كارتر. الخامسة واثنتا عشرة دقيقة. تمّ الإخلاء.','Evelyn Carter speaking. 05:12. Evacuation complete.','phone','wire'],
        ['reem','هذا صوتي! الحين ثلاث وتسع دقايق. كيف وصلني اتّصال من بعد ساعتين؟','That’s my voice! It’s only 03:09. How did a call reach me from two hours ahead?','title'],
        ['nawal','إيفلين، معك أمّك. أنا تحت عند المولّد. السيل حاصر ثلاثة من أهل القرية.','Evelyn, it’s Mum. I’m downstairs by the generator. Three villagers are trapped in the flood.','nawal','rain'],
        ['nawal','كل لمبة على قفل بابك مربوطة بخطّ واحد منهم. أنقذي الثلاثة عشان ينفتح.','Each lamp on your lock is wired to one of their lines. Rescue all three to open your door.','bolt'],
        ['nawal','أدواتي في الدرج. وتذكّري، عندك ثمانية خطوط بس.','My tools are in the drawer. Remember, the board only has eight lines.','kit'],
        ['ninth',flags('declined')?'أنا الخطّ التاسع يا إيفلين. إذا ما رديتِ، أردّ عنك.':'إيفلين… شكرًا إنك ردّيتي على الخطّ التاسع.',flags('declined')?'This is Line Nine, Evelyn. If you don’t answer, I will.':'Evelyn… thank you for answering Line Nine.','phone','breath']
      ],goRoom('forecast'))
    case 'phone':
      if(s.knocks)return talk('phone',[
        ['reem','رقم المتّصل… هذا رقم شقّتي!','The number calling me… that’s my own apartment!','phone','ring']
      ],null,[
        ['أردّ','Answer',{to:'incoming',flag:'answered'}],
        ['أقفل الخطّ','Hang up',{to:'incoming',flag:'declined'}]
      ])
      return talk('title',[
      ['reem','أطلب الطوارئ. أسمع صوت الجرس من يدي. أنزّل السماعة… ولا زال يرنّ.','I dial emergency services. The ringing is coming from my hand. I put the receiver down… it keeps ringing.','phone','ring'],
      ['unknown','هنا المهندسة إيفلين كارتر. الساعة الخامسة واثنتا عشرة دقيقة. اكتمل الإخلاء. غرايمور خالٍ من السكّان.','Engineer Evelyn Carter speaking. It’s twelve past five. Evacuation complete. Greymoor is empty.','title','wire'],
      ['reem','هذا صوتي. الحين ثلاث وتسع دقايق. ما قلت هالكلام! من معي؟','That’s me. It’s only nine past three. I never said that! Who’s there?'],
      ['nawal','إيفلين؟ لا تعلّقين! أنا في غرفة المولّد، والسيل قطع طريق الجبل. باقي ثلاثة محبوسين برّا.','Evelyn? Don’t hang up! I’m in the generator room. The flood cut the mountain road. Three people are stranded.','nawal','rain'],
      ['reem','يمّه، الباب ما ينفتح. حتى الطوارئ ترنّ عندي.','Mum, I’m locked in. Even emergency calls ring right back.','title'],
      ['nawal','قفل الطوارئ اللي ركّبوه على بابك مربوط بخطوطهم. في الدرج بطاقة الصيانة وأدواتي.','That emergency lock they fitted draws power from their lines. My tools and the service tag are in the drawer.','nawal'],
      ['ninth','كان عندكم ثمانية خطوط يا إيفلين. شكرًا إنك رديتِ على التاسع.','Eight lines, Evelyn. Thank you for answering the ninth.','locked','wire']
    ],goRoom('forecast'))
    case 'drawer':
      if(s.knocks)return talk('kit',[
        ['reem','مصباح، قصّافة، وكاميرا. باقي فيها صورة وحدة.','Torch, cutters and a camera. One shot left.','kit','pocket'],
        ['paper',...journal.wire.slice(2),'manual']
      ],goRoom('wire'))
      return talk('locked',[
      ['paper','أمر فصل الخدمة. ١٤ نوفمبر ٢٠٠٣. لا تغادر عاملة المناوبة قبل تلقّي الرد من كل مشترك.','Service termination. 14 November 2003. The operator may not leave until every subscriber has answered.'],
      ['reem','ثلاث وصلات في الدرج. على البطاقة خدوش محفورة بمسمار.','Three patch leads in the drawer. Someone scratched a message with a nail.','manual'],
      ['paper',...journal.wire.slice(2),'manual'],
      ['reem','تحت الورق مصباح أمّي وكاميرا فيها صورة وحدة وقصّافة معزولة. آخذها معي وأحطّ البطاقة في دفتري.','Mum’s torch, a camera with one shot left and insulated wire cutters. I pocket the tools and file the tag in my journal.','kit','pocket']
    ],goRoom('wire'))
    case 'ledger': return talk('signature',[
      ['paper',...journal.record.slice(2)],
      ['reem','في أسفل الصفحة بصماتي. الحبر توّه ما نشف.','My fingerprints at the foot of the page. The ink is wet.']
    ],goRoom('record'))
    case 'wire': return puzzle('locked','wire','connected')
    case 'connected': return talk('locked',[
      ['nawal','اختاري خطّ واتبعي صوت صاحبه. جسمك يبقى في الشقّة، وصداك يمشي داخل السلك.','Choose a line and follow the caller’s voice. Your body stays here. Your echo travels through the wire.','locked','wire'],
      ['reem',s.knocks?'يمّه، مين اللي قلّد دقّاتي عند الباب؟':'يمّه، مين اللي تكلّم من الخطّ التاسع؟',s.knocks?'Mum, who copied my knocks at the door?':'Mum, who was that on Line Nine?'],
      ['nawal','نسمّيه الردّاد. يسكن الخطّ التاسع. يبدأ بدقّاتك، بعدها يسرق صوتك ووجهك.','We call it the Repeater. It lives on Line Nine. First your knocks, then your voice and your face.','nawal']
    ],{to:'hub',flag:'connected'})
    case 'hub': {
      const n=order.length
      const evidence=read('evidence')
      const haunt=['','glass',evidence?'knob':'latch','latch'][n]
      const clean=!haunt||flags(['','glass','knob','latch'][n])
      const goal=clean?['اختر خطًّا من لوحة البدّالة','Choose a line on the switchboard']:[
        null,['اعثر على فيرا وأشِر لها بالمصباح','Signal Vera with your torch'],
        evidence?['اقطع السلك الخارج من الدرج','Cut the wire coming from the drawer']:['صوّر اللي في المصعد من عين الباب','Photograph the lift through the peephole'],
        ['ارجع لعين الباب. مين اللي طلع؟','Look again. Who got out?']
      ][n]
      return {...room('locked',here,goal,clean?
        ['اختر اللوحة في الوسط، ثم اختر أحد المتصلين.','Select the centre board, then choose a caller.']:
        ['تتبّع العلامة الذهبية. افتح الدفتر لمراجعة الأدوات.','Follow the gold marker. Your journal lists the available tools.'],[
        spot('board',47,41,'الخطوط','Lines',clean?'choose':null),
        spot('glass',18,26,'الشباك','Window','watch',n!==1||clean),
        spot('knob',57,54,'الدرج','Drawer',n===2&&!clean&&evidence?'snip':'stubs',n!==2||clean),
        spot('latch',88,26,'عين الباب','Peephole','peek',n<2||clean),
        spot('log',55,77,'السجلّ','Register','index',true),
        spot('phone',13,72,'الهاتف','Phone','redial',true)
      ]),target:clean?'board':haunt,haunt:clean?'':haunt}
    }
    case 'signal': return talk('vera',[
      ['vera','ترفع فيرا مصباحها مرتين، ثم تطفئه. يد بكمّ أصفر تردّ عليها من مطبخها.','Vera flashes her light twice, then goes dark. A yellow sleeve answers her from inside her own kitchen.','vera','flash'],
      ['reem','في الزجاج صورتين لي. واحدة معي هنا، والثانية قاعدة تتعلّم كيف أتنفّس.','There are two reflections of me. One is here. The other is learning how I breathe.','courtShift','breath']
    ],'fog')
    case 'print': return talk('instant',[
      ['reem','تطلع الصورة دافية. قبل ما يبان وجهي في المصعد، أسمع مغلاق كاميرا من الجهة الثانية.','The print comes out warm. Before my face develops in the lift, I hear another shutter on the other side.','instant','shutter'],
      ['reem','السماعة اللي بيدها ما لها سلك. السلك هنا، يتحرّك في درج الصالة. أحفظ الصورة في دفتري.','Her receiver has no cord. The cord is here, moving in my drawer. I slip the print into my journal.','cabinet','wire']
    ],'hub')
    case 'snip': return {kind:'item',bg:'cabinet',item:'cutters',next:'cord',exit:'hub',
      name:['درج الملفات','The file drawer'],goal:['السلك حيّ ويلتفّ على معصمي. بأي أداة أقطعه؟','A live wire coils around my wrist. What can cut it?'],
      hint:['اختر القصّافة بمقبضها العازل.','Choose the cutters with the insulated grips.']}
    case 'visitor':
      if(s.knocks?.length===3)return talk('near',[
        ['sound','الردّاد يكرّر دقّات إيفلين الثلاث من الممرّ. نفس الوقفات. نفس الأماكن.','The Repeater copies Evelyn’s three knocks in the hall. Same pauses. Same spots.','knockDoor'],
        ['unknown','إيفلين… علّميني الرابعة وأقدر أطلع.','Evelyn… Teach me the fourth and I can get out.','near','alarm'],
        ['reem','يبغى يطلع من الخطّ التاسع. عشان كذا يحاول يقلّدني.','It wants out of Line Nine. That’s why it’s trying to copy me.','outside','breath']
      ],'double')
      return talk('near',[
      ['sound','دقّة عند المصعد. دقّة عند شقّة ١٨. الدقّة الثالثة على عيني.','One tap by the lift. A second by 18. The third on my eye.','hallShift','footfall'],
      ['unknown','إيفلين؟ افتحي. نسيت مفتاحي عندك.','Evelyn? Let me in. I left my key in there.','near','alarm'],
      ['reem','تضحك بنصّ فمها. أجرّب أغمض عيني. ما عاد أقدر.','That lopsided smile is mine. I try to close my eyes. They won’t shut.','near','breath']
    ],'double')
    case 'lamps': return talk('locked',[['reem',
      ['المزلاج موصول بثلاث دوائر.','لمبتان باقيتان. وراء الباب أحد يعدّ معي.','باقي لمبة واحدة. أسمع قلبي في المقبض.'][order.length],
      ['Three live circuits.','Two lamps left. Someone’s counting with me.','One lamp. My pulse is in the handle.'][order.length],'locked','bolt']],'hub')
    case 'redial': return talk('phone',[['ninth',...[
      ['الرقم المطلوب محبوس الآن. حاول في غرفة أخرى.','The number you dialled is trapped. Please try another room.'],
      ['أعرف الحين كيف يتنهّد أول واحد. تبغين أسمّعك؟','I know how your first caller sighs now. Want to hear?'],
      ['بقي لي واحد. وبقي لك واحد.','One more for me. One more for you.'],
      ['ما عاد فيه أحد ينتظر. حتى أنتِ.','No one on hold now. Not even you.']
    ][order.length],'phone','wire']],'hub')
    case 'reflection': return talk('ridge',[['reem','أشوف سيارة الصيانة تحت. المسّاحات شغّالة من غير سائق.','My truck’s down there. The wipers are on. No driver.']],'hub')
    case 'stubs': return talk('signature',[['paper','آخر مناوبة باسم روث كارتر. في خانة التسليم خطّ أبيض بلا توقيع.','Ruth Carter’s last shift. A white line in place of the handover signature.']],'hub')
    case 'index': return talk('manual',[['paper',...journal.record.slice(2)]],'hub')
    case 'fog': return talk('maskGlass',[
      ['sound','يقترب الزفير من الزجاج. في البخار ينرسم وجه بلا عيون.','A breath approaches the glass. The steam outlines a face with no eyes.','maskGlass','breath'],
      ['reem','أمسحه بكمّي. يختفي جزء من انعكاسي معه.','I wipe it with my sleeve. Part of my reflection comes off with it.']
    ],returnTo('glass'))
    case 'cord': return talk('cabinet',[
      ['sound','الدرج ينتفخ مع الشهيق. سلك أسود يطلع منه، مربوط في ظلّي.','The drawer swells with each breath. A black wire snakes out, tied to my shadow.','cabinet','breath'],
      ['reem','أضغط على مقبض القصّافة. يصرخ بصوتي وأنا ساكتة.','The cutters bite through. It screams with my mouth shut.','cutWire','snip']
    ],returnTo('knob'))
    case 'choose': return {kind:'choose',bg:'locked',choices:routes.filter(k=>!order.includes(k)).map(k=>({id:k,to:{line:k,to:'pickup',ch:order.length+2}}))}
    case 'pickup': return talk(c.image,c.greeting,'passage')
    case 'passage': return maze(line,'arrival')
    case 'arrival': return talk(c.scene,[
      ['reem',...[
        ['أشوف من عيون ما هي عيوني. أحسّ بطرف المكتب ضاغط على ركبتي. ما تحرّكت من شقّتي.','I’m looking through someone else’s eyes. The desk still presses on my knee. I never left my flat.'],
        ['أبعد يدي عن السماعة شبر. يختفي المكان. أقرّبها وأحسّ بيده فوق يدي.','I move the receiver an inch. The place disappears. I put it back and feel a hand over mine.'],
        ['ما عاد أحتاج أمسك السماعة. السلك صار يطلع من تحت جلدي.','I no longer need to hold the receiver. The wire comes out from under my skin.']
      ][order.length-1]]
    ],'site')
    case 'site': {
      const ready=read('memory-'+line) && read('clue-'+line)
      const path=c.spots.map(([id,x,y,ar,en],i)=>spot(id,x,y,ar,en,'look'+i,read(spotNote(line,i))))
      return {...room(c.scene,c.name,ready?[c.controls[2],c.controls[3]]:c.goal,ready?
        journal['clue-'+line].slice(2):['فتّش العلامتين في المكان، وفيه تذكار اختياري مخبّأ.','Look at the two scene markers. You can also find a keepsake.'],
        [...path,spot('device',...c.controls,ready?'machine':null)]),target:ready?'device':path.find(p=>!p.done).id}
    }
    case 'look0':
    case 'look1':
    case 'look2': {
      const i=Number(s.at.at(-1))

      return talk(c.spots[i][0],c.spots[i].slice(5),{to:'site',note:spotNote(line,i)})
    }
    case 'machine': return puzzle(c.scene,c.test,'favour')
    case 'favour': return talk(c.image,c.question,null,c.options.map((label,i)=>[...label,{to:'answer',trust:i?null:line}]))
    case 'answer': {
      const shared=s.trust.includes(line)
      return talk(c.image,[c.reply[shared?0:1],
        ['sound',...[
          ['الكرسي يدور بي نصف دورة. لمبة انطفأت. فيه أحد يتنفّس على الشبّاك.','The chair turns halfway round. One lamp goes out. Someone breathes on the window.'],
          ['تخفت اللمبة الثانية. المصعد يوقف في دوري. صوتي يقول لي «جهّزي الكاميرا».','A second lamp fades. The lift stops on my floor. My voice says, “Get the camera.”'],
          ['طفت آخر لمبة. المقبض يتحرّك وأنا بعيدة عنه.','The last lamp goes dark. The handle moves without me.']
        ][order.length-1],'locked','bolt']
      ],'hub')
    }
    case 'double': return talk('exchange',[
      ['reem','انفتح باب شقّتي. وين الممرّ؟','My front door opens. Where’s the landing?','loop','bolt'],
      ['reem','قدّامي صالتي. نفس الدفتر. نفس الكرسي. وأنا على الكرسي.','My living room. Same ledger. Same chair. And I’m sitting in it.','loop'],
      ['sound','أمرّ من الباب. يطلع صوت السماعة من خلفي… ثم أجده في يدي.','I cross the threshold. A dial tone sounds behind me… then it’s in my hand.','overrun','snap'],
      ['nawal','إيفلين، لا تمشين ثانية. هذا باب مرسوم من صوتك. وصّلي الأرشيف. اسمعي أول كلمة في شريط سنة اثنين وتسعين.','Stop walking, Evelyn. It built that door out of your voice. Patch into the archive. Listen for the first word on the 1992 tape.','overrun'],
      ['reem','وش سويتي يا يمّه؟','What did you do, Mum?']
    ],{ch:5,to:'archivePass',note:'paradox'})
    case 'archivePass': return maze('archive','vault')
    case 'vault': {
      const ok=flags('tv')&&read('archive')
      return {...room('archive',['غرفة التسجيل','Recording vault'],ok?['اربط قِطع الشريط','Splice the tape']:['افحص الخزنة والشاشة','Inspect the safe and the monitor'],
        ['الخزنة يمينك، الشاشة بالنص، والبكرة يسارك.','Safe on the right. Monitor at the centre. Reels on the left.'],[
        spot('safe',82,56,'الخزنة','Safe','safe',read('archive')),
        spot('tv',55,41,'الشاشة','Monitor','tv',flags('tv')),
        spot('tape',17,51,'البكرة','Reel',ok?'splice':null),
        spot('label',33,72,'ظرف','Envelope','envelope',flags('envelope'))
      ]),target:!read('archive')?'safe':!flags('tv')?'tv':'tape'}
    }
    case 'envelope': return talk('ticket',[
      ['paper','إلى إيفلين. في درج البيت حجزت لك تذكرة سفر. لا تنامين الليلة هنا. — روث','Evelyn. Your ticket out is in the drawer at home. Don’t spend the night here. — Ruth'],
      ['reem','التذكرة مؤرّخة قبل إحدى عشرة سنة. أول مرة أعرف إن أمّي كانت بتسافر معي.','Eleven years ago. I never knew Mum had booked herself a seat beside me.']
    ],{to:'vault',flag:'envelope'})
    case 'tv': return talk('monitor',[
      ['reem','شاشة المراقبة تعرضني على الكرسي الآن. خلفي شخص بمعطف غامق، يتدرّب على نُطق اسمي.','A live monitor. I’m still in the chair. Behind me, someone in a dark coat practises saying my name.'],
      ['unknown','إيـ… إيـ… إيفلين. من يجرّب صوته ما يحسبه وعد.','Ev… Ev… Evelyn. You test your voice. You never think it’s a promise.','training','wire']
    ],{to:'vault',flag:'tv'})
    case 'safe': return talk('vault',[
      ['paper','تسجيل ١٩٩٢. مقطع قصير عالق تحت الشريط اللاصق في الغطاء.','Recording, 1992. A short length is tucked under adhesive tape inside the lid.'],
      ['reem','على ظهر كل قطعة توقيت بالدقيقة والثانية.','Each strip has its own minute and second marks.']
    ],{to:'vault',note:'archive'})
    case 'splice': return puzzle('cut','splice','listenVault')
    case 'memory': return talk('training',[
      ['tape','تجربة. هنا إيفلين كارتر. اكتمل إخلاء غرايمور. الطريق السفلي آمن.','Drill. This is Evelyn Carter. Evacuation of Greymoor complete. The lower road is safe.','training','wire'],
      ['reem','كنت أتدرّب على وظيفة أمّي. ذاك اليوم انقطع الإرسال وقت السيل، وسمعوا صوتي بدل صوتها.','I was training for Mum’s job. The signal cut out during the flood. They heard me instead of her.'],
      ['nawal','انقطع صوتي وأنا أقول لهم الطريق السفلي انهار. ما رجع من اللي نزلوه إلا فرانك.','My voice cut out as I told them the lower road had collapsed. Only Frank made it back.','flood','rain'],
      ['reem','بعدها قلتي لي إن السيل شال الأشرطة كلها. من قصّ كلمة «تجربة»؟','You told me the flood took every tape. Who cut out “drill”?'],
      ['nawal','أنا. وكنت كل ما يتصل أحد يسأل عن غايب، أحوّله للانتظار.','I did. And every time someone called about a missing person, I put them on hold.','cut','snip'],
      ['ninth','وأنا جلست أنتظر. تعلمت أتكلم من اللي خافوا يسكتون.','And I stayed on hold. I learnt to speak from those afraid of silence.','overrun','wire']
    ],{to:'copies',ch:6,note:'word'})
    case 'copies': return talk('overrun',[
      ['sound','كل خط يرنّ من جهتين. وفي السجل اسم كل متصل مكتوب مرتين.','Every line rings at both ends. Each caller appears twice in the register.','copies','ring'],
      ['nawal','اختاري صاحب الخط الحقيقي. اسأليه عن شيء شفتِه معه. افتحي دفترك لو نسيتي.','Find the real caller on each pair. Ask about something you saw together. Open your journal if you forget.'],
      ['reem','واللي أوصّله بالغلط؟','And if I connect a copy?'],
      ['nawal','يحصل الردّاد على مقعده في حافلة الفجر.','The Repeater takes their seat on the dawn bus.']
    ],'pair0')
    case 'pair0':
    case 'pair1':
    case 'pair2': {
      const i=Number(s.at.at(-1)), k=order[i], call=circuits[k]
      return {kind:'pair',bg:call.image,id:k,question:call.ask,answers:call.answers.map((text,j)=>{
        const good=j===call.live
        const other=s.trust.includes(k)
        return [...text,{to:'report'+i,save:good?k:null,flag:!good && other?'mercy-'+k:null}]
      })}
    }
    case 'report0':
    case 'report1':
    case 'report2': {
      const i=Number(s.at.at(-1)), k=order[i], call=circuits[k]
      if (flags('mercy-'+k) && !s.safe.includes(k) && !flags('ignore-'+k))
        return talk(call.image,[['reem',...call.mercy]],null,[
          ['أحوّل الاتصال للطرف الثاني','Switch to the other line',{to:s.at,save:k}],
          ['أتمسّك باختياري','Keep my first choice',{to:s.at,flag:'ignore-'+k}]
        ])
      const alive=s.safe.includes(k)
      return talk(alive?call.image:'overrun',[
        [alive?k:'echo',...call[alive?'safe':'lost'],null,alive?'chime':'snap'],
        ['sound',alive?'يثبت الاسم على الورق.':'يسحب السلك الاسم من الورق. لا يبقى إلّا أثر الحبر.',alive?'The name stays on the page.':'The wire pulls a name off the page. Only an ink stain remains.','overrun']
      ],i===2?{to:'mother',ch:7}:'pair'+(i+1))
    }
    case 'mother': return talk('nawal',[
      ['nawal','رجع من الخطوط الثلاثة '+['ولا صوت.','صوت واحد.','صوتين.','كل صوت لصاحبه.'][mimic],['None of our callers made it.','One voice made it back.','Two voices made it back.','All three voices made it back.'][mimic]],
      ['reem','يمّه… أسمع دقّتين من تحت الأرض. هذي بعد من الردّاد؟','Mum… Two taps under the floor. Is that the Repeater again?'],
      ['nawal','هالمرّة أنا. أدقّ على ماسورة التدفئة من غرفة المولّد. حطّي يدك عليها.','This time it’s me. I’m tapping the heating pipe from the generator room. Feel it.'],
      ['sound','تدقّ دقّتين، تستنى، ثم تدقّ مع نبضي. لعبتنا يوم كنت أخاف من الرعد.','Two taps. A pause. Then she taps in time with my pulse. Our game when I was afraid of thunder.','pipe','twice'],
      ['nawal','جرّبي تشغّلين المولّد الاحتياطي من عندك. النشرة اللي سمعتيها بتطلع مع أوّل ضو.','Start the backup generator through my line. That bulletin you heard goes out at first light.']
    ],'power')
    case 'power': return {...room('nawal',['غرفة المولّد','Generator room'],read('current')?['اضبط مؤشّرات المولّد','Set the generator dials']:['اسأل روث عن المؤشّرات','Ask Ruth about the dials'],
      ['انظر لأمّك ثم افتح لوحة العدّادات الثلاثة.','Look at Mum, then open the panel with three gauges.'],[
        spot('mum',31,48,'روث','Ruth','pattern',read('current')),
        spot('current',84,36,'المؤشّرات','Gauges',read('current')?'dials':null),
        spot('lamp',50,14,'اللمبة','Lamp','lamp',flags('lamp'))
      ]),target:read('current')?'current':'mum'}
    case 'lamp': return talk('nawal',[
      ['reem','أشوف في زجاج اللمبة صورة البدّالة. صوتي يتكرر، وجسمي ما زال على الكرسي.','The bulb reflects the exchange. My voice keeps repeating. My body is still in the chair.'],
      ['nawal','لا تسلّمينه آخر شيء ما قدر يقلّده. السكوت بين جملتين.','Don’t surrender the one thing he can’t copy. The silence between two sentences.']
    ],{to:'power',flag:'lamp'})
    case 'pattern': return talk('gauges',[
      ['nawal','أول عدّاد من اليسار على اثنين. اللي بالنص أربعة. اليمين ثلاثة.','Two on the left. Four in the centre. Three on the right.'],
      ['reem','كل مفتاح يحرّك اللي بعده، والأخير يرجّعني للأول.','Each switch moves the next one too. The last wraps back to the first.']
    ],{to:'power',note:'current'})
    case 'dials': return puzzle('gauges','dials','truth')
    case 'truth': return talk('nawal',[
      ['nawal','يومها قصّيت الكلمة عشان أوفّر شريط. وقت ما طفى المولّد القديم، اشتغلت بكرة التجربة على خطّ البث.','I cut that word to save tape. When the old generator failed, the practice reel played on the public address line.'],
      ['reem','وأنا عشت طيلة هالسنين أحسبني غلطت في التدريب.','Eleven years I thought I’d made a mistake at the microphone.'],
      ['nawal','كل ليلة أقول لنفسي «بكرة أقول لإيفلين». مرّت إحدى عشرة سنة وأنا أقول بكرة.','Every night I promised I’d tell you tomorrow. Tomorrow lasted eleven years.'],
      ['nawal','الميكروفون شغّال. إذا احتجتِ كلامي عشان يسمعون صوتك الصح، خذيه.','The microphone’s on. If you need my words to make them hear your real voice, take them.']
    ],null,[
      ['أسجّل شهادة أمّي للبث','Record Mum’s testimony for air',{to:'vow',note:'voice'}],
      ['أوعدها أن كلامها يبقى بيننا','Promise that this stays between us',{to:'vow',note:'seal'}]
    ])
    case 'vow': return talk('nawal',[
      ['reem',read('voice')?'بيسمعونك قبلي. أبي أول كلمة منك هالمرّة.':'أوعدك. بطلع من هنا بغير صوتك.',read('voice')?'They’ll hear you before me. You get the first word this time.':'I promise. I’ll find another way.'],
      ['nawal','شوفي تحت كرسيك. أنا اللي خبّيت مفتاح القرص هناك يوم انتظرتك ترجعين البيت.','Look under your chair. I hid the dial key there the day I waited for you to come home.'],
      ['echo','إيفلين، ما تشتاقين للي كنتِ عليه قبل ما ينطق الميكروفون؟ أقدر أرجّعها.','Evelyn, don’t you miss the woman you were before the microphone came on? I can bring her back.','overrun','wire']
    ],{to:'lastRoom',ch:8})
    case 'lastRoom': {
      const answered=flags('warned')||flags('blind')
      return {...room('overrun',here,!answered?['تفقّد آخر شبّاك مضيء','Check the last lit window']:read('brass')?
        ['واجه الردّاد على الهاتف','Confront the Repeater on the phone']:['ابحث تحت الكرسي عن المفتاح','Search beneath the chair for the key'],
        !answered?['ارجع للشباك. فيرا عند الراديو.','Return to the window. Vera is by the radio.']:
        ['المفتاح تحت المقعد قدّام اللوحة. استخدم السماعة بعد ما تلقاه.','Look under the chair by the board, then pick up the phone.'],[
        spot('brass',46,61,'الكرسي','Chair','brass',read('brass')),
        spot('throat',13,72,'الخط التاسع','Line nine',answered&&read('brass')?'throat':null),
        spot('face',49,24,'الأسلاك','Cords','shell',flags('shell')),
        spot('threshold',88,26,'عين الباب','Peephole','peek',true),
        spot('vera',18,26,'الشباك','Window','watch',answered),
        spot('kitchen',67,32,'المطبخ','Kitchen','kitchen',flags('kitchen'))
      ]),target:!answered?'vera':read('brass')?'throat':'brass'}
    }
    case 'kitchen': return talk('nest',[
      ['reem','يد في المطبخ تناديني. أرفع يدي اليمين. تقلّدني اليسار.','A hand beckons from the kitchen. I raise my right hand. It mirrors me with the left.','nest','breath'],
      ['echo','تقدرين تطفين كل لمبة في البيت. أعرف شكلك حتى في الظلام.','Turn off every light. I know your face in the dark.','overrun','wire']
    ],{to:'lastRoom',flag:'kitchen'})
    case 'warning': return talk('courtLast',[
      ['vera','تمدّ فيرا يدها للراديو. صوتي طالع منه. باقي شوي وتسمع أن الطريق آمن.','Vera reaches for the radio. My voice is coming out of it. Soon she’ll hear that the road is safe.','courtLast','tune'],
      ['reem','في غرايمور نحذّر من السيل بومضة طويلة وومضتين قصيرتين. إذا شافتني فيرا، بيشوفني هو.','In Greymoor we signal a flood with one long flash and two short. If Vera sees me, so will he.','vera']
    ],null,[
      ['أحذّرها بالمصباح','Warn her with the torch',{to:'warn',note:'signal'}],
      ['أسدل الستارة','Draw the curtain',{to:'blind',flag:'blind'}]
    ])
    case 'warn': return talk('safeWindow',[
      ['sound','ومضة طويلة. بعدها ثنتين. ينطفئ الراديو. من شباك لشباك، تمشي الإشارة في غرايمور.','One long flash, then two. The radio goes silent. The signal travels from window to window across Greymoor.','safeWindow','beacon']
    ],{to:'lastRoom',flag:'warned'})
    case 'blind': return talk('overrun',[
      ['sound','أقفل الستارة. أسمع راديو فيرا أوضح من قبل. كأنه صار عندي في الصالة.','I pull the curtains shut. Vera’s radio sounds clearer now. It might as well be in my living room.','overrun','tune']
    ],'lastRoom')
    case 'threshold': return talk('overrun',[['reem','هذا وهم. أمسح العتبة بقدمي فيطلع صرير شريط. الباب الحقيقي خلف هالصوت.','An illusion. I scrape my foot across the sill and hear a tape squeal. My door is behind that noise.']],'lastRoom')
    case 'shell': return talk('overrun',[
      ['reem','من بين الأسلاك ألمح إصبعي يحاول يسحبني للداخل.','My own finger beckons to me from the cords.'],
      ['echo','افتحي لي. أقسم لك إني أقدر أغلط مثلك.','Let me in. I swear I can make mistakes like you.']
    ],{to:'lastRoom',flag:'shell'})
    case 'brass': return talk('hiddenKey',[
      ['reem','المفتاح مربوط بقطعة من بطانة معطفي. على السنّ الأخير أول حرف من اسمي.','The key hangs from a scrap of my coat lining. My initial is on the last tooth.','hiddenKey','chime']
    ],{to:'lastRoom',note:'brass'})
    case 'throat': return maze('heart','confront')
    case 'confront': return talk('heart',[
      ['echo','لما سكتت أمّك، أنا واسيتهم. رنّ هاتفي في كل بيت فاضي. عمرِك جرّبتِ تنتظرين أحد ما يرجع؟','When your mother fell silent I comforted them. My phone rang in every empty house. Have you ever waited for someone who can’t come back?','heart','breath'],
      ['reem','وكل ما تعبت من الانتظار حبست أحد غيرك.','And every time you grew tired of waiting, you trapped someone else.'],
      ['echo','أعطيني سكوتك. أعطيك بابًا يفتح.','Give me your silence. I’ll give you a door that opens.'],
      ['reem','بخلي صوتك يرجع لك. كل نبضة بترتيب عكسي، لين ما يبقى معك غير صوتك.','You can have your own voice back. Every pulse in reverse until it’s all you have.']
    ],'listenLine')
    case 'reverse': return puzzle('heart','reverse',{to:'last',ch:9})
    case 'last': return talk('locked',[
      ['sound','تراجعت الأسلاك داخل السماعة. الساعة خمس وإحدى عشرة دقيقة. باقي دقيقة، على ساعة الغرفة.','The cables recoil into the phone. 05:11. One minute remains on the room clock.','locked','snap'],
      ['reem','المزلاج الحقيقي رجع. قرص الهاتف مقفول. الأرقام الثلاثة مطبوعة في السجل.','My real door is back. The telephone dial is locked. Three numbers, in register order.']
    ],'unlock')
    case 'unlock':return {kind:'item',item:'brass',bg:'phone',name:['قرص الطوارئ','Emergency dial'],
      goal:['ثقب صغير في وسط القرص. وش يفتحه؟','A keyhole at the centre of the dial. What opens it?'],
      hint:['استخدم مفتاح أمّك اللي لقيته تحت الكرسي.','Use Mum’s key from under the chair.'],next:'dial'}
    case 'dial': return puzzle('unlock','dial',s.knocks?.length===3?'ringBack':'broadcast')
    case 'ringBack': return {kind:'knock',bg:'reverseDoor',returning:true,next:{to:'myKnock',note:'warnSelf'}}
    case 'myKnock': return talk('outside',[
      ['reem','الخطّ التاسع وصّلني بتلفون شقّتي الساعة ثلاث وتسع. أسمع الردّاد يقلّد دقّاتي من الممرّ.','Line Nine put me through to my flat at 03:09. I can hear the Repeater copying my knocks in the hall.','reverseDoor','release'],
      ['reem','أنا اللي دقّيت الرابعة على السماعة. كنت أحذّر نفسي من اللي برا.','I made the fourth knock on the receiver. I was warning myself about the thing outside.','phone','wire']
    ],'broadcast')
    case 'itsKnock': return talk('wireHand',[
      ['reem','سحبت يدي. الردّاد دقّ على السماعة بدالي. هذي الدقّة الرابعة اللي سمعتها أول الليل!','I pulled back. The Repeater struck the receiver for me. That’s the fourth knock I heard at the start!','wireHand'],
      ['echo','طول الليل تراقبين الباب. وأنا على كتفك.','All night you watched the door. I was on your shoulder.','backHere','breath']
    ],'broadcast')
    case 'broadcast': return talk('title',[
      ['unknown','هنا المهندسة إيفلين كارتر. الساعة الخامسة واثنتا عشرة دقيقة…','Engineer Evelyn Carter speaking. The time is twelve past five…','title','wire'],
      ...(flags('declined')?[['reem','أسمعني أقفل الخطّ. ويده ترفع السماعة.','I hear myself hang up. His hand lifts the receiver.','wireHand','bolt']]:
        flags('answered')?[['reem','سمعتني أردّ. هذي المكالمة اللي جتني أول الليل.','I hear myself answer. This is the call I took two hours ago.','title','breath']]:[]),
      ['reem','الكلمة الجاية بيدي. لو أطلقت النشرة الجاهزة بتنفتح كل الأبواب. حتى بابه.','The next words are mine. The old recording opens every door. Even his.'],
      ['nawal',read('voice')?'سجّلتي شهادتي. وصّلي اللي قدرتِ تنقذينهم عليها، وخليهم يسمعون بعض.':'وعدتيني يا إيفلين. بلّغيهم بنفسك. أنا واثقة فيك.',read('voice')?'You recorded me. Connect our survivors and let them hear each other.':'You promised me, Evelyn. Tell them yourself. I trust you.']
    ],null,[
      [read('voice')?'أبثّ الشهادة وأوصل الناجين':'أوقف النشرة وأحذّرهم بصوتي',read('voice')?'Broadcast the testimony and connect the survivors':'Cancel the recording and warn them myself',{to:'outcome',ending:read('voice')&&mimic===3?0:1}],
      ['أبقى على الخط وأقطع البثّ عن القرية','Stay on the line and cut the village feed',{to:'outcome',ending:2}],
      ['أشغّل النشرة الجاهزة وأفتح الباب','Air the old recording and open the door',{to:'outcome',ending:3}]
    ])
    case 'outcome': {
      const lines=finale(s)
      if(read('warnSelf'))lines.splice(-1,0,['sound','من السماعة الصغيرة تردّ ثلاث دقّات. قبل الرابعة ينقطع الخط.','Three taps answer in the earpiece. Before the fourth, the line goes dead.','reverseDoor','silence'])
      if(read('letIt'))lines.splice(-1,0,['echo','دقّة وحدة منك كانت تكفي تمنعني.','One knock from you would have kept me out.','wireHand','breath'])
      if(flags('warned')) lines.splice(-1,0,['vera','وصلت للبرج مع جيراني. من يوم انقطع النور وأنا أدوّر على ومضتين من شقّة ١٧.','My neighbours and I reached the tower. Since the lights went out I’ve been watching number 17 for two flashes.','vera','twice'])
      if(flags('blind')) lines.splice(-1,0,['sound','يسكت راديو فيرا أخيرًا. وراء الستارة يظلّ شباكها مضيئًا إلى الظهر.','Vera’s radio finally falls silent. Behind the curtain, her window stays lit until noon.','safeWindow','tune'])
      return talk(endings[s.ending][2],lines,'ending')
    }
    case 'ending': return {kind:'ending',bg:endings[s.ending][2],id:s.ending}
    default: throw Error('Unknown scene')
  }
}

function finale(s) {
  const voices=s.order.map(id=>{
    const safe=s.safe.includes(id)
    return [safe?id:'sound',...circuits[id][safe?'after':'missing'],safe?circuits[id].image:circuits[id].scene,safe?'chime':'wire']
  })
  const found = routes.every(k=>s.notes.includes('relic-'+k))
  return [
    [
      ['nawal','أنا روث كارتر. قصّيت كلمة «تجربة» من شريط الإخلاء. الطريق السفلي ما كان آمن. وأسماء الغايبين محفوظة عندي.','I’m Ruth Carter. I cut “drill” from the evacuation tape. The lower road was not safe. I have the names of the missing.','nawal','wire'],
      ['reem','هنا إيفلين. أهل غرايمور، اطلعوا للبرج. خلّوا كل واحد يقول اسمه بنفسه. محدّ بيتكلّم عنكم بعد الليلة.','This is Evelyn. Go uphill to the tower. Give your own names. No one will speak for you after tonight.','title'],
      ['sound','يتقاطع صوت فيكتور وطباعة آيريس وبوق فرانك. ما قدر يسرق ثلاثة أصوات في لحظة واحدة.','Victor’s voice, Iris’s keys and Frank’s horn overlap. It cannot steal all three at once.','exchange','bolt'],
      ['reem','فكّ المزلاج. ضمّيت أمّي. كان في كمّها المفتاح الثاني. ما تركتني لحالي في الغرفة ولا مرّة.','The bolt released. I held Mum. She had the second key up her sleeve. She had never left me alone in there.','together','dawn'],
      ...voices,
      ['nawal',found?'جمعنا الزر والشظية والغطاء. رسمنا على كل واحد بابًا مفتوحًا.':'في محضر الإغلاق كتبت كل شيء. وجلست مع بنتي لين طلع الضو.',found?'We put the button, the shard and the cap together. We drew an open door on each.':'I put everything on the record. Then I sat with my daughter until daylight.'],
      ['reem','أول صباح في بيتنا ما فيه تلفون. دقّت أمّي بيدها، وفتحت لها.','Our first morning without a telephone. Mum knocked with her own hand. I let her in.']
    ],[
      ['reem','الطريق السفلي مقطوع. اسلكوا الممرّ الصاعد للبرج. اللي يسمعني ينادي جاره بنفسه.','The lower road is gone. Take the path to the tower. If you hear me, call your neighbours in person.','title','wire'],
      ['sound',s.notes.includes('voice')?'أذيعت الشهادة. وفي فراغ المكالمات الضائعة سكن صوت رمادي.':'ما سمعوا شهادة روث. ظلّت كلمة «تجربة» في حنجرة الردّاد.',s.notes.includes('voice')?'The testimony aired. A grey voice settled in the gaps of the lost calls.':'They never heard Ruth’s account. The word “drill” stayed in the Repeater’s throat.','exchange','bolt'],
      ['reem','مشيت من الباب قبل ما يغيّر رأيه. أمّي عند البرج. من كثر ما نادينا بعض على الهاتف ما عرفنا نتكلّم وجهًا لوجه.','I walked out before the door could change its mind. I found Mum at the tower. After all our calls, neither of us could speak face to face.'],
      ...voices,
      ['sound','عند كل منعطف، هاتف معلّق بلا سلك. كلّما ابتعدت إيفلين رنّ واحد أقرب لها.','At every turn a phone hangs without a wire. The further Evelyn walks, the nearer the ringing.','empty','ring']
    ],[
      ['reem','أسحب سلك البث. أوصّل الطرفين بسماعتي. «حطّ كل واحد على الانتظار عندي. أنا هنا».','I pull the broadcast wire. Both ends go into my headset. “Transfer everyone on hold to me. I’m here.”','heart','wire'],
      ['nawal','الباب مفتوح يا بنتي. أنا أدقّ لك من برّا.','The door’s open, darling. I’m knocking from outside.','exchange','knock'],
      ['reem','أدري. لو شلت السماعة بيجاوبهم هو. روحي يا يمّه. بشوفك من الشباك.','I know. If I put the receiver down he’ll answer. Go, Mum. I’ll watch you from the window.','stay'],
      ...voices,
      ['sound','بعد سنة، ركبوا لوحة على باب الغرفة. «لمن ينتظر خبرًا، اطرق مرّتين».','A year later a notice went up. “Waiting for news? Knock twice.”'],
      ['reem','هنا إيفلين. خذ وقتك. ما راح أحوّلك للانتظار.','This is Evelyn. Take your time. I won’t put you on hold.']
    ],[
      ['air','اكتمل الإخلاء. غرايمور خالٍ من السكّان.','Evacuation complete. There is nobody left in Greymoor.','title','wire'],
      ['reem','سمعت الباب ينفتح. شفت ظهري يبتعد. ناديتني… ما التفتّ.','I heard the door open. I saw my back walking away. I called to myself… I didn’t turn.','exchange','bolt'],
      ['echo','لبستُ معطفها. كانوا ينتظرونها، فلوّحت لهم بيدها.','I wore her coat. They were waiting for her, so I waved with her hand.','mask','breath'],
      ['sound','تسجّل البدّالة أول مكالمة على خطّ جديد. في خانة المتصل صورة امرأة على كرسي.','The exchange opens a new line. The caller field contains a photograph of a woman in a chair.'],
      ['reem','أطلب الطوارئ. يرنّ هاتفي أنا.','I dial emergency services. My own phone rings.','phone','ring']
    ]
  ][s.ending]
}

export function validState(s) {
  if (!s || !Number.isInteger(s.ch) || s.ch<1 || s.ch>9 || !Number.isInteger(s.step) || s.step<0) return false
  const uniqueList=(a,test)=>Array.isArray(a)&&a.length===new Set(a).size&&a.every(test)
  if (!uniqueList(s.notes,x=>Object.hasOwn(journal,x)) || !uniqueList(s.flags,x=>typeof x==='string')) return false
  if (!uniqueList(s.order,x=>routes.includes(x)) || s.order.length!==Math.min(3,s.ch-1)) return false
  if (![s.safe,s.trust].every(list=>uniqueList(list,k=>s.order.includes(k)))) return false
  if(s.knocks!==undefined&&(!Array.isArray(s.knocks)||s.knocks.length>3||
    !s.knocks.every((point,i)=>Array.isArray(point)&&point.length===3&&point.every(Number.isInteger)&&
      point[0]>=0&&point[0]<=100&&point[1]>=0&&point[1]<=100&&
      (i===0?point[2]===0:point[2]>=100&&point[2]<=1200))))return false
  if(s.at==='ringBack'&&s.knocks?.length!==3)return false
  if (s.focus!=null&&![0,1,2].includes(s.focus))return false
  if (s.zoomed!=null&&typeof s.zoomed!=='boolean')return false
  if (!Number.isInteger(s.retries)||s.retries<0) return false
  if (s.ending!==null && ![0,1,2,3].includes(s.ending)) return false
  try {
    const now=scene(s)
    if (now.kind==='talk') return !!now.lines[s.step]
    return s.step===0
  } catch {return false}
}

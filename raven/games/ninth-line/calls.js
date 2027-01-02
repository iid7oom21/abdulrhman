// Each circuit can be reached in any order. The exchange never learns which
// call is human from an audio track. All tells are also visible in the log.
export const people = {
  reem: [0, 'إيفلين كارتر', 'Evelyn Carter', 'مهندسة الاتصالات المحبوسة في شقّتها في الدور الرابع.', 'An engineer trapped in her own fourth-floor apartment.'],
  nawal: [1, 'روث', 'Ruth', 'أم إيفلين. كانت مسؤولة النداء في غرايمور.', 'Evelyn’s mother. Former dispatcher for the village of Greymoor.'],
  lift: [2, 'فيكتور', 'Victor', 'فنّي التلفريك. يعرف الركّاب من ثِقل العربة.', 'Cable car mechanic. He knows the passengers by the weight of the cabin.'],
  clay: [3, 'آيريس', 'Iris', 'خزّافة صمّاء. تتصل بآلة طباعة الرسائل.', 'A Deaf potter. She communicates by teletype.'],
  bus: [4, 'فرانك', 'Frank', 'سائق حافلة الجبل. يعلّق مفاتيح الركّاب الضائعة في المرآة.', 'Mountain bus driver. He hangs his passengers’ lost keys from the mirror.'],
  vera: [6, 'فيرا بيل', 'Vera Bell', 'جارتي في العمارة المقابلة. بيننا إشارة من أيام انقطاع الكهرباء.', 'My neighbour across the street. We share a signal from the old blackouts.'],
  echo: [5, 'الردّاد', 'The Repeater', 'يلبس الصوت الذي تتركه معلّقًا على الخط.', 'It wears the voices left on hold.'],
  unknown: [-1, 'صوتي في السماعة', 'My voice on the line'],
  sound: [-1, 'في الغرفة', 'In the room'],
  tape: [-1, 'شريط قديم', 'Old tape'],
  air: [-1, 'مكبّرات القرية', 'Village loudspeakers'],
  paper: [-1, 'على الورق', 'On paper'],
  ninth: [-1, 'الخط التاسع', 'Line Nine']
}
export const circuits = {
  lift: {
    chapter:['أثقل من عربة فارغة','Heavier Than Empty'],
    name:['محطّة التلفريك','Cable station'], line:'2', scene:'lift', image:'mansour', test:'balance',
    greeting:[
      ['lift','إيفلين؟ لا تطفّين نور البدّالة. أشوف شباكك من هنا.','Evelyn? Leave the exchange light on. I can see your window.'],
      ['reem','شايفني؟ لوّح لي.','You can see me? Wave.'],
      ['lift','ما أقدر. يدي على الفرامل. بس… اللي في العربة يلوّح لي بيدي.','I can’t. My hand is on the brake. But… the one in the cabin is waving at me with my hand.'],
      ['reem','خلّها مكانها. بوصل لك على سلك التحكّم.','Keep it there. I’ll reach you through the control wire.']
    ],
    spots:[
      ['cab',17,44,'العربة','Cabin',
        ['reem','الشبّاك مغبّش من الداخل. فيه مكان لإصبع يكتب على البخار.','The glass is misted on the inside. A fingertip clears a line in it.'],
        ['lift','من يوم استلمتها وأنا أسمّيها «عصفورة». حتّى في دفتر الصيانة.','I’ve called her Sparrow since I took this job. Even in the service log.'],
        ['reem','اللي بالداخل كتب «عصفور». نسِي التاء.','The finger wrote Swallow. It got her name wrong.']],
      ['pulley',51,41,'عجلة الكبح','Brake wheel',
        ['lift','العربة فاضية، بس المؤشّر يقول إنّها زايدة بسبعة وثلاثين كيلو.','The cabin is empty, but the gauge says it’s thirty-seven kilos too heavy.'],
        ['reem','بنحطّ ثِقل موازن. ما بقي في الحامل إلا خانتين.','We can balance that. Only two slots left on the rack.']],
      ['cup',94,63,'علبة صفيح','Tin box',
        ['lift','تدرين وش أخزّن هنا؟ أزرار. كل ما علِق معطف بالباب خيّطت له زر.','Know what I keep here? Buttons. When a coat catches in the door I sew one back on.'],
        ['reem','لقيت زر أصفر، عليه خدش على شكل قوس. أنا فقدته هنا يوم التخرّج.','A yellow one with a crescent scratch. I lost it here on graduation day.']]
    ],
    controls:[80,56,'الميزان','Balance'],
    goal:['افحص العربة وعجلة الكبح.','Inspect the cabin and brake wheel.'],
    question:[
      ['lift','صار الثقل صفر. الظل ما نزل. انتقل للزجاج اللي بيني وبينك.','The weight is zero. That shadow never got off. It moved to the glass between us.'],
      ['lift','إيفلين، تقدرين تخلّين لمبتي شغّالة لين أوصل للنفق؟ الظلام يضيّق صدري.','Evelyn, will you leave my lamp on until I reach the tunnel? I don’t do well in the dark.']
    ],
    options:[['أخلّي اللمبة لك وأمشي أنا في الظلام','Keep his lamp on and take the dark'],['أرجّع النور لغرفتي','Take the light back for my room']],
    reply:[
      ['lift','شفت الضوء يطفي عندك. أول مرة أحد يخاف معي. لو ضاع صوتي، بقَرع بالزرّ على الحديد.','I saw your light go out. No one’s ever shared my fear before. If I lose my voice I’ll tap metal with that button.'],
      ['lift','طيب. بعدّ الخطوات. تكفين لا ترجعين بصوتي وتقولين لي وقف.','All right. I’ll count my steps. Just don’t come back in my own voice and tell me to stop.']
    ],
    memory:['فيكتور يسمّي العربة «عصفورة» حتى في الدفتر. النسخة كتبت «عصفور».','Victor calls his cabin Sparrow, even on paper. The copy wrote Swallow.'],
    souvenir:['زر المعطف','Coat button','خدش على شكل قوس في زر أصفر. فيكتور يحتفظ بأزرار الركاب.','A crescent scratch on a yellow button. Victor keeps them for his passengers.'],
    clue:['بطاقة الميزان','Counterweight tag','خانتان تكفيان لموازنة ٣٧ كجم بالضبط.','Two weights must balance exactly 37 kg.'],
    ask:['وش كتبت في خانة اسم العربة؟','What name did you write in the log?'],
    answers:[['عصفور. حتّى على القزاز.','Swallow. It’s on the glass.'],['عصفورة. زعلت منّي يوم نسيت التاء.','Sparrow. She sulks if you get it wrong.']],
    live:1,
    mercy:['من تحت الكلام أسمع زرًّا يقرع صفيحًا في الخط الثاني. فيكتور وفى بوعده.','Beneath the voices, a button taps tin on the other line. Victor kept his word.'],
    safe:['طلعت من المحطّة. أشوف شباكك… واحد بس هالمرّة.','I’m out. I can see your window… just the one this time.'],
    lost:['العربة بتستمر تطلع وتنزل، لين يجي أحد بوزني.','The cabin will go up and down until someone weighs as much as I do.'],
    after:['فكّ فيكتور أبواب العربة. صارت مظلّة صغيرة عند باب المدرسة.','Victor removed the doors. His cabin now shelters kids waiting outside school.'],
    missing:['ما نزل فيكتور من الجبل. كل صباح تفتح عصفورة أبوابها له.','Victor never came down. Every morning Sparrow opens her doors for him.']
  },
  clay: {
    chapter:['رسالة من طين','A Letter in Clay'],
    name:['ورشة الفخّار','Pottery workshop'], line:'5', scene:'clay', image:'hadeel', test:'tiles',
    greeting:[
      ['sound','تتقدّم ورقة من أسفل الباب. يطلع الحبر قبل ما يتحرّك الورق.','A strip of paper inches under the door. Ink appears before the paper moves.'],
      ['clay','هنا آيريس. أحد يدقّ الباب في ورشتي. أعرف من رجّة الكوب.','Iris here. Someone’s knocking on my studio door. I can tell by the trembling cup.'],
      ['reem','وصلتني رسالتك. تقدرين تفتحين؟','I have your message. Can you open up?'],
      ['clay','مستحيل. على هالطرف من الباب أنا. وعلى الطرف الثاني يد تطبع بنفس سرعتي.','No. I’m on this side. On the other, a hand types exactly as fast as mine.']
    ],
    spots:[
      ['kiln',16,52,'الفرن','Kiln',
        ['clay','أمي ركّبت مجرى يطلّع الدخان من تحت البلاط. الحين داخل عليّ من كل جهة.','Mum ran a flue under the tiles. Now the smoke is blowing in from every side.'],
        ['reem','فتحة الفرن على يسار الرسم. المخرج عند أعلى اليمين. ما نبغى أي طرف مفتوح.','The kiln feeds in on the left of the plan. The outlet is at the top right. No gaps.']],
      ['type',86,51,'آلة الرسائل','Teletype',
        ['clay','آخر حرف في كل رسالة لي ينطبع مرتين. مطرقة الآلة مكسورة من سنينن.','The last letter in my messages always prints twice. The hammer’s been broken for yearss.'],
        ['reem','ما بصلّحه. خلّيه توقيعك الليلة.','I won’t fix it. Let it be your signature tonight.']],
      ['pot',58,37,'جرّة مشروخة','Cracked jar',
        ['clay','الخلطة اللي سدّيت بها الشقّ من تراب البيوت اللي طاحت. كل أهل غرايمور لهم جزء فيها.','I sealed that crack with earth from the homes that fell. Every family here is in that pot.'],
        ['reem','في قاعها بصمة إصبع، على مقاس إصبعي.','A thumbprint on its base matches my own thumb.']]
    ],
    controls:[40,78,'بلاط التهوية','Vent tiles'],
    goal:['افحص الفرن وآلة الرسائل.','Inspect the kiln and the teletype.'],
    question:[
      ['clay','الدخان طلع. في أثر وجه أبيض على آخر بلاطة. من غير عيون.','The smoke’s clearing. A white face is pressed against the last tile. No eyes.'],
      ['clay','أبي أعرف متى تركضين عشان أركض معك. مدّي لي طرف سلك الجرسس.','Tell me when you run so I can run too. Can I have one end of the bell wiree?']
    ],
    options:[['أشبك سلكها بلمبة الغرفة','Wire her to my desk lamp'],['أقطع الاتصال عشان ما يتبعنا','Cut the line before it follows us']],
    reply:[
      ['clay','لمبتك تتحرّك مع طبعتي. إذا مسك حروفي بعطيك وميضتينن.','Your lamp responds to my keys. If it steals my letters I’ll flash twicee.'],
      ['clay','وصلتني النقطة الأخيرة. بخلي يدي على الكوبب.','Got your last full stop. I’ll keep my hand on my cupp.']
    ],
    memory:['آلة آيريس تطبع آخر حرف مرّتين. الردّاد يكتب بلا أخطاء.','Iris’s machine repeats the last letter. The Repeater types perfectly.'],
    souvenir:['شظيّة فخّار','Clay shard','الشقّ مسدود بتراب البيوت. على الطين أثر إبهامي.','The seal is made from fallen houses. My thumbprint is in the clay.'],
    clue:['مجرى الفرن','Flue','من المدخل الأيسر للمخرج أعلى اليمين. لا تترك أي وصلة مقطوعة.','Join the left inlet to the upper right outlet. Leave no pipes open.'],
    ask:['اكتبي لي وينك يا آيريس.','Iris, type your location.'],
    answers:[['برّا، عند الدرجج.','Outside on the stairss.'],['برّا، عند الدرج.','Outside on the stairs.']],
    live:0,
    mercy:['ومضت لمبتي مرّتين من الطرف الثاني. السلك اللي مدّيته لها ما زال حي.','My lamp flashes twice on the other circuit. Our wire is still alive.'],
    safe:['يدك باردة. أحسّ برجفتها على المفاتيحح.','Your hands are cold. I can feel them trembling through my keyss.'],
    lost:['شكرًا لك. سأكتب بلا أخطاء من الآن.','Thank you. No more spelling mistakes.'],
    after:['صنعت آيريس بلاطة لكل بيت. في بلاطة البدّالة كتبت «خرجناا».','Iris made a tile for every home. The one for the exchange says “We’re outt.”'],
    missing:['ظلّت آلة آيريس تكتب وحدها. ما عاد يتكرّر الحرف الأخير.','Iris’s machine kept typing by itself. The last letter never repeated again.']
  },
  bus: {
    chapter:['المقعد الأمامي','The Front Seat'],
    name:['حافلة غرايمور','Village bus'], line:'7', scene:'bus', image:'hilal', test:'road',
    greeting:[
      ['bus','ألو، أنا فرانك. كل ما أنزّل راكب، ألقاه قدّامي في المحطة الجاية.','Frank here. Every time I drop a passenger off I see them waiting at the next stop.'],
      ['reem','ثبّت الحافلة. وش قدّامك الحين؟','Stop the bus. What can you see ahead?'],
      ['bus','البدّالة. أمّك واقفة عند الشباك. تلوّح لي بمنديلك الأصفر.','The exchange. Your mum’s waving your yellow scarf from the window.'],
      ['reem','فرانك، هذا معطفي. وأنا اللي عند الشباك.','Frank, that’s my raincoat. And I’m the one at the window.']
    ],
    spots:[
      ['mirror',46,13,'المرآة','Mirror',
        ['reem','في المرآة صفّ كامل من الوجوه. ألفّ راسي، تختفي الكراسي نفسها.','In the mirror a row of faces looks back. I turn and even the seats are gone.'],
        ['bus','أعلّق مفاتيح الركّاب هنا. آخر مفتاح لبيتنا. مربوط بخيط أخضر من وشاح أبوي القديم.','I hang lost keys here. The last one’s my house key. It hangs from a green thread from Dad’s old scarf.']],
      ['road',64,40,'منعطف الوادي','Valley bend',
        ['bus','الجسر انقطع. على الخريطة مسموح نمر على كل تقاطع مرة. الدخان يغطّيه عقب ما نمشي.','The bridge is out. We get one pass through each junction. The fog closes in behind us.'],
        ['reem','خذهم للبرج، مرّ على البئر عشان الموية، ثم العيادة للأدوية.','Get them to the tower. The well for water first, then the clinic for medicine.']],
      ['thermos',61,65,'الترمس','Flask',
        ['bus','خذيه. ما أعرف أنام لين أشوف آخر بيت طفى نوره.','Take it. I can’t sleep till the last house turns off its light.'],
        ['reem','على الغطا اسمي. قبل إحدى عشرة سنة كنت أوصّل لك الحليب به وإنت تنتظر الباص.','My name’s on the cap. Eleven years ago I brought you milk in this while you waited for the bus.']]
    ],
    controls:[48,66,'خريطة الطريق','Road map'],
    goal:['انظر في المرآة وافحص المنعطف.','Check the mirror and the bend.'],
    question:[
      ['bus','وصلنا عند البرج. نزلوا كلهم إلا وحدة لابسة أصفر. تسألني عن أمّها.','At the tower. Everyone’s off except a woman in yellow asking for her mother.'],
      ['bus','ودي أرجع وآخذك. قولي لي وش أسوي.','Let me come back for you. Tell me what to do.']
    ],
    options:[['أقول له ينتظرني عند البرج','Tell him to wait at the tower'],['أطلب منه يرجع للبدّالة','Ask him to come back to the exchange']],
    reply:[
      ['bus','حاضر. إذا صاح فيك أحد بصوتي، أنبّهك ببوق طويل من البرج.','Okay. If somebody shouts with my voice, I’ll hold the horn from the tower.'],
      ['bus','رجعت. أشوف حافلتي راجعة لي من الجهة الثانية. ولا واحد فينا يبي يفرمل.','I’m coming back. My bus is coming the other way. Neither of us wants to brake.']
    ],
    memory:['مفتاح بيت فرانك معلّق بخيط أخضر من وشاح أبوه.','Frank’s house key hangs from a green thread from his father’s scarf.'],
    souvenir:['غطاء الترمس','Flask cap','اسمي محفور في غطاء الترمس. كنت أعرف فرانك قبل ما يسوق.','My name is cut into the cap. I knew Frank before he drove.'],
    clue:['طريق العيادة','Clinic route','من الحافلة إلى البئر ثم العيادة ثم البرج. اتبع الطرق المفتوحة بلا رجعة.','Bus, well, clinic, tower. Take open roads without doubling back.'],
    ask:['وش لون الخيط اللي علّقت فيه مفتاحك؟','What colour is the thread holding your key?'],
    answers:[['أحمر مثل الوشاح اللي لابسه.','Red like the scarf I’m wearing.'],['أخضر. من وشاح أبوي.','Green. From Dad’s scarf.']],
    live:1,
    mercy:['طلع صوت بوق طويل من الخط الثاني. فرانك ما تحرّك من البرج.','A long horn comes from the other line. Frank never left the tower.'],
    safe:['طفيت المكينة. أول مرة من ساعتين أسمع أحد يتنفّس وراي.','Engine’s off. First time in two hours I can hear someone breathing behind me.'],
    lost:['نهاية الخط. انزلي يا إيفلين. نسيتِ مفتاحك.','Last stop. Get off, Evelyn. You forgot your key.'],
    after:['صار فرانك يوقف الحافلة عند باب كل راكب، وينتظر لين تولع لمبته.','Frank stops at each passenger’s door now and waits until a light comes on.'],
    missing:['ما لقوا فرانك. لقوا بس مفتاحًا بداخل المرآة.','No one found Frank. Just a key sealed inside the mirror.']
  }
}
export const routes = Object.keys(circuits)
export const endings = [
  ['فجر بأصواتنا','Dawn in Our Own Voices','together'],
  ['الطريق الناقص','The Missing Road','empty'],
  ['عاملة المناوبة','The Night Operator','stay'],
  ['اللي طلع من غرفتي','What Left My Room','mask']
]

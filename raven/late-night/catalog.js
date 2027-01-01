// Approximate visit lengths, in minutes. The quick door opens the station immediately.
export const sections=[['العب','Play'],['شغّل المحاكاة','Run a simulation'],['اصنع مع المخرج','Create with the director'],['ادخل مشهدًا','Enter a scene']];
export const activities=[
['station-shadow','عشر ثوانٍ في المحطّة','Ten seconds at the station',2,0,'سجّل طريقك','Record your route'],
['reel-run','بكرة تدور في سينما نائمة','A reel in a sleeping cinema',3,0,'ارسم مسار البكرة','Route the reel'],
['last-minute-auction','مزاد الدقيقة الأخيرة','Last-minute auction',4,0,'قدّم عرضك','Place your bid'],
['lost-and-found','خزانة المفقودات','Lost and found',2,0,'افحص الأغراض','Inspect the items'],
['dome-sky','القبة ذات السماء الناقصة','The incomplete sky',3,0,'أدر القرصين','Turn the discs'],
['echo-two','تردّد لشخصين','A frequency for two',4,0,'أرسل إشارة','Send a signal'],
['nightshift-mirrors','ظلال المنارتين','Twin Lighthouse Shadows',4,0,'وجّه الشعاعين','Aim the two beams'],
['nightshift-post','بريد المصعد','Elevator Mail',4,0,'شغّل مصعد البريد','Run the mail lift'],
['nightshift-held','المقعد الذي ظنّه محجوزًا','The Seat He Thought Was Held',5,0,'صحّح الالتباس','Clear up the mix-up'],
['nightshift-rivals','الخصمان والعاصفة','Two Rivals and a Storm',6,0,'اعقد اتفاقًا','Broker a deal'],
['nightshift-ending','النهاية أولًا','The Ending Comes First',5,0,'ابنِ السلسلة','Build the chain'],
['nightshift-gift','الهدية التي غيّرت معناها','The Gift That Changed Its Meaning',5,0,'سلّم الجرس','Hand over the bell'],
['nightshift-ride','رحلة بين محطتين وحديث واحد','Two Stations, One Conversation',5,0,'اركب القطار','Board the train'],
['floor-13','مصعد الطابق 13','Floor 13',5,0,'افحص الإنتركوم','Check the intercom'],
['instant-camera','كاميرا الفوريّة','Instant Camera',4,0,'التقط الدليل','Capture a clue'],
['lying-detective','المحقق الكاذب','The Lying Detective',6,0,'دقّق التقرير','Audit the report'],
['torn-confession','المذكرة الممزقة','Torn Confession',4,0,'رتّب الاعتراف','Rebuild the confession'],
['echo-last-seat','الاختبار من آخر مقعد','The last-seat soundcheck',3,1,'اختر مقعدًا','Choose a seat'],
['darkroom-minute','دقيقة التحميض','A minute in the darkroom',4,1,'اطبع صورتك','Make a print'],
['weightless-cam','كاميرا بلا وزن','Weightless camera',3,1,'ادفع الكاميرا','Nudge the camera'],
['tide-harbor','مرفأ المدّ والجزر','Tidal harbour',3,1,'حدّد موعد الرحلة','Time the crossing'],
['fabric-wind','نسيج في مهبّ الهواء','Cloth in the wind',3,1,'ثبّت الراية','Rig the banner'],
['nightshift-paper','ورق تحت المطر','Paper in the Rain',3,1,'بلّل الحبر','Wet the ink'],
['harbour-watch','نوبة برج المرفأ','Harbour tower watch',6,1,'استلم الرادار','Take the radar'],
['director-sentence','مخرج من جملة','Direct a sentence',4,2,'شغّل فكرتك','Stage your idea'],
['reading-actor','ممثل طاولة القراءة','The table read',4,2,'ابدأ البروفة','Start rehearsal'],
['city-radio','إذاعة المدينة التي صنعتها','Your city on air',2,2,'ركّب النشرة','Build a bulletin'],
['puzzle-owner','صاحب اللغز','The puzzle maker',4,2,'جرّب قيدًا','Try a constraint'],
['replay-caller','معلّق الإعادة','Replay commentator',2,2,'راجع دفعاتك','Review your moves'],
['memory-lift','المصعد الذي يتذكّر','The remembering lift',4,3,'اختر حقبة','Choose an era'],
['seven-windows','سبع نوافذ مضاءة','Seven lit windows',3,3,'اختر نوافذك','Choose your windows'],
['curtain-party','حفلة خلف الستارة','Behind the curtain',3,3,'أعطِ إشارة','Call a cue'],
['nightshift-window','نافذة فوق البحر','Window above the sea',3,3,'أخرج المشهد','Direct the scene'],
['nightshift-seat','مقعد حُجز لشخص لن يأتي','A Seat Kept for Someone Who Won’t Come',10,3,'ادخل شباك التذاكر','Open the ticket window'],
['sound-museum','متحف الأصوات المنسيّة','Museum of forgotten sounds',3,3,'ركّب بطاقة بريدية','Arrange a postcard'],
['third-witness','ثلاثة أصوات','Three Voices',6,0,'ثلاثة شهود على سهرة واحدة، وواحد منهم يقلب كل ما رآه. من يكذب؟','Three witnesses to one evening, and one of them reverses everything. Who is lying?'],
['echo-room','غرفة تتنفّس','The Breathing Room',5,0,'صوت خافت في غرفة مظلمة. حدّد مصدره من اتجاه الصدى وقوته قبل أن يصمت.','A faint sound in a dark room. Find its source by the echo’s direction and strength before it falls silent.'],
['shadow-map','حيث يسقط الظل','Where the Shadow Falls',5,0,'صورة بلا ساعة ولا تاريخ. الظلال وحدها تعرف متى التُقطت، وإلى أين كانت الشمس.','A photo with no clock and no date. Only the shadows know when it was taken, and where the sun stood.'],
['memory-lock','الخزنة تتذكّر','The Safe Remembers',6,0,'قفل يتذكر كل محاولة سابقة، ويكذب مرة واحدة فقط. جد الكذبة، يُفتح الباب.','A lock that remembers every earlier attempt, and lies only once. Find the lie, and the door opens.'],
['lost-montage','الثانية المفقودة','The Missing Second',5,0,'لقطة واحدة قُطعت وتبعثرت إطاراتها. أعد ترتيبها، واعرف ما الذي أراد أحدهم إخفاءه.','One take was cut and its frames scattered. Put them back in order, and learn what someone wanted hidden.'],
['ash-harbor','مرسى الرماد','Ash Harbor',30,0,'ادخل الضباب','Enter the fog']
];
export const extras=[
['time-door','عندي دقيقتين','I have two minutes'],['three-evening','أمسية من ثلاثة فصول','A three-chapter evening'],
['my-notebook','دفتر أعمالي','My portfolio'],['festival-chair','كرسي مبرمج المهرجان','Festival programmer'],
['idea-to-studio','من فكرتي إلى الاستوديو','From idea to studio'],['dialogue-preview','معاينة حوار «الاسم المحذوف»','The Deleted Name dialogue preview'],
['episode-ends','حلقات RAVEN 17','RAVEN 17 episodes'],['behind-frame','الورق والهاتف','Paper and phone'],
['weekend','تحدي نهاية الأسبوع','Weekend challenge'],['screening-room','غرفة مشاهدة على جهاز واحد','A screening room for two']
];
export function featured(time=Date.now()) {
  const rotation=['station-shadow','director-sentence','seven-windows','darkroom-minute','tide-harbor','dome-sky'];
  return activities.find(item=>item[0]===rotation[Math.floor(time/21600000)%rotation.length]);
}
// Entry to the separate Night Casebook (five deduction games).
extras.push(['casebook','دفتر قضايا الليل','Night Casebook']);

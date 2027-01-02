// Standalone practice scenes. They never alter the four engines' save files or scores.
export const missions={
  'deleted-name-night':{
    actor:2,row:0,beat:2440,gate:[56,82],cue:'knock',
    title:['البوابة الأخيرة','The last gate'],
    hint:['خفّف قبل المنعطف، وارجع للأرشيف قبل ما تتراكم عليك نقاط المخاطرة.','Slow down before the turn. Bank your risk at the archive before it piles up.'],
    scene:['مايا تراقب المرآة. كل ما خفّفت سرعتها، قرب منها ضوء واحد. قدّامها بوابة نازلة، وفي الإسفلت أثر فرامل.','Maya checks the mirror. Each time she slows down, one headlight draws closer. The gate ahead is dropping. Skid marks cross the wet road.'],
    choice:['وش تستخدم عشان تبيّن مخرج الخدمة من بعيد؟','What would reveal the service exit in the rain?'],
    options:[['ضوء الضباب','Fog lamps'],['البوق','Horn']],
    correct:0,
    miss:['ردّ عليك بوق من المقعد الخلفي. المرآة فاضية. جرّب أضواء السيارة.','A horn answers from the back seat. The mirror is empty. Try the lights.'],
    suspense:['بان المخرج! انتظر لين تصير العجلات بمحاذاة الخط الذهبي.','There’s the exit! Wait until the wheels line up with the gold strip.'],
    action:['اسحب الفرامل','Brake'],
    loss:['زلقت السيارة قبل المخرج. الضوء الآن يملأ المرآة.','The tyres slide past the exit. Light floods the mirror.'],
    done:['دارت السيارة ودخلت الرصيف. خلف البوابة صرير عجلات، ثم سكون. «طفي النور… خلّه يحسبنا كمّلنا».','The car skids onto the quay. Behind the gate, tyres scream and fall silent. “Lights off. Let him think we kept going.”']
  },
  'space-worm':{
    actor:11,row:1,beat:2650,gate:[64,86],cue:'chill',
    title:['مدار بلا صدى','Orbit without echo'],
    hint:['راقب رأس الخصم. لفّ حول مساره من بعيد، ووفّر الدفع لفتحة تقدر تمر منها.','Watch the other head. Circle its trail at a distance. Save your boost for an opening.'],
    scene:['جولز يسمع نفسه يطلب النجدة قبل ما يضغط زر الإرسال. على الزجاج تنعكس حلقات بنفسجية تلتف حول الكبسولة.','Jules hears himself calling for help before he touches the radio. Violet rings coil around his capsule.'],
    choice:['كل إرسال يقرّب الحلقات. كيف تقيس المسافة بهدوء؟','Each transmission draws the rings closer. How do you measure the gap quietly?'],
    options:[['نبضة رادار','Radar pulse'],['منظار بصري','Optical scope']],
    correct:1,
    miss:['ردّ الرادار بصوتك. بقيت حلقة واحدة. تحتاج أداة تراقب من بعيد بصمت.','The radar answers in your voice. One ring left. Try an instrument that sends no signal.'],
    suspense:['شقّ ذهبي بين حلقتين. معاك دفعة واحدة قبل ما يقفل.','A golden slit between two rings. You have one burst of thrust.'],
    action:['شغّل الدفع','Boost'],
    loss:['ارتدّت الكبسولة. «جولز؟» هالمرّة الصوت من داخل الخوذة.','The capsule bounces back. “Jules?” This time the voice is inside the helmet.'],
    done:['عبرت الكبسولة. خلفك يبهت المدار، وعلى الراديو صوتك يضحك من الفرح. بعد ثانيتين، تضحك أنت.','You slip through. As the orbit fades, you hear your own relieved laugh on the radio. Two seconds later, you laugh.']
  },
  'night-of-the-raven':{
    actor:14,row:2,beat:3310,gate:[42,66],cue:'walk',
    title:['ثلاث خطوات على السطح','Three steps on the roof'],
    hint:['خلّ مسافة بينك وبين الحارس. استغل لحظة توقّفه بعد الهجمة عشان تمر من جنبه.','Keep your distance from the guard. Slip past as he recovers from a strike.'],
    scene:['كلارا تضمّ غرابًا مبتلًّا لصدرها. حارس يصعد الدرج، وحلقة في ساق الغراب تضرب الحجر مع كل رفّة.','Clara shelters a rain-soaked raven. A sentry climbs the stairs. With each flutter, a band on the bird’s leg strikes the stone.'],
    choice:['وش يسكّت رنّة المعدن؟','What will muffle the metal ring?'],
    options:[['لفّها بالقفّاز','Wrap it in a glove'],['غطّها بمفتاح','Cover it with a key']],
    correct:0,
    miss:['رنّ المفتاح، وسكتت الخطوات. لفّ الحلقة بشي ناعم قبل ما يطلّ الحارس.','The key clinks. The footsteps stop. Use something soft before he looks over.'],
    suspense:['ثلاث خطوات… ضوء الفانوس يمر فوق الحافة. تحرّك مع ظلّ المدخنة.','Three steps. Lantern light rakes the ledge. Move with the shadow of the chimney.'],
    action:['تسلّل','Slip past'],
    loss:['توقّف الفانوس عند يدك. الحارس يقرّب وجهه من الحافة.','The lantern stops at your hand. The sentry leans over the edge.'],
    done:['مرّ من جنبك. تفتح كلارا يدها عند الفجر. يطير الغراب، ومن فوق الدرج تسمع رفّة ثانية.','He passes. At dawn Clara opens her hands. The raven flies. Another beat of wings comes from the stairs.']
  },
  ravnrise:{
    actor:8,row:3,beat:2310,gate:[52,74],cue:'bell',
    title:['قبل الدقّة الثانية','Before the second bell'],
    hint:['راقب مكان الهبوط قبل القفز. خذ المنصّة القريبة إذا كانت العالية على وشك تختفي.','Pick a landing before you jump. Take the nearer platform if the higher one is about to disappear.'],
    scene:['سكارليت معلّقة تحت ساعة البرج. مع كل دقّة يطيح جزء من الحجر. في الجهة الثانية حلقة حديد تهتزّ مع البندول.','Scarlett hangs below the clock face. A stone comes loose with each toll. Across the gap, an iron ring swings with the pendulum.'],
    choice:['باقي دقّة. وش يثبت الحبل في الحلقة؟','One toll left. What will catch the ring?'],
    options:[['ثقل الساعة','Clock weight'],['خطّاف الحبل','Grappling hook']],
    correct:1,
    miss:['الثقل يهوي، ولا تسمع صوت ارتطامه. جرّب الخطّاف المنحني.','The weight drops. You never hear it land. Try the curved hook.'],
    suspense:['ثبت الخطّاف. يوم يمر البندول بالذهبي بيكون الحبل مشدود.','The hook catches. When the pendulum crosses gold, the rope will be taut.'],
    action:['اقفز','Jump'],
    loss:['انكسر الحجر. مسكت الحبل بيد وحدة. خذ ثانيتك واضبط القفزة.','The ledge breaks. One hand catches the rope. Take a moment and line up the jump.'],
    done:['أول خيط شمس على السطح. تلتفت سكارليت. البندول واقف، لكن تحتها دقّة ثانية.','First light hits the roof. Scarlett looks back. The pendulum has stopped, but a second toll comes from below.']
  }
}

// 221–230 · لوحة المخرج. Directing exercises: imagined moments, outside the events of the published stories.
import {stage,LOCK,AVOID,copyText,digits} from './kit.js';
import {draw} from './film.js';

export const scenes=[
  ['بعضُ الأبوابِ لا تُغلَقُ لتحمي ما خلفَها، بل لتحميَنا منه.',
   'A slow push-in down a dark archive corridor toward a door edged with warm light. The door opens and a long shadow falls across the floor before a tall figure steps into the doorway.',
   [['واسعة','24mm','دفع بطيء',4,'ممرّ مظلم. خط ضوء تحت باب في آخره.',{k:'corridor',push:1}],
    ['متوسطة','35mm','ثابتة',5,'يُفتح الباب. ظلّ طويل يدخل قبل صاحبه.',{k:'door',lx:200}],
    ['تفصيلية','85mm','ثابتة',3,'درج معدني يغطيه الغبار، إلا موضع أصابع على المقبض.',{k:'detail',what:'drawer'}],
    ['قريبة','50mm','ميل خفيف لأعلى',4,'يرفع رأسه. نصف الوجه في العتمة.',{k:'door',lx:60,x:180,close:1}]],
   'لماذا يدخل الظلّ قبل الشخصية؟',['ليخفي عيبًا في الإضاءة','ليصل حضورها إلى المشاهد قبل وجهها','ليختصر زمن المشهد'],1],
  ['المطرُ لا يغسلُ المدينة. يكشفُ فقط ما كان ملتصقًا بها.',
   'Seen from outside a rain-streaked office window at night: a tall figure stands behind the glass, city lights melting in the reflections that cover half of him. A gloved finger draws one line through the condensation.',
   [['واسعة','28mm','ثابتة',4,'نافذة مكتب. المدينة تذوب خلف المطر.',{k:'window'}],
    ['تفصيلية','100mm ماكرو','ثابتة',3,'قطرة تنزل وتلتقي بأخرى.',{k:'detail',what:'drop'}],
    ['متوسطة','50mm','من خارج الزجاج',5,'يقف خلف النافذة. الانعكاس يغطي نصفه.',{k:'window',x:160}],
    ['تفصيلية','85mm','ثابتة',3,'إصبع بقفّاز يرسم خطًا واحدًا على البخار.',{k:'window',fog:1}]],
   'ماذا يضيف التصوير من خارج الزجاج؟',['حاجزًا بيننا وبينه: نراقبه ولا نشاركه','إضاءة أقوى على الوجه','حركة أسرع للكاميرا'],0],
  ['مَن يركضُ يُرى. ومَن يمشي بثباتٍ يصلُ أولًا.',
   'Night rooftops of an old quarter packed close together, antennas against a pale sky. A tall figure in a long coat crosses at an even, unhurried walk while the wind moves the coat; side tracking shot.',
   [['واسعة','24mm','ثابتة',4,'أسطح متلاصقة وهوائيات. شخص يعبر بعيدًا.',{k:'roof',z:.45}],
    ['متوسطة','40mm','تتبّع جانبي',5,'المعطف يتحرك مع الريح. خطوات ثابتة.',{k:'roof',z:1,track:1}],
    ['عين الطائر','35mm','من الأعلى',4,'زقاق تحت السطح. ظلّان يتحركان بالتوازي.',{k:'top'}],
    ['قريبة','85mm','ثابتة',3,'يتوقف عند الحافة وينظر إلى الأسفل.',{k:'roof',z:1.8}]],
   'ماذا تعطي لقطة عين الطائر هنا؟',['منظرًا جميلًا للحيّ','علاقة المطارِد بالمطارَد في كادر واحد','راحة للعين بين لقطتين'],1],
  ['الضوءُ الواحدُ يكفي. الزائدُ منه يُخفي أكثرَ مما يُظهر.',
   'A black room with a single cone of warm light on a desk. A gloved hand slides one of two photographs aside; the face stays in shadow with a thin line of light on the jaw.',
   [['واسعة','28mm','ثابتة',4,'غرفة سوداء. مخروط ضوء واحد على مكتب.',{k:'desk',lx:160}],
    ['تفصيلية','85mm','ثابتة',4,'صورتان تحت الضوء. يد تزيح إحداهما.',{k:'detail',what:'photos'}],
    ['قريبة','50mm','جانبية',4,'وجه في الظل، وخط ضوء على الفك.',{k:'desk',lx:70,x:196,near:1}],
    ['واسعة','28mm','ثابتة',4,'ينطفئ المصباح. يبقى ضوء الشارع من النافذة.',{k:'desk',lx:160,off:1,x:96,z:1}]],
   'لماذا مصدر ضوء واحد؟',['لأنه أرخص في التصوير','ليحدد أين ننظر ويترك الباقي للخيال','ليظهر كل ما في الغرفة'],1],
  ['القطاراتُ لا تتأخر. نحنُ مَن يصلُ قبلَ أسئلتِه.',
   'An empty late-night platform in thin fog under a hanging clock. A tall figure waits at the yellow line without looking up. A train passes through the foreground and wipes the frame; when it clears, the platform is empty.',
   [['واسعة','24mm','ثابتة',4,'رصيف فارغ، ساعة معلّقة وضباب.',{k:'station'}],
    ['متوسطة','40mm','ثابتة',4,'يقف عند الخط الأصفر ولا ينظر إلى الساعة.',{k:'station',x:1}],
    ['تفصيلية','100mm','ثابتة',3,'عقرب الثواني يتوقف لحظة ثم يكمل.',{k:'detail',what:'clock'}],
    ['واسعة','24mm','ثابتة',5,'قطار يمرّ ويمسح الكادر. بعده الرصيف فارغ.',{k:'station',train:1}]],
   'بماذا يخدم مرور القطار أمام العدسة؟',['قطع مخفي ينقلنا دون أن نشعر','إظهار نوع القطار','رفع مستوى الصوت فقط'],0],
  ['المسافةُ إلى الحقيقةِ لا تُقاسُ بالخطوات.',
   'A tall figure stands still at the start of an old hotel corridor. Dolly zoom: the camera pulls back while zooming in, so the corridor stretches behind him and he keeps the same size. At the far end a door stands ajar with light moving behind it.',
   [['متوسطة','35mm','ثابتة',3,'يقف عند أول ممرّ فندق قديم.',{k:'corridor',hotel:1,x:160,z:1.05}],
    ['واسعة','دوللي زوم','تراجع مع تقريب',5,'الممرّ يتمدّد خلفه وهو ثابت في مكانه.',{k:'corridor',hotel:1,stretch:1,x:160,z:1.4}],
    ['تفصيلية','85mm','ثابتة',3,'يده على مقبض باب. لا يفتحه.',{k:'detail',what:'knob'}],
    ['من خلف الكتف','50mm','ثابتة',4,'باب آخر الممرّ موارب، وضوء يتحرك خلفه.',{k:'corridor',hotel:1,ajar:1,x:66,z:2}]],
   'ماذا يفعل الدوللي زوم؟',['يقرّب الوجه فقط','يغيّر الخلفية ويُبقي الشخصية بحجمها، فيظهر القلق بلا حركة منها','يجعل الصورة أكثر سطوعًا'],1],
  ['المرآةُ لا تكذب. لكنها لا تقولُ إلا ما يقفُ أمامَها.',
   'An old fitting room with two facing mirrors and endless reflections of a long black coat. In one reflection only, a small red mark shows on the wall behind; the figure turns to the real wall.',
   [['واسعة','28mm','ثابتة',4,'غرفة قياس قديمة بمرآتين متقابلتين.',{k:'mirror'}],
    ['متوسطة','40mm','دفع بطيء',4,'انعكاسات لا تنتهي للمعطف الأسود.',{k:'mirror',x:1,push:1}],
    ['قريبة','85mm','ثابتة',3,'في انعكاس واحد علامة على الجدار لا تظهر في البقية.',{k:'mirror',x:1,z:1.6}],
    ['قريبة','50mm','التفاتة',3,'يلتفت إلى الجدار الحقيقي خلفه.',{k:'door',lx:250,x:140,close:1,turn:1}]],
   'أين تقف الكاميرا حتى لا تظهر في المرايا؟',['أمام المرآة مباشرة','بزاوية جانبية خارج خط الانعكاس','خلف الشخصية تمامًا'],1],
  ['ثمّةَ مَن يراقبُ دونَ أن يحتاجَ إلى سبب.',
   'Power lines against a flat grey sky with a single raven. From the bird’s height, looking straight down: a tall figure in a long black coat stops in the empty street and slowly looks up; the raven takes off across the frame.',
   [['واسعة','35mm','ثابتة',4,'أسلاك على سماء رمادية. غراب واحد.',{k:'wire'}],
    ['قريبة','135mm','ثابتة',3,'الغراب يميل برأسه نحو الأسفل.',{k:'wire',big:1}],
    ['من الأعلى','28mm','وجهة نظر الغراب',4,'شارع فارغ. رجل بمعطف أسود يتوقف.',{k:'top',one:1}],
    ['متوسطة منخفضة','35mm','ثابتة',4,'يرفع نظره. الغراب يطير ويقطع الكادر.',{k:'wire',fly:1}]],
   'ماذا تفعل وجهة نظر الغراب بالشخصية؟',['تجعلها مراقَبة بعد أن كانت هي المراقِبة','تجعلها أطول','لا تغيّر شيئًا'],0],
  ['بعضُ الأجوبةِ تصلُ حين نمتنعُ عن الرد.',
   'An old landline phone rings on a desk in a dim room. A tall figure watches it without moving through three rings; a gloved hand reaches, stops just above the receiver, and the ringing cuts out into silence.',
   [['تفصيلية','85mm','ثابتة',3,'هاتف أرضي قديم يرنّ على المكتب.',{k:'detail',what:'phone',hand:400}],
    ['متوسطة','40mm','ثابتة',5,'ينظر إليه ولا يتحرك. ثلاث رنّات.',{k:'desk',lx:110,x:214,z:1,phone:1}],
    ['قريبة','85mm','ثابتة',3,'اليد تقترب وتتوقف فوق السماعة.',{k:'detail',what:'phone',hand:230}],
    ['واسعة','28mm','ثابتة',5,'ينقطع الرنين. صمت. يبقى واقفًا.',{k:'desk',lx:110,x:214,z:.92,phone:2}]],
   'ما الذي يصنع التوتر في هذا المشهد؟',['ارتفاع صوت الرنين','تأخير الفعل الذي ننتظره','سرعة القطع بين اللقطات'],1],
  ['تنتهي الليلةُ. والأسئلةُ تتركُ عنوانَها لمن يأتي بعدَها.',
   'An empty road just before dawn, the first blue line on the horizon. A tall figure walks away from camera, leaves a folded paper on the edge of a low wall and disappears around the bend while the light slowly rises on the paper.',
   [['واسعة','24mm','ثابتة',4,'طريق خالٍ. أول خيط أزرق في الأفق.',{k:'street'}],
    ['متوسطة','40mm','تتبّع من الخلف',4,'يمشي مبتعدًا. المعطف يتحرك.',{k:'street',x:1}],
    ['تفصيلية','85mm','ثابتة',3,'ورقة مطوية تُترك على حافة جدار.',{k:'detail',what:'note'}],
    ['واسعة','24mm','ثابتة',6,'يختفي عند المنعطف. الورقة تبقى والضوء يزداد.',{k:'street',wall:1}]],
   'لماذا نختم على الورقة لا على الشخصية؟',['لأن السؤال الباقي هو ما يأخذه المشاهد معه','لأن الممثل غادر موقع التصوير','لتقصير الخاتمة'],0]
];

// Recordings the sound room already has: [file, shots, starts at, volume, loop, ends at this share of the last shot]
const cues={
  221:[['wind',[0,1,2,3],0,.16,true],['door',[1],0,.5],['steps',[1],1.9,.4]],
  222:[['rain',[0,1,2,3],0,.5,true]],
  223:[['wind',[0,1,2,3],0,.35,true],['steps',[0,1,2],0,.4,true]],
  224:[['clock',[0,1,2,3],0,.3,true],['paper',[1],.6,.5]],
  225:[['wind',[0,1],0,.2,true],['clock',[2],0,.5],['train',[3],0,.6]],
  226:[['wind',[0,1,2,3],0,.14,true],['steps',[0,1],0,.45,true],['door',[3],0,.4]],
  227:[['clock',[0,1,2,3],0,.22,true]],
  228:[['wind',[0,1,2,3],0,.4,true]],
  229:[['call',[0,1,2],0,.5,false,.72]],
  230:[['wind',[0,1,2,3],0,.28,true],['steps',[1],0,.4,true],['paper',[2],.9,.5]]
};
// The voice line in two halves: one for the first pair of shots, one for the second.
function halves(voice){
  const cut=voice.search(/[.،]\s/);
  return cut<0?['',voice]:[voice.slice(0,cut+1),voice.slice(cut+1).trim()];
}

export function mount(root,id,api){
  const s=stage(root,api);
  const [voice,english,shots,question,choices,answer]=scenes[id-221];
  const seen=new Set(),total=shots.reduce((n,x)=>n+x[3],0),lines=halves(voice);
  const prompt=english+' Cinematic, low-key lighting, charcoal black with aged gold and warm white accents, soft film grain, 16:9, '+total+' seconds, natural motion, one event at a time.\n'+LOCK+'\n'+AVOID;
  let pos=0,at=0,last=0,cost=0,running=false,started=false,muted=false,alone=false;
  s.board.className='ws v-board';
  s.board.innerHTML=`<figure><div class="v-film"><canvas width="960" height="540" role="img"></canvas><p class="v-sub"></p><button type="button" class="v-play"></button></div>
    <div class="v-time" aria-hidden="true">${shots.map(x=>`<i style="flex:${x[3]}"></i>`).join('')}</div><figcaption></figcaption></figure>
    <blockquote class="v-voice"><small>تعليق صوتي · فصحى</small>${voice}</blockquote>
    <div class="v-ask" hidden><b>قرار المخرج: ${question}</b><div></div></div>
    <details class="v-prompt"><summary>برومبت المشهد بالإنجليزية</summary><textarea readonly dir="ltr" rows="7"></textarea><div class="drow"><button type="button">انسخ النص</button><span role="status"></span></div><p>تمرين إخراج متخيَّل، وليس من أحداث القصص المنشورة. أرفق صورتك المرجعية للشخصية مع النص.</p></details>`;
  const film=s.q('canvas'),ctx=film.getContext('2d'),play=s.q('.v-play'),sub=s.q('.v-sub'),marks=s.all('.v-time i');
  s.q('textarea').value=prompt;
  s.q('.v-prompt button').onclick=()=>copyText(prompt,s.q('.v-prompt span'));

  const sounds=cues[id].map(([file,where,from,volume,loop,until=1])=>({file,where,from,volume,loop,until,on:false,audio:null}));
  function listen(){
    for(const c of sounds){
      const lastShot=c.where.at(-1)===pos,on=running&&c.where.includes(pos)&&at>=(pos===c.where[0]?c.from:0)&&(!lastShot||at<shots[pos][3]*c.until);
      if(on===c.on)continue;
      c.on=on;
      if(on){
        c.audio??=s.sound(c.file,!!c.loop);c.audio.volume=c.volume;c.audio.muted=muted;
        // Started from the homepage where sound needs a tap here first: wait at the first frame.
        c.audio.play().catch(error=>{if(alone&&error.name==='NotAllowedError')still(0)});
      }
      else{c.audio.pause();if(!c.where.includes(pos)||running||!started)c.audio.currentTime=0}
    }
  }
  // Safari lets a later sound start only if its element was first played by the tap itself.
  function unlock(){
    for(const c of sounds)if(!c.audio){
      const audio=c.audio=s.sound(c.file,!!c.loop);
      audio.muted=true;
      audio.play().then(()=>{if(!c.on){audio.pause();audio.currentTime=0}}).catch(()=>{}).then(()=>{audio.muted=muted});
    }
  }
  function paint(){
    const from=performance.now(),length=shots[pos][3],p=Math.min(1,at/length);
    draw(ctx,shots[pos],at,p);
    cost=cost*.9+(performance.now()-from)*.1;
    if(running&&cost>20&&film.width>640){film.width=640;film.height=360;cost=0}
    const fade=!started?1:pos===0?Math.min(1,.05+at/.7):pos===shots.length-1?Math.min(1,.12+(length-at)/.7):1;
    film.style.opacity=running?fade.toFixed(2):1;
    marks.forEach((m,i)=>m.style.setProperty('--p',i<pos?1:i===pos?p.toFixed(3):0));
    sub.textContent=!started||pos===0&&at<.8?'':lines[pos<2?0:1];
  }
  function label(){
    play.setAttribute('aria-pressed',String(running));
    play.setAttribute('aria-label',running?'أوقف المشهد مؤقتًا':'شغّل المشهد');
  }
  function enter(i){
    pos=(i+shots.length)%shots.length;seen.add(pos);
    const [size,lens,move,sec,text]=shots[pos];
    film.setAttribute('aria-label',text);
    s.q('figcaption').innerHTML=`<bdi>${digits(pos+1)} / ${digits(shots.length)} · ${size} · ${lens} · ${move} · ${digits(sec)} ث</bdi><p>${text}</p>`;
    if(!running&&seen.size===shots.length)s.q('.v-ask').hidden=false;
  }
  function still(i){running=started=false;listen();enter(i);at=shots[pos][3]*.66;paint();label()}
  function pause(){running=false;listen();paint();label()}
  function tick(now){
    if(!running||api.signal.aborted)return;
    at+=Math.min(.1,Math.max(0,now-last)/1000);last=now;
    if(at>=shots[pos][3]){
      if(pos===shots.length-1){
        running=started=false;listen();label();
        s.q('.v-ask').hidden=false;s.message.textContent='انتهى المشهد. القرار لك.';
        return;
      }
      at=0;enter(pos+1);
    }
    paint();listen();requestAnimationFrame(tick);
  }
  play.onclick=event=>{
    if(running)return pause();
    alone=!event;
    if(event)unlock();
    if(!started){if(pos===shots.length-1)enter(0);at=0;started=true}
    running=true;last=performance.now();label();paint();listen();requestAnimationFrame(tick);
  };
  s.on(document,'visibilitychange',()=>{if(document.hidden&&running)pause()});
  s.add('السابقة',()=>still(pos-1));
  s.add('اللقطة التالية',()=>still(pos+1));
  s.add('كتم الصوت',b=>{muted=!muted;b.setAttribute('aria-pressed',String(muted));sounds.forEach(c=>{if(c.audio)c.audio.muted=muted})});
  const box=s.q('.v-ask div');
  choices.forEach((text,i)=>s.add(text,b=>{
    b.setAttribute('aria-pressed',String(i===answer));
    s.finish(i===answer?'قرار في مكانه. المدة الكلية '+digits(total)+' ثانية.':'فكّر في ما يشعر به المشاهد، لا في ما يسهّل التصوير.',i===answer,'danger');
  },box));
  still(0);
  if(window.RavenInside?.plays())play.onclick();
  document.fonts?.load('700 20px RavenMark','R').then(()=>{if(!running&&!api.signal.aborted)paint()}).catch(()=>{});
  return ()=>{running=false;sounds.forEach(c=>c.audio?.pause())};
}

import {el,line,note,row,grid,panel,button,field,media,movie,file,sectionLink} from './ui.js';

function text(value,rows=2,limit=500) {
  const input=el('textarea',{rows,maxlength:limit,dir:'auto'});
  input.value=value;
  return input;
}
function range(value,min,max) {
  return el('input',{type:'range',min,max,value});
}

function identity(s) {
  const fixed=text('رجل بملامح حادّة، لحية قصيرة متصلة بالشارب، شعر داكن متموّج، معطف طويل داكن فوق قميص أبيض وربطة داكنة.',4);
  const shot=text('يتوقف تحت المطر، إضاءة خلفية باردة، لقطة متوسطة بعدسة ٥٠ مم.');
  const avoid=text('لا تغيّر طول اللحية أو لون الياقة ولا تضف نظارات أو وشاحًا.');
  const preview=text('',6,1800);
  preview.readOnly=true;
  function update(){preview.value=[fixed.value,shot.value,avoid.value].join('\n');}
  [fixed,shot,avoid].forEach(input=>input.oninput=update);
  update();
  const refs=[1,3,5].map((t,i)=>{
    const url=media('id-'+t+'.jpg');
    return el('figure',{},el('img',{src:url,alt:'الشخصية في الثانية '+t}),file(['القامة','المعطف','الوجه'][i],url));
  });
  s.mount(el('div',{class:'cr-refs'},refs),grid(
    panel('١ · ثبّت المرجع',note('هذه إطارات من فيلم دخول رايفن نفسه. اختر مرجع الوجه والقامة في كل أداة تدعم الصور المرجعية.'),
      field('الصفات المشتركة',fixed),field('ما يتغير في اللقطة',shot),field('حدود التغيير',avoid)),
    panel('٢ · قارن النتيجة',line('ابدأ بالوصف نفسه ونسبة العرض نفسها. ثبّت البذرة داخل الأداة إن أمكن. الرقم نفسه لا يضمن النتيجة عبر مولّدات مختلفة.'),
      field('وصف قابل للنقل',preview),note('ضع النتيجتين جنبًا إلى جنب ثم افحص الفك، خط الشعر، الياقة وطول المعطف قبل تعديل متغيّر واحد.'),
      row(button('نزّل بطاقة الشخصية',()=>s.download(preview.value,'identity.txt'),true),sectionLink(164,'قارن نتيجتين')))));
}

function lightTest(s) {
  const left=movie(164),right=movie(164,{src:'../assets/atmosphere-v1/over-shoulder.mp4'});
  right.style.filter='brightness(116%) contrast(113%) saturate(67%)';
  const sides=Math.random()<.5?[left,right]:[right,left];
  const results=['أ','ب'].map((letter,i)=>{
    const video=sides[i],img=el('img',{hidden:true,alt:'نتيجة '+letter});
    const grades=['التفاصيل في الظل','وضوح الباب','ثبات لون الورقة'].map(()=>range(3,1,5));
    const reveal=note('المصدر مخفي حتى التقييم');
    let name='';
    const node=panel('النسخة '+letter,video,img,s.upload('أو اختر نتيجة مولّد من جهازك','image/*',(url,f)=>{
      img.onload=()=>{video.pause();video.hidden=true;img.hidden=false;name=f;reveal.textContent='صورة محلية';};
      img.onerror=()=>s.say('تعذّرت قراءة الصورة.');
      img.src=url;
    }),grades.map((control,j)=>{
      const out=el('output',{},'٣ / ٥');
      control.oninput=()=>{out.textContent=control.value+' / 5';};
      return field(['التفاصيل في الظل','وضوح الباب','ثبات لون الورقة'][j],row(control,out));
    }),reveal);
    function report(){
      const source=name||(video===left?'FFmpeg · غاما ١٫١٦':'CSS · سطوع ١١٦٪');
      const points=grades.map(control=>Number(control.value));
      reveal.textContent=source+' · '+points.reduce((a,b)=>a+b)+'/15';
      return letter+' | '+reveal.textContent+' | '+points.join(' / ');
    }
    return {node,report};
  });
  const brief='لقطة فوق الكتف لدفتر مفتوح. مصباح كهرماني واحد من اليسار وباب أزرق معتم في الخلف. حافظ على تفاصيل الظل.';
  function evaluate(){
    const rows=results.map(result=>result.report());
    s.done();return [brief,'المعايير بالترتيب: تفاصيل الظل، وضوح الباب، ثبات لون الورقة.',...rows].join('\n');
  }
  s.mount(line(brief),note('خط الأساس اختبار أعمى لمعالجتين فعليتين للفيديو نفسه. التباين ١١٣٪ والتشبّع ٦٧٪. نقارن الغاما بتغيير السطوع. لتقييم مولّدات خارجية أدخل صورتين أنتجتهما بالوصف نفسه.'),
    grid(results.map(a=>a.node)),row(button('شغّل معًا',()=>{
      for(const v of sides) if(!v.hidden){v.currentTime=0;v.play().catch(()=>s.say('شغّل كل نسخة من زرّها.'));}
    }),button('اكشف التقييم',evaluate,true),button('تنزيل التقييم',()=>s.download(evaluate(),'light-test.txt'))));
}

function analysis(s) {
  const art=el('img',{src:'../late-night/ink/art/courier/departure.webp',alt:'ساعي المطر على الرصيف وأضواء المرفأ خلفه'});
  const pin=el('span',{class:'cr-pin','aria-hidden':true});
  const stage=el('div',{class:'cr-review'},art,pin);
  const statement=line('');
  const levels=range(0,0,100);
  const angles=[
    ['مصدر الضوء',24,49,'ضوء المرفأ الدافئ يقطع برودة المطر. احتفظ ببقعة مضيئة واحدة لتدلّ على المكان الذي يتركه الساعي.'],
    ['اتجاه الحركة',58,56,'الخطوة تأخذ العين إلى يمين الصورة. اترك فراغًا أمام الوجه ثم اقطع إلى باب مضاء خارج الكادر.'],
    ['الانعكاس',73,82,'رصيف مبتل يلتقط النور في خطّ مكسور. أضف وقع قدم قبل إظهار صاحبها حتى يبدو الانعكاس شاهدًا آخر.']
  ];
  const controls=angles.map(([title,x,y,body])=>button(title,()=>{
    statement.textContent=body;pin.style.left=x+'%';pin.style.top=y+'%';
    controls.forEach(control=>control.setAttribute('aria-pressed',control.textContent===title));
  }));
  controls[0].click();
  levels.oninput=()=>{const n=Number(levels.value);art.style.filter='grayscale('+n+'%) contrast('+(100+n*.45)+'%) brightness('+(100-n*.18)+'%)';s.done();};
  s.mount(grid(stage,panel('مشهد من لعبة رايفن الأصلية',row(controls),statement,field('من ألوان المرفأ إلى النوار',levels),
    row(el('a',{href:'../late-night/ink-courier.html',class:'dlink'},'افتح ساعي المطر'),file('ورقة تشغيل البث','./cutroom/kit/analysis.txt')))),
    note('هذه معاينة للشرح على رسم المغادرة في «ليالي الحبر». ورقة التشغيل تقترح ١٢ دقيقة للعرض والسؤال والتطبيق.'));
}

function overlay(s) {
  const frame='./cutroom/kit/overlay.png';
  const video=movie(178);
  const message=text('وصل اقتراح جديد للمونتاج',1,48);
  const alert=el('span',{class:'cr-alert',hidden:true,role:'status'});
  let timer;
  const show=()=>{
    clearTimeout(timer);alert.textContent=message.value.trim();alert.hidden=false;
    timer=setTimeout(()=>{alert.hidden=true;},3000);s.done();
  };
  s.dispose.push(()=>clearTimeout(timer));
  const stage=el('div',{class:'cr-review cr-overlay'},video,el('img',{src:frame,alt:'إطار الاستوديو'}),alert);
  s.mount(grid(stage,panel('إطار شفّاف • ١٩٢٠ × ١٠٨٠',field('نص إشعار المعاينة',message),button('جرّب الإشعار',show,true),
    line('أضف PNG فوق الصورة في OBS. أو افتح ملف HTML كمصدر متصفح محلي بالمقاس نفسه واضغط داخل المصدر عبر «تفاعل» لعرض تنبيه تجريبي.'),
    note('الإشعار يدوي، ولا يتصل بحساب أو دردشة.'),
    row(file('نزّل الإطار',frame),file('نزّل مصدر OBS','./cutroom/kit/overlay.html')))));
}

function trials(s) {
  const goal=text('شخص واحد وباب ظاهر، مع ضوء منفرد لا يحرق تفاصيل الورقة.');
  const attempts=Array.from({length:4},(_,i)=>{
    const tool=text('',1,96),prompt=text('',3,1600),decision=text('',2),image=el('img',{hidden:true,alt:'صورة المحاولة '+(i+1)});
    let filename='';
    const node=panel('محاولة '+(i+1),field('الأداة والإصدار والبذرة',tool),field('البرومبت الفعلي',prompt),
      s.upload('صورة النتيجة من هذا الجهاز','image/*',(url,name)=>{
        image.onload=()=>{image.hidden=false;filename=name;};
        image.onerror=()=>s.say('تعذّر عرض الصورة.');
        image.src=url;
      }),image,field('النتيجة والسبب',decision));
    return {node,values:()=>[tool.value.trim(),prompt.value.trim(),decision.value.trim(),filename]};
  });
  const chosen=el('select',{},[1,2,3,4].map(i=>el('option',{value:i},'المحاولة '+i)));
  chosen.value='4';
  function exportLog(final) {
    const results=attempts.map(a=>a.values());
    if(final&&results.some(a=>a.slice(0,3).some(v=>!v)))return s.say('أكمل الأداة والوصف والملاحظة لكل محاولة، أو احفظ مسوّدة للعودة إليها.');
    const body=[final?'ثلاث محاولات مستبعدة وواحدة معتمدة':'مسودّة تجارب',goal.value];
    results.forEach((values,i)=>{
      const verdict=String(i+1)===chosen.value?'معتمدة':'مستبعدة';
      body.push((i+1)+' · '+(final?verdict:'قيد الفحص'),...values);
    });
    s.download(body.join('\n'),'trials.txt');
  }
  s.mount(note('سجلّ فارغ للتجارب الحقيقية. اكتب ما استخدمته فعلًا وارفق النتائج للمقارنة. الملف المنزّل يحفظ النص وأسماء الصور فقط.'),
    field('معيار النجاح قبل البدء',goal),grid(attempts.map(a=>a.node)),field('النتيجة المعتمدة',chosen),
    row(button('نزّل السجل المكتمل',()=>exportLog(true),true),button('حفظ مسوّدة',()=>exportLog(false))));
}

function readings(s) {
  const clips=['cold','regret'].map(key=>el('audio',{controls:true,preload:'metadata',src:media('175-'+key+'.mp3')}));
  clips.forEach((clip,i)=>clip.onplay=()=>clips[1-i].pause());
  const voice=button('اسمع القراءتين بالتتابع',()=>{
    clips[0].currentTime=0;
    clips[0].onended=()=>{
      clips[0].onended=null;
      if(!s.api.signal.aborted){clips[1].currentTime=0;clips[1].play().catch(()=>s.say('شغّل النسخة الثانية.'));}
    };
    clips[0].play().catch(()=>s.say('استخدم مشغّل المقطع الأول.'));
  },true);
  s.mount(el('blockquote',{},'«هل كنت تعرف أنّه كان ينتظرك؟»'),
    grid(clips.map((clip,i)=>panel(i?'ندم خافت':'تحقيق بارد',clip,
      line(i?'إيقاع أبطأ، طبقة أخفض وصدى قصير خلف السؤال.':'قراءة أسرع مع بروز الحروف الحادّة وحيّز جاف.'),
      file('نزّل القراءة · MP3',clip.src)))),
    row(voice),note('معاينة بصوت عربي اصطناعي محلي من Piper Kareem. غيّرنا سرعة الإلقاء وطيف الصوت للمقارنة.'));
}

function framing(s) {
  const v=movie(178);
  const crop=el('div',{class:'cr-crop'},v);
  const x=range(50,0,100),y=range(50,0,100);
  const preview=el('div',{class:'cr-guides','aria-hidden':true});
  crop.append(preview);
  const ratios=[[16,9,960,540],[9,16,540,960],[2.39,1,956,400]];
  let selected=ratios[0];
  const redraw=()=>{v.style.objectPosition=x.value+'% '+y.value+'%';};
  x.oninput=y.oninput=redraw;
  const buttons=ratios.map(r=>button(r[0]+':'+r[1],()=>{
    selected=r;crop.style.aspectRatio=r[0]+'/'+r[1];
    crop.style.width=r[0]<r[1]?'min(100%,17rem)':'100%';
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',r===ratios[i]));
    x.disabled=r[0]!==9;y.disabled=r[0]!==2.39;
    redraw();
  }));
  buttons[0].click();
  function png(){
    if(v.readyState<2)return s.say('شغّل الفيديو وأوقفه على الإطار المطلوب.');
    v.pause();
    const canvas=el('canvas',{width:selected[2],height:selected[3]});
    const {width:w,height:h}=canvas;
    const scale=Math.max(w/v.videoWidth,h/v.videoHeight);
    const dw=v.videoWidth*scale,dh=v.videoHeight*scale;
    canvas.getContext('2d').drawImage(v,(w-dw)*x.value/100,(h-dh)*y.value/100,dw,dh);
    s.picture(canvas,'crop-'+w+'x'+h+'.png');
  }
  s.mount(grid(crop,panel('أعد التأطير',row(buttons),
    line('قارن النسخ الثلاث على التريلر نفسه. في الوضع الرأسي تتبّع الباب أفقيًا، وفي النسبة السينمائية قرّب الورقة من الثلث السفلي.'),
    field('موضع القص الأفقي',x),field('موضع القص الرأسي',y),
    row(button('احفظ الإطار بلا خطوط',png,true),button('خطوط الأثلاث',()=>{preview.hidden=!preview.hidden;})))));
}

function guest(s) {
  const question=text('أي تفصيلة تحذفها من الكادر حتى يبقى المشاهد متوترًا؟');
  const name=text('',1,48),tip=text('',3,130);
  const consent=el('input',{type:'checkbox'});
  const canvas=el('canvas',{width:1080,height:1350,role:'img','aria-label':'معاينة بطاقة نصيحة المخرج'});
  const ctx=canvas.getContext('2d');
  function draw(){
    const bg=ctx.createLinearGradient(0,0,1080,1350);bg.addColorStop(0,'#193448');bg.addColorStop(1,'#020914');
    ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1350);
    ctx.strokeStyle='#e7be7e';ctx.lineWidth=2;ctx.strokeRect(48,48,984,1254);
    ctx.textAlign='center';ctx.fillStyle='#f5cd87';ctx.font='46px Georgia';ctx.fillText('R A V E N     /     1 8 0',540,188);
    ctx.font='44px RavenKufi, sans-serif';ctx.fillText('نصيحة مخرج',540,358);
    ctx.fillStyle='#fff7ed';ctx.direction='rtl';ctx.font='bold 57px RavenText, sans-serif';
    const lines=[''];
    for(const word of (tip.value.trim()||'تظهر إجابة ضيفك هنا').split(/\s+/)){
      const trial=(lines.at(-1)+' '+word).trim();
      if(ctx.measureText(trial).width>837&&lines.at(-1))lines.push(word);else lines[lines.length-1]=trial;
    }
    lines.forEach((l,i)=>ctx.fillText(l,540,735+(i-(lines.length-1)/2)*Math.min(93,542/lines.length),845));
    ctx.fillStyle='#9fdaf4';ctx.font='42px RavenKufi, sans-serif';ctx.fillText(name.value.trim()||'اسم المخرج',540,1174,845);
  }
  for(const input of [name,tip])input.oninput=()=>{consent.checked=false;draw();};
  draw();document.fonts.ready.then(draw);
  function make(){
    if(!consent.checked||!tip.value.trim()||!name.value.trim())return s.say('أدخل اسم الضيف وإجابته وأكّد الإذن قبل التصدير.');
    s.picture(canvas,'director.png');
  }
  const invite=()=>s.download(['دعوة من استوديو رايفن',question.value,'نقترح تبادل بطاقة قصيرة تحمل اسمك ورابط عملك بعد موافقتك على النص والتصميم. أرسل نصيحتك في ١٣٠ حرفًا أو أقل وحدّد طريقة نسبتها لك.',s.api.url(180)].join('\n'),'invite.txt');
  s.mount(grid(panel('دعوة للتعاون',field('سؤال واحد',question),button('نزّل نص الدعوة',invite),
    field('اسم المخرج كما اختاره',name),field('إجابته الفعلية',tip),
    el('label',{class:'cr-consent'},consent,'أذن الضيف بعرض هذه الإجابة باسمه.'),
    button('نزّل بطاقة الضيف',make,true),note('لم نتواصل مع أي ضيف. البيانات في هذه الصفحة فقط ولا يتم النشر تلقائيًا.')),canvas));
}

export function workshop(s) {
  const rooms={163:identity,164:lightTest,171:analysis,173:overlay,174:trials,175:readings,176:framing,180:guest};
  rooms[s.id](s);
}

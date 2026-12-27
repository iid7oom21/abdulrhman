import {button, contact, copy, date, download, el, grid, input, label, line, link, live, note, ordinal, panel, paper, publicUrl, read, row, select, stamp, textbox, week, wins, write} from './ui.js';
import {approved} from './moderation.js';

export function memo(){
  const series=[
    ['ظلّ الإطار','أوقف اللقطة قبل أن يتحرّك صاحبها. أين تقع حافة الظل؟','جرّب مقارنة مصدرين للضوء.','#case-5'],
    ['أذن ثانية','اترك الصورة جانبًا لثوانٍ. هل يتكرّر الصوت نفسه؟','اكتب ما سمعته قبل أن تقرأ التفسيرات.','#case-2'],
    ['وعد الصمت','بعض الجمل تغلق باب الاحتمال مبكرًا. أيّ جملة تستطيع حذفها؟','اجعل الوقفة تجيب بدل الحوار.','#case-11'],
    ['اتجاه النظر','راقب ما تتجنّبه العدسة. اكتب السؤال الذي لم يسأله أحد.','انتقل بين موضعين للشهادة نفسها.','#case-6'],
    ['دفتر المطر','سجّل أثرًا تركه آخر عابر. هل تستطيع معرفة وجهته؟','اتبع الطرق قبل أن تُغلق.','#case-18'],
    ['الثانية الأخيرة','إذا تأخّر القطع لحظة واحدة، أي شعور يبقى؟','قارن نهاية الموسيقى مع وقع المفتاح.','#case-13'],
    ['ما غاب','تذكّر غرفة رأيتها مرّة واحدة. ما الذي ملأته ذاكرتك من عندها؟','افحص زوايا المكتب من جديد.','#case-16']
  ];
  const [title,body,reveal,path]=series[ordinal()%series.length];
  const token='MEMO-'+week().replaceAll('-','');
  const channel=select(['البريد','ديسكورد','تلغرام']);
  const heading=['أرشيف منتصف الليل · '+title,body,'أمر الأسبوع في قارئ المذكرة · '+token,
    'https://iid7oom21.github.io/abdulrhman/raven/dispatch/#club-80'].join('\n');
  const share=()=>channel.selectedIndex===1?'**'+title+'**\n'+heading:channel.selectedIndex===2?'#RAVEN\n'+heading:heading;
  const preview=paper(channel.value,share());
  channel.onchange=()=>{preview.firstElementChild.textContent=channel.value;preview.lastElementChild.textContent=share();};
  const field=input({placeholder:'MEMO-…',dir:'ltr'}),feedback=live();
  function run(){
    if (token!=='MEMO-'+week().replaceAll('-','') || field.value.trim().toUpperCase()!==token) {
      feedback.textContent='تحقّق من أمر الجمعة الحالية أو حدّث الصفحة.';return;
    }
    feedback.replaceChildren(reveal,' ',link('فتح الملف',path));
  }
  field.onkeydown=e=>{if(e.key==='Enter')run();};
  return panel('رسالة الجمعة · '+week(),label('نسخة المشاركة',channel),preview,
    row(copy(share,'نسخ الرسالة'),button('تنزيل الرسالة',()=>download('raven-'+token+'.txt',share()))),
    note('ابدأ في المحطة بأمر MEMO. أدخل أمر الرسالة أدناه قبل بداية الجمعة التالية بتوقيت جهازك.'),
    label('قارئ المذكرة',field),row(button('قراءة الإضافة',run),link('المحطة','#terminal')),feedback);
}

export function member(){
  const ids=[...wins()].filter(n=>n<=23).sort((a,b)=>a-b);
  if (!ids.length) return panel('أول أثر',note('أكمل ملفًا تفاعليًا ليظهر رقم قضيتك ولقبك على هذا الجهاز.'),link('ابدأ بالملف 03','#case-3'));
  const name=input({maxlength:28,value:read('member','')});
  const title=ids.length>=12?'أمين الليل':ids.length>=5?'محرّر الأدلة':'راصد التفاصيل';
  const ticket='RVN · '+String(ids.at(-1)).padStart(2,'0')+' / '+String(ids.length).padStart(2,'0');
  const canvas=el('canvas',{width:1080,height:620,'aria-label':'بطاقة عضوية رايفن'});
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  function draw(){
    const paint=ctx.createLinearGradient(0,0,1080,600);
    paint.addColorStop(0,'#0d2236');paint.addColorStop(.66,'#06111c');paint.addColorStop(1,'#304452');
    ctx.fillStyle=paint;ctx.fillRect(0,0,1080,620);
    ctx.strokeStyle='#6d8fa99a';ctx.lineWidth=2;
    for(let i=0;i<22;i++){
      ctx.beginPath();ctx.ellipse(234,300,130,201,i*.14,0,Math.PI*2);ctx.stroke();
    }
    ctx.strokeStyle='#ecc98a';ctx.strokeRect(25,25,1030,570);
    ctx.fillStyle='#edd09d';ctx.textAlign='center';ctx.font='42px Georgia';ctx.fillText('R A V E N',234,318);
    ctx.textAlign='right';ctx.font='bold 33px monospace';ctx.fillText(ticket,980,124);
    ctx.font='74px RavenKufi';ctx.fillStyle='#eaf7ff';ctx.fillText(name.value.trim()||'زائر الأرشيف',980,320,530);
    ctx.font='46px RavenText';ctx.fillText(title,980,416);
    ctx.fillStyle='#edd09d';ctx.font='30px RavenText';ctx.fillText('عدد الملفات المكتملة · '+ids.length,980,526);
  }
  name.oninput=draw;draw();document.fonts.ready.then(draw);
  return panel('عضوية رمزية · '+title,line('رقم الملف الأعلى الذي أنهيته وعدد الملفات المكتملة يكوّنان رقمك الرمزي.'),
    label('اسمك المستعار',name),canvas,
    button('حفظ اللقب وتنزيل البطاقة',()=>{
      write('member',name.value);canvas.toBlob(blob=>{if(blob)download('raven-member.png',blob);},'image/png');
    }),link('متابعة الملفات','#cases'));
}

export function journal(){
  const questions=[
    'هل تثق بتفصيل تذكرته بعد سماع رواية شخص آخر؟',
    'ما الصوت الذي يغيّر ذاكرتك لمكان قديم؟',
    'هل تتذكّر الغرفة أم آخر صورة رأيتها لها؟',
    'أيّهما أكبر أثرًا، غياب شيء مألوف أم ظهور غرض غريب؟',
    'ما السؤال الذي ستطرحه على شاهد نسي وجهًا وتذكّر رائحة؟',
    'كيف تعرف أن صمت الشاهد نسيان؟',
    'هل يتبدّل تفسيرك لذكرى إذا تغيّر ترتيب روايتها؟',
    'أيّ جزء من حلم قديم تصدّقه إلى اليوم؟'
  ];
  const moment=week(),question=questions[ordinal()%questions.length];
  let rows=read('friday',[]);
  const field=textbox('إجابتي لهذه الجمعة');
  field.value=rows.find(r=>r.moment===moment)?.answer||'';
  const archive=el('div',{class:'rclub-stack'}),feedback=live();
  const entry=r=>r.moment+' · '+r.question+'\n'+r.answer;
  function render(){
    archive.replaceChildren(...rows.map(r=>el('article',{class:'rclub-paper'},stamp(r.moment),line(r.question),line(r.answer),
      button('حذف من السجل',()=>{rows=rows.filter(x=>x!==r);if(r.moment===moment)field.value='';write('friday',rows);render();}))));
  }
  render();
  return panel('سؤال الجمعة · '+moment,line(question),label('دفتر شخصي',field),
    row(button('حفظ إجابتي',()=>{
      if(!field.value.trim()){feedback.textContent='اكتب إجابة أولًا.';return;}
      rows=[{moment,question,answer:field.value.trim()},...rows.filter(r=>r.moment!==moment)];
      write('friday',rows);render();feedback.textContent='حُفظت إجابتك في سجل الجمعة.';
    }),copy(()=>question,'نسخ سؤال النقاش')),feedback,archive,
    button('تنزيل السجل',()=>download('raven-journal.txt',rows.map(entry).join('\n\n'))));
}

export function annual(){
  const year=new Date().getFullYear();
  const field=textbox('اكتب جملة افتتاحية للحضور',240);
  field.value=read('annual-'+year,'إلى من تركوا أثرًا في الأرشيف، نفتح دفترًا جديدًا ونحمل معنا هذه اللحظات.');
  const result=live();
  const draft=()=>{
    const items=approved(97);
    if(!items.length){result.textContent='اعتمد لحظة واحدة على الأقل من مكتب التنسيق.';return '';}
    write('annual-'+year,field.value);
    const text=['دفتر رايفن · '+year,field.value,...items.map(r=>r.values.join('\n')+'\n— '+r.name)].join('\n\n');
    result.textContent=text;
    return text;
  };
  return panel('افتتاحية الموسم · '+year,label('التقديم',field),row(button('تجميع اللحظات المعتمدة',draft),
    button('تنزيل الرسالة',()=>{const text=draft();if(text)download('raven-'+year+'.txt',text);})),result);
}

function bonus(){
  const board=el('div',{class:'rclub-stack'});
  const rounds=[
    ['انقطعت الكهرباء عند 03:17. توقفت الساعة التي تعمل بالتيار. يقول شاهد إنه عرف وقت عودتك عند 03:20 من تلك الساعة. ما الذي تختبره؟',
      ['عمر الشاهد','هل للساعة بطارية احتياطية؟','عدد مقاعد القاعة'],1,'ابحث عمّا يفسّر استمرار الساعة.'],
    ['الساعة بلا بطارية. في التسجيل دقّ جرس المصعد بعد عودة الضوء وقبل أن يفتح الباب. ما أول حدث بعد عودة التيار؟',
      ['رنين المصعد','فتح الباب','توقّف الساعة'],0,'ركّز على ترتيب الأصوات.'],
    ['شخصان سمعا الجرس ولم يريا الباب. أيّ عبارة تصلح في التقرير؟',
      ['دخل شخصان','كانت العودة عند 03:20 يقينًا','سُمع الجرس قبل انفتاح الباب'],2,'اكتب ما يثبته التسجيل وحده.']
  ];
  let step=0;
  function draw(){
    if (step===rounds.length) {
      write('vault-solved',true);
      board.replaceChildren(paper('اكتمل محضر القبو','حسمت الترتيب من التسجيل وتركت وقت العودة بلا تخمين.'),
        button('إعادة التحقيق',()=>{step=0;draw();}));return;
    }
    const [question,options,correct,hint]=rounds[step],signal=live();
    board.replaceChildren(stamp('شريط المصعد · '+(step+1)+' / 3'),line(question),...options.map((label,i)=>button(label,()=>{
      if(i!==correct){signal.textContent=hint;return;}
      step++;draw();
    })),signal);
  }
  draw();return board;
}
export function vault(){
  const current=read('vault-goal',null);
  const count=input({type:'number',min:1,max:100000000,placeholder:'أدخل هدف الحملة'});
  const mode=select(['مشاهدات موثّقة','مشاركات موثّقة على المنصة','مساهمات معتمدة في النادي']);
  const body=el('div',{class:'rclub-stack'}),signal=live();
  const reset=button('بدء حملة أخرى',()=>{if(confirm('إزالة هدف الحملة ودليلها وإغلاق القبو لهذا الجهاز؟')){write('vault-goal',null);setup();}});
  function setup(){
    signal.textContent='';
    body.replaceChildren(label('نوع الهدف',mode),label('العدد المطلوب',count),
      button('تثبيت هدف الحملة',()=>{
        if(!count.value||!count.validity.valid){signal.textContent='أدخل عددًا صحيحًا موجبًا.';return;}
        show({type:mode.selectedIndex,target:Number(count.value)});
      }));
  }
  function show(campaign){
    const accepted = [77,78,79,82,86,87,88,93,95,96,97,98].flatMap(approved);
    // Predictions can also be shortlisted as theories. Count each original only once.
    const unique = new Set(accepted.map(r=>JSON.stringify([r.created,r.name,r.values])));
    const total=campaign.type===2?unique.size:campaign.evidence?.total||0;
    if(total>=campaign.target) campaign.open=true;
    write('vault-goal',campaign);
    body.replaceChildren(stamp(mode.options[campaign.type].text+' · '+total+' / '+campaign.target),
      el('progress',{max:campaign.target,value:Math.min(total,campaign.target),'aria-label':'نسبة الإنجاز'}));
    signal.textContent='';
    if(campaign.evidence) body.append(note('مصدر المراجعة · '+campaign.evidence.url+' · '+date(campaign.evidence.at)));
    if(campaign.open){body.append(bonus(),reset);return;}
    if(campaign.type===2){
      body.append(link('مراجعة مشاركات النادي','#community'),button('تحديث الحصيلة',()=>show(campaign)),reset);
      return;
    }
    const actual=input({type:'number',min:0,max:100000000}),url=input({type:'url',dir:'ltr',maxlength:400});
    const verified=el('input',{type:'checkbox'});
    body.append(label(campaign.type===0?'عدد المشاهدات الظاهر في المصدر':'عدد المشاركات في المصدر',actual),label('رابط المنشور العام',url),
      label('راجعت المصدر بنفسي',verified),row(button('تسجيل الدليل',()=>{
        if(!actual.value || !actual.validity.valid || !publicUrl(url.value) || !verified.checked) {
          signal.textContent='تحتاج إلى العدد ورابط https وتأكيد مراجعة الدليل.';return;
        }
        campaign.evidence={total:Number(actual.value),url:url.value,at:Date.now()};show(campaign);
      }),reset));
  }
  if(current) show(current); else setup();
  return panel('قبو شريط المصعد',note('يعتمد التحدّي على مشاركات اعتمدتها هنا أو عدد راجعته يدويًا في مصدر عام. لا نقرأ إحصاءات المنصات. يفتح القبو محليًا فقط.'),body,signal);
}

export function pitch(){
  const role=select(['تلحين','تصميم','كتابة حوار']),alias=input({maxlength:50});
  const proposal=textbox('ما الذي تريد صنعه؟'),portfolio=input({type:'url',dir:'ltr',placeholder:'https://…',maxlength:350});
  const preview=el('div',{class:'rclub-stack'}),status=live();
  const form=el('form',{class:'rclub-stack'},grid(label('مجال التعاون',role),label('اسمك أو لقبك',alias)),
    label('الفكرة',proposal),label('رابط أعمال اختياري',portfolio),
    row(el('button',{type:'submit',class:'rclub-primary'},'معاينة الرسالة'),
      button('مسح النموذج',()=>{form.reset();preview.replaceChildren();status.textContent='';})),status);
  form.oninput=()=>{preview.replaceChildren();};
  form.onsubmit=event=>{
    event.preventDefault();
    if(!alias.value.trim()||!proposal.value.trim()||portfolio.value&&!publicUrl(portfolio.value)){
      status.textContent='أكمل الاسم والفكرة وتأكد من رابط الأعمال.';return;
    }
    status.textContent='';
    const text=['عرض تعاون مع رايفن · '+role.value,alias.value,proposal.value,portfolio.value].filter(Boolean).join('\n');
    preview.replaceChildren(paper('للمراجعة قبل الإرسال',text),row(copy(()=>text),button('تنزيل العرض',()=>download('raven-pitch.txt',text)),contact()));
  };
  return panel('مسودة خاصة',note('لا تُحفظ هذه المسودة في سجل النادي. انسخها بعد مراجعتها ثم ألصقها بنفسك في محادثة رايفن.'),form,preview);
}

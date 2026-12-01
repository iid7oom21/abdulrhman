import {mount,element as el,action,link} from '../night-shell.js';
import {download} from '../night-store.js';
import {course,newStarPath,validStarPath,intervals,lights,reserve} from './rules.js';
import {drawStars} from './art.js';

const id='ink-stars',type='star-path';
const title=['قوس نجوم من صنع يدك','A Constellation in Your Hands'];
const compass={
  NW:['↖','شمال غرب','Northwest'], N:['↑','شمال','North'], NE:['↗','شمال شرق','Northeast'],
  W:['←','غرب','West'], E:['→','شرق','East'],
  SW:['↙','جنوب غرب','Southwest'], S:['↓','جنوب','South'], SE:['↘','جنوب شرق','Southeast']
};
const keys={ArrowUp:'N',ArrowLeft:'W',ArrowRight:'E',ArrowDown:'S','7':'NW','8':'N','9':'NE','4':'W','6':'E','1':'SW','2':'S','3':'SE'};
let plan,heading='NE',mode='idle',shown=null,elapsed=0,savedId='',message='',repair=false;
let detached=new URL(location.href).searchParams.has('piece');
let stagedCopy=null,readingFile=false,importSequence=0,updatePreview=null,filesOpen=false;
let draftTemporary=false;

mount({id,title,intro:['وجّه نجمة فوق المرفأ وارسم طريقًا يمسّ الأضواء الأربعة قبل نفاد الوهج.',
  'Steer a star above the harbour. Make a path through all four lights before its glow runs out.'],render(ui){
  const {t,root}=ui;
  if(!plan){
    const issue=e=>{if(e.detail.reason==='read')repair=true;};
    window.addEventListener('night:storage',issue);
    const data=detached?ui.editData:ui.load();
    window.removeEventListener('night:storage',issue);
    if(validStarPath(data)){
      plan=structuredClone(data);heading=plan.moves.at(-1)||'NE';
      if(detached)savedId=new URL(location.href).searchParams.get('piece');
    }
    else{plan=newStarPath();if(data||detached){message='invalid';repair=!detached;}}
  }
  const number=new Intl.NumberFormat(ui.lang==='ar'?'ar-u-nu-arab':'en');
  const n=value=>number.format(value);
  const coord=p=>t('عمود '+n(p.x+1)+'، صف '+n(p.y+1),'column '+n(p.x+1)+', row '+n(p.y+1));
  const wrap=el('section',null,'star-work'),figure=el('figure',null,'star-view');
  const canvas=el('canvas');canvas.width=960;canvas.height=540;canvas.setAttribute('role','img');
  const caption=el('figcaption');figure.append(canvas,caption);
  const controls=el('div',null,'star-controls'),pad=el('div',null,'star-compass'),hud=el('div');
  pad.setAttribute('role','group');pad.setAttribute('aria-label',t('اتجاه النجمة','Star heading'));
  const readout=el('p',null,'star-ledger'),commands=el('div',null,'star-tools');
  const live=el('p',null,'star-result');live.tabIndex=-1;live.setAttribute('role','status');
  live.dataset.starsResult='';
  function button(key,words,fn,cls){const b=action(t(...words),fn,cls);b.dataset.stars=key;return b;}
  const padButtons={};
  function steer(next){if(shown!==null||course(plan.moves).current.status!=='open')return;heading=next;refresh();}
  for(const direction of ['NW','N','NE','W','centre','E','SW','S','SE']){
    if(direction==='centre'){const mark=el('span','✧','star-origin');mark.setAttribute('aria-hidden','true');pad.append(mark);continue;}
    const [,ar,en]=compass[direction],b=action('',()=>steer(direction));b.dataset.starsHeading=direction;
    const tip=el('span',null,'star-arrow');tip.setAttribute('aria-hidden','true');b.append(tip);
    b.title=t(ar,en);b.setAttribute('aria-label',t(ar,en));padButtons[direction]=b;pad.append(b);
  }
  const step=button('step',['تقدّم خطوة','Fly one step'],()=>{stop();shown=null;advance();},'star-primary');
  const sail=button('sail',['طيران متواصل','Fly continuously'],()=>{
    if(mode==='flight'){stop();refresh();return;}
    shown=null;start('flight');
  });
  const undo=button('undo',['تراجع عن خطوة','Undo a step'],()=>{
    stop();shown=null;if(!plan.moves.length)return;
    plan={...plan,moves:plan.moves.slice(0,-1)};heading=plan.moves.at(-1)||'NE';changed();refresh();
    if(undo.disabled)step.focus();
  });
  commands.append(step,sail,undo);
  const prefs=el('label',null,'star-pace'),pace=el('select');pace.dataset.stars='pace';
  for(const [value,ar,en] of [['slow','تدريب بطيء','Slow practice'],['normal','متوسط','Steady'],['quick','سريع','Brisk']]){
    const opt=el('option',t(ar,en));opt.value=value;pace.append(opt);
  }
  pace.value=plan.pace;pace.onchange=()=>{plan={...plan,pace:pace.value};elapsed=0;lastStamp=null;changed();refresh();};
  prefs.append(el('span',t('سرعة الطيران المتواصل','Continuous flight speed')),pace);
  hud.append(readout,commands,prefs);controls.append(pad,hud);
  const record=el('div',null,'star-record'),map=el('details'),mapTitle=el('summary',t('خريطة مكتوبة وطريقة القيادة','Text map and steering'));
  const guide=el('p',t('اختر الاتجاه ثم تقدّم خطوة، أو ابدأ الطيران المتواصل ووجّه النجمة أثناء سيرها. الخطوة المستقيمة تستهلك وحدة، والقطرية وحدتين. تغيير الاتجاه يكلّف وحدة إضافية. بلوغ حافة المخطط يوقف الرحلة.',
    'Choose a heading and take a step, or start continuous flight and steer as you fly. A straight step costs one glow unit, a diagonal two. Turning costs one extra. Trying to leave the chart ends this run.'),'star-help');
  const keyboard=el('p',t('داخل أزرار البوصلة: الأسهم للجهات الأربع، وأرقام لوحة الأرقام للاتجاهات الثمانية، والمسافة لتقدّم خطوة. الصف الأول في الشمال.',
    'On the compass, use arrow keys for cardinal headings, the number pad for all eight, and Space to take a step. Row one is north.'),'star-help');
  const list=el('ol',null,'star-map');map.append(mapTitle,guide,keyboard,list);
  const playback=el('div',null,'star-tools');
  const replay=button('replay',['أعد مشاهدة مساري','Replay my path'],()=>{
    if(mode==='replay'){stop();refresh();return;}
    if(shown===null||shown>=plan.moves.length)shown=0;
    start('replay');
  });
  const edit=button('edit',['عد إلى القيادة','Back to steering'],()=>{stop();shown=null;refresh();(step.disabled?undo:step).focus();});
  playback.append(replay,edit);
  const seekLabel=el('label',null,'star-seek'),seek=el('input'),seekValue=el('output');
  seek.type='range';seek.min='0';seek.step='1';seek.dataset.stars='seek';
  seekLabel.append(el('span',t('راجع خطواتي','Review my steps')),seek,seekValue);
  seek.oninput=()=>{stop();shown=Number(seek.value);refresh();};
  const files=el('details'),fileSummary=el('summary',t('احفظ الكوكبة أو افتح نسخة','Keep your constellation or open a copy'));
  const label=el('label',null,'star-name'),name=el('input');name.type='text';name.maxLength=60;name.dir='auto';name.value=plan.name;name.dataset.stars='name';
  label.append(el('span',t('اسم كوكبتي','My constellation’s name')),name);
  const piece=()=>({activity:id,type,title:plan.name.trim()||t(...title),data:structuredClone(plan)});
  function setName(){if(plan.name!==name.value){plan={...plan,name:name.value};changed();}}
  name.oninput=()=>{setName();refresh();};
  function frame(width){
    const image=el('canvas');image.width=width;image.height=width*9/16;
    return drawStars(image,course(plan.moves),heading,false)?image:null;
  }
  const save=button('save',['احفظ في دفتر أعمالي','Save to my portfolio'],()=>{
    setName();
    const image=frame(256);
    const item=ui.savePiece({...piece(),thumbnail:image?.toDataURL('image/webp',.72)});
    if(item)savedId=item.id;message=item?'saved':'temporary';refresh();
  });
  const png=button('png',['نزّل صورة PNG','Download PNG'],()=>{
    const image=frame(960);
    if(!image){message='no-image';refresh();return;}
    image.toBlob(blob=>{if(!alive)return;if(blob)download('raven-stars.png',blob,'image/png');else{message='no-image';refresh();}},'image/png');
  });
  const json=button('json',['نزّل مسار JSON','Download path JSON'],async()=>{
    try{setName();const current=piece(),{portableWork}=await import('../work-file.js');if(!alive)return;
      const packet=portableWork(current);if(!packet)throw Error('format');download('raven-stars.json',packet);
    }catch{if(alive){message='invalid';refresh();}}
  });
  const importer=el('label',null,'star-import-box'),file=el('input');file.type='file';file.accept='.json,application/json';file.dataset.stars='import';
  importer.append(el('span',t('افتح مسارًا من جهازك','Open a path from your device')),file);
  const preview=el('section',null,'star-import-preview');preview.dataset.stars='import-preview';
  const previewTitle=el('h3',t('معاينة المسار المستورد','Imported path preview'));previewTitle.tabIndex=-1;
  const summary=el('p');summary.setAttribute('role','status');
  const previewGuide=el('p',t('تطبيق المسار يفتح نسخة مستقلة هنا. تقدر تكمل مسارك الحالي إذا ألغيت.',
    'Apply opens a separate copy here. Cancel to keep working on your current path.'));
  const copyNote=el('p');copyNote.dataset.stars='copy-note';
  function updateCopyNote(){
    copyNote.hidden=!detached&&!draftTemporary;
    copyNote.textContent=detached?t('تعدّل نسخة مؤقتة. احفظها كقطعة جديدة في الدفتر أو نزّل ملفها قبل مغادرة الصفحة.',
      'You are editing a temporary copy. Save a new portfolio piece or download its file before leaving.'):
      draftTemporary?t('تعذّر حفظ المسودة على الجهاز. تعديلاتك متاحة هنا ويمكنك تنزيلها.',
        'The draft could not be saved on this device. Your edits are still here and can be downloaded.'):'';
  }
  const apply=button('import-apply',['طبّق المسار','Apply path'],()=>{
    if(!stagedCopy||readingFile)return;
    stop();clearNotice();detached=true;draftTemporary=false;shown=null;plan=stagedCopy.data;stagedCopy=null;
    heading=plan.moves.at(-1)||'NE';name.value=plan.name;pace.value=plan.pace;message='opened';
    drawPreview();refresh();fileSummary.focus();
  },'star-primary');
  const cancel=button('import-cancel',['ألغِ الاستيراد','Cancel import'],()=>{
    importSequence++;readingFile=false;stagedCopy=null;message='';drawPreview();refresh();file.focus();
  });
  const previewActions=el('div',null,'star-file-tools');previewActions.append(apply,cancel);
  preview.append(previewTitle,summary,previewGuide,previewActions);
  function drawPreview(focus=false){
    preview.hidden=!readingFile&&!stagedCopy;apply.disabled=readingFile||!stagedCopy;
    previewGuide.hidden=!stagedCopy;
    if(readingFile)summary.textContent=t('تُقرأ بيانات الملف…','Reading the file…');
    else if(stagedCopy){
      const copy=stagedCopy.data,last=course(copy.moves).current;
      const words=new Map([['slow',t('تدريب بطيء','Slow practice')],['normal',t('متوسط','Steady')],['quick',t('سريع','Brisk')]]);
      const previous=message==='invalid'?t('تعذّرت قراءة آخر ملف اخترته. هذه معاينة الملف السابق. ',
        'The last file could not be read. This preview is from the previous file. '):'';
      summary.textContent=previous+[copy.name.trim()||stagedCopy.title,t('عدد الخطوات ','Steps ')+n(copy.moves.length),
        t('الأضواء ','Lights ')+n(last.hits)+' / '+n(lights.length),t('الوهج المتبقي ','Glow left ')+n(last.fuel),
        words.get(copy.pace)].join(' · ');
    }
    if(!preview.hidden)files.open=true;
    if(focus&&!preview.hidden)previewTitle.focus();
  }
  file.onchange=async()=>{
    const f=file.files?.[0];if(!f)return;
    const token=++importSequence;file.value='';readingFile=true;message='';stop();drawPreview();refresh();
    try{
      const {readWork,MAX_FILE_BYTES}=await import('../work-file.js');if(f.size>MAX_FILE_BYTES)throw Error('size');
      const copy=readWork(await f.text());if(copy.activity!==id||!validStarPath(copy.data))throw Error('format');
      if(token!==importSequence)return;
      stagedCopy=copy;
    }catch{if(token===importSequence)message='invalid';}
    if(token===importSequence){readingFile=false;updatePreview?.(true);}
  };
  const fileActions=el('div',null,'star-file-tools');fileActions.append(save,png,json);
  files.open=filesOpen;files.append(fileSummary,copyNote,label,fileActions,importer,preview);
  const reset=button('restart',['ابدأ من الرصيف من جديد','Start again from the quay'],()=>{
    stop();importSequence++;readingFile=false;stagedCopy=null;drawPreview();shown=null;plan={...newStarPath(),pace:plan.pace,name:plan.name};heading='NE';changed();refresh();step.focus();
  });
  const figureLink=link('',ui.url('ink-star-figure.html'),'star-foot');
  const figureHelp=el('p',t('احفظ هذا المسار لتحويله إلى شخصية، أو نزّل ملفه وافتحه في ورشة الشخصيات.',
    'Save this path to turn it into a figure, or download it and open the file in the figure workshop.'),'star-help');
  record.append(live,playback,seekLabel,map,files,reset,figureHelp,figureLink,link(t('العودة إلى ليالي الحبر','Back to Ink Nights'),ui.url('ink-studio.html'),'star-foot'));
  wrap.append(figure,controls,record);root.append(wrap);
  let alive=true,raf=0,lastStamp=null;
  function clearNotice(){if(savedId)ui.clearSavedNotice(savedId);savedId='';}
  function changed(){clearNotice();message='';
    if(!detached){
      const stored=repair?ui.replaceDraft(plan):ui.save(plan);
      draftTemporary=!stored;if(repair&&stored)repair=false;
    }
  }
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;mode='idle';elapsed=0;lastStamp=null;}
  function advance(){
    const prior=course(plan.moves).current;if(prior.status!=='open')return;
    plan={...plan,moves:[...plan.moves,heading]};changed();
    const now=course(plan.moves).current;
    if(now.status!=='open'){stop();if(now.status==='complete')ui.recordEvent({ar:'رسم اللاعب مسارًا أضاء نوافذ السماء الأربع.',en:'The player flew a path through all four sky lights.',data:{kind:type,steps:plan.moves.length,fuel:now.fuel}});}
    refresh();
    if(now.status!=='open')live.focus({preventScroll:true});
  }
  function tick(stamp){
    raf=0;if(!alive||mode==='idle'||document.hidden)return;
    if(lastStamp!==null)elapsed+=Math.max(0,stamp-lastStamp);
    lastStamp=stamp;
    const interval=mode==='flight'?intervals[plan.pace]:500;
    while(elapsed>=interval&&mode!=='idle'){
      elapsed-=interval;
      if(mode==='flight')advance();
      else{shown++;if(shown>=plan.moves.length){shown=plan.moves.length;stop();}refresh();}
    }
    if(mode!=='idle')raf=requestAnimationFrame(tick);
  }
  function start(next){stop();mode=next;lastStamp=performance.now();raf=requestAnimationFrame(tick);refresh();}
  function onHidden(){if(document.hidden){stop();refresh();}}
  function onLeave(){stop();}
  document.addEventListener('visibilitychange',onHidden);window.addEventListener('pagehide',onLeave);
  pad.onkeydown=e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(keys[e.key]){e.preventDefault();steer(keys[e.key]);padButtons[keys[e.key]].focus();}
    else if(e.key===' '&&shown===null){e.preventDefault();if(!e.repeat){stop();advance();}}
  };
  function refresh(){
    const run=course(shown===null?plan.moves:plan.moves.slice(0,shown)),frame=run.current;
    const count=plan.moves.length,final=course(plan.moves).current,word=t(compass[heading][1],compass[heading][2]);
    const figureUrl=new URL(ui.url('ink-star-figure.html'));
    const hasFigureSource=count>0 && (savedId || (!detached && !draftTemporary));
    if(count>0 && savedId)figureUrl.searchParams.set('sourcePiece',savedId);
    else if(hasFigureSource)figureUrl.searchParams.set('sourceDraft','1');
    figureLink.href=figureUrl.href;
    figureLink.textContent=hasFigureSource ? t('حوّل الكوكبة إلى شخصية','Turn constellation into a figure')
      : t('افتح ورشة الشخصيات','Open the figure workshop');
    figureHelp.hidden=!count || Boolean(hasFigureSource);
    const position=coord(frame);
    wrap.dataset.starsState=final.status;
    wrap.dataset.starsHits=String(frame.hits);wrap.dataset.starsFuel=String(frame.fuel);wrap.dataset.starsShown=String(shown??count);
    const painted=drawStars(canvas,run,heading,shown===null);
    const address=t('موقع النجمة: ','Star position: ')+position;
    caption.textContent=(painted?'':t('عرض نصي. ','Text view. '))+address+' · '+t('الأضواء ','Lights ')+n(frame.hits)+' / '+n(lights.length);
    canvas.setAttribute('aria-label',address);
    readout.textContent=t('الوهج ','Glow ')+n(frame.fuel)+' / '+n(reserve)+' · '+t('الاتجاه ','Heading ')+word;
    for(const [d,b] of Object.entries(padButtons)){b.setAttribute('aria-pressed',String(d===heading));b.disabled=shown!==null||final.status!=='open';}
    step.disabled=shown!==null||final.status!=='open'||mode==='flight';sail.disabled=shown!==null||final.status!=='open';
    sail.textContent=mode==='flight'?t('أوقف الطيران','Pause flight'):t('طيران متواصل','Fly continuously');
    undo.disabled=!count;replay.disabled=!count;
    replay.textContent=mode==='replay'?t('أوقف الإعادة','Pause replay'):t('أعد مشاهدة مساري','Replay my path');
    edit.hidden=shown===null;seekLabel.hidden=!count;seek.max=String(count);seek.value=String(shown??count);
    seekValue.value=n(shown??count)+' / '+n(count);
    save.disabled=!count;png.disabled=!count||!painted;json.disabled=!count&&!plan.name.trim();updateCopyNote();
    const outcome={
      complete:t('أضأت الأضواء الأربعة. عدد خطواتك '+n(count)+'، وبقي من الوهج '+n(final.fuel)+'.','You lit all four lights in '+n(count)+' steps with '+n(final.fuel)+' glow left.'),
      edge:t('قادتك الخطوة الأخيرة خارج الخريطة. توقف مسارك عند '+coord(final)+'.','Your last heading led off the chart. Your path stopped at '+coord(final)+'.'),
      empty:t('نفد الوهج بعد إضاءة '+n(final.hits)+' من أصل أربعة. تراجع وجرّب مسارًا أقل كلفة.','Your glow ran out after lighting '+n(final.hits)+' of four lights. Undo a step and try a cheaper path.'),
      open:''
    };
    const notices={opened:t('فُتح المسار. تراجع عن خطوة لتغيّر نهايته.','Path opened. Undo a step to change its ending.'),
      saved:t('حُفظت الكوكبة. يمكنك فتحها من دفتر أعمالك.','Constellation saved. You can reopen it from your portfolio.'),
      temporary:t('تعذّر تأكيد الحفظ. نزّل نسخة من المسار.','Saving could not be confirmed. Download a copy of your path.'),
      invalid:t('تعذّرت قراءة المسار. يمكنك متابعة رحلتك الحالية.','This path could not be read. You can continue your current flight.'),
      'no-image':t('تعذّر إنشاء الصورة. يمكنك تنزيل مسار JSON.','The picture could not be created. You can download the path JSON.')};
    const result=notices[message]||outcome[final.status];
    if(live.textContent!==result)live.textContent=result;
    live.hidden=!result;
    list.replaceChildren(...lights.map((p,i)=>el('li',coord(p)+' · '+(run.touched.includes(i)?t('مضاء','Lit'):t('بانتظارك','Unlit')))));
  }
  updatePreview=focus=>{drawPreview(focus);refresh();};drawPreview();refresh();if(mode!=='idle'){lastStamp=performance.now();raf=requestAnimationFrame(tick);}
  return ()=>{alive=false;updatePreview=null;filesOpen=files.open;if(raf)cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',onHidden);window.removeEventListener('pagehide',onLeave);};
}});

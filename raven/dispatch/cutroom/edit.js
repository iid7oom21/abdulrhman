import {el,line,note,row,grid,panel,button,field,media,file,clipFile,clock} from './ui.js';

const shots=['المكتبة','من خلف الكتف','الهاتف'];
const takeTime=n=>'00:00:'+String(n).padStart(2,'0')+':00';
function editList(order){
  const records=order.map((shot,i)=>{
    const points=[shot,shot+1,i,i+1].map(n=>takeTime(n*5));
    return ['00'+(i+1)+'  ARCHIVE  V     C        '+points.join(' '),'* FROM CLIP NAME: RAVEN-178.mp4'].join('\r\n');
  });
  return ['TITLE: RAVEN CUT','FCM: NON-DROP FRAME','',...records].join('\r\n');
}

export function editDesk(s) {
  const cowork=s.id===172;
  const canvas=el('canvas',{width:960,height:540,role:'img','aria-label':'شاشة معاينة المونتاج'});
  const g=canvas.getContext('2d');
  const v=el('video',{preload:'auto',playsinline:true,hidden:true});
  v.muted=true;
  const track=el('audio',{preload:'metadata',loop:true,controls:true,hidden:!cowork});
  if(cowork)track.src=media('172.mp3');
  const order=[0,1,2];
  const strip=el('div',{class:'cr-sequence'});
  const status=el('output',{dir:'ltr'},'00:00 / 00:15');
  const volume=el('input',{type:'range',min:0,max:100,value:45});
  let context,bus,frame,recorder,busy=false,musicReady=false,session=0;
  const supported=window.MediaRecorder&&canvas.captureStream&&window.AudioContext;
  const saveTo=el('div',{class:'cr-row'});
  const play=button('عاين المونتاج',()=>run(false),true);
  const record=button('سجّل نسخة محلية',()=>run(true));
  const cancel=button('إيقاف',()=>stop(false));
  function controls(){
    play.disabled=busy||v.readyState<2;
    record.disabled=play.disabled||!supported||(!cowork&&!track.src);
    volume.disabled=!track.src;cancel.disabled=!busy;
    strip.querySelectorAll('button').forEach(b=>b.disabled=busy);
  }
  function paint(){if(v.readyState>=2)g.drawImage(v,0,0,960,540);}
  function sequence() {
    strip.replaceChildren();
    order.forEach((shot,i)=>{
      const swap=button('بدّل مع التالية',()=>{
        const j=(i+1)%3;
        [order[i],order[j]]=[order[j],order[i]];
        sequence();v.currentTime=order[0]*5;
      });
      strip.append(el('div',{},el('bdi',{},clock(i*5)),line(shots[shot]),cowork&&swap));
    });
  }
  sequence();controls();
  v.onloadeddata=()=>{v.currentTime=order[0]*5;paint();controls();};
  v.onseeked=()=>{paint();controls();};
  // A local blob keeps cuts seekable even on basic static servers without Range responses.
  fetch(media('178.mp4'),{signal:s.api.signal}).then(res=>{
    if(!res.ok)throw Error();
    return res.blob();
  }).then(blob=>{if(!s.api.signal.aborted)v.src=s.local(blob);})
    .catch(()=>{if(!s.api.signal.aborted)s.say('تعذّر فتح الأصل. استخدم رابط التنزيل.');});
  function stop(finished) {
    session++;
    cancelAnimationFrame(frame);v.pause();track.pause();
    if(recorder){
      recorder.keep=finished;
      if(recorder.state!=='inactive')recorder.stop();
      recorder=null;
    }
    busy=false;controls();s.api.hold(false);
    if(finished){s.done();s.say('اكتمل العرض.');}
    else if(!s.api.signal.aborted)s.say('توقفت المعاينة.');
  }
  function capture(){
    const stream=canvas.captureStream(24);
    bus.stream.getAudioTracks().forEach(t=>stream.addTrack(t.clone()));
    const mime=['video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(type=>MediaRecorder.isTypeSupported(type));
    const rec=new MediaRecorder(stream,mime?{mimeType:mime}:{});
    recorder=rec;
    const chunks=[];
    rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    rec.onstop=()=>{
      stream.getTracks().forEach(t=>t.stop());
      if(!rec.keep||!chunks.length||s.api.signal.aborted)return;
      const ext=rec.mimeType.includes('mp4')?'mp4':'webm';
      const data=new Blob(chunks,{type:rec.mimeType});
      saveTo.replaceChildren(file('نزّل النسخة المسجّلة',s.local(data),'RAVEN-mix-'+s.id+'.'+ext));
    };
    rec.onerror=()=>{stop(false);s.say('تعذّر التسجيل. ما زال التريلر متاحًا للتنزيل.');};
    rec.start();
  }
  async function run(exporting) {
    if(busy)return;
    const token=++session;
    busy=true;controls();
    s.say(exporting?'يجري تسجيل ١٥ ثانية. أبقِ الصفحة ظاهرة.':'جارٍ عرض الترتيب الحالي.');
    try{
      track.pause();
      if(track.src) {
        track.currentTime=0;
        if(exporting&&!context){
          context=new AudioContext();
          const node=context.createMediaElementSource(track);
          bus=context.createMediaStreamDestination();
          node.connect(bus);node.connect(context.destination);
        }
        if(context)await context.resume();
        if(token!==session)return;
        await track.play();
        if(token!==session){track.pause();return;}
        musicReady=true;
        s.api.hold(true);
      }
      let slot=0;
      v.currentTime=order[0]*5;
      await v.play();
      if(token!==session)return;
      paint();if(exporting)capture();
      function tick(){
        if(token!==session)return;
        const position=v.currentTime-order[slot]*5;
        if(v.ended||position>=5){
          if(++slot===3){status.textContent='00:15 / 00:15';stop(true);return;}
          v.currentTime=order[slot]*5;
          v.play().catch(()=>{if(token===session)stop(false);});
        }else if(!v.seeking){
          paint();status.textContent=clock(5*slot+Math.max(position,0))+' / 00:15';
          strip.querySelectorAll('div').forEach((item,i)=>item.classList.toggle('cr-now',slot===i));
        }
        frame=requestAnimationFrame(tick);
      }
      tick();
    }catch{
      if(token!==session)return;
      stop(false);s.say('لم تكتمل المعاينة. تأكّد من صيغة الملف وصلاحية التشغيل في متصفحك.');
    }
  }
  volume.oninput=()=>{track.volume=Number(volume.value)/100;};
  volume.oninput();
  track.onpause=()=>{if(musicReady)s.api.hold(false);};
  const side=cowork?panel('جلسة مونتاج • ٢٥ دقيقة',
    line('بدّل مواقع اللقطات ثم عاين ١٥ ثانية من العمل. أضف موسيقى المكتب واحتفظ بنسخة أو نزّل قائمة القطع لمحرّر يدعم EDL بمعدل ٢٤ إطارًا.'),
    field('سؤال مقترح للدردشة',el('textarea',{rows:2},'نبدأ بالمكان أم بالهاتف؟ اكتبوا اللقطة التي تشدّكم أولًا.')),
    note('غرفة تدريب محلية. افتح برنامج البث بنفسك إن رغبت في عرضها. لا تتصل هذه الصفحة بمنصة بث أو دردشة.'),
    row(file('ورقة تشغيل الجلسة','./cutroom/kit/cowork.txt'),file('موسيقى الجلسة',media('172.mp3')),
      button('نزّل EDL',()=>s.download(editList(order),'timeline.edl')))):
    panel('دعوة للتريلر الصامت',
      line('خمس عشرة ثانية بلا حوار. أضف صوتًا تملكه واحتفظ بالتتابع الأصلي. جرّب لحظة سكون قبل ظهور الهاتف.'),
      s.upload('أضف ملفًا صوتيًا من جهازك','audio/*',url=>{
        if(busy)stop(false);
        track.src=url;track.hidden=false;controls();
      }),note('يبدأ الصوت من أوّل الملف ويتكرّر إذا كان أقصر من الفيديو. احفظ النتيجة محليًا. لا توجد مشاركات عامة أو رفع تلقائي.'),
      file('نزّل دعوة المشاركة','./cutroom/kit/challenge.txt'));
  const tools=panel('الخط الزمني',strip,row(status,play,cancel),track,field('مستوى الموسيقى',volume),
    row(record,clipFile(178)),saveTo,!supported&&note('متصفّحك لا يدعم تسجيل الفيديو. استخدم التريلر الصامت في محرّر خارجي.'));
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&busy)stop(false);},{signal:s.api.signal});
  s.dispose.push(()=>{stop(false);context?.close();});
  s.mount(grid(el('div',{},canvas,v,tools),side));
}

import {button, copy, download, el, grid, image, input, label, line, link, live, note, panel, paper, read, row, select, song, textbox, write} from './ui.js';
import {clips, editions} from './catalog.js';

const file = (text, href) => link(text,href,{download:true});
const sample = () => el('audio',{controls:true,preload:'none',src:song});
const track = () => row(file('تنزيل المقطع · MP3',song),link('الأغنية الكاملة ↗','../../assets/audio/raven/04.mp3',{target:'_blank',rel:'noopener'}));
export function trailer(dispose) {
  const url=i=>'../assets/atmosphere-v1/'+clips[i][0];
  const preview=el('video',{controls:true,muted:true,playsinline:true,preload:'none',poster:url(0)+'.webp'});
  const sound=sample(), comment=live();
  const orders=[[0,1,2],[2,0,1]];
  const names=['من المكان إلى الدليل','ابدأ بالتفصيل'];
  let order,step;
  const stop=()=>{order=null;sound.pause();preview.pause();};
  async function play(){
    if (!order) return;
    const i=order[step];
    preview.src=url(i)+'.mp4';
    comment.textContent=(step+1)+' / 3 · '+clips[i][1];
    try {await preview.play();} catch {if (order) {stop();comment.textContent='تعذّر تشغيل المعاينة. الملفات متاحة للتنزيل.';}}
  }
  const controls = names.map((name,i)=>button(name,()=>{
    stop();order=orders[i];step=0;
    sound.currentTime=0;sound.play().catch(()=>{});
    play();
  }));
  preview.onended=()=>{
    if (!order) return;
    if (++step<3) play(); else {stop();comment.textContent='انتهى العرض.';}
  };
  preview.onpause=()=>{if (!preview.ended) sound.pause();};
  preview.onplay=()=>{if(order){sound.currentTime=step*10+preview.currentTime;sound.play().catch(()=>{});}};
  dispose.push(stop);
  return panel('غرفة المونتاج',
    note('ابدأ بالنسختين التجريبيتين. بدّل الترتيب أو الإيقاع في محرّرك، ثم شارك رابطين لمونتاجك. كل لقطة صامتة مدتها عشر ثوانٍ.'),
    preview,comment,row(controls,button('إيقاف',stop)),
    grid(clips.map(([,label],i)=>el('div',{class:'rclub-clip'},el('img',{src:url(i)+'.webp',alt:''}),file(label+' · MP4',url(i)+'.mp4')))),
    line('Keep Me Guessing · 00:12 – 00:42'),sound,track());
}
export function duet(){
  const invite='دعوة لتوزيع ليلي جديد لمقطوعة RAVEN — Keep Me Guessing. ابدأ بثلاثين ثانية، واذكر اسمك المستعار وأدواتك وأصحاب الحقوق.\nhttps://iid7oom21.github.io/abdulrhman/raven/dispatch/#club-95';
  return panel('دعوة للموزّعين',line('جرّب حذف الإيقاع في الثواني العشر الأولى، ثم أعده بصوت واحد. استخدم عناصر تملك حق توزيعها واذكر مصدر التسجيل.'),
    sample(),track(),paper('نص الدعوة',invite),copy(()=>invite,'نسخ الدعوة'));
}
export function viewingGuide(){
  return panel('النسخة المجانية · PDF',
    line('سبع دقائق وست عشرة ثانية. المدة هنا تراكمية من أول لقطة إلى آخر لقطة.'),
    grid(editions.map(([i,time,,question])=>el('article',{class:'rclub-clip'},
      el('img',{src:'../assets/home/episode-'+i+'.webp',alt:''}),
      link('الحلقة '+i+' · '+time,'../episodes/?episode='+i),note(question)))),
    row(file('تنزيل دليل المشاهدة','./community/files/raven-17.pdf'),link('التعليق الزمني','#club-85'),
      link('الألعاب','../#games'),link('الموسيقى','#club-95')));
}
export function wallpapers(){
  if (read('raven.dispatch.wall',0,true)!==1) return panel('خزانة مقفلة',
    line('اكتب WALL في المحطة ثم ارجع من رابط الصور. تحتاج الخلفيات إلى التخزين المحلي.'),
    link('فتح المحطة','#terminal'));
  return panel('ثلاث لوحات للهاتف',note('ملفات JPG بقياس 1440 × 3200 بكسل. اختر اللوحة لتنزيلها.'),
    el('div',{class:'rclub-wall'},['حارس القمر','باب الغروب','مرفأ المطر'].map((title,i)=>{
      const path='./community/files/night-'+(i+1)+'.jpg';
      return el('a',{href:path,download:true},el('img',{src:path,alt:title,width:1440,height:3200}),'تنزيل · '+title);
    })));
}

export function behindScenes(){
  const saved=read('camera-plan',{});
  const warmth=input({type:'range',min:0,max:100,value:saved.warm??42});
  const brightness=input({type:'range',min:40,max:125,value:saved.bright??95});
  const frame=el('img',{class:'rclub-scene',src:'../assets/atmosphere-v1/over-shoulder.webp',alt:'لقطة مرجعية من فوق الكتف'});
  const look=()=>{frame.style.filter='brightness('+brightness.value+'%) sepia('+warmth.value+'%)';};
  warmth.oninput=brightness.oninput=look;look();
  const audio=textbox('مثال · همهمة الغرفة ثم ضربة ساعة واحدة',200);
  const continuity=textbox('مثال · الكوب إلى يسار الورقة، والظل باتجاه الباب',300);
  audio.value=saved.audio||'';continuity.value=saved.continuity||'';
  const status=live();
  const current=()=>({warm:warmth.value,bright:brightness.value,audio:audio.value,continuity:continuity.value});
  const text=()=>['مرجع صناعة اللقطة · RAVEN','سطوع '+brightness.value+'% · دفء '+warmth.value+'%',
    'مسار الصوت · '+audio.value,'الاستمرارية · '+continuity.value].join('\n');
  return panel('مرجع اللقطة قبل التوليد',frame,note('الإضاءة · ثبّت اتجاه المصدر بين لقطتين. عدّل الدفء والسطوع هنا للمقارنة.'),
    grid(label('الدفء',warmth),label('السطوع',brightness)),
    note('الصوت · ضع ضجيج المكان على مسار مستقل، ثم اختبر القطع والصوت مستمر.'),
    label('خطة الصوت',audio),
    note('الاستمرارية · استخدم آخر إطار مرجعًا للّقطة التالية وراجِع اتجاه النظر وموضع الأغراض.'),
    label('عناصر ثابتة في الطلب التالي',continuity),
    row(button('حفظ المرجع',()=>{write('camera-plan',current());status.textContent='حُفظ المرجع على جهازك.';}),
      button('تنزيل الملاحظات',()=>download('raven-shot.txt',text())),copy(text,'نسخ الطلب')),status);
}

export function noir(dispose){
  const canvas=el('canvas',{width:720,height:1280,'aria-label':'معاينة بطاقة باقي أثر'});
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const upload=input({type:'file',accept:'image/jpeg,image/png,image/webp'});
  const caption=input({maxlength:39,placeholder:'اكتب عبارة قصيرة'});
  const tone=select(['فضي','كهرماني','أزرق ليلي']);
  const status=live();
  const preview=el('div',{class:'rclub-preview'});
  const reference=new Image();
  reference.src=image('station-shadow');
  let photo=reference, raf, recorder, stream, liveUrl, photoUrl, start, done=false;
  function draw(){
    if(!photo.naturalWidth) return;
    ctx.fillStyle='#040a11';ctx.fillRect(0,0,720,1280);
    const s=Math.max(648/photo.naturalWidth,1100/photo.naturalHeight);
    const w=photo.naturalWidth*s,h=photo.naturalHeight*s;
    ctx.save();ctx.beginPath();ctx.rect(36,85,648,1100);ctx.clip();
    ctx.filter=['grayscale(1) contrast(1.15)','sepia(.75)','grayscale(.78)'][tone.selectedIndex];
    ctx.drawImage(photo,360-w/2,635-h/2,w,h);
    ctx.filter='none';
    if(tone.selectedIndex===2) {ctx.fillStyle='#00519760';ctx.fillRect(0,0,720,1280);}
    const shade=ctx.createLinearGradient(0,590,0,1160);
    shade.addColorStop(0,'#02071100');shade.addColorStop(1,'#020711eb');
    ctx.fillStyle=shade;ctx.fillRect(36,81,648,1106);
    ctx.restore();
    ctx.lineWidth=2;ctx.strokeStyle='#eac68e';ctx.strokeRect(48,99,624,1072);
    ctx.fillStyle='#eac68e';ctx.textAlign='center';ctx.font='28px Georgia';ctx.fillText('R A V E N',360,58);
    ctx.font='64px RavenKufi, serif';ctx.fillText('باقي أثر',360,1010);
    ctx.font='34px RavenText, sans-serif';ctx.fillStyle='#ecf8ff';ctx.fillText(caption.value,360,1090,570);
    ctx.font='28px Georgia';ctx.fillText('#RAVEN',360,1244);
  }
  reference.onload=()=>draw();
  document.fonts.ready.then(()=>draw());
  caption.oninput=tone.onchange=()=>draw();
  upload.onchange=async()=>{
    const chosen=upload.files[0];
    if(!chosen)return;
    if(!['image/jpeg','image/png','image/webp'].includes(chosen.type) || chosen.size>15e6){status.textContent='اختر صورة JPG أو PNG أو WebP أصغر من 15 ميجابايت.';return;}
    const next=new Image();
    const source=URL.createObjectURL(chosen);
    next.src=source;
    try {await next.decode();}
    catch {URL.revokeObjectURL(source);status.textContent='تعذّرت قراءة الصورة.';return;}
    if (done) {URL.revokeObjectURL(source);return;}
    if(photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl=source;photo=next;draw();status.textContent='';
  };
  const still=button('تنزيل صورة',()=>canvas.toBlob(blob=>{if(blob) download('raven-noir.png',blob);},'image/png'));
  const record=button('إنتاج 15 ثانية',()=>{
    const parts=[];
    try {
      draw();
      stream=canvas.captureStream(12);
      recorder=new MediaRecorder(stream);
    } catch {stop();status.textContent='يدعم هذا المتصفح تنزيل الصورة فقط.';return;}
    recorder.ondataavailable=e=>{if(e.data.size) parts.push(e.data);};
    recorder.onstop=()=>{
      if(done) return;
      stop();
      if(!parts.length){status.textContent='لم يُسجَّل فيديو. نزّل الصورة الثابتة.';return;}
      const type=parts[0].type;
      const ext=type.includes('mp4')?'mp4':'webm';
      if(liveUrl) URL.revokeObjectURL(liveUrl);
      liveUrl=URL.createObjectURL(new Blob(parts,{type}));
      preview.replaceChildren(file('تنزيل الفيديو · '+ext.toUpperCase(),liveUrl));
      status.textContent='اكتمل التسجيل.';
    };
    recorder.onerror=()=>{stop();status.textContent='تعذّر التسجيل.';};
    try {recorder.start();} catch {stop();status.textContent='تعذّر التسجيل.';return;}
    [record,upload,caption,tone].forEach(field=>field.disabled=true);
    start=performance.now();
    let last=-1;
    function tick(now) {
      // The photo and text are already painted. Only the progress line moves.
      const elapsed=Math.max(0,now-start);
      const frame=Math.floor(elapsed*12/1000);
      if (frame!==last) {
        ctx.fillStyle='#ffde98';
        ctx.fillRect(48,1169,624*Math.min(1,elapsed/15000),6);
        if (Math.floor(frame/12)!==Math.floor(last/12)) status.textContent='بقي من التسجيل '+Math.max(0,15-Math.floor(frame/12))+' ث';
        last=frame;
      }
      if(elapsed>=15100) stop(); else raf=requestAnimationFrame(tick);
    }
    raf=requestAnimationFrame(tick);
  },'rclub-primary');
  function stop(){
    cancelAnimationFrame(raf);
    if(recorder?.state==='recording') recorder.stop();
    stream?.getTracks().forEach(t=>t.stop());
    [record,upload,caption,tone].forEach(field=>field.disabled=false);
  }
  dispose.push(()=>{done=true;stop();if(photoUrl) URL.revokeObjectURL(photoUrl);if(liveUrl) URL.revokeObjectURL(liveUrl);});
  return panel('استوديو باقي أثر',grid(canvas,el('div',{class:'rclub-stack'},
    note('جرّب الصورة المتاحة أو اختر صورة تملك حق استخدامها. الصور تبقى على جهازك.'),
    label('صورتك',upload),label('لون الإطار',tone),label('سطر اختياري',caption),
    row(still,record),note('أبق الصفحة مفتوحة أثناء التسجيل. استخدم الوسم #RAVEN عند المشاركة.'),status,preview,
    copy(()=>'باقي أثر '+caption.value+' #RAVEN','نسخ التعليق'))));
}

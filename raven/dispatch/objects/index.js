import {stage} from '../wave/stage.js';
import {applyMoon,day,moon,pad,copy,noteField} from '../wave/shared.js';
import {store,save,reduced} from '../state.js';
import {still} from '../noir/catalog.js';

const hints=['رقم الرحلة يظهر في زجاج النافذة.','راقب انقطاع الأثر الأزرق عند التقاطع.','حافة الظل تشير إلى الضوء المقابل.','حين تصمت الخطوات، احسب عدد البسطات.','أوراق محطة الوقود موزعة بين الكشك والمضخة.','صوت الباب آخر ما احتفظ به التسجيل.','المراقب الثالث لا يترك إلا آثار مخالب.','لون الضوء في الماء يفضح موقعه.','قِس طول الوقفة قبل آخر سؤال.','راجع طابع البريد قبل الرسالة.','انظر إلى الوميض أعلى الجبل.','عدّ الخطوات إلى أول باب.'];
const daily=date=>hints[Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)%hints.length];
const num=n=>n.toLocaleString('en',{maximumFractionDigits:2});
const clock=s=>pad(Math.floor(s/60))+':'+pad(s%60);
function input(label,placeholder,max=28){
  return `<label>${label}<input maxlength="${max}" placeholder="${placeholder}" autocomplete="off"></label>`;
}
function ticketCanvas(title,lines,stamp){
  const canvas=document.createElement('canvas');canvas.width=1120;canvas.height=660;
  const c=canvas.getContext('2d');
  c.fillStyle='#0e1e2e';c.fillRect(0,0,1120,660);
  c.fillStyle='#e2d5b8';c.fillRect(34,34,1052,592);
  c.strokeStyle='#a49980';c.lineWidth=2;c.strokeRect(48,48,1024,564);
  c.fillStyle='#1e3546';c.font='600 30px RavenMark, serif';c.fillText('R A V E N    /    17',84,118);
  c.textAlign='right';c.direction='rtl';c.font='500 55px RavenKufi';c.fillText(title,1030,133,610);
  c.setLineDash([12,9]);c.beginPath();c.moveTo(82,180);c.lineTo(1030,180);c.stroke();
  lines.forEach((s,i)=>{c.font=i?'32px RavenText':'600 60px RavenText';c.fillText(s,1016,292+i*80,915)});
  c.font='28px RavenText';c.fillText('عالم رايفن الخيالي · غير صالح للاستخدام الرسمي',1020,568,710);
  c.translate(194,512);c.rotate(-.16);c.lineWidth=6;c.setLineDash([]);c.strokeStyle=c.fillStyle='#963d33';c.strokeRect(-110,-49,220,98);
  c.textAlign='center';c.font='500 42px RavenKufi';c.fillText(stamp,0,16,202);
  return canvas;
}
export function mount(root,id,api){
  const {q,all,board,controls,message,add,range,timer,sound,finish,quiz,scan,on}=stage(root,api);
  const paper=()=>board.classList.add('wo-paper');
  const now=new Date();
  const today=day(now);
  const suffix=location.hash.split('~')[1];
  if(id===141){
    board.classList.add('wo-phone');
    board.style.backgroundImage=`linear-gradient(#06111c66,#08111cc9),url(${still(18)})`;
    board.innerHTML='<bdi>RAVEN　•••　14% ▰</bdi><strong>03:17</strong>';
    const viewed=new Set();
    const notes=[['٣٠ دقيقة مضت · المحطة','توقّفت المضخّة الثانية قبل موعد الإغلاق.'],['١٨ دقيقة مضت · تذكير','إعادة مفتاح الكشك إلى أمين الوردية.'],['١٢ دقيقة مضت · مكالمة فائتة','الاسم المسجّل «السائق». تكرّرت المكالمة مرتين.'],['٤ دقائق مضت · منبّه','غادر الساحة قبل إغلاق الحاجز.'],['الملاحظة الوحيدة','لا تترك الجزء السفلي من الإيصال في العلبة.'],['آخر صورة','جانب الكشك، قبل الإغلاق.']];
    notes.forEach(([name,body],i)=>add(name,b=>{
      viewed.add(i);b.setAttribute('aria-pressed','true');
      message.replaceChildren(body);
      if(i===5){const img=new Image();img.src=still(5);img.alt=body;img.className='w-still';message.append(img)}
      if(viewed.size===6)api.done();
    },board));
  }
  if(id===142){
    paper();
    board.innerHTML='<bdi>FAX 17 / '+today+'</bdi><h2>نشرة المساء</h2><div></div>';
    const lines=['من برج المراقبة','السجل اليومي · '+today,daily(now),'نهاية الإرسال'];
    const start=add('استقبل الفاكس',b=>{
      b.disabled=true;
      lines.forEach((s,i)=>timer(()=>{
        const p=document.createElement('p');p.textContent=s;q('.wo-paper div').append(p);
        if(i===lines.length-1){api.done();save('fax-'+today,true);print.hidden=false}
      },reduced()?0:i*740));
    });
    const print=add('طباعة',()=>window.print());print.hidden=true;
  }
  if(id===143){
    paper();board.classList.add('wo-news');
    board.innerHTML=`<bdi>17 · العدد المسائي · صحيفة خيالية</bdi><h2>صدى الرصيف</h2><h3>تأجيل الرحلة الأخيرة حتى انقشاع الضباب</h3><img class="w-still" alt="الرصيف" src="${still(13)}"><p>غادرت آخر عربة شحن بعد منتصف الليل. شوهد عامل الميناء يحمل حقيبة بلا اسم قرب مكتب التذاكر.</p><hr><strong>إعلانات مبوّبة</strong>`;
    const ads=['للتبادل · ساعة حائط مع منبّه يدوي','مفقود · معطف أسود عند مخزن الأمتعة','للإيجار · غرفة مفروشة تطل على السكة'];
    ads.forEach((text,i)=>add(text,b=>{
      if(i===1){b.textContent='أزيل الحبر فوق العبارة المخفية «انتظرني عند الرصيف الخامس»';finish('وردت الوجهة تحت الإعلان الثاني.')}
      else finish('هذا إعلان عادي. راجع الإعلان المرتبط بالحقيبة.',false);
    },board));
  }
  if(id===144){
    board.classList.add('wo-cams');
    const photos=[4,5,14,13];
    let current=-1,last=-1;
    photos.forEach((n,i)=>{
      const b=add('',()=>{if(current<0)return;finish(current===i?'التقطت حركة الكاميرا '+(i+1)+' في الوقت الصحيح.':'هذه الزاوية ثابتة. راقب دورة جديدة.',current===i)},board);
      b.innerHTML=`<img alt="زاوية ${i+1}" src="${still(n)}"><bdi>CAM 0${i+1} · <time></time></bdi>`;
    });
    const frames=all('.wo-cams button');
    const offset=Date.now();
    function update(){
      const seconds=Math.floor((Date.now()-offset)/1000),round=Math.floor(seconds/10);
      const t=new Date().toTimeString().slice(0,8);
      if(round!==last&&round){
        current=[1,3,0,2][(round-1)%4];
        const view=frames[current].querySelector('img');
        view.src=still([9,18,12,8][current]===Number(view.dataset.n)?photos[current]:[9,18,12,8][current]);
        view.dataset.n=view.src.split('/').at(-1).split('.')[0];
      }
      last=round;
      all('time').forEach(el=>el.textContent=t);
      q('.wo-until').textContent='دورة الرصد التالية بعد '+(10-seconds%10)+' ث';
    }
    controls.innerHTML='<span class="wo-until"></span>';update();timer(update,400,true);
    finish('المس الشاشة التي تتغيّر بعد انتهاء العدّ.',false);
  }
  if(id===145||id===147){
    const travel=id===147;
    controls.innerHTML=input(travel?'الاسم المستعار':'سطر الأرشيف',travel?'عابر الليل':'في الدرج مفتاح',travel?22:50)+
      (travel?'<label>المقعد <select>'+Array.from({length:24},(_,i)=>'<option>'+pad(i+1)+'</option>').join('')+'</select></label>':'<label>الختم <select><option>سري</option><option>منقّح</option><option>مفقود</option></select></label>');
    const field=q('input'),select=q('select');
    let canvas;
    function draw(){
      const value=field.value.trim()||field.placeholder;
      const lines=travel?[value,'القطار ١٧ · عربة القمر · مقعد '+select.value,'الرصيف ٥  /  الساعة ٢٣:٥٥  /  '+today]:[value,'وحدة المراسلات الليلية','رقم القيد · 17 / '+today];
      canvas=ticketCanvas(travel?'تذكرة رحلة الليل':'محضر أرشيف',lines,travel?'خيالية':select.value);
      canvas.ariaLabel=lines.join(' · ');canvas.role='img';
      board.replaceChildren(canvas);
    }
    field.oninput=select.onchange=draw;draw();document.fonts.ready.then(draw);
    add('حفظ بطاقة PNG',()=>{
      const link=document.createElement('a');link.download='RAVEN-'+id+'.png';link.href=canvas.toDataURL();link.click();api.done();
    });
  }
  if(id===146){
    const guide=suffix==='phone';
    if(guide){
      paper();board.innerHTML='<h2>سجل إشارات المحطة</h2><p>◐ — نافذة المكتب</p><p>◈ — خزانة الحارس</p><p>◉ — باب الرصيف</p><p>اقرأ اسم المكان لصاحب الشاشة الأولى.</p>';
      // The second screen is a reference. Submit on the first to earn completion.
      add('افتح شاشة السؤال',()=>api.go(146));
    }else{
      const phone=api.url(146,'~phone');
      board.innerHTML=`<img class="wo-qr" alt="دليل الشاشة الثانية" src="./objects/qr-146.svg"><p>امسح الرمز من جوال آخر، ثم طابق هذه العلامة مع دليله.</p><strong class="wo-symbol">◈</strong>`;
      add('نسخ رابط الجوال',b=>copy(b,phone,message));
      const a=document.createElement('a');a.href='#entry-146~phone';a.textContent='دليل الشاشة الثانية';controls.append(a);
      quiz(['باب الرصيف','خزانة الحارس','نافذة المكتب'],1,'أصبت. الشارة موضوعة على خزانة الحارس.');
    }
  }
  if(id===148){
    const {phase,name,light}=moon();
    const x=Math.round(Math.abs(1-2*light)*74);
    const full=light>.5?1:0,side=phase<=.5?1:0;
    board.innerHTML=`<svg class="wo-moon" viewBox="0 0 200 200"><circle cx="100" cy="100" r="74" fill="#18283a"/><path fill="#f4e6c7" d="M100 26A74 74 0 0 ${side} 100 174A${x} 74 0 0 ${side===full?1:0} 100 26Z"/></svg><h2>${name} · ${Math.round(light*100)}٪</h2><p>تقدير فلكي يعتمد على دورة القمر وتاريخ جهازك. يضيء خلفية الأرشيف والمكتبة بهدوء.</p>`;
    const toggle=add('',()=>{save('lunar',!store('lunar',true));applyMoon();sync();api.done()});
    function sync(){const on=store('lunar',true);toggle.setAttribute('aria-pressed',String(on));toggle.textContent=on?'إيقاف إضاءة القمر':'تفعيل إضاءة القمر'}
    sync();
  }
  if(id===149){
    paper();board.innerHTML='<h2>محلّ الخط السريع</h2><p>وقت الإقفال · ٠٠:٠٠</p>';
    const list=[['٢٣:٤٥ · قهوة','٨','طلب عادي قبل الإقفال.'],['٢٣:٥٩ · مصباح','٢٦','آخر عملية قبل إغلاق الصندوق.'],['٠٠:١٧ · بطارية','٤','البيع بعد الإقفال بسبع عشرة دقيقة. من بقي في المتجر؟']];
    list.forEach(([name,price,note],i)=>{
      add(name+'  —  '+price+' ر.س',()=>finish(note,i===2),board);
    });
  }
  if(id===150){
    paper();
    function show(time){
      const names=['عدنان','زيد','سامي','ماجد'];
      const alias=names[Math.floor(Date.UTC(time.getFullYear(),time.getMonth(),time.getDate())/86400000)%names.length];
      board.innerHTML=`<h2>سجل الحارس</h2><bdi>${day(time)} · ${pad(time.getHours())}:00</bdi>
        <table><tbody><tr><td>٢٣</td><td>ليلى</td></tr><tr><td>٠٠</td><td>${time.getHours()?alias:'╌╌╌╌'}</td></tr><tr><td>٠١</td><td>بدر</td></tr></tbody></table>`;
    }
    let live=true;
    function sample(d,h){const t=new Date();t.setDate(t.getDate()+d);t.setHours(h);live=false;show(t);api.done()}
    add('أمس',()=>sample(-1,23));add('لحظة التمزّق',()=>sample(0,0));add('بعد ساعة',()=>sample(0,1));
    add('الآن',()=>{live=true;show(new Date())});
    show(now);timer(()=>{if(live)show(new Date())},1000,true);
  }
  if(id===151){
    const start=add('ابدأ الخمس ثواني',async()=>{
      const img=new Image();img.alt='لقطة من المحطة';img.className='w-still';img.src=still(5);
      start.disabled=true;
      message.textContent='';
      try{await img.decode()}catch{
        start.disabled=false;
        finish('تعذّر تحميل الصورة. حاول مجددًا.',false);
        return;
      }
      if(api.signal.aborted)return;
      board.replaceChildren(img);
      timer(()=>{
        board.innerHTML='<h2>كم مضخّة حمراء كانت أمام الكشك؟</h2>';controls.replaceChildren();
        quiz(['واحدة','اثنتان','ثلاث'],1,'مضخّتان تحت الأنبوب الأحمر.');
      },5000);
    });
  }
  if(id===152){
    const clues=['٣:١٧ · فتح الدرج','٣:١٨ · انطفأ الضوء','٣:٢٠ · دوّن الحارس البلاغ','٣:٢٤ · عادت الكهرباء'];
    const digits=/^[0-3]{1,4}$/.test(suffix)&&new Set(suffix).size===suffix.length?suffix:'';
    let state=digits;
    const title=document.createElement('h2');title.textContent='رتّب الوقائع من الأقدم إلى الأحدث';
    function update(){
      board.replaceChildren(title);
      const list=document.createElement('ol');board.append(list);
      for(const n of state){const el=document.createElement('li');el.textContent=clues[n];list.append(el)}
      controls.replaceChildren();
      for(const i of [2,0,3,1]){
        const b=add(clues[i],()=>{state+=i;update()});b.disabled=state.includes(i);
      }
      add('تراجع',()=>{state=state.slice(0,-1);update()}).disabled=!state;
      add('انسخ رابط تقدّمي',b=>copy(b,api.url(id,'~'+state),message)).disabled=!state;
      if(state.length===4)finish(state==='0123'?'استعدت تسلسل الوردية.':'التسلسل غير صحيح. تراجع عن آخر خطوة.',state==='0123');
      else finish('محفوظ في رابط التقدّم عند نسخه · '+state.length+' / 4. الرابط ينقل ترتيب البطاقات فقط.',false);
    }
    update();
  }
  if(id===153){
    const field=(title,value,max)=>`<label>${title}<input type="number" min="1" max="${max}" value="${value}"></label>`;
    controls.innerHTML=field('مدة المشهد بالثواني',60,7200)+field('النبض في الدقيقة',90,300)+'<label>الإيقاع<select><option value="9">هادئ</option><option value="3">توتر</option><option value="1">صدمة</option></select></label>';
    function result(){
      if(!all('input').every(n=>n.value&&n.checkValidity())){board.textContent='تحقّق من المدّة والنبض.';return}
      const [seconds,bpm]=all('input').map(n=>+n.value);
      const beats=+q('select').value;
      const shots=Math.max(1,Math.round(seconds/(beats*60/bpm)));
      board.innerHTML=`<strong class="wo-clock">${num(seconds/shots)} ث</strong><p>متوسط اللقطة عند تقسيم المشهد إلى ${shots} لقطة · ${shots-1} نقطة قطع.</p><small>اقتراح أولي على أساس ${beats} نبضة لكل لقطة، مع تسوية المدة في نهاية المشهد.</small>`;
    }
    controls.oninput=()=>{result();if(all('input').every(n=>n.value&&n.checkValidity()))api.done()};result();
  }
  if(id===154||id===155){
    const sealed=id===155,duration=sealed?20:900;
    const ambience=sound(sealed?'focus':'clock');
    board.classList.add('wo-time');
    board.style.backgroundImage=`linear-gradient(#05101aa3,#06121cdf),url(${still(sealed?4:14)})`;
    const display=document.createElement('strong');display.className='wo-clock';display.dir='ltr';board.append(display);
    let remain=duration*1000,end=0,enabled=sealed;
    function sync(){
      if(end)remain=Math.max(end-Date.now(),0);
      display.textContent=clock(Math.ceil(remain/1000));
      if(!remain&&end){
        end=0;ambience.pause();toggle.disabled=true;
        finish(sealed?'انفتح القفل. في الملف المختوم شاهد لم يظهر في أي صورة.':'مرّت خمس عشرة دقيقة. احفظ آخر فكرة في الدفتر.');
        if(sealed)enter.hidden=false;
      }
    }
    function play(){if(enabled&&end)ambience.play().catch(()=>{});else ambience.pause()}
    const toggle=add('ابدأ',b=>{
      if(end){sync();end=0;b.textContent='متابعة'}
      else{end=Date.now()+remain;b.textContent='إيقاف مؤقت'}
      play();
    });
    const mute=add('',()=>{enabled=!enabled;label();play()});
    function label(){mute.textContent=enabled?'كتم الصوت':'تفعيل الصوت';mute.setAttribute('aria-pressed',String(enabled))}
    const enter=add('افتح ملف الشاهد',()=>{if(window.RavenInside)window.RavenInside.go('case-20');else location.hash='#case-20'});
    enter.hidden=true;
    add('إعادة',()=>{remain=duration*1000;end=0;toggle.disabled=false;toggle.textContent='ابدأ';enter.hidden=true;message.textContent='';play();sync()});
    sync();label();timer(sync,200,true);
  }
  if(id===156){
    board.classList.add('wo-grade');
    board.innerHTML=`<img class="w-still" src="${still(10)}" alt="اللقطة قبل المعالجة"><img src="${still(10)}" class="w-still wo-layer" alt="المعالجة الباردة"><i></i><p>الأصل</p><p>بعد التلوين</p>`;
    const slider=range('الفاصل',0,100,50,v=>change(v));
    function change(x){
      slider.value=x;board.style.setProperty('--split',x+'%');
      api.done();
    }
    scan(board,x=>change(Math.round(x*100)));
  }
  if(id===157){
    board.innerHTML='<div class="wo-mirror">أطفأتُ الضوء قبل دخوله.<br>كنت أعرف مَن يحمل المفتاح.</div>';
    add('عكس المرآة',b=>{
      b.disabled=true;q('.wo-mirror').classList.add('wo-clear');api.done();
      timer(()=>{q('.wo-mirror').classList.remove('wo-clear');b.disabled=false},3500);
    });
  }
  if(id===158){
    const events={
      '2026-11-05':['الاسم المحذوف','../deleted-name/'],
      '2026-11-25':['مكتبة الحلقات','../episodes/'],
      '2026-12-02':['المحقّق الكاذب','../late-night/lying-detective.html'],
      '2026-12-19':['مختبر رايفن','../lab/'],
      '2026-12-27':['افتتاح أرشيف منتصف الليل','#cases']
    };
    const cursor=new Date(now.getFullYear(),now.getMonth(),1);
    function render(){
      board.innerHTML='<h2>'+cursor.toLocaleDateString('ar-EG',{month:'long',year:'numeric'})+'</h2><p>الأيام المضيئة تحمل إضافات مؤرّخة من سجل المشروع أو فاكسًا استقبلته هنا.</p><div class="wo-calendar"></div>';
      const table=q('.wo-calendar');
      for(const s of ['أحد','إثن','ثلا','أرب','خمي','جمع','سبت']){const h=document.createElement('small');h.textContent=s;table.append(h)}
      const last=new Date(cursor.getFullYear(),cursor.getMonth()+1,0);
      for(let i=1;i<=last.getDate();i++){
        const date=new Date(cursor.getFullYear(),cursor.getMonth(),i),key=day(date);
        const item=events[key],fax=store('fax-'+key,false);
        const b=add(i,()=>{
          message.textContent=key+' · ';
          if(item){const a=document.createElement('a');a.textContent=item[0]+' ↗';a.href=item[1];message.append(a)}
          if(fax)message.append(' '+daily(date));
          if(!item&&!fax)message.append('لا إضافة مسجلة.');
          if(item||fax)api.done();
        },table);
        if(i===1)b.style.gridColumnStart=cursor.getDay()+1;
        if(item||fax)b.className='wo-lit';
        if(key===today)b.setAttribute('aria-current','date');
      }
    }
    add('السابق',()=>{cursor.setMonth(cursor.getMonth()-1);render()});
    add('ليلة الافتتاح',()=>{cursor.setFullYear(2026,11,1);render()});
    add('التالي',()=>{cursor.setMonth(cursor.getMonth()+1);render()});
    render();
  }
  if(id===159){
    board.innerHTML='<textarea data-jot dir="auto" aria-label="دفتر الشكوك" placeholder="افتح زر القلم أثناء أي تجربة لتعود إلى هذه الورقة."></textarea>';
    const field=q('textarea');
    noteField(field,message);
    on(field,'input',api.done);
    add('افتح الدرج',()=>document.getElementById('wave-float').click());
    add('احفظ نسخة نصّية',()=>{
      const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([field.value],{type:'text/plain;charset=utf-8'}));
      link.download='RAVEN-notes.txt';link.click();URL.revokeObjectURL(link.href);
    });
  }
  if(id===160){
    const panel=document.createElement('dialog');panel.className='wo-screen';root.append(panel);
    panel.style.backgroundImage=`linear-gradient(#0b17234f,#02081199),url(${still(3)})`;
    panel.innerHTML='<div><bdi>R A V E N</bdi><time dir="ltr"></time><p></p><form method="dialog"><button>عودة</button></form></div>';
    const time=q('time');
    const refresh=()=>{
      const d=new Date();time.textContent=d.toTimeString().slice(0,8);
      q('.wo-screen p').textContent=d.toLocaleDateString('ar-SA-u-ca-gregory',{weekday:'long',day:'numeric',month:'long'});
    };
    board.innerHTML=`<img src="${still(3)}" class="w-still" alt="ضباب الشفا">`;
    let interval;
    add('اعرض الساعة',()=>{
      panel.showModal();refresh();interval=timer(refresh,1000,true);
      document.documentElement.requestFullscreen?.().catch(()=>{});api.done();
    });
    function leave(){clearInterval(interval);if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{})}
    panel.onclose=leave;
    return leave;
  }
}

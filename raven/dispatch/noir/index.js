import {stage} from '../wave/stage.js';
import {still} from './catalog.js';
import {notes} from './look.js';
import {store,save,reduced} from '../state.js';
import {day} from '../wave/shared.js';
const frame=(n,alt='')=>`<img class="w-still" src="${still(n)}" alt="${alt}" draggable="false">`;
const catCases=[102,105,118];
function cat(id,board,finish){
  const link=document.createElement('button');
  link.className='rn-cat';link.ariaLabel='القط الأسود';
  link.innerHTML=`<svg viewBox="0 0 52 42"><path fill="#06070a" d="M6 33Q0 20 7 11Q4 30 14 26Q22 16 29 22L28 6L35 12L43 11L50 5L48 20Q43 24 43 37H36L35 29L29 36H11Z"/><path d="M32 16l5 2M42 18l4-2" stroke="#c8b476" stroke-width="2"/></svg>`;
  link.style.left=({102:60,105:16,118:75})[id]+'%';
  link.onclick=()=>{
    const seen=catCases.filter(x=>x===id||store('cat'+x,false));
    save('cat'+id,true);
    finish('راقبك بصمت في '+seen.length+' من 3 مواقع. راجع الملف 111.',false);
    link.disabled=true;
  };
  board.append(link);
}
function door(i){
  const wood=i%2===0;
  const panel=wood?'#57372b':'#3c5157',edge=wood?'#bd8350':'#92a5aa';
  const arch=i===0||i===3||i===6;
  const mask=arch?'M20 209V73A60 57 0 0 1 140 73V209Z':'M20 209V23H140V209Z';
  return `<svg viewBox="0 0 160 228" aria-hidden="true"><defs><linearGradient id="ink${i}" x2=".87" y2="1"><stop stop-color="${edge}"/><stop offset=".37" stop-color="${panel}"/><stop offset="1" stop-color="#090e17"/></linearGradient><clipPath id="clip${i}"><path d="${mask}"/></clipPath></defs>
    <rect width="160" height="228" fill="#111c25"/><path d="${mask}" stroke="#090d12" stroke-width="14" fill="url(#ink${i})"/>
    <g clip-path="url(#clip${i})">${Array.from({length:10},(_,n)=>`<path d="${wood?'M'+(20+n*(11+i))+' 18V210':'M20 '+(22+n*(15+i))+'H140'}" stroke="#0e1217" stroke-width="2" opacity=".7"/>`).join('')}
    ${i%3?`<rect x="42" y="53" width="76" height="${18+i*5}" fill="#181e22" stroke="${edge}"/><path d="M53 56h54" stroke="#d5ad6a" stroke-width="3"/>`:'<path d="M80 14V209" stroke="#111" stroke-width="6"/>'}
    <path d="M23 119H137M23 179H137" stroke="#141819" stroke-width="8"/>
    <circle cx="${i%3?119:68}" cy="129" r="7" fill="#151416" stroke="#b7996a" stroke-width="3"/>
    <path d="M20 208H140" stroke="#f9d596" stroke-width="5"/></g></svg>`;
}

export function mount(root,id,api){
  const {q,all,board,controls,message,add,range,timer,sound,finish,quiz,scan,on}=stage(root,api);
  const scene=(n,more='')=>{board.className='ws rn-scene';board.innerHTML=frame(n)+more};
  function album(list,showCat=false){
    let pos=0;
    const seen=new Set();
    function show(i){
      pos=(i+list.length)%list.length;
      const [n,title,caption,lens]=list[pos];
      board.innerHTML=`<figure>${frame(n,title)}<figcaption><bdi>${pos+1} / ${list.length} · ${lens}</bdi><h2>${title}</h2><p>${caption}</p></figcaption></figure>`;
      if(showCat&&n===4)cat(id,q('figure'),finish);
      const download=q('.rn-save');
      download.href=still(n);download.download='RAVEN-'+n+'.webp';
      seen.add(pos);
      if(seen.size===list.length)api.done();
    }
    controls.innerHTML='<a class="rn-save">احفظ الصورة</a>';
    add('السابق',()=>show(pos-1));add('التالي',()=>show(pos+1));
    show(0);
  }
  if(id===101){
    scene(1,'<canvas width="900" height="595"></canvas><div class="rn-speed" dir="ltr"></div>');
    const c=q('canvas').getContext('2d');
    let distance=0,speed=0,steer=0;
    const start=add('شغّل المحرّك',()=>{speed=speed?0:60;start.textContent=speed?'توقّف':'تابع السير'});
    const wheel=range('التوجيه',-2,2,0,x=>steer=x);
    function reset(){
      start.hidden=false;start.textContent='ابدأ من جديد';speed=distance=steer=0;wheel.value=0;
    }
    const turn=side=>{
      if(distance<150)return;
      if(side===1)finish('وصلت إلى المضخة. السهم المنقوش على الحاجز كان أصليًا.');
      else finish('انتهى الإسفلت. اللوحة الورقية وُضعت فوق سهم الطريق. جرّب المسار الثاني.',false);
      reset();
      left.hidden=right.hidden=true;
    };
    const left=add('← الاستراحة · ورق',()=>turn(-1)),right=add('الاستراحة · معدن →',()=>turn(1));
    left.hidden=right.hidden=true;
    finish('في بلاغ الطريق تحذير من لافتة مؤقتة. قُد ١٥٠ مترًا ووازن السيارة.',false);
    const dash=q('.rn-speed');
    let last=performance.now();
    function draw(){
      const now=performance.now(),elapsed=Math.min(0.2,(now-last)/1000);
      last=now;
      const off=Math.abs(steer)>1;
      distance=Math.min(150,distance+speed*(off?1/3:1)*elapsed/3.6);
      c.clearRect(0,0,900,595);
      c.save();c.translate(450,284);
      for(let i=0;i<10;i++){
        const z=((distance/12+i)%10)/10;
        c.globalAlpha=.25+z*.72;
        for(const side of [-1,1]){
          c.fillStyle=side<0?'#f9bc67':'#dcdada';
          c.fillRect((side*462-steer*48)*z*z,194*z*z,Math.max(1,z*6),-48*z);
        }
      }
      c.restore();
      dash.textContent=(off?'⚠  ':'')+Math.round(distance)+' m   ·   '+(off?Math.round(speed/3):speed)+' km/h';
      if(distance>=150&&speed){speed=0;start.hidden=true;left.hidden=right.hidden=false;finish('إشارتان تحملان الاسم نفسه. أيهما تتبع؟',false)}
    }
    timer(draw,reduced()?180:55,true);draw();
  }
  if(id===102)album([notes[1],notes[2],notes[3]],true);
  if(id===103){
    const track=(flip,color)=>`<g transform="${flip?'translate(508 0) scale(-1 1)':''}">${[-13,13].map(off=>`<g transform="translate(0 ${off})"><path d="M-5 291L513 41" stroke="#130f0e" stroke-width="14"/><path d="M-5 291L513 41" stroke="${color}" stroke-width="11" stroke-dasharray="4 3"/></g>`).join('')}</g>`;
    scene(7,`<svg class="rn-full" viewBox="0 0 508 336">${track(false,'#9bc8e5')}${track(true,'#e9ad60')}</svg>`);
    finish('الأثر الأزرق للشاحنة. الأثر الكهرماني للسيارة. افحص أيّهما انقطع تحت الآخر.',false);
    quiz(['الشاحنة','السيارة'],0,'غادرت الشاحنة أولًا. طبعة عجلات السيارة قطعَت خطوطها الزرقاء.');
  }
  if(id===104){
    scene(7,`<svg class="rn-full" viewBox="0 0 508 336"><circle cx="419" cy="55" r="21" fill="#fff1c9"/><g transform="translate(244 215)"><path d="M0 -15L-135 -6L-135 10L0 15Z" fill="#07090e" opacity=".87"/><path d="M-43 4L0-84L52 4Z" fill="#ad764a"/><path d="M-43 4L0-84L10 4Z" fill="#302127"/></g></svg>`);
    finish('الكاميرا تواجه الشمال. الظل غرب الخيمة. وفق سجلّ هذه الليلة كان القمر شرقًا عند ٢١، وجنوبًا عند ٠٠، وغربًا عند ٠٣.',false);
    quiz(['00:00','03:00','21:00'],2,'الساعة التاسعة مساءً. القمر في الشرق يرمي الظل إلى الغرب، فلا يصحّ توقيت منتصف الليل المطبوع.');
  }
  if(id===105){
    scene(5,'<i class="rn-neon"></i>');
    cat(id,board,finish);
    let pump=false,office=false;
    function inspect(n){
      if(n===0)pump=true;
      if(n===1)office=true;
      if(n===2)return finish('سلك النيون مفصول عن قاطع الكشك. الضوء لا يثبت وجود العامل.',false);
      if(pump&&office){
        finish('رقم الإيصال في الكشك ١٧… وعلى القصاصة عند المضخّة …٤. أي سجل يخصّهما؟',false);
        controls.replaceChildren();
        quiz(['١٧٢','١٧٤','١٤٧'],1,'سجل ١٧٤. ختم الإقفال سبق توقيت الضخ بدقيقة واحدة.');
      }else finish(pump?'في علبة العدّاد قصاصة تنتهي بالرقم ٤. ابحث في الكشك.':'دفتر الكشك مفتوح عند ١٧… النصف الآخر عالق في المضخّة.',false);
    }
    ['المضخّة','الكشك','الضوء'].forEach((label,i)=>add(label,()=>inspect(i),board).className='rn-spot spot'+i);
  }
  if(id===106)album(notes.slice(9,12));
  if(id===107){
    scene(18,'<strong class="rn-plate" dir="ltr">R · 731</strong><canvas class="rn-fog" width="508" height="336"></canvas>');
    const cv=q('canvas'),c=cv.getContext('2d');let unmasked=false;
    const veil=()=>{c.globalCompositeOperation='source-over';c.fillStyle='#aabbc7';c.fillRect(0,0,508,336);unmasked=false};
    function reveal(x,y){
      c.globalCompositeOperation='destination-out';c.beginPath();c.arc(x*508,y*336,46,0,2*Math.PI);c.fill();
      if(!unmasked&&Math.abs(x-.5)<.09&&Math.abs(y-.785)<.105){unmasked=true;all('.w-controls button').forEach(b=>b.disabled=false);timer(veil,1000)}
    }
    veil();scan(cv,reveal);
    add('امسح موضع اللوحة',()=>reveal(.5,.785));
    quiz(['713','731','317'],1,'اللوحة ٧٣١. آخر رقم ظلّ ظاهرًا لثانية واحدة.');
    all('.w-controls button').slice(1).forEach(b=>b.disabled=true);
  }
  if(id===108){
    const regions=[[13,'الساحل الممطر',119],[7,'الصحراء الليلية',101],[14,'المكاتب الخافتة',141]];
    board.innerHTML='<div class="rn-regions">'+regions.map(([n,s,to])=>`<a href="#entry-${to}">${frame(n)}<strong>${s}</strong></a>`).join('')+'</div>';
    board.onclick=e=>{if(e.target.closest('a'))api.done()};
  }
  if(id===109){
    const tones=['#101c2d','#12191d','#110f12'];
    board.classList.add('rn-inks');
    ['سماء الصحراء','إسفلت المطر','ظل الاستوديو'].forEach((s,i)=>add(s,()=>{
      scene([7,9,14][i]);finish(s+' · '+tones[i]+' · '+['برودة زرقاء','خضرة خافتة','بنفسجي دافئ'][i]);
    }).style.background=tones[i]);
    scene(7);
    controls.style.background='#66737c';controls.style.padding='20px';
  }
  if(id===110){
    const wind=sound('wind');let n=0;
    scene(6,'<div class="rn-fade"></div><span class="rn-caption"></span>');
    const lines=['حين وصلنا، كان في الخيمة فنجان ثالث.','أبعدت الدلّة عن الضوء لأرى صاحبه.','اهتزّت الفتيلة قبل أن يسمع أحدنا الريح.','في العتمة، أعاد أحدهم الفنجان إلى مكانه.'];
    function show(){
      q('.rn-fade').style.setProperty('--radius',[92,55,29,9][n]+'%');
      q('.rn-caption').textContent=lines[n];
      if(n===3)api.done();
    }
    add('اللقطة التالية',()=>{n=(n+1)%4;show()});
    add('صوت الريح',b=>{if(wind.paused){wind.play().catch(()=>{});b.textContent='إسكات الريح'}else{wind.pause();b.textContent='صوت الريح'}});
    show();
  }
  if(id===111){
    const seen=catCases.filter(n=>store('cat'+n,false));
    board.innerHTML='<div class="rn-regions">'+catCases.map((n,i)=>`<a href="#entry-${n}">${frame([4,5,15][i])}<strong>${['آخر صور الطائف','المحطّة','صندوق البريد'][i]} ${seen.includes(n)?'✓':''}</strong></a>`).join('')+'</div>';
    finish(seen.length===3?'اكتملت المراقبة. ثلاثة أماكن، وعينان هما الشاهد الوحيد.':'رُصد في '+seen.length+' من 3 مواقع. افتح الصورة، ثم عُد إلى هنا.',seen.length===3);
  }
  if(id===112){
    scene(6);
    const usb=add('',()=>finish('ذاكرة USB قرب الفانوس. استُحدثت بعد تاريخ الصورة المزعوم.'),board);
    usb.className='rn-usb';usb.ariaLabel='افحص القطعة المعدنية';
    usb.innerHTML='<svg viewBox="0 0 60 25"><path d="M31 5h27v15H31" fill="#acb6bd"/><rect x="2" y="1" width="35" height="23" rx="5" fill="#232536"/><path d="M41 9h6m-6 7h6" stroke="#202328" stroke-width="3"/><circle cx="11" cy="12" r="3" fill="#66defe"/></svg>';
    add('تلميح',()=>finish('فتّش النصف السفلي، يسار الفانوس.',false));
  }
  if(id===113){
    scene(1,'<div class="rn-haze"></div>');
    const fog=q('.rn-haze'),values=[25,10,20];
    const change=()=>{
      fog.style.background=`linear-gradient(${100+values[0]}deg,rgba(208,218,231,${values[1]/125}),transparent),linear-gradient(0deg,rgba(184,120,65,${values[2]/120}),transparent)`;
      fog.style.animationDuration=(10-values[0]/11)+'s';
      finish(['الريح تدفع الضباب عبر المسار.','تكاثف البخار وأخفى آخر الضوء.','اختلط غبار الرمل بضوء المصابيح.'][values.indexOf(Math.max(...values))]);
    };
    ['الريح','الرطوبة','الغبار'].forEach((name,i)=>range(name,0,100,values[i],v=>{values[i]=v;change()}));
  }
  if(id===114){
    scene(8,'<i class="rn-flash"></i><div class="rn-scope"></div>');
    const mask=q('.rn-scope');let x=.32,y=.63;
    const move=(a,b)=>{
      x=a;y=b;mask.style.background=`radial-gradient(circle at ${x*100}% ${y*100}%,#7afa8d21 0 13%,#aee8aa85 13.2%,#01080aef 13.7%)`;
    };
    move(x,y);scan(mask,move);
    const sx=range('أفقي',0,100,32,v=>move(v/100,y)),sy=range('رأسي',0,100,63,v=>move(x,v/100));
    on(mask,'pointermove',()=>{sx.value=x*100;sy.value=y*100});
    add('ثبّت الموقع',()=>{const ok=Math.hypot(x-.857,(y-.124)*.66)<.118;finish(ok?'هوائي فوق الجبل. الوميض صادر من برج المراقبة.':'لم يظهر المصدر داخل العدسة بعد.',ok)});
  }
  if(id===115){
    board.classList.add('rn-doors');
    const opened=new Set();
    const texts=['مفتاح يسقط كلما اقتربتَ من الباب.','المصعد هنا لا يتوقّف إلا عند المطر.','خلف الصدأ رائحة قهوة طازجة.','لدقيقة كاملة ظلّ الهاتف يرنّ بلا سلك.','رسالة تحت الباب بلا أثر للأقدام.','يظهر أسفل الفولاذ ضوء آلة العرض.','خلف ضلفتَي الخشب كرسيان ونافذة مفتوحة.'];
    texts.forEach((text,i)=>{
      const b=add('',()=>{
        opened.add(i);b.setAttribute('aria-pressed','true');
        finish('الباب '+(i+1)+' · '+text+'\n'+opened.size+' / 7',opened.size===7);
      },board);
      b.innerHTML=door(i)+'<bdi>0'+(i+1)+'</bdi>';
      b.ariaLabel='الباب '+(i+1);
    });
  }
  if(id===116){
    board.innerHTML='<video controls playsinline preload="none" poster="./noir/stills/16.webp" src="./noir/dusk.mp4"></video>';
    q('video').onended=api.done;
    controls.innerHTML='<a download="Raven-Dusk.mp4" href="./noir/dusk.mp4">تنزيل الانتقال · MP4</a>';
  }
  if(id===117){
    scene(17,'<div class="rn-obstruction"></div><i class="rn-marker"></i>');
    const wall=q('.rn-obstruction');
    const input=range('موضع الكاميرا بالدرجات',-30,30,-15,v=>{
      wall.style.left=(49+v*1.5)+'%';message.textContent='زاوية '+v+'°';
    });
    input.oninput();
    add('الصورة القديمة',b=>{
      wall.hidden=!wall.hidden;
      b.textContent=wall.hidden?'الصورة الحديثة':'الصورة القديمة';
    });
    add('ثبّت زاوية الشاهد',()=>{
      const ok=!wall.hidden&&Math.abs(+input.value-12)<=2;
      finish(ok?'اقترب الحاجز من العدسة فحجب البرج داخل الإطار. لم يُهدم المبنى.':'في الصورة الحديثة، غطِّ البرج عند العلامة الذهبية بالحاجز القريب.',ok);
    });
    finish('كان البرج داخل العلامة الذهبية. أين يجب أن تقف حتى يخفيه الحاجز الجديد؟',false);
  }
  if(id===118){
    scene(15);cat(id,board,finish);
    const today=new Date(),dates=[-3,1,0].map(n=>{const d=new Date(today);d.setDate(d.getDate()+n);return day(d)});
    const letters=['الطريق سالك حتى الكيلومتر الثاني عشر.','لا تعد إلى الكشك عند فتحه غدًا.','وصلت الطرود قبل إقفال البوابة.'];
    const opened=new Set();let active;
    dates.forEach((date,i)=>add('✉  '+(i+1),b=>{
      active=i;opened.add(i);
      b.textContent=date;
      finish(letters[i]+'\nطابع البريد · '+date+'\nتاريخ اليوم · '+day(today),false);
    }));
    add('اختر الظرف المفتوح',()=>{
      if(opened.size<3)return finish('افتح الأظرف الثلاثة قبل إصدار الحكم.',false);
      finish(active===1?'الظرف الثاني يحمل تاريخ الغد. لم تصل تلك الوردية بعد.':'تاريخ هذا الظرف ليس بعد اليوم. افتح ظرفًا آخر.',active===1);
    });
  }
  if(id===119){
    scene(9,'<i class="rn-line"></i>');
    add('خط سطح الماء',()=>q('.rn-line').classList.toggle('visible'));
    quiz(['مصدر ضوء ثانٍ','انعكاس'],1,'الدائرة السفلية تنكسر عند تموّجات الماء. مصدر الضوء على الجدار.');
  }
  if(id===120){
    album(notes);
    const book=document.createElement('a');book.href='./noir/lookbook.pdf';book.download='RAVEN-Lookbook.pdf';book.textContent='الكتيّب الكامل · PDF';controls.append(book);
    const p=document.createElement('p');p.textContent='الأبعاد البؤرية مقترحات للتصوير مستوحاة من اللوحات المولّدة.';root.append(p);
  }
}

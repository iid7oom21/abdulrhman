// Times on the original hotel recording. Each pause separates two digits.
const bells=[[1.26,1.67,2.09],[3.76],[5.4,5.8,6.19,6.55,6.96,7.35,7.77]];
const digits=s=>s.trim().replace(/[٠-٩۰-۹]/g,ch=>String(ch.charCodeAt(0)&15));
const clock=n=>'00:'+String(Math.floor(n)).padStart(2,'0');

export function mount(root,{en=false,signal,hold=()=>{}}){
  const t=(ar,eng)=>en?eng:ar;
  const title=t('مفتاح النزيل','The Guest Key');
  const turn=t('أدِر البطاقة','Turn the tag');
  const listen=t('اسمع التسجيل','Play recording');
  const replay=t('من البداية','Replay');
  const extension=bells.map(group=>group.length).join('');
  const field=(name,caption)=>`<label>${caption}<input name="${name}" autocomplete="off" maxlength="3" inputmode="numeric" dir="ltr" placeholder="···" spellcheck="false"></label>`;
  root.innerHTML=`<article class="bk-case" dir="${en?'ltr':'rtl'}" lang="${en?'en':'ar'}">
    <header class="bk-head">
      <span class="bk-kicker" dir="ltr">NIGHT DESK <i></i> 02:41</span>
      <h1>${title}</h1>
    </header>
    <button type="button" class="bk-photo" aria-pressed="false">
      <span class="bk-frame" aria-hidden="true">
        <img src="./bell/key.webp" alt="" draggable="false" fetchpriority="high">
        <span class="bk-plate"><img src="./bell/key.webp" alt="" draggable="false"></span>
      </span>
      <span class="bk-turn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7a9 9 0 1 0 .8 8M20 2v6h-6"/></svg>${turn}</span>
    </button>
    <div class="bk-console">
      <p>${t('المطر حبسَك عند الاستقبال. وجدتَ مفتاحًا وتسجيلًا تركه موظّف الليل. وصيّته الوحيدة «اتصل بالنزيل قبل أن تصعد».',
        'Rain has stranded you at reception. The night clerk left a key, a recording, and one instruction. “Call the guest before you go upstairs.”')}</p>
      <details class="bk-clue">
        <summary>${t('تلميح البطاقة','Tag hint')}</summary>
        <p>${t('راقب الفنجان المحفور. إلى أين يتّجه البخار؟ اقرأ الرقم حين يصعد البخار فوق الفنجان.',
          'Find the engraved cup. Read the number when the steam rises above the cup.')}</p>
      </details>
      <section class="bk-player" aria-label="${listen}">
        <div class="bk-caption"><span>${t('جرس الاستقبال','Reception bell')}</span><bdi dir="ltr">00:00 / 00:10</bdi></div>
        <audio preload="metadata" src="./bell/line.mp3"></audio>
        <div class="bk-scope" dir="ltr" aria-hidden="true">
          ${bells.map((group,i)=>`<span data-sequence="${i}"></span>`).join('')}
        </div>
        <div class="bk-bar"><i></i></div>
        <div class="bk-controls">
          <button class="bk-play" type="button">${listen}</button>
          <button class="bk-replay" type="button">${replay}</button>
        </div>
        <p>${t('عُدّ الرنّات في كل مجموعة. كل وقفة طويلة تفصل رقمين من التحويلة.',
          'Count the rings in each group. A long pause separates digits of the extension.')}</p>
        <details class="bk-script">
          <summary>${t('اقرأ وصف التسجيل','Read sound description')}</summary>
          <p>${t('مطر، ثم ثلاث رنّات متقاربة. وقفة. رنّة واحدة. وقفة أخرى. سبع رنّات، ثم ينقطع الخطّ.',
            'Rain, then three quick chimes. A pause. One chime. Another pause. Seven chimes, then the line goes dead.')}</p>
        </details>
      </section>
      <form class="bk-form" novalidate>
        ${field('room',t('رقم الغرفة','Room number'))}
        ${field('line',t('التحويلة','Extension'))}
        <button class="bk-call" type="submit">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8C7 3 17 3 22 8l-1 4-5-2V8a15 15 0 0 0-8 0v2l-5 2zM9 12h6l5 5v3H4v-3z"/></svg>
          ${t('اتصل بالنزيل','Call the guest')}
        </button>
      </form>
      <p class="bk-alert" role="status"></p>
    </div>
    <section class="bk-ending" hidden>
      <span class="bk-kicker" dir="ltr">02:42 <i></i> ${t('الخطّ مفتوح','CONNECTED')}</span>
      <h2 tabindex="-1">${t('ردّ النزيل بصوتك.','Your voice answers.')}</h2>
      <p>${t('«خذ المفتاح واصعد. أنا أراك من النافذة».','“Take the key and come up. I can see you from the window.”')}</p>
      <p>${t('تقلّب سجلّ الفندق. أمام الغرفة 891 اسمك وتوقيعك، ووقت وصولك غدًا. لقد اتصلت بغرفتك.',
        'You open the hotel register. Beside room 891 are your name and signature. Check-in is tomorrow. You just called your own room.')}</p>
      <p>${t('تضع السماعة. في الزجاج المبتلّ، ما زال انعكاسك يتكلّم.',
        'You hang up. In the rain-streaked glass, your reflection keeps talking.')}</p>
      <a class="bk-call" href="#patrol">${t('العب الوردية الأخيرة','Play The Last Shift')}</a>
      <button class="bk-reset" type="button">${t('أعد المحاولة','Play again')}</button>
    </section>
  </article>`;
  const q=s=>root.querySelector('.bk-'+s);
  const photo=q('photo'),player=q('player'),audio=player.querySelector('audio');
  const form=q('form'),{room,line}=form.elements;
  const play=q('play'),scope=q('scope'),story=q('ending');
  const groups=[...scope.children];
  const status=q('alert');
  let flipped=false,frame,held=false,solved=false;
  const on=(node,event,fn)=>node.addEventListener(event,fn,{signal});
  function turnKey(value){
    flipped=value;
    photo.setAttribute('aria-pressed',String(flipped));
    const desc=flipped?t('بطاقة حمراء. تظهر ٨٩١ والفنجان أسفل الأرقام.','Red tag showing 891 with a cup below the digits.'):
      t('بطاقة حمراء. تظهر ١٦٨ وعلامة صغيرة فوق الأرقام.','Red tag showing 168 with a small mark above the digits.');
    photo.setAttribute('aria-label',turn+' · '+desc);
    status.textContent='';
  }
  turnKey(false);
  on(photo,'click',()=>turnKey(!flipped));
  function duck(active){
    if(held!==active){held=active;hold(active)}
  }
  function paint(){
    const time=audio.currentTime||0;
    q('caption').querySelector('bdi').textContent=clock(Math.min(10,time))+' / 00:10';
    q('bar').firstChild.style.width=Math.min(time*10,100)+'%';
    bells.forEach((times,index)=>{
      const marks=groups[index];
      const count=times.filter(at=>time>=at).length;
      if(marks.childElementCount!==count){
        marks.replaceChildren(...Array.from({length:count},()=>document.createElement('i')));
      }
      marks.classList.toggle('bk-lit',times.some(at=>time>=at&&time<at+.16));
    });
  }
  function animate(){
    paint();
    if(!audio.paused&&!signal.aborted)frame=requestAnimationFrame(animate);
  }
  function stop(){
    cancelAnimationFrame(frame);duck(false);paint();
    play.textContent=audio.ended?t('اسمع مجدّدًا','Play again'):audio.currentTime?t('تابع التسجيل','Resume'):listen;
  }
  function unavailable(){
    stop();
    q('script').open=true;
    status.textContent=t('تعذّر تشغيل الصوت. افتح وصف الرنّات.','The recording is unavailable. Use the sound description.');
  }
  function start(restart=false){
    if(restart||audio.ended)audio.currentTime=0;
    audio.play().catch(e=>{if(!signal.aborted&&e.name!=='AbortError')unavailable()});
  }
  on(audio,'play',()=>{
    cancelAnimationFrame(frame);duck(true);animate();
    play.textContent=t('إيقاف مؤقّت','Pause');
  });
  on(audio,'pause',stop);
  on(audio,'ended',stop);
  on(audio,'error',unavailable);
  on(audio,'timeupdate',paint);
  on(play,'click',()=>audio.paused?start():audio.pause());
  on(q('replay'),'click',()=>start(true));
  function clear(){
    room.removeAttribute('aria-invalid');line.removeAttribute('aria-invalid');
    status.textContent='';
  }
  function warn(input,message){
    status.textContent=message;
    input.setAttribute('aria-invalid','true');
    input.focus();input.select();
  }
  const started=()=>window.RavenCheckpoint?.({id:'bell',slot:q('case'),state:'playing'});
  started();
  on(form,'input',clear);
  on(form,'submit',event=>{
    event.preventDefault();
    if(solved)return;
    clear();
    const roomNo=digits(room.value),ext=digits(line.value);
    for(const [input,n] of [[room,roomNo],[line,ext]]){
      if(!/^\d{3}$/.test(n))return warn(input,t('أدخل ثلاث خانات رقمية في كل حقل.','Enter three digits in each field.'));
    }
    if(roomNo!=='891')return warn(room,roomNo==='168'?
      t('لا توجد غرفة بهذا الرقم. افحص اتجاه العلامة على البطاقة.','No such room. Check the orientation of the symbol on the tag.'):
      t('رقم الغرفة غير موجود في السجلّ. راجع البطاقة.','Room not listed. Look closely at the tag.'));
    if(ext!==extension)return warn(line,t('الغرفة مسجّلة، لكن التحويلة لا توصل إليها. عُدّ كل مجموعة وحدها.',
      'Room found, but this extension does not connect. Count each group separately.'));
    solved=true;audio.pause();stop();turnKey(true);q('console').hidden=true;
    window.RavenCheckpoint?.({id:'bell',slot:story,state:'finished',award:'bell',title,tier:'gold'});
    story.hidden=false;story.querySelector('h2').focus({preventScroll:true});story.scrollIntoView({block:'nearest'});
  });
  on(q('reset'),'click',()=>{
    form.reset();clear();turnKey(false);audio.currentTime=0;stop();
    solved=false;story.hidden=true;q('console').hidden=false;started();
    q('clue').open=q('script').open=false;
    photo.focus();q('case').scrollIntoView({block:'start'});
  });
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(frame);duck(false);audio.pause();audio.removeAttribute('src');audio.load();
  },{once:true});
}

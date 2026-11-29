// Original bilingual training call. Local eSpeak NG narration with a generated 220 Hz hum
// and a 5.3–6.5 kHz noise band mixed into the audio files. No microphone is used.
const duration = 17;
const lines = [
  {at:0.25, ar:['آلو…','آلو. هنا غرفة العرض.','آلو. هنا غرفة العرض.'], en:['Hello…','Hello. Projection booth here.','Hello. Projection booth here.']},
  {at:3.4, ar:['…','غيّرنا مكان…','غيّرنا مكان التسليم.'], en:['…','The handover…','The handover has moved.']},
  {at:6.4, ar:['… البكرة …','خذ البكرة إلى شباك…','خذ البكرة إلى شباك التذاكر.'], en:['… reel …','Take the reel to the … window.','Take the reel to the ticket window.']},
  {at:10.45, ar:['…','بعد …','بعد جرس الإغلاق.'], en:['…','After …','After the closing bell.']},
  {at:13.35, ar:['…','كلمة التحقّق …','كلمة التحقّق: مرساة.'], en:['…','Verification word …','Verification word: anchor.']}
];
const places = [
  ['booth','غرفة العرض','Projection booth'], ['pier','رصيف البريد','Mail pier'], ['window','شباك التذاكر','Ticket window']
];
const words = [
  ['lamp','مصباح','Lamp'], ['anchor','مرساة','Anchor'], ['key','مفتاح','Key']
];
const times = [
  ['break','قبل الاستراحة','Before the interval'], ['bell','بعد جرس الإغلاق','After the closing bell'], ['open','عند فتح الأبواب','When the doors open']
];

export function restoreCall(raw = {}) {
  if (!raw || raw.version !== 1) raw = {};
  return {
    version:1, dial:Number.isInteger(raw.dial) && raw.dial>=0 && raw.dial<=8 ? raw.dial : 0,
    lowpass:raw.lowpass===true, reviewed:raw.reviewed===true,
    position:Number.isFinite(raw.position)&&raw.position>=0&&raw.position<=duration ? raw.position : 0,
    fullText:raw.fullText===true,
    place:places.some(([id])=>id===raw.place) ? raw.place : '',
    time:times.some(([id])=>id===raw.time) ? raw.time : '',
    word:words.some(([id])=>id===raw.word) ? raw.word : '',
    submitted:words.some(([id])=>id===raw.word) && raw.reviewed===true && raw.submitted===true && places.some(([id])=>id===raw.place) && times.some(([id])=>id===raw.time)
  };
}

// The display estimates residual interference from the same filter settings as playback.
// It is a game readability indicator, not a calibrated measure of speech intelligibility.
export function reception(dial, lowpass) {
  const centre = 140+20*dial;
  const cut = lowpass ? 2600 : 10000;
  const difference = centre*centre-220*220;
  const hum = Math.abs(difference)/Math.hypot(difference,centre*220/4);
  const hiss = 1/Math.sqrt(1+(6000/cut)**4);
  const clarity = Math.round(100*(1-.57*hum-.43*hiss));
  return {centre,cut,hum,hiss,clarity,level:clarity>=78 ? 2 : clarity>=38 ? 1 : 0};
}
export function connectReceiver(audio, source, settings) {
  const notch=audio.createBiquadFilter();notch.type='notch';notch.Q.value=4;notch.frequency.value=settings.centre;
  const lp=audio.createBiquadFilter();lp.type='lowpass';lp.Q.value=-3;lp.frequency.value=settings.cut;
  source.connect(notch).connect(lp).connect(audio.destination);
  return {notch,lp};
}
export function readCall(dial, lowpass,lang) {
  const {level}=reception(dial,lowpass);
  return lines.map(line=>({at:line.at,text:line[lang==='en'?'en':'ar'][level]}));
}
export function dispatchVerdict(place,time,word) {
  return {placeOK:place==='window',timeOK:time==='bell',wordOK:word==='anchor'};
}

function element(tag,text,cls) {
  const result=document.createElement(tag);
  if(text!=null) result.textContent=text;
  if(cls) result.className=cls;
  return result;
}
function button(key,label,handler,cls) {
  const control=element('button',label,cls);
  control.type='button';control.dataset.call=key;control.addEventListener('click',handler);
  return control;
}

export default function lastCall(ctx) {
  const {t}=ctx, lang=ctx.lang==='en'?'en':'ar';
  let state=restoreCall(ctx.load(ctx.route,null));
  const persist=()=>ctx.save(ctx.route,state);
  const num=(v,digits=0)=>new Intl.NumberFormat(lang==='ar'?'ar-u-nu-arab':'en',{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(v);
  const bench=element('article',null,'report-game last-call');bench.dataset.callGame='';
  const title=element('h1',t('المكالمة الأخيرة','The Last Call'));
  const intro=element('p',t('آخر وردية في سينما المرفأ. انقطع خط السنترال أثناء نقل بكرة. صفِّ التسجيل لتستعيد كلمة التحقّق التي يهمس بها المتصل في النهاية، ثم أكّد تعليمات التسليم.','The harbour cinema is closing. The switchboard cut out during a reel transfer. Clean up this training recording to recover the final whispered passphrase, then confirm the handover.'),'report-lead');
  const consoleBox=element('section',null,'call-console');
  const head=element('header',null,'call-head');
  head.append(element('h2',t('تسجيل السنترال','Switchboard recording')));
  const position=element('output');position.dataset.callClock='';position.setAttribute('aria-live','off');head.append(position);
  const timeline=element('progress');timeline.max=duration;timeline.value=0;
  timeline.setAttribute('aria-label',t('موضع التسجيل','Recording position'));
  const meters=element('div',null,'call-meters');
  function meter(name) {
    const label=element('label',name),value=element('meter');
    value.min=0;value.max=100;value.value=100;label.append(value);meters.append(label);return value;
  }
  const humMeter=meter(t('الطنين المتبقي','Hum remaining'));
  const hissMeter=meter(t('الوشوشة المتبقية','Hiss remaining'));
  const tuning=element('section',null,'call-tuning');
  const dialLabel=element('label',t('مركز مرشّح الطنين','Hum rejection frequency'));
  const dial=element('input');dial.type='range';dial.min='0';dial.max='8';dial.step='1';dial.dataset.call='dial';
  const frequency=element('output');dialLabel.append(frequency,dial);
  const cutoff=element('input');cutoff.type='checkbox';cutoff.dataset.call='filter';
  const filterLabel=element('label',null,'call-filter');filterLabel.append(cutoff,document.createTextNode(t('خفّف الوشوشة العالية','Reduce high hiss')));
  const guide=element('p',t('على الشريط طنين ثابت عند ٢٢٠ هرتز ووشوشة حادّة. اضبط المرشّح واقرأ أثره في الكلمات.','The tape carries a steady 220 Hz hum and a high hiss. Adjust the filters and read the words you recover.'));
  const clarity=element('output',null,'call-clarity');clarity.dataset.callClarity='';
  tuning.append(dialLabel,filterLabel,guide,clarity);
  const transport=element('div',null,'call-transport');
  const listen=button('listen',t('استمع للتسجيل','Listen to the recording'),()=>start('sound'),'report-action');
  const silent=button('silent',t('شغّل صامتًا','Play silently'),()=>start('silent'));
  const pause=button('pause',t('إيقاف مؤقت','Pause'),()=>halt());
  const read=button('read',t('اقرأ التفريغ الآن','Read the signal now'),()=>{
    halt();state.reviewed=true;state.fullText=true;persist();fullText=true;feedback.textContent='';paint();
  });
  transport.append(listen,silent,pause,read);
  const feedback=element('p',null,'call-status');feedback.setAttribute('role','status');
  consoleBox.append(head,timeline,meters,tuning,transport,feedback);
  const log=element('section',null,'call-log report-card');
  log.append(element('h2',t('التفريغ الزمني','Timed transcript')));
  const list=element('ol');list.dataset.callTranscript='';
  const textNodes=lines.map(line=>{
    const li=element('li');const when=element('time',num(line.at,2)+' '+t('ث','s'));
    const text=element('span');li.append(when,text);list.append(li);return {li,text};
  });
  log.append(list);
  const decision=element('form',null,'call-dispatch report-card');decision.append(element('h2',t('أرسل تعليمات التسليم','Dispatch the reel')));
  const choices=element('div',null,'report-grid call-choices');
  function choice(key,ar,en,items) {
    const label=element('label',t(ar,en));const select=element('select');select.dataset.call=key;
    for(const [id,a,e] of [['','اختر…','Choose…'],...items]) {
      const option=element('option',t(a,e));option.value=id;select.append(option);
    }
    select.value=state[key];
    select.onchange=()=>{state[key]=select.value;state.submitted=false;persist();paint();};
    label.append(select);choices.append(label);return select;
  }
  const word=choice('word','كلمة التحقّق','Verification word',words);
  const place=choice('place','مكان التسليم','Handover point',places);
  const time=choice('time','موعد التسليم','Handover time',times);
  const submit=element('button',t('أكّد الإرسال','Confirm dispatch'),'report-action');submit.type='submit';submit.dataset.call='send';
  const result=element('div',null,'report-result call-result');result.tabIndex=-1;result.dataset.callResult='';
  const again=button('again',t('أعد ضبط السنترال','Reset the switchboard'),()=>{
    halt();state=restoreCall();persist();elapsed=0;fullText=false;place.value='';time.value='';word.value='';feedback.textContent='';paint();dial.focus();
  });
  decision.append(choices,submit,result,again);
  decision.onsubmit=event=>{
    event.preventDefault();
    if(!state.reviewed||!state.place||!state.time||!state.word)return;
    halt();state.submitted=true;persist();paint();result.focus();
  };
  bench.append(title,intro,consoleBox,log,decision);ctx.root.replaceChildren(bench);
  let elapsed=state.position, timer=0, started=0, soundStarted=0, mode='', fullText=state.fullText, disposed=false, generation=0;
  let ac,buf,source,notch,lp,request,audible=false;
  function hostSound(on) {
    if(on===audible)return;
    audible=on;
    try {
      const other=[...document.querySelectorAll('audio,video')].some(e=>!e.paused&&!e.ended&&!e.muted&&!e.error&&e.volume>0);
      window.parent.RavenSite?.setMediaActive?.(window,document,on||other);
    } catch { /* A standalone switchboard does not require a parent player. */ }
  }
  function setFilters(){
    const info=reception(state.dial,state.lowpass);
    if(notch) notch.frequency.setTargetAtTime(info.centre,ac.currentTime,.02);
    if(lp) lp.frequency.setTargetAtTime(info.cut,ac.currentTime,.02);
  }
  function activeTime(){
    const seconds=mode==='sound' ? ac.currentTime-soundStarted : (performance.now()-started)/1000;
    return Math.min(duration,Math.max(0,seconds));
  }
  function halt(){
    generation++;
    if(mode==='sound'||mode==='silent') {
      elapsed=activeTime();state.position=elapsed;state.fullText=fullText;persist();
    }
    clearTimeout(timer);mode='';
    if(request) {request.abort();request=null;}
    if(source) {source.onended=null;try{source.stop();}catch{}source.disconnect();source=null;}
    if(notch){notch.disconnect();notch=null;}if(lp){lp.disconnect();lp=null;}
    hostSound(false);
    if(!disposed)paint();
  }
  function tick(){
    if(disposed||!mode)return;
    elapsed=activeTime();
    if(elapsed>=duration){fullText=true;halt();elapsed=duration;paint();return;}
    paintTime();timer=window.setTimeout(tick,120);
  }
  async function start(next){
    halt();
    if(elapsed>=duration-.05 || fullText)elapsed=0;
    fullText=false;feedback.textContent='';
    const own=++generation;
    try {
      if(next==='sound'){
        mode='preparing';paint();
        const AudioSystem=window.AudioContext||window.webkitAudioContext;
        if(!AudioSystem)throw Error('audio');
        ac ||= new AudioSystem();await ac.resume();
        if(own!==generation||disposed)return;
        if(!buf){
          request=new AbortController();
          const response=await fetch(new URL('./last-call-'+lang+'.mp3',import.meta.url),{signal:request.signal});
          if(!response.ok)throw Error('recording');
          const decoded=await ac.decodeAudioData(await response.arrayBuffer());
          if(own!==generation||disposed)return;
          buf=decoded;request=null;
        }
        source=ac.createBufferSource();source.buffer=buf;
        ({notch,lp}=connectReceiver(ac,source,reception(state.dial,state.lowpass)));
        source.start(0,elapsed);hostSound(true);
      }
      mode=next;started=performance.now()-elapsed*1000;
      if(next==='sound')soundStarted=ac.currentTime-elapsed;
      state.reviewed=true;state.fullText=false;state.position=elapsed;persist();
      paint();tick();
    }catch{
      if(own!==generation||disposed)return;
      halt();feedback.textContent=t('تعذّر تشغيل الصوت. أعد الاستماع أو شغّل التفريغ الصامت.','Audio could not play. Retry listening or use silent playback.');
    }
  }
  function paintTime(){
    position.textContent=num(elapsed,1)+' / '+num(duration)+' '+t('ث','s');timeline.value=elapsed;
    const transcript=readCall(state.dial,state.lowpass,lang);
    textNodes.forEach(({li,text},index)=>{
      const visible=fullText||elapsed>=lines[index].at;
      const next=visible ? transcript[index].text : '—';
      if(text.textContent!==next)text.textContent=next;
      li.toggleAttribute('data-current',!fullText&&visible&&elapsed<(lines[index+1]?.at??duration));
    });
  }
  function paint(){
    const signal=reception(state.dial,state.lowpass);
    humMeter.value=Math.round(signal.hum*100);hissMeter.value=Math.round(signal.hiss*100);
    dial.value=String(state.dial);cutoff.checked=state.lowpass;
    frequency.textContent=num(signal.centre)+' '+t('هرتز','Hz');dial.setAttribute('aria-valuetext',frequency.textContent);
    clarity.textContent=t('وضوح الكلمات ','Word clarity ')+num(signal.clarity)+(lang==='ar'?'٪':'%');
    bench.dataset.callPlayback=mode||'stopped';
    listen.textContent=mode==='preparing' ? t('جارٍ فتح التسجيل…','Opening recording…') : t('استمع للتسجيل','Listen to the recording');
    listen.disabled=mode==='sound'||mode==='preparing';silent.disabled=mode==='silent';pause.disabled=!mode;
    paintTime();
    submit.disabled=!state.reviewed||!state.place||!state.time||!state.word;
    result.hidden=!state.submitted;
    if(state.submitted){
      const {placeOK,timeOK,wordOK}=dispatchVerdict(state.place,state.time,state.word);
      result.dataset.solved=String(placeOK&&timeOK&&wordOK);
      const selected=id=>[...places,...times,...words].find(x=>x[0]===id);
      const selectedLabel=id=>{const [,ar,en]=selected(id);return t(ar,en);};
      const outcome=placeOK&&timeOK&&wordOK ? t('اعتمد السنترال كلمة «مرساة». وصلت البكرة إلى الشباك بعد الجرس.','The switchboard accepted “anchor.” The reel reached the window after the bell.')
        : t('راجع تعليمات التسليم.','Review the handover instructions.');
      const proof=(ok,at,quote)=>ok ? t('يؤكده التسجيل عند ','Confirmed at ')+num(at,2)+' '+t('ث','s')+' · «'+quote+'»'
        : t('أعد تفحّص العبارة عند ','Recheck the line at ')+num(at,2)+' '+t('ث','s');
      result.replaceChildren(element('h3',outcome),
        element('p',selectedLabel(state.word)+' — '+proof(wordOK,lines[4].at,lines[4][lang][2])),
        element('p',selectedLabel(state.place)+' — '+proof(placeOK,lines[2].at,lines[2][lang][2])),
        element('p',selectedLabel(state.time)+' — '+proof(timeOK,lines[3].at,lines[3][lang][2])));
    }else{delete result.dataset.solved;result.replaceChildren();}
  }
  dial.oninput=()=>{state.dial=Number(dial.value);setFilters();persist();paint();};
  cutoff.onchange=()=>{state.lowpass=cutoff.checked;setFilters();persist();paint();};
  const onVisibility=()=>{if(document.hidden)halt();};
  document.addEventListener('visibilitychange',onVisibility);
  const leave=()=>{if(disposed)return;disposed=true;halt();ac?.close().catch(()=>{});document.removeEventListener('visibilitychange',onVisibility);window.removeEventListener('pagehide',leave);};
  ctx.onCleanup(leave);window.addEventListener('pagehide',leave);
  paint();
}

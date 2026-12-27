// The archive uses one media element. Extra processing is attached only to its existing graph.
export function installMix({audio, picker, tracks, prep, graph, current, choose}) {
  const panel = document.querySelector('.music-settings-panel');
  if (!panel || !picker) return;
  const info = document.createElement('button');
  info.type='button';info.id='music-explain';info.textContent='?';
  info.setAttribute('aria-expanded','false');
  info.setAttribute('aria-controls','music-tip');
  const tip=document.createElement('p');
  tip.id='music-tip';tip.hidden=true;
  const cinematic=panel.querySelector('.music-cinematic');
  const line=document.createElement('div');line.className='mix-line';
  cinematic.before(line);line.append(cinematic,info);line.after(tip);
  info.onclick=()=>{tip.hidden=!tip.hidden;info.setAttribute('aria-expanded',String(!tip.hidden))};
  const box=document.createElement('details');box.className='mix-tools';
  box.innerHTML=`<summary></summary>
    <label><span></span><select id="music-mood"></select></label>
    <label><input type="checkbox" id="music-fade"><span></span><output id="fade-count" aria-live="polite"></output></label>
    <label><input type="checkbox" id="music-scope"><span></span></label>
    <canvas width="608" height="108" role="img" hidden></canvas><small role="status"></small>`;
  panel.append(box);
  const select=box.querySelector('select'),fade=box.querySelector('#music-fade');
  const scope=box.querySelector('#music-scope'),canvas=box.querySelector('canvas');
  const notice=box.querySelector('small'),ctx=canvas.getContext('2d');
  const labels=box.querySelectorAll('span'),counter=box.querySelector('output');
  const moodLabels=[['كل الأغاني','All tracks'],['تحقيق هادئ','Quiet investigation'],['توتر ليل','Night tension'],['نهاية عرض','Closing credits']];
  const lists=[tracks.map((_,i)=>i),[0,4,6,7,12,13],[5,8,9,11,15,17],[1,2,3,10,14,16]];
  let mood=0,fades=0,analyser,samples,timer,cycle,frame,last=0,inTail=false;
  const english=()=>document.documentElement.lang==='en';
  const say=(ar,en)=>english()?en:ar;
  try {fade.checked=localStorage.getItem('raven.mix.fade')==='on'} catch {}
  function update(){
    const index=current();
    if(!lists[mood].includes(index) && !timer)mood=0;
    const key=mood+':'+english();
    if(select.dataset.key!==key){
      select.dataset.key=key;
      select.replaceChildren(...moodLabels.map(([ar,en],i)=>new Option(say(ar,en),i)));
      select.value=String(mood);
      picker.replaceChildren(...lists[mood].map(i=>new Option((i+1)+'. '+tracks[i].title,i)));
    }
    picker.value=String(index);
    info.ariaLabel=say('كيف يعمل الصوت السينمائي؟','How does cinematic sound work?');
    tip.textContent=say('مع النزول في الصفحة تخفت الترددات العالية تدريجيًا. جرّب التمرير، ثم ألغِ التأثير للمقارنة.','Scroll down to soften the high frequencies. Uncheck the effect to compare.');
    box.querySelector('summary').textContent=say('المزاج وانتقال الصوت','Mood and transitions');
    labels[0].textContent=say('القائمة','Playlist');
    labels[1].textContent=say('أثر الصمت · تلاشي الصوت بين الأغاني','Fade between songs');
    labels[2].textContent=say('عرض طيف الأغنية','Show live spectrum');
    canvas.ariaLabel=say('طيف الترددات أثناء التشغيل','Live frequency spectrum');
    counter.textContent=fade.checked?String(fades):'';
    counter.ariaLabel=say('عدد الانتقالات','Transition count');
  }
  select.onchange=()=>{
    mood=Number(select.value);
    if(!lists[mood].includes(current()))return choose(lists[mood][0]);
    update();
  };
  function step(delta){
    const list=lists[mood];
    return list[(list.indexOf(current())+delta+list.length)%list.length];
  }
  function ramp(value,seconds,from){
    const {master,context}=graph();
    if(!master)return;
    const now=context.currentTime;
    const gain=master.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(from??gain.value,now);
    gain.linearRampToValueAtTime(value,now+seconds);
  }
  function stop(){
    clearTimeout(timer); timer=0;
    if(cycle||inTail)ramp(1,.03);
    cycle=false;inTail=false;
  }
  function transition(callback){
    if(!fade.checked||!graph().master||audio.paused||audio.ended)return false;
    clearTimeout(timer);
    cycle=true;
    ramp(0,.24);
    timer=setTimeout(()=>{timer=0;callback()},255);
    return true;
  }
  function start(){
    if(fade.checked && graph().master){
      cycle=true;inTail=false;
      ramp(0,0);
    }
  }
  audio.addEventListener('playing',()=>{
    if(cycle&&!timer){ramp(1,.45,0);fades++;cycle=false;update()}
    draw();
  });
  audio.addEventListener('timeupdate',()=>{
    if(!fade.checked||!graph().master||cycle||!Number.isFinite(audio.duration))return;
    const left=audio.duration-audio.currentTime;
    if(left<.85 && !inTail && !audio.paused){inTail=true;ramp(0,Math.max(.01,left))}
    if(inTail && left>1)stop();
  });
  audio.addEventListener('error',stop);
  function draw(){
    cancelAnimationFrame(frame);
    if(!box.open||!box.closest('#music-settings').open||!scope.checked||!analyser)return;
    const time=performance.now();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.hasAttribute('data-quiet');
    if(time-last>(reduced?650:50)){
      last=time;
      analyser.getByteFrequencyData(samples);
      ctx.clearRect(0,0,608,108);
      for(let i=0;i<76;i++){
        const h=Math.max(2,samples[Math.floor(Math.pow(i/76,1.6)*samples.length)]/255*100);
        ctx.fillStyle=i<18?'#f1cf95':'#93c8e9';ctx.fillRect(i*8,106-h,5,h);
      }
    }
    if(!audio.paused&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  async function prepare(){
    if(fade.checked||scope.checked)await prep();
    const {source,context,master}=graph();
    if(!master&&(scope.checked||fade.checked)){
      notice.textContent=say('هذا المتصفح لا يدعم المعالجة الصوتية الآن.','Processing unavailable in this browser.');
      return;
    }
    notice.textContent='';
    if(scope.checked&&!analyser){
      analyser=context.createAnalyser();analyser.fftSize=512;
      samples=new Uint8Array(analyser.frequencyBinCount);
      source.connect(analyser);
    }
    canvas.hidden=!scope.checked;
    draw();
  }
  scope.onchange=prepare;
  fade.onchange=()=>{
    try {localStorage.setItem('raven.mix.fade',fade.checked?'on':'off')} catch {}
    if(!fade.checked)stop();
    update();prepare();
  };
  box.ontoggle=()=>{if(box.open)box.scrollIntoView({block:'nearest'});draw()};
  box.closest('#music-settings').addEventListener('toggle',draw);
  document.addEventListener('visibilitychange',draw);
  return {update,step,start,transition,stop,needsGraph:()=>fade.checked||scope.checked};
}

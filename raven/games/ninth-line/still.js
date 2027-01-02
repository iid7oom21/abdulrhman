import { action,icon,portrait } from './view.js?v=apartment-1'

// Only the fictional character has a breath meter. Nothing is recorded.
// Each entry is approach time, listening time and recovery, in seconds.
export const encounters={
  door:{
    title:['تحت الباب','Under the door'],
    opening:['خطوات عند بابي. اختفى الضوء تحت العتبة. لو سمعني، بيعرف إنّي هنا.','Steps at my door. The light beneath it goes dark. If it hears me, it’ll know I’m here.'],
    cue:['لا تتحرّك. الظلّ ثابت عند الباب.','Stay still. The shadow has stopped.'],
    break:['الخطوات تبتعد. خلّ إيفلين تتنفّس.','The footsteps fade. Let Evelyn breathe.'],
    escape:['خطوة أخيرة. رجع الضوء من تحت الباب.','One last step. Light spills under the door again.'],
    sound:'footfall',cycles:[[2.55,2.4,2.15]]
  },
  vault:{
    title:['بين البكرات','Between the reels'],
    opening:['ينسحب شريط من تحت الطاولة. آخره مربوط بحذاءين ما يلمسون الأرض.','A tape unspools under the desk. It’s tied to a pair of shoes that never touch the floor.'],
    cue:['توقّفت البكرة. أحد ينصت.','The reel has stopped. Someone is listening.'],
    break:['البكرة تغطّي صوتك. تنفّسي يا إيفلين.','The reel masks the sound. Breathe, Evelyn.'],
    escape:['يرتفع الحذاءان. الشريط بين يدي.','The shoes rise out of view. The tape is in my hands.'],
    sound:'unspool',cycles:[[2.2,2.55,2.45],[1.95,2.8,2.1]]
  },
  line:{
    title:['الصمت اللي ما يقدر يقلّده','What it cannot copy'],
    opening:['آخذ نَفَس. داخل القناع أحد يتنفّس معي. أبيه يسمع سكوته، ولو لثواني.','I draw breath. Something inside the mask breathes with me. Make it listen to its own silence.'],
    cue:['فتح السماعة. لا تعطيه صوتًا.','The line is open. Give it no sound.'],
    break:['رجع التشويش. خذي نَفَس يا إيفلين.','Static. Take a breath, Evelyn.'],
    escape:['أسمع دقّات قلبه لحاله. الحين أقدر أعكس النبض.','I hear its heart alone. Now I can reverse the pulse.'],
    sound:'wire',cycles:[[2.4,2.8,2.3],[1.8,1.75,2.55],[2.25,3.2,2.1]]
  }
}
export function moment(cycles,elapsed){
  let local=elapsed
  for(let i=0;i<cycles.length;i++){
    for(const [k,len] of cycles[i].entries()){
      if(local<len)return {phase:['approach','hold','rest'][k],i,remain:len-local,fraction:local/len}
      local-=len
    }
  }
  return {phase:'safe',i:cycles.length-1,fraction:1,remain:0}
}
export function listen(box,view,t,sound,storyMode,commit,art){
  const spec=encounters[view.id]
  let state='',clock=0,last=0,elapsed=0,paused=false,held=false,air=1,attempts=0,beat=0,phase
  const button=(name,ar,en,kind='primary')=>action(name,t(ar,en),kind)
  function card(mode){
    cancelAnimationFrame(clock)
    state=mode
    held=false
    const done=mode==='safe',failed=mode==='caught'
    const body=done?spec.escape:failed?['انقطع الصمت. عرف مكاني. أرجع للحظة اللي سبقت الصوت.','It heard me. Back to the instant before I made a sound.']:spec.opening
    const help=t('اضغط مرة لكتم نَفَس إيفلين عند اقتراب الخطر، ومرة ثانية للتنفّس عند ابتعاده.','Tap once to quiet Evelyn as danger approaches. Tap again to breathe when it recedes.')
    const controls=done?button('survive','تابع','Continue'):button('listen-in',failed?'أعد المحاولة':'أنصت',failed?'Try again':'Listen')+((storyMode||attempts>=2)?button('pass-still','تجاوز المواجهة','Skip encounter','soft'):'')
    if(failed){art(view.id==='line'?'hunter':'quiet');sound.play('snap')}
    else if(done){art(view.id==='line'?'heart':view.id==='door'?'locked':'cut');sound.play('release')}
    box.innerHTML='<div class="hush"><article class="hush-card">'+portrait(failed?'echo':'reem')+'<div><h2>'+t(...spec.title)+'</h2><p aria-live="polite">'+t(...body)+'</p></div>'+
      (done?'':'<small>'+help+'</small>')+'<div class="hush-actions">'+controls+'</div></article></div>'
  }
  function showPhase(m){
    phase=m.phase
    if(phase==='safe'){card(phase);return}
    const approach=phase==='approach',danger=phase==='hold'
    const stage=box.querySelector('.hush-live')
    stage.dataset.phase=phase
    stage.querySelector('.phase').textContent=t(...(approach?['يقترب… اكتم نَفَس إيفلين الآن.','It’s coming. Quiet Evelyn now.']:danger?spec.cue:spec.break))
    stage.querySelector('.sequence').textContent=(m.i+1)+' / '+spec.cycles.length
    sound.play(approach?spec.sound:danger?'silence':'release')
    art(approach?view.bg:danger?(view.id==='line'?'hunter':'quiet'):view.bg)
  }
  function showHold(){
    const btn=box.querySelector('[data-action=hold]')
    btn.setAttribute('aria-pressed',String(held))
    btn.innerHTML=icon(held?'silent':'speaker')+t(held?'خلّها تتنفّس':'اكتم نَفَسها',held?'Let her breathe':'Quiet her breath')
  }
  function frame(ts){
    if(state!=='live'||paused)return
    const dt=last?Math.min(.09,(ts-last)/1000):0
    last=ts
    elapsed+=dt
    const m=moment(spec.cycles,elapsed)
    if(phase!==m.phase)showPhase(m)
    if(state!=='live')return
    air=Math.min(1,held?air-dt/6.6:air+dt*.58)
    if((phase==='hold'&&m.fraction>.1&&!held)||air<=0){
      attempts++
      card('caught')
      return
    }
    beat-=dt
    if(beat<=0){
      beat=phase==='hold'?.62:phase==='rest'?1.3:.89
      sound.play('heartBeat')
    }
    const stage=box.querySelector('.hush-live')
    stage.style.setProperty('--phase',m.fraction)
    stage.style.setProperty('--air',Math.max(0,air))
    stage.querySelector('meter').value=air
    clock=requestAnimationFrame(frame)
  }
  function start(){
    state='live';last=0;elapsed=0;air=1;beat=0;phase='';held=false
    box.innerHTML='<div class="hush hush-live"><div class="breath-display">'+
      '<div class="sequence" dir="ltr"></div><p class="phase" aria-live="assertive"></p><div class="phase-bar"></div>'+
      '<label><span>'+t('نَفَس إيفلين','Evelyn’s breath')+'</span><meter min="0" max="1" value="1"></meter></label>'+
      action('hold','','primary')+'</div></div>'
    showHold()
    clock=requestAnimationFrame(frame)
  }
  function select(id){
    if(id==='listen-in'&&state!=='live')start()
    if(id==='hold'&&state==='live'&&!paused){held=!held;showHold();sound.play(held?'silence':'release')}
    if((id==='survive'&&state==='safe')||(id==='pass-still'&&(storyMode||attempts>=2)))commit(view.next)
  }
  card('intro')
  return {
    select,
    guide(enabled){
      storyMode=enabled
      if(state==='intro'||state==='caught')card(state)
    },
    key:code=>{
      if(!['Space','KeyE'].includes(code)||state!=='live')return false
      select('hold');return true
    },
    pause:value=>{
      if(paused===value)return
      paused=value;last=0
      cancelAnimationFrame(clock)
      if(!paused&&state==='live')clock=requestAnimationFrame(frame)
    },
    destroy(){cancelAnimationFrame(clock);state='closed'}
  }
}

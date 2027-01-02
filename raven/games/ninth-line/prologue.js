import { action, icon } from './view.js?v=evelyn-1'

// The two performances have independent cuts. The media clock drives both
// the picture and the words, including when the player mutes the voice.
const ar=[
  [0,'operator','أنا إيفلين كارتر.'],
  [1.46,'operator','أستقبل مكالمات الطوارئ.'],
  [3.78,'deluge','السيل حاصر القرية.'],
  [5.5,'locked','نقلوا البدّالة إلى بيتي.'],
  [7.72,'bolt','وفجأة… انقفل الباب عليّ من الخارج.','bolt'],
  [11.12,'phone','طيّب… لو أنا طلبت النجدة، مين يردّ؟'],
  [14.82,'shadows','لحظة… أسمع خطوات في الممرّ.','footfall'],
  [17.65,'waiting','راح أطرق الباب ثلاث مرّات.'],
  [19.88,'waiting','يمكن يسمعني ويفتح لي.']
]
const en=[
  [0,'operator','I’m Evelyn Carter.'],
  [1.18,'operator','I answer emergency calls.'],
  [2.85,'deluge','When the flood cut off our village,'],
  [4.77,'locked','they moved the switchboard into my flat.'],
  [7.41,'bolt','Now someone’s locked me in. From the outside.','bolt'],
  [10.05,'phone','If I call for help… who picks up?'],
  [12.77,'shadows','Wait… I hear footsteps in the hall.','footfall'],
  [15.43,'waiting','I’ll knock three times.'],
  [16.83,'waiting','Maybe someone will hear me.']
]
export function prologue(box,t,preview,art,sound,finish){
  const cues=t(ar,en)
  const duration=t(22.65,18.75)
  box.innerHTML='<section class="prologue">'+
    '<audio preload="auto" playsinline hidden src="audio/evelyn-'+t('ar','en')+'.mp3"></audio>'+
    '<div class="intro-text"><div class="intro-identity"><i aria-hidden="true"></i>'+t('إيفلين كارتر','Evelyn Carter')+'</div>'+
    '<p aria-live="polite" aria-atomic="true"></p></div>'+
    '<div class="intro-actions">'+
    action('retry-voice',icon('speaker')+t('إعادة الصوت','Replay audio'),'intro-link','hidden')+
    action('skip-intro',(preview?t('رجوع','Back'):t('تخطّي المقدّمة','Skip intro'))+icon('next'),'intro-link')+'</div>'+
    '<div class="intro-track" aria-hidden="true"><i></i></div></section>'
  const el=box.querySelector('.prologue'), voice=el.querySelector('audio')
  const subtitle=el.querySelector('p'), bar=el.querySelector('.intro-track i')
  const retry=el.querySelector('[data-action=retry-voice]')
  let frame=0, index=-1, done=false, paused=true, silent=false
  let previous=0, elapsed=0, stalled=0, attempt=0
  function show(time){
    let i=cues.length-1
    while(i>0&&time<cues[i][0])i--
    if(i>=0&&index!==i){
      index=i
      const [,image,text,effect]=cues[i]
      el.dataset.cue=i
      subtitle.textContent=text
      art(image)
      if(effect)sound.play(effect)
    }
    bar.style.transform='scaleX('+Math.min(1,time/duration)+')'
  }
  function stop(){
    done=true
    attempt++
    cancelAnimationFrame(frame)
    voice.onended=voice.onerror=null
    voice.pause()
    voice.removeAttribute('src')
    voice.load()
  }
  function end(){
    if(done)return
    stop()
    finish()
  }
  function captionsOnly(){
    if(done||silent)return
    silent=true
    voice.pause()
    retry.hidden=voice.muted
  }
  function tick(now){
    if(done||paused)return
    const delta=Math.max(0,Math.min(.25,(now-previous)/1000))
    previous=now
    if(!silent){
      if(voice.ended){end();return}
      if(voice.currentTime>elapsed)stalled=0
      else stalled+=delta
      elapsed=voice.currentTime
      // A failed or stalled download must never strand a player.
      if(stalled>3)captionsOnly()
    }else{
      elapsed+=delta
      if(elapsed>=duration){end();return}
    }
    show(elapsed)
    frame=requestAnimationFrame(tick)
  }
  function startVoice(){
    const current=++attempt
    voice.play().catch(()=>{
      if(!paused&&attempt===current)captionsOnly()
    })
  }
  function pause(on){
    if(done||on===paused)return
    paused=on
    if(on){
      attempt++
      cancelAnimationFrame(frame)
      voice.pause()
      return
    }
    previous=performance.now()
    if(!silent)startVoice()
    frame=requestAnimationFrame(tick)
  }
  voice.onerror=captionsOnly
  voice.onended=end
  show(0)
  return {
    pause,
    mute(off){
      voice.muted=off
      retry.hidden=!silent||off
    },
    select(id){
      if(id==='skip-intro')end()
      if(id==='retry-voice'&&silent&&!done){
        silent=false
        stalled=elapsed=0
        previous=performance.now()
        retry.hidden=true
        voice.load()
        show(0)
        if(!paused)startVoice()
      }
    },
    destroy(){if(!done)stop()}
  }
}

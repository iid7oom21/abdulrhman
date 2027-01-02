// Short, diegetic sound effects and a separate motif for each world. The
// music player may duck only while a sound actually owns this channel.
const motifs=[
  [0,7,14,12],[12,11,7,2],[0,3,7,10],[0,5,7,12],
  [0,4,7,11],[0,1,7,6],[7,2,4,0],[0,7,9,12],
  [7,12,14,19],[0,7,15,14],[0,7,5,3],[0,7,14,19],
  [0,4,11,12],[7,9,12,16],[0,2,3,10],[12,7,14,15]
]
export function score(voice,enabled,channel){
  let context,last=-1,bus,resuming,version=0
  const playing=new Set()
  const hold=on=>window.RavenArchiveAudio?.hold?.(channel,on)
  function silence(){
    version++
    for(const source of playing){source.onended=null;source.stop()}
    playing.clear()
    hold(false)
  }
  function unlock(){
    if(document.hidden||!enabled())return false
    const Audio=window.AudioContext||window.webkitAudioContext
    if(!Audio)return false
    try{
      if(!context){
        context=new Audio()
        bus=context.createGain()
        bus.gain.value=.47
        bus.connect(context.destination)
      }
      if(context.state==='suspended'&&!resuming){
        resuming=context.resume().catch(()=>{}).finally(()=>{resuming=null})
      }
      return true
    }catch{return false}
  }
  function tone(f,delay,length,gain,type='sine',target=0,pan=0){
    const src=context.createOscillator(),envelope=context.createGain()
    const start=context.currentTime+delay
    src.type=type
    src.frequency.setValueAtTime(f,start)
    if(target)src.frequency.exponentialRampToValueAtTime(target,start+length)
    envelope.gain.setValueAtTime(.0001,start)
    envelope.gain.exponentialRampToValueAtTime(gain,start+Math.min(.018,length*.2))
    envelope.gain.exponentialRampToValueAtTime(.0001,start+length)
    src.connect(envelope)
    if(pan&&context.createStereoPanner){
      const stereo=context.createStereoPanner()
      stereo.pan.value=pan
      envelope.connect(stereo).connect(bus)
    }else envelope.connect(bus)
    if(!playing.size)hold(true)
    playing.add(src)
    src.onended=()=>{playing.delete(src);if(!playing.size)hold(false)}
    src.start(start)
    src.stop(start+length+.01)
  }
  function play(kind){
    if(!context||document.hidden||!enabled())return
    if(context.state==='suspended'){
      const request=version
      resuming?.then(()=>{if(request===version&&context?.state==='running')play(kind)})
      return
    }
    const now=context.currentTime
    if(kind==='step'&&now-last<.21)return
    if(kind==='step')last=now
    if(playing.size>20&&kind!=='win')return
    const base=[220,196,174.61,246.94,293.66,146.83,261.63,246.94,329.63,196,164.81,220,246.94,174.61,146.83,196][voice]
    if(kind?.effect==='seal'||kind?.effect==='paper'){
      // Play a compressed A/B cue. The high reference click is the
      // picture, the wider hit is the editable sound.
      silence()
      const d=kind.diff*.25
      const hit=Math.max(0,d)
      tone(1100,Math.max(0,-d),.065,.085,'triangle',800)
      if(kind.effect==='seal'){
        tone(195,hit,.32,.24,'triangle',51)
        tone(270,hit,.09,.09,'triangle',158)
      }else{
        for(let i=0;i<6;i++)tone(780+i*270,hit+i*.028,.09,.022,'triangle',460+i*115)
      }
    }else if(kind?.effect==='mix'){
      silence()
      for(let i=0;i<4;i++){
        tone([164.81,220,293.66,329.63][i],.25*i,.68,.15*kind.music+.0001)
        tone([405,500,461,375][i],.21*i,.23,.2*kind.speech+.0001,'triangle',305)
      }
    }else if(kind==='win'||kind==='begin'){
      const won=kind==='win'
      const notes=won?[...motifs[voice],12,19]:motifs[voice]
      const rate=won?.138:voice===5?.32:.19
      for(const [i,note] of notes.entries()){
        const f=base*2**(note/12)
        tone(f,rate*i,.95,.095,'sine',0,(i%3-1)*.34)
        tone(f*2.01,rate*i,.36,.024,'triangle')
      }
      tone(base*.5,0,1.75,.114,'sine')
    }else if(kind==='danger'){
      for(let i=0;i<2;i++){
        tone(117,i*.32,.39,.16,'triangle',48,-.45+i*.9)
        tone(87,.14+i*.32,.23,.1,'sine',41)
      }
      tone(base*1.065,0,1.07,.041,'sine',base*.94)
    }else if(kind==='knock'||kind==='walk'){
      // The steps cross behind the listener. Each strike has a short
      // contact and a longer, lower resonance from the wood.
      const steps=kind==='walk'
      const beats=steps?[0,.53,.91,1.24]:[0,.175,.56]
      beats.forEach((at,i)=>{
        const pan=steps?.78-.5*i:-.38
        const hit=steps?.065+.025*i:.16
        tone(steps?94:164,at,.245,hit,'triangle',steps?48:78,pan)
        tone(steps?225:336,at,.094,hit*.5,'triangle',100,pan)
        tone(steps?154:238,at+.012,.22,hit*.27,'sine',131,pan)
      })
    }else if(kind==='chill'){
      tone(146.83,0,2,.082,'sine',110,-.33)
      tone(155.56,.17,1.72,.056,'sine',148,.33)
      tone(293.66,.47,1.26,.047,'sine',311)
    }else if(kind==='bell'){
      tone(base*2,0,.86,.11);tone(base*3,.14,.89,.069)
    }else if(kind==='gear'){
      tone(430,0,.105,.078,'triangle',114)
      tone(1390,.076,.23,.045,'sine',1340)
    }else{
      tone(base*1.69,0,.089,.055,'triangle',base*.56)
    }
  }
  function visibility(){if(document.hidden)silence()}
  document.addEventListener('visibilitychange',visibility)
  window.addEventListener('pagehide',silence)
  return {play,unlock,silence,destroy(){
    document.removeEventListener('visibilitychange',visibility)
    window.removeEventListener('pagehide',silence)
    silence()
    context?.close().catch(()=>{})
    context=undefined
  }}
}

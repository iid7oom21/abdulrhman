// Each page owns its voices. Nothing starts before a visitor gesture.
export function soundDesk(){
  let context,noise,playing
  const voices=new Set()
  function ready(){
    try{
      const AudioEngine=window.AudioContext||window.webkitAudioContext
      if(!AudioEngine)return null
      context ||= new AudioEngine()
      if(context.state==='suspended')context.resume().catch(()=>{})
      return context
    }catch{return null}
  }
  function play(source,target,duration,volume,delay,attack,release){
    const gain=context.createGain(), t=context.currentTime+delay
    target.connect(gain).connect(context.destination)
    gain.gain.setValueAtTime(.0001,t)
    gain.gain.exponentialRampToValueAtTime(volume,t+attack)
    gain.gain.setValueAtTime(volume,t+Math.max(attack,duration-release))
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
    source.start(t)
    source.stop(t+duration+.01)
    voices.add(source)
    source.onended=()=>{voices.delete(source);gain.disconnect()}
  }
  function tone(hz,duration=.25,volume=.09,delay=0,type='sine',endHz=hz){
    if(!ready())return
    const source=context.createOscillator()
    source.type=type
    source.frequency.setValueAtTime(hz,context.currentTime+delay)
    source.frequency.exponentialRampToValueAtTime(endHz,context.currentTime+delay+duration)
    play(source,source,duration,volume,delay,.012,duration*.68)
  }
  function hiss(hz,duration,volume,delay=0){
    if(!ready())return
    if(!noise){
      noise=context.createBuffer(1,context.sampleRate*3,context.sampleRate)
      const data=noise.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    }
    const source=context.createBufferSource()
    source.buffer=noise
    source.loop=true
    const filter=context.createBiquadFilter()
    filter.type='bandpass'
    filter.frequency.value=hz
    filter.Q.value=.8
    source.connect(filter)
    play(source,filter,duration,volume,delay,Math.min(duration*.2,.3),duration*.44)
  }
  function stop(){
    playing?.pause()
    playing=null
    for(const source of voices){
      try{ source.stop() }catch{}
    }
    voices.clear()
  }
  function whisper(order,onError){
    stop()
    function next(i){
      if(i>=order.length)return
      const clip=new Audio(new URL('./whisper-'+order[i]+'.mp3',import.meta.url))
      playing=clip
      clip.onended=()=>{if(playing===clip)next(i+1)}
      clip.play().catch(()=>{if(playing===clip)onError()})
    }
    next(0)
  }
  function event(name,t=0){
    if(name==='rain'){
      hiss(3700,2.5,.23,t)
      hiss(530,2.4,.32,t)
      for(let i=0;i<6;i++)tone(1800+i*120,.08,.021,t+.32*i,'sine',650)
    }
    if(name==='door'){
      tone(224,.55,.09,t,'triangle',470)
      hiss(610,.15,.5,t+.6)
      tone(94,.32,.23,t+.63,'sine',48)
    }
    if(name==='steps'){
      for(let i=0;i<4;i++){
        hiss(870,.15,.23,t+i*.4)
        tone(i%2?120:97,.19,.19,t+i*.4,'triangle',54)
      }
    }
    if(name==='bell'){
      [622,1247,1840].forEach((hz,i)=>tone(hz,1.3,.085/(i+1),t))
    }
    if(name==='boat'){
      tone(111,2,.12,t,'triangle',103)
      tone(148,1.9,.09,t+.3,'triangle',142)
    }
  }
  return {ready,whisper,event,hiss,tone,stop,close(){stop();context?.close().catch(()=>{})}}
}

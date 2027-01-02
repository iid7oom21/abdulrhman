// An original score inside the browser. No microphone, downloaded audio,
// speech service or autoplay permission is needed; a player gesture starts it.
export function audioRoom() {
  let ac,master,noise,hum,weather,ready=false,enabled=true,hidden=false,alarm=0,clock=0,ticks=0
  let space='',active=false,safe=false
  function init() {
    if(ac||!enabled)return
    try {
      const Ctx=window.AudioContext||window.webkitAudioContext
      ac=new Ctx()
      master=ac.createGain()
      master.gain.value=.001
      const comp=ac.createDynamicsCompressor()
      comp.threshold.value=-18
      comp.ratio.value=6
      master.connect(comp).connect(ac.destination)
      noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
      const x=noise.getChannelData(0)
      for(let i=0;i<x.length;i++) x[i]=2*Math.random()-1
      const a=ac.createBufferSource()
      a.loop=true;a.buffer=noise
      weather=ac.createBiquadFilter()
      weather.type='lowpass';weather.frequency.value=1600
      const rainGain=ac.createGain()
      rainGain.gain.value=.105
      a.connect(weather).connect(rainGain).connect(master)
      a.start()
      hum=ac.createGain();hum.gain.value=.06;hum.connect(master)
      for (const f of [49,49.28,73.4,97.8]){
        const osc=ac.createOscillator()
        osc.frequency.value=f;osc.connect(hum);osc.start()
      }
      ready=true
    } catch { ready=false }
  }
  function envelope(node,duration,level,delay=0,rise=.002,pan=0) {
    const when=ac.currentTime+delay,g=ac.createGain()
    if(pan&&ac.createStereoPanner){
      const p=ac.createStereoPanner();p.pan.value=pan
      node.connect(p).connect(g)
    }else node.connect(g)
    g.gain.setValueAtTime(.00001,when)
    g.gain.exponentialRampToValueAtTime(level,when+rise)
    g.gain.exponentialRampToValueAtTime(.00001,when+duration)
    g.connect(master)
    return when
  }
  function tone(f,duration,level,delay=0,type='sine',end=0,attack=.004,pan=0) {
    const o=ac.createOscillator()
    const when=envelope(o,duration,level,delay,attack,pan)
    o.type=type;o.frequency.setValueAtTime(f,when)
    if(end) o.frequency.exponentialRampToValueAtTime(end,when+duration)
    o.start(when);o.stop(when+duration+.01)
  }
  function hiss(hz,duration,level,delay=0,pan=0) {
    const b=ac.createBufferSource(),filter=ac.createBiquadFilter()
    b.buffer=noise
    filter.frequency.value=hz;filter.type='bandpass';filter.Q.value=.8
    b.connect(filter)
    const start=envelope(filter,duration,level,delay,Math.min(duration*.2,.09),pan)
    b.start(start,Math.random()*.4);b.stop(start+duration)
  }
  const play=what=>{
    if(!ready||!enabled||hidden||!what)return
    switch(what) {
      case 'tap': tone(850,.045,.055,0,'triangle',270);hiss(2400,.05,.105);break
      case 'plug': hiss(1090,.18,.3);tone(340,.14,.15,0,'triangle',80);tone(1220,.08,.06,.065);break
      case 'wire': for(let i=0;i<4;i++) hiss(1350+i*300,.16,.15,i*.135);tone(235,.62,.052,.1,'triangle',228);break
      case 'fail': tone(125,.42,.13,0,'triangle',88);hiss(520,.23,.27);break
      case 'chime': case 'dawn':
        (what==='dawn'?[196,294,369.99,440,587.33,739.99]:[293,440,587]).forEach((f,i)=>tone(f,2.2,.097,i*(what==='dawn'?.31:.12),'sine',0,.02))
        break
      case 'ring':
        for(let j=0;j<2;j++)for(let n=0;n<9;n++){
          const time=j*1.16+n*.064
          tone(n%2?828:885,.25,.069,time,'sine',0,.005,-.27)
          tone(n%2?1270:1860,.24,.035,time);hiss(2200,.043,.055,time)
        }
        break
      case 'taps':
        for(const [i,f] of [360,1110,635].entries()) {
          tone(f,.32,.095,i*.51,'sine',f*.88,.006,(i-1)*.42)
          hiss(f*1.8,.068,.24,i*.51)
        }
        break
      case 'twice':
        for(const time of [0,.4]) {tone(178,.32,.19,time,'sine',62,.006,-.3);hiss(552,.1,.31,time,-.3)}
        break
      case 'knock':
        for(const time of [0,.25,1.09]) {tone(153,.31,.21,time,'sine',47,.006,.39);hiss(481,.105,.35,time,.45)}
        break
      case 'bolt': hiss(984,.38,.36);hiss(115,.65,.79,.1);tone(94,.76,.23,.14,'triangle',37);tone(1512,.3,.055,.21);break
      case 'snap': hiss(280,.95,.4);hiss(1354,.38,.18,.1);tone(412,.65,safe?.04:.095,0,'triangle',48);break
      case 'alarm': tone(156,.45,.13,0,'sine',41);tone(130,.36,.11,.16,'sine',40);break
      case 'rain': hiss(130,2.45,.48);tone(69,2.45,.12,.11,'sine',45,.44);break
      case 'breath': hiss(900,1.32,.17,.06,-.6);hiss(520,1.11,.14,.91,.59);break
      case 'step': hiss(276,.17,.165);tone(88,.2,.095,0,'sine',37);break
      case 'pulse': tone(160,.78,.23,0,'triangle',920);tone(775,.8,.118,.075,'sine',332);break
    }
  }
  function tick() {
    if(!active||!enabled||!ready||hidden)return
    if(++ticks%7===0)hiss(1850,.19,.036,0,Math.random()*1.6-.8)
    if(ticks%12===1){
      const scale=space==='ending'?[196,0,294,246.94,392,369.99,0,196]:[146.83,0,155.56,0,220,146.83,0,103.83]
      const f=scale[Math.floor(ticks/12)%scale.length]
      if(f){
        tone(f,5,.055,0,'sine',f*1.002,.59,-.3)
        tone(f*2,3,.024,.18,'sine',0,.23,.45)
      }
    }
    if(alarm>0 && ticks%Math.max(2,6-Math.floor(alarm*4))===0)play('alarm')
  }
  function sync() {
    const ok=ready&&enabled&&active&&!hidden
    window.RavenArchiveAudio?.hold('ninth-line',ok)
    if(!ready)return
    if(ok) {
      ac.resume().catch(()=>{})
      master.gain.setTargetAtTime(safe?.46:.76,ac.currentTime,.1)
      if(!clock)clock=setInterval(tick,270)
    } else {
      clearInterval(clock);clock=0
      ac.suspend().catch(()=>{})
    }
  }
  function set(area,on,reduced=false,quiet=false){
    active=!!area;space=area;enabled=on;safe=reduced;hidden=document.hidden||quiet
    if(active&&enabled&&!hidden)init()
    if(ready){
      const crawl=space==='maze'
      hum.gain.setTargetAtTime(crawl?.084:space==='ending'?.02:.039,ac.currentTime,.28)
      weather.frequency.setTargetAtTime(crawl?490:1180,ac.currentTime,.22)
    }
    if(space!=='maze')alarm=0
    sync()
  }
  function beep(n,delay=0) {
    if(ready&&enabled&&!hidden)tone([330,294,393,494,622,733,819,925,1047,1175][n],.48,.115,delay,'triangle')
  }
  function close(){
    active=false
    sync()
    if(ready)ac.close().catch(()=>{})
    ac=null;ready=false
  }
  return {set,play,beep,close,danger:n=>{alarm=n}}
}

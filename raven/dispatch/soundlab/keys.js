const preference='raven.dispatch.mechanical.v1'
let enabled=false
try{enabled=localStorage.getItem(preference)==='true'}catch{}

// The switch belongs to each terminal, while the preference belongs to this browser.
export function installKeys(input){
  const control=document.createElement('button')
  control.type='button'
  control.className='soundlab-key-switch'
  control.style.cssText='max-width:100%;font:inherit;font-size:.9rem;display:inline-flex;align-items:center;gap:.5rem;justify-content:center;cursor:pointer;padding:.45rem .8rem;background:#0c1a27;color:#ddc39b;border:1px solid #43505a;border-radius:.5rem;min-height:44px;margin-block:.6rem'
  const label=()=>{
    const en=input.parentElement?.closest('[lang]')?.lang==='en'
    control.textContent=en?(enabled?'Mute key clicks':'Enable key clicks'):(enabled?'اكتم نقرات المفاتيح':'فعّل نقرات المفاتيح')
    control.setAttribute('aria-pressed',String(enabled))
  }
  ;(input.closest('form')||input).after(control)
  label()
  let context,buffer,timer
  const hold=value=>window.RavenArchiveAudio?.hold('mechanical-keys',value)
  function tap(){
    if(!enabled)return
    const Engine=window.AudioContext||window.webkitAudioContext
    if(!Engine)return
    if(!context){
      context=new Engine()
      buffer=context.createBuffer(1,Math.floor(context.sampleRate*.054),context.sampleRate)
      const pcm=buffer.getChannelData(0)
      for(let i=0;i<pcm.length;i++){
        const t=i/context.sampleRate
        const ring=Math.sin(t*Math.PI*750)+Math.sin(t*Math.PI*2360)*.38+Math.random()-.5
        pcm[i]=.038*ring*(Math.exp(-t*170)+(t>.031 ? .46*Math.exp(-(t-.031)*280) : 0))
      }
    }
    if(context.state==='suspended')context.resume().catch(()=>{})
    const voice=context.createBufferSource()
    voice.buffer=buffer
    voice.playbackRate.value=.92+Math.random()*.16
    voice.connect(context.destination)
    voice.start()
    hold(true)
    clearTimeout(timer)
    timer=setTimeout(()=>hold(false),190)
  }
  function stop(){
    clearTimeout(timer)
    context?.close().catch(()=>{})
    context=null
    hold(false)
  }
  function toggle(){
    enabled=!enabled
    try{localStorage.setItem(preference,String(enabled))}catch{}
    label()
    if(enabled)tap()
    else stop()
  }
  function sync(event){
    if(event.key!==preference&&event.key!==null)return
    enabled=event.newValue==='true'
    if(!enabled)stop()
    label()
  }
  addEventListener('storage',sync)
  document.addEventListener('raven:language',label)
  control.addEventListener('click',toggle)
  input.addEventListener('input',tap)
  return ()=>{
    stop()
    control.remove()
    removeEventListener('storage',sync)
    document.removeEventListener('raven:language',label)
    control.removeEventListener('click',toggle)
    input.removeEventListener('input',tap)
  }
}

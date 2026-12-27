import { waves } from './waves.js'
import { cues } from './cues.js'

export const clipURL=name=>new URL(name==='04'?'../../../assets/audio/raven/04.mp3':'./audio/'+name+'.mp3',import.meta.url).href
export const el=(tag,cls,...children)=>{
  const node=document.createElement(tag)
  node.className=cls
  node.append(...children.flat().filter(child=>child!=null))
  return node
}
export const text=value=>el('p','sl-text',value)
export const label=value=>el('span','sl-label',value)
export const row=(...children)=>el('div','sl-row',...children)
export const group=(...children)=>el('div','sl-stack',...children)
export const code=value=>el('bdi','sl-code',value)
export const pad=value=>String(value).padStart(2,'0')
export const time=seconds=>pad(Math.floor(seconds/60))+':'+pad(Math.floor(seconds%60))
export const main=(name,fn)=>btn(name,fn,'sl-main')
export function btn(name,fn,cls=''){
  const b=el('button','sl-btn '+cls,name)
  b.type='button'
  b.addEventListener('click',fn)
  return b
}
export function slider(name,min,max,value,step=1){
  const input=el('input','sl-range')
  Object.assign(input,{type:'range',min,max,step,value,dir:'ltr'})
  input.setAttribute('aria-label',name)
  return input
}
export function download(name,title='تنزيل MP3'){
  const a=el('a','sl-btn',title)
  a.href=clipURL(name)
  a.download='RAVEN-'+name+'.mp3'
  return a
}
export function drawer(title,...nodes){
  return el('details','sl-drawer',el('summary','',title),...nodes)
}
export function mark(container,index){
  Array.from(container.children).forEach((child,i)=>child.setAttribute('aria-pressed',String(i===index)))
}

// Native media is attached to the document so the persistent player can see it.
export function deck(g,first,title,opt={}){
  const audio=el('audio','sl-media')
  audio.preload='metadata'
  const play=main('تشغيل',toggle)
  const display=el('h3','sl-title')
  display.dir='auto'
  const tape=el('div','sl-wave')
  const track=slider('موضع التشغيل',0,1,0,.01)
  const elapsed=code('00:00')
  const length=code('--:--')
  const caption=el('p','sl-caption')
  caption.dir='auto'
  const notes=el('div','sl-notes')
  const commands=row(play,btn('من البداية',()=>{seek(0);start()}))
  const frame=el('div','sl-deck sl-stack',display,tape,row(elapsed,commands,length),caption,audio)
  tape.append(track)
  const holder=group(frame,notes)
  let name='',duration=0,closing=false,rows,seq=0
  const paint=()=>{
    const t=audio.currentTime||0
    const total=Number.isFinite(audio.duration)?audio.duration:duration
    track.max=total||1
    track.value=t
    track.setAttribute('aria-valuetext',time(t))
    elapsed.textContent=time(t)
    length.textContent=total?time(Math.round(total)):'--:--'
    tape.style.setProperty('--pc',total?t/total*100+'%':'0%')
    const current=rows?.findLast(row=>row[0]<=t)
    const message=current?.[1]||''
    if(caption.textContent!==message)caption.textContent=message
    opt.update?.(t,name,total)
  }
  function seek(value){
    const total=Number.isFinite(audio.duration)?audio.duration:duration
    if(Number.isFinite(value)&&total>0){
      audio.currentTime=Math.max(0,Math.min(value,total))
      paint()
    }
  }
  function captions(lines){
    rows=lines
    notes.replaceChildren()
    if(rows?.length&&!opt.skipTranscript){
      const list=group()
      for(const [t,line] of rows)if(line)list.append(btn([code(time(t)),line],()=>{seek(t);start()},'sl-line'))
      notes.append(drawer('نص التسجيل · صوت عربي مُولّد',list))
    }
    paint()
  }
  function select(key,heading,at=0,href){
    seq++
    audio.pause()
    name=key
    display.textContent=heading
    audio.setAttribute('aria-label',heading)
    audio.src=href||clipURL(key)
    audio.loop=!!opt.loop
    duration=waves[key]?.[0]||0
    const bars=el('div','sl-bars')
    bars.setAttribute('aria-hidden','true')
    for(const peak of waves[key]?.[1]||[]){
      const bar=el('i','')
      bar.style.height=Math.max(5,peak)+'%'
      bars.append(bar)
    }
    tape.replaceChildren(bars,track)
    if(at>0)audio.currentTime=at
    captions(cues[key])
    g.say('')
  }
  async function start(){
    const token=++seq
    try{
      await audio.play()
      if(!closing&&seq===token)opt.started?.(name)
    }catch(err){
      if(!closing&&seq===token&&err.name!=='AbortError')g.say('تعذّر تشغيل المقطع. تحقّق من الملف وأعِد المحاولة.')
    }
  }
  function toggle(){if(audio.paused)start();else audio.pause()}
  track.addEventListener('input',()=>seek(Number(track.value)))
  for(const event of ['loadedmetadata','timeupdate','seeked','durationchange'])audio.addEventListener(event,paint)
  for(const event of ['play','pause','ended']){
    audio.addEventListener(event,()=>{
      if(closing)return
      const active=!audio.paused&&!audio.ended
      play.textContent=active?'إيقاف مؤقت':'تشغيل'
      frame.classList.toggle('sl-playing',active)
      opt.playing?.(active,name)
    })
  }
  audio.addEventListener('ended',()=>{
    if(!closing){
      if(opt.ended)opt.ended(name)
      else g.done()
    }
  })
  audio.addEventListener('error',()=>{if(!closing)g.say('هذا الملف الصوتي غير متاح. جرّب اختيار تسجيل آخر.')})
  g.clean(()=>{closing=true;audio.pause();audio.removeAttribute('src');audio.load()})
  if(first)select(first,title)
  return {audio,frame,holder,play,start,toggle,select,seek,captions,paint,commands,get name(){return name}}
}

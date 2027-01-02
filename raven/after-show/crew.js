import {sceneKit,asset} from '../late-night/scene-kit/scene.js'
import {prompts,shortNotes} from './cues.js'

// The changing frame in the strip belongs to the crew. The larger image
// in Tools is the workshop's own visual reference.
export function studioGuide(root,id,en,{short=false,muted,cover,hint}={}){
  const note=short?shortNotes[id-1]:null
  const name=note?note[0]:id
  const profile=prompts[name]
  if(!profile)return null
  const intro=profile[en?2:1]
  const row=profile[0]
  const actor=[12,13,4,6][row]
  const privateTurn=['duo','branch-film','performance'].includes(name)
  const listening=['sound','leitmotif','description'].includes(name)
  const host=document.createElement('div')
  host.className='studio-guide'
  root.before(host)
  const kit=sceneKit({host,actor,en,surface:root,quiet:muted??(listening&&!short),
    mode:'bar',photo:cover,channel:'studio-guide',ink:!privateTurn,melody:!listening,
    intro,hint:note?note[en?2:1]:hint})
  const shot=kit.aside.querySelector('.rs-setting')
  shot.classList.add('rs-take')
  shot.style.backgroundImage='url("'+asset('studio-film.webp')+'")'
  shot.style.backgroundSize='300% 400%'
  shot.style.aspectRatio='2'
  shot.style.alignSelf='center'
  shot.style.backgroundPosition='0% '+row*100/3+'%'
  let last=''
  function send(mood,fx){
    const col=mood==='win'?2:mood==='danger'?1:0
    shot.style.backgroundPosition=col*50+'% '+row*100/3+'%'
    if(last!==mood||kit.aside.dataset.rsMood!==mood)kit.express(mood)
    last=mood
    if(fx)kit.audio.play(fx)
  }
  // Only the existence and explicit state of public result markers are
  // observed. No observation of the text, cut, answers or form values.
  const abort=new AbortController()
  let pending=0
  function assess(){
    pending=0
    const report=root.querySelector('[data-edit-result]')
    const badge=root.querySelector('[data-crew]:not([hidden])')
    if(report&&!privateTurn)send(report.dataset.time==='false'||report.dataset.order==='false'?'danger':'win')
    else if(badge)send(badge.dataset.crew)
    else if(root.querySelector('[data-current-shot]'))send('play')
    else send('step')
  }
  function sync(e){
    if(e.target.closest('.rs-ink'))return
    if(!pending)pending=requestAnimationFrame(assess)
  }
  let observer
  if(!short){
    observer=new MutationObserver(changes=>{
      if(!pending&&changes.some(c=>c.type==='attributes'||[...c.addedNodes].some(
        n=>n.nodeType===1&&(n.matches('[data-edit-result],[data-crew]')||n.querySelector('[data-edit-result],[data-crew]')))))
        pending=requestAnimationFrame(assess)
    })
    observer.observe(root,{childList:true,subtree:true,attributeFilter:['data-crew']})
    root.addEventListener('change',sync,{signal:abort.signal})
    root.addEventListener('click',sync,{signal:abort.signal})
  }
  return {send,muted:kit.muted,destroy(){
    abort.abort()
    if(pending)cancelAnimationFrame(pending)
    observer?.disconnect()
    kit.destroy()
    host.remove()
  }}
}

import {sceneKit} from './scene-kit/scene.js'
import {items} from './ink/catalog.js'
import {nightNotes} from './field-notes.js'

const inkArt=new Map(items.map(item=>[item.page,item.cover]))
const soundPuzzles=new Set(['echo-room','echo-two','echo-last-seat','radio-cipher','harbour-sonar','city-radio','sound-museum','ink-recordings','nightshift-seat','ink-room03'])
const privateTurns=new Set(['echo-two','ink-apology','nightshift-rivals'])
const publicState={
  'nightshift-mirrors':['.mirror-result[data-won]','won'],
  'nightshift-post':['[data-on-time]:not([hidden])','onTime'],
  'nightshift-seat':['.seat-reader','scene'],
  'ink-room03':['#room03-result','outcome'],
  'ink-courier':['[data-outcome]','outcome'],
  'ink-beacon':['[data-outcome]','outcome'],
  'ink-recordings':['[data-rec="outcome"] h3'],
  'ink-paint-room':['[data-paint-result]','kind'],
  'ink-stars':['[data-flight]','flight'],
  'station-shadow':['[data-phase]','phase']
}
for(const name of ['ride','gift','ending','held','rivals'])publicState['nightshift-'+name]=['[data-view]','view']

export function nightCompanion(id,host,board,root,en,cinema,muted){
  const profile=nightNotes[id]
  if(!profile)return
  const t=(ar,english)=>en?english:ar
  const file=src=>new URL(src,import.meta.url).href
  const photo=id==='ink-ferry'?file('ink/art/ferry-pier.webp'):file((inkArt.has(id)?'ink/art/'+inkArt.get(id):'thumbs/'+id)+'.webp')
  const listen=soundPuzzles.has(id)
  const kit=sceneKit({host,surface:board,actor:profile[0],intro:'',hint:profile[en?2:1],photo,en,
    channel:'late-night-guide',mode:'bar',ink:!privateTurns.has(id),melody:!listen,quiet:muted??listen})
  // Read only phase flags exposed by the board. No saved text, player names,
  // recordings, submitted answers or pass-and-play secrets enter the guide.
  let seen='',observer,frame=0
  function send(mood,text='',image=photo,fx){
    kit.express(mood,text,image)
    if(fx&&!listen)kit.audio.play(fx)
  }
  function examine(){
    frame=0
    const [selector,key]=publicState[id]
    const node=root.querySelector(selector)
    const value=node?(key?node.dataset[key]:'result'):''
    const state=node?.dataset.holds==='false'?'lost':value
    const stamp=[state,node?.dataset.round,node?.dataset.step].join('/')
    if(stamp===seen)return
    const prev=seen
    seen=stamp
    if(!state&&!prev)return
    if(['won','true','3','result','delivered','acknowledged','escaped','complete'].includes(state))send('win')
    else if(['false','0','1','2','lost','soaked','out-of-time','expired','missed','edge','empty','obstacle'].includes(state))send('danger')
    else if(state==='record')send('step',t('الظل يحفظ خطواتك.','The shadow is recording your steps.'))
    else if(state==='watch')send('step',t('راقب متى تفتح البوابة.','Watch when the gate opens.'))
    else if(state==='play'&&id==='station-shadow')send('step',t('الدواسة بيد ظلك الآن.','Your shadow controls the pedal now.'),'','bell')
    else if(prev)send('play')
  }
  if(publicState[id]){
    observer=new MutationObserver(()=>{
      if(!frame)frame=requestAnimationFrame(examine)
    })
    observer.observe(root,{subtree:true,childList:true,attributes:true,
      attributeFilter:['data-won','data-flight','data-on-time','data-outcome','data-phase','data-kind','data-scene','data-view','data-step','data-round']})
  }
  function chapter({detail}){
    const {phase,index,mistakes}=detail
    const stamp=[phase,index,mistakes].join('/')
    if(stamp===seen)return
    const before=seen.split('/')
    seen=stamp
    const art=file('assets/art/'+id+'/scene-1.webp')
    if(phase==='intro')send('ready')
    else if(phase==='won'||phase==='done')send('win','',phase==='done'?photo:art)
    else if(phase==='lost'||(before[0]==='play'&&Number(before[2])<mistakes))send('danger','',art)
    else send('step',t('المرحلة ','Stage ')+(index+1),art,index>0?'chill':'bell')
  }
  if(cinema)root.addEventListener('raven:cinema-cue',chapter)
  return {
    send,muted:kit.muted,
    destroy(){
      root.removeEventListener('raven:cinema-cue',chapter)
      if(frame)cancelAnimationFrame(frame)
      observer?.disconnect()
      kit.destroy()
    }
  }
}

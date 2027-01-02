import {score} from './audio.js'
import {chalk} from './ink.js'

const cast=[
  ['آدم','Adam'],['إديث','Edith'],['مايا','Maya'],['عمر','Omar'],
  ['نوفا','Nova'],['سيلفيا','Sylvia'],['أوسكار','Oscar'],['فين','Finn'],
  ['سكارليت','Scarlett'],['إيدن','Eden'],['آرثر','Arthur'],['جولز','Jules'],
  ['لورا','Laura'],['كين','Ken'],['كلارا','Clara'],['نوح','Noah']
]
export function named(actor,en=false){return cast[actor][en?1:0]}
export function portrait(actor,mood='ready'){
  const face=document.createElement('span')
  face.className='rs-face'
  face.setAttribute('aria-hidden','true')
  face.dataset.expression=mood
  face.style.backgroundPosition=(actor%4)*100/3+'% '+Math.floor(actor/4)*100/3+'%'
  return face
}
const button=(label,key)=>{
  const el=document.createElement('button')
  el.type='button'
  el.textContent=label
  el.dataset.kit=key
  return el
}
function make(tag,cls,parent){
  const n=document.createElement(tag)
  n.className='rs-'+cls
  parent.append(n)
  return n
}
export const asset=url=>new URL(url,import.meta.url).href
export function dress(){
  // World pages load the layout with their main sheet so a later redraw
  // cannot slide the reader away from the restored scroll position.
  if(document.querySelector('link[data-scene-style]')||
    getComputedStyle(document.documentElement).getPropertyValue('--raven-scene-kit').trim()==='1')return
  const link=document.createElement('link')
  link.rel='stylesheet';link.dataset.sceneStyle=''
  link.href=asset('scene.css?v=story-1')
  document.head.append(link)
}
// The host owns gameplay, win conditions, privacy, and any persistent save.
// Audio, sketches and tool states are scoped to just this round.
export function sceneKit({host,surface,actor,photo,intro,hint,en=false,mode='inline',
  channel='companion',soundEnabled,melody=true,clock=false,ink=true,onLight,onReady,quiet=false}){
  dress()
  const t=(ar,eng)=>en?eng:ar
  let audible=!quiet,slow=false,bright=false,writing=false,started=false,lastMood='ready'
  const allowed=()=>audible&&(!soundEnabled||soundEnabled())
  const audio=score(actor,allowed,channel)
  const aside=make('aside','guide',host)
  aside.dir=t('rtl','ltr')
  aside.setAttribute('aria-label',t('رفيق اللعبة','Game companion'))
  aside.dataset.placement=mode
  aside.dataset.rsMood='ready'
  const panel=make('div','head',aside)
  const face=portrait(actor)
  const person=button('','open')
  person.className='rs-person'
  person.append(face)
  panel.append(person)
  const info=make('div','info',panel)
  const badge=make('b','name',info)
  badge.textContent=named(actor,en)
  const mood=make('span','mood',info)
  const report=make('div','report',info)
  report.textContent=intro
  const shot=mode==='bar'&&photo?make('span','setting',panel):null
  function scenery(src){
    if(!shot)return
    shot.setAttribute('aria-hidden','true')
    shot.style.backgroundImage='url("'+src+'")'
  }
  scenery(photo)
  const toggle=button(t('الأدوات','Tools'),'open')
  toggle.className='rs-case'
  panel.append(toggle)
  const kit=make('div','drawer',aside)
  kit.hidden=true
  const artwork=make('div','art',kit)
  artwork.setAttribute('aria-hidden','true')
  const picture=make('img','photo',artwork)
  if(photo)picture.src=photo
  else artwork.hidden=true
  picture.alt=''
  picture.onerror=()=>{artwork.hidden=true}
  const bag=make('div','bag',kit)
  const line=make('div','tip',kit)
  line.setAttribute('role','status')
  const shortHelp=t('اختر أداة لاستخدامها في المشهد.','Choose a tool to use in this scene.')
  line.textContent=shortHelp
  const pen=ink&&surface?chalk(surface):null
  const controls={}
  function tool(name,ar,english,idx){
    const control=button(t(ar,english),name)
    if(idx!==undefined){
      const image=document.createElement('i')
      image.className='rs-prop rs-i'+idx
      image.setAttribute('aria-hidden','true')
      control.prepend(image)
    }
    bag.append(control)
    controls[name]=control
  }
  tool('compass','البوصلة','Compass',0)
  if(onLight||surface)tool('lamp','الفانوس','Lantern',1)
  if(clock)tool('sand','الساعة','Hourglass',2)
  if(pen){
    tool('pen','القلم','Pen',3)
    tool('clear','امسح الرسم','Erase marks')
    controls.clear.hidden=true
  }
  if(!soundEnabled)tool('audio',audible?'كتم الرفيق':'صوت الرفيق',audible?'Mute guide':'Unmute guide')
  const reset=(k,v)=>controls[k]?.setAttribute('aria-pressed',String(v))
  function open(show){
    kit.hidden=!show
    aside.classList.toggle('rs-open',show)
    for(const ctrl of [person,toggle]){
      ctrl.setAttribute('aria-expanded',String(show))
      ctrl.setAttribute('aria-label',show?t('أغلق الأدوات','Close tools'):t('أدوات '+named(actor),'Tools for '+named(actor,true)))
    }
    toggle.textContent=show?t('إغلاق','Close'):t('الأدوات','Tools')
    if(!show&&writing)write(false)
  }
  function write(enabled){
    writing=enabled
    reset('pen',writing)
    pen.set(writing)
    controls.clear.hidden=false
    controls.pen.lastChild.textContent=writing?t('ارجع للعب','Play'):t('القلم','Pen')
    line.textContent=writing?t('ارسم على المشهد ثم اضغط «ارجع للعب».','Draw over the scene, then press Play.'):t('تقدر تكمّل اللعب فوق علاماتك.','Your marks stay while you play.')
  }
  function resetInk(){
    if(!pen)return
    if(writing)write(false)
    pen.reset()
    controls.clear.hidden=true
    line.textContent=shortHelp
  }
  function light(enabled){
    bright=enabled
    reset('lamp',bright)
    if(onLight)onLight(bright)
    else surface?.classList.toggle('rs-lit',bright)
  }
  function use(key){
    if(key==='audio'){
      audible=!audible
      controls.audio.textContent=audible?t('كتم الرفيق','Mute guide'):t('صوت الرفيق','Unmute guide')
      if(!audible)audio.silence()
    }
    audio.unlock()
    if(key==='open')open(kit.hidden)
    if(key==='compass'){
      line.textContent=typeof hint==='function'?hint():hint||intro
    }
    if(key==='lamp'){
      light(!bright)
      line.textContent=bright?t('الفانوس مضيء. تظهر تفاصيل الظلال أوضح.','The lantern brings out shadow detail.'):t('انطفأ الفانوس.','Lantern out.')
    }
    if(key==='sand'){
      slow=!slow
      reset(key,slow)
      line.textContent=slow?t('صارت الحركة بنصف سرعتها. اضغط الساعة لاستعادة السرعة.','Half speed. Tap the hourglass for normal speed.'):t('رجعت السرعة العادية.','Normal speed restored.')
    }
    if(key==='pen')write(!writing)
    if(key==='clear'){
      pen.clear()
      line.textContent=t('انمسحت العلامات.','Marks erased.')
    }
    if(melody)audio.play('gear')
  }
  const openButton=e=>{
    const el=e.target.closest('button[data-kit]')
    if(!el)return
    e.stopPropagation()
    use(el.dataset.kit)
  }
  aside.addEventListener('click',openButton)
  aside.addEventListener('keydown',e=>{
    if(e.code==='Escape'&&!kit.hidden){e.preventDefault();open(false);person.focus()}
    e.stopPropagation()
  })
  function express(next,text,image){
    if(aside.dataset.rsMood!==next)aside.dataset.rsMood=next
    const type=next==='win'?'clear':next==='danger'?'danger':'ready'
    if(face.dataset.expression!==type)face.dataset.expression=type
    if(image&&image!==picture.src){
      artwork.hidden=false
      picture.src=image
      scenery(image)
    }
    if(typeof text==='string'&&text!==report.textContent)report.textContent=text
    const label=({
      ready:t('قبل البداية','Briefing'),play:t('معك','In play'),clue:t('تلميح','Hint'),
      danger:t('انتبه','Watch out'),win:t('تمّت','Complete'),step:t('خطوة جديدة','New move')
    })[next]||''
    if(mood.textContent!==label)mood.textContent=label
    if(melody&&next==='danger'&&lastMood!==next)audio.play('danger')
    if(next==='win'&&lastMood!==next){
      resetInk()
      if(bright)light(false)
      audio.play('win')
    }
    lastMood=next
  }
  function takeAction(){
    if(!started){
      started=audio.unlock()
      if(melody)audio.play('begin')
      if(lastMood==='ready')express('play')
    }else if(melody)audio.play('step')
  }
  const abort=new AbortController()
  function gesture(e){
    if(e.repeat||e.target.closest?.('.rs-ink')||e.key==='Tab')return
    takeAction()
  }
  for(const type of ['pointerdown','keydown'])surface?.addEventListener(type,gesture,{capture:true,signal:abort.signal})
  open(false)
  express('ready')
  reset('lamp',false);reset('sand',false);reset('pen',false)
  onReady?.(aside)
  return {express,takeAction,open,aside,face,audio,resetInk,muted:()=>!audible,rate:()=>slow?.5:1,
    destroy(){
      if(bright)light(false)
      pen?.reset()
      abort.abort()
      audio.destroy()
      aside.remove()
    }}
}

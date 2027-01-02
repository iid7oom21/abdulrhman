import {sceneKit,named,portrait,asset,dress} from './scene.js'
import {missions} from './missions.js'

// This layer stays independent of Godot's canvas and the two WebGL builds.
// A browser dialog keeps keyboard and pointer focus out of the game underneath.
const id=document.querySelector('script[data-raven-mission]')?.dataset.ravenMission
const mission=missions[id]
const canvas=document.querySelector('canvas#game,canvas#canvas')
const ui=document.getElementById('ui')
const loading=document.getElementById('loading')
if(mission&&canvas)install(mission)

function install(m){
  const requested=new URLSearchParams(location.search).get('lang')
  const en=(requested||document.documentElement.lang).startsWith('en')
  const t=(ar,eng)=>en?eng:ar
  const line=pair=>pair[en?1:0]
  const tag=(name,cls,parent,text)=>{
    const el=document.createElement(name)
    el.className='rs-'+cls
    if(name==='button')el.type='button'
    if(text)el.textContent=text
    parent.append(el)
    return el
  }
  dress()
  const link=document.createElement('link')
  link.rel='stylesheet';link.href=asset('mission.css')
  document.head.append(link)
  const badge=tag('button','badge',document.body)
  badge.hidden=true
  const face=portrait(m.actor)
  badge.append(face)
  badge.dataset.world=id
  badge.title=t('مهمة جانبية مع ','Side mission with ')+named(m.actor,en)+t(' • اسحب لتحريك الصورة',' • Drag to move')
  badge.setAttribute('aria-label',badge.title)
  badge.setAttribute('aria-haspopup','dialog')
  const modal=tag('dialog','mission',document.body)
  modal.dir=t('rtl','ltr')
  modal.setAttribute('aria-label',line(m.title))
  const host=tag('div','mission-inner',modal)
  const intro=t('مهمة جانبية قبل اللعب أو أثناء التوقّف. الجولة الرئيسية ما تتوقّف تلقائيًا.','A side mission for before play or during a break. The main game does not pause automatically.')
  const film=tag('div','film',host)
  film.style.setProperty('--rs-row',m.row*100/3+'%')
  const title=tag('h2','episode',film,line(m.title))
  const stage=tag('div','mission-stage',host)
  const next=tag('div','mission-next',stage)
  next.setAttribute('role','status')
  const meter=tag('div','mission-meter',stage)
  meter.dir='ltr'
  meter.setAttribute('aria-hidden','true')
  const gap=tag('i','mission-gap',meter)
  gap.style.left=m.gate[0]+'%'
  gap.style.width=(m.gate[1]-m.gate[0])+'%'
  const marker=tag('i','mission-marker',meter)
  const actions=tag('div','mission-actions',stage)
  const kit=sceneKit({host,actor:m.actor,photo:asset('../../assets/game-icons/'+id+'-sm.webp'),
    intro,hint:line(m.hint),en,mode:'bar',channel:'mission',quiet:true,
    onLight:on=>{canvas.classList.toggle('rs-lit',on);film.classList.toggle('rs-lit',on)}})
  host.prepend(kit.aside)
  kit.aside.querySelector('.rs-drawer').before(film,stage)
  const blanket=kit.aside.querySelector('.rs-case')
  const hide=tag('button','mission-hide',kit.aside.querySelector('.rs-bag'),t('أخفِ الصورة حتى إعادة التحميل','Hide badge until reload'))
  hide.dataset.hide='true'
  let dismissed=false,frame=0,current=0,finished=false,ready=false
  function stop(){
    cancelAnimationFrame(frame)
    frame=0
  }
  function close(){
    stop()
    kit.audio.silence()
    modal.close()
    if(dismissed||badge.hidden)canvas.focus({preventScroll:true})
    else badge.focus({preventScroll:true})
  }
  function action(key,label,fn){
    const el=tag('button','mission-act',actions,label)
    el.dataset.move=key
    el.addEventListener('click',()=>{
      kit.audio.unlock()
      fn()
    })
    return el
  }
  function panel(name,mood,scene,words,tip,focus=true){
    stop()
    modal.dataset.step=name
    kit.express(mood,words)
    face.dataset.expression=kit.face.dataset.expression
    film.style.setProperty('--rs-col',scene*50+'%')
    next.textContent=tip
    next.hidden=!tip
    meter.hidden=name!=='timing'
    actions.replaceChildren()
    if(focus)requestAnimationFrame(()=>{
      if(!modal.open)return
      actions.firstElementChild?.focus({preventScroll:true})
      if(name==='timing')stage.scrollIntoView({block:'nearest'})
      else modal.scrollTop=0
    })
  }
  function opening(){
    panel('brief','ready',0,intro,'',false)
    action('start',t('ابدأ المهمة','Begin mission'),()=>{kit.audio.play('begin');choose()})
  }
  function choose(wrong=false){
    panel('choose',wrong?'danger':'play',0,line(wrong?m.miss:m.scene),line(m.choice))
    m.options.forEach((pair,i)=>action('prop'+i,line(pair),()=>i===m.correct?prepare():choose(true)))
    if(wrong)kit.audio.play('knock')
  }
  function prepare(retry=false){
    panel(retry?'retry':'prepare',retry?'danger':'step',1,line(retry?m.loss:m.suspense),
      t('اضغط وقت دخول المؤشر في الذهبي. تقدر تختار اللعب بدون توقيت.','Act when the marker reaches gold. You can also play without timing.'))
    if(!retry)kit.audio.play(m.cue)
    action('time',retry?t('حاول مرّة ثانية','Try again'):t('جاهز','Ready'),timing)
    action('steady',t('بدون توقيت','No timer'),()=>{
      panel('steady','step',1,line(m.suspense),t('الطريق مفتوح الآن.','The way is clear.'))
      action('go',line(m.action),win)
    })
  }
  function timing(){
    panel('timing','danger',1,line(m.suspense),'')
    let contact=null
    const inside=value=>value>=m.gate[0]&&value<=m.gate[1]
    const press=action('go',line(m.action),()=>{
      // A phone may dispatch click several frames after the first contact.
      if(inside(contact??current))win()
      else prepare(true)
    })
    press.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)contact=current})
    press.addEventListener('pointercancel',()=>{contact=null})
    press.addEventListener('keydown',()=>{contact=null})
    current=0;marker.style.left='0%'
    meter.dataset.inside='false'
    // Count only the time actually shown. A slow WebGL render or a hidden
    // tab must not skip the entire target in one frame.
    let previous=0,elapsed=-350
    function animate(now){
      if(!modal.open||modal.dataset.step!=='timing')return
      if(document.hidden){previous=0;frame=requestAnimationFrame(animate);return}
      if(previous)elapsed+=Math.min(55,Math.max(0,now-previous))
      previous=now
      current=Math.max(0,elapsed/m.beat*100)
      if(current>=100){prepare(true);return}
      marker.style.left=current+'%'
      const inRange=inside(current)
      if(inRange!==(meter.dataset.inside==='true')){
        meter.dataset.inside=String(inRange)
        press.classList.toggle('rs-now',inRange)
        if(inRange)kit.audio.play('bell')
      }
      frame=requestAnimationFrame(animate)
    }
    frame=requestAnimationFrame(animate)
  }
  function win(){
    finished=true
    panel('won','win',2,line(m.done),'')
    action('return',t('ارجع للعبة','Return to game'),close)
    action('replay',t('أعد المهمة','Replay mission'),()=>{finished=false;choose()})
  }
  function show(){
    kit.open(true)
    blanket.textContent=t('إغلاق','Close')
    if(finished)win()
    else opening()
    modal.showModal()
    modal.scrollTop=0
    actions.firstElementChild.focus({preventScroll:true})
  }
  modal.addEventListener('click',event=>{
    if(event.target.closest('[data-kit=open],[data-hide]')||event.target===modal){
      event.stopPropagation()
      if(event.target===hide){dismissed=true;badge.hidden=true}
      close()
    }
  },true)
  modal.addEventListener('cancel',event=>{event.preventDefault();close()})
  modal.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close()}
  },true)
  // The original game's global keybindings should never also consume a
  // mission control. Keep the browser's native Enter, Space and Tab actions.
  for(const event of ['keydown','keyup','pointerdown','pointermove','pointerup','touchstart','touchend','touchmove','click']){
    for(const element of [modal,badge])element.addEventListener(event,e=>e.stopPropagation())
  }
  let dragging,moved=false
  function position(x,y){
    badge.style.left=Math.max(2,Math.min(x,innerWidth-badge.offsetWidth-2))+'px'
    badge.style.top=Math.max(2,Math.min(y,innerHeight-badge.offsetHeight-2))+'px'
  }
  badge.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0)return
    const box=badge.getBoundingClientRect()
    moved=false
    dragging={id:event.pointerId,x:event.clientX,y:event.clientY,left:box.left,top:box.top}
    badge.setPointerCapture(event.pointerId)
  })
  badge.addEventListener('pointermove',e=>{
    if(!dragging||dragging.id!==e.pointerId)return
    const dx=e.clientX-dragging.x,dy=e.clientY-dragging.y
    if(moved||Math.hypot(dx,dy)>6){
      moved=true
      position(dragging.left+dx,dragging.top+dy)
    }
  })
  badge.addEventListener('lostpointercapture',()=>{dragging=null})
  badge.addEventListener('keydown',e=>{
    const vector={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
    if(!vector)return
    e.preventDefault()
    position(badge.offsetLeft+vector[0]*18,badge.offsetTop+vector[1]*18)
  })
  badge.addEventListener('click',e=>{if(!moved||e.detail===0)show();moved=false})
  window.addEventListener('resize',()=>{
    if(!badge.hidden&&badge.style.left)position(badge.offsetLeft,badge.offsetTop)
  })
  function sync(){
    const inPlay=ui?.querySelector('.screen-hud.is-active,.screen.hud.is-active')
    const paused=ui?.querySelector('.screen-pause.is-active,.screen.pause.is-active,.screen-results.is-active,.screen.death.is-active,.screen.match.is-active')
    ready=loading?loading.hidden:!!ui?.querySelector('.is-active')
    badge.hidden=dismissed||!ready||!!(inPlay&&!paused)
    if(badge.hidden&&modal.open)close()
  }
  if(loading)new MutationObserver(sync).observe(loading,{attributes:true,attributeFilter:['hidden']})
  if(ui)new MutationObserver(changes=>{
    if(changes.some(c=>c.target===ui||c.target.classList?.contains('screen')||c.target.classList?.contains('screen-hud')))sync()
  }).observe(ui,{attributes:true,attributeFilter:['class'],childList:true,subtree:true})
  sync()
}

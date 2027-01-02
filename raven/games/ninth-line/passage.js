import { network, center, distance } from './wires.js'
import { corridor } from './corridor.js'
import { plot, onPlan } from './route-map.js'

const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x))
const deltaAngle=(target,angle)=>Math.atan2(Math.sin(target-angle),Math.cos(target-angle))
const toward=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
const stride=2.04
const walkKeys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','KeyA','KeyD','KeyE','KeyM','KeyF','Space']

export function startPassage(root,{id,level,calm,guide,t,icon,progress,sound,notice,store,collect,done}){
  const net=network(id)
  const active=new Set(net.switches.filter(c=>Array.isArray(progress?.activated)&&progress.activated.includes(c.key)).map(c=>c.key))
  let secret=progress?.secret===true
  let stopped=false,paused=false,mapping=false,elapsed=0,step=0,flash=0,clock=0,hot=0
  let lastTick=0,lastMap=-1,walking=[],target=null,near=null,caught=0,lastStatus=''
  let angle=0,drag,handle,axisX=0,axisY=0
  const held=new Set()
  const player=center(net.spawn), foe=center(net.haunt)
  const keys=net.switches.length
  const signalDelay=level>5?3.7:5.1
  let severed=false,repel=0,lockout=0,dormant=signalDelay,foeTrail=[],retrace=0
  const controller=new AbortController()
  const on=(object,type,fn)=>object.addEventListener(type,fn,{signal:controller.signal})
  const label=c=>c===net.phone?t('الهاتف','Phone'):c===net.spool?t('التذكار','Memento'):t('مفتاح ','Switch ')+(net.switches.indexOf(c)+1)
  const button=(key,text,style='',attrs='')=>'<button type="button" class="'+style+'" data-walk="'+key+'" '+attrs+'>'+text+'</button>'
  const captions={
    lift:t('تلفريك الجبل','Cable car'),clay:t('ورشة الخزف','Pottery'),
    bus:t('طريق الوادي','Valley road'),archive:t('أرشيف البدّالة','Archives'),heart:t('جوف الردّاد','The Repeater')
  }
  const plan=(isMain=false)=>{
    const z=isMain?60:22
    return '<canvas class="'+(isMain?'floorplan':'minimap')+'" width="'+(net.cols+1)*z+'" height="'+(net.rows+1)*z+'" aria-hidden="true"></canvas>'
  }
  const mapLabel=t('خريطة الممرّ','Passage map')
  root.innerHTML='<section class="walk" aria-label="'+t('ممرّ الأسلاك','Cable passage')+'">'+
    '<canvas class="space" aria-hidden="true"></canvas><div class="tension" aria-hidden="true"></div>'+
    '<div class="walk-left">'+button('map',plan()+'<span>'+icon('map')+t('الخريطة','Map')+'</span>','chart','aria-label="'+mapLabel+'" aria-expanded="false"')+'</div>'+
    '<div class="walk-right"><b>'+captions[id]+'</b><div class="meters" dir="ltr"></div><p class="instruction" role="status"></p></div>'+
    '<div class="danger" role="alert" hidden></div><div class="reticle" aria-hidden="true"></div>'+
    '<div class="drive" aria-hidden="true"><span></span><i></i></div>'+
    '<div class="walk-actions">'+button('trace','','soft trace')+button('pulse','','soft pulse')+'</div>'+
    button('use','','primary operate','hidden')+
    '<span class="walk-help" dir="ltr">WASD · ← → · E · Space · F · M</span>'+
    '<div class="grab" hidden></div>'+
    '<section class="route" aria-label="'+mapLabel+'" hidden><div class="map-head"><h2>'+mapLabel+'</h2>'+
    button('back',icon('close'),'tool','aria-label="'+t('العودة للممرّ','Back to passage')+'"')+'</div>'+
    '<p>'+t('اختر ممرًّا أو وجهة للمشي إليها. الوقت متوقّف هنا.','Tap a passage or choose a destination. Time pauses here.')+'</p>'+
    plan(true)+'<div class="locations"></div></section></section>'
  const query=name=>root.querySelector('.'+name)
  const screen=query('walk'), viewport=query('space'), stick=query('drive'), dot=stick.querySelector('i')
  const diagram=query('route'), compass=query('minimap'), map=query('floorplan')
  const chart=query('chart'), meters=query('meters'), pulse=query('pulse'), trace=query('trace')
  const instruction=query('instruction'), danger=query('danger'), operate=query('operate')
  const tension=query('tension'), grab=query('grab')
  const lens=corridor(viewport,net,id)
  const allOn=()=>active.size===keys
  function desired(){
    if(allOn())return net.phone
    const at=net.at(player)
    return net.switches.filter(c=>!active.has(c.key)).sort((a,b)=>net.path(at,a).length-net.path(at,b).length)[0]
  }
  function touchable(){
    const list=net.targets.filter(c=>!active.has(c.key)&&!(secret&&c===net.spool)&&net.reachable(player,c))
    return list.includes(target)?target:list.sort((a,b)=>distance(center(a),player)-distance(center(b),player))[0]
  }
  function persist(){
    store({activated:[...active],secret})
  }
  function dropPath(){
    walking=[];target=null
  }
  function release(){
    held.clear();handle=null;drag=null;axisX=0;axisY=0
    dot.style.transform=''
  }
  function updateMap(large){
    plot(large?map:compass,net,player,angle,(guide||severed)?null:foe,active,secret,walking,large)
    lastMap=elapsed
  }
  function toggleMap(open){
    if(stopped||paused||caught)return
    mapping=open
    sound.danger(0)
    release()
    chart.setAttribute('aria-expanded',String(open))
    diagram.hidden=!open
    screen.classList.toggle('planning',open)
    if(open){
      updateMap(true)
      query('locations').innerHTML=net.targets.map(c=>{
        const complete=active.has(c.key)||secret&&c===net.spool
        const style=c===net.phone?'phone':c===net.spool?'memento':'power'
        const glyph=c===net.phone?'call':c===net.spool?'book':'bolt'
        return button('to-'+c.key,icon(complete?'done':glyph)+label(c),'soft '+style,complete?'disabled':'')
      }).join('')
      diagram.scrollTop=0
      diagram.querySelector('button').focus({preventScroll:true})
    } else chart.focus({preventScroll:true})
    lastTick=0
    schedule()
  }
  function planTo(c){
    const current=net.at(player)
    const steps=net.path(current,c)
    if(!steps){notice(t('اختَر نقطة داخل الممرّ.','Choose an open tile.'));return}
    if(mapping)toggleMap(false)
    sound.play('tap')
    target=c
    walking=[]
    const ready=net.targets.includes(c)&&net.reachable(player,c)
    if(ready){angle=toward(player,center(c));return}
    if(!steps.length||distance(player,center(current))>.15)walking.push(center(current))
    walking.push(...steps.map(center))
    updateMap(false)
    root.parentNode.focus({preventScroll:true})
  }
  function interact(){
    const c=touchable()
    if(!c){notice(t('قرّب من الجهاز أول.','Get closer to a device.'));return}
    dropPath()
    if(c===net.phone) {
      if(!allOn()){
        notice(t('ما فيه تيّار. شغّل باقي المفاتيح.','No power. Flip the remaining switches.'))
        sound.play('fail');return
      }
      stopped=true
      sound.danger(0)
      done(true)
      return
    }
    if(c===net.spool){
      secret=true;collect();sound.play('wire')
    }else {
      active.add(c.key)
      sound.play(allOn()?'chime':'plug')
      if(allOn())sound.play('ring')
      // The sound of each live contact draws the Repeater. A short grace
      // period lets players turn around even if it reached the next tile.
      if(repel<=0)foeTrail=[]
      repel=Math.max(repel,1.3)
      dormant=Math.min(dormant,1.5)
    }
    persist()
    updateMap(false)
  }
  function sendPulse(){
    if(guide||lockout>0)return
    sound.play('pulse')
    const close=distance(foe,player)<4.6
    // A well-timed pulse disconnects the copy. Simply pushing it down the
    // same tunnel used to make it block the player's next turn.
    severed=close
    repel=close?4.1:1.45;lockout=6.1;flash=1
    foeTrail=[];retrace=0
  }
  function act(key){
    if(stopped||paused||caught)return
    if(key==='map'||key==='back'){toggleMap(!mapping);return}
    if(key.startsWith('to-')){planTo(net.floor[Number(key.slice(3))]);return}
    if(mapping)return
    if(key==='trace'){
      if(walking.length)dropPath()
      else {
        const goal=desired()
        if(goal===touchable())interact()
        else planTo(goal)
      }
    }
    if(key==='pulse')sendPulse()
    if(key==='use')interact()
  }
  on(screen,'click',e=>{
    const b=e.target.closest('[data-walk]')
    if(b&&!b.disabled)act(b.dataset.walk)
    else if(e.target===map&&mapping)planTo(onPlan(map,net,e))
  })
  function onKeys(e){
    if(paused||stopped||caught||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return
    if(!screen.contains(e.target)&&e.target!==root.parentNode&&e.target!==document.body)return
    if(mapping&&e.key==='Escape'){
      e.preventDefault();toggleMap(false);return
    }
    if(!walkKeys.includes(e.code))return
    if(mapping&&e.code!=='KeyM')return
    if(e.code==='Space'&&e.target.closest('button')&&e.target.matches(':focus-visible'))return
    e.preventDefault()
    if(e.repeat)return
    const key=({KeyM:'map',KeyE:'use',KeyF:'trace',Space:'pulse'})[e.code]
    if(key)act(key)
    else {
      held.add(e.code);dropPath()
    }
  }
  // A map escape must be handled before the global pause shortcut.
  on(root.parentNode,'keydown',onKeys)
  on(window,'keyup',e=>held.delete(e.code))
  on(window,'blur',release)
  function setAxis(e) {
    const box=stick.getBoundingClientRect(),range=box.width*.32
    let dx=(e.clientX-box.left-box.width/2)/range
    let dy=(e.clientY-box.top-box.height/2)/range
    const length=Math.max(1,Math.hypot(dx,dy))
    dx/=length;dy/=length
    axisX=Math.abs(dx)<.095?0:dx
    axisY=Math.abs(dy)<.095?0:dy
    dot.style.transform='translate('+(axisX*range)+'px,'+(axisY*range)+'px)'
  }
  on(stick,'pointerdown',e=>{
    if(paused||mapping||handle!=null||e.button!==0)return
    e.preventDefault()
    dropPath();handle=e.pointerId;stick.setPointerCapture(handle);setAxis(e)
  })
  on(stick,'pointermove',e=>{if(handle===e.pointerId)setAxis(e)})
  on(stick,'lostpointercapture',e=>{
    if(handle===e.pointerId){handle=null;axisX=axisY=0;dot.style.transform=''}
  })
  on(viewport,'pointerdown',e=>{
    if(mapping||paused||drag||e.button!==0)return
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0}
    viewport.setPointerCapture(e.pointerId)
  })
  on(viewport,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    drag.moved+=Math.abs(dx)+Math.abs(e.clientY-drag.y)
    if(drag.moved>5){dropPath();angle+=dx*3.2/Math.min(620,viewport.clientWidth)}
    drag.x=e.clientX;drag.y=e.clientY
  })
  on(viewport,'pointerup',e=>{
    if(drag&&drag.id===e.pointerId&&drag.moved<=5&&touchable())interact()
  })
  on(viewport,'lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null})

  function advanceTrail(pos,marks,speed,dt,turn=false){
    if(!marks.length)return false
    const next=marks[0],d=distance(pos,next)
    if(d<.016){marks.shift();return false}
    const aim=toward(pos,next)
    if(turn){
      const off=deltaAngle(aim,angle)
      angle+=clamp(off,-dt*4.1,dt*4.1)
      if(Math.abs(off)>.42)return false
    }
    const length=Math.min(d,dt*speed)
    net.move(pos,Math.cos(aim)*length,Math.sin(aim)*length)
    if(length>=d-.001)marks.shift()
    return true
  }
  function movePlayer(dt){
    let moving=false
    if(walking.length){
      if(net.targets.includes(target)&&net.reachable(player,target,.94)){
        walking=[]
        angle=toward(player,center(target))
      }else moving=advanceTrail(player,walking,stride,dt,true)
    } else {
      const is=key=>held.has(key)?1:0
      angle+=(is('ArrowRight')-is('ArrowLeft'))*dt*2.45
      const forward=is('ArrowUp')+is('KeyW')-is('ArrowDown')-is('KeyS')-axisY
      const right=is('KeyD')-is('KeyA')+axisX
      const v=Math.max(1,Math.hypot(forward,right))
      const length=stride*dt/v
      if(Math.abs(forward)+Math.abs(right)>.04){
        const x=player.x,y=player.y
        net.move(player,(Math.cos(angle)*forward-Math.sin(angle)*right)*length,(Math.sin(angle)*forward+Math.cos(angle)*right)*length)
        moving=Math.hypot(x-player.x,y-player.y)>.001
      }
    }
    if(moving){
      step+=dt*9.8
      if(step>=Math.PI*2){step-=Math.PI*2;sound.play('step')}
    }
  }
  function pursue(dt){
    hot=0
    if(guide){sound.danger(0);return}
    if(dormant>0)dormant-=dt
    else if(repel<=0) {
      if(severed){
        const here=net.at(player)
        // Reconnect behind a bend, at least eight steps from the player.
        const origin=[net.haunt,net.spawn,...net.tunnels].find(c=>
          net.path(here,c).length>=8&&here.x!==c.x&&here.y!==c.y)
        Object.assign(foe,center(origin||net.haunt))
        severed=false
      }
      retrace-=dt
      if(retrace<=0||!foeTrail.length){
        const here=net.at(foe),there=net.at(player)
        const route=net.path(here,there)
        // Recalculate at junctions, not in the middle of a corner.
        if(!foeTrail.length||there===here||net.at(foeTrail[0])!==here){
          foeTrail=route.map(center)
          if(here===there)foeTrail=[{...player}]
        }
        retrace=.32
      }
      advanceTrail(foe,foeTrail,.61+level*.055,dt)
      const path=net.path(net.at(foe),net.at(player))
      const d=distance(player,foe)
      hot=Math.max(0,1-Math.max(d,path.length*.77)/5.2)
      if(path.length<2&&d<.46){
        caught=.92
        grab.hidden=false
        grab.classList.toggle('still',calm)
        grab.innerHTML=calm?'<p>'+t('انقطع الخط','Disconnected')+'</p>':'<img src="art/repeater.webp" alt="">'
        sound.play('snap')
      }
    }
    sound.danger(hot)
  }
  function updateHUD(){
    near=touchable()
    const status=[active.size,secret,guide,severed,near?.key,walking.length>0,hot>.25,repel>0,Math.ceil(lockout)].join('-')
    if(status===lastStatus)return
    lastStatus=status
    meters.innerHTML=icon('bolt')+'<b>'+active.size+' / '+keys+'</b>'+net.switches.map(c=>'<i class="'+(active.has(c.key)?'on':'')+'"></i>').join('')
    instruction.textContent=allOn()?t('ردّ على الهاتف الأحمر','Reach the red phone'):t('شغّل المفاتيح النحاسيّة','Power the brass switches')
    danger.hidden=guide||!(hot>.25||repel>0)
    danger.classList.toggle('safe',repel>0)
    if(!danger.hidden)danger.textContent=severed?t('انقطع صوت الردّاد','Repeater disconnected'):repel>0?t('الخط محمي مؤقتًا','Line briefly protected'):t('الردّاد يقترب','Repeater approaching')
    pulse.hidden=guide
    pulse.disabled=lockout>0
    pulse.innerHTML=icon('tower')+(lockout>0?Math.ceil(lockout)+t(' ث',' s'):t('نبضة','Pulse'))
    const aim=desired()
    trace.hidden=aim===near&&!walking.length
    trace.innerHTML=icon(walking.length?'pause':'route')+(walking.length?t('توقّف','Stop'):aim===near?t('استخدم','Use'):t('اتبع السلك','Follow wire'))
    operate.hidden=!near||!!walking.length
    if(!operate.hidden){
      operate.innerHTML=near===net.phone?icon('call')+(allOn()?t('ارفع السماعة','Answer'):t('افحص الهاتف','Check phone')):near===net.spool?icon('book')+t('خذ التذكار','Take memento'):icon('bolt')+t('شغّل المفتاح','Flip switch')
    }
  }
  function tick(time){
    clock=0
    if(stopped||paused||mapping)return
    const dt=lastTick?Math.min(.068,(time-lastTick)/1000):.016
    if(lastTick&&dt<.027){schedule();return}
    lastTick=time
    if(caught>0){
      caught-=dt
      if(caught<=0){stopped=true;sound.danger(0);done(false);return}
      schedule();return
    }
    elapsed+=dt
    lockout=Math.max(0,lockout-dt)
    flash=Math.max(0,flash-dt*1.42)
    repel=Math.max(0,repel-dt)
    movePlayer(dt)
    pursue(dt)
    const objects=net.targets.filter(c=>c!==net.spool||!secret).map(c=>({...center(c),type:c.type,active:active.has(c.key)}))
    if(!guide&&!severed)objects.push({...foe,type:'R'})
    lens.draw({pos:player,angle,bob:step,objects,time:elapsed,calm,risk:hot,burst:flash})
    if(elapsed-lastMap>.087)updateMap(false)
    tension.style.opacity=(calm?0:hot*.82).toFixed(2)
    updateHUD()
    schedule()
  }
  function schedule(){
    if(!clock&&!mapping&&!paused&&!stopped)clock=requestAnimationFrame(tick)
  }
  function pause(hold){
    if(hold===paused)return
    paused=hold
    if(hold){
      cancelAnimationFrame(clock);clock=0;release();sound.danger(0)
    }else{lastTick=0;schedule()}
  }
  function settings(easy,gentle){
    if(guide!==easy){
      guide=easy;severed=false;dormant=signalDelay;hot=0;repel=0;lockout=0
      Object.assign(foe,center(net.haunt));foeTrail=[]
      if(mapping)updateMap(true)
      updateHUD()
    }
    calm=gentle
  }
  function destroy(){
    stopped=true;cancelAnimationFrame(clock)
    sound.danger(0);controller.abort();lens.destroy()
  }
  updateHUD()
  schedule()
  return {pause,settings,destroy}
}

// The player composes a three-beat phrase. Keep only positions relative to
// the door and short gaps. No real-world timestamps, microphone or network.
export function beatPoint(x,y,elapsed,first){
  const percent=n=>Math.round(Math.min(1,Math.max(0,n))*100)
  return [percent(x),percent(y),first?0:Math.min(1200,Math.max(100,Math.round(elapsed)))]
}

function timeline(){
  let frame=0,remaining=0,anchor,paused=false,destroyed=false
  let action=null
  function tick(now){
    if(paused||destroyed||!action)return
    remaining-=Math.max(0,now-anchor)
    anchor=now
    if(remaining>0)frame=requestAnimationFrame(tick)
    else{
      const run=action
      action=null
      run()
    }
  }
  function later(ms,fn){
    remaining=ms;action=fn;anchor=performance.now()
    if(!paused)frame=requestAnimationFrame(tick)
  }
  function pause(on){
    if(paused===on)return
    paused=on
    if(on)cancelAnimationFrame(frame)
    else if(action){anchor=performance.now();frame=requestAnimationFrame(tick)}
  }
  return {later,pause,destroy(){destroyed=true;cancelAnimationFrame(frame);action=null}}
}

export function knocking(box,view,s,t,sound,commit,save,reduced,art){
  const last=!!view.returning,visitor=view.kind==='talk'
  const hits=s.knocks
  const clock=timeline()
  let tapped=0,completed=false
  const preload=new Image()
  preload.src='art/fourth.webp'
  const layer=document.createElement('div')
  const door=document.querySelector('#set .art-knockDoor')
  const lights=[0,1,2].map(i=>{
    const el=document.createElement('span')
    el.className='brass-light'
    el.style.left=[43,49.2,55.4][i]+'%'
    door?.append(el)
    return el
  })
  layer.className='threshold'+(visitor?' replay-only':'')
  layer.dataset.phase='listen'
  box.append(layer)
  const hit=document.createElement('button')
  hit.type='button'
  hit.className='knock-target'
  hit.dataset.action='knock'
  hit.setAttribute('aria-label',t('دقّ الباب','Knock on the door'))
  const head=document.createElement('section')
  head.className='knock-copy'
  const dial=document.createElement('bdi')
  dial.dir='ltr'
  dial.className='knock-time'
  dial.textContent=last?'05:11 → 03:09':'03:09'
  const status=document.createElement('h2')
  const hint=document.createElement('p')
  const picks=document.createElement('div')
  picks.className='knock-choices'
  head.setAttribute('role','status')
  head.setAttribute('aria-atomic','true')
  head.append(dial,status,hint)
  if(!visitor)layer.append(head,picks)
  const trail=document.createElement('div')
  trail.className='knock-beats'
  trail.dir='ltr'
  trail.setAttribute('aria-hidden','true')
  layer.append(trail)
  const beads=Array.from({length:4},(_,i)=>{
    const bead=document.createElement('i')
    if(i===3)bead.hidden=true
    trail.append(bead)
    return bead
  })
  function say(title,subtitle=''){
    status.textContent=title;hint.textContent=subtitle
  }
  const words=()=>say(t('دقّ على الباب ثلاث مرّات','Knock three times'),
    !hits.length?t('باب شقّتك مقفول من برّا.','Someone locked you in.'):
      hits.length===1?t('باقي دقّتين.','Two more.'):t('باقي دقّة.','One more.'))
  function show(i,point,reply,quiet=false){
    const [x,y]=point
    const ring=document.createElement('span')
    ring.className='knock-pulse'+(reply?' answered':'')+(i===3?' intruder':'')
    ring.style.left=x+'%';ring.style.top=y+'%'
    ring.setAttribute('aria-hidden','true')
    layer.append(ring)
    if(i<3)lights[i].classList.add('on')
    beads[i].hidden=false
    beads[i].className=reply?'answer':'lit'
    if(!quiet)sound.strike(x,y,reply,i===3)
    if(!quiet&&!reduced())ring.classList.add('ripple')
  }
  function clear(){
    layer.querySelectorAll('.knock-pulse').forEach(el=>el.remove())
    for(const lamp of lights)lamp.classList.remove('on')
    for(const bead of beads)bead.className=''
  }
  function choose(name,label,target,primary=false){
    const b=document.createElement('button')
    b.type='button';b.className=primary?'primary':'soft';b.dataset.action=name
    b.textContent=label
    b.addEventListener('click',event=>{
      event.stopPropagation()
      if(completed)return
      completed=true
      if(!last){sound.play('lens');commit(target);return}
      for(const child of picks.children)child.disabled=true
      const mine=name==='knock-back'
      if(!mine)art('wireHand')
      clock.later(mine?50:700,()=>{
        show(3,[50,49],true)
        clock.later(420,()=>commit(target))
      })
    })
    picks.append(b)
  }
  function decide(){
    layer.dataset.phase='decide'
    if(last){
      art('wireHand')
      say(t('دقّاتي… من قبل ساعتين.','My knocks. Two hours ago.'),
        t('يد ثانية تمتدّ للسماعة.','Another hand reaches for the phone.'))
      choose('knock-back',t('أدقّ الرابعة','Knock a fourth time'),view.next,true)
      choose('stay-quiet',t('أسحب يدي','Pull away'),{to:'itsKnock',note:'letIt'})
    }else{
      say(t('الرابعة جت من وراك.','That fourth knock came from behind you.'))
      choose('look-out',t('أطالع من عين الباب','Look through the peephole'),view.next,true)
      choose('turn-back',t('ألتفت','Turn around'),{to:'firstBack',note:'otherHand'})
    }
  }
  function repeat(i=0){
    if(i===0){
      clear()
      layer.dataset.phase='reply'
      if(!visitor)say(last?t('الخطّ التاسع متّصل بشقّتي.','Line Nine is connected to my flat.'):t('أحد يردّ عليك…','Someone knocks back…'))
    }
    show(i,hits[i],true)
    if(i<2)clock.later(hits[i+1][2],()=>repeat(i+1))
    else if(last)clock.later(680,decide)
    else if(!visitor)clock.later(860,()=>{
      layer.dataset.phase='fourth'
      show(3,[50,35],true)
      if(!reduced())layer.classList.add('shock')
      say(t('أربع؟','Four?'))
      clock.later(650,decide)
    })
  }
  function tap(event){
    event?.stopPropagation()
    if(hits.length>=3)return
    const now=performance.now(),rect=layer.getBoundingClientRect()
    const point=event?.detail?
      beatPoint((event.clientX-rect.left)/rect.width,(event.clientY-rect.top)/rect.height,now-tapped,!hits.length):
      beatPoint([.42,.57,.49][hits.length],.4,now-tapped,!hits.length)
    tapped=now
    hits.push(point)
    save()
    show(hits.length-1,point,false)
    if(hits.length===3)echo()
    else words()
  }
  function echo(){
    hit.remove()
    layer.dataset.phase='wait'
    if(!visitor)say(last?t('صوت على الخطّ.','A sound on the line.'):t('اسمع…','Listen…'))
    clock.later(last||visitor?360:590,repeat)
  }
  if(hits.length===3)echo()
  else{
    for(const [i,point] of hits.entries())show(i,point,false,true)
    words()
    layer.prepend(hit)
    hit.addEventListener('click',tap)
  }
  return {
    key(code){
      if(hits.length===3||!['Space','Enter'].includes(code)||document.activeElement===hit)return false
      tap()
      return true
    },
    pause(on){clock.pause(on);if(on)tapped=0},
    destroy(){
      clock.destroy()
      for(const light of lights)light.remove()
      layer.remove()
    }
  }
}

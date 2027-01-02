import { gear,inventory } from './apartment.js?v=apartment-1'
import { action,icons,icon,portrait,actors } from './view.js?v=apartment-1'

icons.focus='M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5 M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
icons.nearer='M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6M7 10h6M10 7v6'
icons.farther='M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6M7 10h6'
const image=id=>'<i class="implement quad-'+gear[id][0]+'" aria-hidden="true"></i>'
const clamp=(n,l,r)=>Math.min(r,Math.max(l,n))
export function bag(s,t,selectable=false){
  const list=inventory(s)
  if(!list.length)return ''
  return '<div class="kit-list">'+list.map(id=>{
    const [,ar,en,detail,meaning]=gear[id]
    const label=image(id)+'<b>'+t(ar,en)+'</b>'
    if(selectable)return action('equip-'+id,label,'equip')
    const note=id==='camera'&&s.notes.includes('evidence')?t('استُخدم الفيلم. الصورة محفوظة في الدفتر.','Film used. The photo is in your journal.'):t(detail,meaning)
    return '<div class="bag-entry">'+label+'<span>'+note+'</span></div>'
  }).join('')+'</div>'
}
export function chooseItem(s,v,t){
  return '<div class="use-space"><section class="use-item"><h2>'+t(...v.goal)+'</h2>'+bag(s,t,true)+
    (v.exit?action('retreat',icon('back')+t('ابتعد','Step away'),'soft'):'')+'</section></div>'
}
// The lens is real cropped scenery. No app or visitor camera is involved.
// Use a bounded translate of the full strip, never stretch the original.
export function observe(box,v,s,t,sound,commit,save){
  let pos=Number.isInteger(s.focus)?s.focus:1,close=!!s.zoomed,drag
  const points=v.points
  const names=points.map((point,i)=>action('focus-'+i,'<b>'+t(...point.name)+'</b>','station','dir="auto"')).join('')
  box.innerHTML='<section class="observation '+(v.home?'peep':'pane')+'">'+
    '<div class="optic" dir="ltr"><div class="sight"><img draggable="false" alt="" src="art/'+actors[v.bg][0]+'.webp"><i class="aim"></i></div></div>'+
    '<div class="instrument"><nav class="bearings" dir="ltr" aria-label="'+t(...v.name)+'">'+names+'</nav>'+
    '<div class="observation-text" aria-live="polite"></div>'+
    '<div class="sight-actions">'+action('retreat',icon('back')+t('ابتعد','Step away'),'soft')+
    action('magnify','','soft')+action('observe','','primary')+'</div></div></section>'
  const sight=box.querySelector('.sight'),photo=sight.querySelector('img')
  const strip=box.querySelector('.bearings')
  const label=box.querySelector('.observation-text')
  const go=box.querySelector('[data-action=observe]'),glass=box.querySelector('[data-action=magnify]')
  function adjust(x=points[pos].x){
    const {clientWidth:w,clientHeight:h}=sight
    const scale=Math.max(w*(v.home?2.68:2.54),h*1.94)*(close?1.58:1)
    const height=scale*941/1672
    photo.style.width=scale+'px'
    photo.style.height=height+'px'
    photo.style.transform='translate('+clamp(w/2-scale*x/100,w-scale,0)+'px,'+clamp(h/2-height*points[pos].y/100,h-height,0)+'px)'
  }
  function draw(readAloud=true){
    const subject=points[pos],active=v.objective===pos
    sight.dataset.zoom=close
    sight.dataset.point=pos
    for(let i=0;i<3;i++)strip.children[i].setAttribute('aria-pressed',String(pos===i))
    label.innerHTML=(subject.actor?portrait(subject.actor):'')+'<p>'+t(...subject.caption)+'</p>'
    glass.setAttribute('aria-pressed',String(close))
    glass.innerHTML=icon(close?'farther':'nearer')+t(close?'أبعد':'قرّب',close?'Widen':'Zoom')
    go.classList.toggle('discovery',active)
    go.innerHTML=active?(v.item?image(v.item):icon('focus'))+t(...v.label):icon('eyes')+t('دقّق','Inspect')
    if(readAloud)sound.play(subject.fx)
    adjust()
  }
  function focus(i){
    pos=clamp(i,0,2)
    s.focus=pos;s.zoomed=close
    save();draw()
  }
  const subscribe=new ResizeObserver(()=>adjust())
  subscribe.observe(sight)
  draw(false)
  sight.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    drag={id:e.pointerId,x:e.clientX,y:e.clientY}
    sight.classList.add('moving')
    sight.setPointerCapture(e.pointerId)
  })
  sight.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    adjust(points[pos].x+(drag.x-e.clientX)/sight.clientWidth*34)
  })
  function stop(e){
    if(drag?.id!==e.pointerId)return
    sight.classList.remove('moving')
    const dist=e.clientX-drag.x,dy=e.clientY-drag.y
    drag=null
    if(e.type==='pointerup'&&Math.abs(dist)>32&&Math.abs(dist)>Math.abs(dy))focus(pos-Math.sign(dist))
    else if(e.type==='pointerup'&&Math.abs(dist)<8&&Math.abs(dy)<8)select('magnify')
    else adjust()
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])sight.addEventListener(name,stop)
  function select(id){
    if(id==='retreat')commit(v.exit)
    else if(id.startsWith('focus-'))focus(Number(id.slice(-1)))
    else if(id==='magnify'){
      close=!close;s.zoomed=close;save();draw(false);sound.play('lens')
    }else if(id==='observe'){
      if(pos===v.objective){commit(v.next);return}
      if(!close){close=true;s.zoomed=true;save();draw()}
      else{
        sound.play(points[pos].fx)
        label.querySelector('p').textContent=t(...v.hint)
      }
    }
  }
  function key(code){
    if(code==='ArrowLeft'||code==='KeyA')focus(pos-1)
    else if(code==='ArrowRight'||code==='KeyD')focus(pos+1)
    else if(code==='KeyE')select('observe')
    else if(code==='KeyZ')select('magnify')
    else if(code==='Backspace')select('retreat')
    else return false
    return true
  }
  return {select,key,destroy:()=>subscribe.disconnect()}
}

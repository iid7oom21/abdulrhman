// A transparent annotation layer over the live board. No image capture,
// serialization or storage. Coordinates are proportional to the play area.
export function chalk(surface){
  const ns='http://www.w3.org/2000/svg'
  const sheet=document.createElementNS(ns,'svg')
  sheet.setAttribute('viewBox','0 0 1000 1000')
  sheet.setAttribute('preserveAspectRatio','none')
  sheet.setAttribute('aria-hidden','true')
  sheet.setAttribute('class','rs-ink')
  let line,pointer=null,count=0
  const clear=()=>{
    sheet.replaceChildren()
    line=null;pointer=null;count=0
  }
  const point=e=>{
    const r=sheet.getBoundingClientRect()
    return (1000*(e.clientX-r.left)/r.width).toFixed(1)+' '+(1000*(e.clientY-r.top)/r.height).toFixed(1)
  }
  sheet.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    e.stopPropagation()
    e.preventDefault()
    pointer=e.pointerId
    sheet.setPointerCapture(pointer)
    line=document.createElementNS(ns,'path')
    line.setAttribute('d','M'+point(e)+'l.1 .1')
    line.setAttribute('vector-effect','non-scaling-stroke')
    sheet.append(line)
    if(sheet.childElementCount>35)sheet.firstChild.remove()
    count=0
  })
  sheet.addEventListener('pointermove',e=>{
    if(!line||pointer!==e.pointerId||count>=1200)return
    e.stopPropagation()
    count++
    line.setAttribute('d',line.getAttribute('d')+'L'+point(e))
  })
  for(const type of ['pointerup','lostpointercapture','pointercancel','click']){
    sheet.addEventListener(type,e=>{
      e.stopPropagation()
      if(e.pointerId===pointer){line=null;pointer=null}
    })
  }
  // Some games rebuild the board for every move. Keep the same overlay
  // until the player clears it or the round ends, even after a rebuild.
  const redraw=new MutationObserver(()=>{
    if(!surface.contains(sheet))surface.append(sheet)
  })
  return {
    reset(){
      redraw.disconnect()
      clear()
      sheet.remove()
      surface.classList.remove('rs-paper')
    },
    set(active){
      if(active&&!surface.contains(sheet)){
        surface.append(sheet)
        redraw.observe(surface,{childList:true})
      }
      sheet.classList.toggle('rs-writing',active)
      surface.classList.toggle('rs-paper',!!sheet.isConnected)
    },
    clear
  }
}

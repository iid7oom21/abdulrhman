// Atmospheric particles live in screen space over the rainy window. No part
// of the portraits or backgrounds is stretched or animated as a puppet.
export function storm(canvas) {
  const ctx=canvas.getContext('2d')
  if(!ctx)return {set(){},close(){}}
  let shown=false,art='',req=0,prev=0
  const rain=['maskGlass','palm','title','locked','overrun','ridge','flood','vera','courtShift','courtLast','exchange','mansour','lift','bus','hilal','stay','mask']
  const drops=Array.from({length:126},()=>({x:Math.random(),y:Math.random(),s:.25+Math.random()*.8,a:Math.random()*6.29}))
  function draw(ms){
    if(!shown)return
    req=requestAnimationFrame(draw)
    if(ms-prev<41)return
    const dt=Math.min(.1,(ms-prev)/1000)
    prev=ms
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    else ctx.clearRect(0,0,w,h)
    const window=rain.includes(art)
    const interior=['locked','overrun'].includes(art)
    const pane=interior?document.querySelector('.art-'+art):null
    const bounds=pane?.getBoundingClientRect()
    const base=canvas.getBoundingClientRect()
    if(bounds){
      ctx.save()
      ctx.beginPath()
      ctx.rect(bounds.left-base.left+bounds.width*.065,bounds.top-base.top,bounds.width*.215,bounds.height*.44)
      ctx.clip()
    }
    ctx.lineWidth=1
    for(const p of drops){
      if(window){
        p.x-=dt*p.s*.04
        p.y+=dt*p.s*.73
        if(p.y>1){p.y-=1;p.x=Math.random()}
        ctx.strokeStyle='rgba(177,214,227,'+(p.s*.15)+')'
        ctx.beginPath();ctx.moveTo(p.x*w,p.y*h);ctx.lineTo(p.x*w+1,p.y*h-20*p.s);ctx.stroke()
      }else{
        p.y-=dt*.035*p.s
        if(p.y<0)p.y=1
        ctx.fillStyle='rgba(241,200,136,'+(.135+.13*Math.cos(ms*.002+p.a))+')'
        ctx.fillRect(p.x*w+Math.sin(p.a+ms*.0006)*15,p.y*h,p.s*2,p.s*2)
      }
    }
    if(bounds)ctx.restore()
  }
  function set(active,name) {
    art=name
    const next=active&&!!name
    if(shown===next)return
    shown=next
    if(shown)req=requestAnimationFrame(draw)
    else{cancelAnimationFrame(req);ctx.clearRect(0,0,canvas.width,canvas.height)}
  }
  return {set,close:()=>set(false,'')}
}

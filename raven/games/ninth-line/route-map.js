// An accessible list of destinations and a clickable plan accompany the small
// compass. The plan uses the very same grid and orientation as the camera.
import { center } from './wires.js'

export function plot(canvas,net,player,angle,foe,activated,secret,trail,large=false) {
  const ctx=canvas.getContext('2d')
  const size=canvas.width/(net.cols+1)
  ctx.fillStyle='#051010';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.save()
  ctx.translate(size*.5,size*.5)
  ctx.scale(size,size)
  for(const c of net.tunnels){
    ctx.fillStyle='#294347'
    ctx.fillRect(c.x-.01,c.y-.01,1.02,1.02)
  }
  ctx.lineJoin='round';ctx.lineCap='round'
  if(trail.length){
    ctx.strokeStyle='#ebcf86'
    ctx.lineWidth=large?.106:.19
    ctx.beginPath();ctx.moveTo(player.x,player.y)
    for(const waypoint of trail)ctx.lineTo(waypoint.x,waypoint.y)
    ctx.stroke()
  }
  function spot(pos,r,color) {
    ctx.beginPath();ctx.arc(pos.x,pos.y,r,0,Math.PI*2)
    ctx.fillStyle=color;ctx.fill()
  }
  const ratio=large?1:1.13
  net.targets.forEach((c,i)=>{
    const point=center(c),on=activated.has(c.key)
    if(c===net.spool&&secret)return
    const ink=c===net.spool?'#82efff':c===net.phone?'#ff8067':on?'#8fd3a2':'#ffbf4b'
    if(c===net.spool){
      spot(point,.37*ratio,ink)
      spot(point,.20*ratio,'#051313')
    }
    else {
      ctx.fillStyle=ink
      ctx.fillRect(point.x-.405*ratio,point.y-.405*ratio,.81*ratio,.81*ratio)
      if(large||on){
        ctx.fillStyle='#150c07';ctx.font='bold .63px sans-serif';ctx.textAlign='center'
        ctx.fillText(c===net.phone?'☎':on?'✓':String(i+1),point.x,point.y+.235)
      }
    }
  })
  if(foe){
    spot(foe,.46*ratio,'#ad1310')
    spot(foe,.26*ratio,'#fff1d3')
    spot(foe,.13*ratio,'#742322')
  }
  ctx.translate(player.x,player.y)
  ctx.scale(ratio,ratio);ctx.rotate(angle)
  ctx.beginPath();ctx.moveTo(.64,0);ctx.lineTo(-.42,.44);ctx.lineTo(-.25,0);ctx.lineTo(-.42,-.44);ctx.closePath()
  ctx.lineWidth=.1;ctx.strokeStyle='#002426';ctx.stroke();ctx.fillStyle='#fff5de';ctx.fill()
  ctx.restore()
}

export function onPlan(canvas,net,e) {
  const box=canvas.getBoundingClientRect()
  // A landscape tablet may letterbox the plan to fit beside the legend.
  const size=Math.min(box.width/(net.cols+1),box.height/(net.rows+1))
  const x=(e.clientX-box.left-box.width/2)/size+net.cols/2
  const y=(e.clientY-box.top-box.height/2)/size+net.rows/2
  if(x<0||y<0||x>=net.cols||y>=net.rows)return null
  const c=net.cell(x,y)
  return c&&c.type!=='#'?c:null
}

// Perspective renderer for phones without a WebGL context. A ray crosses the
// cell grid once per column. Floor, ceiling and walls share a light field, and
// depth-tested figures are clipped against the same column distances.
const TAU=Math.PI*2, size=256, side=size-1
const height=1.24, eye=.58
const art={}
let atlas
function picture(id) {
  if(!art[id]){
    const image=new Image()
    image.src=new URL('art/'+id+'.webp',import.meta.url)
    art[id]=image
  }
  return art[id]
}
function cut(sheet,x,y){
  const c=document.createElement('canvas')
  c.width=c.height=size
  const ctx=c.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(sheet,x+3,y+3,506,506,0,0,size,size)
  return ctx
}
function read(ctx){return ctx.getImageData(0,0,size,size).data}
function surfaces(image){
  const plaster=cut(image,0,0), bank=cut(image,512,0)
  const numbered=cut(image,0,0)
  numbered.globalAlpha=.76
  numbered.fillStyle='#632116'
  numbered.font='bold 44px Georgia'
  numbered.fillText('№ 9',74,104)
  numbered.fillRect(72,110,99,3)
  const floor=cut(image,0,512), roof=cut(image,512,512)
  const lit=cut(image,512,512)
  lit.fillStyle='#30211c'
  lit.fillRect(86,94,84,68)
  lit.fillStyle='#c79055'
  lit.fillRect(90,98,76,60)
  lit.fillStyle='#3b2111'
  lit.fillRect(94,102,68,52)
  lit.shadowColor='#ffb962';lit.shadowBlur=12
  lit.fillStyle='#fff0ad'
  for(let i=0;i<5;i++)lit.fillRect(97+13*i,105,10,46)
  return [plaster,bank,floor,roof,lit,numbered].map(read)
}

// Warm service lights, colder spill between them, rusty red near the receiver.
// Sample an immutable field instead of recomputing several lights per pixel.
function lighting(net,id) {
  const width=net.cols*16, rows=net.rows*16
  const lamps=new Set(), amber=new Float32Array(width*rows), red=new Float32Array(width*rows)
  const dots=[]
  for(const spot of net.tunnels){
    const panel=spot.type==='F'||spot.type==='P'
    const ceiling=(spot.x*3+spot.y*7)%8===2||spot.type==='S'||panel
    if(ceiling)lamps.add(spot.key)
    if(ceiling||spot.type==='O')dots.push({x:spot.x+.5,y:spot.y+.5,signal:spot.type==='P',power:panel?1.48:ceiling?.83:.68})
  }
  for(let y=0;y<rows;y++)for(let x=0;x<width;x++){
    let gold=0, vermilion=id==='heart'?.26:id==='archive'?.085:0
    for(const d of dots){
      const distance=(d.x-(x+.5)/16)**2+(d.y-(y+.5)/16)**2
      if(distance>10)continue
      const glow=d.power/(1+distance*2)
      if(d.signal)vermilion+=glow
      else gold+=glow
    }
    const n=y*width+x
    amber[n]=Math.min(1.6,gold)
    red[n]=Math.min(1.5,vermilion)
  }
  return {width,lamps,amber,red}
}

export function corridor(canvas,net,id){
  const ctx=canvas.getContext('2d',{alpha:false})
  if(!ctx)throw new Error('This browser does not provide a canvas')
  const sheet=picture('walls'), figures=picture('relics'), monster=picture('repeater')
  const {width:stride,lamps,amber,red}=lighting(net,id)
  let w,h,focal,frame,pixels,depth,columns,shadows
  let degraded=false
  function resize(){
    const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight)
    const scale=Math.min(1.3,Math.sqrt(216000/(width*height)),960/Math.max(width,height))
    canvas.width=w=Math.max(1,Math.round(width*scale))
    canvas.height=h=Math.max(1,Math.round(height*scale))
    focal=Math.max(w*.64,Math.min(h*.55,w*.96))
    depth=new Float32Array(w)
    columns=Float32Array.from({length:w},(_,x)=>(x+.5-w*.5)/focal)
    frame=ctx.createImageData(w,h)
    pixels=frame.data
    pixels.fill(255)
    shadows=ctx.createRadialGradient(w*.5,h*.46,Math.min(w,h)*.21,w*.5,h*.52,Math.max(w,h)*.69)
    shadows.addColorStop(0,'#02090900')
    shadows.addColorStop(.7,'#01050634')
    shadows.addColorStop(1,'#010404da')
  }
  resize()
  const watcher=new ResizeObserver(resize)
  watcher.observe(canvas)
  const lit=new Uint8Array(net.floor.length)
  for(const key of lamps)lit[key]=1
  function glow(x,y,r,tint){
    if(r<.2)return
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r)
    gradient.addColorStop(0,tint)
    gradient.addColorStop(1,'rgba(0,0,0,0)')
    ctx.fillStyle=gradient
    ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  // Project opaque spans only. Drawing the entire sprite over the wall at
  // corners would let the Repeater show through doors.
  function sprite(obj,horizon,head,time,calm){
    const {type,z,offset,active}=obj
    if(z<.15)return
    const man=type==='R', ghost=man&&!calm
    const reel=type==='O', exit=type==='P'
    const unit=focal/z, u=w*.5+offset*unit
    const high=unit*(man?1.16:reel?.34:.51)
    const wide=man?high*2/3:high
    const v=horizon+unit*head-high*(man?1.02:reel?1.44:1.59)+(ghost?Math.sin(time*3)*unit*.017:0)
    const left=u-wide*.5
    const begin=Math.max(0,Math.floor(left)), end=Math.min(w,Math.ceil(u+wide*.5))
    if(begin>=end)return
    const image=man?monster:figures
    const tint=man?'#5aaabe42':active?'#54cabb7e':exit?'#ff2515d0':reel?'#7cebf6b0':'#ff9916cb'
    let start=-1
    for(let x=begin;x<=end;x++){
      if(x<end&&depth[x]>=z-.04){if(start<0)start=x;continue}
      if(start<0)continue
      const edge1=start===begin?Math.max(0,start-high*.25):start
      const edge2=x===end?Math.min(w,end+high*.25):x
      ctx.save()
      ctx.beginPath()
      ctx.rect(edge1,0,edge2-edge1,h)
      ctx.clip()
      const bottom=horizon+unit*head
      ctx.fillStyle='rgba(0,0,0,.55)'
      ctx.beginPath();ctx.ellipse(u,bottom,wide*.49,high*.095,0,0,TAU);ctx.fill()
      if(!man){
        ctx.fillStyle='#100f0d'
        ctx.fillRect(u-wide*.087,v+high*.5,wide*.174,bottom-v-high*.5)
        ctx.fillStyle='#715137'
        ctx.fillRect(u-wide*.065,v+high*.66,wide*.012,bottom-v-high*.66)
        ctx.fillStyle='#2f2219'
        ctx.fillRect(u-wide*.29,bottom-.024*unit,wide*.58,.032*unit)
      }
      glow(u,v+high*.38,wide*.81,tint)
      if(image.naturalWidth){
        if(active)ctx.globalAlpha=.55
        if(man)ctx.drawImage(image,left,v,wide,high)
        else ctx.drawImage(image,exit?420:0,reel?420:0,420,420,left,v,wide,high)
      } else {
        ctx.fillStyle=man?'#15080c':exit?'#a11206':reel?'#8adce4':'#d79239'
        ctx.fillRect(left+wide*.2,v,wide*.6,high)
        ctx.fillStyle='#ffe396';ctx.font='bold '+high*.4+'px sans-serif';ctx.textAlign='center'
        ctx.fillText(man?'9':exit?'☎':reel?'◎':'ϟ',u,v+high*.6)
      }
      ctx.globalAlpha=1
      if(!man&&!exit&&!reel){
        ctx.fillStyle=active?'#90fbcf':'#fff3b7'
        ctx.beginPath();ctx.arc(u,v+high*.115,high*.035,0,TAU);ctx.fill()
        glow(u,v+high*.115,high*.27,tint)
      }
      if(man&&ghost)glow(u,v+high*.12,high*.27,'#f2ead82a')
      ctx.restore()
      start=-1
    }
  }
  function draw({pos,angle,bob,objects,time,calm,risk,burst}){
    if(!atlas&&!degraded&&sheet.naturalWidth){
      try{atlas=surfaces(sheet)}catch{degraded=true}
    }
    const tex=atlas
    const cos=Math.cos(angle),sin=Math.sin(angle)
    const head=eye+(calm?0:.014*Math.sin(bob))
    const horizon=h*(h>w?.456:.48)
    const lamp=calm?1:.975+Math.sin(time*5.1)*.019+Math.sin(time*4.2)*.015
    const pulse=calm?0:burst*.66
    const floor=net.floor,cols=net.cols,limitX=cols-.02,limitY=net.rows-.02
    const startX=pos.x|0, startY=pos.y|0
    for(let x=0;x<w;x++){
      const u=columns[x], dx=cos-u*sin,dy=sin+u*cos
      let cx=startX,cy=startY
      const stepX=dx<0?-1:1,stepY=dy<0?-1:1
      const ddX=1/Math.max(.000001,Math.abs(dx)),ddY=1/Math.max(.000001,Math.abs(dy))
      let hitX=(dx<0?pos.x-cx:cx+1-pos.x)*ddX
      let hitY=(dy<0?pos.y-cy:cy+1-pos.y)*ddY
      let d=0,across=false
      do {
        across=hitX<hitY
        if(across){d=hitX;hitX+=ddX;cx+=stepX}
        else {d=hitY;hitY+=ddY;cy+=stepY}
      }while(floor[cx+cy*cols]?.type!=='#'&&d<25)
      depth[x]=d
      const wx=pos.x+d*dx,wy=pos.y+d*dy
      const fog=d/(d+6.7),fall=1-fog
      const wallLight=(Math.floor(wy*16)*stride+Math.floor(wx*16))
      const warmth=amber[wallLight]*lamp
      const hot=red[wallLight]
      const lateral=across?.91:.78
      const key=(cx*37+cy*17+(across?2:0))%13
      const tile=tex?.[key<4?1:key===8?5:0]
      let tx=(across?Math.floor(wy*size):Math.floor(wx*size))&side
      if((across&&dx>0)||(!across&&dy<0))tx=side-tx
      const line=height*focal/d, top=horizon-(height-head)*focal/d
      const start=Math.max(0,Math.ceil(top-.5)),end=Math.min(h,Math.ceil(top+line-.5))
      const r=fall*lateral*(.31+warmth*1.21+hot*1.2+pulse*.46)
      const g=fall*lateral*(.51+warmth*.77-hot*.17+pulse)
      const b=fall*lateral*(.61+warmth*.36-hot*.21+pulse*1.1)
      const increment=size/line
      let ty=(start+.5-top)*increment
      for(let y=start,idx=(start*w+x)*4;y<end;y++,idx+=w*4,ty+=increment) {
        const from=(((ty|0)&side)*size+tx)*4
        const torch=.54*fall/(1+u*u*4+((y-horizon)/focal)**2*4)
        const ao=ty<23?.56+ty*.019:ty>214?1-(ty-214)*.014:1
        pixels[idx]=((tile?tile[from]:109)*(r+torch*.85))*ao+fog*9
        pixels[idx+1]=((tile?tile[from+1]:100)*(g+torch*.78))*ao+fog*24
        pixels[idx+2]=((tile?tile[from+2]:94)*(b+torch*.65))*ao+fog*28
      }
    }
    // Slopes are constant across one scanline. Sampling the floor first in
    // world coordinates keeps the tiles in place when the camera rotates.
    for(let y=0;y<h;y++){
      const low=y+.5>horizon
      const d=(low?head:height-head)*focal/Math.max(.001,Math.abs(y+.5-horizon))
      if(d>Math.max(limitX,limitY)*1.45)continue
      let wx=pos.x+d*(cos-columns[0]*sin),wy=pos.y+d*(sin+columns[0]*cos)
      const rx=-d*sin/focal,ry=d*cos/focal
      const fall=1/(1+d*.192)
      for(let x=0,idx=y*w*4;x<w;x++,idx+=4,wx+=rx,wy+=ry){
        if(d>depth[x]+.00001||wx<0||wy<0||wx>=limitX||wy>=limitY)continue
        const lampCell=lit[(wy|0)*cols+(wx|0)]
        const tile=tex?.[low?2:lampCell?4:3]
        const location=((wy*16)|0)*stride+((wx*16)|0)
        const light=amber[location]*lamp,hot=red[location]
        const tx=(wx*size|0)&side,ty=(wy*size|0)&side, from=(ty*size+tx)*4
        const pool=low?1/(1+Math.abs(columns[x])*3):.2
        const reflect=lampCell&&low?Math.max(0,1-Math.abs(128-tx)/115)*.32:0
        const br=low?.53+pool*.21+reflect:.53
        pixels[idx]=(tile?tile[from]:90)*fall*(br*.62+light*.88+hot+pulse*.33)
        pixels[idx+1]=(tile?tile[from+1]:87)*fall*(br*.93+light*.55-hot*.09+pulse*.82)
        pixels[idx+2]=(tile?tile[from+2]:89)*fall*(br*1.09+light*.25-hot*.14+pulse*.96)
        if(!low&&lampCell&&tx>96&&tx<159&&ty>=105&&ty<151&&(tx-97)%13<10){
          pixels[idx]=255;pixels[idx+1]=222;pixels[idx+2]=149
        }
      }
    }
    ctx.putImageData(frame,0,0)
    const projected=objects.map(o=>{
      const dx=o.x-pos.x,dy=o.y-pos.y
      return {...o,z:dx*cos+dy*sin,offset:dy*cos-dx*sin}
    }).sort((a,b)=>b.z-a.z)
    for(const o of projected)sprite(o,horizon,head,time,calm)
    ctx.fillStyle=shadows;ctx.fillRect(0,0,w,h)
    if(risk>.18){
      ctx.strokeStyle='rgba(197,36,17,'+(.12+.6*risk)+')'
      ctx.lineWidth=1+Math.min(w,h)*risk*.035
      ctx.strokeRect(0,0,w,h)
    }
  }
  return {draw,destroy:()=>watcher.disconnect()}
}

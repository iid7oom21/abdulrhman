import {table,el,btn,tag,note,grid,next,arrow} from './night-kit.js'

// Touch controls work on the same screen, or use WASD and the arrow keys.
function pads(g, left, right, action) {
  const pad = (label, player) => {
    const keys = arrow.map((a,d) => {
      const key = btn(a,()=>action(player,d))
      key.setAttribute('aria-label',label+' '+a)
      key.style.padding='4px'
      return key
    })
    keys[0].style.gridColumn='2'
    const arrows = grid(3,keys[0],keys[3],keys[2],keys[1])
    keys[3].style.gridColumn='1'
    arrows.dir='ltr'
    return el('div','',tag(label),arrows)
  }
  g.on(window,'keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return
    const code=['KeyW','KeyD','KeyS','KeyA','ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(event.code)
    if(code===-1)return
    event.preventDefault()
    action(code>>2,code%4)
  })
  const pair=grid(2,pad(left,0),pad(right,1))
  pair.dir='ltr'
  return pair
}

function arena(width,height) {
  const canvas=el('canvas','rn-wide')
  canvas.width=width
  canvas.height=height
  canvas.style.cssText='border:1px solid #456079;border-radius:9px;width:100%;height:auto;display:block;margin:auto;max-width:490px;background:#061426'
  return canvas
}

export function monster(g){
  const ui=table(g,'dome-sky')
  const canvas=arena(660,396),ctx=canvas.getContext('2d')
  const blocks=[12,20,24,32],stars=new Set([6,22,38])
  let camera=18, face=1, creature=16, shots=0, frozen=false
  const status=note('')
  const photo=btn('التقط صورة',()=>{
    if(!frozen)return g.say('الوحش خارج الضوء. وجّه العدسة نحوه.')
    shots++;g.tone(766,.12)
    creature=[28,7,37][shots-1]
    if(creature===camera)creature=16
    draw()
    if(shots===3)ui.win('جمع المصوّر ثلاث لقطات للوحش الخجول.',3)
  },'is-go')
  function move(person,d){
    if(ui.done)return
    if(!person&&frozen)return g.say('تجمّد الوحش في الضوء. التقط صورة أو حرّك الكاميرا.')
    if(person&&d!==face){face=d;draw();return}
    const dest=next(person?camera:creature,d,9,5)
    if(dest<0 || blocks.includes(dest) || dest===camera || dest===creature)return
    if(person)camera=dest
    else{
      creature=dest
      if(stars.delete(dest))g.tone(490)
    }
    draw()
    if(!stars.size)ui.win('جمع الوحش النجوم الثلاثة قبل اكتمال الألبوم.',3)
  }
  function draw(){
    const light=new Set()
    for(let p=next(camera,face,9,5);p!==-1&&!blocks.includes(p);p=next(p,face,9,5))light.add(p)
    frozen=light.has(creature)
    ctx.clearRect(0,0,660,396)
    for(let i=0;i<45;i++){
      const x=42+72*(i%9),y=54+72*Math.floor(i/9)
      ctx.fillStyle=blocks.includes(i)?'#566780':light.has(i)?'#815f2d':'#10283d'
      ctx.fillRect(x-34,y-34,68,68)
      if(stars.has(i)){
        ctx.textAlign='center';ctx.fillStyle='#ffdb70';ctx.font='48px serif';ctx.fillText('★',x,y+16)
      }
      if(i===creature){
        ctx.fillStyle=frozen?'#bcf6ff':'#c38efa'
        ctx.beginPath();ctx.arc(x,y,25,Math.PI,2*Math.PI)
        ctx.lineTo(x+25,y+25);ctx.lineTo(x,y+16);ctx.lineTo(x-25,y+25);ctx.fill()
        ctx.fillStyle='#120e37'
        for(const dx of [-9,9])ctx.fillRect(x+dx-3,y-7,7,frozen?3:13)
      }
      if(i===camera){
        ctx.save();ctx.translate(x,y);ctx.rotate(face*Math.PI/2)
        ctx.fillStyle='#87d8ff';ctx.fillRect(-24,-9,48,33)
        ctx.beginPath();ctx.moveTo(-14,-15);ctx.lineTo(0,-30);ctx.lineTo(14,-15);ctx.fill()
        ctx.fillStyle='#071426';ctx.beginPath();ctx.arc(0,8,11,0,2*Math.PI);ctx.fill();ctx.restore()
      }
    }
    status.textContent='نجوم '+(3-stars.size)+' / 3 · صور '+shots+' / 3'
    g.say(frozen?'تجمّد الوحش. التقط الصورة!':'اجمع ٣ نجوم أو التقط ٣ صور. سهم المصوّر يوجّه الضوء، وتكراره يحرّك المصوّر.')
  }
  ui.show(status,canvas,pads(g,'الوحش · WASD','المصوّر · الأسهم',move),photo)
  draw()
}

export function arms(g){
  const ui=table(g,'museum-base')
  const canvas=arena(640,360),ctx=canvas.getContext('2d')
  const targets=[[4,1],[2,4],[5,3]]
  let grips, round=0, drops=0
  const status=note('')
  const zero=()=>{grips=[[1,2],[3,2]]}
  zero()
  function move(side,d){
    if(ui.done)return
    const hand=grips[side]
    const x=hand[0]+[0,1,0,-1][d],y=hand[1]+[-1,0,1,0][d]
    if(x<0||x>8||y<0||y>4)return
    hand[0]=x;hand[1]=y
    const [[l,t],[r,b]]=grips
    if(r-l>3||r-l<1||Math.abs(t-b)>1){
      drops++;g.tone(105,.35);zero()
      g.say('سقطت القطعة. حرّك الذراعين بالتناوب.')
    } else if(l===targets[round][0]&&t===targets[round][1]&&r-l===2&&t===b){
      g.tone(660,.25)
      if(++round===targets.length)return ui.win('أوصلتما القطع الثلاث. عدد السقطات '+drops,Math.max(1,10-drops))
      g.say('تم التسليم. اتجها إلى الهدف الجديد.')
    }
    draw()
  }
  function draw(){
    ctx.clearRect(0,0,640,360)
    const X=n=>48+n*68,Y=n=>44+n*68
    for(let x=0;x<9;x++)for(let y=0;y<5;y++){
      ctx.beginPath();ctx.arc(X(x),Y(y),3,0,2*Math.PI)
      ctx.fillStyle='#547490';ctx.fill()
    }
    const [tx,ty]=targets[round]
    ctx.strokeStyle='#85efd1';ctx.lineWidth=5;ctx.setLineDash([9,7]);ctx.strokeRect(X(tx)-27,Y(ty)-29,190,58)
    ctx.setLineDash([])
    const [[x1,y1],[x2,y2]]=grips
    ctx.lineWidth=10;ctx.strokeStyle='#e8c38d'
    ctx.beginPath();ctx.moveTo(X(x1),Y(y1));ctx.lineTo(X(x2),Y(y2));ctx.stroke()
    ctx.save();ctx.translate((X(x1)+X(x2))/2,(Y(y1)+Y(y2))/2)
    ctx.rotate(Math.PI/4);ctx.fillStyle='#ffdc94';ctx.fillRect(-15,-15,30,30);ctx.restore()
    grips.forEach(([x,y],i)=>{
      const px=X(x),py=Y(y),base=i?638:2
      ctx.strokeStyle=i?'#b7a3f7':'#6cd0ed';ctx.lineWidth=15;ctx.lineJoin='round'
      ctx.beginPath();ctx.moveTo(base,180);ctx.lineTo((base+px)/2,py);ctx.lineTo(px,py);ctx.stroke()
      ctx.beginPath();ctx.arc(px,py,15,0,2*Math.PI);ctx.fillStyle='#061426';ctx.fill();ctx.stroke()
    })
    status.textContent='القطعة '+(round+1)+' / 3 · السقطات '+drops
  }
  ui.show(status,canvas,pads(g,'اليسار · WASD','اليمين · الأسهم',move))
  g.say('طابقا المقبضين مع طرفي الإطار. لا تميلا أكثر من صف ولا تمدّا الذراعين أكثر من ثلاث خانات.')
  draw()
}

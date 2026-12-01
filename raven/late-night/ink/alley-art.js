// Original coastal model. The same measured drawing supplies the workbench, still and cover.
import {WIDTH, HEIGHT, CINEMA, SQUARE, inspectPlan} from './alley-rules.js';

import {buildingColors} from './alley-materials.js';
import {drawSquare, squareAnchor} from './alley-square.js';

const WIDTH_PX = 960;
const HEIGHT_PX = 540;
function projectAlley(roof,x,y,z) {
  const raw=roof ? [190+x*81+y*45,252-x*24+y*35-z*37] :
      [422+x*75-y*55,159+x*28+y*38-z*43];
  return [480+(raw[0]-480)*1.32,286+(raw[1]-270)*1.27];
}

export function buildingAnchor(plan, cell) {
  if (plan.camera === 'square') return squareAnchor(plan, cell);
  const [x,y] = projectAlley(plan.camera === 'roof', cell % WIDTH + .5, Math.floor(cell / WIDTH) + .88, plan.cells[cell] * .4);
  if (x < 0 || y < 0 || x > WIDTH_PX || y > HEIGHT_PX) return null;
  return [Math.round(x / WIDTH_PX * 1000), Math.round(y / HEIGHT_PX * 1000)];
}

export function drawAlley(canvas, plan, marked = null) {
  if (plan.camera === 'square') return drawSquare(canvas, plan);
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const roof = plan.camera === 'roof';
  const metrics = inspectPlan(plan);
  ctx.save();
  ctx.setTransform(canvas.width/WIDTH_PX, 0, 0, canvas.height/HEIGHT_PX, 0, 0);

  function polygon(points, fill, stroke, width = 1) {
    ctx.beginPath();
    points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    if (fill) {ctx.fillStyle=fill;ctx.fill();}
    if (stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  }
  function line(a,b,color,width=1) {
    ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;
    ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
  }
  const point=(x,y,z=0)=>projectAlley(roof,x,y,z);
  const poly3=(p,fill,stroke,width)=>polygon(p.map(v=>point(...v)),fill,stroke,width);
  const line3=(a,b,colour,width)=>line(point(...a),point(...b),colour,width);
  function top(x,y,w,d,z,fill,edge) {
    poly3([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],fill,edge,.8);
  }
  function block(x,y,w,d,z,h,colours) {
    // Four faces allow the elevated camera to see the opposite wall.
    const dx=roof?0:w;
    poly3([[x+dx,y,z],[x+dx,y+d,z],[x+dx,y+d,z+h],[x+dx,y,z+h]],colours[2]);
    poly3([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],colours[1]);
    top(x,y,w,d,z+h,colours[0]);
  }
  function sea() {
    const sky=ctx.createLinearGradient(0,0,0,220);
    sky.addColorStop(0,'#172439');sky.addColorStop(.65,'#677777');sky.addColorStop(1,'#c5a990');
    ctx.fillStyle=sky;ctx.fillRect(0,0,960,540);
    const sunX=roof?700:226;
    const sun=ctx.createRadialGradient(sunX,88,2,sunX,88,93);
    sun.addColorStop(0,'#ffd3a6');sun.addColorStop(.1,'#edb594');sun.addColorStop(.19,'#cca59091');sun.addColorStop(1,'#b4a59500');
    ctx.fillStyle=sun;ctx.fillRect(sunX-95,0,190,185);
    polygon([[0,135],[67,127],[124,113],[158,116],[214,102],[282,115],[330,111],[407,131],[496,124],[539,135],[642,123],[728,132],[789,114],[869,119],[960,102],[960,175],[0,175]],'#575f67');
    const water=ctx.createLinearGradient(0,140,0,540);
    water.addColorStop(0,'#728e8d');water.addColorStop(.52,'#4b737c');water.addColorStop(1,'#263f4b');
    ctx.fillStyle=water;ctx.fillRect(0,137,960,403);
    for(let i=0;i<180;i++){
      const x=(i*173)%959, y=142+(i*43)%386, length=5+((i*37)%43)*(y/480+.4);
      line([x,y],[x+length,y-.4],Math.abs(x-sunX)<68?'#d7be9b70':'#c6d2c938',1+(i%3)*.25);
    }
    // The breakwater and its lantern stay on the horizon in both views.
    line([0,153],[113,144],'#454f55',3);
    polygon([[82,145],[85,118],[91,118],[94,145]],'#c5b9a4');
    polygon([[82,119],[88,112],[95,119]],'#424c54');
    ctx.fillStyle='#e7c991';ctx.fillRect(85,120,5,4);
    for(const [x,y,size] of [[745,160,11],[187,187,19],[846,219,15]]){
      polygon([[x-size,y],[x+size,y],[x+size*.45,y+3],[x-size*.6,y+3]],'#344955');
      line([x,y-2],[x,y-size],'#425763',1.4);
      polygon([[x-1,y-size],[x-1,y-2],[x-size*.45,y-2]],'#cdbb9e');
    }
  }
  function window(x,y,z,w,h,side,lit) {
    const pt=(u,v)=>side==='south'?[x+u,y,z+v]:[x,y+u,z+v];
    poly3([pt(0,0),pt(w,0),pt(w,h),pt(0,h)],'#344752','#866e62',.7);
    poly3([pt(.018,.025),pt(w-.018,.025),pt(w-.018,h-.025),pt(.018,h-.025)],lit?'#e4b782':'#78969b');
    line3(pt(w*.48,0),pt(w*.48,h),'#40525b',1);
    line3(pt(-.025,-.02),pt(w+.025,-.02),'#e8d5ae',1.5);
  }
  function building(cell,floors) {
    const x=cell%WIDTH+.09, y=Math.floor(cell/WIDTH)+.08, w=.82, d=.81;
    const shade=buildingColors(cell);
    const h=.8*floors;
    block(x,y,w,d,0,h,shade);
    for(let f=0;f<floors;f++){
      for(let k=0;k<3;k++){
        if(k===1 && f===0)continue;
        window(x+.07+k*.26,y+d,.18+f*.8,.16,.36,'south',(cell+k+f)%3!==0);
      }
      const sideX=roof?x:x+w;
      for(let k=0;k<2;k++)window(sideX,y+.1+k*.42,.24+f*.8,.17,.29,'side',(cell+k)%2===0);
    }
    poly3([[x+.32,y+d,0],[x+.51,y+d,0],[x+.51,y+d,.51],[x+.32,y+d,.51]],cell%2?'#496866':'#7b5244');
    line3([x+.34,y+d,.51],[x+.49,y+d,.51],'#eddbad',2);
    line3([x+.035,y+d,.02],[x+.035,y+d,h-.04],'#8d8274',1.6);
    if(floors===2)line3([x,y+d,.79],[x+w,y+d,.79],'#9b8c7a',1);
    block(x-.018,y-.02,w+.036,d+.04,h,.055,['#ecdbc2','#c1a78a','#947d6b']);
    top(x+.075,y+.07,w-.15,d-.14,h+.06,'#a39282');
    if(cell%3===0)block(x+.12,y+.15,.24,.28,h+.06,.13,['#d1d3ba','#a6af9e','#7f928d']);
    if(floors===2 && metrics.balconies.some(b=>b.cell===cell)){
      block(x+.12,y+d,.57,.15,.78,.07,['#e2ca9e','#a09171','#665f52']);
      line3([x+.12,y+d+.15,1.07],[x+.69,y+d+.15,1.07],'#45575b',2);
      for(let i=0;i<=6;i++)line3([x+.12+i*.095,y+d+.15,.85],[x+.12+i*.095,y+d+.15,1.07],'#46595c',1.4);
    }
  }
  function landmark(cell) {
    const x=cell%WIDTH, y=Math.floor(cell/WIDTH);
    if(cell===CINEMA){
      block(x+.06,y+.09,.86,.78,0,.66,['#dfc6a5','#ba8271','#88686b']);
      for(let i=0;i<3;i++)window(x+.15+i*.25,y+.87,.07,.16,.39,'south',true);
      block(x+.09,y+.80,.77,.18,.53,.08,['#cf994f','#e9c78f','#87745d']);
      block(x+.34,y+.18,.23,.26,.66,.32,['#c8ba9e','#d6a88c','#8d8276']);
    }else{
      top(x+.07,y+.07,.86,.86,.012,'#cebaa1','#a99c83');
      block(x+.38,y+.4,.24,.22,.02,.08,['#dfcbb0','#ac947f','#8c8275']);
      line3([x+.5,y+.51,.1],[x+.5,y+.51,.67],'#645e52',3);
      const [px,py]=point(x+.5,y+.51,.72);
      ctx.fillStyle='#f3c78f';ctx.beginPath();ctx.arc(px,py,3.7,0,Math.PI*2);ctx.fill();
    }
  }
  function bridge({from,to}) {
    const a=[from%WIDTH+.5,Math.floor(from/WIDTH)+.5],b=[to%WIDTH+.5,Math.floor(to/WIDTH)+.5];
    const horizontal=a[1]===b[1],ox=horizontal?0:.10,oy=horizontal?.10:0;
    const start=a.map((v,i)=>v+(b[i]-v)*.20), end=b.map((v,i)=>v+(a[i]-v)*.20);
    poly3([[start[0]-ox,start[1]-oy,.83],[end[0]-ox,end[1]-oy,.83],[end[0]+ox,end[1]+oy,.83],[start[0]+ox,start[1]+oy,.83]],'#bb966f','#685445');
    for(const sign of [-1,1]){
      const sx=start[0]+sign*ox,sy=start[1]+sign*oy,ex=end[0]+sign*ox,ey=end[1]+sign*oy;
      line3([sx,sy,1.04],[ex,ey,1.04],'#694e43',2);
      for(let i=0;i<=6;i++)line3([sx+(ex-sx)*i/6,sy+(ey-sy)*i/6,.83],[sx+(ex-sx)*i/6,sy+(ey-sy)*i/6,1.04],'#695449',1);
    }
  }
  sea();
  block(-.16,-.16,WIDTH+.32,HEIGHT+.32,-.20,.20,['#d2bb9b','#9a8979','#797b75']);
  for(let i=0;i<=WIDTH*2;i++){
    const x=-.10+i*.50;
    block(x,HEIGHT+.04,.045,.05,.004,.09,['#a1957c','#7c7367','#5b5c58']);
  }
  for(let i=0;i<WIDTH*HEIGHT;i++){
    const x=i%WIDTH,y=Math.floor(i/WIDTH);
    top(x+.015,y+.015,.97,.97,.001,(x+y)%2?'#b9ad97':'#c2b39a','#a39780');
    for(let j=0;j<3;j++)line3([x+.10+j*.28,y+.11,.003],[x+.1+j*.28,y+.87,.003],'#9e93803d',1);
  }
  const centre=cell=>[cell%WIDTH+.5,Math.floor(cell/WIDTH)+.5];
  if(plan.mode==='commission'){
    for(let i=1;i<metrics.route.length;i++){
      const a=point(...centre(metrics.route[i-1])), b=point(...centre(metrics.route[i]));
      line(a,b,'#324d54',5);line(a,b,'#e7b76d',2);
    }
    for(const cell of [SQUARE,...metrics.sightline]){
      const [x,y]=centre(cell);
      line3([x,y-.18,.02],[x,y+.18,.02],'#467e89',3);
      if(cell===metrics.blockedSight){
        line3([x-.1,y-.1,.02],[x+.1,y+.1,.02],'#a65248',3);
        line3([x-.1,y+.1,.02],[x+.1,y-.1,.02],'#a65248',3);
      }
    }
  }
  if(marked!==null){
    const x=marked%WIDTH,y=Math.floor(marked/WIDTH);
    poly3([[x+.04,y+.04,.014],[x+.96,y+.04,.014],[x+.96,y+.96,.014],[x+.04,y+.96,.014]],'#eac29060','#603f2c',2.5);
  }
  const scene=[];
  for(let cell=0;cell<WIDTH*HEIGHT;cell++) {
    if(cell===CINEMA||cell===SQUARE)scene.push({at:cell,draw:()=>landmark(cell)});
    else if(plan.cells[cell])scene.push({at:cell,draw:()=>building(cell,plan.cells[cell])});
  }
  for(const crossing of metrics.bridges)scene.push({at:crossing.over,draw:()=>bridge(crossing)});
  scene.sort((a,b)=>point(...centre(a.at))[1]-point(...centre(b.at))[1]);
  for(const object of scene)object.draw();
  ctx.restore();
  return true;
}

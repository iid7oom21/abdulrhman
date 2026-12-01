// First-person elevation at the square lantern. X points east, Y south and Z up.
import {WIDTH, HEIGHT, squareEye, seaMarks, houseBounds, blockerFromSquare, inspectPlan} from './alley-rules.js';
import {buildingColors} from './alley-materials.js';

const width=960, height=540, horizon=218, focal=408, near=.08;
function project(x,y,z) {
  const scale=focal/(squareEye.y-y);
  return [width/2+(x-squareEye.x)*scale, horizon+(squareEye.z-z)*scale];
}

export function squareAnchor(plan,cell) {
  const floors=plan.cells[cell];
  if (!floors) return null;
  const b=houseBounds(cell,floors);
  // A visible part of the south or side facade can be framed independently.
  const faces=[];
  if(b.south<squareEye.y)faces.push([(b.left+b.right)/2,b.south]);
  if(b.right<squareEye.x)faces.push([b.right,(b.south+b.north)/2]);
  if(b.left>squareEye.x)faces.push([b.left,(b.south+b.north)/2]);
  for (const [x,y] of faces) {
    if (squareEye.y-y<near) continue;
    for (const z of [b.top*.63,b.top*.88,b.top*.28]) {
      const [u,v]=project(x,y,z);
      if (u>=0 && u<=width && v>=0 && v<=height && blockerFromSquare(plan,{x,y,z},cell)===null)
        return [Math.round(u/width*1000),Math.round(v/height*1000)];
    }
  }
  return null;
}

// Clip against the near plane before division, including facades beside the observer.
function clip(points) {
  const result=[];
  const plane=squareEye.y-near;
  for (let i=0;i<points.length;i++) {
    const a=points[i],b=points[(i+1)%points.length];
    if (a[1]<=plane) result.push(a);
    if ((a[1]<=plane)!==(b[1]<=plane)) {
      const t=(plane-a[1])/(b[1]-a[1]);
      result.push([a[0]+(b[0]-a[0])*t,plane,a[2]+(b[2]-a[2])*t]);
    }
  }
  return result;
}

export function drawSquare(canvas,plan) {
  const ctx=canvas.getContext('2d');
  if (!ctx) return false;
  const metrics=inspectPlan(plan);
  ctx.save();
  ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
  function poly(points,fill,stroke) {
    if (points.length<3) return;
    ctx.beginPath();
    for (const [i,[x,y]] of points.entries()) i?ctx.lineTo(x,y):ctx.moveTo(x,y);
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();
    if (stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=1.2;ctx.stroke();}
  }
  function face(points,colour,edge) {poly(clip(points).map(p=>project(...p)),colour,edge);}
  function ground(x,y,w,d,z,colour) {
    face([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],colour);
  }
  function facade(x,y,dx,dy,bottom,top,colour,edge) {
    face([[x,y,bottom],[x+dx,y+dy,bottom],[x+dx,y+dy,top],[x,y,top]],colour,edge);
  }
  const sky=ctx.createLinearGradient(0,0,0,horizon);
  sky.addColorStop(0,'#28394f');sky.addColorStop(.52,'#778d95');sky.addColorStop(1,'#edbe99');
  ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
  const glow=ctx.createRadialGradient(668,145,2,668,145,118);
  glow.addColorStop(0,'#ffdfb1');glow.addColorStop(.13,'#ffd9a3');glow.addColorStop(.18,'#f5c79888');glow.addColorStop(1,'#edcca200');
  ctx.fillStyle=glow;ctx.fillRect(550,25,238,240);
  poly([[0,196],[72,180],[108,184],[154,171],[198,175],[254,194],[310,198],[331,205],[420,210],[510,217],[0,221]],'#6e828a');
  poly([[684,213],[765,197],[786,201],[845,185],[876,190],[916,172],[960,168],[960,222],[684,220]],'#8d9290');
  const sea=ctx.createLinearGradient(0,horizon,0,372);
  sea.addColorStop(0,'#9aafb0');sea.addColorStop(.25,'#72979a');sea.addColorStop(1,'#375d69');
  ctx.fillStyle=sea;ctx.fillRect(0,horizon,width,height-horizon);
  for (let i=0;i<164;i++) {
    const x=(i*109)%width,y=horizon+3+(i*43)%170;
    ctx.fillStyle=x>593&&x<729?'#f3c79582':'#c6d8ca57';
    ctx.fillRect(x,y,3+(i*13)%31,1+(i%3)*.4);
  }
  // Distant marks have fixed world positions. The buoy is straight ahead of the lantern.
  for (const mark of seaMarks) {
    const {x,y}=mark;
    const [px,waterline]=project(x,y,0);
    for(let k=0;k<5;k++){
      const half=2.4+k*1.1;
      ctx.fillStyle=mark.id==='buoy'?'#a45b4778':'#d5bfa57a';
      ctx.fillRect(px-half+Math.sin(k*2)*2,waterline+2+k*2.8,half*2,1.2);
    }
    if (mark.id==='sail') {
      face([[x-.22,y,.06],[x+.20,y,.06],[x+.13,y,-.01],[x-.16,y,-.01]],'#415768');
      facade(x,y,.012,0,.04,.55,'#67564d');
      face([[x-.02,y,.53],[x-.02,y,.12],[x-.18,y,.12]],'#f6dfbd');
      face([[x+.015,y,.44],[x+.015,y,.12],[x+.125,y,.12]],'#bf826d');
    } else if(mark.id==='buoy') {
      face([[x-.09,y,.04],[x-.06,y,.13],[x+.06,y,.13],[x+.09,y,.04]],'#a44837');
      facade(x-.022,y,.044,0,.13,.4,'#693e39');
      face([[x-.05,y,.42],[x,y,.49],[x+.05,y,.42],[x,y,.35]],'#f6c65f','#70463b');
    } else {
      const lamp=mark.z;
      face([[x-.16,y,-.01],[x+.16,y,-.01],[x+.105,y,lamp-.12],[x-.105,y,lamp-.12]],'#ddcbb0','#a59480');
      facade(x-.138,y,.276,0,lamp*.52,lamp*.64,'#a56254');
      facade(x-.123,y,.246,0,lamp*.82,lamp*.88,'#a56254');
      facade(x-.155,y,.31,0,lamp-.15,lamp-.08,'#58626a');
      facade(x-.08,y,.16,0,lamp-.08,lamp+.07,'#ffe3a7');
      face([[x-.15,y,lamp+.07],[x,y,lamp+.19],[x+.15,y,lamp+.07]],'#57535a');
    }
  }
  // The pavement ends at the actual edge of the buildable grid.
  for (let y=0;y<HEIGHT;y++) for (let x=0;x<WIDTH;x++) {
    ground(x,y,1,1,0,(x+y)%2?'#c2b29c':'#cdbba2');
    ground(x,y,.012,1,.001,'#a39685');ground(x,y,1,.012,.001,'#a39685');
    ground(x+.02,y+.5,.96,.007,.002,'#b3a38e');
  }
  facade(0,0,WIDTH,0,0,.055,'#8c8c80');
  for(let x=.25;x<WIDTH;x+=.5) {
    const shade=x%1>.5?'#8d8370':'#6b7774';
    facade(x,.035,.032,0,.02,.15,shade);
    facade(x-.01,.035,.055,0,.135,.16,'#686e69');
  }
  function windows(x,y,dx,dy,z,lit) {
    const wall=(u,w,h1,h2,colour)=>facade(x+u*dx,y+u*dy,dx*w,dy*w,z+h1,z+h2,colour);
    wall(0,1,.17,.56,'#505b5c');wall(.06,.88,.2,.53,lit?'#ebc385':'#86a2a2');
    wall(.47,.06,.19,.54,'#596764');wall(.05,.9,.40,.42,'#676c63');
    wall(-.10,1.2,.14,.18,'#e4cfaf');
  }
  function house(cell) {
    const floors=plan.cells[cell],b=houseBounds(cell,floors);
    const colours=buildingColors(cell);
    const {left:l,right:r,north:n,south:s,top:h}=b;
    const side=r<squareEye.x?r:l;
    if (side>squareEye.x || r<squareEye.x) {
      facade(side,n,0,s-n,0,h,colours[2],'#706e65');
      for (let f=0;f<floors;f++) for (let j=0;j<2;j++)
        windows(side,n+.12+j*.35,0,.17,.8*f,(f+j+cell)%3===0);
      facade(side,n,0,s-n,h-.055,h,'#c3b5a0');
    }
    if (s<=squareEye.y) {
      facade(l,s,r-l,0,0,h,colours[1],'#756d67');
      facade(l,s,.04,0,0,h,'#aa9780');
      for (let f=0;f<floors;f++) {
        for (let j=0;j<3;j++) if(f || j!==1)
          windows(l+.07+j*.252,s,.175,0,f*.8,(f+j+cell)%3!==0);
        if(f)facade(l,s,r-l,0,.78,.802,'#8f8273');
      }
      for(let k=0;k<5;k++){
        const u=.08+((cell*7+k*19)%65)/100;
        const z=.045+k*.018;
        facade(l+u,s,.07+(k%2)*.04,0,z,z+.006,'#ae9b8880');
      }
      facade(l+.317,s,.18,0,0,.50,cell%2?'#526967':'#895f4f');
      facade(l+.335,s,.145,0,.32,.45,'#556469');
      facade(l,s,r-l,0,h-.055,h,colours[0]);
      if (metrics.balconies.some(balcony=>balcony.cell===cell)) {
        ground(l+.12,s,.57,.15,.83,'#bda989');
        facade(l+.12,s+.15,.57,0,.77,.84,'#a38c73');
        facade(l+.12,s+.15,.57,0,1.035,1.06,'#54605d');
        for(let i=0;i<=6;i++)facade(l+.12+i*.093,s+.15,.012,0,.84,1.035,'#57625e');
      }
    }
  }
  function bridge(link) {
    const ax=link.from%WIDTH+.5,ay=Math.floor(link.from/WIDTH)+.5;
    const bx=link.to%WIDTH+.5,by=Math.floor(link.to/WIDTH)+.5;
    const dx=bx-ax,dy=by-ay;
    const w=.10, x=ax+dx*.20, y=ay+dy*.20;
    const sx=x+(dx?0:w),sy=y+(dy?0:w);
    ground(x-(dx?0:w),y-(dy?0:w),dx*.60+(dx?0:2*w),dy*.60+(dy?0:2*w),.83,'#bfa487');
    facade(sx,sy,dx*.60,dy*.60,.78,.83,'#89755f');
    facade(sx,sy,dx*.60,dy*.60,1.015,1.04,'#6a5950');
    for(let i=0;i<7;i++)facade(sx+dx*i/10,sy+dy*i/10,dx?.015:0,dy?.015:0,.83,1.015,'#776250');
  }
  const shapes=[];
  for(let cell=0;cell<plan.cells.length;cell++)if(plan.cells[cell])shapes.push({cell,paint:()=>house(cell)});
  for(const b of metrics.bridges)shapes.push({cell:b.over,paint:()=>bridge(b)});
  shapes.sort((a,b)=>Math.floor(a.cell/WIDTH)-Math.floor(b.cell/WIDTH) || a.cell%WIDTH-b.cell%WIDTH);
  for(const shape of shapes)shape.paint();
  ctx.restore();
  return true;
}

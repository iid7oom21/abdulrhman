import {origin,lights,directions} from './rules.js';

const W=960,H=540;
const point=(x,y)=>[75+x*73.6,56+y*46.7];
function stroke(c,points,colour,size=1) {
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.strokeStyle=colour;c.lineWidth=size;c.stroke();
}
function shape(c,points,colour) {
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.closePath();c.fillStyle=colour;c.fill();
}
function round(c,x,y,r,colour,line=0) {
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);
  if(line){c.strokeStyle=colour;c.lineWidth=line;c.stroke();}
  else {c.fillStyle=colour;c.fill();}
}
function sky(canvas) {
  const c=canvas.getContext('2d');if(!c)return null;
  let seed=138711;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const fill=(x,y,w,h,colour)=>{c.fillStyle=colour;c.fillRect(x,y,w,h);};
  const air=c.createLinearGradient(0,0,0,H);
  air.addColorStop(0,'#11182e');air.addColorStop(.45,'#25384c');air.addColorStop(.73,'#67737a');
  air.addColorStop(.87,'#b48e75');air.addColorStop(1,'#4d6165');fill(0,0,W,H,air);
  // Fine fixed grain, distant stars, and pencil hatching on the sea. A single still sky.
  for(let i=0;i<7200;i++)fill(rand()*W,rand()*H,rand()*2+.5,.65,i%3?'#dae3dd0a':'#14203316');
  for(let i=0;i<160;i++){const x=rand()*W,y=rand()*365;round(c,x,y,rand()*.85+.25,'#c1cad585');}
  for(let i=0;i<15;i++){
    const x=rand()*W-25,y=320+rand()*80,w=25+rand()*150;
    stroke(c,[[x,y],[x+w*.15,y-2],[x+w*.43,y-1],[x+w*.72,y-2],[x+w,y]],'#cec1ad26',.8+rand());
  }
  // The coastal town recedes beyond the old theatre. All roofs are local drawing geometry.
  function roofs(y,base,maxHeight,lit) {
    let x=-8;
    while(x<W) {
      const w=12+Math.round(rand()*30),h=5+Math.round(rand()*maxHeight),top=y-h;
      fill(x,top,w,h+5,base);
      const pitch=3+rand()*8;
      shape(c,[[x-2,top],[x+w*.48,top-pitch],[x+w+2,top]],base);
      if(rand()>.48)fill(x+w*.25,top-pitch-5,3,7,base);
      for(let column=0;column<w/9-1;column++)for(let row=0;row<h/12;row++){
        if(rand()>.7)fill(x+4+column*8,top+5+row*9,2+rand()*2.8,3.8,lit);
      }
      x+=w*.9;
    }
  }
  shape(c,[[0,429],[0,408],[63,391],[109,401],[178,380],[247,403],[298,397],[346,409],[411,392],[497,404],[557,398],[698,418],[767,403],[850,412],[960,390],[960,450]],'#576369');
  roofs(433,'#45545c',19,'#b6a383');roofs(451,'#2a3942',26,'#dbb287');
  const sea=c.createLinearGradient(0,449,0,540);sea.addColorStop(0,'#728384');sea.addColorStop(.4,'#405a62');sea.addColorStop(1,'#223842');fill(0,451,W,89,sea);
  for(let i=0;i<525;i++){const x=rand()*W,y=454+rand()*87;stroke(c,[[x,y],[x+2+rand()*17,y]],i%3?'#a2b1aa38':'#e0b48359');}
  // A shallow harbour boat, a mooring rail and the dark cornice in the foreground.
  shape(c,[[393,471],[432,471],[425,475],[403,476]],'#283740');fill(410,465,11,6,'#465052');stroke(c,[[413,465],[413,452]],'#354652');
  shape(c,[[0,423],[34,416],[94,429],[112,440],[103,445],[0,456]],'#222e38');
  shape(c,[[0,455],[100,443],[100,489],[0,510]],'#354149');
  for(let x=6;x<95;x+=14){fill(x,456-(x*.105),7,13,'#182a32');fill(x+2,457-(x*.105),2,7,'#bc9367');}
  stroke(c,[[0,504],[117,476],[142,478],[145,484],[0,523]],'#172a34',5);
  shape(c,[[707,519],[960,477],[960,540],[699,540]],'#1a2a33');
  stroke(c,[[725,510],[960,469]],'#93857a',1.5);
  for(let x=728;x<960;x+=47){const y=510-(x-728)*.173;stroke(c,[[x,y],[x,y-19]],'#1b2c36',3);}
  stroke(c,[[728,491],[960,451]],'#2d3d43',2);
  // Faint cross tick marks tie the navigation board to the harbour night sky.
  for(let x=0;x<12;x++)for(let y=0;y<8;y++){
    const [px,py]=point(x,y);stroke(c,[[px-2.4,py],[px+2.4,py]],'#dce0d536',.8);
    stroke(c,[[px,py-2.4],[px,py+2.4]],'#dce0d536',.8);
  }
  for(const [x,dir] of [[39,1],[921,-1]])for(const [y,ydir] of [[27,1],[408,-1]]){
    stroke(c,[[x+dir*15,y],[x,y],[x,y+ydir*10]],'#d7c3a484',1.2);
  }
  return canvas;
}
let scenery;
export function drawStars(canvas,run,heading='NE',preview=true) {
  const c=canvas.getContext('2d');if(!c)return false;
  if(!scenery){const paper=document.createElement('canvas');paper.width=W;paper.height=H;scenery=sky(paper);}
  if(!scenery)return false;
  c.save();c.scale(canvas.width/W,canvas.height/H);c.drawImage(scenery,0,0);
  const path=run.trail.map(p=>point(p.x,p.y));
  if(path.length>1){
    c.lineCap='round';c.lineJoin='round';stroke(c,path,'#172c36c9',6);
    stroke(c,path,'#f8cc8d',2.8);
  }
  const [sx,sy]=point(origin.x,origin.y);
  stroke(c,[[sx-6,sy],[sx,sy-6],[sx+6,sy],[sx,sy+6],[sx-6,sy]],'#e1dacc',1.4);
  lights.forEach((p,i)=>{
    const [x,y]=point(p.x,p.y),lit=run.touched.includes(i);
    if(lit)round(c,x,y,14,'#dda87433');
    round(c,x,y,10.5,lit?'#ffe3a6':'#d5e0e8',1.35);
    if(lit){shape(c,[[x,y-5],[x+5,y],[x,y+5],[x-5,y]],'#ffe5b0');}
    else{round(c,x,y,2.7,'#d8e3ee');}
    c.font='14px Georgia, serif';c.textAlign='left';c.fillStyle=lit?'#ffe4b7':'#dbe3e8';c.fillText(['I','II','III','IV'][i],x+15,y-9);
  });
  const {x,y,status}=run.current,[px,py]=point(x,y);
  if(preview&&status==='open'){
    const [dx,dy]=directions[heading],[tx,ty]=point(x+dx*.45,y+dy*.45);
    stroke(c,[[px,py],[tx,ty]],'#fff5d5',1.8);
    const a=Math.atan2(ty-py,tx-px);
    shape(c,[[tx,ty],[tx-7*Math.cos(a-.48),ty-7*Math.sin(a-.48)],[tx-7*Math.cos(a+.48),ty-7*Math.sin(a+.48)]],'#fff5d5');
  }
  const star=[];for(let i=0;i<8;i++){
    const a=i*Math.PI/4-Math.PI/2,r=i%2?3.2:10;
    star.push([px+Math.cos(a)*r,py+Math.sin(a)*r]);
  }
  const glow=c.createRadialGradient(px,py,2,px,py,24);glow.addColorStop(0,'#ffdf9c9c');glow.addColorStop(1,'#ffdba400');
  round(c,px,py,24,glow);shape(c,star,'#fff4ce');
  c.restore();return true;
}

// An original, scale-independent fallback for each camera. No remote images or fonts.
const W = 1120, H = 630;
export const locations = {
  archive: {tickets:[.2199,.6318],drawer:[.4011,.7776],cabinet:[.8652,.5175]},
  // Anchor the numbered board on its visible upper row, above the foreground reel.
  projection: {projector:[.4851,.6361],wall:[.448,.400]},
  exit: {door:[.4775,.4734],panel:[.2165,.4624],box:[.8161,.5695]},
};

function studio(ctx) {
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
  function poly(vertices,color,stroke,width=1){
    ctx.beginPath();vertices.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  }
  function line(x,y,xx,yy,color,width=1){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();
  }
  function circle(x,y,r,color,stroke,thickness=1){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=thickness;ctx.stroke();}
  }
  function gradient(x,y,xx,yy,stops){
    const fill=ctx.createLinearGradient(x,y,xx,yy);stops.forEach(([at,c])=>fill.addColorStop(at,c));return fill;
  }
  function glow(x,y,r,color){
    const halo=ctx.createRadialGradient(x,y,0,x,y,r);halo.addColorStop(0,color);halo.addColorStop(1,'#0000');
    rect(x-r,y-r,r*2,r*2,halo);
  }
  function wood(x,y,w,h,lit=true){
    rect(x,y,w,h,gradient(x,y,x+w,y+h,[[0,lit?'#74513c':'#3b332f'],[.37,lit?'#926a4b':'#554235'],[1,lit?'#513c33':'#302c2b']]));
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    for(let i=0;i<h;i+=4){
      ctx.beginPath();ctx.moveTo(x,y+i);ctx.bezierCurveTo(x+w*.28,y+i+Math.sin(i)*5,x+w*.6,y+i-4,x+w,y+i+Math.cos(i)*2);
      ctx.strokeStyle=i%3?'#211b1a40':'#c5986f30';ctx.lineWidth=.8;ctx.stroke();
    }
    ctx.restore();
  }
  function frame(x,y,w,h,outer,inner){
    rect(x-4,y-4,w+8,h+8,'#141f23');rect(x,y,w,h,outer);rect(x+5,y+5,w-10,h-10,inner);
    line(x+1,y+1,x+w-1,y+1,'#d0a97c89',2);
  }
  function handle(x,y,w){
    line(x,y+2,x+w,y+2,'#211c19',6);line(x,y,x+w,y,'#b28e65',4);
    circle(x,y,3,'#cab590');circle(x+w,y,3,'#cab590');
  }
  return {rect,poly,line,circle,gradient,glow,wood,frame,handle};
}
function roomShell(g) {
  const {rect,poly,line,gradient,glow}=g;
  rect(0,0,W,H,gradient(0,0,880,630,[[0,'#182b37'],[.45,'#364344'],[1,'#6c5747']]));
  poly([[0,0],[205,73],[205,401],[0,499]],'#233138');
  poly([[952,77],[1120,14],[1120,492],[952,403]],'#353432');
  poly([[0,0],[1120,0],[952,77],[205,73]],'#20292d');
  for(let k=0;k<5;k++)line(155+k*210,0,228+k*146,73,'#111d25',7);
  poly([[0,501],[205,401],[952,403],[1120,490],[1120,630],[0,630]],gradient(0,398,0,630,[[0,'#383a34'],[1,'#6a5345']]));
  for(let k=-6;k<9;k++)line(505+k*95,402,407+k*230,630,'#25292a',2);
  for(let y=430;y<630;y+=Math.round((y-390)*.32))line(0,y,1120,y,'#282b29',1);
  line(199,399,955,402,'#212829',11);
  glow(275,170,230,'#90aab42c');
}
function windowAndQuay(g,x,y,w,h){
  const {rect,line,gradient,poly,glow}=g;
  rect(x-13,y-13,w+26,h+26,'#2e3331');rect(x-7,y-7,w+14,h+14,'#6b5f4f');
  rect(x,y,w,h,gradient(x,y,x+w,y+h,[[0,'#324b60'],[.5,'#779296'],[.68,'#5a777c'],[1,'#38565e']]));
  poly([[x,y+h*.55],[x+w*.13,y+h*.5],[x+w*.18,y+h*.53],[x+w*.4,y+h*.48],[x+w*.6,y+h*.6],[x+w*.9,y+h*.49],[x+w,y+h*.52],[x+w,y+h*.68],[x,y+h*.68]],'#435c63');
  for(let i=0;i<24;i++){const xx=x+(i*91)%(w-16),yy=y+h*.73+((i*3)%(h*.24));line(xx,yy,xx+12,yy,'#d8d0b34d');}
  for(const f of [.33,.67])rect(x+w*f-3,y,6,h,'#38474a');
  rect(x,y+h*.54,w,6,'#475357');
  rect(x-16,y+h+7,w+32,6,'#997c5d');glow(x+w*.7,y+h*.2,w*.5,'#8eaaaf50');
}
function cabinet(g,x,y,w,h){
  const {wood,rect,line,handle,frame}=g;wood(x,y,w,h,false);
  frame(x+5,y+5,w-10,h-10,'#665548','#262d2e');
  for(let r=0;r<4;r++)for(let c=0;c<2;c++){
    const xx=x+11+c*(w-20)/2,yy=y+12+r*(h-22)/4,cw=(w-20)/2-3,ch=(h-22)/4-4;
    wood(xx,yy,cw,ch);rect(xx+cw*.33,yy+ch*.18,cw*.36,ch*.24,'#bcad86');
    handle(xx+cw*.34,yy+ch*.65,cw*.28);
    line(xx,yy,xx+cw,yy,'#b99a75',1);
  }
}
function lamp(g,x,y){
  const {poly,line,circle,glow}=g;
  glow(x,y-94,97,'#f8c68b55');circle(x+12,y,12,'#525344');
  line(x+12,y,x+18,y-45,'#a38d64',5);line(x+18,y-45,x-6,y-76,'#91886c',4);
  poly([[x-25,y-65],[x-7,y-89],[x+6,y-88],[x+26,y-65]],'#71806b','#3f4942',2);
  poly([[x-26,y-65],[x+26,y-65],[x+19,y-61],[x-20,y-61]],'#ebc28c');
  glow(x,y-49,46,'#f7bd6f38');
}
function archive(g,state){
  const {wood,rect,poly,line,handle}=g;
  windowAndQuay(g,238,120,364,176);cabinet(g,757,138,171,233);
  poly([[0,431],[437,347],[743,423],[430,552],[0,577]],'#997654','#59483a',2);
  poly([[0,475],[429,555],[429,582],[0,525]],'#4e4439');
  wood(436,454,208,83);
  for(let i=0;i<4;i++)line(437,473+i*17,639,473+i*17,'#443a31',1);
  lamp(g,444,368);
  for(let i=0;i<3;i++){
    const x=274+i*22,y=444-i*10;
    poly([[x,y],[x+76,y-9],[x+93,y+12],[x+18,y+22]],i%2?'#ccb993':'#e1cba5','#7b6b55',1);
    line(x+15,y+6,x+63,y,'#977e64',1);
  }
  if(state.drawerOpen){
    rect(445,459,188,57,'#202526');
    poly([[444,473],[622,473],[651,500],[467,500]],'#79624c','#332f2b',2);
    poly([[475,478],[586,479],[603,493],[489,494]],'#c9bd9b');
    wood(467,500,185,27,true);handle(531,514,40);
  }else{wood(445,460,184,43,true);handle(512,479,45);}
}
function projection(g,state){
  const {frame,rect,poly,circle,line,glow,gradient}=g;
  windowAndQuay(g,235,124,145,112);
  frame(593,118,290,175,'#67675e',state.projectorOn?'#d9d1ab':'#7f8780');
  for(let i=0;i<6;i++)line(609,138+i*24,864,138+i*24,'#e3e0c323',1);
  if(state.projectorOn){
    poly([[397,389],[603,130],[875,130],[875,278],[603,278]],gradient(400,389,819,175,[[0,'#f8e4a71a'],[1,'#ead99b3a']]));
    poly([[665,246],[710,208],[745,228],[802,163],[822,247]],'#8da19a');
    circle(691,166,12,'#f0d7aa');glow(745,197,127,'#f8eccd77');
  }
  poly([[81,479],[360,386],[540,450],[262,555]],'#715a45');poly([[81,480],[262,556],[262,592],[81,514]],'#4b4037');
  rect(204,367,153,77,'#253238');rect(220,354,121,84,'#3a4747');
  for(const [x,y] of [[229,334],[324,330]]){
    circle(x,y,36,'#2a3234','#9a956f',3);circle(x,y,29,'#777f75');
    for(let i=0;i<5;i++){const a=i*2*Math.PI/5;circle(x+17*Math.cos(a),y+17*Math.sin(a),8,'#2d3b40');}
    circle(x,y,4,'#b4a987');
  }
  rect(338,378,45,26,'#252e30');rect(376,374,20,33,'#575c55');
  circle(397,389,9,state.projectorOn?'#f8d68e':'#768f90');if(state.projectorOn)glow(399,389,30,'#f4be6d');
  for(let i=0;i<7;i++)line(233+i*8,388,233+i*8,411,'#20292a',3);
}
function exit(g,state){
  const {rect,wood,frame,line,poly,circle,gradient,handle,glow}=g;
  frame(299,103,206,327,'#786850','#232c2f');
  if(state.doorOpen){
    rect(309,113,185,311,gradient(310,115,493,414,[[0,'#51636b'],[.6,'#25343c'],[1,'#152630']]));
    poly([[309,113],[375,160],[375,396],[309,425]],'#66513f','#9f825e',2);
    line(316,126,367,163,'#b59570',3);glow(471,230,79,'#859da346');
  }else{
    wood(309,113,186,313);
    for(const y of [133,261])frame(324,y,156,106,'#8b7155','#78604a');
    handle(445,278,32);rect(435,272,11,30,'#514b3f');
  }
  frame(718,156,116,95,'#505d5a','#324046');for(let i=0;i<3;i++){
    circle(742+i*29,190,8,i===1?'#c9a471':'#737d70');line(741+i*29,208,741+i*29,228,'#a4a18a',4);
  }
  wood(740,355,162,89,false);rect(736,351,170,8,'#746850');
  poly([[745,330],[826,311],[888,323],[804,346]],'#8c8068');
  poly([[745,330],[804,346],[804,383],[745,366]],'#5c574c');
  poly([[804,346],[888,323],[888,359],[804,383]],'#746956');
  rect(839,344,14,18,'#b7a87b');
}
export function paintRoom(canvas,view,state,plate=null,variant=false){
  const ctx=canvas.getContext('2d');
  if(!ctx)return false;
  ctx.save();ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  const g=studio(ctx);
  if(plate){
    ctx.drawImage(plate,0,0,W,H);
    if(!variant){
      // An opening can still be read if its optional rendered state plate is missing.
      if(view==='projection'&&state.projectorOn){
        const [px,py]=locations.projection.projector,[sx,sy]=[.6504,.4028];
        g.poly([[px*W,py*H],[sx*W-68,sy*H-44],[sx*W+68,sy*H-44],[sx*W+68,sy*H+44]],'#f8e6b228');
        g.glow(sx*W,sy*H,90,'#ffe4ad88');
      }
      if(view==='archive'&&state.drawerOpen){const [x,y]=locations.archive.drawer;g.poly([[x*W-51,y*H-5],[x*W+45,y*H-12],[x*W+56,y*H+9],[x*W-40,y*H+16]],'#483e31','#b29b75',1.5);g.handle(x*W-12,y*H+4,24);}
      if(view==='exit'&&state.doorOpen){const [x,y]=locations.exit.door;g.poly([[x*W-28,y*H-80],[x*W+35,y*H-78],[x*W+35,y*H+72],[x*W-28,y*H+81]],'#25333c','#a38b6b',1.5);}
    }
  }else{
    roomShell(g);
    if(view==='archive')archive(g,state);
    if(view==='projection')projection(g,state);
    if(view==='exit')exit(g,state);
    const vignette=ctx.createRadialGradient(568,294,185,560,300,650);
    vignette.addColorStop(0,'#0000');vignette.addColorStop(1,'#11191f8f');g.rect(0,0,W,H,vignette);
  }
  ctx.restore();return true;
}

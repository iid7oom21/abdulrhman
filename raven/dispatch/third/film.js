// A small film set drawn on canvas for 221–230. Every shot is code: no footage, no downloads.
// Coordinates are 320 × 180. `t` is seconds inside the shot, `p` its progress from 0 to 1.
export const W=320,H=180;
const WARM='238,190,120',COLD='132,160,198',PALE='206,214,224',RED='206,72,58',TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const span=(p,a,b)=>ease((p-a)/(b-a));
const mix=(a,b,k)=>a+(b-a)*k;
const seed=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const paths=new Map();
const path=d=>{let p=paths.get(d);if(!p)paths.set(d,p=new Path2D(d));return p};

function ink(c,d,fill,stroke,w=1){
  const p=typeof d==='string'?path(d):d;
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
}
function poly(c,fill,...pts){
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();
}
function lin(c,x0,y0,x1,y1,...stops){
  const g=c.createLinearGradient(x0,y0,x1,y1);
  stops.forEach((s,i)=>g.addColorStop(stops.length>1?i/(stops.length-1):0,s));
  return g;
}
const box=(c,x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
const dot=(c,x,y,r,fill,ry=r)=>{c.beginPath();c.ellipse(x,y,r,ry,0,0,TAU);c.fillStyle=fill;c.fill()};
function at(c,x,y,s,fn,turn=0,sy=s){c.save();c.translate(x,y);if(turn)c.rotate(turn);c.scale(s,sy);fn();c.restore()}
function glow(c,x,y,r,rgb=WARM,a=.5,squash=1){
  c.save();c.translate(x,y);c.scale(1,squash);
  const g=c.createRadialGradient(0,0,0,0,0,r);
  [[0,1],[.18,.62],[.42,.25],[.7,.07],[1,0]].forEach(([o,k])=>g.addColorStop(o,`rgba(${rgb},${a*k})`));
  c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore();
}
const spare=[];
function layer(c,fn,alpha=1){
  const l=spare.pop()||document.createElement('canvas');
  l.width=c.canvas.width;l.height=c.canvas.height;
  const d=l.getContext('2d');d.setTransform(c.getTransform());fn(d);
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=alpha;c.drawImage(l,0,0);c.restore();
  spare.push(l);
}

/* ---------- people, hands, bird ---------- */
function man(c,x,y,z,{t=0,walk=0,back=false,rim=WARM,side=1,wind=0,a=.75}={}){
  at(c,x,y,z,()=>{
    const step=walk?Math.sin(t*5.6)*walk:0,sway=wind*(4+Math.sin(t*4.4)*2.2)+step*1.4;
    c.translate(0,walk?-Math.abs(Math.cos(t*5.6))*.9:0);
    for(const k of [-1,1]){
      const f=k*4.2+step*k*4.4;
      poly(c,'#040507',[k*4.4-3,-26],[k*4.4+3,-26],[f+2.5,-1.6],[f-2.5,-1.6]);dot(c,f,-1.2,3.5,'#040507',1.7);
    }
    const b=new Path2D(`M-5-67Q-14-65-15.6-58Q-18.4-44-16.8-28.5L-13.8-27.5Q-14.6-18 ${-15.2-sway*.5}-8.6Q${-7-sway*.8}-5.4 ${-sway}-7.4Q${8-sway}-5.2 ${15.4-sway*1.1}-9Q14.4-19 13.8-27.5L16.8-28.5Q18.4-44 15.6-58Q14-65 5-67Z`);
    c.save();c.translate(side*.95,-.3);ink(c,b,`rgba(${rim},${a})`);c.restore();
    ink(c,b,lin(c,0,-67,0,-6,'#161920','#090b0e','#050608'));
    ink(c,'M-4.5-60L-9.5-34L-3-9M4.5-60L9.5-34L3-9M-12.4-53Q-13.8-40-12.8-28M12.4-53Q13.8-40 12.8-28',null,'#232832',.55);
    if(!back){
      ink(c,'M-3-67.5H3L.4-55Z','#c9cdd1');ink(c,'M-.9-66H.9L1.2-56.5L0-54.8L-1.2-56.5Z','#08090b');
      ink(c,'M-10.6-41.6H10.6M-10.4-39.4H10.4',null,'#2c323d',.5);box(c,-1.7,-42,3.4,3,'#6a6458');
      dot(c,0,-75,5.2,lin(c,side*5,0,-side*5,0,'#c39c82','#7d5e4d','#3a2a23'),6.8);
      ink(c,'M-5.2-74.6Q0-75.4 5.2-74.6Q5-69.4 0-67.6Q-5-69.4-5.2-74.6Z','#0c0d11');
      ink(c,'M-3.8-77.4L-.9-76.3M3.8-77.4L.9-76.3',null,'#17171a',.75);
      dot(c,-2.1,-75.8,.62,'#ffb648',.46);dot(c,2.1,-75.8,.62,'#ffb648',.46);
      c.font='700 4.4px RavenMark,Georgia,serif';c.textAlign='center';c.fillStyle='#a9afb8';c.fillText('R',0,-69.4);
    }else dot(c,0,-75,5.4,'#59626d',7);
    ink(c,'M-6.6-65.6Q-8.4-70-6.4-72.6L-2.4-67.4ZM6.6-65.6Q8.4-70 6.4-72.6L2.4-67.4Z','#12151b');
    ink(c,back?'M-6.2-71Q-7.8-80-4.4-83L-5-85L-2-84.2L-.6-86.4L1.4-84.6L4.2-85.4L4-83Q7.8-80 6.2-71Q3-68.6 0-69.4Q-3-68.6-6.2-71Z'
      :'M-6-74.4Q-7.8-80-4.8-83L-5.6-85.2L-2.4-84.4L-.8-86.6L1.4-84.8L4.4-85.8L4.6-83.2Q8-80 6-74.4L4.9-79Q3-80.6 1.2-80.4L-1.2-77.8L-1.8-80.2L-3.4-78.2Q-5-78.6-6-74.4Z',lin(c,side*6,-80,-side*6,-78,'#e3e8ee','#98a2ad','#4b545f'));
  });
}
// Head and shoulders. `light` is -1 (left) or 1 (right); `look` turns the face, `up` lifts it.
function bust(c,x,y,s,{t=0,light=-1,rgb=WARM,look=0,up=0,wind=0,dark=.9,edge=.75,back=false}={}){
  layer(c,d=>at(d,x,y,s,()=>{
    const L=light;
    const coat='M-19 36C-38 45-62 47-78 62Q-88 74-94 140H94Q88 74 78 62C62 47 38 45 19 36Z';
    d.save();d.translate(L*1.3,-1.1);ink(d,coat,`rgba(${rgb},${edge})`);d.restore();
    ink(d,coat,lin(d,0,40,0,140,'#15181f','#0a0c10','#050608'));
    if(!back){ink(d,'M-12 40H12L5 110H-5Z','#b8bdc2');ink(d,'M-4.4 47H4.4L3 55L6.2 110H-6.2L-3 55Z','#0a0b0e')}
    ink(d,'M-14 18H14L16 48H-16Z','#120d0b');
    if(back)return nape(d,L,rgb,t);
    for(const k of [-1,1])at(d,0,0,k,()=>{
      ink(d,'M20 22Q34 26 35 42L27 78L6 116L10 58L15 42Z','#101319','#2a2f38',.7);
      ink(d,'M27 78L42 62L52 84L6 134L6 116Z','#0c0e13','#23272f',.6);
    },0,1);
    d.save();d.translate(0,-up*3);
    for(const k of [-1,1])dot(d,k*22.6-look*2,3+up,3.4,'#4b3428',6.4);
    ink(d,'M-22-12C-23.5 8-20 22-9 31Q0 35.5 9 31C20 22 23.5 8 22-12C22-33-22-33-22-12Z',lin(d,L*24,0,-L*24,0,'#d6ae92','#a97f68','#6b4d3f','#32231e'));
    d.save();d.translate(look*4.5,up*-1.8);
    ink(d,'M-19-8Q-11-11-3-5L-4 2.4Q-13 2-19-2ZM19-8Q11-11 3-5L4 2.4Q13 2 19-2Z','#1a0f0b8c');
    ink(d,'M-19.4-8.4Q-11-11.6-2.8-5.2L-3.4-2.6Q-12-7.6-19.6-5.8ZM19.4-8.4Q11-11.6 2.8-5.2L3.4-2.6Q12-7.6 19.6-5.8Z','#17161a');
    ink(d,'M-1.8-8L-1-4.6M1.8-8L1-4.6',null,'#3a251d80',.6);
    for(const k of [-1,1]){
      ink(d,`M${k*15.6}-2.6Q${k*10}-5.4 ${k*4.8}-1.4Q${k*10} 1 ${k*15.6}-2.6Z`,'#b7a08d');
      const g=d.createRadialGradient(k*10,-2.3,.2,k*10,-2.3,2.5);
      g.addColorStop(0,'#1a0b02');g.addColorStop(.32,'#3a1a04');g.addColorStop(.5,'#ffc255');g.addColorStop(1,'#a3560f');
      dot(d,k*10,-2.2,2.3,g);dot(d,k*10+L*.8,-3,.5,'#fff3d6');
      ink(d,`M${k*15.6}-2.6Q${k*10}-5.4 ${k*4.8}-1.4`,null,'#120c0a',.95);
    }
    ink(d,'M15.6-15.6Q12.4-10.6 9-5.4M-11.2 3.6L-12.6 6.4M8.6 4L10.4 5.4',null,'#a8523f',.8);
    ink(d,'M-2-3.4Q-3 0-2.4 3M2-3.4Q3 0 2.4 3',null,'#00000048',.8);
    d.restore();
    const m=look*3;
    ink(d,`M-22.4-1.4C-19 3-15 6.8-11 6.6C-6 6.2-3 2.6 ${m} 2.2C3 2.6 6 6.2 11 6.6C15 6.8 19 3 22.4-1.4C22.4 20 17.4 29 9 33.4Q0 38-9 33.4C-17.4 29-22.4 20-22.4-1.4Z`,lin(d,L*24,0,-L*24,0,'#33373f','#1a1c21','#0a0b0d'));
    ink(d,`M${m} 2.4Q${1.4+look*5} 18 ${look*2} 35.4M-21.6 4Q-13 9-8 17M21.6 4Q13 9 8 17M-18 17Q-9 21-5 29M18 17Q9 21 5 29`,null,'#434852',.5);
    d.save();d.translate(.4+look*3.4,23.4);d.transform(1,-.05,-.14,1,0,0);d.font='700 16px RavenMark,Georgia,serif';d.textAlign='center';d.fillStyle='#c6ccd4c8';d.fillText('R',0,0);d.restore();
    hair(d,L,t,wind,look);
    d.restore();
    d.globalCompositeOperation='source-atop';
    d.fillStyle=lin(d,L*30,0,-L*34,8,'rgba(4,5,7,0)',`rgba(4,5,7,${dark*.45})`,`rgba(4,5,7,${dark})`,`rgba(4,5,7,${Math.min(1,dark+.08)})`);
    d.fillRect(-110,-70,220,230);
    d.fillStyle=lin(d,0,30,0,104,'rgba(4,5,7,0)','rgba(4,5,7,.7)');d.fillRect(-110,30,220,130);
    d.globalCompositeOperation='source-over';
    for(const k of [-1,1])glow(d,k*10+look*4.5,-2.4-up*4.8,9,'255,170,60',k===L?.34:.24);
  }));
}
// Silver, medium length, parted off-centre, with a forelock over the brow: tapered locks, not lines.
function lock(d,x0,y0,cx,cy,x1,y1,w,col){
  const nx=y1-y0,ny=x0-x1,n=Math.hypot(nx,ny)||1,a=nx/n*w,b=ny/n*w;
  d.beginPath();d.moveTo(x0-a,y0-b);d.quadraticCurveTo(cx-a,cy-b,x1,y1);d.quadraticCurveTo(cx+a,cy+b,x0+a,y0+b);d.closePath();d.fillStyle=col;d.fill();
}
const silver=(k,a=1)=>`rgba(${Math.round(mix(52,234,k))},${Math.round(mix(58,239,k))},${Math.round(mix(67,246,k))},${a})`;
function hair(d,L,t,wind,look=0){
  const blow=i=>wind*(1.6+Math.sin(t*4.6+i)*1.5);
  ink(d,'M-25 5C-31-10-32-31-22-41C-13-51 14-52 23-41C32-31 31-10 25 5L22.4-5C22-15 18-22 9-25C2-26-4-25-9-21C-15-21-21-15-22.4-5Z',lin(d,L*30,-30,-L*30,-30,'#7c8692','#454d58','#191c22'));
  for(let i=0;i<34;i++){                                             // the outline
    const a=-Math.PI*(1.06-i/33*1.12),r=seed(i+500),lit=clamp(.42+Math.cos(a)*L*.5+r*.16);
    lock(d,Math.cos(a)*24,-19+Math.sin(a)*25,Math.cos(a)*29,-21+Math.sin(a)*31,Math.cos(a)*(31+r*4)+blow(i),-20+Math.sin(a)*(31+r*6)+2+Math.abs(Math.cos(a))*7,2.1,silver(lit*.8));
  }
  for(let i=0;i<46;i++){                                             // swept back from the parting
    const u=i/45*2-1,s=u<-.18?-1:1,r=seed(i+600),lit=clamp(.5+u*L*.42+r*.26);
    const x=-4+u*20,y=-24-(1-u*u)*4;
    lock(d,x,y,x+s*3,y-15-r*4,x+s*(9+r*7)+blow(i),y-19-r*6+Math.abs(u)*9,1.15,silver(lit,.94));
  }
  for(const k of [-1,1])for(let i=0;i<9;i++){                        // the temples
    const r=seed(i+700+k*20),lit=clamp((k===L?.72:.2)+r*.24);
    lock(d,k*(17+i*.6),-26+i*1.4,k*(25+r*2),-20+i*2,k*(24.4+r*2.4)+blow(i)*.4,-7+i*1.7,1.3,silver(lit));
  }
  for(let i=0;i<13;i++){                                             // the forelock
    const u=i/12,r=seed(i+800),lit=clamp(.62+(u-.5)*L*-.5+r*.3),left=u<.72;
    left?lock(d,-3+u*3,-37,-9-r*3,-35-r*3,mix(-18,-3,u/.72)+r*2+blow(i)*.5,mix(-13,-8.6,Math.sin(u/.72*3))+r*2-2,1.35,silver(lit))
      :lock(d,-1+u*3,-37,8,-36,mix(7,15,(u-.72)/.28)+blow(i)*.5,-19+r*3,1.3,silver(lit));
  }
}
function nape(d,L,rgb,t){
  for(const k of [-1,1])dot(d,k*23,2,3.2,k===L?'#b88f78':'#3c2b24',6);
  ink(d,'M-22 16C-28 2-31-20-23-36C-14-50 14-50 23-36C31-20 28 2 22 16Q0 25-22 16Z',lin(d,L*28,0,-L*28,0,'#9ba5b0','#525b67','#15181d'));
  for(let i=0;i<34;i++){const a=-Math.PI*(1.04-i/33*1.08),r=seed(i+500),lit=clamp(.4+Math.cos(a)*L*.55+r*.14);
    lock(d,Math.cos(a)*23,-15+Math.sin(a)*25,Math.cos(a)*28,-17+Math.sin(a)*31,Math.cos(a)*(30+r*4),-15+Math.sin(a)*(31+r*6)+Math.abs(Math.cos(a))*6,2.1,silver(lit*.85))}
  for(let i=0;i<74;i++){const u=seed(i+900)*2-1,q=i/74,y=mix(-38,2,q),r=seed(i+40),lit=clamp(.46+u*L*.5+r*.2);
    lock(d,u*17,y,u*24,y+6,u*(23+r*3),y+15+r*5,1.2,silver(lit,.9))}
  ink(d,'M-30 20Q0 34 30 20L36 52Q0 66-36 52Z','#0c0e13','#2a2f38',.8);
  d.save();d.beginPath();d.moveTo(L*30,20);d.lineTo(L*36,52);d.strokeStyle=`rgba(${rgb},.6)`;d.lineWidth=1;d.stroke();d.restore();
}
function hand(c,x,y,s,turn=0,rim=WARM){
  at(c,x,y,s,()=>{
    c.lineCap='round';c.lineJoin='round';
    const fingers=[[[-12,-7],[-26,-11],[-38,-9]],[[-15,-2],[-30,-4],[-43,-1]],[[-15,3.4],[-29,4],[-40,8]],[[-11,8],[-23,11],[-32,15]],[[2,-9],[-8,-18],[-19,-20]]];
    const run=(pts,w,col)=>{c.beginPath();c.moveTo(...pts[0]);c.quadraticCurveTo(...pts[1],...pts[2]);c.lineWidth=w;c.strokeStyle=col;c.stroke()};
    fingers.forEach(f=>run(f.map(([a,b])=>[a,b-.9]),7.6,`rgba(${rim},.55)`));
    ink(c,'M18-15L120-46L130 20L18 16Z','#0b0d12',`rgba(${rim},.35)`,.8);ink(c,'M11-11.4L19-13.6V14.6L11 12.4Z','#c4c8cc');
    fingers.forEach(f=>run(f,7.2,'#0f1116'));
    ink(c,'M13-11C2-14-10-14-18-9Q-23 0-17 9C-8 14 4 13 13 11Z','#111318',`rgba(${rim},.28)`,.7);
    fingers.slice(0,4).forEach(f=>run(f.map(([a,b])=>[a+2,b-1.6]),1,'#363b45'));
    ink(c,'M-6-10Q-10-4-8 5M1-10Q-3-3-1 7',null,'#2a2e37',.8);
  },turn);
}
function raven(c,x,y,s,{tilt=0,blink=0}={}){
  at(c,x,y,s,()=>{
    ink(c,'M-2 13L-4 23M5 12L4.4 23M-7 23.4H1M1 23.4H9',null,'#050608',1.5);
    ink(c,'M-20 5C-32 11-44 19-54 29L-47 30L-43 26L-38 29L-33 23C-22 20-8 18 2 15C15 11 22 1 21-9C15-20 0-21-9-11C-13-6-16 0-20 5Z','#07080b','#2b313b',.6);
    ink(c,'M-6-8Q-22 6-36 19M0-4Q-14 9-29 18M6 1Q-6 11-20 15',null,'#262b35',.8);
    at(c,13,-11,1,()=>{
      ink(c,'M-13 8C-14-7-5-17 6-16C12-15.4 15-12 16.6-9.4C24-9 30-6.4 34-2.4C27-2.6 21-1.4 15.6 0C12 8 4 13-3 13Z','#08090c','#333a45',.6);
      ink(c,'M15.4-4.6Q24-5.4 33-2.4',null,'#3b424d',.6);ink(c,'M-6 6L-3 12M0 8L2 13M5 5L8 9',null,'#262b35',.7);
      if(blink<.5){dot(c,8.4,-8,1.7,'#1b1206');dot(c,8.4,-8,1.15,'#e9a84c');dot(c,8.8,-8.4,.36,'#fff')}
    },tilt);
  });
}
function flying(c,x,y,s,flap){
  const wing='M4 0C-8-20-26-40-54-52L-49-43L-60-41L-50-34L-59-29L-47-25L-53-18L-41-16L-44-8C-28-6-12 0 2 6Z';
  at(c,x,y,s,()=>{
    at(c,-1,-1,1,()=>ink(c,wing,'#0d1015'),.16,-flap*.82);
    ink(c,'M-26 4L-46 2L-44 7L-50 9L-42 12L-24 9C-10 12 8 10 18 4C24 4 30 3 36 5C32-1 26-5 19-5C8-7-10-4-26 4Z','#07080b','#2b313b',.5);
    ink(c,wing.replace('M4 0','M4 0'),'#06070a');at(c,0,0,1,()=>ink(c,wing,'#07080b','#2b313b',.5),0,flap);
    dot(c,22,-.6,1,'#e9a84c');
  });
}

/* ---------- places ---------- */
const lens=(f,zc=0,xc=0,cx=160,cy=88)=>(X,Y,Z)=>{const d=Math.max(.06,Z-zc);return [cx+(X-xc)/d*f,cy+Y/d*f]};
const sets={
  corridor(c,f,t,p){
    const stretch=f.stretch?ease(p):0,push=f.push?ease(p)*1.5:0;
    const end=mix(5.4,10.5,stretch),P=lens(mix(150,118,stretch),push,0,160,86);
    const q=(fill,...v)=>poly(c,fill,...v.map(a=>P(...a)));
    box(c,0,0,W,H,'#05060a');
    const n=.4+push,far=f.hotel?'#2a2320':'#1d232c',near='#06070a';
    q(lin(c,0,0,150,0,near,far),[-1,-1,n],[-1,-1,end],[-1,1,end],[-1,1,n]);
    q(lin(c,320,0,170,0,near,far),[1,-1,n],[1,-1,end],[1,1,end],[1,1,n]);
    q(lin(c,0,0,0,80,'#040507','#14171d'),[-1,-1,n],[1,-1,n],[1,-1,end],[-1,-1,end]);
    q(lin(c,0,180,0,96,'#050608',f.hotel?'#241c1a':'#161a21'),[-1,1,n],[1,1,n],[1,1,end],[-1,1,end]);
    if(f.hotel)q(lin(c,0,180,0,96,'#1a0a09','#4a1c17'),[-.42,1,n],[.42,1,n],[.42,1,end],[-.42,1,end]);
    for(let z=Math.ceil((n+.2)/1.25)*1.25;z<end-.8;z+=1.25)for(const k of [-1,1]){
      const a=[[k,-.5,z],[k,-.5,z+.62],[k,1,z+.62],[k,1,z]].map(v=>P(...v));
      poly(c,'#090b0f',...a);c.strokeStyle=f.hotel?'#5b4630':'#39414d';c.lineWidth=.8;c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
      const [kx,ky]=P(k,.28,z+.12);dot(c,kx,ky,Math.min(2,5/(z-push)),'#b8935a');
      if(f.hotel){const [lx,ly]=P(k*.97,-.28,z+.94),live=!(k>0&&Math.floor(z)===3)||Math.sin(t*23)>.2;dot(c,lx,ly,3/(z-push),live?'#ffe0a6':'#4b3a26');if(live)glow(c,lx,ly,70/(z-push),WARM,.5)}
    }
    if(!f.hotel)for(let z=2;z<end;z+=1.6){const on=Math.floor(z*10)===36&&Math.sin(t*17)+Math.sin(t*7.3)>.7;
      q(on?'#a9b8c9':'#0d1015',[-.2,-.99,z],[.2,-.99,z],[.2,-.99,z+.5],[-.2,-.99,z+.5]);if(on){const [x,y]=P(0,-.9,z+.2);glow(c,x,y,46,COLD,.35)}}
    q(f.hotel?'#1b1512':'#10141a',[-1,-1,end],[1,-1,end],[1,1,end],[-1,1,end]);
    const open=f.ajar?.34+Math.sin(t*1.7)*.05:0;
    q('#0a0c10',[-.46,-.62,end],[.46,-.62,end],[.46,1,end],[-.46,1,end]);
    if(open){
      q('#ffe2ae',[.46-open,-.6,end],[.46,-.6,end],[.46,1,end],[.46-open,1,end]);
      const s=.2+.5+Math.sin(t*1.1)*.12;q('#1a120a',[.46-open*s,-.1,end],[.46-open*s+.1,-.1,end],[.46-open*s+.12,1,end],[.46-open*s-.02,1,end]);
      q(lin(c,0,104,0,170,`rgba(${WARM},.55)`,`rgba(${WARM},0)`),[.46-open,1,end],[.46,1,end],[.9,1,1.6+push],[-.5,1,1.6+push]);
    }else q(lin(c,0,P(0,1,end)[1],0,172,`rgba(${WARM},.5)`,`rgba(${WARM},0)`),[-.44,1,end],[.44,1,end],[.95,1,end*.42+push*.5],[-.95,1,end*.42+push*.5]);
    const [gx,gy]=P(open?.32:0,open?.2:1,end),[wx]=P(.44,1,end);
    if(!open){const [ax,ay]=P(-.44,.985,end);box(c,ax,ay-.4,wx-ax,1.5,'#ffe7b8')}
    glow(c,gx,gy,open?86:62,WARM,open?.55:.5);
    if(f.x!=null&&f.z<1.5)man(c,f.x,f.z>1?172:168,f.z,{t,rim:WARM,side:f.hotel?1:-1,a:.55,back:f.back});
    else if(f.x!=null)bust(c,f.x,96,1.5,{t,light:1,back:true,edge:.6});
  },
  door(c,f,t,p){
    const open=f.close?1:span(p,.02,.42),cx=f.lx,w=3+open*31;
    box(c,0,0,W,H,lin(c,0,0,0,180,'#07090d','#0c0f14'));
    box(c,0,150,W,30,lin(c,0,150,0,180,'#0e1116','#06070a'));
    box(c,cx-37,18,74,134,'#0b0d11');
    box(c,cx-w,20,w*2,130,lin(c,0,20,0,150,'#f6cf90','#ffe9c0','#e2ac66'));
    if(!f.close)poly(c,'#15181d',[cx-w,20],[cx-w-(1-open)*0-open*16,12],[cx-w-open*16,160],[cx-w,150]);
    poly(c,lin(c,0,150,0,180,`rgba(${WARM},.6)`,`rgba(${WARM},.12)`),[cx-w,150],[cx+w,150],[cx+w*2.6,180],[cx-w*2.6,180]);
    glow(c,cx,84,40+open*110,WARM,.22+open*.32);
    if(f.close)return bust(c,f.x,94,1.28,{t,light:cx<f.x?-1:1,look:f.turn?mix(-1,1,span(p,.15,.7)):0,up:f.turn?0:mix(-1.4,.8,span(p,.1,.75)),dark:.96});
    const sh=span(p,.34,.72);
    if(sh)poly(c,`rgba(5,6,8,${.86*sh})`,[cx-5,150],[cx+5,150],[cx+7+sh*7,150+sh*30],[cx-7-sh*7,150+sh*30]);
    const come=span(p,.58,.86);
    if(come){c.save();c.beginPath();c.rect(cx-w,0,w*2,150);c.clip();man(c,cx+mix(58,0,come),152,.8*1.42,{t,walk:come<1?1:0,rim:WARM,side:1,a:.95});c.restore()}
  },
  window(c,f,t,p){
    const city=d=>{
      box(d,0,0,W,H,lin(d,0,0,0,180,'#0c1422','#1a2740','#101724'));
      for(let i=0;i<16;i++){const x=i*22-8,h=46+seed(i)*74;box(d,x,150-h,20,h+30,'#0d1420');for(let k=0;k<7;k++)if(seed(i*9+k)>.55)box(d,x+3+k%3*5,156-h+Math.floor(k/3)*13,2.6,4,`rgba(${seed(i+k)>.4?WARM:COLD},.5)`)}
      for(let i=0;i<20;i++){const r=5+seed(i+40)*10,x=(seed(i+7)*340+t*(i%4?0:9))%340-10,y=88+seed(i+20)*66;dot(d,x,y,r,`rgba(${i%4===0?RED:i%3?WARM:COLD},.12)`);dot(d,x,y,r*.92,`rgba(${i%4===0?RED:i%3?WARM:COLD},.1)`)}
    };
    city(c);glow(c,232,120,110,WARM,.2);
    if(f.x!=null){box(c,0,0,W,H,'#05070ab0');bust(c,mix(150,162,p),100,1.12,{t,light:1,rgb:COLD,dark:.9});layer(c,d=>{city(d);d.globalCompositeOperation='destination-in';d.fillStyle=lin(d,40,0,220,0,'#000','#000a','#0000');d.fillRect(0,0,W,H)},.62)}
    if(f.fog)layer(c,d=>{
      box(d,0,0,W,H,lin(d,0,0,0,180,'rgba(150,166,186,.5)','rgba(176,190,206,.78)'));
      d.globalCompositeOperation='destination-out';d.lineCap='round';d.lineWidth=9;d.strokeStyle='#000e';
      const k=span(p,.12,.72);d.beginPath();d.moveTo(84,84);for(let i=1;i<=24*k;i++)d.lineTo(84+i*5.8,84+Math.sin(i/24*3.1)*-8+i*.5);d.stroke();
    });
    c.save();c.lineCap='round';
    for(let i=0;i<46;i++){
      const x=seed(i)*330,v=26+seed(i+60)*60,y=(seed(i+30)*220+t*v)%230-30,len=10+seed(i+90)*26;
      c.strokeStyle=lin(c,0,y-len,0,y,'rgba(190,210,232,0)','rgba(206,222,240,.42)');c.lineWidth=.7+seed(i+5);c.beginPath();c.moveTo(x+Math.sin(y*.06+i)*1.4,y-len);c.lineTo(x+Math.sin((y+len)*.06+i)*1.4,y);c.stroke();
      dot(c,x+Math.sin((y+len)*.06+i)*1.4,y,1.2+seed(i+5)*.9,'rgba(222,234,248,.55)',1.9);
    }
    c.restore();
    if(f.fog){const k=span(p,.12,.72);hand(c,84+139*k+6,84+Math.sin(k*3.1)*-8+12*k+16,1.18,.62,COLD)}
    if(!f.x&&!f.fog){c.strokeStyle='#07090d';c.lineWidth=9;c.strokeRect(22,8,276,170);c.lineWidth=5;c.beginPath();c.moveTo(160,8);c.lineTo(160,180);c.stroke();c.strokeStyle='#2a323e';c.lineWidth=.8;c.strokeRect(26.8,12.8,266.4,170);glow(c,20,176,90,WARM,.22)}
  },
  roof(c,f,t,p){
    const run=f.track?t*22:0;
    box(c,0,0,W,H,lin(c,0,0,0,150,'#070b14','#141d2c','#273246'));
    glow(c,246,50,96,PALE,.32);dot(c,246,50,15,'#dfe4ea');dot(c,241,46,3,'#c7cdd6');dot(c,250,55,4,'#cdd3dc');
    for(let i=0;i<6;i++)glow(c,(i*76-t*5+400)%440-50,44+i%3*18,72,COLD,.07,.3);
    const block=(i,x,y,w,col,line,big)=>{
      box(c,x,y,w,180-y,col);box(c,x,y,w,1.1,line);
      const r=seed(i*3+big);
      if(r>.66){box(c,x+w*.2,y-9*big,11*big,9*big,col);dot(c,x+w*.2+5.5*big,y-9*big,5.5*big,col,2*big)}            // water tank
      else if(r>.33){c.strokeStyle=line;c.lineWidth=.9;c.beginPath();c.moveTo(x+w*.6,y);c.lineTo(x+w*.6,y-20*big);c.moveTo(x+w*.6-6*big,y-17*big);c.lineTo(x+w*.6+6*big,y-17*big);c.moveTo(x+w*.6-4*big,y-13*big);c.lineTo(x+w*.6+4*big,y-13*big);c.stroke()}
      else{at(c,x+w*.4,y-6*big,big,()=>{c.beginPath();c.arc(0,0,6,-.4,2.5);c.fillStyle=line;c.fill();ink(c,'M0 2L-2 7',null,line,1)})}
      for(let k=0;k<5;k++)if(seed(i*11+k+big)>.7)box(c,x+5+k*7,y+9+k%2*11,3.2*big,4.6*big,`rgba(${WARM},${.34*big})`);
    };
    for(let i=0;i<15;i++){const x=((i*30-run*.25)%450+450)%450-50;block(i,x,88+seed(i)*22,34,'#101723','#26324a',.7)}
    for(let i=0;i<9;i++){const x=((i*56-run*.7)%504+504)%504-70;block(i+40,x,120+seed(i+9)*18,60,'#0a0e16','#1d2636',1.1)}
    if(f.z<1){man(c,mix(262,196,p),121,.34,{t,walk:.8,rim:PALE,side:1,wind:.6});box(c,150,120.4,130,60,'#090c13');box(c,150,120.4,130,.9,'#33405a')}
    box(c,0,160,W,20,'#05070b');box(c,0,160,W,1,'#2f3a4e');
    if(f.track)for(let i=0;i<8;i++){const x=((i*70-run*1.6)%560+560)%560-60;box(c,x,154,40,7,'#05070b');box(c,x,154,40,.8,'#2f3a4e')}
    if(f.z===1)man(c,150,164,1.32,{t,walk:1,rim:PALE,side:1,wind:1.2,a:.7});
    if(f.z>1.5)bust(c,132,mix(92,100,span(p,.2,.8)),1.28,{t,light:1,rgb:PALE,wind:1,up:mix(.6,-1.6,span(p,.25,.8)),dark:.9});
  },
  top(c,f,t,p){
    const L=f.one?64:106,R=f.one?256:214;
    box(c,0,0,W,H,'#12161d');glow(c,160,f.one?74:52,f.one?110:80,WARM,.4);glow(c,f.one?160:170,150,60,COLD,.12);
    for(let i=0;i<9;i++)box(c,L,((i*24+4)%216)-10,R-L,.6,'#0a0d12');
    if(f.one){c.setLineDash([16,13]);c.strokeStyle='#8d8468';c.lineWidth=2;c.beginPath();c.moveTo(160,-6);c.lineTo(160,190);c.stroke();c.setLineDash([])}
    for(const [x,w] of [[0,L],[R,W-R]]){box(c,x,0,w,H,'#0a0d12');for(let i=0;i<4;i++){const bx=x+6+seed(i+x)*(w-34),by=8+i*44;box(c,bx,by,22,16,'#141920');box(c,bx,by,22,1,'#2c3542');if(i%2)dot(c,bx+11,by+8,5,'#1b222c')}}
    box(c,L-1.4,0,1.4,H,'#3a465a');box(c,R,0,1.4,H,'#3a465a');box(c,L,0,9,H,'#05070a90');
    const who=(x,y,go)=>{
      poly(c,'#04050799',[x-4,y],[x+4,y],[x+16,y+52],[x+2,y+56]);
      const s=go?Math.sin(t*5.6)*2:0;at(c,x,y,1.1,()=>{dot(c,-3,s*1.6,2.6,'#040507',4);dot(c,3,-s*1.6,2.6,'#040507',4);dot(c,0,0,12.4,'#07090c',7.4);dot(c,0,-.6,11.6,'#12151b',6.4);dot(c,0,.6,4.7,'#aeb7c1',4.9);ink(c,'M-3-2Q0-5 3-2M-3.4 1Q0-2 3.4 1',null,'#eef2f6',.8)});
    };
    if(f.one)who(132,mix(-14,88,span(p,0,.62)),p<.6);
    else{who(136,mix(26,128,p),true);who(184,mix(46,148,p),true)}
    if(f.one){ink(c,'M0 0C40 20 110 6 130-10V-20H0Z','#07080bdd');ink(c,'M320 180C290 160 260 172 246 190H320Z','#07080bdd')}
  },
  desk(c,f,t,p){
    const out=f.off?(p>.36?1:p>.3?(Math.sin(p*260)>0?1:.2):0):0,lit=1-out,x=f.lx;
    box(c,0,0,W,H,lin(c,0,0,0,180,'#06080b','#0b0d12'));
    if(f.off){const b=.2+out*.8;for(let i=0;i<7;i++)poly(c,`rgba(${COLD},${.2*b})`,[214,28+i*13],[288,20+i*13],[288,26+i*13],[214,34+i*13]);glow(c,250,66,110,COLD,.24*b)}
    if(f.z&&f.z<1.5&&!f.near)man(c,f.x,172,f.z*1.4,{t,rim:lit>.5?WARM:COLD,side:x<f.x?-1:1,a:.8});
    if(lit){
      c.save();c.globalCompositeOperation='lighter';
      poly(c,lin(c,0,26,0,140,`rgba(${WARM},${.42*lit})`,`rgba(${WARM},${.1*lit})`),[x-9,26],[x+9,26],[x+92,140],[x-92,140]);c.restore();
      glow(c,x,28,34,WARM,.8*lit);
    }
    box(c,x-.6,0,1.2,16,'#1b1f26');ink(c,`M${x-15} 27Q${x-12} 14 ${x} 14Q${x+12} 14 ${x+15} 27Z`,'#14171c','#3a3f49',.7);box(c,x-10,26.4,20,1.4,lit>.5?'#fff0cf':'#2a2f38');
    box(c,0,138,W,42,lin(c,0,138,0,180,'#1c1611','#0a0806'));box(c,0,138,W,.9,'#4d3d29');
    if(lit)glow(c,x,146,108,WARM,.62*lit,.2);
    if(f.off)glow(c,250,146,80,COLD,.24*out,.2);
    if(f.phone)at(c,x+14,143,.5,()=>phone(c,t,f.phone===1));
    else{at(c,x-8,146,1,()=>{ink(c,'M-34-4L22-9L36 6L-26 12Z','#c8b48c');ink(c,'M-30-3L20-7.4L22-5L-28-.4Z','#e8dcc0');ink(c,'M-22 2L16-1M-20 5L12 2.4',null,'#8d7a56',.8)});at(c,x+48,140,1,()=>{ink(c,'M-6-9H6L5 3H-5Z','#d9d3c6');ink(c,'M6-6Q12-4 5.4 0',null,'#d9d3c6',1.6)})}
    if(lit)for(let i=0;i<30;i++){const y=(seed(i)*112+t*(2+seed(i+4)*4))%112,k=y/112;dot(c,x+(seed(i+8)-.5)*(18+k*150)+Math.sin(t*.7+i)*3,28+y,.35+seed(i+2)*.55,`rgba(255,232,190,${.55*lit*(1-k*.6)})`)}
    if(f.near)bust(c,f.x,98,1.3,{t,light:x<f.x?-1:1,look:mix(.9,.2,ease(p)),dark:1.0,edge:.6});
  },
  detail(c,f,t,p){
    box(c,0,0,W,H,lin(c,0,0,320,180,'#0a0c10','#12151b','#08090c'));
    things[f.what](c,f,t,p);
  },
  station(c,f,t,p){
    if(f.train)return passing(c,t,p);
    const P=lens(120,0,0,150,84),q=(fill,...v)=>poly(c,fill,...v.map(a=>P(...a)));
    box(c,0,0,W,H,lin(c,0,0,0,120,'#070a10','#182130','#202b3b'));
    q('#0a0d13',[-3,-1.05,.5],[2,-1.05,.5],[.8,-1.05,14],[-3,-1.05,14]);
    q(lin(c,0,92,0,180,'#1c2430','#0b0e13'),[-9,1,.6],[1,1,.6],[1,1,16],[-9,1,16]);
    q('#05070a',[1.05,1.15,.6],[5,1.15,.6],[5,1.15,16],[1.05,1.15,16]);
    q('#c9a04e',[.78,1,.6],[.92,1,.6],[.92,1,16],[.78,1,16]);
    for(const r of [1.5,2.3])q('#5f6b7a',[r,1.14,.7],[r+.05,1.14,.7],[r+.05,1.14,16],[r,1.14,16]);
    for(let z=11;z>1;z-=1.7){
      q('#0c1016',[-1.95,-1.05,z],[-1.7,-1.05,z],[-1.7,1,z],[-1.95,1,z]);q('#2c3646',[-1.72,-1.05,z],[-1.7,-1.05,z],[-1.7,1,z],[-1.72,1,z]);
      const [x,y]=P(-.5,-.94,z-.6),live=Math.round(z)!==6||Math.sin(t*19)>-.2;if(live){box(c,x-9/z,y,18/z,1.6/z+.4,'#e6eef6');glow(c,x,y,150/z,COLD,.5);const [fx,fy]=P(-.5,1,z-.6);glow(c,fx,fy,130/z,COLD,.2,.25)}
    }
    at(c,214,48,1,()=>{box(c,-.7,-60,1.4,44,'#1d2530');dot(c,0,0,17,'#0b0e13');dot(c,0,0,15,'#e6dcc4');for(let i=0;i<12;i++){c.save();c.rotate(i*TAU/12);box(c,-.5,-13.6,1,i%3?2:3.6,'#23262c');c.restore()}ink(c,'M0 0L6.500-4.600M0 0L-10-5.800',null,'#1a1c21',1.5);c.save();c.rotate(Math.floor(t)*TAU/60);box(c,-.3,-12,.6,14,'#a53b2e');c.restore();dot(c,0,0,1.3,'#1a1c21')});
    glow(c,214,48,34,WARM,.14);
    for(let i=0;i<7;i++)glow(c,(i*68+t*7)%460-70,122+i%3*13,80,PALE,.1,.34);
    if(f.x!=null)man(c,196,166,1.36,{t,rim:COLD,side:-1,a:.9});
  },
  mirror(c,f,t,p){
    box(c,0,0,W,H,lin(c,0,0,320,0,'#0a0807','#15110d','#0a0807'));
    const k=.735,ox=164,oy=88,grow=f.push?1+ease(p)*.16:f.z>1.5?2.1+ease(p)*.35:1;
    c.save();c.translate(ox,oy);c.scale(grow,grow);if(f.z>1.5)c.translate(-13,5);c.translate(-ox,-oy);
    const at8=i=>{const s=Math.pow(k,i);return [s,ox-(ox-46)*s,oy-(oy-10)*s,228*s,166*s]};
    for(let i=0;i<8;i++){
      const [s,x,y,w,h]=at8(i);
      box(c,x,y,w,h,lin(c,x,0,x+w,0,'#0f1318',`rgb(${34-i*2},${40-i*2},${48-i*2})`,'#0d1014'));
      box(c,x,y+h*.84,w,h*.16,'#0a0d11');
      c.lineWidth=5.4*s;c.strokeStyle='#5e4727';c.strokeRect(x,y,w,h);c.lineWidth=1.5*s;c.strokeStyle='#c79b5b';c.strokeRect(x+2*s,y+2*s,w-4*s,h-4*s);
    }
    if(f.x!=null)for(let i=6;i>=0;i--){const [s,x,y,w,h]=at8(i);man(c,x+w*(i%2?.7:.3),y+h*.985,1.5*s,{t,back:i%2===0,rim:WARM,side:i%2?-1:1,a:.75})}
    {const [s,x,y,w,h]=at8(2);box(c,x+w*.895,y+h*.1,w*.052,h*.14,`rgba(${RED},.95)`);glow(c,x+w*.92,y+h*.17,26*s,RED,.5+Math.sin(t*2)*.12)}
    c.restore();glow(c,164,14,120,WARM,.3,.5);glow(c,160,90,34,WARM,.1);
  },
  wire(c,f,t,p){
    box(c,0,0,W,H,lin(c,0,0,0,180,'#3a4350','#5b6572','#7a838d'));
    for(let i=0;i<9;i++)glow(c,(i*58+t*6)%480-80,20+i%4*36,96,PALE,.13,.42);
    box(c,0,0,W,H,'#0d111855');
    const b=f.big?2.5:1,wy=x=>f.big?132+Math.pow((x-160)/160,2)*-9:86-Math.pow((x-160)/160,2)*16;
    c.strokeStyle='#0a0c10';for(const [o,w] of f.big?[[0,4.6]]:[[0,1.7],[22,1.3],[-26,1.1]]){c.lineWidth=w;c.beginPath();for(let x=-4;x<=326;x+=10)c.lineTo(x,wy(x)+o);c.stroke()}
    if(!f.big){ink(c,'M22 0H27V180H20ZM4 58H46V62H4ZM8 34H42V37.4H8Z','#0a0c10');for(const x of [8,40])box(c,x,52,2.4,6,'#0a0c10')}
    if(f.fly){
      const k=span(p,.3,1);bust(c,206,mix(112,106,p),1.12,{t,light:-1,rgb:PALE,up:mix(-.6,1.8,span(p,.05,.45)),dark:.72,edge:.5});
      if(p<.3)raven(c,64,wy(64)-23*.8,.8,{tilt:.12});else flying(c,mix(64,330,k),mix(58,20,k)-Math.sin(k*3)*10,mix(.8,1.7,k),Math.sin(t*13)*.9+.1);
    }else raven(c,f.big?150:188,wy(f.big?150:188)-23.6*b*.98,b,{tilt:f.big?mix(0,.5,span(p,.3,.62)):Math.sin(t*1.4)*.07,blink:f.big&&p>.8&&p<.86?1:0});
  },
  street(c,f,t,p){
    const day=f.wall?mix(.35,1,ease(p)):.22+p*.12;
    box(c,0,0,W,110,lin(c,0,0,0,110,`rgb(${mix(8,26,day)},${mix(12,40,day)},${mix(24,74,day)})`,`rgb(${mix(24,70,day)},${mix(38,98,day)},${mix(66,140,day)})`,`rgb(${mix(70,226,day)},${mix(80,168,day)},${mix(104,122,day)})`));
    glow(c,196,108,150,WARM,.16+day*.42,.34);
    for(let i=0;i<20;i++)if(day<.6)dot(c,seed(i)*320,seed(i+8)*54,.5,`rgba(230,236,244,${(.6-day)*(.5+seed(i)*.5)})`);
    ink(c,'M0 108Q34 92 66 100T138 101T212 98T268 100T320 92V118H0Z','#0a0f18');
    box(c,0,107,W,73,lin(c,0,107,0,180,`rgb(${mix(12,44,day)},${mix(15,42,day)},${mix(22,50,day)})`,'#07090d'));
    ink(c,'M178 107C172 116 150 124 118 180H262C226 134 200 120 186 107Z',lin(c,0,107,0,180,`rgb(${mix(34,96,day)},${mix(40,88,day)},${mix(54,92,day)})`,'#0c0f14'));
    c.setLineDash([9,8]);ink(c,'M182 108C178 118 184 134 190 184',null,'#c9b98a90',1.4);c.setLineDash([]);
    for(let i=0;i<6;i++){const s=Math.pow(.62,i),x=292-(292-196)*(1-s),y=108+70*s;box(c,x,y-118*s,2.6*s,118*s,'#07090d');box(c,x-13*s,y-112*s,28*s,1.6*s,'#07090d')}
    if(f.x!=null&&!f.wall)man(c,mix(166,176,p),mix(174,150,p),mix(1.3,.86,p),{t,walk:1,back:true,rim:WARM,side:1,a:.6,wind:.4});
    if(f.wall){
      const k=span(p,0,.62);if(k<1)layer(c,d=>man(d,mix(182,184,k),mix(132,111,k),mix(.46,.12,k),{t,walk:1,back:true,rim:WARM,a:.7}),1-span(p,.52,.64));
      poly(c,lin(c,0,120,0,180,`rgb(${mix(28,92,day)},${mix(28,76,day)},${mix(34,66,day)})`,'#0a0b0e'),[-4,122],[128,130],[128,190],[-4,190]);
      poly(c,`rgb(${mix(48,168,day)},${mix(46,134,day)},${mix(52,104,day)})`,[-4,116],[116,124],[128,130],[-4,122]);
      for(const [x,y] of [[20,140],[62,143],[96,146],[38,158],[80,162]])box(c,x,y,30,.7,'#0006');
      at(c,58,118,1.15,()=>paper(c,day,t));glow(c,60,114,40,WARM,day*.4);
    }
  }
};
function paper(c,day=1,t=0){
  const l=mix(.5,1,day),v=n=>Math.round(n*l),lift=Math.sin(t*2.2)*.6;
  ink(c,'M-22 6L16 10L24 4L-14 1Z','#0007');
  poly(c,`rgb(${v(214)},${v(200)},${v(172)})`,[-20,2],[14,6],[22,0],[-12,-4]);
  poly(c,`rgb(${v(248)},${v(236)},${v(208)})`,[-20,2],[14,6],[19,-6-lift],[-14,-11-lift]);
  ink(c,'M-13-6L12-3M-14-3L8-.4',null,`rgba(90,74,52,${.5*l})`,.6);
}
function phone(c,t,ring){
  const j=ring?Math.sin(t*70)*.9:0;
  dot(c,0,24,74,'#0008',7);
  ink(c,'M-46-10Q-40-20-24-20H24Q40-20 46-10L64 20Q66 26 58 26H-58Q-66 26-64 20Z',lin(c,-60,0,60,0,'#4a4640','#1a1b1f','#0b0c0f'),'#5c554a',.8);
  dot(c,0,4,19,'#0c0d10',15.6);dot(c,0,3.4,17,'#26272b',13.8);
  for(let i=0;i<10;i++){const a=-2.5+i*.5;dot(c,Math.cos(a)*12.2,3.4+Math.sin(a)*9.8,2.5,'#090a0c',2.1)}dot(c,0,3.4,5.4,'#c8b48c',4.4);
  box(c,-30,-27,9,9,'#0d0e11');box(c,21,-27,9,9,'#0d0e11');
  at(c,j,-31+(ring?Math.abs(j)*-.8:0),1,()=>{
    ink(c,'M-62 6Q-64-10-46-13Q0-23 46-13Q64-10 62 6Q60 12 46 11Q34 10 34 2Q34-3 28-4Q0-9-28-4Q-34-3-34 2Q-34 10-46 11Q-60 12-62 6Z',lin(c,-60,0,60,0,'#5b554b','#202126','#0c0d10'),'#6b6354',.8);
    ink(c,'M-48-9Q0-18 40-10',null,'#8d836f80',1.2);
  });
  if(ring)for(const k of [-1,1])for(let i=0;i<3;i++){const a=(t*2.4+i/3)%1;c.strokeStyle=`rgba(${WARM},${(1-a)*.5})`;c.lineWidth=1.6;c.beginPath();c.arc(k*60,-34,8+a*20,k>0?-.8:Math.PI-.8,k>0?.8:Math.PI+.8);c.stroke()}
}
const things={
  drawer(c,f,t,p){
    for(let i=-1;i<2;i++){const y=38+i*96;box(c,34,y,252,90,lin(c,34,0,286,0,'#39424e','#222932','#12161c'));c.strokeStyle='#0008';c.lineWidth=2;c.strokeRect(34,y,252,90);box(c,35,y+1,250,1,'#6b768580')}
    box(c,132,50,56,18,'#0b0d11');box(c,135,53,50,12,'#cfc4a8');ink(c,'M141 57H176M141 61H164',null,'#6d6048',1);
    ink(c,'M116 84H204V92Q204 104 192 104H128Q116 104 116 92Z',lin(c,0,84,0,104,'#c7a468','#6d5330'),'#2a2013',1);
    for(let i=0;i<150;i++){const x=36+seed(i)*248,y=40+seed(i+200)*86;if(!(x>138&&x<186&&y>82&&y<106))dot(c,x,y,.3+seed(i+9)*.55,`rgba(214,206,190,${.12+seed(i+3)*.28})`)}
    for(let i=0;i<4;i++){dot(c,146+i*11,91+Math.abs(i-1.4)*1.2,4.3,'#f4d594',6);dot(c,146+i*11,92+Math.abs(i-1.4)*1.2,3.1,'#8d6c3e',4.8);for(let k=0;k<3;k++)ink(c,`M${143.8+i*11} ${89+k*2.4}q2.2-1.5 4.4 0`,null,'#e8c88c',.5)}
    const x=mix(20,200,ease(p));glow(c,x,92,120,WARM,.42);box(c,0,0,W,H,lin(c,x-150,0,x+150,0,'#040507e8','#04050700','#040507e8'));
  },
  drop(c,f,t,p){
    box(c,0,0,W,H,lin(c,0,0,0,180,'#16223a','#263a58','#1a2436'));
    for(let i=0;i<14;i++)dot(c,seed(i)*320,seed(i+30)*180,14+seed(i+3)*24,`rgba(${i%3?WARM:COLD},.13)`);
    const bead=(x,y,r,k=1.18)=>{dot(c,x+1,y+2,r,'#0004',r*k);const g=c.createRadialGradient(x-r*.2,y+r*.5,r*.1,x,y,r*1.2);g.addColorStop(0,'rgba(255,220,164,.9)');g.addColorStop(.45,'rgba(120,150,190,.5)');g.addColorStop(1,'rgba(14,22,38,.92)');dot(c,x,y,r,g,r*k);dot(c,x-r*.34,y-r*.5,r*.2,'#ffffffd8',r*.28)};
    for(let i=0;i<26;i++)bead(seed(i+60)*320,seed(i+80)*180,1.6+seed(i)*3.4);
    const k=span(p,.08,.55),y=mix(34,104,k),join=p>.55,fall=join?Math.pow((p-.55)/.45,2)*120:0;
    c.strokeStyle=lin(c,0,20,0,y,'rgba(210,226,244,0)','rgba(210,226,244,.4)');c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(161,14);c.quadraticCurveTo(157,60,160,y+fall);c.stroke();
    if(!join){bead(160,y,13);bead(163,128,16)}else bead(162,mix(118,128,span(p,.55,.64))+fall,20,1.26);
  },
  photos(c,f,t,p){
    glow(c,150,70,190,WARM,.42);box(c,0,0,W,H,lin(c,0,0,320,180,'#2a1f1540','#0a080680'));
    const pic=(x,y,turn,draw)=>at(c,x,y,1.25,()=>{box(c,-31,-24,64,52,'#0007');box(c,-32,-26,64,52,'#e4dcca');box(c,-28,-22,56,38,'#20262e');c.save();c.beginPath();c.rect(-28,-22,56,38);c.clip();draw();c.restore()},turn);
    const k=span(p,.35,.8);
    pic(120,96,-.1,()=>{glow(c,0,-4,34,COLD,.4);ink(c,'M-28 6H28V20H-28Z','#0c1015');ink(c,'M-14-14H14V8H-14Z','#0a0d12','#59636f',1);ink(c,'M0-14V8',null,'#59636f',1);dot(c,8,-3,1.6,`rgba(${WARM},.9)`)});
    pic(mix(166,246,k),mix(88,104,k),mix(.08,.3,k),()=>{glow(c,8,-6,30,WARM,.35);ink(c,'M-28 16L-6-12H6L28 16Z','#0d1117');man(c,2,12,.24,{t:0,rim:WARM})});
    hand(c,mix(226,304,k),mix(112,126,k),1.35,.32);
  },
  clock(c,f,t,p){
    glow(c,60,30,190,COLD,.2);
    const hold=t<1.2?Math.floor(t*1.0001):t<2.1?1:Math.floor(t-.1);
    at(c,176,92,1,()=>{
      dot(c,3,5,96,'#0008');dot(c,0,0,94,'#0d1015');dot(c,0,0,88,lin(c,-80,-80,80,80,'#f1e7cf','#cdbf9f','#8d8166'));
      for(let i=0;i<60;i++){c.save();c.rotate(i*TAU/60);box(c,i%5?-.5:-1.4,-82,i%5?1:2.8,i%5?5:12,'#23221f');c.restore()}
      c.save();c.rotate(.96);box(c,-3,-46,6,58,'#1c1c1b');c.restore();c.save();c.rotate(-1.047);box(c,-2,-68,4,82,'#1c1c1b');c.restore(); // 1:50, as on the platform
      const quiver=t>1.2&&t<2.1?Math.sin(t*60)*.012:0;c.save();c.rotate(-.35+hold*TAU/60*1.6+quiver);box(c,-.9,-76,1.8,98,'#a8362a');dot(c,0,14,4,'#a8362a');c.restore();dot(c,0,0,5,'#23221f');
      c.save();c.beginPath();c.arc(0,0,88,0,TAU);c.clip();poly(c,'#ffffff16',[-88,-60],[-20,-100],[50,-100],[-88,40]);c.restore();
    });
    box(c,0,0,W,H,lin(c,40,0,320,0,'#04050700','#04050766','#040507d0'));
  },
  knob(c,f,t,p){
    box(c,0,0,W,H,lin(c,0,0,320,0,'#2a1c14','#1b120d','#0c0806'));for(const x of [30,210])box(c,x,0,1.4,H,'#0007');
    c.strokeStyle='#0008';c.lineWidth=2;c.strokeRect(48,-10,150,76);c.strokeRect(48,122,150,80);
    ink(c,'M112 56H136Q142 56 142 62V130Q142 138 136 138H112Q106 138 106 130V62Q106 56 112 56Z',lin(c,106,0,142,0,'#c8a261','#7d6034','#42311a'),'#2a1f10',1);dot(c,124,122,3,'#0a0705');box(c,122.8,122,2.4,8,'#0a0705');
    dot(c,126,88,19,'#0007');const g=c.createRadialGradient(116,78,2,124,86,20);g.addColorStop(0,'#fff0c6');g.addColorStop(.35,'#d3aa63');g.addColorStop(1,'#4c371a');dot(c,124,86,18,g);
    glow(c,60,40,130,WARM,.2);const k=span(p,.05,.5);hand(c,mix(268,172,k),mix(116,95,k)+Math.sin(t*2)*.35,1.42,mix(.28,.08,k));
  },
  phone(c,f,t,p){
    glow(c,70,34,190,WARM,.4);box(c,0,124,W,56,lin(c,0,124,0,180,'#2a2017','#0b0806'));glow(c,150,142,130,WARM,.34,.22);
    const live=f.hand>300||p<.72;at(c,150,118,1.28,()=>phone(c,t,live&&t%1.5<.95));
    if(f.hand<300){const k=span(p,.08,.62);hand(c,mix(300,214,k),mix(34,56,k)+Math.sin(t*3)*.4,1.3,mix(-.1,-.34,k))}
  },
  note(c,f,t,p){
    box(c,0,0,W,H,lin(c,0,0,0,180,'#22304a','#5a6076','#a88466'));glow(c,250,64,180,WARM,.34,.6);
    box(c,0,112,W,68,lin(c,0,112,0,180,'#4a4038','#15120f'));box(c,0,108,W,8,'#7d6a55');for(const x of [40,130,226])box(c,x,130,60,1,'#0006');
    at(c,146,104,2.3,()=>paper(c,.7+p*.3,t));const k=span(p,.42,.9);hand(c,mix(206,320,k),mix(92,64,k),1.35,mix(.1,-.1,k));
  }
};
function passing(c,t,p){
  box(c,0,0,W,H,lin(c,0,0,0,180,'#0a0e15','#1a2432','#0c1017'));
  for(let y=34;y<112;y+=13)for(let x=(y/13%2)*13-13;x<W;x+=26)box(c,x+.7,y+.7,24.6,11.6,'#1d2836');
  box(c,0,30,W,4,'#0b0f15');box(c,0,112,W,18,'#0d1117');box(c,0,112,W,1.6,'#c9a04e');
  for(const x of [52,160,268]){box(c,x-15,20,30,2.4,'#e6eef6');glow(c,x,24,66,COLD,.42)}
  at(c,232,58,1,()=>{dot(c,0,0,13,'#0b0e13');dot(c,0,0,11.4,'#e0d6be');ink(c,'M0 0L4.800-3.400M0 0L-7.500-4.300',null,'#1a1c21',1.2)});
  if(p<.5)man(c,136,113,.86,{t,rim:COLD,side:-1,a:.9});
  box(c,0,130,W,50,'#06080b');box(c,0,150,W,1.6,'#5f6b7a');box(c,0,166,W,2,'#7c8896');
  const come=span(p,0,.2);glow(c,mix(420,330,come),92,mix(60,220,come),WARM,p<.24?.7*come:0);
  const head=mix(360,-60,clamp((p-.16)/.12)),tail=mix(380,-40,clamp((p-.66)/.12));
  if(p>.16&&p<.8){
    c.save();c.beginPath();c.rect(Math.max(0,head),0,Math.max(0,tail-Math.max(0,head)),H);c.clip();
    box(c,0,6,W,158,lin(c,0,6,0,164,'#2c3542','#46515f','#1b212a','#0d1015'));box(c,0,104,W,7,'#8d3329');box(c,0,160,W,20,'#050608');
    for(let i=0;i<8;i++){const x=((i*74-t*620)%592+592)%592-120;c.save();c.globalAlpha=.42;for(let k=0;k<4;k++)box(c,x+k*9,34,50,46,'#ffdf9e');c.restore();box(c,x+66,12,2,146,'#11151b80')}
    glow(c,160,58,230,WARM,.32,.4);for(let i=0;i<14;i++)box(c,0,20+i*10.5,W,.5,'#0003');c.restore();
  }
  if(p>.7)for(let i=0;i<5;i++)glow(c,(i*80-t*40)%400,140,70,PALE,.1*(1-span(p,.8,1)),.3);
}

/* ---------- the camera, the grade and the player ---------- */
let noise;
function grain(c,t){
  if(!noise){noise=document.createElement('canvas');noise.width=noise.height=192;const d=noise.getContext('2d'),im=d.createImageData(192,192);for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=30}d.putImageData(im,0,0)}
  c.save();c.globalCompositeOperation='overlay';const ox=-seed(Math.floor(t*18))*96,oy=-seed(Math.floor(t*18)+7)*96;
  for(let x=ox;x<W;x+=96)for(let y=oy;y<H;y+=96)c.drawImage(noise,x,y,96,96);c.restore();
}
export function draw(c,shot,t,p,{bars=20,line=''}={}){
  const k=c.canvas.width/W,[,, move,,,f]=shot;
  c.setTransform(k,0,0,k,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';box(c,0,0,W,H,'#000');
  c.save();
  if(/^دفع/.test(move)&&!f.push){const z=1+ease(p)*.1;c.translate(160,90);c.scale(z,z);c.translate(-160,-90)}
  if(/^ميل/.test(move)){c.translate(0,mix(9,0,ease(p)));}
  if(/الغراب/.test(move)){c.translate(160,90);c.rotate(Math.sin(t*.8)*.02);c.scale(1.05,1.05);c.translate(-160,-90)}
  sets[f.k](c,f,t,p);c.restore();
  const g=c.createRadialGradient(160,88,70,160,90,205);g.addColorStop(0,'#0000');g.addColorStop(1,'#000000c4');c.fillStyle=g;c.fillRect(0,0,W,H);
  grain(c,t);
  if(bars){box(c,0,0,W,bars,'#000');box(c,0,H-bars,W,bars,'#000')}
  if(line){c.save();c.direction='rtl';c.textAlign='center';c.font='500 9.4px RavenKufi,RavenText,sans-serif';c.fillStyle='#000a';c.fillText(line,160.5,H-6.4);c.fillStyle='#f0e2c4';c.fillText(line,160,H-7);c.restore()}
}
// One picture for a cover, as a data URL.
export function still(shot,w=480,h=300,at=.66){
  const a=document.createElement('canvas');a.width=w*1.12;a.height=a.width*H/W;draw(a.getContext('2d'),shot,shot[3]*at,at,{bars:0});
  const b=document.createElement('canvas');b.width=w;b.height=h;b.getContext('2d').drawImage(a,(a.width-w)/2,(a.height-h)/2,w,h,0,0,w,h);
  return b.toDataURL('image/webp',.82);
}

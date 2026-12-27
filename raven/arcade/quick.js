// Short rounds. All pointer coordinates stay in the same space at every scale.
const ice='#abe4ff', gold='#efbe82', sea='#81f4c9', rose='#ff8987';
const random=n=>Math.floor(Math.random()*n);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function board(g){
  const canvas=g.canvas(720,420), c=canvas.getContext('2d');
  function clear(){
    c.clearRect(0,0,720,420);
    c.fillStyle='#32516b';
    for(let y=12;y<420;y+=24)for(let x=12;x<720;x+=24)c.fillRect(x,y,1.6,1.6);
  }
  function text(str,x,y,size=26,color=ice){
    c.font='600 '+size+'px RavenText, sans-serif'; c.fillStyle=color;
    c.textAlign='center'; c.textBaseline='middle'; c.fillText(str,x,y);
  }
  function dot(x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
  function rect(x,y,w,h,color,r=6){
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function point(e){
    const b=canvas.getBoundingClientRect();
    return [(e.clientX-b.left)*720/b.width,(e.clientY-b.top)*420/b.height];
  }
  const tap=fn=>g.on(canvas,'pointerdown',e=>fn(...point(e)));
  return {canvas,c,clear,text,dot,rect,point,tap};
}
function single(g){
  const {clear,text,dot,canvas,point}=board(g);
  let round=0,presses=0,stamp=0,busy=false;
  const examples=['●    ●    ●','●   ━━━━━━━━━   ●','●●     ●●'];
  function show(){
    clear();
    text('الجولة '+(round+1)+' من 3',360,65,30,gold);
    text(examples[round],360,145,46);
    dot(360,284,80,'#386182');dot(360,280,68,'#122537');
    text(presses||'؟',360,280,44);
    g.say(['ثلاث نقرات متباعدة. خذ نصف ثانية بين كل نقرتين.','اضغط باستمرار لمدة ثانية ثم ارفع إصبعك.','نقرتان سريعتان، استراحة، ثم نقرتان سريعتان.'][round]);
  }
  function release(){
    if(!stamp||busy)return;
    const now=performance.now(), hold=now-stamp, gap=now-last;
    stamp=0;
    const valid=[presses===0||gap>=450,hold>=900,presses===0||(presses===2?gap>=550:gap<500)][round];
    last=now;
    if(!valid){presses=0;show();g.say('تغيّر توقيتك، أعد النمط من البداية.');g.tone(130);return;}
    presses++;g.tone(300+presses*75);
    if(presses===[3,1,4][round]){
      if(++round===3)return g.win('قرأت الإشارات الثلاث.',3);
      busy=true;presses=0;g.say('صحيح! استعد للقاعدة التالية.');
      g.after(()=>{busy=false;show();},500);
    }else show();
  }
  let last=0;
  const button=document.createElement('button');
  button.textContent='اضغط هنا';button.className='primary';button.style.cssText='min-width:170px;touch-action:none;user-select:none';
  g.controls.append(button);
  // The large pad and its keyboard equivalent drive the same timing model.
  for(const pad of [button,canvas]){
    g.on(pad,'pointerdown',e=>{
      if(!e.isPrimary||busy)return;
      if(pad===canvas){
        const [x,y]=point(e);
        if(Math.hypot(x-360,y-280)>86)return;
      }
      pad.setPointerCapture(e.pointerId);stamp=performance.now();
      dot(360,280,68,'#28557c');text('●',360,280,40,gold);
    });
    g.on(pad,'pointerup',e=>{if(e.isPrimary)release();});
    g.on(pad,'pointercancel',e=>{if(e.isPrimary){stamp=0;show();}});
  }
  g.on(button,'keydown',e=>{if(!e.repeat&&[' ','Enter'].includes(e.key)){e.preventDefault();stamp=performance.now();}});
  g.on(button,'keyup',e=>{if([' ','Enter'].includes(e.key))release();});
  show();
}
function tower(g){
  const {clear,rect,text,c}=board(g);
  const pieces=[[[0,0],[1,0],[.85,-1],[.23,-1]],[[0,0],[1,0],[.76,-1],[.06,-1]],[[.12,0],[.9,0],[1,-1],[0,-1]]];
  const stack=[];
  let x=360, speed=206, wind=0,fall=false,y=96, stopped=false, w=186;
  function polygon(center,base,width,index){
    c.beginPath();
    for(const [a,b] of pieces[index%3])c.lineTo(center+(a-.5)*width,base+38*b);
    c.closePath();c.fillStyle=[ice,gold,sea][index%3];c.fill();
    c.strokeStyle='#123048';c.lineWidth=3;c.stroke();
  }
  function place(){
    const prev=stack.at(-1)||{x:360,w:224};
    if(Math.abs(x-prev.x)>prev.w*.35){stopped=true;g.actions();g.say('مالت القطعة خارج نقطة الارتكاز. اضغط إعادة.');return;}
    stack.push({x,w});
    g.tone(260+stack.length*70);
    if(stack.length===6){stopped=true;return;}
    w=186-stack.length*14;wind=(random(2)?1:-1)*(60+random(80));
    x=wind>0?130:590;speed=wind>0?206:-206;y=95;fall=false;
  }
  const drop=()=>{if(!stopped)fall=true;};
  g.actions(['أفلت القطعة',drop]);
  g.say('ابنِ ست طبقات. راقب اتجاه الريح أثناء سقوط القطعة.');
  g.frame((t,dt)=>{
    if(stopped)return;
    if(fall){x+=wind*dt;y+=480*dt;if(y>=368-stack.length*38)place();}
    else {x+=speed*dt;if(x>610||x<110){x=clamp(x,110,610);speed*=-1;}}
    clear();rect(248,368,224,22,'#6d8197');
    text(wind?(wind<0?'←':'→')+' '+Math.abs(wind):'الهواء ساكن',360,28,24);
    stack.forEach((v,i)=>polygon(v.x,368-i*38,v.w,i));
    if(stack.length===6)return g.win('ثبت البرج رغم تغيّر الرياح.',stack.length);
    polygon(x,y,w,stack.length);
  });
}
function colors(g){
  const {clear,text,dot,rect,tap,c}=board(g);
  const palette=[ice,rose,gold,sea], names=['الأزرق','الأحمر','الذهبي','الأخضر'];
  let avoid=random(4),count=0, left=20, cells=[],active=false;
  function draw(){
    clear();text('ممنوع '+names[avoid],360,43,31,palette[avoid]);
    text(count+' / 12',92,43);text(left+' s',620,43);
    cells.forEach((v,i)=>{
      const x=120+i%4*160,y=135+Math.floor(i/4)*105;
      if(i%3===0)dot(x,y,41,palette[v]);
      else {c.save();c.translate(x,y);if(i%3===1)c.rotate(Math.PI/4);rect(-34,-34,68,68,palette[v]);c.restore();}
    });
  }
  function change(){
    avoid=(avoid+1+random(3))%4;
    cells=Array.from({length:12},(_,i)=>(i+avoid+random(2))%4);
    draw();
  }
  tap((x,y)=>{
    if(!active)return;
    const col=Math.round((x-120)/160),row=Math.round((y-135)/105);
    if(row<0||row>2||col<0||col>3||Math.abs(x-120-col*160)>50||Math.abs(y-135-row*105)>50)return;
    if(cells[row*4+col]===avoid){count=Math.max(count-2,0);g.tone(110);}
    else {count++;g.tone(490);}
    if(count===12)return g.win('جمعت الأشكال قبل انتهاء الوقت.',left);
    change();
  });
  change();g.say('المس ١٢ شكلًا مسموحًا في ٢٠ ثانية. الخطأ يخصم نقطتين.');
  g.actions(['ابدأ',()=>{
    active=true;g.actions();g.every(()=>{if(!active)return;left--;draw();if(!left){active=false;g.say('انتهى الوقت. اضغط إعادة.');}},1000);
  }]);
}
function bounce(g){
  const {clear,dot,rect,tap,canvas,c,text,point}=board(g);
  const targets=Array.from({length:15},(_,i)=>({x:108+i%5*126,y:65+Math.floor(i/5)*110,hit:false}));
  let angle=-Math.PI/2,x=360,y=393,vx=0,vy=0,count=0,walls=0,started=false,done=false;
  function fire(){if(started)return;started=true;g.actions();vx=Math.cos(angle)*470;vy=Math.sin(angle)*470;}
  function aim(a,b){if(!started)angle=clamp(Math.atan2(Math.min(-30,b-y),a-x),-3,-.14);}
  tap(aim);g.on(canvas,'pointermove',e=>{if(e.buttons)aim(...point(e));});
  g.actions(['أطلق',fire]);
  g.say('وجّه الكرة بلمس الساحة ثم أطلق. أصب ٦ أهداف أو أكثر خلال ٦ ارتدادات.');
  g.frame((t,dt)=>{
    if(done)return;
    if(started)for(let i=0;i<4;i++){
      x+=vx*dt/4;y+=vy*dt/4;
      if(x<14||x>706){x=clamp(x,14,706);vx*=-1;walls++;}
      if(y<14||y>406){y=clamp(y,14,406);vy*=-1;walls++;}
      for(const p of targets)if(!p.hit&&Math.hypot(x-p.x,y-p.y)<39){
        p.hit=true;count++;g.tone(290+count*65);
      }
    }
    clear();
    for(const p of targets)if(!p.hit){dot(p.x,p.y,28,'#2a4d6b');dot(p.x,p.y,17,ice);dot(p.x,p.y,9,'#315169');}
    if(!started) {
      for(let i=1;i<25;i++){
        const a=x+Math.cos(angle)*i*16,b=y+Math.sin(angle)*i*16;
        if(a<14||a>706||b<14)break;
        dot(a,b,3,gold);
      }
    }else text('ارتدادات '+walls+' / 6',567,385,24);
    dot(x,y,11,gold);text(count+' / 15',70,385,24);
    if(walls>=6){
      done=true;g.actions();
      if(count>=6)g.win('أصبت '+count+' أهداف برمية واحدة.',count);
      else g.say('أصبت '+count+' فقط. أعد المحاولة وغيّر زاوية الرمية.');
    }
  });
}
function pack(g){
  const {clear,rect,text,tap}=board(g);
  const items=[
    [[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[0,1],[1,1]],
    [[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0]],
    [[0,0],[1,0],[2,0],[3,0],[4,0]]
  ];
  const palette=[gold,sea,ice,rose,'#b9a1ff'],used=new Map();
  let current=0,time=55,started=false;
  function draw(){
    clear();
    for(let i=0;i<20;i++)rect(28+i%5*78,54+Math.floor(i/5)*78,74,74,'#20384a');
    for(const [i,[x,y]] of used)for(const [a,b] of items[i])rect(28+(x+a)*78,54+(y+b)*78,74,74,palette[i]);
    text(time+' s',557,70,34);text('القطعة الحالية',557,140,24);
    items[current].forEach(([a,b])=>rect(449+a*44,192+b*44,41,41,palette[current]));
    text(used.size+' / 5',557,358);
  }
  function next(){do current=(current+1)%5;while(used.has(current));draw();}
  tap((a,b)=>{
    if(!time)return;
    const x=Math.floor((a-28)/78),y=Math.floor((b-54)/78);
    if(x<0||x>=5||y<0||y>=4)return;
    for(const [i,[u,v]] of used)if(items[i].some(([m,n])=>u+m===x&&v+n===y)){
      used.delete(i);current=i;draw();return;
    }
    if(items[current].some(([m,n])=>x+m>=5||y+n>=4||[...used].some(([j,[u,v]])=>items[j].some(([r,s])=>u+r===x+m&&v+s===y+n))))return;
    used.set(current,[x,y]);g.tone(300+used.size*90);started=true;
    if(used.size===5){draw();return g.win('كل شيء جاهز قبل الرحلة!',time);}
    next();
  });
  g.every(()=>{if(started&&time){time--;draw();if(!time){g.actions();g.say('انطلقت الرحلة! أعد التعبئة.');}}},1000);
  g.actions(['بدّل القطعة',next]);draw();
  g.say('المس موضع الزاوية العلوية اليسرى للقطعة. المسها مرة أخرى لإزالتها. يبدأ الوقت بأول قطعة.');
}
function optical(g){
  const {clear,rect,tap,c,text}=board(g);
  let level=0,odd=random(8),deadline=0;
  function draw(){
    clear();text((level+1)+' / 5',360,35,28);
    for(let i=0;i<8;i++){
      const x=130+i%4*152,y=145+Math.floor(i/4)*174;
      c.save();c.translate(x,y);
      c.transform(1,(i%2?1:-1)*.14,0,1,0,0);
      rect(-53,-67,106,134,'#49728c');rect(-46,-60,92,127,'#071622');
      const flip=i===odd?-1:1;
      c.fillStyle=level%2?gold:ice;c.beginPath();c.moveTo(-43,-58);c.lineTo(26,-58+18*flip);c.lineTo(26,64-18*flip);c.lineTo(-43,64);c.fill();
      rect(11,0,7,7,'#081727');c.restore();
    }
  }
  function start(){deadline=performance.now()+12000;draw();g.actions();}
  tap((x,y)=>{
    if(!deadline||performance.now()>deadline)return;
    const col=Math.round((x-130)/152),row=y>230?1:0;
    if(col<0||col>3||Math.abs(x-130-152*col)>62||Math.abs(y-145-174*row)>82)return;
    const i=col+4*row;
    if(i!==odd){deadline-=1000;g.tone(110);return;}
    if(++level===5)return g.win('اكتشفت الأبواب الخمسة.',level);
    g.tone(560);odd=(odd+1+random(7))%8;draw();
  });
  g.say('ابحث عن الباب المعكوس في ٥ مشاهد خلال ١٢ ثانية. الخطأ يخصم ثانية.');
  draw();g.actions(['ابدأ',start]);
  g.every(()=>{if(!deadline)return;const t=Math.max(0,deadline-performance.now());g.say('باقي '+Math.ceil(t/1000)+' ثوانٍ');if(!t){deadline=0;level=0;g.say('انتهى الوقت. ابحث عن الباب المعكوس وحاول مجددًا.');g.actions(['حاول مجددًا',start]);}},150);
}
function water(g){
  const {clear,text,rect,tap}=board(g);
  const amounts=[11,0,0], capacity=[11,6,3], periods=[4,3,5];
  let turns=0,source=-1;
  function draw(){
    clear();
    amounts.forEach((litres,i)=>{
      const x=118+i*240, top=324-capacity[i]*23;
      rect(x-80,top,160,334-top,source===i?gold:'#487492');
      rect(x-73,top,146,327-top,'#122639');
      if(litres)rect(x-73,327-litres*23,146,litres*23,'#408dbd');
      text(litres+' / '+capacity[i],x,top-30,31,ice);
      const remaining=periods[i]-turns%periods[i];
      for(let k=0;k<capacity[i];k++)rect(x-73,325-k*23,16,2,'#c9f1ff');
      text('تسرّب بعد '+remaining,x,375,26,remaining===1?rose:ice);
    });
  }
  tap(x=>{
    const i=clamp(Math.floor(x/240),0,2);
    if(source<0){if(amounts[i])source=i;draw();return;}
    const delta=Math.min(amounts[source],capacity[i]-amounts[i]);
    if(source!==i&&delta){
      amounts[source]-=delta;amounts[i]+=delta;turns++;
      for(let j=0;j<3;j++)if(turns%periods[j]===0&&amounts[j])amounts[j]--;
      g.tone(200+amounts[i]*60);
    }
    source=-1;draw();
    if(amounts.includes(4))return g.win('عزلت أربعة لترات في '+turns+' نقلات.',Math.max(1,12-turns));
    if(amounts.reduce((a,b)=>a+b)<4)g.say('تسرّب الماء. أعد المحاولة.');
    else g.say('الهدف ٤ لترات. عدد النقلات '+turns+'، والعدّاد الأحمر يعني تسرّب لتر بعد الصبّة التالية.');
  });
  draw();g.say('اعزل ٤ لترات. المس المصدر ثم الوجهة للصبّ حتى تمتلئ أو يفرغ المصدر. يفقد الوعاء لترًا عند انتهاء عدّاده.');
}
function domino(g){
  const {clear,text,rect,c,tap,dot}=board(g);
  const full=new Set([0,1,5,6,10,12]),extra=new Set();
  let falling=false,start=0;
  function draw(t){
    clear();rect(20,314,680,9,'#617685');
    const wave=falling?(t-start)/128:-1;
    let prev=-2, moving=true;
    for(let i=0;i<=12;i++){
      const x=52+50*i;
      if(full.has(i)||extra.has(i)){
        if(i-prev>2)moving=false;
        c.save();c.translate(x,312);c.rotate(moving?clamp(wave-i,0,1)*1.48:0);
        rect(-8,-112,16,112,extra.has(i)?gold:ice);
        dot(0,-96,4,'#264461');c.restore();prev=i;
      }else {rect(x-15,278,30,30,'#253848');text('+',x,293,24);}
    }
    text('قطع متبقية  '+(2-extra.size),360,74,31,gold);
    text('→',52,182,44);text('◎',652,172,42,sea);
    if(wave>14){
      if(moving)return g.win('وصلت السلسلة للنهاية بقطعتين.',2);
      falling=false;g.say('انقطعت السلسلة. عدّل موضع القطع الذهبية.');
    }
  }
  tap(x=>{
    const i=Math.round((x-52)/50);
    if(falling||i<=0||i>=12||full.has(i))return;
    if(!extra.delete(i)&&extra.size<2)extra.add(i);
    draw(0);
  });
  g.actions(['ادفع من اليسار',()=>{if(!falling){falling=true;start=performance.now();}}]);
  g.say('المس الفراغ لوضع قطعة أو رفعها. كل قطعة تقدر تدفع قطعة على بُعد خانتين.');
  draw(0);
  g.frame(t=>{if(falling)draw(t);});
}
function tiles(g,n,move){
  const el=document.createElement('div');
  el.style.cssText='display:grid;gap:5px;direction:ltr;max-width:420px;margin:auto;padding:10px;grid-template-columns:repeat('+n+',1fr)';
  g.stage.append(el);
  const cells=Array.from({length:n*n},(_,i)=>{
    const b=document.createElement('button');
    b.style.cssText='font:600 clamp(18px,6vw,30px) RavenText;aspect-ratio:1;padding:0;min-height:0';
    b.onclick=()=>move(i);el.append(b);return b;
  });
  return (i,label,kind)=>{cells[i].textContent=label;cells[i].style.background=kind;};
}
function island(g){
  const remaining=new Set(Array.from({length:25},(_,i)=>i)), coins=new Set([2,4,5,8,16,19,22]);
  let pos=12,count=0,finished=false;
  const tile=tiles(g,5,i=>{
    if(finished||!remaining.has(i)||Math.abs(i%5-pos%5)+Math.abs(Math.floor(i/5)-Math.floor(pos/5))!==1)return;
    remaining.delete(pos);pos=i;
    if(coins.delete(i)){count++;g.tone(580);}
    draw();
    if(i===12&&count>=3)return g.win('عدت للميناء ومعك '+count+' نجوم.',count);
    const edge=[...remaining].filter(j=>j!==12&&j!==pos).sort((a,b)=>dist(b)-dist(a));
    if(edge.length>0)remaining.delete(edge[0]);
    draw();
    if(![...remaining].some(j=>Math.abs(j%5-pos%5)+Math.abs(Math.floor(j/5)-Math.floor(pos/5))===1)){
      finished=true;g.say('انقطع الطريق. جرّب العودة مبكرًا بالضغط على إعادة.');
    }
  });
  const dist=i=>Math.abs(i%5-2)+Math.abs(Math.floor(i/5)-2);
  function draw(){
    remaining.add(12);
    for(let i=0;i<25;i++)tile(i,i===pos?'●':i===12?'⌂':!remaining.has(i)?'':coins.has(i)?'★':'·',i===pos?'#ad683b':remaining.has(i)?'#175660':'#050d18');
    g.say('النجوم '+count+' / 3 · تحرك لخانة مجاورة ثم ارجع للبيت. ينهار طرف وخانتك مع كل خطوة.');
  }
  draw();
}
function stride(g){
  const jumps=[2,3,1,1,2,2,3,1,3,2,3,1,2,2,1,1,3,1,2,1,2,2,3,1,0];
  let pos=0,n=0;
  const tile=tiles(g,5,i=>{
    if(!can(i))return;
    pos=i;n++;draw();g.tone(250+n*70);
    if(i===24)g.win('وصلت للعلم في '+n+' خطوات.',Math.max(1,12-n));
  });
  function can(i){
    const dx=Math.abs(i%5-pos%5),dy=Math.abs(Math.floor(i/5)-Math.floor(pos/5));
    return !(dx&&dy)&&dx+dy===jumps[pos];
  }
  function draw(){
    for(let i=0;i<25;i++)tile(i,i===24?'⚑':jumps[i],i===pos?'#a75d36':can(i)?'#24748b':'#102235');
    g.say('انطلق من البرتقالي باتجاه العلم. الرقم يحدد طول القفزة أفقيًا أو رأسيًا. اختر خانة مضيئة.');
  }
  draw();
}
export default function play(g){
  [single,tower,colors,bounce,pack,optical,water,domino,island,stride][g.id-81](g);
}

import {games} from './catalog.js';

const photo=name=>'url(../late-night/assets/photo/'+name+'.webp)';
const deviceMotion=matchMedia('(prefers-reduced-motion:reduce)');
const reduced={get matches(){return deviceMotion.matches||document.documentElement.hasAttribute('data-quiet')}};
const bird='<svg viewBox="0 0 130 77" aria-hidden="true"><g fill="#06121e" stroke="#f5d598" stroke-linejoin="round"><path d="M52 40 27 12 19 0 41 6 65 32 76 15 113 3 102 17 124 9 106 28 93 39 110 37 88 50 68 53 37 75 35 61 20 62 46 48 29 39 12 35 1 36 11 29 23 27Z"/><path d="m44 41 22 6 26-24-21 26"/><circle cx="16" cy="31" r="1.5" fill="#fee8aa"/></g></svg>';
const icon=paths=>'<svg viewBox="0 0 48 48" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths+'"/></svg>';
const symbols=[
  icon('M10 6H38V42H10Z M16 12V36H32V12Z M24 31H25'),
  icon('M24 5a19 19 0 1 0 .1 0 M24 13V25L33 31'),
  icon('M24 4 42 42 24 32 6 42Z M24 5V32'),
  icon('M8 40H40L24 9Z M24 9V3L34 6 24 9M15 40 24 27 33 40'),
  icon('M18 32V11L38 7V28M18 17 38 13M18 32a6 5 0 1 1-1-3ZM38 28a6 5 0 1 1-1-3Z'),
  icon('M3 24Q24 0 45 24 24 48 3 24ZM31 24a7 7 0 1 1-14 0 7 7 0 1 1 14 0'),
  icon('M24 4 5 13V34L24 44 43 34V13Z M5 13 24 23 43 13 M24 23V44'),
  icon('M6 36V19L16 9 26 19V36Z M22 15 30 9 41 20V36H26'),
  icon('M28 4 8 27H22L18 44 40 18H25Z'),bird
];
function make(parent,tag,cls,html=''){
  const el=document.createElement(tag);
  el.className=cls;
  el.innerHTML=html;
  parent.append(el);
  return el;
}
function scene(g,name){
  g.stage.replaceChildren();
  const layer=make(g.stage,'div','scene');
  layer.style.backgroundImage=photo(name);
  return layer;
}
function caption(g,text){make(g.stage,'div','veil').textContent=text;}
function spot(g,x,y,label,html,action,cls=''){
  const btn=make(g.stage,'button','spot '+cls,html);
  btn.style.left=x+'%';
  btn.style.top=y+'%';
  btn.setAttribute('aria-label',label);
  btn.onclick=action;
  return btn;
}
// Pointer capture also keeps a dragged prop attached outside its original bounds.
function drag(g,btn,move,drop){
  let start, moved;
  g.on(btn,'pointerdown',e=>{
    if(!e.isPrimary)return;
    start=[e.clientX,e.clientY];
    moved=false;
    btn.setPointerCapture(e.pointerId);
  });
  g.on(btn,'pointermove',e=>{
    if(!btn.hasPointerCapture(e.pointerId))return;
    if(Math.hypot(e.clientX-start[0],e.clientY-start[1])<5&&!moved)return;
    moved=true;
    const b=g.stage.getBoundingClientRect();
    move(Math.max(0,Math.min(100,(e.clientX-b.left)/b.width*100)),Math.max(0,Math.min(100,(e.clientY-b.top)/b.height*100)));
  });
  g.on(btn,'lostpointercapture',()=>{if(moved)drop?.();});
  g.on(btn,'click',e=>{if(moved&&e.detail){e.stopImmediatePropagation();moved=false;}},true);
}
function guide(g){
  const places=[
    ['station-shadow','الرصيف الأخير','اتبع البحر','اتبع صوت الجرس'],
    ['echo-two','المرسى','احطّ على القارب','اتجه للقوس'],
    ['director-square','ساحة الساعة','اعبر السوق','اقترب من المسرح'],
    ['director-sentence','ضفّة أخرى','انتظر الشروق','الحق بالضوء'],
    ['tide-harbor','تحت القنطرة','اتبع القمر','ادخل الممر'],
    ['fabric-wind','سوق القماش','اتبع الريح','انعطف عند الضوء'],
    ['director-cinema','دار العرض','اصعد للسطح','افتح الستارة']
  ];
  const endings=[['dome-sky','حارس السماء'],['harbour-cinema','نور الميناء'],['seven-windows','نافذة العودة'],['curtain-party','موعد العرض']];
  function fly(index){
    const [art,title,left,right]=places[index];
    scene(g,art);
    caption(g,title);
    function choose(n){
      g.tone(n?494:330);
      if(index<3)return fly(2*index+1+n);
      const end=(index-3+n)%4;
      scene(g,endings[end][0]);
      caption(g,endings[end][1]);
      g.win('قادك الغراب إلى «'+endings[end][1]+'». فيه أربع نهايات ممكنة.',end+1);
    }
    g.say('اختر غرابًا أو اتجاهًا عشان تواصل الرحلة.');
    [left,right].forEach((label,i)=>{
      const b=spot(g,24+i*52,32+i*18,label,bird,()=>choose(i),'guide');
      if(i)b.style.scale='-1 1';
    });
    g.actions([right,()=>choose(1)],[left,()=>choose(0)]);
  }
  fly(0);
}
function gallery(g){
  scene(g,'memory-lift');
  const canvas=spot(g,49,45,'اقترب من اللوحة','',approach,'painting');
  canvas.style.backgroundImage=photo('sound-museum');
  g.say('المصعد مظلم. اقترب من اللوحة المعلّقة.');
  function approach(){
    canvas.style.transition=reduced.matches?'none':'width .5s,height .5s';
    Object.assign(canvas.style,{width:'90%',height:'84%'});
    canvas.onclick=enter;
    canvas.setAttribute('aria-label','ادخل اللوحة');
    g.say('المصباح والجرس في الداخل. المس اللوحة للدخول.');
  }
  function enter(){
    scene(g,'sound-museum');
    g.actions();
    g.say('اختر شيئًا واحدًا تحمله معك.');
    spot(g,78,52,'المصباح',icon('M13 37V16Q24 0 35 16V37ZM9 40H39M9 15H39M21 26Q24 18 27 26T24 33Q20 33 21 26Z'),()=>take(0));
    spot(g,20,60,'الجرس',icon('M8 34H40Q36 33 36 22A12 12 0 0 0 12 22Q12 33 8 34ZM20 39Q24 46 28 39M24 10V5'),()=>take(1));
  }
  function take(item){
    scene(g,'puzzle-owner');
    g.say(item?'معك جرس. اسحب الحبل بعد الرجوع.':'معك مصباح. علّقه بجانب المصعد.');
    g.actions(['اخرج من اللوحة',()=>{
      const room=scene(g,'memory-lift');
      room.style.filter='grayscale(1) brightness(.55)';
      g.actions();
      spot(g,68,46,item?'اسحب الحبل':'علّق المصباح',item?symbols[4]:symbols[8],e=>{
        room.style.filter=item?'saturate(2) hue-rotate(160deg)':'brightness(1.55) saturate(1.5)';
        e.currentTarget.remove();
        caption(g,item?'عاد الصدى':'عاد الضوء');
        g.win(item?'رنّ الجرس وأفاق المصعد الأزرق.':'أضاء المصباح الغرفة وانفتح طريق العودة.',item+1);
      });
    }]);
  }
}
function ink(g){
  const c=g.canvas(800,500),ctx=c.getContext('2d');
  c.className='frame';
  g.stage.style.background='center / cover '+photo('director-sentence');
  const nodes=[[95,374],[173,152],[346,202],[477,93],[547,330],[706,294]];
  let next=1,down=false,from;
  function tip(){
    const [x,y]=nodes[next];
    ctx.beginPath();ctx.arc(x,y,20,0,Math.PI*2);ctx.fillStyle='#efc387';ctx.fill();
    ctx.strokeStyle='#fbe8cd';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,34,0,Math.PI*2);ctx.stroke();
    g.say('وصّل الأزرق بالذهبي · '+next+' من '+nodes.length);
  }
  function dot(){
    const [x,y]=nodes[next-1];
    ctx.beginPath();ctx.arc(x,y,22,0,Math.PI*2);ctx.fillStyle='#a6e4ff';ctx.fill();
  }
  function point(e){
    const b=c.getBoundingClientRect();
    return [(e.clientX-b.left)/b.width*800,(e.clientY-b.top)/b.height*500];
  }
  function near([x,y],n){return Math.hypot(x-nodes[n][0],y-nodes[n][1])<56;}
  function line(to){
    ctx.save();
    ctx.globalCompositeOperation='destination-out';ctx.lineWidth=74;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(...from);ctx.lineTo(...to);ctx.stroke();ctx.restore();
    from=to;
    if(near(to,next)){
      g.tone(275+next*80);
      if(++next===nodes.length){
        c.remove();
        g.win('اكتملت شوارع الميناء وظهر الطريق على الضفّة.',nodes.length);
        return;
      }
      tip();
    }
    dot();
  }
  ctx.fillStyle='#03070e';ctx.fillRect(0,0,c.width,c.height);
  dot();tip();
  g.on(c,'pointerdown',e=>{
    if(!e.isPrimary)return;
    const p=point(e);
    if(!near(p,next-1))return g.say('ابدأ السحب من النقطة الزرقاء.');
    c.setPointerCapture(e.pointerId);
    down=true;from=nodes[next-1];
  });
  g.on(c,'pointermove',e=>{if(down&&e.isPrimary)line(point(e));});
  g.on(c,'pointerup',e=>{if(down&&e.isPrimary){down=false;line(point(e));}});
  g.on(c,'lostpointercapture',()=>down=false);
  c.tabIndex=0;
  c.setAttribute('aria-label','اضغط مفتاح الإدخال لوصل الشارع التالي');
  g.on(c,'keydown',e=>{if(e.key==='Enter'&&!e.repeat){from=nodes[next-1];line(nodes[next]);}});
}
function memories(g){
  const drops=[
    ['instant-camera','أول صورة','بقيت الكاميرا على الطاولة، وفيها صورة تنتظر التحميض.'],
    ['reading-actor','رسالة بلا توقيع','كان المقعد بجانبها فارغًا، لكنها قرأت الرسالة بصوتين.'],
    ['replay-caller','العرض الأخير','عاد الشريط إلى البداية. هذه المرة تذكّرنا من التقط الصورة.']
  ];
  const visited=new Set();
  function windowPane(){
    scene(g,'harbour-cinema');
    make(g.stage,'div','glass');
    g.actions();
    g.say('افتح ذكريات المطر · '+visited.size+' من 3');
    drops.forEach(([art,title,story],i)=>{
      const drop=spot(g,21+i*29,[29,67,39][i],title,'',()=>{
        scene(g,art);caption(g,title);
        g.tone([262,330,392][i]);
        visited.add(i);
        g.say(story);
        g.actions(['ارجع للنافذة',()=>{
          windowPane();
          if(visited.size===3)g.win('انقشع المطر. الصور الثلاث صارت حكاية واحدة.');
        }]);
      },'drop');
      drop.style.backgroundImage=photo(art);
      drop.disabled=visited.has(i);
    });
    if(visited.size===3)g.stage.querySelector('.glass').remove();
  }
  windowPane();
}

const metals=['#a6e3ff','#efbd84','#c5cce2','#dac79e','#c0a4f4','#ea9282','#9ad2bf','#ebd5af','#80bddf','#f6e5ac'];
function statue(g){
  scene(g,'dome-sky').style.filter='brightness(.55)';
  const model=make(g.stage,'div','frame');
  let angle=(g.wins.get(95) || 23)-23;
  // Two fans of fifty facets. Order sets each facet's slot; game and score set alloy and reach.
  function carve(){
    let plumage='';
    let n=0;
    for(const [id,score] of g.wins){
      const side=n%2?1:-1;
      const row=Math.floor(n/20),column=Math.floor(n%20/2);
      const r=238-row*32+Math.abs(Math.round(score))%32;
      const a=(column*9-55+angle*.75)*Math.PI/180;
      const x=350+side*(45+r*Math.cos(a)),y=198+r*.72*Math.sin(a);
      const shade=metals[Math.floor((id-1)/10)];
      plumage+='<path fill="'+shade+'" d="M350 235L'+x+' '+y+'l'+(-side*24)+' 30Z"/>';
      n++;
    }
    model.innerHTML='<svg viewBox="0 0 700 410" width="100%" height="100%" aria-label="تمثال الغراب" role="img">'+
      '<ellipse cx="350" cy="370" rx="164" ry="16" fill="#02040a"/>'+
      '<path fill="#375067" stroke="#ffda98" d="M229 368 260 336 440 336 471 368Z"/>'+
      '<g stroke="#d8bb8a" fill="#172738"><path d="M350 246 70 72 193 106 303 168 350 197 397 168 507 106 630 72Z"/>'+
      '<path d="M350 258 112 179 50 94 320 203ZM350 258 588 179 650 94 380 203Z"/></g>'+
      '<g stroke="#061829" stroke-width="1.5">'+plumage+'</g>'+
      '<g stroke="#d4bb94" stroke-width="2"><path fill="#081523" d="M315 338 336 282 288 209 314 139 328 100 365 89 399 111 441 140 384 132 406 206 368 282 387 338Z"/>'+
      '<path fill="#446077" d="M315 140 385 132 346 260Z"/><path fill="#223549" d="M315 140 346 260 290 209ZM346 260 385 132 406 206Z"/>'+
      '<path fill="#ffe8a6" d="M356 109 376 108 363 116Z"/></g></svg>';
  }
  carve();
  g.say('في تمثالك '+g.wins.size+' قطعة. اضبط انحناء الجناحين وثبّت الريشة.');
  const bend=delta=>{angle=Math.max(-22,Math.min(22,angle+delta));carve();g.tone(440+angle*4);};
  g.actions(['ارفع الجناحين',()=>bend(-11)],['اخفض الجناحين',()=>bend(11)],['ثبّت الريشة',()=>{
    g.wins.set(95,angle+23);carve();
    g.win('تمثالك الآن من '+g.wins.size+' قطعة. ارجع له بعد أي فوز عشان تشوف الريش الجديد.',angle+23);
  }]);
}
function wings(g){
  scene(g,'director-square').style.filter='grayscale(1) brightness(.32)';
  const extents=[0,0],buttons=[];
  function half(i){
    const image=make(g.stage,'div','scene');
    image.style.backgroundImage=photo('director-square');
    if(i){
      image.style.filter='sepia(.8) saturate(2.6) brightness(.68)';
      make(image,'div','ruin','<svg width="100%" height="100%" viewBox="0 0 720 410" preserveAspectRatio="none"><path fill="#150d09" d="M324 64 390 95 411 82 446 147 483 124 542 247 549 352 624 216 679 251 710 100 720 150V410H341Z"/><path fill="#493527" d="M350 392 446 273 472 332 533 298 619 349 688 288 720 330V410H350Z"/><path fill="none" stroke="#ef914b" stroke-width="5" d="M395 378 420 345 397 319 411 283M584 342 610 319 606 271M694 359 634 321 682 306"/></svg>');
    }
    return image;
  }
  const layers=[half(0),half(1)];
  function reveal(i,value){
    const v=extents[i]=Math.max(0,Math.min(1,value));
    layers[i].style.clipPath=i?'inset(0 0 0 '+(100-v*50)+'%)':'inset(0 '+(100-v*50)+'% 0 0)';
    buttons[i].style.left=(i?89-v*29:11+v*29)+'%';
    g.say('اسحب الجناحين للوسط أو اضغط عليهما · '+Math.round((extents[0]+extents[1])*50)+'٪');
    if(extents.every(x=>x===1)){
      buttons.forEach(b=>b.remove());
      caption(g,'ساحة واحدة في زمنين');
      g.win('التقى الجناحان. شفت الساحة الهادئة وأطلالها معًا.');
    }
  }
  for(let i=0;i<2;i++){
    const b=spot(g,i?89:11,i?65:35,i?'جناح الأطلال':'جناح الهدوء',icon('M40 4 Q7 3 8 36L4 44 11 37Q40 39 40 4Z M11 37 32 13M15 32 29 29M20 26 19 15M26 20 34 18'),'wing');
    buttons.push(b);
    if(i)b.style.scale='-1 1';
    b.onclick=()=>reveal(i,extents[i]+.5);
    drag(g,b,x=>reveal(i,(i?89-x:x-11)/29));
    reveal(i,0);
  }
}
function take(g){
  const locations=[
    ['محطة القطار','station-shadow',1,2],['غرفة العرض','replay-caller',3,4],
    ['ساحة المدينة','director-square',4,5],['صالة المسرح','echo-last-seat',6,7],
    ['شارع السينما','harbour-cinema',7,8],['الرصيف','echo-two',8,9],
    ['الستارة','curtain-party'],['النوافذ','seven-windows'],['الميناء','tide-harbor'],['القبة','dome-sky']
  ];
  const path=[];
  function visit(index){
    const [place,art,...exits]=locations[index];
    path.push(place);
    scene(g,art);
    if(!exits.length){
      caption(g,place);
      return g.win('مسارك من أول لقطة حتى الأخيرة كان '+path.join('، ثم ')+'.',index);
    }
    g.say('أنت في '+place+'. اختر مدخل اللقطة القادمة.');
    for(const [i,next] of exits.entries()){
      const [name,target]=locations[next];
      const door=make(g.stage,'button','portal','<span>'+name+'</span>');
      Object.assign(door.style,{left:(i?60:10)+'%',width:'30%',height:'58%',top:'23%',backgroundImage:photo(target)});
      door.onclick=()=>{
        for(const b of g.stage.querySelectorAll('button'))b.disabled=true;
        door.lastChild.remove();
        door.style.opacity='1';
        door.style.zIndex=1;
        g.tone(220+next*40,.32);
        if(reduced.matches)return visit(next);
        const zoom=door.animate([{},{left:'0%',top:'0%',width:'100%',height:'100%',borderWidth:0}],{duration:900,easing:'cubic-bezier(.6,0,.25,1)',fill:'forwards'});
        zoom.onfinish=()=>visit(next);
        g.cleanup(()=>zoom.cancel());
      };
    }
  }
  visit(0);
}
function cover(g){
  const tracks=[
    ['المفتاح','archive-opening',symbols[0]],
    ['الورقة','paper-detail',icon('M11 4H29L38 13V44H11Z M29 4V14H38M17 22H32M17 28H32M17 34H26')],
    ['عين الغراب','over-shoulder',symbols[5]]
  ];
  const seen=new Set();
  const song=g.media(new Audio('../../assets/audio/raven/01.mp3'));
  song.preload='none';
  const film=make(g.stage,'video','');
  film.muted=true;
  film.playsInline=true;
  film.hidden=true;
  g.cleanup(()=>film.pause());
  function show(){
    film.pause();
    film.hidden=true;
    song.pause();
    const poster=make(g.stage,'div','scene');
    poster.style.backgroundImage=photo('dome-sky');
    make(poster,'div','record','<strong>RAVEN</strong><small dir="ltr">Return of the Shadows</small>');
    g.actions();
    if(seen.size===tracks.length){
      return g.win('اكتمل غلاف الأغنية بثلاث لقطات.',seen.size);
    }
    g.say('حرّك الرموز إلى وسط الأسطوانة أو اضغط عليها لفتح اللقطات · '+seen.size+' من 3');
    tracks.forEach(([title,file,art],i)=>{
      if(seen.has(i))return;
      const [left,top]=[[19,26],[77,33],[39,76]][i];
      function open(){
        if(!poster.isConnected)return;
        seen.add(i);
        poster.remove();
        g.stage.querySelectorAll('button').forEach(b=>b.remove());
        const src='../assets/atmosphere-v1/'+file;
        film.hidden=false;
        film.poster=src+'.webp';
        film.src=src+'.mp4';
        film.play().catch(()=>{ /* Poster doubles as a still when video isn't available. */ });
        song.play().catch(()=>{});
        g.say('لقطة «'+title+'» · '+seen.size+' من 3');
        g.actions(['ارجع للغلاف',show]);
      }
      const prop=spot(g,left,top,title,art,open);
      let inside=false;
      drag(g,prop,(x,y)=>{
        prop.style.left=x+'%';prop.style.top=y+'%';
        inside=Math.hypot(x-50,y-50)<22;
      },()=>{
        if(inside)return open();
        prop.style.left=left+'%';prop.style.top=top+'%';
      });
    });
  }
  show();
}
function colour(g){
  const layer=scene(g,'seven-windows');
  layer.style.filter='grayscale(1)';
  g.say('اعثر على نافذة الشمس. علامتها أشعة طويلة.');
  const sun=icon('M24 4V11 M24 37V44M4 24H11 M37 24H44 M9 9 14 14M34 34 39 39M9 39 14 34M34 14 39 9 M32 24a8 8 0 1 1-16 0 8 8 0 1 1 16 0');
  for(let i=0;i<3;i++)spot(g,22+i*28,[64,26,67][i],['الساعة','الشمس','العين'][i],[symbols[1],sun,symbols[5]][i],e=>{
    if(i!==1){e.currentTarget.disabled=true;return g.say('دور على الدائرة اللي حولها أشعة.');}
    g.stage.querySelectorAll('button').forEach(b=>b.remove());
    layer.style.filter='sepia(1) saturate(1.5)';
    g.tone(330);
    g.say('رجع الذهبي. اسحب المؤشر إلى ٧٠ حتى يظهر الأزرق.');
    const dial=make(g.controls,'input','');
    dial.type='range';dial.step=5;dial.value=0;
    dial.setAttribute('aria-label','ضبط اللون الأزرق');
    const value=make(g.controls,'output','','0');
    dial.oninput=()=>{
      value.textContent=dial.value;
      layer.style.filter='sepia(1) saturate(2) hue-rotate('+Number(dial.value)*2.3+'deg)';
    };
    dial.onchange=()=>{
      if(+dial.value!==70)return;
      g.tone(494);
      g.say('رجع الأزرق. افتح النوافذ بهذا الترتيب حتى يعود الأحمر\nالشمس، العين، الساعة');
      let cursor=0;
      const order=[1,2,0];
      g.actions(...['الساعة','الشمس','العين'].map((name,index)=>[name,()=>{
        if(index!==order[cursor]){
          cursor=0;
          g.say('ابدأ من جديد · الشمس، العين، الساعة');
          return;
        }
        g.tone(392+cursor*100);
        if(++cursor<3)return g.say('باقي '+order.slice(cursor).map(i=>['الساعة','الشمس','العين'][i]).join('، ثم '));
        layer.style.filter='none';
        caption(g,'كل النوافذ مضيئة');
        g.win('عادت الألوان إلى نوافذ المدينة.');
      }]));
    };
  });
}
function finale(g){
  const earned=[...g.wins.keys()].filter(n=>n!==100);
  const canvas=scene(g,'echo-last-seat');
  if(earned.length<3){
    caption(g,'اجمع ثلاث قطع');
    g.say('باقي '+(3-earned.length)+' من ألعاب الصالة. جرّب هذه الألعاب ثم ارجع للعبة ١٠٠.');
    [91,92,94,95,96].filter(id=>!g.wins.has(id)).slice(0,3-earned.length).forEach(id=>{
      const link=make(g.controls,'a','primary');
      link.href='#'+id;
      link.textContent=games[id-1].title;
    });
    return;
  }
  const relics=[];
  function menu(){
    g.actions();
    g.stage.querySelectorAll('.spot').forEach(b=>b.remove());
    for(const [index,id] of relics.entries()){
      const b=spot(g,21+index*29,index===1?22:75,games[id-1].title,symbols[games[id-1].group],()=>{
        relics.splice(index,1);menu();
      });
      b.style.color=metals[games[id-1].group];
      b.title=games[id-1].title;
      make(b,'small','',String(id));
    }
    if(relics.length===3){
      g.say('من اليسار لليمين · '+relics.map(n=>games[n-1].title).join('، ')+'\nاضغط على قطعة لاستبدالها.');
      g.actions(['اعرض النهاية',screen],['اعكس الترتيب',()=>{relics.reverse();menu();}]);
      return;
    }
    g.say('اختر ثلاث قطع لخشبة المسرح. اضغط على القطعة لإزالتها · '+relics.length+' من 3');
    const list=make(g.controls,'select','world-relic');
    list.setAttribute('aria-label','قطعة من لعبة مكتملة');
    for(const id of earned)if(!relics.includes(id))list.add(new Option(id+' · '+games[id-1].title,id));
    const add=make(g.controls,'button','','ضع القطعة');
    add.onclick=()=>{relics.push(+list.value);g.tone(300+relics.length*90);menu();};
  }
  function screen(){
    const [a,b,c]=relics;
    // Three pairs of endings. Reversing any arrangement also reverses the reveal.
    const kind=(a+b+c)%3;
    const last=a>c;
    const variants=[['انطفاء الأنوار','ليلة العرض'],['صدى المرسى','عودة السفينة'],['أول النجوم','سماء أخرى']];
    canvas.style.backgroundImage=photo([['curtain-closed','curtain-party'],['tide-harbor','echo-two'],['dome-sky','seven-windows']][kind][+last]);
    for(const b of g.stage.querySelectorAll('button'))b.style.opacity=.75;
    const mark=make(g.stage,'div','finish','RAVEN');
    mark.style.setProperty('--glow',metals[games[b-1].group]);
    mark.style.setProperty('--rise',last?'90%':'-90%');
    g.win('ختامك «'+variants[kind][+last]+'». غيّر ترتيب القطع لمشاهدة ختام مختلف.',kind*2+Number(last)+1);
  }
  menu();
}

export default function play(g){
  g.stage.classList.add('world');
  [guide,gallery,ink,memories,statue,wings,take,cover,colour,finale][g.id-91](g);
}

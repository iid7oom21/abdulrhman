// Small, deterministic rooms. Coordinates are kept in the drawing's axes in both locales.
const moon = '#a6dfff', gold = '#e2ba82', ink = '#0a1726', mist = '#52728d', red = '#ff9587', mint = '#8ce4c2'
const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi))
const range = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('')
const rect = (x,y,w,h,fill=ink,stroke='none',r=6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`
const line = (x,y,a,b,c=mist,w=3) =>
  `<path d="M${x} ${y}L${a} ${b}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
const dot = (x,y,r=12,fill=moon,stroke='none') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`
const label = (x,y,text,c=moon,s=27) =>
  `<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-weight="600" font-size="${s}" dominant-baseline="middle">${text}</text>`
const jewel = (x,y,c=moon,r=14) => dot(x,y,r*1.65,c+'29') + dot(x,y,r,c) + dot(x-r*.2,y-r*.3,r*.3,'#ffffffad')
const portal = (x,y,c=gold) => rect(x-17,y-22,34,44,c+'30',c,10)+line(x-6,y,x+6,y,c)+line(x+2,y-5,x+7,y,c)+line(x+2,y+5,x+7,y,c)
const angle = a => a * Math.PI / 180

function board(g,h=460) {
  g.stage.innerHTML = `<svg dir="ltr" viewBox="0 0 720 ${h}" style="width:100%;display:block;user-select:none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="room-glow" cy="38%" r="70%"><stop stop-color="#19344a"/><stop offset="1" stop-color="#050c17"/></radialGradient>
      <pattern id="room-dust" width="72" height="72" patternUnits="userSpaceOnUse">${dot(1,1,1.6,'#aacff838')}${dot(31,50,1,'#aacff81f')}</pattern>
    </defs>
    ${rect(0,0,720,h,'url(#room-glow)')}${rect(0,0,720,h,'url(#room-dust)')}
    <g></g>
  </svg>`
  const svg = g.stage.firstElementChild, view = svg.querySelector('g')
  return {
    draw(markup) { view.innerHTML = markup },
    touch(fn, drag=false) {
      const send = e => {
        const p = new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
        fn(p.x,p.y,e.type)
      }
      svg.style.cursor='pointer'
      if (!drag) return g.on(svg,'click',send)
      svg.style.touchAction='none'
      g.on(svg,'pointerdown',e=>{svg.setPointerCapture(e.pointerId);send(e)})
      for(const name of ['pointermove','pointerup','pointercancel']) {
        g.on(svg,name,e=>{if(svg.hasPointerCapture(e.pointerId)) send(e)})
      }
    }
  }
}

function gravity(g) {
  const room=board(g,500), maze=['########','#..#..##','##.....#','#....###','####..##','#......#','##..#..#','########']
  let x=1, y=1, turns=0, busy=false
  const map=range(8,j=>range(8,i=>rect(i*58+1,j*58+1,56,56,maze[j][i]==='#'?'#233f55':'#061320',maze[j][i]==='#'?mist:'none')))
  function draw() {
    room.draw(`<g transform="translate(360 250) rotate(${turns*90}) translate(-232 -232)">${map}${portal(377,377)}${jewel(x*58+29,y*58+29)}</g>`)
  }
  function rotate(n) {
    if (busy) return
    busy=true
    turns+=n
    const [dx,dy]=[[0,1],[1,0],[0,-1],[-1,0]][(turns%4+4)%4]
    draw()
    const tile=g.stage.querySelector('svg > g')
    const animate=!document.documentElement.hasAttribute('data-quiet')&&!matchMedia('(prefers-reduced-motion: reduce)').matches
    if(animate){
      tile.style.transformOrigin='360px 250px'
      tile.animate([{transform:'rotate('+(-90*n)+'deg)'},{transform:'rotate(0deg)'}],{duration:180,easing:'ease-out'})
    }
    const fall=()=>{
      if(maze[y+dy][x+dx]==='#') { busy=false; return }
      x+=dx; y+=dy; draw();g.tone(240+y*35,.06)
      if (x===6 && y===6) return g.win('وصلت الكرة إلى الباب الذهبي.')
      g.after(fall,90)
    }
    g.after(fall,animate?180:0)
  }
  g.actions(['↷ مع الساعة',()=>rotate(1)],['↶ عكسها',()=>rotate(-1)])
  g.say('أدر الغرفة لتسقط الكرة نحو الباب الذهبي.')
  draw()
}

function shadows(g) {
  const room=board(g)
  let light=4, x=0
  const X=i=>72+i*72
  const shaded=i=>i===3||[2,4,6].some(p=>Math.abs(i-(2*p-light))<=1)
  function draw(){
    let s=line(X(2),56,X(6),56)+jewel(X(light),56,gold,22)
    for(const p of [2,4,6]){
      const a=X(p), b=X(2*p-light)
      s+=`<path d="M${X(light)} 56 L${a-50} 206 L${a+50} 206Z" fill="#ffe5ab26"/>
      <path d="M${a-50} 206 L${b-128} 416 H${b+128} L${a+50} 206Z" fill="#020710"/>`
      s+=rect(a-50,199,100,16,mist,moon)
    }
    room.draw(s+range(9,i=>i===0||i===8||shaded(i)?rect(X(i)-33,356,66,22,'#253f56',i===8?gold:i===3?mint:moon):line(X(i)-25,377,X(i)+25,377,'#b2766570'))+portal(X(8),331)+jewel(X(x),331))
    g.say('ثبّت الظل تحت الكرة وأمامها ثم تقدّم. الأخضر منصّة ثابتة.')
  }
  function move(l,d){
    const old=light
    light=clamp(light+l,2,6)
    if (x+d!==0 && x+d!==8 && !shaded(x+d)) {
      light=old
      return g.say('الأرض مختفية هنا. وجّه الظل أولًا.')
    }
    x+=d; draw()
    if(x===8) g.win('عبرت الفراغ على ظلال الأجسام.')
  }
  g.actions(['الضوء ←',()=>move(-1,0)],['خطوة →',()=>move(0,1)],['الضوء →',()=>move(1,0)])
  draw()
}

function doorway(g) {
  const room=board(g)
  let yaw=-2,pitch=1
  function change(dx,dy) {
    yaw=clamp(yaw+dx,-4,4);pitch=clamp(pitch+dy,-3,3)
    const a=yaw-2,b=pitch+2, fits=!a&&!b
    const door=[[-104,0,20,310,1],[84,0,20,310,-1],[-84,0,168,20,.35],[-84,290,168,20,-.65],[48,147,12,36,-.85]]
    let s=range(11,i=>line(360+a*12,215+b*12,(i-5)*150+360,460,'#42627c55',2))
    if(fits) s+=rect(275,90,170,300,'#ffcc6740',gold)
    room.draw(s+door.map(([x,y,w,h,d])=>rect(360+x+d*a*27,80+y+d*b*14,w,h, fits?gold:'#5a839e',fits?gold:moon,3)).join('')+dot(360,235,4,gold))
    g.say(fits?'تطابقت الحواف. ادخل الآن.':'غيّر زاوية الكاميرا حتى يتصل الإطار من الجهات الأربع.')
    g.actions(['يسار',()=>change(-1,0)],['يمين',()=>change(1,0)],['أعلى',()=>change(0,-1)],['أسفل',()=>change(0,1)],['اعبر',()=>g.win('صار الباب حقيقيًا.'),!fits])
  }
  change(0,0)
}

function drawer(g){
  const room=board(g)
  let open=false
  const pieces=[0,1,0]
  function draw(){
    if(!open){
      room.draw(rect(55,82,610,298,'#503c36',gold)+rect(76,99,568,260,'#231f24',mist)+rect(278,196,164,48,'#61452d',gold)+label(360,303,'درج المكتب',gold))
      g.say('اضغط المقبض لتكشف ما تحت الأوراق.')
      g.actions(['افتح الدرج',()=>{open=true;draw()}]);return
    }
    let s=rect(18,20,684,410,'#302627',gold)+rect(36,38,648,375,ink,mist)
    for(let i=0;i<8;i++) for(let j=0;j<4;j++){
      const x=55+i*78,y=48+j*88
      s+=rect(x,y,58,70,'#1d3546','#345468')+range(3,k=>line(x+12,y+16+k*16,x+44,y+16+k*16,mist,6))
    }
    s+=line(53,230,667,230,ink,54)
    pieces.forEach((up,i)=>{
      const x=181+i*180,y=up?120:230
      s+=rect(x-64,y-34,128,68,['#a47041','#6e4056','#52728d'][i],gold)+label(x,y,['قلم','ممحاة','كتاب'][i],'white')
    })
    room.draw(s+jewel(70,230)+portal(650,230))
    const shift=i=>{pieces[i]^=1; if(i!==1)pieces[1]^=1; draw()}
    g.say('أخلِ الشارع. القلم والكتاب يدفعان الممحاة عند تحريكهما.')
    g.actions(...['حرّك القلم','حرّك الممحاة','حرّك الكتاب'].map((l,i)=>[l,()=>shift(i)]),['اعبر الشارع',()=>g.win('وصلت إلى طرف المدينة.'),pieces.includes(0)])
  }
  room.touch((x,y)=>{if(!open&&x>270&&x<450&&y>185&&y<255){open=true;draw()}})
  draw()
}

function elevator(g){
  const room=board(g)
  const glyphs=['◆','✦','●','▲'], order=[2,0,3,1]
  let level=0
  function draw(){
    const symbol=order[level], row=(level+1)%3, col=(level+2)%3
    let s=rect(122,28,476,400,'#0b1523',mist)+rect(158,62,195,340,'#253948',mist)+rect(367,62,195,340,'#253948',mist)
    for(let i=0;i<9;i++){
      const x=202+i%3*59, y=145+Math.floor(i/3)*72
      s+=label(x,y,glyphs[(i+level)%4],moon,42)+label(720-x,y,glyphs[(i===row*3+col?symbol:(i+level))%4],i===row*3+col?gold:moon,42)
    }
    room.draw(s+range(4,i=>dot(282+52*i,92,8,i<level?gold:mist)))
    g.say('راقب النقوش المتقابلة. اضغط طابق النقش الذي تغيّر لونه على اليمين.')
    g.actions(...glyphs.map((v,i)=>[v,()=>{
      if (i!==symbol) {level=0;draw();g.say('عدت للبداية. راقب اللون الذهبي.');return}
      g.tone(260+level*90)
      if(++level===4)g.win('انفتح باب المصعد على السطح.');else draw()
    }]))
  }
  draw()
}

function breathe(g){
  const room=board(g), X=i=>90+180*i
  let t=0,x=0, gap=0,last=-1
  function draw(){
    let s=''
    for(let i=0;i<3;i++){
      const w=45+42*Math.sin(t*2.4-i*2.6)
      if(i===x)gap=w
      const c=w>=60?mint:mist
      s+=rect(X(i)+54,0,72,230-w,'#162f45',c)+rect(X(i)+54,230+w,72,230-w,'#162f45',c)
    }
    room.draw(s+jewel(X(x),230,moon,32)+portal(X(3),230))
  }
  g.frame((_,dt)=>{t+=dt;if(t-last>.033){draw();last=t}})
  g.actions(['اعبر الممر',()=>{
    if(gap<60){x=0;g.say('ضاق الممر. ابدأ من جديد عندما يضيء بالأخضر.');return}
    x++;draw();g.tone(220+x*90);if(x===3)g.win('تنفّست الغرفة وعبرت كل الممرات.')
  }])
  g.say('انتظر اتساع كل ممر. الإطار الأخضر يعني أن العبور آمن.')
  draw()
}

function inkBridge(g){
  const room=board(g)
  let level=0, path=[], used=0, drawing=false
  const start=()=>[140,level?318:229], end=()=>[580,level?135:229]
  const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
  const budget=()=>level?568:520
  function render(){
    const [a,b]=start(),[c,d]=end()
    room.draw(rect(0,b,154,460-b,'#29485c',mist)+rect(566,d,154,460-d,'#29485c',mist)+
      dot(a,b,30,'#79dfff38',moon)+dot(c,d,30,'#eec38733',gold)+portal(c+70,d-23)+
      (level?rect(300,171,90,104,'#653741',red,18):'')+
      `<polyline points="${path.join(' ')}" stroke="${mint}" stroke-width="9" stroke-linejoin="round" fill="none"/>`+
      line(70,43,650,43,ink,12)+line(70,43,70+(1-used/budget())*580,43,moon,10))
  }
  const inside=(x,y)=>level&&x>=300&&x<=390&&y>=171&&y<=275
  function reset(){path=[];used=0;drawing=false;render();g.say('ارسم من الدائرة الزرقاء إلى الذهبية قبل نفاد الحبر.'+(level?' تجنّب الصندوق الأحمر.':''))}
  room.touch((x,y,type)=>{
    if(type==='pointerdown'){
      if(distance([x,y],start())>50)return
      path=[start()];drawing=true;used=0;render();return
    }
    if(!drawing)return
    const prev=path.at(-1),d=distance(prev,[x,y])
    if(used+d>budget()){drawing=false;g.say('نفد الحبر. ارسم من البداية مرة أخرى.');return}
    for(let i=0;i<=d;i+=3) {
      const a=i/(d||1)
      if(inside(prev[0]+a*(x-prev[0]),prev[1]+a*(y-prev[1]))){drawing=false;g.say('اصطدمت بالعائق. أعد رسم الجسر.');return}
    }
    used+=d; path.push([x,y]);render()
    if(distance([x,y],end())<32) {
      drawing=false
      if(level===1)g.win('أكملت الجسرين بالحبر المتاح.')
      else {level++;g.tone(600);reset()}
    } else if(type==='pointerup'||type==='pointercancel')drawing=false
  },true)
  g.actions(['امسح الخط',reset]);reset()
}


function erase(g){
  const room=board(g), items=['◆','✦','●'],colors=[moon,mint,gold]
  let at=0, cleared=new Set()
  function draw(){
    let s=''
    for(let i=0;i<2;i++){
      const y=125+i*210, block=i===0?0:2, bridge=i===0?1:1
      s+=rect(25,y-97,670,182,at===i?'#12314b':ink,i===at?moon:mist)
      s+=rect(40,y+25,335,35,mist)+rect(495,y+25,185,35,mist)+portal(630,y)
      if(!cleared.has(block))s+=rect(195,y-80,60,105,ink,colors[block])+label(225,y-24,items[block],colors[block],35)
      if(!cleared.has(bridge))s+=rect(375,y+25,120,35,ink,colors[bridge])+label(435,y+43,items[bridge],colors[bridge],32)
      if(at===i)s+=jewel(102,y)
    }
    room.draw(s)
    g.say('امسح الحواجز في الغرفتين واترك الجسرين. مسح الرمز يشمل كل نسخة منه.')
    g.actions(...items.map((v,i)=>['امسح '+v,()=>{cleared.add(i); draw()},cleared.has(i)]),['اعبر',()=>{
      if(cleared.has(1)){cleared.clear();at=0;draw();g.say('اختفى الجسر. حاول من البداية.');return}
      if(!cleared.has(at?2:0))return g.say('الحاجز لا يزال قائمًا.')
      if(at)g.win('نزعت العوائق وأبقيت الجسر.');else {at++;draw()}
    }])
  }
  room.touch((x,y)=>{
    const floor=y<220?0:1, center=125+floor*210
    let index=-1
    if(Math.abs(x-225)<45&&Math.abs(y-center+25)<62) index=floor?2:0
    if(Math.abs(x-435)<75&&Math.abs(y-center-43)<37) index=1
    if(index!==-1){cleared.add(index);draw()}
  })
  draw()
}

function sizeShift(g){
  const room=board(g)
  let x=0,size=1,left=3
  function draw(){
    const r=[10,23,45][size]
    let s=rect(0,300,720,65,'#294557',mist)
    for(const j of [1,5])s+=rect(65+j*98-24,0,48,272,'#35546a',mist)
    if(x<3)s+=rect(320,211,85,89,'#694731',gold)+label(362,257,'80',gold)
    room.draw(s+portal(651,274)+jewel(65+x*98,300-r,r===45?gold:moon,r)+range(3,i=>dot(312+i*48,412,11,i<left?moon:mist)))
    g.say('اعبر الشقّين وادفع الصندوق. التحوّلات المتبقية '+left)
    g.actions(...['صغير','متوسط','كبير'].map((v,i)=>[v,()=>{if(left&&i!==size){size=i;left--;draw()}},!left||size===i||((x===1||x===5)&&i!==0)]),
      ['تقدّم',()=>{
        if((x===0||x===4)&&size!==0)return g.say('الشق ضيّق. اختر أصغر حجم.')
        if(x===2&&size!==2)return g.say('الصندوق ثقيل. تحتاج للحجم الكبير.')
        x++;draw();if(x===6)g.win('عبرت بالتحوّلات الثلاثة.')
      }])
  }
  draw()
}

const dirButtons=step=>[['↑',()=>step(0,-1)],['→',()=>step(1,0)],['↓',()=>step(0,1)],['←',()=>step(-1,0)]]
function mirror(g){
  const room=board(g)
  const map=['.....','.###.','....#','###..','.....']
  let x=0,y=4,door=false
  function draw(){
    let s=line(360,25,360,425,moon)
    for(const d of [0,1]){
      const X=i=>d?660-i*65:60+i*65,Y=j=>100+j*66
      s+=label(X(2),40,d?'المرآة':'الغرفة',d?moon:gold)
      s+=range(5,j=>range(5,i=>rect(X(i)-30,Y(j)-30,60,60,(d?map[j][i]==='#':i===2&&!door)?'#4e6572':'#081624',mist)))
      s+=d?dot(X(4),Y(0),18,door?mint:gold)+jewel(X(x),Y(y)):portal(X(4),Y(2))+jewel(X(0),Y(2),gold)
    }
    room.draw(s)
    g.say(door?'انفتح الممر الحقيقي. اعبر الآن.':'حرّك صورتك في المرآة إلى المفتاح الذهبي لتفتح الممر.')
    g.actions(...dirButtons((dx,dy)=>{if(map[y+dy]?.[x-dx]!=='.')return;x-=dx;y+=dy;if(x===4&&y===0)door=true;draw()}),['اعبر',()=>g.win('فتحت طريقًا عبر المرآة.'),!door])
  }
  draw()
}

function yesterday(g){
  const room=board(g)
  let x=0, tape=[], replay=false, t=0
  function draw(){
    let s=''
    const copy=t<0?0:tape[t]
    for(let i=0;i<2;i++){
      const y=135+i*185
      s+=range(7,k=>rect(54+89*k,y,80,25,k===(i?4:2)?gold:mist))
      s+=label(360,y-82,i?'المحاولة الحالية':'التسجيل',i?moon:gold)
      if(!i||replay)s+=jewel(94+(i||!replay?x:copy)*89,y-24,i?moon:gold)
    }
    room.draw(s+range(6,k=>dot(245+46*k,403,8,k<(replay?t:tape.length)?gold:mist)))
    g.say(replay?'صل إلى اللوح السفلي عند وقوف النسخة فوق اللوح العلوي.':'سجّل ست حركات. اجعل النسخة تقف على اللوح الذهبي أثناء عبورك.')
    function step(n){
      x=clamp(x+n,0,6)
      if(!replay){tape.push(x);if(tape.length===6){replay=true;x=0;t=-1}}
      else {
        t++
        if(x===4&&tape[t]===2){draw();return g.win('اشتغل اللوحان في الخطوة نفسها.')}
        if(t===5){t=-1;x=0;draw();return g.say('فات التزامن. حاول مرة أخرى أو أعد التسجيل.')}
      }
      draw()
    }
    g.actions(['→',()=>step(1)],['ثبات',()=>step(0)],['←',()=>step(-1)],['تسجيل جديد',()=>{tape=[];x=t=0;replay=false;draw()}])
  }
  draw()
}

function forecast(g){
  const room=board(g)
  let power=3, arc=1, moving=false
  const point=t=>[65+(power*11+2)*t,350-arc*2.7*t*(10-t)]
  const blocked=(x,y)=>x>=286&&x<=384&&y>192
  function draw(time=0){
    let s=line(0,370,720,370)+rect(300,206,70,164,'#653741',red)+rect(610,362,50,12,mint)
    if(!moving){
      let hit
      for(let i=0;i<=100;i++){
        const p=point(i/10)
        if(blocked(...p)){hit=p;break}
        if(i%5===0)s+=dot(...p,5,'#b5dcffbb')
      }
      s+=dot(...(hit||point(10)),17,'none',hit?red:gold)+label(360,45,hit?'اصطدام قبل الوصول':'بعد ١٠ ثوانٍ',hit?red:gold)
    }
    room.draw(s+jewel(...point(time))+label(360,415,'قوة '+power+'   •   ارتفاع '+arc))
  }
  function launch(){
    moving=true; g.actions()
    let t=0
    function tick(){
      const [x,y]=point(t)
      draw(t)
      if(blocked(x,y)||t>=10){
        if(Math.abs(x-635)<=25)return g.win('وصلت إلى المنصة كما توقعت.')
        moving=false;controls();g.say('لم تصل الكرة. غيّر قوة الرمية أو ارتفاعها.');return
      }
      t=Math.min(10,t+.1);g.after(tick,100)
    }
    tick()
  }
  function controls(){
    g.actions(['قوة −',()=>{power=clamp(power-1,1,5);draw()}],['قوة +',()=>{power=clamp(power+1,1,5);draw()}],['ارتفاع −',()=>{arc=clamp(arc-1,1,4);draw()}],['ارتفاع +',()=>{arc=clamp(arc+1,1,4);draw()}],['نفّذ',launch])
    draw()
  }
  g.say('المسار المنقّط يتنبأ بمكان الكرة. تجاوز الجدار واهبط على اللون الأخضر.')
  controls()
}

function clockPath(g){
  const room=board(g)
  let x=0,t=0
  const gates={2:0,4:1,6:2}
  function draw(){
    const X=i=>65+i*84
    let s=range(8,i=>rect(X(i)-39,310,78,30,mist))
    for(const [i,v] of Object.entries(gates)){
      s+=rect(X(i)-28,120,56,(t%3===v?55:190),ink,t%3===v?mint:red)+label(X(i),149,v+1)
    }
    room.draw(s+portal(X(7),284)+jewel(X(x),287)+range(3,i=>dot(281+i*79,58,28,t%3===i?gold:ink,mist)+label(281+i*79,58,i+1,t%3===i?ink:moon)))
    g.say('كل خطوة تحرّك الساعة خانة. يجب أن يطابق وقت الوصول رقم البوابة.')
  }
  function step(n){
    const next=x+n
    if(next<0)return
    if(gates[next]!==undefined&&gates[next]!==((t+1)%3))return g.say('ستُغلق البوابة. خذ خطوة مكانك قبلها.')
    x=next;t++;draw();if(x===7)g.win('ضبطت الخطوات على إيقاع الساعة.')
  }
  g.actions(['تقدّم →',()=>step(1)],['خطوة مكانك',()=>step(0)],['← تراجع',()=>step(-1)]);draw()
}

function rewind(g){
  const room=board(g)
  let pos=0, t=0,clock=[0,0], last=0
  function draw(){
    let s=line(10,365,710,365,'#132c42',25)
    const items=['الجسر','الصندوق']
    for(let i=0;i<2;i++){
      const x=196+290*i,y=226+Math.min(clock[i],5)*26
      s+=label(x+22,110,items[i],gold)+rect(x-50,y,144,32,i?mist:'#845e43',clock[i]<1.4?mint:red)
    }
    room.draw(s+range(3,i=>rect(16+i*290,226,130,75,'#34485a',mist))+portal(676,200)+jewel(70+pos*290,202)+label(360,409,'الوقت '+Math.ceil(20-t),t<5?red:moon))
  }
  function reset(){pos=0; t=0;clock=[3,3];draw();g.say('أرجع الجسم القريب ثم اعبر قبل أن يغرق. العالم يستمر لعشرين ثانية.')}
  g.frame((_,dt)=>{t+=dt;clock=clock.map(v=>v+dt);if(t>20){reset();last=0}if(t-last>.05){draw();last=t}})
  g.actions(...['أرجع الجسر','أرجع الصندوق'].map((l,i)=>[l,()=>{clock[i]=0;draw();g.tone(440)}]),['اعبر',()=>{
    if(clock[pos]>=1.4)return g.say('المعبر مغمور. أعده إلى السطح.')
    pos++;draw();if(pos===2)g.win('عبرت دون إيقاف العالم.')
  }]);reset()
}

function twoCities(g){
  const room=board(g)
  let future=false,x=0,seed=-1,cut=false
  const X=[90,185,281,375,510,630]
  function draw(){
    let s=range(10,i=>rect(i*80-40,100+(i*29%83),70,260,'#132b40',mist))
    s+=rect(0,311,410,160,'#254739')+rect(580,311,140,160,'#254739')+rect(410,339,170,121,'#183653')
    for(let i=0;i<4;i++)s+=dot(X[i],310,9,gold)
    if(seed!==-1){
      const v=X[seed]
      if(future&&cut)s+=line(v,303,v+210,303,'#c18a54',18)
      else s+=line(v,310,v,future?102:280,'#c18a54',16)+dot(v,future?102:280,future?53:16,mint)
    }
    room.draw(s+portal(650,284)+jewel(X[x],278)+label(360,47,future?'المدينة بعد عشرين عامًا':'المدينة القديمة',gold))
    g.say('ازرع على الضفة، ثم أسقط الشجرة في المستقبل ومدّ الجذع حتى الضفة المقابلة.')
    g.actions(['←',()=>{x=Math.max(x-1,0);draw()}],['→',()=>{
      if(x===3&&(!future||!cut||X[seed]+210<580))return g.say('لا يصل الجذع إلى الضفة الثانية.')
      x++; draw();if(x===5)g.win('أثمرت خطوتك قبل عشرين عامًا.')
    }],[future?'أسقط الشجرة':'ازرع',()=>{if(future)cut=true;else {seed=x;cut=false}draw()},future&&seed!==x||x>=4],[future?'إلى الماضي':'إلى المستقبل',()=>{future=!future;draw()},x>=4])
  }
  draw()
}


function loopDay(g){
  const room=board(g)
  let day=1,minute=0,step=0
  const safe=[2,0,2,1]
  function draw(){
    room.draw(label(360,50,'اليوم '+day+'     •     الدقائق المتبقية '+(10-day-minute),gold)+
      range(3,i=>rect(80+i*200,105,160,226,'#1d3247',mist)+rect(95+i*200,122,130,208,ink,moon)+dot(119+i*200,253,7,gold)+label(160+i*200,175,['▲','◆','✦'][i],moon,54))+
      range(4,i=>dot(249+i*74,393,17,i<step?mint:mist)))
  }
  const pick=n=>{
    minute++
    if(n===safe[step])step++
    else {
      const expected=['▲','◆','✦'][safe[step]]
      g.say('انتهى اليوم عند الباب '+(step+1)+'، وظهر عليه '+expected+' للحظة. تذكّر الطريق وجرّب من جديد.')
      day++;minute=step=0
      if(day>6){day=1;g.say('لم يبقَ وقت كافٍ. بدأت دورة أيام جديدة بنفس الطريق.')}
    }
    draw()
    if(step===4)g.win('خرجت قبل أن يقصر اليوم أكثر.')
  }
  g.say('اختر بابًا لكل دقيقة. عند الخطأ احفظ علامة الباب الآمن ليومك التالي.')
  g.actions(...['▲','◆','✦'].map((v,i)=>[v,()=>pick(i)]));draw()
}

function timeMarket(g){
  const room=board(g)
  const gear=['مصباح','مثقاب','حبل'],price=[4,5,3],slow=[5,9,7],fast=[2,2,2]
  let pocket=new Set(),pos=0,total=20
  function draw(){
    const cost=slow.map((n,i)=>pocket.has(i)?fast[i]:n)
    const s=range(3,i=>rect(44+i*216,128,198,200,ink,pocket.has(i)?mint:mist)+label(143+i*216,178,gear[i])+label(143+i*216,232,'ثمنه '+price[i],gold)+label(143+i*216,285,'عبور '+cost[i],mint))
    room.draw(s+label(360,67,'رصيد الزمن '+total,gold,36)+line(44,399,680,399)+portal(680,399)+jewel(44+pos*212,399))
    g.say('أوقات العبور بلا أدوات ٥، ٩، ٧. اختر أدوات قبل الانطلاق. لا يُردّ الوقت بعد أول معبر.')
    g.actions(...gear.map((v,i)=>[(pocket.has(i)?'بع ':'اشترِ ')+v,()=>{
      if(pocket.has(i)){pocket.delete(i);total+=price[i]}else {pocket.add(i);total-=price[i]}
      draw()
    },pos>0]),['اعبر',()=>{
      if(total<cost[pos])return g.say('الوقت غير كافٍ. أعد المحاولة بتجهيزات أخرى.')
      total-=cost[pos];pos++;draw()
      if(pos===3)g.win('خرجت وفي رصيدك '+total+' من الزمن.')
    },pos>=3])
  }
  draw()
}

function letter(g){
  const room=board(g)
  let chapter=0, text=''
  const key=()=>['جسر','قارب','حبل'].find(k=>text.includes(k))
  function compose(){
    room.draw(rect(95,75,530,278,'#433832',gold)+line(95,75,360,240,gold)+line(625,75,360,240,gold)+dot(360,231,35,'#813936',gold)+label(360,395,'غدًا ستجد نهرًا بلا رصيف'))
    const input=document.createElement('input')
    input.setAttribute('aria-label','رسالتك للغد'); input.placeholder='أكتب لنفسي…'; input.maxLength=42
    input.style.cssText='display:block;width:90%;margin:0 auto 1rem;padding:.6rem .9rem;border-radius:.6rem;font:inherit;background:#10243a;color:white;border:1px solid #65839d'
    g.stage.append(input)
    g.say('أرسل رسالة فيها أداة واحدة لرفيقك. اكتب اسمها أو اخترها من الأزرار.')
    g.actions(...['قارب','جسر','حبل'].map(v=>[v,()=>{input.value='خذ معك '+v}]),['أرسل إلى الغد',()=>{
      text=input.value.trim()
      if(!key())return g.say('اذكر جسر أو حبل أو قارب في الرسالة.')
      chapter=1;input.remove();draw()
    }])
  }
  function draw(){
    const river=chapter===1
    room.draw(rect(18,180,175,220,'#405248')+rect(530,180,175,220,'#405248')+
      (river?rect(193,194,337,206,'#18476c')+range(6,i=>line(229,210+i*35,491,210+i*35,'#4d96bd',3)):line(550,42,550,190,gold,13))+
      jewel(118,157)+portal(618,153)+label(300,70,river?'نهر سريع':'وادي عميق'))
    g.say('وصلت رسالتك «'+text+'». '+(river?'التيار يسحب القوارب.':'هناك عمود على الضفة ولا ماء في الوادي.'))
    g.actions(['استخدم ال'+key(),()=>{
      if(key()==='جسر'||(!river&&key()==='حبل')){
        if(!river)return g.win('عبرت الوادي برسالة الأمس.')
        chapter++;draw()
      }else g.say('تعذّر العبور. غيّر رسالة الأمس لتصل أداة أخرى.')
    }],['غيّر الرسالة',compose])
  }
  compose()
}

function clocks(g){
  const room=board(g)
  let t=0, target=8,round=0
  const hands=[10,8,4,2]
  function draw(){
    const now=target+Math.min(1,t/2)
    const x=60+600*(now-6)/12, y=211-142*Math.sin((now-6)*Math.PI/12)
    let s=jewel(x,y,gold,23)+line(60,224,660,224)+rect(353,119,14,107,moon)+line(360,227,clamp(360+(360-x)*.84,21,695),262,'#010913',11)
    s+=range(7,i=>dot(60+100*i,224,5,moon)+label(60+100*i,i===3?95:198,i*2+6,moon,23))
    s+=range(4,i=>{
      const hour=hands[i], a=angle((hour+Math.min(1,t/2))*30), b=angle(Math.min(1,t/2)*360),cx=108+i*168
      return dot(cx,363,63,ink,moon)+line(cx,363,cx+Math.sin(a)*32,363-Math.cos(a)*32,gold,8)+line(cx,363,cx+Math.sin(b)*47,363-Math.cos(b)*47,moon)
    })
    room.draw(s)
  }
  function pick(i){
    if((hands[i]-target)%12!==0)return g.say('هذه الساعة تخالف موضع الشمس. شاهد دورة أخرى.')
    if(++round===2)return g.win('ميّزت الساعتين من حركة الشمس.')
    t=0;target=16;g.say('تغيّر الظل. أيّ ساعة تواكب الشمس الآن؟')
  }
  room.touch((x,y)=>{if(y>302&&x>=24&&x<696)pick(Math.floor((x-24)/168))})
  g.frame((_,dt)=>{t=(t+dt)%3;draw()})
  g.actions(...hands.map((v,i)=>[v+' ← '+(v+1),()=>pick(i)]))
  g.say('أفق النهار من ٦ إلى ١٨. المس الساعة التي تواكب رحلة الشمس فوق التدريج.')
  draw()
}

function aftermath(g){
  const room=board(g)
  let scene=3,spill=true,signal=false
  const names=['غرفة التحكّم','بوّابة السد','صافرة الميناء','المدينة']
  function draw(){
    const flood=spill&&scene>=2
    let s=range(9,i=>rect(290+46*i,120+(i*27%90),39,219-(i*27%90),'#1e3445',mist)+dot(310+46*i,241,7,signal?gold:ink))
    s+=rect(0,182,197,171,'#285e83')+rect(187,94,51,spill?100:265,'#708597',moon)
    if(flood)s+=rect(215,227,510,126,'#2b84a7db')
    s+=label(360,49,names[scene],gold)+range(4,i=>dot(260+i*66,405,11,i===scene?gold:mist))
    room.draw(s)
    g.say(['أغلق قناة الفيضان قبل وصول الموجة.','البوابة '+(spill?'مفتوحة':'مغلقة')+'. أرسل إشارة تحذير إلى الميناء.','صافرة الإنذار '+(signal?'تعمل':'صامتة')+'.',flood?'غمرت المياه المدينة. ارجع عبر المشاهد لإصلاح سلسلة الأحداث.':'جفّت الشوارع. فعّل التنبيه أيضًا.'][scene])
    const a=[]
    if(scene>0)a.push(['مشهد سابق',()=>{scene--;draw()}])
    if(scene===0)a.push([spill?'أغلق البوابة':'افتح البوابة',()=>{spill=!spill;draw()}])
    if(scene===1)a.push(['فعّل الإنذار',()=>{signal=true;g.tone(420);draw()}])
    if(scene<3)a.push(['مشهد تالٍ',()=>{scene++;draw();if(scene===3&&!spill&&signal)g.win('تغيّرت النهاية وبقيت المدينة آمنة.')}])
    g.actions(...a)
  }
  draw()
}

function car(x,y,c=moon){
  return rect(x-29,y-18,58,36,c,ink,9)+rect(x-9,y-15,21,30,ink,'none',4)+line(x+24,y-10,x+24,y+10,'white',4)
}
function parking(g){
  const room=board(g,510)
  const cells=[1,2,3,4,5,6,0,7,8]
  function draw(){
    let s=''
    cells.forEach((value,i)=>{
      const x=128+i%3*155,y=20+Math.floor(i/3)*155
      if(!value)return
      s+=rect(x,y,149,149,'#234259',mist)
      if(value===4||value===5||value===6)s+=rect(x,y+38,149,72,ink)+line(x+8,y+74,x+140,y+74,gold)
      else s+=rect(x+36,y,72,149,ink)+line(x+72,y+12,x+72,y+137,mist)
      s+=label(x+19,y+23,value,moon,20)
      if(value===4)s+=car(x+72,y+72,gold)
    })
    room.draw(s+portal(638,249))
    g.say('حرّك بلاطة مجاورة للفراغ. صِل السيارة بالباب على شريط أفقي متصل.')
  }
  const move=i=>{
    const j=cells.indexOf(0)
    if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))!==1)return
    cells[j]=cells[i];cells[i]=0;draw()
    if(cells[3]===4&&[5,6].includes(cells[4])&&[5,6].includes(cells[5]))g.win('اكتمل الطريق إلى المخرج.')
  }
  function shift(dx,dy){
    const j=cells.indexOf(0),x=j%3+dx,y=Math.floor(j/3)+dy
    if(x>=0&&x<3&&y>=0&&y<3)move(y*3+x)
  }
  room.touch((x,y)=>{if(x>128&&x<593&&y>20&&y<485)move(Math.floor((x-128)/155)+3*Math.floor((y-20)/155))})
  g.actions(...dirButtons(shift))
  for(const i of [3,4,1,2,5,4,7,8]){const j=cells.indexOf(0);cells[j]=cells[i];cells[i]=0}
  draw()
}


const roadX=i=>58+i*86, roadY=j=>96+j*115
function roads(surface){
  return range(8,i=>range(3,j=>{
    const v=surface(i,j),x=roadX(i),y=roadY(j)
    return rect(x-41,y-51,82,102,v==='sand'?'#755138':v==='void'?'#02070e':'#253849',v==='lane'?gold:'none')+
      (v==='wall'?rect(x-22,y-39,44,78,'#763e42',red)+label(x,y,'×',red,40):v==='sand'?range(4,k=>line(x-25+k*15,y-20,x-15+k*15,y+20,gold)):'')
  }))
}

function delivery(g){
  const room=board(g)
  const map=['..~.#..#','..#..#~.','.#..~..#']
  let x=0,y=1,v=2
  function draw(){
    room.draw(roads((i,j)=>({ '#':'wall','~':'sand' })[map[j][i]])+portal(roadX(7),roadY(1))+car(roadX(x),roadY(y))+
      rect(roadX(x)-26,roadY(y)-35,23,23,'#775439',gold)+label(360,415,'السرعة '+v+' / ٥     •     التسليم ≤ ٢',gold))
  }
  function steer(d){
    if(y+d<0||y+d>2)return
    x++;y+=d
    const cell=map[y][x]
    v=Math.max(1,v+(cell==='~'?-3:1))
    draw()
    if(v>5||cell==='#'||x===7&&(y!==1||v>2)){
      const reason=cell==='#'?'اصطدام':v>5?'سرعة مفرطة':'لم يتوقف الطرد عند الباب'
      x=0;y=1;v=2;draw();g.say(reason+'. عدنا لنقطة التحميل.')
      return
    }
    if(x===7)g.win('وصل الطرد سليمًا.')
  }
  g.say('كل توجيه يقدّمك خانة ويزيد السرعة درجة. الرمل البني يخفضها ثلاث درجات.')
  g.actions(['↗',()=>steer(-1)],['→',()=>steer(0)],['↘',()=>steer(1)]);draw()
}

function magnetic(g){
  const room=board(g)
  const walls=[-1,2,1,0,2,1,1,-1]
  let x=0,y=2,polarity=1,delay=0,run=false
  function draw(){
    let s=roads((i,j)=>walls[i]===j?'wall':'')
    for(const d of [0,2]){
      const c=d?red:moon
      s+=line(16,d?390:30,704,d?390:30,c,7)+label(32,d?425:14,d?'−':'+',c)
    }
    room.draw(s+car(roadX(x),roadY(y),polarity===1?red:polarity===-1?moon:gold)+label(360,425,['السقف','المسار الجانبي','الأرض'][polarity+1]))
  }
  function steer(p){polarity=p;y=p+1;run=true;draw()}
  g.frame((_,dt)=>{
    if(!run)return
    delay+=dt
    if(delay<1.4)return
    delay=0;x++
    if(walls[x]===y){
      run=false;x=0;y=2;polarity=1;g.say('اصطدمت. بدّل القطبية لتبدأ من جديد.')
    }
    draw()
    if(x===7){run=false;g.win('تنقّلت بين الأقطاب بلا اصطدام.')}
  })
  g.actions(['جذب للسقف +',()=>steer(-1)],['اقفز للجانب',()=>steer(0)],['جذب للأرض −',()=>steer(1)])
  g.say('بدّل القطبية للانطلاق. غيّرها قبل وصول السيارة إلى كل حاجز.');draw()
}

function shadowRace(g){
  const room=board(g)
  const shift=[1,1,0,-1,-1,1,1,0], track=[2,1,1,1,0,1,2,2]
  let x=0,y=1
  function draw(){
    let s=roads((i,j)=>track[i]===j?'lane':'')
    for(let i=0;i<8;i++)s+=label(roadX(i),29,['↑','·','↓'][1+shift[i]],gold,36)
    s+=line(roadX(x),roadY(y),roadX(x),roadY(y+shift[x]),gold)
    room.draw(s+car(roadX(x),roadY(y+shift[x]),'#000')+car(roadX(x),roadY(y))+label(360,418,'السهم يبيّن اتجاه الظل'))
  }
  function move(n){
    if(y+n<0||y+n>2)return
    x++; y+=n
    if(y+shift[x]!==track[x]){g.say('خرج الظل من الإطار. اتبع سهم الخانة القادمة.');x=0;y=1}
    draw()
    if(x===7)g.win('أنهى ظلّك السباق داخل المسار.')
  }
  g.say('الإطار الذهبي للظل. السهم يُزيحه مسارًا واحدًا والنقطة تُبقيه تحت السيارة.')
  g.actions(['↗',()=>move(-1)],['→',()=>move(0)],['↘',()=>move(1)]);draw()
}

function collapse(g){
  const room=board(g)
  const path=[[61,242],[188,242],[304,152],[402,150],[512,152],[641,240],[177,370],[345,370],[520,370]]
  const edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[1,6],[6,7],[7,8],[8,5]]
  let at=0,visited=new Set(),fuel=8,choice=false,phase=0,last=-1
  const pos=()=>360+156*Math.sin(phase)
  function draw(){
    const s=edges.map(([a,b])=>visited.has(a)?'':line(...path[a],...path[b],b>=6?mist:moon,14)).join('')
    room.draw(s+path.map(([x,y],i)=>visited.has(i)?label(x,y,'×',red):dot(x,y,27,ink,i===5?gold:moon)).join('')+
      portal(...path[5])+car(...path[at],gold)+label(626,55,'وقود '+fuel,gold)+
      (choice?line(199,54,521,54)+rect(315,37,90,34,'#256350',mint)+dot(pos(),54,12,moon):''))
  }
  function reset(){at=0;fuel=8;visited.clear();choice=false;draw();options()}
  function move(dest){
    if((at===1&&dest===2)||at===2||at===3){
      if(!choice){choice=true;g.say('ثبّت المؤشر داخل الأخضر للانعطاف.');options();draw();return}
      if(Math.abs(pos()-360)>45){reset();g.say('فاتك المنعطف. حاول ثانية أو خذ الطريق الطويل.');return}
    }
    choice=false
    fuel-=dest>=6?2:1;visited.add(at);at=dest;draw()
    if(at===5)return g.win('نجوت من الانهيار. تبقّى '+fuel+' من الوقود.')
    options()
  }
  function options(){
    g.actions(...edges.filter(([a])=>a===at).map(([,b])=>[choice?'انعطف الآن':at===1?(b===2?'مختصر متعرّج':'طريق طويل'):'قدّم السيارة',()=>move(b)]))
  }
  g.frame((_,dt)=>{phase+=dt*1.9;if(choice&&phase-last>.05){draw();last=phase}})
  g.say('الجسر ينهار خلفك. المختصر يحتاج دقة في المنعطفات. الطويل يستهلك كل الوقود.')
  reset()
}

function cargo(g){
  const room=board(g)
  const turns=[1,-1,-1,1,1,-1,1]
  let step=0,tilt=0
  function draw(){
    let s=range(7,i=>label(126+78*i,57,turns[i]===1?'→':'←',i<step?mist:i===step?gold:moon,46))
    s+=line(24,374,695,374,mist,5)+rect(191,307,301,42,'#315269',moon)+rect(493,249,85,99,'#315269',moon)
    for(const i of [237,420,531])s+=dot(i,350,23,ink,moon)
    for(let i=0;i<3;i++)s+=rect(290+tilt*21*(i+1),239-i*68,98,67,'#654636',gold)
    room.draw(s+line(200,420,480,420,red,7)+line(250,420,430,420,mint,7)+dot(340+tilt*35,420,12,moon))
  }
  function advance(n){
    tilt+=turns[step]*-2+n;step++
    if(Math.abs(tilt)>2){tilt=0;step=0;g.say('اختلّ التوازن. وجّه الحمولة نحو المنعطف التالي.')}
    draw()
    if(step===turns.length)g.win('أتممت الطريق بلا سقوط صندوق.')
  }
  g.say('المنعطف الذهبي يدفع البرج وحدتين عكس اتجاهه. اسحب الحمولة وحدة في كل مرة.')
  g.actions(['← اسحب',()=>advance(-1)],['ثبّت',()=>advance(0)],['اسحب →',()=>advance(1)])
  draw()
}

function convoy(g){
  const room=board(g), grid=['...#...','.#...#.','...#...','##...#.','...#...']
  let train=[[2,4],[1,4],[0,4]], bridges=0
  const X=i=>96+i*88,Y=j=>54+j*88
  function draw(){
    let s=range(5,j=>range(7,i=>rect(X(i)-41,Y(j)-41,82,82,grid[j][i]==='#'?ink:'#253d50',grid[j][i]==='#'?'none':mist)))
    for(const j of [1,3])s+=rect(X(3)-42,Y(j)-32,84,64,'#574432',gold)
    s+=portal(X(6),Y(0))
    train.forEach(([x,y],i)=>{if(i)s+=line(X(x),Y(y),X(train[i-1][0]),Y(train[i-1][1]),gold,7)})
    room.draw(s+train.map(([x,y],i)=>car(X(x),Y(y),i?moon:gold)).join(''))
  }
  function move(dx,dy){
    const [x,y]=train[0],nx=x+dx,ny=y+dy
    if(grid[ny]?.[nx]!=='.'||train.some(([a,b])=>a===nx&&b===ny))return g.say('القافلة لا تنعطف فوق نفسها أو خارج الطريق.')
    train=[[nx,ny],...train.slice(0,-1)]
    if(train[2][0]===3)bridges|=train[2][1]===1?1:2
    draw()
    if(nx===6&&ny===0) {
      if(bridges)g.win('اجتازت القافلة الجسر دون أن تنقطع.')
      else g.say('انتظر عبور آخر مركبة.')
    }
  }
  g.actions(...dirButtons(move));g.say('اصطحب القافلة من أسفل اليسار إلى الباب. لا تنعطف داخل ذيل القافلة.');draw()
}

function scrap(g){
  const room=board(g)
  // price, grip, power, frame strength
  const parts=[
    [['ملساء',1,1,0,0],['وعرة',3,4,0,0],['مستعملة',2,3,0,0]],
    [['قديم',1,0,1,0],['توربو',4,0,5,0],['كهربائي',3,0,4,0]],
    [['خشب',1,0,0,1],['فولاذ',3,0,0,5],['ألمنيوم',2,0,0,3]]
  ]
  const selected=[0,0,0]
  let pos=0
  function draw(){
    const choice=parts.map((a,i)=>a[selected[i]]), price=choice.reduce((p,n)=>p+n[1],0)
    const values=choice.map((n,i)=>n[i+2]), bodyX=90+pos*165
    let s=range(3,i=>rect(179+i*165,322,159,28,['#8a6542','#355964','#553644'][i])+label(250+i*165,384,['رمل ٣','صعود ٤','صخر ٣'][i]))
    s+=rect(bodyX-61,254,122,40,[gold,mist,moon][selected[2]])+rect(bodyX-13,220,59,39,ink,moon)
    for(const dx of [-34,34])s+=dot(bodyX+dx,299,[15,23,20][selected[0]],ink,moon)
    s+=range(3,i=>label(145+i*215,54,['تماسك','قوة','متانة'][i]+' '+values[i],values[i]>=[3,4,3][i]?mint:red)+label(145+i*215,102,choice[i][0]+' • '+choice[i][1],gold))
    room.draw(s+label(360,432,'التكلفة '+price+' / ٧',price>7?red:gold))
    g.actions(...['عجلات','محرّك','هيكل'].map((l,i)=>[l,()=>{selected[i]=(selected[i]+1)%3;pos=0;draw()}]),['اختبر',()=>{
      if(price>7)return g.say('تجاوزت الميزانية. استبدل قطعة.')
      if(values[pos]<[3,4,3][pos])return g.say(['غاصت العجلات في الرمل.','المحرّك لم يصعد.','تصدّع الهيكل فوق الصخر.'][pos])
      pos++;draw();if(pos===3)g.win('اجتزت التضاريس الثلاثة ضمن الميزانية.')
    }])
  }
  g.say('اضغط اسم القطعة لتغييرها. اختبر كل مرحلة دون تجاوز سبع وحدات.');draw()
}

function sail(g){
  const room=board(g), currents=[1,1,0,-1,-1,1,0]
  let x=0,y=2,last=0
  const X=i=>58+i*86,Y=j=>50+j*89
  const reefs=[[2,4],[2,2],[4,3],[5,0],[6,1]]
  function draw(){
    let s=range(8,i=>range(5,j=>label(X(i),Y(j),['↑','→','↓'][(currents[i]||0)+1],'#497d9b',38)))
    for(const [i,j] of reefs)s+=dot(X(i),Y(j),30,'#502c35',red)+label(X(i),Y(j),'×',red)
    const a=X(x),b=Y(y)
    room.draw(s+portal(X(7),Y(2))+line(a-25,b+19,a+25,b+19,gold,12)+line(a,b+13,a,b-31,gold)+
      `<path d="M${a} ${b-32}l${last<0?-29:29} 39h${last<0?29:-29}Z" fill="${moon}"/>`)
  }
  function steer(n){
    last=n;y+=n+currents[x];x++
    if(y<0||y>4||reefs.some(([i,j])=>i===x&&j===y)||x===7&&y!==2){
      x=0;y=2;g.say('انجرفت عن الميناء. عوّض أثر السهم تحت القارب قبل تحرّكك.')
    }
    draw()
    if(x===7)g.win('رسوت في الميناء بلا محرك.')
  }
  g.say('يتقدّم القارب مع التيار تحتَه. أضف خطوة للأعلى أو للأسفل بتوجيه الشراع.')
  g.actions(['↗',()=>steer(-1)],['مع التيار',()=>steer(0)],['↘',()=>steer(1)]);draw()
}

function metro(g){
  const room=board(g),pos=[0,8]
  let siding=-1, steps=0
  const X=i=>56+i*76
  function draw(){
    let s=line(48,250,672,250,moon,7)+line(X(3),250,X(4),120,moon,7)+line(X(4),120,X(5),250,moon,7)
    s+=range(9,i=>dot(X(i),250,13,ink,moon))+dot(X(4),120,16,ink,gold)
    for(const i of [0,1]){
      const x=X(pos[i]),y=siding===i?120:250,c=i?gold:mint
      s+=rect(x-33,y-20,66,40,ink,c)+label(x,y,i?'←':'→',c,30)
    }
    room.draw(s+label(360,56,'محطّة التجاوز',gold)+label(360,360,'الحركات '+steps+' / ١٦'))
    const actions=[]
    for(const i of [0,1]){
      const n=pos[i]+(i?-1:1),blocked=siding!==1-i&&n===pos[1-i]
      actions.push([i?'الذهبي ←':'الأخضر →',()=>{pos[i]=n;if(siding===i)siding=-1;steps++;draw()
        if(pos[0]===8&&pos[1]===0)g.win('وصل القطاران من دون تعطيل الركاب.')
      },blocked||n<0||n>8])
      if((pos[i]===3&&!i||pos[i]===5&&i)&&siding===-1)actions.push(['حوّل '+(i?'الذهبي':'الأخضر'),()=>{siding=i;pos[i]=4;steps++;draw()}])
    }
    g.actions(...actions)
    if(actions.every(a=>a[2])&&steps<16)g.say('توقّف القطاران وجهًا لوجه. أعد المحاولة وحوّل أحدهما عند التفريعة.')
  }
  g.say('مرّر قطارًا عبر التفريعة العلوية. اتركه ينتظر حتى يتجاوزه الآخر.');draw()
}

const games=[gravity,shadows,doorway,drawer,elevator,breathe,inkBridge,erase,sizeShift,mirror,yesterday,forecast,clockPath,rewind,twoCities,loopDay,timeMarket,letter,clocks,aftermath,parking,delivery,magnetic,shadowRace,collapse,cargo,convoy,scrap,sail,metro]
export default function play(g){
  games[g.id-1](g)
}

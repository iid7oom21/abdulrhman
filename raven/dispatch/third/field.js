// 231–240 · ألعاب الميدان.
import {stage,sheet,desk,randomDesk,rnd,mix,digits} from './kit.js';
import {reduced} from '../state.js';

// The tail: pure rules, so a test can prove the street is passable.
export const tail={
  w:7,h:5,start:[0,4],
  path:[[1,2],[2,2],[3,2],[3,1],[3,0],[4,0],[5,0],[5,1],[5,2],[5,3],[6,3]],
  look(t){
    const p=this.path,a=p[t],b=p[t+1]||a,q=p[t-1]||a;
    let d=t+1<p.length?[b[0]-a[0],b[1]-a[1]]:[a[0]-q[0],a[1]-q[1]];
    if(t%3===0)d=[-d[0],-d[1]];
    return [1,2,3].map(n=>[a[0]+d[0]*n,a[1]+d[1]*n]).filter(([x,y])=>x>=0&&y>=0&&x<this.w&&y<this.h);
  },
  // Returns '' while the tail holds, otherwise the reason it broke.
  judge(me,t){
    const s=this.path[t];
    if(me[0]===s[0]&&me[1]===s[1])return 'اصطدمت به.';
    if(this.look(t).some(c=>c[0]===me[0]&&c[1]===me[1]))return 'التفت ورآك.';
    if(Math.abs(me[0]-s[0])+Math.abs(me[1]-s[1])>4)return 'ابتعد عنك وفقدته.';
    return '';
  }
};

export function mount(root,id,api){
  const s=stage(root,api);
  const grid=(w,h,cls='')=>{s.board.className='ws v-grid '+cls;s.board.dir='ltr';s.board.style.setProperty('--w',w);s.board.innerHTML=Array.from({length:w*h},()=>'<button type="button"></button>').join('');return s.all('.v-grid>button')};

  if(id===231){
    let me,t;
    const cells=grid(tail.w,tail.h,'v-tail');
    const at=(c,i)=>c[0]+c[1]*tail.w===i;
    function draw(){
      const him=tail.path[t],next=t+1<tail.path.length?tail.look(t+1):[];
      cells.forEach((b,i)=>{
        b.textContent=at(him,i)?'◆':at(me,i)?'●':'';
        b.className=at(him,i)?'him':(at(me,i)?'me ':'')+(next.some(c=>at(c,i))?'danger':'');
        const dx=Math.abs(i%tail.w-me[0]),dy=Math.abs(Math.floor(i/tail.w)-me[1]);
        b.disabled=dx+dy>1;
        b.ariaLabel=at(him,i)?'الهدف':at(me,i)?'أنت: انتظر هنا':'تحرّك إلى هنا';
      });
    }
    function reset(){me=[...tail.start];t=0;draw()}
    cells.forEach((b,i)=>b.onclick=()=>{
      me=[i%tail.w,Math.floor(i/tail.w)];t++;
      const lost=tail.judge(me,t);
      if(lost){s.finish(lost+' ابدأ من أول الشارع.',false,'danger');return reset()}
      if(t===tail.path.length-1){draw();cells.forEach(x=>x.disabled=true);return s.finish('وصل إلى وجهته وأنت خلفه ولم يلتفت إليك مرة.')}
      draw();
    });
    s.finish('◆ الهدف، ● أنت. في كل دور تتحرك خانة أو تضغط خانتك لتنتظر، ثم يتحرك هو. المربعات الحمراء ما سيراه بعد خطوته القادمة، وهو يلتفت خلفه كل ثالث خطوة. لا تبتعد أكثر من أربع خانات.',false);
    reset();
    return;
  }

  if(id===232){
    const on=Array(9).fill(true),cells=grid(3,3,'v-fuse');
    const flip=i=>[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{
      const x=i%3+dx,y=Math.floor(i/3)+dy;
      if(x>=0&&x<3&&y>=0&&y<3)on[x+y*3]=!on[x+y*3];
    });
    do mix([0,1,2,3,4,5,6,7,8]).slice(0,4).forEach(flip); while(on.every(Boolean));
    let moves=0;
    const draw=()=>cells.forEach((b,i)=>{b.textContent=on[i]?'◉':'○';b.setAttribute('aria-pressed',String(on[i]));b.ariaLabel='قاطع '+(i+1)+(on[i]?' يعمل':' مطفأ')});
    cells.forEach((b,i)=>b.onclick=()=>{
      flip(i);moves++;draw();
      if(on.every(Boolean)){cells.forEach(x=>x.disabled=true);s.finish('عاد الضوء إلى الطوابق كلها بعد '+digits(moves)+' ضغطة.')}
    });
    s.finish('كل قاطع يقلب نفسه وجيرانه الأربعة. أشعلها كلها.',false);
    draw();
    return;
  }

  if(id===233){
    s.board.className='ws';s.board.innerHTML='<canvas class="v-canvas" width="720" height="260" role="img" aria-label="ساحة يمسحها كشّاف"></canvas>';
    const c=s.q('canvas').getContext('2d'),covers=[150,330,510];
    let x=30,safe=30,go=false,last=performance.now(),clock=0,frame,over=false;
    const hidden=px=>covers.some(a=>px>=a&&px<=a+44);
    function loop(now){
      const dt=Math.min(.05,(now-last)/1000);last=now;clock+=dt;
      const light=360+310*Math.sin(clock*.85);
      if(go&&!over)x=Math.min(692,x+95*dt);
      if(hidden(x))safe=x;
      if(!over&&!hidden(x)&&Math.abs(x-light)<62&&x>40){x=safe;s.finish('لمحك الكشّاف. عدت إلى آخر عمود.',false,'danger')}
      c.fillStyle='#0b0e13';c.fillRect(0,0,720,260);
      c.fillStyle='#17130f';c.fillRect(0,200,720,60);
      const beam=c.createLinearGradient(light-62,0,light+62,0);
      beam.addColorStop(0,'#eac68e00');beam.addColorStop(.5,'#eac68e66');beam.addColorStop(1,'#eac68e00');
      c.fillStyle=beam;c.beginPath();c.moveTo(360,0);c.lineTo(light-62,200);c.lineTo(light+62,200);c.fill();
      c.fillStyle='#262c35';covers.forEach(a=>c.fillRect(a,110,44,90));
      c.fillStyle='#b8935a';c.fillRect(696,150,6,50);
      c.fillStyle=hidden(x)?'#5a6370':'#f4efe6';c.beginPath();c.arc(x,186,9,0,7);c.fill();c.fillRect(x-7,190,14,10);
      if(x>=692&&!over){over=true;s.finish('عبرت الساحة والكشّاف لم يقف عندك.')}
      frame=requestAnimationFrame(loop);
    }
    const hold=s.add('اضغط مطوّلًا للتقدّم',()=>{});
    hold.classList.add('v-hold');
    for(const [type,value] of [['pointerdown',true],['pointerup',false],['pointerleave',false],['pointercancel',false],['keydown',true],['keyup',false],['blur',false]])
      s.on(hold,type,e=>{if(e.type.startsWith('key')&&e.key!==' '&&e.key!=='Enter')return;go=value});
    s.finish('تقدّم والضوء بعيد، وقف خلف عمود حين يقترب.',false);
    frame=requestAnimationFrame(loop);
    return ()=>cancelAnimationFrame(frame);
  }

  if(id===234){
    const times=[];
    let state='idle',stamp=0,wait;
    sheet(s,'<button type="button" class="v-brake">ابدأ</button><p class="v-left" role="status"></p>');
    const pad=s.q('.v-brake'),info=s.q('.v-left');
    function arm(){
      state='wait';pad.textContent='انتظر الضوء الأحمر…';pad.className='v-brake';
      wait=s.timer(()=>{state='go';stamp=performance.now();pad.textContent='اضغط!';pad.className='v-brake stop'},1200+rnd(2400));
    }
    s.on(pad,'pointerdown',()=>{
      if(state==='idle')return arm();
      if(state==='wait'){api.react?.('danger');clearTimeout(wait);state='idle';pad.textContent='ضغطت قبل الإشارة. ابدأ من جديد';return}
      if(state!=='go')return;
      times.push(performance.now()-stamp);
      info.textContent='المحاولة '+digits(times.length)+' من ٥ · '+digits(Math.round(times.at(-1)))+' مللي ثانية';
      if(times.length<5)return arm();
      const avg=Math.round(times.reduce((a,b)=>a+b)/5);
      state='idle';pad.className='v-brake';pad.textContent='جولة جديدة';
      s.finish(avg<=500?'متوسطك '+digits(avg)+' مللي ثانية. توقفت في الوقت.':'متوسطك '+digits(avg)+' مللي ثانية. تحتاج أقل من ٥٠٠ لتقف قبل الحاجز.',avg<=500,'danger');
      times.length=0;
    });
    s.on(pad,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();pad.dispatchEvent(new PointerEvent('pointerdown'))}});
    return;
  }

  if(id===235){
    const widths=[.24,.19,.15,.12],speeds=[1.5,2,2.5,3.1];
    let pin=0,centre=.5,frame,start=performance.now(),pos=0;
    sheet(s,'<div class="v-pins"></div><div class="v-bar" dir="ltr"><i></i><b></b></div>');
    const zone=s.q('.v-bar i'),mark=s.q('.v-bar b');
    const pins=n=>{s.q('.v-pins').innerHTML=[0,1,2,3].map(i=>`<i${i<n?' class="on"':''}></i>`).join('')};
    function set(){
      centre=.2+Math.random()*.6;
      zone.style.left=(centre-widths[pin]/2)*100+'%';zone.style.width=widths[pin]*100+'%';
      pins(pin);
    }
    function loop(now){
      pos=(Math.sin((now-start)/1000*speeds[Math.min(pin,3)])+1)/2;
      mark.style.left=pos*100+'%';
      frame=requestAnimationFrame(loop);
    }
    s.add('ثبّت الدبوس',b=>{
      if(Math.abs(pos-centre)>widths[pin]/2)return s.finish('انزلق الدبوس. أعد هذا الدبوس وحده.',false,'danger');
      if(++pin===4){cancelAnimationFrame(frame);b.disabled=true;pins(4);return s.finish('أربعة دبابيس في مكانها. دار القفل.')}
      set();s.finish('ثبت. المجال التالي أضيق.',false,'step');
    });
    set();frame=requestAnimationFrame(loop);
    return ()=>cancelAnimationFrame(frame);
  }

  if(id===236){
    function round(){
      const p={...randomDesk(),lamp:true};
      s.controls.replaceChildren();
      sheet(s,desk(p)+'<p class="v-left" role="status">انظر جيدًا: ٨</p>');
      let left=8;
      const tick=s.timer(()=>{
        if(--left>0)return s.q('.v-left').textContent='انظر جيدًا: '+digits(left);
        clearInterval(tick);quiz(p);
      },1000,true);
    }
    function quiz(p){
      const hours=mix([p.hour,(p.hour+3)%12+1,(p.hour+6)%12+1]);
      const qs=[['إلى أي ساعة كان العقرب القصير يشير؟',hours.map(h=>digits(h)),hours.indexOf(p.hour)],
        ['كم ملفًا كان على المكتب؟',['١','٢','٣','٤'],p.folders-1],
        ['في أي جهة كان الكوب؟',['اليمين','اليسار'],p.cup==='r'?0:1]];
      let n=0,right=0;
      function next(){
        if(n===3){
          s.controls.replaceChildren();
          s.add('مشهد جديد',round);
          return s.finish(right===3?'ثلاث إجابات صحيحة. عينك تحفظ ما تراه.':'أصبت '+digits(right)+' من ٣. الشاهد الجيد يحتاج الثلاث.',right===3,'danger');
        }
        const [text,opts,ok]=qs[n];
        sheet(s,'<div class="v-note">'+text+'</div>');
        s.controls.replaceChildren();
        opts.forEach((o,i)=>s.add(o,()=>{if(i===ok)right++;n++;next()}));
      }
      next();
    }
    round();
    return;
  }

  if(id===237){
    const target=Math.round((89+Math.random()*18)*10)/10,text='الشحنة تتحرك عند الثالثة. الرصيف تسعة.';
    let coarse=98,fine=0;
    sheet(s,`<div class="v-note">موجة قصيرة فيها رسالة. اضبط التردد ثم الضبط الدقيق حتى تُقرأ كاملة.</div><output class="v-hz" dir="ltr"></output><meter min="0" max="1" value="0" aria-label="قوة الإشارة"></meter><p class="v-cipher" role="status"></p>`);
    const clear=()=>Math.max(0,1-Math.abs(coarse+fine-target)/3);
    function draw(){
      const k=clear();
      s.q('.v-hz').textContent=(coarse+fine).toFixed(2)+' MHz';
      s.q('meter').value=k;
      s.q('p.v-cipher').textContent=[...text].map((ch,i)=>ch===' '||(i*7919%100)/100<k*1.06-.05?ch:'▒').join('');
      lock.disabled=k<.95;
    }
    s.range('التردد',88,108,coarse,x=>{coarse=x;draw()}).step=.5;
    const f=s.range('ضبط دقيق',-50,50,0,x=>{fine=x/100;draw()});f.step=5;
    const lock=s.add('دوّن الرسالة',()=>s.finish('التُقطت عند '+target.toFixed(1)+' ميغاهرتز: «'+text+'»'));
    draw();
    return;
  }

  if(id===238){
    const map=['#########','#S..#...#','#.#.#.#.#','#.#...#.#','#.#####.#','#...#...#','###.#.#.#','#.....#E#','#########'];
    let me=[1,1];
    const seen=new Set(),cells=grid(9,9,'v-maze');
    cells.forEach(b=>{b.disabled=true;b.tabIndex=-1});
    function draw(){
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)seen.add((me[0]+dx)+(me[1]+dy)*9);
      cells.forEach((b,i)=>{
        const x=i%9,y=Math.floor(i/9),near=Math.abs(x-me[0])<=1&&Math.abs(y-me[1])<=1,ch=map[y][x];
        b.className=(!seen.has(i)?'dark':ch==='#'?'wall':near?'lit':'dim')+(seen.has(i)&&ch==='E'?' exit':'');
        b.textContent=x===me[0]&&y===me[1]?'●':'';
      });
    }
    function step(dx,dy){
      const x=me[0]+dx,y=me[1]+dy;
      if(map[y][x]==='#')return;
      me=[x,y];draw();
      if(map[y][x]==='E'){s.all('.w-controls button').forEach(b=>b.disabled=true);s.finish('وجدت باب الخروج في العتمة.')}
    }
    const keys={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
    [['←','ArrowLeft','يسار'],['↑','ArrowUp','أعلى'],['↓','ArrowDown','أسفل'],['→','ArrowRight','يمين']].forEach(([label,key,name])=>s.add(label,()=>step(...keys[key])).ariaLabel=name);
    s.on(document,'keydown',e=>{if(keys[e.key]&&!e.target.closest('input,textarea')){e.preventDefault();step(...keys[e.key])}});
    s.controls.dir='ltr';
    s.finish('مصباحك يكشف الخانات الملاصقة فقط. ما مررت به يبقى في ذاكرتك.',false);
    draw();
    return;
  }

  if(id===239){
    const still=reduced();
    let slots,key,busy=true;
    const bag=k=>`<svg viewBox="0 0 64 52" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M22 14V7h20v7"/><rect x="4" y="14" width="56" height="34" rx="5"/>${k?'<circle cx="24" cy="31" r="6"/><path d="M30 31h16M41 31v6M46 31v5"/>':'<path d="M4 28h22M38 28h22M26 24h12v9H26z"/>'}</svg>`;
    sheet(s,'<div class="v-cases" dir="ltr">'+[0,1,2].map(i=>`<button type="button" aria-label="الحقيبة ${i+1}">${bag(false)}</button>`).join('')+'</div><p class="v-left" role="status"></p>');
    const cases=s.all('.v-cases button'),info=s.q('.v-left');
    const place=()=>cases.forEach((b,i)=>b.style.transform='translateX('+(slots[i]-i)*115+'%)');
    function round(){
      slots=[0,1,2];key=rnd(3);busy=true;place();
      cases.forEach((b,i)=>{b.innerHTML=bag(i===key);b.classList.toggle('on',i===key);b.disabled=true});
      info.textContent='المفتاح في الحقيبة المضيئة. تابعها.';
      let n=0;
      s.timer(()=>{
        cases.forEach(b=>{b.innerHTML=bag(false);b.classList.remove('on')});
        const swap=s.timer(()=>{
          if(n++===6){clearInterval(swap);busy=false;cases.forEach(b=>b.disabled=false);info.textContent='أين المفتاح؟';return}
          const a=rnd(3),b=(a+1+rnd(2))%3,ia=slots.indexOf(a),ib=slots.indexOf(b);
          slots[ia]=b;slots[ib]=a;place();
          if(still)info.textContent='تبديل الموضع '+digits(a+1)+' مع الموضع '+digits(b+1);
        },still?1100:620,true);
      },1400);
    }
    cases.forEach((b,i)=>b.onclick=()=>{
      if(busy)return;
      busy=true;cases[key].innerHTML=bag(true);cases[key].classList.add('on');
      s.finish(i===key?'عينك لم تترك الحقيبة.':'المفتاح كان في حقيبة أخرى. جولة جديدة.',i===key,'danger');
      if(i!==key)s.timer(round,1500);
    });
    round();
    return;
  }

  if(id===240){
    const names={r:'أحمر',w:'أبيض',b:'أزرق',y:'أصفر',k:'أسود'},hex={r:'#b8402f',w:'#e9e2d3',b:'#3f6fa8',y:'#d9b24a',k:'#2a2d33'};
    let wires,left,clock;
    const rule=w=>{
      const reds=w.map((c,i)=>c==='r'?i:-1).filter(i=>i>=0);
      return reds.length>1?reds.at(-1):w[4]==='w'?0:!w.includes('b')?2:1;
    };
    function round(){
      wires=Array.from({length:5},()=>'rwbyk'[rnd(5)]);left=45;
      sheet(s,`<div class="v-note"><b>دليل اللوحة التدريبية:</b><br>١. إن وُجد أكثر من سلك أحمر: اقطع آخر أحمر.<br>٢. وإلا إن كان السلك الأخير أبيض: اقطع الأول.<br>٣. وإلا إن لم يوجد سلك أزرق: اقطع الثالث.<br>٤. وإلا: اقطع الثاني.</div>
        <div class="v-wires">${wires.map((c,i)=>`<button type="button" style="--c:${hex[c]}"><b>${digits(i+1)}</b> ${names[c]}</button>`).join('')}</div><p class="v-left" role="status"></p>`);
      const show=()=>s.q('.v-left').textContent='بقي '+digits(left)+' ثانية';
      show();clearInterval(clock);
      clock=s.timer(()=>{left--;show();if(left<=0){s.finish('انتهى الوقت. لوحة جديدة.',false,'danger');round()}},1000,true);
      s.all('.v-wires button').forEach((b,i)=>b.onclick=()=>{
        clearInterval(clock);
        if(i===rule(wires)){s.all('.v-wires button').forEach(x=>x.disabled=true);return s.finish('السلك الصحيح. توقف العدّاد عند '+digits(left)+' ثانية.')}
        s.finish('سلك خاطئ، انطفأت اللوحة التدريبية. هذه لوحة جديدة.',false,'danger');round();
      });
    }
    round();
  }
}

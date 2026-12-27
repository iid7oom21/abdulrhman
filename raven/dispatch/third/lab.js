// 211–220 · المعمل الجنائي.
import {stage,sheet,sequence,desk,randomDesk,rnd,mix,digits} from './kit.js';

const print=(p,smudge=false)=>`<svg viewBox="0 0 100 120" dir="ltr" aria-hidden="true"><defs><clipPath id="f${p.key}"><ellipse cx="50" cy="60" rx="41" ry="54"/></clipPath></defs>
  <rect width="100" height="120" rx="10" fill="#e9e2d3"/><g clip-path="url(#f${p.key})"><g fill="none" stroke="#2a2420" stroke-width="1.7" transform="rotate(${p.rot} 50 60)">
  ${Array.from({length:p.n},(_,i)=>`<ellipse cx="${50+p.cx}" cy="${64+i*1.3}" rx="${3+i*4}" ry="${4+i*5.4}"/>`).join('')}</g>
  <path d="M${p.sx} 22L${p.sx+14} 100" stroke="#e9e2d3" stroke-width="3.2"/>
  ${smudge?'<rect y="78" width="100" height="42" fill="#e9e2d3" opacity=".86"/><rect x="62" width="38" height="50" fill="#e9e2d3" opacity=".8"/>':''}</g></svg>`;

export function mount(root,id,api){
  const s=stage(root,api);
  if(id===211){
    const base={rot:rnd(30)-15,n:10+rnd(3),cx:rnd(9)-4,sx:30+rnd(26)};
    const cards=mix([{...base},{...base,rot:base.rot+17},{...base,sx:base.sx<44?base.sx+20:base.sx-20},{...base,cx:base.cx+9,n:base.n-3}].map((p,i)=>({...p,match:!i})));
    sheet(s,`<div class="v-note">الأثر المرفوع عن الدرج ملطّخ من أسفله ومن طرفه. قارن ميل الخطوط، موضع المركز ومكان الندبة.</div>
      <div class="v-print v-trace">${print({...base,key:'t'},true)}<small>الأثر</small></div>
      <div class="v-prints">${cards.map((p,i)=>`<button type="button" class="v-print">${print({...p,key:i})}<small>بطاقة ${digits(i+1)}</small></button>`).join('')}</div>`);
    s.all('.v-prints button').forEach((b,i)=>b.onclick=()=>s.finish(cards[i].match?'تطابق في الميل والمركز والندبة. هذه صاحبة الأثر.':'فرق واحد يكفي للاستبعاد. قارن الندبة البيضاء وميل الحلقات.',cards[i].match));
    return;
  }
  if(id===212){
    sheet(s,`<div class="v-uv" tabindex="0"><p>السيد المدير المحترم،<br>أرفق لكم كشف المخزون لشهر صفر كما طلبتم. الكميات مطابقة لما في السجل، ولم تُسجَّل أي ملاحظات على المستودع الشرقي.<br>وتفضلوا بقبول التحية.</p>
      <div class="v-ink" aria-hidden="true"><b style="right:12%;top:14%">٧<i>•</i></b><b style="right:68%;top:38%">٤<i>•••</i></b><b style="right:34%;top:68%">١<i>••</i></b></div></div>
      <div class="v-note">حرّك المصباح فوق الورقة. عدد النقاط تحت كل رقم هو ترتيبه.</div>`);
    const paper=s.q('.v-uv');
    const lamp=(x,y)=>{paper.style.setProperty('--x',x*100+'%');paper.style.setProperty('--y',y*100+'%')};
    s.scan(paper,lamp);
    s.add('مسح آلي',()=>{let t=0;const sweep=s.timer(()=>{t+=.02;lamp(.5+.42*Math.sin(t*5),t);if(t>=1)clearInterval(sweep)},90,true)});
    mix(['٧١٤','٤٧١','١٤٧','٧٤١']).forEach(code=>s.add(code,()=>s.finish(code==='٧١٤'?'٧ ثم ١ ثم ٤. الرقم كُتب بحبر لا يظهر إلا تحت المصباح.':'الأرقام صحيحة والترتيب لا. عُدّ النقاط تحت كل رقم.',code==='٧١٤')));
    return;
  }
  if(id===213){
    let el=62;
    const len=a=>60/Math.tan(a*Math.PI/180);
    sheet(s,`<div class="v-note">كُتب خلف الصورة: «الرياض، وقت الظهر». الخط المتقطع هو ظلّ العمود كما يظهر فيها. حرّك الشمس حتى يطابقه ظلّك.</div><div class="v-sun"></div>`);
    const draw=()=>{
      const a=el*Math.PI/180,sx=300-Math.cos(a)*150,sy=150-Math.sin(a)*130;
      s.q('.v-sun').innerHTML=`<svg viewBox="0 0 360 180" dir="ltr" role="img" aria-label="عمود وظله"><rect width="360" height="180" fill="#0b0e13"/><path d="M0 150H360" stroke="#5c4a31" stroke-width="2"/>
        <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="11" fill="#eac68e"/><path d="M300 150V90" stroke="#d8d2c4" stroke-width="5"/>
        <path d="M300 156H${(300-len(30)).toFixed(1)}" stroke="#eac68e" stroke-width="3" stroke-dasharray="6 5"/>
        <path d="M300 150H${Math.max(4,300-len(el)).toFixed(1)}" stroke="#05070a" stroke-width="7" stroke-linecap="round"/></svg>`;
    };
    s.range('ارتفاع الشمس',15,75,el,v=>{el=v;draw()});
    s.add('ثبّت القراءة',()=>Math.abs(el-30)<=2
      ?s.finish('ارتفاع الشمس نحو ٣٠ درجة. شمس الظهيرة في الرياض لا تنزل عن ٤١ درجة حتى في عزّ الشتاء، فالصورة التُقطت بعيدًا عن الظهر: أول النهار أو قرب العصر.')
      :s.finish('الظلّان لا يتطابقان بعد. '+(el>30?'أنزل الشمس.':'ارفع الشمس قليلًا.'),false));
    draw();
    return;
  }
  if(id===214){
    const v=[0,0,0];
    sheet(s,`<blockquote class="v-paper">يمين: أشهر السنة مرتين.<br>يسار: انقص تسعة.<br>يمين: نصف الأول.</blockquote><div class="v-dials" dir="ltr">${v.map(()=>'<output>00</output>').join('')}</div>`);
    const out=s.all('.v-dials output');
    ['الأول','الثاني','الثالث'].forEach((name,i)=>s.range('الرقم '+name,0,39,0,x=>{v[i]=x;out[i].textContent=String(x).padStart(2,'0')}));
    s.add('افتح الخزنة',()=>{
      const ok=v.join()==='24,15,12';
      s.finish(ok?'٢٤ ثم ١٥ ثم ١٢. انفتح القفل.':'القفل لم يتحرك. كل سطر يبني على الذي قبله.',ok);
    });
    return;
  }
  if(id===215){
    const abc='ابتثجحخدذرزسشصضطظعغفقكلمنهوي',plain='الموعد عند الجسر بعد العشاء';
    const shift=(text,k)=>[...text].map(ch=>{const i=abc.indexOf(ch);return i<0?ch:abc[(i+k+28)%28]}).join('');
    const secret=shift(plain,3);
    let k=0;
    sheet(s,`<div class="v-note">كل حرف في السطر أُزيح عددًا ثابتًا من المواضع في الأبجدية. تلميح المعمل: أكثر الحروف تكرارًا في العربية هو الألف.</div>
      <p class="v-cipher">${secret}</p><p class="v-cipher v-plain" role="status"></p>`);
    const show=()=>s.q('.v-plain').textContent=shift(secret,-k);
    s.range('الإزاحة',0,27,0,x=>{k=x;show()});
    s.add('اعتمد النص',()=>s.finish(k===3?'إزاحة ثلاثة مواضع. «'+plain+'».':'النص لا يُقرأ بعد. ابحث عن الحرف الأكثر تكرارًا واجعله ألفًا.',k===3));
    show();
    return;
  }
  if(id===216){
    const code={R:'.-.',U:'..-',N:'-.',S:'...',A:'.-'},word='RUN',unit=230;
    sheet(s,`<div class="v-note">نقطة: ومضة قصيرة. شرطة: ومضة طويلة. بين الحروف توقف أطول.</div><div class="v-lamp"></div>
      <table class="v-table" dir="ltr">${Object.entries(code).map(([c,m])=>`<tr><td>${c}</td><td>${m.replace(/\./g,'•').replace(/-/g,'▬')}</td></tr>`).join('')}</table><p class="v-cipher" dir="ltr" hidden>${[...word].map(c=>code[c].replace(/\./g,'•').replace(/-/g,'▬')).join(' / ')}</p>`);
    const lamp=s.q('.v-lamp');
    let run=0;
    function play(){
      const mine=++run;let t=400;
      for(const letter of word){
        for(const mark of code[letter]){
          const on=mark==='.'?unit:unit*3;
          s.timer(()=>{if(mine===run)lamp.classList.add('on')},t);
          s.timer(()=>{if(mine===run)lamp.classList.remove('on')},t+on);
          t+=on+unit;
        }
        t+=unit*3;
      }
    }
    s.add('أعد الإشارة',play);
    s.add('اعرضها مكتوبة',()=>s.q('p.v-cipher').hidden=false);
    const words=['SUN','RUN','RAN','NUR'];
    words.forEach(w=>s.add(w,()=>s.finish(w===word?'RUN. من في النافذة يطلب من أحدهم أن يغادر.':'الحرف الأول أو الأوسط لا يطابق. أعد الإشارة وعدّ الومضات.',w===word)));
    play();
    return;
  }
  if(id===217)return sequence(s,'القصاصات وُجدت في سلة المكتب. اضغطها بالترتيب الذي يعيد الجملة.',
    ['سلّم الحقيبة','عند الباب الجنوبي','قبل أذان الفجر','ولا تنتظر','أحدًا بعدها'],
    'تعليمة تسليم كاملة: مكان، وقت، وأمر بالانصراف.');
  if(id===218){
    const x=cm=>20+cm*2;
    sheet(s,`<div class="v-note">قاعدة تقريبية في المعاينة: طول الخطوة ≈ ٠٫٤١٥ من طول صاحبها. اقرأ المسافة بين كعبين متتاليين على الشريط.</div>
      <svg viewBox="0 0 440 150" dir="ltr" role="img" aria-label="آثار أقدام وشريط قياس"><rect width="440" height="150" fill="#14110d"/>
      ${[20,95,170].map((cm,i)=>`<g transform="translate(${x(cm)} ${i%2?44:78})"><ellipse cx="22" cy="0" rx="22" ry="10" fill="#2b241b"/><ellipse cx="0" cy="0" rx="9" ry="9" fill="#2b241b"/><path d="M0 -14V${i%2?62:28}" stroke="#eac68e" stroke-dasharray="3 3"/></g>`).join('')}
      <rect y="106" width="440" height="30" fill="#d8c98f"/>${Array.from({length:21},(_,i)=>`<path d="M${x(i*10)} 106v${i%5?8:15}" stroke="#14110d" stroke-width="${i%5?1:2}"/>${i%5?'':`<text x="${x(i*10)}" y="132" font-size="10" text-anchor="middle" fill="#14110d">${i*10}</text>`}`).join('')}</svg>`);
    s.quiz(['١٦٥ سم','١٧٢ سم','١٨٠ سم','١٩٥ سم'],2,'الكعبان عند ٢٠ و٩٥ سم: خطوة من ٧٥ سم. ٧٥ ÷ ٠٫٤١٥ ≈ ١٨٠ سم.');
    return;
  }
  if(id===219){
    const target=380+rnd(340);
    let mine=500,audio,voice;
    sheet(s,`<div class="v-note">على الشريط نغمة ثابتة لا يُعرف مصدرها. اسمع الهدف، ثم حرّك المولّد وقارن بأذنك.</div><output class="v-hz" dir="ltr">500 Hz</output>`);
    function tone(hz){
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return s.finish('متصفحك لا يولّد الصوت. جرّب متصفحًا آخر.',false);
      audio??=new AC();
      voice?.stop();
      const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
      osc.frequency.value=hz;gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(.12,t+.03);gain.gain.exponentialRampToValueAtTime(.0001,t+.9);
      osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.95);
      voice=osc;api.hold(true);
      osc.onended=()=>{if(voice===osc)api.hold(false)};
    }
    s.add('اسمع الهدف',()=>tone(target));
    s.add('اسمع نغمتك',()=>tone(mine));
    s.range('المولّد',300,800,mine,x=>{mine=x;s.q('.v-hz').textContent=x+' Hz'});
    s.add('ثبّت',()=>{
      const d=mine-target;
      s.finish(Math.abs(d)<=12?'طابقت النغمة عند '+target+' هرتز تقريبًا.':'نغمتك '+(d>0?'أعلى':'أخفض')+' من الهدف. قرّبها واسمع مرة أخرى.',Math.abs(d)<=12);
    });
    return ()=>{voice?.stop();audio?.close()};
  }
  if(id===220){
    const a=randomDesk();
    const b={...a,hour:(a.hour+2)%12+1,folders:a.folders===4?2:a.folders+1,moon:a.moon==='l'?'r':'l'};
    const found=new Set();
    sheet(s,`<div class="v-note">النسخة الأولى من أرشيف المكتب. الثانية وصلت بالبريد. اضغط على كل فرق تجده في <b>الثانية</b>.</div>
      <div class="v-pair"><figure>${desk(a)}<figcaption>الأولى</figcaption></figure><figure>${desk(b,true)}<figcaption>الثانية</figcaption></figure></div><p class="v-left" role="status">٠ من ٣</p>`);
    s.on(s.all('.v-desk')[1],'click',e=>{
      const k=e.target.dataset?.k;
      if(!k)return;
      if(!['clock','folders','moon'].includes(k))return s.finish('هذا الجزء متطابق في النسختين.',false);
      found.add(k);e.target.setAttribute('stroke-width','2');
      s.q('.v-left').textContent=digits(found.size)+' من ٣';
      if(found.size===3)s.finish('الساعة، عدد الملفات وموضع القمر. من عدّل الصورة غيّر وقتها ومكانها معًا.');
      else s.finish('فرق صحيح. بقي '+digits(3-found.size)+'.',false);
    });
  }
}

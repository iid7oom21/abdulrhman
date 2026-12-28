// 241–250 · أدوات الصانع. Everything typed here stays in this browser.
import {stage,sheet,rnd,digits,copyText,LOCK,AVOID} from './kit.js';
import {groups,items} from './catalog.js?v=home-1';
import {store,save} from '../state.js';

const words=text=>text.trim().split(/\s+/).filter(w=>/[\p{L}\p{N}]/u.test(w));
const clock=sec=>digits(String(Math.floor(sec/60)).padStart(2,'0')+':'+String(Math.floor(sec%60)).padStart(2,'0'));
const list=(key,fallback)=>{const v=store(key,fallback);return Array.isArray(v)?v:fallback};
const text=(value,max)=>typeof value==='string'?value.slice(0,max):'';

// Arabic label on screen, English phrase in the prompt.
const fields=[
  ['size','حجم اللقطة',[['واسعة','wide establishing shot'],['متوسطة','medium shot'],['قريبة','close-up'],['قريبة جدًا','extreme close-up'],['من خلف الكتف','over-the-shoulder shot'],['من الأعلى','overhead bird’s-eye shot']]],
  ['lens','العدسة',[['24mm','24mm lens, deep focus'],['35mm','35mm lens'],['50mm','50mm lens, natural perspective'],['85mm','85mm lens, shallow depth of field'],['100mm ماكرو','100mm macro lens']]],
  ['move','حركة الكاميرا',[['ثابتة','locked-off camera'],['دفع بطيء للأمام','slow push-in'],['تراجع بطيء','slow pull-back'],['تتبّع جانبي','smooth lateral tracking'],['صعود هادئ','gentle crane up'],['دوللي زوم','dolly zoom, the subject keeps the same size while the background stretches']]],
  ['light','الإضاءة',[['مصباح مكتب واحد','a single warm desk lamp, deep shadows'],['ضوء من باب مفتوح','hard light through an open doorway, long floor shadow'],['نيون على أرض مبتلة','distant neon reflected on wet ground'],['قمر وضباب خفيف','cold moonlight through thin fog'],['خطوط ستارة على الجدار','light through window blinds striping the wall'],['أول الفجر','first blue light before dawn']]],
  ['place','المكان',[['ممرّ أرشيف','a dark archive corridor lined with metal drawers'],['مكتب ليلي','a quiet office at night'],['رصيف قطار فارغ','an empty train platform'],['سطح حيّ قديم','the rooftops of an old quarter'],['شارع بعد المطر','an empty street after rain'],['محطة وقود مهجورة','an abandoned desert petrol station']]],
  ['act','الفعل',[['يدخل ثم يتوقف','He steps into frame, stops, and looks at something off-screen.'],['يفتح درجًا','He slides a drawer open and pauses over what is inside.'],['يرفع رأسه ببطء','He slowly raises his head toward the light.'],['يمشي مبتعدًا','He walks away from camera at an even pace, coat moving with each step.'],['يضع ورقة ويمضي','He leaves a folded paper on the table and walks out of frame.'],['يلتفت','He turns his head toward a sound behind him.']]],
  ['face','التعبير',[['هدوء ومراقبة','calm and observant, almost no facial movement'],['شكّ خفيف','a slight narrowing of the eye, quiet doubt'],['تركيز','focused, steady gaze'],['حزن مكتوم','restrained sorrow held behind stillness']]],
  ['time','المدة',[['٤ ثوانٍ','4 seconds'],['٥ ثوانٍ','5 seconds'],['٨ ثوانٍ','8 seconds'],['١٠ ثوانٍ','10 seconds']]],
  ['ratio','المقاس',[['سينمائي 16:9','16:9'],['عريض 2.39:1','2.39:1'],['رأسي 9:16','9:16'],['مربع 1:1','1:1']]]
];

const seed=[
  ['المكان',['غرفة بريد في فندق أُغلق أمس','محطة ترام لم تُفتتح بعد','مكتبة تُنقل كتبها الليلة','عيادة أسنان في الطابق الأخير','ورشة ساعات تحت جسر','غرفة انتظار مطار صغير','مخزن أزياء مسرح مدرسي','كشك تصوير فوري','استراحة سائقي شاحنات','غرفة مراقبة متحف']],
  ['الغرض',['مفتاح نُحت عليه تاريخ لم يأتِ بعد','إيصال بخطّين مختلفين','صورة قُصّ منها شخص بعناية','شريط صوتي نصفه صمت','معطف في جيبه تذكرتان','دفتر حضور ينقصه يوم','ساعتان متطابقتان بتوقيتين','ظرف خُتم مرتين','مصباح يدوي بلا بطارية','قائمة أسماء واحدٌ منها مكرر']],
  ['القيد',['كل شيء يحدث خلال سبع عشرة دقيقة','لا أحد يرفع صوته','الشخصية الرئيسية لا تسأل سؤالًا مباشرًا','التيار مقطوع حتى المشهد الأخير','شخصان فقط يتكلمان','لا يغادر أحد الغرفة','المشاهد يعرف شيئًا لا تعرفه الشخصية','لا هواتف في المكان','كل شخصية تقول حقيقة ناقصة','الدليل ظاهر من اللقطة الأولى']],
  ['الانعطافة',['الغرض وُضع هناك ليُعثر عليه','من أبلغ عن الحادثة لم يكن في المكان','الترتيب صحيح والتاريخ خطأ','الشخص المفقود هو من طلب البحث','الشهود متفقون لأنهم سمعوا القصة من مصدر واحد','ما ظنناه سرقة كان إعادة','المكان نفسه في وقتين مختلفين','التهديد كان تحذيرًا','الدليل الناقص لم يوجد أصلًا','أحدهم حمى شخصًا آخر بسكوته']]
];

const fair=[
  ['ظهر الدليل على الشاشة قبل الكشف بمشهدين على الأقل؟','اعرض الدليل مبكرًا في لقطة تبدو عن شيء آخر.'],
  ['كان لوجود الدليل سبب مقنع وقت ظهوره؟','أعطه وظيفة عادية في مشهده الأول حتى لا يصرخ «أنا دليل».'],
  ['تصرّفت كل شخصية بما وصلها هي فقط؟','راجع من سمع ومن رأى. احذف أي تصرّف يعتمد على معلومة لم تصله.'],
  ['يبقى سلوك الشخصيات السابق منطقيًا بعد الكشف؟','أعد مشاهدة تصرفاتها وأنت تعرف الحقيقة. ما لا يستقيم يحتاج دافعًا.'],
  ['يستطيع مشاهد منتبه الوصول إلى الجواب؟','إذا كان الجواب يعتمد على معلومة محجوبة فهي خدعة. أظهر جزءًا منها.'],
  ['يغيّر الكشف معنى مشهد سابق؟','اختر مشهدًا واحدًا يُقرأ بطريقتين، قبل الكشف وبعده.']
];

const palette=[['أسود فحمي','#07080a'],['فحمي فاتح','#14161b'],['ذهبي معتّق','#b8935a'],['ذهبي مضيء','#eac68e'],['أبيض دافئ','#f4efe6'],['أزرق ثلجي','#9fdaf4'],['أحمر صدئ','#a33a2f']];
export function contrast(a,b){
  const lum=hex=>{
    const [r,g,u]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);
    return .2126*r+.7152*g+.0722*u;
  };
  const [x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);
  return (x+.05)/(y+.05);
}

export function mount(root,id,api){
  const s=stage(root,api);

  if(id===241){
    const pick=fields.map(()=>0);
    sheet(s,`<div class="v-form">${fields.map(([key,label,opts],i)=>`<label>${label}<select data-i="${i}" name="${key}">${opts.map(([ar],n)=>`<option value="${n}">${ar}</option>`).join('')}</select></label>`).join('')}</div>
      <textarea class="v-out" readonly dir="ltr" rows="11" aria-label="البرومبت بالإنجليزية"></textarea><p class="v-left">أرفق صورة رايفن المرجعية مع النص. القفل يصف الملامح المعتمدة ولا يغني عن الصورة.</p>`);
    const selects=s.all('select'),out=s.q('.v-out');
    function draw(){
      const [size,lens,move,light,place,act,face,time,ratio]=fields.map((f,i)=>f[2][pick[i]][1]);
      out.value=`${size[0].toUpperCase()+size.slice(1)}, ${lens}, ${move}. Setting: ${place}. Lighting: ${light}.\nAction: ${act} One event only, natural timing.\nExpression: ${face}.\nCinematic low-key look, charcoal black with aged gold and warm white accents, soft film grain. ${time}, ${ratio}.\n${LOCK}\n${AVOID}`;
    }
    selects.forEach((el,i)=>el.onchange=()=>{pick[i]=+el.value;draw()});
    s.add('مزيج جديد',()=>{selects.forEach((el,i)=>{pick[i]=rnd(fields[i][2].length);el.value=pick[i]});draw()});
    const state=document.createElement('span');state.setAttribute('role','status');
    s.add('انسخ البرومبت',async()=>{await copyText(out.value,state);s.finish('النص جاهز للصق: كاميرا، ضوء، فعل، تعبير، مدة، وقفل الملامح والممنوعات.')});
    s.controls.append(state);
    draw();
    return;
  }

  if(id===242){
    const shots=list('vault.shots',[]).filter(x=>x&&typeof x==='object').slice(0,60).map(x=>({size:text(x.size,20),text:text(x.text,140),sec:Math.min(120,Math.max(1,Number(x.sec)||4))}));
    const sizes=['واسعة','متوسطة','قريبة','تفصيلية','من الأعلى','وجهة نظر'];
    sheet(s,`<form class="v-form v-add"><label>الحجم<select>${sizes.map(x=>`<option>${x}</option>`).join('')}</select></label><label class="wide">ماذا نرى؟<input maxlength="140" required placeholder="يده تتوقف فوق الدرج"></label><label>ثوانٍ<input type="number" min="1" max="120" value="4" inputmode="numeric"></label><button>أضف اللقطة</button></form>
      <ol class="v-shots"></ol><p class="v-left" role="status"></p>`);
    const form=s.q('form'),[what,sec]=s.all('form input'),ol=s.q('.v-shots');
    const plain=()=>shots.map((x,i)=>`${i+1}. [${x.size}] ${x.text} (${x.sec} ث)`).join('\n');
    function draw(){
      ol.replaceChildren(...shots.map((x,i)=>{
        const li=document.createElement('li'),copy=document.createElement('span'),b=document.createElement('b');
        b.textContent=x.size+' · '+digits(x.sec)+' ث';copy.append(b,document.createTextNode(x.text));li.append(copy);
        const tool=(label,name,fn,off)=>{const t=document.createElement('button');t.type='button';t.textContent=label;t.ariaLabel=name+' اللقطة '+digits(i+1);t.disabled=!!off;t.onclick=()=>{fn();keep()};li.append(t)};
        tool('↑','ارفع',()=>shots.splice(i-1,0,shots.splice(i,1)[0]),!i);
        tool('×','احذف',()=>shots.splice(i,1));
        return li;
      }));
      const total=shots.reduce((n,x)=>n+x.sec,0);
      s.q('.v-left').textContent=shots.length?digits(shots.length)+' لقطات · مدة المشهد '+clock(total):'القائمة فارغة. ابدأ بلقطة تعرّف المكان.';
    }
    function keep(){
      const ok=save('vault.shots',shots);
      draw();
      if(!ok)return s.finish('تعذّر الحفظ على هذا الجهاز. انسخ القائمة قبل الخروج.',false);
      if(shots.length>=3)s.finish('ثلاث لقطات أو أكثر محفوظة على جهازك. صار عندك مشهد.');
    }
    form.onsubmit=e=>{
      e.preventDefault();
      if(!what.value.trim())return;
      if(shots.length>=60)return s.finish('ستون لقطة تكفي مشهدًا واحدًا. ابدأ مشهدًا آخر.',false);
      shots.push({size:s.q('select').value,text:what.value.trim(),sec:Math.min(120,Math.max(1,+sec.value||4))});
      what.value='';keep();what.focus();
    };
    const state=document.createElement('span');state.setAttribute('role','status');
    s.add('انسخ القائمة',()=>copyText(plain(),state));
    s.controls.append(state);
    draw();
    return;
  }

  if(id===243){
    const now=seed.map(([,opts])=>rnd(opts.length)),pinned=seed.map(()=>false);
    sheet(s,`<div class="v-note">تمرين كتابة مستقل عن قصص رايفن المنشورة. ثبّت ما أعجبك، وبدّل الباقي.</div>
      <div class="v-seed">${seed.map(([label],i)=>`<button type="button" data-i="${i}" aria-pressed="false"><small>${label}</small><b></b></button>`).join('')}</div>
      <label class="v-write">اكتب جملة الافتتاح<textarea rows="3" maxlength="400" placeholder="وصل الظرف قبل موعده بيوم."></textarea></label>`);
    const cards=s.all('.v-seed button');
    const draw=()=>cards.forEach((b,i)=>{b.lastChild.textContent=seed[i][1][now[i]];b.setAttribute('aria-pressed',String(pinned[i]))});
    cards.forEach((b,i)=>b.onclick=()=>{pinned[i]=!pinned[i];draw()});
    s.add('بدّل غير المثبّت',()=>{now.forEach((v,i)=>{if(!pinned[i])now[i]=(v+1+rnd(seed[i][1].length-1))%seed[i][1].length});draw()});
    const state=document.createElement('span');state.setAttribute('role','status');
    s.add('اعتمد البذرة',()=>{
      const line=s.q('textarea').value;
      if(words(line).length<5)return s.finish('اكتب جملة افتتاح من خمس كلمات على الأقل. الفكرة تبدأ حين تُكتب.',false);
      copyText(seed.map(([label,opts],i)=>label+': '+opts[now[i]]).join('\n')+'\n\n'+line.trim(),state);
      s.finish('بذرة وجملة. انسخهما إلى دفترك وأكمل قبل أن تبرد.');
    });
    s.controls.append(state);
    draw();
    return;
  }

  if(id===244){
    const said=fair.map(()=>null);
    sheet(s,`<div class="v-note">فكّر في مفاجأة تكتبها أو شاهدتها، وأجب عنها بصدق.</div>
      <ol class="v-fair">${fair.map(([q],i)=>`<li><span>${q}</span><button type="button" data-i="${i}" data-v="1" aria-pressed="false">نعم</button><button type="button" data-i="${i}" data-v="0" aria-pressed="false">لا</button><p hidden></p></li>`).join('')}</ol>
      <div class="v-scale" dir="ltr" aria-hidden="true"><i></i></div>`);
    s.all('.v-fair button').forEach(b=>b.onclick=()=>{
      const i=+b.dataset.i;said[i]=b.dataset.v==='1';
      const li=b.closest('li');
      li.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      const p=li.querySelector('p');p.hidden=said[i];p.textContent=said[i]?'':fair[i][1];
      const yes=said.filter(Boolean).length;
      s.q('.v-scale i').style.width=yes/6*100+'%';
      const left=said.filter(v=>v===null).length;
      if(left)return s.finish('بقي '+digits(left)+' من ٦.',false);
      s.finish(yes===6?'مفاجأة عادلة. من يعيد المشاهدة سيرى أنها كانت أمامه.':yes>=4?'قريبة. '+digits(6-yes)+' ملاحظات تحت الأسئلة تكفي لإصلاحها.':'المشاهد سيشعر أنه خُدع. ابدأ بالملاحظة الأولى، فغالبًا تُصلح غيرها.');
    });
    return;
  }

  if(id===245){
    const cuts=[];
    sheet(s,`<div class="v-note">افتح مشهدًا تحبه، واضغط مع كل قطع. ثمانية قطوع تكفي لقراءة الإيقاع.</div><button type="button" class="v-brake">قطع</button><div class="v-beats" dir="ltr" aria-hidden="true"></div><p class="v-left" role="status">أول ضغطة تبدأ العدّ.</p>`);
    const beats=s.q('.v-beats'),info=s.q('.v-left');
    function draw(){
      const gaps=cuts.slice(1).map((t,i)=>(t-cuts[i])/1000);
      if(!gaps.length){beats.replaceChildren();info.textContent=cuts.length?'بدأ العدّ.':'أول ضغطة تبدأ العدّ.';return}
      const max=Math.max(...gaps),avg=gaps.reduce((a,b)=>a+b)/gaps.length;
      beats.innerHTML=gaps.slice(-24).map(g=>`<i style="height:${Math.max(6,g/max*100)}%"></i>`).join('');
      info.textContent='لقطات: '+digits(gaps.length)+' · المتوسط '+digits(avg.toFixed(1))+' ث · الأقصر '+digits(Math.min(...gaps).toFixed(1))+' · الأطول '+digits(max.toFixed(1));
      if(gaps.length>=8)s.finish(avg<2?'إيقاع سريع. العين تلاحق ولا تتأمل: يناسب المطاردة.':avg<5?'إيقاع متوسط. كافٍ لقراءة الوجه ثم المضي.':'إيقاع متأنٍّ. اللقطة تترك للمشاهد وقتًا يشكّ فيه.');
    }
    s.q('.v-brake').onclick=()=>{cuts.push(performance.now());draw()};
    s.add('ابدأ من جديد',()=>{cuts.length=0;draw()});
    return;
  }

  if(id===246){
    let ink=4,ground=1;
    sheet(s,`<div class="v-swatch"><p>الحقيقة أمامك منذ البداية.</p><small>رايفن · الملف ٢٤٦</small></div><p class="v-hz" role="status"></p>
      ${[['لون النص','ink'],['لون الخلفية','ground']].map(([label,k])=>`<div class="v-row v-chips" data-k="${k}"><b>${label}</b>${palette.map(([name,hex],i)=>`<button type="button" data-i="${i}" style="--c:${hex}" title="${name}" aria-label="${label}: ${name}"></button>`).join('')}</div>`).join('')}`);
    const chips=s.all('.v-chips button');
    const ratio=()=>contrast(palette[ink][1],palette[ground][1]);
    function draw(){
      const box=s.q('.v-swatch'),r=ratio();
      box.style.color=palette[ink][1];box.style.background=palette[ground][1];
      s.q('.v-hz').textContent=digits(r.toFixed(1))+' : ١ · '+(r>=7?'ممتاز لكل النصوص':r>=4.5?'مناسب للنص العادي':r>=3?'للعناوين الكبيرة فقط':'لا يُقرأ');
      chips.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===(b.parentNode.dataset.k==='ink'?ink:ground))));
    }
    chips.forEach(b=>b.onclick=()=>{if(b.parentNode.dataset.k==='ink')ink=+b.dataset.i;else ground=+b.dataset.i;draw()});
    s.add('اعتمد الزوج',()=>{
      const r=ratio(),ok=r>=4.5;
      s.finish(ok?palette[ink][0]+' على '+palette[ground][0]+': زوج صالح للنص الطويل حسب معيار WCAG AA.':'النسبة أقل من ٤٫٥. مناسبة للزخرفة، والنص عليها يتعب القارئ.',ok);
    });
    draw();
    return;
  }

  if(id===247){
    let rate=1.9,run=0,at=-1;
    sheet(s,`<label class="v-write">نص التعليق<textarea rows="5" maxlength="4000">ثمّةَ أسئلةٌ لا تبحثُ عن جواب، بل عن شخصٍ يجرؤُ على سماعِه. وفي تلك الليلة، جلسَ أحدُهم أمامَ الباب، ولم يطرقه.</textarea></label>
      <p class="v-hz" role="status"></p><div class="v-prompter" aria-live="off"></div>`);
    const area=s.q('textarea'),view=s.q('.v-prompter');
    // Pauses are estimates: a short breath at a comma, a longer one at the end of a sentence.
    const rest=w=>/[.!؟…]$/.test(w)?.65:/[،؛,:]$/.test(w)?.35:0;
    const all=()=>words(area.value);
    const total=()=>all().reduce((n,w)=>n+1/rate+rest(w),0);
    function draw(){
      const n=all().length;
      s.q('.v-hz').textContent=n?digits(n)+' كلمة ≈ '+digits(Math.max(1,Math.round(total())))+' ثانية':'اكتب النص أو الصقه';
    }
    function stop(){run++;at=-1;play.textContent='شغّل المُلقّن'}
    area.oninput=()=>{stop();view.replaceChildren();draw()};
    s.range('سرعة الإلقاء',14,30,19,x=>{rate=x/10;draw()});
    const play=s.add('شغّل المُلقّن',()=>{
      if(at>=0)return stop();
      const ws=all();
      if(ws.length<5)return s.finish('خمس كلمات على الأقل ليعمل المُلقّن.',false);
      const mine=++run;at=0;play.textContent='أوقف';
      view.replaceChildren(...ws.flatMap(w=>{const el=document.createElement('span');el.textContent=w;return [el,document.createTextNode(' ')]}));
      (function step(){
        if(mine!==run)return;
        const prev=view.children[at-1];if(prev)prev.className='said';
        const el=view.children[at];
        if(!el){stop();return s.finish('انتهى الإلقاء. إن سبقتَ المُلقّن فاخفض السرعة: صوت رايفن لا يستعجل.')}
        el.className='now';
        view.scrollTop=el.offsetTop-view.clientHeight/2;
        const wait=1/rate+rest(ws[at]);at++;
        s.timer(step,wait*1000);
      })();
    });
    draw();
    return;
  }

  if(id===248){
    const heads=['وسيلة','دافع','فرصة'];
    const rows=list('vault.matrix',[]).filter(r=>r&&typeof r==='object').slice(0,8).map(r=>({name:text(r.name,40),has:heads.map((_,i)=>!!r.has?.[i])}));
    while(rows.length<3)rows.push({name:'',has:[false,false,false]});
    sheet(s,`<div class="v-note">التوتر والصمت لا خانة لهما هنا. علّم ما ثبت فقط.</div><div class="v-matrix"></div>`);
    const keep=()=>{if(!save('vault.matrix',rows))s.finish('تعذّر الحفظ على هذا الجهاز.',false)};
    function draw(){
      s.q('.v-matrix').replaceChildren(...rows.map((row,r)=>{
        const line=document.createElement('div');line.className='v-row';
        const input=document.createElement('input');
        input.value=row.name;input.maxLength=40;input.placeholder='الاسم '+digits(r+1);input.ariaLabel='اسم المشتبه به '+digits(r+1);
        input.oninput=()=>{row.name=input.value;keep()};
        line.append(input,...heads.map((h,i)=>{
          const b=document.createElement('button');b.type='button';b.textContent=h;
          b.setAttribute('aria-pressed',String(row.has[i]));
          b.onclick=()=>{row.has[i]=!row.has[i];b.setAttribute('aria-pressed',String(row.has[i]));keep()};
          return b;
        }));
        return line;
      }));
    }
    s.add('اسم آخر',b=>{if(rows.length<8)rows.push({name:'',has:[false,false,false]});b.disabled=rows.length>=8;draw()});
    s.add('استخلص',()=>{
      const named=rows.filter(r=>r.name.trim());
      if(named.length<3)return s.finish('أدخل ثلاثة أسماء على الأقل. اسمان مقارنة، وثلاثة تحقيق.',false);
      const full=named.filter(r=>r.has.every(Boolean));
      if(full.length===1)return s.finish(full[0].name.trim()+' وحده يجمع الثلاث. هذا ترجيح يحتاج دليلًا، وليس حكمًا.');
      s.finish(full.length?digits(full.length)+' أسماء تجمع الثلاث. ابحث عن واقعة تستبعد أحدهم.':'لا أحد يجمع الثلاث. إمّا معلومة ناقصة، أو أكثر من شخص شارك.');
    });
    s.add('امسح الجدول',()=>{rows.splice(0,rows.length,...[0,1,2].map(()=>({name:'',has:[false,false,false]})));keep();draw();s.finish('الجدول فارغ.',false)});
    draw();
    return;
  }

  if(id===249){
    let left=17*60,tick=0;
    sheet(s,`<output class="v-hz v-clock">${clock(left)}</output><label class="v-write">المسودة<textarea rows="11" maxlength="20000" placeholder="لا تحذف شيئًا قبل أن ينتهي الوقت."></textarea></label><p class="v-left" role="status"></p>`);
    const area=s.q('textarea');
    area.value=text(store('vault.sprint',''),20000);
    function count(kept=true){
      const n=words(area.value).length;
      s.q('.v-left').textContent=digits(n)+' كلمة'+(n&&kept?' · محفوظة على هذا الجهاز':kept?'':' · تعذّر الحفظ، انسخها قبل الخروج');
      return n;
    }
    area.oninput=()=>{if(count(save('vault.sprint',area.value))>=50)s.finish('خمسون كلمة على الورق. أكمل ما بقي من الوقت.')};
    const go=s.add('ابدأ العدّ',()=>{
      if(tick){clearInterval(tick);tick=0;go.textContent='تابع العدّ';return}
      go.textContent='أوقف مؤقتًا';area.focus();
      tick=s.timer(()=>{
        s.q('.v-clock').textContent=clock(--left);
        if(left<=0){clearInterval(tick);tick=0;left=17*60;go.textContent='جولة جديدة';s.finish('انتهت السبع عشرة دقيقة. كتبت '+digits(words(area.value).length)+' كلمة.',words(area.value).length>=50)}
      },1000,true);
    });
    s.add('نزّل المسودة',()=>{
      if(!area.value.trim())return s.finish('المسودة فارغة.',false);
      const a=document.createElement('a'),link=URL.createObjectURL(new Blob(['\ufeff'+area.value],{type:'text/plain;charset=utf-8'}));
      a.href=link;a.download='raven-17-minutes.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(link),4000);
    });
    count();
    return;
  }

  if(id===250){
    const won=api.wins();
    sheet(s,`<div class="v-note">خمسون نافذة، خمسة طوابق. كل ملف تنجزه يضيء نافذته.</div>
      <div class="v-tower">${groups.map(([,name],g)=>{
        const floor=items.slice(g*10,g*10+10),n=floor.filter(x=>won.has(x.id)).length;
        return `<section><h2>${name} <bdi>${n===10?'مكتملة':digits(n)+' / ١٠'}</bdi></h2><div>${floor.map(x=>`<a href="#entry-${x.id}" class="${won.has(x.id)?'lit':''}" title="${x.title}" aria-label="${x.title}${won.has(x.id)?'، منجز':''}">${x.id}</a>`).join('')}</div></section>`;
      }).join('')}</div>`);
    const n=won.size;
    const rank=n>=50?'العمارة كلها مضاءة. لم يبقَ ظلّ لم تفتحه.':n>=25?'نصف العمارة مضاء. تستطيع أن تقرأ المدينة من هنا.':n?'أضأت '+digits(n)+' من ٥٠. تكتمل اللوحة عند النافذة الخامسة والعشرين.':'العمارة مظلمة. ابدأ بأي نافذة.';
    s.finish(rank,n>=25);
    const next=items.find(x=>x.id!==250&&!won.has(x.id));
    if(next)s.add('افتح التالي: '+next.title,()=>{if(window.RavenInside)window.RavenInside.go('entry-'+next.id);else location.hash='#entry-'+next.id});
  }
}

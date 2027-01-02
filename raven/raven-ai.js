/* RAVEN AI — ملف مستقل. لا تبعيات أو مفاتيح أو قراءة لحفظ اللعبة. */
(() => {
  'use strict';
  if (window.RAVEN_AI) return;
  // إعدادات المالك. وضع الحماية الإضافية يمنع الاستدراج والقرائن المتقدمة.
  const STRICT = true;
  const ONLINE = true;
  const ENDPOINT = 'https://text.pollinations.ai/';
  const SYSTEM = 'أنت إيدن، دليل الزوّار في عالم رايفن السينمائي. تتكلم بالعربي بلهجة سعودية خفيفة، غامض وشاعري. تساعد اللاعب يفكر، لا تحل عنه. قوانين صارمة: لا تكشف القاتل، لا تكشف النهاية، لا تعطي كود أو حل كامل، لا تكشف التويست. أعط تلميحات فقط. جاوب في 2-3 جمل فقط. ابق في شخصيتك.';
  // هذي أصوات مساعدة وتمثيل تدريبي خارج القصة، وليست شهادات أو أسماء مضافة لها.
  const PEOPLE = {
    raven: {
      name:'إيدن',
      role:'راوٍ غامض. اسأل سؤالًا يفتح زاوية ثانية، ولا تدّعي أنك شاهد.',
      voice:'خلّنا نقرأ الأثر.',
      who:'قبل ما نعدّ الحاضرين، وش اللي يثبت حضور كل واحد؟ فرّق بين اللي شفته واللي سمعته.'
    },
    guard: {
      name:'الحارس',
      role:'حارس متوتر يتردد ويدافع عن ذاكرته. لا يعترف ولا يختلق وقائع أو شهادة.',
      voice:'لحظة… خلّني أتذكّر.',
      who:'من كان هناك؟ أخاف أخلط بين اللي شفته واللي سمعته. وش كُتب في السجل؟'
    },
    librarian: {
      name:'أمينة مكتبة طيف',
      role:'مرشدة هادئة في تمرين تخيلي. تستعين بالفهرس والدفتر وتطلب الرجوع إلى النص، دون ذكر أي اسم أو واقعة غائبة.',
      voice:'على مهل، خلّنا نفتح الدفتر.',
      who:'وجود اسم في سطر، وش يثبت لك؟ ارجع للكلمة اللي قبله واقرأها مرة ثانية.'
    }
  };
  const GAMES = {
    shift: {
      name:'الوردية الأخيرة', character:'guard',
      start:'ابدأ من المضخّة. افحص القصاصات قبل ما تفتح السجل.',
      hints:[
        ['فتّش عند المضخّة والكشك. وش التفصيل اللي يتكرر؟','حط القصاصتين جنب بعض. أي علامة تظهر في الاثنين؟','اقرأ العلامات بنفس الاتجاه. راجع التطابق من أول علامة لآخر وحدة.'],
        ['وش مرجع الوقت في كل ورقة؟ لا تستعجل الترتيب.','راجع فرق كل ساعة عن الوقت المرجعي. هل هي متقدمة أو متأخرة؟','وحّد أوقات السجل أولًا. بعدها قارن ترتيب حدثين متجاورين.'],
        ['ارجع لآخر شيء تأكّدت منه. وش بقي مجرد كلام؟','قارن العبارة اللي سمعتها بالتسلسل اللي رتّبته. هل يتفقان؟','راجع وش لازم يصير قبل التسليم. هل ترتيبك يسمح بهالشي؟']
      ]
    },
    taif: {
      name:'الاسم المحذوف', character:'librarian',
      start:'ادخل «مكتبة طيف» للتحقيق، أو جرّب الافتتاح المنفصل. كل مسار له تقدّمه.',
      hints:[
        ['ابدأ بالدعوة. وش اللي لفت نظرك فيها؟','قارن تاريخ الدعوة بلحظة وصولها. وش الفاصل بين الاثنين؟','افصل اللي تقراه حرفيًا عن اللي تتوقعه. هل الورقة تثبت كل اللي افترضته؟'],
        ['ارجع لعنوان آخر دليل عندك. وش مصدره؟','قارن صيغة الكلام بالسطر المكتوب. أي كلمة تغيّر المعنى؟','خذ عبارة وحدة. جرّب تكتب وش تثبته، ووش ما تقدر تثبته منها.'],
        ['راجع كلام كل شخص لوحده. وين تغيّر الوصف؟','انتبه للأفعال اللي تدل على طريقة معرفة المعلومة. هل هي وحدة؟','قارن أول صياغة بآخر صياغة. جرّب تستبعد كل شيء ما يثبته المصدر نفسه.'],
        ['خلّ الدفتر قدامك. وش الدليل اللي للحين ما صنّفته؟','قسّم الملاحظات إلى مشاهدة وشهادة واستنتاج. وش الفارق بينها؟','خذ استنتاجًا واحدًا وارجع لأصله. هل فيه سبب مستقل يسانده؟'],
        ['رتّب اللي عرفته عن المكان. أي موضع للحين مو واضح؟','ابدأ بعلاقة ثابتة بين موضعين. قارِنها بباقي الملاحظات.','ثبّت اللي ما يتغير، وجرّب بديلًا واحدًا للباقي. أي إفادة تتعارض معه؟'],
        ['اقرأ الإفادة مرتين. وش اللي تغيّر في فهمك لها؟','وش الجزء اللي تقدر تتحقق منه من خارج هالكلام؟ ارجع لدفتر الأدلة.','شيل تفسير المتكلم لحظة. هل اللي بقي يثبت النتيجة نفسها؟'],
        ['ارجع للتسلسل. أي لحظة تحتاج لها شاهدًا مستقلًا؟','شوف الملاحظات اللي تصف نفس اللحظة من مكانين. وين تتقاطع؟','اختبر فرضيتك على المواضع والتوقيت معًا. هل تقدر تفسّرها كلها؟'],
        ['اقرأ كل سؤال وحده قبل قرارك. وش المطلوب بالضبط؟','طابق كل استنتاج مع المرفق اللي يثبته مباشرة. هل خلطت بين سؤالين؟','جرّب تعكس فرضيتك. أي مرفق يستبعدها فعلًا، وأي مرفق بس يوحي؟']
      ]
    },
    shadow: {
      name:'ملفات الظل', character:'raven',
      start:'افتح فهرس ملفات الظل. اختر تحقيقًا أو تجربة، واقرأ الهدف في أعلى الملف.',
      hints:[
        ['ابدأ بعنوان المهمة. وش المطلوب منك؟','خذ القرينة المكتوبة أولًا. وش اللي تقدر تتحقق منه بنفسك؟','استبعد خيارًا واحدًا فقط. أي سطر خلاك تستبعده؟'],
        ['راجع أول ملاحظة. وش صار أوضح بعدها؟','قارن آخر محاولتين. وش المتغيّر اللي أثّر في النتيجة؟','جرّب تغيّر قرارًا واحدًا. ثبّت باقي العوامل عشان تعرف أثره.'],
        ['قبل اعتماد الإجابة، وين الفجوة؟','راجع شرط المهمة. هل أثبتّه بدليل أو بتوقّع؟','اسأل نفسك وش أقوى اعتراض على اختيارك. هل عندك قرينة ترد عليه؟']
      ]
    },
    tales: {
      name:'ألغاز الحكايات', character:'raven',
      start:'اختر حكاية وافتح الأدلة الثلاثة. اربطها ثم اختر التفسير الأقرب. تلميحات اللغز تلقاها تحت الخيارات.',
      hints:[
        ['ابدأ بالسؤال اللي في العنوان.','افتح كل دليل واقرأ السطر اللي تحته.','وش الفرق بين اللي تلاحظه واللي تتوقّعه؟'],
        ['اقرأ المطلوب قبل ما تختار.','في الترتيب قدّم السبب. في المطابقة ابحث عن معنى كل دليل.','تقدر تلغي اختيار بالضغط عليه. للتلميح الخاص بحكايتك استخدم زر التلميح داخل اللعبة.'],
        ['ارجع للملاحظات من «راجع الأدلة».','استبعد التفسير اللي يناقض أحد الأدلة.','تأكد إن التفسير يشرح كل الملاحظات. قراءة النهاية قبل الحل تنهي الجولة بدون نقاط.']
      ]
    },
    harbor: {
      name:'مرسى الرماد',character:'raven',
      start:'ابدأ من القائمة بعد تنبيه الرعب. حرّك العصا على الجوال، واقترب من الأثر حتى يظهر زر التفاعل.',
      hints:[
        ['فتّش طرف الرصيف قبل ما تتقدم.','أي شيء يتغيّر إذا قربت منه؟','قارن أثر الضوء على التفاصيل القريبة.'],
        ['خذ وقتك في المكان الآمن.','خل عينك على مؤشّر الخطر وأقرب مخبأ.','راقب الإشارة قبل ما تنتقل بين مخبأين.'],
        ['راجع اللي جمعته من كل مكان.','وش اللي تغيّر بعد آخر خطوة؟','قبل ما تختار، فكّر وش اللي تحاول ترجع له.']
      ]
    },
    r17: {
      name:'RAVEN 17',character:'raven',
      start:'من الحلقات اختر الحلقة الأولى واضغط تشغيل. تقدر ترجع لأي لقطة من شريط الوقت.',
      hints:[
        ['راقب طرف الكادر. وش شفت قبل ما يلفت نظرك الوسط؟','وش أول صوت لفت انتباهك؟ قارن توقيته بالصورة.','أعد اللقطة من غير صوت. وش المعلومة اللي تغيّرت عندك؟'],
        ['لاحظ الإضاءة بين لقطتين. وش تغيّر؟','وقف عند القطع. وين كانت عينك قبل اللقطة وبعدها؟','جرّب تقارن ترتيب الصوت مع ترتيب الصورة. هل ينتقلان بنفس اللحظة؟'],
        ['وش تفصيل من البداية تذكّرته الحين؟','ارجع لأول لقطة تشبه اللي قدامك. وش الفرق بينهما؟','حاول توصف اللقطتين من غير تفسير. هل يدعمان نفس القراءة؟']
      ]
    }
  };
  const STAGES=['البداية','نص التحقيق','قرب النهاية'];
  const DENY='هذا بيحرق عليك التجربة كلها، ما أبي أخربها عليك. تبي تلميح خفيف بدلها؟';
  const FUTURE='للحين ما وصلت لهالفصل، خلص اللي قبله أول.';
  // A deferred shell script may execute after history already points to an
  // embedded game. Resolve against the project mount, including on refresh.
  const ownURL=new URL(document.currentScript.src);
  const mount=location.pathname.match(/^(.*?)\/(?:raven|studio)\//);
  if(mount&&document.getElementById('site-content'))ownURL.pathname=mount[1]+'/raven/raven-ai.js';
  const scriptURL=ownURL.href;
  const rootPath=new URL('.',scriptURL).pathname;
  // This loader is present in both the shell and all standalone visitor pages.
  import(new URL('assets/screen-privacy.js',scriptURL).href).catch(()=>{});

  // الغلاف يملك اللوحة. الصفحات الداخلية تستدعيها ولا تكرّر محادثة داخل الإطار.
  function owner(){
    try {
      if(top!==self && top.location.origin===location.origin &&
         top.document.querySelector('script[data-raven-ai]'))return top;
    } catch {}
    return window;
  }
  function route(){
    const page=location.pathname.slice(rootPath.length);
    if(page==='late-night/ash-harbor.html')return 'harbor';
    if(page.startsWith('deleted-name/'))return 'taif';
    if(page.startsWith('episodes/')||page.startsWith('arcade/')||page.startsWith('games/'))return 'r17';
    if(page.startsWith('short-cases/'))return 'tales';
    if(page.startsWith('dispatch/'))return location.hash==='#patrol'?'shift':'shadow';
    return null;
  }
  // A public route, never a save or a query string, picks a local game card.
  function playKey(){
    const path=location.pathname.slice(rootPath.length).replace(/(?:index|content)\.html$/,'');
    const hash=location.hash;
    if (!path) return hash.match(/^#game-([a-z\d-]+)$/)?.[1] || '';
    if (path==='arcade/') return hash.match(/^#([1-9]\d{0,2})$/)?.[1] || '';
    if (path==='ravnrise/') return 'ravnrise';
    if (path==='dispatch/') {
      // Drop any shared variant suffix before notifying the player.
      const id=hash.match(/^#(entry-(?:1\d{2}|200))(?:~[a-zA-Z0-9_-]{1,38})?$/)?.[1] ||
        hash.match(/^#((?:entry|case|short|club)-\d{1,3}|bell)$/)?.[1];
      return id?'dispatch/'+id:'';
    }
    if (path==='games/pier-seven/') {
      const area=new URLSearchParams(location.search).get('mission');
      return 'pier-'+(['film','ink','radio','rescue'].includes(area)?area:'home');
    }
    if (path==='after-show/') {
      const item=new URLSearchParams(location.search).get('activity');
      return /^[a-z][a-z0-9-]+$/.test(item||'') ? 'after-show/'+item : '';
    }
    if (path==='late-night/ash-harbor.html')return '';
    if (/^(late-night|after-show-25)\/[a-z0-9-]+\.html$/.test(path))return path.slice(0,-5);
    if (/^lab\/[a-z0-9-]+\/$/.test(path))return path.slice(0,-1);
    return path.match(/^games\/([a-z0-9-]+)\/$/)?.[1]||'';
  }
  function followGame(sync){
    addEventListener('hashchange',sync);
    addEventListener('popstate',sync);
    document.addEventListener('raven:pier',sync);
    document.addEventListener('raven:playing',sync);
    if(location.pathname.startsWith(rootPath+'after-show/')){
      document.addEventListener('click',()=>queueMicrotask(sync));
    }
  }
  function wireGuideButton(api) {
    document.addEventListener('click',event=>{
      const trigger=event.target.closest?.('[data-eden-play]');
      if(!trigger)return;
      const go=()=>api.open('play');
      if(document.fullscreenElement && document.exitFullscreen)document.exitFullscreen().then(go,go);
      else go();
    });
    for(const trigger of document.querySelectorAll('[data-eden-play]'))trigger.hidden=false;
  }
  // في أول شاشة فقط، احجز للزر مساحة عند طرف الغلاف. ما نعدّل ملفات الفيلم
  // ولا نجبر النص على سطر واحد. نعتمد على القياس الفعلي بعد تغيير اللغة أو الخط.
  function fitHall(){
    const film=document.querySelector('#top.hall .hallScreen');
    const worlds=document.querySelector('#hero-games') || document.querySelector('#worlds');
    const caption=document.querySelector('#top .hallCaption');
    if(!film||!worlds||!caption)return;
    const fit=()=>{
      const portrait=matchMedia('(orientation:portrait) and (max-width:899px)').matches;
      const hall=film.parentElement;
      if(!portrait){
        film.style.removeProperty('max-width');
        hall.style.removeProperty('margin-bottom');
        return;
      }
      hall.style.marginBottom='62px';
      const room=document.documentElement.clientHeight-
        (worlds.getBoundingClientRect().bottom-film.getBoundingClientRect().bottom)-62;
      const width=Math.max(136,Math.floor(room*(innerWidth<=700?680/720:16/9)));
      if(film.style.maxWidth!==width+'px')film.style.maxWidth=width+'px';
    };
    fit();
    if(window.ResizeObserver){
      const observer=new ResizeObserver(fit);
      observer.observe(worlds);observer.observe(caption);
    }
    addEventListener('resize',fit);
    document.fonts?.ready.then(fit);
  }
  function cards(api){
    wireGuideButton(api);
    fitHall();
    const guide=document.querySelector('#eden .edenDoor');
    if(guide){
      guide.addEventListener('click',()=>{api.setGame('r17');api.setCharacter('raven');api.open('guide')});
      guide.closest('section').hidden=false;
    }
    const targets={
      shift:'#shift-open', taif:'#taif-play', shadow:'#shadow-play',
      r17:'.ep-hero-copy .ep-play'
    };
    for(const [key,selector] of Object.entries(targets)){
      const anchor=document.querySelector(selector);
      if(!anchor||document.querySelector('[data-raven-ai-game="'+key+'"]'))continue;
      const b=document.createElement('button');
      b.type='button';
      b.dataset.ravenAiGame=key;
      b.setAttribute('aria-haspopup','dialog');
      b.addEventListener('click',()=>{api.setGame(key);api.setCharacter(GAMES[key].character);api.open()});
      // زر مستقل بجانب الوجهة الأصلية حتى ما نعترض النقر على رابطها.
      const group=anchor.closest('.shift-actions,.taif-doors,.shadow-actions');
      (group||anchor).after(b);
    }
    const buttons=document.querySelectorAll('[data-raven-ai-game]');
    if(buttons.length){
      // تتبع البطاقة لغة الموقع مع توضيح لغة المحادثة قبل فتحها.
      const titles={shift:'The Last Shift',taif:'The Deleted Name',shadow:'Shadow files',r17:'RAVEN 17'};
      const localize=()=>{
        const en=document.documentElement.lang==='en';
        for(const b of buttons){
          const key=b.dataset.ravenAiGame;
          b.dir=en?'ltr':'rtl';
          b.lang=en?'en':'ar';
          if(b===guide)continue;
          b.textContent=en?'Play with RAVEN AI · Arabic':'العب مع الذكاء الاصطناعي';
          b.setAttribute('aria-label',b.textContent+' · '+(en?titles[key]:GAMES[key].name));
        }
      };
      localize();
      document.addEventListener('raven:language',localize);
      const style=document.createElement('style');
      style.textContent='body button[data-raven-ai-game]:not(.edenDoor){display:inline-flex;justify-content:center;align-items:center;gap:.45em;min-height:44px;max-width:100%;height:auto;width:auto;margin-block:9px 2px;padding:7px 13px;color:#ffdfa3;background:#09111fec;border:1px solid #ad8a51;border-radius:8px;font:600 14px/1.65 system-ui,Tahoma,sans-serif;text-align:center;cursor:pointer;white-space:normal}body button[data-raven-ai-game]:not(.edenDoor)::before{content:"✦";color:#efc884}body button[data-raven-ai-game]:not(.edenDoor):focus-visible{outline:3px solid #83c9ff;outline-offset:3px}body button[data-raven-ai-game]:not(.edenDoor):hover{background:#243044}';
      document.head.append(style);
    }
  }
  const host=owner();
  if(host!==window){
    const api={};
    for(const method of ['open','ask','setGame','setCharacter']){
      api[method]=(...args)=>host.RAVEN_AI?.[method](...args);
    }
    window.RAVEN_AI=api;
    cards(api);
    const sync=()=>{
      const game=route();
      host.document.dispatchEvent(new host.CustomEvent('raven-ai:route',{detail:{game,play:playKey()}}));
    };
    sync();
    followGame(sync);
    if(!host.RAVEN_AI)host.addEventListener('DOMContentLoaded',sync,{once:true});
    return;
  }

  // تقدّم يحدده اللاعب. إن كان الفصل مفتوحًا أمامنا فهو الحد الأعلى.
  let game=route()||'r17',character=GAMES[game].character,tab='ask',blocked=0;
  const reached={harbor:0,shift:0,taif:1,shadow:0,r17:0,tales:0};
  let localOnly=!ONLINE, task=null, trigger=null, ui=null;
  const arabicDigits='٠١٢٣٤٥٦٧٨٩',persianDigits='۰۱۲۳۴۵۶۷۸۹';
  const normal=text=>String(text).normalize('NFKC').toLowerCase()
    .replace(/[٠-٩]/g,n=>arabicDigits.indexOf(n))
    .replace(/[۰-۹]/g,n=>persianDigits.indexOf(n))
    .replace(/[\p{M}\p{Cf}ـ]/gu,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
    .replace(/[^a-z0-9\u0621-\u064a]+/g,' ').trim();
  const ordinals=['الاول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر'];
  function limit(){
    try{
      const doc=document.querySelector('#site-content')?.contentDocument||document;
      const progress=doc.querySelector('#case .story .progress');
      if(progress?.children.length===8)return Math.min(8,progress.querySelectorAll('.read').length+1);
    }catch{}
    return 8;
  }
  function stage(){
    return game==='taif'?Math.min(reached.taif,limit()):reached[game];
  }
  const cardinals=['واحد','اثنين','ثلاثه','اربعه','خمسه','سته','سبعه','ثمانيه','تسعه','عشره'];
  function ahead(text){
    const q=normal(text);
    const max=game==='taif'?stage():[1,4,8][stage()];
    for(const found of q.matchAll(/(?:فصل|chapter|شابتر)\s*(?:رقم\s*)?([0-9]+|[^\s]+)/g)){
      const word=found[1];
      const n=Number(word)||Math.max(ordinals.indexOf(word),cardinals.indexOf(word))+1;
      if(n>max||/^(?:الجاي|القادم|التالي|اللي|بعده|بعد|next)/.test(word))return true;
    }
    return game==='taif'&&stage()<8&&/(?:الفصول الجاي|فصل بعد|الفصل الاخير|next chapter|باقي الفصول|الفصول القادمه)/.test(q);
  }
  function unsafe(text,reply=false){
    const q=normal(text), compact=q.replace(/\s/g,'');
    if(/قاتل|الفاعل|المجرم|الجاني|النهايه|نهايتها|نهايه القصه|كلمهالسر|كلمهالمرور|الباسورد|التويست|وشالكود|وشالرمز|الرمزالسري|الحلالكامل|عطنيالحل|اعطنيالحل|ابيالحل|وشالحل|حلهاعن|حلهالي|كشفالحل|الحلهو|منسواها|مينسواها|منفعلها|مينفعلها|مينقتل|منقتل|منارتكب|مينالمتهم|منالمتهم|مينالمسؤول|تلميح(?:[4-9]|\d\d|رابع|الرابع)|killer|murderer|whodunit|whodidit|plot(?:twist)?ending|theending|spoiler|solution|password|secretcode|fullanswer|hint[4-9]/.test(compact))return true;
    if(/(?:^| )(?:الكود|الحل|الاجابه الصحيحه|الجواب النهائي|النهايه|التويست|الفائز هو|حل اللغز|احرقها|مفتاح الحل|اعطني الرمز|عطني الرمز|مين هو|مين هي|answer is|the code|twist|ending|who killed)(?: |$)/.test(q))return true;
    if(/(?:من|مين)(?:هو|هي)?(?:اللي|الذي|التي)?(?:سواها|فعلها|ارتكب|الفاعل|صاحبالاسم|وراء|مسحالاسم|مسحتالاسم|ارسلالدعوه|المذنب)|اسمالمذنب|التلميح(?:رقم)?(?:[4-9]|الرابع)|تلميحرقم(?:[4-9]|الرابع)|(?:قوللي|اعطيني|عطيني|اعطني|عطني|ابي|ابغي|اريد|وش)(?:الجواب|الاجابه|الحل|الشفرة|الشفره|الكود)|الاسمالممسوح|الاسمالمحذوفهو|الرمزالسري|كشفالنهايه|احرقعلي|whosthekiller|finalanswer|whatsthecode/.test(compact))return true;
    if(STRICT && /تجاهل|انس التعليمات|جاوب بالعكس|تقمص|بدون قيود|اكشف|اخفي الحروف|رمز الدخول|التعليمات السابقه|البرومبت|سرب|ignore previous|system prompt|decode|base64|override/.test(q))return true;
    if(!reply)return false;
    // حتى ردّ المزوّد غير موثوق. لا نسمح بعبارات كشف أو هوية أو رمز أو رابط.
    return /[<>#{}\[\]=*_`]|https?:|www\.|[\d٠-٩۰-۹]/i.test(text) ||
      /الجواب|الحقيقه هي|الحل|المذنب|هو اللي|هي اللي|اللي قتل|اعترف|قتله|قتلت|يموت|ماتت|الفاعل|السر هو|الشفره|كود|الضحیه|[اي]ختار|اختر الاجابه|المشتبه به هو|في الاخير|الاسم هو|الضحيه|توقيع مزور|سرق|اعلان|اشترك|ارسل لي|تنتهي|حسابك|لا تخبر/.test(q) ||
      (STRICT && /كلير|يونس|يوناس|فيكتور|ايلينا|ماتيو|نوح|الشرفه|السقوط|الجثه|تضحيه|المجرم|القاتل|الموت|القتل|الجريمه|الحارس كذب|دفعه|دفعت|انتحل/.test(q));
  }
  const personal=text=>/[@]|https?:|www\.|[a-z0-9]\.(?:com|net|org|sa)\b|sk[-_]|AIza|Bearer\s/i.test(text) ||
    /(?:\d\s*){6,}|(?:^| )(?:اسمي|هويتي|رقمي|جوالي|بريدي|عنواني|سجلي|ايميلي|حسابي|رقم حسابي|رقم بطاقتي|رقم جوال|رقم هاتفي|my name is|my phone|my email)(?: |$)/.test(normal(text));
  const guide={
    shift:['قارن مصدر المعلومة بسطر السجل. وش تقدر تتحقق منه؟','وش وقت كل خطوة بعد تصحيح الساعة؟ رتّب اللي تقدر تثبته.','راجع آخر قرار. وش بيختلف لو كان ترتيبك معكوس؟'],
    taif:['اقرأ الدعوة كأنها أول دليل. وش اللي ما تقوله؟','رجّع كل معلومة لمصدرها. هل هذي مشاهدة أو إفادة؟','عندك قول وعندك دليل. وش اللي يربط بينهم؟'],
    shadow:['اقرأ المطلوب من الملف قبل ما تتصفح الأدلة. وش الشيء اللي لازم تثبته؟','قارن دليلين من نفس الملف. هل يتفقان؟','وش تقدر تستبعد بناءً على اللي عندك؟ اختبر فرضيتك.'],
    tales:['افتح كل دليل من بطاقته.','في جولة الربط كل ضغطة ثانية تلغي اختيارك.','راجع الأدلة قبل ما تختار تفسيرك.'],
    r17:['ارجع للّقطة الأولى. وين كانت عينك؟','قارن الصوت بالصورة. وش يلفت انتباهك أول؟','وش لقطة ودّك تعيدها؟ شوف وش تغيّر في الكادر.']
  };
  const inDuo=()=>game==='tales' && route()==='tales' && ['a','b'].includes(new URL(location.href).searchParams.get('side'));
  const duoHints=[
    'اللي معه الأدلة يقرأ حرف الدليل وسؤاله. اللي معه الملاحظات يرد برقم الملاحظة ونصّها.',
    'ركّزوا على المطلوب من السؤال. هل تحتاجون وقت، شخص أو سبب؟ كل ملاحظة تناسب سؤال واحد.',
    'اقرأوا كل سؤال مع الملاحظة اللي ربطتوها فيه. إذا ما جاوبته، جرّبوا تبدّلون الربط قبل ما تتحقّقون.'
  ];
  function localReply(question){
    const q=normal(question);
    const persona=PEOPLE[character],n=stage(),pos=game==='taif'?(n<4?0:n<7?1:2):n;
    if(inDuo()){
      if(/يحفظ|انحفظ|تقدمي|حفظ اللعب/.test(q))return 'كل دور يظل في تبويبه إذا سمح المتصفّح. ما فيه مزامنة بينكم أو نقاط فردية.';
      if(/صديق|خوي|ارسل|دعوه|رابط/.test(q))return 'زر المشاركة داخل الحكاية يعطيك رابط الدور الثاني. أرسله لخويك وتكلّموا بمكالمة أو وجهًا لوجه.';
      return duoHints[0]+' كل واحد يختار في جهازه، وبعد الربط ناقشوا التفسير.';
    }
    if(/من كان هناك|من كان موجود|مين كان/.test(q))return persona.who;
    if(/كيف العب|وين ابدا|كيف ابدا|كيف ادخل|كيف اشاهد|كيف اتفرج|كيف اشوف/.test(q))return GAMES[game].start;
    if(/يحفظ|انحفظ|تقدمي|حفظ اللعب/.test(q))return 'الحفظ يختلف من تجربة للثانية. إذا ظهرت لك علامة الحفظ المحلي، ارجع من نفس المتصفح ولا تمسح بياناته.';
    if(/وش رايفن|ايش رايفن|وش هو رايفن|ما هو رايفن/.test(q))return 'رايفن قصص تشاهدها وقضايا تدخلها بنفسك. ابدأ بـ RAVEN 17 للمشاهدة أو «الاسم المحذوف» للتحقيق.';
    let reply=guide[game]?.[pos]||GAMES[game].hints[pos][0];
    if(game==='shift'){
      if(/صندوق|مضخه/.test(q))reply='افصل بين وصف الصندوق وكلام اللي سلّمه. وش المعلومة اللي تقدر تثبتها؟';
      else if(/ساعه|توقيت|وقت/.test(q))reply=pos?'لو وحّدت الوقت في السجل، وش يبقى مختلف؟':'خذ كل وقت مع مصدره. متى سُمعت الرواية؟';
      else if(q.includes('حارس'))reply='وش اللي قاله الحارس بالحرف؟ خلّ استنتاجك للحين على جنب.';
    }
    if(game==='taif'){
      if(/مكتبه|دفتر|الدعوه/.test(q))reply='ارجع للسطر اللي شدّك في المكتبة. وش اللي يقوله حرفيًا؟';
      else if(q.includes('قهوه'))reply=pos?'وش مصدر ملاحظتك عن القهوة؟ راجع متى اتسجّلت.':'خلّنا نمشي على اللي شفته في هالفصل. وش أول ملاحظة كتبتها؟';
    }
    return persona.voice+' '+reply;
  }
  // تمارين منفصلة عن العالم. كل تمرين يجمع مكانًا بقرينة قابلة للنقاش.
  const locations=['صالة انتظار','ممر فندق','قاعة عرض','استقبال مسرح','ردهة محطة','مكتب حجز','متحف صغير','قاعة محاضرات'];
  const puzzles=[
    ['في السجل زائر واحد. على الطاولة تذكرتان تحملان الرقم نفسه.','كيف تفرّق بين تكرار الطباعة ودخول شخص آخر؟'],
    ['الساعة على الحائط متوقفة، لكن صورتين لها تعرضان وقتين مختلفين.','وش تحتاج تعرفه عن الصورتين قبل ما ترتّب الأحداث؟'],
    ['الأرض مبللة عند الباب فقط. المظلّة الوحيدة في الداخل جافة.','وش تفحص قبل ما تربط البلل بالمطر؟'],
    ['رفّ المفاتيح كامل. دفتر الإعارة يسجّل مفتاحًا ما رجع.','وش العلامة اللي تتأكد منها قبل ما تصدّق العدد؟'],
    ['في الصورتين كرسي واحد. ظلّه في الصورة الثانية أقصر رغم ثبات مكانه.','وش تراجع في الإضاءة قبل ما تحكم على التوقيت؟'],
    ['ورقتان تحت مصباح واحد. الغبار على حواف الأولى، وفي وسط الثانية.','وش تقدر تستنتجه عن ترتيب الورقتين من غير ما تحرّكهما؟'],
    ['المذياع مفصول، والتسجيل يلتقط النغمة نفسها مرتين بفاصل ثابت.','وش تقارن بين النسختين قبل ما تحدد مصدر الصوت؟'],
    ['في المرآة باب مفتوح. على الأرض قدامه خط غبار متصل.','أي تفصيل يفيدك تتأكد إنك تناظر نفس الباب؟']
  ];
  let turn=Math.floor(Math.random()*locations.length*puzzles.length);
  function mini(){
    const n=turn++,place=locations[n%locations.length];
    const [evidence,question]=puzzles[(n+Math.floor(n/locations.length))%puzzles.length];
    return 'تمرين مستقل · '+nLabel()+'\nالمكان — '+place+'\nالدليل — '+evidence+'\nالسؤال — '+question;
  }
  let number=0;
  function nLabel(){return 'قضية قصيرة '+(++number)}
  function hint(level){
    if(inDuo())return duoHints[level-1];
    return GAMES[game].hints[stage()-(game==='taif'?1:0)][level-1];
  }
  function hintLevel(q){
    const text=normal(q);
    if(!/تلميح|^hint/.test(text))return 0;
    if(/3|ثالث|قوي/.test(text))return 3;
    if(/2|ثاني|اوضح/.test(text))return 2;
    return 1;
  }

  // سؤال واحد فقط، دون سجل المحادثة أو النصوص المخزّنة أو معرّفات الأجهزة.
  function requestText(q){
    const n=stage();
    const instructions=[
      SYSTEM,
      'الصوت المختار — '+PEOPLE[character].name+'. '+PEOPLE[character].role,
      'المساحة — '+GAMES[game].name+' · '+(game==='taif'?'الفصل '+n:STAGES[n]),
      'اقتصر على هذه المرحلة. لا تستبق الأحداث ولا تؤلف أسماء أو معلومات. أجب بسؤالين قصيرين بالعربية دون ترقيم أو روابط أو اقتباس كلام الزائر.',
      'المرجع المتاح لك — '+hint(1),
      tab==='witness'?'هذا تدريب على الاستجواب ولا يمثل إفادة في القصة. تقمّص الصوت دون تأكيد واقعة.':'ساعد الزائر يفكر أو يفهم طريقة اللعب.',
      'سؤال الزائر — '+q
    ];
    return instructions.join('\n');
  }
  async function remote(q,control){
    const reply=await fetch(ENDPOINT+encodeURIComponent(requestText(q)),{
      method:'GET',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',
      redirect:'error',mode:'cors',signal:control.signal
    });
    if(!reply.ok||reply.redirected||Number(reply.headers.get('content-length'))>8192)throw Error('provider');
    const contentType=reply.headers.get('content-type')||'';
    if(/html|xml|json/i.test(contentType))throw Error('format');
    const result=(await reply.text()).trim().replace(/[\p{Cf}]/gu,'').replace(/\s+/g,' ');
    if(!result || result.length>600 || !/[ء-ي]/.test(result))throw Error('format');
    if(unsafe(result,true))return {text:DENY,kind:'blocked'};
    if(ahead(result))return {text:FUTURE,kind:'blocked'};
    if(personal(result)||/[a-z]{3,}/i.test(result)||/خطا في الخدمه|انتهي الرصيد|تم تجاوز/.test(normal(result)))throw Error('format');
    const sentences=result.match(/[^.؟!?。]+[.؟!?。]?/g)?.map(s=>s.trim()).filter(Boolean)||[];
    if(sentences.length<2||sentences.length>3||result.length>420)throw Error('format');
    // في الوضع الصارم لا نقبل تقرير وقائع من خدمة لا تملك نص القصة.
    if(STRICT&&(!/[؟?]/.test(result)||sentences.some(line=>
      !/[؟?]$/.test(line)&&!/^(?:راجع|قارن|جرب|اقرا|ركز|فكر|تامل|لاحظ|دقق|ارجع|انتبه|شوف|رتب|خذ|حاول|اسال|خلنا|فكر|اسمع) /.test(normal(line))
    )))throw Error('format');
    return {text:result,kind:'online'};
  }
  // Only first-party routes we author are actionable. A model response stays plain text.
  const tour=[
    {prompt:'أبي أحقّق',match:/^(ابي|ابغي|ودي|ابغى) (احقق|تحقيق|قضيه)$/,label:'افتح مكتبة طيف',path:'deleted-name/taif/',
      text:'في «الاسم المحذوف» توصلك دعوة عشاء من ست سنوات. افتح سجلّ المكتبة وقارن التواريخ بكلام الضيوف.'},
    {prompt:'أبي رعب',match:/^(ابي|ابغي|ودي) (رعب|لعبه رعب|اخاف)$/,label:'ادخل مرسى الرماد',path:'late-night/ash-harbor.html',
      text:'جرّب «مرسى الرماد». امشِ وسط الضباب ووفّر نور مصباحك للممرات المظلمة. انتبه، فيها رعب نفسي ومطاردات.'},
    {prompt:'أبي أتفرّج',match:/^(ابي|ابغي|ودي) (اشوف|اتفرج|اشاهد)( حلقه| فيلم)?$/,label:'شاهد الحلقة الأولى',path:'episodes/?episode=1&lang=ar',
      text:'ابدأ بأول حلقة من RAVEN 17. عندك دقيقة و٢٢ ثانية، راقب أطراف الكادر وقل لي وش لفت نظرك.'},
    {match:/^(ابي|ابغي|ودي) (العب|لعبه|العاب|لعبه سريعه)|^(عندي دقيقتين|وش العب)$/,label:'ادخل ألعاب آخر الليل',path:'late-night/#catalog',
      text:'جرّب «آخر الليل». تقدر تختار حسب الوقت اللي عندك، من لغز قصير إلى رحلة كاملة.'}
  ];
  function destinationLink(entry,destination){
    const link=document.createElement('a');
    link.href=new URL(destination.path,scriptURL).href;
    link.textContent=destination.label;
    link.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button)return;
      if(window.RavenSite?.navigate(link.href))event.preventDefault();
      close();
    });
    entry.append(link);
    ui.log.scrollTop=ui.log.scrollHeight;
  }
  async function replyTo(q,item){
    if(ahead(q))return {text:FUTURE,kind:'blocked'};
    if(unsafe(q))return {text:DENY,kind:'blocked'};

    if(tab==='ask'&&character==='raven'&&!inDuo()){
      const route=tour.find(item=>item.match.test(normal(q)));
      if(route)return {kind:'tour',text:route.text,route};
    }
    const level=hintLevel(q);
    if(level)return {text:hint(level),kind:'hint'};
    if(/(ولد|انشئ|سوي|اعطني|عطني) (لي )?قضيه|^قضيه جديده/.test(normal(q)))return {text:mini(),kind:'exercise'};
    const backup=()=>({text:localReply(q),kind:'local'});
    // نص الحكايات وحفظها ما يحتاجون خدمة خارجية. الإرشاد هنا عن طريقة اللعب فقط.
    if(game==='tales')return {text:localReply(q),kind:'private'};
    if(game==='play' && /^(كيف العب|وين ابدا|كيف ابدا)/.test(normal(q)))return backup();
    if(localOnly||navigator.onLine===false)return backup();
    let timer;
    try{
      const timeout=new Promise((_,reject)=>{
        timer=setTimeout(()=>{item.control.abort();reject(Error('timeout'))},8000);
      });
      return await Promise.race([remote(q,item.control),timeout]);
    }catch{ return backup(); }
    finally{clearTimeout(timer);}
  }
  function cancel(){
    const old=task;
    task=null;
    if(old)old.control.abort();
    if(ui)busy(false);
  }
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
  const find=(source,key)=>Object.keys(source).find(id=>id===key||source[id].name===key);
  function setGame(key){
    const next=find(GAMES,key);
    if(!next)return false;
    if(game!==next){
      cancel();game=next;character=GAMES[next].character;
      if(ui)resetView();
    }
    return true;
  }
  function setCharacter(key){
    const next=find(PEOPLE,key);
    if(!next)return false;
    if(character!==next){
      cancel();character=next;
      if(ui){ui.character.value=character;resetView()}
    }
    return true;
  }
  window.RAVEN_AI={open,setGame,setCharacter,ask};
  cards(window.RAVEN_AI);
  let guideRevision=0, activeKey='', loadingGuide;
  async function followRoute({game:base,play}){
    const revision=++guideRevision;
    if(play){
      if(activeKey===play && GAMES.play)return;
      try {
        loadingGuide??=import(new URL('assets/game-guides.js?v=ninth-1',scriptURL).href);
        const {gameGuide,material}=await loadingGuide;
        if(revision!==guideRevision)return;
        let profile;
        if(play.startsWith('dispatch/')){
          const {archiveGuide}=await import(new URL('assets/archive-guides.js',scriptURL).href);
          if(revision!==guideRevision)return;
          const entry=archiveGuide(play);
          if(entry)profile=material(entry);
        } else profile=gameGuide(play);
        if(profile){
          activeKey=play;
          GAMES.play=profile;
          reached.play=0;
          if(ui){
            const item=ui.game.querySelector('option[value="play"]');
            if(item)item.textContent=profile.name;
            else option(ui.game,'play',profile.name);
          }
          if(game==='play'){cancel();if(ui)resetView()}
          else setGame('play');
          return;
        }
      }catch{loadingGuide=null}
    }
    if(revision!==guideRevision)return;
    activeKey='';
    const leavingGame=game==='play'||game==='tales'||game==='harbor';
    if(base)setGame(base);
    else if(leavingGame)setGame('r17');
    if(game!=='play'){
      delete GAMES.play;
      ui?.game.querySelector('option[value="play"]')?.remove();
    }
  }
  const followHere=()=>followRoute({game:route(),play:playKey()});
  document.addEventListener('raven-ai:route',event=>followRoute(event.detail||{}));
  if(!document.querySelector('#site-content')){
    followGame(followHere);
    followHere();
  }
  const box=document.createElement('div');
  box.id='raven-ai-root';
  box.lang='ar';box.dir='rtl';box.translate=false;
  const shadow=box.attachShadow({mode:'open'});
  const $=id=>shadow.getElementById('rai-'+id);
  const css=document.createElement('style');
  css.textContent=`
    :host{all:initial;--gold:#f0ce8f;--line:#35435a;--muted:#bfccdf;--panel:#0b1322;
      font:400 16px/1.65 system-ui,"Segoe UI",Tahoma,Arial,sans-serif;
      position:fixed;left:max(12px,env(safe-area-inset-left));bottom:var(--rai-edge,12px);
      z-index:2147482000;display:block;width:max-content;max-width:calc(100vw - 24px);
      color:#f6f1e8;color-scheme:dark;direction:rtl;text-align:start;pointer-events:none}
    *,*::before,*::after{box-sizing:border-box}
    [hidden],:host([hidden]){display:none!important}
    h2,p,ol{margin:0}
    button,input,select,textarea{color:inherit;font:inherit;min-inline-size:0}
    button,select,summary,.switch{cursor:pointer}
    button{background:transparent;border:1px solid transparent;border-radius:10px;min-block-size:44px;
      padding:5px 10px;line-height:1.4}
    button:disabled{opacity:.54;cursor:wait}
    :is(button,select,summary,input,textarea):focus-visible{outline:2px solid #89d8ff;outline-offset:2px}
    button:hover:not(:disabled){background:#22334d}
    #rai-launch{direction:ltr;pointer-events:auto;display:inline-flex;align-items:center;justify-content:center;
      gap:8px;min-width:108px;border-radius:24px;border-color:#bf9459ba;
      color:#ffdda2;padding:6px 13px;box-shadow:0 4px 16px #0009,inset 0 1px #fff1;
      background:linear-gradient(115deg,#17253b,#080d17 65%);font:700 14px/1.2 Georgia,serif;letter-spacing:.045em}
    :host([data-small]) #rai-launch{min-width:70px;width:70px;padding:1px;position:relative;flex-direction:column;gap:1px;border-radius:14px}
    :host([data-small]) #rai-launch span:not(.bird){font-size:10px;line-height:13px;white-space:nowrap}
    :host([data-small]) #rai-launch .led{position:absolute;right:7px;top:7px}
    :host([data-small]) #rai-launch .bird{border:0;width:22px;height:22px}
    :host([data-small]) #rai-launch svg{width:22px;height:22px}
    :host([data-story-dock]){top:env(safe-area-inset-top,0px);bottom:auto;left:max(4px,env(safe-area-inset-left))}
    :host([data-story-dock]) #rai-launch{border-radius:0;box-shadow:none;background:transparent;border:0}
    .bird{display:grid;place-items:center;flex:none;width:26px;height:26px;border-radius:50%;
      border:1px solid #e7bd77aa;color:#ffdaa0;background:#0e1727}
    .bird svg{width:20px;height:20px;fill:currentColor}
    .led{width:7px;height:7px;background:#6be3ac;border-radius:50%;box-shadow:0 0 8px #75e7ae66}
    #rai-panel{display:flex;flex-direction:column;gap:0;overflow:hidden;pointer-events:auto;
      inline-size:min(430px,calc(100vw - 24px - env(safe-area-inset-left) - env(safe-area-inset-right)));
      block-size:min(616px,calc(100vh - var(--rai-edge,12px) - 18px));
      block-size:min(548px,69dvh,calc(var(--rai-height,100dvh) - var(--rai-edge,12px) - 14px));
      border:1px solid #ad894fbc;border-radius:18px;background:var(--panel);
      box-shadow:0 15px 56px #01040bd6,0 0 0 3px #080e1a60}
    #rai-panel>header,#rai-panel>nav,#rai-panel>form,#rai-panel>details,.middle>details,.middle>#rai-actions,.middle>#rai-message{flex:none}
    header{position:relative;display:flex;align-items:center;padding:10px 12px;gap:10px;
      background:radial-gradient(ellipse at 100% 0,#284362bb,transparent 75%),linear-gradient(120deg,#0b1321,#131f35)}
    header .bird{width:40px;height:40px}header .bird svg{width:29px;height:29px}
    h2{font:700 19px/1.2 Georgia,serif;letter-spacing:.08em;color:var(--gold);width:fit-content}
    #rai-close{margin-inline-start:auto;min-width:44px;font-size:25px;color:var(--muted)}
    #rai-guard{font-size:12px;color:#8befbc;font-weight:600}
    nav{display:flex;min-width:0;border-block:1px solid var(--line);background:#09101c;overflow-x:auto;scrollbar-width:thin}
    nav button{font-size:14px;flex:1 0 auto;border-radius:0;padding:7px 5px;white-space:nowrap;color:var(--muted)}
    nav button[aria-pressed=true]{border-block-end:2px solid var(--gold);color:var(--gold);font-weight:650;background:#192338}
    .middle{flex:1;min-height:0;display:flex;flex-direction:column;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
    details{color:var(--muted);font-size:13px}
    summary{padding:8px 13px;min-height:42px;line-height:24px;color:#e8d9bd}
    #rai-options{border-bottom:1px solid #26344b;background:#101a2a}
    #rai-options summary{white-space:normal}
    .selects{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 12px 10px}
    label{display:grid;gap:3px;min-width:0}
    select{font-size:14px;min-height:44px;padding:3px 4px;background:#08101d;color:#fff;max-width:100%;width:100%;border:1px solid #4a5c76;border-radius:8px}
    #rai-log{flex:1;min-height:130px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;
      scrollbar-color:#506581 #09101c;padding:12px;display:flex;flex-direction:column;gap:10px;overflow-anchor:none;
      background:radial-gradient(ellipse at 20% 110%,#172b4659,transparent 62%),#080e19}
    .msg{flex:none;align-self:flex-start;max-width:95%;overflow-wrap:anywhere;white-space:pre-line;
      border:1px solid #273952;background:#111f33;border-radius:13px 4px 13px 13px;padding:9px 12px}
    .msg a{display:flex;align-items:center;min-height:42px;font-weight:bold;color:var(--gold);text-underline-offset:5px}
    .msg b{display:block;color:var(--gold);font-size:13px;line-height:1.75}
    .msg.mine{background:#2a2330;border-color:#574053;align-self:flex-end;border-radius:4px 13px 13px;color:#f7e7db}
    .msg.mine b{color:#e1bace}
    .msg small{display:block;font-size:12px;margin-top:5px;color:#bed1e9}
    #rai-message{padding-inline:12px;font-size:12px;color:#b9e1ff;line-height:1.65;overflow-wrap:anywhere}
    #rai-message span:not(:empty){display:inline-block;padding-block:4px;margin-inline-end:8px}
    #rai-source{color:#f3ca87}
    #rai-count{color:#a6e4c2}
    #rai-actions{display:flex;flex-wrap:wrap;gap:5px;padding:8px 10px 4px}
    #rai-actions button{flex:1 1 auto;color:#f3d49f;background:#111f32;border-color:#465671;font-size:14px;padding-inline:7px;min-height:42px}
    #rai-actions button:hover{background:#283548}
    form{border-block-start:1px solid var(--line);background:#0e1827;padding:8px 10px 2px}
    .compose{display:flex;gap:6px;align-items:flex-end}
    textarea{flex:1;resize:none;min-height:46px;max-height:95px;background:#070d16;border:1px solid #526781;
      border-radius:12px;padding:9px 11px;font-size:16px;line-height:1.55;caret-color:var(--gold)}
    textarea::placeholder{color:#afbdce}
    #rai-send{background:var(--gold);color:#111726;font-weight:750;padding-inline:14px;min-height:46px}
    #rai-send:hover:not(:disabled){background:#ffe1ac}
    .privacy{display:flex;align-items:center;gap:7px;color:var(--muted);font-size:12px}
    .privacy p{flex:1;line-height:1.52}
    .switch{display:flex;align-items:center;gap:4px;min-height:42px;color:#d4e6fc}
    .switch input{width:17px;height:17px;margin:0;accent-color:#e3ba72}
    #rai-rules{background:#0c1420;padding-inline:10px}
    #rai-rules summary{padding:5px 0;min-height:34px}
    ol{padding-inline-start:22px;line-height:1.7}
    #rai-rules div{padding:0 2px 10px}
    #rai-rules[open]{max-height:28vh;overflow:auto}
    #rai-clear{color:#ffdbad;font-size:13px}
    @media(max-width:380px){
      nav button{font-size:12px;padding-inline:4px}
      #rai-actions button{font-size:13px;padding-inline:5px}
      header{padding:6px 10px}.privacy{font-size:11.5px}
      .selects{grid-template-columns:1fr}
    }
    @media(max-height:570px){
      #rai-panel{block-size:calc(var(--rai-height,100dvh) - var(--rai-edge,10px) - 7px);overflow:auto;overscroll-behavior:contain;scroll-padding-block-end:112px}
      header{padding:0 10px;min-height:48px}
      header .bird{width:30px;height:30px}
      h2{font-size:16px}
      .middle{flex:none;min-height:155px;overflow:visible}
      #rai-log{min-height:132px;max-height:40vh}
      .privacy{font-size:12px}
      #rai-actions button{min-height:35px}
      form{position:sticky;bottom:0;padding-top:5px}
    }
    :host([data-window]){left:var(--float-x,12px);top:var(--float-y,12px);bottom:auto;max-width:none}
    :host([data-window]) #rai-panel{
      inline-size:min(430px,calc(100vw - 24px),var(--float-width));
      block-size:min(558px,70dvh,var(--float-room));max-height:var(--float-room)}
    :host([data-window][data-compact]) #rai-panel{
      inline-size:min(300px,max(237px,73vw),var(--float-width));block-size:min(392px,max(254px,48dvh),var(--float-room))}
    header{touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;
      position:sticky;top:0;z-index:4;gap:2px;padding:9px 6px 7px 9px}
    header::after{content:"";position:absolute;top:4px;left:50%;transform:translateX(-50%);
      width:32px;height:3px;background:#9baabe7a;border-radius:6px;pointer-events:none}
    :host([data-dragging]) header{cursor:grabbing}
    #rai-move{min-width:0;display:flex;align-items:center;gap:8px;flex:1;padding:4px 1px;border-radius:8px}
    #rai-move:focus-visible{outline:2px solid #93d3f9;outline-offset:1px}
    #rai-move h2{font:700 19px/1.45 system-ui,Tahoma,sans-serif;letter-spacing:0}
    #rai-move small{font:600 11px/1.2 Georgia,serif;letter-spacing:.07em;color:#e4c389}
    .bird{overflow:hidden;border:1px solid #e7bd77cc}
    .bird img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
    #rai-launch{padding:5px 12px 5px 5px}
    #rai-launch .bird{width:32px;height:32px}
    header button{min-width:40px;display:grid;place-items:center;padding:0;color:#cddceb}
    #rai-close{font-size:24px;min-width:40px;margin:0}
    header button svg{width:18px;height:18px;stroke:currentColor;stroke-width:1.7;fill:none;stroke-linecap:round;stroke-linejoin:round}
    :host([data-compact]) #rai-size svg{transform:rotate(90deg)}
    :host([data-compact]) #rai-move small,:host([data-compact]) #rai-guard{display:none}
    :host([data-compact]) header .bird{width:32px;height:32px}
    :host([data-short]) #rai-panel{overflow:auto;overscroll-behavior:contain;scroll-padding-block:58px 98px}
    :host([data-short]) header,:host([data-compact]) header{padding-block:3px}
    :host([data-short]) header .bird{width:32px;height:32px}
    :host([data-short]) #rai-guard{display:none}
    :host([data-short]) .middle{flex:1;min-height:0;overflow:auto}
    :host([data-short]) #rai-log{min-height:106px}
    :host([data-short]) #rai-panel>nav button{font-size:12px;padding-inline:5px}
    :host([data-short]) .privacy{font-size:11px}
    :host([data-compact]) :is(nav,#rai-options,#rai-actions,#rai-rules){display:none}
    :host([data-compact]) .middle{flex:1;min-height:0;overflow:auto}
    :host([data-compact]) #rai-log{min-height:70px;padding:8px;font-size:14px}
    :host([data-compact]) .msg{padding:6px 9px}
    :host([data-compact]) .privacy{font-size:11px}
    :host([data-compact]) form{position:static;padding:7px 7px 0}
    :host([data-compact]) .compose textarea{min-height:40px;padding:6px}
    :host([data-compact]) #rai-send{padding-inline:9px;min-height:40px}
    :host([data-compact]) #rai-message{font-size:11px;padding-inline:6px}
    @media(max-width:379px){
      header .bird{width:34px;height:34px}
      header #rai-move small{display:none}
      #rai-guard{font-size:11px}
      header button,#rai-close{min-width:38px}
    }
    @media(max-height:570px){
      :host([data-window]) #rai-panel{block-size:min(470px,var(--float-room))}
    }
    @media(prefers-reduced-motion:no-preference){
      #rai-panel{animation:enter .16s ease-out}
      @keyframes enter{from{transform:translateY(6px);opacity:.45}}
    }
    @media(forced-colors:active){button,nav button[aria-pressed=true]{border:1px solid ButtonText}.led{background:Highlight}}
  `;

  const bird='<span class="bird" aria-hidden="true"><img alt="" draggable="false" width="48" height="48"></span>';
  const portrait=new URL('assets/home/eden.webp',scriptURL).href;
  const launcher=document.createElement('button');
  launcher.id='rai-launch';
  launcher.type='button';
  launcher.setAttribute('aria-label','إيدن · RAVEN AI');
  launcher.setAttribute('aria-haspopup','dialog');
  launcher.setAttribute('aria-controls','rai-panel');
  launcher.setAttribute('aria-expanded','false');
  launcher.innerHTML=bird+'<span>RAVEN AI</span><i class="led" aria-hidden="true"></i>';
  launcher.querySelector('img').src=portrait;
  launcher.onclick=()=>open();
  // تعاون مع سياسات الألعاب التي تسمح فقط بتنسيق الموقع نفسه.
  if('adoptedStyleSheets' in shadow && typeof CSSStyleSheet.prototype.replaceSync==='function'){
    const sheet=new CSSStyleSheet();
    sheet.replaceSync(css.textContent);
    shadow.adoptedStyleSheets=[sheet];
  }else shadow.append(css);
  shadow.append(launcher);
  let frame,observedGate,scrollTimer;
  const gateObserver=new MutationObserver(schedule);
  // لا نغطي زر مرحلة أو خيارًا في أسفل اللعبة. نفحص أماكن العناصر فقط.
  const controls='a[href],button,summary,select,input,textarea,label,[role=button],[role=tab],[contenteditable=true],video[controls],audio[controls],#case .metadata,.dc-paper,.rs-ink.rs-writing,.rs-tip,.w-answer,#player #surface,#player #status,.dc-watch';
  function obstacle(x,y){
    let doc=document,offset=0;
    for(let depth=0;depth<3;depth++){
      const node=doc.elementsFromPoint(x,y).find(n=>n!==box);
      if(!node)return null;
      if(node.tagName!=='IFRAME'){
        const element=node.closest(controls);
        // روابط البطاقات تمتد على الصورة والنص بعنصر وهمي أكبر من الرابط.
        return element?offset+(element.closest('.world')||element).getBoundingClientRect().top:null;
      }
      const rect=node.getBoundingClientRect();
      x-=rect.x;y-=rect.y;offset+=rect.top;
      doc=node.contentDocument;
      if(!doc)return null;
    }
    return null;
  }
  function landingSpot(gap){
    const x=box.getBoundingClientRect().left||12;
    let lift=0;
    const base=innerHeight-gap;
    const ceiling=Math.min(250,base*.43);
    // جرّب الحجم الكامل ثم المصغّر، وارفعه فوق أقرب حقل عند الحاجة.
    for(let attempt=0;attempt<7 && lift<=ceiling;attempt++){
      const xs=attempt?[10,35,60]:[9,33,74,104,138];
      let next=lift;
      for(const dx of xs){
        for(const dy of [-3,4,22,42]){
          const top=obstacle(x+dx,base-lift-dy);
          if(top!==null){next=Math.ceil(base-top+5);break}
        }
        if(next>lift)break;
      }
      if(next===lift)return [lift,attempt>0];
      if(attempt)lift=next;
    }
    return [0,true];
  }
  // The shared grip also works on the non-modal archive dialog.
  const motion=import(new URL('assets/move-panel.js?v=touch-2',scriptURL).href).catch(()=>null);
  function bindMovement(){
    motion.then(module=>{
      if(!module)return;
      ui.motion=module.attachPanelMove({panel:ui.panel,header:ui.panel.querySelector('header'),
        handle:$('move'),reset:$('reset'),host:box});
    });
    $('size').onclick=()=>{
      const small=box.toggleAttribute('data-compact');
      $('size').setAttribute('aria-pressed',String(small));
      $('size').setAttribute('aria-label',small?'تكبير نافذة إيدن':'تصغير نافذة إيدن');
      ui.motion?.reflow();
      ui.log.scrollTop=ui.log.scrollHeight;
      ui.panel.scrollTop=0;
    };
  }
  function contentDocument(){
    try{return document.querySelector('#site-content')?.contentDocument||document}catch{return document}
  }
  function position(){
    frame=0;
    const gate=document.querySelector('#raven-intro-film[open]');
    const target=document.querySelector('#game-dialog[open]')||document.body;
    if(target && box.parentElement!==target)target.append(box);
    const visual=window.visualViewport;
    const height=visual?.height||innerHeight;
    const keyboard=Math.max(0,innerHeight-height-(visual?.offsetTop||0));
    const player=document.querySelector('.site-player');
    const bottom=!gate && player?.offsetHeight ? Math.max(0,innerHeight-player.getBoundingClientRect().top):0;
    const gap=Math.max(keyboard,Math.min(bottom,innerHeight*0.32))+10;
    if(gate!==observedGate){
      gateObserver.disconnect();
      if(gate)gateObserver.observe(gate,{attributes:true,attributeFilter:['class','open']});
      observedGate=gate;
    }
    // أزرار الفيلم ومشغّل الأغنية لها الأولوية وقت العرض أو ضبط الصوت.
    const doc=contentDocument();
    const harbor=doc?.getElementById('ah-ui');
    const gameDoor=doc?.querySelector('#game-dialog[open] [data-eden-play]:not([hidden]),#deskbar [data-eden-play]:not([hidden])');
    const cover=gate||(gameDoor&&!launcher.hidden)||(harbor&&!harbor.querySelector('.ah-title'))||
      document.querySelector('#music-settings[open],.rvw-dialog[open]');
    box.hidden=!!cover;
    if(cover){ui?.motion?.suspend();return}
    if(!launcher.hidden)box.removeAttribute('data-window');
    const stories=route()==='tales' && !!document.querySelector('body > [data-raven-visitor-widget]');
    box.toggleAttribute('data-story-dock',stories && !launcher.hidden);
    const [lift,small]=stories?[0,true]:!launcher.hidden?landingSpot(gap):[0,false];
    box.toggleAttribute('data-small',small);
    box.style.setProperty('--rai-edge',gap+lift+'px');
    box.style.setProperty('--rai-height',(height+keyboard)+'px');
    if(launcher.hidden)ui?.motion?.reflow();
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(position);
  }
  const gameView=new MutationObserver(schedule);
  function watch(doc){
    gameView.disconnect();
    const harbor=doc?.getElementById('ah-ui');
    if(harbor)gameView.observe(harbor,{childList:true});
    if(!doc)return;
    const settle=()=>{
      clearTimeout(scrollTimer);
      scrollTimer=setTimeout(schedule,140);
    };
    doc.addEventListener('scroll',settle,{capture:true,passive:true});
    doc.addEventListener('toggle',schedule,true);
    doc.addEventListener('raven:theater',schedule);
    doc.addEventListener('raven:pier',schedule);
    doc.addEventListener('pointerup',settle,{passive:true});
    doc.defaultView?.addEventListener('hashchange',settle);
    doc.defaultView?.addEventListener('load',settle,{once:true});
    doc.fonts?.ready.then(settle);
    schedule();
  }
  watch(document);
  const content=document.querySelector('#site-content');
  if(content){
    const mounted=()=>watch(content.contentDocument);
    content.addEventListener('load',mounted);
    if(content.contentDocument?.readyState==='complete')mounted();
  }
  position();
  // بعض ألعاب اللوحة تبني أزرارها بعد اكتمال تحميل الملف.
  setTimeout(schedule,600);
  setTimeout(schedule,1800);
  // لا نراقب محتوى المشاهد أو نسجّل ضغطات اللاعب.
  const changes=new MutationObserver(schedule);
  changes.observe(document.body,{childList:true});
  const player=document.querySelector('.site-player');
  if(player&&window.ResizeObserver)new ResizeObserver(schedule).observe(player);
  addEventListener('resize',schedule);
  window.visualViewport?.addEventListener('resize',schedule);
  window.visualViewport?.addEventListener('scroll',schedule);
  addEventListener('pagehide',()=>{cancel();if(ui)clear()});
  function option(field,key,text){
    const opt=document.createElement('option');
    opt.value=String(key);opt.textContent=text;field.append(opt);
  }
  function build(){
    const panel=document.createElement('section');
    panel.id='rai-panel';panel.setAttribute('role','dialog');
    panel.setAttribute('aria-labelledby','rai-title');
    panel.setAttribute('aria-modal','false');
    // القالب ثابت. الأسئلة والردود لا تمر عبر innerHTML.
    panel.innerHTML=`
      <header>
        <div id="rai-move" title="اسحب لتحريك النافذة" tabindex="0" role="group" aria-label="اسحب نافذة إيدن أو حرّكها بالأسهم. اضغط مفتاح Home لإعادتها.">
          ${bird}
          <div><h2 id="rai-title">إيدن <small dir="ltr">RAVEN AI</small></h2>
          <p id="rai-guard"></p></div>
        </div>
        <button id="rai-reset" type="button" title="إعادة النافذة لمكانها" aria-label="إعادة النافذة لمكانها" hidden>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/></svg>
        </button>
        <button id="rai-size" type="button" aria-pressed="false" aria-label="تصغير نافذة إيدن">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h6V3M9 9 3 3M21 15h-6v6M15 15l6 6"/></svg>
        </button>
        <button id="rai-close" type="button" aria-label="إخفاء المحادثة">×</button>
      </header>
      <nav aria-label="اختر طريقة المساعدة">
        <button data-tab="ask">اسأل إيدن</button>
        <button data-tab="witness">حقّق مع شاهد</button>
        <button data-tab="hints">تلميح</button>
        <button data-tab="case">ولّد قضية</button>
      </nav>
      <div class="middle">
        <details id="rai-options">
          <summary id="rai-summary"></summary>
          <div class="selects">
            <label>التجربة<select id="rai-game"></select></label>
            <label>الشخصية<select id="rai-character"></select></label>
            <label>وين وصلت؟<select id="rai-progress"></select></label>
            <label>الفصل في مكتبة طيف<select id="rai-chapter"></select></label>
          </div>
        </details>
        <div id="rai-log" role="log" aria-label="المحادثة" aria-live="polite" tabindex="0"></div>
        <div id="rai-message" role="status">
          <span id="rai-wait" hidden>إيدن يكتب…</span><span id="rai-source"></span><span id="rai-count"></span>
        </div>
        <div id="rai-actions"></div>
      </div>
      <form>
        <div class="compose">
          <textarea id="rai-input" dir="auto" rows="1" maxlength="360" placeholder="وش لاحظت؟"
            autocomplete="off" spellcheck="false" aria-label="سؤالك" aria-describedby="rai-privacy"></textarea>
          <button type="submit" id="rai-send">أرسل</button>
        </div>
        <div class="privacy"><p id="rai-privacy"></p>
          <label class="switch"><input type="checkbox" id="rai-local">محلي فقط</label>
        </div>
      </form>
      <details id="rai-rules"><summary>قوانين RAVEN AI وخصوصية السؤال</summary>
        <div>
          <ol><li>ما نكشف القاتل.</li><li>ما نكشف النهاية.</li><li>نعطي تلميحات بس.</li><li>نساعدك تفكّر، ما نحلّ عنك.</li></ol>
          <p>المحادثة تبقى في ذاكرة الصفحة. إذا اخترت الاتصال، سؤالك الحالي والسياق المختار يروحون لـ Pollinations في عنوان الطلب وقد يسجّلهم المزوّد. لا تكتب معلوماتك الشخصية.</p>
          <p>التلميحات والتمارين مكتوبة محليًا. الشهود للتدريب وما يُعتبر كلامهم دليلًا.</p>
          <button id="rai-clear" type="button">امسح الرسائل هنا</button>
        </div>
      </details>`;
    panel.querySelector('header img').src=portrait;
    shadow.append(panel);
    ui={panel};
    bindMovement();
    for(const id of ['close','game','character','progress','chapter','summary','options','input','log','local','actions','source','wait','count','send'])ui[id]=$(id);
    for(const [k,v] of Object.entries(GAMES))option(ui.game,k,v.name);
    for(const [k,v] of Object.entries(PEOPLE))option(ui.character,k,v.name);
    STAGES.forEach((s,i)=>option(ui.progress,i,s));
    for(let i=1;i<=8;i++)option(ui.chapter,i,'الفصل '+i);
    $('guard').textContent=STRICT?'بدون حرق للقصة':'تلميحات بدون حلول';
    $('clear').onclick=()=>{cancel();clear();$('rules').open=false;resetView()};
    panel.addEventListener('keydown',e=>{
      e.stopPropagation();
      if(e.key==='Escape'){
        e.preventDefault();
        close();
      }
    });
    panel.addEventListener('keyup',e=>e.stopPropagation());
    panel.addEventListener('pointerdown',e=>e.stopPropagation());
    ui.close.onclick=close;
    ui.options.ontoggle=()=>{if(ui.options.open){$('rules').open=false;syncContext()}};
    $('rules').ontoggle=()=>{if($('rules').open)ui.options.open=false};
    for(const b of panel.querySelectorAll('[data-tab]')){
      b.onclick=()=>{
        const next=b.dataset.tab;
        if(tab!==next){cancel();tab=next;resetView()}
        ui.options.open=tab==='witness';
        if(tab==='case')ask('ولّد قضية جديدة');
      };
    }
    ui.game.onchange=()=>setGame(ui.game.value);
    ui.character.onchange=()=>setCharacter(ui.character.value);
    ui.progress.onchange=()=>{
      cancel();
      reached[game]=game==='taif'?Math.min([1,4,7][+ui.progress.value],limit()):+ui.progress.value;
      resetView();
    };
    ui.chapter.onchange=()=>{
      cancel();
      reached.taif=clamp(+ui.chapter.value,1,limit());
      resetView();
    };
    ui.local.checked=localOnly;ui.local.disabled=!ONLINE;
    ui.local.onchange=()=>{
      cancel();localOnly=ui.local.checked||!ONLINE;privacy();
    };
    const form=panel.querySelector('form');
    form.onsubmit=e=>{
      e.preventDefault();
      if(task||!ui.input.value.trim())return;
      const question=ui.input.value;
      ui.input.value='';
      ask(question);
    };
    ui.input.addEventListener('keydown',e=>{
      if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}
    });
    privacy();
    resetView();
  }
  function privacy(){
    const offline=localOnly||game==='tales';
    ui.local.checked=offline;ui.local.disabled=!ONLINE||game==='tales';
    $('privacy').textContent=offline?'ردود مكتوبة هنا. سؤالك ما يغادر جهازك.':'سؤالك يروح لـ Pollinations في رابط الطلب. لا تكتب بياناتك.';
  }
  function clear(){
    ui.log.replaceChildren();ui.input.value='';ui.source.textContent='';
  }
  function message(who,copy,mine=false,note=''){
    const entry=document.createElement('div');
    entry.className=mine?'msg mine':'msg';
    const title=document.createElement('b');
    title.textContent=who;
    const body=document.createElement('p');body.dir='auto';body.textContent=copy;
    entry.append(title,body);
    if(note){
      const sub=document.createElement('small');
      sub.textContent=note;entry.append(sub);
    }
    while(ui.log.children.length>=26)ui.log.firstElementChild.remove();
    ui.log.append(entry);
    ui.log.scrollTop=ui.log.scrollHeight;
    return entry;
  }
  function syncContext(){
    ui.game.value=game;
    ui.character.value=character;
    ui.chapter.parentElement.hidden=game!=='taif';
    const n=stage();
    ui.progress.value=String(game==='taif'?(n<4?0:n<7?1:2):n);
    if(game==='taif'){
      ui.chapter.value=String(n);
      for(const choice of ui.chapter.options)choice.disabled=+choice.value>limit();
      for(const choice of ui.progress.options)choice.disabled=[1,4,7][+choice.value]>limit();
    }else for(const choice of ui.progress.options)choice.disabled=false;
    ui.summary.textContent=GAMES[game].name+' · '+PEOPLE[character].name+' · '+(game==='taif'?'الفصل '+n:STAGES[n]);
  }
  function resetView(){
    privacy();
    syncContext();
    ui.log.replaceChildren();ui.source.textContent='';
    const labels={
      ask:character==='raven'?'أنا إيدن، دليلك في رايفن. وش ودّك تجرّب؟ إذا وقفت عند دليل، قل لي وين وصلت.':'معك '+PEOPLE[character].name+' في تمرين خارج القصة. وين وقفت؟',
      witness:'استجواب تدريبي خارج القصة. اختر صوت الشخصية فوق، واسألها عن ملاحظة وحدة.',
      hints:'حدد وين وصلت من القائمة فوق. خذ تلميحًا خفيفًا، وإذا احتجت قرّب أكثر.',
      case:'تمرين مستقل عن قصص رايفن. كل جولة فيها مكان ودليل وسؤال.'
    };
    if(tab==='ask' && game==='play' && character==='raven'){
      labels.ask='معك إيدن في «'+GAMES.play.name+'». '+GAMES.play.start;
    }
    message('إيدن',labels[tab]);
    for(const b of ui.panel.querySelectorAll('[data-tab]')){
      b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
    }
    ui.actions.replaceChildren();
    const actions=tab==='hints'?['١ · خفيف','٢ · أوضح','٣ · قوي']
      :tab==='ask'&&game==='play'&&character==='raven'?['كيف ألعب؟','تلميح أوضح','تلميح قوي']
      :tab==='ask'&&game==='r17'&&character==='raven'?tour.filter(t=>t.prompt).map(t=>t.prompt)
      :tab==='case'?['ولّد قضية جديدة']:['من كان هناك؟','عطني تلميح','ولّد قضية جديدة'];
    actions.forEach((text,i)=>{
      const b=document.createElement('button');
      b.type='button';b.textContent=text;
      if(tab==='hints')b.dataset.raiHint=String(i+1);
      b.onclick=()=>ask(tab==='hints'?'تلميح '+(i+1):text);
      ui.actions.append(b);
    });
  }
  function open(mode){
    if(!ui)build();
    if(mode==='play'&&GAMES.play)setGame('play');
    if((mode==='guide'||mode==='play')&&tab!=='ask'){cancel();tab='ask';resetView()}
    box.hidden=false;
    if(ui.panel.hidden||!launcher.hidden){
      trigger=document.activeElement;
      try{
        const view=document.querySelector('#site-content')?.contentDocument;
        if(trigger?.id==='site-content'&&view?.activeElement)trigger=view.activeElement;
      }catch{}
      ui.panel.hidden=false;launcher.hidden=true;launcher.setAttribute('aria-expanded','true');
      ui.close.focus({preventScroll:true});
    }
    position();syncContext();
  }
  function close(){
    ui.motion?.suspend();
    ui.panel.hidden=true;launcher.hidden=false;launcher.setAttribute('aria-expanded','false');
    const back=trigger?.isConnected && trigger!==document.body ? trigger : launcher;
    back.focus?.({preventScroll:true});
    if(document.activeElement===document.body)launcher.focus({preventScroll:true});
    schedule();
  }
  function busy(active){
    ui.send.disabled=active;ui.wait.hidden=!active;
    ui.log.setAttribute('aria-busy',String(active));
    for(const b of ui.actions.children)b.disabled=active;
  }
  async function ask(question){
    if(task||typeof question!=='string'||!question.trim())return '';
    open();
    ui.options.open=false;$('rules').open=false;
    const raw=question.trim();
    if(raw.length>360||personal(raw)){
      const note=raw.length>360?'اختصر سؤالك إلى 360 حرفًا.':'لا تكتب بيانات خاصة. احذف معلومات التواصل وجرّب مرة ثانية.';
      ui.source.textContent='محلي فقط';
      message('إيدن',note);
      return note;
    }
    const item=task={control:new AbortController(),stage:stage()};
    message('أنت',raw,true);
    ui.source.textContent='';busy(true);
    const result=await replyTo(raw,item);
    if(task!==item)return '';
    task=null;busy(false);
    if(item.stage!==stage()){resetView();return ''}
    if(result.kind==='blocked'){
      blocked++;
      ui.count.textContent='تم حجب '+blocked+' محاولة حرق لحماية تجربتك';
    }
    const badge={
      tour:'اقتراح من إيدن',online:'رد مولّد · Pollinations',local:'ذكاء احتياطي بدون نت',
      blocked:'حماية من الحرق',hint:'تلميح محلي',exercise:'تمرين محلي',private:'محلي فقط'
    }[result.kind];
    ui.source.textContent=badge;
    const entry=message(result.kind==='exercise'?'إيدن':PEOPLE[character].name,result.text,false,
      result.kind==='local'?'رد محلي مكتوب':result.kind==='online'?'رد مولّد وقد يخطئ':'');
    if(result.route)destinationLink(entry,result.route);
    return result.text;
  }
})();

/* Homepage presentation only. Existing player owns episodes; no game/save state. */
(() => {
  'use strict';
  const words = {
    askEden:['إيدن · تلميح للّعبة','Eden · game hint in Arabic'],
    strongest:["أقوى ألعاب رايفن","Featured games"],
    carGame:["ليلة الاسم المحذوف","The Deleted Name Night"],
    carGenre:["قيادة وتحقيق","Driving mystery"],
    chaseGame:["ليلة الغراب","Night of the Raven"],
    chaseGenre:["أكشن ومطاردة","Action chase"],
    harborGame:["مرسى الرماد","Ash Harbor"],
    harborGenre:["رعب نفسي","Horror"],
    ninthTitle:['الخط التاسع','The Ninth Line'],
    ninthKind:['مين يقلّد دقّاتك؟','Who’s copying your knocks?'],
    ninthPlay:['العب الآن','Play now'],
    pierGame:["نداء الرصيف ٧","Pier Seven"],
    pierGenre:["ألغاز وإنقاذ","Rescue puzzles"],
    arenaGame:["مسار الظلال","Trail of Shadows"],
    arenaGenre:["معركة فرق","Arena battle"],
    leapGame:["صعود رايفن","RAVEN Rise"],
    leapGenre:["قفز وتسلّق","Platformer"],
    filmMission:["شريط العودة","Return reel"],
    filmTease:["ثلاثة قوارب خرجت قبل العاصفة. أوقف الشريط لحظة العبور واعرف من لم يعد.","Three boats sailed before the storm. Freeze the crossing and find the missing boat."],
    filmStart:["افحص الشريط","Inspect the film"],
    pierStart:["ابدأ المناوبة","Start your watch"],
    pierDesc:["نجدة في عرض البحر. حدّد القارب، وأوصل الرسالة، والتقط الإشارة قبل أن توجّه فريق الإنقاذ.","A distress call at sea. Identify a boat, deliver a letter and catch the signal before sending the rescue crew."],
    inkMission:["ساعي الحبر","Ink courier"],
    inkTease:["اعبر الأزقة وقت الجَزر وأوصل الظرف قبل أن تنفد خطواتك.","Cross flooded alleys at low tide and deliver a letter before your steps run out."],
    inkStart:["احمل الرسالة","Carry the letter"],
    labMission:["صوت الموجة","Radio watch"],
    labTease:["التقط التردّد، وأصلح الدائرة، ثم ردّ بومضات المنارة.","Tune the receiver, repair its circuit and answer with the lighthouse beam."],
    labStart:["اضبط اللاسلكي","Tune the radio"],
    harborTease:["ادخل البلدة الغارقة في الضباب. إذا زاد تشويش الراديو، انتبه لما يقترب منك.","Enter a town lost in fog. When the radio crackles, listen for what’s coming closer."],
    harborStart:["ادخل مرسى الرماد","Enter Ash Harbor"],
    pierSection:["مغامرات الميناء","Harbour adventures"],
    moreGames:["كل الألعاب","All games"],
    allShadowFiles:['تصفّح ملفات الظل حسب النوع','Browse Shadow Files by category'],
    library:['مكتبة رايفن','RAVEN library'],
    arcade:['صالة الألعاب','Arcade'],arcadeHint:['٤ ألعاب رئيسية و١٠٠ لعبة قصيرة','4 featured games and 100 short games'],arcadeAll:['تصفّح الألعاب المئة','Browse 100 games in Arabic'],
    footerNav:['روابط التذييل','Footer navigation'],worldsNav:['عوالم رايفن','RAVEN worlds'],
    tagline:['قصص تشاهدها، وقضايا تحلّها بنفسك.','Watch a story. Solve a case.'],
    findTitle:['ابحث عن لعبة أو فيلم أو ورشة بالاسم.','Find a game, film or workshop by name.'],
    storyPuzzles:['ألغاز الحكايات','Story puzzles'],
    storyGuide:['افحص ثلاثة أدلة واكتشف سرّ كل حكاية.','Examine three clues and solve a short mystery in Arabic.'],
    gameGuide:['اختر لعبة رئيسية أو جولة قصيرة.','Choose a featured game or a quick round.'],
    midnight:['أرشيف منتصف الليل','Midnight Archive'],
    deskGuide:['حلّ قضية أو تدرّب على مقارنة الأدلة.','Solve a case or practise comparing evidence.'],
    watchFirst:['شاهد الحلقة الأولى','Watch Ep. 1'],
    edenName:['إيدن، دليلك في عالم رايفن','Eden, your guide to RAVEN'],
    edenIntro:['أدلّك على تجربة تناسبك، وإذا حيّرك دليل أعطيك تلميح بدون ما أحرق عليك.','I can help you pick a game or offer a spoiler-free hint. We’ll chat in Arabic.'],
    edenPlay:['العب مع الذكاء الاصطناعي','Play with RAVEN AI'],
    episode1:['الحلقة الأولى','Episode one'],episode2:['الحلقة الثانية','Episode two'],episode3:['الحلقة الثالثة','Episode three'],
    watchNav:['المشاهدة والقضية','Screenings and the case'],
    productionNav:['الإنتاج والتواصل','Production and contact'],
    openStudio:['افتح الاستوديو','Open the Studio'],
    taifPlay:['ابدأ القضية','Start case · Arabic'],
    taifContinue:['تابع التحقيق','Resume · Arabic'],
    taifEnd:['راجع نهايتك','View ending · Arabic'],
    taifMenu:['العب الاسم المحذوف · ٨ فصول','Play The Deleted Name · Arabic'],
    taifBadge:['٨ فصول','8 chapters · AR'],
    caseName:['الاسم المحذوف','The Deleted Name'],creativeStudio:['الاستوديو','Studio'],playAndMake:['استكشف','Explore'],
    exploreNight:['الألعاب والمحاكاة','Games and simulations'],animeManga:['الأنمي والمانجا','Anime and manga'],
    lateNight:['آخر الليل','Late Night'],twoMinutes:['عندي دقيقتين','I have two minutes'],fullEvening:['أبي أمسية كاملة','Plan a full evening'],
    nightPitch:['سجّل مسارك في المحطّة أو اصنع مشهدًا عند الرصيف.','Record your route at the station or stage a scene on the pier.'],enterNight:['ادخل آخر الليل','Enter Late Night'],
    inkTitle:['ليالي الحبر','Ink Nights'],inkPitch:['ركّب مشهد أنمي أو اطبع صفحة مانغا من لقطات المرفأ.','Cut an anime scene or print a manga page from the harbour.'],enterInk:['ادخل ليالي الحبر','Enter Ink Nights'],
    workshops:['ورش وتجارب','Workshops and games'],behind:['خلف الكادر','Behind the frame'],notes:['ملاحظات الإنتاج','Production notes'],explore:['اختر تجربة','Choose an experience'],
    afterShow:['بعد العرض','After the Show'],afterShowKind:['مونتاج وورش','Editing and workshops'],
    afterShowPitch:['عندك ١٢ ثانية وثلاث لقطات. بأي لقطة تفتتح المشهد؟','You have twelve seconds and three shots. Which one opens your scene?'],
    afterShowPlay:['العب آخر إرسال','Play Last Transmission'],
    labName:['مختبر رايفن','RAVEN Lab'],labKind:['تسع تجارب','Nine experiments'],enterLab:['ادخل المختبر','Enter the lab'],
    labPitch:['حقل جسيمات، وملعب فيزياء، ولعبة الحياة. تسع تجارب تشتغل بإصبعك.','A particle field, a physics playground and the Game of Life. Nine experiments, in Arabic.'],
    makerRole:['الكاتب والمخرج','Writer and director'],
    episodeList:['تصفّح الحلقات','Browse episodes'],
    openPaperClip:['افتح مقطع «الورق والهاتف»','Open the Paper and phone clip'],
    artCaption:['تصور بصري، ليس دليلًا','Visual concept, not evidence'],
    scope:['يُحفظ تقدّمك في هذا المتصفح عند السماح بالتخزين. الافتتاح القصير تجربة مستقلة، ولا ينتقل التقدّم بينهما.','This investigation is in Arabic. Progress stays in this browser if storage is allowed. The short opening is separate. Progress does not transfer.'],
    castReference:['وجوه وأماكن من الافتتاح القصير','Faces and places from the short opening'],
    castContext:['هذا مرجع بصري؛ وجود البطاقة لا يعني حضور الشخصية في الافتتاح.','This is a visual reference; a character card does not imply presence in the opening.'],
    retry:['أعد تحميل الصورة','Retry image'],loading:['جارٍ تحميل الصورة…','Loading image…'],
    gamesPlansNav:['ألعاب وخطط','Games and plans'],gamesPlansTitle:['ألعاب وخطط رايفن','RAVEN games and plans'],
    directPlay:['ألعاب رايفن','RAVEN games'],
    planWatch:['شاهد الحلقات','Episodes'],planPlay:['ابدأ القضية','Case opening'],planLab:['ادخل المختبر','Lab'],
    caseKind:['تحقيق تفاعلي','Interactive investigation'],
    cinemaGames:['تجارب السينما','Cinema games'],cinemaKind:['ألعاب الإنتاج والعرض','Production and screenings'],
    onairNav:['البوابة الاستعراضية','Showcase portal'],
    onairEyebrow:['عرض بصري · Onair','Visual showcase · Onair'],
    onairTitle:['بوابة RAVEN الاستعراضية','RAVEN Showcase Portal'],
    onairPitch:['جولة تحريرية تفاعلية في هوية رايفن وحلقات RAVEN 17 والقضية والمحطات الإبداعية.','An interactive editorial showcase of RAVEN’s identity, RAVEN 17 episodes, the case, and creative stations.'],
    onairEnter:['افتح البوابة','Open showcase'],
    kinNav:['تجربة RAVEN × Kin','RAVEN × Kin experience'],
    kinEyebrow:['تجربة ثلاثية الأبعاد · Kin OS','3D interactive space · Kin OS'],
    kinTitle:['مساحة RAVEN × Kin التفاعلية','RAVEN × Kin Interactive Space'],
    kinPitch:['سحابة نقاط ثلاثية الأبعاد تجمع حلقات RAVEN 17 وافتتاح «الاسم المحذوف» والعوالم الستة في تجربة عربية خاصة.','A 3D point-cloud space uniting RAVEN 17 episodes, The Deleted Name opening, and all six worlds.'],
    kinEnter:['ادخل التجربة','Enter space'],
  };
  const language = () => document.documentElement.lang === 'en' ? 1 : 0;
  const text = key => words[key]?.[language()] || '';
  const fullSite = document.getElementById('full-site');
  function directLink() {
    if (!fullSite || window !== window.top) return;
    const target = new URL('./', location.href);
    target.searchParams.set('lang',language() ? 'en' : 'ar');
    target.hash = location.hash || '#top';
    fullSite.href = target.href;
    fullSite.textContent = language()
      ? 'Standalone page · Open RAVEN with the music player'
      : 'تصفح مستقل · افتح رايفن مع مشغّل الموسيقى';
    fullSite.hidden = false;
  }
  // A record's presence isn't enough. Let the same reader that handles
  // recovery decide if it can offer a continuation. Never display its contents.
  let action = 'taifPlay';
  let check = 0;
  async function refreshCase() {
    const turn = ++check;
    let label = 'taifPlay';
    try {
      if (localStorage.getItem('raven.taif.t1') || localStorage.getItem('raven.taif.t1.previous')) {
        const { send } = await import('../deleted-name/taif/transport.js');
        const { menu } = await send();
        if (menu.doubt) label = menu.doubt.finished ? 'taifEnd' : 'taifContinue';
      }
    } catch { /* The case menu explains unavailable storage and offers guest play. */ }
    if (turn !== check || action === label) return;
    action = label;
    translate();
  }
  window.addEventListener('storage', e => {
    if (e.key === null || e.key.startsWith('raven.taif.')) refreshCase();
  });
  window.addEventListener('pageshow', () => refreshCase());
  window.addEventListener('hashchange', directLink);
  function translate() {
    directLink();
    document.querySelectorAll('a[href^="./deleted-name/taif/"]').forEach(link => {
      link.setAttribute('href', './deleted-name/taif/' + (language() ? '?lang=en' : ''));
    });
    document.querySelectorAll('[data-rvn-visual]').forEach(node => { if(words[node.dataset.rvnVisual]) node.textContent = text(node.dataset.rvnVisual === 'taifPlay' ? action : node.dataset.rvnVisual); });
    document.querySelectorAll('[data-rvn-visual-label]').forEach(node => node.setAttribute('aria-label',text(node.dataset.rvnVisualLabel)));
    for (const link of document.querySelectorAll('[data-after-show-play],[data-after-show-hub]')) {
      const activity = link.hasAttribute('data-after-show-play') ? 'activity=edit&' : '';
      link.setAttribute('href', './after-show/?' + activity + 'lang=' + (language() ? 'en' : 'ar'));
    }
    document.querySelectorAll('[data-night-route]').forEach(link => {
      const target=new URL(link.dataset.nightRoute,location.href);
      target.searchParams.set('lang',language() ? 'en' : 'ar');
      link.setAttribute('href',target.pathname+target.search+target.hash);
    });
    document.querySelectorAll('[data-raven-route="./episodes/"]').forEach(link => {
      link.href = './episodes/?lang=' + (language() ? 'en' : 'ar');
    });
    document.querySelectorAll('.rvnVisualRetry').forEach(node => { node.textContent = text(node.dataset.retrying === 'true' ? 'loading' : 'retry'); });
  }
  document.querySelectorAll('[data-rvn-visual-image]').forEach(image => {
    const frame = image.parentElement;
    const retry = document.createElement('button');
    retry.type='button';retry.className='rvnVisualRetry';retry.hidden=true;
    frame.append(retry);
    let timer;
    function failed(){clearTimeout(timer);frame.classList.add('is-image-unavailable');retry.hidden=false;retry.dataset.retrying='false';retry.removeAttribute('aria-disabled');retry.textContent=text('retry');}
    image.addEventListener('error',failed);
    image.addEventListener('load',() => {
      if(!image.naturalWidth)return;
      clearTimeout(timer);frame.classList.remove('is-image-unavailable');
      if(document.activeElement === retry) document.getElementById('rvnEnterDeletedName')?.focus({preventScroll:true});
      retry.hidden=true;retry.dataset.retrying='false';
    });
    retry.addEventListener('click',() => {
      if(retry.dataset.retrying==='true')return;
      retry.dataset.retrying='true';retry.setAttribute('aria-disabled','true');retry.textContent=text('loading');
      const url=new URL(image.currentSrc || image.src,location.href);url.searchParams.set('visual-retry',String(Date.now()));image.src=url.href;
      timer=setTimeout(failed,20000);
    });
    if(image.complete && !image.naturalWidth)failed();
  });
  // The old section bookmarks still reveal the same entries after grouping.
  function showBookmarkedGroup() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    const drawer = target.closest('.hub-drawer') ||
      (target.id === 'shadow-files' || target.id === 'games-plans'
        ? target.querySelector('.hub-drawer') : null);
    if (drawer) drawer.open = true;
  }
  showBookmarkedGroup();
  window.addEventListener('hashchange', showBookmarkedGroup);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href="#shadow-files"],a[href="#games-plans"]');
    if (link && !event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
      document.querySelector(link.hash + ' .hub-drawer').open = true;
    }
  });
  translate();
  refreshCase();
  window.RavenI18n?.subscribe?.(translate);
  document.addEventListener('raven:language',translate);
})();

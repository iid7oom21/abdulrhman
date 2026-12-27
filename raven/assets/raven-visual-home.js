/* Homepage presentation only. Existing player owns episodes; no game/save state. */
(() => {
  'use strict';
  const words = {
    footerNav:['روابط التذييل','Footer navigation'],worldsNav:['عوالم رايفن','RAVEN worlds'],
    tagline:['أصيغ الغموض فنيًا، وأبني عوالم خيالية لا تُنسى.','I craft mystery into art, and build worlds you will not forget.'],
    watchFirst:['شاهد الحلقة الأولى','Watch episode one'],reelAll:['كل الحلقات','All episodes'],seriesToggle:['المسلسل','The series'],seriesToggleHint:['RAVEN 17 — ثلاث حلقات','RAVEN 17 — three episodes'],
    episode1:['الحلقة الأولى','Episode one'],episode2:['الحلقة الثانية','Episode two'],episode3:['الحلقة الثالثة','Episode three'],
    watchNav:['المشاهدة والقضية','Screenings and the case'],
    productionNav:['الإنتاج والتواصل','Production and contact'],
    openStudio:['افتح الاستوديو','Open the Studio'],
    caseName:['الاسم المحذوف','The Deleted Name'],creativeStudio:['الاستوديو','Studio'],playAndMake:['العب واصنع','Play and create'],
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
    scope:['الافتتاح متاح هنا. متابعة القضية الكاملة تعتمد على اتصال الخدمة، وتوضح شاشة المتابعة ما يمكن نقله.','The opening is available here. Continuing the full case depends on service availability; the continuation screen explains what can carry over.'],
    castReference:['وجوه وأماكن من عالم القضية','Faces and places from the case'],
    castContext:['هذا مرجع بصري؛ وجود البطاقة لا يعني حضور الشخصية في الافتتاح.','This is a visual reference; a character card does not imply presence in the opening.'],
    retry:['أعد تحميل الصورة','Retry image'],loading:['جارٍ تحميل الصورة…','Loading image…'],
    gamesPlansNav:['ألعاب وخطط','Games and plans'],gamesPlansTitle:['ألعاب وخطط رايفن','RAVEN games and plans'],
    gamesPlansIntro:['من مشاهدة قصيرة إلى قضية كاملة وأمسية ألعاب — اختر طريقك، وكل طريق يفتح قسمه مباشرة.','From a short screening to a full case and a games evening — choose your path; each one opens its own section.'],
    planWatch:['١ · شاهد','1 · Watch'],planWatchText:['ثلاث حلقات قصيرة من RAVEN 17 قبل أي شيء آخر.','Three short RAVEN 17 episodes first.'],
    planPlay:['٢ · العب القضية','2 · Play the case'],planPlayText:['افتتاح «الاسم المحذوف» بأوراق واختيارات تقرأها بنفسك.','The Deleted Name opening, with papers and choices you read yourself.'],
    planTry:['٣ · جرّب الألعاب','3 · Try the games'],planTryText:['ورش مونتاج، ومحاكاة ليلية، وتسع تجارب في المختبر.','Editing workshops, night simulations, and nine lab experiments.'],
    playCaseOpening:['العب افتتاح القضية','Play the case opening'],
    casePitch:['خانة ممسوحة، ودعوة بعد العشاء، ومكتبة ما رجع منها صاحبها.','An erased field, an invitation after dinner, and a library its owner never came back from.'],
    enterAfterShow:['ادخل بعد العرض','Enter After the Show'],
    cinemaGames:['تجارب السينما','Cinema games'],enterCinemaGames:['تصفّح التجارب','Browse the games'],
    cinemaGamesPitch:['المونتاج والصورة، غرفة العرض، مكتب الإنتاج، وبرنامج الأمسية في محطات لعب قصيرة.','Editing and image, the projection room, the production desk, and the evening programme as short game stations.'],
    gamesPlansNote:['عندي دقيقتين؟ ابدأ من «آخر الليل». عندك أمسية؟ القضية والمختبر بانتظارك.','Two minutes? Start with Late Night. A full evening? The case and the lab are waiting.'],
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
    ravnRise:['صعود رايفن','RAVEN Rise'],
    ravnRiseKind:['لعبة تسلّق عمودية','Vertical Platformer'],
    ravnRisePitch:['تسلّق أبراج أرشيف الظل فوق الميناء الليلي، واجمع ملفات القضية وريش الغراب المضيء في رحلة صعود لا تنتهي.','Climb the Shadow Archive towers above the midnight harbour, collecting case files and glowing raven feathers in an endless vertical ascent.'],
    playRavnRise:['العب صعود رايفن','Play RAVEN Rise'],
    spaceWormEyebrow:['لعبة ثلاثية الأبعاد · WebGL','3D Arena Game · WebGL'],
    spaceWormTitle:['رايفن: مسار الظلال — دودة الفضاء ثلاثية الأبعاد','RAVEN: Trail of Shadows — 3D Space Worm'],
    spaceWormPitch:['انمُ في ساحة الأرشيف السداسية، اندفع نحو الأدلة، واقضم مسارات الخصوم فرديًا أو في فرق 6 ضد 6 لتتوج بوسام الغراب.','Grow across the obsidian archive arena, boost toward clues, and cut off rivals solo or in 6v6 team battles for the Raven Crown.'],
    spaceWormEnter:['العب الآن','Play now']
  };
  const language = () => document.documentElement.lang === 'en' ? 1 : 0;
  const text = key => words[key]?.[language()] || '';
  function translate() {
    document.querySelectorAll('[data-rvn-visual]').forEach(node => { if(words[node.dataset.rvnVisual]) node.textContent = text(node.dataset.rvnVisual); });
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
  const seriesToggle = document.getElementById('rvnSeriesToggle');
  const seriesPanel = document.getElementById('rvnSeriesPanel');
  seriesToggle?.addEventListener('click', () => {
    const open = seriesPanel.hasAttribute('hidden');
    seriesPanel.toggleAttribute('hidden', !open);
    seriesToggle.setAttribute('aria-expanded', String(open));
  });
  translate();
  window.RavenI18n?.subscribe?.(translate);
  document.addEventListener('raven:language',translate);
})();

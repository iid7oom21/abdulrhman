import { cover } from './raven/assets/home/covers.js?v=moon-1';
import { shiftStep } from './raven/assets/shift-info.js';
import { showGames } from './raven/assets/featured-games.js?v=midnight-1';
import { createPrologue, prologueDue } from './site-prologue.js?v=intro-2';

// A session welcome, independent of the persistent soundtrack and page routing.
// RAVEN's introduction plays first, once a session, and ends on the welcome's own
// picture. The welcome then shows the homepage's own film, in the same place and
// size, so entering changes the words around the picture and never the picture.
// Every destination is one press away, and there at once when motion or data use
// is reduced.

// The film in its two cuts, each from the smallest version to the most widely played.
const versions = [
  ['.av1.mp4', {tall:'av01.0.04M.08, mp4a.40.2', wide:'av01.0.05M.08, mp4a.40.2'}],
  ['.hevc.mp4', {tall:'hvc1.1.6.L90.B0, mp4a.40.2', wide:'hvc1.1.6.L93.B0, mp4a.40.2'}],
  ['.mp4', null]
];
const sizes = {tall:[680, 720], wide:[1280, 720]};

export function createEntryGate({ root, show = false, onEnter, onClose, onLanguage, navigate } = {}) {
  if (!show || typeof HTMLDialogElement === 'undefined') return null;
  let seen = false;
  try { seen = sessionStorage.getItem('raven_studio_ident_v1') === '1'; } catch {}
  if (seen) return null;
  const reduceMotion = document.documentElement.hasAttribute('data-quiet') || typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = !!(navigator.connection && (navigator.connection.saveData || /(^|-)2g$/.test(navigator.connection.effectiveType || '')));
  let intro = !reduceMotion && !saveData;
  let requested = false;
  // The same question the homepage asks before it chooses a cut.
  const upright = matchMedia('(max-width: 700px) and (orientation: portrait)');
  const cut = () => upright.matches ? 'tall' : 'wide';
  const film = ending => new URL(`assets/film/raven-wings-${cut()}${ending}${ending.endsWith(".mp4") ? "?v=flight-2" : ""}`, root).href;
  const dialog = document.createElement('dialog');
  dialog.id = 'archive-entry-gate';
  dialog.className = intro ? 'archive-entry is-intro' : 'archive-entry is-fallback';
  dialog.setAttribute('aria-labelledby', 'archive-entry-title');
  dialog.setAttribute('aria-describedby', 'archive-taif archive-watch');
  // Only static editorial content is inserted; visitor input never enters HTML.
  dialog.innerHTML = `
    <div class="archive-screen">
      <img class="archive-entry-art" alt="">
      <video class="archive-intro" playsinline muted loop preload="metadata" aria-label="أجنحة رايفن"></video>
    </div>
    <button id="archive-play-film" type="button" hidden>تشغيل الفيديو</button>
    <header class="archive-entry-bar">
      <span class="archive-wordmark" dir="ltr" translate="no">RAVEN</span>
      <button id="archive-sound" class="archive-sound" type="button">تشغيل صوت الفيلم</button>
      <a id="archive-arcade">١٠٤ ألعاب</a>
      <button id="archive-language" type="button" lang="en">EN</button>
    </header>
    <div class="archive-entry-content">
      <h1 id="archive-entry-title">شاهد قصة أو حلّ قضية</h1>
      <div class="archive-features">
        <a id="archive-taif" data-rvn-mark="seal"><span></span><strong></strong></a>
        <a id="archive-watch" data-rvn-mark="reel"><span></span><strong dir="ltr">RAVEN 17</strong></a>
      </div>
      <div class="archive-doors">
        <button id="archive-enter" type="button">ادخل الرئيسية مع الموسيقى</button>
        <button id="archive-skip" type="button">ادخل بدون موسيقى</button>
      </div>
    </div>
    <div class="featuredGames compact" role="navigation"></div>
    <button class="archive-jump" type="button" aria-controls="archive-destinations"><span>وصول سريع</span></button>
    <nav id="archive-destinations" class="archive-destinations">
      <a id="archive-episodes" data-rvn-mark="reel">حلقات RAVEN 17</a>
      <a id="archive-library" data-rvn-mark="books">مكتبة رايفن</a>
      <a id="archive-case" data-rvn-mark="ledger">افتتاح الاسم المحذوف</a>
      <a id="archive-entry-copy" data-rvn-mark="lantern"><span></span><strong></strong></a>
      <a id="archive-play-edit" data-rvn-mark="montage">العب آخر إرسال</a>
      <a id="archive-after-show" data-rvn-mark="projector">بعد العرض</a>
      <a id="archive-night-hub" data-rvn-mark="moon">آخر الليل</a>
      <a id="archive-ink" data-rvn-mark="ink">ليالي الحبر</a>
      <a id="archive-night-short" data-rvn-mark="clock">عندي دقيقتين</a>
      <a id="archive-night-evening" data-rvn-mark="plan">أبي أمسية كاملة</a>
      <a id="archive-studio" data-rvn-mark="studio">الاستوديو</a>
      <a id="archive-behind" data-rvn-mark="camera">خلف الكادر</a>
      <button id="archive-replay" type="button" data-rvn-mark="raven">شاهد المقدمة</button>
    </nav>`;
  const video = dialog.querySelector('.archive-intro');
  const soundButton = dialog.querySelector('#archive-sound');
  const playButton = dialog.querySelector('#archive-play-film');
  playButton.hidden = intro;
  const skipButton = dialog.querySelector('#archive-skip');
  const languageButton = dialog.querySelector('#archive-language');
  const enterButton = dialog.querySelector('#archive-enter');
  const jump = dialog.querySelector('.archive-jump');
  const destinations = dialog.querySelector('.archive-destinations');
  const replayButton = dialog.querySelector('#archive-replay');
  const prologue = createPrologue({
    root, dialog, landing: dialog.querySelector('.archive-screen'),
    onClose() {
      if (intro) playFilm();
      enterButton.focus({preventScroll:true});
    }
  });
  jump.addEventListener('click', () => {
    destinations.querySelector('a').focus({preventScroll:true});
    jump.scrollIntoView({block:'start', behavior:reduceMotion ? 'instant' : 'smooth'});
  });
  const artwork = dialog.querySelector('.archive-entry-art');
  // The film's first frame is on screen before the film is.
  const showArt = () => {
    [artwork.width, artwork.height] = sizes[cut()];
    artwork.src = film('.webp');
  };
  artwork.addEventListener('error', () => {
    if (artwork.src.endsWith('.webp')) artwork.src = film('.jpg');
    else dialog.classList.add('art-unavailable');
  });
  artwork.addEventListener('load', () => dialog.classList.remove('art-unavailable'));
  showArt();
  const sync = (language = document.documentElement.lang) => {
    const en = language === 'en';
    dialog.lang = en ? 'en' : 'ar';
    languageButton.lang = en ? 'ar' : 'en';
    languageButton.textContent = en ? 'AR' : 'EN';
    languageButton.setAttribute('aria-label', en ? 'اقرأ بالعربية' : 'Read in English');
    const row = dialog.querySelector('.featuredGames');
    showGames(row, dialog.lang, true);
    // ملفات الظل stands first beside the games and opens its section on the homepage.
    let files = row.querySelector('#archive-shadow');
    if (!files) {
      files = document.createElement('a');
      files.id = 'archive-shadow';
      files.className = 'gameIcon';
      const tile = document.createElement('span'), image = new Image(320, 320);
      tile.className = 'gameArt';
      image.alt = '';
      tile.append(cover(image, 'shadow-320.webp', 'shadow-320.webp'), document.createElement('i'));
      files.append(tile, document.createElement('strong'));
      row.prepend(files);
    }
    files.href = new URL('raven/?lang=' + dialog.lang + '#shadow-files', root).href;
    files.querySelector('i').textContent = en ? '50 files' : '٥٠ ملفًا';
    files.querySelector('strong').textContent = en ? 'Shadow files' : 'ملفات الظل';
    const shortcuts = [
      ['archive-arcade','raven/#games','صالة الألعاب','Arcade'],
      ['archive-library','raven/#home-arcade','مكتبة رايفن','RAVEN library'],
      ['archive-episodes','raven/episodes/','حلقات RAVEN 17','RAVEN 17 episodes'],
      ['archive-case','raven/deleted-name/','افتتاح الاسم المحذوف','The Deleted Name opening'],
      ['archive-after-show','raven/after-show/','بعد العرض','After the Show'],
      ['archive-ink','raven/late-night/ink-studio.html','ليالي الحبر','Ink Nights'],
      ['archive-studio','studio/','الاستوديو','Studio'],
      ['archive-behind','raven/#behind-paper-phone','خلف الكادر','Behind the scenes'],
      ['archive-play-edit','raven/after-show/?activity=edit','العب آخر إرسال','Play Last Transmission'],
      ['archive-night-hub','raven/late-night/','آخر الليل','Late Night'],
      ['archive-night-short','raven/late-night/station-shadow.html','عندي دقيقتين','I have two minutes'],
      ['archive-night-evening','raven/late-night/festival-chair.html','أبي أمسية كاملة','Plan a full evening']
    ];
    for (const [id, path, ar, english] of shortcuts) {
      const item = dialog.querySelector('#' + id);
      const target = new URL(path, root);
      target.searchParams.set('lang', en ? 'en' : 'ar');
      item.href = target.href;
      item.textContent = en ? english : ar;
    }
    dialog.dir = en ? 'ltr' : 'rtl';
    dialog.querySelector('#archive-entry-title').textContent = en ? 'Watch a story or solve a case' : 'شاهد قصة أو حلّ قضية';
    const watch = dialog.querySelector('#archive-watch');
    watch.href = new URL('raven/episodes/?episode=1&lang=' + dialog.lang, root).href;
    watch.firstElementChild.textContent = en ? 'Watch episode one' : 'شاهد الحلقة الأولى';
    const taif = dialog.querySelector('#archive-taif');
    taif.href = new URL('raven/deleted-name/taif/', root).href;
    taif.firstElementChild.textContent = en ? 'Case in Arabic' : 'ابدأ القضية';
    taif.lastElementChild.textContent = en ? 'The Deleted Name' : 'الاسم المحذوف';
    const invitation = dialog.querySelector('#archive-entry-copy');
    const step = shiftStep();
    invitation.href = new URL('raven/dispatch/?lang='+dialog.lang+'#patrol', root).href;
    invitation.firstElementChild.textContent = step === 3 ? (en ? 'Your ending' : 'نهايتك') :
      step >= 0 ? (en ? 'Continue' : 'تابع التحقيق') : (en ? 'Short case' : 'قضية قصيرة');
    invitation.lastElementChild.textContent = en ? 'The Last Shift' : 'الوردية الأخيرة';
    jump.querySelector('span').textContent = en ? 'Explore' : 'استكشف';
    destinations.setAttribute('aria-label',en?'RAVEN destinations':'وجهات رايفن');
    enterButton.textContent = en ? 'Enter home with music' : 'ادخل الرئيسية مع الموسيقى';
    skipButton.textContent = en ? 'Enter without music' : 'ادخل بدون موسيقى';
    video.setAttribute('aria-label',en?'RAVEN\'s wings':'أجنحة رايفن');
    playButton.textContent = en ? 'Play video' : 'تشغيل الفيديو';
    soundButton.textContent = en
      ? (video.muted ? 'Unmute film' : 'Mute film') : (video.muted ? 'تشغيل صوت الفيلم' : 'كتم الفيلم');
    soundButton.setAttribute('aria-pressed',String(!video.muted));
    replayButton.textContent = en ? 'Watch the intro' : 'شاهد المقدمة';
    prologue.sync();
  };
  let stall = 0;
  let attempt = 0;
  const restFilm = () => {
    ++attempt;
    clearTimeout(stall);
    video.pause();
    video.classList.remove('is-playing');
    video.removeAttribute('src');
    video.load();
  };
  const showFallback = () => {
    if (!intro) return;
    intro = false;
    restFilm();
    dialog.classList.replace('is-intro', 'is-fallback');
    playButton.hidden = false;
    if (document.activeElement === soundButton) playButton.focus({preventScroll:true});
  };
  // A browser can advertise a codec it cannot decode. Try the universal MP4
  // before asking for a tap. A permissions block needs a gesture immediately.
  const recover = () => {
    if (!intro || !dialog.open) return;
    if (video.src !== film('.mp4')) playFilm(true);
    else showFallback();
  };
  const playFilm = (compatible = false) => {
    const run = ++attempt;
    clearTimeout(stall);
    video.classList.remove('is-playing');
    const [ending] = versions.find(([, codecs]) => !codecs || video.canPlayType(`video/mp4; codecs="${codecs[cut()]}"`));
    video.src = film(compatible ? '.mp4' : ending);
    stall = setTimeout(() => { if (run === attempt && !video.classList.contains('is-playing')) showFallback(); }, 12000);
    video.play().catch(error => {
      if (run !== attempt || !dialog.open) return;
      if (error.name === 'NotSupportedError') recover();
      else showFallback();
    });
  };
  playButton.addEventListener('click', () => {
    requested = true;
    intro = true;
    dialog.classList.replace('is-fallback','is-intro');
    playButton.hidden = true;
    video.muted = true;
    sync(dialog.lang);
    playFilm();
  });
  enterButton.addEventListener('click', event => {
    onEnter?.(event);
    dialog.close();
  });
  dialog.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (navigate?.(link.href)) event.preventDefault();
    dialog.close();
  });
  languageButton.addEventListener('click', () => {
    const nextLanguage = languageButton.lang;
    sync(nextLanguage);
    onLanguage?.(nextLanguage);
  });
  skipButton.addEventListener('click', () => dialog.close());
  // Asked for by hand, the introduction plays from its start with its sound.
  replayButton.addEventListener('click', () => { restFilm(); prologue.play({ sound:true }); });
  soundButton.addEventListener('click', () => {
    video.muted = !video.muted;
    if (!video.muted && video.paused) video.play().catch(() => {});
    sync(dialog.lang);
  });
  video.addEventListener('playing', () => { clearTimeout(stall); video.classList.add('is-playing'); });
  video.addEventListener('error', () => { if (video.error && video.hasAttribute('src')) recover(); });
  // Turning the phone changes the cut, exactly as it does on the homepage.
  const recut = () => { showArt(); if (intro && !prologue.open) playFilm(); };
  upright.addEventListener?.('change', recut);
  // Where the film stands as the doors open, and the frame it stands on.
  const filmMoment = () => {
    if (!intro || !video.classList.contains('is-playing') || video.readyState < 2) return null;
    try {
      const picture = document.createElement('canvas');
      [picture.width, picture.height] = [video.videoWidth, video.videoHeight];
      picture.getContext('2d').drawImage(video, 0, 0);
      return { time: video.currentTime, picture };
    } catch { return { time: video.currentTime, picture: null }; }
  };
  dialog.addEventListener('close', () => {
    try { sessionStorage.setItem('raven_studio_ident_v1', '1'); } catch {}
    clearTimeout(stall);
    prologue.dispose();
    upright.removeEventListener?.('change', recut);
    const moment = filmMoment();
    intro = false;
    if (video.hasAttribute('src')) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    onClose?.(requested ? {...moment, requested:true} : moment);
    dialog.remove();
  }, { once: true });
  document.body.append(dialog);
  sync(new URL(location.href).searchParams.get('lang') === 'en' ? 'en' : document.documentElement.lang);
  try { dialog.showModal(); } catch { dialog.remove(); return null; }
  if (intro && prologueDue()) prologue.play();
  else {
    if (intro) playFilm();
    enterButton.focus({preventScroll:true});
  }
  // The first focus is placed by the page. Its ring appears once the keyboard is used.
  dialog.classList.add('is-fresh');
  dialog.addEventListener('keydown', () => dialog.classList.remove('is-fresh'), { once: true });
  return { sync, get open() { return dialog.open; } };
}

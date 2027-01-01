// Play the owner's full 45-second film. Try audible playback first. Where the
// browser needs a gesture, keep the same video running silently until the tap.

const source = 'assets/intro/raven-worlds.mp4';
const still = 'assets/intro/raven-worlds.webp';
const key = 'raven_prologue_v1';
const words = {
  ar: { film:'مقدمة رايفن', play:'تشغيل المقدمة', sound:'تشغيل الصوت', mute:'كتم الصوت', wide:'ملء الشاشة', narrow:'تصغير الشاشة', skip:'تخطي المقدمة', wait:'جارٍ التحميل…' },
  en: { film:'RAVEN introduction', play:'Play the intro', sound:'Turn sound on', mute:'Mute', wide:'Full screen', narrow:'Exit full screen', skip:'Skip intro', wait:'Loading…' }
};

// An ordinary visit respects the visitor's preferences and plays once per tab.
// A dedicated intro link can replay the film even after a previous visit.
let watched = false;
export function prologueDue(requested = false) {
  if (navigator.onLine === false) return false;
  if (requested) return true;
  if (document.documentElement.hasAttribute('data-quiet') || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.connection?.saveData || /(^|-)[23]g$/.test(navigator.connection?.effectiveType || '')) return false;
  try { return !watched && sessionStorage.getItem(key) !== '1'; } catch { return !watched; }
}

export function createPrologue({ root, dialog, landing, onClose } = {}) {
  let now = null;

  function play({ sound = true } = {}) {
    if (now) return;
    const layer = document.createElement('section');
    layer.className = 'prologue';
    // Static markup only; visitor input never enters it.
    layer.innerHTML = `
      <div class="prologue-ground" aria-hidden="true"><canvas width="48" height="48"></canvas></div>
      <div class="prologue-picture">
        <video playsinline preload="auto"></video>
        <span class="prologue-line" aria-hidden="true"></span>
      </div>
      <button class="prologue-play" type="button" hidden></button>
      <p class="prologue-wait" role="status"></p>
      <button class="prologue-wide" type="button"></button>
      <button class="prologue-sound" type="button"></button>
      <button class="prologue-skip" type="button"></button>`;
    const find = name => layer.querySelector('.prologue-' + name);
    const video = layer.querySelector('video');
    const picture = find('picture'), line = find('line'), wait = find('wait');
    const playButton = find('play'), soundButton = find('sound'), wideButton = find('wide'), skipButton = find('skip');
    const pen = layer.querySelector('canvas').getContext('2d');
    // Only the film can be reached until it ends or is skipped.
    const beneath = [...dialog.children];
    const listening = new AbortController();
    const { signal } = listening;
    let started = false, resume = false, held = false, late = 0, slow = 0;

    video.muted = video.defaultMuted = !sound;
    video.disablePictureInPicture = video.disableRemotePlayback = true;
    video.poster = new URL(still, root).href;
    video.src = new URL(source, root).href;
    wideButton.hidden = !(layer.requestFullscreen || video.webkitEnterFullscreen);

    const text = () => words[dialog.lang] || words.ar;
    const label = () => {
      const say = text();
      layer.setAttribute('aria-label', say.film);
      video.setAttribute('aria-label', say.film);
      layer.classList.toggle('is-muted', video.muted);
      layer.classList.toggle('needs-sound', held && video.muted);
      playButton.textContent = say.play;
      soundButton.textContent = video.muted ? say.sound : say.mute;
      wideButton.textContent = document.fullscreenElement === layer ? say.narrow : say.wide;
      skipButton.textContent = say.skip;
      if (wait.textContent) wait.textContent = say.wait;
    };
    // A short pause for data is not worth a word. A long one is, and a film that
    // cannot start or go on never keeps anyone from the site.
    const settled = () => {
      clearTimeout(slow);
      clearTimeout(late);
      wait.textContent = '';
    };
    const waiting = () => {
      settled();
      slow = setTimeout(() => { wait.textContent = text().wait; }, 1500);
      late = setTimeout(() => close(), 12000);
    };

    const begin = () => {
      playButton.hidden = true;
      waiting();
      video.play().catch(error => {
        if (now !== run || error.name === 'AbortError') return;
        if (error.name !== 'NotAllowedError') close();
        else if (!video.muted) {
          held = true;
          video.defaultMuted = video.muted = true;
          label();
          begin();
        }
        else {
          // Low power mode refuses even a silent start. One press starts it with sound.
          settled();
          playButton.hidden = false;
        }
      });
    };

    // The film's last frame is the welcome's picture at another size. The welcome
    // shows it whole or, upright, its middle at full height: match the heights.
    const leave = landed => {
      if (document.documentElement.hasAttribute('data-quiet') || matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
      const from = picture.getBoundingClientRect(), to = landing.getBoundingClientRect();
      if (!landed || !to.height) return layer.animate({ opacity:[1, 0] }, { duration:350, easing:'ease', fill:'forwards' }).finished;
      const scale = to.height / from.height;
      const x = to.left + to.width / 2 - from.left - from.width * scale / 2;
      find('ground').animate({ opacity:[1, 0] }, { duration:800, delay:150, easing:'ease', fill:'both' });
      picture.animate({ transform:['none', `translate(${x}px,${to.top - from.top}px) scale(${scale})`] },
        { duration:950, easing:'cubic-bezier(.6,0,.2,1)', fill:'forwards' });
      return picture.animate({ opacity:[1, 0] }, { duration:400, delay:800, fill:'both' }).finished;
    };
    const stop = () => {
      now = null;
      watched = true;
      try { sessionStorage.setItem(key, '1'); } catch {}
      listening.abort();
      settled();
      clearInterval(glow);
      video.pause();
      for (const part of beneath) part.inert = false;
      dialog.classList.remove('is-prologue');
      layer.classList.add('is-closing');
      layer.inert = true;
    };
    const drop = () => {
      video.removeAttribute('src');
      video.load();
      layer.remove();
    };
    const close = async (landed = false) => {
      if (now !== run) return;
      const wide = document.fullscreenElement === layer;
      if (video.webkitDisplayingFullscreen) video.webkitExitFullscreen();
      stop();
      if (wide) await document.exitFullscreen().catch(() => {});
      onClose?.();
      await Promise.resolve(leave(landed && !wide)).catch(() => {});
      drop();
    };

    video.addEventListener('playing', () => { started = true; settled(); playButton.hidden = true; }, { signal });
    video.addEventListener('waiting', waiting, { signal });
    // A call, a headset or a media key can pause it. The way back is the same button.
    video.addEventListener('pause', () => { if (!document.hidden && !video.ended) { settled(); playButton.hidden = false; } }, { signal });
    video.addEventListener('timeupdate', () => {
      if (video.duration) line.style.setProperty('--part', video.currentTime / video.duration);
    }, { signal });
    video.addEventListener('volumechange', label, { signal });
    video.addEventListener('ended', () => close(true), { signal });
    video.addEventListener('error', () => close(), { signal });
    // Leaving an iPhone's own full-screen player pauses the film.
    video.addEventListener('webkitendfullscreen', () => { if (!video.ended) begin(); }, { signal });
    playButton.addEventListener('click', () => {
      if (!started || held) {
        held = false;
        video.muted = false;
      }
      begin();
      skipButton.focus({ preventScroll:true });
    }, { signal });
    // The browser held the sound back: the first press anywhere gives it. The sound
    // button answers for itself, and skipping or leaving asks for nothing.
    const release = event => {
      if (!held || event.key === 'Escape' || event.key === 'Tab' || event.target.closest('.prologue-play, .prologue-sound, .prologue-skip')) return;
      held = false;
      video.muted = false;
      if (video.paused) begin();
    };
    dialog.addEventListener('click', release, { signal, capture:true });
    dialog.addEventListener('keydown', release, { signal, capture:true });
    soundButton.addEventListener('click', () => {
      held = false;
      video.muted = !video.muted;
      if (video.paused) begin();
    }, { signal });
    wideButton.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else if (layer.requestFullscreen) {
          await layer.requestFullscreen({ navigationUI:'hide' });
          await screen.orientation.lock('landscape');
        } else video.webkitEnterFullscreen();
      } catch { /* A device that cannot turn the picture still shows all of it. */ }
    }, { signal });
    document.addEventListener('fullscreenchange', label, { signal });
    skipButton.addEventListener('click', () => close(), { signal });
    // Escape leaves the film, not the welcome behind it.
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      close();
    }, { signal });
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); }, { signal });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        resume = !video.paused;
        video.pause();
        settled();
      } else if (resume) {
        resume = false;
        begin();
      }
    }, { signal });
    // An upright phone has room around the film: the film itself lights it, and its
    // first frame does until there is a film. A few dots drawn large are already soft.
    // A blur filter over the room cost the film one frame in five.
    const dots = document.createElement('canvas').getContext('2d');
    const light = (picture, strength) => {
      dots.drawImage(picture, 0, 0, 4, 4);
      pen.globalAlpha = strength;
      pen.drawImage(dots.canvas, 0, 0, 48, 48);
    };
    // The light is optional on phones that cannot allocate another canvas.
    let glow;
    if (dots && pen) {
      dots.canvas.width = dots.canvas.height = 4;
      dots.imageSmoothingQuality = pen.imageSmoothingQuality = 'high';
      const first = new Image();
      first.onload = () => { if (!started && !signal.aborted) light(first, 1); };
      first.src = video.poster;
      glow = setInterval(() => {
        if (started && !video.paused && video.readyState >= 2) light(video, .3);
      }, 160);
    }

    const run = now = { label, dispose() { stop(); drop(); } };
    label();
    for (const part of beneath) part.inert = true;
    dialog.classList.add('is-prologue');
    dialog.scrollTop = 0;
    dialog.prepend(layer);
    skipButton.focus({ preventScroll:true });
    // Opened in a background tab, it waits to be looked at.
    if (document.hidden) resume = true;
    else begin();
  }

  return {
    play,
    sync() { now?.label(); },
    dispose() { now?.dispose(); },
    get open() { return Boolean(now); }
  };
}

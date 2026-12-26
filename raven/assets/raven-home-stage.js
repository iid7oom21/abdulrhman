/* The homepage hall: the opening film lights the page around it, the bar shows the
   name once the film that carries it has gone, and each RAVEN 17 frame shows how
   much of it was watched on this device.
   Presentation only: nothing is stored, requested from the case, or sent. */
(() => {
  'use strict';
  const english = () => document.documentElement.lang === 'en';

  // ---- Screen light -------------------------------------------------------
  const light = document.getElementById('ravenHallLight');
  const film = document.getElementById('ravenHeroMotion');
  const poster = document.getElementById('ravenHeroStill');
  const surface = light?.getContext('2d');
  if (surface && film) {
    const {width, height} = light;
    // Reduced this far, the picture is only colour. Enlarging it again in steps
    // spreads that colour smoothly, with no CSS blur to repaint on every frame.
    const canvas = (w, h) => {
      const node = document.createElement('canvas'); node.width = w; node.height = h;
      const ink = node.getContext('2d'); ink.imageSmoothingEnabled = true; ink.imageSmoothingQuality = 'high';
      return ink;
    };
    const small = canvas(64, 36), seed = canvas(16, 9), glow = canvas(48, 30), falloff = canvas(width, height);
    surface.imageSmoothingEnabled = true; surface.imageSmoothingQuality = 'high';
    falloff.translate(width / 2, height / 2); falloff.scale(width / 2, height / 2);
    const edge = falloff.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [at, alpha] of [[0, 1], [.32, .92], [.55, .6], [.78, .2], [.92, .04], [1, 0]]) edge.addColorStop(at, `rgba(0,0,0,${alpha})`);
    falloff.fillStyle = edge; falloff.fillRect(-1, -1, 2, 2);
    const layer = (ink, mode, paint) => { ink.globalCompositeOperation = mode; paint(ink); };
    let lit = false;
    const cast = (picture, share) => {
      try {
        small.drawImage(picture, 0, 0, 64, 36);
        seed.globalAlpha = share;
        seed.drawImage(small.canvas, 0, 0, 16, 9);
        // The film is mostly night. Its moonlight is deepened, then raised until it
        // reaches the walls; black stays black, so the room is never washed grey.
        layer(glow, 'copy', ink => ink.drawImage(seed.canvas, 0, 0, 48, 30));
        layer(glow, 'saturation', ink => { ink.fillStyle = 'rgba(64,140,206,.34)'; ink.fillRect(0, 0, 48, 30); });
        layer(glow, 'color-dodge', ink => { ink.fillStyle = 'rgb(66,74,84)'; ink.fillRect(0, 0, 48, 30); });
        layer(surface, 'copy', ink => ink.drawImage(glow.canvas, 0, 0, width, height));
        layer(surface, 'destination-in', ink => ink.drawImage(falloff.canvas, 0, 0));
      } catch { return; } // The screen itself never depends on its light.
      if (!lit) { lit = true; light.classList.add('is-lit'); }
    };
    const still = new Image();
    still.onload = () => { if (film.paused) cast(still, 1); };
    if (poster) still.src = poster.currentSrc || poster.src;
    // Five readings a second are enough for a glow. One reading is ever pending,
    // so a film that stalls and resumes never starts a second loop.
    let pending = false;
    const nextFrame = () => {
      if (typeof film.requestVideoFrameCallback === 'function') film.requestVideoFrameCallback(follow); else follow();
    };
    const follow = () => {
      pending = false;
      if (film.paused || film.ended) return;
      if (film.readyState >= 2) cast(film, lit ? .45 : 1);
      pending = true;
      setTimeout(nextFrame, 190);
    };
    film.addEventListener('playing', () => { if (!pending) { pending = true; nextFrame(); } });
  }

  // ---- The name in the bar ------------------------------------------------
  const bar = document.querySelector('.ravenNav'), screen = document.querySelector('.hallScreen');
  if (bar && screen && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => bar.classList.toggle('is-over-film', entry.isIntersecting),
      {rootMargin: `-${bar.offsetHeight * 2}px 0px 0px`}).observe(screen);
  }

  // ---- Watched share ------------------------------------------------------
  const frames = [...document.querySelectorAll('[data-home-episode]')].map(link => {
    const [minutes, seconds] = link.querySelector('.runtime').textContent.split(':').map(Number);
    return {link, id: Number(link.dataset.homeEpisode), length: minutes * 60 + seconds, bar: link.querySelector('.reelSeen')};
  });
  const clock = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  function showWatched() {
    for (const {link, id, length, bar} of frames) {
      const saved = window.RavenEpisodeProgress?.read(id);
      const seen = saved?.available ? Math.min(saved.seconds, length) : 0;
      bar.hidden = !seen;
      bar.style.setProperty('--seen', String(seen / length));
      const name = link.querySelector('.reelName').textContent;
      if (seen) link.setAttribute('aria-label', english() ? `${name}, continue from ${clock(seen)}` : `${name}، كمّل من ${clock(seen)}`);
      else link.removeAttribute('aria-label');
    }
  }
  showWatched();
  document.addEventListener('raven:language', () => queueMicrotask(showWatched));
  document.addEventListener('raven:progress', showWatched);
  window.addEventListener('pageshow', event => { if (event.persisted) showWatched(); });
})();

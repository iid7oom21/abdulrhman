/* Keep original artwork when it loads; report only observed preview failures. */
(function () {
  'use strict';
  const gallery = document.querySelector('.rvnVaultGrid');
  const player = document.getElementById('ravenEpisodePlayer');
  const records = [];
  const RETRY_TIMEOUT_MS = 20000;
  const words = {
    heading: ['معاينات الصور', 'Image previews'],
    preview: ['تعذر تحميل معاينة هذه الصورة.', 'This image preview could not load.'],
    poster: ['تعذر تحميل صورة الغلاف.', 'The cover image could not load.'],
    retry: ['أعد تحميل الصورة', 'Retry image'],
    loading: ['جارٍ تحميل الصورة…', 'Loading image…'],
    timeout: ['استغرق تحميل الصورة وقتًا أطول من المتوقع. يمكنك إعادة المحاولة.', 'The image is taking longer than expected. You can retry.'],
    film: ['RAVEN 17 · صورة الغلاف', 'RAVEN 17 · cover image']
  };
  const text = key => words[key][document.documentElement.lang === 'en' ? 1 : 0];
  const homeRoot = new URL('../', import.meta.url);
  function localArtwork(value) {
    try {
      const url = new URL(value, location.href);
      if (url.origin !== location.origin || !/\.(?:webp|jpe?g|png)$/i.test(url.pathname)) return false;
      return ['../assets/film/', './assets/'].some(folder =>
        url.href.startsWith(new URL(folder, homeRoot).href));
    } catch (_) { return false; }
  }
  function element(tag, className) {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  }
  const panel = element('div', 'rvnMediaRetries');
  panel.hidden = true;
  const heading = element('p', 'rvnMediaRetriesHeading');
  panel.append(heading);
  gallery?.after(panel);

  function title(record) { return record.anchor?.querySelector('strong')?.textContent || text('film'); }
  function render() {
    heading.textContent = text('heading');
    panel.hidden = !records.some(record => record.state === 'failed' || record.state === 'retrying');
    records.forEach(record => {
      const unavailable = record.state === 'failed' || record.state === 'retrying';
      const message = record.state === 'retrying' ? 'loading' : record.timedOut ? 'timeout' : record.kind;
      record.notices.forEach(note => {
        note.hidden = !unavailable;
        note.textContent = unavailable ? text(message) : '';
      });
      record.controls.forEach(({row, label, button, result}) => {
        row.hidden = !unavailable;
        label.textContent = title(record);
        button.textContent = text(record.state === 'retrying' ? 'loading' : 'retry');
        button.setAttribute('aria-label', text('retry') + ': ' + title(record));
        button.setAttribute('aria-disabled', String(record.state === 'retrying'));
        result.textContent = record.attempt && unavailable ? text(message) : '';
      });
    });
  }
  function controls(record, parent) {
    const row = element('div', 'rvnMediaRetryRow');
    const label = element('p', 'rvnMediaRetryLabel');
    const button = element('button', 'rvnMediaRetry');
    const result = element('span', 'rvnMediaRetryResult');
    result.setAttribute('role', 'status');
    result.setAttribute('aria-live', 'polite');
    result.setAttribute('aria-atomic', 'true');
    button.type = 'button';
    button.addEventListener('click', () => {
      if (record.state !== 'failed') return;
      clearTimeout(record.timer);
      const attempt = ++record.attempt;
      record.timedOut = false;
      record.state = 'retrying';
      render();
      const retry = new URL(record.original, location.href);
      retry.searchParams.set('raven-media-retry', String(attempt));
      // Bound explicit retries only: untouched lazy artwork may not have
      // requested its image yet. A timeout never starts another request.
      record.timer = setTimeout(() => {
        if (record.attempt !== attempt || record.state !== 'retrying') return;
        record.state = 'failed';
        record.timedOut = true;
        render();
      }, RETRY_TIMEOUT_MS);
      if (record.retry) record.retry(retry.href);
      else record.image.src = retry.href;
    });
    row.append(label, button, result);
    parent.append(row);
    record.controls.push({row, label, button, result});
  }
  function notice(parent) {
    const note = element('p', 'rvnMediaNotice');
    note.hidden = true;
    parent.append(note);
    return note;
  }
  function track(record) {
    record.state = 'pending';
    record.attempt = 0;
    record.timer = null;
    record.timedOut = false;
    record.controls = [];
    records.push(record);
    if (gallery) controls(record, panel);
    record.image.addEventListener('error', () => {
      clearTimeout(record.timer);
      record.timedOut = false;
      record.state = 'failed';
      record.failed();
      render();
    });
    record.image.addEventListener('load', () => {
      if (!record.image.naturalWidth) return;
      clearTimeout(record.timer);
      record.timedOut = false;
      const focusedRetry = record.controls.some(({button}) => button === document.activeElement);
      record.state = 'loaded';
      record.loaded();
      if (focusedRetry) {
        const target = record.anchor || document.activeElement.closest('.ep-hero')?.querySelector('.ep-play') || player;
        target?.focus({preventScroll: true});
      }
      render();
    });
  }

  gallery?.querySelectorAll('a > img').forEach(image => {
    const original = image.getAttribute('src');
    if (!localArtwork(original)) return;
    const anchor = image.parentElement;
    const record = {
      image, original, anchor, kind: 'preview', notices: [notice(anchor)],
      failed: () => anchor.classList.add('rvnMediaUnavailable'),
      loaded: () => anchor.classList.remove('rvnMediaUnavailable')
    };
    track(record);
    // A cached error may have arrived before this deferred script ran.
    if (image.complete) {
      record.state = image.naturalWidth ? 'loaded' : 'failed';
      if (!image.naturalWidth) record.failed();
    }
  });

  const originalPoster = player?.getAttribute('poster');
  // Episodes normally reuse the responsive cover for the player. Observe
  // that request directly instead of requesting a second copy of the art.
  const cover = player && !originalPoster && document.querySelector('.ep-hero-image img');
  if (cover || localArtwork(originalPoster)) {
    const image = cover || new Image();
    const screen = player.closest('.rvnScreen');
    player.addEventListener('loadedmetadata', () => screen?.classList.remove('rvnMediaPosterUnavailable'));
    const posterPanel = element('div', 'rvnMediaPosterStatus');
    if (originalPoster) posterPanel.dataset.explicit = '';
    screen?.after(posterPanel);
    const posterNote = notice(posterPanel);
    posterNote.id = 'rvnPosterLoadNotice';
    player.setAttribute('aria-describedby', [player.getAttribute('aria-describedby'), posterNote.id].filter(Boolean).join(' '));
    let removedPoster = false;
    const record = {
      image, original: originalPoster, kind: 'poster', notices: [posterNote],
      failed() {
        if (cover) record.original = cover.currentSrc || cover.src;
        if (player.getAttribute('poster') === originalPoster) {
          player.removeAttribute('poster');
          removedPoster = true;
          if (player.readyState < 1) screen?.classList.add('rvnMediaPosterUnavailable');
        }
      },
      loaded() {
        if (removedPoster && !player.hasAttribute('poster')) {
          player.poster = image.currentSrc || image.src;
          removedPoster = false;
          screen?.classList.remove('rvnMediaPosterUnavailable');
        }
      }
    };
    track(record);
    controls(record, posterPanel);
    if (cover) {
      const caption = document.querySelector('.ep-hero-copy');
      const recovery = element('div', 'ep-art-recovery');
      caption?.append(recovery);
      record.notices.push(notice(recovery));
      controls(record, recovery);
      // Only the active single-file <source> or the desktop <img> changes.
      record.retry = url => {
        const source = [...cover.parentElement.querySelectorAll('source')].find(s => matchMedia(s.media).matches);
        if (source) source.srcset = url;
        else cover.src = url;
      };
      if (cover.complete && !cover.naturalWidth) {
        record.state = 'failed';
        record.failed();
      }
    } else {
      // Explicit remote video posters have no error event. Probe them once.
      image.src = originalPoster;
    }
  }
  document.addEventListener('raven:language', render);
  render();
})();

// The homepage opens archive files in a window of its own (assets/home-files.js) and
// loads this page there with ?embed=1. Opened directly, the archive ignores this file.
(() => {
  let hall;
  try {
    hall = parent !== window && new URLSearchParams(location.search).has('embed') && parent.RavenFiles;
  } catch { return; }
  if (!hall) return;
  const root = document.documentElement;
  const home = path => path.replace(/(?:content|index)\.html$/, '');
  const archive = home(location.pathname);
  const route = () => location.hash.slice(1) || 'desk';
  root.classList.add('inside');
  // Files and nights have the window's bar alone. The archive's lists keep their tabs.
  const mark = () => root.classList.toggle('inside-list', !/^(?:entry|case|short|club)-|^(?:patrol|bell)$/.test(route()));
  mark();

  // The site bridge serves the shell's own page, one level up. Pass sound on to it.
  const held = new Set();
  const hold = (source, on) => {
    held[on ? 'add' : 'delete'](source);
    parent.RavenArchiveAudio?.hold('open-file', held.size > 0);
  };
  window.RavenArchiveAudio = {hold};
  let audible = [];
  const watch = new MutationObserver(() => listen());
  function listen() {
    audible.filter(media => !media.isConnected).forEach(media => media.pause());
    audible = [...document.querySelectorAll('audio, video')].filter(media =>
      !media.paused && !media.ended && !media.error && !media.muted && media.volume > 0);
    hold('media', audible.length > 0);
    if (audible.length) watch.observe(document, {childList:true, subtree:true});
    else watch.disconnect();
  }
  for (const name of ['play', 'playing', 'pause', 'ended', 'volumechange', 'emptied', 'error']) {
    document.addEventListener(name, event => {
      if (event.target instanceof HTMLMediaElement) listen();
    }, true);
  }
  addEventListener('pagehide', () => {
    watch.disconnect();
    held.clear();
    hold('media', false);
  });

  // One Back always returns to the homepage, however many files were read on the way.
  const go = next => {
    if (next === 'vault') hall.index();
    else location.replace('#' + next);
  };
  // A scene opened from its play sign on the homepage starts by itself, once.
  window.RavenInside = {go, plays: () => hall.plays()};
  addEventListener('hashchange', () => {
    if (location.hash === '#desk-main') return;
    mark();
    hall.moved(route());
  });
  addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
        link.hasAttribute('download') || (link.target && !['_self', '_top'].includes(link.target))) return;
    const url = new URL(link.href);
    if (!/^https?:$/.test(url.protocol)) return;
    if (url.origin !== location.origin) {
      link.target = '_top';
      return;
    }
    const here = home(url.pathname) === archive;
    if (here && url.hash === '#desk-main') return;
    event.preventDefault();
    if (here) go(url.hash.slice(1) || 'desk');
    else hall.visit(url.href);
  });
  addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented && !document.fullscreenElement &&
        !document.querySelector('dialog[open]')) hall.close();
  });
})();

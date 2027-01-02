// The public, read-only Pages shell. Keep saves, API calls, films, audio, game
// data, partial downloads, third parties and other apps out of CacheStorage.
const CACHE_NAME = 'raven-pwa-v3';
const CORE_ASSETS = ['./', './index.html', './content.html', './manifest.json'];
const scope = new URL(self.registration.scope);
const prefix = CACHE_NAME + ':' + scope.pathname + ':';
// Start generated shell (node scripts/pwa-snapshot.mjs)
const REVISION = '5cd290b0cfdd9f15';
const SHELL = [
  "../assets/film/raven-wings-tall.webp",
  "../assets/film/raven-wings-wide.webp",
  "../assets/texts/raven-texts.js?v=mati-1.0.1",
  "../mix-tools.js",
  "../site-audio.js?v=midnight-1",
  "../site-bridge.js?v=moon-1",
  "../site-player.css?v=arrival-1",
  "../site-player.js?v=arrival-1",
  "../site-prologue.js?v=arrival-1",
  "../site-reading.js?v=moon-1",
  "./after-show/workshops.js",
  "./arcade/art-night.js",
  "./arcade/art-space.js",
  "./arcade/art-studio.js",
  "./arcade/cards.css?v=desk-1",
  "./arcade/catalog.js",
  "./arcade/gallery.js?v=midnight-1",
  "./arcade/labels.js",
  "./arcade/portraits.js",
  "./arcade/source-serif-4.woff2",
  "./assets/favicon.svg",
  "./assets/featured-games.css?v=art-1",
  "./assets/featured-games.js?v=midnight-1",
  "./assets/fonts/plex-arabic-300.woff2",
  "./assets/fonts/plex-arabic-600.woff2",
  "./assets/fonts/plex-latin-300.woff2",
  "./assets/fonts/plex-latin-400.woff2",
  "./assets/fonts/plex-latin-600.woff2",
  "./assets/fonts/raven-r.woff2",
  "./assets/fonts/reem-kufi-arabic.woff2",
  "./assets/fonts/reem-kufi-marks.woff2",
  "./assets/game-icons/deleted-name-night-sm.webp",
  "./assets/game-icons/night-of-the-raven-sm.webp",
  "./assets/game-icons/ravnrise-sm.webp",
  "./assets/game-icons/space-worm-sm.webp",
  "./assets/home-files.js?v=home-3",
  "./assets/home-games.js?v=ninth-1",
  "./assets/home-library.js?v=ninth-1",
  "./assets/home.js?v=evelyn-1",
  "./assets/home/covers.js?v=moon-1",
  "./assets/home/eden.webp",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-maskable-512.png",
  "./assets/library.js?v=ninth-1",
  "./assets/mix.js?v=home-1",
  "./assets/move-panel.js?v=touch-2",
  "./assets/raven-deleted-name-home.js?v=taif-1",
  "./assets/raven-enhancements-v1.js?v=hall-3",
  "./assets/raven-home-resume.css?v=wings-1",
  "./assets/raven-home-resume.js?v=hall-3",
  "./assets/raven-home-stage.css?v=ninth-2",
  "./assets/raven-home-stage.js?v=wings-1",
  "./assets/raven-i18n.js?v=screening-room-1",
  "./assets/raven-marks.css?v=1",
  "./assets/raven-media-fallback.css?v=wings-1",
  "./assets/raven-media-fallback.js?v=hall-3",
  "./assets/raven-obsidian-noir.css?v=wings-1",
  "./assets/raven-reading.css?v=moon-1",
  "./assets/raven-refinement-v2.js?v=hall-3",
  "./assets/raven-visual-home.js?v=evelyn-1",
  "./assets/reading-controls.css?v=moon-1",
  "./assets/screen-privacy.js",
  "./assets/screening.js?v=hall-3",
  "./assets/shift-info.js",
  "./assets/shift.js?v=atlas-1",
  "./assets/site-motion.css?v=1",
  "./assets/world-art.js",
  "./assets/world-catalog.js?v=desk-1",
  "./assistant/widget.css?v=eden-1",
  "./assistant/widget.js?v=touch-2",
  "./deleted-name/taif/entry.css?v=1",
  "./dispatch/cases/catalog.js",
  "./dispatch/cutroom/catalog.js",
  "./dispatch/door.js?v=light-1",
  "./dispatch/noir/catalog.js",
  "./dispatch/objects/catalog.js",
  "./dispatch/press/catalog.js",
  "./dispatch/share.js",
  "./dispatch/soundlab/catalog.js",
  "./dispatch/soundlab/keys.js",
  "./dispatch/state.js",
  "./dispatch/third/catalog.js?v=home-1",
  "./dispatch/wave/catalog.js?v=atlas-1",
  "./dispatch/wave/shared.js",
  "./games/ninth-line/art/card.webp",
  "./games/pier-seven/art/channel.webp",
  "./late-night/ash-harbor/art/ch1.webp",
  "./late-night/catalog.js",
  "./late-night/ink/catalog.js",
  "./offline.html",
  "./pwa.js",
  "./raven-ai.js?v=ninth-1",
  "./short-cases/catalog.js",
  "./terminal-preview/assets/cinzel.woff2",
  "./terminal-preview/assets/ibm-plex-arabic.woff2"
];
// End generated shell
const cacheId = prefix + REVISION;
const absolute = file => new URL(file, scope).href;
const assets = [...CORE_ASSETS, ...SHELL].map(absolute);
const byPath = new Map(assets.map(url => [new URL(url).pathname, url]));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheId);
    // Atomic, versioned snapshot. A failed fetch leaves the active release intact.
    await cache.addAll(assets.map(url => new Request(url, { cache: 'no-cache', credentials: 'omit' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheId)
      .map(key => caches.delete(key)));
    // The original release used an unscoped cache. Retire only entries owned
    // by this installation, never another site sharing this Pages origin.
    for (const key of ['raven-pwa-v1', 'raven-pwa-v2']) {
      if (!keys.includes(key)) continue;
      const legacy = await caches.open(key);
      for (const request of await legacy.keys()) {
        if (request.url.startsWith(scope.href)) await legacy.delete(request);
      }
    }
    await self.clients.claim();
  })());
});

async function offlinePage(cache) {
  // Keep the requested address for Retry, including when hosted in #site-content.
  const page = await cache.match(absolute('./offline.html'));
  if (!page) return Response.error();
  const html = (await page.text()).replace('<base href="./">', '<base href="' + scope.pathname + '">');
  return new Response(html, { headers: { 'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-store' } });
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('Range') || request.headers.has('Authorization')) return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin) return;
  const homeFile = byPath.get(url.pathname);
  const navigation = request.mode === 'navigate' && url.pathname.startsWith(scope.pathname);
  if (!homeFile && !navigation) return;
  // A stale cache must never hide a successful deployment or an HTTP error.
  // Writes only happen at install from the fixed list, never from visitor URLs.
  event.respondWith(fetch(request, navigation ? {cache:'no-cache'} : undefined).catch(async () => {
    const cache = await caches.open(cacheId);
    if (homeFile) {
      const cached = await cache.match(homeFile);
      if (cached) return cached;
    }
    if (navigation) return offlinePage(cache);
    return Response.error();
  }));
});

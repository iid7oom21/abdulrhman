// One registration per page, scoped to the Pages subdirectory. Native shells
// already ship these files, and the child shares its host's registration.
(() => {
  if (window.top !== window || !window.isSecureContext ||
      !('serviceWorker' in navigator) || window.Capacitor?.isNativePlatform?.()) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
      .catch(() => {
        // Private browsing or a failed update must never prevent normal navigation.
        document.documentElement.dataset.offlineSupport = 'unavailable';
      });
  }, { once: true });
})();

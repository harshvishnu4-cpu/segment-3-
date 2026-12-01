// Offline after the first visit: every page registers the same versioned
// service worker (built by vite.config.js), which caches the whole site.
// Add ?sw=off to the address, or set window.__askAgainConfig = { sw: false }, to skip it.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const off = new URLSearchParams(window.location.search).get('sw') === 'off' || window.__askAgainConfig?.sw === false;
  if (!off) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

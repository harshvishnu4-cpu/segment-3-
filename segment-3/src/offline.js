// Offline after the first visit: every page registers the same service worker
// (sw.js), which caches the whole site. It is skipped on localhost so that
// local edits always show at once; add ?sw=on to the address to test it there,
// or ?sw=off to switch it off anywhere.
if ('serviceWorker' in navigator) {
  const q = new URLSearchParams(window.location.search).get('sw');
  const local = ['localhost', '127.0.0.1', ''].includes(window.location.hostname);
  const off = q === 'off' || window.__askAgainConfig?.sw === false || (local && q !== 'on');
  if (!off) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(new URL('../sw.js', import.meta.url)).catch(() => {});
    });
  }
}

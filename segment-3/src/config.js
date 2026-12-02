// Runtime configuration. A host page may set window.__askAgainConfig before
// the module loads; URL parameters are for development and testing.
//   audio:       { clipId: url }  local audio overrides (same ids as ASSETS.md)
//   narratorCues: { clipId: Rhubarb JSON URL }
//   narratorAssets: aligned PNG folder (default ./assets/narrator/)
//   demoNarration: false disables bundled synthetic guide and conductor recordings
//   idleSeconds: inactivity limit (default 120)
//   tts:         false disables the development fallback voice
//   autoplay:    true skips the "Tap to listen" gate (host already has a gesture)
//   sw:          false disables the offline service worker
export function readConfig() {
  const host = window.__askAgainConfig || {};
  const q = new URLSearchParams(window.location.search);
  const idle = Number(q.get('idle') ?? host.idleSeconds);
  return {
    audio: host.audio || {},
    narratorCues: host.narratorCues || {},
    narratorAssets: host.narratorAssets || './assets/narrator/',
    demoNarration: host.demoNarration !== false,
    idleSeconds: Number.isFinite(idle) && idle > 0 ? idle : 120,
    tts: q.get('tts') === 'off' ? false : host.tts !== false,
    autoplay: host.autoplay === true,
    sw: q.get('sw') === 'off' ? false : host.sw !== false,
  };
}

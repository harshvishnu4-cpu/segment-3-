// One voice at a time. Every narrator line, instruction and feedback clip goes
// through play(); starting a clip stops the one before it, so audio can never
// overlap. A clip with no sound file becomes a timed wait (the caller shows its
// text), so the stage still works without audio.

import { FILES } from './asset-list.js';
import { fallbackMs } from './scenes.js';

const EXT = ['mp3', 'm4a', 'ogg', 'wav'];
const have = new Set(FILES);

/** URL of a bundled file "base.ext", or null when it has not been supplied. */
export function findAsset(base, exts = EXT) {
  for (const ext of exts) if (have.has(`${base}.${ext}`)) return new URL(`../${base}.${ext}`, import.meta.url).href;
  return null;
}
export const hasAudio = (clip) => !!findAsset(clip.audio);

export function createAudioManager({ silent = false } = {}) {
  let el = null; // the HTMLAudioElement that is playing
  let src = null; // which clip it is (its file name without the ending)
  let token = 0; // goes up whenever playback is replaced or stopped
  let elapsed = 0;
  let timedLeft = 0; // ms left on a clip that has no sound file
  let onDone = null;
  let muted = false;
  let paused = false;
  const cache = new Map();

  function finish(mine) {
    if (mine !== token) return; // a stale 'ended' from a replaced clip
    const done = onDone;
    el = null;
    onDone = null;
    timedLeft = 0;
    token++;
    if (done) done();
  }

  function stop() {
    token++;
    elapsed = 0;
    if (el) {
      el.pause();
      el.onended = el.onerror = null;
      el = null;
    }
    timedLeft = 0;
    onDone = null;
  }

  return {
    /** Fetch upcoming clips ahead of time. */
    preload(clips) {
      for (const c of clips) {
        const url = !silent && c && findAsset(c.audio);
        if (url && !cache.has(url)) {
          const a = new Audio();
          a.preload = 'auto';
          a.src = url;
          cache.set(url, a);
        }
      }
    },
    /** Plays a clip, replacing whatever was playing. done() runs once, when it ends by itself. */
    play(clip, done) {
      stop();
      const mine = token;
      onDone = done || null;
      const url = silent ? null : findAsset(clip.audio);
      if (!url) {
        timedLeft = fallbackMs(clip.text); // no file: the caller is showing the words
        return { real: false };
      }
      el = cache.get(url) || new Audio(url);
      src = clip.audio;
      cache.set(url, el);
      el.muted = muted;
      try {
        el.currentTime = 0;
      } catch {
        /* not loaded yet */
      }
      el.onended = () => finish(mine);
      el.onerror = () => {
        // a broken file: fall back to a timed wait rather than stalling the stage
        if (mine !== token) return;
        el = null;
        timedLeft = fallbackMs(clip.text);
      };
      if (!paused) el.play().catch(() => el && el.onerror());
      return { real: true };
    },
    stop,
    /** Driven by the app's frame loop; only clips without a sound file need it. */
    update(dt) {
      if (paused) return;
      if (el || timedLeft > 0) elapsed += dt / 1000;
      if (timedLeft <= 0) return;
      timedLeft -= dt;
      if (timedLeft <= 0) finish(token);
    },
    setPaused(on) {
      paused = on;
      if (!el) return;
      if (on) el.pause();
      else el.play().catch(() => {});
    },
    setMuted(on) {
      muted = on;
      if (el) el.muted = on;
    },
    speechState: () => ({ active: !paused && (el ? !el.paused && !el.ended : timedLeft > 0), time: el ? el.currentTime : elapsed }),
    isPlaying: () => !!el || timedLeft > 0,
    /** The sound that is loaded now, for the narrator's lip sync: { src, el } or null. */
    media: () => (el ? { src, el } : null),
  };
}

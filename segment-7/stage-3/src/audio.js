// One sound at a time. Speaker lines, narration, model lines and the learner's
// own clips all go through here; starting anything stops what was playing, so
// audio can never overlap. A queue plays items one after another (the review of
// a call). Every step carries a token, so an 'ended' event from something that
// was replaced or stopped cannot move a later queue on.
//
// A bundled clip with no sound file becomes a timed wait (the caller shows its
// words), so the stage still works without audio.

import { FILES } from './asset-list.js';
import { LEVELS, LEVEL_HZ } from './levels.js';
import { fallbackMs } from './calls.js';

const EXT = ['mp3', 'm4a', 'ogg', 'wav'];
const have = new Set(FILES);

/** URL of a bundled file "base.ext", or null when it has not been supplied. */
export function findAsset(base, exts = EXT) {
  for (const ext of exts) if (have.has(`${base}.${ext}`)) return new URL(`../${base}.${ext}`, import.meta.url).href;
  return null;
}
export const hasAudio = (clip) => !!findAsset(clip.audio);
const nameOf = (clip) => clip.audio.split('/').pop();

export function createAudio({ silent = false } = {}) {
  let el = null; // the HTMLAudioElement that is playing
  let token = 0; // goes up whenever playback is replaced or stopped
  let timedLeft = 0; // ms left on an item that has no sound (missing file, or a marker)
  let capLeft = 0; // safety limit for a learner clip whose 'ended' never comes
  let clock = 0; // seconds into the current item
  let onDone = null;
  let item = null; // what is playing: { clip } | { url, capMs } | { waitMs }
  let muted = false;
  let paused = false;
  const cache = new Map();

  function finish(mine) {
    if (mine !== token) return; // stale: this item was replaced or stopped
    const done = onDone;
    if (el) el.onended = el.onerror = null;
    el = null;
    item = null;
    onDone = null;
    timedLeft = 0;
    capLeft = 0;
    token++;
    if (done) done();
  }

  function stop() {
    token++;
    if (el) {
      el.pause();
      el.onended = el.onerror = null;
      el = null;
    }
    item = null;
    onDone = null;
    timedLeft = 0;
    capLeft = 0;
    clock = 0;
  }

  /** Plays one item, replacing whatever was playing. done() runs once, when it ends by itself. */
  function playItem(it, done) {
    stop();
    const mine = token;
    item = it;
    onDone = done || null;
    if (it.waitMs != null) {
      timedLeft = it.waitMs;
      return { real: false };
    }
    const url = it.url || (silent ? null : findAsset(it.clip.audio));
    if (!url) {
      timedLeft = it.clip ? fallbackMs(it.clip.text) : 600; // no file: the caller is showing the words
      return { real: false };
    }
    el = (it.clip && cache.get(url)) || new Audio(url);
    if (it.clip) cache.set(url, el);
    else capLeft = it.capMs || 0;
    el.muted = muted;
    try {
      el.currentTime = 0;
    } catch {
      /* not loaded yet */
    }
    el.onended = () => finish(mine);
    el.onerror = () => {
      // a file that will not play: fall back to a timed wait rather than stalling
      if (mine !== token) return;
      el = null;
      capLeft = 0;
      timedLeft = it.clip ? fallbackMs(it.clip.text) : 600;
    };
    if (!paused) el.play().catch(() => el && el.onerror && el.onerror());
    return { real: true };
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
    play: (clip, done) => playItem({ clip }, done),
    /** The sound that is loaded now, for the narrator's lip sync: { src, el } or null. */
    media: () => (el && item?.clip ? { src: item.clip.audio, el } : null),
    /** Plays items in order. onItem(index) as each starts; onDone() after the last. */
    playQueue(items, { onItem, onDone: after } = {}) {
      const step = (i) => {
        if (i >= items.length) {
          if (after) after();
          return;
        }
        playItem(items[i], () => step(i + 1));
        if (onItem) onItem(i);
      };
      step(0);
    },
    stop,
    /** Driven by the app's clock; only soundless items and the safety limit need it. */
    update(dt) {
      if (paused) return;
      if (el || timedLeft > 0) clock += dt / 1000;
      if (timedLeft > 0) {
        timedLeft -= dt;
        if (timedLeft <= 0) finish(token);
      } else if (el && capLeft > 0) {
        capLeft -= dt;
        if (capLeft <= 0) {
          el.pause();
          finish(token);
        }
      }
    },
    setPaused(on) {
      paused = on;
      if (!el) return;
      if (on) el.pause();
      else el.play().catch(() => {});
    },
    isPaused: () => paused,
    setMuted(on) {
      muted = on;
      if (el) el.muted = on;
    },
    /** Loudness now, 0..1: measured for bundled clips, a plain pattern for anything else that is sounding. */
    level() {
      if (paused || !item || item.waitMs != null) return 0;
      const t = el ? el.currentTime : clock;
      if (el && (el.paused || el.ended)) return 0;
      const env = item.clip && el ? LEVELS[nameOf(item.clip)] : null;
      if (env) return env[Math.min(env.length - 1, Math.floor(t * LEVEL_HZ))] || 0;
      return 0.3 + 0.25 * Math.abs(Math.sin(t * 7.3)) + 0.2 * Math.abs(Math.sin(t * 13.1));
    },
    isPlaying: () => !!el || timedLeft > 0,
  };
}

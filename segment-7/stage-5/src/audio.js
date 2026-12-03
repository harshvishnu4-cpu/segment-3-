// One sound at a time: the narrator, the other person's lines, the model, and
// the learner's own recording all go through here. Starting one stops whatever
// was playing, so speech never overlaps. Each play carries a token, so an
// 'ended' from a clip that was replaced or stopped changes nothing.
// A missing or unplayable file is reported, never waited for.

import { FILES } from './asset-list.js';

const AUDIO_EXT = ['mp3', 'm4a', 'ogg', 'wav'];
const IMAGE_EXT = ['webp', 'png', 'jpg', 'svg'];
const have = new Set(FILES);

function find(base, exts) {
  for (const ext of exts) if (have.has(`${base}.${ext}`)) return new URL(`../${base}.${ext}`, import.meta.url).href;
  return null;
}
/** URL of a bundled picture, or null when it has not been supplied. */
export const imageUrl = (base) => find(base, IMAGE_EXT);

export function createAudio({ silent = false, onChange = () => {} } = {}) {
  let el = null;
  let token = 0;
  let playing = null; // the id of what is sounding, or null
  let settle = null; // resolves the play() that is in progress
  let source = null; // which bundled clip is loaded (its file name without the ending); null for the learner's own
  const cache = new Map();
  const urlOf = (src) => (silent ? null : find(src, AUDIO_EXT));

  function set(id) {
    if (playing === id) return;
    playing = id;
    onChange(playing);
  }
  function stop() {
    token++;
    if (el) {
      el.pause();
      el.onended = el.onerror = null;
      el = null;
    }
    set(null);
    // whoever was waiting on that sound is told it was stopped, so nothing waits for ever
    if (settle) {
      const done = settle;
      settle = null;
      done('stopped');
    }
  }
  /** Resolves 'ended', 'stopped' (replaced or stopped) or 'unavailable'. */
  function start(id, url, keep) {
    stop();
    if (!url) return Promise.resolve('unavailable');
    const mine = token;
    el = (keep && cache.get(url)) || new Audio(url);
    if (keep) cache.set(url, el);
    try {
      el.currentTime = 0;
    } catch {
      /* not loaded yet */
    }
    return new Promise((resolve) => {
      settle = resolve;
      const finish = (how) => {
        if (mine !== token) return; // already stopped, and already told so
        el.onended = el.onerror = null;
        el = null;
        token++;
        settle = null;
        set(null);
        resolve(how);
      };
      el.onended = () => finish('ended');
      el.onerror = () => finish('unavailable');
      set(id);
      el.play().catch(() => finish('unavailable')); // blocked or broken: no sound, no stall
    });
  }

  return {
    has: (src) => !!urlOf(src),
    /** Fetch upcoming clips ahead of time. */
    preload(sources) {
      for (const src of sources) {
        const url = urlOf(src);
        if (url && !cache.has(url)) {
          const a = new Audio();
          a.preload = 'auto';
          a.src = url;
          cache.set(url, a);
        }
      }
    },
    /** A bundled clip, from its start. */
    play(id, src) {
      const done = start(id, urlOf(src), true);
      source = src;
      return done;
    },
    /** The learner's own recording (an object URL made on this device). */
    playUrl(id, url) {
      const done = start(id, url, false);
      source = null;
      return done;
    },
    stop,
    playing: () => playing,
    /** The sound that is loaded now, for the narrator's lip sync: { src, el } or null. */
    media: () => (el && source ? { src: source, el } : null),
  };
}

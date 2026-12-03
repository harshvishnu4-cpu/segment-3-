// One sound at a time: the narrator, Sana's voice message, the examples, the
// models and the learner's own clip all go through here. Starting one stops
// whatever was playing, so nothing overlaps. A stopped sound tells whoever was
// waiting, and a missing or unplayable file is reported, never waited for.

import { FILES } from './asset-list.js';

const AUDIO_EXT = ['mp3', 'm4a', 'ogg', 'wav'];
const IMAGE_EXT = ['webp', 'png', 'jpg', 'svg'];
const have = new Set(FILES);

function find(base, exts) {
  for (const ext of exts) if (have.has(`${base}.${ext}`)) return new URL(`../${base}.${ext}`, import.meta.url).href;
  return null;
}
export const imageUrl = (base) => find(base, IMAGE_EXT);

export function createAudio({ silent = false, onChange = () => {} } = {}) {
  let el = null;
  let token = 0;
  let playing = null; // id of what is loaded (playing or paused), or null
  let paused = false;
  let settle = null;
  let source = null; // which bundled clip is loaded (its file name without the ending); null for the learner's own
  const cache = new Map();
  const urlOf = (src) => (silent ? null : find(src, AUDIO_EXT));
  const tell = () => onChange({ id: playing, paused });

  function stop() {
    token++;
    if (el) {
      el.pause();
      el.onended = el.onerror = null;
      el = null;
    }
    const was = playing;
    playing = null;
    paused = false;
    if (settle) {
      const done = settle;
      settle = null;
      done('stopped');
    }
    if (was) tell();
  }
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
        if (mine !== token) return;
        el.onended = el.onerror = null;
        el = null;
        token++;
        settle = null;
        playing = null;
        paused = false;
        tell();
        resolve(how);
      };
      el.onended = () => finish('ended');
      el.onerror = () => finish('unavailable');
      playing = id;
      paused = false;
      tell();
      el.play().catch(() => finish('unavailable'));
    });
  }

  return {
    has: (src) => !!urlOf(src),
    play(id, src) {
      const done = start(id, urlOf(src), true);
      source = src;
      return done;
    },
    playUrl(id, url) {
      const done = start(id, url, false);
      source = null;
      return done;
    },
    /** Pause or carry on with what is loaded (the voice message's play/pause button). */
    pause() {
      if (!el || paused) return;
      el.pause();
      paused = true;
      tell();
    },
    resume() {
      if (!el || !paused) return;
      paused = false;
      tell();
      el.play().catch(() => stop());
    },
    stop,
    state: () => ({ id: playing, paused }),
    /** The sound that is loaded now, for the narrator's lip sync: { src, el } or null. */
    media: () => (el && source ? { src: source, el } : null),
    /** How far through the loaded sound we are: { at, of } in seconds, or null. */
    progress: () => (el && Number.isFinite(el.duration) && el.duration > 0 ? { at: el.currentTime, of: el.duration } : null),
  };
}

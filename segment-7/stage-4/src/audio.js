// One sound at a time: the narrator, a sentence, or a library word. Starting
// one stops whatever was playing, so nothing overlaps. Each play carries a
// token, so an 'ended' from a clip that was replaced or stopped changes nothing.
// A missing or unplayable file is reported, never waited for: the words are on
// screen, so the stage carries on without sound.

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
  let source = null; // which clip it is (its file name without the ending)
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
  }

  return {
    /** True when a sound file exists for this source. */
    has: (src) => !!urlOf(src),
    /** Plays it from the start. Resolves 'ended', 'stopped' (replaced or stopped) or 'unavailable'. */
    play(id, src) {
      stop();
      const url = urlOf(src);
      if (!url) return Promise.resolve('unavailable');
      const mine = token;
      el = cache.get(url) || new Audio(url);
      source = src;
      cache.set(url, el);
      try {
        el.currentTime = 0;
      } catch {
        /* not loaded yet */
      }
      return new Promise((resolve) => {
        const finish = (how) => {
          if (mine !== token) return resolve('stopped');
          el.onended = el.onerror = null;
          el = null;
          token++;
          set(null);
          resolve(how);
        };
        el.onended = () => finish('ended');
        el.onerror = () => finish('unavailable');
        set(id);
        el.play().catch(() => finish('unavailable')); // blocked or broken: no sound, no stall
      });
    },
    stop,
    playing: () => playing,
    /** The sound that is loaded now, for the narrator's lip sync: { src, el } or null. */
    media: () => (el ? { src: source, el } : null),
  };
}

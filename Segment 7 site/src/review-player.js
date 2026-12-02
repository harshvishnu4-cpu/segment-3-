// "Listen to your run": the learner's own independent-round clips, in order,
// with Meera's replies between them. One sound at a time. Local playback only.

import { LINES, STOP_ORDER, lineFallbackMs } from './content.js';
import { findAsset, AUDIO_EXT } from './assets.js';

const REPLY = { stop1: 'm1', stop2: 'm2', stop3: 'm3', stop4: 'm4' };

export function createReviewPlayer({ recorder, onItem, onDone }) {
  let token = 0;
  let queue = [];
  let audio = null;
  let timedLeft = 0; // ms left on a line that has no voice file
  let playing = false;
  let muted = false;
  let paused = false;

  function silence() {
    if (audio) {
      audio.pause();
      audio.onended = audio.onerror = null;
      audio = null;
    }
    timedLeft = 0;
  }

  function next(mine) {
    if (mine !== token) return;
    silence();
    const item = queue.shift();
    if (!item) {
      playing = false;
      onItem(null);
      onDone();
      return;
    }
    onItem(item);
    const go = () => next(mine);
    if (item.url) {
      audio = new Audio(item.url);
      audio.muted = muted && item.type === 'line'; // mute never hides the learner's own clip
      audio.onended = go;
      audio.onerror = go; // an unreadable clip is skipped, not fatal
      audio.play().catch(go);
    } else {
      timedLeft = item.ms; // no voice file: hold the subtitle instead
    }
  }

  return {
    play() {
      const mine = ++token;
      queue = [];
      for (const stop of STOP_ORDER) {
        const key = `independent:${stop}`;
        if (recorder.has(key)) queue.push({ type: 'you', stop, url: recorder.urlFor(key) });
        const line = LINES[REPLY[stop]];
        queue.push({ type: 'line', stop, line, url: findAsset(line.audio, AUDIO_EXT), ms: lineFallbackMs(line) });
      }
      playing = true;
      paused = false;
      next(mine);
    },
    stop() {
      token++;
      silence();
      queue = [];
      if (playing) {
        playing = false;
        onItem(null);
      }
    },
    /** Driven by the app's one frame loop; only timed (voiceless) lines need it. */
    update(dt) {
      if (!playing || paused || timedLeft <= 0) return;
      timedLeft -= dt;
      if (timedLeft <= 0) next(token);
    },
    setPaused(on) {
      paused = on;
      if (!audio) return;
      if (on) audio.pause();
      else if (playing) audio.play().catch(() => next(token));
    },
    setMuted(on) {
      muted = on;
    },
    isPlaying: () => playing,
  };
}

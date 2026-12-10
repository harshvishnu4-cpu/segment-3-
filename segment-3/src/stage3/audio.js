// One voice at a time. Recorded clips first; if a clip cannot play, the
// device's own speech voice reads the line; if that is missing too, the game
// carries on with the on-screen text. play() always resolves (it never blocks).
// pause() and resume() hold a line where it is (the lesson's Pause pop-up);
// while held, the safety net below does not count down either.
import { urls } from '../core/manifest.js';

const FILES = urls('stage3Audio', 'audio/stage3/');

export function createAudio() {
  const el = new Audio();
  el.preload = 'auto';
  let finish = null;
  let unavailable = false;
  let held = false; // paused by the lesson's Pause
  let usingFile = false; // the line is the recorded clip (not the device voice)
  let guard = null; // safety net: { id, left, since, done }

  function armGuard() {
    if (!guard) return;
    const g = guard;
    g.since = performance.now();
    g.id = setTimeout(() => g.done(false), g.left);
  }
  function holdGuard() {
    if (!guard) return;
    clearTimeout(guard.id);
    guard.left = Math.max(0, guard.left - (performance.now() - guard.since));
  }

  function stop() {
    held = false;
    el.pause();
    el.onended = el.onerror = null;
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* ignore */
    }
    const f = finish;
    finish = null;
    f?.(false);
  }

  function pause() {
    if (!finish || held) return;
    held = true;
    holdGuard();
    el.pause();
    try {
      window.speechSynthesis?.pause();
    } catch {
      /* ignore */
    }
  }
  function resume() {
    if (!held) return;
    held = false;
    armGuard();
    if (usingFile && !el.ended) el.play().catch(() => {});
    try {
      window.speechSynthesis?.resume();
    } catch {
      /* ignore */
    }
  }

  function speak(text, done) {
    const synth = window.speechSynthesis;
    if (!synth || !text) return done(false);
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-IN';
      u.rate = 0.95;
      let started = false;
      u.onstart = () => (started = true);
      u.onend = () => done(true);
      u.onerror = () => done(false);
      synth.speak(u);
      setTimeout(() => !started && !held && done(false), 1500); // no voice on this device
    } catch {
      done(false);
    }
  }

  // Resolves true when the line was heard to the end.
  function play(id, text) {
    stop();
    return new Promise((resolve) => {
      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        if (guard?.done === done) {
          clearTimeout(guard.id);
          guard = null;
        }
        if (finish === done) finish = null;
        resolve(ok);
      };
      finish = done;
      // safety net: never leave the game waiting on a clip
      guard = { id: 0, left: 12000 + (text?.length || 0) * 90, since: 0, done };
      armGuard();
      const fallback = () => {
        if (settled) return; // stopped meanwhile: no voice afterwards
        usingFile = false;
        unavailable = true;
        speak(text, done);
      };
      if (!FILES[id]) return fallback();
      usingFile = true;
      el.src = FILES[id];
      el.onended = () => done(true);
      el.onerror = fallback;
      el.play().catch((err) => {
        if (held && err?.name === 'AbortError') return; // paused before it began; resume() starts it
        fallback();
      });
    });
  }

  return { play, stop, pause, resume, isUnavailable: () => unavailable, dispose: stop };
}

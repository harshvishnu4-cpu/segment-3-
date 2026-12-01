// One voice at a time. Recorded clips first; if a clip cannot play, the
// device's own speech voice reads the line; if that is missing too, the game
// carries on with the on-screen text. play() always resolves (it never blocks).
const byName = (files) => Object.fromEntries(Object.entries(files).map(([p, u]) => [p.split('/').pop().replace(/\.[^.]+$/, ''), u]));
const FILES = byName(import.meta.glob('../assets/audio/stage3/*.mp3', { eager: true, query: '?url', import: 'default' }));

export function createAudio() {
  const el = new Audio();
  el.preload = 'auto';
  let finish = null;
  let unavailable = false;

  function stop() {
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
      setTimeout(() => !started && done(false), 1500); // no voice on this device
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
        clearTimeout(guard);
        if (finish === done) finish = null;
        resolve(ok);
      };
      finish = done;
      // safety net: never leave the game waiting on a clip
      const guard = setTimeout(() => done(false), 12000 + (text?.length || 0) * 90);
      const fallback = () => {
        unavailable = true;
        speak(text, done);
      };
      if (!FILES[id]) return fallback();
      el.src = FILES[id];
      el.onended = () => done(true);
      el.onerror = fallback;
      el.play().catch(fallback);
    });
  }

  return { play, stop, isUnavailable: () => unavailable, dispose: stop };
}

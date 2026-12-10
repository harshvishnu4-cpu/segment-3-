// One voice at a time. For each line: a recorded clip if one exists, otherwise
// the device's own speech voice (English, India; slightly slow), otherwise
// silence — the game then carries on with the on-screen words.
//
// Recorded clips go in src/assets/audio/stage3/<id>.mp3 and are listed by name
// in clips.json in the same folder, e.g. ["intro.mp3", "directions.mp3"].

const DIR = new URL('../assets/audio/stage3/', import.meta.url);

const VOICE_STYLE = {
  narrator: { pitch: 1.0, rate: 0.92 },
  senior: { pitch: 0.8, rate: 0.9 },
  ananya: { pitch: 1.25, rate: 0.95 },
};
const MALE_HINT = /rishi|aman|ravi|hemant|prabhat|male|daniel|alex|fred|george|david|mark/i;

export function createAudio({ muted = false } = {}) {
  const synth = muted ? null : window.speechSynthesis || null;
  let clips = new Set();
  let ready = null;
  let voices = [];
  let current = null;   // { stop() }
  let token = 0;
  let silent = false;   // true once a line could not be voiced at all
  let cancelledAt = -1e9;

  function loadVoices() {
    if (!synth) return Promise.resolve();
    const read = () => { voices = synth.getVoices() || []; return voices.length > 0; };
    if (read()) return Promise.resolve();
    return new Promise((resolve) => {
      const done = () => { read(); synth.removeEventListener?.('voiceschanged', done); resolve(); };
      synth.addEventListener?.('voiceschanged', done);
      setTimeout(done, 700);
    });
  }

  function pickVoice(who) {
    const en = voices.filter((v) => /^en[-_]/i.test(v.lang));
    const india = en.filter((v) => /^en[-_]IN/i.test(v.lang));
    const pool = india.length ? india : en;
    if (!pool.length) return null;
    const male = pool.find((v) => MALE_HINT.test(v.name));
    const female = pool.find((v) => !MALE_HINT.test(v.name));
    if (who === 'senior') return male || pool[0];
    return female || pool[0];
  }

  let held = false; // Pause: the line stands still until resume()

  function playClip(file, limitMs) {
    return new Promise((resolve) => {
      const el = new Audio(new URL(file, DIR).href);
      let over = false;
      let timer = 0;
      const end = (ok) => {
        if (over) return;
        over = true;
        clearTimeout(timer);
        el.onended = el.onerror = null;
        resolve(ok);
      };
      const arm = () => { clearTimeout(timer); timer = setTimeout(() => end(true), limitMs); };
      el.onended = () => end(true);
      el.onerror = () => end(false);
      current = {
        stop() { el.pause(); end(true); },
        pause() { clearTimeout(timer); el.pause(); },
        resume() { arm(); el.play().catch(() => end(true)); },
        media: el,
      };
      if (held) return; // paused before it began: resume() starts it
      arm();
      el.play().catch(() => end(false));
    });
  }

  function speak(text, who, limitMs) {
    return new Promise((resolve) => {
      if (!synth || !voices.length) { resolve(false); return; }
      const u = new SpeechSynthesisUtterance(text.replace(/’/g, "'"));
      const voice = pickVoice(who);
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-IN';
      const style = VOICE_STYLE[who] || VOICE_STYLE.narrator;
      // With only a man's voice on the device, lift the narrator and Ananya a
      // little so the Senior still sounds like a different person.
      const lift = who !== 'senior' && voice && MALE_HINT.test(voice.name) ? 0.2 : 0;
      u.pitch = style.pitch + lift; u.rate = style.rate;
      let over = false, started = false;
      const end = (ok) => {
        if (over) return;
        over = true;
        clearTimeout(timer); clearTimeout(startTimer);
        u.onend = u.onerror = u.onstart = null;
        resolve(ok);
      };
      const timer = setTimeout(() => end(true), limitMs);
      // If the voice never starts, treat the device as having no speech.
      const startTimer = setTimeout(() => { if (!started) { synth.cancel(); end(false); } }, 4000);
      u.onstart = () => { started = true; };
      u.onend = () => end(true);
      u.onerror = (e) => end(e.error === 'interrupted' || e.error === 'canceled');
      current = {
        stop() { synth.cancel(); cancelledAt = performance.now(); end(true); },
        pause() { clearTimeout(timer); clearTimeout(startTimer); synth.pause(); },
        resume() { synth.resume(); },
        keep: u,
      };
      synth.speak(u);
    });
  }

  return {
    // Call from the "Start" tap, so the browser allows sound.
    unlock() {
      if (ready) return ready;
      ready = (async () => {
        if (muted) return;
        try {
          const res = await fetch(new URL('clips.json', DIR), { cache: 'no-cache' });
          if (res.ok) clips = new Set(await res.json());
        } catch { /* no clip list: use the device voice */ }
        await loadVoices();
      })();
      try { synth?.resume(); } catch { /* ignore */ }
      return ready;
    },

    // Say one line. Stops whatever was playing. Resolves when the line ends or is stopped.
    async say(id, text, who = 'narrator') {
      this.stop();
      const mine = ++token;
      await (ready || Promise.resolve());
      // Some browsers drop a line spoken straight after another was cancelled.
      const sinceCancel = performance.now() - cancelledAt;
      if (sinceCancel < 80) await new Promise((r) => setTimeout(r, 80 - sinceCancel));
      if (mine !== token) return;
      const limit = 12000 + text.length * 90;
      let voiced = false;
      if (!muted) {
        const file = id + '.mp3';
        if (clips.has(file)) voiced = await playClip(file, limit);
        if (!voiced && mine === token) voiced = await speak(text, who, limit);
      }
      if (mine !== token) return;
      current = null;
      if (!voiced) {
        silent = true;
        // Leave time to read the words that are on screen instead.
        let left = muted ? 60 : Math.min(2600, 500 + text.length * 30);
        await new Promise((resolve) => {
          let t = 0, since = 0;
          const arm = () => { since = performance.now(); t = setTimeout(resolve, left); };
          current = {
            stop() { clearTimeout(t); resolve(); },
            pause() { clearTimeout(t); left = Math.max(0, left - (performance.now() - since)); },
            resume: arm,
          };
          if (!held) arm();
        });
        if (mine === token) current = null;
      }
    },

    stop() {
      token++;
      const c = current;
      current = null;
      c?.stop();
    },

    // Pause: the line playing now stands still; resume() carries it on.
    pause() {
      if (held) return;
      held = true;
      current?.pause?.();
    },
    resume() {
      if (!held) return;
      held = false;
      current?.resume?.();
    },
    get paused() { return held; },
    /** The sound playing now (a recorded clip), for the opening's word marking. */
    get media() { return current?.media || null; },

    get silent() { return silent || muted; },
  };
}

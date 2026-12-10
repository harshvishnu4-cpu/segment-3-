// Sound effects: Ananya's footsteps on the tiled floor, and Room 12's door
// opening. Both are made in the browser, so no sound files are needed.
//
// To use recordings instead, put footstep.mp3 and/or door-open.mp3 in
// src/assets/audio/stage3/ and add their names to clips.json in that folder.

const DIR = new URL('../assets/audio/stage3/', import.meta.url);

export function createSfx({ muted = false } = {}) {
  const counts = { steps: 0, doors: 0 }; // how many were asked for (also counted when muted)
  const recorded = {};                   // name → decoded recording, if one was supplied
  let ctx = null, out = null, hiss = null;
  let ready = null;
  let leftFoot = false;

  async function loadRecording(name, file, listed) {
    if (!listed.includes(file)) return;
    try {
      const data = await (await fetch(new URL(file, DIR))).arrayBuffer();
      recorded[name] = await ctx.decodeAudioData(data);
    } catch { /* keep the made-up sound */ }
  }

  // One shaped burst of noise.
  function noise(at, { length, type, freq, q = 1, gain, attack = 0.004, to = out }) {
    const src = ctx.createBufferSource();
    src.buffer = hiss;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = type; filter.frequency.value = freq; filter.Q.value = q;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.exponentialRampToValueAtTime(gain, at + attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
    src.connect(filter).connect(amp).connect(to);
    src.start(at, Math.random() * 0.8);
    src.stop(at + length + 0.02);
    return filter;
  }
  // One short falling tone: a thump.
  function thump(at, { from, down, length, gain }) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(down, at + length);
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.exponentialRampToValueAtTime(gain, at + 0.006);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(amp).connect(out);
    osc.start(at);
    osc.stop(at + length + 0.02);
  }
  function play(buffer, { rate = 1, gain = 1 } = {}) {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    const amp = ctx.createGain();
    amp.gain.value = gain;
    src.connect(amp).connect(out);
    src.start();
  }

  return {
    counts,

    // Call from the "Start" tap, so the browser allows sound.
    unlock() {
      if (ready || muted) return ready;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ctx = new Ctx();
      out = ctx.createGain();
      out.gain.value = 0.9;
      out.connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const samples = hiss.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      ctx.resume?.();
      ready = (async () => {
        try {
          const res = await fetch(new URL('clips.json', DIR), { cache: 'no-cache' });
          const listed = res.ok ? await res.json() : [];
          await Promise.all([loadRecording('step', 'footstep.mp3', listed), loadRecording('door', 'door-open.mp3', listed)]);
        } catch { /* no list: use the made-up sounds */ }
      })();
      return ready;
    },

    // One footstep: a soft-soled shoe on a hard tiled floor.
    step() {
      counts.steps++;
      if (!ctx || ctx.state !== 'running') return;
      leftFoot = !leftFoot;
      const vary = 0.94 + Math.random() * 0.12;
      if (recorded.step) { play(recorded.step, { rate: vary * (leftFoot ? 1 : 1.05), gain: 0.7 }); return; }
      const at = ctx.currentTime + 0.005;
      thump(at, { from: (leftFoot ? 118 : 104) * vary, down: 52, length: 0.11, gain: 0.32 });
      noise(at, { length: 0.075, type: 'bandpass', freq: (leftFoot ? 1500 : 1750) * vary, q: 0.9, gain: 0.12 });
      noise(at + 0.004, { length: 0.02, type: 'highpass', freq: 3600, gain: 0.022 });
    },

    // A door opening over `seconds`: the handle, the hinge creaking as it swings, and the door settling.
    door(seconds = 1) {
      counts.doors++;
      if (!ctx || ctx.state !== 'running') return;
      if (recorded.door) { play(recorded.door, { gain: 0.9 }); return; }
      const at = ctx.currentTime + 0.01;
      const swing = Math.max(0.5, seconds);
      // The handle and latch
      noise(at, { length: 0.03, type: 'highpass', freq: 2400, gain: 0.22 });
      thump(at + 0.005, { from: 320, down: 180, length: 0.05, gain: 0.12 });
      noise(at + 0.09, { length: 0.045, type: 'bandpass', freq: 1300, q: 1.4, gain: 0.16 });
      // The hinge: a thin tone that slides and catches as the door swings
      const start = at + 0.14, end = start + swing * 0.8;
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, start);
      osc.frequency.linearRampToValueAtTime(265, start + swing * 0.35);
      osc.frequency.linearRampToValueAtTime(225, end);
      const wobble = ctx.createOscillator();
      wobble.frequency.value = 11;
      const wobbleDepth = ctx.createGain();
      wobbleDepth.gain.value = 16;
      wobble.connect(wobbleDepth).connect(osc.frequency);
      const voice = ctx.createBiquadFilter();
      voice.type = 'bandpass'; voice.frequency.value = 1050; voice.Q.value = 2.4;
      const catchAmp = ctx.createGain();       // the stick-and-slip of the hinge
      catchAmp.gain.value = 0.6;
      const catchRate = ctx.createOscillator();
      catchRate.type = 'square'; catchRate.frequency.value = 26;
      const catchDepth = ctx.createGain();
      catchDepth.gain.value = 0.4;
      catchRate.connect(catchDepth).connect(catchAmp.gain);
      const amp = ctx.createGain();
      amp.gain.setValueAtTime(0.0001, start);
      amp.gain.exponentialRampToValueAtTime(0.55, start + 0.12);
      amp.gain.setValueAtTime(0.55, start + swing * 0.45);
      amp.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(voice).connect(catchAmp).connect(amp).connect(out);
      for (const o of [osc, wobble, catchRate]) { o.start(start); o.stop(end + 0.05); }
      // Air moved by the door, and the door coming to rest
      noise(start, { length: swing * 0.8, type: 'lowpass', freq: 420, gain: 0.22, attack: swing * 0.3 });
      thump(end + 0.02, { from: 92, down: 48, length: 0.14, gain: 0.3 });
      noise(end + 0.02, { length: 0.05, type: 'bandpass', freq: 700, q: 1, gain: 0.06 });
    },

    close() { try { ctx?.close(); } catch { /* already closed */ } },
  };
}

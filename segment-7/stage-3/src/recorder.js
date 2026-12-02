// The microphone for the gaps. Everything stays in this page's memory: nothing
// is uploaded, transcribed, recognised, scored or stored, and nothing about a
// recording is written to the console. The microphone is opened for one gap at
// a time and released as soon as that gap ends.
//
// While a gap is recording, the loudness of the input is watched locally (Web
// Audio). It is used for one thing only: to say "this gap was silent" when that
// is clear. It never decides what was said. If the measurement is missing or in
// doubt, the gap is not called silent.

const MIME_CHOICES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/aac'];
const SILENT_BELOW = 0.008; // loudest moment (RMS, 0..1) under this = silent
const MIN_SAMPLES = 20; // fewer measurements than this = no opinion

function pickMime() {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
  return MIME_CHOICES.find((m) => MediaRecorder.isTypeSupported(m)) || '';
}

export function micSupported() {
  return !!(typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== 'undefined' && window.isSecureContext);
}

const stopTracks = (stream) => stream && stream.getTracks().forEach((t) => t.stop());

/** The real adapter: getUserMedia + MediaRecorder, with a local loudness meter. */
function realAdapter() {
  let stream = null;
  let rec = null;
  let chunks = [];
  let stopping = null;
  let ctx = null; // one AudioContext for the whole stage, made on first use
  let meter = null; // { source, analyser, data, peak, samples }

  function openMeter(s) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const source = ctx.createMediaStreamSource(s);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser); // not connected to the speakers: the learner never hears themselves live
      return { source, analyser, data: new Float32Array(analyser.fftSize), peak: 0, samples: 0 };
    } catch {
      return null;
    }
  }
  function closeMeter() {
    if (!meter) return null;
    const m = meter;
    meter = null;
    try {
      m.source.disconnect();
    } catch {
      /* already gone */
    }
    if (!ctx || ctx.state !== 'running' || m.samples < MIN_SAMPLES) return null; // no opinion
    return m.peak < SILENT_BELOW;
  }

  return {
    supported: micSupported,
    async permission() {
      if (!micSupported()) return 'unsupported';
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: true });
        stopTracks(s); // only asking; the microphone is opened again at each gap
        return 'granted';
      } catch (err) {
        return err && (err.name === 'NotFoundError' || err.name === 'OverconstrainedError') ? 'unsupported' : 'denied';
      }
    },
    async start() {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream = s;
      const mimeType = pickMime();
      chunks = [];
      stopping = null;
      rec = mimeType ? new MediaRecorder(s, { mimeType }) : new MediaRecorder(s);
      rec.addEventListener('dataavailable', (e) => {
        if (e.data && e.data.size) chunks.push(e.data);
      });
      rec.start();
      meter = openMeter(s);
    },
    /** Called once a frame while recording. Returns the loudness now (0..1). */
    sample() {
      if (!meter || !ctx || ctx.state !== 'running') return 0;
      meter.analyser.getFloatTimeDomainData(meter.data);
      let sum = 0;
      for (let i = 0; i < meter.data.length; i++) sum += meter.data[i] * meter.data[i];
      const rms = Math.sqrt(sum / meter.data.length);
      meter.samples++;
      if (rms > meter.peak) meter.peak = rms;
      return rms;
    },
    stop() {
      if (stopping) return stopping; // stop exactly once
      const r = rec;
      const s = stream;
      const parts = chunks;
      const silent = closeMeter();
      stopping = new Promise((resolve) => {
        const finish = () => {
          stopTracks(s);
          const type = (r && r.mimeType) || (parts[0] && parts[0].type) || 'audio/webm';
          resolve({ blob: parts.length ? new Blob(parts, { type }) : null, silent });
        };
        if (!r || r.state === 'inactive') return finish();
        r.addEventListener('stop', finish, { once: true });
        r.addEventListener('error', finish, { once: true });
        try {
          r.stop();
        } catch {
          finish();
        }
      });
      rec = null;
      stream = null;
      return stopping;
    },
    active: () => !!(stream && stream.getTracks().some((t) => t.readyState === 'live')),
    dispose() {
      closeMeter();
      stopTracks(stream);
      stream = null;
      rec = null;
      if (ctx) ctx.close().catch(() => {});
      ctx = null;
    },
  };
}

/** A stand-in for automated tests. ?fakeMic=1 "records"; ?fakeMic=silent records silence. */
function fakeAdapter(mode) {
  let on = false;
  return {
    supported: () => true,
    permission: async () => 'granted',
    start: async () => {
      on = true;
    },
    sample: () => (mode === 'silent' ? 0 : 0.2),
    stop: async () => {
      on = false;
      const n = 800; // a tiny valid WAV file
      const buf = new ArrayBuffer(44 + n);
      const v = new DataView(buf);
      const put = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
      put(0, 'RIFF'); v.setUint32(4, 36 + n, true); put(8, 'WAVEfmt ');
      v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
      put(36, 'data'); v.setUint32(40, n, true);
      new Uint8Array(buf, 44).fill(128);
      return { blob: new Blob([buf], { type: 'audio/wav' }), silent: mode === 'silent' };
    },
    active: () => on,
    dispose() {
      on = false;
    },
  };
}

export function createGapRecorder({ fake = '' } = {}) {
  const adapter = fake ? fakeAdapter(fake) : realAdapter();
  const clips = new Map(); // key -> { blob, url, durationMs, status, attemptId }
  let status = 'idle'; // idle | starting | recording | saving
  let job = 0; // goes up whenever a recording is started or thrown away

  function drop(key) {
    const c = clips.get(key);
    if (c && c.url) URL.revokeObjectURL(c.url);
    clips.delete(key);
  }

  return {
    isFake: !!fake,
    supported: () => adapter.supported(),
    status: () => status,
    micActive: () => adapter.active(),
    requestPermission: () => adapter.permission(),

    /** Opens the microphone and starts capturing. Resolves true once recording. */
    async start() {
      if (status !== 'idle') return false;
      const mine = ++job;
      status = 'starting';
      try {
        await adapter.start();
      } catch {
        if (mine === job) status = 'idle';
        return false;
      }
      if (mine !== job) {
        await adapter.stop(); // given up on while the browser was still opening the microphone
        return false;
      }
      status = 'recording';
      return true;
    },
    sample: () => (status === 'recording' ? adapter.sample() : 0),

    /** Ends the recording. Resolves { blob, silent } (silent: true, false, or null = no opinion), or null. */
    async stop() {
      if (status !== 'recording') return null;
      const mine = job;
      status = 'saving';
      const result = await adapter.stop();
      if (mine !== job) return null; // thrown away while saving
      status = 'idle';
      return result && result.blob && result.blob.size ? result : null;
    },

    /** Stops anything in progress and releases the microphone. Saved clips are kept. */
    async cancel() {
      job++;
      const was = status;
      status = 'idle';
      if (was !== 'idle' || adapter.active()) await adapter.stop();
    },

    // ---------- this attempt's clips ----------
    save(key, clip) {
      drop(key); // a replaced clip's URL is revoked
      clips.set(key, { ...clip, url: null });
    },
    get: (key) => clips.get(key) || null,
    /** A local object URL for playback, made on first use. */
    urlFor(key) {
      const c = clips.get(key);
      if (!c) return null;
      if (!c.url) c.url = URL.createObjectURL(c.blob);
      return c.url;
    },
    clear() {
      [...clips.keys()].forEach(drop);
    },
    count: () => clips.size,
    /** Leaving the stage: microphone, clips and audio graph are all released. */
    dispose() {
      job++;
      status = 'idle';
      [...clips.keys()].forEach(drop);
      adapter.dispose();
    },
  };
}

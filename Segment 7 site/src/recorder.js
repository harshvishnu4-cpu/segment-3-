// Private rehearsal recording. Clips stay in this page's memory: nothing is
// uploaded, transcribed, scored or stored. The microphone is opened for one
// stop at a time and released as soon as that recording ends.

const MIME_CHOICES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4;codecs=mp4a.40.2',
  'audio/mp4',
  'audio/ogg;codecs=opus',
  'audio/aac',
];

function pickMime() {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
  return MIME_CHOICES.find((m) => MediaRecorder.isTypeSupported(m)) || '';
}

export function micSupported() {
  return !!(
    typeof navigator !== 'undefined' &&
    navigator.mediaDevices &&
    navigator.mediaDevices.getUserMedia &&
    typeof MediaRecorder !== 'undefined' &&
    window.isSecureContext
  );
}

function stopTracks(stream) {
  if (stream) stream.getTracks().forEach((t) => t.stop());
}

/** The real adapter: getUserMedia + MediaRecorder. */
function realAdapter() {
  let stream = null;
  let rec = null;
  let chunks = [];
  let stopping = null;

  return {
    supported: micSupported,
    async permission() {
      if (!micSupported()) return 'unsupported';
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: true });
        stopTracks(s); // only asking; the microphone is opened again at each stop
        return 'granted';
      } catch (err) {
        return err && (err.name === 'NotFoundError' || err.name === 'OverconstrainedError') ? 'unsupported' : 'denied';
      }
    },
    async start() {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = pickMime();
      chunks = [];
      stopping = null;
      rec = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      rec.addEventListener('dataavailable', (e) => {
        if (e.data && e.data.size) chunks.push(e.data);
      });
      rec.start();
    },
    stop() {
      if (stopping) return stopping; // stop exactly once
      const r = rec;
      const s = stream;
      const parts = chunks;
      stopping = new Promise((resolve) => {
        const finish = () => {
          stopTracks(s);
          const type = (r && r.mimeType) || (parts[0] && parts[0].type) || 'audio/webm';
          resolve(parts.length ? new Blob(parts, { type }) : null);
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
  };
}

/** A stand-in for automated tests (?fakeMic=1). It never touches a microphone. */
function fakeAdapter() {
  let on = false;
  return {
    supported: () => true,
    permission: async () => 'granted',
    start: async () => {
      on = true;
    },
    stop: async () => {
      on = false;
      // a tiny valid WAV file of silence
      const n = 800;
      const buf = new ArrayBuffer(44 + n);
      const v = new DataView(buf);
      const put = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
      put(0, 'RIFF'); v.setUint32(4, 36 + n, true); put(8, 'WAVEfmt ');
      v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
      put(36, 'data'); v.setUint32(40, n, true);
      new Uint8Array(buf, 44).fill(128);
      return new Blob([buf], { type: 'audio/wav' });
    },
    active: () => on,
  };
}

export function createRecorder({ fake = false } = {}) {
  const adapter = fake ? fakeAdapter() : realAdapter();
  const clips = new Map(); // "run:stop" -> { blob, url }
  let status = 'idle'; // idle | starting | recording | saving
  let job = 0; // goes up whenever a recording is started or thrown away

  function drop(key) {
    const c = clips.get(key);
    if (c && c.url) URL.revokeObjectURL(c.url);
    clips.delete(key);
  }

  return {
    isFake: fake,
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
        // cancelled while the browser was still opening the microphone
        await adapter.stop();
        return false;
      }
      status = 'recording';
      return true;
    },

    /** Ends the recording. keep=false throws the audio away. Resolves true if a clip was kept. */
    async stop(key, keep = true) {
      if (status !== 'recording') return false;
      const mine = job;
      status = 'saving';
      const blob = await adapter.stop();
      if (mine !== job) return false; // reset happened while saving
      status = 'idle';
      drop(key);
      if (!keep || !blob || !blob.size) return false;
      clips.set(key, { blob, url: null });
      return true;
    },

    /** Stops anything in progress and releases the microphone. Clips are kept. */
    async cancel() {
      job++;
      const was = status;
      status = 'idle';
      if (was === 'recording' || was === 'saving' || adapter.active()) await adapter.stop();
    },

    has: (key) => clips.has(key),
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
  };
}

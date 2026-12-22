// Microphone rehearsal. Nothing is scored or stored: the recording lives in
// memory as a Blob behind an object URL that is revoked as soon as the learner
// moves on, retries or leaves.
//
// While it records, the browser's speech recognition (where there is one) writes
// down what the learner says, so the screen can show it. That recognition is the
// browser's own service (Chrome and Edge send the sound to Google, Safari to
// Apple); the recording itself is never sent anywhere.
//
// status: 'idle' | 'requesting' | 'recording' | 'recorded' | 'denied' | 'unsupported' | 'error'
// words: { text, live, state } where state is
//   'off' (no recognition here) | 'listening' | 'done' | 'empty' (nothing caught) | 'failed'

export const MAX_RECORDING_MS = 15000;

const Recognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
const OFF = Object.freeze({ text: '', live: '', state: 'off' });

export class MicManager {
  constructor({ onChange, onWords, lang = 'en-IN' } = {}) {
    this.onChange = onChange;
    this.onWords = onWords;
    this.lang = lang;
    this.words = OFF;
    this.recognition = null;
    this.status = this.supported ? 'idle' : 'unsupported';
    this.stream = null;
    this.recorder = null;
    this.chunks = [];
    this.url = null;
    this.session = 0;
    this.timer = null;
  }

  get supported() {
    return (
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof window.MediaRecorder !== 'undefined'
    );
  }

  /** Whether this browser can write down what is said (speech recognition). */
  get canTranscribe() {
    return Boolean(Recognition) && this.supported;
  }

  get busy() {
    return this.status === 'requesting' || this.status === 'recording';
  }

  _set(status) {
    this.status = status;
    this.onChange?.(status);
  }

  async start() {
    if (this.busy) return;
    if (!this.supported) {
      this._set('unsupported');
      return;
    }
    this._revoke();
    const session = ++this.session;
    this._set('requesting');
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      if (session !== this.session) return;
      const denied = ['NotAllowedError', 'SecurityError', 'PermissionDeniedError'].includes(err?.name);
      this._set(denied ? 'denied' : 'error');
      return;
    }
    if (session !== this.session) {
      // The learner moved on while the permission prompt was open.
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    try {
      this.stream = stream;
      this.chunks = [];
      const recorder = new MediaRecorder(stream);
      this.recorder = recorder;
      recorder.ondataavailable = (e) => {
        if (session === this.session && e.data?.size) this.chunks.push(e.data);
      };
      recorder.onstop = () => {
        this._releaseStream();
        if (session !== this.session) return;
        if (this.chunks.length) {
          const blob = new Blob(this.chunks, { type: recorder.mimeType || 'audio/webm' });
          this.url = URL.createObjectURL(blob);
        }
        this.chunks = [];
        this.recorder = null;
        this._set('recorded');
      };
      recorder.onerror = () => {
        if (session !== this.session) return;
        this._endListening();
        this._words(OFF);
        this._releaseStream();
        this.recorder = null;
        this._set('error');
      };
      recorder.start();
      this.timer = setTimeout(() => this.stop(), MAX_RECORDING_MS);
      this._set('recording');
      this._listen(session);
    } catch {
      this._releaseStream();
      this.recorder = null;
      this._set('error');
    }
  }

  stop() {
    clearTimeout(this.timer);
    try {
      this.recognition?.stop(); // its last words still arrive, then it ends
    } catch {
      /* ignore */
    }
    if (this.recorder && this.recorder.state !== 'inactive') {
      try {
        this.recorder.stop(); // onstop finalises the local recording
      } catch {
        this._releaseStream();
      }
    }
  }

  // Stop everything and throw the recording away.
  discard() {
    this.session += 1; // invalidates pending permission prompts and handlers
    clearTimeout(this.timer);
    if (this.recorder && this.recorder.state !== 'inactive') {
      try {
        this.recorder.stop();
      } catch {
        /* ignore */
      }
    }
    this.recorder = null;
    this.chunks = [];
    this._releaseStream();
    this._revoke();
    this._endListening();
    this.words = OFF;
    const base = this.supported ? 'idle' : 'unsupported';
    if (this.status !== base) this._set(base);
    this.onWords?.(OFF); // after the status, so the words show the fresh state
  }

  /** Write down what is said while recording (the browser's speech recognition). */
  _listen(session) {
    this._endListening();
    if (!Recognition) {
      this._words(OFF);
      return;
    }
    let rec;
    try {
      rec = new Recognition();
      rec.lang = this.lang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
    } catch {
      this._words(OFF);
      return;
    }
    this.recognition = rec;
    let failed = false;
    this._words({ text: '', live: '', state: 'listening' });
    rec.onresult = (e) => {
      if (session !== this.session) return;
      let text = '';
      let live = '';
      for (let i = 0; i < e.results.length; i++) {
        const said = e.results[i][0]?.transcript || '';
        if (e.results[i].isFinal) text += said;
        else live += said;
      }
      this._words({ text: tidy(text), live: tidy(live), state: 'listening' });
    };
    rec.onerror = (e) => {
      // 'no-speech' and 'aborted' are not faults: the end says whether anything was caught
      if (e?.error !== 'no-speech' && e?.error !== 'aborted') failed = true;
    };
    rec.onend = () => {
      if (this.recognition === rec) this.recognition = null;
      if (session !== this.session) return;
      const text = tidy(`${this.words.text} ${this.words.live}`);
      this._words({ text, live: '', state: text ? 'done' : failed ? 'failed' : 'empty' });
    };
    try {
      rec.start();
    } catch {
      this.recognition = null;
      this._words({ text: '', live: '', state: 'failed' });
    }
  }

  _endListening() {
    const rec = this.recognition;
    this.recognition = null;
    if (!rec) return;
    rec.onresult = rec.onerror = rec.onend = null;
    try {
      rec.abort();
    } catch {
      /* ignore */
    }
  }

  _words(words) {
    this.words = words;
    this.onWords?.(words);
  }

  _releaseStream() {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
  }

  _revoke() {
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = null;
  }
}

const tidy = (t) => String(t || '').replace(/\s+/g, ' ').trim();

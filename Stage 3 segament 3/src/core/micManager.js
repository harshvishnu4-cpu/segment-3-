// Local-only microphone rehearsal. Nothing is uploaded, scored or stored:
// the recording lives in memory as a Blob behind an object URL that is
// revoked as soon as the learner moves on, retries or leaves.
//
// status: 'idle' | 'requesting' | 'recording' | 'recorded' | 'denied' | 'unsupported' | 'error'

export const MAX_RECORDING_MS = 15000;

export class MicManager {
  constructor({ onChange } = {}) {
    this.onChange = onChange;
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
        this._releaseStream();
        this.recorder = null;
        this._set('error');
      };
      recorder.start();
      this.timer = setTimeout(() => this.stop(), MAX_RECORDING_MS);
      this._set('recording');
    } catch {
      this._releaseStream();
      this.recorder = null;
      this._set('error');
    }
  }

  stop() {
    clearTimeout(this.timer);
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
    const base = this.supported ? 'idle' : 'unsupported';
    if (this.status !== base) this._set(base);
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

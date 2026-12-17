// Single audio channel for the whole activity. Starting anything stops
// whatever was playing, so replays can never overlap.
//
// Source order for a clip:
//   1. 'file'  – a scene video (the character saying the line; its sound is the
//                line), else a local production audio file (see ASSETS.md)
//   2. 'tts'   – DEVELOPMENT FALLBACK: the browser's on-device speech voice,
//                with synthetic noise for the "unclear" lines
//   3. 'none'  – nothing can play; resolves 'unavailable' so the UI can offer
//                a manual way forward
//
// play() resolves with 'ended' | 'stopped' | 'unavailable' and never rejects.
//
// Videos play in one <video> element over the scene (`video.el`); `video.show`
// is told when it should be seen (from its first frame until the line is over).

export class AudioManager {
  constructor({ sources = {}, videos = {}, video = null, clips = {}, allowTts = true, narrator = null, conductor = null, shopkeeper = null, friend = null, learner = null, narratorCues = {} } = {}) {
    this.sources = sources;
    this.videos = video?.el ? videos : {};
    this.video = video;
    this.characters = { Narrator: narrator, Conductor: conductor, Shopkeeper: shopkeeper, Friend: friend, Learner: learner };
    this.narratorCues = narratorCues;
    this.clips = clips;
    this.allowTts = allowTts && typeof window !== 'undefined' && 'speechSynthesis' in window;
    this.ttsBroken = false;
    this.token = 0;
    this.el = null;
    this.finish = null; // settles the current play() promise
    this.cleanup = null;
    this.ctx = null;
    this.pausedByHide = false;
  }

  hasFile(id) {
    return Boolean(this.sources[id] || this.videos[id]);
  }

  hasVideo(id) {
    return Boolean(this.videos[id]);
  }

  expectedMode(id) {
    if (this.hasFile(id)) return 'file';
    if (this.allowTts && !this.ttsBroken && this.clips[id]?.text) return 'tts';
    return 'none';
  }

  get playing() {
    return Boolean(this.finish);
  }

  stop() {
    this.token += 1;
    const finish = this.finish;
    this._teardown();
    finish?.('stopped');
  }

  _teardown() {
    this.finish = null;
    this.pausedByHide = false;
    this.pausedByUser = false;
    const cleanup = this.cleanup;
    this.cleanup = null;
    try {
      cleanup?.();
    } catch {
      /* ignore */
    }
  }

  play(id, { onMode } = {}) {
    this.stop();
    const token = this.token;
    return new Promise((resolve) => {
      let settled = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        if (this.token === token) this._teardown();
        resolve(result);
      };
      this.finish = finish;

      const tryTts = () => {
        if (this.token !== token) return;
        if (this.allowTts && !this.ttsBroken && this.clips[id]?.text) {
          onMode?.('tts');
          this._playTts(id, token, finish, () => {
            onMode?.('none');
            finish('unavailable');
          });
        } else {
          onMode?.('none');
          finish('unavailable');
        }
      };

      const playFile = () => {
        if (this.token !== token) return;
        if (!this.sources[id]) return tryTts();
        onMode?.('file');
        const clip = this.clips[id];
        const character = this.characters[clip?.rig || clip?.speaker];
        const onFail = () => {
          // The file is listed but will not load/decode: fall back.
          this.sources = { ...this.sources, [id]: null };
          tryTts();
        };
        if (character?.loaded) this._playCharacter(character, id, this.sources[id], token, finish, onFail);
        else this._playUrl(this.sources[id], token, finish, onFail);
      };

      if (this.videos[id]) {
        onMode?.('file');
        this._playVideo(this.videos[id], token, finish, () => {
          // The video will not load/decode: the audio file, else the fallback voice.
          this.videos = { ...this.videos, [id]: null };
          playFile();
        });
      } else {
        playFile();
      }
    });
  }

  // A scene video: the character says the line on screen. It is seen from its
  // first frame (not before, so no old frame flashes) until the line is over.
  _playVideo(url, token, finish, onFail) {
    const { el, show } = this.video;
    let failed = false;
    const onPlaying = () => {
      if (this.token === token) show?.(true);
    };
    const onEnded = () => finish('ended');
    const fail = () => {
      if (failed || this.token !== token) return;
      failed = true;
      detach();
      onFail();
    };
    const detach = () => {
      el.removeEventListener('playing', onPlaying);
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('error', fail);
      el.pause();
      show?.(false); // (the last frame stays while it fades out)
      if (this.el === el) this.el = null;
    };
    el.addEventListener('playing', onPlaying);
    el.addEventListener('ended', onEnded);
    el.addEventListener('error', fail);
    this.el = el;
    this.cleanup = detach;
    if (el.getAttribute('src') !== url) el.src = url;
    else el.currentTime = 0;
    const p = el.play();
    if (p?.catch) {
      p.catch((err) => {
        // stopped by a newer line: nothing to do; anything else: fall back
        if (err?.name !== 'AbortError') fail();
      });
    }
  }

  // Used for the learner's own local recording (object URL).
  playUrl(url) {
    this.stop();
    const token = this.token;
    return new Promise((resolve) => {
      let settled = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        if (this.token === token) this._teardown();
        resolve(result);
      };
      this.finish = finish;
      this._playUrl(url, token, finish, () => finish('unavailable'));
    });
  }

  // The active character owns playback, including pause, resume and cancellation.
  _playCharacter(narrator, id, url, token, finish, onFail) {
    this.el = narrator.audio;
    this.cleanup = () => {
      narrator.stop();
      if (this.el === narrator.audio) this.el = null;
    };
    narrator.speak(url, this.narratorCues[id] || null).then(
      () => { if (this.token === token) finish('ended'); },
      error => {
        if (this.token !== token) return;
        if (error.name === 'AbortError') finish('stopped');
        else { this.cleanup?.(); this.cleanup = null; onFail(); }
      },
    );
  }

  _playUrl(url, token, finish, onFail) {
    const el = new Audio();
    el.preload = 'auto';
    let failed = false;
    const fail = () => {
      if (failed || this.token !== token) return;
      failed = true;
      detach();
      onFail();
    };
    const onEnded = () => finish('ended');
    const detach = () => {
      el.removeEventListener('ended', onEnded);
      el.removeEventListener('error', fail);
      el.pause();
      el.removeAttribute('src');
      try {
        el.load();
      } catch {
        /* ignore */
      }
      if (this.el === el) this.el = null;
    };
    el.addEventListener('ended', onEnded);
    el.addEventListener('error', fail);
    this.el = el;
    this.cleanup = detach;
    el.src = url;
    const p = el.play();
    if (p?.catch) p.catch(() => fail()); // autoplay blocked or unsupported type
  }

  _playTts(id, token, finish, onFail) {
    const clip = this.clips[id];
    const synth = window.speechSynthesis;
    const opts = clip.tts || {};
    const text = opts.text || clip.text;
    // Chrome cuts long utterances short, so speak sentence by sentence.
    const parts = text.match(/[^.!?…]+[.!?…:”"]*\s*/g)?.map((s) => s.trim()).filter(Boolean) || [text];
    let started = false;
    let done = false;
    let stopNoise = null;
    const timers = [];

    const end = (fn) => {
      if (done) return;
      done = true;
      fn();
    };
    this.cleanup = () => {
      done = true;
      timers.forEach(clearTimeout);
      stopNoise?.();
      try {
        synth.cancel();
      } catch {
        /* ignore */
      }
    };

    try {
      synth.cancel();
      const rate = opts.rate || 1;
      parts.forEach((part, i) => {
        const u = new SpeechSynthesisUtterance(part.replace(/[“”]/g, ''));
        u.lang = 'en-IN';
        u.rate = rate;
        u.onstart = () => {
          if (done || this.token !== token) return;
          if (!started) {
            started = true;
            if (opts.noise) stopNoise = this._startNoise(opts.noise);
            // Some engines never fire "end"; do not let that block the flow.
            const maxMs = 6000 + (text.length * 130) / rate;
            timers.push(setTimeout(() => end(() => finish('ended')), maxMs));
          }
        };
        if (i === parts.length - 1) u.onend = () => end(() => finish('ended'));
        u.onerror = (e) => {
          if (e.error === 'canceled' || e.error === 'interrupted') return;
          end(() => {
            this.ttsBroken = true;
            onFail();
          });
        };
        synth.speak(u);
      });
      // No voice / speech blocked: nothing starts. Treat as unavailable.
      timers.push(
        setTimeout(() => {
          if (!started) {
            end(() => {
              this.ttsBroken = true;
              onFail();
            });
          }
        }, 2500),
      );
    } catch {
      end(() => {
        this.ttsBroken = true;
        onFail();
      });
    }
  }

  // Development-only synthetic background noise for the fallback voice.
  _startNoise(kind) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = this.ctx || new Ctx();
      const ctx = this.ctx;
      ctx.resume?.();
      const len = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i += 1) {
        const white = Math.random() * 2 - 1;
        if (kind === 'static') {
          // crackle with short dropouts
          data[i] = Math.floor(i / 2400) % 5 === 0 ? 0 : white * (Math.random() < 0.02 ? 1 : 0.25);
        } else {
          last = (last + 0.02 * white) / 1.02; // brown noise
          data[i] = last * 3.5;
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = kind === 'engine' ? 'lowpass' : kind === 'crowd' ? 'bandpass' : 'highpass';
      filter.frequency.value = kind === 'engine' ? 260 : kind === 'crowd' ? 900 : 1800;
      const gain = ctx.createGain();
      gain.gain.value = kind === 'engine' ? 0.9 : kind === 'crowd' ? 0.5 : 0.12;
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start();
      return () => {
        try {
          src.stop();
          src.disconnect();
          gain.disconnect();
        } catch {
          /* ignore */
        }
      };
    } catch {
      return null;
    }
  }

  // Pause: the clip stops where it is; resume() carries on from there. The
  // play() promise stays open meanwhile.
  pause() {
    this.pausedByUser = true;
    if (this.el && !this.el.paused) this.el.pause();
    else if (this.finish && !this.el && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
      } catch {
        /* ignore */
      }
    }
  }

  resume() {
    if (!this.pausedByUser) return;
    this.pausedByUser = false;
    if (this.el && this.el.paused && !this.el.ended) this.el.play()?.catch?.(() => {});
    else if (this.finish && !this.el && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.resume();
      } catch {
        /* ignore */
      }
    }
  }

  // Hidden tab: pause file playback and resume it when the tab returns.
  setHidden(hidden) {
    if (!this.el) return;
    if (hidden && !this.el.paused) {
      this.el.pause();
      this.pausedByHide = true;
    } else if (!hidden && this.pausedByHide && !this.pausedByUser) {
      this.pausedByHide = false;
      this.el.play()?.catch?.(() => {});
    }
  }

  destroy() {
    this.stop();
    try {
      this.ctx?.close();
    } catch {
      /* ignore */
    }
    this.ctx = null;
  }
}

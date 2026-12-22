/* The narrator as filmed (the Drive folder "seg 3", Video 1, 22 December 2026).
 * Load after narrator.js with a normal <script> tag. It offers what narrator.js's
 * Narrator offers, so a page can use either one:
 *   ready, loaded, element, audio, speak(url, cuesUrl), stop(), setIdle(), follow(),
 *   destroy(), the 'speakstart' and 'speakend' events, element.dataset.mouth
 *   ('X' while she is quiet, 'talk' while she talks) and element.dataset.eyes.
 * Her files (scripts/make-narrator-video.mjs):
 *   assets/narrator-video/narrator.mp4  her talking: the colour (over black) on top,
 *       her see-through mask underneath. A browser cannot play a see-through
 *       H.264 video, so WebGL puts the halves back together as it draws.
 *   assets/narrator-video/idle.webp     her still, shown whenever she is quiet.
 * The video follows the line's sound: four lines are her own words in the video
 * (their sound is cut from it), so her lips match them exactly; any other line
 * plays her talking from the video while its own recording is heard.
 * window.createNarrator(host, options) gives this narrator, or the drawn one
 * (narrator.js) when the page is opened from a file, the browser has no WebGL,
 * the page asks for other artwork, or the address has ?narrator=drawn.
 */
(() => {
  'use strict';
  const W = 720, H = 896;           // her picture, each half of narrator.mp4
  const FOOTAGE_END = 35.6;          // seconds of her talking in narrator.mp4
  // Where each of her own lines starts in narrator.mp4.
  const LINES = { 'bus-context': 0.02, 'market-context': 5.56, 'phone-context': 11.7, wrap: 18.58 };
  // Another line: her talking from one of these points (the start of a sentence).
  const STARTS = [18.58, 0.02, 11.7, 5.56];
  const DRAWN_ART = './assets/narrator/';

  const CSS = `
.narrator--video { position:relative; width:100%; aspect-ratio:${W}/${H}; overflow:visible; }
.narrator--video > .nv-breathe { position:absolute; inset:0; transform-origin:50% 100%; animation:nv-breath 3.2s ease-in-out infinite; }
.narrator--video.is-talking > .nv-breathe { animation-play-state:paused; }
.nv-still, .nv-film { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; user-select:none; transition:opacity .14s linear; }
.nv-film { opacity:0; }
.narrator--video.is-talking .nv-film { opacity:1; }
.narrator--video.is-talking .nv-still { opacity:0; }
@keyframes nv-breath { 0%,100% { transform:scaleY(1) } 50% { transform:scaleY(1.006) } }
@media (prefers-reduced-motion:reduce) { .narrator--video > .nv-breathe { animation:none } .nv-still, .nv-film { transition:none } }
`;

  // Colour from the top half, see-through from the bottom half. Within 3 pixels
  // of anything see-through (her outline, gaps in her hair) the green screen's
  // tint is taken out; elsewhere her sage blazer keeps its colour.
  const VERTEX = `
attribute vec2 p; varying vec2 uv;
void main() { uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;
  const FRAGMENT = `
precision mediump float;
uniform sampler2D film; uniform vec2 px; varying vec2 uv;
float mask(vec2 q) { return texture2D(film, vec2(q.x, clamp(.5 + q.y * .5, .5 + px.y * .25, 1.))).r; }
void main() {
  float m = mask(uv);
  if (m < .004) { gl_FragColor = vec4(0.); return; }
  vec3 c = texture2D(film, vec2(uv.x, clamp(uv.y * .5, 0., .5 - px.y * .25))).rgb;
  vec3 s = clamp(c / max(m, 1. / 255.), 0., 1.);
  float lo = m;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * .785398;
    vec2 d = vec2(cos(a), sin(a)) * px;
    lo = min(lo, min(mask(uv + d * 1.5), mask(uv + d * 3.)));
  }
  if (lo < .97) s.g = min(s.g, max(s.r, s.b));
  // (the video's top row picks up a faint smudge; her hair never comes that high)
  float alpha = clamp((m - .02) / .96, 0., 1.) * clamp(uv.y / px.y - 1., 0., 1.);
  gl_FragColor = vec4(s * alpha, alpha);
}`;

  function glFor(canvas) {
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    const shader = (type, source) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, source); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'narrator shader');
      return s;
    };
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'narrator program');
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program, 'film'), 0);
    gl.uniform2f(gl.getUniformLocation(program, 'px'), 1 / W, 1 / H);
    gl.viewport(0, 0, W, H);
    return gl;
  }

  // The line a sound file holds, if it is one of hers: …/audio/<id>.mp3
  const lineOf = (url) => /\/audio\/([a-z0-9-]+)\.mp3(?:[?#]|$)/i.exec(String(url || ''))?.[1] || '';

  class VideoNarrator extends EventTarget {
    static supported() {
      if (location.protocol === 'file:' || /[?&]narrator=drawn\b/.test(location.search)) return false;
      if (!('HTMLVideoElement' in window)) return false;
      try {
        const gl = document.createElement('canvas').getContext('webgl');
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
        return Boolean(gl);
      } catch { return false; }
    }

    constructor(container, { videoBase = './assets/narrator-video/', label = 'Narrator' } = {}) {
      super();
      if (typeof container === 'string') container = document.querySelector(container);
      if (!(container instanceof Element)) throw new TypeError('Narrator needs a container element.');
      if (!document.getElementById('narrator-video-styles')) {
        const style = document.createElement('style');
        style.id = 'narrator-video-styles'; style.textContent = CSS; document.head.append(style);
      }
      const base = videoBase.replace(/\/?$/, '/');
      this.film = document.createElement('canvas');
      this.film.className = 'nv-film'; this.film.width = W; this.film.height = H;
      this.film.setAttribute('aria-hidden', 'true');
      this.gl = glFor(this.film);
      if (!this.gl) throw new Error('WebGL is not available.');
      this.element = document.createElement('div');
      this.element.className = 'narrator narrator--video';
      this.element.setAttribute('role', 'img'); this.element.setAttribute('aria-label', label);
      this.element.dataset.mouth = 'X'; this.element.dataset.eyes = 'open';
      const breathe = document.createElement('div'); breathe.className = 'nv-breathe';
      this.still = new Image(); this.still.className = 'nv-still'; this.still.alt = ''; this.still.draggable = false;
      breathe.append(this.still, this.film); this.element.append(breathe); container.append(this.element);

      this.video = document.createElement('video');
      this.video.muted = true; this.video.defaultMuted = true; this.video.playsInline = true;
      this.video.setAttribute('playsinline', ''); this.video.preload = 'auto';
      this.video.dataset.lkSilent = ''; // the lesson's sound button leaves it muted (it has no sound)
      // The whole video is fetched first: a video from memory can always jump to
      // any line, whatever the server (a plain one cannot send part of a file)
      // and offline. Until it is here she is shown still.
      fetch(`${base}narrator.mp4`).then((response) => {
        if (!response.ok) throw new Error(`Narrator video: ${response.status}`);
        return response.blob();
      }).then((blob) => {
        if (this.destroyed) return;
        this.blobUrl = URL.createObjectURL(blob);
        this.video.src = this.blobUrl;
      }).catch(() => {});
      this.audio = new Audio(); this.audio.preload = 'auto';
      this.mode = 'idle'; this.session = null; this.destroyed = false; this.loaded = false;
      this.fresh = true; this.lastUpload = -Infinity; this.showing = false;
      // how long a jump in the video takes here; she is moved that much further on
      this.seekLead = 0.12;
      this.video.addEventListener('seeked', () => {
        if (this.seekAsked === undefined) return;
        const took = (performance.now() - this.seekAsked) / 1000;
        this.seekLead = Math.min(0.5, this.seekLead * 0.5 + took * 0.5);
        this.seekAsked = undefined;
      });
      if ('requestVideoFrameCallback' in this.video) {
        const onFrame = () => { this.fresh = true; if (!this.destroyed) this.video.requestVideoFrameCallback(onFrame); };
        this.video.requestVideoFrameCallback(onFrame);
        this.frameCallbacks = true;
      }
      this.film.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.gl = null; });

      this.ready = new Promise((resolve, reject) => {
        this.still.onload = () => resolve();
        this.still.onerror = () => reject(new Error(`Missing narrator picture: ${base}idle.webp`));
        this.still.src = `${base}idle.webp`;
      }).then(() => (this.still.decode ? this.still.decode() : null)).then(() => {
        this.element.style.aspectRatio = `${W}/${H}`;
        this.loaded = true;
        return this;
      });
      this.ready.catch(() => {});
      this._tick = this._tick.bind(this);
      this.raf = requestAnimationFrame(this._tick);
    }

    speak(audioUrl, cuesUrl) {
      if (this.destroyed) return Promise.reject(new Error('Narrator has been destroyed.'));
      if (!this.loaded) return Promise.reject(new Error('Await narrator.ready before enabling playback.'));
      this.stop();
      let resolve, reject;
      const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
      const line = lineOf(audioUrl);
      const own = Object.hasOwn(LINES, line);
      // (another line starts her talking at a point picked by its file name, so
      // the screens do not all open on the same gesture)
      const pick = [...String(audioUrl)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
      const session = { resolve, reject, started: false, line, start: own ? LINES[line] : null, own, pick };
      this.session = session; this.mode = 'video';
      session.ended = () => this._finish(session, 'ended');
      session.error = () => this._finish(session, 'error', new Error(`Audio could not be played: ${audioUrl}`));
      // as soon as the line's length is known, get her ready where it begins
      session.meta = () => {
        if (this.session !== session || this.video.readyState < 1) return;
        const at = this._footageAt(session, 0);
        if (at !== null && Math.abs(this.video.currentTime - at) > 0.05) this._seek(at);
      };
      session.playing = () => {
        if (this.session !== session || session.started) return;
        session.started = true;
        this.dispatchEvent(new CustomEvent('speakstart', { detail: { audioUrl, cuesUrl } }));
      };
      this.audio.addEventListener('ended', session.ended);
      this.audio.addEventListener('error', session.error);
      this.audio.addEventListener('playing', session.playing);
      this.audio.addEventListener('loadedmetadata', session.meta);
      try {
        // play() straight away, inside the tap: a tablet forgets the tap after an await.
        this.audio.src = audioUrl;
        const playing = this.audio.play();
        if (playing) playing.catch((error) => { if (this.session === session) this._finish(session, 'error', error); });
        if (session.start !== null && this.video.readyState >= 1) this._seek(session.start);
      } catch (error) { this._finish(session, 'error', error); }
      return promise;
    }

    _finish(session, reason, error) {
      if (this.session !== session) return;
      this.session = null; this.mode = 'idle';
      this.audio.removeEventListener('ended', session.ended);
      this.audio.removeEventListener('error', session.error);
      this.audio.removeEventListener('playing', session.playing);
      this.audio.removeEventListener('loadedmetadata', session.meta);
      this.audio.pause();
      this._show(false);
      if (!this.video.paused) this.video.pause();
      if (reason === 'ended') session.resolve();
      else session.reject(error || new DOMException('Narration was stopped.', 'AbortError'));
      if (session.started) this.dispatchEvent(new CustomEvent('speakend', { detail: { reason } }));
    }

    stop() {
      if (this.session) this._finish(this.session, 'stopped');
      else { this.audio.pause(); this._show(false); }
      if (this.audio.readyState) this.audio.currentTime = 0;
    }
    setIdle() { this.stop(); }
    // narrator.js lip-syncs to a sound the page plays itself; this narrator has no use for it.
    follow() { this.stop(); }

    // Where in narrator.mp4 she should be, this far into the line.
    _footageAt(session, time) {
      if (session.start === null) {
        const length = this.audio.duration;
        if (!Number.isFinite(length)) return null;
        const fits = STARTS.filter((s) => s + length <= FOOTAGE_END);
        session.start = fits.length ? fits[session.pick % fits.length] : STARTS[1];
      }
      const room = FOOTAGE_END - session.start;
      return session.start + (session.own ? Math.min(time, room) : time % room);
    }

    _seek(time) {
      this.seekAsked = performance.now();
      this.video.currentTime = Math.min(time, FOOTAGE_END);
    }

    _show(on) {
      if (this.showing === on) return;
      this.showing = on;
      if (!on) this.drawn = false; // next time, wait for a frame of the new line
      this.element.classList.toggle('is-talking', on);
      this.element.dataset.mouth = on ? 'talk' : 'X';
    }

    _tick(now) {
      if (this.destroyed) return;
      const session = this.session, audio = this.audio, video = this.video;
      const talking = Boolean(session?.started && !audio.paused && !audio.ended);
      let on = false;
      if (talking && this.gl && video.readyState >= 1 && !video.error) {
        const target = this._footageAt(session, audio.currentTime);
        if (target !== null && !video.seeking) {
          // A jump only when she is well out of step (never while one is under
          // way, or it starts over); a small gap closes by playing a little
          // faster or slower.
          const drift = video.currentTime - target;
          if (Math.abs(drift) > 0.3) this._seek(target + this.seekLead);
          else if (video.paused) { video.playbackRate = 1; video.play().catch(() => {}); }
          else video.playbackRate = Math.abs(drift) < 0.04 ? 1 : drift > 0 ? 0.94 : 1.06;
          on = video.readyState >= 2 && Math.abs(video.currentTime - target) < 0.35;
        }
      } else if (!video.paused) video.pause();
      if (on && (this.frameCallbacks ? this.fresh : now - this.lastUpload >= 38)) {
        this.fresh = false; this.lastUpload = now;
        try {
          const gl = this.gl;
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
          gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          this.drawn = true;
        } catch { this.gl = null; on = false; }
      }
      this._show(on && Boolean(this.drawn));
      this.raf = requestAnimationFrame(this._tick);
    }

    destroy() {
      this.stop(); this.destroyed = true; cancelAnimationFrame(this.raf);
      this.audio.removeAttribute('src'); this.audio.load();
      this.video.pause(); this.video.removeAttribute('src'); this.video.load();
      if (this.blobUrl) URL.revokeObjectURL(this.blobUrl);
      this.gl?.getExtension('WEBGL_lose_context')?.loseContext();
      this.element.remove();
    }
  }

  VideoNarrator.LINES = LINES; // for the tests
  window.VideoNarrator = VideoNarrator;
  // The narrator for a page: the filmed one, or the drawn one where it cannot play.
  window.createNarrator = (host, options = {}) => {
    const drawn = () => new window.Narrator(host, options);
    const art = (options.assetBase || DRAWN_ART).replace(/\/?$/, '/');
    if (art !== DRAWN_ART || !VideoNarrator.supported()) return drawn();
    try { return new VideoNarrator(host, options); } catch { return drawn(); }
  };
})();

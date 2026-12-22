/* The narrator as filmed (the Drive folder "seg 3", take 2: "video 2.mp4", 22 December 2026).
 * Load after narrator.js with a normal <script> tag. It offers what narrator.js's
 * Narrator offers, so a page can use either one:
 *   ready, loaded, element, audio, speak(url, cuesUrl), stop(), setIdle(), follow(),
 *   destroy(), the 'speakstart' and 'speakend' events, element.dataset.mouth
 *   ('X' while she is quiet, 'talk' while she talks), element.dataset.viseme (the
 *   mouth shown while she talks: X, A–H) and element.dataset.eyes.
 * Her files (scripts/make-narrator-video.mjs):
 *   assets/narrator-video/narrator.mp4  her talking (36 s of the take): the colour
 *       (over black) on top, her see-through mask underneath. A browser cannot play
 *       a see-through H.264 video, so WebGL puts the halves back together as it draws.
 *   assets/narrator-video/idle.webp     her still, shown when she has been quiet
 *       for a while (between two lines her video runs on, mouth closed: COAST_MS).
 *   assets/narrator-video/mouths.webp   nine mouths (her lips and the plain skin
 *       round them, nothing of her jaw or chin) cut from the same take, one for
 *       each of Rhubarb's mouth shapes.
 *   assets/narrator-video/mouths.json   where her face is in every frame of the video.
 * The take was filmed to an older script, so the mouth in it says other words. As
 * she talks, the mouth the line's cues ask for at that moment of its recording
 * (the same cue files the drawn narrator uses, from the ElevenLabs recording's own
 * timing) is drawn onto her face in the frame shown, turned and sized to it, so her
 * lips follow the words heard and shown, whichever line it is. Her eyes, head and
 * hands are the take's.
 * window.createNarrator(host, options) gives this narrator, or the drawn one
 * (narrator.js) when the page is opened from a file, the browser has no WebGL,
 * the page asks for other artwork, or the address has ?narrator=drawn.
 */
(() => {
  'use strict';
  const W = 720, H = 896;           // her picture, each half of narrator.mp4
  const FPS = 25;
  const FOOTAGE_END = 36;            // seconds of her talking in narrator.mp4
  // A line starts her talking from one of these points (where she stands most
  // as in her still), picked by the line's file name, so the screens do not all
  // open on the same gesture.
  const STARTS = [10.72, 0.56, 6.8, 12.6, 24.48];
  // Between two lines her video keeps running this long (mouth closed), so she
  // never freezes in a short pause; the next line carries on from there. After
  // a longer quiet she settles into her still.
  const COAST_MS = 2500;
  // With no cue file, she talks with these mouths in turn.
  const TALK = ['B', 'C', 'B', 'E', 'D', 'B', 'F', 'C'];
  const SHAPES = ['X', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const cueFiles = new Map(); // cue file -> its cues (or the request for them)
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
  // tint is taken out; elsewhere her sage blazer keeps its colour. Skin blurred
  // into the green screen (fast hands) is taken back to skin. Then her mouth:
  // the vertex shader finds, for each point of her picture, where it is on her
  // face in the reference frame (the frame's face pose, undone), and so where it
  // is in the mouth's picture; the mouth (its own soft edge) goes over the frame,
  // its colour matched to the skin around it in this frame.
  const VERTEX = `
attribute vec2 p;
uniform vec4 pose;  // a, b, tx, ty: reference picture -> this frame (px)
uniform vec4 box;   // the mouth patch in the reference picture: x, y, w, h (px)
uniform vec4 cell;  // this mouth in mouths.webp: x, y (px); its size: w, h (px)
varying vec2 uv; varying vec2 q; varying vec2 auv;
void main() {
  uv = vec2(p.x * .5 + .5, .5 - p.y * .5);
  vec2 d = uv * vec2(${W}., ${H}.) - pose.zw;
  vec2 r = vec2(pose.x * d.x + pose.y * d.y, pose.x * d.y - pose.y * d.x) / dot(pose.xy, pose.xy);
  q = (r - box.xy) / box.zw;
  auv = (cell.xy + r - box.xy) / cell.zw;
  gl_Position = vec4(p, 0., 1.);
}`;
  const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D film; uniform sampler2D mouths; uniform vec2 px;
uniform float mouthOn; uniform vec3 gain;
varying vec2 uv; varying vec2 q; varying vec2 auv;
float mask(vec2 t) { return texture2D(film, vec2(t.x, clamp(.5 + t.y * .5, .5 + px.y * .25, 1.))).r; }
void main() {
  vec4 col = vec4(0.);
  float m = mask(uv);
  if (m >= .004) {
    vec3 c = texture2D(film, vec2(uv.x, clamp(uv.y * .5, 0., .5 - px.y * .25))).rgb;
    vec3 s = clamp(c / max(m, 1. / 255.), 0., 1.);
    float lo = m;
    for (int i = 0; i < 8; i++) {
      float a = float(i) * .785398;
      vec2 d = vec2(cos(a), sin(a)) * px;
      lo = min(lo, min(mask(uv + d * 1.5), mask(uv + d * 3.)));
    }
    // Where her hands move fast the take blurs her skin into the green screen (a
    // yellow-green smear on her fingers, 23 of the 900 frames). Such a point is
    // skin (green about .72 of its red, little blue) plus k of the screen's green:
    // the green is taken back out and the page shows through by k, as a blur should.
    // Only points clearly greener than skin ever is (green over .85 of red) are
    // changed: her skin as it is, her blazer (as much blue as red) and her watch stay.
    float rr = max(s.r, .001);
    float k = clamp((s.g - .72 * s.r) / .97, 0., .85) * smoothstep(.85, 1., s.g / rr)
      * (1. - smoothstep(.58, .7, s.b / rr)) * smoothstep(.22, .35, s.r);
    s = clamp(vec3(s.r, s.g - .97 * k, s.b) / (1. - k), 0., 1.);
    if (lo < .97 || k > .01) s.g = min(s.g, max(s.r, s.b));
    // (the video's top row picks up a faint smudge; her hair never comes that high)
    float alpha = clamp((m - .02) / .96, 0., 1.) * clamp(uv.y / px.y - 1., 0., 1.) * (1. - k);
    col = vec4(s * alpha, alpha);
  }
  if (mouthOn > .5 && q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1.) {
    vec4 mo = texture2D(mouths, auv);
    col = vec4(clamp(mo.rgb * gain, 0., 1.) * mo.a + col.rgb * (1. - mo.a), mo.a + col.a * (1. - mo.a));
  }
  gl_FragColor = col;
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
    const texture = (unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    texture(1); // the mouths
    texture(0); // the video (left active: each frame is uploaded to unit 0)
    const u = (name) => gl.getUniformLocation(program, name);
    gl.uniform1i(u('film'), 0); gl.uniform1i(u('mouths'), 1);
    gl.uniform2f(u('px'), 1 / W, 1 / H);
    gl.uniform1f(u('mouthOn'), 0);
    gl.viewport(0, 0, W, H);
    gl.u = { pose: u('pose'), box: u('box'), cell: u('cell'), mouthOn: u('mouthOn'), gain: u('gain') };
    return gl;
  }

  // A cue file's cues (fetched once per page): [{ start, end, value }] in order.
  function cuesOf(source) {
    if (!source) return Promise.resolve(null);
    if (typeof source === 'object') return Promise.resolve(checked(source));
    if (!cueFiles.has(source)) {
      cueFiles.set(source, fetch(source).then((r) => {
        if (!r.ok) throw new Error(`Cue file: ${r.status}`);
        return r.json();
      }).then(checked));
      cueFiles.get(source).catch(() => cueFiles.delete(source));
    }
    return cueFiles.get(source);
  }
  function checked(data) {
    const cues = (data?.mouthCues || []).filter((c) => Number.isFinite(c.start) && Number.isFinite(c.end) && SHAPES.includes(c.value));
    if (!cues.length) throw new Error('No mouth cues');
    return cues.sort((a, b) => a.start - b.start);
  }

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
      // (Her files are always checked with the server, `fresh`: a browser's own
      // cache may hold an older take's video beside these newer mouths.)
      const fresh = { cache: 'no-cache' };
      fetch(`${base}narrator.mp4`, fresh).then((response) => {
        if (!response.ok) throw new Error(`Narrator video: ${response.status}`);
        return response.blob();
      }).then((blob) => {
        if (this.destroyed) return;
        this.videoBytes = blob.size; this._checkMouths();
        this.blobUrl = URL.createObjectURL(blob);
        this.video.src = this.blobUrl;
      }).catch(() => {});
      this.audio = new Audio(); this.audio.preload = 'auto';
      this.mode = 'idle'; this.session = null; this.destroyed = false; this.loaded = false;
      this.fresh = true; this.lastUpload = -Infinity; this.showing = false; this.coastUntil = 0;
      // how long a jump in the video takes here; she is moved that much further on
      this.seekLead = 0.12;
      this.video.addEventListener('seeked', () => {
        if (this.seekAsked === undefined) return;
        const took = (performance.now() - this.seekAsked) / 1000;
        this.seekLead = Math.min(0.5, this.seekLead * 0.5 + took * 0.5);
        this.seekAsked = undefined;
      });
      if ('requestVideoFrameCallback' in this.video) {
        // Each new frame goes to the texture here, in its own callback, with its
        // own time: so the face pose used for her mouth is that very frame's.
        const onFrame = (now, meta) => {
          if (this.destroyed) return;
          this.video.requestVideoFrameCallback(onFrame);
          if (!this.gl || !(this.session || this.coastUntil)) return;
          try {
            this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGB, this.gl.RGB, this.gl.UNSIGNED_BYTE, this.video);
            const t = Number.isFinite(meta?.mediaTime) ? meta.mediaTime : this.video.currentTime;
            this.frameShown = Math.max(0, Math.round(t * FPS));
            this.fresh = true;
          } catch { /* the next frame */ }
        };
        this.video.requestVideoFrameCallback(onFrame);
        this.frameCallbacks = true;
      }
      this.film.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.gl = null; });

      // The mouths (without them she talks with the take's own mouth). They are
      // used only on the video they were made for (mouths.json names its size):
      // on any other take they would land beside her mouth.
      this.mouths = null; this.mouthData = null;
      const picture = (file) => fetch(`${base}${file}`, fresh).then((r) => {
        if (!r.ok) throw new Error(`Narrator picture: ${r.status}`);
        return r.blob();
      }).then((blob) => new Promise((resolve, reject) => {
        const image = new Image(), url = URL.createObjectURL(blob);
        image.onload = () => resolve({ image, bytes: blob.size, url });
        image.onerror = () => { URL.revokeObjectURL(url); reject(new Error(`Narrator picture: ${file}`)); };
        image.src = url;
      }));
      const mouths = Promise.all([
        fetch(`${base}mouths.json`, fresh).then((r) => { if (!r.ok) throw new Error(`Narrator mouths: ${r.status}`); return r.json(); }),
        picture('mouths.webp'),
      ]).then(([data, sheet]) => {
        URL.revokeObjectURL(sheet.url);
        if (this.destroyed || !this.gl) return;
        if (data.files && data.files['mouths.webp'] !== sheet.bytes) return; // not this file's mouths
        const gl = this.gl;
        gl.activeTexture(gl.TEXTURE1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet.image);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform4f(gl.u.box, ...data.box);
        this.mouthData = data; this._checkMouths();
      }).catch(() => {});
      this.ready = Promise.all([new Promise((resolve, reject) => {
        this.still.onload = () => resolve();
        this.still.onerror = () => reject(new Error(`Missing narrator picture: ${base}idle.webp`));
        // (her still, checked with the server too; straight from its address if that fails)
        fetch(`${base}idle.webp`, fresh).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
          .then((blob) => { this.stillUrl = URL.createObjectURL(blob); this.still.src = this.stillUrl; })
          .catch(() => { this.still.src = `${base}idle.webp`; });
      }).then(() => (this.still.decode ? this.still.decode() : null)), mouths]).then(() => {
        this.element.style.aspectRatio = `${W}/${H}`;
        this.loaded = true;
        return this;
      });
      this.ready.catch(() => {});
      this._tick = this._tick.bind(this);
      this.raf = requestAnimationFrame(this._tick);
    }

    // Her mouths are drawn once both they and her video are here, and only if
    // the video is the one they were made for.
    _checkMouths() {
      const data = this.mouthData;
      if (!data || this.videoBytes === undefined) return;
      this.mouths = !data.files || data.files['narrator.mp4'] === this.videoBytes ? data : null;
    }

    speak(audioUrl, cuesUrl) {
      if (this.destroyed) return Promise.reject(new Error('Narrator has been destroyed.'));
      if (!this.loaded) return Promise.reject(new Error('Await narrator.ready before enabling playback.'));
      // straight after her last line, while her video still runs: carry on from there
      const follow = !this.session && this.coastUntil > performance.now();
      if (follow) this.audio.pause();
      else this.stop();
      let resolve, reject;
      const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
      // (she starts talking at a point picked by the line's file name)
      const pick = [...String(audioUrl)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
      const session = { resolve, reject, started: false, start: null, pick, cues: null, cueAt: 0, follow };
      cuesOf(cuesUrl).then((cues) => { session.cues = cues; }, () => {});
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
        // carrying on from her last line: from the frame on screen as the sound begins
        if (session.followed) {
          const at = this.video.currentTime - this.audio.currentTime;
          if (at >= 0 && at + this.audio.duration <= FOOTAGE_END - 0.1) session.start = at;
        }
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
      if (reason === 'ended' && this.showing && this.video.currentTime < FOOTAGE_END - 0.5) {
        this.coastUntil = performance.now() + COAST_MS; // her video runs on a moment, mouth closed
      } else {
        this.coastUntil = 0;
        this._show(false);
        if (!this.video.paused) this.video.pause();
      }
      if (reason === 'ended') session.resolve();
      else session.reject(error || new DOMException('Narration was stopped.', 'AbortError'));
      if (session.started) this.dispatchEvent(new CustomEvent('speakend', { detail: { reason } }));
    }

    // Stops the line being said (her still at once). Straight after a line that
    // ended there is nothing to stop: her video runs on a moment (COAST_MS), so a
    // page's clean-up between two lines does not freeze her. setIdle() always
    // brings her still.
    stop() {
      if (this.session) this._finish(this.session, 'stopped');
      else if (!(this.coastUntil > performance.now())) { this.audio.pause(); this._show(false); }
      if (this.audio.readyState) this.audio.currentTime = 0;
    }
    setIdle() { this.coastUntil = 0; this.stop(); }
    // narrator.js lip-syncs to a sound the page plays itself; this narrator has no use for it.
    follow() { this.setIdle(); }

    // Where in narrator.mp4 she should be, this far into the line.
    _footageAt(session, time) {
      if (session.start === null) {
        const length = this.audio.duration;
        if (!Number.isFinite(length)) return null;
        const now = this.video.currentTime - time; // where her video is, counted from this line's start
        if (session.follow && now >= 0 && now + length <= FOOTAGE_END - 0.1) {
          session.start = now; session.followed = true;
        } else {
          const fits = STARTS.filter((s) => s + length <= FOOTAGE_END);
          session.start = fits.length ? fits[session.pick % fits.length] : STARTS[1];
        }
      }
      const room = FOOTAGE_END - session.start;
      return session.start + (time % room);
    }

    // The mouth the line's cues ask for at this moment of its recording.
    _mouthAt(session, time) {
      const cues = session.cues;
      if (!cues) return TALK[Math.floor(time / 0.1) % TALK.length];
      let i = Math.min(session.cueAt, cues.length - 1);
      if (cues[i].start > time) i = 0;
      while (i + 1 < cues.length && cues[i + 1].start <= time) i++;
      session.cueAt = i;
      return time < cues[i].end ? cues[i].value : 'X';
    }

    _seek(time) {
      this.seekAsked = performance.now();
      this.video.currentTime = Math.min(time, FOOTAGE_END);
    }

    // on: her video is shown (not her still); talking: she is saying a line
    _show(on, talking = on) {
      this.element.dataset.mouth = on && talking ? 'talk' : 'X';
      if (this.showing === on) return;
      this.showing = on;
      if (!on) this.drawn = false; // next time, wait for a frame of the new line
      this.element.classList.toggle('is-talking', on);
      if (!on) { delete this.element.dataset.viseme; this.mouthShown = null; }
    }

    _tick(now) {
      if (this.destroyed) return;
      const session = this.session, audio = this.audio, video = this.video;
      const talking = Boolean(session?.started && !audio.paused && !audio.ended);
      // just after a line (or before the next one has begun): her video runs on, mouth closed
      const coasting = !talking && !session?.started && this.coastUntil > now && this.showing && !document.hidden
        && Boolean(this.gl) && !video.error && video.currentTime < FOOTAGE_END - 0.1;
      if (!talking && !coasting && this.coastUntil) this.coastUntil = 0;
      let on = false;
      if (coasting) {
        if (video.paused) video.play().catch(() => {});
        video.playbackRate = 1;
        on = video.readyState >= 2;
      } else if (talking && this.gl && video.readyState >= 1 && !video.error) {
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
      const mouth = on && this.mouths ? (coasting ? 'X' : this._mouthAt(session, audio.currentTime)) : null;
      const fresh = this.frameCallbacks ? this.fresh : now - this.lastUpload >= 38;
      if (on && (fresh || (this.drawn && mouth !== this.mouthShown))) {
        try {
          const gl = this.gl;
          if (fresh) {
            this.fresh = false; this.lastUpload = now;
            if (!this.frameCallbacks) { // (else the frame's own callback has put it in the texture)
              gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
              this.frameShown = Math.max(0, Math.round(video.currentTime * FPS));
            }
          }
          if (mouth) {
            const d = this.mouths, row = d.pose[Math.min(d.frames - 1, this.frameShown || 0)], seam = d.seam[mouth], [cx, cy] = d.cells[mouth];
            const gain = (q) => (row[4 + q] && seam[q] ? Math.max(0.85, Math.min(1.15, row[4 + q] / seam[q])) : 1);
            gl.uniform4f(gl.u.pose, row[0], row[1], row[2], row[3]);
            gl.uniform4f(gl.u.cell, cx, cy, d.atlas[0], d.atlas[1]);
            gl.uniform3f(gl.u.gain, gain(0), gain(1), gain(2));
            gl.uniform1f(gl.u.mouthOn, 1);
            this.element.dataset.viseme = mouth;
          } else gl.uniform1f(gl.u.mouthOn, 0);
          this.mouthShown = mouth;
          gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          this.drawn = true;
        } catch { this.gl = null; on = false; }
      }
      this._show(on && Boolean(this.drawn), talking);
      this.raf = requestAnimationFrame(this._tick);
    }

    destroy() {
      this.stop(); this.destroyed = true; cancelAnimationFrame(this.raf);
      this.audio.removeAttribute('src'); this.audio.load();
      this.video.pause(); this.video.removeAttribute('src'); this.video.load();
      if (this.blobUrl) URL.revokeObjectURL(this.blobUrl);
      if (this.stillUrl) URL.revokeObjectURL(this.stillUrl);
      this.gl?.getExtension('WEBGL_lose_context')?.loseContext();
      this.element.remove();
    }
  }

  VideoNarrator.STARTS = STARTS; VideoNarrator.FOOTAGE_END = FOOTAGE_END; // for the tests
  window.VideoNarrator = VideoNarrator;
  // The narrator for a page: the filmed one, or the drawn one where it cannot play.
  window.createNarrator = (host, options = {}) => {
    const drawn = () => new window.Narrator(host, options);
    const art = (options.assetBase || DRAWN_ART).replace(/\/?$/, '/');
    if (art !== DRAWN_ART || !VideoNarrator.supported()) return drawn();
    try { return new VideoNarrator(host, options); } catch { return drawn(); }
  };
})();

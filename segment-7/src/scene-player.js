// Plays one scene at a time on a clock it is handed (update(dt)), so a scene
// can be frozen and resumed at exactly the same pose. Four media modes share
// this one interface:
//   1. video    assets/video/<scene id>.mp4, when supplied
//   2. stills   supplied full-frame pictures, assets/scenes/<name> (see STILLS)
//   3. layers   supplied corridor plate and character pose images
//   4. fallback the drawings in art.js
// The player never decides what comes next: it reports onHold / onEnd / onLine.

import { WORLD, LINES, SCENES, STILLS, lineFallbackMs } from './content.js';
import { corridorSVG, figureSVG } from './art.js';
import { findAsset, AUDIO_EXT, IMAGE_EXT, VIDEO_EXT } from './assets.js';

const VIEW = { w: 1920, h: 1080 };
const LINE_AT = 300; // a line starts this long after its scene
const TAIL = 350; // quiet beat after a line
const WHO = ['ananya', 'meera'];
const POSES = ['idle', 'walk', 'look', 'wave', 'confused', 'polite', 'vague', 'point', 'nod', 'smile'];

const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
const lerp = (a, b, p) => a + (b - a) * p;

/** Value of a numeric track [[t, ...values]] at time t. from = values to ease in from. */
function numbers(track, t, { from = null, eased = false } = {}) {
  const first = track[0];
  if (t <= first[0]) {
    if (!from || first[0] === 0) return first.slice(1);
    const p = ease(t / first[0]);
    return first.slice(1).map((v, i) => lerp(from[i], v, p));
  }
  for (let i = 1; i < track.length; i++) {
    const a = track[i - 1];
    const b = track[i];
    if (t <= b[0]) {
      let p = (t - a[0]) / (b[0] - a[0]);
      if (eased) p = ease(p);
      return b.slice(1).map((v, k) => lerp(a[k + 1], v, p));
    }
  }
  return track[track.length - 1].slice(1);
}

/** Value of a word track [[t, word]] at time t. */
function word(track, t) {
  let v = track[0][1];
  for (const k of track) if (k[0] <= t) v = k[1];
  return v;
}

export function createScenePlayer({ root, onHold, onEnd, onLine, reducedMotion = () => false }) {
  // ---------- build the layers once ----------
  root.innerHTML = `
    <div class="world-cam"><div class="world">
      <div class="world__bg"></div>
      ${WHO.map((w) => `<div class="fig fig--${w}" data-who="${w}" data-pose="idle"><div class="fig__flip"></div><span class="fig__mark" aria-hidden="true">?</span><span class="fig__tag" aria-hidden="true"></span></div>`).join('')}
    </div></div>
    <div class="stills" hidden><div class="stills__cam"><img class="still" alt="" draggable="false"><img class="still" alt="" draggable="false"></div></div>
    <video class="scene-video" playsinline preload="auto" hidden></video>`;
  const camEl = root.querySelector('.world-cam');
  const worldEl = root.querySelector('.world');
  const videoEl = root.querySelector('.scene-video');

  const plate = findAsset('assets/backgrounds/corridor', IMAGE_EXT);
  root.querySelector('.world__bg').innerHTML = plate
    ? `<img class="bg" src="${plate}" alt="" width="${WORLD.w}" height="${WORLD.h}" draggable="false">`
    : corridorSVG();

  const figs = {};
  for (const who of WHO) {
    const el = root.querySelector(`.fig--${who}`);
    const flip = el.querySelector('.fig__flip');
    const poseImages = {};
    for (const pose of POSES) {
      const url = findAsset(`assets/characters/${who}/${pose}`, IMAGE_EXT);
      if (url) poseImages[pose] = url;
    }
    const supplied = !!poseImages.idle;
    flip.innerHTML = supplied ? `<img class="fig__art" src="${poseImages.idle}" alt="" draggable="false">` : figureSVG(who);
    el.classList.toggle('fig--supplied', supplied);
    figs[who] = { el, flip, poseImages, supplied, img: flip.querySelector('img'), x: 0, pose: '', face: '', show: -1, speaking: false };
  }
  figs.meera.el.querySelector('.fig__tag').textContent = 'Meera';

  // ---------- supplied full-frame pictures ----------
  const stillsEl = root.querySelector('.stills');
  const stillCamEl = root.querySelector('.stills__cam');
  const stillImgs = [...root.querySelectorAll('.still')];
  const stillUrls = {};
  for (const name of Object.keys(STILLS)) {
    const url = findAsset(`assets/scenes/${name}`, IMAGE_EXT);
    if (url) {
      stillUrls[name] = url;
      new Image().src = url; // loaded ahead, so a change of picture never flashes
    }
  }
  const hasStills = (sc) => !!sc.still && sc.still.every(([, name]) => stillUrls[name]);
  let useStills = false;
  let stillName = null;
  let stillTop = 0; // which of the two <img> is showing
  let stillZ = 1;
  let stillCam = [0.5, 0.5, 1]; // centre x, centre y (fractions of the picture) and zoom
  let stillFrom = null;

  function showStill(name) {
    stillName = name;
    stillTop = 1 - stillTop;
    const img = stillImgs[stillTop];
    // the new picture fades in over the old one, which stays put underneath
    img.style.transition = 'none';
    img.classList.remove('is-on');
    img.src = stillUrls[name];
    img.style.zIndex = ++stillZ;
    void img.offsetWidth;
    img.style.transition = '';
    img.classList.add('is-on');
  }
  function setStillMode(on) {
    if (on === useStills) return;
    useStills = on;
    stillsEl.hidden = !on;
    root.classList.toggle('is-stills', on);
    if (!on) stillName = null;
  }
  function renderStills() {
    const reduced = reducedMotion();
    const name = word(scene.still, t);
    if (name !== stillName) showStill(name);
    const who = scene.follow ? null : scene.line ? LINES[scene.line].speaker : scene.kind === 'stop' ? 'ananya' : null;
    const head = who && STILLS[name].heads[who];
    let target;
    if (head) {
      // lean towards whoever is speaking (or the learner's own character at a stop)
      const s = 1.15;
      const half = 0.5 / s;
      target = [Math.min(1 - half, Math.max(half, head[0])), Math.min(1 - half, Math.max(half, head[1])), s];
    } else {
      target = [0.5, 0.5, reduced ? 1 : 1 + 0.05 * Math.min(1, t / Math.max(scene.ms, 4000))]; // slow push-in
    }
    const p = reduced || !stillFrom ? 1 : ease(Math.min(1, t / 700));
    stillCam = target.map((v, i) => lerp(stillFrom ? stillFrom[i] : v, v, p));
    const [cx, cy, s] = stillCam;
    stillCamEl.style.transform = `translate(${((0.5 - cx * s) * 100).toFixed(3)}%, ${((0.5 - cy * s) * 100).toFixed(3)}%) scale(${s.toFixed(4)})`;
  }

  const ambienceUrl = findAsset('assets/audio/ui/ambience', AUDIO_EXT);
  const ambience = ambienceUrl ? Object.assign(new Audio(ambienceUrl), { loop: true, volume: 0.12 }) : null;

  // ---------- state ----------
  let scene = null;
  let opts = {};
  let t = 0;
  let duration = 0;
  let token = 0;
  let frozen = false; // paused from outside (page hidden, sheet open)
  let held = false; // waiting at a learner stop
  let holdDone = false;
  let ended = true;
  let line = null; // { def, at, ms, audio, started, over, endT }
  let cam = [1340, 560, 1];
  let camFrom = null;
  let muted = false;
  let useVideo = false;

  function clampCam([x, y, s]) {
    const hw = VIEW.w / 2 / s;
    const hh = VIEW.h / 2 / s;
    return [Math.min(WORLD.w - hw, Math.max(hw, x)), Math.min(WORLD.h - hh, Math.max(hh, y)), s];
  }

  function applyStill() {
    worldEl.classList.toggle('is-frozen', frozen || held || ended);
  }

  function render() {
    if (!scene) return;
    if (useStills) return renderStills();
    const reduced = reducedMotion();
    const track = reduced && !scene.follow ? [scene.cam[0]] : scene.cam;
    cam = clampCam(numbers(track, t, { from: reduced ? null : camFrom, eased: true }));
    const [cx, cy, s] = cam;
    camEl.style.transform = `translate(${(VIEW.w / 2 - cx * s).toFixed(2)}px, ${(VIEW.h / 2 - cy * s).toFixed(2)}px) scale(${s.toFixed(4)})`;

    for (const who of WHO) {
      const f = figs[who];
      const tr = scene[who];
      const x = numbers(tr.x, t)[0];
      const pose = word(tr.pose, t);
      const face = word(tr.face, t);
      const show = numbers(tr.show, t)[0];
      if (x !== f.x) {
        f.x = x;
        f.el.style.transform = `translate(${(x - 150).toFixed(1)}px, ${WORLD.floorY - WORLD.figureH}px)`;
      }
      if (pose !== f.pose) {
        f.pose = pose;
        f.el.dataset.pose = pose;
        if (f.supplied) f.img.src = f.poseImages[pose] || f.poseImages.idle;
      }
      if (face !== f.face) {
        f.face = face;
        f.el.dataset.face = face;
      }
      if (show !== f.show) {
        f.show = show;
        f.el.style.opacity = show;
      }
      const speaking = !!(line && line.started && !line.over && line.def.speaker === who);
      if (speaking !== f.speaking) {
        f.speaking = speaking;
        f.el.classList.toggle('is-speaking', speaking);
      }
    }
    figs.meera.el.classList.toggle('has-tag', !!scene.nameTagAt && t >= scene.nameTagAt);
  }

  function stopLineAudio() {
    if (line && line.audio) {
      line.audio.pause();
      line.audio.removeAttribute('src');
      line.audio = null;
    }
  }

  function startLine(mine) {
    line.started = true;
    onLine(line.def);
    if (!line.audio) return;
    line.audio.muted = muted;
    const done = () => {
      if (mine === token && line) line.audioDone = true;
    };
    line.audio.addEventListener('ended', done, { once: true });
    line.audio.addEventListener('error', () => mine === token && line && (line.audio = null), { once: true });
    line.audio.play().catch(() => {
      if (mine === token && line) line.audio = null; // could not play: fall back to timed subtitles
    });
  }

  // ---------- public ----------
  function load(nextScene, options = {}) {
    token++;
    stopLineAudio();
    videoEl.pause();
    camFrom = scene ? cam.slice() : null;
    scene = nextScene;
    opts = options;
    t = 0;
    held = false;
    holdDone = false;
    ended = false;
    line = null;
    duration = scene.ms;

    if (scene.line && !opts.suppressLine) {
      const def = LINES[scene.line];
      const url = findAsset(def.audio, AUDIO_EXT);
      line = { def, at: scene.lineAt ?? LINE_AT, ms: lineFallbackMs(def), audio: url ? new Audio(url) : null, started: false, over: false, audioDone: false, endT: 0 };
      if (line.audio) line.audio.preload = 'auto';
      duration = Math.max(duration, line.at + line.ms + TAIL);
    }

    const videoUrl = scene.kind === 'stop' ? null : findAsset(`assets/video/${scene.id}`, VIDEO_EXT);
    useVideo = !!videoUrl;
    if (useVideo) {
      const mine = token;
      const layered = { line, duration };
      line = null; // the video carries its own voice
      videoEl.src = videoUrl;
      videoEl.muted = muted || !!opts.suppressLine;
      videoEl.hidden = false;
      videoEl.onerror = () => {
        if (mine !== token) return;
        useVideo = false; // broken file: carry on with the layered scene
        videoEl.hidden = true;
        line = layered.line;
        duration = layered.duration;
      };
      videoEl.onended = () => {
        if (mine === token) duration = t;
      };
      duration = Infinity;
      if (!frozen) videoEl.play().catch(() => videoEl.onerror());
    } else if (scene.kind !== 'stop') {
      videoEl.hidden = true;
    }
    stillFrom = useStills ? stillCam.slice() : null;
    setStillMode(!useVideo && hasStills(scene));
    applyStill();
    render();
  }

  function update(dt) {
    if (!scene || frozen || held || ended) return;
    const mine = token;
    t = useVideo ? Math.max(t, videoEl.currentTime * 1000) : t + dt;

    if (opts.holdAt != null && !holdDone && t >= opts.holdAt) {
      t = opts.holdAt;
      held = true;
      if (useVideo) videoEl.pause();
      applyStill();
      render();
      onHold(scene);
      return;
    }
    if (line && !line.started && t >= line.at) startLine(mine);
    if (line && line.started && !line.over) {
      const finished = line.audio ? line.audioDone : t >= line.at + line.ms;
      if (finished) {
        line.over = true;
        line.endT = t;
        duration = Math.max(scene.ms, t + TAIL);
        onLine(null);
      }
    }
    render();
    if (mine !== token) return;
    if (t >= duration && (!line || line.over)) {
      ended = true;
      onEnd(scene);
    }
  }

  return {
    load,
    update,
    /** Carry on after a "stop before the line" hold. */
    releaseHold() {
      if (!held) return;
      held = false;
      holdDone = true;
      applyStill();
      if (useVideo && !frozen) videoEl.play().catch(() => {});
    },
    /** Pause or resume everything: pose, camera, voice and video. */
    setFrozen(on) {
      if (frozen === on) return;
      frozen = on;
      applyStill();
      if (on) {
        if (line && line.audio) line.audio.pause();
        videoEl.pause();
        if (ambience) ambience.pause();
      } else {
        if (line && line.audio && line.started && !line.over) line.audio.play().catch(() => {});
        if (useVideo && !held && !ended) videoEl.play().catch(() => {});
      }
    },
    setMuted(on) {
      muted = on;
      if (line && line.audio) line.audio.muted = on;
      videoEl.muted = on || !!opts.suppressLine;
      if (ambience) ambience.muted = on;
    },
    /** Corridor ambience, if a file was supplied. level 0 = silent while recording. */
    ambience(level) {
      if (!ambience) return;
      ambience.volume = level;
      if (level > 0 && !frozen) ambience.play().catch(() => {});
      else if (level === 0) ambience.pause();
    },
    /** The still frame behind the end screens: the two of them walking together. */
    showEndFrame() {
      token++;
      stopLineAudio();
      videoEl.pause();
      videoEl.hidden = true;
      scene = SCENES[SCENES.length - 1];
      opts = {};
      line = null;
      camFrom = null;
      t = scene.ms;
      held = false;
      ended = true;
      useVideo = false;
      stillFrom = null;
      setStillMode(hasStills(scene));
      applyStill();
      render();
    },
    /** The opening frame: the corridor outside Room 2. */
    showOpening() {
      token++;
      stopLineAudio();
      videoEl.pause();
      videoEl.hidden = true;
      scene = SCENES[0];
      opts = {};
      line = null;
      camFrom = null;
      t = 0;
      held = false;
      ended = true;
      useVideo = false;
      stillFrom = null;
      setStillMode(hasStills(scene));
      applyStill();
      render();
    },
    stop() {
      token++;
      stopLineAudio();
      videoEl.pause();
      if (ambience) ambience.pause();
      ended = true;
      applyStill();
    },
    /** Where a character's head is on screen, as fractions of the stage. */
    headOf(who) {
      if (useStills) {
        const [hx, hy] = STILLS[stillName]?.heads[who] || [0.5, 0.3];
        const [px, py, z] = stillCam;
        return { x: (hx - px) * z + 0.5, y: (hy - py) * z + 0.5, zoom: z };
      }
      const [cx, cy, s] = cam;
      const wx = figs[who].x;
      const wy = WORLD.floorY - WORLD.figureH + WORLD.headY;
      return { x: (VIEW.w / 2 + (wx - cx) * s) / VIEW.w, y: (VIEW.h / 2 + (wy - cy) * s) / VIEW.h, zoom: s };
    },
    mode: () => (useVideo ? 'video' : useStills ? 'stills' : plate || figs.ananya.supplied ? 'layers' : 'fallback'),
    time: () => t,
  };
}

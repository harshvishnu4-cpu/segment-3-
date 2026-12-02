// Stage 3: "Help Ananya Find Room 12" — a listening game on one continuous 3D map.
// Built to STAGE3-BUILD.md. One state object, guarded transitions, one
// animation loop. Every awaited step checks the session id, so Reset can cancel
// anything in flight without a stale callback moving the game on.
import '../offline.js';
import * as THREE from '../../lib/three.module.min.js';
import { buildMap, NODES, ROOMS, SIGNS, DOOR_Z } from './map.js';
import { createCamera } from './camera.js';
import { createAudio } from './audio.js';
import { buildUi } from './ui.js';
import { markDone, COVER_KEY } from '../path/stages.js';
import * as Motion from '../ui/motion.js';
// The ending: Ananya arrives at the registration desk, then hands over her form.
const completionArt = ['registration-1-arrives.webp', 'registration-2-hands-over.webp'].map((f) => new URL(`../assets/art/stage3/${f}`, import.meta.url).href);

// ---------- the route (the curriculum's sequence and feedback, word for word) ----------
const HEADINGS = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
const ROUTE = {
  START: { choices: ['straight', 'left', 'right'], correct: 'straight', path: ['J1'], next: 'J1', ok: ['ok-start', 'That’s right! Go straight.'], no: { left: ['no-start-left', 'Not left. Go straight first.'], right: ['no-start-right', 'Not right. Go straight first.'] } },
  J1: { choices: ['straight', 'left'], correct: 'straight', path: ['J2'], next: 'J2', reveal: 'Library', ok: ['ok-j1', 'Good! Keep going straight.'], no: { left: ['no-j1', 'This is the first left. Take the second left.'] } },
  J2: { choices: ['straight', 'right'], correct: 'straight', path: ['J3'], next: 'J3', reveal: 'Canteen', ok: ['ok-j2', 'That’s right! Keep going straight.'], no: { right: ['no-j2', 'This is a right turning. Look for the second left.'] } },
  // J3: turn left into the Classroom Wing, then carry on to J4 without another tap
  J3: { choices: ['straight', 'left'], correct: 'left', path: ['WING', 'J4'], next: 'J4', reveal: 'Classroom Wing', heading: 'W', starAt: 'WING', ok: ['ok-j3', 'Well done! Take the second left.'], no: { straight: ['no-j3', 'This is the second left. Turn left here.'] } },
  J4: { choices: ['straight', 'left'], correct: 'straight', path: ['J5'], next: 'J5', reveal: 'Store Room', ok: ['ok-j4', 'Good! Keep going straight.'], no: { left: ['no-j4', 'Not left. Look for the first right.'] } },
  J5: { choices: ['straight', 'right'], correct: 'right', path: ['ROOMS'], next: 'ROOMS', heading: 'N', starAt: 'ROOMS', ok: ['ok-j5', 'Great! Take the first right.'], no: { straight: ['no-j5', 'This is the first right. Turn right here.'] } },
};
const ROOM_FEEDBACK = {
  12: ['ok-rooms', 'Excellent! You found Room 12.'],
  2: ['no-room-2', 'That’s Room 2. Look for Room 12.'],
  14: ['no-room-14', 'That’s Room 14. Look for Room 12.'],
};
const LINES = {
  intro: 'Follow the Senior’s directions and help Ananya reach Room 12.',
  directions: 'Go straight. Take the second left. Then take the first right. Look for Room 12.',
  'done-ananya': 'Here it is! Room 12.',
  'done-narrator': 'Well done! You listened carefully and followed the directions correctly.',
};
// relative direction -> world direction, for a given heading
function worldDir(heading, rel) {
  const [dx, dz] = HEADINGS[heading];
  if (rel === 'left') return [dz, -dx];
  if (rel === 'right') return [-dz, dx];
  return [dx, dz];
}

// ---------- set-up ----------
const root = document.getElementById('app');
const ui = buildUi(root, completionArt);
const reduced = Motion.reducedMotion();
const audio = createAudio();
const cam = createCamera();
let renderer = null;
let map = null;
const scene = new THREE.Scene();
try {
  renderer = new THREE.WebGLRenderer({ canvas: ui.canvas, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  scene.background = new THREE.Color(0xf3e6d6);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcabfae, 2.5));
  const sun = new THREE.DirectionalLight(0xfff1dd, 1.6);
  sun.position.set(-6, 12, 9); // soft daylight; side faces of walls read slightly darker
  scene.add(sun);
  map = buildMap(scene);
} catch (err) {
  console.warn('Stage 3: 3D graphics are not available.', err);
  ui.fallback.hidden = false;
  ui.startOverlay.hidden = true;
}

// marker's ground ring, soft shadow and the dotted trail of the route walked so far
const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 32), new THREE.MeshBasicMaterial({ color: 0x8a4fb0 }));
ring.rotation.x = -Math.PI / 2;
const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: 0x20334a, transparent: true, opacity: 0.18 }));
shadow.rotation.x = -Math.PI / 2;
scene.add(ring, shadow);
const trail = new THREE.Group();
scene.add(trail);
const dotGeo = new THREE.CircleGeometry(0.09, 10);
const dotMat = new THREE.MeshBasicMaterial({ color: 0x8a4fb0 });

// ---------- the one state object ----------
const state = {
  node: 'START',
  heading: 'N',
  phase: 'boot', // boot | intro | ready | feedback | moving | replay | cinema | complete
  revealedSigns: [],
  stars: 0,
  session: 0,
  pos: { x: NODES.START.x, z: NODES.START.z },
  completeFired: false,
};
let move = null; // { fx, fz, tx, tz, t, dur, resolve }
let leaving = false; // the ending: she walks in through the door, so no more trail dots
let lastDot = { x: state.pos.x, z: state.pos.z };
let bobTime = 0;
let toastTimer = null;

const sleep = (ms) => new Promise((res) => setTimeout(res, reduced ? Math.min(ms, 60) : ms));
const stale = (s) => s !== state.session;

function setPhase(phase) {
  state.phase = phase;
  ui.stage.dataset.phase = phase;
  const atRooms = state.node === 'ROOMS';
  const ready = phase === 'ready';
  const showNav = ready || phase === 'replay' || phase === 'feedback';
  const choices = ROUTE[state.node]?.choices || [];
  for (const [dir, btn] of Object.entries(ui.arrows)) {
    btn.hidden = !(showNav && !atRooms && choices.includes(dir));
    btn.disabled = !ready;
  }
  for (const btn of Object.values(ui.rooms)) {
    btn.hidden = !(atRooms && showNav);
    btn.disabled = !ready;
  }
  ui.ask.disabled = !ready; // never during transit, feedback or another voiceover
  ui.reset.disabled = phase === 'boot' || phase === 'complete';
}

function toast(text, kind) {
  clearTimeout(toastTimer);
  ui.toast.textContent = text;
  ui.toast.dataset.kind = kind;
  ui.toast.hidden = false;
  ui.live.textContent = text;
  toastTimer = setTimeout(() => (ui.toast.hidden = true), 3600);
}
function setStars(n) {
  const el = ui.stars;
  [...el.children].forEach((star, i) => {
    const on = i < n;
    if (on && !star.classList.contains('is-on') && !reduced) Motion.pop(star, 1.5); // each star pulses once
    star.classList.toggle('is-on', on);
  });
  el.setAttribute('aria-label', `${n} of 3 stars`);
  state.stars = n;
}
function reveal(name) {
  if (!name || state.revealedSigns.includes(name)) return;
  state.revealedSigns.push(name);
  ui.signs[name].hidden = false;
  if (!reduced) Motion.appear(ui.signs[name]);
}
function addDot(x, z) {
  const dot = new THREE.Mesh(dotGeo, dotMat);
  dot.rotation.x = -Math.PI / 2;
  dot.position.set(x, 0.02, z);
  trail.add(dot);
  lastDot = { x, z };
}

// Moves the marker along the corridor centre line to a point; resolves on arrival.
// `seconds` sets the time for a slow, staged walk (the ending).
function moveTo(x, z, seconds) {
  return new Promise((resolve) => {
    const dist = Math.hypot(x - state.pos.x, z - state.pos.z);
    move = { fx: state.pos.x, fz: state.pos.z, tx: x, tz: z, t: 0, dur: (seconds ?? dist / 3 + 0.25) * (reduced ? 0.45 : 1), resolve };
  });
}
async function waitCamera(s) {
  for (let i = 0; i < 20 && !cam.settled(); i += 1) {
    await sleep(25);
    if (stale(s)) return;
  }
}

// ---------- flow ----------
async function opening() {
  const s = state.session;
  setPhase('intro');
  cam.frame(-3, 3.5, 12.5); // a short overview of the building
  cam.snap();
  await sleep(800);
  if (stale(s)) return;
  cam.frame(state.pos.x, state.pos.z - 0.8, 6.2);
  toast(LINES.intro, 'info');
  await audio.play('intro', LINES.intro);
  if (stale(s)) return;
  await sayDirections(s);
  if (stale(s)) return;
  setPhase('ready');
  ui.live.textContent = 'Which way? Choose an arrow.';
}
// The directions are for listening: they are only written out if no audio can play.
async function sayDirections(s) {
  ui.toast.hidden = true;
  await audio.play('directions', LINES.directions);
  if (stale(s)) return;
  if (audio.isUnavailable()) {
    ui.transcript.textContent = `Transcript (audio is not available on this device): ${LINES.directions}`;
    ui.transcript.hidden = false;
  }
}

async function chooseDirection(dir) {
  if (state.phase !== 'ready' || state.node === 'ROOMS') return; // ignores double taps
  const step = ROUTE[state.node];
  if (!step || !step.choices.includes(dir)) return;
  const s = state.session;
  const btn = ui.arrows[dir];
  setPhase('feedback');
  if (dir !== step.correct) {
    // wrong: nothing about the game changes; the control shakes and the reason is given
    const [clip, text] = step.no[dir];
    btn.classList.add('is-wrong');
    if (!reduced) Motion.shake(btn, 6);
    toast(text, 'no');
    await Promise.all([audio.play(clip, text), sleep(300)]);
    btn.classList.remove('is-wrong');
    if (stale(s)) return;
    setPhase('ready');
    return;
  }
  const [clip, text] = step.ok;
  btn.classList.add('is-right');
  await sleep(180);
  btn.classList.remove('is-right');
  if (stale(s)) return;
  setPhase('moving');
  toast(text, 'ok');
  const spoken = audio.play(clip, text); // plays alongside the walk
  if (step.heading) state.heading = step.heading;
  reveal(step.reveal);
  for (const name of step.path) {
    await moveTo(NODES[name].x, NODES[name].z);
    if (stale(s)) return;
    if (step.starAt === name) setStars(state.stars + 1);
  }
  state.node = step.next;
  if (state.node === 'ROOMS') cam.frame(NODES.ROOMS.x, NODES.ROOMS.z - 0.9, 4.7); // all three doors in view
  await Promise.all([spoken, waitCamera(s), sleep(250)]);
  if (stale(s)) return;
  setPhase('ready');
  ui.live.textContent = state.node === 'ROOMS' ? 'Which room? Room 2, Room 12 or Room 14.' : 'Which way now?';
}

async function chooseRoom(id) {
  if (state.phase !== 'ready' || state.node !== 'ROOMS') return;
  const s = state.session;
  const btn = ui.rooms[id];
  const [clip, text] = ROOM_FEEDBACK[id];
  setPhase('feedback');
  if (id !== '12') {
    btn.classList.add('is-wrong');
    if (!reduced) Motion.shake(btn, 6);
    toast(text, 'no');
    await Promise.all([audio.play(clip, text), sleep(300)]);
    btn.classList.remove('is-wrong');
    if (stale(s)) return;
    setPhase('ready');
    return;
  }
  btn.classList.add('is-right');
  await sleep(180);
  if (stale(s)) return;
  setPhase('moving');
  toast(text, 'ok');
  const spoken = audio.play(clip, text);
  const room = ROOMS.find((r) => r.id === id);
  const atDoor = DOOR_Z + 0.9;
  // The ending is filmed in three shots, then cuts to black and the pictures.
  // Shot 1, tracking: the camera closes in and follows her to the door.
  ui.stage.classList.add('is-cinema'); // letterbox bars in, controls out
  await Promise.all([moveTo(room.x, atDoor, 1.7), cam.glide(room.x, atDoor - 0.6, 2.9, 1.7)]);
  if (stale(s)) return;
  map.glowDoor(id);
  setStars(3);
  await Promise.all([spoken, sleep(500)]);
  if (stale(s)) return;
  btn.classList.remove('is-right');
  setPhase('cinema');
  ui.toast.hidden = true;
  if (!reduced) {
    // Shot 2, pan: back along the dotted route she walked, out to the whole building.
    await cam.glide(-3, 3.5, 12.5, 2.6);
    if (stale(s)) return;
    await sleep(450);
    if (stale(s)) return;
    // Shot 3: back in on Room 12; she walks through the door as the screen goes black.
    const pushIn = cam.glide(room.x, DOOR_Z + 0.2, 2.3, 1.8);
    await sleep(900);
    if (stale(s)) return;
    leaving = true;
    ui.marker.classList.add('is-leaving');
    const walkIn = moveTo(room.x, DOOR_Z - 0.4, 1);
    await sleep(250);
    if (stale(s)) return;
    ui.black.classList.add('is-on');
    await Promise.all([pushIn, walkIn, sleep(750)]);
  } else {
    ui.black.classList.add('is-on');
  }
  if (stale(s)) return;
  await sleep(400); // a beat of black before the pictures
  if (stale(s)) return;
  // completion: the registration room comes up out of the black
  setPhase('complete');
  ui.complete.hidden = false;
  requestAnimationFrame(() => ui.complete.classList.add('is-on'));
  await sleep(750);
  if (stale(s)) return;
  ui.black.classList.remove('is-on'); // the picture covers the map now
  await audio.play('done-ananya', LINES['done-ananya']); // picture 1: she arrives
  if (stale(s)) return;
  ui.complete.classList.add('is-step2'); // picture 2: she hands over her form
  await sleep(450);
  if (stale(s)) return;
  await audio.play('done-narrator', LINES['done-narrator']);
  if (stale(s)) return;
  ui.continue.hidden = false;
  if (!reduced) Motion.appear(ui.continue);
  ui.continue.focus({ preventScroll: true });
}

// Ask again: the full directions from the beginning; nothing else changes.
async function askAgain() {
  if (state.phase !== 'ready') return;
  const s = state.session;
  setPhase('replay');
  await sayDirections(s);
  if (stale(s)) return;
  setPhase('ready');
}

function reset() {
  state.session += 1; // every pending step from before now sees a stale session
  audio.stop();
  clearTimeout(toastTimer);
  if (move) {
    move.resolve();
    move = null;
  }
  Object.assign(state, { node: 'START', heading: 'N', revealedSigns: [], pos: { x: NODES.START.x, z: NODES.START.z } });
  setStars(0);
  trail.clear();
  lastDot = { x: state.pos.x, z: state.pos.z };
  map?.resetDoors();
  cam.cancel();
  leaving = false;
  ui.stage.classList.remove('is-cinema');
  ui.black.classList.remove('is-on');
  ui.marker.classList.remove('is-leaving');
  for (const sign of Object.values(ui.signs)) sign.hidden = true;
  for (const btn of [...Object.values(ui.arrows), ...Object.values(ui.rooms)]) btn.classList.remove('is-wrong', 'is-right');
  ui.toast.hidden = true;
  ui.transcript.hidden = true;
  ui.complete.hidden = true;
  ui.complete.classList.remove('is-on', 'is-step2');
  ui.continue.hidden = true;
  if (!devNode) opening();
}

// For the dev menu only: stand at a junction as if the route so far had been
// walked correctly (signs shown, stars earned), ready for the next choice.
let devNode = null;
const DEV_ORDER = ['START', 'J1', 'J2', 'J3', 'J4', 'J5', 'ROOMS'];
function devJump(target) {
  const node = target === 'done' ? 'ROOMS' : target;
  if (!DEV_ORDER.includes(node)) return;
  devNode = node;
  ui.startOverlay.hidden = true;
  reset(); // clears everything, without the opening voiceover
  devNode = null;
  for (const name of DEV_ORDER.slice(0, DEV_ORDER.indexOf(node))) {
    const step = ROUTE[name];
    if (step.heading) state.heading = step.heading;
    reveal(step.reveal);
    if (step.starAt) setStars(state.stars + 1);
  }
  state.node = node;
  state.pos = { x: NODES[node].x, z: NODES[node].z };
  lastDot = { x: state.pos.x, z: state.pos.z };
  if (node === 'ROOMS') cam.frame(NODES.ROOMS.x, NODES.ROOMS.z - 0.9, 4.7);
  else cam.frame(state.pos.x, state.pos.z - 0.8, 6.2);
  cam.snap();
  setPhase('ready');
  if (target === 'done') chooseRoom('12');
}

// ---------- the single animation loop: movement, camera, overlays, render ----------
function place(el, x, y, z, w, h) {
  const [px, py] = cam.project(x, y, z, w, h);
  el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`;
}
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden || !renderer) {
    last = now;
    return;
  }
  const dt = Math.min(0.05, (now - last) / 1000); // clamped, so a resumed tab never jumps
  last = now;

  if (move) {
    move.t = Math.min(1, move.t + dt / move.dur);
    const e = move.t * move.t * (3 - 2 * move.t); // gentle start and stop
    state.pos.x = move.fx + (move.tx - move.fx) * e;
    state.pos.z = move.fz + (move.tz - move.fz) * e;
    if (!leaving && Math.hypot(state.pos.x - lastDot.x, state.pos.z - lastDot.z) >= 0.55) addDot(state.pos.x, state.pos.z);
    if (move.t >= 1) {
      state.pos.x = move.tx; // land exactly on the destination
      state.pos.z = move.tz;
      const done = move.resolve;
      move = null;
      done();
    }
  }
  if (state.phase !== 'intro' && state.phase !== 'boot' && state.node !== 'ROOMS') cam.frame(state.pos.x, state.pos.z - 0.8, 6.2);
  cam.update(dt, reduced);

  ring.position.set(state.pos.x, 0.03, state.pos.z);
  shadow.position.set(state.pos.x, 0.025, state.pos.z);
  bobTime += dt;
  const w = ui.stage.clientWidth;
  const h = ui.stage.clientHeight;
  // the portrait stays upright and never turns with the heading
  const [mx, my] = cam.project(state.pos.x, 0.05, state.pos.z, w, h);
  const bob = move && !reduced ? Math.sin(bobTime * 12) * 2.5 : 0;
  ui.marker.style.transform = `translate(${mx.toFixed(1)}px, ${(my + bob).toFixed(1)}px)`;
  // arrows sit on the branch they lead to and point along it (north is up)
  for (const [dir, btn] of Object.entries(ui.arrows)) {
    if (btn.hidden) continue;
    const [dx, dz] = worldDir(state.heading, dir);
    place(btn, state.pos.x + dx * 2.7, 0.05, state.pos.z + dz * 2.7, w, h);
    btn.firstElementChild.style.transform = `rotate(${Math.round((Math.atan2(dx, -dz) * 180) / Math.PI)}deg)`;
  }
  for (const room of ROOMS) if (!ui.rooms[room.id].hidden) place(ui.rooms[room.id], room.x, 1.7, DOOR_Z, w, h);
  for (const [name, sign] of Object.entries(ui.signs)) if (!sign.hidden) place(sign, SIGNS[name].x, 1.1, SIGNS[name].z, w, h);

  renderer.render(scene, cam.camera);
}

function fit() {
  const w = ui.stage.clientWidth;
  const h = ui.stage.clientHeight;
  if (!renderer || !w || !h) return;
  renderer.setSize(w, h, false);
  cam.setAspect(w / h);
}
const resizer = new ResizeObserver(fit);
resizer.observe(ui.stage);
fit();

// ---------- input ----------
const onKey = (e) => {
  const dir = { ArrowUp: 'straight', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
  if (dir && state.node !== 'ROOMS' && state.phase === 'ready') {
    e.preventDefault();
    chooseDirection(dir);
  }
};
for (const [dir, btn] of Object.entries(ui.arrows)) btn.addEventListener('click', () => chooseDirection(dir));
for (const [id, btn] of Object.entries(ui.rooms)) btn.addEventListener('click', () => chooseRoom(id));
ui.ask.addEventListener('click', askAgain);
ui.reset.addEventListener('click', reset);
ui.start.addEventListener('click', () => {
  if (state.phase !== 'boot') return;
  ui.startOverlay.hidden = true; // this tap also unlocks audio in the browser
  opening();
});
ui.continue.addEventListener('click', () => {
  if (state.completeFired) return; // completes once
  state.completeFired = true;
  markDone('stage3');
  audio.stop();
  window.dispatchEvent(new CustomEvent('game:complete', { detail: { gameId: 'find-room-12', stars: state.stars } }));
  const cfg = window.lessonConfig || {};
  if (typeof cfg.onComplete === 'function') cfg.onComplete({ completed: true, stars: state.stars });
  else window.location.href = cfg.nextActivityUrl || './path.html';
});
window.addEventListener('keydown', onKey);
window.addEventListener('pagehide', () => audio.stop());

// ---------- arrive ----------
try {
  const arriving = JSON.parse(sessionStorage.getItem(COVER_KEY));
  sessionStorage.removeItem(COVER_KEY);
  const cover = document.createElement('div');
  if (arriving) {
    cover.className = 'cover';
    cover.innerHTML = '<p class="cover__kicker"></p><p class="cover__title"></p><div class="cover__dots"></div>';
    root.append(cover);
    Motion.liftCover(cover, arriving);
  }
} catch {
  /* no cover to lift */
}
setPhase('boot');
setStars(0);
cam.frame(-3, 3.5, 12.5);
cam.snap();
requestAnimationFrame(frame);

// For hosts and tests. teardown() releases listeners and GPU memory.
window.stage3 = {
  getState: () => ({ node: state.node, heading: state.heading, phase: state.phase, stars: state.stars, revealedSigns: [...state.revealedSigns], pos: { x: +state.pos.x.toFixed(2), z: +state.pos.z.toFixed(2) }, trail: trail.children.length, session: state.session }),
  hasFloor: (x, z) => map?.hasFloor(x, z),
  jump: devJump, // dev menu
  screen: () => (state.phase === 'complete' ? 'done' : state.node),
  teardown() {
    state.session += 1;
    audio.dispose();
    resizer.disconnect();
    window.removeEventListener('keydown', onKey);
    map?.dispose();
    renderer?.dispose();
  },
};

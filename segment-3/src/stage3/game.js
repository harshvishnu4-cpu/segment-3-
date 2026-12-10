// Stage 3: "Help Ananya Find Room 12" — a listening game on one continuous 3D map.
// STAGE3.md is the reference. One state object, guarded transitions, one
// animation loop. Every awaited step checks the session id, so a restart can
// cancel anything in flight without a stale callback moving the game on.
//
// The frame is the shared lesson kit (shared/lesson/README.md): one progress
// dot per decision, the instruction panel for the task, the feedback bar for
// "That's it!" / "Not quite", Hint after a wrong try, Pause (which also offers
// "Start again"), Listen (the Senior's directions again) and the stage timer.
// There is no Next button: the game moves on by itself after each right choice.
// Development switches: ?limit=20 sets the stage timer in seconds; ?read=300
// shortens how long a right answer's feedback stays before the next choice.
import '../offline.js';
import * as THREE from '../../lib/three.module.min.js';
import { buildMap, NODES, ROOMS, SIGNS, DOOR_Z } from './map.js';
import { createCamera } from './camera.js';
import { createAudio } from './audio.js';
import { buildUi } from './ui.js';
import { markDone, COVER_KEY } from '../path/stages.js';
import * as Motion from '../ui/motion.js';
import { readTime } from '../../../shared/lesson/lesson.js';
// The ending: Ananya arrives at the registration desk, then hands over her form.
const completionArt = ['registration-1-arrives.webp', 'registration-2-hands-over.webp'].map((f) => new URL(`../assets/art/stage3/${f}`, import.meta.url).href);

// The stage timer: 1.5 times the "about 3 minutes" on the learning path.
const STAGE_LIMIT_S = 270;
const params = new URLSearchParams(window.location.search);
const num = (key, fallback) => (Number(params.get(key)) > 0 ? Number(params.get(key)) : fallback);
const limitS = num('limit', STAGE_LIMIT_S);
const readMs = (text) => num('read', readTime(text));

// ---------- the route (the curriculum's sequence and feedback, word for word) ----------
const STOPS = ['START', 'J1', 'J2', 'J3', 'J4', 'J5', 'ROOMS']; // one progress dot each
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
// the instruction panel while the learner chooses
const INSTRUCTION = {
  junction: 'Which way did the Senior say? Tap an arrow.',
  rooms: 'Which room is Room 12? Tap its board.',
};
// the Hint button (after a wrong try): the Senior's words for this stop
const HINTS = {
  START: 'The Senior said: “Go straight.”',
  J1: 'The Senior said: “Take the second left.” This is the first left.',
  J2: 'The Senior said: “Take the second left.” This turning is on the right.',
  J3: 'The Senior said: “Take the second left.” This is the second left.',
  J4: 'The Senior said: “Then take the first right.” This turning is on the left.',
  J5: 'The Senior said: “Then take the first right.” This is the first right.',
  ROOMS: 'The Senior said: “Look for Room 12.” Read the boards.',
};
// the feedback bar's "That's it!" stands in for the spoken praise ("Good!", "Well done!")
const praiseless = (text) => text.replace(/^[^!]*!\s*/, '');
// Camera framings: [half height in map units, smallest scale in px per unit].
// The scale floor only matters on short phone screens (see camera.js).
const VIEW = {
  overview: [12.5, 0], // the whole building
  junction: [6.2, 28], // at every junction and on every walk: the arrows stay clear of her portrait
  rooms: [4.7, 40], // the three doors: their boards must not overlap
};
// How far north of her the camera looks. At junctions 0.8 units; on a short
// stage 0, so the arrow behind her (south at Junction 4) stays on screen. At
// the rooms 0.9 north of where she stands; on a short stage 1.4, so the boards
// above the doors stay on screen.
const short = () => ui.stage.clientHeight < 360;
const ahead = () => (short() ? 0 : 0.8);
const roomsAhead = () => (short() ? 1.4 : 0.9);
// relative direction -> world direction, for a given heading
function worldDir(heading, rel) {
  const [dx, dz] = HEADINGS[heading];
  if (rel === 'left') return [dz, -dx];
  if (rel === 'right') return [-dz, dx];
  return [dx, dz];
}

// ---------- set-up ----------
const root = document.getElementById('app');
const ui = buildUi(root, completionArt, {
  steps: STOPS.length,
  timeLimit: limitS,
  onPause: pauseGame,
  onResume: resumeGame,
  onListen: askAgain,
  onHint: hint,
  onTimeUp: restart,
  onRestart: restart,
});
const lesson = ui.lesson;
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
  wrongHere: 0, // wrong tries at this stop: the first says "Not quite", the next ones "Here it is"
  completeFired: false,
};
let move = null; // { fx, fz, tx, tz, t, dur, resolve }
let leaving = false; // the ending: she walks in through the door, so no more trail dots
let ending = false; // Room 12 has been chosen
let held = false; // the Pause pop-up (or "Time is up") is open: the walk and the camera stand still
let pendingHint = false; // Hint tapped while a wrong answer's reason was still being said
let lastDot = { x: state.pos.x, z: state.pos.z };
let bobTime = 0;

// A wait that stands still while the lesson is paused (lesson.wait); a restart drops it.
const sleep = (ms) => lesson.wait(reduced ? Math.min(ms, 60) : ms);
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
  // the frame: dots, the instruction (not during the opening or the ending), Listen
  const playing = !ending && ['ready', 'feedback', 'moving', 'replay'].includes(phase);
  lesson.instruction(playing ? (atRooms ? INSTRUCTION.rooms : INSTRUCTION.junction) : null);
  if (phase === 'boot') lesson.setStep(-1, 0);
  else if (ending) lesson.setStep(-1, STOPS.length);
  else lesson.setStep(STOPS.indexOf(state.node), STOPS.indexOf(state.node));
  lesson.setListen(ready || phase === 'replay'); // the directions again: only while the game waits for a choice
  if (ready) lesson.timer.start(); // from the first junction, after the opening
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
}
function addDot(x, z) {
  const dot = new THREE.Mesh(dotGeo, dotMat);
  dot.rotation.x = -Math.PI / 2;
  dot.position.set(x, 0.02, z);
  trail.add(dot);
  lastDot = { x, z };
}
// A "not quite" shake. It moves the CSS `translate` property, which the frame
// loop never writes (the loop places every button with `transform`), so the
// button shakes where it stands instead of jumping.
function shake(btn) {
  if (reduced) return;
  btn.classList.remove('is-shaking');
  void btn.offsetWidth; // restart the animation
  btn.classList.add('is-shaking');
}
const MARKS = ['is-wrong', 'is-right', 'is-hint', 'is-answer', 'is-shaking'];
const allButtons = () => [...Object.values(ui.arrows), ...Object.values(ui.rooms)];
for (const btn of allButtons()) btn.addEventListener('animationend', (e) => e.target === btn && btn.classList.remove('is-shaking'));
// the right choice at this stop
const rightButton = () => (state.node === 'ROOMS' ? ui.rooms['12'] : ui.arrows[ROUTE[state.node].correct]);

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
  cam.frame(-3, 3.5, ...VIEW.overview); // a short overview of the building
  cam.snap();
  await sleep(800);
  if (stale(s)) return;
  cam.frame(state.pos.x, state.pos.z - ahead(), ...VIEW.junction);
  lesson.feedback('info', LINES.intro); // the narrator's opening line, written as well as spoken
  ui.live.textContent = LINES.intro;
  await Promise.all([audio.play('intro', LINES.intro), sleep(readMs(LINES.intro))]);
  if (stale(s)) return;
  lesson.clearFeedback();
  await sayDirections(s);
  if (stale(s)) return;
  setPhase('ready');
  ui.live.textContent = 'Which way? Choose an arrow.';
}
// The directions are for listening: they are only written out if no audio can play.
async function sayDirections(s) {
  if (state.phase === 'replay') lesson.setListening(true); // Listen lights up while it plays
  await audio.play('directions', LINES.directions);
  if (stale(s)) return;
  lesson.setListening(false);
  if (audio.isUnavailable()) {
    ui.transcript.textContent = `Transcript (audio is not available on this device): ${LINES.directions}`;
    ui.transcript.hidden = false;
  }
}

// A wrong arrow or board: nothing about the game changes. The control shakes,
// the reason is said and written in the feedback bar, and Hint appears. From
// the second wrong try at a stop the right one gets a dashed green edge.
async function wrongTry(btn, [clip, text], s) {
  state.wrongHere += 1;
  const shown = state.wrongHere >= 2;
  btn.classList.add('is-wrong');
  shake(btn);
  lesson.feedback(shown ? 'shown' : 'fix', text);
  lesson.showHint(true);
  if (shown) rightButton().classList.add('is-answer');
  await Promise.all([audio.play(clip, text), sleep(300)]);
  btn.classList.remove('is-wrong');
  if (stale(s)) return;
  setPhase('ready');
  if (pendingHint) {
    pendingHint = false;
    hint();
  }
}

async function chooseDirection(dir) {
  if (state.phase !== 'ready' || state.node === 'ROOMS') return; // ignores double taps
  const step = ROUTE[state.node];
  if (!step || !step.choices.includes(dir)) return;
  const s = state.session;
  const btn = ui.arrows[dir];
  setPhase('feedback');
  if (dir !== step.correct) return wrongTry(btn, step.no[dir], s);
  const [clip, text] = step.ok;
  pendingHint = false;
  for (const b of allButtons()) b.classList.remove('is-hint', 'is-answer');
  btn.classList.add('is-right');
  lesson.showHint(false);
  lesson.feedback('good', praiseless(text));
  const read = sleep(readMs(praiseless(text))); // the next choice waits until this has been read
  await sleep(180);
  btn.classList.remove('is-right');
  if (stale(s)) return;
  setPhase('moving');
  const spoken = audio.play(clip, text); // plays alongside the walk
  if (step.heading) state.heading = step.heading;
  reveal(step.reveal);
  for (const name of step.path) {
    await moveTo(NODES[name].x, NODES[name].z);
    if (stale(s)) return;
    if (step.starAt === name) setStars(state.stars + 1);
  }
  state.node = step.next;
  state.wrongHere = 0;
  if (state.node === 'ROOMS') cam.frame(NODES.ROOMS.x, NODES.ROOMS.z - roomsAhead(), ...VIEW.rooms); // all three doors in view
  await Promise.all([spoken, waitCamera(s), sleep(250), read]);
  if (stale(s)) return;
  lesson.clearFeedback();
  setPhase('ready');
  ui.live.textContent = state.node === 'ROOMS' ? 'Which room? Room 2, Room 12 or Room 14.' : 'Which way now?';
}

async function chooseRoom(id) {
  if (state.phase !== 'ready' || state.node !== 'ROOMS') return;
  const s = state.session;
  const btn = ui.rooms[id];
  const [clip, text] = ROOM_FEEDBACK[id];
  setPhase('feedback');
  if (id !== '12') return wrongTry(btn, ROOM_FEEDBACK[id], s);
  ending = true;
  lesson.timer.stop(); // the timer stops when Room 12 is chosen
  lesson.showHint(false);
  for (const b of allButtons()) b.classList.remove('is-hint', 'is-answer');
  btn.classList.add('is-right');
  lesson.feedback('good', praiseless(text));
  await sleep(180);
  if (stale(s)) return;
  setPhase('moving');
  const spoken = audio.play(clip, text);
  const room = ROOMS.find((r) => r.id === id);
  const atDoor = DOOR_Z + 0.9;
  // The ending is filmed in three shots, then cuts to black and the pictures.
  // Shot 1, tracking: the camera closes in and follows her to the door.
  ui.stage.classList.add('is-cinema'); // letterbox bars in, the goal out
  await Promise.all([moveTo(room.x, atDoor, 1.7), cam.glide(room.x, atDoor - 0.6, 2.9, 1.7)]);
  if (stale(s)) return;
  map.glowDoor(id);
  setStars(3);
  await Promise.all([spoken, sleep(500)]);
  if (stale(s)) return;
  btn.classList.remove('is-right');
  setPhase('cinema');
  lesson.clearFeedback();
  if (!reduced) {
    // Shot 2, pan: back along the dotted route she walked, out to the whole building.
    await cam.glide(-3, 3.5, VIEW.overview[0], 2.6);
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

// Listen (the old "Ask again"): the full directions from the beginning; nothing else changes.
async function askAgain() {
  if (state.phase !== 'ready') return;
  const s = state.session;
  setPhase('replay');
  await sayDirections(s);
  if (stale(s)) return;
  setPhase('ready');
}
// Hint (after a wrong try): the right arrow or board lights up for a moment,
// the Senior's words for this stop go in the feedback bar, and the directions
// are said again.
function hint() {
  if (state.phase === 'feedback' && !ending) {
    pendingHint = true; // after the reason has been said
    return;
  }
  if (state.phase !== 'ready') return;
  const target = rightButton();
  target.classList.remove('is-hint');
  void target.offsetWidth;
  target.classList.add('is-hint');
  const s = state.session;
  lesson.after(2600, () => !stale(s) && target.classList.remove('is-hint'));
  lesson.feedback('fix', HINTS[state.node], 'Hint');
  ui.live.textContent = `Hint: ${HINTS[state.node]}`;
  askAgain();
}

// The Pause pop-up stops the voice where it is and freezes the walk and the
// camera (the frame loop checks `held`); Resume carries on from there.
function pauseGame() {
  held = true;
  audio.pause();
}
function resumeGame() {
  held = false;
  audio.resume();
}
// "Start again" in the pause pop-up, or "Time is up": the game starts again
// from the opening (the tap on the pop-up also lets the browser play sound).
function restart() {
  ui.startOverlay.hidden = true;
  reset();
}

function reset() {
  state.session += 1; // every pending step from before now sees a stale session
  held = false;
  pendingHint = false;
  ending = false;
  audio.stop();
  lesson.cancelWaits();
  lesson.timer.reset();
  lesson.clearFeedback();
  lesson.showHint(false);
  lesson.setListening(false);
  if (move) {
    move.resolve();
    move = null;
  }
  Object.assign(state, { node: 'START', heading: 'N', revealedSigns: [], wrongHere: 0, pos: { x: NODES.START.x, z: NODES.START.z } });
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
  for (const btn of allButtons()) btn.classList.remove(...MARKS);
  ui.transcript.hidden = true;
  ui.complete.hidden = true;
  ui.complete.classList.remove('is-on', 'is-step2');
  ui.continue.hidden = true;
  if (!devNode) opening();
}

// For the dev menu only: stand at a junction as if the route so far had been
// walked correctly (signs shown, stars earned), ready for the next choice.
let devNode = null;
function devJump(target) {
  const node = target === 'done' ? 'ROOMS' : target;
  if (!STOPS.includes(node)) return;
  devNode = node;
  ui.startOverlay.hidden = true;
  if (lesson.isPaused()) lesson.resume();
  reset(); // clears everything, without the opening voiceover
  devNode = null;
  for (const name of STOPS.slice(0, STOPS.indexOf(node))) {
    const step = ROUTE[name];
    if (step.heading) state.heading = step.heading;
    reveal(step.reveal);
    if (step.starAt) setStars(state.stars + 1);
  }
  state.node = node;
  state.pos = { x: NODES[node].x, z: NODES[node].z };
  lastDot = { x: state.pos.x, z: state.pos.z };
  if (node === 'ROOMS') cam.frame(NODES.ROOMS.x, NODES.ROOMS.z - roomsAhead(), ...VIEW.rooms);
  else cam.frame(state.pos.x, state.pos.z - ahead(), ...VIEW.junction);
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
  const frozen = held || lesson.isPaused(); // the Pause pop-up: everything stands still

  if (move && !frozen) {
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
  if (!frozen) {
    if (state.phase !== 'intro' && state.phase !== 'boot' && state.node !== 'ROOMS') cam.frame(state.pos.x, state.pos.z - ahead(), ...VIEW.junction);
    cam.update(dt, reduced);
    bobTime += dt;
  }

  ring.position.set(state.pos.x, 0.03, state.pos.z);
  shadow.position.set(state.pos.x, 0.025, state.pos.z);
  const w = ui.stage.clientWidth;
  const h = ui.stage.clientHeight;
  // the portrait stays upright and never turns with the heading
  const [mx, my] = cam.project(state.pos.x, 0.05, state.pos.z, w, h);
  const bob = move && !reduced && !frozen ? Math.sin(bobTime * 12) * 2.5 : 0;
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
  cam.setViewport(w, h);
}
const resizer = new ResizeObserver(fit);
resizer.observe(ui.stage);
fit();

// ---------- input ----------
const onKey = (e) => {
  const dir = { ArrowUp: 'straight', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
  if (dir && state.node !== 'ROOMS' && state.phase === 'ready' && !lesson.isPaused()) {
    e.preventDefault();
    chooseDirection(dir);
  }
};
for (const [dir, btn] of Object.entries(ui.arrows)) btn.addEventListener('click', () => chooseDirection(dir));
for (const [id, btn] of Object.entries(ui.rooms)) btn.addEventListener('click', () => chooseRoom(id));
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
const onLeave = () => audio.stop();
window.addEventListener('pagehide', onLeave);

// ---------- arrive ----------
try {
  const arriving = JSON.parse(sessionStorage.getItem(COVER_KEY));
  sessionStorage.removeItem(COVER_KEY);
  if (arriving) {
    // The launch cover from the learning path. It starts hidden: liftCover()
    // shows it only when it is going to lift it (with reduced motion it stays
    // hidden), so the page is never left under a cover that does not lift.
    const cover = document.createElement('div');
    cover.className = 'cover';
    cover.hidden = true;
    cover.setAttribute('aria-hidden', 'true');
    cover.innerHTML = '<p class="cover__kicker"></p><p class="cover__title"></p><div class="cover__dots"></div>';
    root.append(cover);
    Motion.liftCover(cover, arriving);
  }
} catch {
  /* no cover to lift */
}
setPhase('boot');
setStars(0);
cam.frame(-3, 3.5, ...VIEW.overview);
cam.snap();
requestAnimationFrame(frame);

// For hosts and tests. teardown() releases listeners and GPU memory.
window.stage3 = {
  getState: () => ({
    node: state.node,
    heading: state.heading,
    phase: state.phase,
    stars: state.stars,
    revealedSigns: [...state.revealedSigns],
    pos: { x: +state.pos.x.toFixed(2), z: +state.pos.z.toFixed(2) },
    trail: trail.children.length,
    session: state.session,
    timeLeftS: Math.round(lesson.timer.left),
    timerRunning: lesson.timer.running,
    paused: lesson.isPaused(),
    hintShown: !lesson.els.hint.hidden,
  }),
  hasFloor: (x, z) => map?.hasFloor(x, z),
  jump: devJump, // dev menu
  screen: () => (state.phase === 'complete' ? 'done' : state.node),
  teardown() {
    state.session += 1;
    audio.dispose();
    resizer.disconnect();
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('pagehide', onLeave);
    lesson.destroy();
    map?.dispose();
    renderer?.dispose();
  },
};

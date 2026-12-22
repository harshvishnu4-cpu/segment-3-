// Segment 3 · Stage 3 · Find Room 12
// A listening game. The learner hears the Senior's directions once, then walks
// Ananya through the school building to Room 12. The camera never turns: it
// always looks up the map from behind and above her and slides along to keep
// her in view. Each arrow walks her the way it points on the screen while it
// is held (Up, Down, Left, Right); or drag on the map. The game checks each
// turning she takes. (Until 18 December 2026 the camera sat behind her and
// turned with her, and Left and Right turned her: many learners did not know
// what to press, so it was taken out.)
//
// In Segment 3: the screen is the shared lesson layout (header with Back, dots,
// Hint, Pause, Listen and the timer; the instruction; the game card and the
// moves card; the feedback bar), and the stage begins with the guide's opening
// scene (Segment 5's): the narrator big on the left, the corridor on the right
// with her words under it; then the picture zooms into the game.
// After the Senior's directions the narrator explains how to walk Ananya
// (review, 16 December 2026). Back goes to the learning path, Continue marks
// the stage done there and goes back to it, and arriving from the path (or
// from Stage 2's last screen) lifts its launch cover.
import '../offline.js';
import * as THREE from '../../lib/three.module.min.js';
import { gsap } from '../../lib/gsap.min.js';
import { buildMap, NODES, ROOMS, ROOM12_INSIDE, SIGNS, C, canStand, hasFloor } from './map.js';
import { createCamera } from './camera.js';
import { createAudio } from './audio.js';
import { createSfx } from './sfx.js';
import { createUI } from './ui.js';
import { createPlayer } from './player.js';
import { createInput } from './input.js';
import { markDone, COVER_KEY } from '../path/stages.js';
import { liftCover } from '../ui/motion.js';
import { WORD_TIMES } from '../data/word-times.js';

const PATH_URL = './path.html';
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('reduced');
const coarse = matchMedia('(pointer: coarse)').matches;
// The stage's time limit: 1.5 times its 3 minutes on the learning path.
// `?limit=20` (seconds) overrides it for testing.
const LIMIT_S = Number(params.get('limit')) || Math.round(3 * 60 * 1.5);
const INTRO_CLIP = new URL('../assets/audio/stage3/intro.mp3', import.meta.url).href;
// her mouth shapes for it (scripts/make-cues-from-word-times.mjs)
const INTRO_CUES = new URL('../assets/audio/stage3/intro.json', import.meta.url).href;

// What the instruction panel says.
const DO = {
  listen: 'Listen to the Senior’s directions.',
  walk: 'Walk Ananya to Room 12. Follow the Senior’s directions.',
  rooms: 'Which door is Room 12? Walk Ananya up to it.',
  found: 'Ananya found Room 12.',
};
// The Hint for each turning still to take (state.step), and the walking button it points at.
const HINTS = [
  ['Go straight first. Hold Forward.', 'ArrowUp'],
  ['Walk past the first left. You need the second left.', 'ArrowUp'],
  ['Walk past the turning on the right. The second left comes next.', 'ArrowUp'],
  ['The next left is the second left. Turn left there.', 'ArrowLeft'],
  ['Walk past the turning on the left. Look for the first right.', 'ArrowLeft'],
  ['The next right is the first right. Ananya is walking left, so her right is forward. Press Forward there.', 'ArrowUp'],
  ['Read the boards. Walk up to the door that says Room 12.', null],
];

// ── Words ──────────────────────────────────────────────────────────────
const LINES = {
  'intro': ['narrator', 'Once again, listen carefully to the senior’s directions and follow them to help Ananya reach Room 12.'],
  'directions': ['senior', 'Go straight. Take the second left. Then take the first right. Look for Room 12.'],
  // how to walk her, after the directions (scripts/make-stage3-audio.mjs, make-word-times.mjs)
  'controls': ['narrator', 'Now guide Ananya. Press and hold an arrow to walk her that way. On a keyboard, use the arrow keys.'],
  'ok-start': ['narrator', 'That’s right! Go straight.'],
  'no-start-left': ['narrator', 'Not left. Go straight first.'],
  'no-start-right': ['narrator', 'Not right. Go straight first.'],
  'ok-j1': ['narrator', 'Good! Keep going straight.'],
  'no-j1': ['narrator', 'This is the first left. Take the second left.'],
  'ok-j2': ['narrator', 'That’s right! Keep going straight.'],
  'no-j2': ['narrator', 'This is a right turning. Look for the second left.'],
  'ok-j3': ['narrator', 'Well done! Take the second left.'],
  'no-j3': ['narrator', 'This is the second left. Turn left here.'],
  'ok-j4': ['narrator', 'Good! Keep going straight.'],
  'no-j4': ['narrator', 'Not left. Look for the first right.'],
  'ok-j5': ['narrator', 'Great! Take the first right.'],
  'no-j5': ['narrator', 'This is the first right. Turn right here.'],
  'ok-rooms': ['narrator', 'Excellent! You found Room 12.'],
  'no-room-2': ['narrator', 'That’s Room 2. Look for Room 12.'],
  'no-room-14': ['narrator', 'That’s Room 14. Look for Room 12.'],
  'done-ananya': ['ananya', 'Here it is! Room 12.'],
  'done-narrator': ['narrator', 'Well done! You listened carefully, understood the instructions and followed the directions in the correct order.'],
};
const TRANSCRIPT = 'Transcript (audio is not available on this device): ' + LINES.directions[1];

// The way she faces is an angle: 0 is north, a quarter turn right is east.
const NORTH = 0, WEST = -Math.PI / 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const compass = (a) => ['N', 'E', 'S', 'W'][((Math.round(wrap(a) / (Math.PI / 2)) % 4) + 4) % 4];

// ── The route ──────────────────────────────────────────────────────────
// state.step counts the turnings she has got right: 0 at the start … 6 at the rooms.
// PASSES[step] is what she must do next; it fires once, when she has done it.
const PASSES = [
  { ok: 'ok-start', test: (p) => p.z < 10.3 },
  { ok: 'ok-j1', test: (p) => p.z < 6.5, reveal: 'Library' },
  { ok: 'ok-j2', test: (p) => p.z < 2.5, reveal: 'Canteen' },
  { ok: 'ok-j3', test: (p) => p.x < -2 && Math.abs(p.z) < 1.3, reveal: 'Classroom Wing', star: 1 },
  { ok: 'ok-j4', test: (p) => p.x < -5.5 && Math.abs(p.z) < 1.3, reveal: 'Store Room' },
  { ok: 'ok-j5', test: (p) => p.z < -2.2 && p.x < -5.9 && p.x > -10.1 },
];
// Wrong turnings. Each is live until the turning it belongs to has been taken.
// `test` is where she is stopped, `back` the junction she is walked back to,
// `heading` the way she is turned to face there (the way she came), and
// `branch` the corridor whose trail dots are wiped (a wrong turn costs nothing).
const WRONG = [
  { id: 'no-start-left', until: 0, back: NODES.START, heading: NORTH,
    test: (p) => p.z > 10.9 && p.x < -2.1, branch: (p) => p.z > 10.8 && p.x < -0.3 },
  { id: 'no-start-right', until: 0, back: NODES.START, heading: NORTH,
    test: (p) => p.z > 10.9 && p.x > 2.1, branch: (p) => p.z > 10.8 && p.x > 0.3 },
  { id: 'no-j1', until: 3, back: NODES.J1, heading: NORTH,
    test: (p) => p.x < -2.3 && p.z > 6.9 && p.z < 9.1, branch: (p) => p.x < -0.6 && p.z > 6.8 && p.z < 9.2 },
  { id: 'no-j2', until: 3, back: NODES.J2, heading: NORTH,
    test: (p) => p.x > 2.3 && p.z > 2.9 && p.z < 5.1, branch: (p) => p.x > 0.6 && p.z > 2.8 && p.z < 5.2 },
  { id: 'no-j3', until: 3, back: NODES.J3, heading: NORTH,
    test: (p) => p.z < -2.3 && p.x > -1.3, branch: (p) => p.z < -0.6 && p.x > -1.3 },
  { id: 'no-j4', until: 5, back: NODES.J4, heading: WEST,
    test: (p) => p.z > 2.3 && p.x < -2.7 && p.x > -5.3, branch: (p) => p.z > 0.6 && p.x < -2.7 && p.x > -5.3 },
  { id: 'no-j5', until: 5, back: NODES.J5, heading: WEST,
    test: (p) => p.x < -11.1 && Math.abs(p.z) < 1.3, branch: (p) => p.x < -10.1 && Math.abs(p.z) < 1.3 },
];
const JUMPS = {
  START: { step: 0, node: 'START', heading: NORTH, stars: 0, signs: [] },
  J1: { step: 1, node: 'J1', heading: NORTH, stars: 0, signs: [] },
  J2: { step: 2, node: 'J2', heading: NORTH, stars: 0, signs: ['Library'] },
  J3: { step: 3, node: 'J3', heading: NORTH, stars: 0, signs: ['Library', 'Canteen'] },
  J4: { step: 4, node: 'J4', heading: WEST, stars: 1, signs: ['Library', 'Canteen', 'Classroom Wing'] },
  J5: { step: 5, node: 'J5', heading: WEST, stars: 1, signs: ['Library', 'Canteen', 'Classroom Wing', 'Store Room'] },
  ROOMS: { step: 6, node: 'ROOMS', heading: NORTH, stars: 2, signs: ['Library', 'Canteen', 'Classroom Wing', 'Store Room'] },
};

const SPEED = 2.9;        // units per second when the learner walks her
const SPIN = 7;           // radians per second when the game turns her
const DOOR_LINE = -6.15;  // how far north she must walk to choose a door
const DOOR_STOP = -6.3;

// ── State ──────────────────────────────────────────────────────────────
const state = {
  step: 0,
  phase: 'boot', // boot · intro · play · feedback · moving · cinema · complete
  stars: 0,
  revealedSigns: [],
  pos: { ...NODES.START },
  heading: NORTH,
  moving: false,
  session: 0,
};
const alive = (s) => s === state.session;
// A wait that stands still while the lesson is paused (lesson.wait).
const wait = (sec) => lesson.wait((reduced ? Math.min(sec, 0.06) : sec) * 1000);

let ui, lesson, audio, sfx, cam, map, player, input, renderer, scene, trail;
let op = null;          // the opening scene while it is up
let narrator = null, narratorHost = null, narratorReady = false;
let narratorTalking = false;
let wrongs = 0;         // wrong tries at the turning she is on now
let lastLine = 'intro'; // the narrator's latest line: what Listen plays
let stepFrom = null;    // where she stood at the last frame, to pace her footsteps
let stepDist = 0, stepTime = 0;
let camFollow = false;
let yawGoal = NORTH;    // the way the camera looks: always up the map
let boom = 5.4;         // how far behind her the camera sits just now
let lastView = 'up';
let script = null;      // a walk the game is doing for her
let spin = null;        // a turn on the spot the game is doing for her
let leaveTween = null;
let hinted = false;     // the walking guide has been shown in this game
let guiding = false;    // the walking guide is on screen now
let guideWalked = 0;
let idle = 0;           // seconds since the learner last steered
let finished = false;
let raf = 0, last = 0, resizeObs = null;

// ── Speech ─────────────────────────────────────────────────────────────
// Where the narrator is in one of her lines (seconds), for her words in the
// feedback sheet; -1 when it is not playing.
function sayOf(id) {
  return {
    times: WORD_TIMES[`stage3/${id}`],
    now: () => {
      const m = audio.media;
      return m && !m.paused && (m.currentSrc || m.src || '').includes(`/${id}.mp3`) ? m.currentTime : -1;
    },
    duration: () => audio.media?.duration,
  };
}
let speaking = Promise.resolve();
let chain = Promise.resolve();
let queueToken = 0;
function say(id) {
  if (LINES[id][0] === 'narrator') lastLine = id;
  const p = audio.say(id, LINES[id][1], LINES[id][0]);
  speaking = p;
  return p;
}
// Praise for a right turning is spoken after whatever is playing, and dropped
// if it would come too late to make sense.
function sayAfter(id) {
  const tok = queueToken, s = state.session, t0 = performance.now();
  chain = chain.then(async () => {
    await speaking;
    if (tok !== queueToken || !alive(s) || performance.now() - t0 > 2600) return;
    await say(id);
  });
}

// ── Trail ──────────────────────────────────────────────────────────────
function createTrail() {
  const MAX = 900;
  const geo = new THREE.CircleGeometry(0.09, 14);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: C.purple }), MAX);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  scene.add(mesh);
  const m4 = new THREE.Matrix4();
  let dots = [];
  let lastDot = null;
  const draw = () => {
    dots.forEach((d, i) => { m4.makeTranslation(d.x, 0.058, d.z); mesh.setMatrixAt(i, m4); });
    mesh.count = dots.length;
    mesh.instanceMatrix.needsUpdate = true;
  };
  return {
    walkedTo(p) {
      if (!lastDot) { lastDot = { ...p }; return; }
      if (Math.hypot(p.x - lastDot.x, p.z - lastDot.z) < 0.55) return;
      lastDot = { ...p };
      if (dots.length >= MAX) dots.shift();
      dots.push({ ...p });
      draw();
    },
    wipe(inBranch) { dots = dots.filter((d) => !inBranch(d)); draw(); },
    restart(p) { lastDot = p ? { ...p } : null; },
    clear() { dots = []; lastDot = null; draw(); },
    get count() { return dots.length; },
  };
}

// ── Stars and signs ────────────────────────────────────────────────────
function award(n) {
  if (state.stars >= n) return;
  state.stars = n;
  ui.setStars(n, true);
}
function reveal(name) {
  if (state.revealedSigns.includes(name)) return;
  state.revealedSigns.push(name);
  ui.showSign(name, true);
}

// ── Walking ────────────────────────────────────────────────────────────
// When a wall edge blocks her but the way is open a little to one side, ease
// her round the corner instead of leaving her stuck against it.
function roundCorner(axis, dir, dist) {
  const p = state.pos;
  for (const sgn of [-1, 1]) {
    for (let k = 0.1; k <= 0.95; k += 0.1) {
      const side = (axis === 'z' ? p.x : p.z) + sgn * k;
      const here = axis === 'z' ? canStand(side, p.z) : canStand(p.x, side);
      if (!here) break;
      const ahead = axis === 'z' ? canStand(side, p.z + dir * 0.25) : canStand(p.x + dir * 0.25, side);
      if (ahead) {
        const step = sgn * Math.min(dist, k);
        if (axis === 'z') p.x += step; else p.z += step;
        return true;
      }
    }
  }
  return false;
}

const HEADING = { N: NORTH, E: Math.PI / 2, S: Math.PI, W: WEST };
function walkByInput(dt) {
  const want = input.axes();
  if (want.dir) idle = 0;
  else {
    // Nothing for a while: show the walking guide again.
    idle += dt;
    if (idle > 10 && !guiding) startGuide();
    state.moving = false;
    return;
  }
  // She faces the way the arrow points on the screen and, while it is held, walks that way.
  state.heading = HEADING[want.dir];
  if (want.speed < 0.05) { state.moving = false; return; }
  const p = state.pos;
  const dist = SPEED * want.speed * dt;
  const vx = Math.sin(state.heading), vz = -Math.cos(state.heading);
  const dx = vx * dist, dz = vz * dist;
  let moved = false;
  if (Math.abs(dx) > 1e-6) {
    if (canStand(p.x + dx, p.z)) { p.x += dx; moved = true; }
    else if (Math.abs(vz) < 0.35) moved = roundCorner('x', Math.sign(dx), dist) || moved;
  }
  if (Math.abs(dz) > 1e-6) {
    if (canStand(p.x, p.z + dz)) { p.z += dz; moved = true; }
    else if (Math.abs(vx) < 0.35) moved = roundCorner('z', Math.sign(dz), dist) || moved;
  }
  state.moving = moved;
  if (moved) {
    trail.walkedTo(p);
    if (guiding) { guideWalked += dist; if (guideWalked > 2.5) stopGuide(); }
  }
}

function walkTo(points, { speed = SPEED * 1.05, dots = false } = {}) {
  stopScript();
  return new Promise((resolve) => {
    script = { points: points.map((q) => ({ ...q })), speed: reduced ? speed / 0.45 : speed, dots, resolve };
  });
}
function stopScript() {
  if (!script) return;
  const done = script.resolve;
  script = null;
  state.moving = false;
  done();
}
function walkByScript(dt) {
  const p = state.pos;
  const target = script.points[0];
  const dx = target.x - p.x, dz = target.z - p.z;
  const d = Math.hypot(dx, dz);
  const step = script.speed * dt;
  if (d > 0.001) {
    const off = wrap(Math.atan2(dx, -dz) - state.heading);
    state.heading = wrap(state.heading + Math.sign(off) * Math.min(Math.abs(off), (reduced ? 99 : SPIN * 1.4) * dt));
  }
  if (d <= step) {
    p.x = target.x; p.z = target.z;
    script.points.shift();
    if (!script.points.length) { stopScript(); return; }
  } else {
    p.x += (dx / d) * step; p.z += (dz / d) * step;
  }
  state.moving = true;
  if (script && script.dots) trail.walkedTo(p);
}

// Turn her on the spot to face a compass angle.
function turnTo(angle) {
  stopSpin();
  return new Promise((resolve) => { spin = { target: wrap(angle), resolve }; });
}
function stopSpin() {
  if (!spin) return;
  const done = spin.resolve;
  spin = null;
  done();
}
function turnBySpin(dt) {
  const off = wrap(spin.target - state.heading);
  const step = (reduced ? 99 : SPIN) * dt;
  if (Math.abs(off) <= step) { state.heading = spin.target; stopSpin(); }
  else state.heading = wrap(state.heading + Math.sign(off) * step);
  state.moving = false;
}

// ── Checking where she goes ────────────────────────────────────────────
function checkRoute() {
  const p = state.pos;
  for (const zone of WRONG) {
    if (state.step <= zone.until && zone.test(p)) { wrongTurn(zone); return; }
  }
  const next = PASSES[state.step];
  if (next && next.test(p)) {
    state.step++;
    if (next.reveal) reveal(next.reveal);
    if (next.star) award(next.star);
    // a new turning: a new question, so the Hint waits for a wrong try again
    wrongs = 0;
    lesson.showHint(false);
    ui.point(null);
    frame();
    ui.message('right', LINES[next.ok][1], { say: sayOf(next.ok) });
    sayAfter(next.ok);
    return;
  }
  if (state.step === 6) {
    if (state.stars < 2 && p.z < -4.2) {
      award(2);
      ui.showBoards(true);
      frame();
      ui.say('Which room? Room 2, Room 12 or Room 14.');
    }
    if (p.z < DOOR_LINE) {
      const room = ROOMS.find((r) => Math.abs(p.x - r.x) < 0.8);
      if (room) { if (room.id === '12') foundRoom12(); else wrongRoom(room); }
    }
  }
}

// A wrong try: the first says why ("Not quite") and opens the Hint; from the
// second on the same turning the answer is shown ("Here it is") and, once she is
// back, the walking button to press lights up.
function lockForFeedback() {
  state.phase = 'feedback';
  state.moving = false;
  stopSpin();
  input.release();
  queueToken++;
  ui.setAsk(false);
  stopGuide();
  ui.lockPad(true);
  wrongs++;
  lesson.showHint(true);
  return wrongs >= 2 ? 'shown' : 'wrong';
}
function unlockAfterFeedback(kind) {
  ui.lockPad(false);
  idle = 0;
  ui.releaseMessage(kind === 'shown' ? 2600 : 1400);
  if (kind === 'shown') {
    const key = HINTS[state.step][1];
    if (key) ui.point(key); else ui.markBoard('12', 'hint');
  }
  trail.restart(state.pos);
  state.phase = 'play';
  ui.setAsk(true);
}

async function wrongTurn(zone) {
  const s = state.session;
  const kind = lockForFeedback();
  trail.wipe(zone.branch);
  ui.message(kind, LINES[zone.id][1], { hold: true, say: sayOf(zone.id) });
  const voice = say(zone.id);
  await wait(0.35);
  if (!alive(s)) return;
  await Promise.all([voice, walkTo([zone.back]), wait(0.3)]);
  if (!alive(s) || state.phase !== 'feedback') return;
  await turnTo(zone.heading); // facing the way she came, ready to choose again
  if (!alive(s) || state.phase !== 'feedback') return;
  unlockAfterFeedback(kind);
}

async function wrongRoom(room) {
  const s = state.session;
  const id = 'no-room-' + room.id;
  const kind = lockForFeedback();
  ui.markBoard(room.id, 'wrong');
  ui.message(kind, LINES[id][1], { hold: true, say: sayOf(id) });
  const voice = say(id);
  await wait(0.45);
  if (!alive(s)) return;
  await Promise.all([voice, walkTo([{ x: state.pos.x, z: -5.2 }]), wait(0.3)]);
  if (!alive(s) || state.phase !== 'feedback') return;
  await turnTo(NORTH);
  if (!alive(s) || state.phase !== 'feedback') return;
  ui.markBoard(room.id, null);
  unlockAfterFeedback(kind);
}

// ── The ending ─────────────────────────────────────────────────────────
async function foundRoom12() {
  const s = state.session;
  const door = ROOMS.find((r) => r.id === '12');
  state.phase = 'moving';
  input.release();
  stopSpin();
  queueToken++;
  ui.setAsk(false);
  stopGuide();
  ui.showPad(false);
  lesson.timer.stop(); // the timer stops when Room 12 is chosen
  lesson.showHint(false);
  lesson.setListen(false);
  frame();
  ui.markBoard('12', 'right');
  ui.cinema(true);
  ui.message('right', LINES['ok-rooms'][1], { hold: true, say: sayOf('ok-rooms') });
  const voice = say('ok-rooms');

  // Shot 1: close in and follow her to the door. (The camera stays inside the corridor throughout.)
  camFollow = false;
  if (!reduced) cam.glide({ x: door.x, y: 1.15, z: door.z + 0.5, yaw: NORTH, pitch: 0.2, dist: 4.8, cap: ROOMS_CAP }, 1.7);
  await walkTo([{ x: door.x, z: DOOR_STOP }], { speed: 1.5, dots: true });
  if (!alive(s)) return;
  await turnTo(NORTH);
  if (!alive(s)) return;
  map.setRoomFound(true);
  award(3);
  await Promise.all([voice, wait(2.2)]);
  if (!alive(s)) return;

  state.phase = 'cinema';
  ui.clearMessage();
  ui.showBoards(false);
  if (!reduced) {
    // Shot 2: push in on the door; it swings open and she walks through.
    cam.glide({ x: door.x, y: 1.1, z: door.z, yaw: NORTH, pitch: 0.14, dist: 3.5, cap: ROOMS_CAP }, 2.1);
    await wait(0.35);
    if (!alive(s)) return;
    player.playDoorAction();
    await wait(0.4); // reach the handle before the door starts moving
    if (!alive(s)) return;
    map.openDoor(1.0);
    sfx.door(1.0);
    await wait(1.2); // finish pushing and lower her hand before walking
    if (!alive(s)) return;
    player.clearAction();
    // She walks through the doorway and into Room 12, up to its desk (she used
    // to step only into the doorway and fade away there, 21 December 2026). Her
    // ring goes; the camera eases after her, staying in the corridor.
    leaveTween = gsap.to(player, { marker: 0, duration: 0.5, ease: 'power1.out' });
    cam.glide({ x: door.x, y: 1.15, z: door.z - 0.6, yaw: NORTH, pitch: 0.12, dist: 3.1, cap: ROOMS_CAP }, 2.6);
    await walkTo([{ x: door.x, z: door.z - 0.6 }, { x: ROOM12_INSIDE.x, z: ROOM12_INSIDE.z }], { speed: 0.95 });
    if (!alive(s)) return;
    await wait(0.6); // a moment at the desk before the picture
    if (!alive(s)) return;
  } else {
    map.openDoor(0);
    sfx.door(0.6);
  }
  await ui.black(1, 0.7);
  if (!alive(s)) return;
  await wait(0.4);
  if (!alive(s)) return;
  await showPictures(s);
}

async function showPictures(s) {
  state.phase = 'complete';
  ui.setAsk(false);
  frame();
  await ui.showEnd(1, 0.7);
  if (!alive(s)) return;
  await say('done-ananya');
  if (!alive(s)) return;
  await ui.showEnd(2, 0.5);
  if (!alive(s)) return;
  await wait(0.45);
  if (!alive(s)) return;
  await say('done-narrator');
  if (!alive(s)) return;
  ui.showContinue();
}

function finish() {
  if (finished || state.phase !== 'complete') return;
  finished = true;
  const detail = { gameId: 'find-room-12', stars: state.stars };
  markDone('stage3'); // the learning path shows the stage as done, with confetti
  audio.stop();
  window.dispatchEvent(new CustomEvent('game:complete', { detail }));
  const cfg = window.lessonConfig || {};
  if (typeof cfg.onComplete === 'function') { cfg.onComplete(detail); return; }
  location.href = cfg.nextActivityUrl || PATH_URL;
}

// ── The frame: dots, instruction, Listen ───────────────────────────────
function frame() {
  const ph = state.phase;
  // the header says which kind of part this is: the narrator's how-to (Learn), the game (Practise)
  // (none in the ending: she walks into Room 12 by herself, then the pictures)
  lesson.setMode(ph === 'moving' || ph === 'cinema' || ph === 'complete' ? null : ph === 'boot' || ph === 'opening' || ph === 'intro' ? 'learn' : 'practise');
  if (ph === 'complete') lesson.setStep(-1, 7);
  else if (ph === 'boot') lesson.setStep(0, 0);
  else lesson.setStep(state.step, state.step);
  const atRooms = state.step === 6 && state.stars >= 2;
  lesson.instruction(
    ph === 'boot' || ph === 'intro' ? DO.listen
      : ph === 'moving' || ph === 'cinema' || ph === 'complete' ? DO.found
        : atRooms ? DO.rooms : DO.walk,
  );
  lesson.setListen(ph === 'play' || ph === 'feedback');
  // how to move her: only while she can be moved (its space is kept, so the game does not jump)
  ui.el.padTip.style.visibility = ph === 'moving' || ph === 'cinema' || ph === 'complete' ? 'hidden' : '';
}

// ── Header buttons (lesson kit) ────────────────────────────────────────
// Listen: the narrator's latest line again (her opening line before any other).
function listen() {
  if (state.phase !== 'play' && state.phase !== 'feedback') return;
  queueToken++;
  say(lastLine);
}

// Hint (after a wrong try): the hint in the feedback bar, and the walking
// button to press (or, at the doors, Room 12's board) lights up.
function hint() {
  if (state.phase !== 'play' && state.phase !== 'feedback') return;
  const [text, key] = HINTS[state.step];
  ui.message('hint', text, { title: 'Hint' });
  if (key) ui.point(key); else ui.markBoard('12', 'hint');
}

// Pause: the voices, the camera's moves and Ananya stand still; so does every wait.
function onPause() {
  audio.pause();
  if (narratorTalking) narrator.audio.pause();
  gsap.globalTimeline.pause();
  input?.release();
}
function onResume() {
  input?.release();
  gsap.globalTimeline.resume();
  if (narratorTalking) narrator.audio.play().catch(() => {});
  audio.resume();
}

// Time is up, or "Start again" in the pause pop-up: the game starts again from
// the Senior's directions (the narrator's opening is not repeated).
function restart() {
  if (!cam) return;
  op?.close();
  op = null;
  stopNarrator();
  clearGame();
  audio.unlock(); // the tap on "Start again" lets sound play
  sfx.unlock();
  audio.resume();
  gsap.globalTimeline.resume();
  runOpening();
}

// Arriving from the learning path: its launch cover (black, with the stage's
// number and name) lifts away into the top bar. With reduced motion it is never shown.
function arriveFromPath(app) {
  try {
    const arriving = JSON.parse(sessionStorage.getItem(COVER_KEY));
    sessionStorage.removeItem(COVER_KEY);
    if (!arriving) return;
    const cover = document.createElement('div');
    cover.className = 'cover';
    cover.hidden = true;
    cover.setAttribute('aria-hidden', 'true');
    cover.innerHTML = '<p class="cover__kicker"></p><p class="cover__title"></p><div class="cover__dots"></div>';
    app.append(cover);
    liftCover(cover, arriving);
  } catch { /* no cover to lift */ }
}

// ── Flow ───────────────────────────────────────────────────────────────
function clearGame() {
  state.session++;
  queueToken++;
  audio.stop();
  stopScript();
  stopSpin();
  cam.cancel();
  if (leaveTween) { leaveTween.kill(); leaveTween = null; }
  input.release();
  Object.assign(state, { step: 0, stars: 0, revealedSigns: [], pos: { ...NODES.START }, heading: NORTH, moving: false });
  yawGoal = NORTH;
  lastView = 'up';
  player.leave = 0;
  player.marker = 1;
  player.clearAction();
  map.setRoomFound(false);
  map.closeDoor();
  trail.clear();
  ui.resetAll();
  ui.setAsk(false);
  camFollow = false;
  finished = false;
  hinted = false;
  guiding = false;
  idle = 0;
  wrongs = 0;
  lastLine = 'intro';
  lesson.cancelWaits();
  lesson.timer.reset(LIMIT_S);
  lesson.showHint(false);
  lesson.clearFeedback();
}

// ── The opening scene ──────────────────────────────────────────────────
// The narrator on the left, the corridor as the game begins in a frame on the
// right, her line under it. "Start" (sound needs a tap) → she speaks → she goes
// and the picture zooms into the game card → the Senior's directions.
function snapshot() {
  try {
    renderer.render(scene, cam.three);
    return renderer.domElement.toDataURL('image/jpeg', 0.86);
  } catch { return ''; }
}

function openScene() {
  const r = ui.el.card.getBoundingClientRect();
  op = lesson.opening({
    picture: snapshot(), // Segment 5's opening: the scene beside her
    ratio: r.width && r.height ? r.width / r.height : 16 / 9,
    label: 'The school corridor where Ananya starts.',
    hold: true, // only the narrator while she speaks; the corridor comes in beside her when she has finished, then grows
    narrator: narrator ? narratorHost : null,
    text: LINES.intro[1],
    times: WORD_TIMES['stage3/intro'],
    reveal: true,
    start: 'Start',
    onStart: start,
  });
  // Start opens once her pictures are ready: tapped sooner, her voice played with her mouth shut
  if (op.startButton && narrator && !narratorReady) op.startButton.disabled = true;
}

function stopNarrator() {
  narratorTalking = false;
  try { narrator?.stop(); } catch { /* already gone */ }
}

// The tap on Start: sound is allowed from here on. The narrator's line is
// started inside the tap itself.
function start() {
  if (state.phase !== 'boot') return;
  audio.unlock();
  sfx.unlock();
  state.phase = 'opening';
  speakIntro();
}

async function speakIntro() {
  const s = state.session;
  lastLine = 'intro';
  let line;
  if (narrator && narratorReady && !params.has('nosound')) {
    narratorTalking = true;
    const a = narrator.audio;
    op.followTime(() => (narratorTalking && !a.paused ? a.currentTime : -1));
    // Her own lip-synced voice; if the clip cannot play, the device's voice says it.
    line = narrator.speak(INTRO_CLIP, INTRO_CUES).catch((e) => {
      narratorTalking = false;
      if (e?.name === 'AbortError') return 'stopped';
      return say('intro');
    });
  } else {
    line = say('intro');
    op.followTime(() => { const m = audio.media; return m && !m.paused ? m.currentTime : -1; }, () => audio.media?.duration);
  }
  const result = await line;
  narratorTalking = false;
  op?.showAll();
  if (!alive(s) || result === 'stopped' || !op) return;
  await wait(0.35);
  if (!alive(s) || !op) return;
  frame();
  await op.zoom(ui.el.card);
  op = null;
  if (!alive(s)) return;
  runOpening();
}

// How far behind her the camera may sit. Walls are see-through from outside,
// so the camera may leave her corridor through a wall behind her; but it must
// not go on into another corridor, whose far wall would then hide her.
function boomRoom(yaw, want) {
  const p = state.pos;
  const bx = -Math.sin(yaw), bz = Math.cos(yaw);
  let outside = false;
  for (let d = 0.2; d <= want; d += 0.2) {
    const inside = hasFloor(p.x + bx * d, p.z + bz * d);
    if (!inside) outside = true;
    else if (outside) return Math.max(1.4, d - 0.5);
  }
  return want;
}

const ROOMS_CAP = 104; // how wide the lens may open on an upright screen at the three doors

// Where the camera sits in play. It never leaves the corridor's height.
function chaseView() {
  const p = state.pos;
  // Near the three doors it stops at the mouth of the room corridor and looks
  // north along it, so all three doors are in sight at once.
  if (p.z < -3.7 && p.x < -4) {
    boom = 3;
    const tall = cam.narrow();
    const back = tall ? 5.8 : 5.2; // how far it stands from the door wall
    return {
      x: -8 + (p.x + 8) * 0.3, y: 1.25, z: -6.8,
      yaw: NORTH, pitch: Math.atan2(2.3 - 1.25, back), dist: Math.hypot(back, 2.3 - 1.25),
      cap: ROOMS_CAP,
    };
  }
  // In the corridors it sits behind (south of) her, just above head height, looking up the map.
  const want = cam.narrow() ? 4.3 : 5.0;
  const room = boomRoom(yawGoal, want);
  boom += (room - boom) * (room < boom ? 0.5 : 0.06);
  const ahead = 2.4, eye = 2.3, look = 1.1; // (the eye stays well under the beams over the openings)
  const reach = boom + ahead;
  return {
    x: p.x + Math.sin(yawGoal) * ahead,
    y: look,
    z: p.z - Math.cos(yawGoal) * ahead,
    yaw: yawGoal,
    pitch: Math.atan2(eye - look, reach),
    dist: Math.hypot(reach, eye - look),
  };
}

// The cut-away. The camera always looks up the map from south of her, so when
// she walks along a corridor that runs left to right, the camera stands in
// whatever lies south of it (another corridor, its walls and door frames),
// which would cut across her. So everything south of that corridor's near wall
// is not drawn (except the floor, which never hides her), like a doll's house
// with its front taken off. It slides in as she steps out of the main corridor
// (x = 0), so nothing jumps.
// The left-to-right corridors (map.js RECTS): where they reach from and to,
// north to south, and the line just inside their south wall.
const ACROSS = [
  { z0: -99, z1: 2.8, cut: 1.0 },   // the Classroom Wing (and on north to the rooms; south into the store)
  { z0: 2.8, z1: 5.2, cut: 5.0 },   // the canteen corridor
  { z0: 6.8, z1: 9.2, cut: 9.0 },   // the library corridor
  { z0: 10.8, z1: 13.2, cut: 13.0 }, // the start
];
const cutPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 999); // keeps z ≤ its constant
function updateCut() {
  const p = state.pos;
  const far = cam.three.position.z + 3; // behind the camera: nothing cut
  const across = ACROSS.find((a) => p.z > a.z0 && p.z < a.z1);
  const f = across ? Math.min(1, Math.max(0, (Math.abs(p.x) - 0.2) / 0.6)) : 0;
  // (never closer than a little south of her: she may walk south into a side corridor)
  const cut = across ? Math.max(across.cut, p.z + 0.6) : far;
  cutPlane.constant = far + (cut - far) * f;
}

// Before "Start": the same view from a little further back.
function openingView() {
  const v = chaseView();
  return { ...v, dist: v.dist + 2.2 };
}

// After the opening scene (and after "Start again"): the camera moves in along
// the corridor to settle behind Ananya while the Senior gives the directions.
async function runOpening() {
  const s = state.session;
  state.phase = 'intro';
  frame();
  cam.set(openingView());
  await wait(0.5);
  if (!alive(s)) return;
  cam.glide(chaseView(), reduced ? 0 : 1.6).then(() => { if (alive(s)) camFollow = true; });
  await say('directions');
  if (!alive(s)) return;
  if (audio.silent) ui.transcript(TRANSCRIPT);
  beginPlay();
}

function beginPlay() {
  state.phase = 'play';
  cam.cancel();       // if the opening glide is still under way, the chase takes over
  camFollow = true;
  trail.restart(state.pos);
  ui.setAsk(true);
  frame();
  lesson.timer.start(); // the timer starts once the learner takes over
  // The narrator and the Senior have spoken: hand over, and show how to guide
  // Ananya. The first time, the narrator says how while the buttons pop up.
  ui.showPad(true);
  idle = 0;
  if (!hinted) {
    hinted = true;
    startGuide();
    queueToken++;
    say('controls');
  }
  ui.say('Which way? Hold an arrow to walk Ananya that way: forward, back, left or right.');
}

// The walking guide: the four buttons pop up one after another, with a line of help.
// It goes once she has walked a little, and comes back if the learner stops for a while.
function startGuide() {
  guiding = true;
  guideWalked = 0;
  idle = 0;
  ui.guide(true);
}
function stopGuide() {
  if (!guiding) return;
  guiding = false;
  ui.guide(false);
}

async function askAgain() {
  if (state.phase !== 'play') return;
  const s = state.session;
  queueToken++;
  ui.setAsk(false);
  ui.clearMessage();
  await say('directions');
  if (!alive(s)) return;
  if (state.phase === 'play') ui.setAsk(true);
}

// ── Every frame ────────────────────────────────────────────────────────
function placeOverlays() {
  for (const name of state.revealedSigns) {
    const at = SIGNS[name];
    const q = cam.project(at.x, at.y, at.z);
    ui.put(ui.signEls[name], q.x, q.y, q.visible);
  }
  if (!ui.boardEls['12'].hidden) {
    for (const room of ROOMS) {
      const q = cam.project(room.x, 2.42, room.z);
      ui.put(ui.boardEls[room.id], q.x, q.y, q.visible);
    }
  }
}

// Which drawing of her to show: from behind, from the front or from the side,
// by the way she faces compared with the way the camera looks.
function spriteView() {
  const rel = wrap(state.heading - cam.yaw());
  const a = Math.abs(rel);
  const lo = Math.PI / 4, hi = (3 * Math.PI) / 4, slack = 0.12;
  if (lastView === 'up') { if (a > lo + slack) lastView = a > hi ? 'down' : 'side'; }
  else if (lastView === 'down') { if (a < hi - slack) lastView = a < lo ? 'up' : 'side'; }
  else if (a < lo - slack) lastView = 'up';
  else if (a > hi + slack) lastView = 'down';
  return { view: lastView, mirror: rel < 0 };
}

// A footstep for every stride she takes, whoever is walking her.
function footsteps(dt) {
  const p = state.pos;
  const moved = stepFrom ? Math.hypot(p.x - stepFrom.x, p.z - stepFrom.z) : 0;
  stepFrom = { x: p.x, z: p.z };
  if (!state.moving || moved > 1) { stepDist = 0.55; stepTime = 0; return; } // (a jump or Reset is not a stride)
  stepDist += moved;
  stepTime += dt;
  if (stepDist >= 1.0 || stepTime >= 0.52) { stepDist = 0; stepTime = 0; sfx.step(); }
}

function tick(now) {
  raf = requestAnimationFrame(tick);
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  // Paused (or "Time is up"): everything stands still.
  if (lesson.isPaused()) { renderer.render(scene, cam.three); return; }

  if (script) walkByScript(dt);
  else if (spin) turnBySpin(dt);
  else if (state.phase === 'play') { walkByInput(dt); if (state.phase === 'play') checkRoute(); }
  else state.moving = false;

  footsteps(dt);
  player.place(state.pos.x, state.pos.z);
  if (camFollow) cam.follow(chaseView());
  cam.update(dt, reduced);
  updateCut();
  map.update(cam.yaw());
  player.update(dt, { moving: state.moving, ...spriteView(), camYaw: cam.yaw(), camPitch: cam.pitch(), still: reduced });
  placeOverlays();
  renderer.render(scene, cam.three);
}

// ── Dev and test hooks ─────────────────────────────────────────────────
// A jump skips the opening scene (as a stage opened at a later part does).
function leaveOpening() {
  op?.close();
  op = null;
  stopNarrator();
  if (lesson.isPaused()) lesson.resume();
}

function jump(id) {
  if (id === 'done') {
    leaveOpening();
    clearGame();
    audio.unlock();
    state.step = 6; state.stars = 3; ui.setStars(3);
    map.setRoomFound(true);
    lesson.timer.stop();
    showPictures(state.session);
    return;
  }
  const j = JUMPS[id];
  if (!j) return;
  leaveOpening();
  clearGame();
  audio.unlock();
  sfx.unlock();
  Object.assign(state, { step: j.step, stars: j.stars, heading: j.heading, pos: { ...NODES[j.node] } });
  ui.setStars(j.stars);
  j.signs.forEach(reveal);
  if (j.step === 6) ui.showBoards(true);
  camFollow = true;
  cam.set(chaseView());
  hinted = true;
  beginPlay();
}

function teardown() {
  cancelAnimationFrame(raf);
  resizeObs?.disconnect();
  audio.stop();
  sfx.close();
  input.destroy();
  player.dispose();
  renderer.dispose();
}

// ── Boot ───────────────────────────────────────────────────────────────
// The narrator for the opening scene: the same narrator as Stages 1 and 2.
function createNarrator() {
  if (!window.Narrator) return;
  narratorHost = document.createElement('div');
  narratorHost.className = 'g3-narrator';
  try {
    // the filmed narrator (narrator-video.js), or the drawn one where the video cannot play
    narrator = (window.createNarrator || ((host, options) => new window.Narrator(host, options)))(narratorHost, { assetBase: './assets/narrator/' });
    narrator.ready
      .then(() => { narratorReady = true; narratorHost.style.aspectRatio = narrator.element.style.aspectRatio; })
      .catch(() => { narrator = null; narratorHost.remove(); })
      .finally(() => { if (op?.startButton) op.startButton.disabled = false; });
  } catch { narrator = null; }
}

async function boot() {
  const app = document.getElementById('app');
  const cfg = window.lessonConfig || {};
  audio = createAudio({ muted: params.has('nosound') });
  sfx = createSfx({ muted: params.has('nosound') });
  ui = createUI(app, {
    rooms: ROOMS, signs: SIGNS, reduced, coarse,
    lessonOptions: {
      backUrl: cfg.exitUrl || PATH_URL,
      timeLimit: LIMIT_S,
      sound: !params.has('nosound'),
      onPause, onResume,
      onListen: listen,
      onHint: hint,
      onTimeUp: restart,
      onRestart: restart,
    },
  });
  lesson = ui.lesson;
  ui.el.back.addEventListener('click', () => audio.stop());
  arriveFromPath(app);
  window.addEventListener('pagehide', () => { audio.stop(); stopNarrator(); });

  try {
    if (params.has('no3d')) throw new Error('3D switched off for testing');
    renderer = new THREE.WebGLRenderer({ canvas: ui.el.canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    lesson.instruction(null);
    ui.no3d();
    return;
  }
  createNarrator();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(C.ground);
  renderer.localClippingEnabled = true; // the opening door is cut to its doorway, and the cut-away (updateCut)
  scene = new THREE.Scene();
  map = buildMap(scene);
  map.cutAway(cutPlane);
  cam = createCamera();
  trail = createTrail();
  player = await createPlayer(scene);
  input = createInput(ui.el.stage, ui.el.canvas, ui.el.joy, ui.el.pad);

  const fit = () => {
    const w = ui.el.stage.clientWidth, h = ui.el.stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.resize(w, h);
    if (state.phase === 'boot') {
      cam.set(openingView());
      // the opening's picture follows the game card's new shape
      if (op) { const r = ui.el.card.getBoundingClientRect(); op.setPicture(snapshot(), r.width / r.height); }
    }
  };
  frame(); // the instruction is in place first, so the game card has its final size
  resizeObs = new ResizeObserver(fit);
  resizeObs.observe(ui.el.stage);
  fit();

  ui.el.ask.addEventListener('click', askAgain);
  ui.el.cont.addEventListener('click', finish);
  openScene();
  // The corridor's pictures load a moment later: take the opening's picture again then.
  const retake = () => { if (op && state.phase === 'boot') fit(); };
  setTimeout(retake, 600);
  window.addEventListener('load', retake, { once: true });

  window.stage3 = {
    getState: () => ({
      ...state, guiding, doorOpen: map.doorOpen(), playerAction: player.action, sounds: { ...sfx.counts },
      facing: compass(state.heading), pos: { ...state.pos }, revealedSigns: [...state.revealedSigns], trailDots: trail.count,
      silent: audio.silent, drawnSprite: player.drawn,
      opening: !!op, wrongs, hintShown: !lesson.els.hint.hidden, pointing: ui.pointing,
      timeLeft: Math.round(lesson.timer.left), timerRunning: lesson.timer.running, paused: lesson.isPaused(),
      instruction: lesson.instructionText,
      feedback: lesson.els.fb.dataset.kind ? { kind: lesson.els.fb.dataset.kind, text: lesson.els.fb.textContent.trim() } : null,
    }),
    hasFloor,
    jump,
    restart,
    screen: () => ({ ...cam.project(state.pos.x, 0, state.pos.z), camera: cam.current(), cameraHeight: cam.height() }),
    teardown,
  };

  last = performance.now();
  raf = requestAnimationFrame(tick);
}

boot();

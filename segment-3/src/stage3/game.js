// Segment 3 · Stage 3 · Find Room 12
// A listening game. The learner hears the Senior's directions once, then walks
// Ananya through the school building to Room 12. The camera sits behind her
// (third person) and turns with her, so "left" and "right" are her own. She is
// steered freely: Up walks her forward, Left and Right turn her, Down turns her
// around; or drag on the map. The game checks each turning she takes.
//
// In Segment 3: Back goes to the learning path, Continue marks the stage done
// there and goes back to it, and arriving from the path lifts its launch cover.
import '../offline.js';
import * as THREE from '../../lib/three.module.min.js';
import { gsap } from '../../lib/gsap.min.js';
import { buildMap, NODES, ROOMS, SIGNS, C, canStand, hasFloor } from './map.js';
import { createCamera } from './camera.js';
import { createAudio } from './audio.js';
import { createSfx } from './sfx.js';
import { createUI } from './ui.js';
import { createPlayer } from './player.js';
import { createInput } from './input.js';
import { markDone, COVER_KEY } from '../path/stages.js';
import { liftCover } from '../ui/motion.js';

const PATH_URL = './path.html';
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('reduced');
const coarse = matchMedia('(pointer: coarse)').matches;

// ── Words ──────────────────────────────────────────────────────────────
const LINES = {
  'intro': ['narrator', 'Follow the Senior’s directions and help Ananya reach Room 12.'],
  'directions': ['senior', 'Go straight. Take the second left. Then take the first right. Look for Room 12.'],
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
  'done-narrator': ['narrator', 'Well done! You listened carefully and followed the directions correctly.'],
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
const TURN = 2.5;         // radians per second when the learner turns her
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
const wait = (sec) => new Promise((resolve) => setTimeout(resolve, (reduced ? Math.min(sec, 0.06) : sec) * 1000));

let ui, audio, sfx, cam, map, player, input, renderer, scene, trail;
let stepFrom = null;    // where she stood at the last frame, to pace her footsteps
let stepDist = 0, stepTime = 0;
let camFollow = false;
let yawGoal = NORTH;    // the way the camera is asked to look; follows her in play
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
let speaking = Promise.resolve();
let chain = Promise.resolve();
let queueToken = 0;
function say(id) {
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

function walkByInput(dt) {
  const want = input.axes();
  if (want.around || want.turn || want.forward > 0.05) idle = 0;
  else {
    // Nothing for a while: show the walking guide again.
    idle += dt;
    if (idle > 10 && !guiding) startGuide();
  }
  if (want.around) { turnTo(state.heading + Math.PI); state.moving = false; return; }
  if (want.turn) state.heading = wrap(state.heading + want.turn * TURN * dt);
  if (want.forward < 0.05) { state.moving = false; return; }
  if (!want.turn) {
    // Walking straight: settle onto the line of the corridor.
    const off = wrap(Math.round(state.heading / (Math.PI / 2)) * (Math.PI / 2) - state.heading);
    if (Math.abs(off) < 0.5) state.heading = wrap(state.heading + off * Math.min(1, dt * 4));
  }
  const p = state.pos;
  const dist = SPEED * want.forward * dt;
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
    ui.message('right', LINES[next.ok][1]);
    sayAfter(next.ok);
    return;
  }
  if (state.step === 6) {
    if (state.stars < 2 && p.z < -4.2) {
      award(2);
      ui.showBoards(true);
      ui.say('Which room? Room 2, Room 12 or Room 14.');
    }
    if (p.z < DOOR_LINE) {
      const room = ROOMS.find((r) => Math.abs(p.x - r.x) < 0.8);
      if (room) { if (room.id === '12') foundRoom12(); else wrongRoom(room); }
    }
  }
}

function lockForFeedback() {
  state.phase = 'feedback';
  state.moving = false;
  stopSpin();
  input.release();
  queueToken++;
  ui.setAsk(false);
  stopGuide();
  ui.lockPad(true);
}
function unlockAfterFeedback() {
  ui.lockPad(false);
  idle = 0;
  ui.releaseMessage(1400);
  trail.restart(state.pos);
  state.phase = 'play';
  ui.setAsk(true);
}

async function wrongTurn(zone) {
  const s = state.session;
  lockForFeedback();
  trail.wipe(zone.branch);
  ui.message('wrong', LINES[zone.id][1], { hold: true });
  const voice = say(zone.id);
  await wait(0.35);
  if (!alive(s)) return;
  await Promise.all([voice, walkTo([zone.back]), wait(0.3)]);
  if (!alive(s) || state.phase !== 'feedback') return;
  await turnTo(zone.heading); // facing the way she came, ready to choose again
  if (!alive(s) || state.phase !== 'feedback') return;
  unlockAfterFeedback();
}

async function wrongRoom(room) {
  const s = state.session;
  const id = 'no-room-' + room.id;
  lockForFeedback();
  ui.markBoard(room.id, 'wrong');
  ui.message('wrong', LINES[id][1], { hold: true });
  const voice = say(id);
  await wait(0.45);
  if (!alive(s)) return;
  await Promise.all([voice, walkTo([{ x: state.pos.x, z: -5.2 }]), wait(0.3)]);
  if (!alive(s) || state.phase !== 'feedback') return;
  await turnTo(NORTH);
  if (!alive(s) || state.phase !== 'feedback') return;
  ui.markBoard(room.id, null);
  unlockAfterFeedback();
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
  ui.markBoard('12', 'right');
  ui.cinema(true);
  ui.message('right', LINES['ok-rooms'][1], { hold: true });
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
    leaveTween = gsap.to(player, { leave: 1, duration: 0.7, delay: 0.3, ease: 'power1.in' });
    await walkTo([{ x: door.x, z: door.z - 0.5 }], { speed: 0.95 });
    if (!alive(s)) return;
    await wait(0.25);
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
  ui.setReset(false);
  ui.setAsk(false);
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

function goBack() {
  const cfg = window.lessonConfig || {};
  audio.stop();
  location.href = cfg.exitUrl || PATH_URL;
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
}

function reset() {
  if (state.phase === 'boot' || state.phase === 'complete') return;
  clearGame();
  runOpening();
}

function start() {
  if (state.phase !== 'boot') return;
  audio.unlock();
  sfx.unlock();
  ui.showStart(false);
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
  // In the corridors it sits behind her, just above head height, looking the way she faces.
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

// Before "Start": the same view from a little further back.
function openingView() {
  const v = chaseView();
  return { ...v, dist: v.dist + 2.2 };
}

async function runOpening() {
  const s = state.session;
  state.phase = 'intro';
  ui.setReset(true);
  cam.set(openingView());
  await wait(0.8);
  if (!alive(s)) return;
  // The camera moves in along the corridor to settle behind Ananya.
  cam.glide(chaseView(), reduced ? 0 : 1.6).then(() => { if (alive(s)) camFollow = true; });
  ui.message('plain', LINES.intro[1]);
  await say('intro');
  if (!alive(s)) return;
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
  // The narrator and the Senior have spoken: hand over, and show with icons how to guide Ananya.
  ui.showPad(true);
  idle = 0;
  if (!hinted) { hinted = true; startGuide(); }
  ui.say('Which way? Up arrow walks Ananya forward. Left and right arrows turn her. Down arrow turns her around.');
}

// The walking guide: the four buttons pop up with a caption each and one line of help.
// It goes once she has walked a little, and comes back if the learner stops for a while.
function startGuide() {
  guiding = true;
  guideWalked = 0;
  idle = 0;
  ui.guide(true, coarse ? 'Hold a button to guide Ananya' : 'Guide Ananya with your arrow keys, or hold these buttons');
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

  if (script) walkByScript(dt);
  else if (spin) turnBySpin(dt);
  else if (state.phase === 'play') { walkByInput(dt); if (state.phase === 'play') checkRoute(); }
  else state.moving = false;

  footsteps(dt);
  player.place(state.pos.x, state.pos.z);
  // The camera turns with her only while the learner is steering; when the
  // game walks her back from a wrong turning it holds its direction.
  if (state.phase === 'play' && !script) yawGoal = state.heading;
  if (camFollow) cam.follow(chaseView());
  cam.update(dt, reduced);
  map.update(cam.yaw());
  player.update(dt, { moving: state.moving, ...spriteView(), camYaw: cam.yaw(), camPitch: cam.pitch(), still: reduced });
  placeOverlays();
  renderer.render(scene, cam.three);
}

// ── Dev and test hooks ─────────────────────────────────────────────────
function jump(id) {
  if (id === 'done') {
    clearGame();
    ui.showStart(false);
    audio.unlock();
    state.step = 6; state.stars = 3; ui.setStars(3);
    map.setRoomFound(true);
    showPictures(state.session);
    return;
  }
  const j = JUMPS[id];
  if (!j) return;
  clearGame();
  audio.unlock();
  sfx.unlock();
  ui.showStart(false);
  ui.setReset(true);
  Object.assign(state, { step: j.step, stars: j.stars, heading: j.heading, pos: { ...NODES[j.node] } });
  yawGoal = j.heading;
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
async function boot() {
  const app = document.getElementById('app');
  ui = createUI(app, { rooms: ROOMS, signs: SIGNS, reduced });
  audio = createAudio({ muted: params.has('nosound') });
  sfx = createSfx({ muted: params.has('nosound') });
  ui.el.back.addEventListener('click', goBack);
  arriveFromPath(app);
  window.addEventListener('pagehide', () => audio.stop());

  try {
    if (params.has('no3d')) throw new Error('3D switched off for testing');
    renderer = new THREE.WebGLRenderer({ canvas: ui.el.canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    ui.no3d();
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(C.ground);
  renderer.localClippingEnabled = true; // the opening door is cut to its doorway
  scene = new THREE.Scene();
  map = buildMap(scene);
  cam = createCamera();
  trail = createTrail();
  player = await createPlayer(scene);
  input = createInput(ui.el.stage, ui.el.canvas, ui.el.joy, ui.el.pad);

  const fit = () => {
    const w = ui.el.stage.clientWidth, h = ui.el.stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.resize(w, h);
    if (state.phase === 'boot') cam.set(openingView());
  };
  resizeObs = new ResizeObserver(fit);
  resizeObs.observe(ui.el.stage);
  fit();

  ui.el.start.addEventListener('click', start);
  ui.el.reset.addEventListener('click', reset);
  ui.el.ask.addEventListener('click', askAgain);
  ui.el.cont.addEventListener('click', finish);
  ui.showStart(true);

  window.stage3 = {
    getState: () => ({ ...state, guiding, doorOpen: map.doorOpen(), playerAction: player.action, sounds: { ...sfx.counts }, facing: compass(state.heading), pos: { ...state.pos }, revealedSigns: [...state.revealedSigns], trailDots: trail.count, silent: audio.silent, drawnSprite: player.drawn }),
    hasFloor,
    jump,
    screen: () => ({ ...cam.project(state.pos.x, 0, state.pos.z), camera: cam.current(), cameraHeight: cam.height() }),
    teardown,
  };

  last = performance.now();
  raf = requestAnimationFrame(tick);
}

boot();

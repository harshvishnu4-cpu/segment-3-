// The controller. It owns the session, sends events to the state machine and
// tells the scene player, recorder, review player and UI what to do when the
// session changes. Progress is never driven by loose timers: there is one
// frame loop, and every step forward is an event the state machine accepted.

import { BUDGET_MS, RECORD, STOPS, STOP_ORDER, COPY, SOUNDS } from './content.js';
import { PHASE, initialSession, transition, sceneById, pendingStop, lineSuppressed, isPlay, isStop, checkKey } from './state-machine.js';
import { createScenePlayer } from './scene-player.js';
import { createRecorder } from './recorder.js';
import { createReviewPlayer } from './review-player.js';
import { createUI } from './ui.js';
import { findAsset, AUDIO_EXT } from './assets.js';
import { markDone } from './stages.js';

// Development switches (not shown to learners): ?speed=6 plays scenes faster,
// ?budget=20000 shortens the time limit, ?fakeMic=1 swaps in a silent test recorder.
const params = new URLSearchParams(window.location.search);
const speed = Math.min(20, Math.max(1, Number(params.get('speed')) || 1));
const budgetMs = Number(params.get('budget')) || BUDGET_MS;
const AMBIENCE = 0.12;
const QUIET = [PHASE.INTRO, PHASE.COMPLETE, PHASE.TIMEOUT]; // the time limit does not run here

const recorder = createRecorder({ fake: params.get('fakeMic') === '1' });
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

let session = initialSession();
let elapsed = 0;
let paused = false;
let busy = false; // waiting for the permission prompt
let stopCtl = null; // the learner stop in progress
let completeSent = false;
let warned = false;
let lastSub = null;
let reviewNow = { playing: false, activeStop: null, activeType: null, sub: null };

const ui = createUI(document.getElementById('app'), { onAction });
const player = createScenePlayer({
  root: ui.sceneRoot,
  reducedMotion: () => reduced.matches,
  onHold: (scene) => scene.id === session.sceneId && dispatch({ type: 'STOP_REACHED', stop: pendingStop(session, scene) }),
  onEnd: (scene) => dispatch({ type: 'SCENE_END', sceneId: scene.id }),
  onLine: (line) => {
    lastSub = line;
    ui.subtitle(isPlay(session) ? line : null);
  },
});
const review = createReviewPlayer({
  recorder,
  onItem(item) {
    reviewNow = item
      ? { playing: true, activeStop: item.stop, activeType: item.type, sub: item.type === 'line' ? item.line : { label: 'You', text: STOPS[item.stop].marker } }
      : { playing: false, activeStop: null, activeType: null, sub: null };
    if (session.phase === PHASE.REVIEW) renderReview();
  },
  onDone() {},
});

// ---------- events in, effects out ----------
function dispatch(ev) {
  const prev = session;
  const next = transition(prev, ev);
  if (next === prev) return false; // late, repeated or not allowed: nothing happens
  session = next;
  react(prev, next, ev);
  return true;
}

const STATUS = {
  INTRO: 'Story',
  GUIDED_PLAY: 'Watch and try',
  GUIDED_STOP: 'Watch and try',
  GUIDED_END: 'Your turn',
  INDEPENDENT_PLAY: 'Your turn',
  INDEPENDENT_STOP: 'Your turn',
  REVIEW: 'Listen back',
  CHECK_1: 'Question 1 of 2',
  CHECK_2: 'Question 2 of 2',
  COMPLETE: 'Done',
  TIMEOUT: 'Time is up',
};

function react(prev, next, ev) {
  ui.setPhase(next.phase);
  ui.setStatus(STATUS[next.phase]);
  if (ev.type === 'MUTE') return applyMute();
  if (ev.type === 'PERMISSION' || ev.type === 'RECORD_STATUS') return;
  if (ev.type === 'ANSWER') return renderCheck(true);

  if (isStop(prev) && !isStop(next)) {
    stopCtl = null;
    ui.hideStop();
  }
  if (prev.phase === PHASE.REVIEW && next.phase !== PHASE.REVIEW) review.stop();

  switch (next.phase) {
    case PHASE.INTRO:
      resetEverything();
      ui.intro({ micPossible: recorder.supported() });
      break;
    case PHASE.GUIDED_PLAY:
    case PHASE.INDEPENDENT_PLAY:
      ui.closeSheet();
      player.ambience(AMBIENCE);
      if (isStop(prev) && prev.sceneId === next.sceneId) player.releaseHold(); // carry on with the same scene
      else loadScene();
      break;
    case PHASE.GUIDED_STOP:
    case PHASE.INDEPENDENT_STOP:
      beginStop();
      break;
    case PHASE.GUIDED_END:
      player.showEndFrame();
      ui.subtitle(null);
      ui.guidedEnd();
      break;
    case PHASE.REVIEW:
      player.showEndFrame();
      player.ambience(0);
      ui.subtitle(null);
      renderReview();
      break;
    case PHASE.CHECK_1:
    case PHASE.CHECK_2:
      renderCheck(false);
      break;
    case PHASE.COMPLETE:
      finish();
      break;
    case PHASE.TIMEOUT:
      stopCtl = null;
      recorder.cancel();
      recorder.clear();
      review.stop();
      player.stop();
      ui.hideStop();
      ui.subtitle(null);
      ui.timeWarn(null);
      ui.timeout();
      ui.announce(`${COPY.timeoutTitle}. ${COPY.timeoutBody}`);
      break;
    default:
  }
}

function resetEverything() {
  stopCtl = null;
  recorder.cancel();
  recorder.clear(); // recordings never outlive a run
  review.stop();
  player.stop();
  player.showOpening();
  ui.hideStop();
  ui.subtitle(null);
  ui.timeWarn(null);
  elapsed = 0;
  warned = false;
  busy = false;
}

function loadScene() {
  const scene = sceneById(session.sceneId);
  const stop = pendingStop(session, scene);
  ui.subtitle(null);
  player.load(scene, {
    suppressLine: lineSuppressed(session, scene),
    holdAt: stop ? (scene.holdAt ?? scene.ms) : null,
  });
}

// ---------- a learner stop ----------
function setStopMode(mode, text) {
  if (!stopCtl) return;
  stopCtl.mode = mode;
  ui.setStopMode(mode, text);
}

function beginStop() {
  const stop = session.activeStop;
  const def = STOPS[stop];
  const guided = session.run === 'guided';
  const promptText = guided ? def.guidedPrompt : def.independentPrompt;
  ui.subtitle(null);
  ui.showStop({ promptText, hints: guided ? def.hints : [] });
  ui.placeBubble(player.headOf('ananya'));
  player.ambience(0); // no background sound while the microphone is open
  stopCtl = { stop, key: `${session.run}:${stop}`, mode: 'idle', recStart: 0, finishing: false, cancelled: false };

  const noMic = !recorder.supported() || session.permission === 'denied' || session.permission === 'unsupported';
  if (noMic) {
    setStopMode('off', COPY.noMic);
    ui.announce(`${promptText} ${COPY.noMic}`);
  } else if (session.permission === 'granted' && session.micOptIn) {
    ui.announce(promptText);
    startRecording();
  } else {
    setStopMode('idle', COPY.tapMic);
    ui.announce(`${promptText} ${COPY.tapMic}`);
  }
}

async function startRecording() {
  const ctl = stopCtl;
  if (!ctl || ctl.mode === 'rec' || ctl.mode === 'starting' || ctl.finishing) return;
  setStopMode('starting', 'Opening the microphone…');
  const ok = await recorder.start();
  if (stopCtl !== ctl) {
    if (ok) recorder.cancel(); // the stop is over: do not leave the microphone open
    return;
  }
  if (ctl.cancelled) return;
  if (!ok) {
    dispatch({ type: 'PERMISSION', permission: 'denied', micOptIn: false });
    setStopMode('off', COPY.noMic);
    return;
  }
  dispatch({ type: 'PERMISSION', permission: 'granted', micOptIn: true });
  dispatch({ type: 'RECORD_STATUS', status: 'recording' });
  ctl.recStart = performance.now();
  setStopMode('rec', 'Recording');
  ui.announce('Recording started.');
}

async function finishStop(kind) {
  const ctl = stopCtl;
  if (!ctl || ctl.finishing || ctl.mode === 'starting' || ctl.mode === 'saving') return;
  ctl.finishing = true; // a second tap does nothing
  let hasClip = false;
  if (ctl.mode === 'rec') {
    setStopMode('saving', 'Saving…'); // the microphone is still open until this resolves
    dispatch({ type: 'RECORD_STATUS', status: 'saving' });
    hasClip = await recorder.stop(ctl.key, kind === 'done');
    if (stopCtl !== ctl) return;
    ui.announce('Recording stopped.');
  }
  dispatch({ type: kind === 'done' ? 'RECORD_DONE' : 'SKIP', stop: ctl.stop, hasClip });
}

function tickStop(now) {
  const ctl = stopCtl;
  if (!ctl || ctl.mode !== 'rec') return;
  const el = now - ctl.recStart;
  const cap = RECORD.primaryMs + RECORD.extraMs;
  if (el >= cap) {
    ui.setRing(1, 1, 'Recording');
    finishStop('done');
    return;
  }
  if (el < RECORD.primaryMs) {
    ui.setRing(el / RECORD.primaryMs, 0, `Recording · ${Math.ceil((RECORD.primaryMs - el) / 1000)}`);
  } else {
    const left = Math.ceil((cap - el) / 1000);
    ui.setRing(1, (el - RECORD.primaryMs) / RECORD.extraMs, `Still recording · ${left} more second${left === 1 ? '' : 's'}`);
  }
}

// ---------- review, checks, finish ----------
function renderReview() {
  ui.review({ ...reviewNow, recorded: STOP_ORDER.filter((s) => recorder.has(`independent:${s}`)) });
}

function renderCheck(announce) {
  const key = checkKey(session);
  const text = ui.check(key, session.checks[key]);
  if (announce && text) ui.announce(text);
}

// ---------- dev menu: jump straight to a screen ----------
// The state machine is pure, so the session for any screen is worked out by
// feeding it the events a learner would cause on the way there. No sound plays
// and nothing is recorded while doing so.
const DEV_SCREENS = {
  intro: {},
  'g-start': { run: 'guided', sceneId: 'S01' },
  'g-stop1': { run: 'guided', sceneId: 'S03' },
  'g-stop2': { run: 'guided', sceneId: 'S06' },
  'g-stop3': { run: 'guided', sceneId: 'S09' },
  'g-end': { phase: PHASE.GUIDED_END },
  'i-start': { run: 'independent', sceneId: 'S01' },
  'i-stop1': { run: 'independent', sceneId: 'S03' },
  'i-stop2': { run: 'independent', sceneId: 'S06' },
  'i-stop3': { run: 'independent', sceneId: 'S09' },
  'i-stop4': { run: 'independent', sceneId: 'S12' },
  review: { phase: PHASE.REVIEW },
  check1: { phase: PHASE.CHECK_1 },
  check2: { phase: PHASE.CHECK_2 },
  done: { phase: PHASE.COMPLETE },
};
let devJumping = false;

function devSession(want) {
  let s = initialSession({ permission: session.permission, muted: session.muted });
  if (!want.run && !want.phase) return s;
  const send = (ev) => (s = transition(s, ev));
  send({ type: 'START', permission: session.permission, micOptIn: session.micOptIn });
  for (let guard = 0; guard < 300; guard++) {
    if (want.phase ? s.phase === want.phase : isPlay(s) && s.run === want.run && s.sceneId === want.sceneId) return s;
    if (isPlay(s)) {
      const stop = pendingStop(s);
      if (stop) {
        send({ type: 'STOP_REACHED', stop });
        send({ type: 'SKIP', stop });
      } else send({ type: 'SCENE_END', sceneId: s.sceneId });
    } else if (s.phase === PHASE.GUIDED_END) send({ type: 'START' });
    else if (s.phase === PHASE.REVIEW) send({ type: 'CONTINUE' });
    else if (checkKey(s)) {
      send({ type: 'ANSWER', choice: 'B' });
      send({ type: 'CONTINUE' });
    } else break;
  }
  return s;
}

function devJump(id) {
  const want = DEV_SCREENS[id];
  if (!want) return;
  const next = devSession(want);
  stopCtl = null;
  recorder.cancel();
  review.stop();
  player.stop();
  ui.hideStop();
  ui.closeSheet();
  ui.subtitle(null);
  ui.timeWarn(null);
  if (paused) setPaused(false);
  elapsed = 0; // hopping about must not trip the time limit
  warned = false;
  busy = false;
  session = next;
  devJumping = true;
  react({ ...initialSession(), phase: 'DEV' }, next, { type: 'DEV_JUMP' });
  devJumping = false;
}

function devScreen() {
  const s = session;
  const stopOf = { S03: 'stop1', S04: 'stop1', S05: 'stop1', S06: 'stop2', S07: 'stop2', S08: 'stop2', S09: 'stop3', S10: 'stop3', S11: 'stop3', S12: 'stop4', S13: 'stop4' };
  if (isPlay(s) || isStop(s)) {
    const k = s.run === 'guided' ? 'g' : 'i';
    const at = stopOf[s.sceneId];
    if (!at) return `${k}-start`;
    return s.run === 'guided' && at === 'stop4' ? 'g-stop3' : `${k}-${at}`;
  }
  return { INTRO: 'intro', GUIDED_END: 'g-end', REVIEW: 'review', CHECK_1: 'check1', CHECK_2: 'check2', COMPLETE: 'done' }[s.phase] || 'intro';
}

function finish() {
  player.showEndFrame();
  ui.subtitle(null);
  ui.timeWarn(null);
  ui.complete({ hasNext: true, ended: false });
  ui.announce(`${COPY.completeTitle}. ${COPY.completeBody}`);
  const cue = findAsset(SOUNDS.complete, AUDIO_EXT);
  if (cue && !session.muted) new Audio(cue).play().catch(() => {});
  if (devJumping) return; // looking at the last screen is not finishing the stage
  markDone('stage1'); // the learning path shows this stage as done
  if (completeSent) return;
  completeSent = true;
  // The host is told the stage is finished. No audio or speech data is ever included.
  const detail = { activity: 'meet-meera', attempts: { ...session.attempts } };
  window.dispatchEvent(new CustomEvent('activityComplete', { detail }));
  try {
    window.lessonConfig?.onComplete?.(detail);
  } catch {
    /* a host error must not break the stage */
  }
}

function applyMute() {
  player.setMuted(session.muted);
  review.setMuted(session.muted);
  ui.setMuted(session.muted);
}

// ---------- taps ----------
async function onAction(act, value) {
  switch (act) {
    case 'start': {
      if (busy || session.phase !== PHASE.INTRO) return;
      busy = true;
      ui.busy('Please allow the microphone if your browser asks.');
      const permission = await recorder.requestPermission(); // asked on this tap
      busy = false;
      dispatch({ type: 'START', permission, micOptIn: permission === 'granted' });
      break;
    }
    case 'start-nomic':
      if (busy) return;
      dispatch({ type: 'START', permission: recorder.supported() ? session.permission : 'unsupported', micOptIn: false });
      break;
    case 'mic':
      startRecording();
      break;
    case 'done':
      finishStop('done');
      break;
    case 'skip':
      finishStop('skip');
      break;
    case 'continue':
      dispatch({ type: 'CONTINUE' });
      break;
    case 'answer':
      dispatch({ type: 'ANSWER', choice: value });
      break;
    case 'replay':
      dispatch({ type: 'REPLAY' });
      break;
    case 'mute':
      dispatch({ type: 'MUTE' });
      break;
    case 'review-play':
      if (session.phase === PHASE.REVIEW) review.play();
      break;
    case 'review-stop':
      review.stop();
      break;
    case 'resume':
      setPaused(false);
      break;
    case 'next': {
      const url = window.lessonConfig?.nextActivityUrl || './path.html'; // back to the path, which turns to the next stage
      window.dispatchEvent(new CustomEvent('activityContinue', { detail: { activity: 'meet-meera' } }));
      if (url) window.location.href = url;
      else ui.complete({ hasNext: false, ended: true });
      break;
    }
    default:
  }
}

// ---------- pause when the page is hidden ----------
function setPaused(on) {
  if (paused === on) return;
  paused = on;
  player.setFrozen(on);
  review.setPaused(on);
  ui.paused(on);
  if (!on) {
    last = performance.now();
    if (isPlay(session)) player.ambience(AMBIENCE);
  }
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden || QUIET.includes(session.phase)) return;
  const ctl = stopCtl;
  if (ctl && ctl.mode === 'rec') finishStop('done'); // end the recording, keep what was said
  else if (ctl && ctl.mode === 'starting') {
    ctl.cancelled = true;
    recorder.cancel();
    setStopMode('idle', COPY.tapMic);
  }
  setPaused(true); // carries on only when the learner taps Continue
});
window.addEventListener('pagehide', () => {
  recorder.cancel();
  recorder.clear();
});

// ---------- the one frame loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(250, Math.max(0, now - last));
  last = now;
  if (!paused) {
    if (!QUIET.includes(session.phase)) {
      elapsed += dt;
      const left = budgetMs - elapsed;
      if (left <= 0) dispatch({ type: 'TIME_LIMIT' });
      else if (left <= 60000 && !warned) {
        warned = true;
        ui.timeWarn('1 minute left');
        ui.announce('One minute left.');
      }
    }
    player.update(dt * speed);
    review.update(dt * speed);
    tickStop(now);
  }
  requestAnimationFrame(frame);
}

// ---------- go ----------
ui.setPhase(session.phase);
ui.setStatus(STATUS[session.phase]);
player.showOpening();
ui.intro({ micPossible: recorder.supported() });
requestAnimationFrame(frame);

// For the host page and for tests. Read-only; holds no audio.
window.meetMeera = {
  jump: devJump, // dev menu
  screen: devScreen,
  getState: () => ({
    phase: session.phase,
    run: session.run,
    sceneId: session.sceneId,
    activeStop: session.activeStop,
    visitedStops: [...session.visitedStops],
    recordingStatus: session.recordingStatus,
    permission: session.permission,
    attempts: { ...session.attempts },
    clips: recorder.count(),
    micActive: recorder.micActive(),
    elapsedMs: Math.round(elapsed),
    muted: session.muted,
    paused,
    subtitle: lastSub ? lastSub.text : null,
    media: player.mode(),
  }),
};

// The controller. It owns the session, sends events to the state machine and
// tells the scene player, recorder, review player and UI what to do when the
// session changes. Progress is never driven by loose timers: there is one
// frame loop, and every step forward is an event the state machine accepted.
//
// The header (shared lesson kit, shared/lesson/lesson.js) holds the stage
// timer, Pause, Listen and Hint. There is no Continue button inside the stage:
// a screen moves on by itself once its scene, its playback or the time to read
// its feedback is over (lesson.after, which holds while paused).

import { TIMING, RECORD, STOPS, STOP_ORDER, COPY, SOUNDS, CHECKS, SCENES, LINES, checkFeedback, lineFallbackMs } from './content.js';
import { PHASE, initialSession, transition, sceneById, pendingStop, lineSuppressed, isPlay, isStop, checkKey, checkResolved } from './state-machine.js';
import { createScenePlayer } from './scene-player.js';
import { createRecorder } from './recorder.js';
import { createReviewPlayer } from './review-player.js';
import { createUI } from './ui.js';
import { findAsset, AUDIO_EXT } from './assets.js';
import { markDone } from './stages.js';
import { readTime } from '../../shared/lesson/lesson.js';

// Development switches (not shown to learners): ?speed=6 plays scenes faster,
// ?limit=20 sets the stage timer in seconds, ?read=300 shortens how long a
// screen waits before moving on by itself (ms), ?fakeMic=1 swaps in a silent
// test recorder.
const params = new URLSearchParams(window.location.search);
const num = (key, fallback) => (Number(params.get(key)) > 0 ? Number(params.get(key)) : fallback);
const speed = Math.min(20, Math.max(1, Number(params.get('speed')) || 1));
const limitS = num('limit', TIMING.stageLimitS);
const readMs = (text) => num('read', readTime(text));
const BACK = window.lessonConfig?.backUrl || './path.html';
const AMBIENCE = 0.12;
const SAY_MS = RECORD.primaryMs + RECORD.extraMs; // the speaking window at a stop

// One progress dot per part: guided run, independent run ("Now you are Ananya"
// opens it), listening back, question 1, question 2.
const PART = { GUIDED_PLAY: 0, GUIDED_STOP: 0, GUIDED_END: 1, INDEPENDENT_PLAY: 1, INDEPENDENT_STOP: 1, REVIEW: 2, CHECK_1: 3, CHECK_2: 4 };
const PARTS = 5;

const recorder = createRecorder({ fake: params.get('fakeMic') === '1' });
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

let session = initialSession();
let halted = false; // paused, or the "Time is up" pop-up is open
let busy = false; // waiting for the permission prompt
let stopCtl = null; // the learner stop in progress
let completeSent = false;
let lastLine = null; // the last line spoken in this run: what Listen plays again
let sceneLine = null; // the line being spoken right now, if any
let replay = null; // Listen playing a line again
let cue = null; // the completion sound, if one was supplied
let reviewNow = { playing: false, activeStop: null, activeType: null, sub: null };

const ui = createUI(document.getElementById('app'), {
  onAction,
  backUrl: BACK,
  timeLimit: limitS,
  lessonHooks: {
    onPause,
    onResume,
    onListen: listen,
    onHint: hint,
    onTimeUp: restartStage,
    onRestart: restartStage,
  },
});
const lesson = ui.lesson;

const player = createScenePlayer({
  root: ui.sceneRoot,
  reducedMotion: () => reduced.matches,
  onHold: (scene) => scene.id === session.sceneId && dispatch({ type: 'STOP_REACHED', stop: pendingStop(session, scene) }),
  onEnd: (scene) => dispatch({ type: 'SCENE_END', sceneId: scene.id }),
  onLine: (line) => {
    sceneLine = line;
    if (line) {
      const first = !lastLine;
      lastLine = line;
      if (first) syncHeader(); // Listen has something to play now
    }
    if (!replay) ui.subtitle(isPlay(session) ? line : null);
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
  onDone() {
    // the questions come by themselves once the playback is over
    if (session.phase !== PHASE.REVIEW) return;
    lesson.after(num('read', TIMING.afterReviewMs), () => session.phase === PHASE.REVIEW && dispatch({ type: 'CONTINUE' }));
  },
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

function react(prev, next, ev) {
  ui.setPhase(next.phase);
  if (ev.type === 'PERMISSION' || ev.type === 'RECORD_STATUS' || ev.type === 'MUTE') return syncHeader();
  if (ev.type === 'ANSWER') return answered();

  if (prev.phase !== next.phase) {
    lesson.cancelWaits(); // a screen's wait to move on never carries over
    stopReplay();
    lesson.clearFeedback();
  }
  if (isStop(prev) && !isStop(next)) {
    stopCtl = null;
    ui.hideStop();
  }
  if (prev.phase === PHASE.REVIEW && next.phase !== PHASE.REVIEW) review.stop();
  if (checkKey(prev) && !checkKey(next)) ui.hideCheck();
  // the timer starts with the story, after the title screen, and stops at the end card
  if (next.phase !== PHASE.INTRO && next.phase !== PHASE.COMPLETE && !devJumping && !halted) lesson.timer.start();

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
    case PHASE.GUIDED_END: {
      player.showEndFrame();
      ui.subtitle(null);
      ui.guidedEnd();
      const text = `${COPY.guidedEndTitle}. ${COPY.guidedEndBody}`;
      ui.announce(text);
      // no Start button: the second round begins once the card has been read
      lesson.after(readMs(text), () => session.phase === PHASE.GUIDED_END && dispatch({ type: 'CONTINUE' }));
      break;
    }
    case PHASE.REVIEW:
      player.showEndFrame();
      player.ambience(0);
      ui.subtitle(null);
      renderReview();
      ui.announce(`${COPY.reviewTitle}. ${COPY.reviewBody}`);
      review.play(); // plays by itself; onDone moves on
      break;
    case PHASE.CHECK_1:
    case PHASE.CHECK_2:
      renderCheck();
      ui.announce(CHECKS[checkKey(next)].question);
      break;
    case PHASE.COMPLETE:
      finish();
      break;
    default:
  }
  syncHeader();
}

/** The header follows the session: dots, instruction, Hint, Listen. */
function syncHeader() {
  const p = session.phase;
  const key = checkKey(session);
  lesson.setStep(PART[p] ?? -1, p === PHASE.COMPLETE ? PARTS : (PART[p] ?? 0));
  let text = null;
  if (isStop(session)) text = stopPrompt();
  else if (key) text = CHECKS[key].question;
  lesson.instruction(text);
  ui.keepInstruction(isPlay(session) || isStop(session) || p === PHASE.GUIDED_END);
  lesson.showHint(!!key && session.checks[key].status === 'hint');
  lesson.setListen(canListen());
}

function stopPrompt() {
  const def = STOPS[session.activeStop];
  return session.run === 'guided' ? def.guidedPrompt : def.independentPrompt;
}

function resetEverything() {
  stopCtl = null;
  recorder.cancel();
  recorder.clear(); // recordings never outlive a run
  review.stop();
  stopReplay();
  stopCue();
  player.stop();
  player.showOpening();
  ui.hideStop();
  ui.hideCheck();
  ui.subtitle(null);
  lesson.cancelWaits();
  lesson.clearFeedback();
  lesson.showHint(false);
  lesson.timer.reset();
  busy = false;
  lastLine = null;
  sceneLine = null;
}

function loadScene() {
  const scene = sceneById(session.sceneId);
  const stop = pendingStop(session, scene);
  if (scene.id === SCENES[0].id) lastLine = null; // a new run: nothing has been said yet
  sceneLine = null;
  ui.subtitle(null);
  player.load(scene, {
    suppressLine: lineSuppressed(session, scene),
    holdAt: stop ? (scene.holdAt ?? scene.ms) : null,
  });
}

// ---------- a learner stop ----------
const autoRecord = () => session.permission === 'granted' && session.micOptIn;
const noMic = () => !recorder.supported() || session.permission === 'denied' || session.permission === 'unsupported';

function setStopMode(mode, text) {
  if (!stopCtl) return;
  stopCtl.mode = mode;
  ui.setStopMode(mode, text);
  syncHeader();
}

function beginStop() {
  const stop = session.activeStop;
  const guided = session.run === 'guided';
  const promptText = stopPrompt();
  ui.subtitle(null);
  ui.showStop({ hints: guided ? STOPS[stop].hints : [] });
  ui.placeBubble(player.headOf('ananya'));
  player.ambience(0); // no background sound while the microphone is open
  stopCtl = { stop, key: `${session.run}:${stop}`, mode: 'idle', el: 0, attempt: 0, finishing: false };

  if (noMic()) {
    setStopMode('off', COPY.noMic);
    ui.announce(`${promptText} ${COPY.noMic}`);
  } else if (autoRecord()) {
    ui.announce(promptText);
    startRecording();
  } else {
    setStopMode('idle', COPY.tapMic);
    ui.announce(`${promptText} ${COPY.tapMic}`);
  }
}

async function startRecording() {
  const ctl = stopCtl;
  if (!ctl || ctl.mode === 'rec' || ctl.mode === 'starting' || ctl.finishing || halted || lesson.isPaused()) return;
  const attempt = ++ctl.attempt;
  setStopMode('starting', 'Opening the microphone…');
  const ok = await recorder.start();
  if (stopCtl !== ctl || ctl.attempt !== attempt) {
    if (ok) recorder.cancel(); // the stop is over, or it was paused: do not leave the microphone open
    return;
  }
  if (!ok) {
    dispatch({ type: 'PERMISSION', permission: 'denied', micOptIn: false });
    setStopMode('off', COPY.noMic);
    return;
  }
  dispatch({ type: 'PERMISSION', permission: 'granted', micOptIn: true });
  dispatch({ type: 'RECORD_STATUS', status: 'recording' });
  ctl.el = 0;
  setStopMode('rec', 'Recording');
  ui.announce('Recording started.');
}

/** Pause, or Listen at a stop: a recording in progress is thrown away and the microphone closed. */
function dropRecording() {
  const ctl = stopCtl;
  if (!ctl || (ctl.mode !== 'rec' && ctl.mode !== 'starting')) return false;
  ctl.attempt++;
  recorder.cancel();
  dispatch({ type: 'RECORD_STATUS', status: 'idle' });
  setStopMode('idle', COPY.tapMic);
  return true;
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
  // no Continue: the story carries on by itself
  dispatch({ type: kind === 'done' ? 'RECORD_DONE' : 'SKIP', stop: ctl.stop, hasClip });
}

/** The speaking window: a recording stops at eight seconds, and so does a stop with no recording. */
function tickStop(dt) {
  const ctl = stopCtl;
  if (!ctl || ctl.finishing || replay || !['rec', 'off', 'idle'].includes(ctl.mode)) return;
  ctl.el += dt;
  const el = ctl.el;
  const rec = ctl.mode === 'rec';
  const status = rec ? 'Recording' : ctl.mode === 'off' ? COPY.noMic : COPY.tapMic;
  if (el >= SAY_MS) {
    ui.setRing(1, 1, status);
    finishStop('done');
    return;
  }
  if (el < RECORD.primaryMs) {
    ui.setRing(el / RECORD.primaryMs, 0, rec ? `Recording · ${Math.ceil((RECORD.primaryMs - el) / 1000)}` : status);
  } else {
    const left = Math.ceil((SAY_MS - el) / 1000);
    ui.setRing(1, (el - RECORD.primaryMs) / RECORD.extraMs, rec ? `Still recording · ${left} more second${left === 1 ? '' : 's'}` : status);
  }
}

// ---------- review, checks, finish ----------
function renderReview() {
  ui.review({ ...reviewNow, recorded: STOP_ORDER.filter((s) => recorder.has(`independent:${s}`)) });
}

function renderCheck() {
  const key = checkKey(session);
  ui.check(key, session.checks[key]);
}

/** An answer was taken: feedback in the bar; once settled, the next screen comes by itself. */
function answered() {
  const key = checkKey(session);
  const c = session.checks[key];
  renderCheck();
  const fb = checkFeedback(key, c);
  if (fb) lesson.feedback(fb.kind, fb.text); // the bar is a live region: it is read out
  if (checkResolved(c)) {
    const phase = session.phase;
    lesson.after(readMs(fb.text), () => session.phase === phase && dispatch({ type: 'CONTINUE' }));
  }
  syncHeader();
}

function finish() {
  lesson.timer.stop();
  player.showEndFrame();
  ui.subtitle(null);
  ui.complete({ hasNext: true, ended: false });
  ui.announce(`${COPY.completeTitle}. ${COPY.completeBody}`);
  const url = findAsset(SOUNDS.complete, AUDIO_EXT);
  if (url) {
    cue = new Audio(url);
    cue.play().catch(() => {});
  }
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
function stopCue() {
  if (cue) cue.pause();
  cue = null;
}

// ---------- header buttons ----------
function questionClip(key) {
  return findAsset(CHECKS[key].audio, AUDIO_EXT);
}
function canListen() {
  if (replay) return true; // a second tap stops it
  const key = checkKey(session);
  if (key) return !!questionClip(key);
  if (isPlay(session)) return !!lastLine;
  if (isStop(session)) return !!lastLine && !!stopCtl && !['starting', 'saving'].includes(stopCtl.mode) && !stopCtl.finishing;
  return false;
}
/** Listen: the last line said in the scene, or the question, again. */
function listen() {
  if (replay) {
    endReplay();
    return;
  }
  if (!canListen()) return;
  const key = checkKey(session);
  if (key) return playAgain({ url: questionClip(key), ms: readTime(CHECKS[key].question) });
  playAgain({ line: lastLine, url: findAsset(lastLine.audio, AUDIO_EXT), ms: lineFallbackMs(lastLine) });
}
/** Plays one clip again. The story holds still meanwhile; at a stop a recording is dropped and starts again afterwards. With no clip (or none allowed to play) a line stays as a subtitle for as long as it takes to read. */
function playAgain({ line = null, url, ms }) {
  stopReplay();
  const r = { audio: null, cancel: null, waited: false };
  replay = r;
  if (isPlay(session)) player.setFrozen(true);
  dropRecording();
  if (stopCtl) ui.setRing(0, 0, COPY.listening);
  if (line) ui.subtitle(line);
  lesson.setListening(true);
  const done = () => replay === r && endReplay();
  const wait = () => {
    if (replay !== r || r.waited) return;
    r.waited = true;
    r.cancel = lesson.after(ms, done);
  };
  if (url) {
    r.audio = new Audio(url);
    r.audio.onended = done;
    r.audio.onerror = wait;
    r.audio.play().catch(wait);
  } else wait();
  syncHeader();
}
/** Stops a replay and puts back what it covered; nothing else moves (used on Pause and on a change of screen). */
function stopReplay() {
  const r = replay;
  if (!r) return;
  replay = null;
  if (r.audio) {
    r.audio.onended = r.audio.onerror = null;
    r.audio.pause();
  }
  if (r.cancel) r.cancel();
  lesson.setListening(false);
  ui.subtitle(isPlay(session) ? sceneLine : null);
}
/** The replay is over: the story carries on, or the stop gives the full time to speak again. */
function endReplay() {
  stopReplay();
  if (isPlay(session) && !halted) player.setFrozen(false);
  if (stopCtl) {
    stopCtl.el = 0;
    ui.setRing(0, 0, stopCtl.mode === 'off' ? COPY.noMic : COPY.tapMic);
    if (stopCtl.mode === 'idle' && autoRecord()) startRecording();
  }
  syncHeader();
}

/** The Hint button (after a first wrong answer): the moment that answers the question, its line marked, and a pointer in the bar. */
function hint() {
  const key = checkKey(session);
  if (!key || session.checks[key].status !== 'hint') return;
  const h = CHECKS[key].hint;
  ui.checkHint(key);
  lesson.feedback('fix', h.text, 'Hint');
  ui.announce(`Hint: ${h.text} ${h.who}: ${LINES[h.line].text}`);
}

function onPause() {
  halted = true;
  stopReplay();
  stopCue();
  player.setFrozen(true);
  review.setPaused(true);
  dropRecording(); // a recording in progress is thrown away
  syncHeader();
}
function onResume() {
  halted = false;
  last = performance.now();
  player.setFrozen(false);
  review.setPaused(false);
  if (isPlay(session)) player.ambience(AMBIENCE);
  if (stopCtl && stopCtl.mode === 'idle' && autoRecord()) startRecording();
  syncHeader();
}
/** Time is up, or "Start again" in the pause pop-up: the whole stage starts again from the title. */
function restartStage() {
  halted = false;
  player.setFrozen(false);
  review.setPaused(false);
  const prev = session;
  session = transition(session, { type: 'REPLAY' });
  react(prev, session, { type: 'REPLAY' });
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
/** The last line the learner would have heard before this point of the run (for Listen). */
function lineBefore(s) {
  if (!isPlay(s)) return null;
  let found = null;
  for (const sc of SCENES) {
    if (sc.id === s.sceneId) break;
    if (sc.line && !lineSuppressed(s, sc)) found = LINES[sc.line];
  }
  return found;
}

function devJump(id) {
  const want = DEV_SCREENS[id];
  if (!want) return;
  if (lesson.isPaused()) lesson.resume();
  lesson.closeModal(); // also the "Time is up" pop-up
  const next = devSession(want);
  halted = false;
  player.setFrozen(false);
  review.setPaused(false);
  stopCtl = null;
  recorder.cancel();
  review.stop();
  stopReplay();
  stopCue();
  player.stop();
  ui.hideStop();
  ui.closeSheet();
  ui.hideCheck();
  ui.subtitle(null);
  lesson.cancelWaits();
  lesson.clearFeedback();
  lesson.showHint(false);
  lesson.timer.reset(); // hopping about must not use up the time
  busy = false;
  lastLine = lineBefore(next);
  sceneLine = null;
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
      if (replay) endReplay();
      startRecording();
      break;
    case 'done':
      finishStop('done');
      break;
    case 'skip':
      finishStop('skip');
      break;
    case 'answer':
      dispatch({ type: 'ANSWER', choice: value });
      break;
    case 'replay':
      dispatch({ type: 'REPLAY' });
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

// ---------- leaving ----------
// (a hidden page opens the Pause pop-up, which stops the timer and calls onPause: the lesson kit)
window.addEventListener('pagehide', () => {
  recorder.cancel();
  recorder.clear();
});

// ---------- the one frame loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(250, Math.max(0, now - last));
  last = now;
  if (!halted && !lesson.isPaused()) {
    player.update(dt * speed);
    review.update(dt * speed);
    tickStop(dt);
  }
  requestAnimationFrame(frame);
}

// ---------- go ----------
ui.setPhase(session.phase);
player.showOpening();
ui.intro({ micPossible: recorder.supported() });
syncHeader();
requestAnimationFrame(frame);

// For the host page, the dev menu and tests. Read-only; holds no audio.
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
    stopMode: stopCtl ? stopCtl.mode : null,
    subtitle: lastLine ? lastLine.text : null,
    replaying: !!replay,
    media: player.mode(),
    head: player.headOf('ananya'), // where her face is, as fractions of the picture (tests keep controls off it)
    timeLeftS: Math.round(lesson.timer.left),
    timerRunning: lesson.timer.running,
    paused: lesson.isPaused(),
    hintShown: !lesson.els.hint.hidden,
    listen: !lesson.els.listen.disabled,
  }),
};

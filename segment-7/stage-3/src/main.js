// The controller for Stage 3. It owns the session, sends events to the state
// machine, and starts audio and recording when the session changes. Time is
// read from a monotonic clock in one tick(); nothing counts ticks, so a hidden
// or throttled tab cannot stretch a limit. Every asynchronous step carries the
// attempt it belongs to, so a clip or recording that finishes after a retry or
// timeout cannot push a later call forward.

import { CALLS, NARRATION, COPY, GAP, GAP_SETTLE_MS, MIC_OPEN_LIMIT_MS, CALL_LIMIT_MS, WARN_AT_MS, NO_CLIP_MS } from './calls.js';
import { P, initialSession, transition, isTimed, isGap, isSpeaking, inCall, gapIndex } from './state-machine.js';
import { createAudio, findAsset, hasAudio } from './audio.js';
import { createGapRecorder } from './recorder.js';
import { createDeadline, createStopwatch } from './timer.js';
import { createUI } from './ui.js';
import { findAsset as findShared, IMAGE_EXT } from '../../src/assets.js';
import { markDone } from '../../src/stages.js';
import { createGuide } from '../../src/guide.js';
import { MOUTH } from './mouth-cues.js';

// Development switches (not shown to learners): ?silent=1 ignores the sound
// files, ?speed=8 shortens gaps and text-only waits, ?limit=6000 shortens the
// call time limit, ?fakeMic=1 uses a stand-in recorder (?fakeMic=silent: one
// that "hears" nothing).
const params = new URLSearchParams(window.location.search);
const silent = params.get('silent') === '1';
const speed = Math.min(20, Math.max(1, Number(params.get('speed')) || 1));
const limitMs = Number(params.get('limit')) || CALL_LIMIT_MS;
const BACK = window.lessonConfig?.backUrl || '../path.html';

const IMG = ['webp', 'png', 'jpg'];
const assetUrl = (base) => (base === 'intro' ? findShared('assets/scenes/together', IMAGE_EXT) : findAsset(base, IMG));

const audio = createAudio({ silent });
const recorder = createGapRecorder({ fake: params.get('fakeMic') || '' });
const ui = createUI(document.getElementById('app'), { onAction, backUrl: BACK, assetUrl });
const guide = createGuide({ root: document.getElementById('app'), media: audio.media, mouth: MOUTH }); // the narrator from Segment 3

let session = initialSession();
const callClock = createDeadline(limitMs); // one attempt at one call
let warned = false;
let paused = false;
let muted = false;
let captions = false;
let completeSent = false;
// The gap in progress. stage: idle -> settling -> opening -> live -> closing
const gap = { token: 0, stage: 'idle', recording: false, status: null, settle: createStopwatch(), opening: createStopwatch(), watch: createStopwatch() };
// Things on screen that are not progress.
const view = { playing: null, playPaused: false, turn: -1, turnLine: null, gapStage: 'idle', gapRecording: false };

const call = () => CALLS[session.callIndex];
const mine = () => session.attemptId;
const draw = () => ui.render(session, view);
const clipKey = (id, i) => `${call().id}:${id}:${i}`;

// ---------- events in, effects out ----------
function dispatch(ev) {
  const prev = session;
  const next = transition(prev, ev);
  if (next === prev) return false; // late, repeated or not allowed
  session = next;
  react(prev, next);
  return true;
}

/** A speaker's words are shown only if captions are on, or there is no sound to hear. */
function caption(clip, label) {
  const noSound = silent || !hasAudio(clip);
  if (captions || noSound) ui.caption({ label, text: clip.text, note: noSound && !silent ? '(no sound file: text shown instead)' : '' });
  else ui.caption(null);
}

function speak(clip, id) {
  caption(clip, call().role);
  audio.play(clip, () => dispatch({ type: 'SPEAKER_END', attemptId: id }));
}

function stopReviewAudio() {
  if (view.playing) audio.stop();
  if (view.playPaused) audio.setPaused(paused); // a paused player must not leave the next speaker silent
  view.playing = null;
  view.playPaused = false;
  view.turn = -1;
  view.turnLine = null;
}

function react(prev, next) {
  const id = next.attemptId;
  const c = CALLS[next.callIndex];
  if (prev.phase !== next.phase || prev.attemptId !== next.attemptId) {
    stopReviewAudio();
    if (!isGap(next)) endGapQuietly();
    ui.setStatus(inCall(next) ? c.title : next.phase === P.COMPLETE ? 'Done' : 'Story');
  }

  switch (next.phase) {
    case P.INTRO:
      if (next.intro === 'ready') {
        audio.stop();
        recorder.cancel();
        recorder.clear();
        callClock.disarm();
        ui.caption(null);
        ui.timeWarn(null);
      } else if (next.intro === 'playing') {
        audio.play(NARRATION, () => dispatch({ type: 'NARRATION_END', attemptId: id }));
      }
      break;
    case P.TEACH:
      audio.stop();
      audio.preload([CALLS[0].open, CALLS[0].reply, CALLS[0].close]);
      break;
    case P.SETUP:
      // a new attempt: nothing from the one before is kept
      audio.stop();
      recorder.cancel();
      recorder.clear();
      callClock.disarm();
      warned = false;
      ui.caption(null);
      ui.timeWarn(null);
      audio.preload([c.open, c.reply, c.close, ...c.models]);
      ui.announce(`${c.title}. ${c.role}. ${next.micStatus === 'unknown' ? COPY.privacy : ''} Start the call when you are ready.`);
      break;
    case P.PERMISSION:
      askMic(id);
      break;
    case P.OPENING:
      if (prev.phase === P.SETUP || prev.phase === P.PERMISSION) {
        callClock.arm(limitMs); // the 180 seconds start with the call, not with the setup screen
        warned = false;
      }
      speak(c.open, id);
      break;
    case P.REPLY:
      speak(c.reply, id);
      break;
    case P.CONFIRMATION:
      speak(c.close, id);
      break;
    case P.GAP_1:
    case P.GAP_2:
      if (prev.phase !== next.phase) {
        audio.stop(); // never record over a speaker
        ui.caption(null);
        beginGap();
        ui.announce(`Your turn. ${c.prompts[gapIndex(next)]}`);
      }
      break;
    case P.REVIEW_OWN:
      audio.stop();
      ui.caption(null);
      ui.announce(COPY.ownTitle);
      break;
    case P.REVIEW_MODEL:
      ui.announce(COPY.modelTitle);
      break;
    case P.SELF_CHECK:
      if (prev.phase !== P.SELF_CHECK) ui.announce('Tick what you did. Then go on.');
      break;
    case P.TIMEOUT:
      audio.stop();
      recorder.cancel();
      recorder.clear();
      callClock.disarm();
      ui.caption(null);
      ui.timeWarn(null);
      if (paused) setPaused(false);
      ui.announce(COPY.timeout);
      break;
    case P.COMPLETE:
      finish();
      break;
    default:
  }
  draw();
}

// ---------- microphone permission: asked once, on the first Start call ----------
async function askMic(id) {
  const answer = recorder.supported() ? await recorder.requestPermission() : 'unsupported';
  dispatch({ type: 'MIC_RESULT', granted: answer === 'granted', attemptId: id }); // ignored if the learner has gone on without it
}

// ---------- a gap: the learner's turn ----------
function beginGap() {
  gap.token++;
  gap.stage = 'settling';
  gap.recording = false;
  gap.status = null;
  gap.settle.start();
  gap.watch.stop();
  syncGapView();
}
function syncGapView() {
  view.gapStage = gap.stage;
  view.gapRecording = gap.recording;
}
/** Leaves a gap without recording a result (timeout, retry, leaving the page). */
function endGapQuietly() {
  if (gap.stage === 'idle') return;
  gap.token++;
  gap.stage = 'idle';
  gap.recording = false;
  gap.settle.stop();
  gap.opening.stop();
  gap.watch.stop();
  recorder.cancel();
  syncGapView();
}
async function openGap() {
  const my = gap.token;
  const id = mine();
  gap.stage = 'opening';
  gap.opening.start();
  syncGapView();
  const wanted = session.micStatus === 'granted' && recorder.supported();
  const ok = wanted ? await recorder.start() : false;
  if (my !== gap.token || gap.stage !== 'opening') {
    if (ok) recorder.cancel(); // given up on, or the gap is over: do not leave the microphone open
    return;
  }
  goLive(ok, wanted ? 'error' : 'unavailable');
  if (wanted && !ok) dispatch({ type: 'MIC_LOST', attemptId: id });
}
function goLive(recording, statusIfNot) {
  gap.opening.stop();
  gap.stage = 'live';
  gap.recording = recording;
  gap.status = recording ? null : statusIfNot;
  gap.watch.start(); // the 5-second ring starts when recording is ready
  syncGapView();
  ui.announce(recording ? 'Recording.' : COPY.noMic);
  draw();
  ui.setRing(0, 0, `${recording ? 'Recording' : 'Say it aloud'} · ${Math.ceil(GAP.ringMs / 1000)}`); // the countdown is there from the first moment
}
async function closeGap() {
  if (gap.stage !== 'live') return; // a second tap, or the limit arriving with a tap, does nothing
  const my = gap.token;
  const id = mine();
  const i = gapIndex(session);
  const durationMs = gap.watch.elapsed();
  gap.stage = 'closing';
  syncGapView();
  let status = gap.status;
  if (gap.recording) {
    const result = await recorder.stop();
    if (my !== gap.token) return;
    if (result) {
      recorder.save(clipKey(id, i), { blob: result.blob, durationMs, status: result.silent === true ? 'silent' : 'recorded', attemptId: id });
      status = result.silent === true ? 'silent' : 'recorded';
    } else status = 'error';
  }
  gap.stage = 'idle';
  gap.recording = false;
  gap.watch.stop();
  syncGapView();
  dispatch({ type: 'GAP_END', status, attemptId: id });
}

// ---------- review: your call, then the model ----------
function ownQueue() {
  const c = call();
  const id = mine();
  const mineAt = (i) => {
    const clip = session.gaps[i] === 'recorded' ? recorder.get(clipKey(id, i)) : null;
    if (clip) return { url: recorder.urlFor(clipKey(id, i)), capMs: clip.durationMs + 1500, label: 'You' };
    return { waitMs: NO_CLIP_MS, label: 'You', text: session.gaps[i] === 'silent' ? COPY.quiet : COPY.noClip };
  };
  return [{ clip: c.open, label: c.role }, mineAt(0), { clip: c.reply, label: c.role }, mineAt(1), { clip: c.close, label: c.role }];
}
function modelQueue() {
  const c = call();
  return [
    { clip: c.open, label: c.role },
    { clip: c.models[0], label: 'Model', show: true },
    { clip: c.reply, label: c.role },
    { clip: c.models[1], label: 'Model', show: true },
    { clip: c.close, label: c.role },
  ];
}
function togglePlayback(kind) {
  if (![P.REVIEW_OWN, P.REVIEW_MODEL, P.SELF_CHECK].includes(session.phase)) return;
  if (kind === 'model' && session.phase === P.REVIEW_OWN) return; // your call comes first
  if (view.playing === kind) {
    view.playPaused = !view.playPaused;
    audio.setPaused(view.playPaused || paused);
    return draw();
  }
  const id = mine();
  const items = kind === 'own' ? ownQueue() : modelQueue();
  audio.stop(); // the two players never sound together
  audio.setPaused(paused);
  view.playing = kind;
  view.playPaused = false;
  audio.playQueue(items, {
    onItem(i) {
      const it = items[i];
      view.turn = i;
      // model lines are always shown as text; speakers follow the captions setting
      const words = it.clip && (it.show || captions || silent || !hasAudio(it.clip)) ? it.clip.text : it.text || '';
      view.turnLine = { label: it.label, text: words };
      draw();
    },
    onDone() {
      if (mine() !== id) return;
      view.playing = null;
      view.turn = -1;
      view.turnLine = null;
      // hearing a player to the end moves the review on by itself
      if (kind === 'own' && session.phase === P.REVIEW_OWN) return void dispatch({ type: 'OWN_DONE', attemptId: id });
      if (kind === 'model' && session.phase === P.REVIEW_MODEL) return void dispatch({ type: 'MODEL_DONE', attemptId: id });
      draw();
    },
  });
  draw();
}

// ---------- dev menu: jump straight to a screen ----------
// The session for any screen is worked out by feeding the (pure) state machine
// the events a learner would cause on the way there.
let devJumping = false;
async function devJump(target) {
  const [callId, part] = target.split(':');
  const index = CALLS.findIndex((c) => c.id === callId);
  if (index < 0 && !['intro', 'teach', 'done'].includes(target)) return;
  let mic = session.micStatus;
  if (mic === 'unknown' && (target === 'done' || (part && part !== 'setup') || index > 0)) {
    mic = recorder.supported() && (await recorder.requestPermission()) === 'granted' ? 'granted' : 'unavailable';
  }
  let s = initialSession({ micStatus: mic });
  const send = (...types) => types.forEach((t) => (s = transition(s, typeof t === 'string' ? { type: t } : t)));
  const through = (...evs) => evs.forEach((e) => (e === 'SPEAK' ? send('SPEAKER_END') : send(e)));
  if (target !== 'intro') send('LISTEN', 'NARRATION_END', 'START');
  if (target !== 'intro' && target !== 'teach') {
    send('CONTINUE');
    const upTo = target === 'done' ? CALLS.length : index;
    for (let k = 0; k < upTo; k++) {
      send('START_CALL', 'SPEAKER_END', { type: 'GAP_END', status: 'unavailable' }, 'SPEAKER_END', { type: 'GAP_END', status: 'unavailable' }, 'SPEAKER_END', 'OWN_DONE', 'MODEL_DONE', 'NEXT');
    }
    const gapDone = { type: 'GAP_END', status: 'unavailable' };
    if (part === 'gap1') through('START_CALL', 'SPEAK');
    if (part === 'gap2') through('START_CALL', 'SPEAK', gapDone, 'SPEAK');
    if (part === 'review') through('START_CALL', 'SPEAK', gapDone, 'SPEAK', gapDone, 'SPEAK');
    if (part === 'check') through('START_CALL', 'SPEAK', gapDone, 'SPEAK', gapDone, 'SPEAK', 'OWN_DONE', 'MODEL_DONE');
  }

  audio.stop();
  endGapQuietly();
  recorder.clear();
  if (paused) setPaused(false);
  ui.caption(null);
  ui.timeWarn(null);
  callClock.disarm();
  session = s;
  devJumping = true;
  react({ ...initialSession(), phase: 'DEV', attemptId: -1 }, s);
  devJumping = false;
  if (isTimed(s)) {
    callClock.arm(limitMs);
    warned = false;
  }
}
function devScreen() {
  const s = session;
  if (s.phase === P.INTRO) return 'intro';
  if (s.phase === P.TEACH) return 'teach';
  if (s.phase === P.COMPLETE) return 'done';
  const part =
    s.phase === P.GAP_1 || s.phase === P.REPLY
      ? 'gap1'
      : s.phase === P.GAP_2 || s.phase === P.CONFIRMATION
        ? 'gap2'
        : s.phase === P.REVIEW_OWN || s.phase === P.REVIEW_MODEL
          ? 'review'
          : s.phase === P.SELF_CHECK
            ? 'check'
            : 'setup';
  return `${call().id}:${part}`;
}

// ---------- end of the stage ----------
function finish() {
  audio.stop();
  recorder.dispose(); // microphone, clips and object URLs are all released
  callClock.disarm();
  ui.caption(null);
  ui.timeWarn(null);
  ui.announce(`${COPY.completeTitle}. ${COPY.complete}`);
  if (devJumping) return; // looking at the last screen is not finishing the stage
  markDone('stage3'); // the learning path shows this stage as done
  if (completeSent) return;
  completeSent = true;
  // The parent is told the stage is finished. No audio or speech data is included.
  const detail = { activity: 'speak-in-the-gap', calls: CALLS.length };
  window.dispatchEvent(new CustomEvent('activityComplete', { detail }));
  try {
    window.lessonConfig?.onComplete?.(detail);
  } catch {
    /* a host error must not break the stage */
  }
}

// ---------- taps ----------
function onAction(act, value) {
  const id = mine();
  switch (act) {
    case 'listen':
      dispatch({ type: 'LISTEN' });
      break;
    case 'start':
      dispatch({ type: 'START' });
      break;
    case 'continue':
      dispatch({ type: 'CONTINUE', attemptId: id });
      break;
    case 'start-call':
      dispatch({ type: 'START_CALL', attemptId: id });
      break;
    case 'no-mic':
      dispatch({ type: 'MIC_RESULT', granted: false, attemptId: id });
      break;
    case 'gap-done':
      closeGap();
      break;
    case 'play-own':
      togglePlayback('own');
      break;
    case 'play-model':
      togglePlayback('model');
      break;
    case 'review-next':
      dispatch({ type: session.phase === P.REVIEW_OWN ? 'OWN_DONE' : 'MODEL_DONE', attemptId: id });
      break;
    case 'tick':
      dispatch({ type: 'TICK', index: Number(value), attemptId: id });
      break;
    case 'retry':
      dispatch({ type: 'RETRY', attemptId: id });
      break;
    case 'next':
      dispatch({ type: 'NEXT', attemptId: id });
      break;
    case 'restart':
      dispatch({ type: 'RESTART_CALL' });
      break;
    case 'replay':
      dispatch({ type: 'REPLAY' });
      break;
    case 'exit': {
      window.dispatchEvent(new CustomEvent('activityContinue', { detail: { activity: 'speak-in-the-gap' } }));
      window.location.href = window.lessonConfig?.nextActivityUrl || BACK;
      break;
    }
    case 'mute':
      muted = !muted;
      audio.setMuted(muted);
      ui.setMuted(muted);
      break;
    case 'cc':
      captions = !captions;
      ui.setCaptions(captions);
      if (!captions) ui.caption(null);
      else if (isSpeaking(session)) caption({ [P.OPENING]: call().open, [P.REPLY]: call().reply, [P.CONFIRMATION]: call().close }[session.phase], call().role);
      break;
    case 'resume':
      setPaused(false);
      break;
    default:
  }
}

// ---------- the page is hidden: stop sound and recording; the call clock keeps running ----------
function setPaused(on) {
  if (paused === on) return;
  paused = on;
  audio.setPaused(on || view.playPaused);
  ui.paused(on);
  if (!on && isGap(session) && gap.stage === 'idle') {
    beginGap(); // the interrupted turn starts again, with its full time
    draw();
  }
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return tick();
  const busy = isSpeaking(session) || isGap(session) || audio.isPlaying();
  if (!busy || session.phase === P.TIMEOUT) return;
  if (isGap(session)) endGapQuietly(); // never record a hidden page; what was caught of this turn is thrown away
  setPaused(true);
  draw();
});
window.addEventListener('pagehide', () => {
  audio.stop();
  recorder.dispose();
});

// ---------- the one clock ----------
let last = performance.now();
function tick() {
  const now = performance.now();
  const dt = Math.min(1000, Math.max(0, now - last));
  last = now;

  // the 180 seconds for this call: read from the deadline, so time away still counts
  if (isTimed(session)) {
    const left = callClock.remaining();
    if (left <= 0) return void dispatch({ type: 'TIMEOUT' });
    if (left <= WARN_AT_MS && !warned && limitMs > WARN_AT_MS) {
      warned = true;
      ui.timeWarn('30 seconds left for this call');
      ui.announce('30 seconds left for this call.');
    }
  }
  if (paused) return;
  audio.update(dt * speed);
  ui.setWave(isSpeaking(session) ? audio.level() : 0);

  if (!isGap(session)) return;
  if (gap.stage === 'settling' && gap.settle.elapsed() * speed >= GAP_SETTLE_MS) {
    gap.settle.stop();
    openGap();
  } else if (gap.stage === 'opening' && gap.opening.elapsed() >= MIC_OPEN_LIMIT_MS) {
    // the microphone has not opened: do not wait for it, rehearse aloud instead
    recorder.cancel();
    goLive(false, 'error');
  } else if (gap.stage === 'live') {
    if (gap.recording) recorder.sample();
    const el = gap.watch.elapsed() * speed;
    const total = GAP.ringMs + GAP.graceMs;
    if (el >= total) return void closeGap();
    const word = gap.recording ? 'Recording' : 'Say it aloud';
    if (el < GAP.ringMs) ui.setRing(el / GAP.ringMs, 0, `${word} · ${Math.ceil((GAP.ringMs - el) / 1000)}`);
    else {
      const left = Math.ceil((total - el) / 1000);
      ui.setRing(1, (el - GAP.ringMs) / GAP.graceMs, `A little more time · ${left}`);
    }
  }
}
function frame() {
  tick();
  requestAnimationFrame(frame);
}
// Frames stop in a hidden tab; this keeps the limits honest there. It only
// calls tick(), which reads the clock, so it can never count time twice.
setInterval(tick, 500);

// ---------- go ----------
ui.setStatus('Story');
draw();
requestAnimationFrame(frame);

// For the host page and for tests. Read-only; holds no audio.
window.stage3 = {
  guide: guide.state,
  jump: devJump, // dev menu
  screen: devScreen,
  getState: () => ({
    phase: session.phase,
    intro: session.intro,
    callIndex: session.callIndex,
    call: call().id,
    attemptId: session.attemptId,
    gaps: [...session.gaps],
    observedSilence: session.observedSilence,
    selfCheck: [...session.selfCheck],
    retryUsed: { ...session.retryUsed },
    completedCalls: [...session.completedCalls],
    micStatus: session.micStatus,
    micActive: recorder.micActive(),
    clips: recorder.count(),
    remainingMs: callClock.armed() ? Math.round(callClock.remaining()) : null,
    audioPlaying: audio.isPlaying(),
    playing: view.playing,
    turn: view.turn,
    gapStage: gap.stage,
    gapRecording: gap.recording,
    gapElapsedMs: Math.round(gap.watch.elapsed()),
    paused,
  }),
};

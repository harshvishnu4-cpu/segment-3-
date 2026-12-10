// The controller for Stage 3. It owns the session, sends events to the state
// machine, and starts audio and recording when the session changes. The header
// (shared lesson kit) holds the stage timer, Pause, Listen and Hint; screens
// move on by themselves when a sound ends or a wait has passed (there is no
// Next or Continue button inside the stage). Waits go through lesson.after(),
// so they hold while the lesson is paused. Every asynchronous step carries the
// attempt it belongs to, so a clip or recording that finishes after a retry,
// a restart or a jump cannot push a later screen forward.

import { CALLS, NARRATION, COPY, FEEDBACK, GAP, GAP_SETTLE_MS, MIC_OPEN_LIMIT_MS, NO_CLIP_MS, TIMING, TEACH_TEXT, selfCheckFeedback, splitLine } from './calls.js';
import { P, initialSession, transition, isGap, isSpeaking, isReview, inCall, gapIndex, allAnswered } from './state-machine.js';
import { createAudio, findAsset, hasAudio } from './audio.js';
import { createGapRecorder } from './recorder.js';
import { createStopwatch } from './timer.js';
import { createUI, hintOffered } from './ui.js';
import { readTime } from '../../../shared/lesson/lesson.js';
import { findAsset as findShared, IMAGE_EXT } from '../../src/assets.js';
import { markDone } from '../../src/stages.js';
import { createGuide } from '../../src/guide.js';
import { MOUTH } from './mouth-cues.js';

// Development switches (not shown to learners): ?silent=1 ignores the sound
// files; ?speed=8 shortens the gaps and the soundless lines; ?limit=20 sets the
// stage timer in seconds; ?read=300 shortens how long a screen or feedback line
// stays before moving on (ms); ?fakeMic=1 uses a stand-in recorder
// (?fakeMic=silent: one that "hears" nothing).
const params = new URLSearchParams(window.location.search);
const num = (key, fallback) => (Number(params.get(key)) > 0 ? Number(params.get(key)) : fallback);
const silent = params.get('silent') === '1';
const speed = Math.min(20, Math.max(1, Number(params.get('speed')) || 1));
const limitS = num('limit', TIMING.stageLimitS);
const readMs = (text) => num('read', readTime(text));
const BACK = window.lessonConfig?.backUrl || '../path.html';

const IMG = ['webp', 'png', 'jpg'];
const assetUrl = (base) => (base === 'intro' ? findShared('assets/scenes/together', IMAGE_EXT) : findAsset(base, IMG));

const audio = createAudio({ silent });
const recorder = createGapRecorder({ fake: params.get('fakeMic') || '' });
const ui = createUI(document.getElementById('app'), {
  onAction,
  backUrl: BACK,
  assetUrl,
  timeLimit: limitS,
  lessonHooks: {
    onPause: hold,
    onResume: carryOn,
    onListen: listen,
    onHint: hint,
    onTimeUp: restartStage,
    onRestart: restartStage,
  },
});
const lesson = ui.lesson;
const guide = createGuide({ root: document.getElementById('app'), media: audio.media, mouth: MOUTH }); // the narrator from Segment 3

let session = initialSession();
let held = false; // paused, or the "Time is up" pop-up is open
let captions = false;
let completeSent = false;
let devJumping = false;
// The gap in progress. stage: idle -> settling -> opening -> live -> closing
const gap = { token: 0, stage: 'idle', recording: false, status: null, settle: createStopwatch(), opening: createStopwatch(), watch: createStopwatch() };
// Things on screen that are not progress.
const view = { playing: null, playPaused: false, turn: -1, turnLine: null, gapStage: 'idle', gapRecording: false };
// The one pending "move on" of each kind, so a replay or a changed answer can call it off.
let narrationWait = null;
let reviewWait = null;
let checkWait = null;

const call = () => CALLS[session.callIndex];
const mine = () => session.attemptId;
const draw = () => ui.render(session, { ...view, sounding: audio.isPlaying() && !audio.isPaused() });
const clipKey = (id, i) => `${call().id}:${id}:${i}`;
const cancel = (fn) => (fn ? fn() : undefined);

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
const lineOf = (s) => ({ [P.OPENING]: CALLS[s.callIndex].open, [P.REPLY]: CALLS[s.callIndex].reply, [P.CONFIRMATION]: CALLS[s.callIndex].close })[s.phase];

/** The other person's line; the call moves on when it ends (or, without sound, once it could be read). */
function speak(clip, id) {
  caption(clip, call().role);
  audio.play(clip, () => dispatch({ type: 'SPEAKER_END', attemptId: id }));
}

/** The title card's narration; the teaching card comes by itself a moment after it ends. */
function playNarration() {
  const id = mine();
  narrationWait = cancel(narrationWait);
  audio.play(NARRATION, () => {
    narrationWait = lesson.after(TIMING.afterNarrationMs, () => dispatch({ type: 'NARRATION_END', attemptId: id }));
  });
  draw();
}

function stopReviewAudio() {
  if (view.playing) audio.stop();
  view.playing = null;
  view.playPaused = false;
  view.turn = -1;
  view.turnLine = null;
}

function react(prev, next) {
  const id = next.attemptId;
  const c = CALLS[next.callIndex];
  const moved = prev.phase !== next.phase || prev.attemptId !== next.attemptId;
  if (moved) {
    lesson.cancelWaits(); // a screen's wait to move on never carries over
    narrationWait = reviewWait = checkWait = null;
    lesson.clearFeedback();
    stopReviewAudio();
    if (!isGap(next)) endGapQuietly();
  }
  if (inCall(next) && !devJumping) lesson.timer.start(); // the timer starts with the first call, after the title and the teaching card

  switch (next.phase) {
    case P.INTRO:
      if (moved) {
        audio.stop();
        recorder.cancel();
        recorder.clear();
        ui.caption(null);
      }
      if (next.intro === 'playing' && (moved || prev.intro !== 'playing')) playNarration(); // the Start tap
      break;
    case P.TEACH:
      if (moved) {
        audio.preload([CALLS[0].open, CALLS[0].reply, CALLS[0].close]);
        ui.announce(TEACH_TEXT);
        lesson.after(readMs(TEACH_TEXT), () => dispatch({ type: 'CONTINUE', attemptId: id }));
      }
      break;
    case P.SETUP: {
      if (!moved) break;
      // a new attempt: nothing from the one before is kept
      audio.stop();
      recorder.cancel();
      recorder.clear();
      ui.caption(null);
      audio.preload([c.open, c.reply, c.close, ...c.models]);
      const note = next.micStatus === 'unknown' ? COPY.privacy : next.micStatus === 'granted' ? COPY.micReady : COPY.micNone;
      let words = `${c.title}. ${c.role}. ${note}`;
      if (next.hintGaps.some(Boolean)) {
        lesson.feedback('info', COPY.hintReady);
        words += ` ${COPY.hintReady}`;
      }
      ui.announce(`${words} ${COPY.starting}.`);
      // the call starts by itself once the screen has been read
      lesson.after(readMs(words), () => dispatch({ type: 'START_CALL', attemptId: id }));
      break;
    }
    case P.PERMISSION:
      if (!moved) break;
      ui.announce(COPY.askingMic);
      askMic(id);
      break;
    case P.OPENING:
    case P.REPLY:
    case P.CONFIRMATION:
      if (!moved || held) break; // when paused, carryOn() plays it once the pause ends
      speak(lineOf(next), id);
      break;
    case P.GAP_1:
    case P.GAP_2:
      if (prev.phase !== next.phase) {
        audio.stop(); // never record over a speaker
        ui.caption(null);
        if (!held) beginGap();
        ui.announce(`Your turn. ${c.prompts[gapIndex(next)]}${hintOffered(next) ? ' Hint is in the top bar.' : ''}`);
      }
      break;
    case P.REVIEW_OWN:
    case P.REVIEW_MODEL:
      if (moved) {
        audio.stop();
        ui.caption(null);
        const kind = next.phase === P.REVIEW_OWN ? 'own' : 'model';
        ui.announce(next.phase === P.REVIEW_OWN ? `${COPY.ownTitle}. It plays now.` : `${COPY.modelTitle}. It plays now.`);
        reviewWait = lesson.after(TIMING.reviewGapMs, () => {
          if (!view.playing) playCall(kind);
        });
      }
      break;
    case P.SELF_CHECK:
      if (moved) {
        ui.announce(COPY.checkAsk);
        if (next.observedSilence) {
          const { title, text } = splitLine(FEEDBACK.silence);
          lesson.feedback('info', text, title); // supportive, not right or wrong
        }
      } else if (prev.selfCheck !== next.selfCheck) armCheck();
      break;
    case P.COMPLETE:
      lesson.timer.stop();
      finish();
      break;
    default:
  }
  draw();
}

// ---------- microphone permission: asked once, when the first call starts ----------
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
/** Leaves a gap without recording a result (pause, restart, leaving the page). What was caught is thrown away. */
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

// ---------- review: your call, then the model; each plays by itself ----------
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
/** Plays one of the two calls from the beginning. */
function playCall(kind) {
  const id = mine();
  const items = kind === 'own' ? ownQueue() : modelQueue();
  reviewWait = cancel(reviewWait);
  checkWait = cancel(checkWait); // the self-check waits for a player to finish
  audio.stop(); // the two players never sound together
  audio.setPaused(held);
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
      if (kind === 'own' && session.phase === P.REVIEW_OWN) reviewWait = lesson.after(TIMING.reviewGapMs, () => dispatch({ type: 'OWN_DONE', attemptId: id }));
      else if (kind === 'model' && session.phase === P.REVIEW_MODEL) reviewWait = lesson.after(TIMING.reviewGapMs, () => dispatch({ type: 'MODEL_DONE', attemptId: id }));
      else if (session.phase === P.SELF_CHECK) armCheck();
      draw();
    },
  });
  draw();
}
/** The player buttons. In the review only the player whose turn it is can be used (play and pause); on the self-check either plays again, and a second tap stops it. */
function tapPlayer(kind) {
  if (isReview(session)) {
    if ((kind === 'own') !== (session.phase === P.REVIEW_OWN)) return;
    if (view.playing === kind) {
      view.playPaused = !view.playPaused;
      audio.setPaused(view.playPaused || held);
      return draw();
    }
    return playCall(kind);
  }
  if (session.phase !== P.SELF_CHECK) return;
  if (view.playing === kind) {
    stopReviewAudio();
    armCheck();
    return draw();
  }
  playCall(kind);
}

// ---------- self-check: once every line has an answer, the feedback is read and the stage goes on ----------
function armCheck() {
  checkWait = cancel(checkWait);
  if (session.phase !== P.SELF_CHECK || !allAnswered(session)) return;
  const fb = selfCheckFeedback(session.selfCheck);
  lesson.feedback(fb.kind, fb.text, fb.title);
  ui.announce(`${fb.title} ${fb.text}`.trim());
  if (view.playing) return; // a call being heard again is let finish first
  const id = mine();
  checkWait = lesson.after(readMs(`${fb.title} ${fb.text}`), () => dispatch({ type: 'NEXT', attemptId: id }));
}

// ---------- header buttons ----------
function listen() {
  const s = session;
  if (s.phase === P.INTRO && s.intro === 'playing') return playNarration();
  if (isSpeaking(s)) {
    audio.setPaused(false);
    return speak(lineOf(s), s.attemptId); // from the start; the call goes on when it ends
  }
  if (s.phase === P.REVIEW_OWN) return playCall('own');
  if (s.phase === P.REVIEW_MODEL) return playCall('model');
}
/** Hint (only in a turn missed on the try before): the microphone glows and the model line is put in the bar. */
function hint() {
  if (!hintOffered(session)) return;
  const model = call().models[gapIndex(session)].text;
  ui.pointAtMic();
  lesson.feedback('fix', COPY.hintSay(model), 'Hint');
  ui.announce(`Hint. ${COPY.hintSay(model)}`);
}
/** Pause (or "Time is up"): all sound stops, and a turn being recorded is thrown away. */
function hold() {
  held = true;
  audio.setPaused(true);
  endGapQuietly();
  draw();
}
/** Resume: a line is heard again from its start, and an interrupted turn starts again with its full time. */
function carryOn() {
  held = false;
  const s = session;
  if ((s.phase === P.INTRO && s.intro === 'playing' && !narrationWait) || isSpeaking(s)) {
    audio.stop();
    audio.setPaused(false);
    if (isSpeaking(s)) speak(lineOf(s), s.attemptId);
    else playNarration();
  } else if (isGap(s)) {
    audio.setPaused(false);
    beginGap();
  } else audio.setPaused(view.playPaused);
  draw();
}
/** Time is up, or "Start again" in the pause pop-up: the whole stage starts again from the title. */
function restartStage() {
  held = false;
  audio.stop();
  audio.setPaused(false);
  endGapQuietly();
  stopReviewAudio();
  recorder.clear(); // nothing from the run before is kept (the stage keeps no other progress)
  const prev = session;
  session = transition(prev, { type: 'RESTART' });
  react(prev, session);
  dispatch({ type: 'LISTEN' }); // "Start again" was a tap, so the narration can start by itself
}

// ---------- dev menu: jump straight to a screen ----------
// The session for any screen is worked out by feeding the (pure) state machine
// the events a learner would cause on the way there.
async function devJump(target) {
  const [callId, part] = target.split(':');
  const index = CALLS.findIndex((c) => c.id === callId);
  if (index < 0 && !['intro', 'teach', 'done'].includes(target)) return;
  let mic = session.micStatus;
  if (mic === 'unknown' && (target === 'done' || (part && part !== 'setup') || index > 0)) {
    mic = recorder.supported() && (await recorder.requestPermission()) === 'granted' ? 'granted' : 'unavailable';
  }
  let s = initialSession({ micStatus: mic, attemptId: session.attemptId + 1 });
  const send = (...evs) => evs.forEach((e) => (s = transition(s, typeof e === 'string' ? { type: e } : e)));
  const gapDone = { type: 'GAP_END', status: 'unavailable' };
  if (target !== 'intro') send('LISTEN', 'NARRATION_END');
  if (target !== 'intro' && target !== 'teach') {
    send('CONTINUE');
    const upTo = target === 'done' ? CALLS.length : index;
    for (let k = 0; k < upTo; k++) send('START_CALL', 'SPEAKER_END', gapDone, 'SPEAKER_END', gapDone, 'SPEAKER_END', 'OWN_DONE', 'MODEL_DONE', 'NEXT');
    if (part === 'gap1') send('START_CALL', 'SPEAKER_END');
    if (part === 'gap2') send('START_CALL', 'SPEAKER_END', gapDone, 'SPEAKER_END');
    if (part === 'review') send('START_CALL', 'SPEAKER_END', gapDone, 'SPEAKER_END', gapDone, 'SPEAKER_END');
    if (part === 'check') send('START_CALL', 'SPEAKER_END', gapDone, 'SPEAKER_END', gapDone, 'SPEAKER_END', 'OWN_DONE', 'MODEL_DONE');
  }

  audio.stop();
  audio.setPaused(held);
  endGapQuietly();
  stopReviewAudio();
  recorder.clear();
  ui.caption(null);
  const prev = session;
  session = s;
  devJumping = true;
  react({ ...prev, phase: 'DEV', attemptId: -1 }, s);
  devJumping = false;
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
        : isReview(s)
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
  ui.caption(null);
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
    case 'start':
      dispatch({ type: 'LISTEN' });
      break;
    case 'no-mic':
      dispatch({ type: 'MIC_RESULT', granted: false, attemptId: id });
      break;
    case 'gap-done':
      closeGap();
      break;
    case 'play-own':
      tapPlayer('own');
      break;
    case 'play-model':
      tapPlayer('model');
      break;
    case 'answer': {
      const [i, v] = String(value).split(':');
      dispatch({ type: 'ANSWER', index: Number(i), value: v === 'yes', attemptId: id });
      break;
    }
    case 'retry':
      dispatch({ type: 'RETRY', attemptId: id });
      break;
    case 'replay':
      lesson.timer.reset();
      if (dispatch({ type: 'REPLAY' })) dispatch({ type: 'LISTEN' }); // Play again was a tap: the narration starts by itself
      break;
    case 'exit':
      window.dispatchEvent(new CustomEvent('activityContinue', { detail: { activity: 'speak-in-the-gap' } }));
      window.location.href = window.lessonConfig?.nextActivityUrl || BACK;
      break;
    case 'cc':
      captions = !captions;
      ui.setCaptions(captions);
      if (!captions) ui.caption(null);
      if (isSpeaking(session)) caption(lineOf(session), call().role);
      break;
    default:
  }
}

// (a hidden page opens the Pause pop-up, which stops sound and recording: the lesson kit and hold())
window.addEventListener('pagehide', () => {
  audio.stop();
  recorder.dispose();
});

// ---------- the one frame loop ----------
let last = performance.now();
let raf = 0;
function frame(now) {
  const dt = Math.min(250, Math.max(0, now - last)); // a long gap (hidden tab) is not counted
  last = now;
  if (!document.hidden && !held && !lesson.isPaused()) {
    audio.update(dt * speed);
    ui.setWave(isSpeaking(session) ? audio.level() : 0);
    gapTick();
  }
  raf = requestAnimationFrame(frame);
}
function gapTick() {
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

// ---------- go ----------
draw();
raf = requestAnimationFrame(frame);

// For the host page, the dev menu and tests. Read-only; holds no audio.
window.stage3 = {
  guide: guide.state,
  jump: devJump, // dev menu
  screen: devScreen,
  /** Releases the frame loop, sound, microphone and listeners (for a host that swaps the stage out without leaving the page). */
  unmount() {
    cancelAnimationFrame(raf);
    guide.destroy();
    audio.stop();
    endGapQuietly();
    recorder.dispose();
    lesson.destroy();
  },
  getState: () => ({
    phase: session.phase,
    intro: session.intro,
    callIndex: session.callIndex,
    call: call().id,
    attemptId: session.attemptId,
    gaps: [...session.gaps],
    observedSilence: session.observedSilence,
    selfCheck: [...session.selfCheck],
    hintGaps: [...session.hintGaps],
    retryUsed: { ...session.retryUsed },
    completedCalls: [...session.completedCalls],
    micStatus: session.micStatus,
    micActive: recorder.micActive(),
    clips: recorder.count(),
    audioPlaying: audio.isPlaying() && !audio.isPaused(),
    playing: view.playing,
    turn: view.turn,
    gapStage: gap.stage,
    gapRecording: gap.recording,
    gapElapsedMs: Math.round(gap.watch.elapsed()),
    captions,
    timeLeftS: Math.round(lesson.timer.left),
    timerRunning: lesson.timer.running,
    paused: lesson.isPaused(),
    hintShown: !lesson.els.hint.hidden,
  }),
};

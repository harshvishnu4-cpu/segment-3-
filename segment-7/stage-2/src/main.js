// The controller for Stage 2. It owns the session, sends events to the state
// machine, and starts audio, recording and drawing when the session changes.
// The header (shared lesson kit) holds the stage timer, Pause, Listen and Hint.
// Screens move on by themselves: when a line has been heard, or, without sound,
// once its words have had time to be read. There is no Continue or Next button
// inside the stage; the learner's own choices (Start, the microphone, Skip,
// Done, the numbers, the slow speaker) are the only buttons.
// Every asynchronous step carries the attempt it belongs to, so a clip or
// recording that finishes after a restart cannot push a later place forward.

import { SCENES, NARRATION, TEACH, SHARED, TIMING, RECORD_CAP_MS } from './scenes.js';
import { P, initialSession, transition, canReplaySlow, inScene } from './state-machine.js';
import { createAudioManager, hasAudio } from './audio-manager.js';
import { createRenderer } from './scene-renderer.js';
import { createUI, feedbackFor } from './ui.js';
import { readTime } from '../../../shared/lesson/lesson.js';
import { createRecorder } from '../../src/recorder.js';
import { markDone } from '../../src/stages.js';
import { createGuide } from '../../src/guide.js';
import { MOUTH } from './mouth-cues.js';

// Development switches (not shown to learners): ?silent=1 ignores the sound
// files; ?speed=8 shortens every wait that is not a sound; ?read=300 sets how
// long words stay without sound (ms); ?limit=20 sets the stage timer (seconds);
// ?fakeMic=1 uses a silent stand-in recorder.
const params = new URLSearchParams(window.location.search);
const num = (key, fallback) => (Number(params.get(key)) > 0 ? Number(params.get(key)) : fallback);
const silent = params.get('silent') === '1';
const speed = Math.min(20, Math.max(1, num('speed', 1)));
const limitS = num('limit', TIMING.stageLimitS);
const readMs = (text) => num('read', readTime(text));
const BACK = window.lessonConfig?.backUrl || '../path.html';

const view = { slowBusy: false, teachBusy: null, narrating: false, hinted: false, canListen: false, listening: false };
const audio = createAudioManager({ silent, holdMs: readMs, onFallback: shownInstead });
const recorder = createRecorder({ fake: params.get('fakeMic') === '1' });
const ui = createUI(document.getElementById('app'), {
  onAction,
  backUrl: BACK,
  timeLimit: limitS,
  lessonHooks: {
    onPause: pauseAll,
    onResume: resumeAll,
    onListen: listen,
    onHint: hint,
    onTimeUp: restartStage,
    onRestart: restartStage,
  },
});
const lesson = ui.lesson;
const scene = createRenderer(ui.sceneRoot);
const guide = createGuide({ root: document.getElementById('app'), media: audio.media, mouth: MOUTH }); // the narrator from Segment 3

let session = initialSession();
let captions = false;
let recStart = 0;
let recBusy = false; // a recording is being closed
let completeSent = false;
let devJumping = false;
let moveOnCancel = null; // the current screen's wait to move on
let teachRun = 0;
let readOver = -1; // the attempt whose last feedback has been on screen long enough to read
let lineOver = -1; // the attempt whose last feedback line has finished
let hintQueued = -1; // Hint tapped while the "not quite" line was still playing

const sc = () => SCENES[session.sceneIndex];
const mine = () => session.attemptId;
/** A wait that holds while the lesson is paused; ?speed shortens it. */
const after = (ms, fn) => lesson.after(ms / speed, fn);
/** The screen's one wait to move on; a new one replaces it. */
function moveOn(ms, fn) {
  moveOnCancel?.();
  moveOnCancel = after(ms, () => {
    moveOnCancel = null;
    fn();
  });
}
const still = () => lesson.isPaused() || !lesson.els.modal.hidden; // paused, or the "Time is up" pop-up is open

function draw() {
  const s = session;
  view.canListen = (s.phase === P.INTRO && s.intro !== 'ready') || s.phase === P.TEACH || s.phase === P.COMPLETE || (canReplaySlow(s) && s.phase !== P.SLOW_READY);
  view.listening = (s.phase === P.INTRO && s.intro === 'playing') || view.narrating || !!view.teachBusy || view.slowBusy;
  ui.render(s, view);
}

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
  if (captions || noSound) ui.subtitle({ label, text: clip.text, note: noSound && !silent ? '(no sound file: text shown instead)' : '' });
  else ui.subtitle(null);
}
/** The browser would not play a line (blocked or broken): show a speaker's words instead. */
function shownInstead(clip) {
  const place = sc();
  if (clip === place.fast || clip === place.slow) ui.subtitle({ label: place.speaker, text: clip.text, note: '(no sound: text shown instead)' });
}

function react(prev, next) {
  const id = next.attemptId;
  const place = SCENES[next.sceneIndex];
  if (prev.phase !== next.phase || prev.attemptId !== id) {
    view.slowBusy = false;
    view.teachBusy = null;
    view.narrating = false;
    moveOnCancel?.(); // a screen's wait never carries over to the next one
    moveOnCancel = null;
  }
  if (prev.attemptId !== id) {
    lesson.cancelWaits();
    view.hinted = false;
  }

  // the stage timer runs from the first place to the end card; it waits while the browser asks about the microphone
  // (and is left alone while a pop-up is open: the kit restarts it on Resume)
  if (inScene(next) && !devJumping && !still()) {
    if (next.phase === P.MIC_PERMISSION) lesson.timer.stop();
    else lesson.timer.start();
  }

  switch (next.phase) {
    case P.INTRO:
      if (next.intro === 'ready') {
        audio.stop();
        recorder.cancel();
        recorder.clear();
        scene.show('corridor');
        scene.setMood('idle');
        ui.subtitle(null);
      } else if (next.intro === 'playing') {
        audio.play(NARRATION, () => dispatch({ type: 'NARRATION_END', attemptId: id }));
      } else if (next.intro === 'done') {
        moveOn(TIMING.afterNarrationMs, () => dispatch({ type: 'START', attemptId: id }));
      }
      break;
    case P.TEACH:
      audio.stop();
      audio.preload([SCENES[0].fast, SHARED.asked, SHARED.skipped, ...TEACH]);
      playTeach(TEACH);
      break;
    case P.FAST_READY:
      audio.stop();
      scene.show(place.id);
      scene.setMood('idle');
      ui.subtitle(null);
      audio.preload([place.fast, place.slow, place.correctFeedback, place.explanation, ...Object.values(place.wrongFeedback)]);
      ui.announce(`${place.place}. Listen carefully. You will hear it once.`);
      moveOn(TIMING.beforeFastMs, () => dispatch({ type: 'PLAY_FAST', attemptId: id })); // let the place settle, then speak
      break;
    case P.FAST_PLAYING:
      scene.setMood('fast');
      caption(place.fast, place.speaker);
      audio.play(place.fast, () => dispatch({ type: 'FAST_END', attemptId: id }));
      break;
    case P.ASK_READY:
      scene.setMood('listen');
      ui.subtitle(null);
      if (prev.phase === P.FAST_PLAYING) ui.announce('Ask the person. Tap the microphone, or skip.');
      break;
    case P.MIC_PERMISSION:
      openMic(id);
      break;
    case P.RECORDING:
      recStart = performance.now();
      ui.announce('Recording started.');
      break;
    case P.MIC_FALLBACK:
      ui.announce(SHARED.noMic);
      break;
    case P.ASK_FEEDBACK:
    case P.SKIP_FEEDBACK: {
      // the narrator says it; the slow line comes when she has finished
      const line = next.phase === P.ASK_FEEDBACK ? SHARED.asked : SHARED.skipped;
      scene.setMood('listen');
      ui.announce(line.text);
      audio.play(line, () => dispatch({ type: 'FEEDBACK_END', attemptId: id }));
      break;
    }
    case P.SLOW_PLAYING:
      scene.setMood('slow');
      caption(place.slow, place.speaker);
      audio.play(place.slow, () => dispatch({ type: 'SLOW_END', attemptId: id }));
      break;
    case P.SLOW_READY:
      scene.setMood('idle');
      moveOn(TIMING.afterSlowMs, () => dispatch({ type: 'CONTINUE', attemptId: id }));
      break;
    case P.CHECK_READY:
      scene.setMood('idle');
      if (prev.phase === P.SLOW_READY) {
        audio.stop(); // nothing talks over the question
        ui.subtitle(null);
        ui.announce(place.question);
      }
      if (hintQueued === id) {
        hintQueued = -1;
        replaySlow();
      }
      break;
    case P.WRONG_HINT: {
      const line = place.wrongFeedback[next.lastWrong];
      ui.subtitle(null);
      ui.announce(`Not quite. ${line.text}`);
      audio.play(line, () => dispatch({ type: 'FEEDBACK_END', attemptId: id }));
      break;
    }
    case P.CORRECT_FEEDBACK:
    case P.FINAL_EXPLANATION: {
      const line = next.phase === P.CORRECT_FEEDBACK ? place.correctFeedback : place.explanation;
      ui.subtitle(null);
      ui.announce(next.phase === P.CORRECT_FEEDBACK ? line.text : `The answer is ${place.correct}. ${line.text}`);
      audio.play(line, () => dispatch({ type: 'FEEDBACK_END', attemptId: id }));
      // the next place comes when the line has ended and the words have had time to be read
      after(readMs(feedbackFor(next).text), () => {
        readOver = id;
        tryNext();
      });
      break;
    }
    case P.NEXT_READY:
      recorder.clear(); // rehearsal clips are not kept once a place is finished
      after(TIMING.afterLineMs, () => {
        lineOver = id;
        tryNext();
      });
      break;
    case P.COMPLETE:
      finish();
      break;
    default:
  }
  draw();
}

/** After a place is answered: on to the next once the feedback is read, the line has ended and no replay is sounding. */
function tryNext() {
  const id = mine();
  if (session.phase !== P.NEXT_READY || readOver !== id || lineOver !== id || view.slowBusy || still()) return;
  dispatch({ type: 'NEXT', attemptId: id });
}

// ---------- the three ways to ask: each plays in turn, then the first place comes ----------
function playTeach(list) {
  const run = ++teachRun;
  const id = mine();
  moveOnCancel?.();
  const step = (i) => {
    if (run !== teachRun || session.phase !== P.TEACH) return;
    if (i >= list.length) {
      view.teachBusy = null;
      draw();
      moveOn(TIMING.afterTeachMs, () => run === teachRun && dispatch({ type: 'CONTINUE', attemptId: id }));
      return;
    }
    view.teachBusy = list[i].id;
    draw();
    audio.play(list[i], () => step(i + 1));
  };
  step(0);
}

// ---------- header buttons ----------
/** Listen: the current line again (the narration, the three phrases, the slow version, the last words). */
function listen() {
  const s = session;
  if (s.phase === P.INTRO && s.intro !== 'ready') replayNarration();
  else if (s.phase === P.TEACH) playTeach(TEACH);
  else if (s.phase === P.COMPLETE) audio.play(SHARED.complete);
  else if (canReplaySlow(s) && s.phase !== P.SLOW_READY) replaySlow();
}
function replayNarration() {
  const id = mine();
  if (session.intro === 'playing') {
    audio.play(NARRATION, () => dispatch({ type: 'NARRATION_END', attemptId: id }));
    return;
  }
  // finished already: hold the move on until it has been heard again
  moveOnCancel?.();
  view.narrating = true;
  draw();
  audio.play(NARRATION, () => {
    view.narrating = false;
    draw();
    if (session.attemptId === id && session.phase === P.INTRO) moveOn(TIMING.afterNarrationMs, () => dispatch({ type: 'START', attemptId: id }));
  });
}
function replaySlow() {
  if (!canReplaySlow(session)) return;
  const id = mine();
  const place = sc();
  view.slowBusy = true;
  scene.setMood('slow');
  caption(place.slow, place.speaker);
  audio.play(place.slow, () => {
    if (session.attemptId !== id) return;
    view.slowBusy = false;
    scene.setMood('idle');
    if (!captions) ui.subtitle(null);
    draw();
    tryNext();
  });
  draw();
}
/** Hint (after a first wrong answer): the hint goes in the bar and the slow version plays again. */
function hint() {
  const s = session;
  if (s.wrongCount !== 1 || s.result) return;
  const place = sc();
  ui.hint(place.hint);
  ui.announce(`Hint: ${place.hint}`);
  view.hinted = true; // the slow speaker is marked: it is the thing to use
  if (s.phase === P.CHECK_READY) replaySlow();
  else {
    hintQueued = s.attemptId; // the "not quite" line is still playing: the slow version follows it
    draw();
  }
}

/** Pause, the page hidden, or time up: every sound stops where it is; a recording is thrown away. */
function pauseAll() {
  audio.setPaused(true);
  scene.setFrozen(true);
  if (session.phase === P.RECORDING || session.phase === P.MIC_PERMISSION) cancelAsk(); // never record behind the pause
}
function resumeAll() {
  audio.setPaused(false);
  scene.setFrozen(false);
  last = performance.now();
  if (inScene(session) && session.phase !== P.MIC_PERMISSION) lesson.timer.start(); // a recording stopped by the pause had held it
  tryNext();
}
/** Time is up, "Start again" in the pause pop-up, or "Play again" on the end card: the whole stage starts again. */
function restartStage() {
  audio.stop();
  audio.setPaused(false);
  scene.setFrozen(false);
  recorder.cancel();
  recorder.clear();
  recBusy = false;
  lesson.cancelWaits();
  lesson.clearFeedback();
  lesson.showHint(false);
  lesson.timer.reset();
  ui.subtitle(null);
  const prev = session;
  session = { ...initialSession({ micStatus: prev.micStatus }), attemptId: prev.attemptId + 1 }; // a new attempt: nothing late from before can land
  react({ ...prev, phase: 'RESTART' }, session);
  dispatch({ type: 'LISTEN' }); // the tap that restarted it lets the narration play straight away
}

// ---------- microphone ----------
async function openMic(id) {
  const ok = recorder.supported() ? await recorder.start() : false;
  if (session.attemptId !== id || session.phase !== P.MIC_PERMISSION) {
    if (ok) recorder.cancel(); // cancelled or paused meanwhile: do not leave the microphone open
    return;
  }
  dispatch({ type: ok ? 'MIC_GRANTED' : 'MIC_FAILED', attemptId: id });
}

async function closeRecording(id) {
  if (recBusy || session.phase !== P.RECORDING) return;
  recBusy = true; // a second tap, or the cap arriving with a tap, does nothing
  await recorder.stop(`${sc().id}:${id}`, true);
  recBusy = false;
  if (dispatch({ type: 'RECORD_DONE', attemptId: id })) ui.announce('Recording stopped.');
}

async function cancelAsk() {
  const id = mine();
  if (recBusy) return;
  await recorder.cancel();
  dispatch({ type: 'CANCEL', attemptId: id });
}

// ---------- dev menu: jump straight to a screen ----------
// The session for any screen is worked out by feeding the (pure) state machine
// the events a learner would cause on the way there.
function devJump(target) {
  let s = initialSession({ micStatus: session.micStatus });
  const send = (...types) => types.forEach((t) => (s = transition(s, typeof t === 'string' ? { type: t } : t)));
  const [place, part] = target.split(':');
  const index = SCENES.findIndex((x) => x.id === place);
  if (target !== 'intro') send('LISTEN', 'NARRATION_END', 'START');
  if (index >= 0 || target === 'done') {
    send('CONTINUE');
    const upTo = target === 'done' ? SCENES.length : index;
    for (let k = 0; k < upTo; k++) send('PLAY_FAST', 'FAST_END', 'SKIP', 'FEEDBACK_END', 'SLOW_END', 'CONTINUE', { type: 'ANSWER', choice: SCENES[k].correct }, 'FEEDBACK_END', 'NEXT');
    if (part === 'ask' || part === 'slow' || part === 'check') send('PLAY_FAST', 'FAST_END');
    if (part === 'slow' || part === 'check') send('SKIP', 'FEEDBACK_END'); // 'slow' opens as the slow line plays
    if (part === 'check') send('SLOW_END', 'CONTINUE');
  } else if (target !== 'intro' && target !== 'teach') return;

  if (lesson.isPaused()) lesson.resume();
  audio.stop();
  audio.setPaused(false);
  recorder.cancel();
  recBusy = false;
  lesson.cancelWaits();
  lesson.clearFeedback();
  lesson.timer.reset();
  ui.subtitle(null);
  const prev = session;
  session = { ...s, attemptId: s.attemptId + prev.attemptId + 1 }; // a fresh attempt number: nothing late from before can land
  if (inScene(session)) {
    scene.show(SCENES[session.sceneIndex].id);
    scene.setMood('idle');
  }
  devJumping = true;
  react({ ...initialSession(), phase: 'DEV', attemptId: -1 }, session);
  devJumping = false;
}
function devScreen() {
  const s = session;
  if (s.phase === P.INTRO) return 'intro';
  if (s.phase === P.TEACH) return 'teach';
  if (s.phase === P.COMPLETE) return 'done';
  const part = [P.FAST_READY, P.FAST_PLAYING, P.TIMEOUT].includes(s.phase)
    ? 'fast'
    : [P.ASK_READY, P.MIC_PERMISSION, P.RECORDING, P.MIC_FALLBACK].includes(s.phase)
      ? 'ask'
      : [P.ASK_FEEDBACK, P.SKIP_FEEDBACK, P.SLOW_PLAYING, P.SLOW_READY].includes(s.phase)
        ? 'slow'
        : 'check';
  return `${sc().id}:${part}`;
}

// ---------- end of the stage ----------
function finish() {
  lesson.timer.stop();
  audio.stop();
  recorder.cancel();
  recorder.clear();
  scene.show('corridor');
  scene.setMood('idle');
  ui.subtitle(null);
  ui.announce(SHARED.complete.text);
  audio.play(SHARED.complete);
  if (devJumping) return; // looking at the last screen is not finishing the stage
  markDone('stage2'); // the learning path shows this stage as done
  if (completeSent) return;
  completeSent = true;
  // The parent is told the stage is finished. No audio or speech data is included.
  const detail = { activity: 'ask-before-you-guess', places: SCENES.length };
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
      dispatch({ type: 'LISTEN' }); // the narration plays, then the stage goes on by itself
      break;
    case 'teach-play': {
      const t = TEACH.find((x) => x.id === value);
      if (t && session.phase === P.TEACH) playTeach([t]);
      break;
    }
    case 'ask':
      dispatch({ type: 'ASK', attemptId: id });
      break;
    case 'skip':
      dispatch({ type: 'SKIP', attemptId: id });
      break;
    case 'done':
      closeRecording(id);
      break;
    case 'cancel':
      cancelAsk();
      break;
    case 'self-asked':
      dispatch({ type: 'SELF_ASKED', attemptId: id });
      break;
    case 'replay-slow':
      replaySlow();
      break;
    case 'answer':
      dispatch({ type: 'ANSWER', choice: value, attemptId: id });
      break;
    case 'replay':
      restartStage();
      break;
    case 'exit': {
      window.dispatchEvent(new CustomEvent('activityContinue', { detail: { activity: 'ask-before-you-guess' } }));
      window.location.href = window.lessonConfig?.nextActivityUrl || BACK;
      break;
    }
    case 'cc':
      captions = !captions;
      ui.setCaptions(captions);
      if (!captions) ui.subtitle(null);
      else if (session.phase === P.FAST_PLAYING) caption(sc().fast, sc().speaker);
      else if (session.phase === P.SLOW_PLAYING || view.slowBusy) caption(sc().slow, sc().speaker);
      break;
    default:
  }
}

// ---------- the page hidden or left ----------
// (a hidden page also opens the Pause pop-up, which stops the timer and calls pauseAll: the lesson kit)
const onVisibility = () => {
  if (document.hidden && (session.phase === P.RECORDING || session.phase === P.MIC_PERMISSION)) cancelAsk(); // never record a hidden page
  last = performance.now();
};
document.addEventListener('visibilitychange', onVisibility);
const onLeave = () => {
  audio.stop();
  recorder.cancel();
  recorder.clear();
};
window.addEventListener('pagehide', onLeave);

// ---------- the one frame loop ----------
let last = performance.now();
let raf = 0;
function frame(now) {
  const dt = Math.min(250, Math.max(0, now - last)); // a long gap (hidden tab) is not counted
  last = now;
  if (!still()) {
    audio.update(dt * speed);
    scene.update(now / 1000, audio.speechState());
    if (session.phase === P.RECORDING && !recBusy) {
      const el = now - recStart; // a monotonic clock
      ui.setRing(Math.min(1, el / RECORD_CAP_MS), RECORD_CAP_MS - el);
      if (el >= RECORD_CAP_MS) closeRecording(mine());
    }
  }
  raf = requestAnimationFrame(frame);
}

// ---------- go ----------
scene.show('corridor');
scene.setMood('idle');
draw();
raf = requestAnimationFrame(frame);

// For the host page, the dev menu and tests. Read-only; holds no audio.
window.stage2 = {
  guide: guide.state,
  jump: devJump, // dev menu
  screen: devScreen,
  /** Releases listeners, the frame loop, the microphone and audio (for a host that swaps the stage out without leaving the page). */
  unmount() {
    cancelAnimationFrame(raf);
    guide.destroy();
    onLeave();
    ui.destroy();
    lesson.destroy();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', onLeave);
  },
  getState: () => ({
    phase: session.phase,
    intro: session.intro,
    sceneIndex: session.sceneIndex,
    scene: sc().id,
    attemptId: session.attemptId,
    wrongCount: session.wrongCount,
    completedScenes: [...session.completedScenes],
    fastPlayed: session.fastPlayed,
    slowUnlocked: session.slowUnlocked,
    asked: session.asked,
    result: session.result,
    micStatus: session.micStatus,
    micActive: recorder.micActive(),
    clips: recorder.count(),
    audioPlaying: audio.isPlaying(),
    slowBusy: view.slowBusy,
    timeLeftS: Math.round(lesson.timer.left),
    timerRunning: lesson.timer.running,
    paused: lesson.isPaused(),
    hintShown: !lesson.els.hint.hidden,
  }),
};

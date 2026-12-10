// The controller for Stage 5. It owns the session, sends events to the state
// machine, and starts sound and recording when the session changes. The header
// (shared lesson kit) holds the stage timer, Pause, Listen and Hint; screens
// move on by themselves after a line has been heard or the feedback read (there
// is no Continue or Next inside the stage). Every asynchronous step (a clip
// ending, the microphone answering, a recording closing, a wait) carries the
// session id it belongs to, so nothing from before a restart can move a later
// screen.
//
// Nothing the learner says or types leaves this page: recordings and text are
// held in memory, never uploaded, transcribed, analysed or scored, and are
// dropped when the stage restarts, ends or the page is left.

import { PARTS, NARRATION, COPY, TIMING, QUESTION, situationText } from './content.js';
import { V, initialSession, transition, choiceOf } from './state-machine.js';
import { createAudio, imageUrl } from './audio.js';
import { createUI, feedbackFor } from './ui.js';
import { readTime } from '../../../shared/lesson/lesson.js';
import { createRecorder } from '../../src/recorder.js'; // the plain local recorder Stage 1 uses
import { createStopwatch } from '../../stage-3/src/timer.js'; // a monotonic stopwatch
import { markDone } from '../../src/stages.js';
import { createGuide } from '../../src/guide.js';
import { MOUTH } from './mouth-cues.js';

// Development switches (not shown to learners): ?silent=1 ignores the sound
// files; ?limit=20 sets the stage timer in seconds; ?read=300 sets how long
// feedback and lines without sound stay (ms); ?cap=3000 the recording cap (ms);
// ?fakeMic=1 uses a stand-in recorder.
const params = new URLSearchParams(window.location.search);
const num = (key, fallback) => (Number(params.get(key)) > 0 ? Number(params.get(key)) : fallback);
const limitS = num('limit', TIMING.stageLimitS);
const capMs = num('cap', TIMING.recordCapMs);
const readMs = (text) => num('read', readTime(text));
const BACK = window.lessonConfig?.backUrl || '../path.html';
const CLIP = 'mine'; // the one recording of Part C

const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
const view = { playing: null, sound: {}, teachStarted: false };
const audio = createAudio({
  silent: params.get('silent') === '1',
  onChange(playing) {
    view.playing = playing;
    draw();
  },
});
const lines = [NARRATION, ...PARTS.flatMap((p) => [p.opening, ...(p.choices || []), ...(p.model ? [p.model] : [])])];
for (const l of lines) view.sound[l.audioId] = audio.has(l.audio);

const recorder = createRecorder({ fake: params.get('fakeMic') === '1' });
const ui = createUI(document.getElementById('app'), {
  onAction,
  onDraft,
  backUrl: BACK,
  imageUrl,
  reducedMotion: () => !!reduced?.matches,
  timeLimit: limitS,
  lessonHooks: {
    onPause: halt,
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
const recWatch = createStopwatch();
let completeSent = false;
let recBusy = false; // a recording is being closed
let flow = null; // the line the story is waiting on: { run, sid, token, pending }
let flowToken = 0;
let modelWait = null; // the wait on the model screen before the end card

const part = () => PARTS[session.partIndex];
const sid = () => session.sessionId;
const INTERACTIVE = new Set([V.CHOICE, V.REPLY, V.RESULT, V.INPUT, V.CHECKLIST, V.MODEL]);

// ---------- events in, effects out ----------
function dispatch(ev) {
  const prev = session;
  const next = transition(prev, ev);
  if (next === prev) return false; // late, repeated or not allowed
  session = next;
  react(prev, next);
  return true;
}

/**
 * Plays a line the story waits on, then carries on. With no sound (none, or
 * the browser blocked it) the words stay on screen for a reading time instead.
 * If the lesson is paused mid-line, the line is played again on Resume.
 */
function say(id, line, then) {
  const mine = sid();
  const token = ++flowToken;
  const run = async () => {
    flow = { run, sid: mine, token, pending: false };
    draw();
    const how = await audio.play(id, line.audio);
    if (mine !== sid() || token !== flowToken) return;
    if (how === 'stopped') {
      if (flow) flow.pending = true; // paused: played again on Resume
      return;
    }
    flow = null;
    if (how === 'ended') then();
    else lesson.after(readMs(line.text), () => mine === sid() && token === flowToken && then());
    draw();
  };
  run();
}
const busyLine = () => !!flow && !flow.pending && flow.sid === sid();

function react(prev, next) {
  const p = PARTS[next.partIndex];
  const id = next.sessionId;
  const moved = prev.view !== next.view || prev.sessionId !== next.sessionId || prev.partIndex !== next.partIndex;
  if (moved) {
    audio.stop(); // sound never carries over to another screen
    lesson.cancelWaits(); // nor does a screen's wait to move on
    flow = null;
    flowToken++;
    modelWait = null;
  }
  if (!devJumping && INTERACTIVE.has(next.view) && lesson.timer.left > 0) lesson.timer.start(); // the timer starts at the first reply screen

  switch (next.view) {
    case V.TEACHING:
      if (moved) reset();
      break;
    case V.INTRO:
      if (moved) {
        reset();
        audio.preload([p.opening.audio, ...(p.choices || []).map((c) => c.audio), ...(p.model ? [p.model.audio] : [])]);
        ui.announce(situationText(p));
        // the situation is read, then the other person speaks
        lesson.after(readMs(situationText(p)), () => dispatch({ type: 'CONTINUE', sessionId: id }));
      }
      break;
    case V.OPENING:
      if (moved) say(`line:${p.opening.audioId}`, p.opening, () => dispatch({ type: 'OPENING_END', sessionId: id }));
      break;
    case V.CHOICE:
      if (moved) ui.announce(`${p.who} says: ${p.opening.text} ${QUESTION}`);
      break;
    case V.REPLY: {
      if (!moved) break;
      const c = choiceOf(next);
      ui.announce(`You say: ${c.learnerText}`);
      // the reply lands in the chat first, then the other person answers
      lesson.after(reduced?.matches ? 120 : TIMING.bubbleBeatMs, () => {
        ui.announce(`${p.who} says: ${c.npcText}`);
        say(`line:${c.audioId}`, { text: c.npcText, audio: c.audio }, () => dispatch({ type: 'REPLY_END', sessionId: id }));
      });
      break;
    }
    case V.RESULT:
      if (moved) {
        const fb = feedbackFor(next);
        if (next.resolved === 'correct') {
          ui.announce(`That's it! ${fb.text}`);
          lesson.after(readMs(fb.text), () => dispatch({ type: 'NEXT', sessionId: id })); // the next part comes by itself
        } else if (next.resolved === 'revealed') {
          // the good reply plays out in the chat; the part moves on once it is heard and the bar is read
          const best = p.choices.find((c) => c.id === p.correctChoiceId);
          ui.announce(`Here it is. ${fb.text} ${p.who} says: ${best.npcText}`);
          let left = 2;
          const one = () => --left === 0 && dispatch({ type: 'NEXT', sessionId: id });
          lesson.after(readMs(fb.text), one);
          lesson.after(reduced?.matches ? 120 : TIMING.bubbleBeatMs, () => say(`line:${best.audioId}`, { text: best.npcText, audio: best.audio }, one));
        } else ui.announce(`Not quite. ${fb.text} Choose again.`); // the other replies are open; Hint is in the header
      }
      break;
    case V.INPUT:
      if (moved) ui.announce(`${p.who} says: ${p.opening.text} ${p.prompt} Speak or type.`);
      else if (prev.micNote !== next.micNote && next.micNote) ui.announce(COPY.mic[next.micNote]);
      else if (prev.emptyNotice !== next.emptyNotice && next.emptyNotice) ui.announce(COPY.empty);
      else if (prev.recording !== next.recording) {
        ui.announce({ recording: `${COPY.recOn}. ${COPY.recHow}`, recorded: COPY.recDone, starting: COPY.recStarting, none: '' }[next.recording]);
        if (next.recording === 'recorded') {
          // after Done the stage moves on by itself to the self-check
          lesson.after(TIMING.afterRecordMs, () => session.inputMode === 'speak' && dispatch({ type: 'SUBMIT', sessionId: id }));
        }
      }
      break;
    case V.CHECKLIST:
      if (moved) ui.announce(`${COPY.checkTitle} ${COPY.checkLead}`);
      break;
    case V.MODEL:
      if (moved) {
        ui.announce(`${COPY.modelTitle}: ${p.model.text}`);
        playModel(); // heard once on arrival; Listen plays it again
      }
      break;
    case V.COMPLETE:
      if (moved) finish();
      break;
    default:
  }
  if (next.view === V.COMPLETE) lesson.timer.stop();
  draw();
}

/** Nothing from before is kept: sound, microphone, recording, waits. */
function reset() {
  audio.stop();
  recorder.cancel();
  recorder.clear(); // the recording and its object URL are released
  recWatch.stop();
  recBusy = false;
  flow = null;
  flowToken++;
  modelWait = null;
}

// ---------- the model screen: the stage moves on once the model (and any replay) has been heard ----------
/** A pop-up is open: Pause, or "Time is up" (which stops everything but does not count as paused). */
const held = () => lesson.isPaused() || !lesson.els.modal.hidden;
/** Plays something on the model screen; the wait for the end card starts again once nothing sounds. */
async function onModel(start) {
  const id = sid();
  if (modelWait) modelWait(); // listening again holds the end card back
  modelWait = null;
  await start();
  if (id === sid() && session.view === V.MODEL && !held() && !view.playing) armModelWait();
}
const playModel = () => onModel(() => audio.play('model', part().model.audio));
function armModelWait() {
  const id = sid();
  if (modelWait) modelWait();
  modelWait = lesson.after(readMs(`${part().model.text} ${COPY.modelInstr}`), () => {
    modelWait = null;
    if (id === sid() && session.view === V.MODEL) dispatch({ type: 'NEXT', sessionId: id });
  });
}
function playMine() {
  if (!recorder.has(CLIP) || ![V.CHECKLIST, V.MODEL].includes(session.view)) return;
  if (view.playing === 'mine') return audio.stop(); // a tap while it plays stops it
  if (session.view === V.MODEL) onModel(() => audio.playUrl('mine', recorder.urlFor(CLIP)));
  else audio.playUrl('mine', recorder.urlFor(CLIP));
}

// ---------- Part C: recording (only ever after a tap on the microphone) ----------
async function startRecording() {
  if (session.recording === 'recorded') {
    audio.stop();
    recorder.clear(); // record again: the earlier take is deleted
    dispatch({ type: 'REC_DISCARD', sessionId: sid() });
  }
  if (!dispatch({ type: 'REC_START', sessionId: sid() })) return;
  const mine = sid();
  audio.stop(); // never record over our own sound
  const still = () => mine === sid() && session.view === V.INPUT && session.recording === 'starting';
  const answer = recorder.supported() ? await recorder.requestPermission() : 'unsupported';
  if (!still()) return; // the answer came after a pause or restart: ignored, and the microphone is not opened
  if (answer !== 'granted') return void dispatch({ type: 'REC_FAIL', reason: answer === 'denied' ? 'denied' : 'unsupported', sessionId: mine });
  const ok = await recorder.start();
  if (!still()) {
    if (ok) recorder.cancel();
    return;
  }
  if (!ok) return void dispatch({ type: 'REC_FAIL', reason: 'failed', sessionId: mine });
  recWatch.start();
  dispatch({ type: 'REC_READY', sessionId: mine });
}
/** "Done": the recording ends and is kept; the self-check comes by itself. */
async function stopRecording() {
  if (recBusy || session.recording !== 'recording') return; // a second tap, or the cap arriving with a tap
  recBusy = true;
  const mine = sid();
  const ok = await recorder.stop(CLIP, true);
  recBusy = false;
  recWatch.stop();
  dispatch({ type: 'REC_DONE', ok, sessionId: mine });
}
/** A recording in progress is thrown away (pause, hidden page) and the microphone released. */
function abandonRecording(reason) {
  if (session.recording !== 'starting' && session.recording !== 'recording') return;
  recorder.cancel(); // the microphone is released and what was caught is thrown away
  recWatch.stop();
  recBusy = false;
  dispatch({ type: 'REC_FAIL', reason, sessionId: sid() });
}

// ---------- header buttons (the lesson kit) ----------
/** Pause, or time is up: all sound stops, and a recording in progress is discarded. */
function halt() {
  audio.stop();
  abandonRecording('paused');
}
/** Resume: a line the story was waiting on is played again; the model screen carries on. */
function carryOn() {
  if (flow?.pending && flow.sid === sid()) flow.run();
  else if (session.view === V.MODEL && !modelWait && !view.playing) playModel(); // the model was cut off by the pause
}
/** The line Listen plays again on this screen, or null. */
function currentLine() {
  const p = part();
  const s = session;
  let l = null;
  if (s.view === V.TEACHING) l = { id: 'narrator', ...NARRATION };
  else if (s.view === V.CHOICE || (s.view === V.INPUT && s.recording !== 'recording' && s.recording !== 'starting')) l = { id: `line:${p.opening.audioId}`, ...p.opening };
  else if (s.view === V.RESULT) {
    const last = [...s.chatMessages].reverse().find((m) => m.from === 'npc');
    if (last) l = { id: `line:${last.audioId}`, text: last.text, audioId: last.audioId, audio: lines.find((x) => x.audioId === last.audioId)?.audio };
  } else if (s.view === V.MODEL) l = { id: 'model', ...p.model };
  return l && view.sound[l.audioId] ? l : null;
}
function listen() {
  const l = currentLine();
  if (!l || busyLine()) return;
  if (session.view === V.MODEL) {
    if (view.playing === 'model') return audio.stop();
    return playModel();
  }
  if (view.playing === l.id) audio.stop();
  else audio.play(l.id, l.audio);
}
/** The Hint (after a first wrong reply): the checklist point lights up and the hint is in the bar. */
function hint() {
  const p = part();
  if (p.kind !== 'chat' || session.view !== V.RESULT || session.resolved != null) return;
  ui.pointAt(p.hint.item);
  lesson.feedback('fix', p.hint.text, 'Hint');
  ui.announce(`Hint: ${p.hint.text}`);
}
/** Time is up, or "Start again": the whole stage starts again; nothing of the learner's is kept. */
function restartStage() {
  reset();
  lesson.cancelWaits();
  view.teachStarted = false;
  const prev = session;
  session = transition(prev, { type: 'RESTART' });
  react({ ...prev, view: 'RESTART', sessionId: -1 }, session);
}

// ---------- the opening: Start, the narrator speaks, then Part A comes by itself ----------
function startStage() {
  if (session.view !== V.TEACHING || view.teachStarted) return;
  view.teachStarted = true;
  const id = sid();
  say('narrator', NARRATION, () => lesson.after(TIMING.afterNarrationMs, () => id === sid() && dispatch({ type: 'START' })));
}

// ---------- dev menu: jump straight to a screen ----------
let devJumping = false;
function devJump(target) {
  let s = initialSession(session.sessionId + 1);
  const send = (...evs) => evs.forEach((e) => (s = transition(s, typeof e === 'string' ? { type: e } : e)));
  const [pid, step] = target.split(':');
  const index = PARTS.findIndex((x) => x.id === pid);
  if (index < 0 && !['teach', 'done'].includes(target)) return;
  if (target !== 'teach') {
    send('START');
    const upTo = index < 0 ? 2 : index;
    for (let k = 0; k < Math.min(upTo, 2); k++) send('CONTINUE', 'OPENING_END', { type: 'SELECT', choiceId: 'b' }, 'REPLY_END', 'NEXT');
    if (step && step !== 'intro') send('CONTINUE', 'OPENING_END');
    if (['a', 'b', 'c'].includes(step)) send({ type: 'SELECT', choiceId: step }, 'REPLY_END');
    if (step === 'shown') send({ type: 'SELECT', choiceId: 'a' }, 'REPLY_END', { type: 'SELECT', choiceId: 'c' }, 'REPLY_END');
    if (step === 'type') send({ type: 'SET_MODE', mode: 'type' });
    if (step === 'check' || step === 'model') send({ type: 'SET_MODE', mode: 'type' }, { type: 'DRAFT', text: 'Gandhi Hospital. Big hospital, near the bus stand.' }, 'SUBMIT');
    if (step === 'model') send('SHOW_MODEL');
    if (target === 'done') send('CONTINUE', 'OPENING_END', 'SKIP_RESPONSE', 'NEXT');
  }
  devJumping = true;
  const prev = session;
  reset();
  lesson.cancelWaits();
  view.teachStarted = false;
  session = s;
  react({ ...prev, view: 'DEV', sessionId: -1 }, s);
  devJumping = false;
}
function devScreen() {
  const s = session;
  if (s.view === V.TEACHING) return 'teach';
  if (s.view === V.COMPLETE) return 'done';
  const p = part().id;
  if (s.view === V.INTRO) return `${p}:intro`;
  if (s.view === V.RESULT || s.view === V.REPLY) return s.resolved === 'revealed' ? `${p}:shown` : `${p}:${s.selectedChoice}`;
  if (s.view === V.CHECKLIST) return `${p}:check`;
  if (s.view === V.MODEL) return `${p}:model`;
  if (s.view === V.INPUT) return `${p}:${s.inputMode === 'type' ? 'type' : 'speak'}`;
  return `${p}:choose`;
}

// ---------- end of the stage ----------
function finish() {
  reset(); // the recording and the draft are gone: nothing of the learner's is kept
  lesson.timer.stop();
  ui.announce(`${COPY.completeTitle} ${COPY.complete}`);
  if (devJumping) return; // looking at the last screen is not finishing the stage
  markDone('stage5');
  if (completeSent) return;
  completeSent = true;
  // No text, audio or ticks are included: only that the stage was finished.
  const detail = { activity: 'say-it-another-way', parts: PARTS.length };
  window.dispatchEvent(new CustomEvent('activityComplete', { detail }));
  try {
    window.lessonConfig?.onComplete?.(detail);
  } catch {
    /* a host error must not break the stage */
  }
}

// ---------- taps ----------
function onDraft(text) {
  dispatch({ type: 'DRAFT', text, sessionId: sid() });
}
function onAction(act, value) {
  const id = sid();
  switch (act) {
    case 'start':
      startStage();
      break;
    case 'select':
      dispatch({ type: 'SELECT', choiceId: value, sessionId: id });
      break;
    case 'mode':
      audio.stop();
      dispatch({ type: 'SET_MODE', mode: value, sessionId: id });
      break;
    case 'rec-start':
      startRecording();
      break;
    case 'rec-stop':
      stopRecording();
      break;
    case 'play-mine':
      playMine();
      break;
    case 'submit':
      dispatch({ type: 'SUBMIT', sessionId: id });
      break;
    case 'tick':
      dispatch({ type: 'TICK', index: Number(value), sessionId: id });
      break;
    case 'show-model':
      dispatch({ type: 'SHOW_MODEL', sessionId: id });
      break;
    case 'replay':
      view.teachStarted = false;
      lesson.timer.reset(); // a new run has the whole time again
      lesson.clearFeedback();
      dispatch({ type: 'REPLAY' });
      break;
    case 'exit':
      window.dispatchEvent(new CustomEvent('activityContinue', { detail: { activity: 'say-it-another-way' } }));
      window.location.href = window.lessonConfig?.nextActivityUrl || BACK;
      break;
    default:
  }
}

// ---------- the page is hidden, or left ----------
// (a hidden page also opens the Pause pop-up, which stops the timer and calls halt(): the lesson kit)
const onVisibility = () => {
  if (document.hidden) {
    abandonRecording('hidden'); // never record a hidden page
    audio.stop();
  }
};
document.addEventListener('visibilitychange', onVisibility);
const onLeave = () => {
  audio.stop();
  recorder.cancel();
  recorder.clear();
};
window.addEventListener('pagehide', onLeave);

// ---------- drawing, and the one frame loop (the recording's elapsed time and cap) ----------
function draw() {
  ui.render(session, view);
  lesson.setListen(!!currentLine() && !busyLine());
}
let raf = 0;
function frame() {
  if (!document.hidden && !lesson.isPaused() && session.recording === 'recording' && !recBusy) {
    const el = recWatch.elapsed();
    const s = Math.floor(el / 1000);
    ui.setRecTime(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
    if (el >= capMs) stopRecording(); // the cap ends it quietly; what was recorded is kept
  }
  raf = requestAnimationFrame(frame);
}

// ---------- go ----------
draw();
raf = requestAnimationFrame(frame);

// For the host page, the dev menu and tests. Read-only: no text or audio is exposed.
window.stage5 = {
  guide: guide.state,
  jump: devJump,
  screen: devScreen,
  /** Releases listeners, the frame loop, sound, the microphone and the recording. */
  unmount() {
    cancelAnimationFrame(raf);
    guide.destroy();
    reset();
    lesson.destroy();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', onLeave);
  },
  getState: () => ({
    view: session.view,
    part: part().id,
    partIndex: session.partIndex,
    sessionId: session.sessionId,
    selectedChoice: session.selectedChoice,
    tried: [...session.tried],
    attemptCount: session.attemptCount,
    resolved: session.resolved,
    portrait: session.portrait,
    chatMessages: session.chatMessages.map((m) => `${m.from}:${m.text}`),
    completedParts: [...session.completedParts],
    inputMode: session.inputMode,
    draftLength: session.typedDraft.length,
    recording: session.recording,
    micNote: session.micNote,
    emptyNotice: session.emptyNotice,
    submitted: session.submittedResponse?.kind || null,
    checkedItems: [...session.checkedItems],
    teachStarted: view.teachStarted,
    audioStatus: view.playing ? 'playing' : 'idle',
    playing: view.playing,
    micActive: recorder.micActive(),
    clips: recorder.count(),
    timeLeftS: Math.round(lesson.timer.left),
    timerRunning: lesson.timer.running,
    paused: lesson.isPaused(),
    hintShown: !lesson.els.hint.hidden,
  }),
};

// The controller for Stage 5. It owns the session, sends events to the state
// machine, and starts sound and recording when the session changes. Every
// asynchronous step (a clip ending, the microphone answering, a recording
// closing) carries the session id it belongs to, so nothing from before a
// reset, timeout or retry can move a later screen.
//
// Nothing the learner says or types leaves this page: recordings and text are
// held in memory, never uploaded, transcribed, analysed or scored, and are
// dropped when the part restarts, the stage ends or the page is left.

import { PARTS, NARRATION, COPY, PART_LIMIT_MS, WARN_AT_MS, RECORD_CAP_MS, BUBBLE_BEAT_MS, readMs, situationText, QUESTION } from './content.js';
import { V, initialSession, transition, isTimed, isSuccess, choiceOf } from './state-machine.js';
import { createAudio, imageUrl } from './audio.js';
import { createUI } from './ui.js';
import { createRecorder } from '../../src/recorder.js'; // the plain local recorder Stage 1 uses
import { createDeadline, createStopwatch } from '../../stage-3/src/timer.js'; // monotonic deadlines
import { markDone } from '../../src/stages.js';
import { createGuide } from '../../src/guide.js';
import { MOUTH } from './mouth-cues.js';

// Development switches (not shown to learners): ?silent=1 ignores the sound
// files, ?limit=6000 shortens the part limit, ?cap=3000 the recording cap,
// ?speed=8 shortens waits for lines that have no sound, ?fakeMic=1 uses a
// stand-in recorder.
const params = new URLSearchParams(window.location.search);
const num = (key, fallback) => (Number(params.get(key)) > 0 ? Number(params.get(key)) : fallback);
const limitMs = num('limit', PART_LIMIT_MS);
const capMs = num('cap', RECORD_CAP_MS);
const speed = Math.min(20, num('speed', 1));
const BACK = window.lessonConfig?.backUrl || '../path.html';
const CLIP = 'mine'; // the one recording of Part C

const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
const view = { playing: null, sound: {} };
const audio = createAudio({
  silent: params.get('silent') === '1',
  onChange(playing) {
    view.playing = playing;
    draw();
  },
});
const lines = [NARRATION, ...PARTS.flatMap((p) => [p.opening, ...(p.choices || []), ...(p.model ? [p.model] : [])])];
for (const l of lines) view.sound[l.audioId] = audio.has(l.audio);
const audioOf = (audioId) => lines.find((l) => l.audioId === audioId)?.audio;

const recorder = createRecorder({ fake: params.get('fakeMic') === '1' });
const ui = createUI(document.getElementById('app'), { onAction, onDraft, backUrl: BACK, imageUrl, reducedMotion: () => !!reduced?.matches });
const guide = createGuide({ root: document.getElementById('app'), media: audio.media, mouth: MOUTH }); // the narrator from Segment 3

let session = initialSession();
const partClock = createDeadline(limitMs); // the part in hand
const recWatch = createStopwatch();
let warned = false;
let completeSent = false;
let recBusy = false; // a recording is being closed
let wait = null; // a pause with nothing playing: { left, then, sid }
let flow = null; // the line the story is waiting on: { run, sid, pending }

const part = () => PARTS[session.partIndex];
const sid = () => session.sessionId;
const draw = () => ui.render(session, view);

// ---------- events in, effects out ----------
function dispatch(ev) {
  const prev = session;
  const next = transition(prev, ev);
  if (next === prev) return false; // late, repeated or not allowed
  session = next;
  react(prev, next);
  return true;
}

/** A pause of active time (it does not run while the page is hidden). */
function hold(ms, then) {
  wait = { left: ms / speed, then, sid: sid() };
}
/**
 * Plays a line the story waits on, then carries on. With no sound the words are
 * left on screen for a reading time instead. If the page is hidden mid-line the
 * line is played again on return, so the story never stalls or skips.
 */
function say(id, line, then) {
  const mine = sid();
  const run = async () => {
    flow = { run, sid: mine, pending: false };
    const how = await audio.play(id, line.audio);
    if (mine !== sid()) return;
    if (how === 'ended') {
      flow = null;
      then();
    } else if (how === 'unavailable') {
      flow = null;
      hold(readMs(line.text), then);
    } else if (flow) flow.pending = true; // stopped: wait for the page to come back
  };
  run();
}

function react(prev, next) {
  const p = PARTS[next.partIndex];
  const id = next.sessionId;
  const moved = prev.view !== next.view || prev.sessionId !== next.sessionId || prev.partIndex !== next.partIndex;
  if (moved) {
    audio.stop();
    wait = null;
    flow = null;
    ui.setStatus(next.view === V.TEACHING ? 'Story' : next.view === V.COMPLETE ? 'Done' : `Part ${p.id}`);
  }

  switch (next.view) {
    case V.TEACHING:
      if (moved) reset();
      break;
    case V.INTRO:
      if (moved) {
        reset();
        partClock.arm(limitMs); // the three minutes start when the situation appears
        audio.preload([p.opening.audio, ...(p.choices || []).map((c) => c.audio), ...(p.model ? [p.model.audio] : [])]);
        ui.announce(situationText(p));
      }
      break;
    case V.OPENING:
      if (moved) say(`line:${p.opening.audioId}`, p.opening, () => dispatch({ type: 'OPENING_END', sessionId: id }));
      break;
    case V.CHOICE:
      if (moved) ui.announce(`${prev.view === V.RESULT ? '' : `${p.who} says: ${p.opening.text} `}${QUESTION}`);
      break;
    case V.REPLY: {
      if (!moved) break;
      const c = choiceOf(next);
      ui.announce(`You say: ${c.learnerText}`);
      // the reply lands in the chat first, then the other person answers
      hold(reduced?.matches ? 120 : BUBBLE_BEAT_MS * speed, () => {
        ui.announce(`${p.who} says: ${c.npcText}`);
        say(`line:${c.audioId}`, { text: c.npcText, audio: c.audio }, () => dispatch({ type: 'REPLY_END', sessionId: id }));
      });
      break;
    }
    case V.RESULT:
      if (moved) {
        if (isSuccess(next)) {
          partClock.disarm(); // a part that is won can no longer time out
          ui.timeWarn(null);
        }
        ui.announce(choiceOf(next).feedback);
      }
      break;
    case V.INPUT:
      if (moved) ui.announce(`${p.who} says: ${p.opening.text} ${p.prompt} Speak or type.`);
      else if (prev.micNote !== next.micNote && next.micNote) ui.announce(COPY.mic[next.micNote]);
      else if (prev.emptyNotice !== next.emptyNotice && next.emptyNotice) ui.announce(COPY.empty);
      else if (prev.recording !== next.recording) ui.announce({ recording: 'Recording.', recorded: COPY.recDone, starting: COPY.recStarting, none: '' }[next.recording]);
      break;
    case V.CHECKLIST:
      if (moved) ui.announce(`${COPY.checkTitle} ${COPY.checkLead}`);
      break;
    case V.MODEL:
      if (moved) {
        ui.announce(`${COPY.modelTitle}: ${p.model.text}`);
        audio.play('model', p.model.audio); // heard once on arrival; the button plays it again
      }
      break;
    case V.TIMEOUT:
      reset();
      ui.announce(COPY.timeout);
      break;
    case V.COMPLETE:
      if (moved) finish();
      break;
    default:
  }
  draw();
}

/** Nothing from the part before is kept: sound, microphone, recording, clock. */
function reset() {
  audio.stop();
  recorder.cancel();
  recorder.clear(); // the recording and its object URL are released
  recWatch.stop();
  recBusy = false;
  partClock.disarm();
  warned = false;
  wait = null;
  flow = null;
  ui.timeWarn(null);
}

// ---------- Part C: recording (only ever after a tap on the microphone) ----------
async function startRecording() {
  if (session.recording === 'recorded') {
    audio.stop();
    recorder.clear(); // re-record: the earlier take is deleted
    dispatch({ type: 'REC_DISCARD', sessionId: sid() });
  }
  if (!dispatch({ type: 'REC_START', sessionId: sid() })) return;
  const mine = sid();
  audio.stop(); // never record over our own sound
  const still = () => mine === sid() && session.view === V.INPUT && session.recording === 'starting';
  const answer = recorder.supported() ? await recorder.requestPermission() : 'unsupported';
  if (!still()) return; // the answer came after a reset: ignored, and the microphone is not opened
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
async function stopRecording() {
  if (recBusy || session.recording !== 'recording') return; // a second tap, or the cap arriving with a tap
  recBusy = true;
  const mine = sid();
  const ok = await recorder.stop(CLIP, true);
  recBusy = false;
  recWatch.stop();
  dispatch({ type: 'REC_DONE', ok, sessionId: mine });
}
function abandonRecording(reason) {
  if (session.recording !== 'starting' && session.recording !== 'recording') return;
  recorder.cancel(); // the microphone is released and what was caught is thrown away
  recWatch.stop();
  dispatch({ type: 'REC_FAIL', reason, sessionId: sid() });
}

/** One tap plays; a tap while it plays stops it. */
function toggle(id, start) {
  if (view.playing === id) audio.stop();
  else start();
}

// ---------- dev menu: jump straight to a screen ----------
let devJumping = false;
function devJump(target) {
  let s = initialSession();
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
    if (step === 'type') send({ type: 'SET_MODE', mode: 'type' });
    if (step === 'check' || step === 'model') send({ type: 'SET_MODE', mode: 'type' }, { type: 'DRAFT', text: 'Gandhi Hospital. Big hospital, near the bus stand.' }, 'SUBMIT');
    if (step === 'model') send('SHOW_MODEL');
    if (target === 'done') send('CONTINUE', 'OPENING_END', 'SKIP_RESPONSE', 'NEXT');
  }
  devJumping = true;
  const prev = session;
  session = s;
  reset();
  react({ ...prev, view: 'DEV', sessionId: -1 }, s);
  devJumping = false;
  if (isTimed(s)) partClock.arm(limitMs);
}
function devScreen() {
  const s = session;
  if (s.view === V.TEACHING) return 'teach';
  if (s.view === V.COMPLETE) return 'done';
  const p = part().id;
  if (s.view === V.INTRO || s.view === V.TIMEOUT) return `${p}:intro`;
  if (s.view === V.RESULT || s.view === V.REPLY) return `${p}:${s.selectedChoice}`;
  if (s.view === V.CHECKLIST) return `${p}:check`;
  if (s.view === V.MODEL) return `${p}:model`;
  if (s.view === V.INPUT) return `${p}:${s.inputMode === 'type' ? 'type' : 'speak'}`;
  return `${p}:choose`;
}

// ---------- end of the stage ----------
function finish() {
  reset(); // the recording and the draft are gone: nothing of the learner's is kept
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
  const p = part();
  switch (act) {
    case 'narrate':
      toggle('narrator', () => audio.play('narrator', NARRATION.audio));
      break;
    case 'start':
      dispatch({ type: 'START' });
      break;
    case 'continue':
      dispatch({ type: 'CONTINUE', sessionId: id });
      break;
    case 'select':
      dispatch({ type: 'SELECT', choiceId: value, sessionId: id });
      break;
    case 'retry':
      dispatch({ type: 'RETRY', sessionId: id });
      break;
    case 'next':
      dispatch({ type: 'NEXT', sessionId: id });
      break;
    case 'replay-line':
      // only when the story is not waiting on a line of its own
      if ([V.CHOICE, V.RESULT, V.INPUT, V.CHECKLIST, V.MODEL].includes(session.view) && session.recording !== 'recording' && audioOf(value)) toggle(`line:${value}`, () => audio.play(`line:${value}`, audioOf(value)));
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
      if (recorder.has(CLIP) && session.recording !== 'recording') toggle('mine', () => audio.playUrl('mine', recorder.urlFor(CLIP)));
      break;
    case 'play-model':
      if (session.view === V.MODEL) toggle('model', () => audio.play('model', p.model.audio));
      break;
    case 'submit':
      dispatch({ type: 'SUBMIT', sessionId: id });
      break;
    case 'skip-response':
      dispatch({ type: 'SKIP_RESPONSE', sessionId: id });
      break;
    case 'tick':
      dispatch({ type: 'TICK', index: Number(value), sessionId: id });
      break;
    case 'show-model':
      dispatch({ type: 'SHOW_MODEL', sessionId: id });
      break;
    case 'restart':
      dispatch({ type: 'RESTART_PART' });
      break;
    case 'replay':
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
const onVisibility = () => {
  if (document.hidden) {
    abandonRecording('hidden'); // never record a hidden page
    audio.stop(); // a line the story was waiting on is played again on return
  } else {
    last = performance.now();
    tick();
    if (flow?.pending && flow.sid === sid()) flow.run();
  }
};
document.addEventListener('visibilitychange', onVisibility);
const onLeave = () => {
  audio.stop();
  recorder.cancel();
  recorder.clear();
};
window.addEventListener('pagehide', onLeave);

// ---------- the one clock ----------
let last = performance.now();
function tick() {
  const now = performance.now();
  const dt = Math.min(1000, Math.max(0, now - last));
  last = now;

  // the three minutes for this part: read from the deadline, so time away still counts
  if (isTimed(session) && partClock.armed()) {
    const left = partClock.remaining();
    if (left <= 0) return void dispatch({ type: 'TIMEOUT' });
    if (left <= WARN_AT_MS && !warned && limitMs > WARN_AT_MS) {
      warned = true;
      ui.timeWarn('30 seconds left for this part');
      ui.announce('30 seconds left for this part.');
    }
  }
  if (document.hidden) return;
  if (wait && wait.sid === sid()) {
    wait.left -= dt;
    if (wait.left <= 0) {
      const then = wait.then;
      wait = null;
      then();
    }
  }
  if (session.recording === 'recording' && !recBusy) {
    const el = recWatch.elapsed();
    const s = Math.floor(el / 1000);
    ui.setRecTime(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
    if (el >= capMs) stopRecording(); // the cap ends it quietly; what was recorded is kept
  }
}
let raf = 0;
function frame() {
  tick();
  raf = requestAnimationFrame(frame);
}
// Frames stop in a hidden tab; this keeps the part limit honest there. It only
// calls tick(), which reads the clock, so time can never be counted twice.
const beat = setInterval(tick, 500);

// ---------- go ----------
ui.setStatus('Story');
draw();
raf = requestAnimationFrame(frame);

// For the host page, the dev menu and tests. Read-only: no text or audio is exposed.
window.stage5 = {
  guide: guide.state,
  jump: devJump,
  screen: devScreen,
  /** Releases listeners, clocks, sound, the microphone and the recording. */
  unmount() {
    cancelAnimationFrame(raf);
    guide.destroy();
    clearInterval(beat);
    reset();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', onLeave);
  },
  getState: () => ({
    view: session.view,
    part: part().id,
    partIndex: session.partIndex,
    sessionId: session.sessionId,
    selectedChoice: session.selectedChoice,
    attemptCount: session.attemptCount,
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
    audioStatus: view.playing ? 'playing' : 'idle',
    playing: view.playing,
    micActive: recorder.micActive(),
    clips: recorder.count(),
    remainingMs: partClock.armed() ? Math.round(partClock.remaining()) : null,
  }),
};

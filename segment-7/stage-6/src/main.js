// The controller for Stage 6. It owns the session, sends events to the state
// machine, and starts sound and recording when asked. The header (shared lesson
// kit) holds the stage timer, Pause, Listen and Hint; screens move on by
// themselves once Sana's message or a model has been heard, or once the feedback
// has had time to be read (there is no Next or Continue inside the stage).
// Every asynchronous step carries the attempt it belongs to, so nothing late can
// move a restarted screen.
//
// Nothing the learner says leaves this page. Clips are held in memory, never
// uploaded, recognised or scored, and are deleted when a card is retried or
// finished, when the stage starts again, at the end, and when the page is left.

import { TITLE, NARRATION, TAGS, SANA, TARGETS, CARDS, FIND, SORT, SPEAK, SPEAK_INSTRUCTION, INSTRUCTION, COPY, TIMING, MAX_SELECTED } from './content.js';
import { P, initialSession, transition, target, tagDone } from './state-machine.js';
import { createAudio, imageUrl } from './audio.js';
import { createUI, feedbackFor, speakCheck } from './ui.js';
import { readTime } from '../../../shared/lesson/lesson.js';
import { createRecorder } from '../../src/recorder.js'; // the plain local recorder Stage 1 uses
import { markDone } from '../../src/stages.js';
import { createGuide } from '../../src/guide.js';
import { MOUTH } from './mouth-cues.js';

// Development switches (not shown to learners): ?silent=1 ignores the sound
// files; ?limit=20 sets the stage timer in seconds; ?read=300 shortens how long
// feedback stays (ms); ?cap=3000 the clip cap (ms); ?fakeMic=1 uses a stand-in recorder.
const params = new URLSearchParams(window.location.search);
const num = (key, fallback) => (Number(params.get(key)) > 0 ? Number(params.get(key)) : fallback);
const limitS = num('limit', TIMING.stageLimitS);
const capMs = num('cap', TIMING.clipCapMs);
const readMs = (text) => num('read', readTime(text));
const BACK = window.lessonConfig?.backUrl || '../path.html';
const CLIP = 'mine';

const view = { audio: { id: null, paused: false }, sound: {}, canListen: false };
const audio = createAudio({
  silent: params.get('silent') === '1',
  onChange(state) {
    view.audio = state;
    draw();
  },
});
view.sound.narrator = audio.has(NARRATION.audio);
view.sound.sana = audio.has(SANA.voice.audio);
for (const t of Object.values(TAGS)) view.sound[`ex:${t.id}`] = audio.has(t.example.audio);
for (const c of CARDS) view.sound[`model:${c.id}`] = audio.has(c.model.audio);

const recorder = createRecorder({ fake: params.get('fakeMic') === '1' });
const ui = createUI(document.getElementById('app'), {
  onAction,
  onSelect,
  backUrl: BACK,
  imageUrl,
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
const guide = createGuide({ root: document.getElementById('app'), media: audio.media, mouth: MOUTH }); // the narrator from Segment 3

let session = initialSession();
let recFor = 0; // ms of the recording in progress
let recBusy = false;
let heldForMic = false; // the timer is held while the browser asks about the microphone
let completeSent = false;
let devJumping = false;

const mine = () => session.attemptId;
const card = () => CARDS[session.cardIndex];
const clock = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
function draw() {
  const s = session;
  view.canListen = s.phase === P.TEACH ? view.sound.narrator : [P.LISTEN, P.HIGHLIGHT, P.CLASSIFY].includes(s.phase) ? view.sound.sana : s.phase === P.SPEAK && s.modelShown;
  ui.render(s, view);
}

// ---------- events in, effects out ----------
function dispatch(ev) {
  const prev = session;
  const next = transition(prev, ev);
  if (next === prev) return false;
  session = next;
  react(prev, next);
  return true;
}

function dropClip() {
  recorder.cancel();
  recorder.clear(); // the clip and its object URL are released
  recFor = 0;
  recBusy = false;
}

function react(prev, next) {
  const moved = prev.phase !== next.phase || prev.attemptId !== next.attemptId;
  const leftScreen = moved && !(prev.phase === P.LISTEN && next.phase === P.HIGHLIGHT);
  const newWord = next.phase === P.CLASSIFY && (prev.phase !== P.CLASSIFY || prev.tagIndex !== next.tagIndex);
  if (leftScreen || newWord) {
    line = null; // sound and a wait to move on never carry over to another screen
    audio.stop();
    lesson.cancelWaits();
  }

  if (next.phase === P.TEACH && moved) {
    dropClip();
    if (!devJumping) playLine('narrator', NARRATION.audio, NARRATION.text, null); // heard once on arrival if the browser allows; Start never waits for it
  } else if (next.phase === P.LISTEN && moved) {
    if (!devJumping) {
      lesson.timer.start(); // the stage timer starts with Sana's message
      playSana();
    }
    ui.announce(`A voice message from ${SANA.name}.`);
  } else if (next.phase === P.HIGHLIGHT) {
    if (prev.phase !== P.HIGHLIGHT) ui.announce(`${INSTRUCTION} Choose the ${MAX_SELECTED} joining words. Then choose Check.`);
    else if (next.highlightResult && !prev.highlightResult) {
      const fb = feedbackFor(next);
      ui.announce(fb.text);
      const id = next.attemptId;
      lesson.after(readMs(fb.text), () => dispatch({ type: 'TO_CLASSIFY', attemptId: id })); // no Continue: classifying comes by itself
    } else if (next.limitNote && !prev.limitNote) ui.announce(FIND.limit);
    else if (next.highlightAttempts > prev.highlightAttempts) ui.announce(`${FIND.retry(next.highlightKept)} Hint is open.`);
    else if (next.hintVisible && !prev.hintVisible) ui.announce(TARGETS.find((t) => t.id === next.highlightHint).hint);
  } else if (next.phase === P.CLASSIFY) {
    const t = target(next);
    if (newWord) ui.announce(SORT.ask(t.word));
    else if (tagDone(next) && !tagDone(prev)) {
      ui.announce(t.feedback);
      const id = next.attemptId;
      const at = next.tagIndex;
      lesson.after(readMs(t.feedback), () => session.tagIndex === at && dispatch({ type: 'NEXT_TAG', attemptId: id }));
    } else if (next.tagTried.length > prev.tagTried.length) ui.announce(`${SORT.retry} Hint is open.`);
    else if (next.tagHint && !prev.tagHint) ui.announce(SORT.hint);
  } else if (next.phase === P.SPEAK) {
    const c = CARDS[next.cardIndex];
    if (moved) {
      dropClip(); // a finished card's clip is not kept
      ui.announce(`${SPEAK_INSTRUCTION} ${c.a} ${c.b}`);
    } else if (prev.retryUsed !== next.retryUsed) {
      line = null;
      audio.stop();
      lesson.cancelWaits();
      dropClip(); // Try again replaces the earlier clip
      ui.announce(SPEAK.idle);
    } else if (next.modelShown && !prev.modelShown) {
      ui.announce(`${SPEAK.modelLabel}: ${c.model.text} ${speakCheck(c)}`);
      if (!devJumping) playModel();
    } else if (next.micNote && prev.micNote !== next.micNote) ui.announce(SPEAK.mic[next.micNote]);
    else if (prev.recordingState !== next.recordingState) ui.announce({ recording: 'Recording.', recorded: SPEAK.recorded, aloud: SPEAK.aloud, starting: SPEAK.starting, idle: '' }[next.recordingState]);
    // after an attempt the model comes by itself
    if ((next.recordingState === 'recorded' || next.recordingState === 'aloud') && !next.modelShown && !devJumping) {
      dispatch({ type: 'SHOW_MODEL', attemptId: next.attemptId });
      return;
    }
    // the timer does not run while the browser is asking about the microphone
    if (next.recordingState === 'starting' && prev.recordingState !== 'starting') {
      heldForMic = lesson.timer.running;
      lesson.timer.stop();
    } else if (prev.recordingState === 'starting' && next.recordingState !== 'starting' && heldForMic) {
      heldForMic = false;
      lesson.timer.start();
    }
  } else if (next.phase === P.COMPLETE && moved) {
    finish();
  }
  draw();
}

// ---------- a line that leads on ----------
// A line plays; once it has been heard (or, without sound, once it has had time
// to be read) its next step runs. A line stopped by Pause is played again from
// the start on Resume; a line the learner stops leads on straight away.
let line = null;
let lineRun = 0;
function playLine(id, src, text, then, afterMs = 600) {
  const run = ++lineRun;
  line = { id, src, text, then, afterMs, run };
  audio.play(id, src).then((how) => {
    if (line?.run !== run) return; // another line, or another screen, took over
    if (how === 'stopped' && lesson.isPaused()) return; // played again on Resume
    line = null;
    if (then) lesson.after(how === 'ended' ? afterMs : how === 'stopped' ? 400 : readMs(text), then);
  });
}
function playSana() {
  const id = mine();
  const leadOn = session.phase === P.LISTEN ? () => dispatch({ type: 'TO_HIGHLIGHT', attemptId: id }) : null; // the words become choosable once she has finished
  playLine('sana', SANA.voice.audio, SANA.voice.text, leadOn, TIMING.afterVoiceMs);
}
function playModel() {
  const c = card();
  const id = mine();
  const check = speakCheck(c);
  playLine(`model:${c.id}`, c.model.audio, `${c.model.text} ${check}`, () => dispatch({ type: 'CARD_DONE', attemptId: id }), readMs(check));
}

// ---------- header buttons ----------
function onPause() {
  if (lesson.timer.left <= 0) line = null; // "Time is up": nothing carries on behind the pop-up
  audio.stop(); // otherwise a line in hand is played again on Resume
  abandonRecording(document.hidden ? 'hidden' : 'paused'); // a recording in progress is discarded
}
function onResume() {
  if (!line) return;
  const { id, src, text, then, afterMs } = line;
  playLine(id, src, text, then, afterMs);
}
function listen() {
  const s = session;
  if (view.audio.id && view.audio.id !== 'mine' && !view.audio.paused) {
    if (s.phase === P.LISTEN || (s.phase === P.SPEAK && s.modelShown)) {
      // what is playing now leads on: start it again rather than stop it
      return s.phase === P.LISTEN ? playSana() : playModel();
    }
    return audio.stop();
  }
  if (s.phase === P.TEACH) playLine('narrator', NARRATION.audio, NARRATION.text, null);
  else if ([P.LISTEN, P.HIGHLIGHT, P.CLASSIFY].includes(s.phase)) playSana();
  else if (s.phase === P.SPEAK && s.modelShown) {
    lesson.cancelWaits(); // the card waits for the model again
    playModel();
  }
}
/** The Hint button (after a first wrong try): the place to look is marked and the hint is in the bar. */
function hint() {
  dispatch({ type: 'SHOW_HINT', attemptId: mine() });
  ui.flashHint();
}
/** Time is up, or "Start again" in the pause pop-up: the whole stage starts again. */
function restartStage() {
  line = null;
  audio.stop();
  lesson.cancelWaits();
  dropClip();
  heldForMic = false;
  const prev = session;
  session = initialSession();
  react({ ...prev, phase: 'restart', attemptId: -1 }, session);
}

// ---------- choosing words (tap, drag or keyboard, through Stage 4's highlighter) ----------
function onSelect(ids) {
  dispatch({ type: 'SELECT_TOKENS', ids, attemptId: mine() });
  draw(); // also repaints when a fifth word was refused
}

// ---------- sound ----------
function toggle(id, start) {
  if (view.audio.id === id) audio.stop();
  else start();
}
/** The voice message's own play/pause button. */
function voice() {
  if (view.audio.id !== 'sana') playSana();
  else if (view.audio.paused) audio.resume();
  else audio.pause();
}

// ---------- recording: only after a tap on the microphone ----------
async function startRecording() {
  if (!dispatch({ type: 'REC_START', attemptId: mine() })) return;
  const id = mine();
  line = null;
  audio.stop(); // never record over our own sound
  const still = () => id === mine() && session.phase === P.SPEAK && session.recordingState === 'starting';
  const answer = recorder.supported() ? await recorder.requestPermission() : 'unsupported';
  if (!still()) return;
  if (answer !== 'granted') return void dispatch({ type: 'REC_FAIL', reason: answer === 'denied' ? 'denied' : 'unsupported', attemptId: id });
  const ok = await recorder.start();
  if (!still()) {
    if (ok) recorder.cancel();
    return;
  }
  if (!ok) return void dispatch({ type: 'REC_FAIL', reason: 'failed', attemptId: id });
  recFor = 0;
  dispatch({ type: 'REC_READY', attemptId: id });
}
/** "Done": the recording ends, the clip is kept, and the model follows by itself. */
async function stopRecording() {
  if (recBusy || session.recordingState !== 'recording') return;
  recBusy = true;
  const id = mine();
  const ok = await recorder.stop(CLIP, true);
  recBusy = false;
  dispatch({ type: 'REC_DONE', ok, attemptId: id });
}
function abandonRecording(reason) {
  if (session.recordingState !== 'starting' && session.recordingState !== 'recording') return;
  recorder.cancel();
  recFor = 0;
  dispatch({ type: 'REC_FAIL', reason, attemptId: mine() });
}
/** "Play mine" while the card waits to move on: the wait starts again once the clip has finished. */
async function playMine() {
  if (!recorder.has(CLIP)) return;
  if (view.audio.id === 'mine') return audio.stop();
  line = null;
  lesson.cancelWaits();
  const id = mine();
  await audio.playUrl('mine', recorder.urlFor(CLIP));
  if (id !== mine() || !session.modelShown || line || lesson.timer.left <= 0) return; // another card, a line took over, or time is up
  lesson.after(readMs(speakCheck(card())), () => dispatch({ type: 'CARD_DONE', attemptId: id })); // held while paused
}

// ---------- dev menu ----------
function devJump(targetId) {
  let s = initialSession();
  const send = (...evs) => evs.forEach((e) => (s = transition(s, typeof e === 'string' ? { type: e } : e)));
  const all = { type: 'SELECT_TOKENS', ids: TARGETS.map((t) => t.token) };
  const toClassify = () => send('START', 'TO_HIGHLIGHT', all, 'CHECK', 'TO_CLASSIFY');
  const sortAll = () => TARGETS.forEach((t) => send({ type: 'TAG', tag: t.tag }, 'NEXT_TAG'));
  const aloud = () => send('REC_START', { type: 'REC_FAIL', reason: 'unsupported' }, 'ALOUD', 'SHOW_MODEL');
  const steps = {
    teach: () => {},
    listen: () => send('START'),
    highlight: () => send('START', 'TO_HIGHLIGHT'),
    found: () => send('START', 'TO_HIGHLIGHT', all, 'CHECK'),
    classify: toClassify,
    'classify:3': () => {
      toClassify();
      TARGETS.slice(0, 2).forEach((t) => send({ type: 'TAG', tag: t.tag }, 'NEXT_TAG'));
    },
    done: () => {
      toClassify();
      sortAll();
      CARDS.forEach(() => {
        aloud();
        send('CARD_DONE');
      });
    },
  };
  const m = /^card:(\d)(:model)?$/.exec(targetId);
  if (m) {
    toClassify();
    sortAll();
    for (let k = 1; k < Number(m[1]); k++) {
      aloud();
      send('CARD_DONE');
    }
    if (m[2]) aloud();
  } else if (steps[targetId]) steps[targetId]();
  else return;
  devJumping = true;
  const prev = session;
  session = s;
  line = null;
  audio.stop();
  lesson.cancelWaits();
  dropClip();
  react({ ...prev, phase: 'dev', attemptId: -1 }, s);
  devJumping = false;
}
function devScreen() {
  const s = session;
  if (s.phase === P.HIGHLIGHT) return s.highlightResult ? 'found' : 'highlight';
  if (s.phase === P.CLASSIFY) return s.tagIndex >= 2 ? 'classify:3' : 'classify';
  if (s.phase === P.SPEAK) return `card:${s.cardIndex + 1}${s.modelShown ? ':model' : ''}`;
  if (s.phase === P.COMPLETE) return 'done';
  return s.phase;
}

// ---------- end of the stage ----------
function finish() {
  line = null;
  audio.stop();
  dropClip();
  lesson.timer.stop();
  ui.announce(`${COPY.completeTitle}. ${COPY.complete}`);
  if (devJumping) return;
  markDone('stage6');
  if (completeSent) return; // fires once
  completeSent = true;
  // No audio or learner content is included: only that the stage was finished.
  const detail = { stage: 6, completed: true };
  window.dispatchEvent(new CustomEvent('activityComplete', { detail: { activity: 'join-your-ideas', ...detail } }));
  try {
    (window.lessonConfig?.onStageComplete || window.onStageComplete)?.(detail);
    window.lessonConfig?.onComplete?.({ activity: 'join-your-ideas', ...detail });
  } catch {
    /* a host error must not break the stage */
  }
}

// ---------- taps ----------
function onAction(act, value) {
  const id = mine();
  switch (act) {
    case 'example':
      if (TAGS[value]) toggle(`ex:${value}`, () => audio.play(`ex:${value}`, TAGS[value].example.audio));
      break;
    case 'start':
      dispatch({ type: 'START' });
      break;
    case 'voice':
      voice();
      break;
    case 'voice-again':
      playSana();
      break;
    case 'check':
      dispatch({ type: 'CHECK', attemptId: id });
      break;
    case 'tag':
      dispatch({ type: 'TAG', tag: value, attemptId: id });
      break;
    case 'rec-start':
      startRecording();
      break;
    case 'rec-stop':
      stopRecording();
      break;
    case 'aloud':
      dispatch({ type: 'ALOUD', attemptId: id });
      break;
    case 'play-mine':
      playMine();
      break;
    case 'try-again':
      dispatch({ type: 'TRY_AGAIN', attemptId: id });
      break;
    case 'replay':
      lesson.timer.reset();
      dispatch({ type: 'REPLAY' });
      break;
    case 'exit':
      window.dispatchEvent(new CustomEvent('activityContinue', { detail: { activity: 'join-your-ideas' } }));
      window.location.href = window.lessonConfig?.nextActivityUrl || BACK;
      break;
    default:
  }
}

// ---------- hidden page, leaving ----------
// (a hidden page also opens the Pause pop-up, which stops the timer, the sound and any recording: the lesson kit)
const onVisibility = () => {
  if (document.hidden) abandonRecording('hidden'); // never record a hidden page, even with the pop-up already open
  last = performance.now();
};
document.addEventListener('visibilitychange', onVisibility);
const onLeave = () => {
  audio.stop();
  dropClip();
};
window.addEventListener('pagehide', onLeave);

// ---------- the one frame loop ----------
let last = performance.now();
let raf = 0;
function frame(now) {
  const dt = Math.min(250, Math.max(0, now - last)); // a long gap (hidden tab) is not counted
  last = now;
  if (!document.hidden && !lesson.isPaused()) {
    const p = audio.progress();
    if (view.audio.id === 'sana' && p) ui.setVoice(p.at / p.of, clock(p.at * 1000));
    else if (view.audio.id !== 'sana' && view.sound.sana) ui.setVoice(0, '0:00');

    if (session.recordingState === 'recording' && !recBusy) {
      recFor += dt;
      ui.setRecTime(clock(recFor));
      if (recFor >= capMs) stopRecording(); // the cap ends it quietly; the clip is kept
    }
  }
  raf = requestAnimationFrame(frame);
}

// ---------- go ----------
document.title = TITLE;
draw();
playLine('narrator', NARRATION.audio, NARRATION.text, null);
raf = requestAnimationFrame(frame);

// For the host page, the dev menu and tests. Read-only: no audio is exposed.
window.stage6 = {
  guide: guide.state,
  jump: devJump,
  screen: devScreen,
  unmount() {
    cancelAnimationFrame(raf);
    guide.destroy();
    audio.stop();
    dropClip();
    ui.destroy();
    lesson.destroy();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', onLeave);
  },
  getState: () => ({
    phase: session.phase,
    attemptId: session.attemptId,
    task1Done: session.task1Done,
    selectedTokenIds: [...session.selectedTokenIds],
    highlightAttempts: session.highlightAttempts,
    highlightResult: session.highlightResult,
    hintVisible: session.hintVisible,
    tagIndex: session.tagIndex,
    tagAttemptsById: { ...session.tagAttemptsById },
    tagResults: { ...session.tagResults },
    tagHint: session.tagHint,
    cardIndex: session.cardIndex,
    completedCards: [...session.completedCards],
    retryUsed: session.retryUsed,
    recordingState: session.recordingState,
    micNote: session.micNote,
    modelShown: session.modelShown,
    playing: view.audio.id,
    voicePaused: view.audio.paused,
    micActive: recorder.micActive(),
    clips: recorder.count(),
    timeLeftS: Math.round(lesson.timer.left),
    timerRunning: lesson.timer.running,
    paused: lesson.isPaused(),
    hintShown: !lesson.els.hint.hidden,
  }),
};

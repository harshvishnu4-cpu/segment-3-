// The controller for Stage 6. It owns the session, sends events to the state
// machine, and starts sound and recording when asked. One frame loop adds up
// active time for the two task limits: it does not run while the page is hidden
// or while the browser is asking about the microphone. Every asynchronous step
// carries the attempt it belongs to, so nothing late can move a restarted task.
//
// Nothing the learner says leaves this page. Clips are held in memory, never
// uploaded, recognised or scored, and are deleted when a card is retried or
// finished, when Task 2 restarts, at the end, and when the page is left.

import { TITLE, NARRATION, TAGS, SANA, TARGETS, CARDS, FIND, SORT, SPEAK, SPEAK_INSTRUCTION, INSTRUCTION, COPY, TIMING, MAX_SELECTED } from './content.js';
import { P, initialSession, transition, target, tagDone, inTask1, inTask2 } from './state-machine.js';
import { createAudio, imageUrl } from './audio.js';
import { createUI } from './ui.js';
import { createRecorder } from '../../src/recorder.js'; // the plain local recorder Stage 1 uses
import { markDone } from '../../src/stages.js';
import { createGuide } from '../../src/guide.js';
import { MOUTH } from './mouth-cues.js';

// Development switches (not shown to learners): ?silent=1 ignores the sound
// files; ?task1=6000 and ?task2=6000 shorten the two limits (ms); ?cap=3000 the
// clip cap; ?fakeMic=1 uses a stand-in recorder.
const params = new URLSearchParams(window.location.search);
const num = (key, fallback) => (Number(params.get(key)) > 0 ? Number(params.get(key)) : fallback);
const task1Ms = num('task1', TIMING.task1Ms);
const task2Ms = num('task2', TIMING.task2Ms);
const capMs = num('cap', TIMING.clipCapMs);
const BACK = window.lessonConfig?.backUrl || '../path.html';
const CLIP = 'mine';

const view = { audio: { id: null, paused: false }, sound: {} };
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
const ui = createUI(document.getElementById('app'), { onAction, onSelect, backUrl: BACK, imageUrl });
const guide = createGuide({ root: document.getElementById('app'), media: audio.media, mouth: MOUTH }); // the narrator from Segment 3

let session = initialSession();
let task1Elapsed = 0; // active ms in listen + highlight + classify
let task2Elapsed = 0; // active ms on the speaking cards
let recFor = 0; // ms of the recording in progress
let recBusy = false;
let completeSent = false;
let devJumping = false;

const mine = () => session.attemptId;
const draw = () => ui.render(session, view);
const card = () => CARDS[session.cardIndex];
const clock = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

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
  const leftScreen = moved && !(prev.phase === P.LISTEN && next.phase === P.HIGHLIGHT); // the voice message may carry on into the finding screen
  if (leftScreen) audio.stop();
  ui.setStatus({ [P.TEACH]: 'Story', [P.LISTEN]: 'Listen', [P.HIGHLIGHT]: 'Find 4 words', [P.CLASSIFY]: `Word ${next.tagIndex + 1} of ${TARGETS.length}`, [P.SPEAK]: `Card ${next.cardIndex + 1} of ${CARDS.length}`, [P.LAPSE]: '', [P.COMPLETE]: 'Done' }[next.phase]);

  if (next.phase === P.TEACH && moved) {
    dropClip();
    task1Elapsed = task2Elapsed = 0;
  } else if (next.phase === P.LISTEN && moved) {
    task1Elapsed = 0; // Task 1's time starts when the voice message opens
    ui.announce(`A voice message from ${SANA.name}. ${INSTRUCTION}`);
  } else if (next.phase === P.HIGHLIGHT) {
    if (prev.phase !== P.HIGHLIGHT) ui.announce(`Choose the ${MAX_SELECTED} joining words. Then choose Check.`);
    else if (next.highlightResult && !prev.highlightResult) ui.announce(next.highlightResult === 'correct' ? FIND.right : FIND.reveal);
    else if (next.limitNote && !prev.limitNote) ui.announce(FIND.limit);
    else if (next.highlightAttempts > prev.highlightAttempts) ui.announce(FIND.retry);
    else if (next.hintVisible && !prev.hintVisible) ui.announce(TARGETS.find((t) => t.id === next.highlightHint).hint);
  } else if (next.phase === P.CLASSIFY) {
    const t = target(next);
    if (prev.phase !== P.CLASSIFY || prev.tagIndex !== next.tagIndex) ui.announce(SORT.ask(t.word));
    else if (tagDone(next) && !tagDone(prev)) ui.announce(t.feedback);
    else if (next.tagTried.length > prev.tagTried.length) ui.announce(`${SORT.retry} ${SORT.hint}`);
  } else if (next.phase === P.SPEAK) {
    const c = CARDS[next.cardIndex];
    if (moved) {
      dropClip(); // a finished card's clip is not kept
      if (prev.phase !== P.SPEAK) task2Elapsed = prev.phase === P.LAPSE || prev.phase === P.CLASSIFY ? 0 : task2Elapsed;
      ui.announce(`${SPEAK_INSTRUCTION} ${c.a} ${c.b}`);
    } else if (prev.retryUsed !== next.retryUsed) {
      dropClip(); // Try again replaces the earlier clip
      ui.announce(SPEAK.idle);
    } else if (next.micNote && prev.micNote !== next.micNote) ui.announce(SPEAK.mic[next.micNote]);
    else if (next.modelShown && !prev.modelShown) ui.announce(`${c.model.text} ${SPEAK.check}`);
    else if (prev.recordingState !== next.recordingState) ui.announce({ recording: 'Recording.', recorded: SPEAK.recorded, aloud: SPEAK.aloud, starting: SPEAK.starting, idle: '' }[next.recordingState]);
  } else if (next.phase === P.LAPSE && moved) {
    dropClip();
    ui.announce(next.lapseOf === 1 ? `${COPY.lapse1Title}. ${COPY.lapse1}` : `${COPY.lapse2Title}. ${COPY.lapse2}`);
  } else if (next.phase === P.COMPLETE && moved) {
    finish();
  }
  draw();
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
function voice() {
  if (view.audio.id !== 'sana') audio.play('sana', SANA.voice.audio);
  else if (view.audio.paused) audio.resume();
  else audio.pause();
}

// ---------- recording: only after a tap on the microphone ----------
async function startRecording() {
  if (session.recordingState === 'recorded') dropClip(); // recording again replaces the take
  if (!dispatch({ type: 'REC_START', attemptId: mine() })) return;
  const id = mine();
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
  dispatch({ type: 'REC_FAIL', reason, attemptId: mine() });
}

// ---------- dev menu ----------
function devJump(targetId) {
  let s = initialSession();
  const send = (...evs) => evs.forEach((e) => (s = transition(s, typeof e === 'string' ? { type: e } : e)));
  const all = { type: 'SELECT_TOKENS', ids: TARGETS.map((t) => t.token) };
  const sortAll = () => TARGETS.forEach((t) => send({ type: 'TAG', tag: t.tag }, 'NEXT_TAG'));
  const steps = {
    teach: () => {},
    listen: () => send('START'),
    highlight: () => send('START', 'TO_HIGHLIGHT'),
    found: () => send('START', 'TO_HIGHLIGHT', all, 'CHECK'),
    classify: () => send('START', 'TO_HIGHLIGHT', all, 'CHECK', 'TO_CLASSIFY'),
    'classify:3': () => {
      send('START', 'TO_HIGHLIGHT', all, 'CHECK', 'TO_CLASSIFY');
      TARGETS.slice(0, 2).forEach((t) => send({ type: 'TAG', tag: t.tag }, 'NEXT_TAG'));
    },
    done: () => {
      send('START', 'TO_HIGHLIGHT', all, 'CHECK', 'TO_CLASSIFY');
      sortAll();
      send({ type: 'LAPSE', task: 2 }, 'CONTINUE_ANYWAY');
    },
  };
  const m = /^card:(\d)(:model)?$/.exec(targetId);
  if (m) {
    send('START', 'TO_HIGHLIGHT', all, 'CHECK', 'TO_CLASSIFY');
    sortAll();
    for (let k = 1; k < Number(m[1]); k++) send('REC_START', { type: 'REC_FAIL', reason: 'unsupported' }, 'ALOUD', 'SHOW_MODEL', 'CARD_DONE');
    if (m[2]) send('REC_START', { type: 'REC_FAIL', reason: 'unsupported' }, 'ALOUD', 'SHOW_MODEL');
  } else if (steps[targetId]) steps[targetId]();
  else return;
  devJumping = true;
  const prev = session;
  session = s;
  audio.stop();
  dropClip();
  react({ ...prev, phase: 'dev', attemptId: -1 }, s);
  devJumping = false;
  task1Elapsed = task2Elapsed = 0;
}
function devScreen() {
  const s = session;
  if (s.phase === P.HIGHLIGHT) return s.highlightResult ? 'found' : 'highlight';
  if (s.phase === P.CLASSIFY) return s.tagIndex >= 2 ? 'classify:3' : 'classify';
  if (s.phase === P.SPEAK) return `card:${s.cardIndex + 1}${s.modelShown ? ':model' : ''}`;
  if (s.phase === P.COMPLETE) return 'done';
  return s.phase === P.LAPSE ? 'listen' : s.phase;
}

// ---------- end of the stage ----------
function finish() {
  audio.stop();
  dropClip();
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
    case 'narrate':
      toggle('narrator', () => audio.play('narrator', NARRATION.audio));
      break;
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
      audio.play('sana', SANA.voice.audio);
      break;
    case 'to-highlight':
      dispatch({ type: 'TO_HIGHLIGHT', attemptId: id });
      break;
    case 'check':
      dispatch({ type: 'CHECK', attemptId: id });
      break;
    case 'to-classify':
      dispatch({ type: 'TO_CLASSIFY', attemptId: id });
      break;
    case 'tag':
      dispatch({ type: 'TAG', tag: value, attemptId: id });
      break;
    case 'next-tag':
      dispatch({ type: 'NEXT_TAG', attemptId: id });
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
      if (recorder.has(CLIP)) toggle('mine', () => audio.playUrl('mine', recorder.urlFor(CLIP)));
      break;
    case 'model': {
      // the model is heard, and its words shown, only when the learner asks
      const c = card();
      dispatch({ type: 'SHOW_MODEL', attemptId: id });
      if (session.modelShown) toggle(`model:${c.id}`, () => audio.play(`model:${c.id}`, c.model.audio));
      break;
    }
    case 'try-again':
      dispatch({ type: 'TRY_AGAIN', attemptId: id });
      break;
    case 'card-done':
      dispatch({ type: 'CARD_DONE', attemptId: id });
      break;
    case 'restart-task':
      dispatch({ type: 'RESTART_TASK' });
      break;
    case 'continue-anyway':
      dispatch({ type: 'CONTINUE_ANYWAY' });
      break;
    case 'replay':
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
const onVisibility = () => {
  if (document.hidden) {
    abandonRecording('hidden'); // never record a hidden page
    audio.stop();
  }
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
  if (!document.hidden) {
    const p = audio.progress();
    if (view.audio.id === 'sana' && p) ui.setVoice(p.at / p.of, clock(p.at * 1000));
    else if (view.audio.id !== 'sana' && view.sound.sana) ui.setVoice(0, '0:00');

    if (session.recordingState === 'recording' && !recBusy) {
      recFor += dt;
      ui.setRecTime(clock(recFor));
      if (recFor >= capMs) stopRecording(); // the cap ends it quietly; the clip is kept
    }
    // the two limits: active time only, and not while the browser is asking about the microphone
    if (inTask1(session)) {
      task1Elapsed += dt;
      if (task1Elapsed >= task1Ms) dispatch({ type: 'LAPSE', task: 1 });
    } else if (inTask2(session) && session.recordingState !== 'starting') {
      task2Elapsed += dt;
      if (task2Elapsed >= task2Ms) dispatch({ type: 'LAPSE', task: 2 });
    }
  }
  raf = requestAnimationFrame(frame);
}

// ---------- go ----------
document.title = TITLE;
ui.setStatus('Story');
draw();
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
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', onLeave);
  },
  getState: () => ({
    phase: session.phase,
    attemptId: session.attemptId,
    task1Done: session.task1Done,
    lapseOf: session.lapseOf,
    selectedTokenIds: [...session.selectedTokenIds],
    highlightAttempts: session.highlightAttempts,
    highlightResult: session.highlightResult,
    hintVisible: session.hintVisible,
    tagIndex: session.tagIndex,
    tagAttemptsById: { ...session.tagAttemptsById },
    tagResults: { ...session.tagResults },
    cardIndex: session.cardIndex,
    completedCards: [...session.completedCards],
    retryUsed: session.retryUsed,
    recordingState: session.recordingState,
    micNote: session.micNote,
    modelShown: session.modelShown,
    playing: view.audio.id,
    paused: view.audio.paused,
    micActive: recorder.micActive(),
    clips: recorder.count(),
    task1Elapsed: Math.round(task1Elapsed),
    task2Elapsed: Math.round(task2Elapsed),
  }),
};

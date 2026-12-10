// The controller for Stage 7. It owns the session, sends events to the state
// machine, and saves progress on this device. The header (shared lesson kit)
// holds the stage timer, Pause, Listen and Hint. There is no Next or Continue
// inside the stage: after the fourth reply the comparison comes by itself, and
// the Room 12 end card follows once the comparison has had time to be read.
// Only the end card keeps its way out (Continue).
//
// What the learner writes stays on this device: it is kept in localStorage
// under segment7.stage7.v1 so a reload does not lose it, and it is never sent
// anywhere. There is no microphone, no speech and no scoring in this stage.

import { TITLE, TURNS, TIMING, STORE_KEY, COPY, END, SANA, INSTRUCTION, chipText, hintText } from './content.js';
import { P, initialSession, transition, messagesOf, restore } from './state-machine.js';
import { createAudio, imageUrl } from './audio.js';
import { createStore } from './storage.js';
import { createUI, feedbackFor } from './ui.js';
import { readTime } from '../../../shared/lesson/lesson.js';
import { markDone } from '../../src/stages.js';
import { createGuide } from '../../src/guide.js';
import { MOUTH } from './mouth-cues.js';

// Development switches (not shown to learners): ?limit=20 sets the stage timer
// in seconds; ?read=300 shortens how long feedback and each compared pair stay
// (ms); ?fast=1 removes Sana's reply delay; ?silent=1 ignores the sound file.
const params = new URLSearchParams(window.location.search);
const num = (key, fallback) => (Number(params.get(key)) > 0 ? Number(params.get(key)) : fallback);
const limitS = num('limit', TIMING.stageLimitS);
const readMs = (text) => num('read', readTime(text));
const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
const replyDelay = () => (params.get('fast') === '1' || reduced?.matches ? 0 : TIMING.replyDelayMs);
const BACK = window.lessonConfig?.backUrl || '../path.html';

const store = createStore(STORE_KEY);
const saved = store.load();
const view = { audio: { id: null, paused: false }, sound: false, noStorage: !store.available(), canListen: false, comparing: 0, rebuild: false };
const audio = createAudio({
  silent: params.get('silent') === '1',
  onChange(state) {
    view.audio = state;
    draw();
  },
});
view.sound = audio.has(END.narration.audio);

const ui = createUI(document.getElementById('app'), {
  onAction,
  onDraft,
  backUrl: BACK,
  imageUrl,
  reducedMotion: () => !!reduced?.matches,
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

let session = restore(saved);
let saveTimer = 0;
let completeSent = false;
let devUsed = false; // after a dev-menu jump nothing is saved
let devJumping = false;
let narrating = false; // the end card's line is in hand (played again on Resume)

function draw() {
  view.canListen = (session.phase === P.END || session.phase === P.COMPLETE) && view.sound;
  ui.render(session, view);
}

function save() {
  if (devUsed) return;
  clearTimeout(saveTimer);
  saveTimer = 0;
  if (session.phase === P.COMPLETE) return;
  const { phase, turnIndex, stage, replies, attemptsByTurn, draft, feedback, exampleUsed } = session;
  store.save({ phase, turnIndex, stage, replies, attemptsByTurn, draft, feedback, exampleUsed, timeLeftS: Math.round(lesson.timer.left) });
}
const saveSoon = () => {
  if (!saveTimer) saveTimer = setTimeout(save, 300); // typing is saved a moment later, not on every key
};

// ---------- events in, effects out ----------
function dispatch(ev) {
  const prev = session;
  const next = transition(prev, ev);
  if (next === prev) return false;
  session = next;
  react(prev, next, ev);
  return true;
}

function react(prev, next, ev) {
  if (ev.type === 'DRAFT') saveSoon();
  else save(); // after every send and move

  if (next.phase === P.CHAT) {
    if (next.stage === 'acking' && prev.stage !== 'acking') {
      // Send is locked until she has answered
      lesson.after(replyDelay(), () => dispatch({ type: 'ADVANCE' }));
    } else if (prev.stage === 'acking' && next.stage !== 'acking') {
      const r = next.replies[next.turnIndex - 1];
      const ask = next.turnIndex < TURNS.length ? ` ${SANA.name} asks: ${TURNS[next.turnIndex].ask} ${chipText(next.turnIndex)}.` : ` ${COPY.allSent}`;
      ui.announce(`${r?.skipped ? COPY.skipped : `${SANA.name} says: ${TURNS[next.turnIndex - 1].ack}`}${ask}`);
    } else if (next.feedback !== prev.feedback && next.feedback) {
      const t = next.turnIndex;
      ui.announce(next.feedback === 'neutral' ? `${COPY.neutral} Hint is open.` : next.feedback === 'hint' ? hintText(t) : `An example: ${TURNS[t].model} ${TURNS[t].reason}`);
    }
    // all four sent: the comparison comes by itself once her last answer has been read
    if (next.stage === 'done' && prev.stage !== 'done' && !devJumping) {
      const fb = feedbackFor(next);
      lesson.after(readMs(`${TURNS[TURNS.length - 1].ack} ${fb ? fb.text : ''}`), () => dispatch({ type: 'COMPARE' }));
    }
  } else if (next.phase === P.COMPARE && prev.phase !== P.COMPARE) {
    ui.announce(`${COPY.compareTitle}. ${COPY.compareLine}`);
    view.comparing = devJumping ? TURNS.length : 0;
    if (!devJumping) compareStep(0);
  } else if (next.phase === P.END && prev.phase !== P.END) {
    lesson.timer.stop(); // the end card is not timed
    ui.announce(`${END.narration.text} ${END.next}`);
    narrate(); // heard once on arrival (a dev-menu jump too) if the file is there; the words are always shown
  } else if (next.phase === P.COMPLETE && prev.phase !== P.COMPLETE) {
    finish();
  }
  // the timer runs in the chat and the comparison (also after a dev-menu jump back from the end card)
  if ((next.phase === P.CHAT || next.phase === P.COMPARE) && !lesson.timer.running && lesson.timer.left > 0) lesson.timer.start();
  draw();
}

/** The comparison: one pair at a time, each given time to be read; then the end card. */
function compareStep(i) {
  view.comparing = i;
  const r = session.replies[i];
  const pair = `${TURNS[i].ask} ${r && !r.skipped ? r.text : COPY.notAnswered} ${TURNS[i].model}`;
  lesson.after(readMs(pair), () => {
    if (session.phase !== P.COMPARE) return;
    if (i + 1 < TURNS.length) {
      compareStep(i + 1);
      draw();
    } else dispatch({ type: 'TO_END' });
  });
}

async function narrate() {
  narrating = true;
  const how = await audio.play('end', END.narration.audio);
  if (how === 'stopped' && lesson.isPaused()) return; // played again on Resume
  narrating = false;
}

function onDraft(text) {
  dispatch({ type: 'DRAFT', text });
}

// ---------- header buttons ----------
function onPause() {
  audio.stop();
  save();
}
function onResume() {
  if (narrating && (session.phase === P.END || session.phase === P.COMPLETE)) narrate();
}
function listen() {
  if (session.phase !== P.END && session.phase !== P.COMPLETE) return;
  if (view.audio.id === 'end') audio.stop();
  else narrate();
}
/** The Hint button (after a first Send without the word): the word to use is marked and the hint is in the bar. */
function hint() {
  dispatch({ type: 'SHOW_HINT' });
  ui.flashHint();
}
/** Time is up, or "Start again" in the pause pop-up: the whole stage starts again, and the saved replies and draft are removed. */
function restartStage() {
  audio.stop();
  lesson.cancelWaits();
  narrating = false;
  store.clear();
  lesson.timer.reset(limitS); // the full time, even if this run started from a saved, shorter one
  const prev = session;
  session = initialSession();
  view.rebuild = true;
  react({ ...prev, phase: 'restart', stage: 'restart' }, session, { type: 'RESTART' });
  ui.announce(`${INSTRUCTION} ${SANA.name} asks: ${TURNS[0].ask}`);
}

// ---------- dev menu ----------
function devJump(target) {
  let s = initialSession();
  const send = (...evs) => evs.forEach((e) => (s = transition(s, typeof e === 'string' ? { type: e } : e)));
  const answer = (n) => TURNS.slice(0, n).forEach((t) => send({ type: 'DRAFT', text: t.model }, 'SEND', 'ADVANCE'));
  const m = /^turn:(\d)$/.exec(target);
  if (m) answer(Number(m[1]) - 1);
  else if (target === 'sent') answer(4);
  else if (target === 'compare') {
    answer(4);
    send('COMPARE');
  } else if (target === 'end') {
    answer(4);
    send('COMPARE', 'TO_END');
  } else return;
  devUsed = true;
  devJumping = true;
  audio.stop();
  lesson.cancelWaits();
  narrating = false;
  const prev = session;
  session = s;
  view.rebuild = true;
  react({ ...prev, phase: 'dev', stage: 'dev' }, s, { type: 'DEV' });
  devJumping = false;
}
function devScreen() {
  if (session.phase === P.COMPARE) return 'compare';
  if (session.phase === P.END || session.phase === P.COMPLETE) return 'end';
  return session.stage === 'done' ? 'sent' : `turn:${session.turnIndex + 1}`;
}

// ---------- end of the stage ----------
function finish() {
  audio.stop();
  clearTimeout(saveTimer);
  lesson.timer.stop();
  if (devUsed) return;
  store.clear(); // the stage is over: the saved replies are removed from this device
  markDone('stage7');
  if (completeSent) return; // fires once
  completeSent = true;
  // Nothing the learner wrote is included: only that the stage was finished, and what comes next.
  const detail = { stage: 7, completed: true, next: 'filling-the-form' };
  window.dispatchEvent(new CustomEvent('activityComplete', { detail: { activity: 'write-it-joined', ...detail } }));
  try {
    (window.lessonConfig?.onStageComplete || window.onStageComplete)?.(detail);
    window.lessonConfig?.onComplete?.({ activity: 'write-it-joined', ...detail });
  } catch {
    /* a host error must not break the stage */
  }
}

// ---------- taps ----------
function onAction(act) {
  switch (act) {
    case 'send':
      dispatch({ type: 'SEND' });
      break;
    case 'use-example':
      if (dispatch({ type: 'USE_EXAMPLE' })) ui.focusInput(); // the learner chose it; they still send it themselves
      break;
    case 'finish':
      if (dispatch({ type: 'FINISH' })) {
        window.dispatchEvent(new CustomEvent('activityContinue', { detail: { activity: 'write-it-joined' } }));
        window.location.href = window.lessonConfig?.nextActivityUrl || BACK;
      }
      break;
    default:
  }
}

// ---------- hidden page, leaving ----------
// (a hidden page also opens the Pause pop-up, which stops the timer and the sound: the lesson kit)
const onVisibility = () => {
  if (document.hidden) save(); // the draft is safe if the tab is closed while away
};
document.addEventListener('visibilitychange', onVisibility);
window.addEventListener('pagehide', () => {
  audio.stop();
  save();
});

// ---------- go ----------
document.title = TITLE;
if (session.stage === 'acking') session = transition(session, { type: 'ADVANCE' });
// a reload carries on with the time that was left
const left = Number(saved?.timeLeftS);
if (saved && session.phase !== P.END && Number.isFinite(left) && left > 0 && left < limitS) lesson.timer.reset(limitS, left); // the ring shows the time already used
draw();
if (session.phase === P.CHAT || session.phase === P.COMPARE) lesson.timer.start(); // the chat is the first screen: the timer starts at once (the end card is not timed)
if (session.phase === P.CHAT && session.stage === 'done') lesson.after(readMs(COPY.allSent), () => dispatch({ type: 'COMPARE' }));
if (session.phase === P.COMPARE) compareStep(0);
if (session.phase === P.END) narrate();
ui.announce(`${INSTRUCTION} ${SANA.name} asks: ${messagesOf(session).filter((m) => m.from === 'sana').at(-1)?.text || ''}`);

// For the host page, the dev menu and tests. Read-only: the learner's text is not exposed.
window.stage7 = {
  guide: guide.state,
  jump: devJump,
  screen: devScreen,
  getState: () => ({
    phase: session.phase,
    turnIndex: session.turnIndex,
    stage: session.stage,
    replied: session.replies.map((r) => (!r ? null : r.skipped ? 'skipped' : r.assisted ? 'assisted' : 'sent')),
    attemptsByTurn: [...session.attemptsByTurn],
    draftLength: session.draft.length,
    feedback: session.feedback,
    messages: messagesOf(session).map((m) => m.id),
    comparing: session.phase === P.COMPARE ? view.comparing : null,
    storage: store.available(),
    playing: view.audio.id,
    timeLeftS: Math.round(lesson.timer.left),
    timerRunning: lesson.timer.running,
    paused: lesson.isPaused(),
    hintShown: !lesson.els.hint.hidden,
  }),
};

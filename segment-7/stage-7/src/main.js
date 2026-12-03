// The controller for Stage 7. It owns the session, sends events to the state
// machine, saves progress on this device, and counts active time (not while
// the page is hidden).
//
// What the learner writes stays on this device: it is kept in localStorage
// under segment7.stage7.v1 so a reload does not lose it, and it is never sent
// anywhere. There is no microphone, no speech and no scoring in this stage.

import { TITLE, TURNS, TIMING, STORE_KEY, COPY, END, SANA, INSTRUCTION, chipText, hintText } from './content.js';
import { P, initialSession, transition, messagesOf, restore } from './state-machine.js';
import { createAudio, imageUrl } from './audio.js';
import { createStore } from './storage.js';
import { createUI } from './ui.js';
import { markDone } from '../../src/stages.js';
import { createGuide } from '../../src/guide.js';
import { MOUTH } from './mouth-cues.js';

// Development switches (not shown to learners): ?limit=6000 shortens the time
// limit (ms); ?fast=1 removes Sana's reply delay; ?silent=1 ignores the sound file.
const params = new URLSearchParams(window.location.search);
const limitMs = Number(params.get('limit')) > 0 ? Number(params.get('limit')) : TIMING.stageMs;
const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
const replyDelay = () => (params.get('fast') === '1' || reduced?.matches ? 0 : TIMING.replyDelayMs);
const BACK = window.lessonConfig?.backUrl || '../path.html';

const store = createStore(STORE_KEY);
const saved = store.load();
const view = { audio: { id: null, paused: false }, sound: false, noStorage: !store.available() };
const audio = createAudio({
  silent: params.get('silent') === '1',
  onChange(state) {
    view.audio = state;
    draw();
  },
});
view.sound = audio.has(END.narration.audio);

const ui = createUI(document.getElementById('app'), { onAction, onDraft, backUrl: BACK, imageUrl, reducedMotion: () => !!reduced?.matches });
const guide = createGuide({ root: document.getElementById('app'), media: audio.media, mouth: MOUTH }); // the narrator from Segment 3

let session = restore(saved);
let elapsed = Number.isFinite(saved?.elapsed) && saved.elapsed >= 0 ? saved.elapsed : 0; // active ms in the chat and the comparison
let ackFor = null; // ms until Sana answers, while a message is on its way
let saveTimer = 0;
let completeSent = false;
let devUsed = false; // after a dev-menu jump nothing is saved

const draw = () => ui.render(session, view);

function save() {
  if (devUsed) return;
  clearTimeout(saveTimer);
  saveTimer = 0;
  if (session.phase === P.COMPLETE) return;
  const { phase, turnIndex, stage, replies, attemptsByTurn, draft, feedback, exampleUsed } = session;
  store.save({ phase, turnIndex, stage, replies, attemptsByTurn, draft, feedback, exampleUsed, elapsed: Math.round(elapsed) });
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

function status(s) {
  if (s.phase === P.COMPARE) return 'Compare';
  if (s.phase === P.END || s.phase === P.COMPLETE) return 'Next';
  return s.stage === 'done' ? 'All sent' : `Reply ${Math.min(s.turnIndex, TURNS.length - 1) + 1} of ${TURNS.length}`;
}

function react(prev, next, ev) {
  ui.setStatus(status(next));
  if (ev.type === 'DRAFT') saveSoon();
  else save(); // after every send, skip and move

  if (next.phase === P.CHAT) {
    if (next.stage === 'acking' && prev.stage !== 'acking') ackFor = replyDelay(); // Send is locked until she has answered
    else if (prev.stage === 'acking' && next.stage !== 'acking') {
      const r = next.replies[next.turnIndex - 1];
      const ask = next.turnIndex < TURNS.length ? ` ${SANA.name} asks: ${TURNS[next.turnIndex].ask} ${chipText(next.turnIndex)}.` : ` Now choose ${COPY.compare}.`;
      ui.announce(`${r?.skipped ? COPY.skipped : `${SANA.name} says: ${TURNS[next.turnIndex - 1].ack}`}${ask}`);
    } else if (next.feedback !== prev.feedback && next.feedback) {
      const t = next.turnIndex;
      ui.announce(next.feedback === 'neutral' ? COPY.neutral : next.feedback === 'hint' ? hintText(t) : `${COPY.example} ${TURNS[t].model} ${TURNS[t].reason}`);
    }
    if (prev.phase === P.LAPSE) elapsed = 0; // Resume: a fresh stretch of time
  } else if (next.phase === P.LAPSE && prev.phase !== P.LAPSE) {
    ackFor = null;
    ui.announce(`${COPY.lapseTitle}. ${COPY.lapse}`);
  } else if (next.phase === P.COMPARE && prev.phase !== P.COMPARE) {
    ui.announce(`${COPY.compareTitle}. ${COPY.compareLine}`);
  } else if (next.phase === P.END && prev.phase !== P.END) {
    ui.announce(`${END.narration.text} ${END.next}`);
    audio.play('end', END.narration.audio); // heard once on arrival if the file is there; the words are always shown
  } else if (next.phase === P.COMPLETE && prev.phase !== P.COMPLETE) {
    finish();
  }
  draw();
}

function onDraft(text) {
  dispatch({ type: 'DRAFT', text });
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
  audio.stop();
  ackFor = null;
  elapsed = 0;
  const prev = session;
  session = s;
  react({ ...prev, phase: 'dev' }, s, { type: 'DEV' });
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
    case 'skip':
      dispatch({ type: 'SKIP' });
      break;
    case 'compare':
      dispatch({ type: 'COMPARE' });
      break;
    case 'resume':
      dispatch({ type: 'RESUME' });
      break;
    case 'to-end':
      dispatch({ type: 'TO_END' });
      break;
    case 'narrate':
      if (view.audio.id === 'end') audio.stop();
      else audio.play('end', END.narration.audio);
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
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    audio.stop();
    save(); // the draft is safe if the tab is closed while away
  }
  last = performance.now();
});
window.addEventListener('pagehide', () => {
  audio.stop();
  save();
});

// ---------- the one frame loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(250, Math.max(0, now - last)); // a long gap (hidden tab) is not counted
  last = now;
  if (!document.hidden) {
    if (ackFor != null && session.phase === P.CHAT && session.stage === 'acking') {
      ackFor -= dt;
      if (ackFor <= 0) {
        ackFor = null;
        dispatch({ type: 'ADVANCE' });
      }
    }
    // ten minutes of active time for the chat and the comparison; the end card is not timed
    if (session.phase === P.CHAT || session.phase === P.COMPARE) {
      elapsed += dt;
      if (session.phase === P.CHAT && elapsed >= limitMs) dispatch({ type: 'LAPSE' }); // while comparing, the learner simply stays there
    }
  }
  requestAnimationFrame(frame);
}

// ---------- go ----------
document.title = TITLE;
if (session.stage === 'acking') session = transition(session, { type: 'ADVANCE' });
ui.setStatus(status(session));
draw();
ui.announce(`${INSTRUCTION} ${SANA.name} asks: ${messagesOf(session).filter((m) => m.from === 'sana').at(-1)?.text || ''}`);
requestAnimationFrame(frame);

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
    elapsed: Math.round(elapsed),
    storage: store.available(),
    playing: view.audio.id,
  }),
};

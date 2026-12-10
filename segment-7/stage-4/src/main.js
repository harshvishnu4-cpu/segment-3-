// The controller for Stage 4. It owns the session, sends events to the state
// machine, and starts audio when asked. The header (shared lesson kit) holds the
// stage timer, Pause, Listen and Hint; screens move on by themselves after the
// narration or the feedback (there is no Continue button inside the stage).
// Timed steps carry the attempt they belong to, so a late one cannot touch a
// sentence that has since restarted.

import { QUESTIONS, VOCAB, TEACH, TIMING, COPY, revealedFeedback } from './content.js';
import { S, STEP, initialSession, transition } from './state-machine.js';
import { createAudio, imageUrl } from './audio.js';
import { createUI, feedbackFor } from './ui.js';
import { readTime } from '../../../shared/lesson/lesson.js';
import { markDone } from '../../src/stages.js';
import { createGuide } from '../../src/guide.js';
import { MOUTH } from './mouth-cues.js';

// Development switches (not shown to learners): ?silent=1 ignores the sound
// files; ?limit=20 sets the stage timer in seconds; ?hint=200 shortens the
// pause after a first wrong choice; ?read=300 shortens how long feedback stays.
// ?view=library opens only the word library (the link on the learning path).
const params = new URLSearchParams(window.location.search);
const num = (key, fallback) => (Number(params.get(key)) > 0 ? Number(params.get(key)) : fallback);
const limitS = num('limit', TIMING.stageLimitS);
const hintLockMs = num('hint', TIMING.hintLockMs);
const readMs = (text) => num('read', readTime(text));
const fromMenu = params.get('view') === 'library';
const BACK = window.lessonConfig?.backUrl || '../path.html';
const STORE = 'segment7.stage4'; // finished sentence ids only

function readDone() {
  try {
    return JSON.parse(localStorage.getItem(STORE))?.completedIds || [];
  } catch {
    return [];
  }
}
function saveDone(ids) {
  try {
    if (ids.length) localStorage.setItem(STORE, JSON.stringify({ completedIds: ids }));
    else localStorage.removeItem(STORE);
  } catch {
    /* storage unavailable: the stage simply starts from the first sentence next time */
  }
}

const view = { playing: null, hasSound: false, introSound: false, vocabSound: {}, exampleShown: false };
const audio = createAudio({
  silent: params.get('silent') === '1',
  onChange(playing) {
    view.playing = playing;
    draw();
  },
});
view.introSound = audio.has(TEACH.narration.audio);
for (const w of VOCAB) view.vocabSound[w.id] = audio.has(w.audioSrc);

const ui = createUI(document.getElementById('app'), {
  onAction,
  onHighlight,
  backUrl: BACK,
  imageUrl,
  timeLimit: fromMenu ? 0 : limitS,
  lessonHooks: {
    onPause: () => audio.stop(),
    onListen: listen,
    onHint: hint,
    onTimeUp: restartStage,
    onRestart: restartStage,
  },
});
const lesson = ui.lesson;
const guide = createGuide({ root: document.getElementById('app'), media: audio.media, mouth: MOUTH }); // the narrator from Segment 3

let session = initialSession(fromMenu ? { entry: 'menu' } : { completedIds: readDone() });
let hintFor = 0;
let teachFor = 0;
let completeSent = false;
let devUsed = false; // after a dev-menu jump nothing is saved as progress

const q = () => QUESTIONS[session.questionIndex];
const mine = () => session.attemptId;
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

function react(prev, next) {
  const moved = prev.screen !== next.screen || prev.questionIndex !== next.questionIndex || prev.attemptId !== next.attemptId;
  if (moved) {
    audio.stop(); // sound never carries over to another screen
    lesson.cancelWaits(); // nor does a screen's wait to move on
  }
  if (!devUsed && prev.completedIds !== next.completedIds && next.screen !== S.COMPLETE) saveDone(next.completedIds);
  const item = QUESTIONS[next.questionIndex];

  if (next.screen === S.QUESTION) {
    view.hasSound = audio.has(item.audioSrc);
    if (!devJumping) lesson.timer.start(); // the timer starts after the opening
    if (moved) {
      hintFor = 0;
      ui.announce(`Sentence ${next.questionIndex + 1} of ${QUESTIONS.length}. ${item.sentence} ${COPY.ask(item.target)}`);
    } else if (prev.step !== next.step) {
      if (next.step === STEP.FIRST_WRONG) {
        hintFor = 0;
        ui.announce(`${item.wrongFeedback} The underlined words are the clues. Choose again.`);
      } else if (next.step === STEP.RESOLVED) {
        const fb = feedbackFor(next);
        ui.announce(next.resolved === 'correct' ? item.correctFeedback : revealedFeedback(item));
        // no Continue button: the next sentence comes once the feedback has been read
        const attempt = next.attemptId;
        lesson.after(readMs(fb.text), () => dispatch({ type: 'NEXT', attemptId: attempt }));
      }
    }
  } else if (next.screen === S.LAPSE && prev.screen !== S.LAPSE) {
    ui.announce(`${COPY.lapseTitle}. ${COPY.lapse}`);
  } else if (next.screen === S.LIBRARY && prev.screen !== S.LIBRARY) {
    ui.announce(`${COPY.libraryTitle}. ${COPY.libraryLead}`);
  } else if (next.screen === S.COMPLETE && prev.screen !== S.COMPLETE) {
    finish(prev.entryOrigin === 'stage');
  } else if (next.screen === S.TEACHING) {
    view.exampleShown = false;
    teachFor = 0;
    if (moved && !devJumping) openingNarration();
  }
  if (next.screen === S.LIBRARY || next.screen === S.COMPLETE) lesson.timer.stop();
  draw();
}

// ---------- the opening: the narrator speaks, then the first sentence comes by itself ----------
let openingRun = 0;
async function openingNarration() {
  const run = ++openingRun;
  const how = await audio.play('intro', TEACH.narration.audio);
  if (run !== openingRun || session.screen !== S.TEACHING) return;
  // without sound (none, or the browser blocked it) the words stay long enough to read
  const ms = how === 'ended' ? TIMING.afterNarrationMs : readMs(`${TEACH.narration.text} ${TEACH.support}`);
  lesson.after(ms, () => {
    if (run === openingRun && session.screen === S.TEACHING) dispatch({ type: 'CONTINUE' });
  });
}

// ---------- header buttons ----------
function listen() {
  if (session.screen === S.QUESTION) toggleSound(`q:${q().id}`, q().audioSrc);
  else if (session.screen === S.TEACHING) toggleSound('intro', TEACH.narration.audio);
}
/** The Hint button (after a first wrong choice): the clue words glow again and the hint is read out. */
function hint() {
  if (session.screen !== S.QUESTION || session.step === STEP.RESOLVED) return;
  const line = document.querySelector('.s4-sentence');
  if (line) {
    line.classList.remove('is-glow');
    void line.offsetWidth; // restart the glow
    line.classList.add('is-glow', 'show-clues');
  }
  lesson.feedback('fix', q().wrongFeedback, 'Hint');
  ui.announce(`Hint: ${q().wrongFeedback}`);
}
/** Time is up, or "Start again" in the pause pop-up: the whole stage starts again. */
function restartStage() {
  audio.stop();
  lesson.cancelWaits();
  saveDone([]);
  const prev = session;
  session = initialSession();
  react({ ...prev, screen: 'RESTART', attemptId: -1 }, session);
}

function onHighlight(ids) {
  dispatch({ type: 'HIGHLIGHT', ids, attemptId: mine() });
  draw(); // also repaints after a drag that ended where it began
}

/** One tap plays a clip once; a tap while it is playing stops it. */
async function toggleSound(id, src) {
  if (view.playing === id) return audio.stop();
  await audio.play(id, src);
}

// ---------- dev menu: jump straight to a screen ----------
let devJumping = false;
function devJump(target) {
  let s = initialSession();
  const send = (...evs) => evs.forEach((e) => (s = transition(s, typeof e === 'string' ? { type: e } : e)));
  const [id, part] = target.split(':');
  const index = QUESTIONS.findIndex((x) => x.id === id);
  if (index < 0 && !['teach', 'library', 'done'].includes(target)) return;
  if (target !== 'teach') {
    send('CONTINUE');
    const upTo = index < 0 ? QUESTIONS.length : index;
    for (let k = 0; k < upTo; k++) send({ type: 'SELECT', optionId: 'A' }, 'NEXT');
    if (part === 'hint') send({ type: 'SELECT', optionId: 'B' });
    if (part === 'done') send({ type: 'SELECT', optionId: 'A' });
    if (part === 'shown') send({ type: 'SELECT', optionId: 'B' }, 'HINT_SHOWN', { type: 'SELECT', optionId: 'C' });
    if (target === 'done') send('LEAVE_LIBRARY');
  }
  devUsed = true;
  devJumping = true;
  openingRun++;
  const prev = session;
  session = s;
  react({ ...prev, screen: 'DEV', attemptId: -1 }, s);
  devJumping = false;
}
function devScreen() {
  const s = session;
  if (s.screen === S.TEACHING) return 'teach';
  if (s.screen === S.LIBRARY) return 'library';
  if (s.screen === S.COMPLETE) return 'done';
  const part = s.resolved === 'correct' ? 'done' : s.resolved === 'revealed' ? 'shown' : s.attemptCount ? 'hint' : 'ask';
  return `${q().id}:${part}`;
}

// ---------- end of the stage ----------
function finish(firstTime) {
  audio.stop();
  ui.announce(`${COPY.completeTitle}. ${COPY.complete}`);
  if (devJumping || !firstTime) return; // looking at the last screen, or coming back from the library, is not finishing again
  saveDone([]); // the sentences start afresh next time; the stage itself is marked done
  markDone('stage4');
  if (completeSent) return;
  completeSent = true;
  const detail = { activity: 'words-around-the-word', sentences: QUESTIONS.length };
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
    case 'narrate':
      toggleSound('intro', TEACH.narration.audio);
      break;
    case 'continue':
      dispatch({ type: 'CONTINUE' });
      break;
    case 'speak':
      toggleSound(`q:${q().id}`, q().audioSrc);
      break;
    case 'clear':
      dispatch({ type: 'CLEAR_HIGHLIGHTS', attemptId: id });
      break;
    case 'select':
      dispatch({ type: 'SELECT', optionId: value, attemptId: id });
      break;
    case 'next':
      dispatch({ type: 'NEXT', attemptId: id });
      break;
    case 'resume':
      dispatch({ type: 'RESUME' });
      break;
    case 'say': {
      const w = VOCAB.find((x) => x.id === value);
      if (w) toggleSound(`v:${w.id}`, w.audioSrc);
      break;
    }
    case 'leave-library':
      if (session.entryOrigin === 'menu') {
        audio.stop();
        window.location.href = BACK; // back to where the library was opened from
      } else dispatch({ type: 'LEAVE_LIBRARY' });
      break;
    case 'open-library':
      dispatch({ type: 'OPEN_LIBRARY' });
      break;
    case 'replay':
      dispatch({ type: 'REPLAY' });
      break;
    case 'exit':
      window.dispatchEvent(new CustomEvent('activityContinue', { detail: { activity: 'words-around-the-word' } }));
      window.location.href = window.lessonConfig?.nextActivityUrl || BACK;
      break;
    default:
  }
}

// ---------- visibility, leaving ----------
// (a hidden page also opens the Pause pop-up, which stops the timer: the lesson kit)
const onVisibility = () => {
  if (document.hidden) audio.stop(); // nothing plays to a hidden page
  last = performance.now();
};
document.addEventListener('visibilitychange', onVisibility);
const onLeave = () => {
  audio.stop();
};
window.addEventListener('pagehide', onLeave);

// ---------- the one frame loop ----------
let last = performance.now();
let raf = 0;
function frame(now) {
  const dt = Math.min(250, Math.max(0, now - last)); // a long gap (hidden tab) is not counted
  last = now;
  if (!document.hidden && !lesson.isPaused()) {
    if (session.screen === S.TEACHING && !view.exampleShown) {
      teachFor += dt;
      if (teachFor >= 500) {
        view.exampleShown = true; // the underline and arrow draw in
        draw();
      }
    }
    if (session.screen === S.QUESTION) {
      if (session.step === STEP.FIRST_WRONG) {
        hintFor += dt;
        if (hintFor >= hintLockMs) dispatch({ type: 'HINT_SHOWN', attemptId: mine() });
      }
    }
  }
  raf = requestAnimationFrame(frame);
}

// ---------- go ----------
draw();
if (session.screen === S.TEACHING) openingNarration();
raf = requestAnimationFrame(frame);

// For the host page, the dev menu and tests. Read-only.
window.stage4 = {
  guide: guide.state,
  jump: devJump,
  screen: devScreen,
  /** Releases listeners, the frame loop and audio (for a host that swaps the stage out without leaving the page). */
  unmount() {
    cancelAnimationFrame(raf);
    guide.destroy();
    audio.stop();
    ui.destroy();
    lesson.destroy();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', onLeave);
  },
  getState: () => ({
    screen: session.screen,
    questionIndex: session.questionIndex,
    question: q().id,
    step: session.step,
    attemptCount: session.attemptCount,
    selectedOption: session.selectedOption,
    highlightedTokenIds: [...session.highlightedTokenIds],
    showExpectedClues: session.showExpectedClues,
    resolved: session.resolved,
    completedIds: [...session.completedIds],
    entryOrigin: session.entryOrigin,
    attemptId: session.attemptId,
    audioStatus: view.playing ? 'playing' : 'idle',
    playing: view.playing,
    timeLeftS: Math.round(lesson.timer.left),
    timerRunning: lesson.timer.running,
    paused: lesson.isPaused(),
    hintShown: !lesson.els.hint.hidden,
  }),
};

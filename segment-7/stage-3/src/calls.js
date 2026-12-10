// Stage 3, "Speak in the Gap": every word the learner reads or hears.
// Dialogue, prompts and model lines are verbatim from BUILD.md section 4.
// The three calls are data only: one controller and one screen play them all.

import { readTime } from '../../../shared/lesson/lesson.js';

export const TITLE = 'Speak in the Gap';

// Timing, kept here so it can be changed in one place. At 0 the header timer
// shows "Time is up" and the whole stage starts again (the shared lesson kit).
export const TIMING = {
  stageLimitS: 15 * 60, // the stage timer in the header (the learning path says about 10 minutes; this is 1.5 times that)
  afterNarrationMs: 1200, // the title card stays this long after the narrator stops
  reviewGapMs: 700, // a short beat before each player of the review starts by itself
};

export const GAP = { ringMs: 5000, graceMs: 3000 }; // 5 s ring + 3 s grace = hard stop at 8 s
export const GAP_SETTLE_MS = 200; // the waveform leaves before the microphone opens
export const MIC_OPEN_LIMIT_MS = 2500; // a microphone that will not open is not waited for
export const NO_CLIP_MS = 1400; // "no recording" marker in the playback of your call

const A = (name) => `assets/audio/${name}`;
const line = (text, name) => ({ text, audio: A(name) });

export const NARRATION = line('A real conversation has turns. If you miss something, ask for it again. Listen, then say it back to check you understood.', 'intro');

// The teaching card: the three turns, and the four place words used in the calls.
export const STEPS = [
  { id: 'ask', icon: 'again', label: 'Ask again' },
  { id: 'listen', icon: 'ear', label: 'Listen' },
  { id: 'check', icon: 'check', label: 'Say it back' },
];
export const PLACE_WORDS = [
  { id: 'just-past', word: 'just past', alt: 'An arrow goes past a temple and stops just after it.' },
  { id: 'behind', word: 'behind', alt: 'A ball is behind a box.' },
  { id: 'in-front-of', word: 'in front of', alt: 'A ball is in front of a box.' },
  { id: 'across-from', word: 'across from', alt: 'Two shops face each other across a road.' },
];
export const TEACH_TITLE = 'Take turns';
export const WORDS_LEAD = 'You will hear these place words:';
/** Every word on the teaching card: it stays up for readTime() of this, then the first call comes. */
export const TEACH_TEXT = [TEACH_TITLE, ...STEPS.map((s) => `${s.label}.`), WORDS_LEAD, PLACE_WORDS.map((w) => w.word).join(', ')].join(' ');

const call = (id, key, c) => ({
  id,
  key,
  ...c,
  portrait: `assets/portraits/${id}`,
  backdrop: `assets/backgrounds/${id}`,
  open: line(c.open, `${key}_open`),
  reply: line(c.reply, `${key}_reply`),
  close: line(c.close, `${key}_close`),
  models: [line(c.models[0], `${key}_model1`), line(c.models[1], `${key}_model2`)],
});

export const CALLS = Object.freeze([
  call('clinic', 'A', {
    title: 'City Clinic',
    role: 'Receptionist',
    how: 'On the phone',
    open: 'Hello, this is City Clinic. Your appointment is on Thursday at ten-thirty with Doctor Rao, room fourteen.',
    prompts: ['Ask for the time again.', 'Say it back.'],
    reply: 'Ten-thirty. Half past ten.',
    close: "That's right. Please come ten minutes early.",
    models: ['Sorry, what time, please?', 'Thursday at ten-thirty, room fourteen. Thank you.'],
  }),
  call('shop', 'B', {
    title: 'The shop',
    role: 'Supervisor',
    how: 'At work',
    open: 'Put the boxes behind the counter and the bags in front of the door.',
    prompts: ['Ask them to speak slowly.', 'Say it back.'],
    reply: 'The boxes, behind the counter. The bags, in front of the door.',
    close: 'Yes. Thank you.',
    models: ['Could you speak slowly, please?', 'The boxes behind the counter, the bags in front of the door.'],
  }),
  call('neighbour', 'C', {
    title: 'Your neighbour',
    role: 'Neighbour',
    how: 'At her gate',
    open: 'The medical shop is just past the temple, across from the bank.',
    prompts: ['Ask for the place you missed.', 'Say it back.'],
    reply: 'The temple. Just past the temple.',
    close: "That's it.",
    models: ['Sorry, past the what?', 'Just past the temple, across from the bank. Thank you.'],
  }),
]);

// ---------- review and self-check (not scored) ----------
// The brief's line "Listen to your call. Now listen to the model." is split over
// the two review screens, which play by themselves one after the other.
export const REVIEW_STEPS = ['Listen to your call.', 'Now listen to the model.'];
export const REVIEW_LINE = REVIEW_STEPS.join(' ');
export const CHECKS = ["I said 'Sorry' or 'please'.", 'I asked for what I missed.', 'I said it back to check.'];
// Which gap each line is about, for the Hint on a retry (0: asking again, 1: saying it back).
export const CHECK_GAP = [0, 0, 1];
export const FEEDBACK = {
  all: 'Well done. You asked, listened and checked.',
  noCheck: 'Saying it back is the last step. It shows you understood.',
  partial: 'Keep practising these three steps.',
  silence: "That's OK. Listen to the model, then try this call again.",
};
/**
 * The feedback once every line has an answer (true = "Yes", false = "Not yet").
 * Nothing is said while a line is still unanswered (null).
 */
export function checkFeedback(answers) {
  if (answers.some((a) => a == null)) return null;
  if (answers.every((a) => a === true)) return FEEDBACK.all;
  if (answers[2] !== true) return FEEDBACK.noCheck;
  return FEEDBACK.partial;
}
/** A brief line split for the feedback bar: its first sentence becomes the bold title. */
export const splitLine = (line) => {
  const [title, ...rest] = line.split(/(?<=[.!?])\s+/);
  return { title, text: rest.join(' ') };
};
/** What the feedback bar shows for the self-check: { kind, title, text }, or null. */
export function selfCheckFeedback(answers) {
  const line = checkFeedback(answers);
  if (!line) return null;
  // nothing here is right or wrong: all three "Yes" is praise, anything else a plain note
  return line === FEEDBACK.all ? { kind: 'good', ...splitLine(line) } : { kind: 'info', title: '', text: line };
}

export const COPY = {
  privacy: 'Your voice is recorded on this device only, so you can hear your own call. Nobody else can hear it.',
  micReady: 'The microphone opens by itself when it is your turn.',
  micNone: 'No microphone. You can say your turns aloud.',
  starting: 'The call starts in a moment',
  askingMic: 'Allow the microphone, so you can hear your call afterwards.',
  waitingMic: 'Waiting for the microphone',
  noMicButton: 'Go on without the microphone',
  noMic: 'No microphone. Say it aloud.',
  yourTurn: 'Your turn',
  done: 'Done',
  ownTitle: 'Your call',
  modelTitle: 'The model',
  noClip: 'No recording here',
  quiet: 'A quiet gap',
  checkAsk: 'What did you do in this call? Nothing is scored.',
  yes: 'Yes',
  notYet: 'Not yet',
  retry: 'Try this call again',
  hintReady: 'This time, Hint shows what you could say in your turn.',
  hintSay: (model) => `You could say: “${model}”`,
  completeTitle: 'Well done',
  complete: 'You practised three turns in every call.',
  recap: ['Ask', 'Listen', 'Check'],
};

/**
 * With no sound file (or a sound the browser will not play), a line is held on
 * screen long enough to read it: the shared lesson kit's readTime.
 */
export const fallbackMs = (text) => readTime(text);

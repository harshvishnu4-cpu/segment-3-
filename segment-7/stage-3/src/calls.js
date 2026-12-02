// Stage 3, "Speak in the Gap": every word the learner reads or hears.
// Dialogue, prompts and model lines are verbatim from BUILD.md section 4.
// The three calls are data only: one controller and one screen play them all.

export const TITLE = 'Speak in the Gap';

export const GAP = { ringMs: 5000, graceMs: 3000 }; // 5 s ring + 3 s grace = hard stop at 8 s
export const GAP_SETTLE_MS = 200; // the waveform leaves before the microphone opens
export const MIC_OPEN_LIMIT_MS = 2500; // a microphone that will not open is not waited for
export const CALL_LIMIT_MS = 180 * 1000; // one attempt at one call, from Start call to Next
export const WARN_AT_MS = 30 * 1000;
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

// ---------- self-check (not scored) ----------
export const REVIEW_LINE = 'Listen to your call. Now listen to the model.';
export const CHECKS = ["I said 'Sorry' or 'please'.", 'I asked for what I missed.', 'I said it back to check.'];
export const FEEDBACK = {
  all: 'Well done. You asked, listened and checked.',
  noCheck: 'Saying it back is the last step. It shows you understood.',
  partial: 'Keep practising these three steps.',
  silence: "That's OK. Listen to the model, then try this call again.",
};
/** The line under the checkboxes. Nothing is said until the learner has ticked something. */
export function checkFeedback(ticks) {
  if (!ticks.some(Boolean)) return null;
  if (ticks.every(Boolean)) return FEEDBACK.all;
  if (!ticks[2]) return FEEDBACK.noCheck;
  return FEEDBACK.partial;
}

export const COPY = {
  privacy: 'Your voice is recorded on this device only, so you can hear your own call. Nobody else can hear it.',
  startCall: 'Start call',
  askingMic: 'Allow the microphone, so you can hear your call afterwards.',
  noMicButton: 'Continue without the microphone',
  noMic: 'No microphone. Say it aloud.',
  done: 'Done',
  ownTitle: 'Listen to your call',
  modelTitle: 'Hear the model',
  noClip: 'No recording here',
  quiet: 'A quiet gap',
  timeoutTitle: 'Let’s try this call again',
  timeout: 'Time ran out for this call. It starts again from the beginning.',
  completeTitle: 'Well done',
  complete: 'You practised three turns in every call.',
  recap: ['Ask', 'Listen', 'Check'],
};

/** With no sound file, a line is held on screen for a time worked out from its length. */
export const fallbackMs = (text) => Math.max(1500, text.trim().split(/\s+/).length * 380 + 500);

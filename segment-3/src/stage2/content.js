// Stage 2: The Senior's Directions. All words live here.
// Spoken lines are exactly as given in STAGE2-BUILD.md.
export const TITLE = 'The Senior’s Directions';
export const PHRASE = 'Sorry, could you say that again?';

// Timing, kept here so it can be changed in one place. At 0 the header timer
// shows "Time is up" and the stage starts again (the shared lesson kit).
export const TIMING = {
  stageLimitS: 6 * 60, // the learning path says about 4 minutes; this is 1.5 times that
  afterLineMs: 900, // a beat after a line ends before the story moves on
};

// Not shown since the opening scene came in (10 December 2026): the opening
// shows the narrator's spoken words (LINES.intro) under the corridor picture.
export const ON_SCREEN_INTRO = '10:00 — Ananya needs to find registration.';
export const PROMPT = 'Do you guess, or ask again?';
// the instruction panel (only on the choice and the practice screens)
export const INSTRUCTION = {
  choose: PROMPT,
  practise: 'Your turn. Say Ananya’s question out loud.',
};
export const FEEDBACK = {
  guess: 'That didn’t work. Try asking.',
  ask: 'Just like you practised. Asking works.',
};
// the Hint button (after a first guess): the brief's longer feedback for S04A
export const HINT = 'Guessing is risky. Let’s try ask again instead.';
// a second guess: the answer is shown ("Here it is")
export const SHOWN = 'Choose “Ask again”. Asking is safer than guessing.';
// Practice screen: one line under the mic for each microphone state.
export const MIC_TEXT = {
  idle: 'Tap the mic and say it. No mic? Say it aloud, then tap Done.',
  requesting: 'Allow the microphone to record…',
  recording: 'Recording… tap to stop.',
  recorded: 'Nice! The Senior answers next.',
  denied: 'The microphone is off. Say it out loud, then tap Done.',
  unsupported: 'No microphone here. Say it out loud, then tap Done.',
  error: 'The microphone did not work. Say it out loud, then tap Done.',
};
// The end of the stage (S08): a clear finish before Stage 3, which opens from
// here behind the launch cover (review, 16 December 2026: Stage 3 used to start
// straight after the story).
export const HANDOFF = {
  title: 'Stage 2 complete!',
  text: 'You finished The Senior’s Directions. Next, help Ananya follow the directions to reach Registration, Room 12.',
  next: 'Next: Find Room 12',
};

// clip id -> speaker and the full subtitle (Part A and Part B use timed captions instead).
// The opening's first sentence and the closing: script of 21 December 2026.
export const LINES = {
  intro: { who: 'Narrator', text: 'It’s obvious that guessing might not be a wrong approach, but it is always better to reconfirm to be sure. Ananya asks a senior where she needs to go for registration and what time it starts.' },
  guess: { who: 'Narrator', text: FEEDBACK.guess },
  ask: { who: 'Narrator', text: FEEDBACK.ask },
  'ananya-ask': { who: 'Ananya', text: PHRASE },
  closing: { who: 'Narrator', text: 'Ananya asked again and confirmed the directions in her own words. Now she knows where to go. Can you help her reach the registration room by following the directions?' },
  next: { who: 'Narrator', text: 'Now, help Ananya follow the directions to reach Registration, Room 12.' },
};
export const NARRATOR_CLIPS = ['intro', 'guess', 'ask', 'closing', 'next'];

// Part A: fragments only, timed to the noisy delivery. They never give the
// room number or the full route. Keys match senior-fast.gestures.json.
export const PART_A_CAPTIONS = [
  ['registration', 'Registration…'],
  ['room', 'Room…'],
  ['straight', 'straight…'],
  ['leftWord', 'left…'],
];
// Part B: full phrases, in step with the clear speech. Keys match senior-clear.gestures.json.
export const PART_B_CAPTIONS = [
  ['registration', 'Registration is in Room 12.'],
  ['straight', 'Go straight,'],
  ['left', 'then take the second left'],
  ['right', 'and first right.'],
];

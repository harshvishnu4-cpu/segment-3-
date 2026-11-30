// Stage 2: The Senior's Directions. All words live here.
// Spoken lines are exactly as given in STAGE2-BUILD.md.
export const PHRASE = 'Sorry, could you say that again?';

export const ON_SCREEN_INTRO = '10:00 — Ananya needs to find registration.';
export const PROMPT = 'Do you guess, or ask again?';
export const FEEDBACK = {
  guess: 'That didn’t work. Try asking.',
  ask: 'Just like you practised. Asking works.',
};
export const HANDOFF = {
  title: 'Directions Activity',
  text: 'Now, help Ananya follow the directions to reach Registration (Room 12).',
};

// clip id -> speaker and the full subtitle (Part A and Part B use timed captions instead)
export const LINES = {
  intro: { who: 'Narrator', text: 'Ananya asks a senior where she needs to go for registration and what time it starts.' },
  guess: { who: 'Narrator', text: FEEDBACK.guess },
  ask: { who: 'Narrator', text: FEEDBACK.ask },
  'ananya-ask': { who: 'Ananya', text: PHRASE },
  closing: { who: 'Narrator', text: 'Ananya asked, and now she knows the way.' },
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

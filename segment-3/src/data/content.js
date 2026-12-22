// All learner-facing content. The situation component and the state machine
// are generic; adding or editing a situation only means editing this file.

export const ACTIVITY_ID = 'ask-again';
export const TITLE = 'Ask Again';
export const BACK_URL = './path.html';
export const PHRASE = 'Sorry, could you say that again?';
// The ways to ask again that the opening teaches (the dialogue box shows them
// one by one); the stage practises the first.
export const ASK_PHRASES = [PHRASE, 'Pardon?', 'Could you please repeat that?', 'Sorry, I didn’t catch that.'];
export const QUESTION = 'Do you guess, or ask?';
export const CHOOSE_LABEL = 'Choose one';
export const SAY_IT = `Say it: “${PHRASE}”`;

// Stage timer and the waits before a screen moves on by itself.
export const TIMING = {
  // The learning path says about 10 minutes; the timer allows 1.5 times that.
  // ?limit=<seconds> overrides it for testing.
  stageLimitS: 15 * 60,
  afterLineMs: 1200, // a screen moves on this long after its line has been heard
  askedBeatMs: 1500, // after the learner has asked again: the question on the whole scene, then the clear reply
  afterRecordingMs: 4000, // after a recording: time to tap "Hear my try" before the reply comes
};

// What the narrator says after the learner chooses, situation by situation
// (script of 22 December 2026). Clip ids: feedbackId(situation, choice).
export const FEEDBACK = {
  bus: { ask: 'Well done!', guess: 'It is better to ask again.' },
  market: { ask: 'Good choice!', guess: 'Ask again to be sure.' },
  phone: { ask: 'Great job!', guess: 'It is better to confirm than to guess.' },
};
export const feedbackId = (situationId, choice) => `feedback-${choice}-${situationId}`;

// The Hint button appears after the learner guesses. It points at the key
// thing: on the question, the line that was hard to catch; while practising,
// the line to say.
export const HINT = {
  question: (s) => `You did not catch what the ${s.otherName.toLowerCase()} said, so a guess could be wrong. Ask: “${PHRASE}”`,
  rehearsal: (s) => `Say “${PHRASE}” Then the ${s.otherName.toLowerCase()} says it again, clearly.`,
};

export const NARRATOR_SCENE = {
  background: 'bg-narrator',
  description: 'A friendly narrator stands in a bright room.',
  actors: [{ art: 'narrator', role: 'narrator' }],
};

// The phone address is a fictional placeholder (see STORYBOARD.md). It is the
// same in the unclear and the clear version.
const PHONE_ADDRESS = '12 Lake View Road, near the post office.';

export const SITUATIONS = [
  {
    id: 'bus',
    label: 'Bus',
    background: 'bg-bus',
    description: 'A crowded bus. You are standing near the conductor, who is by the door.',
    actors: [
      { art: 'learner-bus', role: 'learner' },
      { art: 'conductor', role: 'other' },
    ],
    otherName: 'Conductor',
    reply: 'Next stop Gandhi Chowk. Get down from the back door.',
  },
  {
    id: 'market',
    label: 'Market',
    background: 'bg-market',
    description: 'A busy market lane. You are asking a stranger, a woman with a shopping bag, who is pointing the way.',
    actors: [
      { art: 'learner-market', role: 'learner' },
      { art: 'shopkeeper', role: 'other' },
    ],
    otherName: 'Stranger', // review, round 3: not a shopkeeper (there is no shop counter), a stranger in the market
    reply: 'Go past the temple, turn right, third shop.',
  },
  {
    id: 'phone',
    label: 'Phone',
    background: 'bg-room',
    description: 'You are at home on the phone. Your friend is on the line and the signal is weak.',
    actors: [
      { art: 'learner-phone', role: 'learner' },
      { art: 'friend', role: 'inset' },
    ],
    otherName: 'Friend',
    reply: PHONE_ADDRESS,
  },
];

// Audio clips. `text` is the script (also the optional transcript).
// `unclear: true` lines stay hidden in the transcript until explicitly opened.
// `tts` only tunes the DEVELOPMENT FALLBACK voice used while the recorded
// file <id>.mp3 is missing from src/assets/audio.
export const CLIPS = {
  // The opening is one spoken passage in four parts, each shown on its own
  // (script of 21 December 2026): the situation; how to ask; the four phrases,
  // one by one in the dialogue box beside her (a short pause after each); then
  // the last line, after a short pause.
  'intro-1': {
    speaker: 'Narrator',
    text: 'In our everyday lives, we often face situations where we struggle to understand what others are saying.',
  },
  'intro-2': {
    speaker: 'Narrator',
    text: 'You can politely ask someone to repeat what they said using simple phrases:',
  },
  'intro-3': {
    speaker: 'Narrator',
    text: ASK_PHRASES.join(' '),
  },
  'intro-4': {
    speaker: 'Narrator',
    text: 'Let us practise using this phrase in different situations.',
  },
  'bus-context': {
    speaker: 'Narrator',
    text: 'You’re in a crowded bus. You ask the conductor, “Which is the next station?”',
  },
  // The learner's question (on the bus and at the market: a video of the
  // learner asking), then the reply the learner cannot catch.
  'bus-question': { speaker: 'You', text: 'Which is the next station?' },
  'bus-unclear': {
    speaker: 'Conductor',
    note: 'fast, engine noise',
    unclear: true,
    text: 'Next stop Gandhi Chowk, get down from the back door!',
    tts: { rate: 1.9, noise: 'engine' },
  },
  'bus-clear': {
    speaker: 'Conductor',
    text: 'Next stop Gandhi Chowk. Get down from the back door.',
    tts: { rate: 0.9 },
  },
  'market-context': {
    speaker: 'Narrator',
    text: 'You are in a busy market looking for a chemist. You ask a stranger for directions.',
  },
  'market-question': { speaker: 'You', text: 'Excuse me, where is the chemist shop?' },
  'market-unclear': {
    speaker: 'Stranger',
    note: 'fast, crowd noise',
    unclear: true,
    text: 'Go past the temple, turn right, third shop.',
    tts: { rate: 1.9, noise: 'crowd' },
  },
  'market-clear': {
    speaker: 'Stranger',
    text: 'Go past the temple, turn right, third shop.',
    tts: { rate: 0.9 },
  },
  'phone-context': {
    speaker: 'Narrator',
    text: 'Your friend has invited you home and is telling you her address on the phone. The line keeps breaking.',
  },
  'phone-unclear': {
    speaker: 'Friend',
    note: 'line breaking up',
    unclear: true,
    text: PHONE_ADDRESS,
    // Same address; the fallback voice drops syllables to imitate dropouts.
    tts: { text: 'Twelve La… … Road. Near the po… … fice.', rate: 1.25, noise: 'static' },
  },
  // The learner in each scene says the phrase (as a model before the learner's
  // turn, and in the dialogue before the clear reply). `rig`: whose talking
  // face moves (only the phone learner has one).
  'bus-ask-again': { speaker: 'You', text: PHRASE },
  'market-ask-again': { speaker: 'You', text: PHRASE },
  'phone-ask-again': { speaker: 'You', rig: 'Learner', text: PHRASE },
  'phone-clear': {
    speaker: 'Friend',
    text: PHONE_ADDRESS,
    tts: { rate: 0.9 },
  },
  ...Object.fromEntries(Object.entries(FEEDBACK).flatMap(([situationId, lines]) =>
    Object.entries(lines).map(([choice, text]) => [feedbackId(situationId, choice), { speaker: 'Narrator', text }]))),
  wrap: {
    speaker: 'Narrator',
    text: 'Three places, three fast or unclear messages, and the same simple fix each time: “Sorry, could you say that again?” The more you use it, the more naturally it comes. Now let’s see if Ananya remembers this on her first day.',
  },
};

export const ART_NAMES = [
  'bg-narrator',
  'bg-room',
  'bg-bus',
  'bg-market',
  'narrator',
  'learner-bus',
  'learner-market',
  'learner-phone',
  'conductor',
  'shopkeeper',
  'friend',
];

// Bundled local narration with paired lip-sync tracks.
export const NARRATOR_AUDIO_IDS = ['intro-1', 'intro-2', 'intro-3', 'intro-4', 'bus-context', 'market-context', 'phone-context', 'wrap'];
// The opening's parts and the pause (ms) after each before the next is shown.
export const INTRO_PARTS = ['intro-1', 'intro-2', 'intro-3', 'intro-4'];
export const INTRO_GAPS_MS = { 'intro-1': 900, 'intro-2': 350, 'intro-3': 800 };

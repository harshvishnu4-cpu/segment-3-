// Stage 6, "Join Your Ideas": every word the learner reads or hears.
// Narration, the table of three words, Sana's message, the four occurrences
// with their feedback, and the four speaking cards are verbatim from BUILD.md.

export const TITLE = 'Join Your Ideas';

// Timing, in one place. The stage timer sits in the header (the shared lesson
// kit): at 0 it shows "Time is up" and the whole stage starts again. It does not
// run while the stage is paused, the page is hidden, or the browser is asking
// about the microphone.
export const TIMING = {
  stageLimitS: 12 * 60, // the learning path says about 8 minutes; this is 1.5 times that
  clipCapMs: 30 * 1000, // a recording stops by itself after this long
  afterVoiceMs: 700, // after Sana's message ends, the words become choosable this much later
};
export const MAX_SELECTED = 4;

const A = (name) => `assets/audio/${name}`;
const line = (text, name) => ({ text, audio: A(name) });

export const NARRATION = line('and, but, because. Three small words that join your ideas.', 'teach-intro');
export const TEACH_NOTE = 'Joining two ideas can make your message clearer.';

// The three jobs a joining word can do. Colour is never the only sign: each has a label and an icon.
// `short` is the line under each answer on the classifying screen (the words of the brief's hint).
export const TAGS = Object.freeze({
  add: { id: 'add', word: 'and', label: 'Add', icon: 'plus', meaning: 'Add one more thing', short: 'One more thing', example: line('I asked, and she helped me.', 'teach-and') },
  different: { id: 'different', word: 'but', label: 'Different', icon: 'swap', meaning: 'Show a different or opposite idea', short: 'A different idea', example: line('I asked, but she spoke too fast.', 'teach-but') },
  reason: { id: 'reason', word: 'because', label: 'Reason', icon: 'question', meaning: 'Give the reason', short: 'The reason', example: line("I asked again because I didn't understand.", 'teach-because') },
});
export const TAG_ORDER = ['add', 'different', 'reason'];

export const SANA = {
  name: 'Sana',
  avatar: 'assets/images/sana',
  voice: line("Hi! I reached the bus stand at eight, but the bus was late. I waited and waited. I took an auto because I didn't want to be late. I reached on time, and I was so happy!", 'sana-voice'),
};
export const INSTRUCTION = 'Find the 4 joining words in Sana’s message. What does each one do?';

// The four occurrences, in order. `token` is the word's number in Sana's message
// (0 = "Hi"); the two "and"s are different tokens. `sentence` is the run of words
// shown when that occurrence is classified. A test checks every number here.
export const TARGETS = Object.freeze([
  { id: 'but', token: 8, word: 'but', tag: 'different', sentence: [1, 12], feedback: 'Different: she was there, but the bus was late.', hint: 'Look in the sentence about the bus stand.' },
  { id: 'and-waited', token: 15, word: 'and', tag: 'add', sentence: [13, 16], feedback: 'Add: one more thing — she kept waiting.', hint: 'Look in the sentence about waiting.' },
  { id: 'because', token: 21, word: 'because', tag: 'reason', sentence: [17, 27], feedback: 'Reason: why did she take an auto?', hint: 'Look in the sentence about the auto.' },
  { id: 'and-happy', token: 32, word: 'and', tag: 'add', sentence: [28, 36], feedback: 'Add: one more thing.', hint: 'There is one more. Look in the last sentence.' },
]);
export const TARGET_TOKENS = TARGETS.map((t) => t.token);

// Feedback goes in the lesson kit's bar, under its own first words ("That's it!",
// "Not quite", "Here it is"), so a leading "Yes" from the brief is not shown there.
export const FIND = {
  label: 'Your four joining words',
  listenFirst: 'Listen to Sana first.',
  count: (n) => `${n} of ${MAX_SELECTED} chosen`,
  check: 'Check',
  limit: 'You can choose 4 words. Tap one to take it away first.',
  right: 'Yes, 4 joining words.',
  // first wrong check: neutral, no hint (the Hint button gives one)
  retry: (kept) => (kept ? `You have ${kept} of the 4, and ${kept === 1 ? 'it stays' : 'they stay'} chosen. Have another look.` : 'None of those join two ideas. Have another look.'),
  reveal: 'The four joining words are: but, and, because, and. Each one joins two ideas.',
};
export const SORT = {
  ask: (word) => `What does “${word}” do here?`,
  choose: 'Choose what it does',
  retry: 'Look at the two ideas it joins, and try again.',
  hint: 'Ask: is it one more thing, a different idea, or a reason?',
};

export const SPEAK_INSTRUCTION = 'Say the two ideas as one sentence.';
const card = (id, a, b, model, also = '') => ({ id, a, b, model: line(model, `model-0${id}`), also });
export const CARDS = Object.freeze([
  card(1, 'The shop is open.', 'The owner is not there.', 'The shop is open, but the owner is not there.'),
  card(2, 'I missed the bus.', 'I woke up late.', 'I missed the bus because I woke up late.', '“I woke up late, so I missed the bus” is also fine.'),
  card(3, 'I have a pen.', 'I have a notebook.', 'I have a pen and a notebook.'),
  card(4, 'I called her.', 'She didn’t answer.', 'I called her, but she didn’t answer.'),
]);
export const SPEAK = {
  ideas: 'Two ideas',
  idle: 'Tap the microphone and say it.',
  privacy: 'Your voice stays on this device. Nobody else can hear it.',
  starting: 'Opening the microphone…',
  recording: 'Recording',
  done: 'Done',
  recorded: 'Recorded.',
  aloud: 'Said aloud.',
  aloudNote: 'Say it aloud, then choose Done.',
  mine: 'Play mine',
  modelLabel: 'One way to say it',
  check: 'Did you use the same joining word?',
  again: 'Try again',
  other: 'Other correct answers are possible.',
  mic: {
    denied: 'The microphone is off for this page. Say it aloud instead.',
    unsupported: 'This browser cannot record here. Say it aloud instead.',
    failed: 'The recording did not work. Try again, or say it aloud.',
    hidden: 'Recording stopped because the page was hidden. Record again when you are ready.',
    paused: 'Recording stopped because the stage was paused. Record again when you are ready.',
  },
};

export const COPY = {
  completeTitle: 'Well done',
  complete: 'and, but, because: three small words that join your ideas.',
};

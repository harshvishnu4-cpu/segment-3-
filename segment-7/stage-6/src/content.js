// Stage 6, "Join Your Ideas": every word the learner reads or hears.
// Narration, the table of three words, Sana's message, the four occurrences
// with their feedback, and the four speaking cards are verbatim from BUILD.md.

export const TITLE = 'Join Your Ideas';

// Proposed defaults from the brief, in one place. Times are active time: they do
// not run while the page is hidden or the browser is asking about the microphone.
export const TIMING = { task1Ms: 3 * 60 * 1000, task2Ms: 5 * 60 * 1000, clipCapMs: 30 * 1000 };
export const MAX_SELECTED = 4;

const A = (name) => `assets/audio/${name}`;
const line = (text, name) => ({ text, audio: A(name) });

export const NARRATION = line('and, but, because. Three small words that join your ideas.', 'teach-intro');
export const TEACH_NOTE = 'Joining two ideas can make your message clearer.';

// The three jobs a joining word can do. Colour is never the only sign: each has a label and an icon.
export const TAGS = Object.freeze({
  add: { id: 'add', word: 'and', label: 'Add', icon: 'plus', meaning: 'Add one more thing', example: line('I asked, and she helped me.', 'teach-and') },
  different: { id: 'different', word: 'but', label: 'Different', icon: 'swap', meaning: 'Show a different or opposite idea', example: line('I asked, but she spoke too fast.', 'teach-but') },
  reason: { id: 'reason', word: 'because', label: 'Reason', icon: 'question', meaning: 'Give the reason', example: line("I asked again because I didn't understand.", 'teach-because') },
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

export const FIND = {
  count: (n) => `${n} of ${MAX_SELECTED} chosen`,
  limit: 'You can choose 4 words. Tap one to take it away first.',
  right: 'Yes, 4 joining words.',
  retry: 'Not yet. Have another look.',
  reveal: 'The four joining words are: but, and, because, and. Each one joins two ideas.',
};
export const SORT = {
  ask: (word) => `What does “${word}” do here?`,
  retry: 'Not this one. Try again.',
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
  idle: 'Tap the microphone and say it.',
  privacy: 'Your voice stays on this device. Nobody else can hear it.',
  starting: 'Opening the microphone…',
  recording: 'Recording',
  recorded: 'Recorded.',
  aloud: 'Said aloud.',
  mine: 'Play mine',
  model: 'Hear a model',
  aloudButton: 'Practise aloud',
  check: 'Did you use the same joining word?',
  like: 'Mine is like the model',
  again: 'Try again',
  goOn: 'Go on',
  other: 'Other correct answers are possible.',
  mic: {
    denied: 'The microphone is off for this page. Say it aloud instead.',
    unsupported: 'This browser cannot record here. Say it aloud instead.',
    failed: 'The recording did not work. Try again, or say it aloud.',
    hidden: 'Recording stopped because the page was hidden. Record again when you are ready.',
  },
};

export const COPY = {
  lapse1Title: 'Let’s start this task again',
  lapse1: 'Time ran out for the listening task. It can start again, with your choices cleared. Or you can go on to speaking.',
  lapse2Title: 'Let’s start the speaking again',
  lapse2: 'Time ran out for the speaking cards. They can start again from card 1, with your recordings cleared. Or you can finish here.',
  completeTitle: 'Well done',
  complete: 'and, but, because: three small words that join your ideas.',
};

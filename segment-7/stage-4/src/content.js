// Stage 4, "Words Around the Word": every word the learner reads or hears.
// Sentences, meanings and feedback are verbatim from BUILD.md section 5; the
// ten library entries are verbatim from section 8. The five challenges are data
// only: one question screen plays them all.

export const TITLE = 'Words Around the Word';

// Timing, kept here so it can be changed in one place. At 0 the header timer
// shows "Time is up" and the stage starts again (the shared lesson kit).
export const TIMING = {
  stageLimitS: 12 * 60, // the stage timer in the header (the learning path says about 8 minutes; this is 1.5 times that)
  hintLockMs: 900, // after a first wrong choice the cards are held this long while the clues glow
  afterNarrationMs: 1200, // the teaching card stays this long after the narrator stops
};

const A = (path) => `assets/audio/${path}`;
const I = (name) => `assets/images/${name}`;

export const TEACH = {
  title: 'Use the words around the word',
  narration: { text: "Don't know a word? Look at the words around it. They give you clues.", audio: A('intro') },
  // “Please wait in the queue.” with the clue underlined and the target in bold
  example: { before: 'Please ', clue: 'wait', middle: ' in the ', target: 'queue', after: '.' },
  support: 'Look for clues. Guess the meaning. Check if it makes sense.',
  image: I('teach-queue'),
  alt: 'People standing in a line, one behind another, waiting.',
};

export const PROMPT = 'Highlight words that help you guess the meaning.';
export const PROMPT_NOTE = 'You can skip this.';

// Spans are inclusive ranges of word numbers (0 = the first word of the sentence).
// They are data, checked by a test against the words they are meant to cover.
const question = (id, q) => ({ id, audioSrc: A(`questions/${id}`), correctId: 'A', ...q, options: q.options.map((label, i) => ({ id: 'ABC'[i], label })) });

export const QUESTIONS = Object.freeze([
  question('corridor', {
    sentence: 'Walk down the corridor. Room 12 is the third door on the left.',
    target: 'corridor',
    targetSpan: [3, 3],
    clueSpans: [[0, 1], [9, 9]], // "Walk down", "door"
    options: ['a long passage inside a building', 'a big garden', 'a staircase'],
    correctFeedback: "Yes. 'Walk down' and 'door' tell you it is inside a building.",
    wrongFeedback: "Look at 'walk down' and 'door'.",
  }),
  question('queue', {
    sentence: 'There is a long queue at the bank. Please wait for your turn.',
    target: 'queue',
    targetSpan: [4, 4],
    clueSpans: [[9, 12]], // "wait for your turn"
    options: ['a line of people waiting', 'a kind of form', 'a closed door'],
    correctFeedback: "Yes. 'Wait for your turn' is the clue.",
    wrongFeedback: "What do people do at a bank when it is busy? Look at 'wait'.",
  }),
  question('landmark', {
    sentence: 'The temple is a good landmark. Everyone in the area knows it.',
    target: 'landmark',
    targetSpan: [5, 5],
    clueSpans: [[6, 11]], // "Everyone in the area knows it"
    options: ['a place that helps you find your way', 'a map', 'a bus stop'],
    correctFeedback: "Yes. 'Everyone knows it', so it helps people find a place.",
    wrongFeedback: "Look at 'everyone in the area knows it'.",
  }),
  question('mild', {
    sentence: 'The doctor said the pain is mild, so you do not need to worry.',
    target: 'mild',
    targetSpan: [6, 6],
    clueSpans: [[8, 13]], // "you do not need to worry"
    options: ['not strong', 'very bad', 'new'],
    correctFeedback: "Yes. 'You do not need to worry' means it is not strong.",
    wrongFeedback: "Would the doctor say 'don't worry' if the pain was very bad?",
  }),
  question('urgent', {
    sentence: 'This letter is urgent. Please give it to the manager today.',
    target: 'urgent',
    targetSpan: [3, 3],
    clueSpans: [[10, 10]], // "today"
    options: ['must be done quickly', 'very long', 'not important'],
    correctFeedback: "Yes. 'Today' tells you it can't wait.",
    wrongFeedback: "Look at 'today'. When must the manager get it?",
  }),
]);

/** After a second wrong choice the meaning is given, without saying "Yes". */
export function revealedFeedback(q) {
  const meaning = q.options.find((o) => o.id === q.correctId).label;
  return `The meaning is: ${meaning}. ${q.correctFeedback.replace(/^Yes\.\s*/, '')}`;
}

// ---------- the vocabulary library: exactly these ten, in this order ----------
const entry = (id, word, example, alt) => ({ id, word, example, imageSrc: I(id), alt, audioSrc: A(`vocab/${id}`) });
export const VOCAB = Object.freeze([
  entry('excuse-me', 'excuse me', 'Excuse me, where is Room 12?', 'A raised hand.'),
  entry('repeat', 'repeat', 'Could you repeat that, please?', 'An arrow going round in a circle.'),
  entry('slowly', 'slowly', 'Please speak slowly.', 'A tortoise.'),
  entry('corridor', 'corridor', 'Walk down the corridor.', 'A long passage inside a building, with doors along one side.'),
  entry('queue', 'queue', 'Please wait in the queue.', 'People standing in a line at a bank.'),
  entry('landmark', 'landmark', 'The temple is a good landmark.', 'A temple with a map pin beside it.'),
  entry('just-past', 'just past', 'The shop is just past the temple.', 'An arrow goes past a temple and stops just after it.'),
  entry('behind', 'behind', 'Put the boxes behind the counter.', 'A ball behind a box.'),
  entry('in-front-of', 'in front of', 'Put the bags in front of the door.', 'A ball in front of a box.'),
  entry('across-from', 'across from', 'The medical shop is across from the bank.', 'Two shops facing each other across a road.'),
]);

export const COPY = {
  ask: (word) => `What does “${word}” mean?`,
  choose: 'Choose the meaning',
  clear: 'Clear highlights',
  hear: 'Hear the sentence',
  libraryTitle: 'Word library',
  libraryLead: 'Ten words from this segment. Tap a speaker to hear the word and its sentence.',
  lapseTitle: 'Let’s look at this sentence again',
  lapse: 'It has been a while. This sentence starts again; the ones you finished are kept.',
  completeTitle: 'Well done',
  complete: 'Don’t know a word? Look for the clues around it.',
};

// Stage 7, "Write It Joined": every word the learner reads or hears.
// The four questions, the word asked for, the example replies and Sana's
// acknowledgements are verbatim from BUILD.md, as are the hint, the comparison
// line and the Room 12 end card.

export const TITLE = 'Write It Joined';
export const STORE_KEY = 'segment7.stage7.v1';

// Timing, in one place. The stage timer sits in the header (the shared lesson
// kit): at 0 it shows "Time is up" and the whole stage starts again. It runs in
// the chat and the comparison, and stops at the Room 12 end card.
export const TIMING = {
  stageLimitS: 15 * 60, // the learning path says about 10 minutes; this is 1.5 times that
  replyDelayMs: 450, // Sana's answer follows the learner's message after a short beat
};

export const SANA = { name: 'Sana', avatar: 'assets/images/sana' };
export const INSTRUCTION = 'Reply in one sentence. Join your ideas using the word shown.';

// `words`: the joining word(s) the reply must contain as a whole word.
// `model` stays hidden until the comparison (or a second attempt that still lacks the word).
export const TURNS = Object.freeze([
  { ask: 'Hi! Can you come to the market today?', words: ['but'], model: 'I want to come, but I am busy till 5.', ack: 'Oh OK!', reason: '“but” shows a different idea.' },
  { ask: 'OK! What do you need to buy?', words: ['and'], model: 'I need a notebook and a pen.', ack: 'Nice!', reason: '“and” adds one more thing.' },
  { ask: 'Why do you need them?', words: ['because'], model: 'I need them because my classes start tomorrow.', ack: 'Good luck!', reason: '“because” gives the reason.' },
  { ask: 'How was your first day?', words: ['and', 'but'], model: 'I got lost, but Meera helped me.', ack: 'So happy for you!', reason: '“but” shows a different idea.' },
]);

export const chipText = (turn) => `use: ${TURNS[turn].words.join(' / ')}`;
export const hintText = (turn) => (TURNS[turn].words.length === 1 ? `Use '${TURNS[turn].words[0]}' to join your two ideas.` : "Use 'and' or 'but' to join your two ideas.");

export const CHECKS = [
  { id: 'joiningWord', label: 'Joining word used' },
  { id: 'capital', label: 'Capital letter' },
  { id: 'punctuation', label: 'End punctuation' },
];
export const NOTES = { capital: 'Start with a capital letter.', punctuation: 'End with a full stop.' };

// Right and wrong go in the lesson kit's feedback bar, under its own first words
// ("That's it!", "Not quite", "Hint", "Here it is").
export const COPY = {
  replyLabel: 'Your reply',
  placeholder: 'Write your reply…',
  send: 'Send',
  neutral: 'Not sent yet. Have another look at your reply.',
  sent: (word) => `You used “${word}” to join your ideas.`,
  useExample: 'Use the example',
  skipped: 'You skipped this one.', // only in a conversation saved before Skip was taken away
  allSent: 'All four replies sent.',
  allSentNext: 'Next, compare them with the examples.',
  compareTitle: 'Compare your replies',
  compareLine: "Your replies don't have to match. Check: did you use the joining word to join two ideas?",
  yours: 'You wrote',
  theirs: 'Example',
  notAnswered: 'Not answered',
  exampleUsed: 'Example used',
  noStorage: 'This browser is not saving your progress. It will be lost if the page is reloaded.',
};

export const END = {
  narration: { text: 'Ananya and Meera found Room 12. Next, they have to fill in a form.', audio: 'assets/audio/room-12-narration' },
  next: 'Next: Filling the Form',
  image: 'assets/images/room-12-end',
  alt: 'Ananya and Meera at the door of Room 12. Inside, a short queue waits at a desk with forms on it.',
};

// Stage 2, "Ask Before You Guess": every word the learner reads or hears.
// Dialogue, options and feedback are verbatim from BUILD.md section 5.
// The four places are data only: one controller and one renderer play them all.

export const TITLE = 'Ask Before You Guess';
export const SCENE_LIMIT_MS = 150 * 1000; // active time allowed in one place
export const RECORD_CAP_MS = 8000; // a default: the brief gives no recording limit
export const WARN_AT_MS = 30 * 1000;

const A = (path) => `assets/audio/${path}`;

export const NARRATION = {
  text: "Meera spoke too fast, and Ananya asked her to slow down. People at counters often speak fast too. Don't guess. Ask, and they will say it again.",
  audio: A('intro/narrator'),
};

export const TEACH = [
  { id: 'again', icon: 'again', phrase: 'Sorry, could you say that again, please?', when: 'You missed everything.', audio: A('teaching/again') },
  { id: 'slowly', icon: 'slow', phrase: 'Could you speak slowly, please?', when: 'It was too fast.', audio: A('teaching/slowly') },
  { id: 'detail', icon: 'detail', phrase: 'Sorry, how many days? / which bus? / which counter?', when: 'You missed one detail.', audio: A('teaching/detail') },
];

export const SHARED = {
  asked: { text: 'Good. You asked, and now you will hear it slowly.', audio: A('feedback/asked') },
  skipped: { text: 'Guessing is risky. Try asking.', audio: A('feedback/skipped') },
  complete: { text: 'Great! You practised asking instead of guessing.', audio: A('feedback/complete') },
  noMic: 'You can say it aloud without recording.',
  timeout: 'Time ran out for this place. Let’s try it once more.',
};

const scene = (id, s) => ({
  id,
  background: `assets/backgrounds/${id}`,
  ...s,
  fast: { text: s.fast, audio: A(`${id}/fast`) },
  slow: { text: s.slow, audio: A(`${id}/slow`) },
  correctFeedback: { text: s.correctFeedback, audio: A(`${id}/correct`) },
  wrongFeedback: Object.fromEntries(Object.entries(s.wrongFeedback).map(([opt, [key, text]]) => [opt, { text, audio: A(`${id}/${key}`) }])),
  explanation: { text: s.explanation, audio: A(`${id}/explain`) },
});

export const SCENES = Object.freeze(
  [
    scene('chemist', {
      place: 'Chemist',
      speaker: 'Pharmacist',
      fast: "Take one after breakfast and one after dinner, for five days, and come back if the fever doesn't go.",
      slow: 'One after breakfast. One after dinner. For five days.',
      detailPhrase: 'Sorry, how many days?',
      question: 'How many days?',
      options: [3, 5, 7],
      correct: 5,
      correctFeedback: 'Yes, five days.',
      wrongFeedback: {
        3: ['wrong', 'Listen to the slow version again. Count the days.'],
        7: ['wrong', 'Listen to the slow version again. Count the days.'],
      },
      explanation: 'The chemist said “for five days”, so the answer is 5.',
    }),
    scene('bus', {
      place: 'City bus',
      speaker: 'Conductor',
      fast: "This bus doesn't go to the station, get down at the next stop and take twenty-one from the other side.",
      slow: 'Get down at the next stop. Take bus twenty-one.',
      detailPhrase: 'Sorry, which bus?',
      question: 'Which bus?',
      options: [12, 21, 31],
      correct: 21,
      correctFeedback: 'Yes, bus 21.',
      wrongFeedback: {
        12: ['wrong-12', 'Not 12. The numbers are swapped. Listen again.'],
        31: ['wrong-31', "Listen for 'twenty-one'."],
      },
      explanation: 'Twenty-one means 21, not 12 or 31.',
    }),
    scene('bank', {
      place: 'Bank',
      speaker: 'Clerk',
      fast: 'Fill this slip, sign at the back, and stand in line at counter four.',
      slow: 'Fill the slip. Sign at the back. Go to counter four.',
      detailPhrase: 'Sorry, which counter?',
      question: 'Which counter?',
      options: [4, 14, 40],
      correct: 4,
      correctFeedback: 'Yes, counter four.',
      wrongFeedback: {
        14: ['wrong', 'Four, not fourteen or forty. Listen to the end of the number.'],
        40: ['wrong', 'Four, not fourteen or forty. Listen to the end of the number.'],
      },
      explanation: 'The clerk said counter four, so choose 4.',
    }),
    scene('railway', {
      place: 'Railway enquiry',
      speaker: 'Enquiry clerk',
      fast: "Train's on platform three at four-forty, take the bridge.",
      slow: 'Platform three. Four-forty. Take the bridge.',
      detailPhrase: 'Sorry, which platform?',
      question: 'Which platform?',
      options: [3, 4, 13],
      correct: 3,
      correctFeedback: 'Yes, platform three.',
      wrongFeedback: {
        4: ['wrong-4', 'Four-forty is the time. Which platform?'],
        13: ['wrong-13', 'Three, not thirteen. Listen again.'],
      },
      explanation: 'Three is the platform number; four-forty is the time.',
    }),
  ].map(Object.freeze),
);

/** The three speaking scaffolds on an Ask screen: two full phrases and this place's detail question. */
export const scaffolds = (sc) => [TEACH[0].phrase, TEACH[1].phrase, sc.detailPhrase];

/** With no sound file, a line is held on screen for a time worked out from its length. */
export const fallbackMs = (text) => Math.max(1800, text.trim().split(/\s+/).length * 380 + 500);

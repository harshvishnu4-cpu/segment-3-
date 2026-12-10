// Stage 2, "Ask Before You Guess": every word the learner reads or hears.
// Dialogue, options and feedback are verbatim from BUILD.md section 5. The
// hints (shown when the learner taps Hint after a first wrong answer) are not in
// the brief: they point at the number to listen for without giving it away.
// The four places are data only: one controller and one renderer play them all.

export const TITLE = 'Ask Before You Guess';
export const RECORD_CAP_MS = 8000; // a default: the brief gives no recording limit

// Timing, kept here so it can be changed in one place. The stage timer sits in
// the header (shared lesson kit); at 0 it shows "Time is up" and the whole
// stage starts again. Screens move on by themselves: after a sound ends, or,
// with no sound, once its words have had time to be read (readTime in the kit).
export const TIMING = {
  stageLimitS: 15 * 60, // the learning path says about 10 minutes; this is 1.5 times that
  beforeFastMs: 900, // a new place settles on screen, then the fast line starts
  afterNarrationMs: 1200, // the title card stays this long after the narrator stops
  afterTeachMs: 1500, // the three ways to ask stay this long after the last one is heard
  afterSlowMs: 700, // after the slow line, the question comes
  afterLineMs: 600, // after the last feedback line of a place, the next place comes
};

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
};

// The words in the instruction panel above each screen the learner acts on.
// (Not in the brief: written for the shared lesson layout.)
export const COPY = {
  ask: (sc) => `Ask the ${sc.speaker.toLowerCase()} to say it again. Tap the microphone and speak.`,
  recording: 'Ask now. Tap Done when you have finished.',
  fallback: 'Say it aloud, then tap “I’ve asked”.',
  check: (sc) => `${sc.question} Choose the number you heard.`,
  sayLabel: 'You can say',
  numberLabel: 'Choose the number',
  slowLabel: 'Not sure?',
  slow: 'Hear it slowly',
  fastWait: 'Listen carefully. You will hear it once.',
  listening: 'Listening…',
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
      hint: 'Listen to the end of the slow line: “For … days.” Count the days.',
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
      hint: 'Listen for the number just after “Take bus”.',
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
      hint: 'Listen for the number just after “Go to counter”.',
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
      hint: 'Listen for the number just after “Platform”. The other number is a time.',
    }),
  ].map(Object.freeze),
);

/** The three speaking scaffolds on an Ask screen: two full phrases and this place's detail question. */
export const scaffolds = (sc) => [TEACH[0].phrase, TEACH[1].phrase, sc.detailPhrase];


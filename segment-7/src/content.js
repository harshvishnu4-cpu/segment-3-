// Everything the learner reads or hears, and the scene-by-scene timeline.
// Playback, recording and UI read this file; none of them hold their own copy.

export const TITLE = 'Meet Meera';

// Timing, kept here so it can be changed in one place.
export const TIMING = {
  // The stage timer in the header (shared lesson kit). The learning path says
  // about 7 minutes; the limit is 1.5 times that. It starts with the story
  // (after the title screen) and stops at the end card. At 0 the header shows
  // "Time is up" and the stage starts again. ?limit=<seconds> overrides it.
  stageLimitS: 1.5 * 7 * 60,
  afterReviewMs: 1200, // "Listen to your run" stays this long after the last line, then the questions come
};
// At a speaking stop: a 5 s ring, then 3 s more (8 s in all). A recording stops
// there; without a recording the stop moves on there too (or on Done).
export const RECORD = { primaryMs: 5000, extraMs: 3000 };

// The corridor is drawn 3200 x 1080; the camera looks at a 1920 x 1080 window of it.
export const WORLD = { w: 3200, h: 1080, floorY: 950, figureH: 560, headY: 130 };

// ---------- spoken lines (exact wording from BUILD.md) ----------
export const LINES = {
  a1: { speaker: 'ananya', label: 'Ananya', text: 'Excuse me, how do I get to Room 12?', audio: 'assets/audio/ananya/a1' },
  a2: { speaker: 'ananya', label: 'Ananya', text: 'Sorry, could you speak slowly, please?', audio: 'assets/audio/ananya/a2' },
  a3: { speaker: 'ananya', label: 'Ananya', text: 'Just past Reception, next to Accounts. Thank you!', audio: 'assets/audio/ananya/a3' },
  a4: { speaker: 'ananya', label: 'Ananya', text: "I'm Ananya. This is my first day too!", audio: 'assets/audio/ananya/a4' },
  // Meera's name is not shown until she has said it.
  m1: { speaker: 'meera', label: 'Student', pace: 'fast', text: "Room twelve's just past Reception next to Accounts but the queue's long so go now.", audio: 'assets/audio/meera/m1-fast' },
  m2: { speaker: 'meera', label: 'Student', pace: 'slow', text: "Room 12 is just past Reception. It's next to Accounts.", audio: 'assets/audio/meera/m2-slow' },
  m3: { speaker: 'meera', label: 'Student', text: "That's right. I'm going there too, because I'm new. I'm Meera.", audio: 'assets/audio/meera/m3' },
  m4: { speaker: 'meera', label: 'Meera', text: "Come, let's go together.", audio: 'assets/audio/meera/m4' },
};

// With no voice file, a line is held on screen for a time worked out from its length.
const MS_PER_WORD = { fast: 170, slow: 520, normal: 360 };
export function lineFallbackMs(line) {
  const words = line.text.trim().split(/\s+/).length;
  return Math.max(1600, words * MS_PER_WORD[line.pace || 'normal'] + 400);
}

// ---------- the four learner stops ----------
export const STOPS = {
  stop1: {
    guidedPrompt: 'Ask her the way.',
    independentPrompt: 'Ask the way.',
    hints: ['Excuse me, where is Room 12?', 'Excuse me, how do I get to Room 12?'],
    marker: 'Ask the way',
  },
  stop2: {
    guidedPrompt: 'Too fast! Ask her.',
    independentPrompt: 'Ask her to slow down.',
    hints: ['Sorry, could you speak slowly, please?', 'Could you say that again, more slowly, please?'],
    marker: 'Ask again',
  },
  stop3: {
    guidedPrompt: 'Say it back.',
    independentPrompt: 'Say it back.',
    hints: ['Just past Reception, next to Accounts. Thank you!', 'So, Room 12 is past Reception, next to Accounts. Is that right?'],
    marker: 'Say it back',
  },
  stop4: {
    guidedPrompt: null, // not interactive in the guided round
    independentPrompt: 'Tell her your name.',
    hints: [],
    marker: 'Give your name',
  },
};
export const STOP_ORDER = ['stop1', 'stop2', 'stop3', 'stop4'];

// ---------- camera positions: [focus x, focus y, zoom] ----------
const A = 1500; // where Ananya stands
const M = 1100; // where Meera stops
const TWO = [1300, 590, 1.4];
const ON_ANANYA = [1470, 600, 1.9];
const ON_MEERA = [1180, 545, 1.7];
const WALK_TO = 850; // how far they walk together at the end

// ---------- supplied pictures ----------
// Full-frame 16:9 pictures in assets/scenes/. A scene names its pictures in
// `still` ([[time in ms, name], ...]); when every one of them has been supplied
// the scene is shown with them, otherwise with the drawn corridor.
// heads: where each face is, as fractions of the picture [x, y]. The camera
// leans towards whoever is speaking, and the learner's bubble sits by Ananya.
export const STILLS = {
  'out-1': { heads: { ananya: [0.83, 0.38] } }, // Ananya steps out of Room 2
  'out-2': { heads: { ananya: [0.84, 0.38] } }, // one step further
  meets: { heads: { ananya: [0.74, 0.21], meera: [0.27, 0.22] } }, // Meera walks up
  waves: { heads: { ananya: [0.74, 0.2], meera: [0.27, 0.22] } }, // Ananya raises her hand
  together: { heads: { ananya: [0.53, 0.19], meera: [0.36, 0.19] } }, // walking together, "Meera" tag in the picture
  'room-12': { heads: { ananya: [0.19, 0.31], meera: [0.28, 0.33] } }, // they arrive at Room 12
};

// ---------- scenes ----------
// kind 'stop'  : a frozen frame that waits for the learner.
// stopBefore   : independent round only, freeze before this scene's line.
// slot         : this scene's line is Ananya's; in the independent round the
//                learner has just said it, so the model voice and subtitle are left out.
// Tracks are lists of [time in ms, value...]; numbers ease between keys, words switch.
export const SCENES = [
  {
    id: 'S01', ms: 4000,
    still: [[0, 'out-1'], [1700, 'out-2']],
    cam: [[0, 1340, 560, 1], [4000, 1400, 575, 1.15]],
    ananya: { x: [[0, 1300], [2000, A]], pose: [[0, 'walk'], [2000, 'look']], face: [[0, 'right'], [2000, 'left']], show: [[0, 0], [500, 1]] },
    meera: { x: [[0, 380]], pose: [[0, 'idle']], face: [[0, 'right']], show: [[0, 0]] },
  },
  {
    id: 'S02', ms: 4000,
    still: [[0, 'meets'], [2400, 'waves']],
    cam: [[900, ...TWO]],
    ananya: { x: [[0, A]], pose: [[0, 'idle'], [2400, 'wave']], face: [[0, 'left']], show: [[0, 1]] },
    meera: { x: [[0, 420], [2900, M]], pose: [[0, 'walk'], [2900, 'idle']], face: [[0, 'right']], show: [[0, 1]] },
  },
  {
    id: 'S03', kind: 'stop', stop: 'stop1', ms: 500,
    still: [[0, 'waves']],
    cam: [[450, ...TWO]],
    ananya: { x: [[0, A]], pose: [[0, 'idle']], face: [[0, 'left']], show: [[0, 1]] },
    meera: { x: [[0, M]], pose: [[0, 'idle']], face: [[0, 'right']], show: [[0, 1]] },
  },
  {
    id: 'S04', line: 'a1', slot: 'stop1', ms: 900,
    still: [[0, 'waves']],
    cam: [[300, ...TWO]],
    ananya: { x: [[0, A]], pose: [[0, 'polite']], face: [[0, 'left']], show: [[0, 1]] },
    meera: { x: [[0, M]], pose: [[0, 'idle']], face: [[0, 'right']], show: [[0, 1]] },
  },
  {
    id: 'S05', line: 'm1', ms: 1200,
    still: [[0, 'meets']],
    cam: [[500, 1230, 545, 1.6]],
    ananya: { x: [[0, A]], pose: [[0, 'idle'], [1500, 'confused']], face: [[0, 'left']], show: [[0, 1]] },
    meera: { x: [[0, M]], pose: [[0, 'vague']], face: [[0, 'right']], show: [[0, 1]] },
  },
  {
    id: 'S06', kind: 'stop', stop: 'stop2', ms: 500,
    still: [[0, 'meets']],
    cam: [[450, ...ON_ANANYA]],
    ananya: { x: [[0, A]], pose: [[0, 'confused']], face: [[0, 'left']], show: [[0, 1]] },
    meera: { x: [[0, M]], pose: [[0, 'idle']], face: [[0, 'right']], show: [[0, 1]] },
  },
  {
    id: 'S07', line: 'a2', slot: 'stop2', ms: 900,
    still: [[0, 'waves']],
    cam: [[300, ...ON_ANANYA]],
    ananya: { x: [[0, A]], pose: [[0, 'polite']], face: [[0, 'left']], show: [[0, 1]] },
    meera: { x: [[0, M]], pose: [[0, 'idle']], face: [[0, 'right']], show: [[0, 1]] },
  },
  {
    id: 'S08', line: 'm2', ms: 1200,
    still: [[0, 'meets']],
    cam: [[500, 1260, 545, 1.45], [5200, 1520, 510, 1.3]],
    ananya: { x: [[0, A]], pose: [[0, 'idle']], face: [[0, 'left']], show: [[0, 1]] },
    meera: { x: [[0, M]], pose: [[0, 'point']], face: [[0, 'right']], show: [[0, 1]] },
  },
  {
    id: 'S09', kind: 'stop', stop: 'stop3', ms: 500,
    still: [[0, 'meets']],
    cam: [[450, ...ON_ANANYA]],
    ananya: { x: [[0, A]], pose: [[0, 'smile']], face: [[0, 'left']], show: [[0, 1]] },
    meera: { x: [[0, M]], pose: [[0, 'idle']], face: [[0, 'right']], show: [[0, 1]] },
  },
  {
    id: 'S10', line: 'a3', slot: 'stop3', ms: 900,
    still: [[0, 'waves']],
    cam: [[400, ...TWO]],
    ananya: { x: [[0, A]], pose: [[0, 'nod']], face: [[0, 'left']], show: [[0, 1]] },
    meera: { x: [[0, M]], pose: [[0, 'idle']], face: [[0, 'right']], show: [[0, 1]] },
  },
  {
    id: 'S11', line: 'm3', ms: 1200,
    still: [[0, 'meets']],
    cam: [[450, ...ON_MEERA]],
    ananya: { x: [[0, A]], pose: [[0, 'smile']], face: [[0, 'left']], show: [[0, 1]] },
    meera: { x: [[0, M]], pose: [[0, 'smile']], face: [[0, 'right']], show: [[0, 1]] },
  },
  {
    id: 'S12', line: 'a4', slot: 'stop4', stopBefore: 'stop4', holdAt: 500, lineAt: 650, ms: 1100,
    still: [[0, 'waves']],
    cam: [[450, 1440, 585, 1.6]],
    ananya: { x: [[0, A]], pose: [[0, 'smile']], face: [[0, 'left']], show: [[0, 1]] },
    meera: { x: [[0, M]], pose: [[0, 'smile']], face: [[0, 'right']], show: [[0, 1]] },
  },
  {
    id: 'S13', line: 'm4', ms: 7200, nameTagAt: 3000, follow: true,
    still: [[0, 'meets'], [2600, 'together'], [5600, 'room-12']],
    cam: [[450, ...TWO], [2600, ...TWO], [7200, 1300 + WALK_TO, 580, 1.25]],
    ananya: { x: [[0, A], [2600, A], [7200, A + WALK_TO]], pose: [[0, 'smile'], [2600, 'walk']], face: [[0, 'left'], [2400, 'right']], show: [[0, 1]] },
    meera: { x: [[0, M], [2600, M], [7200, M + WALK_TO]], pose: [[0, 'smile'], [2600, 'walk']], face: [[0, 'right']], show: [[0, 1]] },
  },
];

// ---------- comprehension checks ----------
// picture: the still shown beside the question (assets/scenes/<still>).
// hint:    what the Hint button points at (after a first wrong answer): the
//          picture of that moment, the line said there with `mark` highlighted,
//          and `text` in the feedback bar.
// audio:   an optional recording of the question for the Listen button.
export const CHECKS = {
  check1: {
    picture: { still: 'meets', alt: 'Meera talks to Ananya in the corridor.' },
    hint: { still: 'waves', alt: 'Ananya raises her hand and asks Meera.', line: 'a2', who: 'Ananya', mark: 'speak slowly', text: 'This is what Ananya said after Meera spoke fast.' },
    audio: 'assets/audio/ui/check1',
    question: 'What did Ananya do when Meera spoke too fast?',
    options: [
      { id: 'A', text: 'She guessed.' },
      { id: 'B', text: 'She asked her to speak slowly.' },
      { id: 'C', text: 'She walked away.' },
    ],
    correct: 'B',
    right: "Yes. She didn't guess. She asked.",
    wrong: {
      A: "Ananya didn't guess. Listen to what she said after Meera spoke fast.",
      C: 'She stayed and asked again.',
    },
    reason: 'Ananya politely asked Meera to speak slowly instead of guessing.',
  },
  check2: {
    picture: { still: 'together', alt: 'Meera and Ananya walk down the corridor together.' },
    hint: { still: 'meets', alt: 'Meera tells Ananya why she is going to Room 12.', line: 'm3', who: 'Meera', mark: "because I'm new", text: "Meera says why she is going. Look for 'because'." },
    audio: 'assets/audio/ui/check2',
    question: 'Why is Meera going to Room 12?',
    options: [
      { id: 'A', text: 'She works there.' },
      { id: 'B', text: 'She is new too.' },
      { id: 'C', text: 'She is lost.' },
    ],
    correct: 'B',
    right: 'Yes. Meera is new too. Ananya has a friend now.',
    wrong: {
      A: "Listen to Meera's last line again: 'because I'm new'.",
      C: "Meera knows the way. Listen for 'because'.",
    },
    reason: 'Meera is also a new student and is going to Room 12.',
  },
};

// ---------- other on-screen words ----------
export const COPY = {
  introLine: 'Ananya needs to find Room 12. Help her ask the way.',
  privacy: 'Your voice is recorded on this device only. Nobody else can hear it.',
  start: 'Start',
  startNoMic: 'Start without microphone',
  guidedEndTitle: 'Now you are Ananya',
  guidedEndBody: 'Watch again. This time there are no hints. You say her lines.',
  reviewTitle: 'Listen to your run',
  reviewBody: 'Did you ask, ask again, say it back and give your name?',
  noMic: 'You can still say it aloud.',
  tapMic: 'Tap the microphone to record, or say it aloud.',
  listening: 'Listen…',
  choose: 'Choose the answer',
  completeTitle: 'Well done',
  completeBody: 'You asked, asked again, said it back and gave your name.',
};

/** What the feedback bar says for a check, or null. "Yes." is left off: the bar's title says "That's it!". */
export function checkFeedback(key, check) {
  const def = CHECKS[key];
  if (check.status === 'correct') return { kind: 'good', text: def.right.replace(/^Yes\.\s*/, '') };
  if (check.status === 'hint') return { kind: 'fix', text: `${def.wrong[check.lastWrong]} Try again.` };
  if (check.status === 'revealed') {
    const answer = def.options.find((o) => o.id === def.correct);
    return { kind: 'shown', text: `The answer is ${answer.id}: ${answer.text} ${def.reason}` };
  }
  return null;
}

// ---------- optional sound files ----------
export const SOUNDS = {
  ambience: 'assets/audio/ui/ambience',
  complete: 'assets/audio/ui/complete',
};

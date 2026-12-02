// Stage 5, "Say It Another Way": every word the learner reads or hears.
// Checklist, dialogue, replies and feedback are verbatim from BUILD.md sections
// 3 and 5 to 7. The two conversations are data: one chat screen plays both.
// Which reply is the good one stays in here; nothing on screen shows it before
// the learner chooses.

export const TITLE = 'Say It Another Way';

// Proposed defaults (BUILD.md section 12), kept in one place.
export const PART_LIMIT_MS = 180 * 1000; // each part, from the moment its situation appears
export const WARN_AT_MS = 30 * 1000;
export const RECORD_CAP_MS = 30 * 1000; // a recording stops by itself here; no countdown is shown
export const BUBBLE_BEAT_MS = 450; // the learner's reply settles before the other person answers

const A = (name) => `assets/audio/${name}`;
const line = (text, audioId) => ({ text, audioId, audio: A(audioId) });

export const NARRATION = line("Sometimes people don't understand you. Say it another way.", 'narrator_intro');

// The five-point checklist. `text` is the exact display copy; the number is shown before it.
export const CHECKLIST = Object.freeze([
  { id: 'short', icon: 'bubble', text: 'Short, simple words' },
  { id: 'key', icon: 'key', text: 'Say the key word clearly' },
  { id: 'place', icon: 'pin', text: 'Add a place or detail' },
  { id: 'show', icon: 'point', text: 'Show or point' },
  { id: 'check', icon: 'question', text: 'Check: “Is that clear?”' },
]);

export const QUESTION = 'What do you say now?';

const choice = (part, id, learnerText, npcText, portrait, feedback, extra = {}) => ({
  id,
  learnerText,
  npcText,
  portrait, // the expression the other person shows
  feedback,
  next: extra.next || 'retry', // 'retry' = Try another way; 'next' = this part is done
  audioId: `${part}_${id}`,
  audio: A(`${part}_${id}`),
  ...extra,
});

export const PARTS = Object.freeze([
  {
    id: 'A',
    kind: 'chat',
    key: 'delivery',
    who: 'Delivery person',
    how: 'On the phone',
    scene: 'assets/scenes/delivery',
    sceneAlt: 'A busy market street. A delivery person with a parcel is talking on his phone.',
    situation: { said: 'My house is near the market.', then: 'The delivery person does not understand.' },
    opening: line("Madam, I'm near the market. Where is your house?", 'delivery_open'),
    correctChoiceId: 'b',
    choices: [
      choice('delivery', 'a', 'Near the market, I told you!', 'I am at the market only! Which market?', 'annoyed', "Saying it louder doesn't help. Add a place or a detail."),
      choice('delivery', 'b', 'The vegetable market. My house is just past the temple. Blue gate. Is that clear?', "OK, I can see the temple. Blue gate. I'm coming.", 'happy', 'Yes. You used a landmark, a detail and a check.', { next: 'next' }),
      choice('delivery', 'c', "It's there only, you know.", "Sorry, I don't know this area.", 'confused', "'There' and 'you know' don't tell him anything. Use a landmark."),
    ],
  },
  {
    id: 'B',
    kind: 'chat',
    key: 'shop',
    who: 'Shopkeeper',
    how: 'At the mobile shop',
    scene: 'assets/scenes/shop',
    sceneAlt: 'A mobile shop. The shopkeeper, a woman with short curly hair, holds up a laptop charger and its cable.',
    situation: { said: 'I want a charger.', then: 'She brings a laptop charger.' },
    opening: line('This one?', 'shop_open'),
    correctChoiceId: 'b',
    choices: [
      choice('shop', 'a', 'Charger, charger!', 'Charger only, no? This is a charger.', 'annoyed', "Repeating the same word doesn't help. Say what kind of charger."),
      choice('shop', 'b', 'A phone charger. For this phone. Type-C.', 'Ah, Type-C. Here.', 'happy', "Yes. Short words, the key word 'phone', and you showed it.", { next: 'next', showsPhone: true }),
      choice('shop', 'c', 'No, not that.', 'Which phone?', 'confused', 'Now say what you do want.'),
    ],
  },
  {
    id: 'C',
    kind: 'open',
    key: 'auto',
    who: 'Auto driver',
    how: 'At the auto stand',
    scene: 'assets/scenes/auto',
    sceneAlt: 'An auto-rickshaw at a market. The driver leans out and looks at you.',
    prompt: 'You want to go to Gandhi Hospital. The driver does not understand. Say it another way.',
    opening: line('Kahan? Where?', 'auto_open'),
    // shown and played only after the learner's own attempt and self-check
    model: line('Gandhi Hospital. The big hospital. Near the bus stand. Is that clear?', 'auto_model'),
  },
]);

export const situationText = (p) => (p.kind === 'chat' ? `You said: “${p.situation.said}” ${p.situation.then}` : p.prompt);

export const COPY = {
  start: 'Start',
  tryAgain: 'Try another way',
  next: 'Next',
  speak: 'Speak',
  type: 'Type',
  placeholder: 'Say it another way…',
  use: 'Use my response',
  skip: 'Go on without a response',
  empty: 'Nothing here yet. Try a few words, or go on to see a model.',
  recIdle: 'Tap the microphone and say it another way.',
  recPrivacy: 'Your voice stays on this device. Nobody else can hear it.',
  recStarting: 'Opening the microphone…',
  recOn: 'Recording',
  recDone: 'Recorded. Listen, record again, or use it.',
  mic: {
    denied: 'The microphone is off for this page. You can type your response instead.',
    unsupported: 'This browser cannot record here. You can type your response instead.',
    failed: 'The recording did not work. Try again, or type your response instead.',
    hidden: 'Recording stopped because the page was hidden. Record again when you are ready.',
  },
  checkTitle: 'What did you use?',
  checkLead: 'Tick what you used. Any number is fine.',
  showModel: 'See a model',
  modelTitle: 'One way to say it',
  yours: 'Your response',
  noResponse: 'You went on without a response.',
  timeoutTitle: 'Let’s start this part again',
  timeout: 'Time ran out for this part. It starts again from its beginning; the parts you finished are kept.',
  completeTitle: 'Say it another way.',
  complete: 'Short words, the key word, a place or detail, show or point, then check.',
};

/** With no sound file, a line is left on screen for a time worked out from its length. */
export const readMs = (text) => Math.max(1400, text.trim().split(/\s+/).length * 360 + 500);

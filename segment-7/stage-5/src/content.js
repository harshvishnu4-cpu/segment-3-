// Stage 5, "Say It Another Way": every word the learner reads or hears.
// Checklist, dialogue, replies and feedback are verbatim from BUILD.md sections
// 3 and 5 to 7. The two conversations are data: one chat screen plays both.
// Which reply is the good one stays in here; nothing on screen shows it before
// the learner chooses.

export const TITLE = 'Say It Another Way';

// Timing, kept here so it can be changed in one place. At 0 the header timer
// shows "Time is up" and the whole stage starts again (the shared lesson kit).
export const TIMING = {
  stageLimitS: 1.5 * 9 * 60, // the stage timer in the header: the learning path says about 9 minutes, this is 1.5 times that (810 s)
  recordCapMs: 30 * 1000, // a recording stops by itself here; no countdown is shown
  bubbleBeatMs: 450, // the learner's reply settles in the chat before the other person answers
  afterNarrationMs: 1200, // the checklist card stays this long after the narrator stops
  afterRecordMs: 700, // "Recorded." is seen this long before the self-check comes
};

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
  next: extra.next || 'retry', // 'retry' = not quite; 'next' = this part is done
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
    // after a first wrong reply: the checklist point the Hint lights up, and what the bar says
    hint: { item: 2, text: 'Point 3: add a place or detail. Which reply gives a landmark?' },
    // after a second wrong reply the good reply is shown, with why it works
    shownWhy: 'It has a landmark, a detail and a check.',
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
    hint: { item: 1, text: 'Point 2: say the key word clearly. Which reply says what kind of charger?' },
    shownWhy: "Short words, the key word 'phone', and you show your phone.",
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
export const bestChoice = (p) => p.choices.find((c) => c.id === p.correctChoiceId);
/** The bar after the good reply: its feedback without the leading "Yes." */
export const successFeedback = (c) => c.feedback.replace(/^Yes\.\s*/, '');
/** The bar after a second wrong reply: the good reply, and why it works. */
export const revealedFeedback = (p) => `“${bestChoice(p).learnerText}” ${p.shownWhy}`;

export const COPY = {
  start: 'Start',
  choose: 'Choose your reply',
  remind: 'The five points',
  wrongTag: 'Not this one',
  rightTag: 'Good reply',
  shownTag: 'A better reply',
  shownBubble: 'A better reply',
  speak: 'Speak',
  type: 'Type',
  placeholder: 'Say it another way…',
  send: 'Send',
  done: 'Done',
  empty: 'Nothing here yet. Try a few words, or tap Send again to see a model.',
  recIdle: 'Tap the microphone and say it another way.',
  recPrivacy: 'Your voice stays on this device. Nobody else can hear it.',
  recStarting: 'Opening the microphone…',
  recOn: 'Recording',
  recHow: 'Tap Done when you have said it.',
  recDone: 'Recorded.',
  mic: {
    denied: 'The microphone is off for this page. You can type your response instead.',
    unsupported: 'This browser cannot record here. You can type your response instead.',
    failed: 'The recording did not work. Try again, or type your response instead.',
    hidden: 'Recording stopped because the page was hidden. Record again when you are ready.',
    paused: 'Recording stopped because the lesson was paused. Record again when you are ready.',
  },
  checkTitle: 'What did you use?',
  checkLead: 'Tick what you used. Any number is fine.',
  modelTitle: 'One way to say it',
  modelInstr: 'Listen to one way to say it. Compare it with yours.',
  yours: 'Your response',
  playMine: 'Play my recording',
  noResponse: 'You went on without a response.',
  completeTitle: 'Say it another way.',
  complete: 'Short words, the key word, a place or detail, show or point, then check.',
};

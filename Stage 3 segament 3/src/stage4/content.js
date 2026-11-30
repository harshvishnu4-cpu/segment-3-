// Stage 4: The Senior's Directions. All words live here.
export const PHRASE = 'Sorry, could you say that again?';
export const DIRECTIONS = 'Go straight, then take the second left, and first right.';

// clip id -> who speaks and the caption shown when captions are on
export const LINES = {
  intro: { who: 'Narrator', text: 'Ananya asks a senior where she needs to go for registration, and what time it starts.' },
  'ananya-question': { who: 'Ananya', text: 'Excuse me, where do I go for registration? And what time does it start?' },
  // The fast line is meant to be hard to catch, so its caption does not give the words away.
  'senior-fast': { who: 'Senior', text: '(He answers very quickly. The corridor is noisy.)' },
  guess: { who: 'Narrator', text: 'That didn’t work. Try asking.' },
  ask: { who: 'Narrator', text: 'Just like you practised. Asking works.' },
  'ananya-ask': { who: 'Ananya', text: PHRASE },
  'senior-clear': { who: 'Senior', text: `Sure. Registration starts at ten o’clock, in Room 12. ${DIRECTIONS}` },
  closing: { who: 'Narrator', text: 'Ananya asked, and now she knows the way.' },
  next: { who: 'Narrator', text: 'Now, help Ananya follow the directions to reach Registration, Room 12.' },
};
export const NARRATOR_CLIPS = ['intro', 'guess', 'ask', 'closing', 'next'];

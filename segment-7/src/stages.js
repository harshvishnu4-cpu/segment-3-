// The stages on Segment 7's learning path. To add a stage, give it a name,
// a description and an href to its page, and remove `soon`.
// Progress is kept in localStorage on this device.
export const SEGMENT = 'Communication Skills · Segment 7';
export const STORE_KEY = 'segment7.progress';
export const JUST_DONE_KEY = 'segment7.justDone';
export const COVER_KEY = 'segment7.cover';

const soon = (n) => ({
  id: `stage${n}`,
  num: String(n).padStart(2, '0'),
  stage: n,
  name: `Stage ${n}`,
  desc: 'This stage is being built.',
  soon: true,
});

export const STAGES = [
  {
    id: 'stage1',
    num: '01',
    stage: 1,
    name: 'Meet Meera',
    desc: 'Ananya asks a stranger the way to Room 12, asks her to speak slowly, says it back and makes a friend.',
    contents: 'Story with speaking practice · about 7 minutes',
    href: './index.html',
  },
  {
    id: 'stage2',
    num: '02',
    stage: 2,
    name: 'Ask Before You Guess',
    desc: 'At the chemist, on the bus, at the bank and at the station, people speak fast. Ask them, hear it slowly, then pick the detail.',
    contents: '4 places · listening and asking · about 10 minutes',
    href: './stage-2/index.html',
  },
  {
    id: 'stage3',
    num: '03',
    stage: 3,
    name: 'Speak in the Gap',
    desc: 'Three short calls: a clinic, a shop and a neighbour. Ask for what you missed, listen, then say it back. Afterwards, hear your call and a model.',
    contents: '3 calls · speaking in turns · about 10 minutes',
    href: './stage-3/index.html',
  },
  {
    id: 'stage4',
    num: '04',
    stage: 4,
    name: 'Words Around the Word',
    desc: 'Five sentences, each with one new word. Look at the words around it, choose what it means, and check that it fits. Then keep the ten-word library.',
    contents: '5 sentences · guessing from clues · about 8 minutes',
    href: './stage-4/index.html',
  },
  {
    id: 'stage5',
    num: '05',
    stage: 5,
    name: 'Say It Another Way',
    desc: 'When someone does not understand you, saying it louder does not help. Choose better replies in two conversations, then tell an auto driver where you want to go, your own way.',
    contents: '2 conversations and your turn · about 9 minutes',
    href: './stage-5/index.html',
  },
  {
    id: 'stage6',
    num: '06',
    stage: 6,
    name: 'Join Your Ideas',
    desc: 'and, but, because: three small words. Listen to Sana’s voice message, find the four joining words and what each one does, then say two ideas as one sentence.',
    contents: 'Listening and speaking · about 8 minutes',
    href: './stage-6/index.html',
  },
  {
    id: 'stage7',
    num: '07',
    stage: 7,
    name: 'Write It Joined',
    desc: 'Chat with Sana in writing. Reply in one sentence each time, joining your ideas with the word shown, then compare your four replies with examples.',
    contents: '4 written replies · about 10 minutes',
    href: './stage-7/index.html',
  },
];

export function readProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {};
  } catch {
    return {};
  }
}
export function markDone(id) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ ...readProgress(), [id]: 'done' }));
    sessionStorage.setItem(JUST_DONE_KEY, id);
  } catch {
    /* storage unavailable: the path simply shows the stage as not done */
  }
}
export function clearStage(id) {
  try {
    const p = readProgress();
    delete p[id];
    localStorage.setItem(STORE_KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

// The stages on the learning path. To add a stage, give it an href to its
// page and remove `soon`. Progress is kept in localStorage on this device.
export const SEGMENT = 'Communication Skills · Segment 3';
export const STORE_KEY = 'segment3.progress';
export const JUST_DONE_KEY = 'segment3.justDone';
export const COVER_KEY = 'segment3.cover';

export const STAGES = [
  {
    id: 'stage3',
    num: '03',
    stage: 3,
    name: 'Ask Again',
    desc: 'One line that helps when you miss what someone says: on the bus, at the market and on the phone.',
    contents: '3 situations · about 10 minutes',
    href: './index.html',
  },
  {
    id: 'stage4',
    num: '04',
    stage: 4,
    name: 'The Senior’s Directions',
    desc: 'A short story: Ananya asks a senior the way to registration. Does she guess, or ask again?',
    contents: 'Story · about 4 minutes',
    href: './stage4.html',
  },
  { id: 'stage5', num: '05', stage: 5, name: 'Stage 5', desc: 'This stage is not ready yet.', contents: 'Coming soon', soon: true },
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

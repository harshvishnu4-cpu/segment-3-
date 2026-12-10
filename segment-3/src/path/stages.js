// The stages on the learning path. To add a stage, give it an href to its
// page and remove `soon`. Progress is kept in localStorage on this device.
// kind, minutes (± spread), fact and icon are what the learning path shows;
// the time limit on it is 1.5 times the minutes, as in each stage's own timer.
// A stage with no timer gives `facts` instead: the two facts its card shows.
export const SEGMENT = 'Communication Skills · Segment 3';
// The heading of the learning path: a small line, then the segment's name.
export const PATH_HEAD = { crumb: 'Segment 3 · Communication Skills', title: 'Ask Again' };
export const STORE_KEY = 'segment3.progress';
export const JUST_DONE_KEY = 'segment3.justDone';
export const COVER_KEY = 'segment3.cover';

export const STAGES = [
  {
    id: 'stage1',
    num: '01',
    stage: 1,
    name: 'Ask Again',
    desc: 'One line that helps when you miss what someone says: on the bus, at the market and on the phone.',
    contents: '3 situations · about 10 minutes',
    // on the learning path: what kind of stage, how long, one fact, and its picture
    kind: 'Practise',
    minutes: 10,
    spread: 2,
    fact: ['3', 'situations'],
    icon: './src/assets/art/path/ask-again.svg',
    href: './index.html',
  },
  {
    id: 'stage2',
    num: '02',
    stage: 2,
    name: 'The Senior’s Directions',
    desc: 'A short story: Ananya asks a senior the way to registration. Does she guess, or ask again?',
    contents: 'Story · about 4 minutes',
    kind: 'Watch',
    minutes: 4,
    spread: 1,
    fact: ['1', 'choice to make'],
    icon: './src/assets/art/path/directions.svg',
    href: './stage2.html',
  },
  {
    id: 'stage3',
    num: '03',
    stage: 3,
    name: 'Find Room 12',
    desc: 'A listening game: hear the Senior’s directions and guide Ananya through the corridors to Room 12.',
    contents: 'Game · about 3 minutes',
    kind: 'Play',
    minutes: 3,
    spread: 1,
    // the walking game has no timer, so its card shows no time limit
    facts: [['7', 'turns to choose'], ['3', 'stars to earn']],
    icon: './src/assets/art/path/room-12.svg',
    href: './stage3.html',
  },
];

export function readProgress() {
  try {
    const p = JSON.parse(localStorage.getItem(STORE_KEY)) || {};
    // Stages were first numbered 3, 4, 5; carry that saved progress over once.
    if (!p.renumbered) {
      const old = { ...p };
      const next = { renumbered: true };
      if (old.stage3 === 'done') next.stage1 = 'done';
      if (old.stage4 === 'done') next.stage2 = 'done';
      localStorage.setItem(STORE_KEY, JSON.stringify(next));
      return next;
    }
    return p;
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

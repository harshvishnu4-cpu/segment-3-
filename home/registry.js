// The segments that can be opened from the home page, by segment number.
// Every segment lives in its own folder beside this one (segment-3, segment-7, ...).
//
// To add a segment:
//   1. put its site in a new folder, for example ../segment-5/
//   2. add one entry below with its name, the page to open, and how to count progress
//   3. in that segment, link back to the home page with href="../"
import { STAGES, COVER_KEY, readProgress } from '../segment-3/src/path/stages.js';

/** Progress for a segment that is a single activity and sets a flag when finished. */
function singleStage(doneKey) {
  return () => {
    try {
      return { done: localStorage.getItem(doneKey) === '1' ? 1 : 0, total: 1 };
    } catch {
      return { done: 0, total: 1 };
    }
  };
}

export const READY = {
  3: {
    name: 'Ask Again',
    href: './segment-3/path.html',
    coverKey: COVER_KEY, // its learning-path page finishes the launch animation
    progress: () => ({ done: STAGES.filter((s) => readProgress()[s.id] === 'done').length, total: STAGES.length }),
  },
  7: {
    name: 'Meet Meera',
    href: './segment-7/index.html',
    coverKey: 'segment7.cover', // segment-7/src/cover.js finishes the launch animation
    progress: singleStage('segment7.done'),
  },
};

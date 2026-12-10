// The segments that can be opened from the home page, by segment number.
// Every segment lives in its own folder beside this one (segment-3, segment-7, ...).
//
// To add a segment:
//   1. put its site in a new folder, for example ../segment-5/
//   2. add one entry below with its name, the page to open, and how to count progress
//      (a segment with several stages gets a path.html and a stages.js, as segment-7 has)
//   3. in that segment, link back to the home page with href="../"
import * as seg3 from '../segment-3/src/path/stages.js';
import * as seg7 from '../segment-7/src/stages.js';

const SHOW_SEGMENT_7 = false;

/** Progress for a segment that has a learning path (a stages.js file). */
const pathProgress = (seg) => () => ({ done: seg.STAGES.filter((s) => seg.readProgress()[s.id] === 'done').length, total: seg.STAGES.length });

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
    coverKey: seg3.COVER_KEY, // its learning-path page finishes the launch animation
    progress: pathProgress(seg3),
  },
  // Segment 7 is hidden for now (10 December 2026): its planet shows as "not open yet".
  // Its pages are all still in segment-7/; to show it again, set SHOW_SEGMENT_7 to true.
  ...(SHOW_SEGMENT_7
    ? {
        7: {
          name: 'Meet Meera',
          href: './segment-7/path.html',
          coverKey: seg7.COVER_KEY,
          progress: pathProgress(seg7),
        },
      }
    : {}),
};

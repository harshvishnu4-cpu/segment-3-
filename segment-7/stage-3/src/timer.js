// The clock for a speaking turn (a gap): the 200 ms settle, the microphone
// opening, and the 5 + 3 second ring. Nothing here counts ticks: elapsed time
// is read from performance.now(), so a throttled frame loop cannot stretch a
// turn. A turn that is interrupted (Pause, a hidden page) is thrown away and
// starts again from 0, so this never needs to stop and carry on.
//
// The stage's own time limit is the header timer of the shared lesson kit
// (shared/lesson/lesson.js), not this file.

const clock = () => performance.now();

/** Time since a moment, on a monotonic clock. */
export function createStopwatch(now = clock) {
  let from = null;
  return {
    start() {
      from = now();
    },
    stop() {
      from = null;
    },
    running: () => from != null,
    elapsed: () => (from == null ? 0 : now() - from),
  };
}

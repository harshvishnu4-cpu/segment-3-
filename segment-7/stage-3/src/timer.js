// Deadlines on a monotonic clock. Nothing here counts ticks: every question
// ("how long is left?", "has it passed?") is answered from performance.now(),
// so a throttled or hidden tab cannot stretch a limit.

const clock = () => performance.now();

/** A deadline that starts when armed. */
export function createDeadline(ms, now = clock) {
  let end = null;
  return {
    arm(length = ms) {
      end = now() + length;
    },
    disarm() {
      end = null;
    },
    armed: () => end != null,
    /** Milliseconds left, never below 0; Infinity when not armed. */
    remaining: () => (end == null ? Infinity : Math.max(0, end - now())),
    passed: () => end != null && now() >= end,
  };
}

/** Time since a moment, on the same clock. */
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

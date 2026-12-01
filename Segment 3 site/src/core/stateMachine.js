// Deterministic state machine for the Ask Again activity.
// Pure: transition(state, event) returns a NEW state for a valid event and the
// SAME object for an invalid one, so callers can detect (and ignore) rapid or
// out-of-order input with a simple identity check.

export const PHASES = Object.freeze({
  INTRO: 'intro',
  CONTEXT: 'context',
  LISTENING: 'listening',
  DECISION: 'decision',
  FEEDBACK: 'feedback',
  REHEARSAL: 'rehearsal',
  CLEAR: 'clearResponse',
  TRANSITION: 'transition',
  WRAP: 'wrap',
  COMPLETE: 'complete',
});

export const CHOICES = Object.freeze(['ask', 'guess']);
export const SITUATION_COUNT = 3;

export function initialState(carry = {}) {
  return Object.freeze({
    phase: PHASES.INTRO,
    situation: 0, // index of the current situation (0..2)
    choice: null, // 'ask' | 'guess' for the current situation
    completed: 0, // situations completed == filled progress dots
    introReady: false, // Start unlocked (narration finished or skipped)
    clearDone: false, // clear reply finished for the current situation
    wrapReady: false, // Continue unlocked on the wrap screen
    completionEmitted: Boolean(carry.completionEmitted),
  });
}

const next = (state, patch) => Object.freeze({ ...state, ...patch });

export function transition(state, event) {
  const P = PHASES;
  switch (event?.type) {
    case 'INTRO_NARRATION_DONE':
      if (state.phase === P.INTRO && !state.introReady) return next(state, { introReady: true });
      return state;

    case 'START':
      if (state.phase === P.INTRO && state.introReady) {
        return next(state, { phase: P.CONTEXT, situation: 0, choice: null, clearDone: false });
      }
      return state;

    case 'CONTEXT_DONE':
      return state.phase === P.CONTEXT ? next(state, { phase: P.LISTENING }) : state;

    case 'LISTEN_DONE':
      return state.phase === P.LISTENING ? next(state, { phase: P.DECISION }) : state;

    case 'CHOOSE':
      if (state.phase === P.DECISION && CHOICES.includes(event.choice)) {
        return next(state, { phase: P.FEEDBACK, choice: event.choice });
      }
      return state;

    case 'FEEDBACK_DONE':
      return state.phase === P.FEEDBACK ? next(state, { phase: P.REHEARSAL }) : state;

    case 'REHEARSAL_DONE':
      return state.phase === P.REHEARSAL ? next(state, { phase: P.CLEAR, clearDone: false }) : state;

    case 'CLEAR_DONE':
      // Progress advances exactly once per situation.
      if (state.phase === P.CLEAR && !state.clearDone) {
        return next(state, {
          clearDone: true,
          completed: Math.min(SITUATION_COUNT, state.situation + 1),
        });
      }
      return state;

    case 'NEXT':
      return state.phase === P.CLEAR && state.clearDone ? next(state, { phase: P.TRANSITION }) : state;

    case 'TRANSITION_DONE':
      if (state.phase !== P.TRANSITION) return state;
      if (state.situation < SITUATION_COUNT - 1) {
        return next(state, {
          phase: P.CONTEXT,
          situation: state.situation + 1,
          choice: null,
          clearDone: false,
        });
      }
      return next(state, { phase: P.WRAP, choice: null, clearDone: false, wrapReady: false });

    case 'WRAP_NARRATION_DONE':
      if (state.phase === P.WRAP && !state.wrapReady) return next(state, { wrapReady: true });
      return state;

    case 'WRAP_CONTINUE':
      if (state.phase === P.WRAP && state.wrapReady) {
        return next(state, { phase: P.COMPLETE, completionEmitted: true });
      }
      return state;

    case 'GOTO': {
      // Menu navigation: jump straight to a screen. Earlier situations count
      // as done so the dots match the screen; no scoring is involved.
      const base = initialState({ completionEmitted: state.completionEmitted });
      if (event.target === 'intro') return base;
      if (event.target === 'wrap') {
        return next(base, { phase: P.WRAP, situation: SITUATION_COUNT - 1, completed: SITUATION_COUNT, introReady: true });
      }
      if (Number.isInteger(event.target) && event.target >= 0 && event.target < SITUATION_COUNT) {
        return next(base, { phase: P.CONTEXT, situation: event.target, completed: event.target, introReady: true });
      }
      return state;
    }

    case 'RESTART':
      // Only offered after completion. The completion flag survives so the
      // host event can never fire twice in one page lifetime.
      return state.phase === P.COMPLETE ? initialState({ completionEmitted: state.completionEmitted }) : state;

    default:
      return state;
  }
}

// True when the learner is being asked to act (used by the inactivity timer).
export function isActionable(state) {
  const P = PHASES;
  return (
    (state.phase === P.INTRO && state.introReady) ||
    state.phase === P.DECISION ||
    state.phase === P.REHEARSAL ||
    (state.phase === P.CLEAR && state.clearDone) ||
    (state.phase === P.WRAP && state.wrapReady)
  );
}

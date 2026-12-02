// The one source of truth for Stage 3. Pure: no timers, DOM, audio or microphone.
// transition(session, event) returns the next session, or the same object when
// the event does not apply (late, repeated, out of order, or from an old attempt).
//
//   INTRO -> TEACH -> SETUP
//   SETUP (-> PERMISSION) -> OPENING -> GAP_1 -> REPLY -> GAP_2 -> CONFIRMATION
//         -> REVIEW_OWN -> REVIEW_MODEL -> SELF_CHECK
//   SELF_CHECK -> SETUP (one optional retry) | next call's SETUP | COMPLETE
//   TIMEOUT -> SETUP (same call only)

import { CALLS } from './calls.js';

export const P = Object.freeze({
  INTRO: 'INTRO',
  TEACH: 'TEACH',
  SETUP: 'SETUP',
  PERMISSION: 'PERMISSION',
  OPENING: 'OPENING',
  GAP_1: 'GAP_1',
  REPLY: 'REPLY',
  GAP_2: 'GAP_2',
  CONFIRMATION: 'CONFIRMATION',
  REVIEW_OWN: 'REVIEW_OWN',
  REVIEW_MODEL: 'REVIEW_MODEL',
  SELF_CHECK: 'SELF_CHECK',
  TIMEOUT: 'TIMEOUT',
  COMPLETE: 'COMPLETE',
});

/** The 180-second clock runs from the opening line to the end of the self-check. */
const TIMED = new Set([P.OPENING, P.GAP_1, P.REPLY, P.GAP_2, P.CONFIRMATION, P.REVIEW_OWN, P.REVIEW_MODEL, P.SELF_CHECK]);
export const isTimed = (s) => TIMED.has(s.phase);
export const isGap = (s) => s.phase === P.GAP_1 || s.phase === P.GAP_2;
export const isSpeaking = (s) => s.phase === P.OPENING || s.phase === P.REPLY || s.phase === P.CONFIRMATION;
export const inCall = (s) => ![P.INTRO, P.TEACH, P.COMPLETE].includes(s.phase);
/** Which gap (0 or 1) the session is in, or -1. */
export const gapIndex = (s) => (s.phase === P.GAP_1 ? 0 : s.phase === P.GAP_2 ? 1 : -1);

const GAP_STATUS = ['recorded', 'silent', 'unavailable', 'error'];

const freshAttempt = () => ({
  gaps: [null, null], // per gap: recorded | silent | unavailable | error
  observedSilence: false, // a gap was confidently measured as silent
  selfCheck: [false, false, false],
});

export function initialSession(keep = {}) {
  return {
    phase: P.INTRO,
    intro: 'ready', // ready -> playing -> done
    callIndex: 0,
    attemptId: 0,
    retryUsed: {}, // call id -> true once the voluntary retry has been taken
    completedCalls: [],
    micStatus: keep.micStatus || 'unknown', // unknown | granted | unavailable
    ...freshAttempt(),
  };
}

const toSetup = (s, callIndex) => ({ ...s, ...freshAttempt(), callIndex, attemptId: s.attemptId + 1, phase: P.SETUP });

export function transition(s, ev) {
  // A callback that belongs to an earlier attempt (before a retry, reset or timeout) is dropped.
  if (ev.attemptId != null && ev.attemptId !== s.attemptId) return s;
  const call = CALLS[s.callIndex];

  switch (ev.type) {
    // ---------- opening screens ----------
    case 'LISTEN':
      return s.phase === P.INTRO && s.intro === 'ready' ? { ...s, intro: 'playing' } : s;
    case 'NARRATION_END':
      return s.phase === P.INTRO && s.intro === 'playing' ? { ...s, intro: 'done' } : s;
    case 'START':
      return s.phase === P.INTRO && s.intro === 'done' ? { ...s, phase: P.TEACH } : s;
    case 'CONTINUE':
      return s.phase === P.TEACH ? toSetup(s, 0) : s;

    // ---------- one call ----------
    case 'START_CALL':
      if (s.phase !== P.SETUP) return s;
      return { ...s, phase: s.micStatus === 'unknown' ? P.PERMISSION : P.OPENING };
    case 'MIC_RESULT': // the answer to the one permission request, or "continue without"
      if (s.phase !== P.PERMISSION) return s;
      return { ...s, phase: P.OPENING, micStatus: ev.granted ? 'granted' : 'unavailable' };
    case 'MIC_LOST': // the microphone stopped working part-way through
      return s.micStatus === 'granted' ? { ...s, micStatus: 'unavailable' } : s;

    case 'SPEAKER_END':
      if (s.phase === P.OPENING) return { ...s, phase: P.GAP_1 };
      if (s.phase === P.REPLY) return { ...s, phase: P.GAP_2 };
      if (s.phase === P.CONFIRMATION) return { ...s, phase: P.REVIEW_OWN };
      return s;
    case 'GAP_END': {
      const i = gapIndex(s);
      if (i < 0) return s;
      const status = GAP_STATUS.includes(ev.status) ? ev.status : 'error';
      const gaps = s.gaps.slice();
      gaps[i] = status;
      return { ...s, gaps, observedSilence: s.observedSilence || status === 'silent', phase: i === 0 ? P.REPLY : P.CONFIRMATION };
    }

    // ---------- review: your call first, then the model ----------
    case 'OWN_DONE': // it finished, or the learner moved on
      return s.phase === P.REVIEW_OWN ? { ...s, phase: P.REVIEW_MODEL } : s;
    case 'MODEL_DONE':
      return s.phase === P.REVIEW_MODEL ? { ...s, phase: P.SELF_CHECK } : s;

    // ---------- self-check: nothing here is scored, and nothing blocks Next ----------
    case 'TICK': {
      if (s.phase !== P.SELF_CHECK || !(ev.index >= 0 && ev.index < 3)) return s;
      const selfCheck = s.selfCheck.slice();
      selfCheck[ev.index] = !selfCheck[ev.index];
      return { ...s, selfCheck };
    }
    case 'RETRY': // one voluntary retry per call
      if (s.phase !== P.SELF_CHECK || s.retryUsed[call.id]) return s;
      return { ...toSetup(s, s.callIndex), retryUsed: { ...s.retryUsed, [call.id]: true } };
    case 'NEXT': {
      if (s.phase !== P.SELF_CHECK) return s;
      const completedCalls = s.completedCalls.includes(call.id) ? s.completedCalls : [...s.completedCalls, call.id];
      if (s.callIndex + 1 < CALLS.length) return { ...toSetup(s, s.callIndex + 1), completedCalls };
      return { ...s, ...freshAttempt(), completedCalls, phase: P.COMPLETE, attemptId: s.attemptId + 1 };
    }

    // ---------- time limit: this call only; a timeout is not the voluntary retry ----------
    case 'TIMEOUT':
      return isTimed(s) ? { ...s, ...freshAttempt(), phase: P.TIMEOUT, attemptId: s.attemptId + 1 } : s;
    case 'RESTART_CALL':
      return s.phase === P.TIMEOUT ? toSetup(s, s.callIndex) : s;

    case 'REPLAY':
      return s.phase === P.COMPLETE ? initialSession({ micStatus: s.micStatus }) : s;
    default:
      return s;
  }
}

/** What the self-check screen should offer. */
export function retryOffered(s) {
  return s.phase === P.SELF_CHECK && !s.retryUsed[CALLS[s.callIndex].id];
}

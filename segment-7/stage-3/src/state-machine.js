// The one source of truth for Stage 3. Pure: no timers, DOM, audio or microphone.
// transition(session, event) returns the next session, or the same object when
// the event does not apply (late, repeated, out of order, or from an old attempt).
//
//   INTRO (Start, the narration) -> TEACH -> SETUP
//   SETUP (-> PERMISSION) -> OPENING -> GAP_1 -> REPLY -> GAP_2 -> CONFIRMATION
//         -> REVIEW_OWN -> REVIEW_MODEL -> SELF_CHECK
//   SELF_CHECK -> SETUP (one optional retry) | next call's SETUP | COMPLETE
//   RESTART (time is up, or "Start again") -> INTRO
//
// Only the Start tap, the microphone answer, Done, the self-check answers and
// the retry come from the learner; everything else is sent by main.js when a
// sound or a wait ends (there are no Next or Continue buttons).

import { CALLS, CHECK_GAP } from './calls.js';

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
  COMPLETE: 'COMPLETE',
});

export const isGap = (s) => s.phase === P.GAP_1 || s.phase === P.GAP_2;
export const isSpeaking = (s) => s.phase === P.OPENING || s.phase === P.REPLY || s.phase === P.CONFIRMATION;
export const isReview = (s) => s.phase === P.REVIEW_OWN || s.phase === P.REVIEW_MODEL;
export const inCall = (s) => ![P.INTRO, P.TEACH, P.COMPLETE].includes(s.phase);
/** Which gap (0 or 1) the session is in, or -1. */
export const gapIndex = (s) => (s.phase === P.GAP_1 ? 0 : s.phase === P.GAP_2 ? 1 : -1);
/** Which of the call's five turns is under way (them, you, them, you, them), or -1. */
export const turnIndex = (s) => [P.OPENING, P.GAP_1, P.REPLY, P.GAP_2, P.CONFIRMATION].indexOf(s.phase);
/** Every self-check line has an answer. */
export const allAnswered = (s) => s.selfCheck.every((a) => a != null);

const GAP_STATUS = ['recorded', 'silent', 'unavailable', 'error'];

const freshAttempt = () => ({
  gaps: [null, null], // per gap: recorded | silent | unavailable | error
  observedSilence: false, // a gap was confidently measured as silent
  selfCheck: [null, null, null], // per line: true ("Yes"), false ("Not yet"), or null (not answered)
  hintGaps: [false, false], // on a retry: the gaps missed last time, which offer the Hint
});

export function initialSession(keep = {}) {
  return {
    phase: P.INTRO,
    intro: 'ready', // ready (the Start button) -> playing (the narration)
    callIndex: 0,
    attemptId: keep.attemptId || 0,
    retryUsed: {}, // call id -> true once the voluntary retry has been taken
    completedCalls: [],
    micStatus: keep.micStatus || 'unknown', // unknown | granted | unavailable
    ...freshAttempt(),
  };
}

const toSetup = (s, callIndex) => ({ ...s, ...freshAttempt(), callIndex, attemptId: s.attemptId + 1, phase: P.SETUP });

/** The gaps this attempt missed: measured silent, or answered "Not yet" by the learner. */
export function missedGaps(s) {
  const missed = s.gaps.map((g) => g === 'silent');
  s.selfCheck.forEach((a, i) => {
    if (a === false) missed[CHECK_GAP[i]] = true;
  });
  return missed;
}

export function transition(s, ev) {
  // A callback that belongs to an earlier attempt (before a retry, restart or jump) is dropped.
  if (ev.attemptId != null && ev.attemptId !== s.attemptId) return s;
  const call = CALLS[s.callIndex];

  switch (ev.type) {
    // ---------- opening screens ----------
    case 'LISTEN': // the Start tap: the narration plays
      return s.phase === P.INTRO && s.intro === 'ready' ? { ...s, intro: 'playing' } : s;
    case 'NARRATION_END': // the teaching card comes by itself
      return s.phase === P.INTRO && s.intro === 'playing' ? { ...s, phase: P.TEACH } : s;
    case 'CONTINUE': // the teaching card has been up long enough to read
      return s.phase === P.TEACH ? toSetup(s, 0) : s;

    // ---------- one call ----------
    case 'START_CALL': // the setup screen has been up long enough to read
      if (s.phase !== P.SETUP) return s;
      return { ...s, phase: s.micStatus === 'unknown' ? P.PERMISSION : P.OPENING };
    case 'MIC_RESULT': // the answer to the one permission request, or "go on without"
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

    // ---------- review: your call first, then the model; each ends by itself ----------
    case 'OWN_DONE':
      return s.phase === P.REVIEW_OWN ? { ...s, phase: P.REVIEW_MODEL } : s;
    case 'MODEL_DONE':
      return s.phase === P.REVIEW_MODEL ? { ...s, phase: P.SELF_CHECK } : s;

    // ---------- self-check: nothing here is scored ----------
    case 'ANSWER': {
      if (s.phase !== P.SELF_CHECK || !(ev.index >= 0 && ev.index < 3) || typeof ev.value !== 'boolean') return s;
      if (s.selfCheck[ev.index] === ev.value) return s;
      const selfCheck = s.selfCheck.slice();
      selfCheck[ev.index] = ev.value;
      return { ...s, selfCheck };
    }
    case 'RETRY': // one voluntary retry per call; the gaps missed this time offer the Hint next time
      if (s.phase !== P.SELF_CHECK || s.retryUsed[call.id]) return s;
      return { ...toSetup(s, s.callIndex), retryUsed: { ...s.retryUsed, [call.id]: true }, hintGaps: missedGaps(s) };
    case 'NEXT': {
      // sent by main.js once every line is answered and the feedback has been read
      if (s.phase !== P.SELF_CHECK) return s;
      const completedCalls = s.completedCalls.includes(call.id) ? s.completedCalls : [...s.completedCalls, call.id];
      if (s.callIndex + 1 < CALLS.length) return { ...toSetup(s, s.callIndex + 1), completedCalls };
      return { ...s, ...freshAttempt(), completedCalls, phase: P.COMPLETE, attemptId: s.attemptId + 1 };
    }

    // ---------- starting again: the end card's Play again, or the stage timer ----------
    case 'REPLAY':
      return s.phase === P.COMPLETE ? initialSession({ micStatus: s.micStatus, attemptId: s.attemptId + 1 }) : s;
    case 'RESTART': // time is up, or "Start again" in the pause pop-up: the whole stage, from the title
      return initialSession({ micStatus: s.micStatus, attemptId: s.attemptId + 1 });
    default:
      return s;
  }
}

/** What the self-check screen should offer. */
export function retryOffered(s) {
  return s.phase === P.SELF_CHECK && !s.retryUsed[CALLS[s.callIndex].id];
}

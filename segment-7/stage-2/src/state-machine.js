// The one source of truth for Stage 2. Pure: no timers, DOM, audio or microphone.
// transition(session, event) returns the next session, or the same object when
// the event does not apply (late, repeated, out of order, or from an old attempt).

import { SCENES } from './scenes.js';

export const P = Object.freeze({
  INTRO: 'INTRO',
  TEACH: 'TEACH',
  FAST_READY: 'FAST_READY',
  FAST_PLAYING: 'FAST_PLAYING',
  ASK_READY: 'ASK_READY',
  MIC_PERMISSION: 'MIC_PERMISSION',
  RECORDING: 'RECORDING',
  MIC_FALLBACK: 'MIC_FALLBACK',
  ASK_FEEDBACK: 'ASK_FEEDBACK',
  SKIP_FEEDBACK: 'SKIP_FEEDBACK',
  SLOW_PLAYING: 'SLOW_PLAYING',
  SLOW_READY: 'SLOW_READY',
  CHECK_READY: 'CHECK_READY',
  WRONG_HINT: 'WRONG_HINT',
  CORRECT_FEEDBACK: 'CORRECT_FEEDBACK',
  FINAL_EXPLANATION: 'FINAL_EXPLANATION',
  NEXT_READY: 'NEXT_READY',
  TIMEOUT: 'TIMEOUT',
  COMPLETE: 'COMPLETE',
});

/**
 * Phases in which a place could time out (a finished place can no longer time out).
 * The per-place TIMEOUT / RESTART_SCENE events are kept and unit-tested, but the
 * stage no longer sends them: the shared lesson kit's stage timer in the header
 * replaces the 150-second scene clock, and at 0 the whole stage starts again.
 */
const TIMED = new Set([P.FAST_READY, P.FAST_PLAYING, P.ASK_READY, P.MIC_PERMISSION, P.RECORDING, P.MIC_FALLBACK, P.ASK_FEEDBACK, P.SKIP_FEEDBACK, P.SLOW_PLAYING, P.SLOW_READY, P.CHECK_READY, P.WRONG_HINT]);
export const isTimed = (s) => TIMED.has(s.phase);
/** Phases in which the slow version may be replayed. */
const CAN_REPLAY = new Set([P.SLOW_READY, P.CHECK_READY, P.NEXT_READY]);
export const canReplaySlow = (s) => s.slowUnlocked && CAN_REPLAY.has(s.phase);
export const inScene = (s) => ![P.INTRO, P.TEACH, P.COMPLETE].includes(s.phase);

const freshScene = () => ({
  wrongCount: 0,
  tried: [],
  fastPlayed: false,
  slowUnlocked: false,
  slowHeard: false,
  asked: null, // 'recorded' | 'said' | 'skipped'
  result: null, // 'correct' | 'explained'
  lastWrong: null,
});

export function initialSession(keep = {}) {
  return {
    phase: P.INTRO,
    intro: 'ready', // ready -> playing -> done
    sceneIndex: 0,
    attemptId: 0,
    completedScenes: [],
    micStatus: keep.micStatus || 'unknown', // unknown | granted | unavailable
    ...freshScene(),
  };
}

const enterScene = (s, sceneIndex) => ({ ...s, ...freshScene(), sceneIndex, attemptId: s.attemptId + 1, phase: P.FAST_READY });

export function transition(s, ev) {
  // A callback that belongs to an earlier attempt (before a reset or timeout) is dropped.
  if (ev.attemptId != null && ev.attemptId !== s.attemptId) return s;
  const sc = SCENES[s.sceneIndex];

  switch (ev.type) {
    // ---------- opening ----------
    case 'LISTEN':
      return s.phase === P.INTRO && s.intro === 'ready' ? { ...s, intro: 'playing' } : s;
    case 'NARRATION_END':
      return s.phase === P.INTRO && s.intro === 'playing' ? { ...s, intro: 'done' } : s;
    case 'START':
      return s.phase === P.INTRO && s.intro === 'done' ? { ...s, phase: P.TEACH } : s;
    case 'CONTINUE':
      if (s.phase === P.TEACH) return enterScene(s, 0);
      if (s.phase === P.SLOW_READY) return { ...s, phase: P.CHECK_READY };
      return s;

    // ---------- fast ----------
    case 'PLAY_FAST':
      return s.phase === P.FAST_READY && !s.fastPlayed ? { ...s, phase: P.FAST_PLAYING, fastPlayed: true } : s;
    case 'FAST_END':
      return s.phase === P.FAST_PLAYING ? { ...s, phase: P.ASK_READY } : s;

    // ---------- ask ----------
    case 'ASK':
      return s.phase === P.ASK_READY ? { ...s, phase: P.MIC_PERMISSION } : s;
    case 'MIC_GRANTED':
      return s.phase === P.MIC_PERMISSION ? { ...s, phase: P.RECORDING, micStatus: 'granted' } : s;
    case 'MIC_FAILED':
      return s.phase === P.MIC_PERMISSION ? { ...s, phase: P.MIC_FALLBACK, micStatus: 'unavailable' } : s;
    case 'RECORD_DONE':
      return s.phase === P.RECORDING ? { ...s, phase: P.ASK_FEEDBACK, asked: 'recorded', slowUnlocked: true } : s;
    case 'CANCEL': // does not count as asking
      return s.phase === P.RECORDING || s.phase === P.MIC_PERMISSION ? { ...s, phase: P.ASK_READY } : s;
    case 'SELF_ASKED':
      return s.phase === P.MIC_FALLBACK ? { ...s, phase: P.ASK_FEEDBACK, asked: 'said', slowUnlocked: true } : s;
    case 'SKIP':
      return s.phase === P.ASK_READY || s.phase === P.MIC_FALLBACK ? { ...s, phase: P.SKIP_FEEDBACK, asked: 'skipped', slowUnlocked: true } : s;

    // ---------- slow ----------
    case 'FEEDBACK_END':
      if (s.phase === P.ASK_FEEDBACK || s.phase === P.SKIP_FEEDBACK) return { ...s, phase: P.SLOW_PLAYING };
      if (s.phase === P.WRONG_HINT) return { ...s, phase: P.CHECK_READY };
      if (s.phase === P.CORRECT_FEEDBACK || s.phase === P.FINAL_EXPLANATION) return { ...s, phase: P.NEXT_READY };
      return s;
    case 'SLOW_END':
      return s.phase === P.SLOW_PLAYING ? { ...s, phase: P.SLOW_READY, slowHeard: true } : s;

    // ---------- check ----------
    case 'ANSWER': {
      if (s.phase !== P.CHECK_READY) return s; // locked while feedback plays
      const choice = Number(ev.choice);
      if (!sc.options.includes(choice) || s.tried.includes(choice)) return s;
      const tried = [...s.tried, choice];
      const done = () => (s.completedScenes.includes(sc.id) ? s.completedScenes : [...s.completedScenes, sc.id]);
      if (choice === sc.correct) return { ...s, tried, phase: P.CORRECT_FEEDBACK, result: 'correct', completedScenes: done() };
      const wrongCount = s.wrongCount + 1;
      if (wrongCount >= 2) return { ...s, tried, wrongCount, lastWrong: choice, phase: P.FINAL_EXPLANATION, result: 'explained', completedScenes: done() };
      return { ...s, tried, wrongCount, lastWrong: choice, phase: P.WRONG_HINT };
    }
    case 'NEXT':
      if (s.phase !== P.NEXT_READY) return s;
      return s.sceneIndex + 1 < SCENES.length ? enterScene(s, s.sceneIndex + 1) : { ...s, phase: P.COMPLETE, attemptId: s.attemptId + 1 };

    // ---------- time limit: restart this place only (not sent by the stage any more; see isTimed) ----------
    case 'TIMEOUT':
      return isTimed(s) ? { ...s, ...freshScene(), phase: P.TIMEOUT, attemptId: s.attemptId + 1 } : s;
    case 'RESTART_SCENE':
      return s.phase === P.TIMEOUT ? enterScene(s, s.sceneIndex) : s;

    case 'REPLAY':
      return initialSession({ micStatus: s.micStatus });
    default:
      return s;
  }
}

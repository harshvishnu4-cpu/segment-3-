// The one source of truth for Stage 6. Pure: no timers, DOM, audio or microphone.
// transition(session, event) returns the next session, or the same object when
// the event does not apply (late, repeated, out of order, or from a run that
// has since restarted).
//
//   teach -> listen -> highlight -> classify (four words) -> speak (four cards) -> complete
//
// Time is the lesson kit's stage timer (in main.js): when it runs out the whole
// stage starts again from initialSession(). There is no lapse screen here.

import { TARGETS, TARGET_TOKENS, MAX_SELECTED, CARDS, TAG_ORDER } from './content.js';

export const P = Object.freeze({ TEACH: 'teach', LISTEN: 'listen', HIGHLIGHT: 'highlight', CLASSIFY: 'classify', SPEAK: 'speak', COMPLETE: 'complete' });

const freshTask1 = () => ({
  selectedTokenIds: [],
  highlightAttempts: 0, // wrong checks so far
  highlightResult: null, // 'correct' | 'revealed'
  highlightKept: 0, // after a first wrong check: how many right words were kept
  highlightHint: null, // after a first wrong check: the id of the occurrence the hint points towards
  hintVisible: false, // the learner asked for that hint (the Hint button)
  limitNote: false,
  tagIndex: 0,
  tagAttemptsById: {},
  tagResults: {}, // occurrence id -> 'correct' | 'revealed'
  tagTried: [], // wrong tags already tried for the occurrence in hand
  tagHint: false, // the learner asked for the hint on the occurrence in hand
});
const freshCard = () => ({
  recordingState: 'idle', // idle | starting | recording | recorded | aloud
  micNote: null, // denied | unsupported | failed | hidden | paused
  modelShown: false, // the model is heard and shown once the learner has had a go
  retryUsed: false,
});
const freshTask2 = () => ({ cardIndex: 0, completedCards: [], ...freshCard() });

export function initialSession() {
  return { phase: P.TEACH, attemptId: 0, task1Done: false, ...freshTask1(), ...freshTask2() };
}

const bump = (s, patch) => ({ ...s, ...patch, attemptId: s.attemptId + 1 });
const sorted = (ids) => [...new Set(ids)].sort((a, b) => a - b);
export const target = (s) => TARGETS[s.tagIndex];
export const tagDone = (s) => !!s.tagResults[target(s).id];
const busy = (s) => s.recordingState === 'starting' || s.recordingState === 'recording';

export function transition(s, ev) {
  if (ev.attemptId != null && ev.attemptId !== s.attemptId) return s;

  switch (ev.type) {
    case 'START':
      return s.phase === P.TEACH ? bump(s, { phase: P.LISTEN }) : s;
    case 'TO_HIGHLIGHT':
      return s.phase === P.LISTEN ? { ...s, phase: P.HIGHLIGHT } : s;

    // ---------- find the four words ----------
    case 'SELECT_TOKENS': {
      if (s.phase !== P.HIGHLIGHT || s.highlightResult || !Array.isArray(ev.ids)) return s;
      const ids = sorted(ev.ids.filter((i) => Number.isInteger(i) && i >= 0));
      if (ids.length > MAX_SELECTED) return s.limitNote ? s : { ...s, limitNote: true }; // no fifth word: a neutral note
      if (ids.join() === s.selectedTokenIds.join()) return s.limitNote ? { ...s, limitNote: false } : s;
      return { ...s, selectedTokenIds: ids, limitNote: false };
    }
    case 'CHECK': {
      if (s.phase !== P.HIGHLIGHT || s.highlightResult) return s;
      const right = s.selectedTokenIds.join() === sorted(TARGET_TOKENS).join();
      if (right) return { ...s, highlightResult: 'correct', limitNote: false, hintVisible: false };
      const highlightAttempts = s.highlightAttempts + 1;
      if (highlightAttempts >= 2) return { ...s, highlightAttempts, highlightResult: 'revealed', selectedTokenIds: sorted(TARGET_TOKENS), limitNote: false, hintVisible: false };
      // first wrong check: the right ones are kept, and a hint is made ready for the Hint button
      const kept = s.selectedTokenIds.filter((i) => TARGET_TOKENS.includes(i));
      const missing = TARGETS.filter((t) => !kept.includes(t.token));
      return { ...s, highlightAttempts, selectedTokenIds: kept, highlightKept: kept.length, highlightHint: missing[0].id, hintVisible: false, limitNote: false };
    }
    case 'TO_CLASSIFY':
      return s.phase === P.HIGHLIGHT && s.highlightResult ? { ...s, phase: P.CLASSIFY, tagIndex: 0, tagTried: [], tagHint: false } : s;

    // ---------- what does each one do? ----------
    case 'TAG': {
      if (s.phase !== P.CLASSIFY || tagDone(s) || !TAG_ORDER.includes(ev.tag) || s.tagTried.includes(ev.tag)) return s;
      const t = target(s);
      if (ev.tag === t.tag) return { ...s, tagResults: { ...s.tagResults, [t.id]: 'correct' } };
      const n = (s.tagAttemptsById[t.id] || 0) + 1;
      const tagAttemptsById = { ...s.tagAttemptsById, [t.id]: n };
      if (n >= 2) return { ...s, tagAttemptsById, tagTried: [...s.tagTried, ev.tag], tagResults: { ...s.tagResults, [t.id]: 'revealed' } };
      return { ...s, tagAttemptsById, tagTried: [...s.tagTried, ev.tag] };
    }
    case 'NEXT_TAG':
      if (s.phase !== P.CLASSIFY || !tagDone(s)) return s;
      if (s.tagIndex + 1 < TARGETS.length) return { ...s, tagIndex: s.tagIndex + 1, tagTried: [], tagHint: false };
      return bump(s, { phase: P.SPEAK, task1Done: true, ...freshTask2() });

    // ---------- the Hint button: only after a first wrong try, and before the answer ----------
    case 'SHOW_HINT':
      if (s.phase === P.HIGHLIGHT && s.highlightAttempts === 1 && !s.highlightResult) return s.hintVisible ? s : { ...s, hintVisible: true };
      if (s.phase === P.CLASSIFY && s.tagTried.length === 1 && !tagDone(s)) return s.tagHint ? s : { ...s, tagHint: true };
      return s;

    // ---------- speaking cards ----------
    case 'REC_START':
      if (s.phase !== P.SPEAK || busy(s) || s.modelShown) return s;
      return { ...s, recordingState: 'starting', micNote: null };
    case 'REC_READY':
      return s.phase === P.SPEAK && s.recordingState === 'starting' ? { ...s, recordingState: 'recording' } : s;
    case 'REC_FAIL':
      if (s.phase !== P.SPEAK || !busy(s)) return s;
      return { ...s, recordingState: 'idle', micNote: ['denied', 'unsupported', 'failed', 'hidden', 'paused'].includes(ev.reason) ? ev.reason : 'failed' };
    case 'REC_DONE':
      if (s.phase !== P.SPEAK || s.recordingState !== 'recording') return s;
      return ev.ok ? { ...s, recordingState: 'recorded' } : { ...s, recordingState: 'idle', micNote: 'failed' };
    case 'ALOUD': // no recording possible: the learner says it aloud and chooses Done
      return s.phase === P.SPEAK && s.recordingState === 'idle' && s.micNote ? { ...s, recordingState: 'aloud' } : s;
    case 'SHOW_MODEL': // straight after an attempt (main.js sends it): the model is heard and its words shown
      if (s.phase !== P.SPEAK || s.modelShown || !['recorded', 'aloud'].includes(s.recordingState)) return s;
      return { ...s, modelShown: true };
    case 'TRY_AGAIN': // one retry per card; the earlier clip is replaced
      if (s.phase !== P.SPEAK || !s.modelShown || s.retryUsed) return s;
      return { ...s, recordingState: 'idle', modelShown: false, retryUsed: true, micNote: null };
    case 'CARD_DONE': {
      // the card moves on by itself once the model has been heard; nothing is judged
      if (s.phase !== P.SPEAK || !s.modelShown) return s;
      const completedCards = [...s.completedCards, CARDS[s.cardIndex].id];
      if (s.cardIndex + 1 < CARDS.length) return bump(s, { cardIndex: s.cardIndex + 1, completedCards, ...freshCard() });
      return bump(s, { phase: P.COMPLETE, completedCards, ...freshCard() });
    }

    case 'REPLAY':
      return s.phase === P.COMPLETE ? initialSession() : s;
    default:
      return s;
  }
}

// The one source of truth for Stage 4. Pure: no timers, DOM or audio.
// transition(session, event) returns the next session, or the same object when
// the event does not apply (late, repeated, or out of order).
//
//   TEACHING -> QUESTION[i] (ask) -> firstWrong -> retry -> resolved
//                                 -> resolved (correct)
//   resolved -> QUESTION[i+1] | LIBRARY -> COMPLETE
//   LAPSE (time ran out on a sentence) -> the same sentence, fresh
//   The library can also be opened by itself, from the learning path or from
//   the completion screen; leaving it goes back to where it was opened from.

import { QUESTIONS } from './content.js';

export const S = Object.freeze({ TEACHING: 'TEACHING', QUESTION: 'QUESTION', LAPSE: 'LAPSE', LIBRARY: 'LIBRARY', COMPLETE: 'COMPLETE' });
export const STEP = Object.freeze({ ASK: 'ask', FIRST_WRONG: 'firstWrong', RETRY: 'retry', RESOLVED: 'resolved' });

const freshQuestion = () => ({
  step: STEP.ASK,
  attemptCount: 0, // wrong choices so far on this sentence
  selectedOption: null,
  tried: [], // wrong options already chosen
  highlightedTokenIds: [], // the learner's own highlights: never scored
  showExpectedClues: false,
  resolved: null, // 'correct' | 'revealed'
});

/** entry: 'stage' (the whole stage) or 'menu' (only the word library, from the learning path). */
export function initialSession({ entry = 'stage', completedIds = [] } = {}) {
  const known = QUESTIONS.map((q) => q.id);
  return {
    screen: entry === 'menu' ? S.LIBRARY : S.TEACHING,
    entryOrigin: entry === 'menu' ? 'menu' : 'stage', // where the library was opened from: stage | menu | complete
    questionIndex: 0,
    attemptId: 0, // goes up whenever the sentence on screen starts afresh
    completedIds: completedIds.filter((id) => known.includes(id)),
    ...freshQuestion(),
  };
}

const enter = (s, questionIndex) => ({ ...s, ...freshQuestion(), screen: S.QUESTION, questionIndex, attemptId: s.attemptId + 1 });
const open = (s) => s.screen === S.QUESTION && s.step !== STEP.RESOLVED; // the sentence is still being worked on
export const isOpen = open;
export const canChoose = (s) => s.screen === S.QUESTION && (s.step === STEP.ASK || s.step === STEP.RETRY);

export function transition(s, ev) {
  if (ev.attemptId != null && ev.attemptId !== s.attemptId) return s; // from a sentence that has since restarted
  const q = QUESTIONS[s.questionIndex];

  switch (ev.type) {
    case 'CONTINUE': {
      if (s.screen !== S.TEACHING) return s;
      // carry on at the first sentence not yet finished; if all were, start again
      const all = QUESTIONS.every((x) => s.completedIds.includes(x.id));
      const base = all ? { ...s, completedIds: [] } : s;
      return enter(base, Math.max(0, QUESTIONS.findIndex((x) => !base.completedIds.includes(x.id))));
    }

    // ---------- highlighting: optional, any words, never judged ----------
    case 'HIGHLIGHT': {
      if (!open(s) || !Array.isArray(ev.ids)) return s;
      const ids = [...new Set(ev.ids.filter((i) => Number.isInteger(i) && i >= 0))].sort((a, b) => a - b);
      if (ids.join() === s.highlightedTokenIds.join()) return s;
      return { ...s, highlightedTokenIds: ids };
    }
    case 'CLEAR_HIGHLIGHTS':
      return open(s) && s.highlightedTokenIds.length ? { ...s, highlightedTokenIds: [] } : s;

    // ---------- choosing a meaning: two tries ----------
    case 'SELECT': {
      if (!canChoose(s)) return s;
      const id = String(ev.optionId);
      if (!q.options.some((o) => o.id === id) || s.tried.includes(id)) return s;
      const done = () => (s.completedIds.includes(q.id) ? s.completedIds : [...s.completedIds, q.id]);
      if (id === q.correctId) return { ...s, selectedOption: id, step: STEP.RESOLVED, resolved: 'correct', showExpectedClues: true, completedIds: done() };
      const attemptCount = s.attemptCount + 1;
      const tried = [...s.tried, id];
      if (attemptCount >= 2) return { ...s, selectedOption: id, tried, attemptCount, step: STEP.RESOLVED, resolved: 'revealed', showExpectedClues: true, completedIds: done() };
      return { ...s, selectedOption: id, tried, attemptCount, step: STEP.FIRST_WRONG, showExpectedClues: true };
    }
    case 'HINT_SHOWN': // the clues have glowed: the learner may choose again
      return s.screen === S.QUESTION && s.step === STEP.FIRST_WRONG ? { ...s, step: STEP.RETRY } : s;

    case 'NEXT': {
      if (s.screen !== S.QUESTION || s.step !== STEP.RESOLVED) return s;
      if (s.questionIndex + 1 < QUESTIONS.length) return enter(s, s.questionIndex + 1);
      return { ...s, ...freshQuestion(), screen: S.LIBRARY, entryOrigin: 'stage', attemptId: s.attemptId + 1 };
    }

    // ---------- time: only the sentence in hand restarts ----------
    case 'LAPSE':
      return open(s) ? { ...s, ...freshQuestion(), screen: S.LAPSE, attemptId: s.attemptId + 1 } : s;
    case 'RESUME':
      return s.screen === S.LAPSE ? enter(s, s.questionIndex) : s;

    // ---------- library and completion ----------
    case 'LEAVE_LIBRARY':
      // from the stage: on to the completion screen. Opened from there: back to it.
      // Opened from the learning path: the page itself goes back (main.js), nothing changes here.
      if (s.screen !== S.LIBRARY || s.entryOrigin === 'menu') return s;
      return { ...s, screen: S.COMPLETE };
    case 'OPEN_LIBRARY':
      return s.screen === S.COMPLETE ? { ...s, screen: S.LIBRARY, entryOrigin: 'complete' } : s;
    case 'REPLAY':
      return s.screen === S.COMPLETE ? initialSession() : s;
    default:
      return s;
  }
}

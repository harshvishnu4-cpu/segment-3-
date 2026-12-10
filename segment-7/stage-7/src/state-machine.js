// The one source of truth for Stage 7. Pure: no timers, DOM, storage or audio.
// transition(session, event) returns the next session, or the same object when
// the event does not apply (repeated, out of order, or during a hand-over).
//
//   chat (four turns in one conversation) -> compare -> end -> complete
//
// Time is the lesson kit's stage timer (in main.js): when it runs out the whole
// stage starts again from initialSession(). There is no lapse screen here.

import { TURNS } from './content.js';
import { validateReply } from './validation.js';

export const P = Object.freeze({ CHAT: 'chat', COMPARE: 'compare', END: 'end', COMPLETE: 'complete' });

const freshTurn = () => ({
  draft: '',
  touched: false, // the learner has typed in this turn (advice is shown only after that)
  feedback: null, // after Send without the word: 'neutral' -> 'hint' (the Hint button) -> 'reveal' (the second time)
  exampleUsed: false,
});

export function initialSession() {
  return {
    phase: P.CHAT,
    turnIndex: 0, // 0..3; 4 = all four turns are over
    stage: 'asking', // asking: the reply box is open | acking: Sana is answering | done: all four sent
    replies: TURNS.map(() => null), // { text, assisted, skipped }
    attemptsByTurn: TURNS.map(() => 0), // Sends without the joining word
    ...freshTurn(),
  };
}

const settle = (s) => {
  // Sana has answered: the next question, or the end of the chat
  const turnIndex = s.turnIndex + 1;
  return { ...s, ...freshTurn(), turnIndex, stage: turnIndex < TURNS.length ? 'asking' : 'done' };
};
const open = (s) => s.phase === P.CHAT && s.stage === 'asking';

export function transition(s, ev) {
  switch (ev.type) {
    case 'DRAFT':
      if (!open(s) || typeof ev.text !== 'string' || ev.text === s.draft) return s;
      return { ...s, draft: ev.text, touched: true };
    case 'SEND': {
      if (!open(s)) return s; // also guards a second tap while Sana is answering
      if (validateReply(s.draft, s.turnIndex).joiningWord) {
        const replies = s.replies.slice();
        replies[s.turnIndex] = { text: s.draft, assisted: s.exampleUsed, skipped: false }; // exactly as typed
        return { ...s, ...freshTurn(), replies, stage: 'acking' };
      }
      const attemptsByTurn = s.attemptsByTurn.slice();
      attemptsByTurn[s.turnIndex] += 1;
      return { ...s, attemptsByTurn, feedback: attemptsByTurn[s.turnIndex] >= 2 ? 'reveal' : 'neutral' };
    }
    case 'SHOW_HINT': // the Hint button, after a first Send without the word
      return open(s) && s.feedback === 'neutral' ? { ...s, feedback: 'hint' } : s;
    case 'USE_EXAMPLE': // the example goes into the box; the learner still sends it themselves
      return open(s) && s.feedback === 'reveal' ? { ...s, draft: TURNS[s.turnIndex].model, exampleUsed: true, touched: true } : s;
    case 'SKIP': {
      // Not offered on screen any more (the lesson kit has no moving-on buttons); kept so the
      // logic and a conversation saved with a skipped turn still read the same way.
      if (!open(s) || s.feedback !== 'reveal') return s;
      const replies = s.replies.slice();
      replies[s.turnIndex] = { text: '', assisted: false, skipped: true };
      return { ...s, ...freshTurn(), replies, stage: 'acking' };
    }
    case 'ADVANCE':
      return s.phase === P.CHAT && s.stage === 'acking' ? settle(s) : s;

    case 'COMPARE': // comes by itself once all four are sent
      return s.phase === P.CHAT && s.stage === 'done' ? { ...s, phase: P.COMPARE } : s;
    case 'TO_END': // comes by itself once the comparison has been read
      return s.phase === P.COMPARE ? { ...s, phase: P.END } : s;
    case 'FINISH':
      return s.phase === P.END ? { ...s, phase: P.COMPLETE } : s;
    default:
      return s;
  }
}

/**
 * The conversation, rebuilt from the content and the replies. Each message has
 * a stable id, so a reload or a redraw never doubles an acknowledgement.
 */
export function messagesOf(s) {
  const out = [];
  for (let i = 0; i < TURNS.length && i <= s.turnIndex; i++) {
    out.push({ id: `ask-${i}`, from: 'sana', text: TURNS[i].ask });
    const r = s.replies[i];
    if (!r) break;
    if (r.skipped) out.push({ id: `skip-${i}`, from: 'note', text: null });
    else out.push({ id: `me-${i}`, from: 'me', text: r.text });
    const answered = i < s.turnIndex; // Sana has replied to this one
    if (!answered) break;
    if (!r.skipped) out.push({ id: `ack-${i}`, from: 'sana', text: TURNS[i].ack });
  }
  return out;
}

/** A saved session is taken back only if it has the right shape. */
export function restore(saved) {
  const base = initialSession();
  if (!saved || typeof saved !== 'object' || !Array.isArray(saved.replies) || saved.replies.length !== TURNS.length) return base;
  if (![P.CHAT, 'lapse', P.COMPARE, P.END].includes(saved.phase)) return base; // 'lapse': saved by an earlier version
  const replies = saved.replies.map((r) => (r && typeof r.text === 'string' ? { text: r.text, assisted: !!r.assisted, skipped: !!r.skipped } : null));
  let turnIndex = replies.findIndex((r) => !r);
  if (turnIndex < 0) turnIndex = TURNS.length;
  const done = turnIndex >= TURNS.length;
  if (!done && saved.phase !== P.CHAT && saved.phase !== 'lapse') return base; // a comparison needs all four
  const attempts = Array.isArray(saved.attemptsByTurn) && saved.attemptsByTurn.length === TURNS.length ? saved.attemptsByTurn.map((n) => (Number.isInteger(n) && n >= 0 ? n : 0)) : base.attemptsByTurn;
  return {
    ...base,
    phase: saved.phase === 'lapse' ? P.CHAT : saved.phase,
    turnIndex,
    stage: done ? 'done' : 'asking',
    replies,
    attemptsByTurn: attempts,
    draft: !done && typeof saved.draft === 'string' ? saved.draft : '',
    touched: !done && !!saved.draft,
    feedback: !done && ['neutral', 'hint', 'reveal'].includes(saved.feedback) ? saved.feedback : null,
    exampleUsed: !done && !!saved.exampleUsed,
  };
}

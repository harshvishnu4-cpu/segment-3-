// The one source of truth for Stage 5. Pure: no timers, DOM, audio or microphone.
// transition(session, event) returns the next session, or the same object when
// the event does not apply (late, repeated, out of order, or from an earlier
// session of a part).
//
//   TEACHING -> A: INTRO -> OPENING -> CHOICE -> REPLY -> RESULT
//   RESULT, first wrong reply: the other two replies stay open (SELECT again)
//   RESULT, good reply or second wrong (the good reply is shown) -> B: INTRO ... -> C
//   C: INTRO -> OPENING -> INPUT (Speak or Type) -> CHECKLIST -> MODEL -> COMPLETE
//   RESTART (time is up, or "Start again") -> TEACHING, nothing kept
//
// The screens move on by themselves (main.js sends CONTINUE, OPENING_END,
// REPLY_END and NEXT when a line has been heard or the feedback read).

import { PARTS, CHECKLIST } from './content.js';

export const V = Object.freeze({
  TEACHING: 'TEACHING',
  INTRO: 'INTRO', // the wide scene and the situation
  OPENING: 'OPENING', // the other person's first line is playing
  CHOICE: 'CHOICE', // A and B: three replies
  REPLY: 'REPLY', // the chosen reply is in the chat; the answer is playing
  RESULT: 'RESULT', // the feedback; after a first wrong reply the replies are open again
  INPUT: 'INPUT', // C: speak or type
  CHECKLIST: 'CHECKLIST', // C: self-check
  MODEL: 'MODEL', // C: the model, after the attempt
  COMPLETE: 'COMPLETE',
});

const freshPart = () => ({
  selectedChoice: null,
  tried: [], // wrong replies chosen in this part, in order; they stay marked and cannot be chosen again
  attemptCount: 0, // = tried.length; never shown, never scored
  resolved: null, // 'correct' (the good reply) | 'revealed' (shown after two wrong replies)
  portrait: 'neutral',
  chatMessages: [],
  inputMode: 'speak', // 'speak' | 'type'; the microphone is not opened until its button is tapped
  typedDraft: '',
  recording: 'none', // none | starting | recording | recorded
  micNote: null, // denied | unsupported | failed | hidden | paused
  emptyNotice: false,
  submittedResponse: null, // { kind: 'audio' } | { kind: 'text', text } | { kind: 'none' }
  checkedItems: CHECKLIST.map(() => false),
});

export function initialSession(sessionId = 0) {
  return { view: V.TEACHING, partIndex: 0, sessionId, completedParts: [], ...freshPart() };
}

const part = (s) => PARTS[s.partIndex];
const toIntro = (s, partIndex, extra = {}) => ({ ...s, ...freshPart(), ...extra, view: V.INTRO, partIndex, sessionId: s.sessionId + 1 });
const openingMessage = (p) => ({ id: 'open', from: 'npc', text: p.opening.text, audioId: p.opening.audioId });
const branch = (p, c, shown = false) => [
  openingMessage(p),
  { id: `me-${c.id}`, from: 'me', text: c.learnerText, showsPhone: !!c.showsPhone, shown },
  { id: `npc-${c.id}`, from: 'npc', text: c.npcText, audioId: c.audioId },
];
export const bestOf = (p) => p.choices.find((c) => c.id === p.correctChoiceId);
export const choiceOf = (s) => (part(s).kind === 'chat' ? part(s).choices.find((c) => c.id === s.selectedChoice) || null : null);
export const isSuccess = (s) => s.view === V.RESULT && s.resolved === 'correct';
/** A chat part whose replies can be chosen now. */
export const canChoose = (s) => part(s).kind === 'chat' && (s.view === V.CHOICE || (s.view === V.RESULT && s.resolved == null));

export function transition(s, ev) {
  if (ev.sessionId != null && ev.sessionId !== s.sessionId) return s; // a callback from before a reset
  const p = part(s);

  switch (ev.type) {
    case 'START':
      return s.view === V.TEACHING ? toIntro(s, 0) : s;
    case 'CONTINUE':
      return s.view === V.INTRO ? { ...s, view: V.OPENING, chatMessages: [openingMessage(p)] } : s;
    case 'OPENING_END':
      return s.view === V.OPENING ? { ...s, view: p.kind === 'chat' ? V.CHOICE : V.INPUT } : s;

    // ---------- A and B: choose a reply ----------
    case 'SELECT': {
      if (!canChoose(s)) return s;
      const c = p.choices.find((x) => x.id === ev.choiceId);
      if (!c || s.tried.includes(c.id)) return s;
      const wrong = c.next !== 'next';
      const tried = wrong ? [...s.tried, c.id] : s.tried;
      // the abandoned branch is cleared: the chat is the first line, this reply and its answer
      return { ...s, view: V.REPLY, selectedChoice: c.id, portrait: c.portrait, tried, attemptCount: tried.length, chatMessages: branch(p, c) };
    }
    case 'REPLY_END': {
      if (s.view !== V.REPLY) return s;
      const c = choiceOf(s);
      if (c.next === 'next') return { ...s, view: V.RESULT, resolved: 'correct' };
      if (s.tried.length < 2) return { ...s, view: V.RESULT, resolved: null }; // first wrong: "Not quite", Hint
      // second wrong: the good reply is shown, and plays out in the chat
      const best = bestOf(p);
      return { ...s, view: V.RESULT, resolved: 'revealed', portrait: best.portrait, chatMessages: branch(p, best, true) };
    }
    case 'NEXT': {
      const done = () => (s.completedParts.includes(p.id) ? s.completedParts : [...s.completedParts, p.id]);
      if (s.view === V.RESULT && s.resolved) return toIntro(s, s.partIndex + 1, { completedParts: done() });
      if (s.view === V.MODEL) return { ...s, ...freshPart(), view: V.COMPLETE, completedParts: done(), sessionId: s.sessionId + 1 };
      return s;
    }

    // ---------- C: speak or type ----------
    case 'SET_MODE':
      if (s.view !== V.INPUT || !['speak', 'type'].includes(ev.mode) || ev.mode === s.inputMode) return s;
      if (s.recording === 'starting' || s.recording === 'recording') return s; // stop the recording first
      return { ...s, inputMode: ev.mode, emptyNotice: false }; // the draft and any recording are both kept
    case 'DRAFT':
      if (s.view !== V.INPUT || typeof ev.text !== 'string' || ev.text === s.typedDraft) return s;
      return { ...s, typedDraft: ev.text, emptyNotice: false };
    case 'REC_START':
      if (s.view !== V.INPUT || s.inputMode !== 'speak' || s.recording === 'starting' || s.recording === 'recording') return s;
      return { ...s, recording: 'starting', micNote: null, emptyNotice: false };
    case 'REC_READY':
      return s.view === V.INPUT && s.recording === 'starting' ? { ...s, recording: 'recording' } : s;
    case 'REC_FAIL': // refused, unsupported, broken, the page was hidden, or the lesson paused
      if (s.view !== V.INPUT || (s.recording !== 'starting' && s.recording !== 'recording')) return s;
      return { ...s, recording: 'none', micNote: ['denied', 'unsupported', 'failed', 'hidden', 'paused'].includes(ev.reason) ? ev.reason : 'failed' };
    case 'REC_DONE':
      if (s.view !== V.INPUT || s.recording !== 'recording') return s;
      return ev.ok ? { ...s, recording: 'recorded' } : { ...s, recording: 'none', micNote: 'failed' };
    case 'REC_DISCARD':
      return s.view === V.INPUT && s.recording === 'recorded' ? { ...s, recording: 'none' } : s;
    case 'SUBMIT': {
      if (s.view !== V.INPUT || s.recording === 'starting' || s.recording === 'recording') return s;
      // only the mode on screen is submitted; the other one is not mixed in
      if (s.inputMode === 'speak' && s.recording === 'recorded') return { ...s, view: V.CHECKLIST, submittedResponse: { kind: 'audio' }, emptyNotice: false };
      if (s.inputMode === 'type' && s.typedDraft.trim()) return { ...s, view: V.CHECKLIST, submittedResponse: { kind: 'text', text: s.typedDraft } };
      // nothing to use: a gentle note, never "wrong"; sending nothing a second time goes on to the model
      if (!s.emptyNotice) return { ...s, emptyNotice: true };
      return { ...s, view: V.MODEL, submittedResponse: { kind: 'none' }, emptyNotice: false };
    }
    case 'SKIP_RESPONSE':
      if (s.view !== V.INPUT || s.recording === 'starting' || s.recording === 'recording') return s;
      return { ...s, view: V.MODEL, submittedResponse: { kind: 'none' }, emptyNotice: false };

    // ---------- C: self-check, then the model ----------
    case 'TICK': {
      if (s.view !== V.CHECKLIST || !(ev.index >= 0 && ev.index < CHECKLIST.length)) return s;
      const checkedItems = s.checkedItems.slice();
      checkedItems[ev.index] = !checkedItems[ev.index];
      return { ...s, checkedItems };
    }
    case 'SHOW_MODEL': // any ticks, or none
      return s.view === V.CHECKLIST ? { ...s, view: V.MODEL } : s;

    // ---------- the whole stage again: time is up, "Start again", "Play again" ----------
    case 'RESTART':
      return initialSession(s.sessionId + 1);
    case 'REPLAY':
      return s.view === V.COMPLETE ? initialSession(s.sessionId + 1) : s;
    default:
      return s;
  }
}

// The one source of truth for Stage 5. Pure: no timers, DOM, audio or microphone.
// transition(session, event) returns the next session, or the same object when
// the event does not apply (late, repeated, out of order, or from an earlier
// session of a part).
//
//   TEACHING -> A: INTRO -> OPENING -> CHOICE -> REPLY -> RESULT
//   RESULT (wrong) -> CHOICE          RESULT (success) -> B: INTRO ... -> C
//   C: INTRO -> OPENING -> INPUT (Speak or Type) -> CHECKLIST -> MODEL -> COMPLETE
//   TIMEOUT -> the INTRO of the part in hand, and only that part

import { PARTS, CHECKLIST } from './content.js';

export const V = Object.freeze({
  TEACHING: 'TEACHING',
  INTRO: 'INTRO', // the wide scene and the situation
  OPENING: 'OPENING', // the other person's first line is playing
  CHOICE: 'CHOICE', // A and B: three replies
  REPLY: 'REPLY', // the chosen reply is in the chat; the answer is playing
  RESULT: 'RESULT', // feedback, then Try another way or Next
  INPUT: 'INPUT', // C: speak or type
  CHECKLIST: 'CHECKLIST', // C: self-check
  MODEL: 'MODEL', // C: the model, after the attempt
  TIMEOUT: 'TIMEOUT',
  COMPLETE: 'COMPLETE',
});

const freshPart = () => ({
  selectedChoice: null,
  attemptCount: 0, // wrong replies tried in this part; never shown, never scored
  portrait: 'neutral',
  chatMessages: [],
  inputMode: 'speak', // 'speak' | 'type'; the microphone is not opened until its button is tapped
  typedDraft: '',
  recording: 'none', // none | starting | recording | recorded
  micNote: null, // denied | unsupported | failed | hidden
  emptyNotice: false,
  submittedResponse: null, // { kind: 'audio' } | { kind: 'text', text } | { kind: 'none' }
  checkedItems: CHECKLIST.map(() => false),
});

export function initialSession() {
  return { view: V.TEACHING, partIndex: 0, sessionId: 0, completedParts: [], ...freshPart() };
}

const part = (s) => PARTS[s.partIndex];
const toIntro = (s, partIndex, extra = {}) => ({ ...s, ...freshPart(), ...extra, view: V.INTRO, partIndex, sessionId: s.sessionId + 1 });
const openingMessage = (p) => ({ id: 'open', from: 'npc', text: p.opening.text, audioId: p.opening.audioId });
export const choiceOf = (s) => (part(s).kind === 'chat' ? part(s).choices.find((c) => c.id === s.selectedChoice) || null : null);
export const isSuccess = (s) => s.view === V.RESULT && choiceOf(s)?.next === 'next';

/** The 180 seconds run from a part's situation until that part is finished. */
const TIMED = new Set([V.INTRO, V.OPENING, V.CHOICE, V.REPLY, V.RESULT, V.INPUT, V.CHECKLIST, V.MODEL]);
export const isTimed = (s) => TIMED.has(s.view) && !isSuccess(s);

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
      if (s.view !== V.CHOICE || p.kind !== 'chat') return s;
      const c = p.choices.find((x) => x.id === ev.choiceId);
      if (!c) return s;
      return {
        ...s,
        view: V.REPLY,
        selectedChoice: c.id,
        portrait: c.portrait,
        chatMessages: [openingMessage(p), { id: `me-${c.id}`, from: 'me', text: c.learnerText, showsPhone: !!c.showsPhone }, { id: `npc-${c.id}`, from: 'npc', text: c.npcText, audioId: c.audioId }],
      };
    }
    case 'REPLY_END':
      return s.view === V.REPLY ? { ...s, view: V.RESULT } : s;
    case 'RETRY':
      // back to the first line: only the abandoned branch is cleared; the part's clock is not touched
      if (s.view !== V.RESULT || isSuccess(s)) return s;
      return { ...s, view: V.CHOICE, selectedChoice: null, portrait: 'neutral', attemptCount: s.attemptCount + 1, chatMessages: [openingMessage(p)] };
    case 'NEXT': {
      const done = () => (s.completedParts.includes(p.id) ? s.completedParts : [...s.completedParts, p.id]);
      if (isSuccess(s)) return toIntro(s, s.partIndex + 1, { completedParts: done() });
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
    case 'REC_FAIL': // refused, unsupported, broken, or the page was hidden
      if (s.view !== V.INPUT || (s.recording !== 'starting' && s.recording !== 'recording')) return s;
      return { ...s, recording: 'none', micNote: ['denied', 'unsupported', 'failed', 'hidden'].includes(ev.reason) ? ev.reason : 'failed' };
    case 'REC_DONE':
      if (s.view !== V.INPUT || s.recording !== 'recording') return s;
      return ev.ok ? { ...s, recording: 'recorded' } : { ...s, recording: 'none', micNote: 'failed' };
    case 'REC_DISCARD':
      return s.view === V.INPUT && s.recording === 'recorded' ? { ...s, recording: 'none' } : s;
    case 'SUBMIT': {
      if (s.view !== V.INPUT || s.recording === 'starting' || s.recording === 'recording') return s;
      // only the mode on screen is submitted; the other one is not mixed in
      if (s.inputMode === 'speak' && s.recording === 'recorded') return { ...s, view: V.CHECKLIST, submittedResponse: { kind: 'audio' }, emptyNotice: false };
      if (s.inputMode === 'type' && s.typedDraft.trim()) return { ...s, view: V.CHECKLIST, submittedResponse: { kind: 'text', text: s.typedDraft }, emptyNotice: false };
      return s.emptyNotice ? s : { ...s, emptyNotice: true }; // nothing to use yet: a gentle note, never "wrong"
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

    // ---------- time: this part only ----------
    case 'TIMEOUT':
      return isTimed(s) ? { ...s, ...freshPart(), view: V.TIMEOUT, sessionId: s.sessionId + 1 } : s;
    case 'RESTART_PART':
      return s.view === V.TIMEOUT ? toIntro(s, s.partIndex) : s;

    case 'REPLAY':
      return s.view === V.COMPLETE ? initialSession() : s;
    default:
      return s;
  }
}

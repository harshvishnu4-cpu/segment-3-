// The only checks made on what the learner writes. English whole words,
// upper or lower case; no spelling, grammar or meaning is examined, and nothing
// is altered. Only the joining word decides whether Send works: the capital
// letter and the end punctuation are advice.

import { TURNS } from './content.js';

export function validateReply(raw, turnIndex) {
  const value = String(raw).trim(); // trimmed for checking only; the stored text is never changed
  const tokens = value.toLowerCase().match(/[a-z]+/g) || [];
  return {
    joiningWord: TURNS[turnIndex].words.some((word) => tokens.includes(word)),
    capital: /^[A-Z]/.test(value),
    punctuation: /[.?!]$/.test(value),
  };
}

/**
 * The text cut into pieces so the joining words can be marked without changing
 * a character: [{ text, join }]. Joined back together it is the original text.
 */
export function segments(text, words) {
  const out = [];
  const wanted = new Set(words);
  let last = 0;
  for (const m of String(text).matchAll(/[A-Za-z]+/g)) {
    if (!wanted.has(m[0].toLowerCase())) continue;
    if (m.index > last) out.push({ text: text.slice(last, m.index), join: false });
    out.push({ text: m[0], join: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), join: false });
  return out;
}

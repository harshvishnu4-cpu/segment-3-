// Highlighting words in a sentence: the logic (pure, tested) and the pointer
// and keyboard handling.
//
// A sentence is split into parts: words, each with a stable number, and the
// text between them (spaces and punctuation), kept exactly. Highlights are a
// set of word numbers held by the caller. Nothing here reads the DOM's text to
// decide what a word is, and nothing here scores a highlight.

/** "Walk down the corridor." -> [{ word: 0, text: 'Walk' }, { text: ' ' }, { word: 1, text: 'down' }, ...] */
export function tokenize(sentence) {
  const parts = [];
  let word = 0;
  for (const m of sentence.matchAll(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*|[^\p{L}\p{N}]+/gu)) {
    if (/^[\p{L}\p{N}]/u.test(m[0])) parts.push({ word: word++, text: m[0] });
    else parts.push({ text: m[0] });
  }
  return parts;
}
export const wordsOf = (sentence) => tokenize(sentence).filter((p) => p.word != null).map((p) => p.text);
export const inSpans = (i, spans) => spans.some(([a, b]) => i >= a && i <= b);

/** Every word number from a to b, whichever is first. */
export function range(a, b) {
  const out = [];
  for (let i = Math.min(a, b); i <= Math.max(a, b); i++) out.push(i);
  return out;
}
/** A drag: the words from where it started to where it is now are all added, or all removed. */
export function applyRange(ids, from, to, add) {
  const set = new Set(ids);
  for (const i of range(from, to)) add ? set.add(i) : set.delete(i);
  return [...set].sort((x, y) => x - y);
}
export const toggle = (ids, i) => applyRange(ids, i, i, !ids.includes(i));

/**
 * Makes the words in `el` highlightable. Each word is an element with
 * data-word="n"; the text between words n and n+1 has data-gap="n".
 *   getIds()      the current highlights
 *   onChange(ids) the learner changed them (tap, drag or key)
 *   enabled()     false once the sentence is finished
 * Returns { paint(ids), destroy() }.
 */
export function createHighlighter(el, { getIds, onChange, enabled }) {
  let drag = null; // { pointerId, anchor, base, add, last }

  function paint(ids) {
    const on = new Set(ids);
    el.querySelectorAll('[data-word]').forEach((w) => {
      const lit = on.has(Number(w.dataset.word));
      w.classList.toggle('is-hi', lit);
      w.setAttribute('aria-pressed', String(lit));
    });
    // the space between two highlighted words is coloured too, so a phrase reads as one mark
    el.querySelectorAll('[data-gap]').forEach((g) => {
      const n = Number(g.dataset.gap);
      g.classList.toggle('is-hi', on.has(n) && on.has(n + 1));
    });
  }

  /** The word under a point, found by hit testing so it works across words and lines. */
  function wordAt(x, y) {
    const hit = document.elementFromPoint(x, y);
    if (!hit || !el.contains(hit)) return null;
    const w = hit.closest('[data-word]');
    if (w) return Number(w.dataset.word);
    const g = hit.closest('[data-gap]');
    return g ? Number(g.dataset.gap) : null;
  }

  function stopDrag() {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onCancel);
    window.removeEventListener('blur', onCancel);
    el.classList.remove('is-dragging');
    drag = null;
  }
  function onDown(e) {
    if (drag || !enabled() || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const w = e.target.closest('[data-word]');
    if (!w || !el.contains(w)) return;
    e.preventDefault(); // no native text selection, no scroll start inside the sentence
    const anchor = Number(w.dataset.word);
    const base = getIds().slice();
    drag = { pointerId: e.pointerId, anchor, base, add: !base.includes(anchor), last: anchor };
    el.classList.add('is-dragging');
    // listeners on the window, not pointer capture: capture would stop hit testing other words
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('blur', onCancel);
    paint(applyRange(base, anchor, anchor, drag.add));
    // the keyboard carries on from the word that was touched, without a focus ring appearing now
    el.querySelectorAll('[data-word]').forEach((x) => (x.tabIndex = x === w ? 0 : -1));
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const at = wordAt(e.clientX, e.clientY);
    if (at == null || at === drag.last) return;
    drag.last = at;
    paint(applyRange(drag.base, drag.anchor, at, drag.add));
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const next = applyRange(drag.base, drag.anchor, drag.last, drag.add);
    stopDrag();
    onChange(next);
  }
  function onCancel(e) {
    if (!drag || (e.pointerId != null && e.pointerId !== drag.pointerId)) return;
    const base = drag.base;
    stopDrag();
    paint(base); // a cancelled drag leaves the highlights as they were
  }

  // keyboard: one tab stop; arrows move between words; Space or Enter toggles
  function onKey(e) {
    const w = e.target.closest('[data-word]');
    if (!w) return;
    const words = [...el.querySelectorAll('[data-word]')];
    const i = words.indexOf(w);
    const go = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: words.length - 1 }[e.key];
    if (go != null) {
      const next = words[Math.max(0, Math.min(words.length - 1, go))];
      words.forEach((x) => (x.tabIndex = x === next ? 0 : -1));
      next.focus({ preventScroll: true });
      e.preventDefault();
    } else if ((e.key === ' ' || e.key === 'Enter') && enabled()) {
      e.preventDefault();
      onChange(toggle(getIds(), Number(w.dataset.word)));
    }
  }

  el.addEventListener('pointerdown', onDown);
  el.addEventListener('keydown', onKey);
  return {
    paint,
    destroy() {
      stopDrag();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('keydown', onKey);
    },
  };
}

// Everything on screen. It keeps no progress of its own: main.js hands it the
// session and it reports taps and typing through callbacks. The screen layout
// (header with dots, Hint, Pause, Listen and timer; instruction panel; feedback
// bar) is the shared lesson kit, shared/lesson/lesson.js.
//
// The chat is two white cards: the conversation with Sana on the left (the
// visual) and the reply box on the right (the answer). Messages are added,
// never redrawn, and the text box is built once per chat so typing is never
// interrupted. Everything the learner wrote is put on screen as text nodes,
// never as HTML.

import { TITLE, SANA, INSTRUCTION, TURNS, chipText, hintText, CHECKS, NOTES, COPY, END } from './content.js';
import { P, messagesOf } from './state-machine.js';
import { validateReply, segments } from './validation.js';
import { createLesson } from '../../../shared/lesson/lesson.js';

const svg = (body, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const L = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  send: svg('<path fill="currentColor" d="M3.400 20.300l18-7.400a1 1 0 0 0 0-1.800l-18-7.400a1 1 0 0 0-1.300 1.300L4.500 11l8.500 1-8.500 1-2.400 6a1 1 0 0 0 1.300 1.300z"/>'),
  check: svg(`<path ${L} stroke-width="3" d="M5 12.500l4.500 4.500L19 7.500"/>`),
  ring: svg(`<circle cx="12" cy="12" r="8" ${L} stroke-width="2.200"/>`),
  copy: svg(`<rect x="8" y="8" width="12" height="12" rx="2.500" ${L} stroke-width="2.200"/><path ${L} stroke-width="2.200" d="M16 5.500V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h.500"/>`),
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const node = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
/** Fills an element with the text, its joining words marked, without ever treating the text as markup. */
function fillMarked(target, text, words) {
  target.replaceChildren(
    ...segments(text, words).map((p) => {
      if (!p.join) return document.createTextNode(p.text);
      const m = document.createElement('mark');
      m.className = 's7-join';
      m.textContent = p.text;
      return m;
    }),
  );
}

/** The joining word a sent reply used (the first one asked for that it contains). */
const usedWord = (text, turn) => {
  const tokens = String(text).toLowerCase().match(/[a-z]+/g) || [];
  return TURNS[turn].words.find((w) => tokens.includes(w)) || TURNS[turn].words[0];
};

/** What the feedback bar says for this session: { kind, text, title } or null. */
export function feedbackFor(s) {
  if (s.phase !== P.CHAT) return null;
  const t = Math.min(s.turnIndex, TURNS.length - 1);
  if (s.stage === 'asking' && s.feedback === 'neutral') return { kind: 'fix', text: COPY.neutral };
  if (s.stage === 'asking' && s.feedback === 'hint') return { kind: 'fix', text: hintText(t), title: 'Hint' };
  if (s.stage === 'asking' && s.feedback === 'reveal') return { kind: 'shown', text: `${TURNS[t].model} ${TURNS[t].reason}` };
  // the reply just sent, until the learner starts on the next one
  const i = s.stage === 'acking' ? s.turnIndex : s.stage === 'done' || (!s.touched && s.turnIndex > 0) ? s.turnIndex - 1 : -1;
  const r = s.replies[i];
  if (r && !r.skipped && !r.assisted) return { kind: 'good', text: COPY.sent(usedWord(r.text, i)) };
  return null;
}
/** The Hint button: after a first Send without the word, until the example is shown. */
export const hintOffered = (s) => s.phase === P.CHAT && s.stage === 'asking' && (s.feedback === 'neutral' || s.feedback === 'hint');

export function createUI(app, { onAction, onDraft, backUrl, imageUrl, reducedMotion, timeLimit = 0, lessonHooks = {} }) {
  const lesson = createLesson(app, { title: TITLE, backUrl, steps: TURNS.length, timeLimit, ...lessonHooks });
  lesson.body.innerHTML = `
    <div class="frame s7" data-phase="chat">
      <div class="s7-view"></div>
      <p class="sr-only" role="status" aria-live="polite"></p>
    </div>`;
  const avatarUrl = imageUrl(SANA.avatar);
  const face = (cls) => (avatarUrl ? `<img class="${cls}" src="${esc(avatarUrl)}" alt="" draggable="false">` : `<span class="${cls} s7-avatar--initial" aria-hidden="true">${esc(SANA.name[0])}</span>`);
  const $ = (sel) => app.querySelector(sel);
  const frame = $('.frame');
  const viewEl = $('.s7-view');
  const live = $('.frame > .sr-only');

  app.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled || !app.contains(btn)) return;
    onAction(btn.dataset.act, btn.dataset.value); // Send stays clickable when it looks off, so it can explain itself
  });
  app.addEventListener('input', (e) => {
    if (e.target.matches('.s7-input')) onDraft(e.target.value);
  });
  app.addEventListener('keydown', (e) => {
    // Enter sends; Shift+Enter makes a new line
    if (e.target.matches('.s7-input') && e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      onAction('send');
    }
  });

  let built = '';
  let composerKey = '';
  let shownFeedback = '';
  const focusIn = (root, sel) => {
    const el = root.querySelector(sel);
    if (el) el.focus({ preventScroll: true });
  };

  // ---------- the chat ----------
  function buildChat(notice) {
    viewEl.innerHTML = `
      <section class="s7-q lk-cols" aria-label="Chat with ${esc(SANA.name)}">
        <div class="lk-card s7-chat">
          <header class="s7-head">${face('s7-avatar')}<div><p class="s7-head__name">${esc(SANA.name)}</p><p class="s7-head__sub">Chat</p></div></header>
          ${notice ? `<p class="s7-storage">${esc(COPY.noStorage)}</p>` : ''}
          <ol class="s7-thread" role="log" aria-live="polite" aria-label="Messages"></ol>
        </div>
        <div class="lk-card s7-reply"></div>
      </section>`;
    composerKey = '';
  }
  function bubble(m) {
    if (m.from === 'note') return node(`<li class="s7-msg s7-msg--note" data-id="${m.id}"><p>${esc(COPY.skipped)}</p></li>`);
    const mine = m.from === 'me';
    const li = node(`<li class="s7-msg s7-msg--${mine ? 'me' : 'sana'}" data-id="${m.id}">${mine ? '' : face('s7-avatar s7-avatar--small')}<p class="s7-bubble"><span class="sr-only">${mine ? 'You: ' : `${esc(SANA.name)}: `}</span><span class="s7-bubble__text"></span></p></li>`);
    li.querySelector('.s7-bubble__text').textContent = m.text; // exactly as written
    return li;
  }
  function patchChat(s, fresh) {
    const thread = viewEl.querySelector('.s7-thread');
    const pinned = thread.scrollTop + thread.clientHeight >= thread.scrollHeight - 4; // the learner is reading the newest message
    const want = messagesOf(s);
    const ids = want.map((m) => m.id);
    [...thread.children].forEach((li) => !ids.includes(li.dataset.id) && li.remove());
    let added = false;
    for (const m of want) {
      if (thread.querySelector(`[data-id="${m.id}"]`)) continue;
      const li = bubble(m);
      if (!fresh && !reducedMotion()) li.classList.add('is-new');
      thread.appendChild(li);
      added = true;
    }
    const pin = () => {
      if (added || fresh || pinned) thread.scrollTop = thread.scrollHeight; // the newest message is in view; focus is not moved
    };

    // The reply box is built once for the whole chat and then only patched: the
    // text box is never replaced while the learner is in it, so the keyboard stays up.
    const reply = viewEl.querySelector('.s7-reply');
    const key = s.stage === 'done' ? 'done' : 'open';
    if (key !== composerKey) {
      composerKey = key;
      if (s.stage === 'done') {
        reply.innerHTML = `<div class="s7-allsent" role="status">${ICON.check}<p><b>${esc(COPY.allSent)}</b><span>${esc(COPY.allSentNext)}</span></p></div>`;
      } else {
        reply.innerHTML = `
          <div class="s7-reply__top"><p class="s7-label" id="s7-label">${esc(COPY.replyLabel)}</p><span class="s7-chip"></span></div>
          <label class="sr-only" for="s7-input">Your reply to ${esc(SANA.name)}</label>
          <textarea class="s7-input" id="s7-input" rows="3" placeholder="${esc(COPY.placeholder)}" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" aria-describedby="s7-label"></textarea>
          <ul class="s7-checks" aria-label="Checks on your reply">${CHECKS.map((c) => `<li data-check="${c.id}" data-ok="false"><span class="s7-checks__icon" aria-hidden="true">${ICON.ring}</span><span>${esc(c.label)}</span><span class="sr-only"></span></li>`).join('')}</ul>
          <p class="s7-notes" role="status" hidden></p>
          <div class="s7-reply__go">
            <button class="lk-btn lk-btn--ghost s7-use" type="button" data-act="use-example" hidden>${ICON.copy}<span>${esc(COPY.useExample)}</span></button>
            <button class="lk-btn s7-send" type="button" data-act="send" aria-disabled="true">${ICON.send}<span>${esc(COPY.send)}</span></button>
          </div>`;
        reply.querySelector('.s7-input').value = s.draft; // a saved draft comes back as it was; the box is not focused for the learner
      }
    }
    if (s.stage === 'done') return pin();

    const input = reply.querySelector('.s7-input');
    if (input.value !== s.draft) input.value = s.draft; // a new turn, or "Use the example" filled it
    input.readOnly = s.stage !== 'asking'; // while Sana answers; read-only, not disabled, so focus and the keyboard are kept
    const turn = Math.min(s.turnIndex, TURNS.length - 1);
    const chip = reply.querySelector('.s7-chip');
    if (chip.textContent !== chipText(turn)) chip.textContent = chipText(turn);
    const hinting = s.stage === 'asking' && s.feedback === 'hint';
    chip.classList.toggle('is-hint', hinting); // the Hint points at the word to use
    const v = validateReply(s.draft, turn);
    // three checks, live: an icon and words, not colour alone
    reply.querySelectorAll('[data-check]').forEach((li) => {
      li.classList.toggle('is-hint', hinting && li.dataset.check === 'joiningWord' && !v.joiningWord);
      const ok = v[li.dataset.check];
      if (li.dataset.ok === String(ok)) return;
      li.dataset.ok = String(ok);
      li.querySelector('.s7-checks__icon').innerHTML = ok ? ICON.check : ICON.ring;
      li.querySelector('.sr-only').textContent = ok ? ': yes' : ': not yet';
    });
    const send = reply.querySelector('.s7-send');
    const ready = v.joiningWord && s.stage === 'asking';
    send.setAttribute('aria-disabled', String(!ready));
    send.classList.toggle('is-ready', ready);
    reply.querySelector('.s7-use').hidden = !(s.stage === 'asking' && s.feedback === 'reveal');
    // gentle advice, only once the learner has typed something; it never blocks Send
    const notes = reply.querySelector('.s7-notes');
    const advice = s.touched && s.draft.trim() ? [!v.capital && NOTES.capital, !v.punctuation && NOTES.punctuation].filter(Boolean).join(' ') : '';
    if (notes.textContent !== advice) {
      notes.textContent = advice;
      notes.hidden = !advice;
    }
    pin(); // after the reply box has changed size: on a narrow screen it shares the height with the chat
  }

  // ---------- compare ----------
  function buildCompare(s) {
    viewEl.innerHTML = `
      <section class="lk-card s7-compare" aria-labelledby="s7-cmp-title">
        <h2 class="s7-compare__title" id="s7-cmp-title" tabindex="-1">${esc(COPY.compareTitle)}</h2>
        <ol class="s7-pairs">${TURNS.map(
          (t, i) => `<li class="s7-pair">
            <p class="s7-pair__ask">${face('s7-avatar s7-avatar--small')}<span>${esc(t.ask)}</span><span class="s7-chip s7-chip--small">${esc(chipText(i))}</span></p>
            <div class="s7-pair__cols">
              <div class="s7-pair__col"><p class="s7-pair__label">${esc(COPY.yours)}<span class="s7-pair__flag"></span></p><p class="s7-pair__text s7-pair__text--me"></p></div>
              <div class="s7-pair__col"><p class="s7-pair__label">${esc(COPY.theirs)}</p><p class="s7-pair__text s7-pair__text--model"></p></div>
            </div>
          </li>`,
        ).join('')}</ol>
      </section>`;
    viewEl.querySelectorAll('.s7-pair').forEach((li, i) => {
      const r = s.replies[i];
      const mine = li.querySelector('.s7-pair__text--me');
      const flag = li.querySelector('.s7-pair__flag');
      if (!r || r.skipped) {
        mine.textContent = COPY.notAnswered; // a label, not a mark
        mine.classList.add('is-empty');
      } else {
        fillMarked(mine, r.text, TURNS[i].words); // the learner's own words, unchanged; only the joining words are marked
        if (r.assisted) flag.textContent = COPY.exampleUsed;
      }
      fillMarked(li.querySelector('.s7-pair__text--model'), TURNS[i].model, TURNS[i].words);
    });
  }
  function patchCompare(v) {
    // the pairs are gone through one at a time: done, the one in hand, still to come
    const pairs = [...viewEl.querySelectorAll('.s7-pair')];
    pairs.forEach((li, i) => {
      li.classList.toggle('is-now', i === v.comparing);
      li.classList.toggle('is-later', i > v.comparing);
    });
    const now = pairs[v.comparing];
    if (now && now.dataset.seen !== '1') {
      now.dataset.seen = '1';
      const box = viewEl.querySelector('.s7-compare');
      const top = now.offsetTop - box.offsetTop - 12;
      if (top < box.scrollTop || now.offsetTop + now.offsetHeight - box.offsetTop > box.scrollTop + box.clientHeight) box.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' });
    }
  }

  // ---------- the Room 12 end card ----------
  function buildEnd() {
    const url = imageUrl(END.image);
    viewEl.innerHTML = `
      <section class="s7-end" aria-labelledby="s7-end-next">
        <div class="guide" data-guide="pop"></div>
        ${url ? `<img class="s7-end__img" src="${esc(url)}" alt="${esc(END.alt)}" draggable="false">` : `<div class="s7-end__img s7-end__img--none" role="img" aria-label="${esc(END.alt)}"><span>Room 12</span></div>`}
        <div class="s7-end__card">
          <div class="s7-end__text"><p class="s7-end__say">${esc(END.narration.text)}</p><h2 class="s7-end__next" id="s7-end-next">${esc(END.next)}</h2></div>
          <button class="lk-btn s7-end__go" type="button" data-act="finish">Continue</button>
        </div>
      </section>`;
  }

  return {
    lesson,
    announce(text) {
      live.textContent = '';
      requestAnimationFrame(() => (live.textContent = text));
    },
    /** Puts the cursor in the text box (only ever after something the learner did). */
    focusInput() {
      focusIn(viewEl, '.s7-input:not(:disabled)');
    },
    /** The Hint button again: the word to use flashes once more. */
    flashHint() {
      const chip = viewEl.querySelector('.s7-reply .s7-chip');
      if (!chip) return;
      chip.classList.remove('is-flash');
      void chip.offsetWidth;
      chip.classList.add('is-flash');
    },

    render(s, v) {
      frame.dataset.phase = s.phase;

      // the lesson kit: dots, instruction, Hint, Listen, feedback
      const turn = s.phase === P.CHAT && s.stage !== 'done' ? s.turnIndex : -1;
      lesson.setStep(turn, turn >= 0 ? turn : TURNS.length);
      lesson.instruction(s.phase === P.CHAT ? INSTRUCTION : s.phase === P.COMPARE ? COPY.compareLine : null); // none at the end card, where the narrator speaks
      lesson.showHint(hintOffered(s));
      lesson.setListen(v.canListen);
      lesson.setListening(v.audio.id === 'end' && !v.audio.paused);
      const fb = feedbackFor(s);
      const fbKey = fb ? `${fb.kind}|${fb.title}|${fb.text}` : '';
      if (fbKey !== shownFeedback) {
        shownFeedback = fbKey;
        if (fb) lesson.feedback(fb.kind, fb.text, fb.title);
        else lesson.clearFeedback();
      }

      const group = s.phase === P.COMPLETE ? P.END : s.phase;
      const fresh = group !== built || v.rebuild;
      v.rebuild = false;
      if (group === P.CHAT) {
        if (fresh) buildChat(v.noStorage);
        patchChat(s, fresh);
      } else if (group === P.COMPARE) {
        if (fresh) {
          buildCompare(s);
          focusIn(viewEl, '.s7-compare__title');
        }
        patchCompare(v);
      } else if (group === P.END && fresh) {
        buildEnd();
        focusIn(viewEl, '[data-act="finish"]');
      }
      built = group;
    },
  };
}

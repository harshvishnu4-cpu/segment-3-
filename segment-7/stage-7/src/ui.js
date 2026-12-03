// Everything on screen. It keeps no progress of its own: main.js hands it the
// session and it reports taps and typing through callbacks. The shell (top bar,
// panel, buttons, cards) is the one the other stages use.
//
// One conversation that grows: messages are added, never redrawn, and the text
// box is built once per turn so typing is never interrupted. Everything the
// learner wrote is put on screen as text nodes, never as HTML.

import { TITLE, SANA, INSTRUCTION, TURNS, chipText, hintText, CHECKS, NOTES, COPY, END } from './content.js';
import { P, messagesOf } from './state-machine.js';
import { validateReply, segments } from './validation.js';

const svg = (body, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const L = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  back: svg(`<path ${L} d="M14.5 5.5L8 12l6.5 6.5"/>`),
  chat: svg('<path fill="currentColor" d="M5 4h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-6.200L8 20.800V17H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/>'),
  send: svg('<path fill="currentColor" d="M3.400 20.300l18-7.400a1 1 0 0 0 0-1.800l-18-7.400a1 1 0 0 0-1.300 1.300L4.500 11l8.500 1-8.500 1-2.400 6a1 1 0 0 0 1.300 1.300z"/>'),
  check: svg(`<path ${L} stroke-width="3" d="M5 12.500l4.500 4.500L19 7.500"/>`),
  ring: svg(`<circle cx="12" cy="12" r="8" ${L} stroke-width="2.200"/>`),
  tip: svg(`<circle cx="12" cy="12" r="9" ${L} stroke-width="2.200"/><path ${L} d="M12 11v5.500"/><circle cx="12" cy="7.600" r="1.500" fill="currentColor"/>`),
  speaker: svg(`<path fill="currentColor" d="M4 9.500h3.200L12 5.600v12.800l-4.800-3.900H4z"/><path ${L} stroke-width="2.200" d="M15.500 9.200a4 4 0 0 1 0 5.600M18.200 6.600a7.600 7.600 0 0 1 0 10.800"/>`),
  stop: svg('<rect x="6.500" y="6.500" width="11" height="11" rx="2.500" fill="currentColor"/>'),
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

export function createUI(app, { onAction, onDraft, backUrl, imageUrl, reducedMotion }) {
  const avatarUrl = imageUrl(SANA.avatar);
  const face = (cls) => (avatarUrl ? `<img class="${cls}" src="${esc(avatarUrl)}" alt="" draggable="false">` : `<span class="${cls} s7-avatar--initial" aria-hidden="true">${esc(SANA.name[0])}</span>`);
  app.innerHTML = `
    <header class="topbar">
      <div class="topbar__side"><a class="tb-back" href="${esc(backUrl)}" aria-label="Back to the learning path">${ICON.back}<span>Back</span></a></div>
      <div class="tb-place">${ICON.chat}<span>${esc(TITLE)}</span></div>
      <div class="topbar__side topbar__side--end"><span class="tb-status"></span></div>
    </header>
    <div class="panel"><div class="panel__body">
    <div class="frame s7" data-phase="chat">
      <div class="s7-view"></div>
      <div class="sheet" hidden></div>
      <p class="sr-only" role="status" aria-live="polite"></p>
    </div>
    </div></div>`;
  const $ = (sel) => app.querySelector(sel);
  const frame = $('.frame');
  const viewEl = $('.s7-view');
  const sheet = $('.sheet');
  const live = $('.sr-only');

  app.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled) return;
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
  const focusIn = (root, sel) => {
    const el = root.querySelector(sel);
    if (el) el.focus({ preventScroll: true });
  };
  const card = (inner, cls = '') => `<div class="card ${cls}" role="group">${inner}</div>`;

  // ---------- the chat ----------
  function buildChat(notice) {
    viewEl.innerHTML = `
      <section class="s7-phone" aria-label="Chat with ${esc(SANA.name)}">
        <header class="s7-head">${face('s7-avatar')}<h2 class="s7-head__name">${esc(SANA.name)}</h2></header>
        <p class="s7-rule">${esc(INSTRUCTION)}</p>
        ${notice ? `<p class="s7-storage">${esc(COPY.noStorage)}</p>` : ''}
        <ol class="s7-thread" role="log" aria-live="polite" aria-label="Messages"></ol>
        <div class="s7-composer"></div>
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
    if (added || fresh) thread.scrollTop = thread.scrollHeight; // the newest message is in view; focus is not moved

    // The composer is built once for the whole chat and then only patched: the
    // text box is never replaced while the learner is in it, so the keyboard stays up.
    const composer = viewEl.querySelector('.s7-composer');
    const key = s.stage === 'done' ? 'done' : 'open';
    if (key !== composerKey) {
      composerKey = key;
      if (s.stage === 'done') {
        composer.innerHTML = `<div class="s7-compose-done"><button class="btn btn--primary btn--big" type="button" data-act="compare">${esc(COPY.compare)}</button></div>`;
        if (!fresh) focusIn(composer, 'button');
      } else {
        const turn = Math.min(s.turnIndex, TURNS.length - 1);
        composer.innerHTML = `
          <div class="s7-help" hidden></div>
          <div class="s7-guide">
            <span class="s7-chip">${esc(chipText(turn))}</span>
            <ul class="s7-checks" aria-label="Checks on your reply">${CHECKS.map((c) => `<li data-check="${c.id}" data-ok="false"><span class="s7-checks__icon" aria-hidden="true">${ICON.ring}</span><span>${esc(c.label)}</span><span class="sr-only"></span></li>`).join('')}</ul>
          </div>
          <p class="s7-notes" role="status" hidden></p>
          <div class="s7-write">
            <label class="sr-only" for="s7-input">Your reply to ${esc(SANA.name)}</label>
            <textarea class="s7-input" id="s7-input" rows="1" placeholder="${esc(COPY.placeholder)}" autocomplete="off" autocapitalize="sentences" enterkeyhint="send"></textarea>
            <button class="s7-send" type="button" data-act="send" aria-disabled="true" aria-describedby="s7-help">${ICON.send}<span class="sr-only">${esc(COPY.send)}</span></button>
          </div>`;
        const input = composer.querySelector('.s7-input');
        composer.querySelector('.s7-input').value = s.draft; // a saved draft comes back as it was; the box is not focused for the learner
      }
    }
    if (s.stage === 'done') return;

    const input = composer.querySelector('.s7-input');
    if (input.value !== s.draft) input.value = s.draft; // a new turn, or "Use example" filled it
    input.readOnly = s.stage !== 'asking'; // while Sana answers; read-only, not disabled, so focus and the keyboard are kept
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
    const turn = Math.min(s.turnIndex, TURNS.length - 1);
    const chip = composer.querySelector('.s7-chip');
    if (chip.textContent !== chipText(turn)) chip.textContent = chipText(turn);
    const v = validateReply(s.draft, turn);
    // three checks, live: an icon and words, not colour alone
    composer.querySelectorAll('[data-check]').forEach((li) => {
      const ok = v[li.dataset.check];
      if (li.dataset.ok === String(ok)) return;
      li.dataset.ok = String(ok);
      li.querySelector('.s7-checks__icon').innerHTML = ok ? ICON.check : ICON.ring;
      li.querySelector('.sr-only').textContent = ok ? ': yes' : ': not yet';
    });
    const send = composer.querySelector('.s7-send');
    const ready = v.joiningWord && s.stage === 'asking';
    send.setAttribute('aria-disabled', String(!ready));
    send.classList.toggle('is-ready', ready);
    // gentle advice, only once the learner has typed something; it never blocks Send
    const notes = composer.querySelector('.s7-notes');
    const advice = s.touched && s.draft.trim() ? [!v.capital && NOTES.capital, !v.punctuation && NOTES.punctuation].filter(Boolean).join(' ') : '';
    if (notes.textContent !== advice) {
      notes.textContent = advice;
      notes.hidden = !advice;
    }
    // after Send without the joining word
    const help = composer.querySelector('.s7-help');
    const helpKey = `${turn}|${s.feedback}`;
    if (help.dataset.kind !== helpKey) {
      const hadFocus = help.contains(document.activeElement);
      help.dataset.kind = helpKey;
      help.id = 's7-help';
      if (s.feedback === 'neutral') help.innerHTML = `<p class="s7-help__line" role="status">${ICON.tip}<span>${esc(COPY.neutral)}</span></p>`;
      else if (s.feedback === 'hint') help.innerHTML = `<p class="s7-help__line" role="status">${ICON.tip}<span>${esc(hintText(turn))}</span></p>`;
      else if (s.feedback === 'reveal')
        help.innerHTML = `<div class="s7-help__box" role="status"><p><b>${esc(COPY.example)}</b> <span class="s7-help__model"></span></p><p class="s7-help__why">${esc(TURNS[turn].reason)}</p>
          <div class="s7-help__go"><button class="btn btn--primary s7-small" type="button" data-act="use-example">${esc(COPY.useExample)}</button><button class="btn btn--ghost s7-small" type="button" data-act="skip">${esc(COPY.skip)}</button></div></div>`;
      else help.innerHTML = '';
      help.hidden = !s.feedback;
      const model = help.querySelector('.s7-help__model');
      if (model) fillMarked(model, TURNS[turn].model, TURNS[turn].words);
      if (hadFocus && !s.feedback) input.focus({ preventScroll: true });
    }
    if (pinned) thread.scrollTop = thread.scrollHeight; // the box grew or advice appeared: the newest message stays in view
  }

  // ---------- compare ----------
  function buildCompare(s) {
    viewEl.innerHTML = `
      <section class="s7-compare" aria-labelledby="s7-cmp-title">
        <header class="s7-compare__head"><h2 class="s7-compare__title" id="s7-cmp-title" tabindex="-1">${esc(COPY.compareTitle)}</h2><p class="s7-compare__line">${esc(COPY.compareLine)}</p></header>
        <ol class="s7-pairs">${TURNS.map(
          (t, i) => `<li class="s7-pair">
            <p class="s7-pair__ask">${face('s7-avatar s7-avatar--small')}<span>${esc(t.ask)}</span><span class="s7-chip s7-chip--small">${esc(chipText(i))}</span></p>
            <div class="s7-pair__cols">
              <div class="s7-pair__col"><p class="s7-pair__label">${esc(COPY.yours)}<span class="s7-pair__flag"></span></p><p class="s7-pair__text s7-pair__text--me"></p></div>
              <div class="s7-pair__col"><p class="s7-pair__label">${esc(COPY.theirs)}</p><p class="s7-pair__text s7-pair__text--model"></p></div>
            </div>
          </li>`,
        ).join('')}</ol>
        <footer class="s7-compare__foot"><button class="btn btn--primary btn--big" type="button" data-act="to-end">Continue</button></footer>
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

  // ---------- the Room 12 end card ----------
  function buildEnd() {
    const url = imageUrl(END.image);
    viewEl.innerHTML = `
      <section class="s7-end" aria-labelledby="s7-end-next">
        <div class="guide" data-guide="pop"></div>
        ${url ? `<img class="s7-end__img" src="${esc(url)}" alt="${esc(END.alt)}" draggable="false">` : `<div class="s7-end__img s7-end__img--none" role="img" aria-label="${esc(END.alt)}"><span>Room 12</span></div>`}
        <div class="s7-end__card">
          <div class="s7-end__text"><p class="s7-end__say">${esc(END.narration.text)}</p><h2 class="s7-end__next" id="s7-end-next">${esc(END.next)}</h2></div>
          <div class="s7-end__go"><button class="s7-end__replay" type="button" data-act="narrate" aria-label="Hear it again">${ICON.speaker}</button><button class="btn btn--primary btn--big" type="button" data-act="finish">Continue</button></div>
        </div>
      </section>`;
  }

  return {
    announce(text) {
      live.textContent = '';
      requestAnimationFrame(() => (live.textContent = text));
    },
    setStatus(text) {
      $('.tb-status').textContent = text;
    },
    /** Puts the cursor in the text box (only ever after something the learner did). */
    focusInput() {
      focusIn(viewEl, '.s7-input:not(:disabled)');
    },

    render(s, v) {
      frame.dataset.phase = s.phase;
      const group = s.phase === P.LAPSE ? 'chat' : s.phase;
      const fresh = group !== built;
      if (group === 'chat') {
        if (fresh) buildChat(v.noStorage);
        patchChat(s, fresh);
      } else if (group === P.COMPARE) {
        if (fresh) {
          buildCompare(s);
          focusIn(viewEl, '.s7-compare__title');
          viewEl.querySelector('.s7-compare').scrollTop = 0;
        }
      } else if (group === P.END || group === P.COMPLETE) {
        if (fresh && built !== P.END && built !== P.COMPLETE) {
          buildEnd();
          focusIn(viewEl, '[data-act="finish"]');
        }
        const again = viewEl.querySelector('.s7-end__replay');
        if (again) {
          again.hidden = !v.sound;
          again.classList.toggle('is-playing', v.audio.id === 'end');
          again.innerHTML = v.audio.id === 'end' ? ICON.stop : ICON.speaker;
        }
      }
      built = group;

      if (s.phase === P.LAPSE) {
        if (sheet.hidden) {
          sheet.hidden = false;
          sheet.innerHTML = card(`<h2 class="card__title">${esc(COPY.lapseTitle)}</h2><p class="lead">${esc(COPY.lapse)}</p>
            <div class="actions actions--row"><button class="btn btn--ghost" type="button" data-act="compare">${esc(COPY.compareNow)}</button><button class="btn btn--primary" type="button" data-act="resume">${esc(COPY.resume)}</button></div>`);
          focusIn(sheet, '[data-act="resume"]');
        }
      } else if (!sheet.hidden) {
        sheet.hidden = true;
        sheet.innerHTML = '';
      }
    },
  };
}

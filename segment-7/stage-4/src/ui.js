// Everything on screen. It keeps no progress of its own: main.js hands it the
// session and it reports taps through onAction(name, value). The shell (top
// bar, panel, buttons, cards) is the one Stages 1 to 3 use.
//
// One question screen plays all five sentences. A screen is built once; small
// changes inside it (a highlight, a chosen card, the feedback line) are patched,
// so focus and a drag in progress are never thrown away.

import { TITLE, TEACH, QUESTIONS, VOCAB, PROMPT, PROMPT_NOTE, COPY, revealedFeedback } from './content.js';
import { S, STEP, canChoose, isOpen } from './state-machine.js';
import { tokenize, inSpans, createHighlighter } from './highlight.js';
import { withGuide } from '../../src/guide.js';

const svg = (body, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const L = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  back: svg(`<path ${L} stroke-width="2.8" d="M14.5 5.5L8 12l6.5 6.5"/>`),
  chat: svg('<path fill="currentColor" d="M5 4h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-6.200L8 20.800V17H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/>'),
  speaker: svg(`<path fill="currentColor" d="M4 9.500h3.200L12 5.600v12.800l-4.800-3.900H4z"/><path ${L} d="M15.500 9.200a4 4 0 0 1 0 5.600M18.200 6.600a7.600 7.600 0 0 1 0 10.800"/>`),
  stop: svg('<rect x="6.500" y="6.500" width="11" height="11" rx="2.500" fill="currentColor"/>'),
  check: svg(`<path ${L} stroke-width="3" d="M5 12.500l4.500 4.500L19 7.500"/>`),
  retry: svg(`<path ${L} d="M19 12a7 7 0 1 1-2.600-5.400"/><path fill="currentColor" d="M20.500 3.200v6h-6z"/>`),
  look: svg(`<circle cx="10.500" cy="10.500" r="6" ${L}/><path ${L} stroke-width="3" d="M15.200 15.200L20.500 20.500"/>`),
  info: svg(`<circle cx="12" cy="12" r="9" ${L}/><path ${L} stroke-width="2.800" d="M12 11v5.500"/><circle cx="12" cy="7.600" r="1.500" fill="currentColor"/>`),
  book: svg(`<path ${L} d="M4 5.500A2.500 2.500 0 0 1 6.500 3H20v15H6.500A2.500 2.500 0 0 0 4 20.500z"/><path ${L} d="M4 20.500A2.500 2.500 0 0 0 6.500 21H20M9 8h7"/>`),
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function createUI(app, { onAction, onHighlight, backUrl, imageUrl }) {
  app.innerHTML = `
    <header class="topbar">
      <div class="topbar__side"><a class="tb-back" href="${esc(backUrl)}" aria-label="Back to the learning path">${ICON.back}<span>Back</span></a></div>
      <div class="tb-place">${ICON.chat}<span>${esc(TITLE)}</span></div>
      <div class="topbar__side topbar__side--end"><span class="tb-status"></span></div>
    </header>
    <div class="panel"><div class="panel__body">
    <div class="frame s4" data-screen="TEACHING">
      <ol class="s4-dots" hidden>${QUESTIONS.map(() => '<li></li>').join('')}</ol>
      <div class="s4-main"></div>
      <div class="sheet" hidden></div>
      <p class="sr-only" role="status" aria-live="polite"></p>
    </div>
    </div></div>`;
  const $ = (sel) => app.querySelector(sel);
  const frame = $('.frame');
  const main = $('.s4-main');
  const sheet = $('.sheet');
  const live = $('.sr-only');
  const dots = $('.s4-dots');

  app.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled) return;
    onAction(btn.dataset.act, btn.dataset.value);
  });

  let built = ''; // which screen is in the DOM
  let highlighter = null;
  let current = null; // the session being shown, for the highlighter to read
  const focusIn = (root, sel) => {
    const el = root.querySelector(sel);
    if (el) el.focus({ preventScroll: true });
  };
  const card = (inner, cls = '') => `<div class="card ${cls}" role="group">${inner}</div>`;
  const picture = (src, alt, cls) => {
    const url = imageUrl(src);
    // a missing picture is shown as a plain labelled box, never as broken art
    return url ? `<img class="${cls}" src="${esc(url)}" alt="${esc(alt)}" draggable="false">` : `<span class="${cls} s4-noart" role="img" aria-label="${esc(alt)}">Picture to come</span>`;
  };

  function sentenceHtml(q) {
    let n = 0;
    return tokenize(q.sentence)
      .map((p) => {
        if (p.word == null) {
          // text between two words of the same clue is underlined with them
          const joins = q.clueSpans.some(([a, b]) => n - 1 >= a && n <= b);
          return `<span class="s4-gap${joins ? ' is-clue' : ''}" data-gap="${n - 1}">${esc(p.text)}</span>`;
        }
        n = p.word + 1;
        const cls = ['s4-word', inSpans(p.word, [q.targetSpan]) ? 'is-target' : '', inSpans(p.word, q.clueSpans) ? 'is-clue' : ''].filter(Boolean).join(' ');
        return `<span class="${cls}" data-word="${p.word}" role="button" aria-pressed="false" tabindex="${p.word === 0 ? 0 : -1}">${esc(p.text)}</span>`;
      })
      .join('');
  }

  function buildQuestion(s) {
    const q = QUESTIONS[s.questionIndex];
    main.innerHTML = `
      <section class="s4-q" aria-label="Sentence ${s.questionIndex + 1} of ${QUESTIONS.length}">
        <div class="guide" data-guide="pop"></div>
        <div class="s4-help">
          <p class="s4-prompt" id="s4-prompt">${esc(PROMPT)} <span>${esc(PROMPT_NOTE)}</span></p>
          <button class="s4-clear" type="button" data-act="clear" disabled>${esc(COPY.clear)}</button>
        </div>
        <div class="s4-line">
          <button class="s4-speak" type="button" data-act="speak" aria-label="${esc(COPY.hear)}">${ICON.speaker}</button>
          <div class="s4-sentence-wrap">
            <p class="sr-only" id="s4-text">${esc(q.sentence)}</p>
            <p class="s4-sentence" role="group" aria-labelledby="s4-text" aria-describedby="s4-prompt s4-keys">${sentenceHtml(q)}</p>
            <p class="sr-only" id="s4-keys">Arrow keys move between words. Space highlights a word.</p>
            <p class="s4-cluenote" hidden>The underlined words are the clues.</p>
          </div>
        </div>
        <div class="s4-pick">
          <p class="s4-ask" id="s4-ask">${esc(COPY.ask(q.target))}</p>
          <div class="s4-opts" role="group" aria-labelledby="s4-ask">${q.options
            .map((o) => `<button class="s4-opt" type="button" data-act="select" data-value="${o.id}"><span class="s4-opt__key" aria-hidden="true">${o.id}</span><span class="s4-opt__label">${esc(o.label)}</span><small class="s4-opt__tag"></small></button>`)
            .join('')}</div>
        </div>
        <div class="s4-foot">
          <p class="s4-fb" role="status" hidden></p>
          <button class="btn btn--primary btn--big s4-next" type="button" data-act="next" hidden>Continue</button>
        </div>
      </section>`;
    highlighter = createHighlighter(main.querySelector('.s4-sentence'), {
      getIds: () => current.highlightedTokenIds,
      onChange: onHighlight,
      enabled: () => isOpen(current),
    });
  }

  function patchQuestion(s, v) {
    const q = QUESTIONS[s.questionIndex];
    const sentence = main.querySelector('.s4-sentence');
    highlighter.paint(s.highlightedTokenIds);
    sentence.classList.toggle('show-clues', s.showExpectedClues);
    sentence.classList.toggle('is-glow', s.step === STEP.FIRST_WRONG);
    sentence.classList.toggle('is-locked', !isOpen(s));
    main.querySelector('.s4-cluenote').hidden = !s.showExpectedClues;
    main.querySelector('.s4-clear').disabled = !isOpen(s) || s.highlightedTokenIds.length === 0; // kept in the layout, so the sentence does not jump when it appears
    main.querySelector('.s4-help').classList.toggle('is-done', !isOpen(s));

    // speaker: one tap plays the sentence once; a tap while it plays stops it
    const speak = main.querySelector('.s4-speak');
    const on = v.playing === `q:${q.id}`;
    if (speak.dataset.on !== String(on)) {
      speak.dataset.on = String(on);
      speak.classList.toggle('is-playing', on);
      speak.innerHTML = on ? ICON.stop : ICON.speaker;
      speak.setAttribute('aria-label', on ? 'Stop' : COPY.hear);
    }
    speak.disabled = !v.hasSound;
    speak.title = v.hasSound ? '' : 'No sound for this sentence';

    // the three meanings
    const open = canChoose(s);
    main.querySelectorAll('.s4-opt').forEach((btn) => {
      const id = btn.dataset.value;
      const right = s.resolved === 'correct' && id === q.correctId;
      const shown = s.resolved === 'revealed' && id === q.correctId;
      const wrong = s.tried.includes(id);
      btn.classList.toggle('is-right', right);
      btn.classList.toggle('is-meaning', shown);
      btn.classList.toggle('is-wrong', wrong);
      btn.disabled = !open || wrong;
      btn.setAttribute('aria-pressed', String(right || shown));
      const tag = right ? `${ICON.check}Correct` : shown ? `${ICON.info}The meaning` : wrong ? `${ICON.retry}Not this one` : '';
      const el = btn.querySelector('.s4-opt__tag');
      if (el.innerHTML !== tag) el.innerHTML = tag;
    });

    // feedback: words and an icon, never colour alone
    const fb = main.querySelector('.s4-fb');
    let kind = '';
    let text = '';
    if (s.resolved === 'correct') [kind, text] = ['good', q.correctFeedback];
    else if (s.resolved === 'revealed') [kind, text] = ['info', revealedFeedback(q)];
    else if (s.attemptCount === 1) [kind, text] = ['hint', q.wrongFeedback];
    const html = text ? `${{ good: ICON.check, info: ICON.info, hint: ICON.look }[kind]}<span>${esc(text)}</span>` : '';
    if (fb.dataset.kind !== kind || fb.dataset.text !== text) {
      fb.dataset.kind = kind;
      fb.dataset.text = text;
      fb.innerHTML = html;
      fb.hidden = !text;
    }
    const next = main.querySelector('.s4-next');
    const done = s.step === STEP.RESOLVED;
    if (next.hidden === done) {
      next.hidden = !done;
      next.textContent = s.questionIndex === QUESTIONS.length - 1 ? 'Continue to the word library' : 'Continue';
      if (done) next.focus({ preventScroll: true });
    }
  }

  function buildLibrary(s) {
    const leave = s.entryOrigin === 'menu' ? 'Back to the path' : s.entryOrigin === 'complete' ? 'Back' : 'Finish';
    main.innerHTML = `
      <section class="s4-lib" aria-labelledby="s4-lib-title">
        <header class="s4-lib__head">
          <div class="guide" data-guide="badge"></div>
          <div class="s4-lib__words"><h2 class="s4-lib__title" id="s4-lib-title">${esc(COPY.libraryTitle)}</h2><p class="s4-lib__lead">${esc(COPY.libraryLead)}</p></div>
          <button class="btn btn--primary" type="button" data-act="leave-library">${esc(leave)}</button>
        </header>
        <ul class="s4-cards">${VOCAB.map(
          (w) => `<li class="s4-card">
            ${picture(w.imageSrc, w.alt, 's4-card__img')}
            <div class="s4-card__text"><b>${esc(w.word)}</b><span>${esc(w.example)}</span></div>
            <button class="s4-card__say" type="button" data-act="say" data-value="${w.id}" aria-label="Hear “${esc(w.word)}” and its sentence">${ICON.speaker}</button>
          </li>`,
        ).join('')}</ul>
      </section>`;
  }
  function patchLibrary(s, v) {
    main.querySelectorAll('.s4-card__say').forEach((btn) => {
      const w = VOCAB.find((x) => x.id === btn.dataset.value);
      const on = v.playing === `v:${w.id}`;
      if (btn.dataset.on !== String(on)) {
        btn.dataset.on = String(on);
        btn.classList.toggle('is-playing', on);
        btn.innerHTML = on ? ICON.stop : ICON.speaker;
        btn.setAttribute('aria-label', on ? `Stop “${w.word}”` : `Hear “${w.word}” and its sentence`);
      }
      btn.disabled = !v.vocabSound[w.id];
    });
  }

  function teachingCard(v) {
    const ex = TEACH.example;
    const on = v.playing === 'intro';
    return withGuide(card(
      `<h1 class="card__title s4-teach__title">${esc(TEACH.title)}</h1>
       <p class="lead s4-teach__say">${esc(TEACH.narration.text)}</p>
       <div class="s4-example${v.exampleShown && !on ? ' is-shown' : ''}">
         <p class="s4-example__line">${esc(ex.before)}<span class="s4-example__clue">${esc(ex.clue)}</span>${esc(ex.middle)}<b>${esc(ex.target)}</b>${esc(ex.after)}</p>
         <svg class="s4-example__arrow" viewBox="0 0 120 60" aria-hidden="true"><path d="M6 44C34 8 78 6 106 30" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" pathLength="1"/><path d="M92 20l16 11-19 6" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
         ${picture(TEACH.image, TEACH.alt, 's4-example__img')}
       </div>
       <p class="s4-teach__support">${esc(TEACH.support)}</p>
       <div class="actions actions--row">
         <button class="btn btn--ghost${on ? ' is-playing' : ''}" type="button" data-act="narrate" ${v.introSound ? '' : 'disabled'}>${on ? ICON.stop : ICON.speaker}${on ? 'Stop' : v.introSound ? 'Listen' : 'No sound'}</button>
         <button class="btn btn--primary btn--big" type="button" data-act="continue">Continue</button>
       </div>`,
      'card--wide s4-teach',
    ));
  }

  return {
    announce(text) {
      live.textContent = '';
      requestAnimationFrame(() => (live.textContent = text));
    },
    setStatus(text) {
      $('.tb-status').textContent = text;
    },

    /** Draws the screen for this session. v holds things that are not progress (what is sounding). */
    render(s, v) {
      current = s;
      frame.dataset.screen = s.screen;
      const key = `${s.screen}|${s.questionIndex}|${s.attemptId}|${s.entryOrigin}`;
      const fresh = key !== built;

      // five dots: done sentences and the one in hand; they say nothing about right or wrong
      dots.hidden = s.screen !== S.QUESTION && s.screen !== S.LAPSE;
      [...dots.children].forEach((li, i) => {
        const done = s.completedIds.includes(QUESTIONS[i].id);
        li.className = done ? 'is-done' : i === s.questionIndex ? 'is-current' : '';
      });
      dots.setAttribute('aria-label', `${s.completedIds.length} of ${QUESTIONS.length} sentences done`);

      if (fresh && highlighter) {
        highlighter.destroy();
        highlighter = null;
      }
      if (s.screen === S.QUESTION) {
        if (fresh) buildQuestion(s);
        patchQuestion(s, v);
        if (fresh) focusIn(main, '.s4-speak:not(:disabled), .s4-opt');
      } else if (s.screen === S.LIBRARY) {
        if (fresh) buildLibrary(s);
        patchLibrary(s, v);
        if (fresh) focusIn(main, '[data-act="leave-library"]');
      } else if (fresh) main.innerHTML = '';

      if (s.screen === S.TEACHING) {
        const had = sheet.contains(document.activeElement) && document.activeElement.dataset.act;
        sheet.hidden = false;
        sheet.innerHTML = teachingCard(v);
        focusIn(sheet, fresh || !had ? '[data-act="continue"]' : `[data-act="${had}"]:not(:disabled)`);
      } else if (s.screen === S.LAPSE) {
        if (fresh) {
          sheet.hidden = false;
          sheet.innerHTML = card(`<h2 class="card__title">${esc(COPY.lapseTitle)}</h2><p class="lead">${esc(COPY.lapse)}</p>
            <div class="actions"><button class="btn btn--primary btn--big" type="button" data-act="resume">Try again</button></div>`);
          focusIn(sheet, '.btn--primary');
        }
      } else if (s.screen === S.COMPLETE) {
        if (fresh) {
          sheet.hidden = false;
          sheet.innerHTML = card(`<h2 class="card__title">${esc(COPY.completeTitle)}</h2><p class="lead">${esc(COPY.complete)}</p>
            <div class="actions actions--row"><button class="btn btn--ghost" type="button" data-act="open-library">${ICON.book}${esc(COPY.libraryTitle)}</button><button class="btn btn--primary" type="button" data-act="exit">Continue</button></div>
            <div class="actions"><button class="btn btn--text" type="button" data-act="replay">Play again</button></div>`);
          focusIn(sheet, '[data-act="exit"]');
        }
      } else {
        sheet.hidden = true;
        sheet.innerHTML = '';
      }
      built = key;
    },
    destroy() {
      if (highlighter) highlighter.destroy();
      highlighter = null;
    },
  };
}

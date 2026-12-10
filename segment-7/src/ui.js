// Everything drawn on screen. The UI holds no progress of its own: it shows
// what it is told and reports taps through onAction(name, data).
//
// The screen layout (header with dots, Hint, Pause, Listen and the timer; the
// instruction panel; the feedback bar) is the shared lesson kit,
// shared/lesson/lesson.js. This file fills the kit's body with the stage's own
// content: the 16:9 scene with its dock and sheets, and, for the two
// questions, a picture card on the left and an answers card on the right.

import { TITLE, COPY, CHECKS, STOPS, STOP_ORDER, LINES } from './content.js';
import { findAsset, IMAGE_EXT } from './assets.js';
import { createLesson } from '../../shared/lesson/lesson.js';

const svg = (body) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const S = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  mic: svg(`<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path ${S} d="M5.800 11.500a6.200 6.200 0 0 0 12.400 0M12 17.800V21M8.800 21h6.400"/>`),
  micOff: svg(`<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" opacity=".5"/><path ${S} d="M5.800 11.500a6.200 6.200 0 0 0 12.400 0M12 17.800V21M8.800 21h6.400M4 4l16 16"/>`),
  check: svg(`<path ${S} stroke-width="3" d="M5 12.500l4.500 4.500L19 7.500"/>`),
  retry: svg(`<path ${S} d="M19 12a7 7 0 1 1-2.600-5.400"/><path fill="currentColor" d="M20.500 3.200v6h-6z"/>`),
  dash: svg(`<path ${S} d="M7 12h10"/>`),
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const RING = 2 * Math.PI * 46;

/** A supplied scene picture, or a plain labelled box when it is missing (never broken art). */
function picture(still, alt) {
  const url = findAsset(`assets/scenes/${still}`, IMAGE_EXT);
  return url
    ? `<img class="s1-pic__img" src="${esc(url)}" alt="${esc(alt)}" draggable="false">`
    : `<span class="s1-pic__img s1-noart" role="img" aria-label="${esc(alt)}">Picture to come</span>`;
}

export function createUI(app, { onAction, backUrl, timeLimit = 0, lessonHooks = {} }) {
  const lesson = createLesson(app, { title: TITLE, backUrl, steps: 5, timeLimit, ...lessonHooks });
  lesson.body.innerHTML = `
    <div class="frame" data-phase="INTRO">
      <div class="stage">
        <div class="scene" aria-hidden="true"></div>
        <div class="bubble" hidden aria-hidden="true"></div>
      </div>
      <p class="subs" hidden></p>
      <div class="dock" hidden></div>
      <div class="sheet" hidden></div>
    </div>
    <section class="s1-check lk-cols" hidden></section>
    <p class="sr-only" role="status" aria-live="polite"></p>`;
  const $ = (sel) => lesson.body.querySelector(sel);
  const frame = $('.frame');
  const stage = $('.stage');
  const scene = $('.scene');
  const dock = $('.dock');
  const sheet = $('.sheet');
  const bubble = $('.bubble');
  const subs = $('.subs');
  const live = $('.sr-only');
  const checkEl = $('.s1-check');

  // The scene is authored at 1920 x 1080 and scaled to the stage.
  const fit = () => scene.style.setProperty('--k', stage.clientWidth / 1920);
  const resize = new ResizeObserver(fit);
  resize.observe(stage);
  fit();

  lesson.body.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
    onAction(btn.dataset.act, btn.dataset.value);
  });
  // Arrow keys move between the answer choices, as in a radio group.
  lesson.body.addEventListener('keydown', (e) => {
    const opt = e.target.closest('.opt');
    if (!opt || !['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const all = [...checkEl.querySelectorAll('.opt')];
    const open = all.filter((o) => o === opt || o.getAttribute('aria-disabled') !== 'true');
    const i = open.indexOf(opt);
    const next = open[(i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) + open.length) % open.length];
    if (next) next.focus();
    e.preventDefault();
  });

  let sheetKey = '';
  function openSheet(key, html, { focus = '.btn--primary', dim = true } = {}) {
    const hadFocus = sheet.contains(document.activeElement);
    sheet.hidden = false;
    sheet.classList.toggle('sheet--clear', !dim);
    sheet.innerHTML = html;
    // Re-drawing a sheet must not drop keyboard focus.
    if (key !== sheetKey || hadFocus) {
      sheetKey = key;
      const target = focus && sheet.querySelector(focus);
      if (target) target.focus({ preventScroll: true });
    }
  }
  function closeSheet() {
    sheetKey = '';
    sheet.hidden = true;
    sheet.innerHTML = '';
  }

  const card = (inner, cls = '') => `<div class="card ${cls}" role="group">${inner}</div>`;

  // ---------- the two questions: picture card left, answers card right ----------
  let checkKey = '';
  function buildCheck(key) {
    const def = CHECKS[key];
    checkKey = key;
    checkEl.setAttribute('aria-label', def.question);
    checkEl.innerHTML = `
      <div class="lk-card s1-visual">
        <div class="s1-pic">${picture(def.picture.still, def.picture.alt)}<p class="s1-caption" hidden></p></div>
      </div>
      <div class="lk-card s1-pick">
        <p class="s1-ask" id="s1-ask">${esc(COPY.choose)}</p>
        <div class="opts" role="radiogroup" aria-label="${esc(def.question)}">${def.options
          .map((o) => `<button class="opt" type="button" role="radio" aria-checked="false" data-act="answer" data-value="${o.id}"><span class="opt__letter" aria-hidden="true">${o.id}</span><span class="opt__text">${esc(o.text)}</span><span class="opt__tag"></span></button>`)
          .join('')}</div>
      </div>`;
  }

  return {
    lesson,
    sceneRoot: scene,
    setPhase(phase) {
      frame.dataset.phase = phase;
    },
    announce(text) {
      live.textContent = '';
      requestAnimationFrame(() => (live.textContent = text));
    },
    /** While the story runs, the instruction panel keeps its place even when it is empty, so the scene never changes size at a stop. */
    keepInstruction(on) {
      lesson.els.instr.classList.toggle('s1-keep', !!on);
    },

    // ---------- subtitles ----------
    subtitle(line) {
      subs.hidden = !line;
      subs.innerHTML = line ? `<b>${esc(line.label)}</b> ${esc(line.text)}` : '';
    },

    // ---------- a learner stop (what to say is in the instruction panel) ----------
    showStop({ hints }) {
      bubble.hidden = false;
      subs.hidden = true;
      dock.hidden = false;
      dock.innerHTML = `
        <div class="mic-row">
          <button class="btn btn--ghost" type="button" data-act="skip">Skip</button>
          <div class="mic" data-state="idle">
            <svg class="mic__ring" viewBox="0 0 100 100" aria-hidden="true">
              <circle class="mic__track" cx="50" cy="50" r="46"/>
              <circle class="mic__main" cx="50" cy="50" r="46" stroke-dasharray="${RING}" stroke-dashoffset="${RING}"/>
              <circle class="mic__extra" cx="50" cy="50" r="46" stroke-dasharray="${RING}" stroke-dashoffset="${RING}"/>
            </svg>
            <button class="mic__btn" type="button" data-act="mic" aria-label="Start recording">${ICON.mic}</button>
          </div>
          <button class="btn btn--primary" type="button" data-act="done">Done</button>
        </div>
        <p class="mic-status"><i class="mic-dot" aria-hidden="true"></i><span></span></p>
        ${
          hints && hints.length
            ? `<div class="hints"><span class="hints__label">You can say</span>${hints.map((h) => `<p>${esc(h)}</p>`).join('')}</div>`
            : ''
        }`;
    },
    /** mode: 'rec' recording, 'idle' mic offered, 'off' no microphone, 'starting', 'saving'. */
    setStopMode(mode, statusText) {
      const mic = dock.querySelector('.mic');
      if (!mic) return;
      mic.dataset.state = mode;
      const micBtn = dock.querySelector('.mic__btn');
      const done = dock.querySelector('[data-act="done"]');
      const skip = dock.querySelector('[data-act="skip"]');
      micBtn.innerHTML = mode === 'off' ? ICON.micOff : ICON.mic;
      micBtn.disabled = mode !== 'idle';
      micBtn.setAttribute('aria-label', mode === 'rec' ? 'Recording' : mode === 'off' ? 'Microphone not available' : 'Start recording');
      const busy = mode === 'saving' || mode === 'starting';
      done.disabled = busy;
      skip.disabled = busy;
      skip.hidden = mode !== 'rec';
      dock.querySelector('.mic-status span').textContent = statusText;
      dock.querySelector('.mic-status').dataset.state = mode;
      if (mode === 'rec' || mode === 'off' || mode === 'idle') done.focus({ preventScroll: true });
    },
    /** main and extra are 0..1: the five-second ring, then the three extra seconds. */
    setRing(main, extra, statusText) {
      const a = dock.querySelector('.mic__main');
      if (!a) return;
      a.style.strokeDashoffset = RING * (1 - main);
      dock.querySelector('.mic__extra').style.strokeDashoffset = RING * (1 - extra);
      const span = dock.querySelector('.mic-status span');
      if (span.textContent !== statusText) span.textContent = statusText;
    },
    hideStop() {
      bubble.hidden = true;
      dock.hidden = true;
      dock.innerHTML = '';
    },
    /** Puts the empty speech bubble beside Ananya's head (fractions of the stage). */
    placeBubble({ x, y, zoom }) {
      const ax = Math.max(0.24, x - 0.047 * zoom);
      const ay = Math.max(0.36, y - 0.075 * zoom);
      bubble.style.left = `${(ax * 100).toFixed(2)}%`;
      bubble.style.top = `${(ay * 100).toFixed(2)}%`;
    },

    // ---------- sheets over the scene ----------
    closeSheet,
    intro({ micPossible }) {
      openSheet(
        'intro',
        card(
          `<h2 class="title">${esc(TITLE)}</h2>
           <p class="lead">${esc(COPY.introLine)}</p>
           ${micPossible ? `<p class="note">${ICON.mic}<span>${esc(COPY.privacy)}</span></p>` : `<p class="note">${ICON.micOff}<span>This browser cannot record here. ${esc(COPY.noMic)}</span></p>`}
           <div class="actions">
             <button class="btn btn--primary btn--big" type="button" data-act="${micPossible ? 'start' : 'start-nomic'}">${esc(COPY.start)}</button>
             ${micPossible ? `<button class="btn btn--text" type="button" data-act="start-nomic">${esc(COPY.startNoMic)}</button>` : ''}
           </div>`,
          'card--intro',
        ),
        { dim: false },
      );
    },
    busy(text) {
      sheet.querySelectorAll('button').forEach((b) => (b.disabled = true));
      const lead = sheet.querySelector('.actions');
      if (lead) lead.insertAdjacentHTML('beforebegin', `<p class="note note--busy">${esc(text)}</p>`);
    },
    /** "Now you are Ananya": shown while the story starts again by itself. */
    guidedEnd() {
      openSheet('guidedEnd', card(`<h2 class="card__title">${esc(COPY.guidedEndTitle)}</h2><p class="lead">${esc(COPY.guidedEndBody)}</p>`, 'card--note'), { focus: null });
    },
    /** "Listen to your run": plays by itself; the marker of what is sounding lights up. */
    review({ recorded, playing, activeStop, activeType, sub }) {
      const markers = STOP_ORDER.map((stop) => {
        const has = recorded.includes(stop);
        const on = playing && activeStop === stop && activeType === 'you';
        return `<li class="marker${on ? ' is-on' : ''}${has ? '' : ' is-empty'}">${has ? ICON.mic : ICON.dash}<span>${esc(STOPS[stop].marker)}</span><small>${has ? 'recorded' : 'not recorded'}</small></li>`;
      }).join('');
      openSheet(
        'review',
        card(
          `<h2 class="card__title">${esc(COPY.reviewTitle)}</h2>
           <p class="lead">${esc(COPY.reviewBody)}</p>
           <ol class="markers">${markers}</ol>
           <p class="review-sub" aria-live="off">${sub ? `<b>${esc(sub.label)}</b> ${esc(sub.text)}` : '&nbsp;'}</p>`,
          'card--wide',
        ),
        { focus: null },
      );
    },

    // ---------- the questions ----------
    /** Builds the question once, then only patches it, so keyboard focus stays where it is. */
    check(key, state) {
      const def = CHECKS[key];
      const fresh = key !== checkKey;
      if (fresh) buildCheck(key);
      frame.hidden = true;
      checkEl.hidden = false;
      const resolved = state.status === 'correct' || state.status === 'revealed';
      checkEl.querySelectorAll('.opt').forEach((btn) => {
        const id = btn.dataset.value;
        const isRight = id === def.correct && state.status === 'correct';
        const isAnswer = id === def.correct && state.status === 'revealed';
        const isWrong = state.tried.includes(id) && id !== def.correct;
        btn.classList.toggle('is-right', isRight);
        btn.classList.toggle('is-answer', isAnswer);
        btn.classList.toggle('is-wrong', isWrong);
        btn.setAttribute('aria-checked', String(isRight || isAnswer));
        btn.setAttribute('aria-disabled', String(resolved || isWrong));
        const tag = isRight ? `${ICON.check}Correct` : isAnswer ? `${ICON.check}Answer` : isWrong ? `${ICON.retry}Not quite` : '';
        const el = btn.querySelector('.opt__tag');
        if (el.innerHTML !== tag) el.innerHTML = tag;
      });
      if (fresh) checkEl.querySelector('.opt').focus({ preventScroll: true });
      else if (!checkEl.contains(document.activeElement) || document.activeElement.getAttribute('aria-disabled') === 'true') {
        // after a wrong answer the focus moves to a choice that is still open; once answered it stays put
        if (!resolved) checkEl.querySelector('.opt:not([aria-disabled="true"])')?.focus({ preventScroll: true });
      }
    },
    /** Hint: the picture of the moment that answers the question, with the line said there and its key words marked. */
    checkHint(key) {
      const h = CHECKS[key].hint;
      const pic = checkEl.querySelector('.s1-pic');
      if (!pic) return;
      const line = LINES[h.line].text;
      const at = line.indexOf(h.mark);
      const said = at < 0 ? esc(line) : `${esc(line.slice(0, at))}<mark>${esc(h.mark)}</mark>${esc(line.slice(at + h.mark.length))}`;
      pic.querySelector('.s1-pic__img').outerHTML = picture(h.still, h.alt);
      const cap = pic.querySelector('.s1-caption');
      cap.innerHTML = `<b>${esc(h.who)}</b> ${said}`;
      cap.hidden = false;
      pic.classList.remove('is-hint');
      void pic.offsetWidth; // restart the glow
      pic.classList.add('is-hint');
    },
    hideCheck() {
      checkKey = '';
      checkEl.hidden = true;
      checkEl.innerHTML = '';
      frame.hidden = false;
    },

    complete({ hasNext, ended }) {
      openSheet(
        'complete' + (ended ? '-ended' : ''),
        card(
          `<h2 class="card__title">${esc(COPY.completeTitle)}</h2><p class="lead">${esc(COPY.completeBody)}</p>
           ${ended ? '<p class="note">That is the end of this part.</p>' : ''}
           <div class="actions actions--row">
             <button class="btn btn--ghost" type="button" data-act="replay">${ICON.retry}Replay</button>
             ${ended && !hasNext ? '' : '<button class="btn btn--primary" type="button" data-act="next">Continue</button>'}
           </div>`,
        ),
        { dim: false, focus: '.btn--primary, .btn--ghost' },
      );
    },
    destroy() {
      resize.disconnect();
    },
  };
}

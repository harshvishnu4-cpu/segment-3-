// Everything drawn on top of the scene. The UI holds no progress of its own:
// it shows what it is told and reports taps through onAction(name, data).

import { TITLE, COPY, CHECKS, STOPS, STOP_ORDER } from './content.js';

const svg = (body) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const S = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  mic: svg(`<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path ${S} d="M5.800 11.500a6.200 6.200 0 0 0 12.400 0M12 17.800V21M8.800 21h6.400"/>`),
  micOff: svg(`<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" opacity=".5"/><path ${S} d="M5.800 11.500a6.200 6.200 0 0 0 12.400 0M12 17.800V21M8.800 21h6.400M4 4l16 16"/>`),
  sound: svg(`<path fill="currentColor" d="M4 9.500h3.200L12 5.600v12.800l-4.800-3.900H4z"/><path ${S} d="M15.500 9.200a4 4 0 0 1 0 5.600M18.200 6.600a7.600 7.600 0 0 1 0 10.800"/>`),
  soundOff: svg(`<path fill="currentColor" d="M4 9.500h3.200L12 5.600v12.800l-4.800-3.900H4z"/><path ${S} d="M16 9.500l5 5M21 9.500l-5 5"/>`),
  play: svg(`<path fill="currentColor" d="M8 5.200v13.600a1 1 0 0 0 1.500.9l11-6.800a1 1 0 0 0 0-1.800l-11-6.800A1 1 0 0 0 8 5.200z"/>`),
  stop: svg(`<rect x="6.500" y="6.500" width="11" height="11" rx="2.500" fill="currentColor"/>`),
  check: svg(`<path ${S} stroke-width="3" d="M5 12.500l4.500 4.500L19 7.500"/>`),
  retry: svg(`<path ${S} d="M19 12a7 7 0 1 1-2.600-5.400"/><path fill="currentColor" d="M20.500 3.200v6h-6z"/>`),
  dash: svg(`<path ${S} d="M7 12h10"/>`),
  chat: svg(`<path fill="currentColor" d="M5 4h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-6.200L8 20.800V17H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/>`),
  question: svg(`<path ${S} stroke-width="3" d="M8 9a4 4 0 1 1 6.200 3.300c-1.300.900-2.200 1.600-2.200 3.200"/><circle cx="12" cy="20" r="1.800" fill="currentColor"/>`),
  back: svg(`<path ${S} stroke-width="2.800" d="M14.500 5.500L8 12l6.500 6.500"/>`),
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const RING = 2 * Math.PI * 46;
// Where Back goes: this segment's learning path, unless the host page says otherwise.
const BACK_URL = esc(window.lessonConfig?.backUrl || './path.html');

export function createUI(app, { onAction }) {
  // The same shell as Segment 3: black frame, top bar, light rounded panel.
  app.innerHTML = `
    <header class="topbar">
      <div class="topbar__side"><a class="tb-back" href="${BACK_URL}" aria-label="Back to the learning path">${ICON.back}<span>Back</span></a></div>
      <div class="tb-place">${ICON.chat}<span>${esc(TITLE)}</span></div>
      <div class="topbar__side topbar__side--end"><span class="tb-status"></span></div>
    </header>
    <div class="panel"><div class="panel__body">
    <div class="frame" data-phase="INTRO">
      <div class="stage">
        <div class="scene" aria-hidden="true"></div>
        <div class="hud">
          <button class="hud-btn" type="button" data-act="mute" aria-pressed="false" aria-label="Sound on. Turn sound off">${ICON.sound}</button>
        </div>
        <p class="timewarn" hidden></p>
        <p class="prompt" hidden></p>
        <div class="bubble" hidden aria-hidden="true"></div>
        <p class="subs" hidden></p>
      </div>
      <div class="dock" hidden></div>
      <div class="sheet" hidden></div>
      <p class="sr-only" role="status" aria-live="polite"></p>
    </div>
    </div></div>`;
  const $ = (sel) => app.querySelector(sel);
  const frame = $('.frame');
  const stage = $('.stage');
  const scene = $('.scene');
  const dock = $('.dock');
  const sheet = $('.sheet');
  const prompt = $('.prompt');
  const bubble = $('.bubble');
  const subs = $('.subs');
  const live = $('.sr-only');
  const muteBtn = $('[data-act="mute"]');
  const timewarn = $('.timewarn');

  // The scene is authored at 1920 x 1080 and scaled to the stage.
  const fit = () => scene.style.setProperty('--k', stage.clientWidth / 1920);
  new ResizeObserver(fit).observe(stage);
  fit();

  app.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
    onAction(btn.dataset.act, btn.dataset.value);
  });
  // Arrow keys move between the answer choices, as in a radio group.
  app.addEventListener('keydown', (e) => {
    const opt = e.target.closest('.opt');
    if (!opt || !['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const all = [...sheet.querySelectorAll('.opt:not(:disabled)')];
    const i = all.indexOf(opt);
    const next = all[(i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length];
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

  return {
    sceneRoot: scene,
    setPhase(phase) {
      frame.dataset.phase = phase;
    },
    /** The short word in the top bar that says where the learner is. */
    setStatus(text) {
      app.querySelector('.tb-status').textContent = text;
    },
    announce(text) {
      live.textContent = '';
      requestAnimationFrame(() => (live.textContent = text));
    },
    setMuted(on) {
      muteBtn.innerHTML = on ? ICON.soundOff : ICON.sound;
      muteBtn.setAttribute('aria-pressed', String(on));
      muteBtn.setAttribute('aria-label', on ? 'Sound off. Turn sound on' : 'Sound on. Turn sound off');
    },
    timeWarn(text) {
      timewarn.hidden = !text;
      timewarn.textContent = text || '';
    },

    // ---------- subtitles ----------
    subtitle(line) {
      subs.hidden = !line;
      subs.innerHTML = line ? `<b>${esc(line.label)}</b> ${esc(line.text)}` : '';
    },

    // ---------- a learner stop ----------
    /** mode: 'rec' recording, 'idle' mic offered, 'off' no microphone. */
    showStop({ promptText, hints }) {
      prompt.textContent = promptText;
      prompt.hidden = false;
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
      done.textContent = mode === 'rec' ? 'Done' : 'Continue';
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
      prompt.hidden = true;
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

    // ---------- sheets ----------
    closeSheet,
    intro({ micPossible }) {
      openSheet(
        'intro',
        card(
          `<h1 class="title">${esc(TITLE)}</h1>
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
    guidedEnd() {
      openSheet(
        'guidedEnd',
        card(`<h2 class="card__title">${esc(COPY.guidedEndTitle)}</h2><p class="lead">${esc(COPY.guidedEndBody)}</p>
          <div class="actions"><button class="btn btn--primary btn--big" type="button" data-act="continue">${esc(COPY.start)}</button></div>`),
      );
    },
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
           <p class="review-sub" aria-live="off">${sub ? `<b>${esc(sub.label)}</b> ${esc(sub.text)}` : '&nbsp;'}</p>
           <div class="actions actions--row">
             <button class="btn btn--ghost" type="button" data-act="${playing ? 'review-stop' : 'review-play'}">${playing ? ICON.stop + 'Stop' : ICON.play + 'Play'}</button>
             <button class="btn btn--primary" type="button" data-act="continue">Continue</button>
           </div>`,
          'card--wide',
        ),
        { focus: '[data-act^="review-"]' },
      );
    },
    check(key, state) {
      const def = CHECKS[key];
      const resolved = state.status === 'correct' || state.status === 'revealed';
      const options = def.options
        .map((o) => {
          const tried = state.tried.includes(o.id);
          const isRight = o.id === def.correct && state.status === 'correct';
          const isAnswer = o.id === def.correct && state.status === 'revealed';
          const isWrong = tried && o.id !== def.correct;
          const cls = isRight ? ' is-right' : isAnswer ? ' is-answer' : isWrong ? ' is-wrong' : '';
          const tag = isRight ? `${ICON.check}Correct` : isAnswer ? `${ICON.check}Answer` : isWrong ? 'Not quite' : '';
          return `<button class="opt${cls}" type="button" role="radio" aria-checked="${isRight || isAnswer}" data-act="answer" data-value="${o.id}" ${resolved || isWrong ? 'disabled' : ''}>
              <span class="opt__letter">${o.id}</span><span class="opt__text">${esc(o.text)}</span>${tag ? `<span class="opt__tag">${tag}</span>` : ''}</button>`;
        })
        .join('');
      let feedback = '';
      if (state.status === 'correct') feedback = `<p class="feedback feedback--good">${ICON.check}<span>${esc(def.right)}</span></p>`;
      else if (state.status === 'hint') feedback = `<p class="feedback feedback--fix">${ICON.retry}<span>${esc(def.wrong[state.lastWrong])} Try again.</span></p>`;
      else if (state.status === 'revealed') {
        const answer = def.options.find((o) => o.id === def.correct);
        feedback = `<p class="feedback feedback--fix">${ICON.check}<span>The answer is ${answer.id}: ${esc(answer.text)} ${esc(def.reason)}</span></p>`;
      }
      const qId = `q-${key}`;
      sheet.hidden = false;
      sheet.classList.remove('sheet--clear');
      const firstTime = sheetKey !== key;
      sheetKey = key;
      sheet.innerHTML = card(
        `<div class="qhead"><span class="qhead__icon">${ICON.question}</span><span class="qhead__label">Check</span><span class="qhead__count">${key === 'check1' ? 1 : 2} of 2</span></div>
         <h2 class="question" id="${qId}">${esc(def.question)}</h2>
         <div class="opts" role="radiogroup" aria-labelledby="${qId}">${options}</div>
         <div class="feedback-slot">${feedback}</div>
         <div class="actions"><button class="btn btn--primary" type="button" data-act="continue" ${resolved ? '' : 'disabled'}>Continue</button></div>`,
        'card--wide card--check',
      );
      const focusEl = resolved ? sheet.querySelector('[data-act="continue"]') : sheet.querySelector(firstTime ? '.opt' : '.opt:not(:disabled)');
      if (focusEl) focusEl.focus({ preventScroll: true });
      return feedback ? sheet.querySelector('.feedback span').textContent : '';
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
    timeout() {
      openSheet(
        'timeout',
        card(`<h2 class="card__title">${esc(COPY.timeoutTitle)}</h2><p class="lead">${esc(COPY.timeoutBody)}</p>
          <div class="actions"><button class="btn btn--primary btn--big" type="button" data-act="replay">Start again</button></div>`),
      );
    },
    /** Shown over anything else when the page was hidden. */
    paused(on) {
      let el = frame.querySelector('.pause');
      if (!on) {
        if (el) el.remove();
        return;
      }
      if (el) return;
      el = document.createElement('div');
      el.className = 'pause';
      el.innerHTML = card(`<h2 class="card__title">${esc(COPY.pausedTitle)}</h2>
        <div class="actions"><button class="btn btn--primary btn--big" type="button" data-act="resume">Continue</button></div>`);
      frame.appendChild(el);
      el.querySelector('button').focus({ preventScroll: true });
    },
  };
}

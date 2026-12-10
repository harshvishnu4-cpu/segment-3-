// Everything on screen. It keeps no progress of its own: main.js hands it the
// session and it reports taps through onAction(name, value). The screen layout
// (header with dots, Hint, Pause, Listen and timer; instruction panel; feedback
// bar) is the shared lesson kit, shared/lesson/lesson.js.
//
// The title, the teaching card and the end card are a card over a picture.
// Every call screen is two white cards: the call on the left (the place, the
// portrait and name, the captions) and what happens now on the right (the
// waveform, the microphone, the two players, the self-check). The left card
// stays mounted for the whole call; only the right one changes. Things that
// change many times a second (waveform, ring) are set directly, without redrawing.

import { TITLE, CALLS, NARRATION, STEPS, PLACE_WORDS, TEACH_TITLE, WORDS_LEAD, CHECKS, REVIEW_STEPS, COPY } from './calls.js';
import { P, isGap, isSpeaking, isReview, inCall, gapIndex, turnIndex, retryOffered } from './state-machine.js';
import { withGuide } from '../../src/guide.js';
import { createLesson } from '../../../shared/lesson/lesson.js';

const svg = (body, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const S = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  mic: svg(`<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path ${S} d="M5.8 11.5a6.2 6.2 0 0 0 12.4 0M12 17.8V21M8.8 21h6.4"/>`),
  cc: svg(`<rect x="3" y="5" width="18" height="14" rx="3" ${S}/><path ${S} d="M7 10.5h6M7 14h10"/>`),
  play: svg('<path fill="currentColor" d="M8 5.2v13.600a1 1 0 0 0 1.500.900l11-6.800a1 1 0 0 0 0-1.800l-11-6.800A1 1 0 0 0 8 5.200z"/>'),
  pause: svg('<rect x="6" y="5" width="4.500" height="14" rx="1.500" fill="currentColor"/><rect x="13.500" y="5" width="4.500" height="14" rx="1.500" fill="currentColor"/>'),
  stop: svg('<rect x="6.500" y="6.500" width="11" height="11" rx="2.500" fill="currentColor"/>'),
  check: svg(`<path ${S} stroke-width="3" d="M5 12.5l4.500 4.500L19 7.500"/>`),
  retry: svg(`<path ${S} d="M19 12a7 7 0 1 1-2.600-5.400"/><path fill="currentColor" d="M20.500 3.200v6h-6z"/>`),
  again: svg(`<path ${S} d="M19 12a7 7 0 1 1-2.600-5.400"/><path fill="currentColor" d="M20.500 3.200v6h-6z"/>`),
  ear: svg(`<path ${S} d="M7 9.500a5.200 5.200 0 0 1 10.400 0c0 3.200-3.200 4-3.200 7.200a3.200 3.200 0 0 1-6 1.500"/><path ${S} d="M10.300 10a2 2 0 0 1 3.900.400c0 1.300-1.200 1.700-1.700 2.800"/>`),
  phone: svg('<path fill="currentColor" d="M6.600 3h2.700a1 1 0 0 1 1 .800l.700 3.400a1 1 0 0 1-.500 1.100L8.700 9.400a12 12 0 0 0 5.900 5.900l1.100-1.800a1 1 0 0 1 1.100-.500l3.400.700a1 1 0 0 1 .800 1v2.700a2 2 0 0 1-2.200 2C10.600 18.800 5.200 13.400 4.600 5.200a2 2 0 0 1 2-2.200z"/>'),
  next: svg(`<path ${S} stroke-width="2.800" d="M5 12h13M13 6.500L18.500 12 13 17.500"/>`),
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const RING = 2 * Math.PI * 44;
const GRACE = 2 * Math.PI * 49;
const BARS = 29;
const busyBars = '<span class="s3-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
// who speaks in each of the five turns of a call, live and played back
const TURNS = { live: ['them', 'you', 'them', 'you', 'them'], own: ['them', 'you', 'them', 'you', 'them'], model: ['them', 'model', 'them', 'model', 'them'] };

/** The instruction panel: only on the screens where the learner does something; none while the call plays. */
export function instructionFor(s) {
  if (s.phase === P.PERMISSION) return COPY.askingMic;
  if (isGap(s)) return CALLS[s.callIndex].prompts[gapIndex(s)];
  if (s.phase === P.REVIEW_OWN) return REVIEW_STEPS[0];
  if (s.phase === P.REVIEW_MODEL) return REVIEW_STEPS[1];
  if (s.phase === P.SELF_CHECK) return COPY.checkAsk;
  return null;
}
/** Hint: in a turn that was missed on the try before this one (see missedGaps in the state machine). */
export const hintOffered = (s) => isGap(s) && !!s.hintGaps[gapIndex(s)];
/** Listen plays the current line again: the narration, the speaker's line, or the review player. */
export const listenOffered = (s) => (s.phase === P.INTRO && s.intro === 'playing') || isSpeaking(s) || isReview(s);

export function createUI(app, { onAction, backUrl, assetUrl, timeLimit = 0, lessonHooks = {} }) {
  const lesson = createLesson(app, { title: TITLE, backUrl, steps: CALLS.length, timeLimit, ...lessonHooks });
  lesson.body.innerHTML = `
    <div class="frame s3" data-phase="INTRO" data-layout="picture">
      <div class="s3-backdrop" aria-hidden="true"><img alt="" draggable="false"><img alt="" draggable="false"></div>
      <section class="s3-call lk-cols" hidden aria-label="Call">
        <div class="lk-card s3-visual">
          <div class="s3-place" aria-hidden="true"><img alt="" draggable="false"></div>
          <button class="s3-cc" type="button" data-act="cc" aria-pressed="false" aria-label="Show what is said as text">${ICON.cc}</button>
          <div class="s3-who">
            <div class="s3-portrait"><img alt="" draggable="false"></div>
            <div class="s3-id"><h2 class="s3-name"></h2><p class="s3-role"></p></div>
          </div>
          <div class="s3-extra"></div>
          <p class="s3-caption" hidden></p>
        </div>
        <div class="lk-card s3-side"></div>
      </section>
      <div class="sheet" hidden></div>
      <p class="sr-only" role="status" aria-live="polite"></p>
    </div>`;
  const $ = (sel) => app.querySelector(sel);
  const frame = $('.s3.frame');
  const sheet = $('.s3 .sheet');
  const callEl = $('.s3-call');
  const side = $('.s3-side');
  const extra = $('.s3-extra');
  const captionEl = $('.s3-caption');
  const live = $('.s3 .sr-only');
  const backdrops = [...app.querySelectorAll('.s3-backdrop img')];
  let backdropTop = 0;
  let backdropKey = '';

  app.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled) return;
    onAction(btn.dataset.act, btn.dataset.value);
  });

  let structure = ''; // what is built: changes only when the screen itself changes
  let shownCall = '';
  let wave = null; // { el, bars, history }
  const focusIn = (root, sel) => {
    const el = root.querySelector(sel);
    if (el) el.focus({ preventScroll: true });
  };
  const card = (inner, cls = '') => `<div class="card ${cls}" role="group">${inner}</div>`;

  const lanes = (kind, at = -1) =>
    `<ol class="s3-turns" data-kind="${kind}" aria-hidden="true">${TURNS[kind].map((who, i) => `<li class="s3-turn s3-turn--${who}${i === at ? ' is-now' : i < at ? ' is-done' : ''}"></li>`).join('')}</ol>`;
  /** The five turns of the call as two lanes (the other person above, you below), with the one under way marked. */
  const plan = (call, at) => `<div class="s3-plan" aria-hidden="true">${lanes('live', at)}
      <p class="s3-legend"><span><i class="s3-key s3-key--them"></i>${esc(call.role)}</span><span><i class="s3-key s3-key--you"></i>You</span></p></div>`;
  const ring = `
    <div class="s3-mic" data-state="wait">
      <svg class="s3-ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle class="s3-ring__track" cx="50" cy="50" r="44"/>
        <circle class="s3-ring__main" cx="50" cy="50" r="44" stroke-dasharray="${RING}" stroke-dashoffset="${RING}"/>
        <circle class="s3-ring__grace" cx="50" cy="50" r="49" stroke-dasharray="${GRACE}" stroke-dashoffset="${GRACE}"/>
      </svg>
      <span class="s3-mic__disc" aria-hidden="true">${ICON.mic}</span>
    </div>`;
  const player = (kind, s) => {
    const mineNow = (kind === 'own') === (s.phase === P.REVIEW_OWN);
    const heard = kind === 'own' && s.phase === P.REVIEW_MODEL;
    const title = kind === 'own' ? COPY.ownTitle : COPY.modelTitle;
    return `<div class="s3-player${mineNow ? ' is-step' : ''}${heard ? ' is-heard' : ''}" data-kind="${kind}">
        <button class="s3-play" type="button" data-act="play-${kind}" aria-label="${esc(title)}: play" ${mineNow ? '' : 'disabled'}>${heard ? ICON.check : ICON.play}</button>
        <div class="s3-player__body"><p class="s3-player__title">${esc(title)}</p>${lanes(kind, heard ? TURNS.own.length : -1)}</div>
      </div>`;
  };

  /** The right-hand card: what happens now. Built once per screen. */
  function sideFor(s) {
    const call = CALLS[s.callIndex];
    if (s.phase === P.SETUP) {
      const note = s.micStatus === 'unknown' ? COPY.privacy : s.micStatus === 'granted' ? COPY.micReady : COPY.micNone;
      return `<div class="s3-pane s3-setup">
          <span class="s3-badge">${ICON.phone}</span>
          <p class="s3-pane__title">${esc(COPY.starting)}</p>
          <p class="s3-note">${esc(note)}</p>
          ${plan(call, -1)}
        </div>`;
    }
    if (s.phase === P.PERMISSION) {
      return `<div class="s3-pane s3-setup">
          <span class="s3-badge">${ICON.mic}</span>
          <p class="s3-pane__title s3-busy">${busyBars}${esc(COPY.waitingMic)}</p>
          <button class="btn btn--ghost" type="button" data-act="no-mic">${esc(COPY.noMicButton)}</button>
        </div>`;
    }
    if (isSpeaking(s)) {
      return `<div class="s3-pane s3-speak">
          <p class="s3-pane__label">${esc(call.role)} is speaking</p>
          <div class="s3-wave" aria-hidden="true">${'<i></i>'.repeat(BARS)}</div>
          ${plan(call, turnIndex(s))}
        </div>`;
    }
    if (isGap(s)) {
      return `<div class="s3-pane s3-gap">
          <p class="s3-pane__label">${esc(COPY.yourTurn)}</p>
          <div class="s3-gap__row">${ring}
            <div class="s3-gap__ctl">
              <p class="mic-status s3-micline" data-state="wait"><i class="mic-dot" aria-hidden="true"></i><span>Get ready</span></p>
              <button class="btn btn--ghost s3-done" type="button" data-act="gap-done" disabled>${esc(COPY.done)}</button>
            </div>
          </div>
          ${plan(call, turnIndex(s))}
        </div>`;
    }
    if (isReview(s)) {
      return `<div class="s3-pane s3-review">
          <div class="s3-players">${player('own', s)}${player('model', s)}</div>
          <p class="s3-turnline"></p>
        </div>`;
    }
    if (s.phase === P.SELF_CHECK) {
      return `<div class="s3-pane s3-check">
          <ul class="s3-answers">${CHECKS.map(
            (text, i) => `<li class="s3-answer" role="group" aria-labelledby="s3-q${i}">
              <span class="s3-answer__text" id="s3-q${i}">${esc(text)}</span>
              <span class="s3-answer__opts">
                <button class="s3-opt" type="button" data-act="answer" data-value="${i}:yes" aria-pressed="false">${esc(COPY.yes)}</button>
                <button class="s3-opt" type="button" data-act="answer" data-value="${i}:no" aria-pressed="false">${esc(COPY.notYet)}</button>
              </span>
            </li>`,
          ).join('')}</ul>
        </div>`;
    }
    return '';
  }

  /** Under the portrait on the self-check: hear either call again, and the one optional retry. */
  function extraFor(s) {
    if (s.phase !== P.SELF_CHECK) return '';
    return `<div class="s3-replay">
        <button class="btn btn--ghost s3-mini" type="button" data-act="play-own">${ICON.play}<span>${esc(COPY.ownTitle)}</span></button>
        <button class="btn btn--ghost s3-mini" type="button" data-act="play-model">${ICON.play}<span>${esc(COPY.modelTitle)}</span></button>
      </div>
      ${retryOffered(s) ? `<button class="btn btn--ghost s3-retry" type="button" data-act="retry">${ICON.retry}<span>${esc(COPY.retry)}</span></button>` : ''}`;
  }

  /** Small changes inside a screen that is already built. */
  function patch(s, v) {
    if (isReview(s)) {
      for (const kind of ['own', 'model']) {
        const btn = side.querySelector(`[data-act="play-${kind}"]`);
        if (!btn || btn.disabled) continue;
        const on = v.playing === kind && !v.playPaused;
        if (btn.dataset.on !== String(on)) {
          btn.dataset.on = String(on);
          btn.classList.toggle('is-playing', on);
          btn.innerHTML = on ? ICON.pause : ICON.play;
          btn.setAttribute('aria-label', `${kind === 'own' ? COPY.ownTitle : COPY.modelTitle}: ${on ? 'pause' : 'play'}`);
        }
        side.querySelectorAll(`.s3-turns[data-kind="${kind}"] .s3-turn`).forEach((li, i) => {
          li.classList.toggle('is-now', v.playing === kind && v.turn === i);
          li.classList.toggle('is-done', v.playing === kind && v.turn > i);
        });
      }
      const line = side.querySelector('.s3-turnline');
      const html = v.turnLine ? `<b>${esc(v.turnLine.label)}${v.turnLine.text ? ':' : ''}</b>${v.turnLine.text ? ` ${esc(v.turnLine.text)}` : ''}` : '';
      if (line && line.innerHTML !== html) line.innerHTML = html;
    }
    if (s.phase === P.SELF_CHECK) {
      for (const kind of ['own', 'model']) {
        const btn = extra.querySelector(`[data-act="play-${kind}"]`);
        if (!btn) continue;
        const on = v.playing === kind;
        if (btn.dataset.on !== String(on)) {
          btn.dataset.on = String(on);
          btn.classList.toggle('is-playing', on);
          btn.querySelector('svg').outerHTML = on ? ICON.stop : ICON.play;
          btn.setAttribute('aria-label', `${kind === 'own' ? COPY.ownTitle : COPY.modelTitle}: ${on ? 'stop' : 'play again'}`);
        }
      }
      side.querySelectorAll('[data-act="answer"]').forEach((btn) => {
        const [i, val] = btn.dataset.value.split(':');
        const on = s.selfCheck[Number(i)] === (val === 'yes');
        if (btn.getAttribute('aria-pressed') !== String(on)) {
          btn.setAttribute('aria-pressed', String(on));
          btn.classList.toggle('is-on', on);
        }
      });
    }
    if (isGap(s)) {
      const open = v.gapStage === 'live';
      const state = !open ? 'wait' : v.gapRecording ? 'rec' : 'aloud';
      const micEl = side.querySelector('.s3-mic');
      if (micEl && micEl.dataset.state !== state) {
        micEl.dataset.state = state;
        side.querySelector('.s3-micline').dataset.state = state;
        const done = side.querySelector('.s3-done');
        done.disabled = !open;
        if (!open) setGapText('Get ready');
        else if (document.activeElement === document.body || callEl.contains(document.activeElement)) done.focus({ preventScroll: true }); // Enter ends the turn
      }
    }
  }
  function setGapText(text) {
    const span = side.querySelector('.s3-micline span');
    if (span && span.textContent !== text) span.textContent = text;
  }

  function openSheet(html, focus, fresh) {
    if (!fresh && !sheet.hidden) return;
    sheet.hidden = false;
    sheet.innerHTML = html;
    if (focus) focusIn(sheet, focus);
  }

  function setBackdrop(key, url) {
    if (key === backdropKey) return;
    backdropKey = key;
    if (!url) {
      backdrops.forEach((img) => img.classList.remove('is-on'));
      return;
    }
    backdropTop = 1 - backdropTop;
    const img = backdrops[backdropTop];
    img.src = url;
    img.classList.add('is-on');
    backdrops[1 - backdropTop].classList.remove('is-on');
  }

  return {
    lesson,
    announce(text) {
      live.textContent = '';
      requestAnimationFrame(() => (live.textContent = text));
    },
    setCaptions(on) {
      $('[data-act="cc"]').setAttribute('aria-pressed', String(on));
    },
    /** The words of what is being said (captions on, or no sound to hear). */
    caption(line) {
      captionEl.hidden = !line;
      captionEl.innerHTML = line ? `<b>${esc(line.label)}</b> ${esc(line.text)}${line.note ? ` <em>${esc(line.note)}</em>` : ''}` : '';
    },
    /** The waveform: newest loudness in the middle, older values moving outwards. */
    setWave(level) {
      const el = side.querySelector('.s3-wave');
      if (!el) return (wave = null);
      if (!wave || wave.el !== el) wave = { el, bars: [...el.children], history: new Array(Math.ceil(BARS / 2)).fill(0), acc: 0 };
      wave.acc += 1;
      if (wave.acc % 3 === 0) {
        wave.history.pop();
        wave.history.unshift(level);
      } else wave.history[0] = Math.max(wave.history[0] * 0.85, level);
      const c = (BARS - 1) / 2;
      wave.bars.forEach((bar, i) => {
        const val = wave.history[Math.round(Math.abs(i - c))] || 0;
        bar.style.transform = `scaleY(${(0.08 + 0.92 * Math.min(1, val * 1.25)).toFixed(3)})`;
      });
    },
    /** The gap's ring: main part 0..1 (5 s), grace part 0..1 (3 s), and the line under it. */
    setRing(main, grace, text) {
      const m = side.querySelector('.s3-ring__main');
      if (!m) return;
      m.style.strokeDashoffset = RING * (1 - main);
      side.querySelector('.s3-ring__grace').style.strokeDashoffset = GRACE * (1 - grace);
      side.querySelector('.s3-mic').classList.toggle('is-grace', grace > 0);
      setGapText(text);
    },
    /** The Hint points at the microphone: it glows once. */
    pointAtMic() {
      const mic = side.querySelector('.s3-mic');
      if (!mic) return;
      mic.classList.remove('is-hint');
      void mic.offsetWidth; // restart the glow
      mic.classList.add('is-hint');
    },

    /** Draws the screen for this session. v holds things that are not progress. */
    render(s, v = {}) {
      frame.dataset.phase = s.phase;
      const call = CALLS[s.callIndex];
      const key = [s.phase, s.intro, s.callIndex, s.attemptId, s.micStatus].join('|');
      const fresh = key !== structure;
      const showCall = inCall(s);
      frame.dataset.layout = showCall ? 'call' : 'picture';

      // the header: one dot per call (done green, this call the long bar), Hint, Listen
      lesson.setStep(showCall ? s.callIndex : -1, s.phase === P.COMPLETE ? CALLS.length : s.completedCalls.length);
      lesson.instruction(instructionFor(s));
      lesson.showHint(hintOffered(s));
      lesson.setListen(listenOffered(s));
      lesson.setListening(listenOffered(s) && !!v.sounding);

      callEl.hidden = !showCall;
      if (showCall) {
        frame.dataset.call = call.id;
        if (shownCall !== call.id) {
          shownCall = call.id;
          const img = $('.s3-portrait img');
          img.src = assetUrl(call.portrait) || '';
          img.alt = `${call.role}, ${call.title}`;
          $('.s3-place img').src = assetUrl(call.backdrop) || '';
          $('.s3-name').textContent = call.title;
          $('.s3-role').textContent = `${call.role} · ${call.how}`;
          const who = $('.s3-who');
          who.classList.remove('is-in');
          void who.offsetWidth;
          who.classList.add('is-in'); // a soft entrance for a new call
        }
        if (fresh) {
          side.innerHTML = sideFor(s);
          extra.innerHTML = extraFor(s);
          side.dataset.pane = s.phase;
          wave = null;
          const want = {
            [P.PERMISSION]: '[data-act="no-mic"]',
            [P.REVIEW_OWN]: '[data-act="play-own"]',
            [P.REVIEW_MODEL]: '[data-act="play-model"]',
            [P.SELF_CHECK]: '[data-act="answer"]',
          }[s.phase];
          if (want) focusIn(callEl, want);
        }
        patch(s, v);
      } else shownCall = '';

      if (s.phase === P.INTRO) {
        setBackdrop('intro', assetUrl('intro'));
        const ready = s.intro === 'ready';
        openSheet(
          withGuide(card(
            `<h1 class="title">${esc(TITLE)}</h1>
             <p class="lead s3-narration${ready ? ' is-waiting' : ''}">${esc(NARRATION.text)}</p>
             <div class="actions">${
               ready
                 ? `<button class="btn btn--primary btn--big" type="button" data-act="start">${ICON.play}Start</button>`
                 : `<p class="s3-listening">${busyBars}<span>Listen</span></p>`
             }</div>`,
            'card--wide s3-intro',
          )),
          ready ? '[data-act="start"]' : null,
          fresh,
        );
      } else if (s.phase === P.TEACH) {
        setBackdrop('intro', assetUrl('intro'));
        openSheet(
          card(
            `<h2 class="card__title">${esc(TEACH_TITLE)}</h2>
             <ol class="s3-steps">${STEPS.map((t) => `<li><span class="s3-step__icon">${ICON[t.icon]}</span><b>${esc(t.label)}</b></li>`).join(`<li class="s3-steps__arrow" aria-hidden="true">${ICON.next}</li>`)}</ol>
             <p class="s3-words__lead">${esc(WORDS_LEAD)}</p>
             <ul class="s3-words">${PLACE_WORDS.map((w) => `<li><img src="${esc(assetUrl(`assets/teach/${w.id}`) || '')}" alt="${esc(w.alt)}" draggable="false"><b>${esc(w.word)}</b></li>`).join('')}</ul>`,
            'card--wide s3-teach',
          ),
          null,
          fresh,
        );
      } else if (s.phase === P.COMPLETE) {
        setBackdrop('intro', assetUrl('intro'));
        openSheet(
          card(
            `<h2 class="card__title">${esc(COPY.completeTitle)}</h2>
             <ol class="s3-steps s3-steps--recap">${COPY.recap.map((w) => `<li><b>${esc(w)}</b></li>`).join(`<li class="s3-steps__arrow" aria-hidden="true">${ICON.next}</li>`)}</ol>
             <p class="lead">${esc(COPY.complete)}</p>
             <div class="actions actions--row"><button class="btn btn--ghost" type="button" data-act="replay">${ICON.retry}Play again</button><button class="btn btn--primary" type="button" data-act="exit">Continue</button></div>`,
            's3-end',
          ),
          '[data-act="exit"]',
          fresh,
        );
      } else {
        sheet.hidden = true;
        sheet.innerHTML = '';
      }
      structure = key;
    },
  };
}

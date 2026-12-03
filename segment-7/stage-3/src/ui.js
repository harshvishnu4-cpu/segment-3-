// Everything on screen. It keeps no progress of its own: main.js hands it the
// session and it reports taps through onAction(name, value). The shell (top
// bar, panel, buttons, cards) is the one Stages 1 and 2 use.
//
// One call screen plays all three calls. The portrait and name stay mounted for
// the whole call; only the part underneath changes (waveform, microphone,
// review, self-check). Things that change many times a second (waveform, ring)
// are set directly, without redrawing.

import { TITLE, CALLS, NARRATION, STEPS, PLACE_WORDS, CHECKS, FEEDBACK, REVIEW_LINE, COPY, checkFeedback } from './calls.js';
import { P, isGap, isSpeaking, inCall, retryOffered } from './state-machine.js';
import { withGuide } from '../../src/guide.js';

const svg = (body, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const S = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  back: svg(`<path ${S} stroke-width="2.8" d="M14.5 5.5L8 12l6.5 6.5"/>`),
  chat: svg('<path fill="currentColor" d="M5 4h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-6.2L8 20.8V17H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/>'),
  mic: svg(`<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path ${S} d="M5.8 11.5a6.2 6.2 0 0 0 12.4 0M12 17.8V21M8.8 21h6.4"/>`),
  speaker: svg(`<path fill="currentColor" d="M4 9.5h3.2L12 5.6v12.800l-4.800-3.900H4z"/><path ${S} d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/>`),
  speakerOff: svg(`<path fill="currentColor" d="M4 9.5h3.2L12 5.6v12.800l-4.800-3.900H4z"/><path ${S} d="M16 9.5l5 5M21 9.5l-5 5"/>`),
  cc: svg(`<rect x="3" y="5" width="18" height="14" rx="3" ${S}/><path ${S} d="M7 10.5h6M7 14h10"/>`),
  play: svg('<path fill="currentColor" d="M8 5.2v13.600a1 1 0 0 0 1.500.900l11-6.800a1 1 0 0 0 0-1.800l-11-6.800A1 1 0 0 0 8 5.200z"/>'),
  pause: svg('<rect x="6" y="5" width="4.500" height="14" rx="1.500" fill="currentColor"/><rect x="13.500" y="5" width="4.500" height="14" rx="1.500" fill="currentColor"/>'),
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
// who speaks in each of the five turns of a played-back call
const TURNS = { own: ['them', 'you', 'them', 'you', 'them'], model: ['them', 'model', 'them', 'model', 'them'] };

export function createUI(app, { onAction, backUrl, assetUrl }) {
  app.innerHTML = `
    <header class="topbar">
      <div class="topbar__side"><a class="tb-back" href="${esc(backUrl)}" aria-label="Back to the learning path">${ICON.back}<span>Back</span></a></div>
      <div class="tb-place">${ICON.chat}<span>${esc(TITLE)}</span></div>
      <div class="topbar__side topbar__side--end"><span class="tb-status"></span></div>
    </header>
    <div class="panel"><div class="panel__body">
    <div class="frame s3" data-phase="INTRO">
      <div class="s3-backdrop" aria-hidden="true"><img alt="" draggable="false"><img alt="" draggable="false"></div>
      <ol class="s3-dots" hidden>${CALLS.map(() => '<li></li>').join('')}</ol>
      <div class="hud">
        <button class="hud-btn" type="button" data-act="cc" aria-pressed="false" aria-label="Show what is said as text">${ICON.cc}</button>
        <button class="hud-btn" type="button" data-act="mute" aria-pressed="false" aria-label="Sound on. Turn sound off">${ICON.speaker}</button>
      </div>
      <p class="timewarn" hidden></p>
      <section class="s3-call" hidden aria-label="Call">
        <div class="s3-who">
          <div class="s3-portrait"><img alt="" draggable="false"></div>
          <div class="s3-id"><h2 class="s3-name"></h2><p class="s3-role"></p></div>
        </div>
        <div class="s3-mid"></div>
        <p class="s3-caption" hidden></p>
      </section>
      <div class="sheet" hidden></div>
      <p class="sr-only" role="status" aria-live="polite"></p>
    </div>
    </div></div>`;
  const $ = (sel) => app.querySelector(sel);
  const frame = $('.frame');
  const sheet = $('.sheet');
  const callEl = $('.s3-call');
  const mid = $('.s3-mid');
  const captionEl = $('.s3-caption');
  const live = $('.sr-only');
  const dots = $('.s3-dots');
  const backdrops = [...app.querySelectorAll('.s3-backdrop img')];
  let backdropTop = 0;
  let backdropKey = '';

  app.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled) return;
    onAction(btn.dataset.act, btn.dataset.value);
  });
  app.addEventListener('change', (e) => {
    if (e.target.matches('[data-tick]')) onAction('tick', Number(e.target.dataset.tick));
  });

  let structure = ''; // what is built: changes only when the screen itself changes
  let shownCall = '';
  let wave = null; // { bars, history }
  const focusIn = (root, sel) => {
    const el = root.querySelector(sel);
    if (el) el.focus({ preventScroll: true });
  };
  const card = (inner, cls = '') => `<div class="card ${cls}" role="group">${inner}</div>`;

  const turnsHtml = (kind) => `<ol class="s3-turns" data-kind="${kind}" aria-hidden="true">${TURNS[kind].map((who) => `<li class="s3-turn s3-turn--${who}"></li>`).join('')}</ol>`;
  const ring = `
    <div class="s3-mic" data-state="wait">
      <svg class="s3-ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle class="s3-ring__track" cx="50" cy="50" r="44"/>
        <circle class="s3-ring__main" cx="50" cy="50" r="44" stroke-dasharray="${RING}" stroke-dashoffset="${RING}"/>
        <circle class="s3-ring__grace" cx="50" cy="50" r="49" stroke-dasharray="${GRACE}" stroke-dashoffset="${GRACE}"/>
      </svg>
      <span class="s3-mic__disc" aria-hidden="true">${ICON.mic}</span>
    </div>`;

  /** The part under the portrait, built once per screen. */
  function midFor(s) {
    const call = CALLS[s.callIndex];
    if (s.phase === P.SETUP) {
      const note = s.micStatus === 'unknown' ? COPY.privacy : s.micStatus === 'granted' ? 'The microphone opens by itself when it is your turn.' : 'No microphone. You can say your turns aloud.';
      return `<div class="s3-setup"><p class="s3-note">${s.micStatus === 'unknown' ? ICON.mic : ''}<span>${esc(note)}</span></p>
        <button class="btn btn--primary btn--big" type="button" data-act="start-call">${ICON.phone}${esc(COPY.startCall)}</button></div>`;
    }
    if (s.phase === P.PERMISSION) {
      return `<div class="s3-setup"><p class="s3-note s3-note--busy">${busyBars}<span>${esc(COPY.askingMic)}</span></p>
        <button class="btn btn--ghost" type="button" data-act="no-mic">${esc(COPY.noMicButton)}</button></div>`;
    }
    if (isSpeaking(s)) {
      return `<div class="s3-speak"><div class="s3-wave" aria-hidden="true">${'<i></i>'.repeat(BARS)}</div><p class="s3-state">${esc(call.role)} is speaking</p></div>`;
    }
    if (isGap(s)) {
      const i = s.phase === P.GAP_1 ? 0 : 1;
      return `<div class="s3-gap">
        <p class="s3-prompt">${esc(call.prompts[i])}</p>
        <div class="s3-gap__row"><span></span>${ring}<button class="btn btn--ghost s3-done" type="button" data-act="gap-done" disabled>${esc(COPY.done)}</button></div>
        <p class="mic-status s3-micline" data-state="wait"><i class="mic-dot" aria-hidden="true"></i><span>Get ready</span></p>
      </div>`;
    }
    if (s.phase === P.REVIEW_OWN || s.phase === P.REVIEW_MODEL) {
      const own = s.phase === P.REVIEW_OWN;
      return `<div class="s3-review">
        <div class="s3-players">
          <div class="s3-player${own ? ' is-step' : ''}" data-kind="own">
            <button class="s3-play" type="button" data-act="play-own" aria-label="${esc(COPY.ownTitle)}">${ICON.play}</button>
            <div class="s3-player__body"><p class="s3-player__title">${esc(COPY.ownTitle)}</p>${turnsHtml('own')}</div>
          </div>
          <div class="s3-player${own ? '' : ' is-step'}" data-kind="model">
            <button class="s3-play" type="button" data-act="play-model" aria-label="${esc(COPY.modelTitle)}" ${own ? 'disabled' : ''}>${ICON.play}</button>
            <div class="s3-player__body"><p class="s3-player__title">${esc(COPY.modelTitle)}</p>${turnsHtml('model')}</div>
          </div>
        </div>
        <p class="s3-turnline"></p>
        <div class="actions actions--row"><button class="btn btn--ghost" type="button" data-act="review-next">${own ? 'Next' : 'Continue'}${ICON.next}</button></div>
      </div>`;
    }
    if (s.phase === P.SELF_CHECK) {
      const last = s.callIndex === CALLS.length - 1;
      return `<div class="s3-check">
        <p class="s3-check__lead" id="s3-lead">${esc(REVIEW_LINE)}</p>
        <div class="s3-minis">
          <button class="btn btn--ghost s3-mini" type="button" data-act="play-own">${ICON.play}<span>Your call</span></button>
          <button class="btn btn--ghost s3-mini" type="button" data-act="play-model">${ICON.play}<span>The model</span></button>
        </div>
        <ul class="s3-ticks" aria-label="What did you do? Tick what is true.">${CHECKS.map(
          (text, i) => `<li><label class="s3-tick"><input type="checkbox" data-tick="${i}"><span class="s3-tick__box" aria-hidden="true">${ICON.check}</span><span class="s3-tick__text">${esc(text)}</span></label></li>`,
        ).join('')}</ul>
        <p class="s3-fb" role="status"></p>
        <p class="s3-quiet" ${s.observedSilence ? '' : 'hidden'}>${esc(FEEDBACK.silence)}</p>
        <div class="actions actions--row">
          ${retryOffered(s) ? `<button class="btn btn--ghost" type="button" data-act="retry">${ICON.retry}Try this call again</button>` : ''}
          <button class="btn btn--primary" type="button" data-act="next">${last ? 'Finish' : 'Next'}</button>
        </div>
      </div>`;
    }
    return '';
  }

  /** Small changes inside a screen that is already built. */
  function patch(s, v) {
    if (s.phase === P.REVIEW_OWN || s.phase === P.REVIEW_MODEL || s.phase === P.SELF_CHECK) {
      for (const kind of ['own', 'model']) {
        const btn = mid.querySelector(`[data-act="play-${kind}"]`);
        if (!btn) continue;
        const on = v.playing === kind && !v.playPaused;
        const icon = on ? ICON.pause : ICON.play;
        const label = `${kind === 'own' ? 'Your call' : 'The model'}: ${on ? 'pause' : 'play'}`;
        if (btn.dataset.on !== String(on)) {
          btn.dataset.on = String(on);
          btn.classList.toggle('is-playing', on);
          btn.setAttribute('aria-label', label);
          const span = btn.querySelector('span');
          btn.innerHTML = icon + (span ? span.outerHTML : '');
        }
        mid.querySelectorAll(`.s3-turns[data-kind="${kind}"] .s3-turn`).forEach((li, i) => {
          li.classList.toggle('is-now', v.playing === kind && v.turn === i);
          li.classList.toggle('is-done', v.playing === kind && v.turn > i);
        });
      }
      const line = mid.querySelector('.s3-turnline');
      if (line) {
        const html = v.turnLine ? `<b>${esc(v.turnLine.label)}${v.turnLine.text ? ':' : ''}</b>${v.turnLine.text ? ` ${esc(v.turnLine.text)}` : ''}` : '';
        if (line.innerHTML !== html) line.innerHTML = html;
      }
    }
    if (s.phase === P.SELF_CHECK) {
      mid.querySelectorAll('[data-tick]').forEach((box, i) => {
        if (box.checked !== s.selfCheck[i]) box.checked = s.selfCheck[i];
      });
      const fb = mid.querySelector('.s3-fb');
      const text = checkFeedback(s.selfCheck) || '';
      if (fb.textContent !== text) {
        fb.textContent = text;
        fb.dataset.kind = text === FEEDBACK.all ? 'good' : 'plain';
      }
    }
    if (isGap(s)) {
      const live3 = v.gapStage === 'live';
      const state = !live3 ? 'wait' : v.gapRecording ? 'rec' : 'aloud';
      const micEl = mid.querySelector('.s3-mic');
      if (micEl && micEl.dataset.state !== state) {
        micEl.dataset.state = state;
        mid.querySelector('.s3-micline').dataset.state = state;
        const done = mid.querySelector('.s3-done');
        done.disabled = !live3;
        if (!live3) setGapText('Get ready');
        else if (document.activeElement === document.body || mid.contains(document.activeElement)) done.focus({ preventScroll: true }); // Enter ends the turn
      }
    }
  }
  function setGapText(text) {
    const span = mid.querySelector('.s3-micline span');
    if (span && span.textContent !== text) span.textContent = text;
  }

  function openSheet(html, focus, fresh) {
    sheet.hidden = false;
    sheet.innerHTML = html;
    if (fresh && focus) focusIn(sheet, focus);
  }

  function setBackdrop(key, url, mode) {
    if (key === backdropKey) return;
    backdropKey = key;
    frame.dataset.backdrop = mode;
    if (!url) {
      backdrops.forEach((img) => img.classList.remove('is-on'));
      return;
    }
    backdropTop = 1 - backdropTop;
    const img = backdrops[backdropTop];
    img.src = url;
    img.dataset.mode = mode;
    img.classList.add('is-on');
    backdrops[1 - backdropTop].classList.remove('is-on');
  }

  return {
    announce(text) {
      live.textContent = '';
      requestAnimationFrame(() => (live.textContent = text));
    },
    setStatus(text) {
      $('.tb-status').textContent = text;
    },
    setMuted(on) {
      const b = $('[data-act="mute"]');
      b.innerHTML = on ? ICON.speakerOff : ICON.speaker;
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', on ? 'Sound off. Turn sound on' : 'Sound on. Turn sound off');
    },
    setCaptions(on) {
      $('[data-act="cc"]').setAttribute('aria-pressed', String(on));
    },
    timeWarn(text) {
      const el = $('.timewarn');
      el.hidden = !text;
      el.textContent = text || '';
    },
    /** The words of what is being said (captions on, or no sound to hear). */
    caption(line) {
      captionEl.hidden = !line;
      captionEl.innerHTML = line ? `<b>${esc(line.label)}</b> ${esc(line.text)}${line.note ? ` <em>${esc(line.note)}</em>` : ''}` : '';
    },
    /** The waveform: newest loudness in the middle, older values moving outwards. */
    setWave(level) {
      const el = mid.querySelector('.s3-wave');
      if (!el) return (wave = null);
      if (!wave || wave.el !== el) wave = { el, bars: [...el.children], history: new Array(Math.ceil(BARS / 2)).fill(0), acc: 0 };
      wave.acc += 1;
      if (wave.acc % 3 === 0) {
        wave.history.pop();
        wave.history.unshift(level);
      } else wave.history[0] = Math.max(wave.history[0] * 0.85, level);
      const c = (BARS - 1) / 2;
      wave.bars.forEach((bar, i) => {
        const v = wave.history[Math.round(Math.abs(i - c))] || 0;
        bar.style.transform = `scaleY(${(0.08 + 0.92 * Math.min(1, v * 1.25)).toFixed(3)})`;
      });
    },
    /** The gap's ring: main part 0..1 (5 s), grace part 0..1 (3 s), and the line under it. */
    setRing(main, grace, text) {
      const m = mid.querySelector('.s3-ring__main');
      if (!m) return;
      m.style.strokeDashoffset = RING * (1 - main);
      mid.querySelector('.s3-ring__grace').style.strokeDashoffset = GRACE * (1 - grace);
      mid.querySelector('.s3-mic').classList.toggle('is-grace', grace > 0);
      setGapText(text);
    },

    /** Draws the screen for this session. v holds things that are not progress. */
    render(s, v = {}) {
      frame.dataset.phase = s.phase;
      const call = CALLS[s.callIndex];
      const key = [s.phase, s.intro, s.callIndex, s.attemptId, s.micStatus].join('|');
      const fresh = key !== structure;

      // three dots: one per call, filled once that call has been left
      dots.hidden = !inCall(s) || s.phase === P.TIMEOUT;
      [...dots.children].forEach((li, i) => {
        const done = s.completedCalls.includes(CALLS[i].id);
        li.className = done ? 'is-done' : i === s.callIndex ? 'is-current' : '';
      });
      dots.setAttribute('aria-label', `${s.completedCalls.length} of ${CALLS.length} calls done`);

      const showCall = inCall(s) && s.phase !== P.TIMEOUT;
      callEl.hidden = !showCall;
      if (showCall) {
        frame.dataset.call = call.id;
        frame.dataset.layout = [P.REVIEW_OWN, P.REVIEW_MODEL, P.SELF_CHECK].includes(s.phase) ? 'side' : 'stack';
        if (shownCall !== `${call.id}`) {
          shownCall = call.id;
          const img = $('.s3-portrait img');
          img.src = assetUrl(call.portrait) || '';
          img.alt = `${call.role}, ${call.title}`;
          $('.s3-name').textContent = call.title;
          $('.s3-role').textContent = `${call.role} · ${call.how}`;
          const who = $('.s3-who');
          who.classList.remove('is-in');
          void who.offsetWidth;
          who.classList.add('is-in'); // a soft entrance for a new call
        }
        setBackdrop(call.id, assetUrl(call.backdrop), 'call');
        if (fresh) {
          const had = mid.contains(document.activeElement);
          mid.innerHTML = midFor(s);
          wave = null;
          const want = {
            [P.SETUP]: '[data-act="start-call"]',
            [P.PERMISSION]: '[data-act="no-mic"]',
            [P.REVIEW_OWN]: '[data-act="play-own"]',
            [P.REVIEW_MODEL]: '[data-act="play-model"]',
            [P.SELF_CHECK]: '[data-tick="0"]',
          }[s.phase];
          if (want) focusIn(mid, want);
          else if (had) callEl.focus?.();
        }
        patch(s, v);
      } else shownCall = '';

      if (s.phase === P.INTRO) {
        setBackdrop('intro', assetUrl('intro'), 'picture');
        const action =
          s.intro === 'ready'
            ? `<button class="btn btn--primary btn--big" type="button" data-act="listen">${ICON.play}Listen</button>`
            : `<button class="btn btn--primary btn--big" type="button" data-act="start" ${s.intro === 'done' ? '' : 'disabled'}>Start</button>`;
        openSheet(
          withGuide(card(
            `<h1 class="title">${esc(TITLE)}</h1>
             <p class="lead s3-narration${s.intro === 'ready' ? ' is-waiting' : ''}">${s.intro === 'playing' ? busyBars : ''}${esc(NARRATION.text)}</p>
             <div class="actions">${action}</div>`,
            'card--wide',
          )),
          '.btn--primary:not(:disabled)',
          fresh,
        );
      } else if (s.phase === P.TEACH) {
        openSheet(
          card(
            `<h2 class="card__title">Take turns</h2>
             <ol class="s3-steps">${STEPS.map((t) => `<li><span class="s3-step__icon">${ICON[t.icon]}</span><b>${esc(t.label)}</b></li>`).join(`<li class="s3-steps__arrow" aria-hidden="true">${ICON.next}</li>`)}</ol>
             <p class="s3-words__lead">You will hear these place words:</p>
             <ul class="s3-words">${PLACE_WORDS.map((w) => `<li><img src="${esc(assetUrl(`assets/teach/${w.id}`) || '')}" alt="${esc(w.alt)}" draggable="false"><b>${esc(w.word)}</b></li>`).join('')}</ul>
             <div class="actions"><button class="btn btn--primary btn--big" type="button" data-act="continue">Continue</button></div>`,
            'card--wide s3-teach',
          ),
          '[data-act="continue"]',
          fresh,
        );
      } else if (s.phase === P.TIMEOUT) {
        openSheet(card(`<h2 class="card__title">${esc(COPY.timeoutTitle)}</h2><p class="lead">${esc(COPY.timeout)}</p>
          <div class="actions"><button class="btn btn--primary btn--big" type="button" data-act="restart">Try again</button></div>`), '.btn--primary', fresh);
      } else if (s.phase === P.COMPLETE) {
        setBackdrop('intro', assetUrl('intro'), 'picture');
        openSheet(
          card(`<ol class="s3-dots s3-dots--card" aria-label="All ${CALLS.length} calls done">${CALLS.map(() => '<li class="is-done"></li>').join('')}</ol>
          <h2 class="card__title">${esc(COPY.completeTitle)}</h2>
          <ol class="s3-steps s3-steps--recap">${COPY.recap.map((w) => `<li><b>${esc(w)}</b></li>`).join(`<li class="s3-steps__arrow" aria-hidden="true">${ICON.next}</li>`)}</ol>
          <p class="lead">${esc(COPY.complete)}</p>
          <div class="actions actions--row"><button class="btn btn--ghost" type="button" data-act="replay">${ICON.retry}Replay</button><button class="btn btn--primary" type="button" data-act="exit">Continue</button></div>`),
          '[data-act="exit"]',
          fresh,
        );
      } else {
        sheet.hidden = true;
        sheet.innerHTML = '';
      }
      structure = key;
    },
    paused(on) {
      let el = frame.querySelector('.pause');
      if (!on) return el && el.remove();
      if (el) return;
      el = document.createElement('div');
      el.className = 'pause';
      el.innerHTML = card(`<h2 class="card__title">Paused</h2><div class="actions"><button class="btn btn--primary btn--big" type="button" data-act="resume">Continue</button></div>`);
      frame.appendChild(el);
      focusIn(el, 'button');
    },
  };
}

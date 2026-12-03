// Everything drawn over the picture. It keeps no progress of its own: main.js
// hands it the session and it reports taps through onAction(name, value).
// The shell (top bar, panel, buttons, cards) is the one Stage 1 uses.

import { TITLE, SCENES, TEACH, SHARED, NARRATION, RECORD_CAP_MS, scaffolds } from './scenes.js';
import { P } from './state-machine.js';
import { withGuide } from '../../src/guide.js';

const svg = (body, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const S = 'fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  back: svg(`<path ${S} stroke-width="2.800" d="M14.500 5.500L8 12l6.500 6.500"/>`),
  chat: svg('<path fill="currentColor" d="M5 4h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-6.200L8 20.800V17H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/>'),
  mic: svg(`<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path ${S} d="M5.800 11.500a6.200 6.200 0 0 0 12.400 0M12 17.800V21M8.800 21h6.400"/>`),
  speaker: svg(`<path fill="currentColor" d="M4 9.500h3.200L12 5.600v12.800l-4.800-3.900H4z"/><path ${S} d="M15.500 9.200a4 4 0 0 1 0 5.600M18.200 6.600a7.600 7.600 0 0 1 0 10.800"/>`),
  speakerOff: svg(`<path fill="currentColor" d="M4 9.500h3.200L12 5.600v12.800l-4.800-3.900H4z"/><path ${S} d="M16 9.500l5 5M21 9.500l-5 5"/>`),
  cc: svg(`<rect x="3" y="5" width="18" height="14" rx="3" ${S}/><path ${S} d="M7 10.500h6M7 14h10"/>`),
  play: svg('<path fill="currentColor" d="M8 5.200v13.600a1 1 0 0 0 1.500.900l11-6.800a1 1 0 0 0 0-1.800l-11-6.800A1 1 0 0 0 8 5.200z"/>'),
  check: svg(`<path ${S} stroke-width="3" d="M5 12.500l4.500 4.500L19 7.500"/>`),
  retry: svg(`<path ${S} d="M19 12a7 7 0 1 1-2.600-5.400"/><path fill="currentColor" d="M20.500 3.200v6h-6z"/>`),
  again: svg(`<path ${S} d="M19 12a7 7 0 1 1-2.600-5.400"/><path fill="currentColor" d="M20.500 3.200v6h-6z"/>`),
  // a tortoise: slow
  slow: svg(`<path fill="currentColor" d="M4 15a7 6 0 0 1 14 0z"/><path ${S} d="M18 13.500q3-.500 3.500-2.500q-2.500-1.500-4 .500M6.500 15v3M14.500 15v3M4 15q-1.500 0-2 1"/>`),
  detail: svg(`<circle cx="10.500" cy="10.500" r="6" ${S}/><path ${S} stroke-width="3" d="M15.200 15.200L20.500 20.500"/>`),
  question: svg(`<path ${S} stroke-width="3" d="M8 9a4 4 0 1 1 6.200 3.300c-1.300.900-2.200 1.600-2.200 3.200"/><circle cx="12" cy="20" r="1.800" fill="currentColor"/>`),
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const RING = 2 * Math.PI * 46;
const bars = '<span class="s2-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';

export function createUI(app, { onAction, backUrl }) {
  app.innerHTML = `
    <header class="topbar">
      <div class="topbar__side"><a class="tb-back" href="${esc(backUrl)}" aria-label="Back to the learning path">${ICON.back}<span>Back</span></a></div>
      <div class="tb-place">${ICON.chat}<span>${esc(TITLE)}</span></div>
      <div class="topbar__side topbar__side--end"><span class="tb-status"></span></div>
    </header>
    <div class="panel"><div class="panel__body">
    <div class="frame s2" data-phase="INTRO">
      <div class="stage">
        <div class="s2-scene" aria-hidden="true"></div>
        <ol class="s2-dots" hidden aria-label="Places done">${SCENES.map(() => '<li></li>').join('')}</ol>
        <div class="hud">
          <button class="hud-btn" type="button" data-act="cc" aria-pressed="false" aria-label="Show what was said as text">${ICON.cc}</button>
          <button class="hud-btn" type="button" data-act="mute" aria-pressed="false" aria-label="Sound on. Turn sound off">${ICON.speaker}</button>
        </div>
        <div class="guide" data-guide="pop"></div>
        <p class="timewarn" hidden></p>
        <p class="subs" hidden></p>
      </div>
      <div class="dock" hidden></div>
      <div class="sheet" hidden></div>
      <p class="sr-only" role="status" aria-live="polite"></p>
    </div>
    </div></div>`;
  const $ = (sel) => app.querySelector(sel);
  const frame = $('.frame');
  const dock = $('.dock');
  const sheet = $('.sheet');
  const subs = $('.subs');
  const live = $('.sr-only');
  const dots = $('.s2-dots');

  // The recap corridor is drawn at 1920 x 1080 and scaled to the stage.
  const stageEl = $('.stage');
  const fit = () => stageEl.style.setProperty('--k', stageEl.clientWidth / 1920);
  new ResizeObserver(fit).observe(stageEl);
  fit();

  app.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled) return;
    onAction(btn.dataset.act, btn.dataset.value);
  });
  // Arrow keys move between the number cards, as in a radio group.
  app.addEventListener('keydown', (e) => {
    const opt = e.target.closest('.s2-num');
    if (!opt || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    const all = [...dock.querySelectorAll('.s2-num:not(:disabled)')];
    const next = all[(all.indexOf(opt) + (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1) + all.length) % all.length];
    if (next) next.focus();
    e.preventDefault();
  });

  let viewKey = '';
  const focusIn = (root, sel) => {
    const el = root.querySelector(sel);
    if (el) el.focus({ preventScroll: true });
  };
  const card = (inner, cls = '') => `<div class="card ${cls}" role="group">${inner}</div>`;
  const phrases = (sc) =>
    `<ul class="s2-phrases" aria-label="You can say">${scaffolds(sc)
      .map((p, i) => `<li>${[ICON.again, ICON.slow, ICON.detail][i]}<span>${esc(p)}</span></li>`)
      .join('')}</ul>`;
  const micRing = (state, label) => `
    <div class="mic" data-state="${state}">
      <svg class="mic__ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle class="mic__track" cx="50" cy="50" r="46"/>
        <circle class="mic__main" cx="50" cy="50" r="46" stroke-dasharray="${RING}" stroke-dashoffset="${RING}"/>
      </svg>
      <button class="mic__btn" type="button" data-act="ask" aria-label="${label}" ${state === 'idle' ? '' : 'disabled'}>${ICON.mic}</button>
    </div>`;
  const feedback = (kind, text, icon = kind === 'good' ? ICON.check : ICON.retry) => `<p class="feedback feedback--${kind}">${icon}<span>${esc(text)}</span></p>`;

  /** The lower panel for the place being played. */
  function dockFor(s, v) {
    const sc = SCENES[s.sceneIndex];
    switch (s.phase) {
      case P.FAST_READY:
        return `<div class="s2-listen"><button class="s2-speaker" type="button" data-act="play-fast" aria-label="Play the fast version. You will hear it once">${ICON.speaker}</button>
          <div><p class="s2-tag s2-tag--fast">Fast</p><p class="s2-line">Listen carefully. You will hear it once.</p></div></div>`;
      case P.FAST_PLAYING:
        return `<div class="s2-listen"><span class="s2-speaker is-playing" aria-hidden="true">${ICON.speaker}</span>
          <div><p class="s2-tag s2-tag--fast">Fast</p><p class="s2-line">${bars}Listening…</p></div></div>`;
      case P.ASK_READY:
        return `<div class="s2-ask"><div class="s2-ask__main"><p class="s2-title">Ask the person</p>
            <div class="mic-row"><button class="btn btn--ghost" type="button" data-act="skip">Skip</button>${micRing('idle', 'Ask. Start recording')}<span class="s2-micword">Tap to ask</span></div></div>
          ${phrases(sc)}</div>`;
      case P.MIC_PERMISSION:
        return `<div class="s2-ask"><div class="s2-ask__main"><p class="s2-title">Ask the person</p>
            <div class="mic-row"><button class="btn btn--ghost" type="button" data-act="cancel">Cancel</button>${micRing('starting', 'Opening the microphone')}<span class="s2-micword">Opening the microphone…</span></div></div>
          ${phrases(sc)}</div>`;
      case P.RECORDING:
        return `<div class="s2-ask"><div class="s2-ask__main"><p class="s2-title">Ask the person</p>
            <div class="mic-row"><button class="btn btn--ghost" type="button" data-act="cancel">Cancel</button>${micRing('rec', 'Recording')}<button class="btn btn--primary" type="button" data-act="done">Done</button></div>
            <p class="mic-status" data-state="rec"><i class="mic-dot" aria-hidden="true"></i><span>Recording</span></p></div>
          ${phrases(sc)}</div>`;
      case P.MIC_FALLBACK:
        return `<div class="s2-ask"><div class="s2-ask__main"><p class="s2-title">Ask the person</p>
            <p class="s2-line">${esc(SHARED.noMic)}</p>
            <div class="mic-row"><button class="btn btn--ghost" type="button" data-act="skip">Skip</button><button class="btn btn--primary" type="button" data-act="self-asked">I’ve asked</button></div></div>
          ${phrases(sc)}</div>`;
      case P.ASK_FEEDBACK:
        return `<div class="s2-listen s2-listen--wide">${feedback('good', SHARED.asked.text)}</div>`;
      case P.SKIP_FEEDBACK:
        return `<div class="s2-listen s2-listen--wide">${feedback('fix', SHARED.skipped.text)}</div>`;
      case P.SLOW_PLAYING:
        return `<div class="s2-listen"><span class="s2-speaker s2-speaker--slow is-playing" aria-hidden="true">${ICON.slow}</span>
          <div><p class="s2-tag s2-tag--slow">Slow</p><p class="s2-line">${bars}Listening…</p></div></div>`;
      case P.SLOW_READY:
        return `<div class="s2-listen"><button class="s2-speaker s2-speaker--slow${v.slowBusy ? ' is-playing' : ''}" type="button" data-act="replay-slow" aria-label="Play the slow version again">${ICON.slow}</button>
          <div><p class="s2-tag s2-tag--slow">Slow</p><p class="s2-line">${v.slowBusy ? `${bars}Listening…` : 'Listen again as many times as you like.'}</p></div>
          <button class="btn btn--primary" type="button" data-act="continue">Continue</button></div>`;
      default: {
        // the check, its feedback, and Next
        const resolved = s.result === 'correct' || s.result === 'explained';
        const locked = s.phase !== P.CHECK_READY;
        const nums = sc.options
          .map((o) => {
            const tried = s.tried.includes(o);
            const right = o === sc.correct && s.result === 'correct';
            const answer = o === sc.correct && s.result === 'explained';
            const wrong = tried && o !== sc.correct;
            const tag = right ? `${ICON.check}Correct` : answer ? `${ICON.check}Answer` : wrong ? 'Not quite' : '';
            return `<button class="s2-num${right ? ' is-right' : answer ? ' is-answer' : wrong ? ' is-wrong' : ''}" type="button" role="radio" aria-checked="${right || answer}" data-act="answer" data-value="${o}" ${locked || wrong || resolved ? 'disabled' : ''}>
              <b>${o}</b>${tag ? `<small>${tag}</small>` : ''}</button>`;
          })
          .join('');
        let fb = '';
        if (s.result === 'correct') fb = feedback('good', sc.correctFeedback.text);
        else if (s.result === 'explained') fb = feedback('fix', `The answer is ${sc.correct}. ${sc.explanation.text}`, ICON.check);
        else if (s.lastWrong != null) fb = feedback('fix', sc.wrongFeedback[s.lastWrong].text);
        return `<div class="s2-check">
          <div class="s2-check__q"><span class="qhead__icon">${ICON.question}</span><h2 class="question" id="s2-q">${esc(sc.question)}</h2></div>
          <div class="s2-nums" role="radiogroup" aria-labelledby="s2-q">${nums}</div>
          <div class="s2-check__fb">${fb}</div>
          <div class="s2-check__go">
            <button class="btn btn--ghost${v.slowBusy ? ' is-playing' : ''}" type="button" data-act="replay-slow" ${s.phase === P.CHECK_READY || s.phase === P.NEXT_READY ? '' : 'disabled'} aria-label="Play the slow version again">${ICON.slow}Slow</button>
            <button class="btn btn--primary" type="button" data-act="next" ${s.phase === P.NEXT_READY ? '' : 'disabled'}>Next</button>
          </div></div>`;
      }
    }
  }

  function openSheet(key, html, focus) {
    const fresh = key !== viewKey;
    sheet.hidden = false;
    sheet.innerHTML = html;
    if (fresh && focus) focusIn(sheet, focus);
  }

  return {
    sceneRoot: $('.s2-scene'),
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
    /** A line of text over the picture: narration, or an instruction when captions are on. */
    subtitle(line) {
      subs.hidden = !line;
      subs.innerHTML = line ? `${line.label ? `<b>${esc(line.label)}</b> ` : ''}${esc(line.text)}${line.note ? ` <em>${esc(line.note)}</em>` : ''}` : '';
    },
    /** The recording ring (0..1) and the seconds left. */
    setRing(part, msLeft) {
      const ring = dock.querySelector('.mic__main');
      if (!ring) return;
      ring.style.strokeDashoffset = RING * (1 - part);
      const span = dock.querySelector('.mic-status span');
      const text = `Recording · ${Math.max(1, Math.ceil(msLeft / 1000))}`;
      if (span && span.textContent !== text) span.textContent = text;
    },

    /** Draws the screen for this session. v holds things that are not progress (slowBusy). */
    render(s, v = {}) {
      frame.dataset.phase = s.phase;
      const key = [s.phase, s.intro, s.sceneIndex, s.attemptId, s.tried.join(), s.result, v.slowBusy, v.teachBusy].join('|');
      if (key === viewKey) return;
      const phaseChanged = key.split('|').slice(0, 4).join('|') !== viewKey.split('|').slice(0, 4).join('|');

      // four dots: one per place, filled once that place is finished
      dots.hidden = [P.INTRO, P.TEACH].includes(s.phase);
      [...dots.children].forEach((li, i) => {
        const done = s.completedScenes.includes(SCENES[i].id) || s.phase === P.COMPLETE;
        li.className = done ? 'is-done' : i === s.sceneIndex && !dots.hidden ? 'is-current' : '';
      });
      dots.setAttribute('aria-label', `${s.completedScenes.length} of ${SCENES.length} places done`);

      if (s.phase === P.INTRO) {
        dock.hidden = true;
        const action =
          s.intro === 'ready'
            ? `<button class="btn btn--primary btn--big" type="button" data-act="listen">${ICON.play}Listen</button>`
            : `<button class="btn btn--primary btn--big" type="button" data-act="start" ${s.intro === 'done' ? '' : 'disabled'}>Start</button>`;
        openSheet(
          key,
          withGuide(card(
            `<h1 class="title">${esc(TITLE)}</h1>
             <p class="lead s2-narration${s.intro === 'ready' ? ' is-waiting' : ''}">${s.intro === 'playing' ? bars : ''}${esc(NARRATION.text)}</p>
             <div class="actions">${action}</div>`,
            'card--wide s2-intro',
          )),
          '.btn--primary:not(:disabled)',
        );
        if (s.intro === 'done') focusIn(sheet, '[data-act="start"]');
      } else if (s.phase === P.TEACH) {
        dock.hidden = true;
        openSheet(
          key,
          card(
            `<h2 class="card__title">Three ways to ask</h2>
             <ul class="s2-teach">${TEACH.map(
               (t, i) => `<li style="--i:${i}"><button type="button" class="s2-teach__btn${v.teachBusy === t.id ? ' is-playing' : ''}" data-act="teach-play" data-value="${t.id}" aria-label="Hear it: ${esc(t.phrase)}">
                 <span class="s2-teach__icon">${ICON[t.icon]}</span><span class="s2-teach__text"><b>${esc(t.phrase)}</b><small>${esc(t.when)}</small></span><span class="s2-teach__play">${ICON.speaker}</span></button></li>`,
             ).join('')}</ul>
             <div class="actions"><button class="btn btn--primary btn--big" type="button" data-act="continue">Continue</button></div>`,
            'card--wide',
          ),
          '[data-act="continue"]',
        );
      } else if (s.phase === P.TIMEOUT) {
        dock.hidden = true;
        openSheet(key, card(`<h2 class="card__title">Let’s try again</h2><p class="lead">${esc(SHARED.timeout)}</p>
          <div class="actions"><button class="btn btn--primary btn--big" type="button" data-act="restart">Try again</button></div>`), '.btn--primary');
      } else if (s.phase === P.COMPLETE) {
        dock.hidden = true;
        openSheet(key, withGuide(card(`<h2 class="card__title">Great!</h2><p class="lead">${esc(SHARED.complete.text.replace(/^Great!\s*/, ''))}</p>
          <div class="actions actions--row"><button class="btn btn--ghost" type="button" data-act="replay">${ICON.retry}Replay</button><button class="btn btn--primary" type="button" data-act="exit">Continue</button></div>`)), '[data-act="exit"]');
      } else {
        sheet.hidden = true;
        sheet.innerHTML = '';
        const hadFocus = dock.contains(document.activeElement) && document.activeElement.dataset.act;
        dock.hidden = false;
        dock.innerHTML = `<div class="s2-card">${dockFor(s, v)}</div>`;
        // keep the keyboard on the main control of each screen
        const want = {
          [P.FAST_READY]: '[data-act="play-fast"]',
          [P.ASK_READY]: '[data-act="ask"]',
          [P.RECORDING]: '[data-act="done"]',
          [P.MIC_FALLBACK]: '[data-act="self-asked"]',
          [P.SLOW_READY]: '[data-act="continue"]',
          [P.CHECK_READY]: '.s2-num:not(:disabled)',
          [P.NEXT_READY]: '[data-act="next"]',
        }[s.phase];
        if (phaseChanged && want) focusIn(dock, want);
        else if (hadFocus) focusIn(dock, `[data-act="${hadFocus}"]:not(:disabled)`);
      }
      viewKey = key;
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
    recordCapMs: RECORD_CAP_MS,
  };
}

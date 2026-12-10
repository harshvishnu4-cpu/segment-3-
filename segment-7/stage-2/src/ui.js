// Everything on screen. It keeps no progress of its own: main.js hands it the
// session and it reports taps through onAction(name, value). The screen layout
// (header with dots, Hint, Pause, Listen and timer; instruction panel; feedback
// bar) is the shared lesson kit, shared/lesson/lesson.js.
//
// The body has three layouts, chosen by the phase:
//   sheet  the recap corridor in its 16:9 frame, a card over it (title, the three
//          ways to ask, the end card)
//   scene  the place in its 16:9 frame while a line plays (fast, slow, feedback)
//   cols   the place in a card on the left; the ask controls or the three
//          numbers in a card on the right
// The picture is one element in all three, so a place never reloads.

import { TITLE, SCENES, TEACH, SHARED, NARRATION, COPY, RECORD_CAP_MS, scaffolds } from './scenes.js';
import { P, canReplaySlow, inScene } from './state-machine.js';
import { withGuide } from '../../src/guide.js';
import { createLesson } from '../../../shared/lesson/lesson.js';

const svg = (body, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const S = 'fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  mic: svg(`<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path ${S} d="M5.800 11.500a6.200 6.200 0 0 0 12.400 0M12 17.800V21M8.800 21h6.400"/>`),
  speaker: svg(`<path fill="currentColor" d="M4 9.500h3.200L12 5.600v12.800l-4.800-3.900H4z"/><path ${S} d="M15.500 9.200a4 4 0 0 1 0 5.600M18.200 6.600a7.600 7.600 0 0 1 0 10.800"/>`),
  cc: svg(`<rect x="3" y="5" width="18" height="14" rx="3" ${S}/><path ${S} d="M7 10.500h6M7 14h10"/>`),
  play: svg('<path fill="currentColor" d="M8 5.200v13.600a1 1 0 0 0 1.500.900l11-6.800a1 1 0 0 0 0-1.800l-11-6.800A1 1 0 0 0 8 5.200z"/>'),
  check: svg(`<path ${S} stroke-width="3" d="M5 12.500l4.500 4.500L19 7.500"/>`),
  retry: svg(`<path ${S} d="M19 12a7 7 0 1 1-2.600-5.400"/><path fill="currentColor" d="M20.500 3.200v6h-6z"/>`),
  again: svg(`<path ${S} d="M19 12a7 7 0 1 1-2.600-5.400"/><path fill="currentColor" d="M20.500 3.200v6h-6z"/>`),
  // a tortoise: slow
  slow: svg(`<path fill="currentColor" d="M4 15a7 6 0 0 1 14 0z"/><path ${S} d="M18 13.500q3-.500 3.500-2.500q-2.500-1.500-4 .500M6.500 15v3M14.500 15v3M4 15q-1.500 0-2 1"/>`),
  detail: svg(`<circle cx="10.500" cy="10.500" r="6" ${S}/><path ${S} stroke-width="3" d="M15.200 15.200L20.500 20.500"/>`),
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const RING = 2 * Math.PI * 46;
const bars = '<span class="s2-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';

const SHEET = new Set([P.INTRO, P.TEACH, P.COMPLETE]);
const SCENE = new Set([P.FAST_READY, P.FAST_PLAYING, P.ASK_FEEDBACK, P.SKIP_FEEDBACK, P.SLOW_PLAYING, P.SLOW_READY, P.TIMEOUT]);
const ASKING = new Set([P.ASK_READY, P.MIC_PERMISSION, P.RECORDING, P.MIC_FALLBACK]);
const CHECKING = new Set([P.CHECK_READY, P.WRONG_HINT, P.CORRECT_FEEDBACK, P.FINAL_EXPLANATION, P.NEXT_READY]);
export const layoutOf = (phase) => (SHEET.has(phase) ? 'sheet' : SCENE.has(phase) ? 'scene' : 'cols');

/** "Good. You asked, …" -> the first sentence as the bar's title, the rest as its text. */
const split = (line) => {
  const m = line.match(/^(.+?[.!?])\s+(.+)$/);
  return m ? { title: m[1], text: m[2] } : { text: line };
};
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/** What the feedback bar says for this session, or null: { kind, text, title? }. */
export function feedbackFor(s) {
  const sc = SCENES[s.sceneIndex];
  if (!inScene(s)) return null;
  if ([P.ASK_FEEDBACK, P.SLOW_PLAYING, P.SLOW_READY].includes(s.phase) && (s.asked === 'recorded' || s.asked === 'said')) return { kind: 'good', ...split(SHARED.asked.text) };
  if ([P.SKIP_FEEDBACK, P.SLOW_PLAYING, P.SLOW_READY].includes(s.phase) && s.asked === 'skipped') return { kind: 'fix', ...split(SHARED.skipped.text) };
  if (s.result === 'correct') return { kind: 'good', text: cap(sc.correctFeedback.text.replace(/^Yes[.,]?\s*/, '')) }; // the bar already says "That's it!"
  if (s.result === 'explained') return { kind: 'shown', text: `The answer is ${sc.correct}. ${sc.explanation.text}` };
  if (CHECKING.has(s.phase) && s.lastWrong != null) return { kind: 'fix', text: sc.wrongFeedback[s.lastWrong].text };
  return null;
}

/** The instruction panel: only on the screens the learner acts on. */
function instructionFor(s) {
  const sc = SCENES[s.sceneIndex];
  if (s.phase === P.ASK_READY || s.phase === P.MIC_PERMISSION) return COPY.ask(sc);
  if (s.phase === P.RECORDING) return COPY.recording;
  if (s.phase === P.MIC_FALLBACK) return COPY.fallback;
  if (CHECKING.has(s.phase)) return COPY.check(sc);
  return null;
}

export function createUI(app, { onAction, backUrl, timeLimit = 0, lessonHooks = {} }) {
  const lesson = createLesson(app, { title: TITLE, backUrl, steps: SCENES.length, timeLimit, ...lessonHooks });
  lesson.body.innerHTML = `
    <div class="s2 lk-cols" data-phase="INTRO" data-layout="sheet">
      <div class="lk-card s2-visual">
        <div class="frame s2-frame">
          <div class="stage">
            <div class="s2-scene" aria-hidden="true"></div>
            <div class="hud">
              <button class="hud-btn" type="button" data-act="cc" aria-pressed="false" aria-label="Show what was said as text">${ICON.cc}</button>
            </div>
            <div class="guide" data-guide="pop"></div>
            <p class="subs" hidden></p>
            <div class="s2-pill" hidden></div>
          </div>
        </div>
      </div>
      <div class="lk-card s2-panel" hidden></div>
      <div class="sheet" hidden></div>
      <p class="sr-only" role="status" aria-live="polite"></p>
    </div>`;
  const $ = (sel) => app.querySelector(sel);
  const root = $('.s2');
  const panel = $('.s2-panel');
  const sheet = $('.sheet');
  const pill = $('.s2-pill');
  const subs = $('.subs');
  const live = $('.s2 > .sr-only');

  // The recap corridor (when it is drawn in code) is laid out at 1920 x 1080 and scaled to the stage.
  const stageEl = $('.stage');
  const fit = () => stageEl.style.setProperty('--k', stageEl.clientWidth / 1920);
  const resize = new ResizeObserver(fit);
  resize.observe(stageEl);
  fit();

  const onClick = (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled || !root.contains(btn)) return;
    onAction(btn.dataset.act, btn.dataset.value);
  };
  // Arrow keys move between the number cards, as in a radio group.
  const onKey = (e) => {
    const opt = e.target.closest('.s2-num');
    if (!opt || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    const all = [...panel.querySelectorAll('.s2-num:not(:disabled)')];
    const next = all[(all.indexOf(opt) + (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1) + all.length) % all.length];
    if (next) next.focus();
    e.preventDefault();
  };
  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onKey);

  let panelKey = '';
  let sheetKey = '';
  let pillKey = '';
  let shownFeedback = '';
  const focusIn = (box, sel) => {
    const el = box.querySelector(sel);
    if (el) el.focus({ preventScroll: true });
  };
  const card = (inner, cls = '') => `<div class="card ${cls}" role="group">${inner}</div>`;

  // ---------- the right card ----------
  const micRing = (state, label) => `
    <div class="mic" data-state="${state}">
      <svg class="mic__ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle class="mic__track" cx="50" cy="50" r="46"/>
        <circle class="mic__main" cx="50" cy="50" r="46" stroke-dasharray="${RING}" stroke-dashoffset="${RING}"/>
      </svg>
      <button class="mic__btn" type="button" data-act="ask" aria-label="${label}" ${state === 'idle' ? '' : 'disabled'}>${ICON.mic}</button>
    </div>`;
  const phrases = (sc) =>
    `<p class="s2-label" id="s2-say">${esc(COPY.sayLabel)}</p>
     <ul class="s2-phrases" aria-labelledby="s2-say">${scaffolds(sc)
       .map((p, i) => `<li><span class="s2-phrases__icon">${[ICON.again, ICON.slow, ICON.detail][i]}</span><span>${esc(p)}</span></li>`)
       .join('')}</ul>`;

  function askPanel(s) {
    const sc = SCENES[s.sceneIndex];
    const btn = (act, label, primary = false) => `<button class="btn ${primary ? 'btn--primary' : 'btn--ghost'}" type="button" data-act="${act}">${esc(label)}</button>`;
    let controls;
    if (s.phase === P.MIC_FALLBACK) {
      controls = `<p class="s2-nomic">${esc(SHARED.noMic)}</p>
        <div class="s2-row">${btn('skip', 'Skip')}${btn('self-asked', 'I’ve asked', true)}</div>`;
    } else {
      const [left, ring, right, status] = {
        [P.ASK_READY]: [btn('skip', 'Skip'), micRing('idle', 'Ask. Start recording'), '', '<p class="mic-status s2-micword">Tap the microphone to ask</p>'],
        [P.MIC_PERMISSION]: [btn('cancel', 'Cancel'), micRing('starting', 'Opening the microphone'), '', '<p class="mic-status s2-micword">Opening the microphone…</p>'],
        [P.RECORDING]: [btn('cancel', 'Cancel'), micRing('rec', 'Recording'), btn('done', 'Done', true), `<p class="mic-status" data-state="rec"><i class="mic-dot" aria-hidden="true"></i><span>Recording · ${Math.round(RECORD_CAP_MS / 1000)}</span></p>`],
      }[s.phase];
      controls = `<div class="s2-microw"><span class="s2-microw__side">${left}</span>${ring}<span class="s2-microw__side">${right}</span></div>${status}`;
    }
    return `<div class="s2-ask">${phrases(sc)}<div class="s2-askbar">${controls}</div></div>`;
  }

  function checkPanel(s, v) {
    const sc = SCENES[s.sceneIndex];
    const resolved = s.result === 'correct' || s.result === 'explained';
    const locked = s.phase !== P.CHECK_READY;
    const nums = sc.options
      .map((o) => {
        const tried = s.tried.includes(o);
        const right = o === sc.correct && s.result === 'correct';
        const answer = o === sc.correct && s.result === 'explained';
        const wrong = tried && o !== sc.correct;
        const tag = right ? `${ICON.check}Correct` : answer ? `${ICON.check}Answer` : wrong ? `${ICON.retry}Not this one` : '';
        return `<button class="s2-num${right ? ' is-right' : answer ? ' is-answer' : wrong ? ' is-wrong' : ''}" type="button" role="radio" aria-checked="${right || answer}" data-act="answer" data-value="${o}" ${locked || wrong || resolved ? 'disabled' : ''}>
          <b>${o}</b><small>${tag}</small></button>`;
      })
      .join('');
    const slowOn = canReplaySlow(s) && s.phase !== P.SLOW_READY;
    return `<div class="s2-check">
      <p class="s2-label" id="s2-pick">${esc(COPY.numberLabel)}</p>
      <div class="s2-nums" role="radiogroup" aria-labelledby="s2-pick" aria-describedby="s2-q"><span class="sr-only" id="s2-q">${esc(sc.question)}</span>${nums}</div>
      <div class="s2-slowrow">
        <span class="s2-slowrow__label">${esc(COPY.slowLabel)}</span>
        <button class="btn btn--ghost s2-slow${v.slowBusy ? ' is-playing' : ''}${v.hinted && !resolved ? ' is-hinted' : ''}" type="button" data-act="replay-slow" ${slowOn ? '' : 'disabled'} aria-label="Play the slow version again">${ICON.slow}${esc(COPY.slow)}</button>
      </div></div>`;
  }

  function drawPanel(s, v) {
    const asking = ASKING.has(s.phase);
    const key = asking ? ['ask', s.phase, s.sceneIndex, s.attemptId].join('|') : ['check', s.phase, s.sceneIndex, s.attemptId, s.tried.join(), s.result, v.slowBusy, v.hinted].join('|');
    if (key === panelKey) return;
    const prevPhase = panelKey.split('|').slice(0, 4).join('|');
    const hadFocus = panel.contains(document.activeElement) ? document.activeElement : null;
    const was = hadFocus && { act: hadFocus.dataset.act, value: hadFocus.dataset.value };
    panel.innerHTML = asking ? askPanel(s) : checkPanel(s, v);
    panel.dataset.kind = asking ? 'ask' : 'check';
    // keep the keyboard on the main control of each screen
    const want = { [P.ASK_READY]: '[data-act="ask"]', [P.RECORDING]: '[data-act="done"]', [P.MIC_FALLBACK]: '[data-act="self-asked"]', [P.CHECK_READY]: '.s2-num:not(:disabled)' }[s.phase];
    const fresh = key.split('|').slice(0, 4).join('|') !== prevPhase;
    if (was?.act) focusIn(panel, `[data-act="${was.act}"]${was.value ? `[data-value="${was.value}"]` : ''}:not(:disabled)`);
    if (fresh && want && !panel.contains(document.activeElement)) focusIn(panel, want);
    panelKey = key;
  }

  // ---------- the card over the corridor ----------
  function drawSheet(s, v) {
    const kind = s.phase;
    const fresh = sheetKey !== kind;
    if (kind === P.INTRO) {
      if (fresh) {
        sheet.innerHTML = withGuide(card(
          `<h1 class="title">${esc(TITLE)}</h1>
           <p class="lead s2-narration"><span class="s2-narration__bars">${bars}</span>${esc(NARRATION.text)}</p>
           <div class="actions"><button class="btn btn--primary btn--big" type="button" data-act="start">${ICON.play}Start</button></div>`,
          'card--wide s2-intro',
        ));
      }
      const go = sheet.querySelector('.actions');
      sheet.querySelector('.s2-narration').classList.toggle('is-waiting', s.intro === 'ready');
      sheet.querySelector('.s2-narration').classList.toggle('is-playing', s.intro === 'playing' || !!v.narrating);
      go.hidden = s.intro !== 'ready'; // the one Start: sound needs a tap to begin
      if (fresh && s.intro === 'ready') focusIn(sheet, '[data-act="start"]');
    } else if (kind === P.TEACH) {
      if (fresh) {
        sheet.innerHTML = card(
          `<h2 class="card__title">Three ways to ask</h2>
           <ul class="s2-teach">${TEACH.map(
             (t, i) => `<li style="--i:${i}"><button type="button" class="s2-teach__btn" data-act="teach-play" data-value="${t.id}" aria-label="Hear it: ${esc(t.phrase)}">
               <span class="s2-teach__icon">${ICON[t.icon]}</span><span class="s2-teach__text"><b>${esc(t.phrase)}</b><small>${esc(t.when)}</small></span><span class="s2-teach__play">${ICON.speaker}</span></button></li>`,
           ).join('')}</ul>`,
          'card--wide s2-teachcard',
        );
      }
      sheet.querySelectorAll('.s2-teach__btn').forEach((b) => b.classList.toggle('is-playing', v.teachBusy === b.dataset.value));
    } else if (kind === P.COMPLETE && fresh) {
      sheet.innerHTML = withGuide(card(`<h2 class="card__title">Great!</h2><p class="lead">${esc(SHARED.complete.text.replace(/^Great!\s*/, ''))}</p>
        <div class="actions actions--row"><button class="btn btn--ghost" type="button" data-act="replay">${ICON.retry}Play again</button><button class="btn btn--primary" type="button" data-act="exit">Continue</button></div>`, 'card--wide s2-done'));
      focusIn(sheet, '[data-act="exit"]');
    }
    sheetKey = kind;
  }

  // ---------- the label over a playing scene ----------
  function drawPill(s) {
    const fast = s.phase === P.FAST_READY || s.phase === P.FAST_PLAYING;
    const slow = s.phase === P.SLOW_PLAYING || s.phase === P.SLOW_READY;
    const key = fast || slow ? s.phase : '';
    if (key === pillKey) return;
    pillKey = key;
    pill.hidden = !key;
    if (!key) return (pill.innerHTML = '');
    const sounding = s.phase === P.FAST_PLAYING || s.phase === P.SLOW_PLAYING;
    pill.dataset.kind = fast ? 'fast' : 'slow';
    pill.innerHTML = `<span class="s2-pill__icon${sounding ? ' is-playing' : ''}" aria-hidden="true">${fast ? ICON.speaker : ICON.slow}</span>
      <span class="s2-tag s2-tag--${fast ? 'fast' : 'slow'}">${fast ? 'Fast' : 'Slow'}</span>
      <span class="s2-pill__text">${s.phase === P.FAST_READY ? esc(COPY.fastWait) : sounding ? `${bars}${esc(COPY.listening)}` : ''}</span>`;
  }

  return {
    lesson,
    sceneRoot: $('.s2-scene'),
    announce(text) {
      live.textContent = '';
      requestAnimationFrame(() => (live.textContent = text));
    },
    setCaptions(on) {
      $('[data-act="cc"]').setAttribute('aria-pressed', String(on));
    },
    /** A line of text over the picture: the speaker's words, when captions are on or there is no sound. */
    subtitle(line) {
      subs.hidden = !line;
      subs.innerHTML = line ? `${line.label ? `<b>${esc(line.label)}</b> ` : ''}${esc(line.text)}${line.note ? ` <em>${esc(line.note)}</em>` : ''}` : '';
    },
    /** The Hint button: the hint goes in the feedback bar (the slow speaker is marked through v.hinted). */
    hint(text) {
      lesson.feedback('fix', text, 'Hint');
    },
    /** The recording ring (0..1) and the seconds left. */
    setRing(part, msLeft) {
      const ring = panel.querySelector('.mic__main');
      if (!ring) return;
      ring.style.strokeDashoffset = RING * (1 - part);
      const span = panel.querySelector('.mic-status span');
      const text = `Recording · ${Math.max(1, Math.ceil(msLeft / 1000))}`;
      if (span && span.textContent !== text) span.textContent = text;
    },

    /** Draws the screen for this session. v holds things that are not progress (what is sounding). */
    render(s, v = {}) {
      const layout = layoutOf(s.phase);
      root.dataset.phase = s.phase;
      root.dataset.layout = layout;

      // header: one dot per place (done green, the one in hand a long bar)
      lesson.setStep(inScene(s) ? s.sceneIndex : -1, s.phase === P.COMPLETE ? SCENES.length : s.completedScenes.length);
      lesson.instruction(instructionFor(s));
      lesson.showHint(s.wrongCount === 1 && !s.result && (s.phase === P.CHECK_READY || s.phase === P.WRONG_HINT));
      lesson.setListen(!!v.canListen);
      lesson.setListening(!!v.listening);

      // feedback: in the bar at the bottom, words and an icon, never colour alone
      const fb = feedbackFor(s);
      const key = fb ? `${fb.kind}|${fb.title || ''}|${fb.text}` : '';
      if (key !== shownFeedback) {
        shownFeedback = key;
        if (fb) lesson.feedback(fb.kind, fb.text, fb.title);
        else lesson.clearFeedback();
      }

      sheet.hidden = layout !== 'sheet';
      if (layout === 'sheet') drawSheet(s, v);
      else if (sheetKey) {
        sheet.innerHTML = '';
        sheetKey = '';
      }
      panel.hidden = layout !== 'cols';
      if (layout === 'cols') drawPanel(s, v);
      else if (panelKey) {
        panel.innerHTML = '';
        panelKey = '';
      }
      drawPill(s);
    },
    destroy() {
      resize.disconnect();
      root.removeEventListener('click', onClick);
      root.removeEventListener('keydown', onKey);
    },
  };
}

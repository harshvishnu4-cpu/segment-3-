// The page around the map and the HTML over it. The frame is the shared lesson
// kit (shared/lesson/lesson.js) in its formats layout (LAYOUT-FORMATS, grid G3
// "board line + plan"): the header holds Back, one progress dot per decision,
// the stage icon, the title, Hint, Pause (with "Start again"), Listen and the
// stage timer; feedback ("That's it!", "Not quite", "Here it is") is the kit's
// toast at the top. The body, top to bottom: the navy board line (what to do,
// and Ask again), the task line (how to move), and the plan: the game across
// the whole width (the map with its signs, room boards, stars, the ending
// pictures and end card) with Ananya's four walking buttons floating in its
// bottom-right corner (under the game, on phones).

import { gsap as GSAP } from '../../lib/gsap.min.js';
import { createLesson, readTime, popPose } from '../../../shared/lesson/lesson.js';

const ART = new URL('../assets/art/stage3/', import.meta.url);
const gsap = () => GSAP;

const ICON = {
  speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.500 3.640A1 1 0 0 0 7 4.5z"/></svg>',
  // The four walking arrows: she walks the way each one points on the screen.
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V5"/><path d="M6 11l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v15"/><path d="M6 13l6 6 6-6"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5"/><path d="M11 6l-6 6 6 6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15"/><path d="M13 6l6 6-6 6"/></svg>',
  star: '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.700 4.600 1.100 6.500L12 17.400 6.200 20.500l1.100-6.500L2.600 9.400l6.500-.9z"/></svg>',
};

const h = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};

// The guide's words on its first line: "That's it!" already says the praise.
const PRAISE = /^(That’s right!|Good!|Well done!|Great!|Excellent!)\s*/;
export const praiseless = (text) => text.replace(PRAISE, '');

export function createUI(root, { rooms, signs, reduced, coarse, lessonOptions }) {
  const lesson = createLesson(root, {
    // Segment 5's look; the game keeps its own task bar (with Ask again in it), restyled as Segment 5's question bar
    title: 'Find Room 12', steps: 7, format: 'formats', look: 'seg5', instructionBar: false, icon: './src/assets/art/path/room-12.svg', ...lessonOptions,
  });
  lesson.body.innerHTML = `
    <div class="g3 lk-g3">
      <div class="lk-boardline g3-board">
        <span class="lk-boardline__tag">Your task</span>
        <p class="lk-boardline__text" data-lk-instr hidden></p>
        <button class="g3-ask ask" type="button" disabled>${ICON.speaker}<span>Ask again</span></button>
      </div>
      <p class="lk-task g3-task pad-tip"></p>
      <div class="g3-plan">
      <div class="g3-visual">
        <section class="stage" aria-label="Find Room 12: a listening game">
          <canvas class="map" aria-hidden="true"></canvas>
          <div class="layer signs" aria-hidden="true"></div>
          <div class="layer boards"></div>
          <div class="letterbox top"></div>
          <div class="letterbox bottom"></div>
          <div class="hud">
            <div class="stars" role="img" aria-label="0 of 3 stars">${ICON.star.repeat(3)}</div>
            <div class="transcript" hidden></div>
          </div>
          <div class="joy" aria-hidden="true"><div class="joy-knob"></div></div>
          <div class="blackcut"></div>
          <div class="end" hidden>
            <div class="end-fallback"></div>
            <img class="end-1" alt="Ananya walks into the registration office, smiling, holding her folder. A staff member at the desk greets her.">
            <img class="end-2" alt="Ananya hands her registration form to the staff member at the desk.">
            <div class="endcard lk-pop" role="status" hidden>
              <img class="lk-pop__sw" src="${popPose('excited')}" alt="" width="200" height="200">
              <h2 class="title lk-pop__title">Segment 3 complete!</h2>
              <p class="lk-pop__text">Ananya found Room 12. You can ask again when you miss something, then follow the directions in order.</p>
              <div class="lk-pop__actions"><button class="lk-btn continue" type="button" hidden><span>Continue</span>${ICON.play}</button></div>
            </div>
          </div>
          <div class="no3d" hidden>This game needs 3D graphics, which this device or browser has turned off.</div>
          <div class="sr-only" aria-live="polite"></div>
        </section>
      </div>
      <div class="g3-moves">
        <p class="g3-moves__label" id="g3-moves-label">Guide Ananya</p>
        <div class="pad is-locked" role="group" aria-labelledby="g3-moves-label">
          <div class="pad-grid">
            <div class="pad-item" data-at="walk"><button class="pad-btn" type="button" data-key="ArrowUp" aria-label="Walk forward" tabindex="-1">${ICON.up}<span class="pad-cap">Forward</span></button></div>
            <div class="pad-item" data-at="left"><button class="pad-btn" type="button" data-key="ArrowLeft" aria-label="Walk left" tabindex="-1">${ICON.left}<span class="pad-cap">Left</span></button></div>
            <div class="pad-item" data-at="round"><button class="pad-btn" type="button" data-key="ArrowDown" aria-label="Walk back" tabindex="-1">${ICON.down}<span class="pad-cap">Back</span></button></div>
            <div class="pad-item" data-at="right"><button class="pad-btn" type="button" data-key="ArrowRight" aria-label="Walk right" tabindex="-1">${ICON.right}<span class="pad-cap">Right</span></button></div>
          </div>
        </div>
      </div>
      </div>
    </div>`;

  const $ = (sel) => root.querySelector(sel);
  const stage = $('.stage');
  const el = {
    stage, canvas: $('canvas.map'), hud: $('.hud'), joy: $('.joy'),
    wrap: $('.g3'), card: $('.g3-visual'), moves: $('.g3-moves'),
    back: $('.lk-back'),
    stars: $('.stars'), transcript: $('.transcript'),
    pad: $('.pad'), padTip: $('.pad-tip'),
    ask: $('.ask'),
    end: $('.end'), end1: $('.end-1'), end2: $('.end-2'), endFallback: $('.end-fallback'),
    endcard: $('.endcard'), cont: $('.continue'),
    bars: [...root.querySelectorAll('.letterbox')], black: $('.blackcut'),
    no3d: $('.no3d'), live: stage.querySelector('.sr-only'),
    signLayer: $('.layer.signs'), boardLayer: $('.layer.boards'),
  };
  const padBtn = Object.fromEntries([...el.pad.querySelectorAll('.pad-btn')].map((b) => [b.dataset.key, b]));

  // Landmark signs and room boards are page elements placed over the map each frame.
  const signEls = {};
  for (const name of Object.keys(signs)) {
    const s = h(`<div class="sign" hidden>${name}</div>`);
    el.signLayer.append(s);
    signEls[name] = s;
  }
  const boardEls = {};
  for (const room of rooms) {
    const b = h(`<div class="board" hidden><span>${room.label}</span></div>`);
    el.boardLayer.append(b);
    boardEls[room.id] = b;
  }

  const hideBars = () => { gsap().set(el.bars[0], { yPercent: -101 }); gsap().set(el.bars[1], { yPercent: 101 }); };
  hideBars();

  let clearMsg = null;   // cancels the wait that clears the feedback bar
  let pointAt = null;    // the walking button the hint is pointing at
  const starEls = [...el.stars.querySelectorAll('.star')];

  const ui = {
    lesson,
    el,
    signEls, boardEls,

    say(text) { el.live.textContent = ''; requestAnimationFrame(() => { el.live.textContent = text; }); },

    // The feedback bar. kind: 'plain' (the narrator's line) | 'right' | 'wrong' | 'shown' (the answer, after two misses).
    // Goes after it has had time to be read, unless hold is set.
    // say: { times, now } marks each word as the narrator says it (Segment 5's look);
    // for a right turning her praise ("That's right!") is the sheet's title
    message(kind, text, { hold = false, title, say = null } = {}) {
      clearMsg?.();
      clearMsg = null;
      const k = { right: 'good', wrong: 'fix', shown: 'shown', hint: 'info' }[kind] || 'info';
      let words = text;
      let head = title;
      let timed = say;
      if (kind === 'right') {
        words = praiseless(text);
        const praise = text.slice(0, text.length - words.length).trim();
        if (praise && lesson.seg5) head = praise;
        const skip = praise ? praise.split(/\s+/).length : 0;
        if (say?.times) timed = { ...say, times: say.times.slice(skip) };
      }
      lesson.feedback(k, words, head, timed);
      ui.say(text);
      if (!hold) clearMsg = lesson.after(readTime(text), ui.clearMessage);
    },
    releaseMessage(after = 1200) {
      clearMsg?.();
      clearMsg = lesson.after(after, ui.clearMessage);
    },
    clearMessage() { clearMsg?.(); clearMsg = null; lesson.clearFeedback(); },

    setStars(n, pop = false) {
      starEls.forEach((s, i) => {
        const on = i < n;
        const was = s.classList.contains('is-on');
        s.classList.toggle('is-on', on);
        if (on && !was && pop && !reduced) {
          gsap().fromTo(s, { scale: 1 }, { scale: 1.5, duration: 0.16, ease: 'power2.out', yoyo: true, repeat: 1, transformOrigin: '50% 50%' });
        }
      });
      el.stars.setAttribute('aria-label', `${n} of 3 stars`);
    },

    showSign(name, on) { signEls[name].hidden = !on; },
    showBoards(on) { for (const b of Object.values(boardEls)) b.hidden = !on; },
    markBoard(id, state) {
      const b = boardEls[id];
      b.classList.toggle('is-right', state === 'right');
      b.classList.toggle('is-wrong', state === 'wrong');
      b.classList.toggle('is-hint', state === 'hint');
      if (state === 'wrong' && !reduced) {
        // Shake the label inside the board, so it never fights the board's own placing.
        gsap().fromTo(b.firstElementChild, { x: -6 }, { x: 0, duration: 0.45, ease: 'elastic.out(1.2, 0.25)' });
      }
    },
    clearBoards() { for (const id of Object.keys(boardEls)) ui.markBoard(id, null); },

    // Put an overlay element so its bottom centre sits on a stage position.
    put(node, x, y, visible = true) {
      node.style.visibility = visible ? '' : 'hidden';
      if (visible) node.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
    },

    setAsk(open) { el.ask.disabled = !open; },

    // The walking buttons: always in their card, open only while the learner steers.
    showPad(on) { el.pad.classList.toggle('is-locked', !on); if (!on) { el.pad.classList.remove('is-guiding'); ui.point(null); } },
    lockPad(on) { el.pad.classList.toggle('is-locked', on); },
    // The guide: the buttons pop up one after another and one line of help shows.
    guide(on, tip = '') {
      el.pad.classList.toggle('is-guiding', on);
      if (!on) return;
      if (tip) el.padTip.textContent = tip;
      if (reduced) return;
      const items = el.pad.querySelectorAll('.pad-item');
      gsap().fromTo(items, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.8)', stagger: 0.1, overwrite: true });
      gsap().fromTo(el.pad.querySelectorAll('.pad-btn svg'), { scale: 1 }, { scale: 1.3, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 3, stagger: 0.26, delay: 0.6, transformOrigin: '50% 50%', overwrite: true });
    },
    tip(text) { el.padTip.textContent = text; },
    // The hint points at one walking button (key: ArrowUp, ArrowLeft …), or none.
    point(key) {
      if (pointAt) padBtn[pointAt]?.classList.remove('is-hint');
      pointAt = key || null;
      if (pointAt) padBtn[pointAt]?.classList.add('is-hint');
    },
    get pointing() { return pointAt; },
    transcript(text) { el.transcript.hidden = !text; if (text) el.transcript.textContent = text; },

    cinema(on) {
      el.hud.classList.toggle('is-cinema', on);
      el.moves.classList.toggle('is-cinema', on);
      const d = reduced ? 0 : 0.6;
      gsap().to(el.bars[0], { yPercent: on ? 0 : -101, duration: d, ease: 'power2.out', overwrite: true });
      gsap().to(el.bars[1], { yPercent: on ? 0 : 101, duration: d, ease: 'power2.out', overwrite: true });
    },
    black(opacity, seconds) {
      return new Promise((resolve) => {
        gsap().to(el.black, { opacity, duration: reduced ? 0 : seconds, ease: 'power1.inOut', overwrite: true, onComplete: resolve, onInterrupt: resolve });
      });
    },

    // The ending pictures. step 1: first picture, step 2: second picture.
    async showEnd(step, seconds) {
      const d = reduced ? 0 : seconds;
      if (step === 1) {
        el.wrap.classList.add('is-ending'); // the moves card goes; the pictures take the whole width
        el.end.hidden = false;
        el.endcard.hidden = true; // the pop-up comes after the pictures and her words
        el.cont.hidden = true;
        gsap().set([el.end1, el.end2, el.endFallback], { opacity: 0 });
        const target = el.end1.dataset.failed ? el.endFallback : el.end1;
        await gsap().to(target, { opacity: 1, duration: d, ease: 'power1.out' });
      } else {
        if (el.end2.dataset.failed) return;
        await gsap().to(el.end2, { opacity: 1, duration: d, ease: 'power1.out' });
      }
    },
    // "Segment 3 complete!": the Figma pop-up card (Swiftee excited) over the last picture
    showContinue() { el.endcard.hidden = false; el.cont.hidden = false; el.cont.focus({ preventScroll: true }); },
    hideEnd() {
      el.wrap.classList.remove('is-ending');
      el.end.hidden = true;
      gsap().set([el.end1, el.end2, el.endFallback], { opacity: 0 });
    },

    no3d() { el.hud.hidden = true; el.canvas.hidden = true; el.moves.hidden = true; el.no3d.hidden = false; },

    resetAll() {
      ui.clearMessage();
      ui.setStars(0);
      for (const name of Object.keys(signEls)) ui.showSign(name, false);
      ui.showBoards(false);
      ui.clearBoards();
      ui.showPad(false);
      ui.transcript('');
      ui.hideEnd();
      gsap().killTweensOf([el.black, ...el.bars]);
      gsap().set(el.black, { opacity: 0 });
      hideBars();
      el.hud.classList.remove('is-cinema');
      el.moves.classList.remove('is-cinema');
    },
  };
  ui.tip(coarse ? 'Hold an arrow to walk Ananya that way.' : 'Hold an arrow, or an arrow key, to walk Ananya that way.');

  // Load the ending pictures ahead of time; fall back to a plain backdrop if missing.
  for (const [img, file] of [[el.end1, 'registration-1-arrives.webp'], [el.end2, 'registration-2-hands-over.webp']]) {
    img.onerror = () => { img.dataset.failed = '1'; img.hidden = true; };
    img.decoding = 'async';
    img.src = new URL(file, ART).href;
  }

  return ui;
}

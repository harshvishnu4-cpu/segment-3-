// All the HTML over the map: top bar, goal, stars, message, buttons, signs,
// room boards, start card, ending pictures and end card.

import { gsap as GSAP } from '../../lib/gsap.min.js';

const ART = new URL('../assets/art/stage3/', import.meta.url);
const gsap = () => GSAP;

const ICON = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  bubble: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
  reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v5h5"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.500 3.640A1 1 0 0 0 7 4.5z"/></svg>',
  walk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V5"/><path d="M6 11l6-6 6 6"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 20v-7a4 4 0 0 0-4-4H5"/><path d="M9 5L5 9l4 4"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 20v-7a4 4 0 0 1 4-4h8"/><path d="M15 5l4 4-4 4"/></svg>',
  round: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 20V10a5 5 0 0 1 10 0v8"/><path d="M13 14l4 4 4-4"/></svg>',
  star: '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.700 4.600 1.100 6.500L12 17.400 6.200 20.500l1.100-6.500L2.600 9.400l6.500-.9z"/></svg>',
};

const h = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};

export function createUI(root, { rooms, signs, reduced }) {
  root.innerHTML = '';
  const topbar = h(`
    <header class="topbar">
      <button class="tb-back" type="button" aria-label="Back">${ICON.back}<span>Back</span></button>
      <div class="tb-title">${ICON.bubble}<span>Find Room 12</span></div>
    </header>`);
  const panel = h(`
    <div class="panel"><div class="panel-fit">
      <section class="stage" aria-label="Find Room 12: a listening game">
        <canvas class="map" aria-hidden="true"></canvas>
        <div class="layer signs" aria-hidden="true"></div>
        <div class="layer boards"></div>
        <div class="letterbox top"></div>
        <div class="letterbox bottom"></div>
        <div class="hud">
          <div class="goal">Help Ananya reach <b>Room 12</b></div>
          <div class="stars" role="img" aria-label="0 of 3 stars">${ICON.star.repeat(3)}</div>
          <div class="msg" hidden></div>
          <div class="transcript" hidden></div>
          <div class="pad" hidden>
            <div class="pad-tip"></div>
            <div class="pad-row">
              <div class="pad-item"><span class="pad-cap">Turn left</span><button class="pad-btn" type="button" data-key="ArrowLeft" aria-label="Turn left" tabindex="-1">${ICON.left}</button></div>
              <div class="pad-item"><span class="pad-cap">Walk</span><button class="pad-btn" type="button" data-key="ArrowUp" aria-label="Walk forward" tabindex="-1">${ICON.walk}</button></div>
              <div class="pad-item"><span class="pad-cap">Turn right</span><button class="pad-btn" type="button" data-key="ArrowRight" aria-label="Turn right" tabindex="-1">${ICON.right}</button></div>
              <div class="pad-item pad-gap"><span class="pad-cap">Turn round</span><button class="pad-btn" type="button" data-key="ArrowDown" aria-label="Turn round" tabindex="-1">${ICON.round}</button></div>
            </div>
          </div>
          <button class="btn reset" type="button" disabled>${ICON.reset}<span>Reset</span></button>
          <button class="btn ask" type="button" disabled>${ICON.speaker}<span>Ask again</span></button>
        </div>
        <div class="joy" aria-hidden="true"><div class="joy-knob"></div></div>
        <div class="blackcut"></div>
        <div class="veil">
          <div class="startcard">
            <h1 class="title">Help Ananya find Room 12</h1>
            <p>Listen to the Senior’s directions. Then walk Ananya through the corridors.</p>
            <button class="pill-dark start" type="button"><span class="disc">${ICON.play}</span><span>Start</span></button>
          </div>
        </div>
        <div class="end" hidden>
          <div class="end-fallback"></div>
          <img class="end-1" alt="Ananya walks into the registration office, smiling, holding her folder. A staff member at the desk greets her.">
          <img class="end-2" alt="Ananya hands her registration form to the staff member at the desk.">
          <div class="endcard">
            <div class="endstars" role="img" aria-label="3 of 3 stars">${ICON.star.repeat(3)}</div>
            <h2 class="title">Registration Room Found!</h2>
            <button class="pill-dark continue" type="button" hidden><span>Continue</span>${ICON.play}</button>
          </div>
        </div>
        <div class="no3d" hidden>This game needs 3D graphics, which this device or browser has turned off.</div>
        <div class="sr-only" aria-live="polite"></div>
      </section>
    </div></div>`);
  root.append(topbar, panel);

  const $ = (sel) => panel.querySelector(sel);
  const stage = $('.stage');
  const el = {
    stage, canvas: $('canvas.map'), hud: $('.hud'), joy: $('.joy'),
    back: topbar.querySelector('.tb-back'),
    goal: $('.goal'), stars: $('.stars'), msg: $('.msg'), transcript: $('.transcript'),
    pad: $('.pad'), padTip: $('.pad-tip'),
    reset: $('.btn.reset'), ask: $('.btn.ask'),
    veil: $('.veil'), start: $('.start'),
    end: $('.end'), end1: $('.end-1'), end2: $('.end-2'), endFallback: $('.end-fallback'),
    endcard: $('.endcard'), cont: $('.continue'),
    bars: [...panel.querySelectorAll('.letterbox')], black: $('.blackcut'),
    no3d: $('.no3d'), live: $('.sr-only'),
    signLayer: $('.layer.signs'), boardLayer: $('.layer.boards'),
  };
  el.endcard.querySelectorAll('.star').forEach((s) => s.classList.add('is-on'));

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

  let msgTimer = 0;
  const starEls = [...el.stars.querySelectorAll('.star')];

  const ui = {
    el,
    signEls, boardEls,

    say(text) { el.live.textContent = ''; requestAnimationFrame(() => { el.live.textContent = text; }); },

    // kind: 'plain' | 'right' | 'wrong'. Goes away after 3.6 s unless hold is set.
    message(kind, text, { hold = false } = {}) {
      clearTimeout(msgTimer);
      el.msg.className = 'msg' + (kind === 'right' ? ' is-right' : kind === 'wrong' ? ' is-wrong' : '');
      el.msg.textContent = text;
      el.msg.hidden = false;
      ui.say(text);
      if (!hold) msgTimer = setTimeout(ui.clearMessage, 3600);
    },
    releaseMessage(after = 1200) {
      clearTimeout(msgTimer);
      msgTimer = setTimeout(ui.clearMessage, after);
    },
    clearMessage() { clearTimeout(msgTimer); el.msg.hidden = true; },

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
    setReset(open) { el.reset.disabled = !open; },

    // The walking buttons. They appear when the learner takes over.
    showPad(on) { el.pad.hidden = !on; if (!on) el.pad.classList.remove('is-guiding', 'is-locked'); },
    lockPad(on) { el.pad.classList.toggle('is-locked', on); },
    // The guide: a caption over each button and one line of help, with the
    // buttons popping up one after another.
    guide(on, tip = '') {
      el.pad.classList.toggle('is-guiding', on);
      if (!on) return;
      el.padTip.textContent = tip;
      if (reduced) return;
      const items = el.pad.querySelectorAll('.pad-item');
      gsap().fromTo(items, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.8)', stagger: 0.12, overwrite: true });
      gsap().fromTo(el.pad.querySelectorAll('.pad-btn svg'), { scale: 1 }, { scale: 1.3, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 3, stagger: 0.28, delay: 0.7, transformOrigin: '50% 50%', overwrite: true });
    },
    transcript(text) { el.transcript.hidden = !text; if (text) el.transcript.textContent = text; },

    showStart(on, focus = false) { el.veil.hidden = !on; if (on && focus) el.start.focus({ preventScroll: true }); },

    cinema(on) {
      el.hud.classList.toggle('is-cinema', on);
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
        el.end.hidden = false;
        el.cont.hidden = true;
        gsap().set([el.end1, el.end2, el.endFallback], { opacity: 0 });
        const target = el.end1.dataset.failed ? el.endFallback : el.end1;
        await gsap().to(target, { opacity: 1, duration: d, ease: 'power1.out' });
      } else {
        if (el.end2.dataset.failed) return;
        await gsap().to(el.end2, { opacity: 1, duration: d, ease: 'power1.out' });
      }
    },
    showContinue() { el.cont.hidden = false; el.cont.focus({ preventScroll: true }); },
    hideEnd() {
      el.end.hidden = true;
      gsap().set([el.end1, el.end2, el.endFallback], { opacity: 0 });
    },

    no3d() { el.veil.hidden = true; el.hud.hidden = true; el.canvas.hidden = true; el.no3d.hidden = false; },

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
    },
  };

  // Load the ending pictures ahead of time; fall back to a plain backdrop if missing.
  for (const [img, file] of [[el.end1, 'registration-1-arrives.webp'], [el.end2, 'registration-2-hands-over.webp']]) {
    img.onerror = () => { img.dataset.failed = '1'; img.hidden = true; };
    img.decoding = 'async';
    img.src = new URL(file, ART).href;
  }

  return ui;
}

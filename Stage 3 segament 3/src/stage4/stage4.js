// Stage 4: "The Senior's Directions" — a short story with one decision.
// Scenes: intro → Part A (fast directions) → decision → guess (wrong way, try
// again) or ask → Part B (Ananya asks, clear directions) → closing → next.
import '@fontsource-variable/outfit';
import '../styles/stage4.css';
import { gsap } from 'gsap';
import * as Motion from '../ui/motion.js';
import { icons } from '../ui/icons.js';
import { markDone, COVER_KEY } from '../path/stages.js';
import { LINES, NARRATOR_CLIPS, PHRASE } from './content.js';
import fastGestures from '../assets/audio/stage4/senior-fast.gestures.json';
import clearGestures from '../assets/audio/stage4/senior-clear.gestures.json';
import bgNarrator from '../assets/art/bg-narrator.webp';

const byName = (files) => Object.fromEntries(Object.entries(files).map(([p, u]) => [p.split('/').pop().replace(/\.[^.]+$/, ''), u]));
const AUDIO = byName(import.meta.glob('../assets/audio/stage4/*.mp3', { eager: true, query: '?url', import: 'default' }));
const CUES = byName(import.meta.glob('../assets/audio/stage4/*.json', { eager: true, query: '?url', import: 'default' }));
const ART = byName(import.meta.glob('../assets/art/stage4/*.webp', { eager: true, query: '?url', import: 'default' }));
// Corridor pictures: the senior talking, pointing left, gesturing right, and Ananya asking again.
const BG = { narrator: bgNarrator, corridor: ART.talk, left: ART.left, right: ART.right, asks: ART.asks, wrong: ART['wrong-way'] };
Object.values(BG).forEach((src) => (new Image().src = src)); // preload so the gesture pictures swap instantly
// each direction: the picture to show and the arrow that goes with it
const GESTURES = [['straight', 'corridor'], ['left', 'left'], ['right', 'right']];
const arrow = (d) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ARROWS = {
  straight: arrow('M24 40V10M12 22l12-12 12 12'),
  left: arrow('M34 40V24a6 6 0 0 0-6-6H10M20 8L10 18l10 10'),
  right: arrow('M14 40V24a6 6 0 0 1 6-6h18M28 8l10 10-10 10'),
};
const pause = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.500" height="14" rx="1.500" fill="currentColor"/><rect x="13.500" y="5" width="4.500" height="14" rx="1.500" fill="currentColor"/></svg>';

const root = document.getElementById('app');
root.insertAdjacentHTML('beforeend', `
<header class="topbar">
  <div class="topbar__side"><a class="tb-back" href="./path.html" aria-label="Back to the learning path">${icons.back}<span>Back</span></a></div>
  <a class="tb-place" href="./path.html" aria-label="The Senior's Directions. Go to the learning path">${icons.chat}<span>The Senior’s Directions</span></a>
  <div class="topbar__side topbar__side--end"><span class="tb-status" data-ref="status">Story</span></div>
</header>
<div class="panel"><div class="panel__body">
<div class="stage s4" data-scene="intro">
  <p class="sr-only" aria-live="polite" data-ref="live"></p>
  <div class="s4-scene" aria-hidden="true">
    <img class="s4-bg" data-ref="bg" alt="" draggable="false">
    <img class="s4-bg s4-bg--next" data-ref="bg2" alt="" draggable="false">
    <div class="s4-narrator" data-ref="narratorHost"></div>
    <span class="s4-sign" data-ref="sign" hidden>${icons.back}<span>Library</span></span>
    <span class="s4-arrow" data-ref="arrow" data-anim="pop" hidden></span>
  </div>

  <div class="hud hud--top-right">
    <button type="button" class="round-btn" data-ref="cc" aria-pressed="true" aria-label="Captions">${icons.transcript}</button>
  </div>

  <div class="bubble bubble--narrator s4-bubble-narrator" data-ref="narratorBubble" data-anim="bubble" hidden><p data-ref="narratorText"></p></div>
  <div class="bubble s4-bubble" data-ref="bubble" data-anim="bubble" hidden><p data-ref="bubbleText"></p></div>

  <button type="button" class="hero-start s4-start" data-ref="start" data-anim="pop" hidden>
    <span class="hero-start__disc">${icons.play}</span><span>Start the story</span>
  </button>

  <div class="qcard" data-ref="qcard" data-anim="card" hidden>
    <div class="qcard__head"><span class="qcard__icon">${icons.question}</span><span class="qcard__label">Ananya’s choice</span></div>
    <p class="qcard__q">Do you guess, or ask again?</p>
    <div class="choices" role="group" aria-label="Do you guess, or ask again?">
      <button type="button" class="choice tile" data-ref="guess" data-choice="guess"><span class="choice__icon">${icons.shrug}</span><span>Guess</span></button>
      <button type="button" class="choice tile" data-ref="ask" data-choice="ask"><span class="choice__icon">${icons.chat}</span><span>Ask again</span></button>
    </div>
  </div>

  <div class="sheet" data-ref="sheet" data-anim="sheet" hidden>
    <div class="sheet__inner">
      <span class="sheet__badge" data-ref="sheetBadge"></span>
      <div class="sheet__text"><p class="sheet__title" data-ref="sheetTitle"></p><p data-ref="sheetText"></p></div>
      <button type="button" class="btn go" data-ref="sheetBtn"></button>
    </div>
  </div>

  <div class="s4-next" data-ref="nextCard" data-anim="pop" hidden>
    <svg class="s4-map" viewBox="0 0 120 100" aria-hidden="true">
      <path d="M8 30l34-12 36 12 34-12v60l-34 12-36-12-34 12z" fill="#fde8b0" stroke="#e2a53a" stroke-width="3" stroke-linejoin="round"/>
      <path d="M42 18v60M78 30v60" stroke="#e2a53a" stroke-width="2.500"/>
      <path d="M22 70c14-18 30 6 44-14s20-10 26-18" fill="none" stroke="#2fae62" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9"/>
      <path d="M94 8c-8 0-14 6-14 14 0 10 14 24 14 24s14-14 14-24c0-8-6-14-14-14z" fill="#e2262d"/><circle cx="94" cy="22" r="5" fill="#fff"/>
    </svg>
    <div><p class="s4-next__title">Directions Activity</p><p>Now, help Ananya follow the directions to reach Registration (Room 12).</p></div>
  </div>

  <p class="s4-caption" data-ref="caption" hidden></p>
  <div class="s4-controls">
    <button type="button" class="round-btn" data-ref="replay" aria-label="Replay this part">${icons.replay}</button>
    <button type="button" class="round-btn" data-ref="pause" aria-label="Pause">${pause}</button>
  </div>
  <button type="button" class="btn primary stage-primary" data-ref="primary" hidden><span data-ref="primaryText">Continue</span>${icons.play}</button>
  <div class="s4-progress" aria-hidden="true"><i data-ref="bar"></i></div>
</div>
</div></div>
<div class="cover" data-ref="cover" aria-hidden="true" hidden><p class="cover__kicker"></p><p class="cover__title"></p><div class="cover__dots"></div></div>`);

const r = {};
root.querySelectorAll('[data-ref]').forEach((el) => (r[el.dataset.ref] = el));
const stage = root.querySelector('.stage');
const RM = Motion.reducedMotion();
const wait = (ms) => new Promise((res) => setTimeout(res, RM ? Math.min(ms, 60) : ms));

function show(el, visible) {
  if (el.hidden !== visible) return;
  el.hidden = !visible;
  if (visible) Motion.appear(el);
}

// ---------- narrator (same lip-synced guide as Stage 3) ----------
let rig = null;
try {
  rig = new window.Narrator(r.narratorHost, { assetBase: './assets/narrator/' });
  rig.ready.then(() => (r.narratorHost.style.aspectRatio = rig.element.style.aspectRatio)).catch(() => {
    rig = null;
    r.narratorHost.hidden = true;
  });
} catch {
  rig = null;
}

// ---------- one audio channel ----------
const own = new Audio();
own.preload = 'auto';
let current = null; // the element that is playing now (own, or the narrator's)
let run = 0; // every scene change / replay gets a new number; stale steps stop
let captionsOn = true;

function stopAudio() {
  own.pause();
  own.onended = own.onerror = own.ontimeupdate = null;
  try {
    rig?.stop();
  } catch {
    /* ignore */
  }
  current = null;
  r.bar.style.width = '0%';
}

function caption(id) {
  const line = LINES[id];
  r.caption.textContent = line ? `${line.who}: ${line.text}` : '';
  r.caption.dataset.id = id || '';
  show(r.caption, Boolean(line) && captionsOn);
  if (line) r.live.textContent = `${line.who}: ${line.text}`;
}

// Plays one clip. Resolves true when it finished, false if it was stopped or
// could not start (autoplay blocked: the Start button is then shown).
function play(id, { onTime } = {}) {
  stopAudio();
  const my = run;
  caption(id);
  setPaused(false);
  return new Promise((resolve) => {
    const done = (ok) => {
      if (my === run) r.bar.style.width = ok ? '100%' : '0%';
      resolve(ok && my === run);
    };
    const useRig = rig?.loaded && NARRATOR_CLIPS.includes(id);
    if (useRig) {
      current = rig.audio;
      rig.speak(AUDIO[id], CUES[id] || null).then(() => done(true), (err) => {
        if (err?.name === 'NotAllowedError') needGesture();
        done(false);
      });
      return;
    }
    current = own;
    own.src = AUDIO[id];
    own.onended = () => done(true);
    own.onerror = () => done(true); // a missing file never blocks the story
    own.ontimeupdate = () => onTime?.(own.currentTime);
    own.play().catch((err) => {
      if (err?.name === 'NotAllowedError') needGesture();
      done(false);
    });
  });
}

(function tick() {
  if (current && current.duration) r.bar.style.width = `${Math.min(100, (current.currentTime / current.duration) * 100)}%`;
  requestAnimationFrame(tick);
})();

function setPaused(paused) {
  r.pause.innerHTML = paused ? icons.play : pause;
  r.pause.setAttribute('aria-label', paused ? 'Play' : 'Pause');
  r.pause.dataset.paused = paused ? '1' : '';
}
r.pause.addEventListener('click', () => {
  if (!current || current.ended) return;
  if (current.paused) {
    current.play().catch(() => {});
    setPaused(false);
  } else {
    current.pause();
    setPaused(true);
  }
});
r.cc.addEventListener('click', () => {
  captionsOn = !captionsOn;
  r.cc.setAttribute('aria-pressed', String(captionsOn));
  show(r.caption, captionsOn && Boolean(r.caption.textContent));
});

// ---------- scene helpers ----------
let bgKey = null;
function setBg(key, duration = 0.5) {
  if (key === bgKey) return;
  bgKey = key;
  gsap.killTweensOf(r.bg2);
  if (RM) {
    r.bg.src = BG[key];
    return;
  }
  // cross-fade to the new picture
  r.bg2.src = BG[key];
  gsap.fromTo(r.bg2, { opacity: 0 }, {
    opacity: 1, duration, ease: 'power1.out',
    onComplete() {
      r.bg.src = BG[key];
      gsap.set(r.bg2, { opacity: 0 });
    },
  });
}
function bubble(kind, text) {
  show(r.bubble, false);
  if (!kind) return;
  r.bubble.className = `bubble s4-bubble s4-bubble--${kind}`;
  r.bubbleText.textContent = text;
  show(r.bubble, true);
}
function narratorSays(text) {
  show(r.narratorBubble, false);
  if (!text) return;
  r.narratorText.textContent = text;
  show(r.narratorBubble, true);
}
function primary(label, enabled) {
  show(r.primary, Boolean(label));
  if (label) r.primaryText.textContent = label;
  const was = !r.primary.disabled;
  r.primary.disabled = !enabled;
  if (label && enabled && !was) Motion.unlock(r.primary);
}
function sheet(kind, title, text, button) {
  show(r.sheet, false);
  if (!kind) return;
  r.sheet.dataset.choice = kind;
  r.sheetBadge.innerHTML = kind === 'ask' ? icons.check : icons.info;
  r.sheetTitle.textContent = title;
  r.sheetText.textContent = text;
  r.sheetBtn.textContent = button;
  show(r.sheet, true);
}
// The senior's gestures follow his words: at each time the picture changes
// to that pose and the matching arrow pops in beside him.
function gestureTrack(times) {
  let step = -1;
  return (t) => {
    while (step + 1 < GESTURES.length && t >= times[GESTURES[step + 1][0]]) {
      step += 1;
      const [dir, bg] = GESTURES[step];
      setBg(bg, 0.18);
      r.arrow.innerHTML = ARROWS[dir];
      r.arrow.dataset.dir = dir;
      r.arrow.hidden = true;
      show(r.arrow, true);
    }
  };
}

function clearScene() {
  bubble(null);
  narratorSays(null);
  sheet(null);
  show(r.qcard, false);
  show(r.arrow, false);
  show(r.sign, false);
  show(r.nextCard, false);
  show(r.start, false);
  primary(null);
  r.ask.className = r.guess.className = 'choice tile';
  r.ask.disabled = r.guess.disabled = false;
}

// ---------- the story ----------
let scene = 'intro';
let pending = null; // what to do when the learner taps Start after autoplay was blocked
function needGesture() {
  pending = scene;
  run += 1;
  stopAudio();
  clearScene();
  caption(null);
  show(r.start, true);
}

const SCENES = {
  async intro(my) {
    setBg('narrator');
    r.narratorHost.hidden = !rig;
    r.status.textContent = 'Story';
    narratorSays(LINES.intro.text);
    primary('Continue', false);
    if (!(await play('intro')) || my !== run) return;
    primary('Continue', true);
  },
  async partA(my) {
    setBg('corridor');
    r.narratorHost.hidden = true;
    r.status.textContent = 'Part A';
    await wait(500);
    if (my !== run) return;
    bubble('ananya', LINES['ananya-question'].text);
    if (!(await play('ananya-question')) || my !== run) return;
    bubble(null);
    await wait(350);
    if (my !== run) return;
    // the senior answers fast; his gestures flash by with the words
    const ok = await play('senior-fast', { onTime: gestureTrack(fastGestures) });
    if (!ok || my !== run) return;
    await wait(500);
    if (my !== run) return;
    go('decision');
  },
  async decision() {
    setBg('corridor');
    r.narratorHost.hidden = true;
    r.status.textContent = 'Your choice';
    caption(null);
    show(r.qcard, true);
    r.live.textContent = 'Do you guess, or ask again?';
  },
  async guess(my) {
    // guessing sends her the wrong way; no penalty, just try again
    setBg('wrong');
    show(r.sign, true);
    r.status.textContent = 'Wrong way';
    sheet('guess', 'That didn’t work', 'Ananya guessed and ended up at the library. Try asking.', 'Try again');
    await play('guess');
    void my;
  },
  async ask(my) {
    setBg('corridor');
    show(r.qcard, true);
    r.ask.classList.add('is-right');
    r.ask.disabled = r.guess.disabled = true;
    r.status.textContent = 'Good choice';
    sheet('ask', 'Asking works', 'Just like you practised.', 'Continue');
    Motion.confetti(r.ask);
    await play('ask');
    void my;
  },
  async partB(my) {
    setBg('asks');
    r.narratorHost.hidden = true;
    r.status.textContent = 'Part B';
    await wait(550);
    if (my !== run) return;
    bubble('asks', PHRASE);
    if (!(await play('ananya-ask')) || my !== run) return;
    await wait(400);
    if (my !== run) return;
    bubble(null);
    setBg('corridor');
    await wait(600);
    if (my !== run) return;
    bubble('senior', LINES['senior-clear'].text);
    primary('Continue', false);
    // this time the same gestures come slowly, with the words in his bubble
    if (!(await play('senior-clear', { onTime: gestureTrack(clearGestures) })) || my !== run) return;
    primary('Continue', true);
  },
  async closing(my) {
    setBg('narrator');
    r.narratorHost.hidden = !rig;
    r.status.textContent = 'Story';
    narratorSays(LINES.closing.text);
    primary('Continue', false);
    if (!(await play('closing')) || my !== run) return;
    primary('Continue', true);
  },
  async next(my) {
    setBg('narrator');
    r.narratorHost.hidden = true;
    r.status.textContent = 'Up next';
    show(r.nextCard, true);
    primary('Continue', false);
    await play('next');
    if (my !== run) return;
    primary('Continue', true);
  },
};

function go(name) {
  run += 1;
  stopAudio();
  clearScene();
  scene = name;
  stage.dataset.scene = name;
  SCENES[name](run);
}

// Launch cover between the big parts of the story.
let coverBusy = false;
function cover(from, kicker, title, name) {
  if (coverBusy) return;
  if (RM) return go(name);
  coverBusy = true;
  const total = Motion.launchCover(r.cover, from, { kicker, title, index: 0, total: 0 }, () => {
    run += 1;
    stopAudio();
    clearScene();
    caption(null);
    setTimeout(() => go(name), 1100); // the scene's audio starts once the cover has lifted
    stage.dataset.scene = name;
    setBg(name === 'partA' ? 'corridor' : name === 'partB' ? 'asks' : 'narrator');
    r.narratorHost.hidden = true;
  });
  setTimeout(() => (coverBusy = false), total);
}

r.primary.addEventListener('click', () => {
  if (r.primary.disabled) return;
  if (scene === 'intro') cover(r.primary, 'Part A', 'Ananya asks the way', 'partA');
  else if (scene === 'partB') go('closing');
  else if (scene === 'closing') go('next');
  else if (scene === 'next') {
    markDone('stage4');
    stopAudio();
    window.location.href = './path.html';
  }
});
root.querySelector('.choices').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-choice]');
  if (!btn || scene !== 'decision') return;
  Motion.pick(btn);
  if (btn.dataset.choice === 'guess') {
    btn.classList.add('is-wrong');
    Motion.shake(btn);
    setTimeout(() => scene === 'decision' && go('guess'), RM ? 0 : 500);
  } else go('ask');
});
r.sheetBtn.addEventListener('click', () => {
  if (scene === 'guess') go('decision');
  else if (scene === 'ask') cover(r.sheetBtn, 'Part B', 'Ananya asks again', 'partB');
});
r.replay.addEventListener('click', () => {
  if (coverBusy) return;
  // at the decision, hear Part A again; otherwise replay the current scene
  go(scene === 'decision' ? 'partA' : scene);
});
r.start.addEventListener('click', () => go(pending || 'intro'));
window.addEventListener('pagehide', stopAudio);

// ---------- arrive ----------
try {
  const arriving = JSON.parse(sessionStorage.getItem(COVER_KEY));
  sessionStorage.removeItem(COVER_KEY);
  if (arriving) Motion.liftCover(r.cover, arriving);
} catch {
  /* no cover to lift */
}
r.bg.src = BG.narrator;
bgKey = 'narrator';
const begin = () => {
  // browsers only allow sound after a tap on this page; otherwise show Start
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) needGesture();
  else go('intro');
};
if (rig) rig.ready.then(begin, begin);
else begin();
window.stage4 = { go, getScene: () => scene };

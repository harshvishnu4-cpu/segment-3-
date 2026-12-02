// Stage 2: "The Senior's Directions" — a short story with one decision.
// Built to STAGE2-BUILD.md. State machine:
//   intro (S01) -> partA (S02) -> decision (S03)
//                                   | Guess     -> guess (S04A) -> decision
//                                   | Ask again -> ask (S04B) -> Practise it -> practise
//                                                   -> Done -> partB (S06) -> closing (S07)
//   practise: Ananya says the phrase, then the learner says it (mic is optional).
//   closing: Continue -> host callback / URL, or the handoff screen `next` (S08)
//   Replay: Part A restarts partA; Part B always restarts at Ananya's question.
// Host integration (optional): window.lessonConfig = { nextActivityUrl: null, onComplete: null }
import '../offline.js';
import { gsap } from '../../lib/gsap.min.js';
import * as Motion from '../ui/motion.js';
import { icons } from '../ui/icons.js';
import { markDone, COVER_KEY } from '../path/stages.js';
import { MicManager } from '../core/micManager.js';
import { LINES, NARRATOR_CLIPS, PHRASE, ON_SCREEN_INTRO, PROMPT, FEEDBACK, HANDOFF, PART_A_CAPTIONS, PART_B_CAPTIONS, MIC_TEXT } from './content.js';
import { urls, STAGE2_GESTURES } from '../core/manifest.js';

const fastGestures = STAGE2_GESTURES.fast;
const clearGestures = STAGE2_GESTURES.clear;
const AUDIO = urls('stage2Audio', 'audio/stage2/');
const CUES = urls('stage2Cues', 'audio/stage2/');
const ART = urls('stage2Art', 'art/stage2/');
const bgNarrator = urls('art', 'art/')['bg-narrator'];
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
    <button type="button" class="round-btn" data-ref="mute" aria-pressed="false" aria-label="Mute">${icons.speaker}</button>
  </div>

  <div class="bubble bubble--narrator s4-bubble-narrator" data-ref="narratorBubble" data-anim="bubble" hidden><p data-ref="narratorText"></p></div>
  <div class="bubble s4-bubble" data-ref="bubble" data-anim="bubble" hidden><p data-ref="bubbleText"></p></div>

  <button type="button" class="hero-start s4-start" data-ref="start" data-anim="pop" hidden>
    <span class="hero-start__disc">${icons.play}</span><span>Start listening</span>
  </button>

  <div class="qcard" data-ref="qcard" data-anim="card" hidden>
    <div class="qcard__head"><span class="qcard__icon">${icons.question}</span><span class="qcard__label">Ananya’s choice</span></div>
    <p class="qcard__q">${PROMPT}</p>
    <div class="choices" role="group" aria-label="${PROMPT}">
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
    <div>
      <p class="s4-next__title">${HANDOFF.title}</p><p>${HANDOFF.text}</p>
      <div class="s4-next__actions">
        <a class="btn primary" href="./stage3.html" data-ref="toNext">Start the activity</a>
        <button type="button" class="btn secondary" data-ref="replayAll">${icons.replay}<span>Replay the story</span></button>
      </div>
    </div>
  </div>
  <p class="s4-note" data-ref="note" hidden>10:00</p>

  <div class="rehearsal" data-ref="rehearsal" data-anim="rise" hidden>
    <button type="button" class="mic-btn" data-ref="mic">${icons.mic}</button>
    <p class="rehearsal__status" data-ref="micStatus"></p>
    <div class="rehearsal__extra">
      <button type="button" class="btn secondary small" data-ref="playback" data-anim="pop" hidden>${icons.play}<span>Hear my try</span></button>
    </div>
  </div>
  <button type="button" class="btn primary stage-primary" data-ref="done" hidden><span>Done</span>${icons.play}</button>

  <p class="s4-caption" data-ref="caption" hidden></p>
  <div class="s4-controls">
    <button type="button" class="round-btn" data-ref="replay" aria-label="Replay this part">${icons.replay}</button>
    <button type="button" class="round-btn" data-ref="pause" aria-label="Pause">${pause}</button>
  </div>
  <div class="s4-dock" data-ref="dock" hidden>
    <button type="button" class="btn secondary" data-ref="replayB">${icons.replay}<span>Replay Part B</span></button>
    <button type="button" class="btn primary" data-ref="primary"><span data-ref="primaryText">Continue</span>${icons.play}</button>
  </div>
  <div class="s4-progress" aria-hidden="true"><i data-ref="bar"></i></div>
</div>
</div></div>
<div class="cover" data-ref="cover" aria-hidden="true" hidden><p class="cover__kicker"></p><p class="cover__title"></p><div class="cover__dots"></div></div>`);

const r = {};
root.querySelectorAll('[data-ref]').forEach((el) => (r[el.dataset.ref] = el));
const stage = root.querySelector('.stage');
const RM = Motion.reducedMotion();
let paused = false;
// A hold between cues. Pausing the story also pauses these holds.
const wait = (ms) => new Promise((res) => {
  let left = RM ? Math.min(ms, 60) : ms;
  let last = performance.now();
  (function step() {
    const now = performance.now();
    if (!paused) left -= now - last;
    last = now;
    if (left <= 0) res();
    else setTimeout(step, 40);
  })();
});

function show(el, visible) {
  if (el.hidden !== visible) return;
  el.hidden = !visible;
  if (visible) Motion.appear(el);
}

// ---------- narrator (same lip-synced guide as Stage 1) ----------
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

function captionText(text, announce = true) {
  r.caption.textContent = text || '';
  show(r.caption, Boolean(text) && captionsOn);
  if (text && announce) r.live.textContent = text;
}
function caption(id) {
  const line = LINES[id];
  captionText(line ? `${line.who}: ${line.text}` : '');
}
// Captions that follow the speech: [[cueKey, text], ...] against a table of times.
function captionTrack(times, cues, prefix) {
  let i = -1;
  return (t) => {
    while (i + 1 < cues.length && t >= times[cues[i + 1][0]]) {
      i += 1;
      captionText(`${prefix}${cues[i][1]}`);
    }
  };
}

// Plays one clip. Resolves true when it finished, false if it was stopped or
// could not start (autoplay blocked: the Start button is then shown).
function play(id, { onTime, captionId = id } = {}) {
  stopAudio();
  const my = run;
  if (captionId) caption(captionId);
  setPaused(false);
  return new Promise((resolve) => {
    const done = (ok) => {
      if (my === run) r.bar.style.width = ok ? '100%' : '0%';
      resolve(ok && my === run);
    };
    const useRig = rig?.loaded && NARRATOR_CLIPS.includes(id);
    if (useRig) {
      current = rig.audio;
      rig.audio.muted = muted;
      rig.speak(AUDIO[id], CUES[id] || null).then(() => done(true), (err) => {
        if (err?.name === 'NotAllowedError') needGesture();
        done(false);
      });
      return;
    }
    current = own;
    own.muted = muted;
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

function setPaused(value) {
  paused = value;
  r.pause.innerHTML = paused ? icons.play : pause;
  r.pause.setAttribute('aria-label', paused ? 'Play' : 'Pause');
}
let muted = false;
function setMuted(value) {
  muted = value;
  own.muted = muted;
  if (rig?.audio) rig.audio.muted = muted;
  r.mute.setAttribute('aria-pressed', String(muted));
  r.mute.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
}
r.pause.addEventListener('click', () => {
  if (scene === 'decision') return; // nothing is playing at the decision
  if (paused) {
    if (current && !current.ended) current.play().catch(() => {});
    setPaused(false);
  } else {
    if (current && !current.ended) current.pause();
    setPaused(true);
  }
});
r.mute.addEventListener('click', () => setMuted(!muted));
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
function dock(visible) {
  show(r.dock, visible);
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
  dock(false);
  show(r.note, false);
  show(r.rehearsal, false);
  show(r.done, false);
  mic.discard(); // a recording never outlives the practice screen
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

let guessAttempts = 0; // internal only; never shown
let completed = false;
let afterPractice = false; // Done on the practice screen: Part B starts at the senior's reply

// ---------- practice: say the phrase (local only, same as Stage 1) ----------
const mic = new MicManager({ onChange: renderMic });
function renderMic() {
  if (scene !== 'practise') return;
  const recording = mic.status === 'recording';
  r.mic.classList.toggle('is-recording', recording);
  r.mic.disabled = mic.status === 'requesting' || mic.status === 'unsupported';
  const label = recording ? 'Stop recording' : 'Record yourself saying the phrase';
  if (r.mic.getAttribute('aria-label') !== label) {
    r.mic.setAttribute('aria-label', label);
    r.mic.innerHTML = recording ? icons.stop : icons.mic;
  }
  r.micStatus.textContent = MIC_TEXT[mic.status] || MIC_TEXT.idle;
  show(r.playback, mic.status === 'recorded' && Boolean(mic.url));
}

const SCENES = {
  // S01: narrator intro, then straight into Part A (no Continue here)
  async intro(my) {
    setBg('narrator');
    r.narratorHost.hidden = !rig;
    r.status.textContent = 'Story';
    narratorSays(ON_SCREEN_INTRO);
    if (!(await play('intro')) || my !== run) return;
    await wait(700);
    if (my !== run) return;
    cover(stage, 'Part A', 'Ananya asks the way', 'partA');
  },
  // S02: fast directions over quiet hallway noise; captions are fragments only
  async partA(my) {
    setBg('corridor');
    r.narratorHost.hidden = true;
    r.status.textContent = 'Part A';
    show(r.note, true);
    await wait(500);
    if (my !== run) return;
    const gestures = gestureTrack(fastGestures);
    const words = captionTrack(fastGestures, PART_A_CAPTIONS, 'Senior: ');
    captionText('');
    const ok = await play('senior-fast', { captionId: null, onTime: (t) => (gestures(t), words(t)) });
    if (!ok || my !== run) return;
    await wait(600);
    if (my !== run) return;
    go('decision');
  },
  // S03: the story is frozen until the learner chooses; nothing is timed here
  async decision() {
    setBg('corridor');
    r.narratorHost.hidden = true;
    r.status.textContent = 'Your choice';
    captionText('');
    show(r.note, true);
    show(r.qcard, true);
    r.live.textContent = PROMPT;
  },
  // S04A: wrong corridor, then back to the choice by itself (or sooner with Try again)
  async guess(my) {
    guessAttempts += 1;
    setBg('wrong');
    show(r.sign, true);
    r.status.textContent = 'Wrong way';
    sheet('guess', 'That didn’t work.', 'Try asking.', 'Try again');
    await play('guess', { captionId: null });
    if (my !== run) return;
    await wait(2200);
    if (my !== run) return;
    go('decision'); // never replays Part A automatically
  },
  // S04B: calm positive feedback; the learner goes on with "Practise it"
  async ask() {
    setBg('corridor');
    r.narratorHost.hidden = true;
    show(r.qcard, true);
    r.ask.classList.add('is-right');
    r.ask.disabled = r.guess.disabled = true;
    r.status.textContent = 'Asking';
    sheet('ask', 'Asking works.', 'Just like you practised.', 'Practise it');
    await play('ask', { captionId: null });
  },
  // S05: Ananya says the phrase once, then it is the learner's turn. Nothing is
  // timed: the mic is optional and Done is always open.
  async practise(my) {
    setBg('asks');
    r.narratorHost.hidden = true;
    r.status.textContent = 'Your turn';
    bubble('asks', PHRASE);
    show(r.rehearsal, true);
    show(r.done, true);
    renderMic();
    await wait(550);
    if (my !== run || mic.busy) return;
    await play('ananya-ask');
  },
  // S05 + S06: Ananya asks; the senior repeats slowly with gestures and full captions.
  // Straight after the practice Ananya's question is not said a second time.
  async partB(my) {
    const practised = afterPractice;
    afterPractice = false;
    r.narratorHost.hidden = true;
    r.status.textContent = 'Part B';
    if (!practised) {
      setBg('asks');
      await wait(550);
      if (my !== run) return;
      bubble('asks', PHRASE);
      if (!(await play('ananya-ask')) || my !== run) return;
      await wait(500);
      if (my !== run) return;
      bubble(null);
    } else captionText(''); // her line from the practice screen must not linger
    setBg('corridor');
    await wait(650);
    if (my !== run) return;
    const gestures = gestureTrack(clearGestures);
    const words = captionTrack(clearGestures, PART_B_CAPTIONS, 'Senior: ');
    if (!(await play('senior-clear', { captionId: null, onTime: (t) => (gestures(t), words(t)) })) || my !== run) return;
    await wait(1100); // a beat to take it in
    if (my !== run) return;
    go('closing');
  },
  // S07: narrator closing; Continue appears only after she finishes
  async closing(my) {
    setBg('narrator');
    r.narratorHost.hidden = !rig;
    r.status.textContent = 'Story';
    narratorSays(LINES.closing.text);
    if (!(await play('closing')) || my !== run) return;
    dock(true);
    Motion.unlock(r.primary);
  },
  // S08: handoff screen (shown when no host activity is configured)
  async next() {
    setBg('narrator');
    r.narratorHost.hidden = true;
    r.status.textContent = 'Up next';
    show(r.nextCard, true);
    await play('next', { captionId: null });
  },
};

function go(name) {
  run += 1;
  stopAudio();
  setPaused(false);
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
    captionText('');
    setBg(name === 'partA' ? 'corridor' : name === 'partB' || name === 'practise' ? 'asks' : 'narrator');
    r.narratorHost.hidden = true;
  });
  setTimeout(() => (coverBusy = false), total);
}

// Continue at the closing: complete the stage, then hand over exactly once.
let handedOver = false;
r.primary.addEventListener('click', () => {
  if (scene !== 'closing' || handedOver) return;
  handedOver = true;
  completed = true;
  markDone('stage2');
  stopAudio();
  const cfg = window.lessonConfig || {};
  if (typeof cfg.onComplete === 'function') cfg.onComplete({ completed: true });
  else if (cfg.nextActivityUrl) window.location.href = cfg.nextActivityUrl;
  else go('next');
});
r.replayB.addEventListener('click', () => go('partB'));
r.replayAll.addEventListener('click', () => {
  handedOver = false;
  go('intro');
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
  if (scene === 'guess') go('decision'); // go() cancels the automatic return, so this happens once
  else if (scene === 'ask') cover(r.sheetBtn, 'Part B', 'Ananya asks again', 'practise');
});
r.mic.addEventListener('click', () => {
  if (scene !== 'practise') return;
  if (mic.status === 'recording') mic.stop();
  else if (mic.status !== 'requesting') {
    stopAudio(); // never record over our own audio
    mic.start();
  }
});
r.playback.addEventListener('click', () => {
  if (scene !== 'practise' || !mic.url || mic.busy) return;
  stopAudio();
  setPaused(false);
  current = own;
  own.muted = muted;
  own.src = mic.url;
  own.play().catch(() => {});
});
r.done.addEventListener('click', () => {
  if (scene !== 'practise') return;
  afterPractice = true;
  go('partB');
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mic.status === 'recording') mic.stop();
});
r.replay.addEventListener('click', () => {
  if (coverBusy) return;
  if (scene === 'practise') {
    // hear Ananya's question again; a take the learner has recorded is kept
    if (!mic.busy) play('ananya-ask');
    return;
  }
  // Part A replay restarts the fast directions; Part B replay always restarts
  // at Ananya's question, never part-way through the directions.
  const target = { intro: 'intro', partA: 'partA', decision: 'partA', guess: 'partA', ask: 'partA', partB: 'partB', closing: 'partB', next: 'intro' }[scene];
  if (target === 'intro') handedOver = false;
  go(target);
});
r.start.addEventListener('click', () => go(pending || 'intro'));
window.addEventListener('pagehide', () => {
  stopAudio();
  mic.discard();
});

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
let begun = false; // the dev menu waits for this before jumping to a scene
const begin = () => {
  begun = true;
  // browsers only allow sound after a tap on this page; otherwise show Start
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) needGesture();
  else go('intro');
};
if (rig) rig.ready.then(begin, begin);
else begin();
window.stage2 = { go, isReady: () => begun, getScene: () => scene, getState: () => ({ sceneId: scene, paused, muted, captionsEnabled: captionsOn, guessAttempts, completed, mic: mic.status }) };

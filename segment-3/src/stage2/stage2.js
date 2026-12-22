// Stage 2: "The Senior's Directions" — a short story with one decision.
// Built to STAGE2-BUILD.md, in the shared lesson kit in Segment 5's look
// (segment-5-reading.vercel.app, chosen on 16 December 2026): the header holds
// Back, the progress dots, title, Hint, Pause, Listen, full screen and the
// timer; the question bar is under it; feedback is a sheet across the bottom
// with Swiftee; the sound and previous / next part buttons are in the bottom
// corners. The story frame fills the body; on the choice and practice screens
// it is a picture card on the left and the answer card is on the right.
// Nothing inside the stage says Next or Continue: each part moves on by itself
// once its line has ended and its words have had time to be read.
//
// Review of 16 December 2026 (kept where Segment 5's look allows): the Senior's words are in a speech
// bubble like every other dialogue; Ananya looks puzzled once the fast
// directions have gone by; when she asks again the two of them are shown side
// by side (a split screen); the closing line is shown once; the end is a
// "Well done" screen, and Stage 3 opens from it behind the launch cover. Back
// goes to the previous part of the story.
//
//   intro (S01) -> partA (S02) -> decision (S03)
//                                   | Guess     -> guess (S04A, "Not quite") -> decision
//                                   | Ask again -> ask (S04B, "That's it!") -> practise
//   practise: Ananya says the phrase, then the learner says it (the mic is optional).
//             Done, or a finished recording, -> partB (S06) -> closing (S07)
//   closing: Continue -> host callback / URL, or the "Well done" screen `next` (S08)
//   Listen replays the current line; on Part B it restarts at Ananya's question.
// The Senior's two lines and Ananya's question are videos (17 December 2026):
// they play over the corridor picture (lined up with it) and fade back to the
// picture when the line is over. The arrows and the captions follow his words.
// Host integration (optional): window.lessonConfig = { nextActivityUrl: null, onComplete: null }
// Development switches: ?limit=20 sets the stage timer in seconds; ?read=300
// shortens how long feedback stays before the story moves on.
import '../offline.js';
import { gsap } from '../../lib/gsap.min.js';
import * as Motion from '../ui/motion.js';
import { icons } from '../ui/icons.js';
import { markDone, COVER_KEY, STAGES } from '../path/stages.js';
import { WORD_TIMES } from '../data/word-times.js';
import { MicManager } from '../core/micManager.js';
import { createLesson, readTime, LK_WAVE, showSaid, micClock, popPose } from '../../../shared/lesson/lesson.js';
import { TITLE, TIMING, LINES, NARRATOR_CLIPS, PHRASE, PROMPT, INSTRUCTION, FEEDBACK, HINT, SHOWN, HANDOFF, PART_A_CAPTIONS, PART_B_CAPTIONS, MIC_TEXT } from './content.js';
import { urls, STAGE2_GESTURES } from '../core/manifest.js';

const params = new URLSearchParams(window.location.search);
const num = (key, fallback) => (Number(params.get(key)) > 0 ? Number(params.get(key)) : fallback);
const limitS = num('limit', TIMING.stageLimitS);
const readMs = (text) => num('read', readTime(text));

const fastGestures = STAGE2_GESTURES.fast;
const clearGestures = STAGE2_GESTURES.clear;
const AUDIO = urls('stage2Audio', 'audio/stage2/');
const CUES = urls('stage2Cues', 'audio/stage2/');
const ART = urls('stage2Art', 'art/stage2/');
const VIDEO = urls('stage2Video', 'video/stage2/'); // senior-fast, senior-clear, ananya-ask
const bgNarrator = urls('art', 'art/')['bg-narrator'];
// Corridor pictures: the senior talking, pointing left, gesturing right, and Ananya asking again.
// corridor, asks: frames of the corridor videos (18 December 2026: the painted pictures were much
// sharper than the videos, so the picture changed when a clip ended); asksEnd: the last frame
// of Ananya's question, under her clip while it plays, so it ends on the picture that stays
const BG = { narrator: bgNarrator, corridor: ART['talk-frame'], left: ART.left, right: ART.right, asks: ART['asks-frame'], asksEnd: ART['asks-end-frame'], wrong: ART['wrong-way'] };
Object.values(BG).forEach((src) => (new Image().src = src)); // preload so the gesture pictures swap instantly
// each direction: the picture to show and the arrow that goes with it
const GESTURES = [['straight', 'corridor'], ['left', 'left'], ['right', 'right']];
const arrow = (d) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ARROWS = {
  straight: arrow('M24 40V10M12 22l12-12 12 12'),
  left: arrow('M34 40V24a6 6 0 0 0-6-6H10M20 8L10 18l10 10'),
  right: arrow('M14 40V24a6 6 0 0 1 6-6h18M28 8l10 10-10 10'),
};

// The parts of the story, one progress dot each. The narrator's opening comes
// before the first dot; the handoff screen comes after the last.
const STEPS = ['partA', 'choose', 'practise', 'partB', 'closing'];
const STEP_OF = { partA: 0, decision: 1, guess: 1, ask: 1, practise: 2, partB: 3, closing: 4 };
const CHOICE = new Set(['decision', 'guess', 'ask']); // the choice screen and its two branches
const PRACTISE_SCENES = new Set([...CHOICE, 'practise']); // "Practise" in the header; the story's parts are "Learn"
const DOCKED = new Set([...CHOICE, 'practise']); // the question card docked at the bottom of the frame
// Back: the part of the story before this one (the opening has none: Back leaves the stage)
const BEFORE = { partA: 'intro', decision: 'partA', guess: 'partA', ask: 'partA', practise: 'decision', partB: 'practise', closing: 'partB', next: 'closing' };
const NEXT_STAGE = STAGES.find((st) => st.id === 'stage3');

// ---------- the lesson frame (shared kit) and the story inside it ----------
const root = document.getElementById('app');
const lesson = createLesson(root, {
  title: TITLE,
  format: 'formats',
  look: 'seg5',
  icon: './src/assets/art/path/directions.svg',
  backUrl: './path.html',
  steps: STEPS.length,
  timeLimit: limitS,
  onPause: pauseStory,
  onResume: resumeStory,
  onListen: listen,
  onHint: hint,
  onTimeUp: restartStage,
  onRestart: restartStage,
  onBack: back,
  onNext: next,
});
lesson.body.innerHTML = `
<div class="s2" data-ref="wrap" data-scene="intro">
  <div class="s2-visual lk-pic" data-ref="visual">
    <div class="stage s4" data-scene="intro">
      <p class="sr-only" aria-live="polite" data-ref="live"></p>
      <div class="s4-scene" aria-hidden="true">
        <img class="s4-bg" data-ref="bg" alt="" draggable="false">
        <img class="s4-bg s4-bg--next" data-ref="bg2" alt="" draggable="false">
        <div class="s4-narrator" data-ref="narratorHost"></div>
        <span class="s4-sign" data-ref="sign" hidden>${icons.back}<span>Library</span></span>
        <span class="s4-arrow" data-ref="arrow" data-anim="pop" hidden></span>
        <div class="s4-split" data-ref="split" hidden>
          <div class="s4-split__half s4-split__half--senior"></div>
          <div class="s4-split__half s4-split__half--ananya"></div>
        </div>
        <video class="s4-video" data-ref="video" playsinline preload="auto" disablepictureinpicture disableremoteplayback></video>
      </div>

      <div class="hud hud--top-right">
        <button type="button" class="round-btn" data-ref="cc" aria-pressed="true" aria-label="Captions">${icons.transcript}</button>
      </div>

      <div class="bubble bubble--narrator s4-bubble-narrator" data-ref="narratorBubble" data-anim="bubble" hidden><p data-ref="narratorText"></p></div>
      <div class="bubble s4-split__bubble" data-ref="splitBubble" data-anim="bubble" hidden><p>${PHRASE}</p></div>
      <div class="bubble s4-bubble" data-ref="bubble" data-anim="bubble" hidden><p data-ref="bubbleText"></p></div>

      <button type="button" class="hero-start s4-start" data-ref="start" data-anim="pop" hidden>
        <span class="hero-start__disc">${icons.play}</span><span>Start listening</span>
      </button>

      <div class="s2-done lk-pop" data-ref="nextCard" data-anim="pop" role="status" hidden>
        <img class="lk-pop__sw" src="${popPose('proud')}" alt="" width="200" height="200">
        <p class="lk-pop__title">${HANDOFF.title}</p>
        <p class="lk-pop__text">${HANDOFF.text}</p>
        <div class="lk-pop__actions">
          <a class="lk-btn" href="${NEXT_STAGE?.href || './stage3.html'}" data-ref="toNext">${HANDOFF.next}</a>
          <a class="lk-btn lk-btn--ghost" href="./path.html" data-ref="toPath">Learning path</a>
          <button type="button" class="lk-btn lk-btn--ghost" data-ref="replayAll">${icons.replay}<span>Replay the story</span></button>
        </div>
      </div>
      <p class="s4-note" data-ref="note" hidden>10:00</p>

      <p class="s4-caption" data-ref="caption" hidden></p>
      <div class="s4-dock" data-ref="dock" hidden>
        <button type="button" class="btn secondary" data-ref="replayB">${icons.replay}<span>Replay Part B</span></button>
        <button type="button" class="btn primary" data-ref="primary"><span data-ref="primaryText">Continue</span>${icons.play}</button>
      </div>
      <p class="lk-cap s2-cap" data-ref="cap" hidden></p>
      <div class="s4-progress" aria-hidden="true"><i data-ref="bar"></i></div>
    </div>
    <p class="lk-pic__cap" data-ref="picCap"></p>
    <div class="lk-ansbar s2-ansbar" data-ref="saybox" data-anim="rise" hidden>
      <div class="lk-ansbar__words"><p class="lk-ansbar__label">Say it like Ananya</p><p class="lk-ansbar__text" data-ref="said" aria-live="polite"></p></div>
      <span class="lk-ansbar__time" data-ref="micTime" hidden>00:00</span>
      <button type="button" class="lk-ansmic" data-ref="mic" aria-label="Record yourself saying the phrase">${icons.mic}</button>
    </div>
  </div>

  <div class="s2-answers lk-qcard" data-ref="answers" hidden>
    <p class="lk-q s2-q" data-lk-instr hidden></p>
    <div class="s2-choose" data-ref="qcard" hidden>
      <p class="lk-help s2-label" id="s2-choice-label">Ananya’s choice. Tap to select an option.</p>
      <div class="lk-opts s2-choices" role="group" aria-labelledby="s2-choice-label" data-ref="choices">
        <button type="button" class="lk-opt s2-choice" data-ref="guess" data-choice="guess"><span class="lk-opt__key" aria-hidden="true">A</span><span class="s2-choice__word">Guess.</span></button>
        <button type="button" class="lk-opt s2-choice" data-ref="ask" data-choice="ask"><span class="lk-opt__key" aria-hidden="true">B</span><span class="s2-choice__word">Ask again.</span></button>
      </div>
    </div>
    <div class="s2-practice lk-speakrow" data-ref="rehearsal" hidden>
      <small class="lk-optnote">Optional</small>
      <button type="button" class="lk-btn lk-btn--ghost" data-ref="playback" hidden>${icons.play}<span>Hear my try</span></button>
      <button type="button" class="lk-btn" data-ref="done"><span>Done</span></button>
    </div>
  </div>
</div>`;
root.insertAdjacentHTML('beforeend', '<div class="cover" data-ref="cover" aria-hidden="true" hidden><p class="cover__kicker"></p><p class="cover__title"></p><div class="cover__dots"></div></div>');

const r = {};
root.querySelectorAll('[data-ref]').forEach((el) => (r[el.dataset.ref] = el));
const stage = root.querySelector('.stage');
r.split.style.setProperty('--split-pic', `url("${BG.asks}")`); // both halves come from the asking picture
const RM = Motion.reducedMotion();
// A hold between cues. It stands still while the lesson is paused, and a scene
// change (lesson.cancelWaits) drops it.
const wait = (ms) => lesson.wait(RM ? Math.min(ms, 60) : ms);

function show(el, visible) {
  if (el.hidden !== visible) return;
  el.hidden = !visible;
  if (visible) Motion.appear(el);
}

// ---------- narrator (the same narrator as Stage 1) ----------
let rig = null;
try {
  // the filmed narrator (narrator-video.js), or the drawn one where the video cannot play
  rig = (window.createNarrator || ((host, options) => new window.Narrator(host, options)))(r.narratorHost, { assetBase: './assets/narrator/' });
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
let held = null; // the element the Pause pop-up stopped, to carry on with on Resume
let run = 0; // every scene change / replay gets a new number; stale steps stop
let captionsOn = true;

function stopAudio() {
  own.pause();
  own.onended = own.onerror = own.ontimeupdate = null;
  r.video.pause();
  r.video.onended = r.video.onerror = r.video.ontimeupdate = r.video.onplaying = null;
  stage.classList.remove('has-video'); // (fades back to the picture)
  try {
    rig?.stop();
  } catch {
    /* ignore */
  }
  current = null;
  held = null;
  r.bar.style.width = '0%';
  lesson.setListening(false);
}

function captionText(text, announce = true) {
  r.caption.textContent = text || '';
  show(r.caption, Boolean(text) && captionsOn);
  if (text && announce) r.live.textContent = text;
}
function caption(id) {
  const line = LINES[id];
  captionText(line ? line.text : ''); // the words only, no "Senior:" label (review, round 3)
}
// The Senior's words as he says them: [[cueKey, text], ...] against a table of
// times. They build up in his speech bubble (the same bubble as every other
// dialogue), and the caption line under the picture (upright phones) follows.
function seniorTrack(times, cues) {
  let i = -1;
  const said = [];
  return (t) => {
    while (i + 1 < cues.length && t >= times[cues[i + 1][0]]) {
      i += 1;
      said.push(cues[i][1]);
      bubble('senior', said.join(' ')); // his box first: the caption line (upright phones) is hidden while it shows
      captionText(said.join(' '));
    }
  };
}

// Plays one clip. Resolves true when it finished, false if it was stopped or
// could not start (autoplay blocked: the Start button is then shown).
function play(id, { onTime, captionId = id } = {}) {
  stopAudio();
  const my = run;
  if (captionId) caption(captionId);
  lesson.setListening(true);
  return new Promise((resolve) => {
    const done = (ok) => {
      if (my === run) {
        r.bar.style.width = ok ? '100%' : '0%';
        current = null;
        lesson.setListening(false);
      }
      resolve(ok && my === run);
    };
    if (VIDEO[id]) {
      // the character says the line on screen; seen from its first frame until the line is over
      const v = r.video;
      current = v;
      v.onplaying = () => {
        if (my === run && current === v) stage.classList.add('has-video');
      };
      const end = (ok) => {
        if (my === run) stage.classList.remove('has-video');
        done(ok);
      };
      v.onended = () => end(true);
      v.onerror = () => end(true); // a missing file never blocks the story
      v.ontimeupdate = () => onTime?.(v.currentTime);
      if (v.getAttribute('src') !== VIDEO[id]) v.src = VIDEO[id];
      else v.currentTime = 0;
      v.play().catch((err) => {
        if (err?.name === 'NotAllowedError') needGesture();
        end(false);
      });
      return;
    }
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

// ---------- the header's Pause (the kit stops the timer and every wait) ----------
function pauseStory() {
  if (mic.status === 'recording') mic.stop(); // a recording never runs on behind the pop-up
  if (current && !current.paused && !current.ended) {
    current.pause();
    held = current;
  }
}
function resumeStory() {
  if (held && held === current && !held.ended) held.play().catch(() => {});
  held = null;
}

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
  if (!kind) {
    show(r.bubble, false);
    return;
  }
  const cls = `bubble s4-bubble s4-bubble--${kind}`;
  if (r.bubble.className !== cls) {
    show(r.bubble, false);
    r.bubble.className = cls;
  }
  r.bubbleText.textContent = text;
  show(r.bubble, true); // (pops in only when it was hidden)
}
// The narrator's bubble. With times (the second each word starts), the words
// appear as she says them, not all at once.
let revealRaf = 0;
function narratorSays(text, times = null) {
  cancelAnimationFrame(revealRaf);
  show(r.narratorBubble, false);
  if (!text) return;
  const words = text.split(/\s+/).filter(Boolean);
  r.narratorText.replaceChildren(...words.flatMap((w, k) => {
    const span = document.createElement('span');
    span.className = 's2-w';
    span.textContent = w;
    return k ? [' ', span] : [span];
  }));
  show(r.narratorBubble, true);
  const spans = [...r.narratorText.querySelectorAll('.s2-w')];
  if (!times || RM) return;
  spans.forEach((sp) => sp.classList.add('is-ahead'));
  const step = () => {
    const a = current;
    const t = a && !a.ended ? a.currentTime : null;
    spans.forEach((sp, k) => {
      if (t == null ? false : t + 0.04 >= times[k]) sp.classList.remove('is-ahead');
    });
    if (spans.some((sp) => sp.classList.contains('is-ahead'))) revealRaf = requestAnimationFrame(step);
  };
  step();
}
function showAllNarratorWords() {
  cancelAnimationFrame(revealRaf);
  r.narratorText.querySelectorAll('.is-ahead').forEach((sp) => sp.classList.remove('is-ahead'));
}
// The split screen: the Senior and Ananya side by side, her question in a bubble.
// With Ananya's video the video shows the two of them instead (it starts close
// on them and ends on the asking picture), so the split screen stays away and
// only her bubble comes.
function split(on, asking = false) {
  r.split.hidden = !on || Boolean(VIDEO['ananya-ask']);
  if (!on || !asking) show(r.splitBubble, false);
  if (on && asking) show(r.splitBubble, true);
}
function dock(visible) {
  show(r.dock, visible);
}
// The two choices: plain, or one marked right / not quite, or both held.
function markChoices({ wrong = null, right = null, locked = false } = {}) {
  for (const btn of [r.guess, r.ask]) {
    btn.classList.toggle('is-wrong', btn.dataset.choice === wrong);
    btn.classList.toggle('is-right', btn.dataset.choice === right);
    btn.classList.remove('is-hint');
    btn.disabled = locked;
  }
  // after a second guess the answer is shown: "Ask again" gets a dashed green edge
  r.ask.classList.toggle('is-answer', guessAttempts >= 2 && right !== 'ask');
}
// The senior's gestures follow his words: at each time the matching arrow pops
// in beside him (and, without his videos, the picture changes to that pose).
function gestureTrack(times) {
  let step = -1;
  return (t) => {
    while (step + 1 < GESTURES.length && t >= times[GESTURES[step + 1][0]]) {
      step += 1;
      const [dir, bg] = GESTURES[step];
      if (!VIDEO['senior-fast']) setBg(bg, 0.18);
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
  clearCaption();
  split(false);
  show(r.arrow, false);
  show(r.sign, false);
  show(r.nextCard, false);
  show(r.start, false);
  dock(false);
  show(r.note, false);
  show(r.playback, false);
  cancelMoveOn();
  mic.discard(); // a recording never outlives the practice screen
  markChoices();
}

// The frame around a scene: one or two cards, the dots, the instruction, Listen.
// the practice starts with Ananya's question on the whole picture, then the
// speaking question once she has asked (practiseAsked)
let practiseAsked = false;
function frameFor(name) {
  if (name !== 'practise') practiseAsked = false;
  const full = name === 'practise' && !practiseAsked;
  const docked = DOCKED.has(name);
  r.wrap.dataset.scene = name;
  // the choice: the picture card left, the answer card right (grid G1); the
  // practice: Segment 5's speaking question (one wide picture with the answer
  // bar on its bottom edge, the row of buttons under it)
  const layout = CHOICE.has(name) ? 'question' : name === 'practise' && !full ? 'speak' : 'scene';
  r.wrap.dataset.layout = layout;
  r.wrap.classList.toggle('lk-g1', layout === 'question');
  r.visual.classList.toggle('lk-speakpic', layout === 'speak');
  show(r.saybox, layout === 'speak');
  if (layout !== 'speak') recClock.stop();
  r.picCap.textContent = name === 'practise' ? 'Ananya asks again' : docked ? 'In the corridor at 10:00' : '';
  // (not while the picture fills the frame: the card would be empty)
  r.answers.hidden = !docked || layout === 'scene';
  lesson.setNav({ prev: name !== 'intro', next: Boolean(AFTER[name]) });
  // the options come in one by one when the choice first shows
  if (CHOICE.has(name) && r.qcard.hidden) {
    r.choices.classList.remove('is-entering');
    void r.choices.offsetWidth;
    r.choices.classList.add('is-entering');
  }
  r.qcard.hidden = !CHOICE.has(name);
  r.choices.classList.toggle('is-done', name === 'ask');
  r.rehearsal.hidden = name !== 'practise' || full;
  if (name === 'practise') showSaid(r.said, mic, MIC_TEXT);
  if (name in STEP_OF) lesson.setStep(STEP_OF[name], STEP_OF[name]);
  else lesson.setStep(-1, name === 'next' ? STEPS.length : 0);
  lesson.instruction(name === 'practise' && !full ? INSTRUCTION.practise : CHOICE.has(name) ? INSTRUCTION.choose : null);
  lesson.setListen(true);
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
  lesson.setListen(false);
  // at the opening, Start sits in the opening scene under the picture
  if (scene === 'intro') openScene(true);
  else show(r.start, true);
}

let guessAttempts = 0; // internal only; never shown
let completed = false;
let afterPractice = false; // Done on the practice screen: Part B starts at the senior's reply
let timerDone = false; // the timer stops for good at the closing

// ---------- practice: say the phrase (local only, same as Stage 1) ----------
const mic = new MicManager({ onChange: renderMic, onWords: () => showSaid(r.said, mic, MIC_TEXT) }); // what they say, in the answer bar
const recClock = micClock(r.micTime); // the recording time in the answer bar
let moveOn = null; // after a recording the story moves on by itself
function cancelMoveOn() {
  moveOn?.();
  moveOn = null;
}
function scheduleMoveOn(ms) {
  cancelMoveOn();
  const my = run;
  moveOn = lesson.after(RM ? Math.min(ms, 600) : ms, () => {
    moveOn = null;
    if (my === run && scene === 'practise') finishPractice();
  });
}
let shownMic = '';
function renderMic() {
  if (scene !== 'practise') return;
  const status = mic.status;
  const recording = status === 'recording';
  r.mic.classList.toggle('is-recording', recording);
  r.mic.disabled = status === 'requesting' || status === 'unsupported';
  r.saybox.classList.toggle('is-rec', recording);
  if (recording) recClock.start();
  else recClock.stop();
  const label = recording ? 'Stop recording' : 'Record yourself saying the phrase';
  if (r.mic.getAttribute('aria-label') !== label) {
    r.mic.setAttribute('aria-label', label);
    r.mic.innerHTML = recording ? LK_WAVE : icons.mic; // recording: a moving sound wave (Segment 5's)
  }
  show(r.playback, status === 'recorded' && Boolean(mic.url));
  showSaid(r.said, mic, MIC_TEXT); // the answer bar: what they say, or what to do (its placeholder)
  if (status !== shownMic) {
    shownMic = status;
    if (status === 'recorded') scheduleMoveOn(readMs(`${MIC_TEXT.recorded} ${PHRASE}`)); // the take is kept; the Senior answers next
    else cancelMoveOn();
  }
}
function finishPractice() {
  if (scene !== 'practise') return;
  afterPractice = true;
  go('partB');
}

// ---------- the opening scene (Segment 5's) ----------
// The narrator stands big in the middle, alone, her words in the caption at her
// feet, the word being said marked: her place on Stage 1's first screen, used on
// every narrator screen (22 December 2026). When she has finished she goes, the
// corridor comes in small and grows into the stage, where Part A begins.
let op = null;
function openScene(withStart) {
  op?.close();
  r.narratorHost.hidden = !rig;
  op = lesson.opening({
    picture: BG.corridor,
    narrator: rig ? r.narratorHost : null,
    text: LINES.intro.text,
    times: WORD_TIMES['stage2/intro'],
    label: 'A school corridor: a senior and Ananya.',
    hold: true, // as on Stage 1's first screen; the corridor comes in when she has finished
    start: withStart ? 'Start' : '',
    onStart: () => go('intro'), // in the tap itself, so her voice may play
  });
}
function closeScene() {
  op?.close();
  op = null;
}

const SCENES = {
  // S01: the opening scene, then the picture zooms into Part A (no Continue here)
  async intro(my) {
    setBg('corridor', 0); // the stage under the opening already shows the corridor
    if (!op?.open) openScene(false);
    op.el.querySelector('.lk-start')?.classList.add('is-going');
    op.followTime(() => (current && !current.paused ? current.currentTime : -1));
    const [ok] = await Promise.all([play('intro', { captionId: null }), wait(readMs(LINES.intro.text))]);
    op?.showAll();
    if (!ok || my !== run) return;
    await wait(450);
    if (my !== run || !op) return;
    await op.zoom(stage);
    op = null;
    if (my !== run) return;
    go('partA');
  },
  // S02: fast directions over quiet hallway noise; captions are fragments only
  async partA(my) {
    setBg('corridor');
    r.narratorHost.hidden = true;
    show(r.note, true);
    await wait(500);
    if (my !== run) return;
    const gestures = gestureTrack(fastGestures);
    const words = seniorTrack(fastGestures, PART_A_CAPTIONS);
    captionText('');
    const ok = await play('senior-fast', { captionId: null, onTime: (t) => (gestures(t), words(t)) });
    if (!ok || my !== run) return;
    // she did not catch it: she looks puzzled
    await wait(350);
    if (my !== run) return;
    show(r.arrow, false);
    setBg('asks', 0.35);
    await wait(900);
    if (my !== run) return;
    go('decision');
  },
  // S03: the scene waits on the left, the two choices on the right; nothing moves on until one is chosen
  async decision() {
    setBg('asks'); // Ananya, puzzled: she did not catch the directions
    r.narratorHost.hidden = true;
    captionText('');
    show(r.note, true);
    markChoices();
    lesson.showHint(guessAttempts > 0);
    r.live.textContent = PROMPT;
  },
  // S04A: a wrong try. The wrong corridor, "Not quite" in the feedback bar, then
  // back to the choice by itself. A second guess shows the answer ("Here it is").
  async guess(my, again) {
    if (!again) guessAttempts += 1;
    setBg('wrong');
    show(r.sign, true);
    markChoices({ wrong: 'guess', locked: true });
    if (!again && !RM) Motion.shake(r.guess, 6);
    const shown = guessAttempts >= 2;
    const text = shown ? SHOWN : FEEDBACK.guess;
    lesson.feedback(shown ? 'shown' : 'fix', text, undefined, shown ? null : saying('guess', 'stage2/guess'));
    lesson.showHint(true);
    r.live.textContent = shown ? `Here it is. ${text}` : `Not quite. ${text}`;
    await Promise.all([play('guess', { captionId: null }), wait(readMs(text))]);
    if (my !== run) return;
    await wait(TIMING.afterLineMs);
    if (my !== run) return;
    go('decision'); // never replays Part A automatically
  },
  // S04B: "That's it!" in the feedback bar, then on to the practice by itself
  async ask(my) {
    setBg('asks');
    r.narratorHost.hidden = true;
    markChoices({ right: 'ask', locked: true });
    lesson.showHint(false);
    lesson.feedback('good', FEEDBACK.ask, undefined, saying('ask', 'stage2/ask'));
    r.live.textContent = `That’s it! ${FEEDBACK.ask}`;
    await Promise.all([play('ask', { captionId: null }), wait(readMs(FEEDBACK.ask))]);
    if (my !== run) return;
    await wait(TIMING.afterLineMs);
    if (my !== run) return;
    cover(r.ask, 'Part B', 'Ananya asks again', 'practise');
  },
  // S05: Ananya says the phrase once, then it is the learner's turn. The mic is
  // optional: Done is always open, and a finished recording moves on by itself.
  async practise(my) {
    setBg('asks');
    split(true);
    r.narratorHost.hidden = true;
    shownMic = '';
    renderMic();
    // review, round 3: when Ananya says "Sorry, could you say that again?" it is shown
    // on the whole picture; then the learner's turn (the speaking question)
    if (!practiseAsked) {
      await wait(550);
      if (my !== run || mic.busy) return;
      split(true, true); // her question, in her bubble
      setBg('asksEnd', 0); // under her clip: it ends on this very picture
      await play('ananya-ask', { captionId: null });
      if (my !== run) return;
      await wait(600);
      if (my !== run) return;
      practiseAsked = true;
      frameFor('practise');
      return;
    }
    // her question stays in her bubble on the learner's turn: it is the one place the
    // line is on this screen (the instruction says "Say Ananya's question out loud")
    split(true, true);
  },
  // S05 + S06: Ananya asks; the senior repeats slowly with gestures and full captions.
  // Straight after the practice Ananya's question is not said a second time.
  async partB(my) {
    const practised = afterPractice;
    afterPractice = false;
    r.narratorHost.hidden = true;
    if (!practised) {
      // the two of them side by side while she asks
      setBg('asks');
      split(true);
      await wait(550);
      if (my !== run) return;
      split(true, true);
      setBg('asksEnd', 0);
      if (!(await play('ananya-ask')) || my !== run) return;
      await wait(500);
      if (my !== run) return;
    } else captionText(''); // her line from the practice screen must not linger
    split(false);
    setBg('corridor');
    await wait(650);
    if (my !== run) return;
    const gestures = gestureTrack(clearGestures);
    const words = seniorTrack(clearGestures, PART_B_CAPTIONS);
    if (!(await play('senior-clear', { captionId: null, onTime: (t) => (gestures(t), words(t)) })) || my !== run) return;
    await wait(1100); // a beat to take it in
    if (my !== run) return;
    go('closing');
  },
  // S07: narrator closing, as on Stage 1's first screen (alone in the middle, her
  // words in the caption at her feet); Continue and Replay Part B (the way out of
  // the stage) appear under her words once she finishes
  async closing(my) {
    setBg('narrator');
    r.narratorHost.hidden = !rig;
    captionText('');
    op?.close();
    op = lesson.opening({ narrator: rig ? r.narratorHost : null, hold: true, label: '' });
    lesson.root.classList.remove('lk--opening'); // the dots stay in the header
    op.words(LINES.closing.text, WORD_TIMES['stage2/closing']);
    op.followTime(() => (current && !current.paused ? current.currentTime : -1));
    const playing = play('closing', { captionId: null });
    const [ok] = await Promise.all([playing, wait(readMs(LINES.closing.text))]);
    op?.showAll();
    if (!ok || my !== run) return;
    op?.actions(r.dock);
    dock(true);
    Motion.unlock(r.primary);
  },
  // S08: the end of the stage: "Well done", then Stage 3 or the learning path
  // (shown when no host activity is configured)
  async next() {
    setBg('narrator');
    r.narratorHost.hidden = true;
    show(r.nextCard, true);
    if (!RM) Motion.confetti(r.nextCard);
    await play('next', { captionId: null });
  },
};

function go(name, { again = false } = {}) {
  run += 1;
  stopAudio();
  lesson.cancelWaits();
  clearScene();
  captionText(''); // no caption carries over from the last part
  if (name !== 'intro') closeScene(); // a jump past the opening skips it
  scene = name;
  stage.dataset.scene = name;
  // the header says which kind of part this is: the story (Learn) or the learner's turn (Practise)
  lesson.setMode(name === 'next' ? null : PRACTISE_SCENES.has(name) ? 'practise' : 'learn');
  frameFor(name);
  // the feedback bar belongs to the choice; it is cleared everywhere else
  if (!CHOICE.has(name) || (name === 'decision' && guessAttempts === 0)) lesson.clearFeedback();
  if (!CHOICE.has(name)) lesson.showHint(false);
  // the timer runs from the end of the opening to the closing
  if (name === 'closing' || name === 'next') {
    timerDone = true;
    lesson.timer.stop();
  } else if (name !== 'intro' && !timerDone) lesson.timer.start();
  SCENES[name](run, again);
}

// Launch cover between the big parts of the story.
let coverBusy = false;
function cover(from, kicker, title, name) {
  if (coverBusy) return;
  if (RM) return go(name);
  coverBusy = true;
  lesson.setListen(false);
  const total = Motion.launchCover(r.cover, from, { kicker, title, index: 0, total: 0 }, () => {
    run += 1;
    stopAudio();
    clearScene();
    caption(null);
    lesson.after(1100, () => go(name)); // the scene's audio starts once the cover has lifted; held while paused
    stage.dataset.scene = name;
    frameFor(name);
    lesson.setListen(false);
    if (!CHOICE.has(name)) {
      lesson.clearFeedback();
      lesson.showHint(false);
    }
    captionText('');
    setBg(name === 'partA' ? 'corridor' : name === 'partB' || name === 'practise' ? 'asks' : 'narrator');
    split(name === 'practise' || name === 'partB');
    r.narratorHost.hidden = true;
  });
  setTimeout(() => (coverBusy = false), total);
}

// ---------- header buttons ----------
/** Listen: the current line again. Part B starts again at Ananya's question. */
function listen() {
  if (coverBusy || !r.start.hidden) return;
  if (scene === 'decision') return replayFast();
  if (scene === 'practise') {
    // hear Ananya's question again; a take the learner has recorded is kept
    if (mic.busy) return;
    cancelMoveOn();
    play('ananya-ask').then(() => {
      if (scene === 'practise' && mic.status === 'recorded') scheduleMoveOn(readMs(`${MIC_TEXT.recorded} ${PHRASE}`));
    });
    return;
  }
  go(scene, { again: true });
}
// On the choice screen Listen plays the fast directions again, with the
// senior's gestures in the picture; the choices stay open.
async function replayFast() {
  run += 1;
  const my = run;
  const gestures = gestureTrack(fastGestures);
  const ok = await play('senior-fast', { captionId: null, onTime: (t) => gestures(t) });
  if (!ok || my !== run) return;
  await wait(400);
  if (my !== run || scene !== 'decision') return;
  show(r.arrow, false);
  setBg('asks'); // she is still puzzled: the choice is still open
}
/** Hint (after a first guess): "Ask again" glows and the brief's longer feedback goes in the bar. */
function hint() {
  if (scene !== 'decision' && scene !== 'guess') return;
  if (scene === 'guess') go('decision');
  r.ask.classList.remove('is-hint');
  void r.ask.offsetWidth; // restart the glow
  r.ask.classList.add('is-hint');
  lesson.feedback('info', HINT, 'Hint');
  r.live.textContent = `Hint: ${HINT}`;
}
/** Where the narrator is in a clip (seconds) for her words on screen; -1 when it is not playing. */
function saying(clip, key) {
  return {
    times: WORD_TIMES[key],
    now: () => (current && !current.paused && current.src && current.src.includes(`/${clip}.mp3`) ? current.currentTime : -1),
    duration: () => current?.duration,
  };
}
/** What the narrator says, in the caption over the bottom of the scene (Segment 5's). */
let capSay = null;
function sayCaption(text, say) {
  capSay?.stop();
  capSay = lesson.speakWords(r.cap, text, say);
  show(r.cap, true);
  return capSay;
}
function clearCaption() {
  capSay?.stop();
  capSay = null;
  r.cap.hidden = true;
}
// Next (the part button): the part of the story after this one
const AFTER = { intro: 'partA', partA: 'decision', decision: 'practise', guess: 'practise', ask: 'practise', practise: 'partB', partB: 'closing' };
function next() {
  const to = AFTER[scene];
  if (!to || coverBusy) return Boolean(to);
  lesson.clearFeedback();
  lesson.showHint(false);
  go(to);
  return true;
}

/** Back: the previous part of the story. On the opening, false: Back leaves the stage. */
function back() {
  const to = BEFORE[scene];
  if (!to) return false;
  if (coverBusy) return true;
  lesson.clearFeedback();
  lesson.showHint(false);
  if (to === 'intro') {
    timerDone = false;
    lesson.timer.reset();
  }
  if (scene === 'next') {
    handedOver = false;
    completed = false;
  }
  go(to);
  return true;
}
/** Time is up, or "Start again" in the pause pop-up: the whole story starts again. */
function restartStage() {
  guessAttempts = 0;
  afterPractice = false;
  handedOver = false;
  timerDone = false;
  go('intro');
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
// Stage 3 opens behind the launch cover, as from the learning path (its page lifts it)
r.toNext.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || !NEXT_STAGE) return;
  e.preventDefault();
  stopAudio();
  const payload = { kicker: `Stage ${NEXT_STAGE.stage}`, title: NEXT_STAGE.name };
  try {
    sessionStorage.setItem(COVER_KEY, JSON.stringify(payload));
  } catch {
    /* no cover on the next page */
  }
  const leave = () => (window.location.href = r.toNext.href);
  if (RM) leave();
  else Motion.launchCover(r.cover, r.toNext, { ...payload, index: 0, total: 0 }, leave);
});
r.replayAll.addEventListener('click', () => {
  handedOver = false;
  go('intro');
});
r.choices.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-choice]');
  if (!btn || btn.disabled || scene !== 'decision') return;
  go(btn.dataset.choice); // go() cancels anything in flight, so a double tap acts once
});
r.mic.addEventListener('click', () => {
  if (scene !== 'practise') return;
  if (mic.status === 'recording') mic.stop();
  else if (mic.status !== 'requesting') {
    stopAudio(); // never record over our own audio
    cancelMoveOn();
    mic.start();
  }
});
r.playback.addEventListener('click', () => {
  if (scene !== 'practise' || !mic.url || mic.busy) return;
  cancelMoveOn();
  stopAudio();
  const my = run;
  current = own;
  own.src = mic.url;
  lesson.setListening(true);
  const after = () => {
    own.onended = own.onerror = null;
    if (my !== run) return;
    current = null;
    lesson.setListening(false);
    if (scene === 'practise' && mic.status === 'recorded') scheduleMoveOn(TIMING.afterLineMs * 2);
  };
  own.onended = own.onerror = after;
  own.play().catch(after);
});
r.done.addEventListener('click', () => {
  if (scene !== 'practise') return;
  finishPractice(); // also ends a recording in progress (it is discarded)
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
frameFor('intro');
let begun = false; // the dev menu waits for this before jumping to a scene
const begin = () => {
  begun = true;
  // browsers only allow sound after a tap on this page; otherwise show Start
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) needGesture();
  else go('intro');
};
if (rig) rig.ready.then(begin, begin);
else begin();
window.stage2 = {
  go,
  isReady: () => begun,
  getScene: () => scene,
  getState: () => ({
    sceneId: scene,
    paused: lesson.isPaused(),
    captionsEnabled: captionsOn,
    guessAttempts,
    completed,
    mic: mic.status,
    timeLeftS: Math.round(lesson.timer.left),
    timerRunning: lesson.timer.running,
    hintShown: !lesson.els.hint.hidden,
  }),
};

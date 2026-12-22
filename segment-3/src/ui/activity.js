// Activity controller: wires the state machine to the DOM, the single audio
// manager and the microphone manager.
//
// The screen layout is the shared lesson kit (shared/lesson/lesson.js) in
// Segment 5's look (segment-5-reading.vercel.app, chosen on 16 December 2026):
// the header (Back, one dot per situation, title, Hint, Pause, Listen, full
// screen, the stage timer), the question bar under it, feedback as a sheet
// across the bottom with Swiftee, and the sound and previous / next part
// buttons in the bottom corners. Scene screens: the 16:9 scene, and what the
// narrator says in a caption over its bottom, each word marked as she says it.
// The question and "say it" screens: the scene in a picture card on the left,
// the answer card on the right (A Ask again / B Guess, or the mic and Done).
// The opening: the narrator big on the left, the bus on the right, her words
// one sentence at a time. Back (and the previous part button) goes to the
// previous screen; on the opening, Back leaves for the learning path.
//
// On the bus and at the market the dialogue is video (17 December 2026): after
// the narrator, the learner in the scene asks, then the reply comes (fast in the
// noise; clearly after the learner has asked again). Each video plays over the
// scene picture it was made from, lined up with it, and fades back to it when
// the line is over. The phone scene's faces in the picture still talk.
//
// Screens move on by themselves once their line has been heard (or, without
// sound, read). The only buttons inside the stage are Tap to listen / Start on
// the first screen, the rehearsal's mic, "Hear my try" and Done, and the way out
// on the last screen. Every wait goes through lesson.after/wait, so Pause holds it.
import { PHASES as P, initialState, transition } from '../core/stateMachine.js';
import { AudioManager } from '../core/audioManager.js';
import { MicManager } from '../core/micManager.js';
import { resolveArt } from '../core/assets.js';
import {
  ACTIVITY_ID,
  BACK_URL,
  CHOOSE_LABEL,
  CLIPS,
  FEEDBACK,
  feedbackId,
  HINT,
  INTRO_GAPS_MS,
  INTRO_PARTS,
  NARRATOR_SCENE,
  PHRASE,
  ASK_PHRASES,
  QUESTION,
  SAY_IT,
  SITUATIONS,
  TIMING,
  TITLE,
} from '../data/content.js';
import { icons } from './icons.js';
import * as Motion from './motion.js';
import { markDone, COVER_KEY } from '../path/stages.js';
import { WORD_TIMES } from '../data/word-times.js';
import { createLesson, readTime, LK_WAVE, showSaid, micClock, popPose } from '../../../shared/lesson/lesson.js';

const COVER_TITLES = { bus: 'On the bus', market: 'At the market', phone: 'On the phone', wrap: 'Wrap-up' };
const CONTEXT_EXIT_MS = 650; // keep in step with context-guide-leave in main.css
const PUZZLED_PHASES = [P.DECISION, P.FEEDBACK, P.REHEARSAL];
const QUESTION_PHASES = [P.DECISION, P.FEEDBACK];
const NARRATOR_PHASES = [P.INTRO, P.WRAP, P.COMPLETE];
// "Learn" in the header: the narrator's opening, her telling of each situation, her wrap-up
const LEARN_PHASES = [P.INTRO, P.CONTEXT, P.WRAP];

// The kit's body holds this. `.s1` is the scene alone ("scene" layout) or, on
// the question and "say it" screens, the scene with the question card docked
// at its bottom ("question" layout; on an upright phone the card is under it).
const BODY = `
<div class="s1" data-layout="scene">
  <div class="s1-visual lk-pic" data-ref="visual">
<div class="stage" data-phase="intro">
  <p class="sr-only" data-ref="sceneDesc"></p>
  <div class="scene" data-ref="scene" aria-hidden="true">
    <img class="scene__bg" data-ref="bg" alt="" draggable="false">
    <img class="scene__bg scene__bg--puzzled" data-ref="bgPuzzled" alt="" draggable="false">
    <video class="scene__video" data-ref="video" playsinline preload="auto" disablepictureinpicture disableremoteplayback></video>
    <div class="scene__actors" data-ref="actors"></div>
  </div>

  <div class="hud hud--top-right">
    <button type="button" class="round-btn" data-ref="transcriptBtn" aria-expanded="false" aria-controls="transcript-panel" aria-label="Transcript">${icons.transcript}</button>
  </div>

  <div class="bubble bubble--narrator" data-ref="narratorBubble" data-anim="bubble" hidden><p>${PHRASE}</p></div>
  <button type="button" class="btn primary gate-btn" data-ref="gate" data-anim="pop" hidden>${icons.play}<span>Tap to listen</span></button>
  <button type="button" class="hero-start" data-ref="start" data-anim="pop" hidden>
    <span class="hero-start__disc"><span class="hero-start__ring" data-ref="startRing"></span>${icons.play}</span><span>Start</span>
  </button>

  <div class="bubble bubble--learner" data-ref="learnerBubble" data-anim="bubble" hidden><p data-ref="learnerText">${PHRASE}</p></div>
  <div class="bubble bubble--reply" data-ref="replyBubble" data-anim="bubble" hidden><p data-ref="replyText"></p></div>

  <div class="listen-chip" data-ref="listenChip" data-anim="rise" hidden>
    <span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span data-ref="listenText"></span>
  </div>

  <div class="s1-done lk-pop" data-ref="doneCard" data-anim="pop" role="status" hidden>
    <img class="lk-pop__sw" src="${popPose('proud')}" alt="" width="200" height="200">
    <p class="lk-pop__title">Stage 1 complete!</p>
    <p class="lk-pop__text">You practised asking again in three places.</p>
    <div class="lk-pop__actions">
      <a class="lk-btn" href="${BACK_URL}" data-ref="toPath">Learning path</a>
      <button type="button" class="lk-btn lk-btn--ghost" data-ref="again">Play again</button>
    </div>
  </div>

  <div class="notice" data-ref="notice" data-anim="drop" hidden>
    <p data-ref="noticeText"></p>
    <button type="button" class="btn secondary small" data-ref="skip"></button>
  </div>

  <section class="transcript" id="transcript-panel" data-ref="transcript" data-anim="drop" aria-label="Transcript" hidden></section>
  <div class="veil" data-ref="veil" aria-hidden="true"></div>
  <p class="lk-cap s1-cap" data-ref="cap" hidden></p>
  <div class="sr-only" aria-live="polite" data-ref="live"></div>
</div>
    <p class="lk-pic__cap" data-ref="picCap"></p>
    <div class="lk-ansbar s1-ansbar" data-ref="saybox" data-anim="rise" hidden>
      <div class="lk-ansbar__words"><p class="lk-ansbar__text" data-ref="said" aria-live="polite"></p></div>
      <span class="lk-ansbar__time" data-ref="micTime" hidden>00:00</span>
      <button type="button" class="lk-ansmic" data-ref="mic">${icons.mic}</button>
    </div>
  </div>
  <div class="lk-qcard s1-answers" data-ref="answers" data-anim="card" hidden>
    <p class="lk-q s1-q" data-lk-instr hidden></p>
    <div class="s1-ask" data-ref="askBlock">
      <p class="lk-help s1-answers__label" id="s1-choose">Tap to select an option.</p>
      <div class="lk-opts s1-choices" data-ref="choices" role="group" aria-labelledby="s1-choose" aria-describedby="s1-question">
        <button type="button" class="lk-opt s1-choice" data-ref="ask" data-choice="ask" aria-pressed="false"><span class="lk-opt__key" aria-hidden="true">A</span><span class="choice__text"><span>Ask again.</span><small class="choice__tag" data-ref="askTag"></small></span></button>
        <button type="button" class="lk-opt s1-choice" data-ref="guess" data-choice="guess" aria-pressed="false"><span class="lk-opt__key" aria-hidden="true">B</span><span class="choice__text"><span>Guess.</span><small class="choice__tag" data-ref="guessTag"></small></span></button>
      </div>
      <p class="sr-only" id="s1-question">${QUESTION}</p>
    </div>
    <div class="s1-say lk-speakrow" data-ref="rehearsal" hidden>
      <small class="lk-optnote">Optional</small>
      <button type="button" class="lk-btn lk-btn--ghost" data-ref="playback" hidden>${icons.play}<span>Hear my try</span></button>
      <button type="button" class="lk-btn" data-ref="primary" hidden><span>Done</span></button>
    </div>
  </div>
</div>`;

const COVER = `
<div class="cover" data-ref="cover" aria-hidden="true" hidden>
  <p class="cover__kicker"></p>
  <p class="cover__title"></p>
  <div class="cover__dots"></div>
</div>`;

const MIC_TEXT = {
  idle: 'Tap the mic and say it. No mic? Say it out loud, then tap Done.',
  requesting: 'Allow the microphone to record…',
  recording: 'Recording… tap to stop.',
  recorded: 'Nice! Tap the mic to try again.',
  denied: 'The microphone is off. Say it out loud, then tap Done.',
  unsupported: 'No microphone here. Say it out loud, then tap Done.',
  error: 'The microphone did not work. Say it out loud, then tap Done.',
};

const CHOICE_TAG = { right: 'That’s it', answer: 'The better choice', wrong: 'Risky' };

export function createActivity(root, config = {}) {
  // ---------- the shared lesson layout ----------
  const lesson = createLesson(root, {
    title: TITLE,
    format: 'formats',
    look: 'seg5',
    icon: './src/assets/art/path/ask-again.svg',
    backUrl: BACK_URL,
    steps: SITUATIONS.length,
    timeLimit: config.limitSeconds || TIMING.stageLimitS,
    onPause,
    onResume,
    onListen: listen,
    onHint: hint,
    onTimeUp: restartStage,
    onRestart: restartStage,
    onBack: back,
    onNext: next,
  });
  lesson.body.innerHTML = BODY;
  root.insertAdjacentHTML('beforeend', COVER); // fixed, over the whole page
  const wrap = root.querySelector('.s1');
  const stage = root.querySelector('.stage');
  const r = {};
  root.querySelectorAll('[data-ref]').forEach((el) => (r[el.dataset.ref] = el));

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  // her own background, shown behind her whenever she explains (CSS: .is-context-intro)
  const narratorBg = resolveArt(NARRATOR_SCENE.background).url;
  stage.style.setProperty('--narrator-bg', `url("${narratorBg}")`);
  const narratorHost = document.createElement('div');
  narratorHost.className = 'actor actor--narrator actor--layered';
  // the filmed narrator (narrator-video.js), or the drawn one where the video cannot play
  const makeNarrator = window.createNarrator || ((host, options) => new window.Narrator(host, options));
  const narrator = makeNarrator(narratorHost, { assetBase: config.narratorAssets });
  const conductorHost = document.createElement('div');
  conductorHost.className = 'bus-conductor';
  const conductor = new window.Narrator(conductorHost, {
    assetBase: './assets/bus-conductor/', label: 'Conductor', fixedLayers: true,
  });
  const shopkeeperHost = document.createElement('div');
  shopkeeperHost.className = 'market-shopkeeper';
  const shopkeeper = new window.Narrator(shopkeeperHost, {
    assetBase: './assets/market-shopkeeper/', label: 'Stranger', fixedLayers: true,
  });
  const phoneActors = Object.fromEntries(['Learner', 'Friend'].map((label) => {
    const role = label.toLowerCase();
    const host = document.createElement('div');
    host.className = `phone-${role}`;
    const rig = new window.Narrator(host, {
      assetBase: `./assets/phone-call/${role}/`, label, fixedLayers: true,
    });
    return [role, { host, rig }];
  }));
  // `puzzled` is the same picture with the learner looking puzzled. It is laid
  // over the scene from the question until the learner has asked again.
  const illustratedScenes = {
    // bus, market: frames of the scenes' videos (18 December 2026: the painted pictures were much
    // sharper than the videos, so the scene changed when a clip ended; scripts/video-colours/make-frames.py)
    bus: { background: './assets/bus-conductor/scene-frame.webp', puzzled: './assets/bus-conductor/scene-puzzled-frame.webp', characters: [conductorHost] },
    market: { background: './assets/market-shopkeeper/scene-frame.webp', puzzled: './assets/market-shopkeeper/scene-puzzled-frame.webp', characters: [shopkeeperHost] },
    phone: { background: './assets/phone-call/scene.png', puzzled: './assets/phone-call/scene-puzzled.webp', characters: [phoneActors.learner.host, phoneActors.friend.host] },
  };
  let narratorFailed = false;
  let narratorReady = false;
  let narratorSettled = Promise.resolve(); // her pictures are ready or failed (set below)
  // A line with a video (the bus and the market: the learner asking, the reply)
  // plays in the video layer over the scene picture. The videos are lined up
  // with the picture, so it comes alive in place; the talking-face layers wait
  // under it meanwhile (CSS: .has-video).
  const audio = new AudioManager({ narrator, conductor, shopkeeper,
    learner: phoneActors.learner.rig, friend: phoneActors.friend.rig, narratorCues: config.narratorCues, sources: config.audioSources || {},
    videos: config.videoSources || {}, video: { el: r.video, show: (on) => stage.classList.toggle('has-video', on) },
    clips: CLIPS, allowTts: config.tts !== false });
  const mic = new MicManager({ onChange: onMicChange, onWords: () => showSaid(r.said, mic, MIC_TEXT) }); // what they say, in the answer bar
  const recClock = micClock(r.micTime); // the recording time in the answer bar

  let state = initialState();
  let run = 0; // identifies the current playback sequence
  let skipCurrent = null;
  let destroyed = false;
  let sceneKey = null;
  // (the hero Start after the intro has gone: the opening scene leads straight into the first situation)
  let coverUntil = 0;
  let coverBusy = false;
  let leaveTimer = null;
  let rehearsalWait = null; // cancels the move-on after a recording
  let lastAnnounced = '';
  const shown = { instruction: undefined, step: '' }; // what the kit shows, to avoid repainting it
  const ui = {
    gate: false,
    phraseVisible: false,
    playing: false,
    audioMode: null, // 'file' | 'tts' | 'none'
    awaitingManual: false, // nothing can play: the words stay up long enough to read
    currentClip: null,
    transcriptOpen: false,
    playbackActive: false,
    usedFallbackVoice: false,
    hinting: false, // the Hint is replaying the unclear line during the feedback
    resumeLine: false, // a line was due to start while paused: Resume starts it
    replyShown: false, // the clear reply has begun (its bubble is up)
  };

  // ---------- state machine plumbing ----------
  function send(event) {
    if (destroyed) return false;
    const prev = state;
    const nextState = transition(state, event);
    if (nextState === prev) return false; // invalid / duplicate input: ignore
    state = nextState;
    // A jump always restarts the target screen, even if it is the current one.
    if (event.type === 'GOTO' || prev.phase !== state.phase || prev.situation !== state.situation) enterPhase(prev);
    if (!prev.completionEmitted && state.completionEmitted) emitComplete();
    render();
    if (state.phase === P.COMPLETE && prev.phase !== P.COMPLETE) {
      Motion.confetti(r.doneCard); // the "Stage 1 complete!" pop-up card
    }
    return true;
  }

  function emitComplete() {
    markDone('stage1'); // the learning path shows this stage as done
    window.dispatchEvent(
      new CustomEvent('activityComplete', {
        detail: { activityId: ACTIVITY_ID, completed: true, situationsCompleted: 3 },
      }),
    );
  }

  const situation = () => SITUATIONS[state.situation];

  function enterPhase(prev) {
    stopPlayback();
    // the opening scene belongs to the intro (a jump skips it); in Segment 5's look a
    // situation's introduction is told on it too (contextScene), so it stays for CONTEXT
    if (state.phase !== P.INTRO && !(lesson.seg5 && (state.phase === P.CONTEXT || state.phase === P.WRAP))) closeOpening();
    lesson.cancelWaits(); // no wait to move on carries over to another screen
    rehearsalWait = null;
    ui.resumeLine = false;
    ui.hinting = false;
    ui.replyShown = false;
    r.ask.classList.remove('is-hint');
    r.learnerBubble.classList.remove('is-hint');
    if (prev.phase === P.REHEARSAL) mic.discard(); // recording never outlives rehearsal
    if (state.phase !== P.FEEDBACK) lesson.clearFeedback();
    switch (state.phase) {
      case P.INTRO:
        ui.phraseVisible = false;
        lesson.timer.reset();
        beginIntro();
        break;
      case P.CONTEXT:
        contextScene();
        afterCover(playLine);
        break;
      case P.LISTENING:
        // Let the narrator fade out and the scene come into focus first.
        lesson.after(reducedMotion?.matches ? 60 : CONTEXT_EXIT_MS + 250, playLine);
        break;
      case P.DECISION:
        lesson.timer.start(); // the timer starts at the first question (after the opening)
        // the options come in one by one
        r.choices.classList.remove('is-entering');
        void r.choices.offsetWidth;
        r.choices.classList.add('is-entering');
        break;
      case P.FEEDBACK:
        // Right or wrong goes to the feedback bar; the narrator says it, then the screen moves on.
        lesson.feedback(state.choice === 'ask' ? 'good' : 'fix', FEEDBACK[situation().id][state.choice], undefined, sayingNow(feedbackId(situation().id, state.choice)));
        playLine();
        break;
      case P.REHEARSAL:
        playLine();
        break;
      case P.CLEAR:
        // the learner has asked: "Sorry, could you say that again?" on the whole scene, the
        // learner puzzled (review, round 3), a moment before the clear reply comes
        lesson.after(reducedMotion?.matches ? 60 : TIMING.askedBeatMs, playLine);
        break;
      case P.TRANSITION:
        lesson.after(reducedMotion?.matches ? 60 : 450, () => send({ type: 'TRANSITION_DONE' }));
        break;
      case P.WRAP:
        lesson.timer.stop(); // the timer stops at the wrap-up
        wrapScene();
        afterCover(playLine);
        break;
      case P.COMPLETE:
        lesson.timer.stop();
        break;
      default:
        break;
    }
  }

  // Audio for a new screen waits until the launch cover has lifted.
  function afterCover(start) {
    const wait = coverUntil - performance.now();
    if (wait <= 0) start();
    else lesson.after(wait, start);
  }

  // Start (and the move to the next situation): play the launch cover and change the screen underneath it.
  function launch(from, key, index, change) {
    if (coverBusy) return;
    coverBusy = true;
    const total = Motion.launchCover(
      r.cover,
      from,
      { kicker: key === 'wrap' ? TITLE : `${TITLE} · Situation ${index + 1} of ${SITUATIONS.length}`, title: COVER_TITLES[key], index, total: SITUATIONS.length },
      () => {
        coverUntil = performance.now() + (Motion.reducedMotion() ? 0 : 1150);
        change();
      },
    );
    setTimeout(() => (coverBusy = false), total);
  }

  /** The screen moves on by itself a moment after its line. */
  function moveOn(event) {
    const at = `${state.phase}:${state.situation}`;
    lesson.after(TIMING.afterLineMs, () => {
      if (destroyed || at !== `${state.phase}:${state.situation}`) return;
      if (event === 'next') nextSituation();
      else send(event);
    });
  }

  function nextSituation() {
    if (state.phase !== P.CLEAR || !state.clearDone) return;
    if (coverBusy) {
      lesson.after(200, nextSituation);
      return;
    }
    const last = state.situation === SITUATIONS.length - 1;
    const nextKey = last ? 'wrap' : SITUATIONS[state.situation + 1].id;
    // between the situations the launch cover ("Situation 2 of 3 · At the market"; review,
    // round 3: a transition between the examples); straight on to the wrap-up
    if (Motion.reducedMotion() || (lesson.seg5 && last)) send({ type: 'NEXT' });
    else {
      launch(stage, nextKey, last ? SITUATIONS.length : state.situation + 1, () => {
        // the cover replaces the plain fade between situations
        if (send({ type: 'NEXT' })) send({ type: 'TRANSITION_DONE' });
      });
    }
  }

  // ---------- audio sequencing ----------
  function stopPlayback() {
    run += 1;
    skipCurrent = null;
    audio.stop();
    ui.playing = false;
    ui.awaitingManual = false;
    ui.currentClip = null;
    ui.playbackActive = false;
  }

  // gaps: { clipId: ms } a pause after that clip before the next (Pause holds it).
  async function startSequence(ids, { onClipStart, onClipEnd, onMode, onDone, gaps = {}, optional = false } = {}) {
    stopPlayback();
    const my = run;
    let skipped = false;
    skipCurrent = () => {
      skipped = true;
      audio.stop();
    };
    for (const [k, id] of ids.entries()) {
      if (k > 0 && gaps[ids[k - 1]]) {
        await lesson.wait(reducedMotion?.matches ? Math.min(gaps[ids[k - 1]], 300) : gaps[ids[k - 1]]);
        if (my !== run || destroyed) return;
      }
      onClipStart?.(id);
      ui.currentClip = id;
      ui.playing = true;
      ui.audioMode = audio.expectedMode(id);
      render();
      const result = await audio.play(id, {
        onMode: (mode) => {
          if (my !== run) return;
          ui.audioMode = mode;
          if (mode === 'tts') ui.usedFallbackVoice = true;
          onMode?.(id, mode);
          render();
        },
      });
      if (my !== run || destroyed) return;
      onClipEnd?.(id, result);
      if (skipped || result === 'stopped') break;
      if (result === 'unavailable') {
        if (optional) break;
        // Nothing can play on this device: the words (transcript, bubbles,
        // feedback bar) stay up long enough to read, then the flow goes on.
        ui.playing = false;
        ui.awaitingManual = true;
        ui.audioMode = 'none';
        render();
        await lesson.wait(readTime(CLIPS[id]?.text));
        if (my !== run || destroyed) return;
        ui.awaitingManual = false;
      }
    }
    skipCurrent = null;
    ui.playing = false;
    ui.awaitingManual = false;
    ui.currentClip = null;
    render();
    onDone?.();
  }

  function needsGesture() {
    if (config.autoplay === true) return false;
    const ua = navigator.userActivation;
    return ua ? !ua.hasBeenActive : true;
  }

  // ---------- the opening scene (Segment 5's) ----------
  // The narrator stands big in the middle and sets the scene alone (hold, asked
  // for on 17 December 2026): her words in the caption at her feet, one sentence
  // at a time, the word being said marked; a pause between the parts. The ways
  // to ask again come in a dialogue box beside her head. Start is there only
  // when sound needs a tap. She then tells the bus situation from the same place
  // (contextScene); when she has finished she goes, the bus picture comes in and
  // grows into the stage, where the first situation begins. Her place here is
  // her place on every narrator screen (22 December 2026).
  let op = null;
  let opFor = -1; // the situation whose picture the opening scene shows (contextScene)
  function openScene(withStart) {
    op?.close();
    opFor = -1; // her intro: no situation's introduction yet
    op = lesson.opening({
      picture: illustratedScenes.bus.background,
      narrator: narratorFailed ? null : narratorHost,
      text: CLIPS[INTRO_PARTS[0]].text,
      times: WORD_TIMES[INTRO_PARTS[0]],
      label: SITUATIONS[0].description,
      hold: true, // only the narrator while she sets the scene; the bus picture comes in when she has finished, then grows
      start: withStart ? 'Start' : '',
      onStart: () => {
        if (state.phase !== P.INTRO) return;
        ui.gate = false;
        playLine(); // in the tap itself, so her voice may play
      },
    });
    // the first tap must not wait for her pictures: Start opens once they are ready
    if (op.startButton && !narratorReady && !narratorFailed) op.startButton.disabled = true;
    // her words follow the clip that is playing (not the phrase: it is in the box)
    op.followTime(() => {
      const a = audio.el;
      return ui.playing && INTRO_PARTS.includes(ui.currentClip) && ui.currentClip !== 'intro-3' && a ? a.currentTime : -1;
    });
  }
  function closeOpening() {
    op?.close();
    op = null;
  }
  /**
   * Segment 5's look: she tells each situation before it starts, as on the first
   * screen (asked on 22 December 2026: her position there everywhere): alone in
   * the middle, her words in the caption at her feet (her lips with her voice);
   * when she has finished she goes, the situation's picture comes in small and
   * grows into the stage, and the dialogue begins (finishContext). The first
   * situation follows straight on from the opening.
   */
  function contextScene() {
    if (!lesson.seg5) return;
    const sit = situation();
    const id = `${sit.id}-context`;
    if (!op?.open || opFor !== state.situation) {
      op?.close();
      op = lesson.opening({
        picture: illustratedScenes[sit.id]?.background || '',
        narrator: narratorFailed ? null : narratorHost,
        label: sit.description,
        hold: true, // as on the first screen; the picture comes in when she has finished, then grows
      });
    }
    opFor = state.situation;
    lesson.root.classList.remove('lk--opening'); // a situation: the dots stay in the header
    op.bubble(null);
    op.words(CLIPS[id].text, WORD_TIMES[id]);
    op.followTime(() => (ui.playing && ui.currentClip === id && audio.el ? audio.el.currentTime : -1));
  }
  /** She has told the situation: the picture grows into the stage, then the dialogue. */
  function finishContext() {
    if (!lesson.seg5 || !op?.open) {
      send({ type: 'CONTEXT_DONE' });
      return;
    }
    const at = state.situation;
    lesson.after(reducedMotion?.matches ? 60 : 450, () => {
      if (state.phase !== P.CONTEXT || state.situation !== at || !op?.open) return;
      op.zoom(stage, {
        onGrown: () => {
          if (state.phase === P.CONTEXT && state.situation === at) send({ type: 'CONTEXT_DONE' });
        },
      });
    });
  }
  /**
   * The wrap-up, Segment 5's look: she speaks as on the first screen (alone in
   * the middle, her words in the caption at her feet); the "Well done" card
   * comes when she has finished (closeOpening on COMPLETE).
   */
  function wrapScene() {
    if (!lesson.seg5) return;
    op?.close();
    op = lesson.opening({ narrator: narratorFailed ? null : narratorHost, hold: true, label: '' });
    opFor = 'wrap';
    lesson.root.classList.remove('lk--opening'); // the dots stay in the header
    op.words(CLIPS.wrap.text, WORD_TIMES.wrap);
    op.followTime(() => (ui.playing && ui.currentClip === 'wrap' && audio.el ? audio.el.currentTime : -1));
  }
  /**
   * Her intro has ended. Segment 5's look: she stays in the middle and tells the
   * bus situation (contextScene); then the bus picture comes in and grows.
   * Otherwise: she goes, the bus picture grows into the stage, and the bus situation starts.
   */
  function finishOpening() {
    lesson.after(reducedMotion?.matches ? 60 : 450, async () => {
      if (state.phase !== P.INTRO || !op) return;
      if (lesson.seg5) {
        // she stays where she is and tells the bus situation (contextScene); then the bus picture comes in and grows
        opFor = 0;
        send({ type: 'START' });
        return;
      }
      op.zoom(stage, {
        onGrown: () => {
          coverUntil = performance.now() + (reducedMotion?.matches ? 0 : 300); // her bus line waits for the scene to settle
          send({ type: 'START' });
        },
      });
    });
  }

  function beginIntro() {
    if (needsGesture()) {
      ui.gate = true; // respect autoplay rules: wait for a tap
      openScene(true);
      return;
    }
    ui.gate = false;
    openScene(false);
    // Her first words wait for her pictures (a moment): started before them, the
    // 16-second opening played as plain sound and her mouth stayed shut throughout
    // (arriving from the learning path, where no tap is needed).
    if (narratorReady || narratorFailed) playLine();
    else narratorSettled.then(() => { if (!destroyed && state.phase === P.INTRO && op && !ui.playing) playLine(); });
  }

  // The opening's four parts. Each part's words replace the last; the third part
  // (the ways to ask again) goes in the dialogue box instead, one phrase at a
  // time as she says it (script of 21 December 2026), under the second part's
  // words ("…using simple phrases:").
  let bubbleWaits = [];
  const stopBubbleWaits = () => {
    bubbleWaits.forEach((stop) => stop?.());
    bubbleWaits = [];
  };
  // the word each phrase starts at in her third part (its words split at spaces)
  const phraseStarts = ASK_PHRASES.reduce((at, p, i) => [...at, i ? at[i - 1] + ASK_PHRASES[i - 1].split(' ').length : 0], []);
  const introLine = () => ({
    ids: INTRO_PARTS,
    gaps: INTRO_GAPS_MS,
    onClipStart: (id) => {
      if (!op) return;
      stopBubbleWaits();
      if (id === INTRO_PARTS[0] || id === 'intro-4') op.bubble(null); // Listen: from the start again; and no box during "Let us practise…" (review, round 3)
      if (id === 'intro-3') {
        // each phrase comes into the box as she starts to say it
        const times = WORD_TIMES[id] || [];
        bubbleWaits = phraseStarts.map((w, i) => lesson.after((times[w] ?? 0.3 + i * 1.6) * 1000, () => op?.bubble(ASK_PHRASES, i + 1)));
        return;
      }
      op.words(CLIPS[id].text, WORD_TIMES[id]);
    },
    onMode: (id, mode) => {
      if (mode === 'file' || !op) return;
      // no recorded voice: the words are all shown at once
      if (id === 'intro-3') {
        stopBubbleWaits();
        op.bubble(ASK_PHRASES);
      } else op.showAll();
    },
    onClipEnd: (id) => {
      if (!op) return;
      if (id === 'intro-3') {
        stopBubbleWaits();
        op.bubble(ASK_PHRASES);
      } else op.showAll();
    },
    onDone: () => {
      ui.phraseVisible = true;
      send({ type: 'INTRO_NARRATION_DONE' });
      finishOpening();
    },
  });

  /** What plays on the current screen, and what happens when it ends. */
  function phaseLine() {
    const id = situation().id;
    switch (state.phase) {
      case P.INTRO:
        return ui.gate ? null : introLine();
      case P.CONTEXT:
        return { ids: [`${id}-context`], onDone: finishContext };
      case P.LISTENING:
        // the learner asks (bus, market), then the reply the learner cannot catch
        return {
          ids: audio.hasFile(`${id}-question`) ? [`${id}-question`, `${id}-unclear`] : [`${id}-unclear`],
          gaps: { [`${id}-question`]: 450 },
          onDone: () => send({ type: 'LISTEN_DONE' }),
        };
      case P.DECISION:
        return { ids: [`${id}-unclear`] }; // Listen only; the question waits for a choice
      case P.FEEDBACK:
        return { ids: [feedbackId(situation().id, state.choice)], onDone: () => moveOn({ type: 'FEEDBACK_DONE' }) };
      case P.REHEARSAL:
        // The learner's turn: the learner in the scene does not say the line here
        // (review, 21 December 2026); it is in the instruction. (Listen replays the feedback.)
        return null;
      case P.CLEAR:
        // The learner has just asked again on their turn (the line is in the bubble
        // on the scene, not said by the character): the reply comes clearly.
        // CLEAR_DONE is guarded by the machine, so a replay cannot add progress.
        return {
          ids: [`${id}-clear`],
          onClipStart: (clip) => {
            ui.replyShown = clip === `${id}-clear`; // the reply's bubble comes with the reply
          },
          onDone: () => {
            ui.replyShown = true;
            send({ type: 'CLEAR_DONE' });
            moveOn('next');
          },
        };
      case P.WRAP:
        return {
          ids: ['wrap'],
          onDone: () => {
            send({ type: 'WRAP_NARRATION_DONE' });
            moveOn({ type: 'WRAP_CONTINUE' });
          },
        };
      default:
        return null;
    }
  }

  /** The line the header's Listen button plays on this screen. */
  function listenLine() {
    if (mic.busy || coverBusy) return null;
    if (state.phase === P.INTRO) return introLine();
    if (state.phase === P.REHEARSAL && !phaseLine()) {
      return { ids: [feedbackId(situation().id, state.choice)], onDone: () => armRehearsal(TIMING.afterLineMs) };
    }
    return phaseLine();
  }

  function playLine() {
    if (lesson.isPaused()) {
      ui.resumeLine = true; // plays when the learner resumes
      return;
    }
    const line = phaseLine();
    if (line) startSequence(line.ids, line);
  }

  // ---------- header buttons (lesson kit) ----------
  /** Listen: the current line again. A pending move-on restarts after it. */
  function listen() {
    const line = listenLine();
    if (!line) return;
    ui.gate = false; // the tap is the gesture audio needs
    ui.hinting = false;
    lesson.cancelWaits();
    rehearsalWait = null;
    startSequence(line.ids, line);
  }

  /** Hint (after a guess): points at the key thing and puts the hint in the feedback bar. */
  function hint() {
    if (state.choice !== 'guess') return;
    const sit = situation();
    if (state.phase === P.FEEDBACK) {
      // the line that was too hard to catch, and the choice that fixes it
      const text = HINT.question(sit);
      lesson.cancelWaits();
      flash(r.ask);
      lesson.feedback('info', text, 'Hint');
      announce(`Hint: ${text}`, true);
      ui.hinting = true;
      const at = state.situation;
      startSequence([`${sit.id}-unclear`], {
        onDone: () => lesson.after(readTime(text), () => {
          if (state.phase === P.FEEDBACK && state.situation === at) send({ type: 'FEEDBACK_DONE' });
        }),
      });
    } else if (state.phase === P.REHEARSAL) {
      // the line to say (in the Hint and the instruction); the mic glows
      const text = HINT.rehearsal(sit);
      flash(r.mic);
      lesson.feedback('info', text, 'Hint');
      announce(`Hint: ${text}`, true);
    }
  }
  function flash(el) {
    el.classList.remove('is-hint');
    void el.offsetWidth; // restart the glow
    el.classList.add('is-hint');
  }

  /**
   * Pause: the voice stops where it is and any recording stops; waits hold (the
   * kit). Resume carries on from there — the line is not started again.
   */
  function onPause() {
    if (ui.playbackActive) {
      // the learner's own take: stop it; the move-on waits for Resume
      stopPlayback();
      armRehearsal(TIMING.afterLineMs);
    } else audio.pause();
    if (mic.status === 'recording') mic.stop(); // keeps the take; the move-on waits for Resume
    render();
  }
  function onResume() {
    audio.resume();
    if (ui.resumeLine) {
      ui.resumeLine = false;
      playLine(); // a line that was due to start while paused
    }
    render();
  }

  /** Where the narrator is in a clip (seconds), for her words on screen; -1 when it is not playing. */
  function sayingNow(id) {
    return {
      times: WORD_TIMES[id],
      now: () => (ui.playing && ui.currentClip === id && audio.el && !audio.el.paused ? audio.el.currentTime : -1),
      duration: () => audio.el?.duration,
    };
  }
  // The caption over the bottom of the scene: what the narrator says, each word
  // marked as she says it (a long line one sentence at a time).
  let capSay = null;
  function captionFor(id) {
    if (r.cap.dataset.id === (id || '')) return;
    r.cap.dataset.id = id || '';
    capSay?.stop();
    capSay = null;
    if (!id) {
      r.cap.replaceChildren();
      return;
    }
    const text = CLIPS[id].text;
    capSay = lesson.speakWords(r.cap, text, { ...sayingNow(id), sentence: text.length > 120 });
  }

  /** Next (the part button): the next situation, or the wrap-up after the last. */
  function next() {
    if (coverBusy) return true;
    const ph = state.phase;
    if (ph === P.WRAP || ph === P.COMPLETE) return false;
    lesson.clearFeedback();
    lesson.showHint(false);
    if (ph === P.INTRO) jump(0);
    else jump(state.situation < SITUATIONS.length - 1 ? state.situation + 1 : 'wrap');
    return true;
  }

  /**
   * Back: the previous screen. Inside a situation, its first screen again; on
   * its first screen, the situation before (the opening, before the first);
   * at the wrap-up, the last situation. On the opening, false: Back then leaves
   * for the learning path.
   */
  function back() {
    if (state.phase === P.INTRO) return false;
    if (coverBusy) return true;
    const ph = state.phase;
    const at = state.situation;
    let target;
    if (ph === P.WRAP || ph === P.COMPLETE) target = SITUATIONS.length - 1;
    else if (ph === P.CONTEXT || ph === P.LISTENING || ph === P.TRANSITION) target = at === 0 ? 'intro' : at - 1;
    else target = at;
    lesson.clearFeedback();
    lesson.showHint(false);
    jump(target);
    return true;
  }

  /** Time is up, or "Start again" in the pause pop-up: the whole stage starts again. */
  function restartStage() {
    ui.resumeLine = false;
    ui.transcriptOpen = false;
    ui.gate = false; // the tap on "Start again" lets sound play
    stopPlayback();
    mic.discard();
    send({ type: 'GOTO', target: 'intro' });
  }

  // ---------- microphone ----------
  function cancelRehearsalWait() {
    rehearsalWait?.();
    rehearsalWait = null;
  }
  /** After a recording the stage moves on by itself (time first to hear the take). */
  function armRehearsal(ms = TIMING.afterRecordingMs) {
    cancelRehearsalWait();
    if (state.phase !== P.REHEARSAL || mic.status !== 'recorded') return;
    rehearsalWait = lesson.after(ms, () => {
      rehearsalWait = null;
      if (state.phase === P.REHEARSAL && !mic.busy && !ui.playbackActive) send({ type: 'REHEARSAL_DONE' });
    });
  }

  function onMicChange(status) {
    if (destroyed) return;
    if (status === 'recorded') armRehearsal();
    else cancelRehearsalWait();
    render();
  }

  function onMicButton() {
    if (state.phase !== P.REHEARSAL) return;
    if (mic.status === 'recording') {
      mic.stop();
    } else if (mic.status !== 'requesting') {
      cancelRehearsalWait();
      stopPlayback(); // never record over our own audio
      mic.start();
    }
  }

  async function onPlayback() {
    if (state.phase !== P.REHEARSAL || !mic.url || mic.busy) return;
    cancelRehearsalWait();
    stopPlayback();
    const my = run;
    ui.playbackActive = true;
    render();
    await audio.playUrl(mic.url);
    if (my !== run || destroyed) return;
    ui.playbackActive = false;
    render();
    armRehearsal(TIMING.afterLineMs);
  }

  function promptText() {
    switch (state.phase) {
      case P.DECISION:
        return QUESTION;
      case P.REHEARSAL:
        return `Your turn. Say: ${PHRASE} Then choose Done.`;
      default:
        return '';
    }
  }

  // ---------- rendering ----------
  function setScene() {
    const inSituation = !NARRATOR_PHASES.includes(state.phase);
    // During the transition the outgoing scene stays put under the veil.
    if (state.phase === P.TRANSITION) return;
    const scene = inSituation ? situation() : NARRATOR_SCENE;
    const key = inSituation ? scene.id : 'narrator';
    // (the narrator's scene again after the opening: she may still be out of it)
    const narratorMissing = key === 'narrator' && !narratorFailed && !op?.open && !narratorHost.isConnected;
    if (key === sceneKey && !narratorMissing) return;
    sceneKey = key;
    stage.dataset.scene = key;
    const illustration = illustratedScenes[key];
    if (illustration) {
      r.bg.src = illustration.background;
      r.bgPuzzled.src = illustration.puzzled;
      r.actors.replaceChildren(...illustration.characters);
      r.sceneDesc.textContent = scene.description;
      prefetchVideos(key);
      return;
    }
    r.bg.src = resolveArt(scene.background).url;
    r.bgPuzzled.removeAttribute('src');
    r.actors.replaceChildren(
      ...scene.actors.map((actor) => {
        const el = document.createElement('div');
        el.className = `actor actor--${actor.role}`;
        // (while the opening scene is up she stands in it, not in the stage)
        if (actor.role === 'narrator' && !narratorFailed) return op?.open ? el : narratorHost;
        const img = document.createElement('img');
        img.src = resolveArt(actor.art).url;
        img.alt = '';
        img.draggable = false;
        el.append(img);
        if (actor.role === 'inset') {
          const badge = document.createElement('span');
          badge.className = 'actor__signal';
          badge.innerHTML = icons.signal;
          el.append(badge);
        }
        return el;
      }),
    );
    r.sceneDesc.textContent = scene.description;
  }

  // The scene's videos are fetched while the narrator sets the scene, so the
  // first one starts at once.
  const prefetched = new Set();
  function prefetchVideos(key) {
    for (const kind of ['question', 'unclear', 'clear']) {
      const url = config.videoSources?.[`${key}-${kind}`];
      if (!url || prefetched.has(url)) continue;
      prefetched.add(url);
      fetch(url).catch(() => prefetched.delete(url));
    }
  }

  // Reuse the same rig/audio element for each introduction, including context replays.
  // Scene actors remain mounted when the guide leaves for the actual dialogue.
  function syncContextNarrator() {
    if (op?.open && op.el.contains(narratorHost)) return; // she is telling it on the opening scene
    const narratorScene = NARRATOR_PHASES.includes(state.phase);
    const onScene = !lesson.seg5; // Segment 5's look: she is not on the scenes; her words are in the caption
    const introducing = onScene && !narratorScene && !narratorFailed &&
      (state.phase === P.CONTEXT || (ui.playing && ui.currentClip === `${situation().id}-context`));
    // While she introduces a situation the scene behind her is blurred (CSS on
    // .is-context-intro). When she finishes she fades out and the scene sharpens.
    // She also stands centre stage over the blurred scene for the whole
    // feedback step (and whenever the feedback line is replayed), except while
    // the Hint replays the unclear line: then the speaker has the scene.
    const givingFeedback = onScene && !narratorFailed && !narratorScene && ((state.phase === P.FEEDBACK && !ui.hinting)
      || (ui.playing && ui.audioMode !== 'none' && Boolean(ui.currentClip?.startsWith('feedback-'))));
    stage.classList.toggle('is-context-intro', introducing || givingFeedback);
    narratorHost.classList.toggle('actor--feedback', Boolean(givingFeedback));
    if (givingFeedback) {
      clearTimeout(leaveTimer);
      narratorHost.classList.remove('actor--context', 'actor--leaving');
      if (narratorHost.parentElement !== r.actors) r.actors.append(narratorHost);
      return;
    }
    if (introducing) {
      clearTimeout(leaveTimer);
      narratorHost.classList.remove('actor--leaving');
      narratorHost.classList.add('actor--context');
      if (narratorHost.parentElement !== r.actors) r.actors.append(narratorHost);
    } else if (narratorScene) {
      clearTimeout(leaveTimer);
      narratorHost.classList.remove('actor--context', 'actor--leaving');
    } else if (narratorHost.classList.contains('actor--context') && !narratorHost.classList.contains('actor--leaving')) {
      narratorHost.classList.add('actor--leaving');
      leaveTimer = setTimeout(() => {
        narratorHost.classList.remove('actor--context', 'actor--leaving');
        if (!NARRATOR_PHASES.includes(state.phase)) narratorHost.remove();
      }, reducedMotion?.matches ? 0 : CONTEXT_EXIT_MS);
    } else if (!narratorHost.classList.contains('actor--leaving')) {
      narratorHost.remove();
    }
  }

  function show(el, visible) {
    if (el.hidden !== visible) return;
    el.hidden = !visible;
    if (visible) Motion.appear(el); // entrance chosen by the element's data-anim
  }

  function announce(text, force = false) {
    if (!text || (!force && text === lastAnnounced)) return;
    lastAnnounced = text;
    r.live.textContent = '';
    requestAnimationFrame(() => (r.live.textContent = text));
  }

  // Clips that belong to what is currently on screen (transcript).
  function phaseClips() {
    const id = situation().id;
    switch (state.phase) {
      case P.INTRO:
        return INTRO_PARTS;
      case P.CONTEXT:
        return [`${id}-context`];
      case P.LISTENING:
      case P.DECISION:
        return [`${id}-context`, ...(CLIPS[`${id}-question`] ? [`${id}-question`] : []), `${id}-unclear`];
      case P.FEEDBACK:
        return [feedbackId(situation().id, state.choice)];
      case P.REHEARSAL:
        return [feedbackId(situation().id, state.choice)];
      case P.CLEAR:
        return [`${id}-ask-again`, `${id}-clear`];
      case P.WRAP:
      case P.COMPLETE:
        return ['wrap'];
      default:
        return [];
    }
  }

  function renderTranscript() {
    const ids = phaseClips();
    r.transcriptBtn.setAttribute('aria-expanded', String(ui.transcriptOpen));
    show(r.transcript, ui.transcriptOpen && ids.length > 0);
    const key = ids.join('|');
    if (r.transcript.dataset.key === key) return;
    r.transcript.dataset.key = key;
    r.transcript.replaceChildren(
      ...ids.map((id) => {
        const clip = CLIPS[id];
        const who = document.createElement('strong');
        who.textContent = `${clip.speaker}${clip.note ? ` (${clip.note})` : ''}: `;
        if (clip.unclear) {
          // The unclear line stays hidden until the learner opens it.
          const details = document.createElement('details');
          const summary = document.createElement('summary');
          summary.append(who, 'hard to hear — show the words');
          const words = document.createElement('p');
          words.textContent = clip.text;
          details.append(summary, words);
          return details;
        }
        const p = document.createElement('p');
        p.append(who, clip.text);
        return p;
      }),
    );
  }

  function markChoice(btn, tagEl, kind) {
    btn.classList.toggle('is-right', kind === 'right');
    btn.classList.toggle('is-answer', kind === 'answer');
    btn.classList.toggle('is-wrong', kind === 'wrong');
    btn.setAttribute('aria-pressed', String(kind === 'right' || kind === 'wrong'));
    const tag = CHOICE_TAG[kind] || '';
    if (tagEl.textContent !== tag) tagEl.textContent = tag;
  }

  function render() {
    if (destroyed) return;
    const ph = state.phase;
    const sit = situation();
    const focusBefore = document.activeElement;
    const inSit = !NARRATOR_PHASES.includes(ph);
    const asking = QUESTION_PHASES.includes(ph);
    // the header says which kind of part this is: the narrator tells (Learn), the situation is the learner's (Practise)
    lesson.setMode(ph === P.COMPLETE ? null : LEARN_PHASES.includes(ph) ? 'learn' : 'practise');

    // ---- the kit: dots, instruction, Hint, Listen ----
    const step = `${inSit ? state.situation : -1}|${state.completed}`;
    if (shown.step !== step) {
      shown.step = step;
      lesson.setStep(inSit ? state.situation : -1, state.completed);
    }
    const instruction = asking ? QUESTION : ph === P.REHEARSAL ? SAY_IT : null; // none while a scene plays
    if (shown.instruction !== instruction) {
      shown.instruction = instruction;
      lesson.instruction(instruction);
    }
    lesson.showHint(state.choice === 'guess' && (ph === P.FEEDBACK || ph === P.REHEARSAL));
    lesson.setListen(Boolean(listenLine()));
    lesson.setListening(ui.playing || ui.playbackActive);

    // ---- layout: the scene alone; the question (the picture card left, the answer
    // card right); or "say it" (Segment 5's speaking question: one wide picture
    // with the answer bar on its bottom edge, the row of buttons under it) ----
    const saying = ph === P.REHEARSAL;
    const layout = asking ? 'question' : saying ? 'speak' : 'scene';
    if (wrap.dataset.layout !== layout) {
      wrap.dataset.layout = layout;
      wrap.classList.toggle('lk-g1', layout === 'question');
      r.visual.classList.toggle('lk-speakpic', layout === 'speak');
    }
    const picCap = inSit ? COVER_TITLES[sit.id] : '';
    if (r.picCap.textContent !== picCap) r.picCap.textContent = picCap;
    // what the narrator says over the scene
    const capId = ph === P.CONTEXT && !op?.open ? `${sit.id}-context` : ph === P.WRAP && !op?.open ? 'wrap' : null;
    captionFor(lesson.seg5 ? capId : null);
    show(r.cap, Boolean(lesson.seg5 && capId));
    lesson.setNav({ prev: ph !== P.INTRO, next: ph !== P.WRAP && ph !== P.COMPLETE });
    show(r.answers, asking || saying);
    r.askBlock.hidden = !asking;
    r.choices.classList.toggle('is-done', ph === P.FEEDBACK);

    stage.dataset.phase = ph;
    stage.classList.toggle('is-playing', ui.playing);
    stage.classList.toggle('is-veiled', ph === P.TRANSITION);
    setScene();
    stage.classList.toggle('is-puzzled', Boolean(illustratedScenes[sceneKey]?.puzzled) && (PUZZLED_PHASES.includes(ph) || (ph === P.CLEAR && !ui.replyShown)));
    syncContextNarrator();

    // narrator screens
    show(r.narratorBubble, !lesson.seg5 && ((ph === P.INTRO && ui.phraseVisible) || ph === P.WRAP || ph === P.COMPLETE));
    // Start (when sound needs a tap) is in the opening scene; nothing waits for a Start after her intro
    show(r.gate, false);
    show(r.start, false);
    show(r.doneCard, ph === P.COMPLETE);

    // situation screens: a small caption says who is speaking
    // (while the learner in the scene asks, the question is in the learner's bubble instead)
    const askingNow = ph === P.LISTENING && ui.playing && ui.currentClip === `${sit.id}-question`;
    show(r.listenChip, (ph === P.CONTEXT && !lesson.seg5) || (ph === P.LISTENING && !askingNow));
    r.listenText.textContent = ph === P.CONTEXT ? 'Listen to the situation…' : `Listen to the ${sit.otherName.toLowerCase()}…`;

    // the choices card keeps the result up while the feedback is in the bar
    const picked = ph === P.FEEDBACK ? state.choice : null;
    markChoice(r.ask, r.askTag, picked === 'ask' ? 'right' : picked === 'guess' ? 'answer' : '');
    markChoice(r.guess, r.guessTag, picked === 'guess' ? 'wrong' : '');
    r.ask.disabled = r.guess.disabled = ph !== P.DECISION;

    const learnerSays = askingNow ? CLIPS[ui.currentClip].text : PHRASE;
    if (r.learnerText.textContent !== learnerSays) r.learnerText.textContent = learnerSays;
    // not on the say-it screen: the learner in the scene does not say it there (the learner does)
    show(r.learnerBubble, ph === P.CLEAR || askingNow);
    show(r.replyBubble, ph === P.CLEAR && ui.replyShown);
    r.replyText.textContent = sit.reply;

    // rehearsal: the speaking task keeps its mic, "Hear my try" and Done
    show(r.rehearsal, ph === P.REHEARSAL);
    show(r.saybox, ph === P.REHEARSAL);
    show(r.primary, ph === P.REHEARSAL);
    const recording = ph === P.REHEARSAL && mic.status === 'recording';
    if (recording) recClock.start();
    else recClock.stop();
    r.saybox.classList.toggle('is-rec', recording);
    if (ph === P.REHEARSAL) {
      r.mic.classList.toggle('is-recording', recording);
      r.mic.disabled = mic.status === 'requesting' || mic.status === 'unsupported';
      const micLabel = recording ? 'Stop recording' : 'Record yourself saying the phrase';
      if (r.mic.getAttribute('aria-label') !== micLabel) {
        r.mic.setAttribute('aria-label', micLabel);
        r.mic.innerHTML = recording ? LK_WAVE : icons.mic; // recording: a moving sound wave (Segment 5's)
      }
      show(r.playback, mic.status === 'recorded' && Boolean(mic.url));
      showSaid(r.said, mic, MIC_TEXT); // the answer bar: what they say, or what to do (its placeholder)
    }

    // transcript
    show(r.transcriptBtn, ph !== P.TRANSITION);
    renderTranscript();

    // missing media: a notice (the flow never waits for a button)
    const fallbackVoice = ui.playing && ui.audioMode === 'tts';
    show(r.notice, ui.awaitingManual || fallbackVoice);
    r.skip.hidden = !fallbackVoice;
    if (ui.awaitingManual) {
      r.noticeText.textContent = 'Audio is not available on this device. The words are in the transcript.';
    } else if (fallbackVoice) {
      r.noticeText.textContent = 'Development fallback voice (recorded audio missing).';
      r.skip.textContent = 'Skip audio';
    }

    // screen reader announcements for new prompts
    if (ph === P.DECISION) announce(QUESTION);
    else if (ph === P.FEEDBACK) announce(`${state.choice === 'ask' ? 'That’s it!' : 'Not quite.'} ${FEEDBACK[situation().id][state.choice]}`);
    else if (ph === P.REHEARSAL) announce(promptText());
    else if (ph === P.CLEAR) announce(`${sit.otherName} says: ${sit.reply}`);
    else if (ph === P.COMPLETE) announce('Activity complete.');
    else if (ph === P.CONTEXT) announce(`Situation ${state.situation + 1} of ${SITUATIONS.length}: ${sit.label}. Listen.`);

    // keep keyboard focus alive when the focused control disappears
    if (focusBefore && focusBefore !== document.body && root.contains(focusBefore)) {
      const gone = focusBefore.hidden || focusBefore.disabled || focusBefore.closest('[hidden]');
      if (gone) {
        const target = [r.ask, r.mic, r.start, r.primary, r.gate, lesson.els.hint, lesson.els.listen, lesson.els.pause].find(
          (el) => !el.hidden && !el.disabled && !el.closest('[hidden]'),
        );
        target?.focus({ preventScroll: true });
      }
    }
  }

  // ---------- events ----------
  const on = (el, type, fn, opts) => el.addEventListener(type, fn, opts);

  on(r.gate, 'click', () => {
    if (state.phase !== P.INTRO || !ui.gate) return;
    ui.gate = false;
    playLine();
  });
  on(r.primary, 'click', () => send({ type: 'REHEARSAL_DONE' })); // Done ends the rehearsal
  on(r.start, 'click', () => {
    if (state.phase !== P.INTRO || !state.introReady) return;
    launch(r.start, SITUATIONS[0].id, 0, () => send({ type: 'START' }));
  });
  on(r.choices, 'click', (e) => {
    const btn = e.target.closest('[data-choice]');
    if (!btn || !send({ type: 'CHOOSE', choice: btn.dataset.choice })) return;
    Motion.pick(btn);
    if (btn.dataset.choice === 'ask') Motion.confetti(btn);
    else Motion.shake(btn);
  });
  on(r.again, 'click', () => send({ type: 'RESTART' }));
  on(r.mic, 'click', onMicButton);
  on(r.playback, 'click', onPlayback);
  on(r.skip, 'click', () => skipCurrent?.());
  on(r.transcriptBtn, 'click', () => {
    ui.transcriptOpen = !ui.transcriptOpen;
    render();
  });
  on(root, 'keydown', (e) => {
    if (e.key === 'Escape' && ui.transcriptOpen) {
      ui.transcriptOpen = false;
      render();
      r.transcriptBtn.focus();
    }
  });

  // (A hidden page also opens the kit's Pause pop-up, which stops sound and the timer.)
  const onVisibility = () => {
    audio.setHidden(document.hidden);
    if (document.hidden && mic.status === 'recording') mic.stop();
  };
  // Leaving the page: stop media and recording and discard the recording.
  // (Not destroy(): the page may come back from the back/forward cache, and
  // Listen then plays the current line again.)
  const onExit = () => {
    stopPlayback();
    mic.discard();
    render();
  };
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', onExit);

  // ---------- dev menu / tests: jump straight to a screen ----------
  /** id: 'intro', 0, 1, 2 (the situations) or 'wrap'. Restarts that screen from its first step. */
  function jump(id) {
    const target = /^\d+$/.test(String(id)) ? Number(id) : String(id);
    if (!['intro', 'wrap', ...SITUATIONS.map((_, i) => i)].includes(target)) return false;
    ui.gate = false; // the tap in the dev menu is the gesture audio needs
    ui.transcriptOpen = false;
    ui.resumeLine = false;
    if (lesson.isPaused()) lesson.resume();
    return send({ type: 'GOTO', target });
  }
  /** The screen in jump() terms: 'intro', '0', '1', '2' or 'wrap'. */
  function screen() {
    const ph = state.phase;
    if (ph === P.INTRO) return 'intro';
    if (ph === P.WRAP || ph === P.COMPLETE) return 'wrap';
    return String(state.situation);
  }

  // Stop media and recording, discard the local recording, release everything.
  function destroy() {
    if (destroyed) return;
    stopPlayback();
    cancelRehearsalWait();
    mic.discard();
    recClock.stop();
    audio.destroy();
    narrator.destroy();
    conductor.destroy();
    shopkeeper.destroy();
    for (const { rig } of Object.values(phoneActors)) rig.destroy();
    clearTimeout(leaveTimer);
    lesson.destroy();
    destroyed = true;
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', onExit);
  }

  // Decode before enabling the initial tap; no asynchronous wait inside its handler.
  narratorSettled = narrator.ready.then(() => {
    if (destroyed) return;
    narratorReady = true;
    narratorHost.style.aspectRatio = narrator.element.style.aspectRatio;
    r.gate.disabled = false;
    if (op?.startButton) op.startButton.disabled = false;
  }).catch(() => {
    if (destroyed) return;
    narratorFailed = true;
    narrator.destroy();
    audio.characters.Narrator = null;
    sceneKey = null;
    r.gate.disabled = false;
    if (op?.startButton) op.startButton.disabled = false;
    render(); // Static art and existing audio fallback remain available.
  });
  r.gate.disabled = true;

  // Arriving from the learning path: its launch cover is still "up"; show it
  // here and lift it away (design.md 7.3, cross-page case).
  try {
    const arriving = JSON.parse(sessionStorage.getItem(COVER_KEY));
    sessionStorage.removeItem(COVER_KEY);
    if (arriving) Motion.liftCover(r.cover, arriving);
  } catch {
    /* no cover to lift */
  }

  // ---------- go ----------
  beginIntro();
  render();

  return {
    destroy,
    getState: () => state,
    jump,
    screen,
    // test/debug hooks (no learner data)
    _debug: { ui, mic, audio, lesson, narrator, conductor, shopkeeper, friend: phoneActors.friend.rig, learner: phoneActors.learner.rig },
  };
}

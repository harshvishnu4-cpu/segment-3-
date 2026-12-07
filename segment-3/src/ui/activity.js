// Activity controller: wires the state machine to the DOM, the single audio
// manager, the microphone manager, the progress component and the idle timer.
import { PHASES as P, initialState, transition, isActionable } from '../core/stateMachine.js';
import { AudioManager } from '../core/audioManager.js';
import { MicManager } from '../core/micManager.js';
import { IdleTimer } from '../core/idleTimer.js';
import { resolveArt } from '../core/assets.js';
import {
  ACTIVITY_ID,
  CLIPS,
  FEEDBACK,
  NARRATOR_SCENE,
  PHRASE,
  QUESTION,
  SITUATIONS,
} from '../data/content.js';
import { createProgress } from './progress.js';
import { icons } from './icons.js';
import * as Motion from './motion.js';
import { markDone, COVER_KEY } from '../path/stages.js';

const COVER_TITLES = { bus: 'On the bus', market: 'At the market', phone: 'On the phone', wrap: 'Wrap-up' };

const TEMPLATE = `
<header class="topbar">
  <div class="topbar__side">
    <button type="button" class="tb-back" data-ref="back" aria-label="Back to the previous screen">${icons.back}<span>Back</span></button>
    <div class="menu" data-ref="menuWrap">
      <button type="button" class="tb-icon" data-ref="menuBtn" aria-expanded="false" aria-controls="screen-menu" aria-label="Screens menu">${icons.menu}</button>
      <nav class="menu__panel" id="screen-menu" data-ref="menu" data-anim="drop" aria-label="Go to screen" hidden>
        <button type="button" class="menu__item" data-goto="intro">Introduction</button>
        ${SITUATIONS.map((s, i) => `<button type="button" class="menu__item" data-goto="${i}">${i + 1}. ${s.label}</button>`).join('')}
        <button type="button" class="menu__item" data-goto="wrap">Wrap-up</button>
      </nav>
    </div>
  </div>
  <a class="tb-place" href="./path.html" aria-label="Ask Again. Go to the learning path">${icons.chat}<span>Ask Again</span></a>
  <div class="topbar__side topbar__side--end">
    <span class="tb-status" data-ref="status"></span>
  </div>
</header>

<div class="panel">
  <div class="panel__head">
    <span class="crumb">Communication Skills · Stage 1</span>
    <span class="panel__dots" data-ref="progressSlot"></span>
    <span class="soft-chip">Not graded</span>
  </div>
  <div class="panel__body">
<div class="stage" data-phase="intro">
  <p class="sr-only" data-ref="sceneDesc"></p>
  <div class="scene" data-ref="scene" aria-hidden="true">
    <img class="scene__bg" data-ref="bg" alt="" draggable="false">
    <img class="scene__bg scene__bg--puzzled" data-ref="bgPuzzled" alt="" draggable="false">
    <div class="scene__actors" data-ref="actors"></div>
  </div>

  <div class="hud hud--top-right">
    <button type="button" class="round-btn" data-ref="speaker" aria-label="Play the message again">${icons.speaker}</button>
    <button type="button" class="round-btn" data-ref="transcriptBtn" aria-expanded="false" aria-controls="transcript-panel" aria-label="Transcript">${icons.transcript}</button>
  </div>

  <div class="bubble bubble--narrator" data-ref="narratorBubble" data-anim="bubble" hidden><p>${PHRASE}</p></div>
  <button type="button" class="btn primary gate-btn" data-ref="gate" data-anim="pop" hidden>${icons.play}<span>Tap to listen</span></button>
  <button type="button" class="hero-start" data-ref="start" data-anim="pop" hidden>
    <span class="hero-start__disc"><span class="hero-start__ring" data-ref="startRing"></span>${icons.play}</span><span>Start</span>
  </button>

  <div class="bubble bubble--learner" data-ref="learnerBubble" data-anim="bubble" hidden><p>${PHRASE}</p></div>
  <div class="bubble bubble--reply" data-ref="replyBubble" data-anim="bubble" hidden><p data-ref="replyText"></p></div>

  <div class="listen-chip" data-ref="listenChip" data-anim="rise" hidden>
    <span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span data-ref="listenText"></span>
  </div>

  <div class="rehearsal" data-ref="rehearsal" data-anim="rise" hidden>
    <button type="button" class="mic-btn" data-ref="mic">${icons.mic}</button>
    <p class="rehearsal__status" data-ref="micStatus"></p>
    <div class="rehearsal__extra">
      <button type="button" class="btn secondary small" data-ref="playback" data-anim="pop" hidden>${icons.play}<span>Hear my try</span></button>
    </div>
  </div>

  <div class="qcard" data-ref="qcard" data-anim="card" hidden>
    <div class="qcard__head">
      <span class="qcard__icon">${icons.question}</span>
      <span class="qcard__label">Your choice</span>
      <span class="qcard__count" data-ref="qcount"></span>
    </div>
    <p class="qcard__q" data-ref="question">${QUESTION}</p>
    <div class="choices" data-ref="choices" role="group" aria-label="${QUESTION}">
      <button type="button" class="choice tile" data-ref="ask" data-choice="ask"><span class="choice__icon">${icons.question}</span><span>Ask again</span></button>
      <button type="button" class="choice tile" data-ref="guess" data-choice="guess"><span class="choice__icon">${icons.shrug}</span><span>Guess</span></button>
    </div>
  </div>

  <div class="sheet" data-ref="feedback" data-anim="sheet" hidden>
    <div class="sheet__inner">
      <span class="sheet__badge" data-ref="feedbackIcon"></span>
      <div class="sheet__text"><p class="sheet__title" data-ref="feedbackTitle"></p><p data-ref="feedbackText"></p></div>
      <button type="button" class="btn go" data-ref="sheetBtn">Practise it</button>
    </div>
  </div>

  <div class="done-card" data-ref="doneCard" data-anim="pop" hidden>
    <p class="done-card__title">Well done!</p>
    <p>You practised asking again in three places.</p>
    <div class="done-card__actions">
      <a class="btn primary" href="./path.html" data-ref="toPath">Learning path</a>
      <button type="button" class="btn secondary" data-ref="again">Play again</button>
    </div>
  </div>

  <div class="notice" data-ref="notice" data-anim="drop" hidden>
    <p data-ref="noticeText"></p>
    <button type="button" class="btn secondary small" data-ref="skip"></button>
  </div>

  <button type="button" class="btn primary stage-primary" data-ref="primary" hidden><span data-ref="primaryText"></span>${icons.play}</button>
  <button type="button" class="round-btn round-btn--replay" data-ref="replay" aria-label="Replay">${icons.replay}</button>

  <section class="transcript" id="transcript-panel" data-ref="transcript" data-anim="drop" aria-label="Transcript" hidden></section>
  <div class="veil" data-ref="veil" aria-hidden="true"></div>
  <div class="sr-only" aria-live="polite" data-ref="live"></div>
</div>
  </div>
</div>

<div class="cover" data-ref="cover" aria-hidden="true" hidden>
  <p class="cover__kicker"></p>
  <p class="cover__title"></p>
  <div class="cover__dots"></div>
</div>
<p class="rotate-hint">Turn your device sideways for a bigger view.</p>`;

export function createActivity(root, config = {}) {
  root.innerHTML = TEMPLATE;
  const stage = root.querySelector('.stage');
  const r = {};
  root.querySelectorAll('[data-ref]').forEach((el) => (r[el.dataset.ref] = el));

  const progress = createProgress(SITUATIONS.map((s) => s.label));
  r.progressSlot.append(progress.el);

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const narratorHost = document.createElement('div');
  narratorHost.className = 'actor actor--narrator actor--layered';
  const narrator = new window.Narrator(narratorHost, { assetBase: config.narratorAssets });
  const conductorHost = document.createElement('div');
  conductorHost.className = 'bus-conductor';
  const conductor = new window.Narrator(conductorHost, {
    assetBase: './assets/bus-conductor/', label: 'Conductor', fixedLayers: true,
  });
  const shopkeeperHost = document.createElement('div');
  shopkeeperHost.className = 'market-shopkeeper';
  const shopkeeper = new window.Narrator(shopkeeperHost, {
    assetBase: './assets/market-shopkeeper/', label: 'Shopkeeper', fixedLayers: true,
  });
  const phoneActors = Object.fromEntries(['Learner', 'Friend'].map(label => {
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
    bus: { background: './assets/bus-conductor/scene.png', puzzled: './assets/bus-conductor/scene-puzzled.webp', characters: [conductorHost] },
    market: { background: './assets/market-shopkeeper/scene.png', puzzled: './assets/market-shopkeeper/scene-puzzled.webp', characters: [shopkeeperHost] },
    phone: { background: './assets/phone-call/scene.png', puzzled: './assets/phone-call/scene-puzzled.webp', characters: [phoneActors.learner.host, phoneActors.friend.host] },
  };
  const PUZZLED_PHASES = [P.DECISION, P.FEEDBACK, P.REHEARSAL];
  let narratorFailed = false;
  const audio = new AudioManager({ narrator, conductor, shopkeeper,
    learner: phoneActors.learner.rig, friend: phoneActors.friend.rig, narratorCues: config.narratorCues, sources: config.audioSources || {}, clips: CLIPS, allowTts: config.tts !== false });
  const mic = new MicManager({ onChange: onMicChange });

  let state = initialState();
  let run = 0; // identifies the current playback sequence / timed step
  let skipCurrent = null;
  let destroyed = false;
  let sceneKey = null;
  let transitionTimer = null;
  let heroTween = null;
  let listenTimer = null;
  let coverUntil = 0;
  let coverBusy = false;
  let primaryWasEnabled = false;
  let leaveTimer = null;
  const CONTEXT_EXIT_MS = 650; // keep in step with context-guide-leave in main.css
  let nudgeTimer = null;
  let lastAnnounced = '';
  const ui = {
    gate: false,
    phraseVisible: false,
    playing: false,
    audioMode: null, // 'file' | 'tts' | 'none'
    awaitingManual: false,
    currentClip: null,
    transcriptOpen: false,
    menuOpen: false,
    playbackActive: false,
    usedFallbackVoice: false,
  };

  const idle = new IdleTimer({
    limitMs: (config.idleSeconds || 120) * 1000,
    isHidden: () => document.hidden,
    onIdle: onIdle,
  });

  // ---------- state machine plumbing ----------
  function send(event) {
    if (destroyed) return false;
    const prev = state;
    const nextState = transition(state, event);
    if (nextState === prev) return false; // invalid / duplicate input: ignore
    state = nextState;
    // A menu jump always restarts the target screen, even if it is the current one.
    if (event.type === 'GOTO' || prev.phase !== state.phase || prev.situation !== state.situation) enterPhase(prev);
    if (!prev.completionEmitted && state.completionEmitted) emitComplete();
    render();
    if (state.phase === P.COMPLETE && prev.phase !== P.COMPLETE) Motion.confetti(r.doneCard);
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
    clearTimeout(transitionTimer);
    clearTimeout(listenTimer);
    if (prev.phase === P.REHEARSAL) mic.discard(); // recording never outlives rehearsal
    const id = situation().id;
    switch (state.phase) {
      case P.INTRO:
        ui.phraseVisible = false;
        beginIntro();
        break;
      case P.CONTEXT:
        afterCover(() => startSequence([`${id}-context`], { onDone: () => send({ type: 'CONTEXT_DONE' }) }));
        break;
      case P.LISTENING: {
        // Let the narrator fade out and the scene come into focus first.
        const my = ++run;
        listenTimer = setTimeout(
          () => my === run && startSequence([`${id}-unclear`], { onDone: () => send({ type: 'LISTEN_DONE' }) }),
          reducedMotion?.matches ? 60 : CONTEXT_EXIT_MS + 250,
        );
        break;
      }
      case P.FEEDBACK:
        // The feedback sheet has its own button; the line plays once meanwhile.
        startSequence([`feedback-${state.choice}`]);
        break;
      case P.REHEARSAL:
        if (id === 'phone' && audio.hasFile('phone-ask-again')) {
          startSequence(['phone-ask-again'], { optional: true });
        }
        break;
      case P.CLEAR:
        startSequence([`${id}-clear`], { onDone: () => send({ type: 'CLEAR_DONE' }) });
        break;
      case P.TRANSITION: {
        const my = ++run;
        transitionTimer = setTimeout(
          () => my === run && send({ type: 'TRANSITION_DONE' }),
          reducedMotion?.matches ? 60 : 450,
        );
        break;
      }
      case P.WRAP:
        afterCover(() => startSequence(['wrap'], { onDone: () => send({ type: 'WRAP_NARRATION_DONE' }) }));
        break;
      default:
        break; // decision, rehearsal, complete: wait for the learner
    }
  }

  // Audio for a new screen waits until the launch cover has lifted.
  function afterCover(start) {
    const wait = coverUntil - performance.now();
    if (wait <= 0) return start();
    const my = ++run;
    listenTimer = setTimeout(() => my === run && start(), wait);
  }

  // Start / Next: play the launch cover and change the screen underneath it.
  function launch(from, key, index, change) {
    if (coverBusy) return;
    coverBusy = true;
    const total = Motion.launchCover(
      r.cover,
      from,
      { kicker: key === 'wrap' ? 'Ask Again' : `Ask Again · Situation ${index + 1} of ${SITUATIONS.length}`, title: COVER_TITLES[key], index, total: SITUATIONS.length },
      () => {
        coverUntil = performance.now() + (Motion.reducedMotion() ? 0 : 1150);
        change();
      },
    );
    setTimeout(() => (coverBusy = false), total);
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

  async function startSequence(ids, { onClipStart, onDone, optional = false } = {}) {
    stopPlayback();
    const my = run;
    let skipped = false;
    let releaseManual = null;
    skipCurrent = () => {
      skipped = true;
      audio.stop();
      releaseManual?.();
    };
    for (const id of ids) {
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
          render();
        },
      });
      if (my !== run || destroyed) return;
      if (skipped) break;
      if (result === 'unavailable') {
        if (optional) break;
        // Nothing can play on this device: wait for the manual Continue.
        ui.playing = false;
        ui.awaitingManual = true;
        ui.audioMode = 'none';
        render();
        await new Promise((resolve) => (releaseManual = resolve));
        if (my !== run || destroyed) return;
        break;
      }
      if (result === 'stopped') break;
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

  function beginIntro() {
    if (needsGesture()) {
      ui.gate = true; // respect autoplay rules: wait for a tap
      return;
    }
    playIntro();
  }

  function playIntro() {
    ui.gate = false;
    startSequence(['intro-1', 'intro-2'], {
      onClipStart: (id) => {
        if (id === 'intro-2') ui.phraseVisible = true; // reveal the phrase on cue
      },
      onDone: () => {
        ui.phraseVisible = true;
        send({ type: 'INTRO_NARRATION_DONE' });
      },
    });
  }

  // Clips that belong to what is currently on screen (replay + transcript).
  function phaseClips() {
    const id = situation().id;
    switch (state.phase) {
      case P.INTRO:
        return ['intro-1', 'intro-2'];
      case P.CONTEXT:
        return [`${id}-context`];
      case P.LISTENING:
      case P.DECISION:
        return [`${id}-context`, `${id}-unclear`];
      case P.FEEDBACK:
        return [`feedback-${state.choice}`];
      case P.REHEARSAL:
        return id === 'phone' ? [`feedback-${state.choice}`, 'phone-ask-again'] : [`feedback-${state.choice}`];
      case P.CLEAR:
        return [`${id}-clear`];
      case P.WRAP:
      case P.COMPLETE:
        return ['wrap'];
      default:
        return [];
    }
  }

  function replayCurrent() {
    if (mic.busy) return;
    const id = situation().id;
    switch (state.phase) {
      case P.INTRO:
        playIntro();
        break;
      case P.CONTEXT:
        startSequence([`${id}-context`], { onDone: () => send({ type: 'CONTEXT_DONE' }) });
        break;
      case P.LISTENING:
        startSequence([`${id}-unclear`], { onDone: () => send({ type: 'LISTEN_DONE' }) });
        break;
      case P.DECISION:
        startSequence([`${id}-context`, `${id}-unclear`]);
        break;
      case P.FEEDBACK:
      case P.REHEARSAL:
        if (id === 'phone' && audio.hasFile('phone-ask-again')) startSequence(['phone-ask-again'], { optional: true });
        else startSequence([`feedback-${state.choice}`]);
        break;
      case P.CLEAR:
        // CLEAR_DONE is guarded by the machine, so progress cannot double-count.
        startSequence([`${id}-clear`], { onDone: () => send({ type: 'CLEAR_DONE' }) });
        break;
      case P.WRAP:
        startSequence(['wrap'], { onDone: () => send({ type: 'WRAP_NARRATION_DONE' }) });
        break;
      case P.COMPLETE:
        send({ type: 'RESTART' });
        break;
      default:
        break;
    }
  }

  // ---------- inactivity ----------
  function onIdle(count) {
    // Re-present the prompt without penalty. Audio is repeated at most twice
    // per prompt; after that only the visual nudge repeats.
    stage.classList.remove('is-nudging');
    void stage.offsetWidth;
    stage.classList.add('is-nudging');
    clearTimeout(nudgeTimer);
    nudgeTimer = setTimeout(() => stage.classList.remove('is-nudging'), 2400);
    const nudge = [r.start, r.primary, r.mic, r.ask, r.guess].filter((el) => !el.hidden && !el.disabled && !el.closest('[hidden]'));
    if (nudge.length) Motion.pop(nudge, 1.06);
    if (count > 2) return;
    if (state.phase === P.INTRO) startSequence(['intro-2']);
    else if (state.phase === P.DECISION) startSequence([`${situation().id}-unclear`]);
    else announce(promptText(), true);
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

  function syncIdle() {
    const active =
      isActionable(state) && !ui.playing && !ui.awaitingManual && !ui.playbackActive && !mic.busy;
    idle.setActive(active, `${state.phase}:${state.situation}`);
  }

  // ---------- microphone ----------
  function onMicChange() {
    if (destroyed) return;
    render();
  }

  function onMicButton() {
    if (state.phase !== P.REHEARSAL) return;
    if (mic.status === 'recording') {
      mic.stop();
    } else if (mic.status !== 'requesting') {
      stopPlayback(); // never record over our own audio
      mic.start();
    }
  }

  async function onPlayback() {
    if (state.phase !== P.REHEARSAL || !mic.url || mic.busy) return;
    stopPlayback();
    const my = run;
    ui.playbackActive = true;
    render();
    await audio.playUrl(mic.url);
    if (my !== run) return;
    ui.playbackActive = false;
    render();
  }

  const MIC_TEXT = {
    idle: 'Tap the mic and say it. No mic? Say it aloud, then tap Done.',
    requesting: 'Allow the microphone to record…',
    recording: 'Recording… tap to stop.',
    recorded: 'Nice! Kept on this device only. Tap the mic to try again.',
    denied: 'The microphone is off. Say it out loud, then tap Done.',
    unsupported: 'No microphone here. Say it out loud, then tap Done.',
    error: 'The microphone did not work. Say it out loud, then tap Done.',
  };

  // ---------- rendering ----------
  function setScene() {
    const inSituation = ![P.INTRO, P.WRAP, P.COMPLETE].includes(state.phase);
    // During the transition the outgoing scene stays put under the veil.
    if (state.phase === P.TRANSITION) return;
    const scene = inSituation ? situation() : NARRATOR_SCENE;
    const key = inSituation ? scene.id : 'narrator';
    if (key === sceneKey) return;
    sceneKey = key;
    stage.dataset.scene = key;
    const illustration = illustratedScenes[key];
    if (illustration) {
      r.bg.src = illustration.background;
      r.bgPuzzled.src = illustration.puzzled;
      r.actors.replaceChildren(...illustration.characters);
      r.sceneDesc.textContent = scene.description;
      return;
    }
    r.bg.src = resolveArt(scene.background).url;
    r.bgPuzzled.removeAttribute('src');
    r.actors.replaceChildren(
      ...scene.actors.map((actor) => {
        const wrap = document.createElement('div');
        wrap.className = `actor actor--${actor.role}`;
        if (actor.role === 'narrator' && !narratorFailed) return narratorHost;
        const img = document.createElement('img');
        img.src = resolveArt(actor.art).url;
        img.alt = '';
        img.draggable = false;
        wrap.append(img);
        if (actor.role === 'inset') {
          const badge = document.createElement('span');
          badge.className = 'actor__signal';
          badge.innerHTML = icons.signal;
          wrap.append(badge);
        }
        return wrap;
      }),
    );
    r.sceneDesc.textContent = scene.description;
  }

  // Reuse the same rig/audio element for each introduction, including context replays.
  // Scene actors remain mounted when the guide leaves for the actual dialogue.
  function syncContextNarrator() {
    const narratorScene = [P.INTRO, P.WRAP, P.COMPLETE].includes(state.phase);
    const introducing = !narratorScene && !narratorFailed &&
      (state.phase === P.CONTEXT || (ui.playing && ui.currentClip === `${situation().id}-context`));
    // While she introduces a situation the scene behind her is blurred (CSS on
    // .is-context-intro). When she finishes she fades out and the scene sharpens.
    // She also stands centre stage over the blurred scene for the whole
    // feedback step (and whenever the feedback line is replayed).
    const givingFeedback = !narratorFailed && !narratorScene && (state.phase === P.FEEDBACK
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
        if (![P.INTRO, P.WRAP, P.COMPLETE].includes(state.phase)) narratorHost.remove();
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

  function render() {
    if (destroyed) return;
    const ph = state.phase;
    const sit = situation();
    const focusBefore = document.activeElement;
    stage.dataset.phase = ph;
    stage.classList.toggle('is-playing', ui.playing);
    stage.classList.toggle('is-veiled', ph === P.TRANSITION);
    setScene();
    stage.classList.toggle('is-puzzled', Boolean(illustratedScenes[sceneKey]?.puzzled) && PUZZLED_PHASES.includes(ph));
    syncContextNarrator();
    const inSit = ![P.INTRO, P.WRAP, P.COMPLETE].includes(ph);
    progress.update(state.completed, inSit ? state.situation : -1);
    r.status.innerHTML = `<b>${state.completed}</b> of ${SITUATIONS.length} done`;
    r.back.disabled = false; // on the introduction, Back returns to the learning path

    // narrator screens
    show(r.narratorBubble, (ph === P.INTRO && ui.phraseVisible) || ph === P.WRAP || ph === P.COMPLETE);
    show(r.gate, ph === P.INTRO && ui.gate);
    show(r.start, ph === P.INTRO && !ui.gate);
    r.start.disabled = !state.introReady;
    if (state.introReady && ph === P.INTRO && !heroTween) heroTween = Motion.heroPulse(r.startRing);
    if (ph !== P.INTRO && heroTween) {
      heroTween.kill();
      heroTween = null;
    }
    show(r.doneCard, ph === P.COMPLETE);

    // situation screens
    const listening = ph === P.CONTEXT || ph === P.LISTENING;
    show(r.listenChip, listening);
    r.listenText.textContent = ph === P.CONTEXT ? 'Listen to the situation…' : `Listen to the ${sit.otherName.toLowerCase()}…`;
    show(r.speaker, ph === P.LISTENING || ph === P.DECISION);
    r.speaker.disabled = ph !== P.DECISION;
    // The question card stays up behind the feedback sheet, showing the result.
    show(r.qcard, ph === P.DECISION || ph === P.FEEDBACK);
    r.qcount.textContent = `${state.situation + 1} of ${SITUATIONS.length}`;
    const picked = ph === P.FEEDBACK ? state.choice : null;
    r.ask.classList.toggle('is-right', picked === 'ask');
    r.ask.classList.toggle('is-answer', picked === 'guess');
    r.guess.classList.toggle('is-wrong', picked === 'guess');
    r.ask.disabled = r.guess.disabled = ph !== P.DECISION;
    show(r.learnerBubble, ph === P.REHEARSAL || ph === P.CLEAR);
    show(r.replyBubble, ph === P.CLEAR);
    r.replyText.textContent = sit.reply;

    const hasFeedback = ph === P.FEEDBACK && state.choice;
    show(r.feedback, Boolean(hasFeedback));
    if (hasFeedback) {
      r.feedback.dataset.choice = state.choice;
      r.feedbackTitle.textContent = state.choice === 'ask' ? 'That’s it!' : 'Not quite';
      r.feedbackText.textContent = FEEDBACK[state.choice];
      const icon = state.choice === 'ask' ? icons.check : icons.info;
      if (r.feedbackIcon.dataset.icon !== state.choice) {
        r.feedbackIcon.dataset.icon = state.choice;
        r.feedbackIcon.innerHTML = icon;
      }
    }

    // rehearsal
    show(r.rehearsal, ph === P.REHEARSAL);
    if (ph === P.REHEARSAL) {
      const recording = mic.status === 'recording';
      r.mic.classList.toggle('is-recording', recording);
      r.mic.disabled = mic.status === 'requesting' || mic.status === 'unsupported';
      const micLabel = recording ? 'Stop recording' : 'Record yourself saying the phrase';
      if (r.mic.getAttribute('aria-label') !== micLabel) {
        r.mic.setAttribute('aria-label', micLabel);
        r.mic.innerHTML = recording ? icons.stop : icons.mic;
      }
      r.micStatus.textContent = MIC_TEXT[mic.status] || MIC_TEXT.idle;
      show(r.playback, mic.status === 'recorded' && Boolean(mic.url));
    }

    // primary button
    const primary = {
      [P.REHEARSAL]: { text: 'Done', enabled: true },
      [P.CLEAR]: { text: state.situation === SITUATIONS.length - 1 ? 'Continue' : 'Next', enabled: state.clearDone },
      [P.WRAP]: { text: 'Continue', enabled: state.wrapReady },
    }[ph];
    show(r.primary, Boolean(primary));
    if (primary) {
      r.primaryText.textContent = primary.text;
      r.primary.disabled = !primary.enabled;
      // a button that has just been unlocked settles with a spring
      if (primary.enabled && !primaryWasEnabled && ph !== P.REHEARSAL) Motion.unlock(r.primary);
    }
    primaryWasEnabled = Boolean(primary?.enabled);

    // replay
    show(r.replay, ph !== P.TRANSITION);
    r.replay.disabled = mic.busy || (ph === P.INTRO && ui.gate);
    r.replay.setAttribute('aria-label', ph === P.COMPLETE ? 'Play the activity again' : 'Replay');

    // transcript
    show(r.transcriptBtn, ph !== P.TRANSITION);
    renderTranscript();

    // missing-media notice + manual way forward
    const fallbackVoice = ui.playing && ui.audioMode === 'tts';
    show(r.notice, ui.awaitingManual || fallbackVoice);
    if (ui.awaitingManual) {
      r.noticeText.textContent = 'Audio is not available on this device. Open the transcript, or continue.';
      r.skip.textContent = 'Continue without audio';
    } else if (fallbackVoice) {
      r.noticeText.textContent = 'Development fallback voice (recorded audio missing).';
      r.skip.textContent = 'Skip audio';
    }

    // screens menu
    r.menuBtn.setAttribute('aria-expanded', String(ui.menuOpen));
    show(r.menu, ui.menuOpen);
    const here = ph === P.INTRO ? 'intro' : ph === P.WRAP || ph === P.COMPLETE ? 'wrap' : String(state.situation);
    r.menu.querySelectorAll('[data-goto]').forEach((item) => {
      if (item.dataset.goto === here) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });

    // screen reader announcements for new prompts
    if (ph === P.DECISION) announce(QUESTION);
    else if (ph === P.FEEDBACK) announce(FEEDBACK[state.choice]);
    else if (ph === P.REHEARSAL) announce(promptText());
    else if (ph === P.CLEAR) announce(`${sit.otherName} says: ${sit.reply}`);
    else if (ph === P.COMPLETE) announce('Activity complete.');
    else if (ph === P.CONTEXT) announce(`${sit.label}. Listen.`);

    // keep keyboard focus alive when the focused control disappears
    if (focusBefore && focusBefore !== document.body && root.contains(focusBefore)) {
      const gone = focusBefore.hidden || focusBefore.disabled || focusBefore.closest('[hidden]');
      if (gone) {
        const target = [r.sheetBtn, r.ask, r.mic, r.start, r.primary, r.skip, r.gate, r.replay].find(
          (el) => !el.hidden && !el.disabled && !el.closest('[hidden]'),
        );
        target?.focus({ preventScroll: true });
      }
    }
    syncIdle();
  }

  // ---------- events ----------
  const on = (el, type, fn, opts) => el.addEventListener(type, fn, opts);

  on(r.gate, 'click', () => state.phase === P.INTRO && ui.gate && playIntro());
  on(r.primary, 'click', () => {
    switch (state.phase) {
      case P.REHEARSAL:
        send({ type: 'REHEARSAL_DONE' });
        break;
      case P.CLEAR: {
        if (!state.clearDone || coverBusy) break;
        const last = state.situation === SITUATIONS.length - 1;
        const nextKey = last ? 'wrap' : SITUATIONS[state.situation + 1].id;
        if (Motion.reducedMotion()) send({ type: 'NEXT' });
        else {
          launch(r.primary, nextKey, last ? SITUATIONS.length : state.situation + 1, () => {
            // the cover replaces the plain fade between situations
            if (send({ type: 'NEXT' })) send({ type: 'TRANSITION_DONE' });
          });
        }
        break;
      }
      case P.WRAP:
        send({ type: 'WRAP_CONTINUE' });
        break;
      default:
        break;
    }
  });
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
  on(r.sheetBtn, 'click', () => send({ type: 'FEEDBACK_DONE' }));
  on(r.again, 'click', () => send({ type: 'RESTART' }));
  on(r.back, 'click', () => {
    const ph = state.phase;
    if (ph === P.INTRO) {
      stopPlayback();
      window.location.href = './path.html';
      return;
    }
    const target = ph === P.WRAP || ph === P.COMPLETE ? SITUATIONS.length - 1 : state.situation === 0 ? 'intro' : state.situation - 1;
    send({ type: 'GOTO', target });
  });
  on(r.replay, 'click', replayCurrent);
  on(r.speaker, 'click', () => {
    if (state.phase === P.DECISION) startSequence([`${situation().id}-unclear`]);
  });
  on(r.mic, 'click', onMicButton);
  on(r.playback, 'click', onPlayback);
  on(r.skip, 'click', () => skipCurrent?.());
  on(r.transcriptBtn, 'click', () => {
    ui.transcriptOpen = !ui.transcriptOpen;
    render();
  });
  on(r.menuBtn, 'click', () => {
    ui.menuOpen = !ui.menuOpen;
    render();
    if (ui.menuOpen) (r.menu.querySelector('[aria-current]') || r.menu.querySelector('[data-goto]')).focus();
  });
  on(r.menu, 'click', (e) => {
    const item = e.target.closest('[data-goto]');
    if (!item) return;
    const target = /^\d+$/.test(item.dataset.goto) ? Number(item.dataset.goto) : item.dataset.goto;
    ui.menuOpen = false;
    ui.gate = false; // the tap on the menu is the gesture audio needs
    if (!send({ type: 'GOTO', target })) render();
    r.menuBtn.focus();
  });
  // tap anywhere else closes the menu
  on(root, 'pointerdown', (e) => {
    if (ui.menuOpen && !r.menuWrap.contains(e.target)) {
      ui.menuOpen = false;
      render();
    }
  });
  on(root, 'keydown', (e) => {
    if (e.key === 'Escape' && ui.menuOpen) {
      ui.menuOpen = false;
      render();
      r.menuBtn.focus();
      return;
    }
    if (e.key === 'Escape' && ui.transcriptOpen) {
      ui.transcriptOpen = false;
      render();
      r.transcriptBtn.focus();
    }
  });

  const onActivity = () => idle.activity();
  const onVisibility = () => {
    audio.setHidden(document.hidden);
    if (document.hidden && mic.status === 'recording') mic.stop();
    syncIdle();
  };
  // Leaving the page: stop media and recording and discard the recording.
  // (Not destroy(): the page may come back from the back/forward cache, and
  // Replay then restarts the current step.)
  const onExit = () => {
    stopPlayback();
    mic.discard();
    render();
  };
  on(root, 'pointerdown', onActivity, { passive: true });
  on(root, 'keydown', onActivity);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', onExit);

  // Stop media and recording, discard the local recording, release everything.
  function destroy() {
    if (destroyed) return;
    stopPlayback();
    mic.discard();
    audio.destroy();
    narrator.destroy();
    conductor.destroy();
    shopkeeper.destroy();
    for (const { rig } of Object.values(phoneActors)) rig.destroy();
    idle.stop();
    clearTimeout(transitionTimer);
    clearTimeout(listenTimer);
    clearTimeout(nudgeTimer);
    destroyed = true;
    root.removeEventListener('pointerdown', onActivity);
    root.removeEventListener('keydown', onActivity);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', onExit);
  }

  // Decode before enabling the initial tap; no asynchronous wait inside its handler.
  narrator.ready.then(() => {
    if (destroyed) return;
    narratorHost.style.aspectRatio = narrator.element.style.aspectRatio;
    r.gate.disabled = false;
  }).catch(() => {
    if (destroyed) return;
    narratorFailed = true;
    narrator.destroy();
    audio.characters.Narrator = null;
    sceneKey = null;
    r.gate.disabled = false;
    render(); // Static art and existing audio fallback remain available.
  });
  r.gate.disabled = true;

  // Arriving from the learning path: its launch cover is still "up"; show it
  // here and lift it into the top bar (design.md 7.3, cross-page case).
  try {
    const arriving = JSON.parse(sessionStorage.getItem(COVER_KEY));
    sessionStorage.removeItem(COVER_KEY);
    if (arriving) Motion.liftCover(r.cover, arriving);
  } catch {
    /* no cover to lift */
  }

  // ---------- go ----------
  idle.start();
  beginIntro();
  render();

  return {
    destroy,
    getState: () => state,
    // test/debug hooks (no learner data)
    _debug: { ui, mic, audio, idle, narrator, conductor, shopkeeper, friend: phoneActors.friend.rig, learner: phoneActors.learner.rig },
  };
}

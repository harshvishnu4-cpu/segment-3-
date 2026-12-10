// Everything on screen. It keeps no progress of its own: main.js hands it the
// session and it reports taps through onAction(name, value). The screen layout
// (header with dots, Hint, Pause, Listen and timer; instruction panel; feedback
// bar) is the shared lesson kit, shared/lesson/lesson.js.
//
// Question screens are two white cards: the visual on the left (Sana's voice
// message, the sentence a word comes from, the two ideas to join) and the
// answers on the right (the four words found, what a word does, the
// microphone). A screen is built once and then patched, so a drag across words
// is never interrupted.

import { TITLE, NARRATION, TEACH_NOTE, TAGS, TAG_ORDER, SANA, INSTRUCTION, TARGETS, TARGET_TOKENS, FIND, SORT, CARDS, SPEAK, SPEAK_INSTRUCTION, COPY } from './content.js';
import { P, target, tagDone } from './state-machine.js';
import { withGuide } from '../../src/guide.js';
import { tokenize, wordsOf, createHighlighter } from '../../stage-4/src/highlight.js'; // the word-by-word highlighter Stage 4 uses
import { createLesson } from '../../../shared/lesson/lesson.js';

const svg = (body, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const L = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  speaker: svg(`<path fill="currentColor" d="M4 9.500h3.200L12 5.600v12.800l-4.800-3.900H4z"/><path ${L} stroke-width="2.200" d="M15.500 9.200a4 4 0 0 1 0 5.600M18.200 6.600a7.600 7.600 0 0 1 0 10.800"/>`),
  play: svg('<path fill="currentColor" d="M8 5.200v13.600a1 1 0 0 0 1.500.900l11-6.800a1 1 0 0 0 0-1.800l-11-6.800A1 1 0 0 0 8 5.200z"/>'),
  pause: svg('<rect x="6" y="5" width="4.500" height="14" rx="1.500" fill="currentColor"/><rect x="13.500" y="5" width="4.500" height="14" rx="1.500" fill="currentColor"/>'),
  stop: svg('<rect x="6.500" y="6.500" width="11" height="11" rx="2.500" fill="currentColor"/>'),
  replay: svg(`<path ${L} stroke-width="2.300" d="M19 12a7 7 0 1 1-2.600-5.400"/><path fill="currentColor" d="M20.500 3.200v6h-6z"/>`),
  mic: svg(`<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path ${L} stroke-width="2.300" d="M5.800 11.500a6.200 6.200 0 0 0 12.400 0M12 17.800V21M8.800 21h6.400"/>`),
  check: svg(`<path ${L} stroke-width="3" d="M5 12.500l4.500 4.500L19 7.500"/>`),
  info: svg(`<circle cx="12" cy="12" r="9" ${L} stroke-width="2.200"/><path ${L} d="M12 11v5.500"/><circle cx="12" cy="7.600" r="1.500" fill="currentColor"/>`),
  // the three jobs
  plus: svg(`<path ${L} stroke-width="3.200" d="M12 5v14M5 12h14"/>`),
  swap: svg(`<path ${L} stroke-width="2.800" d="M4 12h16M8 7.500L3.500 12 8 16.500M16 7.500l4.500 4.500-4.500 4.500"/>`),
  question: svg(`<path ${L} stroke-width="3" d="M8 9a4 4 0 1 1 6.200 3.300c-1.300.900-2.200 1.600-2.200 3.200"/><circle cx="12" cy="20" r="1.800" fill="currentColor"/>`),
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const tagChip = (id) => `<span class="s6-tag" data-tag="${id}">${ICON[TAGS[id].icon]}<span>${esc(TAGS[id].label)}</span></span>`;
const WORDS = wordsOf(SANA.voice.text);

// ---------- progress dots: finding the words, the four words to classify, the four cards ----------
export const STEPS = 1 + TARGETS.length + CARDS.length;
function stepOf(s) {
  if (s.phase === P.LISTEN || s.phase === P.HIGHLIGHT) return 0;
  if (s.phase === P.CLASSIFY) return 1 + s.tagIndex;
  if (s.phase === P.SPEAK) return 1 + TARGETS.length + s.cardIndex;
  return -1;
}

/** The self-check under a speaking card's model. */
export const speakCheck = (c) => `${SPEAK.check} ${SPEAK.other}${c.also ? ` ${c.also}` : ''}`;

/** What the feedback bar says for this session: { kind, text, title } or null. */
export function feedbackFor(s) {
  if (s.phase === P.HIGHLIGHT) {
    if (s.highlightResult === 'correct') return { kind: 'good', text: FIND.right.replace(/^Yes,?\s*/, '') };
    if (s.highlightResult === 'revealed') return { kind: 'shown', text: FIND.reveal };
    if (s.limitNote) return { kind: 'info', text: FIND.limit };
    if (s.highlightAttempts === 1) return s.hintVisible ? { kind: 'fix', text: TARGETS.find((t) => t.id === s.highlightHint).hint, title: 'Hint' } : { kind: 'fix', text: FIND.retry(s.highlightKept) };
  } else if (s.phase === P.CLASSIFY) {
    const t = target(s);
    if (s.tagResults[t.id] === 'correct') return { kind: 'good', text: t.feedback };
    if (s.tagResults[t.id] === 'revealed') return { kind: 'shown', text: t.feedback };
    if (s.tagTried.length) return s.tagHint ? { kind: 'fix', text: SORT.hint, title: 'Hint' } : { kind: 'fix', text: SORT.retry };
  } else if (s.phase === P.SPEAK) {
    if (s.modelShown) return { kind: 'info', text: speakCheck(CARDS[s.cardIndex]) };
    if (s.micNote && s.recordingState === 'idle') return { kind: 'info', text: SPEAK.mic[s.micNote] };
  }
  return null;
}

/** Whether the Hint button is offered: after a first wrong try, until the answer. */
export const hintOffered = (s) => (s.phase === P.HIGHLIGHT && s.highlightAttempts === 1 && !s.highlightResult) || (s.phase === P.CLASSIFY && s.tagTried.length === 1 && !tagDone(s));

export function createUI(app, { onAction, onSelect, backUrl, imageUrl, timeLimit = 0, lessonHooks = {} }) {
  const lesson = createLesson(app, { title: TITLE, backUrl, steps: STEPS, timeLimit, ...lessonHooks });
  lesson.body.innerHTML = `
    <div class="frame s6" data-phase="teach">
      <div class="s6-main"></div>
      <div class="sheet" hidden></div>
      <p class="sr-only" role="status" aria-live="polite"></p>
    </div>`;
  const $ = (sel) => app.querySelector(sel);
  const frame = $('.frame');
  const main = $('.s6-main');
  const sheet = $('.sheet');
  const live = $('.frame > .sr-only');
  const avatar = imageUrl(SANA.avatar);
  const face = avatar ? `<img class="s6-avatar" src="${esc(avatar)}" alt="" draggable="false">` : `<span class="s6-avatar s6-avatar--initial" aria-hidden="true">${esc(SANA.name[0])}</span>`;

  app.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled || !app.contains(btn)) return;
    onAction(btn.dataset.act, btn.dataset.value);
  });

  let built = '';
  let shownFeedback = '';
  let highlighter = null;
  let current = null;
  const focusIn = (root, sel) => {
    const node = root.querySelector(sel);
    if (node) node.focus({ preventScroll: true });
  };
  /** Focus is nowhere useful (on the page itself, or on a control that has just closed). */
  const lost = () => {
    const a = document.activeElement;
    return !a || a === document.body || (main.contains(a) && a.disabled);
  };
  const card = (inner, cls = '') => `<div class="card ${cls}" role="group">${inner}</div>`;
  const who = (sub) => `<header class="s6-who">${face}<div><p class="s6-who__name">${esc(SANA.name)}</p><p class="s6-who__sub">${esc(sub)}</p></div></header>`;
  const voice = `<div class="s6-voice">
      <button class="s6-voice__play" type="button" data-act="voice" aria-label="Play Sana’s message">${ICON.play}</button>
      <div class="s6-voice__bar" role="progressbar" aria-label="Playback" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
      <span class="s6-voice__time">0:00</span>
      <button class="s6-voice__again" type="button" data-act="voice-again" aria-label="Play it again from the start">${ICON.replay}</button>
    </div>`;

  function wordsHtml(from, to, focus) {
    // the message, or one sentence of it, as separate words; spaces and punctuation are kept as they are
    let n = 0;
    let out = '';
    for (const p of tokenize(SANA.voice.text)) {
      if (p.word == null) {
        const before = n - 1;
        const idea = focus == null ? '' : before + 1 < focus ? ' is-idea1' : before > focus ? ' is-idea2' : ''; // the space inside one idea is marked with it
        if (before >= from && before < to) out += `<span class="s6-gap${idea}" data-gap="${before}">${esc(p.text)}</span>`;
        else if (before === to) out += `<span class="s6-gap">${esc(p.text.trimEnd())}</span>`; // the sentence's own full stop
        continue;
      }
      n = p.word + 1;
      if (p.word < from || p.word > to) continue;
      if (focus == null) out += `<span class="s6-word" data-word="${p.word}" role="button" aria-pressed="false" tabindex="${p.word === from ? 0 : -1}">${esc(p.text)}</span>`;
      else out += `<span class="s6-word${p.word === focus ? ' is-focus' : p.word < focus ? ' is-idea1' : ' is-idea2'}">${esc(p.text)}</span>`;
    }
    return out;
  }

  // ---------- listen, then find the four words ----------
  function buildFind() {
    main.innerHTML = `
      <section class="s6-q lk-cols" aria-label="Sana’s voice message">
        <div class="lk-card s6-visual">
          ${who('Voice message')}
          ${voice}
          <div class="s6-bubble">
            <p class="sr-only" id="s6-text">${esc(SANA.voice.text)}</p>
            <p class="s6-msg s6-msg--pick" role="group" aria-labelledby="s6-text" aria-describedby="s6-keys">${wordsHtml(0, WORDS.length - 1, null)}</p>
            <p class="sr-only" id="s6-keys">Arrow keys move between words. Space chooses a word.</p>
          </div>
        </div>
        <div class="lk-card s6-pick s6-pick--find">
          <p class="s6-label" id="s6-found-label">${esc(FIND.label)}</p>
          <ol class="s6-slots" aria-labelledby="s6-found-label">${TARGETS.map(() => '<li></li>').join('')}</ol>
          <p class="s6-count" aria-live="polite"></p>
          <button class="lk-btn s6-check" type="button" data-act="check">${esc(FIND.check)}</button>
        </div>
      </section>`;
    highlighter = createHighlighter(main.querySelector('.s6-msg--pick'), {
      getIds: () => current.selectedTokenIds,
      onChange: onSelect,
      enabled: () => current.phase === P.HIGHLIGHT && !current.highlightResult,
    });
  }
  function patchVoice(v) {
    // the voice message: play or pause, how far through, play again
    const play = main.querySelector('.s6-voice__play');
    if (!play) return;
    const on = v.audio.id === 'sana' && !v.audio.paused;
    if (play.dataset.on !== String(on)) {
      play.dataset.on = String(on);
      play.innerHTML = on ? ICON.pause : ICON.play;
      play.setAttribute('aria-label', on ? 'Pause Sana’s message' : 'Play Sana’s message');
    }
    play.disabled = main.querySelector('.s6-voice__again').disabled = !v.sound.sana;
    main.querySelector('.s6-voice').classList.toggle('is-off', !v.sound.sana);
    if (!v.sound.sana) main.querySelector('.s6-voice__time').textContent = 'No sound';
  }
  function patchFind(s) {
    const finding = s.phase === P.HIGHLIGHT;
    const done = !!s.highlightResult;
    highlighter.paint(s.selectedTokenIds);
    const msg = main.querySelector('.s6-msg--pick');
    msg.classList.toggle('is-listening', !finding);
    msg.classList.toggle('is-locked', done);
    // once settled, the four words are marked as the answer (still neutral: no meaning colours yet)
    const zone = s.hintVisible && !done ? TARGETS.find((t) => t.id === s.highlightHint)?.sentence : null;
    msg.querySelectorAll('[data-word], [data-gap]').forEach((w) => {
      const n = Number(w.dataset.word ?? w.dataset.gap);
      if (w.dataset.word != null) w.classList.toggle('is-answer', done && TARGET_TOKENS.includes(n));
      w.classList.toggle('is-zone', !!zone && n >= zone[0] && (w.dataset.gap != null ? n < zone[1] : n <= zone[1]));
    });
    // the words chosen so far, in order, in four slots
    const slots = [...main.querySelectorAll('.s6-slots li')];
    slots.forEach((li, i) => {
      const id = s.selectedTokenIds[i];
      const text = id == null ? '' : WORDS[id];
      const kind = !done || id == null ? '' : s.highlightResult === 'correct' ? 'good' : 'shown';
      const html = text ? `${kind === 'good' ? ICON.check : ''}<span>${esc(text)}</span>` : '';
      if (li.dataset.html !== html) {
        li.dataset.html = html;
        li.innerHTML = html;
      }
      li.dataset.kind = kind;
      li.classList.toggle('is-empty', !text);
    });
    main.querySelector('.s6-count').textContent = !finding ? FIND.listenFirst : done ? '' : FIND.count(s.selectedTokenIds.length);
    const check = main.querySelector('.s6-check');
    check.disabled = !finding || done;
  }

  // ---------- what does each word do? ----------
  function buildClassify() {
    main.innerHTML = `
      <section class="s6-q lk-cols" aria-label="What each joining word does">
        <div class="lk-card s6-visual">
          ${who('From her voice message')}
          <ol class="s6-found" aria-label="The four joining words">${TARGETS.map((t) => `<li data-id="${t.id}"><b>${esc(t.word)}</b><span class="s6-found__tag"></span></li>`).join('')}</ol>
          <div class="s6-bubble s6-bubble--one"><p class="s6-msg s6-msg--one"></p></div>
        </div>
        <div class="lk-card s6-pick">
          <p class="s6-label" id="s6-sort-q">${esc(SORT.choose)}</p>
          <div class="s6-opts" role="group" aria-labelledby="s6-sort-q">${TAG_ORDER.map(
            (id) => `<button class="s6-opt" type="button" data-act="tag" data-value="${id}" data-tag="${id}"><span class="s6-opt__icon" aria-hidden="true">${ICON[TAGS[id].icon]}</span><span class="s6-opt__text"><b>${esc(TAGS[id].label)}</b><span>${esc(TAGS[id].short)}</span></span><small class="s6-opt__tag"></small></button>`,
          ).join('')}</div>
        </div>
      </section>`;
  }
  function patchClassify(s) {
    const t = target(s);
    const done = tagDone(s);
    const msg = main.querySelector('.s6-msg--one');
    if (msg.dataset.id !== t.id) {
      msg.dataset.id = t.id;
      msg.innerHTML = wordsHtml(t.sentence[0], t.sentence[1], t.token);
      focusIn(main, '.s6-opt:not(:disabled)');
    }
    // the word stays neutral until it is settled; then it takes its job's colour, with the label beside it
    const word = msg.querySelector('.is-focus');
    if (done) word.dataset.tag = t.tag;
    else delete word.dataset.tag;
    msg.classList.toggle('is-hint', s.tagHint && !done); // the hint: the joining word and the two ideas it joins
    main.querySelectorAll('.s6-found li').forEach((li, i) => {
      const id = TARGETS[i].id;
      li.classList.toggle('is-now', i === s.tagIndex);
      const html = s.tagResults[id] ? tagChip(TARGETS[i].tag) : '';
      const slot = li.querySelector('.s6-found__tag');
      if (slot.innerHTML !== html) slot.innerHTML = html;
    });
    main.querySelectorAll('.s6-opt').forEach((b) => {
      const id = b.dataset.value;
      const right = s.tagResults[t.id] === 'correct' && id === t.tag;
      const shown = s.tagResults[t.id] === 'revealed' && id === t.tag;
      const wrong = s.tagTried.includes(id);
      b.disabled = done || wrong;
      b.classList.toggle('is-right', right);
      b.classList.toggle('is-answer', shown);
      b.classList.toggle('is-wrong', wrong);
      b.setAttribute('aria-pressed', String(right || shown));
      const note = right ? `${ICON.check}That’s it` : shown ? `${ICON.info}The answer` : wrong ? `${ICON.replay}Not this one` : '';
      const el = b.querySelector('.s6-opt__tag');
      if (el.innerHTML !== note) el.innerHTML = note;
    });
    if (lost()) focusIn(main, '.s6-opt:not(:disabled)');
  }

  // ---------- a speaking card ----------
  function buildSpeak(s) {
    const c = CARDS[s.cardIndex];
    main.innerHTML = `
      <section class="s6-q lk-cols" aria-label="Speaking card ${s.cardIndex + 1} of ${CARDS.length}">
        <div class="lk-card s6-visual s6-visual--speak">
          <p class="s6-label">${esc(SPEAK.ideas)}</p>
          <div class="s6-ideas"><p class="s6-idea"></p><span class="s6-join" aria-hidden="true">${ICON.plus}</span><p class="s6-idea"></p></div>
          <div class="s6-model" hidden><p class="s6-label">${esc(SPEAK.modelLabel)}</p><p class="s6-model__text"></p></div>
        </div>
        <div class="lk-card s6-pick s6-rec"></div>
      </section>`;
    const [a, b] = main.querySelectorAll('.s6-idea');
    a.textContent = c.a;
    b.textContent = c.b;
    // the model, with its joining word marked (shown only once the learner has had a go)
    const text = main.querySelector('.s6-model__text');
    const join = ['but', 'because', 'and'].find((w) => new RegExp(`\\b${w}\\b`).test(c.model.text));
    const at = c.model.text.search(new RegExp(`\\b${join}\\b`));
    text.append(c.model.text.slice(0, at), Object.assign(document.createElement('mark'), { className: 's6-join-word', textContent: join }), c.model.text.slice(at + join.length));
  }
  let recKey = '';
  function patchSpeak(s, v) {
    main.querySelector('.s6-model').hidden = !s.modelShown;
    const r = s.recordingState;
    const key = [s.cardIndex, r, s.micNote, s.modelShown, s.retryUsed].join('|');
    if (key !== recKey) {
      const had = main.contains(document.activeElement) ? document.activeElement.dataset.act : '';
      recKey = key;
      const rec = main.querySelector('.s6-rec');
      if (r === 'recording') {
        rec.innerHTML = `<div class="s6-rec__now">
            <p class="s6-rec__state"><i class="s6-recdot" aria-hidden="true"></i><span>${esc(SPEAK.recording)}</span> <span class="s6-rec__time"></span></p>
            <button class="lk-btn s6-stop" type="button" data-act="rec-stop">${ICON.stop}${esc(SPEAK.done)}</button>
          </div>`;
      } else if (r === 'recorded' || r === 'aloud') {
        rec.innerHTML = `<div class="s6-rec__now">
            <p class="s6-rec__state s6-rec__state--done">${ICON.check}<span>${esc(r === 'recorded' ? SPEAK.recorded : SPEAK.aloud)}</span></p>
            <div class="s6-rec__row">
              ${r === 'recorded' ? `<button class="lk-btn lk-btn--ghost" type="button" data-act="play-mine">${ICON.play}<span>${esc(SPEAK.mine)}</span></button>` : ''}
              ${s.retryUsed ? '' : `<button class="lk-btn lk-btn--ghost" type="button" data-act="try-again">${ICON.replay}<span>${esc(SPEAK.again)}</span></button>`}
            </div>
          </div>`;
      } else {
        const starting = r === 'starting';
        rec.innerHTML = `<div class="s6-rec__now">
            <button class="s6-mic" type="button" data-act="rec-start" ${starting ? 'disabled' : ''} aria-label="Start recording">${ICON.mic}</button>
            <p class="s6-rec__state">${esc(starting ? SPEAK.starting : s.micNote ? SPEAK.aloudNote : SPEAK.idle)}</p>
            ${s.micNote && !starting ? `<button class="lk-btn" type="button" data-act="aloud">${ICON.check}${esc(SPEAK.done)}</button>` : `<p class="s6-rec__small">${esc(SPEAK.privacy)}</p>`}
          </div>`;
      }
      const want = r === 'recording' ? '[data-act="rec-stop"]' : r === 'idle' && had ? (s.micNote ? '[data-act="aloud"]' : '.s6-mic') : (r === 'recorded' || r === 'aloud') && had ? '.s6-rec button' : '';
      if (want) focusIn(main, want);
    }
    const mineBtn = main.querySelector('[data-act="play-mine"]');
    if (mineBtn) mineBtn.classList.toggle('is-playing', v.audio.id === 'mine');
  }

  // ---------- the teaching card and the end ----------
  function teachCard(v) {
    return withGuide(card(
      `<h1 class="card__title s6-teach__title">${esc(NARRATION.text)}</h1>
       <ul class="s6-three">${TAG_ORDER.map((id) => {
         const t = TAGS[id];
         const playing = v.audio.id === `ex:${id}`;
         return `<li class="s6-three__card" data-tag="${id}">
           <p class="s6-three__word">${ICON[t.icon]}<b>${esc(t.word)}</b></p>
           <p class="s6-three__mean">${esc(t.meaning)}</p>
           <p class="s6-three__ex">${esc(t.example.text)}</p>
           <button class="s6-three__say${playing ? ' is-playing' : ''}" type="button" data-act="example" data-value="${id}" aria-label="${playing ? 'Stop' : 'Hear'} the example for ${esc(t.word)}" ${v.sound[`ex:${id}`] ? '' : 'disabled'}>${playing ? ICON.stop : ICON.speaker}</button>
         </li>`;
       }).join('')}</ul>
       <p class="s6-teach__note">${esc(TEACH_NOTE)}</p>
       <div class="actions"><button class="btn btn--primary btn--big" type="button" data-act="start">Start</button></div>`,
      'card--wide s6-teach',
    ));
  }

  return {
    lesson,
    announce(text) {
      live.textContent = '';
      requestAnimationFrame(() => (live.textContent = text));
    },
    /** Voice-message progress and recording time, set directly so nothing is redrawn every frame. */
    setVoice(part, label) {
      const bar = main.querySelector('.s6-voice__bar');
      if (!bar) return;
      bar.firstElementChild.style.width = `${(part * 100).toFixed(1)}%`;
      bar.setAttribute('aria-valuenow', String(Math.round(part * 100)));
      const t = main.querySelector('.s6-voice__time');
      if (label && t.textContent !== label) t.textContent = label;
    },
    setRecTime(text) {
      const node = main.querySelector('.s6-rec__time');
      if (node && node.textContent !== text) node.textContent = text;
    },
    /** The Hint button again: the marked words flash once more. */
    flashHint() {
      const el = main.querySelector('.s6-msg');
      if (!el) return;
      el.classList.remove('is-flash');
      void el.offsetWidth;
      el.classList.add('is-flash');
    },

    render(s, v) {
      current = s;
      frame.dataset.phase = s.phase;

      // the lesson kit: dots, instruction, Hint, Listen, feedback
      const step = stepOf(s);
      lesson.setStep(step, s.phase === P.COMPLETE ? STEPS : Math.max(0, step));
      const instr = { [P.HIGHLIGHT]: INSTRUCTION, [P.CLASSIFY]: s.phase === P.CLASSIFY ? SORT.ask(target(s).word) : '', [P.SPEAK]: SPEAK_INSTRUCTION }[s.phase];
      lesson.instruction(instr || null); // none on the teaching card, while Sana's message plays, or at the end
      lesson.showHint(hintOffered(s));
      lesson.setListen(v.canListen);
      lesson.setListening(!!v.audio.id && !v.audio.paused && v.audio.id !== 'mine');
      const fb = feedbackFor(s);
      const fbKey = fb ? `${fb.kind}|${fb.title}|${fb.text}` : '';
      if (fbKey !== shownFeedback) {
        shownFeedback = fbKey;
        if (fb) lesson.feedback(fb.kind, fb.text, fb.title);
        else lesson.clearFeedback();
      }

      const group = s.phase === P.LISTEN || s.phase === P.HIGHLIGHT ? 'find' : s.phase === P.SPEAK ? `speak${s.cardIndex}` : s.phase;
      const key = `${group}|${s.attemptId}`;
      const fresh = key !== built;
      if (fresh && highlighter) {
        highlighter.destroy();
        highlighter = null;
      }
      if (group === 'find') {
        if (fresh) buildFind();
        patchVoice(v);
        patchFind(s);
        if (fresh) focusIn(main, '.s6-voice__play:not(:disabled)'); // the words are the next tab stops
      } else if (s.phase === P.CLASSIFY) {
        if (fresh) buildClassify();
        patchClassify(s);
      } else if (s.phase === P.SPEAK) {
        if (fresh) {
          recKey = '';
          buildSpeak(s);
        }
        patchSpeak(s, v);
        if (fresh) focusIn(main, '.s6-mic:not(:disabled)');
      } else if (fresh) main.innerHTML = '';

      if (s.phase === P.TEACH) {
        const a = document.activeElement;
        const had = sheet.contains(a) && a.dataset.act ? `[data-act="${a.dataset.act}"]${a.dataset.value ? `[data-value="${a.dataset.value}"]` : ''}` : '';
        sheet.hidden = false;
        sheet.innerHTML = teachCard(v);
        if (fresh) focusIn(sheet, '[data-act="start"]');
        else if (had) focusIn(sheet, `${had}:not(:disabled)`);
      } else if (s.phase === P.COMPLETE) {
        if (fresh) {
          sheet.hidden = false;
          sheet.innerHTML = card(`<h2 class="card__title">${esc(COPY.completeTitle)}</h2>
            <p class="s6-done">${TAG_ORDER.map((id) => `<span class="s6-tag s6-tag--word" data-tag="${id}">${ICON[TAGS[id].icon]}<span>${esc(TAGS[id].word)}</span></span>`).join('')}</p>
            <p class="lead">${esc(COPY.complete)}</p>
            <div class="actions actions--row"><button class="btn btn--ghost" type="button" data-act="replay">${ICON.replay}Play again</button><button class="btn btn--primary" type="button" data-act="exit">Continue</button></div>`);
          focusIn(sheet, '[data-act="exit"]');
        }
      } else if (!sheet.hidden) {
        sheet.hidden = true;
        sheet.innerHTML = '';
      }
      built = key;
    },
    destroy() {
      if (highlighter) highlighter.destroy();
      highlighter = null;
    },
  };
}

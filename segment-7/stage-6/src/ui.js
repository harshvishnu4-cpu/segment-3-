// Everything on screen. It keeps no progress of its own: main.js hands it the
// session and it reports taps through onAction(name, value). The shell (top
// bar, panel, buttons, cards) is the one the other stages use.
//
// A phone-shaped column holds one thing at a time: Sana's voice message, the
// four words to find, one word to classify, or one speaking card. A screen is
// built once and then patched, so a drag across words is never interrupted.

import { TITLE, NARRATION, TEACH_NOTE, TAGS, TAG_ORDER, SANA, INSTRUCTION, TARGETS, TARGET_TOKENS, MAX_SELECTED, FIND, SORT, CARDS, SPEAK, SPEAK_INSTRUCTION, COPY } from './content.js';
import { P, target, tagDone } from './state-machine.js';
import { withGuide } from '../../src/guide.js';
import { tokenize, createHighlighter } from '../../stage-4/src/highlight.js'; // the word-by-word highlighter Stage 4 uses

const svg = (body, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const L = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  back: svg(`<path ${L} d="M14.5 5.5L8 12l6.5 6.5"/>`),
  chat: svg('<path fill="currentColor" d="M5 4h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-6.200L8 20.800V17H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/>'),
  speaker: svg(`<path fill="currentColor" d="M4 9.500h3.200L12 5.600v12.800l-4.800-3.900H4z"/><path ${L} stroke-width="2.200" d="M15.500 9.200a4 4 0 0 1 0 5.600M18.200 6.600a7.600 7.600 0 0 1 0 10.800"/>`),
  play: svg('<path fill="currentColor" d="M8 5.200v13.600a1 1 0 0 0 1.500.900l11-6.800a1 1 0 0 0 0-1.800l-11-6.800A1 1 0 0 0 8 5.200z"/>'),
  pause: svg('<rect x="6" y="5" width="4.500" height="14" rx="1.500" fill="currentColor"/><rect x="13.500" y="5" width="4.500" height="14" rx="1.500" fill="currentColor"/>'),
  stop: svg('<rect x="6.500" y="6.500" width="11" height="11" rx="2.500" fill="currentColor"/>'),
  replay: svg(`<path ${L} stroke-width="2.300" d="M19 12a7 7 0 1 1-2.600-5.400"/><path fill="currentColor" d="M20.500 3.200v6h-6z"/>`),
  mic: svg(`<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path ${L} stroke-width="2.300" d="M5.800 11.500a6.200 6.200 0 0 0 12.400 0M12 17.800V21M8.800 21h6.400"/>`),
  check: svg(`<path ${L} stroke-width="3" d="M5 12.500l4.500 4.500L19 7.500"/>`),
  tip: svg(`<circle cx="12" cy="12" r="9" ${L} stroke-width="2.200"/><path ${L} d="M12 11v5.500"/><circle cx="12" cy="7.600" r="1.500" fill="currentColor"/>`),
  // the three jobs
  plus: svg(`<path ${L} stroke-width="3.200" d="M12 5v14M5 12h14"/>`),
  swap: svg(`<path ${L} stroke-width="2.800" d="M4 12h16M8 7.500L3.500 12 8 16.500M16 7.500l4.500 4.500-4.500 4.500"/>`),
  question: svg(`<path ${L} stroke-width="3" d="M8 9a4 4 0 1 1 6.200 3.300c-1.300.900-2.200 1.600-2.200 3.200"/><circle cx="12" cy="20" r="1.800" fill="currentColor"/>`),
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const tagChip = (id) => `<span class="s6-tag" data-tag="${id}">${ICON[TAGS[id].icon]}<span>${esc(TAGS[id].label)}</span></span>`;

export function createUI(app, { onAction, onSelect, backUrl, imageUrl }) {
  const avatar = imageUrl(SANA.avatar);
  const face = avatar ? `<img class="s6-avatar" src="${esc(avatar)}" alt="" draggable="false">` : `<span class="s6-avatar s6-avatar--initial" aria-hidden="true">${esc(SANA.name[0])}</span>`;
  app.innerHTML = `
    <header class="topbar">
      <div class="topbar__side"><a class="tb-back" href="${esc(backUrl)}" aria-label="Back to the learning path">${ICON.back}<span>Back</span></a></div>
      <div class="tb-place">${ICON.chat}<span>${esc(TITLE)}</span></div>
      <div class="topbar__side topbar__side--end"><span class="tb-status"></span></div>
    </header>
    <div class="panel"><div class="panel__body">
    <div class="frame s6" data-phase="teach">
      <div class="s6-phone"></div>
      <div class="sheet" hidden></div>
      <p class="sr-only" role="status" aria-live="polite"></p>
    </div>
    </div></div>`;
  const $ = (sel) => app.querySelector(sel);
  const frame = $('.frame');
  const phone = $('.s6-phone');
  const sheet = $('.sheet');
  const live = $('.sr-only');

  app.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled) return;
    onAction(btn.dataset.act, btn.dataset.value);
  });

  let built = '';
  let highlighter = null;
  let current = null;
  const focusIn = (root, sel) => {
    const node = root.querySelector(sel);
    if (node) node.focus({ preventScroll: true });
  };
  const card = (inner, cls = '') => `<div class="card ${cls}" role="group">${inner}</div>`;
  const header = `<header class="s6-head">${face}<div><h2 class="s6-head__name">${esc(SANA.name)}</h2><p class="s6-head__sub">Voice message</p></div></header>`;
  const voice = `<div class="s6-voice">
      <button class="s6-voice__play" type="button" data-act="voice" aria-label="Play Sana’s message">${ICON.play}</button>
      <div class="s6-voice__bar" role="progressbar" aria-label="Playback" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
      <span class="s6-voice__time">0:00</span>
      <button class="s6-voice__again" type="button" data-act="voice-again" aria-label="Play it again from the start">${ICON.replay}</button>
    </div>`;

  function wordsHtml(from, to, focus) {
    // the message, or one sentence of it, as separate words; spaces and punctuation are kept as they are
    let n = 0;
    const parts = tokenize(SANA.voice.text);
    let out = '';
    for (const p of parts) {
      if (p.word == null) {
        const before = n - 1;
        if (before >= from && before < to) out += `<span class="s6-gap" data-gap="${before}">${esc(p.text)}</span>`;
        else if (before === to) out += `<span class="s6-gap">${esc(p.text.trimEnd())}</span>`; // the sentence's own full stop
        continue;
      }
      n = p.word + 1;
      if (p.word < from || p.word > to) continue;
      if (focus == null) out += `<span class="s6-word" data-word="${p.word}" role="button" aria-pressed="false" tabindex="${p.word === from ? 0 : -1}">${esc(p.text)}</span>`;
      else out += `<span class="s6-word${p.word === focus ? ' is-focus' : ''}">${esc(p.text)}</span>`;
    }
    return out;
  }

  // ---------- listen, and find the four words ----------
  function buildListen(s) {
    const finding = s.phase === P.HIGHLIGHT;
    const last = tokenize(SANA.voice.text).filter((p) => p.word != null).length - 1;
    phone.innerHTML = `${header}
      <div class="s6-body">
        ${voice}
        <div class="s6-bubble">
          <p class="sr-only" id="s6-text">${esc(SANA.voice.text)}</p>
          ${finding ? `<p class="s6-msg s6-msg--pick" role="group" aria-labelledby="s6-text" aria-describedby="s6-keys">${wordsHtml(0, last, null)}</p><p class="sr-only" id="s6-keys">Arrow keys move between words. Space chooses a word.</p>` : `<p class="s6-msg" aria-hidden="true">${esc(SANA.voice.text)}</p>`}
        </div>
        <p class="s6-ask">${esc(INSTRUCTION)}</p>
      </div>
      <footer class="s6-foot">${
        finding
          ? `<p class="s6-fb" role="status" hidden></p>
             <div class="s6-foot__row"><span class="s6-count" aria-live="polite"></span><button class="btn btn--primary" type="button" data-act="check">Check</button><button class="btn btn--primary" type="button" data-act="to-classify" hidden>Continue</button></div>`
          : `<div class="s6-foot__row s6-foot__row--end"><button class="btn btn--primary btn--big" type="button" data-act="to-highlight">Find the joining words</button></div>`
      }</footer>`;
    if (finding) {
      highlighter = createHighlighter(phone.querySelector('.s6-msg--pick'), {
        getIds: () => current.selectedTokenIds,
        onChange: onSelect,
        enabled: () => current.phase === P.HIGHLIGHT && !current.highlightResult,
      });
    }
  }
  function patchListen(s, v) {
    // the voice message: play or pause, how far through, play again
    const play = phone.querySelector('.s6-voice__play');
    const mine = v.audio.id === 'sana';
    const on = mine && !v.audio.paused;
    if (play.dataset.on !== String(on)) {
      play.dataset.on = String(on);
      play.innerHTML = on ? ICON.pause : ICON.play;
      play.setAttribute('aria-label', on ? 'Pause Sana’s message' : 'Play Sana’s message');
    }
    play.disabled = phone.querySelector('.s6-voice__again').disabled = !v.sound.sana;
    phone.querySelector('.s6-voice').classList.toggle('is-off', !v.sound.sana);
    if (!v.sound.sana) phone.querySelector('.s6-voice__time').textContent = 'No sound';
    if (s.phase !== P.HIGHLIGHT) return;

    highlighter.paint(s.selectedTokenIds);
    const msg = phone.querySelector('.s6-msg--pick');
    msg.classList.toggle('is-locked', !!s.highlightResult);
    // once settled, the four words are marked as the answer (still neutral: no meaning colours yet)
    msg.querySelectorAll('.s6-word').forEach((w) => w.classList.toggle('is-answer', !!s.highlightResult && TARGET_TOKENS.includes(Number(w.dataset.word))));
    phone.querySelector('.s6-count').textContent = s.highlightResult ? '' : FIND.count(s.selectedTokenIds.length);
    const fb = phone.querySelector('.s6-fb');
    let kind = '';
    let text = '';
    if (s.highlightResult === 'correct') [kind, text] = ['good', FIND.right];
    else if (s.highlightResult === 'revealed') [kind, text] = ['info', FIND.reveal];
    else if (s.limitNote) [kind, text] = ['info', FIND.limit];
    else if (s.highlightAttempts === 1) [kind, text] = s.hintVisible ? ['hint', TARGETS.find((t) => t.id === s.highlightHint).hint] : ['info', FIND.retry];
    if (fb.dataset.text !== text) {
      fb.dataset.text = text;
      fb.dataset.kind = kind;
      fb.innerHTML = text ? `${kind === 'good' ? ICON.check : ICON.tip}<span>${esc(text)}</span>` : '';
      fb.hidden = !text;
    }
    const done = !!s.highlightResult;
    const check = phone.querySelector('[data-act="check"]');
    const next = phone.querySelector('[data-act="to-classify"]');
    if (next.hidden === done) {
      check.hidden = done;
      next.hidden = !done;
      if (done) next.focus({ preventScroll: true });
    }
  }

  // ---------- what does each word do? ----------
  function buildClassify() {
    phone.innerHTML = `${header}
      <div class="s6-body s6-body--sort">
        <ol class="s6-found" aria-label="The four joining words">${TARGETS.map((t) => `<li data-id="${t.id}"><b>${esc(t.word)}</b><span class="s6-found__tag"></span></li>`).join('')}</ol>
        <div class="s6-bubble"><p class="s6-msg s6-msg--one"></p></div>
        <p class="s6-ask" id="s6-sort-q"></p>
        <div class="s6-tags" role="group" aria-labelledby="s6-sort-q">${TAG_ORDER.map((id) => `<button class="s6-tagbtn" type="button" data-act="tag" data-value="${id}" data-tag="${id}">${ICON[TAGS[id].icon]}<span>${esc(TAGS[id].label)}</span><small></small></button>`).join('')}</div>
      </div>
      <footer class="s6-foot"><p class="s6-fb" role="status" hidden></p>
        <div class="s6-foot__row s6-foot__row--end"><button class="btn btn--primary btn--big" type="button" data-act="next-tag" hidden>Continue</button></div></footer>`;
  }
  function patchClassify(s) {
    const t = target(s);
    const done = tagDone(s);
    const msg = phone.querySelector('.s6-msg--one');
    if (msg.dataset.id !== t.id) {
      msg.dataset.id = t.id;
      msg.innerHTML = wordsHtml(t.sentence[0], t.sentence[1], t.token);
      phone.querySelector('#s6-sort-q').textContent = SORT.ask(t.word);
    }
    // the word stays neutral until it is settled; then it takes its job's colour, with the label beside it
    const word = msg.querySelector('.is-focus');
    if (done) word.dataset.tag = t.tag;
    else delete word.dataset.tag;
    phone.querySelectorAll('.s6-found li').forEach((li, i) => {
      const id = TARGETS[i].id;
      li.classList.toggle('is-now', i === s.tagIndex);
      const html = s.tagResults[id] ? tagChip(TARGETS[i].tag) : '';
      const slot = li.querySelector('.s6-found__tag');
      if (slot.innerHTML !== html) slot.innerHTML = html;
    });
    phone.querySelectorAll('.s6-tagbtn').forEach((b) => {
      const id = b.dataset.value;
      const right = done && id === t.tag;
      const tried = s.tagTried.includes(id);
      b.disabled = done || tried;
      b.classList.toggle('is-right', right);
      b.classList.toggle('is-tried', tried && !right);
      b.setAttribute('aria-pressed', String(right));
      const note = right ? (s.tagResults[t.id] === 'correct' ? 'Yes' : 'The answer') : tried ? 'Not this one' : '';
      if (b.querySelector('small').textContent !== note) b.querySelector('small').textContent = note;
    });
    const fb = phone.querySelector('.s6-fb');
    let kind = '';
    let html = '';
    if (done) [kind, html] = [s.tagResults[t.id] === 'correct' ? 'good' : 'info', `${s.tagResults[t.id] === 'correct' ? ICON.check : ICON.tip}<span>${esc(t.feedback)}</span>`];
    else if (s.tagTried.length) [kind, html] = ['hint', `${ICON.tip}<span>${esc(SORT.retry)} ${esc(SORT.hint)}</span>`];
    if (fb.dataset.html !== html) {
      fb.dataset.html = html;
      fb.dataset.kind = kind;
      fb.innerHTML = html;
      fb.hidden = !html;
    }
    phone.querySelector('.s6-foot').hidden = !html && !done; // nothing to say yet: no empty bar
    const next = phone.querySelector('[data-act="next-tag"]');
    if (next.hidden === done) {
      next.hidden = !done;
      if (done) next.focus({ preventScroll: true });
      else focusIn(phone, '.s6-tagbtn:not(:disabled)');
    }
  }

  // ---------- a speaking card ----------
  function buildSpeak(s) {
    const c = CARDS[s.cardIndex];
    phone.innerHTML = `<header class="s6-head s6-head--speak"><ol class="s6-dots">${CARDS.map(() => '<li></li>').join('')}</ol><p class="s6-head__task">${esc(SPEAK_INSTRUCTION)}</p></header>
      <div class="s6-body s6-body--speak">
        <div class="s6-ideas"><p class="s6-idea"></p><p class="s6-idea"></p></div>
        <div class="s6-rec"></div>
        <div class="s6-after"></div>
      </div>`;
    const [a, b] = phone.querySelectorAll('.s6-idea');
    a.textContent = c.a;
    b.textContent = c.b;
  }
  let recKey = '';
  function patchSpeak(s, v) {
    const c = CARDS[s.cardIndex];
    const dots = phone.querySelector('.s6-dots');
    [...dots.children].forEach((li, i) => (li.className = s.completedCards.includes(CARDS[i].id) ? 'is-done' : i === s.cardIndex ? 'is-current' : ''));
    dots.setAttribute('aria-label', `Card ${s.cardIndex + 1} of ${CARDS.length}. ${s.completedCards.length} done.`);

    const r = s.recordingState;
    const key = [s.cardIndex, r, s.micNote, s.modelShown, s.retryUsed].join('|');
    if (key !== recKey) {
      const had = phone.contains(document.activeElement) ? document.activeElement.dataset.act : '';
      recKey = key;
      const state = { idle: SPEAK.idle, starting: SPEAK.starting, recording: SPEAK.recording, recorded: SPEAK.recorded, aloud: SPEAK.aloud }[r];
      const canRecord = !s.modelShown && r !== 'aloud';
      phone.querySelector('.s6-rec').innerHTML = `
        ${s.micNote && r === 'idle' ? `<p class="s6-note" role="status">${esc(SPEAK.mic[s.micNote])}</p>` : ''}
        <div class="s6-rec__row" data-state="${r}">
          <button class="s6-mic" type="button" data-act="${r === 'recording' ? 'rec-stop' : 'rec-start'}" ${canRecord && r !== 'starting' ? '' : 'disabled'} aria-label="${r === 'recording' ? 'Stop recording' : r === 'recorded' ? 'Record again' : 'Start recording'}">${r === 'recording' ? ICON.stop : ICON.mic}</button>
          <div><p class="s6-rec__state">${r === 'recording' ? '<i class="s6-recdot" aria-hidden="true"></i>' : ''}<span>${esc(state)}</span> <span class="s6-rec__time"></span></p>
            ${r === 'idle' && !s.micNote ? `<p class="s6-rec__small">${esc(SPEAK.privacy)}</p>` : ''}
            ${r === 'idle' && s.micNote ? `<button class="btn btn--ghost s6-small" type="button" data-act="aloud">${esc(SPEAK.aloudButton)}</button>` : ''}
          </div>
        </div>`;
      // after an attempt: hear your own, and ask for a model; the model's words appear only once it is asked for
      const tried = r === 'recorded' || r === 'aloud';
      phone.querySelector('.s6-after').innerHTML = !tried
        ? ''
        : `<div class="s6-after__row">
             ${r === 'recorded' ? `<button class="btn btn--ghost s6-small" type="button" data-act="play-mine">${ICON.play}<span>${esc(SPEAK.mine)}</span></button>` : ''}
             <button class="btn ${s.modelShown ? 'btn--ghost' : 'btn--primary'} s6-small" type="button" data-act="model">${ICON.speaker}<span>${esc(SPEAK.model)}</span></button>
           </div>
           ${
             s.modelShown
               ? `<p class="s6-model"></p>
                  <div class="s6-self"><p class="s6-self__q">${esc(SPEAK.check)}</p>
                    <div class="s6-after__row"><button class="btn btn--primary s6-small" type="button" data-act="card-done" data-value="like">${esc(SPEAK.like)}</button>
                      ${s.retryUsed ? `<button class="btn btn--ghost s6-small" type="button" data-act="card-done" data-value="go">${esc(SPEAK.goOn)}</button>` : `<button class="btn btn--ghost s6-small" type="button" data-act="try-again">${ICON.replay}${esc(SPEAK.again)}</button>`}</div>
                    <p class="s6-self__note">${esc(SPEAK.other)}${c.also ? ` ${esc(c.also)}` : ''}</p></div>`
               : ''
           }`;
      const model = phone.querySelector('.s6-model');
      if (model) model.textContent = c.model.text;
      const want = s.modelShown ? '[data-act="card-done"]' : tried ? '[data-act="model"]' : had === 'rec-start' || had === 'rec-stop' || had === 'try-again' ? '.s6-mic:not(:disabled), [data-act="aloud"]' : '';
      if (want) focusIn(phone, want);
    }
    phone.querySelectorAll('[data-act="play-mine"], [data-act="model"]').forEach((b) => {
      const on = v.audio.id === (b.dataset.act === 'model' ? `model:${c.id}` : 'mine');
      if (b.dataset.on === String(on)) return;
      b.dataset.on = String(on);
      b.classList.toggle('is-playing', on);
    });
  }

  return {
    announce(text) {
      live.textContent = '';
      requestAnimationFrame(() => (live.textContent = text));
    },
    setStatus(text) {
      $('.tb-status').textContent = text;
    },
    /** Voice-message progress and recording time, set directly so nothing is redrawn every frame. */
    setVoice(part, label) {
      const bar = phone.querySelector('.s6-voice__bar');
      if (!bar) return;
      bar.firstElementChild.style.width = `${(part * 100).toFixed(1)}%`;
      bar.setAttribute('aria-valuenow', String(Math.round(part * 100)));
      const t = phone.querySelector('.s6-voice__time');
      if (label && t.textContent !== label) t.textContent = label;
    },
    setRecTime(text) {
      const node = phone.querySelector('.s6-rec__time');
      if (node && node.textContent !== text) node.textContent = text;
    },

    render(s, v) {
      current = s;
      frame.dataset.phase = s.phase;
      const group = s.phase === P.LISTEN || s.phase === P.HIGHLIGHT ? s.phase : s.phase === P.CLASSIFY ? 'classify' : s.phase === P.SPEAK ? `speak${s.cardIndex}` : s.phase;
      const key = `${group}|${s.attemptId}`;
      const fresh = key !== built;
      if (fresh && highlighter) {
        highlighter.destroy();
        highlighter = null;
      }
      if (s.phase === P.LISTEN || s.phase === P.HIGHLIGHT) {
        if (fresh) buildListen(s);
        patchListen(s, v);
        if (fresh && s.phase === P.LISTEN) focusIn(phone, '.s6-voice__play:not(:disabled), [data-act="to-highlight"]');
      } else if (s.phase === P.CLASSIFY) {
        if (fresh) buildClassify();
        patchClassify(s);
        if (fresh) focusIn(phone, '.s6-tagbtn');
      } else if (s.phase === P.SPEAK) {
        if (fresh) {
          recKey = '';
          buildSpeak(s);
        }
        patchSpeak(s, v);
        if (fresh) focusIn(phone, '.s6-mic:not(:disabled)');
      } else if (fresh) phone.innerHTML = '';

      if (s.phase === P.TEACH) {
        const had = sheet.contains(document.activeElement) && document.activeElement.dataset.act ? `[data-act="${document.activeElement.dataset.act}"]${document.activeElement.dataset.value ? `[data-value="${document.activeElement.dataset.value}"]` : ''}` : '';
        const on = v.audio.id === 'narrator';
        sheet.hidden = false;
        sheet.innerHTML = withGuide(card(
          `<h1 class="card__title s6-teach__title">${esc(NARRATION.text)}</h1>
           <ul class="s6-three">${TAG_ORDER.map((id) => {
             const t = TAGS[id];
             const playing = v.audio.id === `ex:${id}`;
             return `<li class="s6-three__card" data-tag="${id}">
               <p class="s6-three__word">${ICON[t.icon]}<b>${esc(t.word)}</b></p>
               <p class="s6-three__mean">${esc(t.meaning)}</p>
               <p class="s6-three__ex">${esc(t.example.text)}</p>
               <button class="s6-three__say${playing ? ' is-playing' : ''}" type="button" data-act="example" data-value="${id}" aria-label="Hear the example for ${esc(t.word)}" ${v.sound[`ex:${id}`] ? '' : 'disabled'}>${playing ? ICON.stop : ICON.speaker}</button>
             </li>`;
           }).join('')}</ul>
           <p class="s6-teach__note">${esc(TEACH_NOTE)}</p>
           <div class="actions actions--row">
             <button class="btn btn--ghost${on ? ' is-playing' : ''}" type="button" data-act="narrate" ${v.sound.narrator ? '' : 'disabled'}>${on ? ICON.stop : ICON.speaker}${on ? 'Stop' : v.sound.narrator ? 'Listen' : 'No sound'}</button>
             <button class="btn btn--primary btn--big" type="button" data-act="start">Start</button>
           </div>`,
          'card--wide s6-teach',
        ));
        focusIn(sheet, fresh || !had ? '[data-act="start"]' : `${had}:not(:disabled)`);
      } else if (s.phase === P.LAPSE) {
        if (fresh) {
          const one = s.lapseOf === 1;
          sheet.hidden = false;
          sheet.innerHTML = card(`<h2 class="card__title">${esc(one ? COPY.lapse1Title : COPY.lapse2Title)}</h2><p class="lead">${esc(one ? COPY.lapse1 : COPY.lapse2)}</p>
            <div class="actions actions--row"><button class="btn btn--ghost" type="button" data-act="continue-anyway">${one ? 'Go on to speaking' : 'Finish here'}</button><button class="btn btn--primary" type="button" data-act="restart-task">Start again</button></div>`);
          focusIn(sheet, '[data-act="restart-task"]');
        }
      } else if (s.phase === P.COMPLETE) {
        if (fresh) {
          sheet.hidden = false;
          sheet.innerHTML = card(`<h2 class="card__title">${esc(COPY.completeTitle)}</h2>
            <p class="s6-done">${TAG_ORDER.map((id) => `<span class="s6-tag s6-tag--word" data-tag="${id}">${ICON[TAGS[id].icon]}<span>${esc(TAGS[id].word)}</span></span>`).join('')}</p>
            <p class="lead">${esc(COPY.complete)}</p>
            <div class="actions actions--row"><button class="btn btn--ghost" type="button" data-act="replay">${ICON.replay}Play again</button><button class="btn btn--primary" type="button" data-act="exit">Continue</button></div>`);
          focusIn(sheet, '[data-act="exit"]');
        }
      } else {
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

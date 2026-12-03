// Everything on screen. It keeps no progress of its own: main.js hands it the
// session and it reports taps through onAction(name, value). The shell (top
// bar, panel, buttons, cards) is the one Stages 1 to 4 use.
//
// Three reusable pieces: one checklist (teaching card, reminder, self-check),
// one branching chat (Parts A and B), one response panel (Part C). A screen is
// built once and then patched, so the chat keeps its bubbles (and the reply
// card can travel into it) and the text box keeps its cursor.
// Anything the learner typed is put on screen as text, never as HTML.

import { TITLE, NARRATION, CHECKLIST, QUESTION, PARTS, COPY, situationText } from './content.js';
import { V, isSuccess, choiceOf } from './state-machine.js';
import { withGuide } from '../../src/guide.js';

const svg = (body, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const L = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  back: svg(`<path ${L} stroke-width="2.8" d="M14.5 5.5L8 12l6.5 6.5"/>`),
  chat: svg('<path fill="currentColor" d="M5 4h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-6.200L8 20.800V17H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/>'),
  speaker: svg(`<path fill="currentColor" d="M4 9.500h3.200L12 5.600v12.800l-4.800-3.900H4z"/><path ${L} d="M15.500 9.200a4 4 0 0 1 0 5.600M18.200 6.600a7.600 7.600 0 0 1 0 10.800"/>`),
  stop: svg('<rect x="6.500" y="6.500" width="11" height="11" rx="2.500" fill="currentColor"/>'),
  play: svg('<path fill="currentColor" d="M8 5.200v13.600a1 1 0 0 0 1.500.900l11-6.800a1 1 0 0 0 0-1.800l-11-6.800A1 1 0 0 0 8 5.200z"/>'),
  mic: svg(`<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path ${L} d="M5.800 11.500a6.200 6.200 0 0 0 12.400 0M12 17.800V21M8.800 21h6.400"/>`),
  check: svg(`<path ${L} stroke-width="3" d="M5 12.500l4.500 4.500L19 7.500"/>`),
  retry: svg(`<path ${L} d="M19 12a7 7 0 1 1-2.600-5.400"/><path fill="currentColor" d="M20.500 3.200v6h-6z"/>`),
  tip: svg(`<circle cx="12" cy="12" r="9" ${L}/><path ${L} stroke-width="2.800" d="M12 11v5.500"/><circle cx="12" cy="7.600" r="1.500" fill="currentColor"/>`),
  phone: svg(`<rect x="7" y="2.500" width="10" height="19" rx="2.400" ${L}/><path ${L} d="M10.500 18.200h3"/>`),
  // the five checklist icons
  bubble: svg(`<path ${L} d="M4 5.500h16a1.500 1.500 0 0 1 1.500 1.500v8a1.500 1.500 0 0 1-1.500 1.500h-8l-4.500 3.500v-3.500H4A1.500 1.500 0 0 1 2.500 15V7A1.500 1.500 0 0 1 4 5.500z"/>`),
  key: svg(`<circle cx="7.500" cy="12" r="4" ${L}/><path ${L} d="M11.500 12H21.500M17.500 12v3.500M20.500 12v2.500"/>`),
  pin: svg(`<path ${L} d="M12 21.500s-6.500-6.300-6.500-11a6.500 6.500 0 0 1 13 0c0 4.700-6.500 11-6.500 11z"/><circle cx="12" cy="10.300" r="2.300" fill="currentColor"/>`),
  point: svg(`<path ${L} d="M3 12.500h11.500a1.700 1.700 0 0 0 0-3.400H9.200M9.200 9.100V7.200a1.700 1.700 0 0 1 1.700-1.700h0M3 9.500v7.500h6.200c2.400 0 4-1.200 4.300-3.200l.3-1.300"/>`),
  question: svg(`<path ${L} stroke-width="3" d="M8 9a4 4 0 1 1 6.200 3.300c-1.300.900-2.200 1.600-2.200 3.200"/><circle cx="12" cy="20" r="1.800" fill="currentColor"/>`),
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const el = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};

export function createUI(app, { onAction, onDraft, backUrl, imageUrl, reducedMotion }) {
  app.innerHTML = `
    <header class="topbar">
      <div class="topbar__side"><a class="tb-back" href="${esc(backUrl)}" aria-label="Back to the learning path">${ICON.back}<span>Back</span></a></div>
      <div class="tb-place">${ICON.chat}<span>${esc(TITLE)}</span></div>
      <div class="topbar__side topbar__side--end"><span class="tb-status"></span></div>
    </header>
    <div class="panel"><div class="panel__body">
    <div class="frame s5" data-view="TEACHING" data-mode="card">
      <div class="s5-scene" aria-hidden="true"><img alt="" draggable="false"><img alt="" draggable="false"></div>
      <ol class="s5-dots" hidden>${PARTS.map((p) => `<li><span class="sr-only">Part ${p.id}</span></li>`).join('')}</ol>
      <p class="timewarn" hidden></p>
      <div class="s5-main"></div>
      <div class="sheet" hidden></div>
      <p class="sr-only" role="status" aria-live="polite"></p>
    </div>
    </div></div>`;
  const $ = (sel) => app.querySelector(sel);
  const frame = $('.frame');
  const main = $('.s5-main');
  const sheet = $('.sheet');
  const live = $('.sr-only[role="status"]');
  const dots = $('.s5-dots');
  const sceneImgs = [...app.querySelectorAll('.s5-scene img')];
  let sceneTop = 0;
  let sceneKey = '';

  app.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled) return;
    if (btn.dataset.act === 'select') flipFrom = btn.getBoundingClientRect(); // where the reply card was, for its journey into the chat
    onAction(btn.dataset.act, btn.dataset.value);
  });
  app.addEventListener('change', (e) => {
    if (e.target.matches('[data-tick]')) onAction('tick', e.target.dataset.tick);
    if (e.target.matches('[name="s5-mode"]')) onAction('mode', e.target.value);
  });
  app.addEventListener('input', (e) => {
    if (e.target.matches('.s5-text')) onDraft(e.target.value);
  });

  let built = ''; // which screen is in the DOM
  let bottomKey = '';
  let panelKey = '';
  let flipFrom = null;
  const focusIn = (root, sel) => {
    const node = root.querySelector(sel);
    if (node) node.focus({ preventScroll: true });
  };
  const card = (inner, cls = '') => `<div class="card ${cls}" role="group">${inner}</div>`;
  const picture = (src, alt, cls) => {
    const url = imageUrl(src);
    return url ? `<img class="${cls}" src="${esc(url)}" alt="${esc(alt)}" draggable="false">` : `<span class="${cls} s5-noart" role="img" aria-label="${esc(alt)}">Picture to come</span>`;
  };

  /** The one checklist. mode: 'show' (teaching, reminder), 'tick' (self-check), 'done' (beside the model). */
  function checklist(mode, checked = []) {
    return `<ol class="s5-list s5-list--${mode}">${CHECKLIST.map((c, i) => {
      const body = `<span class="s5-list__icon" aria-hidden="true">${ICON[c.icon]}</span><span class="s5-list__text"><b>${i + 1}</b> ${esc(c.text)}</span>`;
      if (mode === 'tick') return `<li><label class="s5-row"><input type="checkbox" data-tick="${i}" ${checked[i] ? 'checked' : ''}><span class="s5-box" aria-hidden="true">${ICON.check}</span>${body}</label></li>`;
      if (mode === 'done') return `<li class="s5-row${checked[i] ? ' is-ticked' : ''}"><span class="s5-box" aria-hidden="true">${ICON.check}</span>${body}<span class="sr-only">${checked[i] ? ' (you ticked this)' : ''}</span></li>`;
      return `<li class="s5-row">${body}</li>`;
    }).join('')}</ol>`;
  }

  function setScene(p, mode) {
    frame.dataset.mode = mode; // card | wide | chat | split
    if (!p) return;
    if (sceneKey !== p.key) {
      sceneKey = p.key;
      sceneTop = 1 - sceneTop;
      const img = sceneImgs[sceneTop];
      img.src = imageUrl(p.scene) || '';
      img.classList.add('is-on');
      sceneImgs[1 - sceneTop].classList.remove('is-on');
    }
  }

  // ---------- Parts A and B: the branching chat ----------
  function buildChat(p) {
    main.innerHTML = `
      <section class="s5-chat" aria-label="${esc(p.who)}">
        <div class="s5-who">
          <div class="s5-portrait"><img alt="" draggable="false"><img alt="" draggable="false"></div>
          <div><h2 class="s5-name">${esc(p.who)}</h2><p class="s5-how">${esc(p.how)}</p></div>
        </div>
        <ol class="s5-thread" aria-label="Conversation"></ol>
        <div class="s5-bottom"></div>
      </section>`;
    bottomKey = '';
  }
  function setPortrait(p, mood) {
    const box = main.querySelector('.s5-portrait');
    if (!box || box.dataset.mood === mood) return;
    const imgs = [...box.querySelectorAll('img')];
    const top = box.dataset.top === '0' ? 1 : 0;
    const url = imageUrl(`assets/portraits/${p.key}-${mood}`);
    imgs[top].src = url || '';
    imgs[top].alt = `${p.who}, ${mood === 'neutral' ? 'listening' : mood}`;
    imgs[top].classList.add('is-on'); // a short cross-fade; the face is never stretched
    imgs[1 - top].classList.remove('is-on');
    box.classList.toggle('s5-noart', !url);
    box.dataset.top = String(top);
    box.dataset.mood = mood;
  }
  function bubble(m) {
    const mine = m.from === 'me';
    const node = el(`<li class="s5-msg s5-msg--${mine ? 'me' : 'npc'}" data-id="${esc(m.id)}">
      <p class="s5-bubble"><span class="sr-only">${mine ? 'You: ' : ''}</span><span class="s5-bubble__text"></span></p>
      ${m.showsPhone ? `<span class="s5-prop">${ICON.phone}<span>You show your phone</span></span>` : ''}
      ${mine ? '' : `<button class="s5-again" type="button" data-act="replay-line" data-value="${esc(m.audioId)}" aria-label="Hear it again" hidden>${ICON.speaker}</button>`}
    </li>`);
    node.querySelector('.s5-bubble__text').textContent = m.text;
    return node;
  }
  function patchChat(s, v, p) {
    setPortrait(p, s.portrait);
    // the thread: bubbles are added and removed, never redrawn, so nothing flickers
    const thread = main.querySelector('.s5-thread');
    const want = s.chatMessages.map((m) => m.id);
    [...thread.children].forEach((li) => !want.includes(li.dataset.id) && li.remove());
    for (const m of s.chatMessages) {
      if (thread.querySelector(`[data-id="${m.id}"]`)) continue;
      const node = bubble(m);
      thread.appendChild(node);
      if (m.from === 'me' && flipFrom && !reducedMotion()) {
        // the chosen card travels from where it was into the chat (FLIP)
        const to = node.querySelector('.s5-bubble').getBoundingClientRect();
        const dx = flipFrom.left - to.left;
        const dy = flipFrom.top - to.top;
        node.querySelector('.s5-bubble').animate([{ transform: `translate(${dx}px, ${dy}px) scale(${flipFrom.width / to.width}, ${flipFrom.height / to.height})` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
      } else if (m.from === 'npc' && m.id !== 'open') node.classList.add('is-late'); // the answer comes in after the reply has landed
      thread.scrollTop = thread.scrollHeight;
    }
    flipFrom = null;
    // a line can be heard again once nothing is playing
    const quiet = s.view === V.CHOICE || s.view === V.RESULT;
    thread.querySelectorAll('.s5-again').forEach((b) => {
      b.hidden = !quiet || !v.sound[b.dataset.value];
      const on = v.playing === `line:${b.dataset.value}`;
      b.classList.toggle('is-playing', on);
    });
    thread.classList.toggle('is-speaking', !!v.playing && (s.view === V.OPENING || s.view === V.REPLY));

    // under the thread: the three replies, or the feedback
    const key = `${s.view}|${s.attemptCount}|${s.selectedChoice}`;
    if (key === bottomKey) return;
    bottomKey = key;
    const bottom = main.querySelector('.s5-bottom');
    if (s.view === V.CHOICE) {
      bottom.innerHTML = `<p class="s5-q" id="s5-q">${esc(QUESTION)}</p>
        <div class="s5-replies" role="group" aria-labelledby="s5-q">${p.choices.map((c) => `<button class="s5-reply" type="button" data-act="select" data-value="${c.id}"></button>`).join('')}</div>`;
      bottom.querySelectorAll('.s5-reply').forEach((b, i) => (b.textContent = p.choices[i].learnerText));
      focusIn(bottom, '.s5-reply');
    } else if (s.view === V.RESULT) {
      const c = choiceOf(s);
      const good = isSuccess(s);
      bottom.innerHTML = `<div class="s5-result s5-result--${good ? 'good' : 'coach'}">
          <p class="s5-fb" role="status">${good ? ICON.check : ICON.tip}<span></span></p>
          <button class="btn btn--primary btn--big" type="button" data-act="${good ? 'next' : 'retry'}">${good ? esc(COPY.next) : `${ICON.retry}${esc(COPY.tryAgain)}`}</button>
        </div>`;
      bottom.querySelector('.s5-fb span').textContent = c.feedback;
      focusIn(bottom, 'button');
    } else bottom.innerHTML = '';
  }

  // ---------- Part C: the response panel ----------
  function buildOpen(p) {
    main.innerHTML = `
      <section class="s5-open" aria-label="${esc(p.who)}">
        <div class="s5-said" hidden><p class="s5-bubble"><span class="s5-bubble__text"></span></p><button class="s5-again" type="button" data-act="replay-line" data-value="${esc(p.opening.audioId)}" aria-label="Hear the driver again">${ICON.speaker}</button></div>
        <div class="s5-panel"></div>
      </section>`;
    main.querySelector('.s5-said .s5-bubble__text').textContent = p.opening.text;
    panelKey = '';
  }
  function panelFor(s, v, p) {
    if (s.view === V.OPENING) return `<p class="s5-panel__prompt">${esc(p.prompt)}</p><p class="s5-panel__wait">${esc(p.who)} is speaking…</p>`;
    if (s.view === V.INPUT) {
      const speak = s.inputMode === 'speak';
      const rec = s.recording;
      const busy = rec === 'starting' || rec === 'recording';
      let body;
      if (speak) {
        const note = s.micNote ? `<p class="s5-note s5-note--calm" role="status">${esc(COPY.mic[s.micNote])}</p>` : '';
        const state = rec === 'starting' ? COPY.recStarting : rec === 'recording' ? COPY.recOn : rec === 'recorded' ? COPY.recDone : COPY.recIdle;
        body = `${note}
          <div class="s5-rec" data-state="${rec}">
            <button class="s5-mic" type="button" data-act="${rec === 'recording' ? 'rec-stop' : 'rec-start'}" ${rec === 'starting' ? 'disabled' : ''} aria-label="${rec === 'recording' ? 'Stop recording' : rec === 'recorded' ? 'Record again' : 'Start recording'}">${rec === 'recording' ? ICON.stop : ICON.mic}</button>
            <div class="s5-rec__text"><p class="s5-rec__state">${rec === 'recording' ? '<i class="s5-recdot" aria-hidden="true"></i>' : ''}<span>${esc(state)}</span> <span class="s5-rec__time"></span></p>
              ${rec === 'none' ? `<p class="s5-rec__small">${esc(COPY.recPrivacy)}</p>` : ''}
              ${rec === 'recorded' ? `<div class="s5-rec__tools"><button class="btn btn--ghost s5-small" type="button" data-act="play-mine">${ICON.play}<span>Play</span></button><button class="btn btn--ghost s5-small" type="button" data-act="rec-start">${ICON.retry}<span>Re-record</span></button></div>` : ''}
            </div>
          </div>`;
      } else {
        body = `<label class="sr-only" for="s5-text">Your response</label><textarea class="s5-text" id="s5-text" rows="3" placeholder="${esc(COPY.placeholder)}" autocomplete="off" autocorrect="off" autocapitalize="sentences" spellcheck="false"></textarea>`;
      }
      return `<p class="s5-panel__prompt">${esc(p.prompt)}</p>
        <div class="s5-seg" role="radiogroup" aria-label="How do you want to answer?">
          <label class="s5-seg__opt"><input type="radio" name="s5-mode" value="speak" ${speak ? 'checked' : ''} ${busy ? 'disabled' : ''}><span>${ICON.mic}${esc(COPY.speak)}</span></label>
          <label class="s5-seg__opt"><input type="radio" name="s5-mode" value="type" ${speak ? '' : 'checked'} ${busy ? 'disabled' : ''}><span>${ICON.bubble}${esc(COPY.type)}</span></label>
        </div>
        ${body}
        ${s.emptyNotice ? `<p class="s5-note" role="status">${esc(COPY.empty)}</p>` : ''}
        <div class="s5-panel__go">
          <button class="btn btn--primary" type="button" data-act="submit" ${busy ? 'disabled' : ''}>${esc(COPY.use)}</button>
          <button class="btn btn--text" type="button" data-act="skip-response" ${busy ? 'disabled' : ''}>${esc(COPY.skip)}</button>
        </div>
        <div class="s5-remind"><p class="s5-remind__title">The five points</p>${checklist('show')}</div>`;
    }
    const mine = `<div class="s5-mine"><p class="s5-mine__label">${esc(COPY.yours)}</p>${
      s.submittedResponse?.kind === 'text'
        ? '<p class="s5-mine__text"></p>'
        : s.submittedResponse?.kind === 'audio'
          ? `<button class="btn btn--ghost s5-small" type="button" data-act="play-mine">${ICON.play}<span>Play my recording</span></button>`
          : `<p class="s5-mine__none">${esc(COPY.noResponse)}</p>`
    }</div>`;
    if (s.view === V.CHECKLIST) {
      return `<h2 class="s5-panel__title">${esc(COPY.checkTitle)}</h2><p class="s5-panel__lead">${esc(COPY.checkLead)}</p>
        ${mine}${checklist('tick', s.checkedItems)}
        <div class="s5-panel__go"><button class="btn btn--primary" type="button" data-act="show-model">${esc(COPY.showModel)}</button></div>`;
    }
    // MODEL: shown only now, after the attempt and the self-check
    return `<h2 class="s5-panel__title">${esc(COPY.modelTitle)}</h2>
      <div class="s5-model"><p class="s5-model__text">${esc(p.model.text)}</p><button class="s5-again s5-again--big" type="button" data-act="play-model" aria-label="Hear the model">${ICON.speaker}</button></div>
      ${mine}${s.submittedResponse?.kind === 'none' ? '' : checklist('done', s.checkedItems)}
      <div class="s5-panel__go"><button class="btn btn--primary btn--big" type="button" data-act="next">Continue</button></div>`;
  }
  function patchOpen(s, v, p) {
    const said = main.querySelector('.s5-said');
    said.hidden = false;
    const again = said.querySelector('.s5-again');
    again.hidden = s.view === V.OPENING || !v.sound[p.opening.audioId];
    again.classList.toggle('is-playing', v.playing === `line:${p.opening.audioId}`);
    said.classList.toggle('is-speaking', s.view === V.OPENING && !!v.playing);

    const key = [s.view, s.inputMode, s.recording, s.micNote, s.emptyNotice, s.submittedResponse?.kind].join('|');
    const panel = main.querySelector('.s5-panel');
    if (key !== panelKey) {
      const had = panel.contains(document.activeElement) ? document.activeElement.dataset.act || document.activeElement.className : '';
      const first = panelKey.split('|')[0] !== s.view;
      panelKey = key;
      panel.innerHTML = panelFor(s, v, p);
      panel.scrollTop = 0;
      const text = panel.querySelector('.s5-text');
      if (text) text.value = s.typedDraft; // the draft comes back exactly as it was typed
      const shown = panel.querySelector('.s5-mine__text');
      if (shown) shown.textContent = s.submittedResponse.text; // as text: nothing typed is ever treated as markup
      if (first) focusIn(panel, { [V.INPUT]: s.inputMode === 'type' ? '.s5-text' : '.s5-mic', [V.CHECKLIST]: '[data-tick="0"]', [V.MODEL]: '[data-act="next"]' }[s.view] || 'button');
      else if (text && had.includes('s5-text')) text.focus({ preventScroll: true });
      else if (had === 'rec-start' || had === 'rec-stop') focusIn(panel, '.s5-mic:not(:disabled), [data-act="submit"]');
      else if (s.inputMode === 'type' && text && /s5-seg|^$/.test(had)) text.focus({ preventScroll: true });
    }
    panel.querySelectorAll('[data-tick]').forEach((box, i) => {
      if (box.checked !== s.checkedItems[i]) box.checked = s.checkedItems[i];
    });
    panel.querySelectorAll('[data-act="play-mine"], [data-act="play-model"]').forEach((b) => {
      const on = v.playing === (b.dataset.act === 'play-mine' ? 'mine' : 'model');
      const span = b.querySelector('span');
      if (span && !b.dataset.label) b.dataset.label = span.textContent;
      if (b.dataset.on === String(on)) return;
      b.dataset.on = String(on);
      b.classList.toggle('is-playing', on);
      if (span) b.innerHTML = `${on ? ICON.stop : ICON.play}<span>${on ? 'Stop' : esc(b.dataset.label)}</span>`;
      else b.innerHTML = on ? ICON.stop : ICON.speaker;
    });
    const model = panel.querySelector('[data-act="play-model"]');
    if (model) model.disabled = !v.sound[p.model.audioId];
  }

  return {
    announce(text) {
      live.textContent = '';
      requestAnimationFrame(() => (live.textContent = text));
    },
    setStatus(text) {
      $('.tb-status').textContent = text;
    },
    timeWarn(text) {
      const node = $('.timewarn');
      node.hidden = !text;
      node.textContent = text || '';
    },
    /** Elapsed recording time, set directly so the panel is not redrawn every frame. */
    setRecTime(text) {
      const node = main.querySelector('.s5-rec__time');
      if (node && node.textContent !== text) node.textContent = text;
    },

    render(s, v) {
      const p = PARTS[s.partIndex];
      frame.dataset.view = s.view;
      const group = s.view === V.INTRO ? 'intro' : [V.OPENING, V.CHOICE, V.REPLY, V.RESULT, V.INPUT, V.CHECKLIST, V.MODEL].includes(s.view) ? (p.kind === 'chat' ? 'chat' : 'open') : s.view;
      const key = `${group}|${s.partIndex}|${s.sessionId}`;
      const fresh = key !== built;

      // three indicators: a part is filled once it has been finished
      dots.hidden = s.view === V.TEACHING;
      [...dots.children].forEach((li, i) => {
        const done = s.completedParts.includes(PARTS[i].id);
        li.className = done ? 'is-done' : i === s.partIndex && s.view !== V.COMPLETE ? 'is-current' : '';
      });
      dots.setAttribute('aria-label', `${s.completedParts.length} of ${PARTS.length} parts done`);

      if (group === 'intro') {
        setScene(p, 'wide');
        if (fresh) {
          main.innerHTML = `<section class="s5-intro">
            ${p.kind === 'open' ? '<span class="s5-qmark" aria-hidden="true">?</span>' : ''}
            <div class="s5-sit"><p class="s5-sit__text"></p><button class="btn btn--primary btn--big" type="button" data-act="continue">Continue</button></div>
          </section>`;
          const t = main.querySelector('.s5-sit__text');
          if (p.kind === 'chat') {
            t.append('You said: ', el(`<b>“${esc(p.situation.said)}”</b>`), ` ${p.situation.then}`);
          } else t.textContent = p.prompt;
          main.querySelector('.s5-intro').setAttribute('aria-label', p.sceneAlt);
          focusIn(main, '[data-act="continue"]');
        }
      } else if (group === 'chat') {
        setScene(p, 'chat');
        if (fresh) buildChat(p);
        patchChat(s, v, p);
      } else if (group === 'open') {
        setScene(p, 'split');
        if (fresh) buildOpen(p);
        patchOpen(s, v, p);
      } else {
        if (fresh) main.innerHTML = '';
        setScene(null, s.view === V.TIMEOUT ? frame.dataset.mode : 'card');
      }

      if (s.view === V.TEACHING) {
        const on = v.playing === 'narrator';
        const had = sheet.contains(document.activeElement) && document.activeElement.dataset.act;
        sheet.hidden = false;
        sheet.innerHTML = withGuide(card(
          `<h1 class="title s5-title">${esc(TITLE)}</h1>
           <p class="lead s5-teach__say">${esc(NARRATION.text)}</p>
           ${checklist('show')}
           <div class="actions actions--row">
             <button class="btn btn--ghost${on ? ' is-playing' : ''}" type="button" data-act="narrate" ${v.sound[NARRATION.audioId] ? '' : 'disabled'}>${on ? ICON.stop : ICON.speaker}${on ? 'Stop' : v.sound[NARRATION.audioId] ? 'Listen' : 'No sound'}</button>
             <button class="btn btn--primary btn--big" type="button" data-act="start">${esc(COPY.start)}</button>
           </div>`,
          'card--wide s5-teach',
        ));
        focusIn(sheet, fresh || !had ? '[data-act="start"]' : `[data-act="${had}"]:not(:disabled)`);
      } else if (s.view === V.TIMEOUT) {
        if (fresh) {
          sheet.hidden = false;
          sheet.innerHTML = card(`<h2 class="card__title">${esc(COPY.timeoutTitle)}</h2><p class="lead">${esc(COPY.timeout)}</p>
            <div class="actions"><button class="btn btn--primary btn--big" type="button" data-act="restart">Try again</button></div>`);
          focusIn(sheet, '.btn--primary');
        }
      } else if (s.view === V.COMPLETE) {
        if (fresh) {
          sheet.hidden = false;
          sheet.innerHTML = card(`<ol class="s5-dots s5-dots--card" aria-label="All three parts done">${PARTS.map(() => '<li class="is-done"></li>').join('')}</ol>
            <h2 class="card__title s5-done__title">${esc(COPY.completeTitle)}</h2><p class="lead">${esc(COPY.complete)}</p>
            <div class="actions actions--row"><button class="btn btn--ghost" type="button" data-act="replay">${ICON.retry}Play again</button><button class="btn btn--primary" type="button" data-act="exit">Continue</button></div>`);
          focusIn(sheet, '[data-act="exit"]');
        }
      } else {
        sheet.hidden = true;
        sheet.innerHTML = '';
      }
      built = key;
    },
  };
}

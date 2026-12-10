// Everything on screen. It keeps no progress of its own: main.js hands it the
// session and it reports taps through onAction(name, value). The screen layout
// (header with dots, Hint, Pause, Listen and timer; instruction panel; feedback
// bar) is the shared lesson kit, shared/lesson/lesson.js.
//
// Three reusable pieces: one checklist (teaching card, reminder, self-check),
// one branching chat (Parts A and B: the conversation card on the left, the
// replies card on the right), one response panel (Part C: the auto-rickshaw on
// the left, speak or type on the right). A screen is built once and then
// patched, so the chat keeps its bubbles (and the reply card can travel into
// it) and the text box keeps its cursor.
// Anything the learner typed is put on screen as text, never as HTML.

import { TITLE, NARRATION, CHECKLIST, QUESTION, PARTS, COPY, situationText, successFeedback, revealedFeedback } from './content.js';
import { V, choiceOf, bestOf, canChoose } from './state-machine.js';
import { withGuide } from '../../src/guide.js';
import { createLesson } from '../../../shared/lesson/lesson.js';

const svg = (body, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const L = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  stop: svg('<rect x="6.500" y="6.500" width="11" height="11" rx="2.500" fill="currentColor"/>'),
  play: svg('<path fill="currentColor" d="M8 5.200v13.600a1 1 0 0 0 1.500.900l11-6.800a1 1 0 0 0 0-1.800l-11-6.800A1 1 0 0 0 8 5.200z"/>'),
  mic: svg(`<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path ${L} d="M5.800 11.500a6.200 6.200 0 0 0 12.400 0M12 17.800V21M8.800 21h6.400"/>`),
  check: svg(`<path ${L} stroke-width="3" d="M5 12.500l4.500 4.500L19 7.500"/>`),
  retry: svg(`<path ${L} d="M19 12a7 7 0 1 1-2.600-5.400"/><path fill="currentColor" d="M20.500 3.200v6h-6z"/>`),
  info: svg(`<circle cx="12" cy="12" r="9" ${L}/><path ${L} stroke-width="2.800" d="M12 11v5.500"/><circle cx="12" cy="7.600" r="1.500" fill="currentColor"/>`),
  phone: svg(`<rect x="7" y="2.500" width="10" height="19" rx="2.400" ${L}/><path ${L} d="M10.500 18.200h3"/>`),
  send: svg(`<path ${L} d="M4 12l16-8-6 16-2.500-6.500z"/>`),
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

/** What the feedback bar says for this session, or null. */
export function feedbackFor(s) {
  const p = PARTS[s.partIndex];
  if (s.view === V.RESULT) {
    const c = choiceOf(s);
    if (s.resolved === 'correct') return { kind: 'good', text: successFeedback(c) };
    if (s.resolved === 'revealed') return { kind: 'shown', text: revealedFeedback(p) };
    return { kind: 'fix', text: c.feedback };
  }
  if (s.view === V.INPUT && s.emptyNotice) return { kind: 'info', text: COPY.empty }; // a gentle note, never "wrong"
  return null;
}

/** The instruction panel: the instruction of an interactive screen, nothing while a scene plays. */
export function instructionFor(s) {
  const p = PARTS[s.partIndex];
  if ([V.CHOICE, V.REPLY, V.RESULT].includes(s.view)) return QUESTION;
  if (s.view === V.INPUT) return p.prompt;
  if (s.view === V.CHECKLIST) return `${COPY.checkTitle} ${COPY.checkLead}`;
  if (s.view === V.MODEL) return COPY.modelInstr;
  return null; // the checklist card, a situation, the other person's first line, the end card
}

export function createUI(app, { onAction, onDraft, backUrl, imageUrl, reducedMotion, lessonHooks = {}, timeLimit = 0 }) {
  const lesson = createLesson(app, { title: TITLE, backUrl, steps: PARTS.length, timeLimit, ...lessonHooks });
  lesson.body.innerHTML = `
    <div class="frame s5" data-view="TEACHING" data-mode="card">
      <div class="s5-scene" aria-hidden="true"><img alt="" draggable="false"><img alt="" draggable="false"></div>
      <div class="s5-main"></div>
      <div class="sheet" hidden></div>
      <p class="sr-only" role="status" aria-live="polite"></p>
    </div>`;
  const $ = (sel) => app.querySelector(sel);
  const frame = $('.frame');
  const main = $('.s5-main');
  const sheet = $('.sheet');
  const live = $('.s5 .sr-only[role="status"]');
  const sceneImgs = [...app.querySelectorAll('.s5-scene img')];
  let sceneTop = 0;
  let sceneKey = '';

  lesson.body.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.disabled) return;
    if (btn.dataset.act === 'select') flipFrom = btn.getBoundingClientRect(); // where the reply card was, for its journey into the chat
    onAction(btn.dataset.act, btn.dataset.value);
  });
  lesson.body.addEventListener('change', (e) => {
    if (e.target.matches('[data-tick]')) onAction('tick', e.target.dataset.tick);
    if (e.target.matches('[name="s5-mode"]')) onAction('mode', e.target.value);
  });
  lesson.body.addEventListener('input', (e) => {
    if (e.target.matches('.s5-text')) onDraft(e.target.value);
  });

  let built = ''; // which screen is in the DOM
  let pickKey = '';
  let panelKey = '';
  let shownFeedback = '';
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
      return `<li class="s5-row" data-item="${i}">${body}</li>`;
    }).join('')}</ol>`;
  }
  const reminder = () => `<div class="s5-remind"><p class="s5-remind__title">${esc(COPY.remind)}</p>${checklist('show')}</div>`;

  /** The wide picture behind a situation (16:9, in the body). */
  function setScene(p) {
    if (!p || sceneKey === p.key) return;
    sceneKey = p.key;
    sceneTop = 1 - sceneTop;
    const img = sceneImgs[sceneTop];
    img.src = imageUrl(p.scene) || '';
    img.classList.add('is-on');
    sceneImgs[1 - sceneTop].classList.remove('is-on');
  }

  // ---------- Parts A and B: the conversation on the left, the replies on the right ----------
  function buildChat(p) {
    main.innerHTML = `
      <section class="s5-chat lk-cols" aria-label="${esc(p.who)}">
        <div class="lk-card s5-talk">
          <div class="s5-who">
            <div class="s5-portrait"><img alt="" draggable="false"><img alt="" draggable="false"></div>
            <div class="s5-who__words"><h2 class="s5-name">${esc(p.who)}</h2><p class="s5-how">${esc(p.how)}</p></div>
          </div>
          <ol class="s5-thread" aria-label="Conversation"></ol>
        </div>
        <div class="lk-card s5-pick">
          <p class="s5-ask" id="s5-ask">${esc(COPY.choose)}</p>
          <div class="s5-replies" role="group" aria-labelledby="s5-ask">${p.choices
            .map((c) => `<button class="s5-reply" type="button" data-act="select" data-value="${c.id}"><span class="s5-reply__text"></span><small class="s5-reply__tag"></small></button>`)
            .join('')}</div>
          ${reminder()}
        </div>
      </section>`;
    main.querySelectorAll('.s5-reply__text').forEach((t, i) => (t.textContent = p.choices[i].learnerText));
    pickKey = '';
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
    const node = el(`<li class="s5-msg s5-msg--${mine ? 'me' : 'npc'}${m.shown ? ' s5-msg--shown' : ''}" data-id="${esc(m.id)}">
      <div class="s5-msg__col">
        ${m.shown ? `<span class="s5-msg__label">${esc(COPY.shownBubble)}</span>` : ''}
        <p class="s5-bubble"><span class="sr-only">${mine ? (m.shown ? `${COPY.shownBubble}: ` : 'You: ') : ''}</span><span class="s5-bubble__text"></span></p>
      </div>
      ${m.showsPhone ? `<span class="s5-prop">${ICON.phone}<span>You show your phone</span></span>` : ''}
    </li>`);
    node.querySelector('.s5-bubble__text').textContent = m.text;
    return node;
  }
  function patchChat(s, v, p) {
    setPortrait(p, s.portrait);
    // the good reply, shown after two wrong ones, travels in from its card too
    if (s.resolved === 'revealed' && !flipFrom && !main.querySelector(`.s5-msg[data-id="me-${p.correctChoiceId}"]`)) {
      flipFrom = main.querySelector(`.s5-reply[data-value="${p.correctChoiceId}"]`)?.getBoundingClientRect() || null;
    }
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
        const b = node.querySelector('.s5-bubble');
        const to = b.getBoundingClientRect();
        const dx = flipFrom.left - to.left;
        const dy = flipFrom.top - to.top;
        b.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${flipFrom.width / to.width}, ${flipFrom.height / to.height})` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
      } else if (m.from === 'npc' && m.id !== 'open') node.classList.add('is-late'); // the answer comes in after the reply has landed
      thread.scrollTop = thread.scrollHeight;
    }
    if (s.chatMessages.some((m) => m.from === 'me')) flipFrom = null;
    thread.classList.toggle('is-speaking', !!v.playing && (s.view === V.OPENING || s.view === V.REPLY));

    // the three replies: locked while a line plays; a wrong one stays amber; the good one green; shown, dashed green
    const pick = main.querySelector('.s5-pick');
    const open = canChoose(s);
    pick.classList.toggle('is-waiting', s.view === V.OPENING);
    const key = `${s.view}|${s.tried.join()}|${s.selectedChoice}|${s.resolved}`;
    if (key === pickKey) return;
    const first = pickKey === '' || pickKey.split('|')[0] !== s.view;
    pickKey = key;
    pick.querySelectorAll('.s5-reply').forEach((btn) => {
      const id = btn.dataset.value;
      const wrong = s.tried.includes(id);
      const right = s.resolved === 'correct' && id === s.selectedChoice;
      const shown = s.resolved === 'revealed' && id === p.correctChoiceId;
      const chosen = s.view === V.REPLY && id === s.selectedChoice;
      btn.classList.toggle('is-wrong', wrong && !chosen);
      btn.classList.toggle('is-right', right);
      btn.classList.toggle('is-shown', shown);
      btn.classList.toggle('is-chosen', chosen);
      btn.disabled = !open || wrong;
      btn.setAttribute('aria-pressed', String(chosen || right));
      const tag = btn.querySelector('.s5-reply__tag');
      const html = right ? `${ICON.check}${esc(COPY.rightTag)}` : shown ? `${ICON.info}${esc(COPY.shownTag)}` : wrong && !chosen ? `${ICON.retry}${esc(COPY.wrongTag)}` : '';
      if (tag.innerHTML !== html) tag.innerHTML = html;
    });
    if (s.resolved || s.view !== V.RESULT) pick.querySelectorAll('.s5-row.is-hint').forEach((r) => r.classList.remove('is-hint'));
    if (open && (first || !pick.contains(document.activeElement))) focusIn(pick, '.s5-reply:not(:disabled)');
  }

  // ---------- Part C: the auto-rickshaw on the left, the response panel on the right ----------
  function buildOpen(p) {
    main.innerHTML = `
      <section class="s5-open lk-cols" aria-label="${esc(p.who)}">
        <div class="lk-card s5-view">
          ${picture(p.scene, p.sceneAlt, 's5-view__img')}
          <div class="s5-said"><p class="s5-bubble"><span class="sr-only">${esc(p.who)}: </span><span class="s5-bubble__text"></span></p></div>
        </div>
        <div class="lk-card s5-panel"></div>
      </section>`;
    main.querySelector('.s5-said .s5-bubble__text').textContent = p.opening.text;
    panelKey = '';
  }
  function mineHtml(s) {
    return `<div class="s5-mine"><p class="s5-mine__label">${esc(COPY.yours)}</p>${
      s.submittedResponse?.kind === 'text'
        ? '<p class="s5-mine__text"></p>'
        : s.submittedResponse?.kind === 'audio'
          ? `<button class="btn btn--ghost s5-small" type="button" data-act="play-mine">${ICON.play}<span>${esc(COPY.playMine)}</span></button>`
          : `<p class="s5-mine__none">${esc(COPY.noResponse)}</p>`
    }</div>`;
  }
  function panelFor(s, v, p) {
    if (s.view === V.OPENING) return `<p class="s5-panel__prompt">${esc(p.prompt)}</p><p class="s5-panel__wait">${esc(p.who)} is speaking…</p>${reminder()}`;
    if (s.view === V.INPUT) {
      const speak = s.inputMode === 'speak';
      const rec = s.recording;
      const busy = rec === 'starting' || rec === 'recording';
      let body;
      if (speak) {
        const note = s.micNote ? `<p class="s5-note" role="status">${ICON.info}<span>${esc(COPY.mic[s.micNote])}</span></p>` : '';
        if (rec === 'recording') {
          body = `<div class="s5-rec" data-state="recording">
              <span class="s5-mic is-live" aria-hidden="true">${ICON.mic}</span>
              <div class="s5-rec__text"><p class="s5-rec__state"><i class="s5-recdot" aria-hidden="true"></i><span>${esc(COPY.recOn)}</span> <span class="s5-rec__time"></span></p><p class="s5-rec__small">${esc(COPY.recHow)}</p></div>
              <button class="btn btn--primary s5-stop" type="button" data-act="rec-stop">${ICON.stop}<span>${esc(COPY.done)}</span></button>
            </div>`;
        } else {
          const state = rec === 'starting' ? COPY.recStarting : rec === 'recorded' ? COPY.recDone : COPY.recIdle;
          body = `${note}<div class="s5-rec" data-state="${rec}">
              <button class="s5-mic" type="button" data-act="rec-start" ${rec === 'none' ? '' : 'disabled'} aria-label="Start recording">${rec === 'recorded' ? ICON.check : ICON.mic}</button>
              <div class="s5-rec__text"><p class="s5-rec__state"><span>${esc(state)}</span></p>${rec === 'none' ? `<p class="s5-rec__small">${esc(COPY.recPrivacy)}</p>` : ''}</div>
            </div>`;
        }
      } else {
        body = `<label class="sr-only" for="s5-text">Your response</label><textarea class="s5-text" id="s5-text" rows="3" placeholder="${esc(COPY.placeholder)}" autocomplete="off" autocorrect="off" autocapitalize="sentences" spellcheck="false"></textarea>
          <div class="s5-panel__go"><button class="btn btn--primary s5-send" type="button" data-act="submit">${ICON.send}<span>${esc(COPY.send)}</span></button></div>`;
      }
      return `<div class="s5-seg" role="radiogroup" aria-label="How do you want to answer?">
          <label class="s5-seg__opt"><input type="radio" name="s5-mode" value="speak" ${speak ? 'checked' : ''} ${busy || rec === 'recorded' ? 'disabled' : ''}><span>${ICON.mic}${esc(COPY.speak)}</span></label>
          <label class="s5-seg__opt"><input type="radio" name="s5-mode" value="type" ${speak ? '' : 'checked'} ${busy || rec === 'recorded' ? 'disabled' : ''}><span>${ICON.bubble}${esc(COPY.type)}</span></label>
        </div>
        ${body}
        ${reminder()}`;
    }
    if (s.view === V.CHECKLIST) {
      return `${mineHtml(s)}${checklist('tick', s.checkedItems)}
        <div class="s5-panel__go"><button class="btn btn--primary" type="button" data-act="show-model">${ICON.check}<span>${esc(COPY.done)}</span></button></div>`;
    }
    // MODEL: shown only now, after the attempt and the self-check
    return `<div class="s5-model"><p class="s5-model__label">${esc(COPY.modelTitle)}</p><p class="s5-model__text">${esc(p.model.text)}</p></div>
      ${mineHtml(s)}${s.submittedResponse?.kind === 'none' ? '' : checklist('done', s.checkedItems)}`;
  }
  function patchOpen(s, v, p) {
    const said = main.querySelector('.s5-said');
    said.classList.toggle('is-speaking', s.view === V.OPENING && !!v.playing);

    const key = [s.view, s.inputMode, s.recording, s.micNote, s.submittedResponse?.kind].join('|');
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
      if (first) focusIn(panel, { [V.INPUT]: s.inputMode === 'type' ? '.s5-text' : '.s5-mic', [V.CHECKLIST]: '[data-tick="0"]', [V.MODEL]: '[data-act="play-mine"]' }[s.view] || '.none');
      else if (text && had.includes('s5-text')) text.focus({ preventScroll: true });
      else if (had === 'rec-start') focusIn(panel, '[data-act="rec-stop"], .s5-mic:not(:disabled)');
      else if (had === 'rec-stop') focusIn(panel, '[name="s5-mode"]:checked');
      else if (s.inputMode === 'type' && text && /s5-seg|^$/.test(had)) text.focus({ preventScroll: true });
    }
    panel.querySelectorAll('[data-tick]').forEach((box, i) => {
      if (box.checked !== s.checkedItems[i]) box.checked = s.checkedItems[i];
    });
    panel.querySelectorAll('[data-act="play-mine"]').forEach((b) => {
      const on = v.playing === 'mine';
      if (b.dataset.on === String(on)) return;
      b.dataset.on = String(on);
      b.classList.toggle('is-playing', on);
      b.innerHTML = `${on ? ICON.stop : ICON.play}<span>${on ? 'Stop' : esc(COPY.playMine)}</span>`;
    });
  }

  return {
    lesson,
    announce(text) {
      live.textContent = '';
      requestAnimationFrame(() => (live.textContent = text));
    },
    /** Elapsed recording time, set directly so the panel is not redrawn every frame. */
    setRecTime(text) {
      const node = main.querySelector('.s5-rec__time');
      if (node && node.textContent !== text) node.textContent = text;
    },
    /** The Hint: one point of the checklist lights up beside the replies. */
    pointAt(index) {
      const pick = main.querySelector('.s5-pick');
      const row = pick?.querySelector(`.s5-remind [data-item="${index}"]`);
      if (!row) return;
      pick.classList.add('is-hinting'); // on a small screen the five points appear now
      row.classList.remove('is-hint');
      void row.offsetWidth; // restart the glow
      row.classList.add('is-hint');
      row.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
    },

    render(s, v) {
      const p = PARTS[s.partIndex];
      frame.dataset.view = s.view;
      const group = s.view === V.INTRO ? 'intro' : [V.OPENING, V.CHOICE, V.REPLY, V.RESULT, V.INPUT, V.CHECKLIST, V.MODEL].includes(s.view) ? (p.kind === 'chat' ? 'chat' : 'open') : s.view;
      const key = `${group}|${s.partIndex}|${s.sessionId}`;
      const fresh = key !== built;

      // the header: one dot a part (done parts green), the instruction, Hint after a first wrong reply
      const inPart = s.view !== V.TEACHING && s.view !== V.COMPLETE;
      lesson.setStep(inPart ? s.partIndex : -1, s.view === V.COMPLETE ? PARTS.length : s.completedParts.length);
      lesson.instruction(instructionFor(s));
      lesson.showHint(p.kind === 'chat' && s.view === V.RESULT && s.resolved == null && s.attemptCount === 1);
      lesson.setListening(!!v.playing);

      // feedback: in the bar at the bottom, words and an icon, never colour alone
      const fb = feedbackFor(s);
      const fbKey = fb ? `${s.sessionId}|${fb.kind}|${fb.text}` : '';
      if (fbKey !== shownFeedback) {
        shownFeedback = fbKey;
        if (fb) lesson.feedback(fb.kind, fb.text);
        else lesson.clearFeedback();
      }

      if (group === 'intro') {
        frame.dataset.mode = 'wide';
        setScene(p);
        if (fresh) {
          main.innerHTML = `<section class="s5-intro">
            ${p.kind === 'open' ? '<span class="s5-qmark" aria-hidden="true">?</span>' : ''}
            <div class="s5-sit"><p class="s5-sit__text"></p></div>
          </section>`;
          const t = main.querySelector('.s5-sit__text');
          if (p.kind === 'chat') t.append('You said: ', el(`<b>“${esc(p.situation.said)}”</b>`), ` ${p.situation.then}`);
          else t.textContent = situationText(p);
          main.querySelector('.s5-intro').setAttribute('aria-label', p.sceneAlt);
        }
      } else if (group === 'chat') {
        frame.dataset.mode = 'chat';
        if (fresh) buildChat(p);
        patchChat(s, v, p);
      } else if (group === 'open') {
        frame.dataset.mode = 'split';
        if (fresh) buildOpen(p);
        patchOpen(s, v, p);
      } else {
        frame.dataset.mode = 'card';
        if (fresh) main.innerHTML = '';
      }

      if (s.view === V.TEACHING) {
        if (fresh) {
          sheet.hidden = false;
          sheet.innerHTML = withGuide(card(
            `<h2 class="card__title s5-title">${esc(TITLE)}</h2>
             <p class="lead s5-teach__say">${esc(NARRATION.text)}</p>
             ${checklist('show')}
             <div class="actions"><button class="btn btn--primary btn--big" type="button" data-act="start">${esc(COPY.start)}</button></div>`,
            'card--wide s5-teach',
          ));
        }
        const started = !!v.teachStarted;
        const teach = sheet.querySelector('.s5-teach');
        teach.classList.toggle('is-started', started);
        teach.querySelector('[data-act="start"]').disabled = started;
        if (fresh) focusIn(sheet, '[data-act="start"]');
      } else if (s.view === V.COMPLETE) {
        if (fresh) {
          sheet.hidden = false;
          sheet.innerHTML = card(`<span class="s5-done__icon" aria-hidden="true">${ICON.check}</span>
            <h2 class="card__title s5-done__title">${esc(COPY.completeTitle)}</h2><p class="lead">${esc(COPY.complete)}</p>
            <div class="actions actions--row"><button class="btn btn--ghost" type="button" data-act="replay">${ICON.retry}Play again</button><button class="btn btn--primary" type="button" data-act="exit">Continue</button></div>`, 's5-done');
          focusIn(sheet, '[data-act="exit"]');
        }
      } else if (fresh || !sheet.hidden) {
        sheet.hidden = true;
        sheet.innerHTML = '';
      }
      built = key;
    },
  };
}

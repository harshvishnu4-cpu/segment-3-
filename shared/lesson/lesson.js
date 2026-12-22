// Lesson kit: the screen layout every stage shares (see lesson.css and
// shared/lesson/README.md). A stage calls createLesson() once, puts its own
// content into `lesson.body`, and drives the rest through the returned object:
//
//   const lesson = createLesson(app, {
//     title: 'Meet Meera', backUrl: './path.html', steps: 5, timeLimit: 600,
//     onPause, onResume,   // stop and restart the stage's sound
//     onListen,            // play the current line again
//     onHint,              // show the hint (the button appears after showHint(true))
//     onTimeUp,            // start the stage again (called from the "Time is up" pop-up)
//     onRestart,           // optional: "Start again" in the pause pop-up
//     sound,               // false: the kit makes no sound of its own (the opening's zoom)
//     format,              // 'formats': the layout in LAYOUT-FORMATS (see README, "The formats layout")
//     icon,                // a picture for the header, before the title (the stage's icon)
//   });
//
// With format 'formats' there is no instruction strip: instruction(text) fills
// every element marked data-lk-instr inside the stage (its question card or
// board line), and feedback is a toast at the top of the screen.
//
//   const op = lesson.opening({ picture, narrator, text, start: 'Start', onStart, ratio });
//   op.follow(() => audio.currentTime / audio.duration); // marks the word being said
//   await op.zoom(stagePictureElement);                  // she goes, the picture grows into the stage
//
// With reveal: true the words are not all shown at once: each appears as she
// says it. op.words(text, times) puts up a line with the second each word
// starts; op.followTime(() => audio.currentTime) keeps them in step.
// op.actions(node) puts the page's buttons under her words. op.bubble(text) shows a dialogue box beside her (op.bubble(lines, n): a list, its first n shown). zoom(target, { picture })
// changes the picture (her own background) into the stage's scene once she has
// gone, before it grows.
//
// onBack (in the options): the header's Back goes to the stage's previous
// screen; it returns false on the first screen, and Back then leaves the stage.
//
// Nothing here keeps progress or plays the stage's voices: the stage does that.

const svg = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const L = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
// The header's Learn / Practise label (setMode): its word, and what it means
const MODES = {
  learn: { word: 'Teaching', more: 'Listen and watch' }, // "Teaching" since 22 December 2026 (it was "Learn")
  practise: { word: 'Practise', more: 'Your turn' },
};

export const LK_ICON = {
  back: svg(`<path ${L} stroke-width="2.8" d="M14.5 5.5L8 12l6.5 6.5"/>`),
  pause: svg('<rect x="6.5" y="5" width="4" height="14" rx="1.4" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.4" fill="currentColor"/>'),
  play: svg('<path fill="currentColor" d="M8 5.2v13.6a1 1 0 0 0 1.5.9l11-6.8a1 1 0 0 0 0-1.8l-11-6.8A1 1 0 0 0 8 5.2z"/>'),
  speaker: svg(`<path fill="currentColor" d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z"/><path ${L} d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/>`),
  // "Listen again" in the header: a speaker with a turning arrow, so it is not
  // mistaken for the sound on / off button in the corner (22 December 2026)
  listen: svg(`<path fill="currentColor" d="M2.4 9.7h2.7l4-3.5v11.6l-4-3.5H2.4z"/><path ${L} stroke-width="2.1" d="M21.4 13.3a4.9 4.9 0 1 1-1.5-4.6"/><path fill="currentColor" d="M22.3 4.6v5.6h-5.6z"/>`),
  bulb: svg(`<path fill="currentColor" d="M12 2.6a6.9 6.9 0 0 0-4 12.5c.6.5 1 1.2 1 2v.5h6v-.5c0-.8.4-1.5 1-2a6.9 6.9 0 0 0-4-12.5z"/><path ${L} d="M9.5 20.4h5"/>`),
  tick: svg(`<path ${L} stroke-width="3" d="M5 12.5l4.5 4.5L19 7.5"/>`),
  // the header's Learn / Practise label (setMode)
  learn: svg(`<path ${L} d="M12 6.6C10.4 5.1 7.9 4.6 4 4.6v13c3.9 0 6.4.5 8 2 1.6-1.5 4.1-2 8-2v-13c-3.9 0-6.4.5-8 2zM12 6.6v13"/>`),
  practise: svg(`<circle ${L} cx="12" cy="12" r="8"/><circle ${L} cx="12" cy="12" r="4"/><circle fill="currentColor" cx="12" cy="12" r="1.4"/>`),
  clock: svg(`<circle cx="12" cy="13" r="8" ${L}/><path ${L} d="M12 9v4.5l3 2M9.5 2.8h5"/>`),
  info: svg(`<circle cx="12" cy="12" r="9" ${L}/><path ${L} stroke-width="2.8" d="M12 11v5.5"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor"/>`),
  retry: svg(`<path ${L} d="M19 12a7 7 0 1 1-2.6-5.4"/><path fill="currentColor" d="M20.5 3.2v6h-6z"/>`),
  next: svg(`<path ${L} stroke-width="2.8" d="M9.5 5.5L16 12l-6.5 6.5"/>`),
  fsIn: svg(`<path ${L} stroke-width="2.2" class="lk-fs__in" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>`),
  fsOut: svg(`<path ${L} stroke-width="2.2" class="lk-fs__out" d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>`),
  soundOn: svg(`<g class="lk-snd-on"><path fill="currentColor" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path ${L} stroke-width="2" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></g>`),
  soundOff: svg(`<g class="lk-snd-off"><path fill="currentColor" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path ${L} stroke-width="2" d="M16 9.5l5 5M21 9.5l-5 5"/></g>`),
};

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// The timer's half ring: the usual one, and the larger one of the formats layout.
const RING = {
  usual: { box: '0 0 56 30', d: 'M3 28 A25 25 0 0 1 53 28', r: 25 },
  formats: { box: '0 0 76 42', d: 'M6 38 A32 32 0 0 1 70 38', r: 32 },
};

// ---------- sound on / off (the Segment 5 look's button, bottom left) ----------
// Every sound file the page plays follows it: the kit sets `muted` on each one
// as it starts, and on those playing when the button is pressed. Kept on this
// device (localStorage) for every stage. A picture-only video marked
// data-lk-silent (the narrator's, segment-3/narrator-video.js) stays muted.
const MUTE_KEY = 'lk.muted';
let mutedNow = false;
try {
  mutedNow = localStorage.getItem(MUTE_KEY) === '1';
} catch {
  /* storage blocked */
}
const mediaSeen = new Set();
if (typeof HTMLMediaElement !== 'undefined' && !HTMLMediaElement.prototype.__lkMute) {
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function lkPlay(...args) {
    if (this.dataset?.lkSilent !== undefined) return play.apply(this, args);
    mediaSeen.add(this);
    if (mutedNow) this.muted = true;
    else if (this.__lkMuted) this.muted = false;
    this.__lkMuted = mutedNow;
    return play.apply(this, args);
  };
  HTMLMediaElement.prototype.__lkMute = true;
}
/** True while the sound is off. */
export const isMuted = () => mutedNow;
export function setMuted(on) {
  mutedNow = Boolean(on);
  try {
    localStorage.setItem(MUTE_KEY, mutedNow ? '1' : '0');
  } catch {
    /* storage blocked */
  }
  mediaSeen.forEach((m) => {
    if (!m.isConnected && (m.ended || !m.src)) {
      mediaSeen.delete(m);
      return;
    }
    if (mutedNow) {
      m.muted = true;
      m.__lkMuted = true;
    } else if (m.__lkMuted) {
      m.muted = false;
      m.__lkMuted = false;
    }
  });
  try {
    if (mutedNow) window.speechSynthesis?.cancel();
  } catch {
    /* no speech */
  }
  window.dispatchEvent(new CustomEvent('lk-mute', { detail: { muted: mutedNow } }));
}

/**
 * Words in step with a voice (Segment 5's karaoke): `text` is written into `el`
 * one span per word; the word being said is marked. times: the second each
 * word starts (or null: spread over duration()). now(): the second the voice
 * has reached, -1 when it is not speaking. sentence: only the sentence being
 * said is shown. hidden: words not yet said are hidden (they keep their place).
 * Returns { stop(), showAll() }.
 */
export function speakWords(el, text, { times = null, now = null, duration = null, sentence = false, hidden = false } = {}) {
  el.replaceChildren();
  const spans = [];
  const sentenceOf = [];
  let s = 0;
  let at = 0;
  const parts = String(text || '').split(/(\s+)/);
  for (const part of parts) {
    if (!part) continue;
    if (/^\s+$/.test(part)) {
      el.append(part);
      at += part.length;
      continue;
    }
    const w = document.createElement('span');
    w.className = 'lk-w';
    w.textContent = part;
    at += part.length;
    w.dataset.to = String(at);
    if (times && Number.isFinite(times[spans.length])) w.dataset.at = String(times[spans.length]);
    w.dataset.s = String(s);
    sentenceOf.push(s);
    if (/[.!?…]["”’)]*$/.test(part)) s += 1;
    el.append(w);
    spans.push(w);
  }
  const total = at;
  el.classList.toggle('lk-say--sentence', sentence);
  el.classList.toggle('lk-say--hidden', hidden);
  let raf = 0;
  let cur = -1;
  let shownTo = -1;
  let shownSentence = -1;
  const mark = (i) => {
    if (i === cur) return;
    spans[cur]?.classList.remove('is-said');
    cur = i;
    spans[i]?.classList.add('is-said');
  };
  const reveal = (i) => {
    for (let k = shownTo + 1; k <= Math.min(i, spans.length - 1); k += 1) spans[k].classList.add('is-shown');
    shownTo = Math.max(shownTo, i);
    if (sentence && i >= 0) {
      const sNow = sentenceOf[i];
      if (sNow !== shownSentence) {
        shownSentence = sNow;
        spans.forEach((w, k) => w.classList.toggle('is-off', sentenceOf[k] !== sNow));
      }
    }
  };
  if (sentence) spans.forEach((w, k) => w.classList.toggle('is-off', sentenceOf[k] !== 0));
  if (sentence) shownSentence = 0;
  function step() {
    const t = now ? now() : -1;
    if (t >= 0) {
      let i = -1;
      if (spans[0]?.dataset.at) {
        while (i + 1 < spans.length && Number(spans[i + 1].dataset.at) <= t + 0.04) i += 1;
      } else {
        const d = duration?.();
        if (d) i = spans.findIndex((w) => Number(w.dataset.to) > (t / d) * total);
        if (d && t >= d) i = spans.length - 1;
      }
      reveal(i);
      mark(i);
    } else mark(-1);
    raf = requestAnimationFrame(step);
  }
  if (now) step();
  return {
    el,
    stop() {
      cancelAnimationFrame(raf);
      mark(-1);
    },
    showAll() {
      cancelAnimationFrame(raf);
      reveal(spans.length - 1);
      mark(-1);
    },
  };
}

/** How long a feedback line stays before the screen moves on by itself (ms). */
export function readTime(text) {
  const n = String(text || '').length;
  return Math.min(9000, Math.max(2600, 1400 + n * 55));
}

// The speaking question (Segment 5's "Your Turn", question 2): while the big mic
// records it shows a moving sound wave, and the time runs in the answer bar.
export const LK_WAVE = `<span class="lk-wave" aria-hidden="true">${'<i></i>'.repeat(9)}</span>`;
/** The recording time (mm:ss) in `el`: start() shows it and counts, stop() hides it. */
export function micClock(el) {
  let t0 = 0;
  let id = 0;
  const paint = () => {
    const s = Math.floor((performance.now() - t0) / 1000);
    el.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };
  return {
    start() {
      if (id) return;
      t0 = performance.now();
      paint();
      el.hidden = false;
      id = setInterval(paint, 250);
    },
    stop() {
      clearInterval(id);
      id = 0;
      el.hidden = true;
    },
  };
}

// The answer bar of the speaking question shows what the learner says, written
// down as they speak (the mic's speech recognition), instead of repeating the
// line to say (it is already in the instruction and the speech bubble).
const SAID_HINT = {
  listening: 'Listening…',
  recording: 'Recording…',
  recorded: 'Recorded.',
  empty: 'No words caught. Try again, a little closer.',
  noMic: 'Say it out loud.',
};
/**
 * Fill the answer bar's text `el` from a MicManager: the learner's words while
 * and after they speak (the newest, not yet settled, in grey), or a grey note.
 * `notes` (the stage's line for each mic state: idle, requesting, recording,
 * recorded, denied, unsupported, error) are the bar's placeholder and its notes
 * (asked on 21 December 2026: in the bar, not under the picture); without them
 * the bar is empty before a take. A long line keeps its newest words in view.
 */
export function showSaid(el, mic, notes = null) {
  if (!el || !mic) return;
  const { text = '', live = '', state = 'off' } = mic.words || {};
  const status = mic.status;
  let hint = '';
  if ((state === 'listening' || state === 'done') && (text || live)) {
    hint = '';
  } else if (status === 'requesting') {
    hint = notes?.requesting || SAID_HINT.listening;
  } else if (status === 'recording') {
    hint = mic.canTranscribe && state !== 'failed' ? SAID_HINT.listening : notes?.recording || SAID_HINT.recording;
  } else if (status === 'recorded') {
    hint = state === 'empty' ? SAID_HINT.empty : notes?.recorded || SAID_HINT.recorded;
  } else if (status === 'denied' || status === 'unsupported' || status === 'error') {
    hint = notes?.[status] || SAID_HINT.noMic;
  } else if (notes?.idle) {
    hint = notes.idle; // the placeholder: what to do
  } else {
    // before a take the bar is empty (the line to say is in the instruction)
    el.classList.remove('is-hint');
    el.replaceChildren();
    return;
  }
  el.classList.toggle('is-hint', Boolean(hint));
  if (hint) {
    if (el.textContent !== hint) el.textContent = hint;
    return;
  }
  const settled = text.split(' ').filter(Boolean);
  const coming = live.split(' ').filter(Boolean);
  const paint = (cut) => {
    const a = settled.slice(Math.min(cut, settled.length));
    const b = coming.slice(Math.max(0, cut - settled.length));
    const parts = [document.createTextNode(`${cut ? '…' : '“'}${a.join(' ')}${a.length && b.length ? ' ' : ''}`)];
    if (b.length) {
      const span = document.createElement('span');
      span.className = 'lk-ansbar__live';
      span.textContent = b.join(' ');
      parts.push(span);
    }
    if (!b.length) parts.push(document.createTextNode('”'));
    el.replaceChildren(...parts);
  };
  // a line too long for the bar drops its first words, so the newest stay in view
  const total = settled.length + coming.length;
  let cut = 0;
  paint(cut);
  while (cut < total - 1 && el.scrollWidth > el.clientWidth + 1) paint(++cut);
}

/**
 * Big screens, as Segment 5: its screens are drawn for 1280 × 720 and grow
 * with the window, by the smaller of width / 1280 and height / 720 (none below
 * 1.08, at most 1.6). Sets --uz on <html> (1 on smaller windows) and the class
 * lk-uz while it is above 1; the CSS zooms the header, the question bar and
 * the cards by it.
 */
export function screenZoom() {
  const z = Math.min(innerWidth / 1280, innerHeight / 720);
  return z < 1.08 ? 1 : Math.min(1.6, Math.round(z * 100) / 100);
}
let followingZoom = false;
export function followScreenZoom() {
  const set = () => {
    const z = screenZoom();
    document.documentElement.style.setProperty('--uz', String(z));
    document.documentElement.classList.toggle('lk-uz', z > 1);
  };
  set();
  if (!followingZoom) addEventListener('resize', set);
  followingZoom = true;
}

// Segment 5's look on big screens (the Communication design, 22 December 2026).
// The progress bar sits in the middle of the header but never runs into the
// title, the Learn / Practise label or the buttons (a long title such as
// Stage 2's would): it gets the room either side of the middle allows
// (--lk-dots-room). On the question and say-it screens the question bar is as
// wide as the picture under it (--lk-picw), which is the biggest 16:9 box that
// fits, so it can be narrower than the content. The narrator's layer starts
// at the header's foot (--lk-bar-foot), so nothing of the scene shows above it.
function followHeaderAndPicture(app, panel, body) {
  if (typeof ResizeObserver === 'undefined') return;
  const bar = app.querySelector('.lk-bar');
  const tools = app.querySelector('.lk-tools');
  const left = ['.lk-back', '.lk-icon', '.lk-title', '.lk-mode'].map((s) => app.querySelector(s)).filter(Boolean);
  const shown = (n) => n.getClientRects().length > 0;
  let raf = 0;
  const fit = () => {
    raf = 0;
    const b = bar.getBoundingClientRect();
    if (b.width) {
      const cd = parseFloat(getComputedStyle(panel).getPropertyValue('--cd')) || 1;
      let l = b.left;
      let r = b.right;
      for (const n of left) if (shown(n)) l = Math.max(l, n.getBoundingClientRect().right);
      for (const n of tools.children) if (shown(n)) r = Math.min(r, n.getBoundingClientRect().left);
      const mid = b.left + b.width / 2;
      const room = Math.floor(2 * (Math.min(mid - l, r - mid) - 24 * cd));
      bar.style.setProperty('--lk-dots-room', (room < 48 ? 0 : room) + 'px');
      // the narrator's layer (.lk-open, in the panel) starts at the header's foot
      panel.style.setProperty('--lk-bar-foot', Math.ceil(b.bottom - panel.getBoundingClientRect().top) + 'px');
    }
    const pic = body.querySelector(':scope > :is([data-layout="question"], [data-layout="speak"]) > .lk-pic');
    const w = pic && shown(pic) ? parseFloat(getComputedStyle(pic).width) : 0;
    if (w) panel.style.setProperty('--lk-picw', w + 'px');
    else panel.style.removeProperty('--lk-picw');
  };
  const queue = () => {
    if (!raf) raf = requestAnimationFrame(fit);
  };
  const ro = new ResizeObserver(queue);
  for (const n of [bar, tools, body, ...left]) ro.observe(n);
  const watchPics = () => {
    body.querySelectorAll('.lk-pic').forEach((p) => ro.observe(p));
    queue();
  };
  new MutationObserver(watchPics).observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-layout', 'hidden'] });
  watchPics();
}

// Swiftee's pictures for the pop-up card (Figma "Pop-up card", 22 December 2026)
export const POP_POSES = ['paused', 'time-up', 'proud', 'excited'];
export function popPose(pose) {
  return new URL(`./swiftee/popup-${POP_POSES.includes(pose) ? pose : 'proud'}.webp`, import.meta.url).href;
}

export function createLesson(app, opts = {}) {
  const {
    title = '',
    backUrl = './path.html',
    backLabel = 'Back to the learning path',
    steps = 0,
    timeLimit = 0,
    autoPause = true,
  } = opts;
  const cb = (name, ...a) => (typeof opts[name] === 'function' ? opts[name](...a) : undefined);
  // look 'seg5': Segment 5's screens (segment-5-reading.vercel.app) on top of the
  // formats layout: the question bar under the header, Segment 5's margins (the content 1020 wide at 1280, growing with big windows),
  // feedback as a sheet across the bottom with Swiftee, the sound button and the
  // previous / next part buttons in the bottom corners, and a full-screen button.
  const seg5 = opts.look === 'seg5';
  const formats = opts.format === 'formats' || seg5;
  const ring = formats ? RING.formats : RING.usual;
  const ARC = Math.PI * ring.r; // length of the half ring
  // onBack: the header's Back goes to the stage's previous screen. It returns
  // true when it has done so; otherwise (the first screen) Back leaves the stage.
  const stepsBack = typeof opts.onBack === 'function';

  app.classList.add('lk');
  app.classList.toggle('lk--formats', formats);
  app.classList.toggle('lk--seg5', seg5);
  if (seg5) followScreenZoom();
  // instructionBar false: the stage shows the words in its own bar ([data-lk-instr])
  const ownBar = opts.instructionBar === false;
  app.classList.toggle('lk--ownbar', ownBar);
  const stepsNext = typeof opts.onNext === 'function';
  app.innerHTML = `
    <div class="lk-panel">
      <header class="lk-bar">
        <a class="lk-iconbtn lk-back" href="${esc(backUrl)}" aria-label="${esc(stepsBack ? 'Back' : backLabel)}">${LK_ICON.back}</a>
        <ol class="lk-dots" aria-hidden="true"></ol>
        ${opts.icon ? `<img class="lk-icon" src="${esc(opts.icon)}" alt="" draggable="false">` : ''}
        <h1 class="lk-title">${esc(title)}</h1>
        <p class="lk-mode" role="status" hidden><span class="lk-mode__icon" aria-hidden="true"></span><span class="lk-mode__text"><b class="lk-mode__word"></b><span class="lk-mode__more"></span></span></p>
        <div class="lk-tools">
          <button class="lk-hint" type="button" aria-label="Hint" hidden><span class="lk-hint__art">${seg5 ? '' : LK_ICON.bulb}</span><span>Hint</span></button>
          <button class="lk-iconbtn lk-pause" type="button" aria-label="Pause" title="Pause">${LK_ICON.pause}</button>
          <button class="lk-iconbtn lk-listen" type="button" aria-label="Listen again" title="Listen again" disabled>${LK_ICON.listen}</button>
          ${seg5 ? `<button class="lk-iconbtn lk-fs" type="button" aria-label="Full screen" aria-pressed="false">${LK_ICON.fsIn}${LK_ICON.fsOut}</button>` : ''}
          <div class="lk-timer" role="timer" aria-label="Time left" hidden>
            <svg viewBox="${ring.box}" aria-hidden="true"><path class="lk-timer__track" d="${ring.d}"/><path class="lk-timer__fill" d="${ring.d}" stroke-dasharray="${ARC.toFixed(2)}" stroke-dashoffset="${ARC.toFixed(2)}"/></svg>
            <span class="lk-timer__text"></span>
          </div>
        </div>
      </header>
      <div class="lk-instr" hidden><p class="lk-instr__text"></p></div>
      <div class="lk-body"></div>
      <div class="lk-fb" role="status" aria-live="polite"><span class="lk-fb__icon"></span><p class="lk-fb__text"></p>${seg5 ? '<span class="lk-fb__sw" aria-hidden="true"></span>' : ''}</div>
      <div class="lk-modal" hidden></div>
    </div>`;
  const $ = (s) => app.querySelector(s);
  const el = {
    panel: $('.lk-panel'),
    back: $('.lk-back'),
    dots: $('.lk-dots'),
    title: $('.lk-title'),
    mode: $('.lk-mode'),
    hint: $('.lk-hint'),
    pause: $('.lk-pause'),
    listen: $('.lk-listen'),
    timer: $('.lk-timer'),
    timerFill: $('.lk-timer__fill'),
    timerText: $('.lk-timer__text'),
    instr: $('.lk-instr'),
    body: $('.lk-body'),
    fb: $('.lk-fb'),
    modal: $('.lk-modal'),
  };
  // formats: the feedback is a toast over the header, so it sits on the frame, not in the panel
  // (seg5: a sheet across the bottom of the frame)
  if (formats) app.append(el.fb);
  // seg5: sound on / off (bottom left); the previous and next part (bottom right)
  if (seg5) {
    followHeaderAndPicture(app, el.panel, el.body);
    app.insertAdjacentHTML('beforeend', `
      <button class="lk-fab lk-mute" type="button" aria-pressed="false">${LK_ICON.soundOn}${LK_ICON.soundOff}</button>
      ${stepsBack || stepsNext ? `<div class="lk-partnav"><button class="lk-fab lk-prev" type="button" aria-label="Previous part">${LK_ICON.back}</button><button class="lk-fab lk-next" type="button" aria-label="Next part">${LK_ICON.next}</button></div>` : ''}`);
    el.mute = app.querySelector('.lk-mute');
    el.prev = app.querySelector('.lk-prev');
    el.next = app.querySelector('.lk-next');
    el.fs = app.querySelector('.lk-fs');
    el.sw = el.fb.querySelector('.lk-fb__sw');
    const paintMute = () => {
      el.mute.setAttribute('aria-pressed', String(mutedNow));
      el.mute.setAttribute('aria-label', mutedNow ? 'Sound off · tap to turn it on' : 'Sound on · tap to turn it off');
      el.mute.title = el.mute.getAttribute('aria-label');
    };
    paintMute();
    el.mute.addEventListener('click', () => {
      setMuted(!mutedNow);
      paintMute();
    });
    el.prev?.addEventListener('click', () => cb('onBack'));
    el.next?.addEventListener('click', () => cb('onNext'));
    el.fs?.addEventListener('click', () => {
      const d = document;
      if (d.fullscreenElement) d.exitFullscreen?.();
      else d.documentElement.requestFullscreen?.().catch(() => {});
    });
    document.addEventListener('fullscreenchange', () => el.fs?.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement))));
  }
  // Back: the previous screen of the stage when there is one (onBack), else the learning path
  el.back.addEventListener('click', (e) => {
    if (!stepsBack || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (opts.onBack() === true) e.preventDefault();
  });

  // ---------- progress dots ----------
  let stepCount = steps;
  let stepAt = -1;
  let stepDone = 0;
  function paintDots() {
    el.dots.innerHTML = Array.from({ length: stepCount }, (_, i) => `<li class="${i === stepAt ? 'is-current' : i < stepDone ? 'is-done' : ''}"></li>`).join('');
  }

  // ---------- timer ----------
  let limit = timeLimit;
  let left = timeLimit;
  let running = false;
  let last = 0;
  let raf = 0;
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function paintTimer() {
    const used = limit ? 1 - left / limit : 0;
    el.timerFill.setAttribute('stroke-dashoffset', (ARC * (1 - used)).toFixed(2));
    el.timerFill.style.opacity = used > 0.02 ? '1' : '0'; // no lone round dot at the very start
    el.timerText.textContent = fmt(Math.ceil(left));
    el.timer.classList.toggle('is-low', left <= 30);
    el.timer.classList.toggle('is-out', limit > 0 && left <= 0);
    el.timer.setAttribute('aria-label', `Time left: ${fmt(Math.ceil(left))}`);
  }
  function tick(now) {
    if (!running) return;
    left = Math.max(0, left - (now - last) / 1000);
    last = now;
    paintTimer();
    if (left <= 0) {
      running = false;
      timeUp();
      return;
    }
    raf = requestAnimationFrame(tick);
  }
  const timer = {
    start() {
      if (!limit || running) return;
      el.timer.hidden = false;
      running = true;
      if (!paused) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
      paintTimer();
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    /** seconds: the stage's full time. leftNow: time still left (a stage carried on after a reload). */
    reset(seconds = limit, leftNow = seconds) {
      timer.stop();
      limit = seconds;
      left = Math.max(0, Math.min(seconds, leftNow));
      el.timer.hidden = !limit;
      paintTimer();
    },
    get running() {
      return running;
    },
    get left() {
      return left;
    },
  };

  // ---------- waits that stop while the lesson is paused ----------
  const waits = new Set();
  function after(ms, fn) {
    const w = { left: ms, fn, id: 0, since: 0 };
    const arm = () => {
      w.since = performance.now();
      w.id = setTimeout(() => {
        waits.delete(w);
        w.fn();
      }, w.left);
    };
    w.hold = () => {
      clearTimeout(w.id);
      w.left = Math.max(0, w.left - (performance.now() - w.since));
    };
    w.go = arm;
    waits.add(w);
    if (!paused) arm();
    return () => {
      clearTimeout(w.id);
      waits.delete(w);
    };
  }
  const wait = (ms) => new Promise((resolve) => after(ms, resolve));
  function cancelWaits() {
    waits.forEach((w) => clearTimeout(w.id));
    waits.clear();
  }

  // ---------- pop-ups ----------
  let lastFocus = null;
  // The pop-up card (Figma "Pop-up card"): Swiftee's pose, the title, a line, the buttons.
  // pose: 'paused', 'time-up', 'proud' (a stage done) or 'excited' (the segment done).
  function modal({ pose, icon = 'pause', title: t, text = '', actions = [] }) {
    lastFocus = document.activeElement;
    const p = pose || (icon === 'clock' ? 'time-up' : 'paused');
    el.modal.hidden = false;
    el.modal.innerHTML = `<div class="lk-modal__card lk-pop" role="dialog" aria-modal="true" aria-labelledby="lk-modal-title">
        <img class="lk-pop__sw" src="${popPose(p)}" alt="" width="200" height="200">
        <h2 class="lk-modal__title lk-pop__title" id="lk-modal-title">${esc(t)}</h2>
        ${text ? `<p class="lk-modal__text lk-pop__text">${esc(text)}</p>` : ''}
        <div class="lk-pop__actions">${actions.map((a, i) => (a.href ? `<a class="lk-btn${a.primary ? '' : ' lk-btn--ghost'}" href="${esc(a.href)}">${esc(a.label)}</a>` : `<button class="lk-btn${a.primary ? '' : ' lk-btn--ghost'}" type="button" data-i="${i}">${esc(a.label)}</button>`)).join('')}</div>
      </div>`;
    el.modal.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => actions[Number(b.dataset.i)].onClick?.()));
    el.modal.querySelector('.lk-btn')?.focus({ preventScroll: true });
  }
  function closeModal() {
    el.modal.hidden = true;
    el.modal.innerHTML = '';
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }

  // ---------- pause ----------
  let paused = false;
  let timesUp = false; // the "Time is up" pop-up is open: the stage stands still too
  function pause() {
    if (paused) return;
    paused = true;
    el.pause.setAttribute('aria-pressed', 'true');
    el.timer.classList.add('is-paused');
    cancelAnimationFrame(raf);
    waits.forEach((w) => w.hold());
    cb('onPause');
    const actions = [{ label: 'Resume', primary: true, onClick: resume }];
    if (opts.onRestart) actions.push({ label: 'Start again', onClick: () => restart(opts.onRestart) });
    actions.push({ label: backLabel, href: backUrl });
    modal({ pose: 'paused', title: 'Paused', text: 'Take a break. Your place is kept.', actions });
  }
  function resume() {
    if (!paused) return;
    paused = false;
    el.pause.setAttribute('aria-pressed', 'false');
    el.timer.classList.remove('is-paused');
    closeModal();
    waits.forEach((w) => w.go());
    if (running) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
    cb('onResume');
  }
  function restart(fn) {
    paused = false;
    timesUp = false;
    el.pause.setAttribute('aria-pressed', 'false');
    el.timer.classList.remove('is-paused');
    closeModal();
    cancelWaits();
    clearFeedback();
    showHint(false);
    timer.reset();
    fn();
  }
  function timeUp() {
    timesUp = true;
    cancelWaits();
    cb('onPause');
    modal({
      pose: 'time-up',
      title: 'Time is up',
      text: 'Let’s try this one again.',
      actions: [{ label: 'Start again', primary: true, onClick: () => restart(() => cb('onTimeUp')) }],
    });
  }
  el.pause.addEventListener('click', () => (paused ? resume() : pause()));
  el.modal.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && paused) {
      e.preventDefault();
      resume();
    }
    if (e.key === 'Tab') {
      // keep the keyboard inside the pop-up
      const all = [...el.modal.querySelectorAll('.lk-btn')];
      const i = all.indexOf(document.activeElement);
      const next = all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length];
      if (next) {
        next.focus();
        e.preventDefault();
      }
    }
  });
  const onHidden = () => {
    if (document.hidden && autoPause && el.modal.hidden) pause();
  };
  document.addEventListener('visibilitychange', onHidden);

  // ---------- hint, listen ----------
  function showHint(on) {
    const was = el.hint.hidden;
    el.hint.hidden = !on;
    if (seg5 && on && was) import('./swiftee.js').then(({ swiftee }) => swiftee(el.hint.querySelector('.lk-hint__art'), 'thinking')).catch(() => {});
    placeToast(); // the Hint button changes the room the toast has
  }
  el.hint.addEventListener('click', () => cb('onHint'));
  el.listen.disabled = !opts.onListen;
  el.listen.addEventListener('click', () => cb('onListen'));

  // ---------- instruction, feedback ----------
  let instrText = '';
  let instrSay = null;
  /**
   * The instruction. seg5: the question bar under the header; say: { times, now }
   * marks each word as it is read out (now() -1 when not reading).
   */
  function instruction(text, say = null) {
    const changed = (text || '') !== instrText;
    instrText = text || '';
    if (seg5 && !ownBar) {
      app.querySelectorAll('[data-lk-instr]').forEach((n) => {
        n.textContent = instrText;
        n.hidden = true; // the bar carries the words
      });
      if (!changed && !say) return;
      instrSay?.stop();
      instrSay = null;
      const p = el.instr.querySelector('p');
      if (!instrText) {
        el.instr.hidden = true;
        p.textContent = '';
        return;
      }
      if (say) {
        instrSay = speakWords(p, instrText, { times: say.times, now: () => {
          const t = say.now();
          el.instr.classList.toggle('is-read', t >= 0);
          return t;
        }, duration: say.duration });
      } else {
        el.instr.classList.remove('is-read');
        p.textContent = instrText;
      }
      if (el.instr.hidden || changed) {
        el.instr.hidden = false;
        el.instr.classList.remove('is-in');
        void el.instr.offsetWidth;
        el.instr.classList.add('is-in');
      }
      return;
    }
    if (formats) {
      // no strip: the stage's own question card (or board line) carries the words
      el.instr.hidden = true;
      app.querySelectorAll('[data-lk-instr]').forEach((n) => {
        n.textContent = instrText;
        n.hidden = !instrText;
      });
      return;
    }
    el.instr.hidden = !text;
    el.instr.querySelector('p').textContent = instrText;
  }
  const TITLES = { good: 'That’s it!', fix: 'Not quite', shown: 'Here it is' };
  let fbSay = null;
  /**
   * kind: 'good' | 'fix' | 'shown' | 'info'. title defaults to the guide's words.
   * say (seg5): { times, now, duration } marks each word as the narrator says it.
   */
  // The feedback panel's height, for a layout that keeps clear of it (the answer
  // card over the picture on the question screens moves up when the panel is tall).
  if (seg5 && typeof ResizeObserver === 'function') {
    new ResizeObserver(() => app.style.setProperty('--lk-fb-h', `${el.fb.offsetHeight}px`)).observe(el.fb);
  }
  // The feedback panel is as wide as its words. When a long line turns onto a
  // second one (the panel stops at 640 px), the words are balanced over the two
  // lines and are then narrower than the panel: the words' box takes their own
  // width, so the panel closes round them (22 December 2026).
  function fitFeedback() {
    if (!seg5) return;
    const t = el.fb.querySelector('.lk-fb__text');
    t.style.maxWidth = '';
    if (!el.fb.dataset.kind || !t.firstChild) return;
    const box = t.getBoundingClientRect();
    const own = parseFloat(getComputedStyle(t).width);
    if (!box.width || !own) return;
    const range = document.createRange();
    range.selectNodeContents(t);
    const parts = [...range.getClientRects()].filter((r) => r.width > 0);
    if (!parts.length) return;
    const used = Math.max(...parts.map((r) => r.right)) - Math.min(...parts.map((r) => r.left));
    const px = (used * own) / box.width; // in the panel's own px (a zoom on the frame)
    if (px < own - 2) t.style.maxWidth = `${Math.ceil(px) + 1}px`;
  }
  const refitFeedback = () => requestAnimationFrame(fitFeedback);
  if (seg5) window.addEventListener('resize', refitFeedback);
  function feedback(kind, text, title, say = null) {
    if (!kind) return clearFeedback();
    const k = kind === 'shown' ? 'fix' : kind;
    if (seg5) {
      const again = el.fb.dataset.kind === k && el.fb.dataset.tone === kind;
      el.fb.dataset.kind = k;
      el.fb.dataset.tone = kind;
      // right, not quite, here it is: Swiftee reading on the panel's left edge (the
      // Communication design's feedback panel, 22 December 2026); info (Hint): a bulb
      el.fb.querySelector('.lk-fb__icon').innerHTML = kind === 'info' ? `<i class="lk-badge">${LK_ICON.bulb}</i>` : '';
      const mascot = k === 'fix' || k === 'good';
      el.fb.classList.toggle('has-sw', mascot);
      if (mascot) import('./swiftee.js').then(({ swiftee }) => el.fb.classList.contains('has-sw') && swiftee(el.sw, 'reading')).catch(() => {});
      const head = title ?? TITLES[kind] ?? '';
      const t = el.fb.querySelector('.lk-fb__text');
      fbSay?.stop();
      t.innerHTML = `${head ? `<b>${esc(head)}</b>` : ''}<span class="lk-fb__words"></span>`;
      const words = t.querySelector('.lk-fb__words');
      if (say) fbSay = speakWords(words, text || '', say);
      else {
        fbSay = null;
        words.textContent = text || '';
      }
      app.classList.add('lk--toast'); // the corner buttons move up over the sheet
      fitFeedback();
      if (!again) {
        el.fb.classList.remove('is-up');
        void el.fb.offsetWidth;
        el.fb.classList.add('is-up');
      }
      return;
    }
    el.fb.dataset.kind = k;
    el.fb.dataset.tone = kind; // 'shown' keeps its own colour in the formats toast
    const icon = formats
      ? { good: LK_ICON.tick, fix: LK_ICON.bulb, shown: LK_ICON.bulb }[kind] || LK_ICON.speaker
      : k === 'good' ? LK_ICON.tick : k === 'fix' ? LK_ICON.bulb : LK_ICON.info;
    el.fb.querySelector('.lk-fb__icon').innerHTML = icon;
    const head = title ?? TITLES[kind] ?? '';
    el.fb.querySelector('.lk-fb__text').innerHTML = `${head ? `<b>${esc(head)}</b>` : ''}${esc(text || '')}`;
    if (formats) {
      app.classList.add('lk--toast'); // the header's dots, icon and title step back
      placeToast();
    }
  }
  function clearFeedback() {
    fbSay?.stop();
    fbSay = null;
    el.fb.classList.remove('is-up', 'has-sw');
    delete el.fb.dataset.kind;
    delete el.fb.dataset.tone;
    el.fb.querySelector('.lk-fb__icon').innerHTML = '';
    el.fb.querySelector('.lk-fb__text').innerHTML = '';
    el.fb.querySelector('.lk-fb__text').style.maxWidth = '';
    app.classList.remove('lk--toast');
  }
  // The toast is centred on the screen and as wide as the gap between the
  // progress dots and the first button on the right allows (14 px clear on each
  // side), between 280 and 760 px.
  function placeToast() {
    if (!formats || seg5 || !el.fb.dataset.kind) return;
    const box = app.getBoundingClientRect();
    const cx = box.left + box.width / 2;
    const leftOf = [el.dots, el.back].find((n) => n.offsetParent && n.getBoundingClientRect().width > 0);
    const rightOf = [el.hint, el.pause].find((n) => !n.hidden && n.offsetParent);
    const left = (leftOf ? leftOf.getBoundingClientRect().right : box.left) + 14;
    const right = (rightOf ? rightOf.getBoundingClientRect().left : box.right) - 14;
    const w = Math.max(280, Math.min(760, Math.floor(2 * Math.min(cx - left, right - cx))));
    el.fb.style.width = `${Math.min(w, box.width - 16)}px`;
  }
  const onResize = () => placeToast();
  if (formats) window.addEventListener('resize', onResize);

  // ---------- sound made here (no files): the opening's zoom ----------
  let actx = null;
  /** Call in a tap: lets the kit's own sounds play. */
  function soundOn() {
    if (opts.sound === false) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      actx.resume?.();
    } catch {
      actx = null;
    }
  }
  /** The "zoom": a short rising rush of air as the picture grows. */
  function zoomSound() {
    if (!actx || actx.state !== 'running') return;
    try {
      const t = actx.currentTime;
      const dur = 0.75;
      const buf = actx.createBuffer(1, Math.ceil(actx.sampleRate * dur), actx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = actx.createBufferSource();
      src.buffer = buf;
      const band = actx.createBiquadFilter();
      band.type = 'bandpass';
      band.Q.value = 0.8;
      band.frequency.setValueAtTime(220, t);
      band.frequency.exponentialRampToValueAtTime(2400, t + dur * 0.85);
      const gain = actx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.28);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(band).connect(gain).connect(actx.destination);
      src.start(t);
      src.stop(t + dur);
    } catch {
      /* no sound: the zoom still happens */
    }
  }

  // ---------- opening scene (the start of every stage) ----------
  // The narrator stands big on the left, on the bottom edge of the screen; the
  // stage's picture sits on the right in a white frame, with her words under it
  // (the word being said lightly marked). When she has finished, zoom(target):
  // she slides away, the words fade and the picture grows into the stage's own
  // picture (`target`), then the scene goes and the stage is underneath.
  // A stage opened at a later part (a jump) calls close() instead.
  // reveal: the words are not all shown at once: each appears as she says it
  // (words(text, times) with the second each word starts, then followTime()).
  let openNow = null;
  // sentence (seg5's default): one sentence at a time, the one being said
  // (Segment 5's openings); the word being said is marked.
  // hold (Segment 5's look): only the narrator while she speaks, in the middle,
  // her words in a caption at the foot and the dialogue box beside her (review,
  // round 3: "only the narrator, in the centre of the screen"); when she has
  // finished she goes and the picture comes in, small, in the middle
  // (showPicture(), or zoom() does it first), then grows into the stage.
  function opening({ picture = '', narrator = null, text = '', start = '', onStart, ratio = 16 / 9, label = '', reveal: revealOpt = false, times = null, sentence = seg5, hold = false } = {}) {
    const reveal = revealOpt && !sentence;
    openNow?.close();
    const box = document.createElement('div');
    box.className = `lk-open${hold ? ' is-held' : ''}`;
    box.innerHTML = `
      <div class="lk-open__guide" aria-hidden="true"></div>
      <div class="lk-open__main">
        <figure class="lk-open__pic"><img alt="${esc(label)}" draggable="false"><div class="lk-open__bubble" hidden><p></p></div></figure>
        <p class="lk-open__words${reveal ? ' is-reveal' : ''}${sentence ? ' is-sentence' : ''}"></p>
        ${start ? `<button type="button" class="lk-start"><span class="lk-start__disc">${LK_ICON.play}</span><span>${esc(start)}</span></button>` : ''}
      </div>`;
    el.panel.append(box);
    const guide = box.querySelector('.lk-open__guide');
    const main = box.querySelector('.lk-open__main');
    const pic = box.querySelector('.lk-open__pic');
    const img = pic.querySelector('img');
    const bubbleEl = pic.querySelector('.lk-open__bubble');
    const wordsEl = box.querySelector('.lk-open__words');
    const btn = box.querySelector('.lk-start');
    let home = null; // where the narrator came from, to put her back
    let acts = null; // { node, parent, next }: the page's buttons under her words (actions())
    let spans = [];
    let total = 0;
    let raf = 0;
    let closed = false;
    let tallest = 0; // the words' tallest height so far: a shorter line does not make the picture jump
    let held = hold; // hold: the picture waits until she has finished (showPicture)
    let wordsGone = false; // her words have faded (showPicture); new words bring them back
    let guideGone = false; // she has gone (showPicture)

    const setPicture = (src, r = ratio) => {
      if (src) img.src = src;
      main.style.setProperty('--lk-open-r', String(r));
    };
    setPicture(picture, ratio);
    // formats: the picture runs the full width at the top and she stands on it
    // formats: she stands on the picture; seg5: big on the left of the frame, beside it
    // (and the dialogue box goes under her words, clear of the picture's people)
    if (formats && !seg5) pic.append(guide);
    if (seg5 && hold) box.append(bubbleEl); // beside her head
    else if (seg5) wordsEl.after(bubbleEl);
    app.classList.add('lk--opening');
    if (narrator) {
      home = { parent: narrator.parentNode, next: narrator.nextSibling };
      guide.append(narrator);
    } else box.classList.add('is-solo');

    // The picture takes the height the words and Start leave over.
    function fitPic() {
      if (closed) return;
      const gap = parseFloat(getComputedStyle(main).rowGap) || 0;
      const pad = parseFloat(getComputedStyle(main).paddingTop) + parseFloat(getComputedStyle(main).paddingBottom);
      const rest = pad + (wordsEl.offsetHeight ? wordsEl.offsetHeight + gap : 0) + (btn ? btn.offsetHeight + gap : 0);
      main.style.setProperty('--lk-open-rest', `${Math.ceil(rest)}px`);
    }
    const sizer = window.ResizeObserver ? new ResizeObserver(fitPic) : null;
    sizer?.observe(main);

    /** The words under the picture. times: the second each word starts (reveal). */
    function words(t, wordTimes = null) {
      if (wordsGone) {
        wordsEl.getAnimations?.().forEach((a) => a.cancel());
        wordsGone = false;
      }
      const line = document.createElement('span');
      line.className = 'lk-open__line';
      if (t) wordsEl.replaceChildren(line);
      else wordsEl.replaceChildren();
      wordsEl.classList.toggle('is-long', String(t || '').length > 150);
      spans = [];
      sentenceNo = 0;
      let at = 0;
      for (const part of String(t || '').split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          line.append(part);
          at += part.length;
          continue;
        }
        const s = document.createElement('span');
        s.className = 'lk-w';
        s.textContent = part;
        s.dataset.to = String(at + part.length);
        s.dataset.s = String(sentenceNo);
        if (/[.!?…:]["”’)]*$/.test(part)) sentenceNo += 1;
        if (wordTimes && Number.isFinite(wordTimes[spans.length])) s.dataset.at = String(wordTimes[spans.length]);
        at += part.length;
        line.append(s);
        spans.push(s);
      }
      total = at;
      said = -1;
      shownTo = -1;
      curSentence = -1;
      if (sentence && spans.length) {
        curSentence = 0;
        spans.forEach((w) => w.classList.toggle('is-off', w.dataset.s !== '0'));
      }
      if (reveal && t) {
        wordsEl.style.minHeight = '';
        tallest = Math.max(tallest, wordsEl.offsetHeight);
        wordsEl.style.minHeight = `${tallest}px`;
      }
      fitPic();
    }
    let said = -1;
    let shownTo = -1; // reveal: the words up to this one are on screen
    let sentenceNo = 0; // sentence: the sentence each word belongs to
    let curSentence = -1;
    words(text, times);

    function mark(i) {
      if (sentence && i >= 0 && spans[i] && spans[i].dataset.s !== String(curSentence)) {
        curSentence = Number(spans[i].dataset.s);
        spans.forEach((w) => w.classList.toggle('is-off', w.dataset.s !== String(curSentence)));
        fitPic();
      }
      if (i === said) return;
      spans[said]?.classList.remove('is-said');
      said = i;
      spans[i]?.classList.add('is-said');
    }
    function showTo(i) {
      if (!reveal || i <= shownTo) return;
      for (let k = shownTo + 1; k <= Math.min(i, spans.length - 1); k += 1) spans[k].classList.add('is-shown');
      shownTo = i;
    }
    /** Every word on screen at once (no sound, or the line is over). */
    function showAll() {
      showTo(spans.length - 1);
      mark(-1);
    }
    /** progress(): how far through her line she is (0 to 1), or -1 for not speaking. */
    function follow(progress) {
      cancelAnimationFrame(raf);
      if (!progress) {
        mark(-1);
        return;
      }
      const step = () => {
        if (closed) return;
        const p = progress();
        if (p >= 1) showAll();
        else if (p < 0 || !total) mark(-1);
        else {
          const ch = p * total;
          const i = spans.findIndex((s) => Number(s.dataset.to) > ch);
          showTo(i);
          mark(i);
        }
        raf = requestAnimationFrame(step);
      };
      step();
    }
    /**
     * now(): the second she has reached in her line, or -1 when she is not
     * speaking. Words with times (words(text, times)) appear as she says them;
     * without times, by how far through the line she is (duration(): its length).
     */
    function followTime(now, duration = null) {
      cancelAnimationFrame(raf);
      const step = () => {
        if (closed) return;
        const t = now();
        if (t < 0 || !spans.length) mark(-1);
        else if (spans[0].dataset.at) {
          let i = -1;
          while (i + 1 < spans.length && Number(spans[i + 1].dataset.at) <= t + 0.04) i += 1;
          showTo(i);
          mark(i);
        } else {
          // no times for these words: by how far through the line she is
          const d = duration?.();
          const i = d ? spans.findIndex((s) => Number(s.dataset.to) > (t / d) * total) : -1;
          if (d && t >= d) showAll();
          else {
            showTo(i);
            mark(i);
          }
        }
        raf = requestAnimationFrame(step);
      };
      step();
    }
    /**
     * A dialogue box over the picture, beside her (null: none). Given a list,
     * one line each; only the first `shown` lines (all if not given), so the box
     * grows a line at a time as she says them.
     */
    function bubble(t, shown) {
      const lines = Array.isArray(t) ? t : t ? [t] : [];
      if (!lines.length) {
        bubbleEl.replaceChildren(document.createElement('p'));
        bubbleEl.hidden = true;
        bubbleEl.classList.remove('is-list');
        return;
      }
      const ps = bubbleEl.querySelectorAll('p');
      const same = ps.length === lines.length && lines.every((l, i) => ps[i].textContent === l);
      if (!same) {
        bubbleEl.replaceChildren(...lines.map((l) => Object.assign(document.createElement('p'), { textContent: l })));
      }
      bubbleEl.classList.toggle('is-list', lines.length > 1);
      const n = shown ?? lines.length;
      // a look that brings each line in itself (Segment 5's sticky notes: a CSS
      // animation on the line) is left to do so
      const own = (p) => (getComputedStyle(p).animationName || 'none') !== 'none';
      let ownIn = false;
      bubbleEl.querySelectorAll('p').forEach((p, i) => {
        const was = !p.classList.contains('is-later');
        p.classList.toggle('is-later', i >= n);
        if (i < n && own(p)) ownIn = true;
        else if (i < n && !was && !bubbleEl.hidden && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
          p.animate?.([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
        }
      });
      if (bubbleEl.hidden) {
        bubbleEl.hidden = false;
        if (!ownIn && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
          bubbleEl.animate?.([{ opacity: 0, transform: 'scale(0.85)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.3,1.4,.5,1)' });
        }
      }
    }

    let started;
    const startedP = new Promise((resolve) => (started = resolve));
    if (btn) {
      btn.addEventListener('click', () => {
        btn.disabled = true;
        btn.classList.add('is-going');
        soundOn();
        onStart?.(); // in the tap itself, so the browser lets the sound play
        started();
      });
      requestAnimationFrame(() => btn.isConnected && btn.focus({ preventScroll: true }));
    } else started();

    /**
     * The page's own buttons (e.g. Continue) under her words, while she is on
     * screen; null puts them back where they came from. close() puts them back too.
     */
    function actions(node) {
      if (acts && acts.node !== node) {
        acts.node.classList.remove('lk-open__actions');
        if (acts.parent) acts.parent.insertBefore(acts.node, acts.next && acts.next.parentNode === acts.parent ? acts.next : null);
        acts = null;
      }
      if (!node || closed || acts) return;
      acts = { node, parent: node.parentNode, next: node.nextSibling };
      node.classList.add('lk-open__actions');
      main.append(node);
    }

    function close() {
      if (closed) return;
      actions(null);
      closed = true;
      cancelAnimationFrame(raf);
      sizer?.disconnect();
      // the narrator goes back where she was (unless the stage has already taken her elsewhere)
      if (narrator && box.contains(narrator)) {
        if (home?.parent) home.parent.insertBefore(narrator, home.next && home.next.parentNode === home.parent ? home.next : null);
        else narrator.remove();
      }
      box.remove();
      if (openNow === api) openNow = null;
      if (!openNow) app.classList.remove('lk--opening');
    }

    // hold: her words fade, and the picture comes into its place beside her
    async function showPicture() {
      if (closed || !held) return;
      held = false;
      const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const fading = [wordsEl, btn, bubbleEl].filter(Boolean).map((n) => n.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: still ? 0 : 260, fill: 'forwards' }));
      // she goes too: the picture comes in where she stood
      if (seg5) fading.push(guide.animate?.([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(4%) scale(0.96)' }], { duration: still ? 0 : 420, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }));
      wordsGone = true;
      guideGone = seg5;
      try {
        await Promise.all(fading.map((a) => a?.finished));
      } catch {
        /* cancelled by close() */
      }
      if (closed) return;
      box.classList.remove('is-held');
      box.classList.toggle('is-picture', seg5); // the picture alone, small, in the middle
      if (still || !pic.animate) return;
      try {
        await img.decode?.().catch(() => {});
        await pic.animate([{ opacity: 0, transform: 'scale(0.82)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,1.25,.4,1)' }).finished;
        await new Promise((r) => setTimeout(r, 700)); // a moment to see it before it grows
      } catch {
        /* cancelled by close() */
      }
    }

    /**
     * hold, Segment 5's look: she stays and moves from the middle to the left, and
     * the picture comes in on the right (where she tells the situation it shows;
     * the stage then gives her the words with words()). Her words and the box fade.
     */
    async function release() {
      if (closed || !held) return;
      held = false;
      const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const fading = [wordsEl, btn, bubbleEl].filter(Boolean).map((n) => n.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: still ? 0 : 240, fill: 'forwards' }));
      wordsGone = true;
      try {
        await Promise.all(fading.map((a) => a?.finished));
      } catch {
        /* cancelled by close() */
      }
      if (closed) return;
      bubbleEl.hidden = true;
      // where she stands now, then where she will stand: she moves across
      const her = guide.firstElementChild;
      const was = her?.getBoundingClientRect();
      box.classList.remove('is-held');
      if (still || !pic.animate || !her) return;
      const now = her.getBoundingClientRect();
      const g = guide.getBoundingClientRect();
      const dx = was.left + was.width / 2 - (now.left + now.width / 2);
      const k = now.height ? was.height / now.height : 1;
      try {
        await Promise.all([
          guide.animate([{ transform: `translateX(${dx}px) scale(${k})`, transformOrigin: `${now.left + now.width / 2 - g.left}px 100%` }, { transform: 'none', transformOrigin: `${now.left + now.width / 2 - g.left}px 100%` }], { duration: 560, easing: 'cubic-bezier(.65,0,.35,1)' }).finished,
          (async () => {
            await img.decode?.().catch(() => {});
            await pic.animate([{ opacity: 0, transform: 'scale(0.86)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 200, easing: 'cubic-bezier(.2,1.25,.4,1)', fill: 'backwards' }).finished;
          })(),
        ]);
      } catch {
        /* cancelled by close() */
      }
    }

    /**
     * She slides away, the words fade, the picture grows into `target`; then the scene goes.
     * (hold: the picture comes into its place first, see showPicture.)
     * onGrown: called once the picture covers the target, before the scene fades
     * (the stage may change what is underneath then).
     */
    // picture: what the picture becomes once she has gone, before it grows (the
    // stage's own scene, when she spoke in front of her own background).
    async function zoom(target, { onGrown, picture: next = '' } = {}) {
      if (closed) return;
      follow(null);
      const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!target || still || !pic.animate) {
        onGrown?.();
        close();
        return;
      }
      await showPicture();
      if (closed) return;
      const ease = 'cubic-bezier(.65,0,.35,1)';
      const leave = guideGone ? { finished: Promise.resolve() } : guide.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(-55%)', opacity: 0 }], { duration: 480, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
      if (!wordsGone) [wordsEl, btn, bubbleEl].filter(Boolean).forEach((n) => n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }));
      if (next) {
        // she goes, then her background fades into the stage's scene
        const over = document.createElement('img');
        over.className = 'lk-open__next';
        over.alt = '';
        over.src = next;
        pic.append(over);
        try {
          await Promise.all([leave.finished, over.decode?.().catch(() => {})]);
          if (closed) return;
          await over.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out', fill: 'forwards' }).finished;
        } catch {
          /* cancelled by close() */
        }
        if (closed) return;
      }
      zoomSound();
      const from = pic.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const end = getComputedStyle(target);
      const start = getComputedStyle(pic);
      Object.assign(pic.style, { position: 'fixed', margin: '0', left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`, zIndex: '95' });
      const grow = pic.animate(
        [
          { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`, padding: start.padding, borderRadius: start.borderRadius },
          { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px`, padding: end.padding, borderRadius: end.borderRadius },
        ],
        { duration: 760, delay: next ? 0 : 140, easing: ease, fill: 'forwards' },
      );
      try {
        await grow.finished;
        if (closed) return;
        onGrown?.();
        if (closed) return;
        await box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' }).finished;
      } catch {
        /* cancelled by close() */
      }
      close();
    }

    const api = { el: box, picture: pic, startButton: btn, started: startedP, words, follow, followTime, showAll, bubble, actions, showPicture, release, zoom, close, setPicture, get open() { return !closed; } };
    openNow = api;
    return api;
  }

  paintDots();
  timer.reset(timeLimit);

  return {
    opening,
    soundOn,
    zoomSound,
    /** The opening scene that is up now, if any. */
    get openingNow() {
      return openNow;
    },
    root: app,
    body: el.body,
    els: el,
    setTitle(t) {
      el.title.textContent = t;
    },
    /**
     * The header's label that says which kind of part this is, so the learner
     * always knows (asked on 21 December 2026): 'learn' while the narrator or the
     * story is told (listen and watch), 'practise' when it is the learner's turn,
     * null for none. It pops once when it changes.
     */
    setMode(mode) {
      const m = MODES[mode] ? mode : null;
      if ((el.mode.dataset.mode || null) === m) return;
      const was = el.mode.dataset.mode;
      el.mode.hidden = !m;
      app.classList.toggle('lk--mode', Boolean(m));
      if (!m) {
        delete el.mode.dataset.mode;
        return;
      }
      el.mode.dataset.mode = m;
      el.mode.querySelector('.lk-mode__icon').innerHTML = LK_ICON[m];
      el.mode.querySelector('.lk-mode__word').textContent = MODES[m].word;
      el.mode.querySelector('.lk-mode__more').textContent = MODES[m].more;
      if (was) {
        el.mode.classList.remove('is-new');
        void el.mode.offsetWidth; // restart the pop
        el.mode.classList.add('is-new');
      }
    },
    get mode() {
      return el.mode.dataset.mode || null;
    },
    setSteps(n) {
      stepCount = n;
      paintDots();
    },
    /** i: the current step (0-based, -1 for none). done: how many are finished (defaults to i). */
    setStep(i, done = Math.max(0, i)) {
      stepAt = i;
      stepDone = done;
      paintDots();
    },
    instruction,
    /** The instruction's words now ('' for none). */
    get instructionText() {
      return instrText;
    },
    /** True for the formats layout (LAYOUT-FORMATS). */
    formats,
    /** True for Segment 5's look. */
    seg5,
    /** seg5: which of the previous / next part buttons can be used now. */
    setNav({ prev = true, next = true } = {}) {
      if (el.prev) el.prev.disabled = !prev;
      if (el.next) el.next.disabled = !next;
    },
    /** Words in step with a voice, in any element (see speakWords). */
    speakWords,
    isMuted,
    feedback,
    clearFeedback,
    showHint,
    setListen(on) {
      el.listen.disabled = !on || !opts.onListen;
    },
    setListening(on) {
      el.listen.classList.toggle('is-on', !!on);
    },
    timer,
    after,
    wait,
    cancelWaits,
    readTime,
    modal,
    closeModal,
    pause,
    resume,
    /** True while the Pause or the "Time is up" pop-up is open. */
    isPaused: () => paused || timesUp,
    destroy() {
      openNow?.close();
      timer.stop();
      cancelWaits();
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('resize', refitFeedback);
    },
  };
}

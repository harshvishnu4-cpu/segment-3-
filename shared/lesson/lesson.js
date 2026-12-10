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
//   });
//
// Nothing here keeps progress or plays sound: the stage does that.

const svg = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const L = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
export const LK_ICON = {
  back: svg(`<path ${L} stroke-width="2.8" d="M14.5 5.5L8 12l6.5 6.5"/>`),
  pause: svg('<rect x="6.5" y="5" width="4" height="14" rx="1.4" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.4" fill="currentColor"/>'),
  play: svg('<path fill="currentColor" d="M8 5.2v13.6a1 1 0 0 0 1.5.9l11-6.8a1 1 0 0 0 0-1.8l-11-6.8A1 1 0 0 0 8 5.2z"/>'),
  speaker: svg(`<path fill="currentColor" d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z"/><path ${L} d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/>`),
  bulb: svg(`<path fill="currentColor" d="M12 2.6a6.9 6.9 0 0 0-4 12.5c.6.5 1 1.2 1 2v.5h6v-.5c0-.8.4-1.5 1-2a6.9 6.9 0 0 0-4-12.5z"/><path ${L} d="M9.5 20.4h5"/>`),
  tick: svg(`<path ${L} stroke-width="3" d="M5 12.5l4.5 4.5L19 7.5"/>`),
  clock: svg(`<circle cx="12" cy="13" r="8" ${L}/><path ${L} d="M12 9v4.5l3 2M9.5 2.8h5"/>`),
  info: svg(`<circle cx="12" cy="12" r="9" ${L}/><path ${L} stroke-width="2.8" d="M12 11v5.5"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor"/>`),
  retry: svg(`<path ${L} d="M19 12a7 7 0 1 1-2.6-5.4"/><path fill="currentColor" d="M20.5 3.2v6h-6z"/>`),
};

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ARC = Math.PI * 25; // length of the half ring

/** How long a feedback line stays before the screen moves on by itself (ms). */
export function readTime(text) {
  const n = String(text || '').length;
  return Math.min(9000, Math.max(2600, 1400 + n * 55));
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

  app.classList.add('lk');
  app.innerHTML = `
    <div class="lk-panel">
      <header class="lk-bar">
        <a class="lk-iconbtn lk-back" href="${esc(backUrl)}" aria-label="${esc(backLabel)}">${LK_ICON.back}</a>
        <ol class="lk-dots" aria-hidden="true"></ol>
        <h1 class="lk-title">${esc(title)}</h1>
        <div class="lk-tools">
          <button class="lk-hint" type="button" hidden>${LK_ICON.bulb}<span>Hint</span></button>
          <button class="lk-iconbtn lk-pause" type="button" aria-label="Pause">${LK_ICON.pause}</button>
          <button class="lk-iconbtn lk-listen" type="button" aria-label="Listen again" disabled>${LK_ICON.speaker}</button>
          <div class="lk-timer" role="timer" aria-label="Time left" hidden>
            <svg viewBox="0 0 56 30" aria-hidden="true"><path class="lk-timer__track" d="M3 28 A25 25 0 0 1 53 28"/><path class="lk-timer__fill" d="M3 28 A25 25 0 0 1 53 28" stroke-dasharray="${ARC.toFixed(2)}" stroke-dashoffset="${ARC.toFixed(2)}"/></svg>
            <span class="lk-timer__text"></span>
          </div>
        </div>
      </header>
      <div class="lk-instr" hidden><p></p></div>
      <div class="lk-body"></div>
      <div class="lk-fb" role="status" aria-live="polite"><span class="lk-fb__icon"></span><p class="lk-fb__text"></p></div>
      <div class="lk-modal" hidden></div>
    </div>`;
  const $ = (s) => app.querySelector(s);
  const el = {
    dots: $('.lk-dots'),
    title: $('.lk-title'),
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
  function modal({ icon = 'pause', title: t, text = '', actions = [] }) {
    lastFocus = document.activeElement;
    el.modal.hidden = false;
    el.modal.innerHTML = `<div class="lk-modal__card" role="dialog" aria-modal="true" aria-labelledby="lk-modal-title">
        <span class="lk-modal__icon${icon === 'clock' ? ' is-time' : ''}">${LK_ICON[icon] || ''}</span>
        <h2 class="lk-modal__title" id="lk-modal-title">${esc(t)}</h2>
        ${text ? `<p class="lk-modal__text">${esc(text)}</p>` : ''}
        ${actions.map((a, i) => (a.href ? `<a class="lk-btn${a.primary ? '' : ' lk-btn--ghost'}" href="${esc(a.href)}">${esc(a.label)}</a>` : `<button class="lk-btn${a.primary ? '' : ' lk-btn--ghost'}" type="button" data-i="${i}">${esc(a.label)}</button>`)).join('')}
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
    modal({ icon: 'pause', title: 'Paused', text: 'Take your time. The timer has stopped.', actions });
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
      icon: 'clock',
      title: 'Time is up',
      text: 'Let’s start this stage again from the beginning.',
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
    el.hint.hidden = !on;
  }
  el.hint.addEventListener('click', () => cb('onHint'));
  el.listen.disabled = !opts.onListen;
  el.listen.addEventListener('click', () => cb('onListen'));

  // ---------- instruction, feedback ----------
  function instruction(text) {
    el.instr.hidden = !text;
    el.instr.querySelector('p').textContent = text || '';
  }
  const TITLES = { good: 'That’s it!', fix: 'Not quite', shown: 'Here it is' };
  /** kind: 'good' | 'fix' | 'shown' | 'info'. title defaults to the guide's words. */
  function feedback(kind, text, title) {
    if (!kind) return clearFeedback();
    const k = kind === 'shown' ? 'fix' : kind;
    el.fb.dataset.kind = k;
    el.fb.querySelector('.lk-fb__icon').innerHTML = k === 'good' ? LK_ICON.tick : k === 'fix' ? LK_ICON.bulb : LK_ICON.info;
    const head = title ?? TITLES[kind] ?? '';
    el.fb.querySelector('.lk-fb__text').innerHTML = `${head ? `<b>${esc(head)}</b>` : ''}${esc(text || '')}`;
  }
  function clearFeedback() {
    delete el.fb.dataset.kind;
    el.fb.querySelector('.lk-fb__icon').innerHTML = '';
    el.fb.querySelector('.lk-fb__text').innerHTML = '';
  }

  paintDots();
  timer.reset(timeLimit);

  return {
    root: app,
    body: el.body,
    els: el,
    setTitle(t) {
      el.title.textContent = t;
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
      timer.stop();
      cancelWaits();
      document.removeEventListener('visibilitychange', onHidden);
    },
  };
}

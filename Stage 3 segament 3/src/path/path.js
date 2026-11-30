// Learning path (design.md 6.2 and 7.5): a dial of stages driven by one
// number `p`, the stop in focus (fractional while the dial turns).
import '@fontsource-variable/outfit';
import '@fontsource/roboto-mono/700.css';
import '../styles/design.css';
import '../styles/path.css';
import { gsap } from 'gsap';
import { confetti, liftCover, reducedMotion } from '../ui/motion.js';
import { STAGES, COVER_KEY, JUST_DONE_KEY, readProgress, clearStage } from './stages.js';

const RM = reducedMotion();
const $ = (id) => document.getElementById(id);
const dial = $('dial');
const nodes = $('nodes');
const details = $('details');
const arc = $('arc');

const progress = readProgress();
const stops = [...STAGES.map((s) => ({ ...s, done: progress[s.id] === 'done' })), { id: 'finish', finish: true, num: '★', name: 'Segment complete' }];
const firstOpen = stops.findIndex((s) => !s.done && !s.soon && !s.finish);
const status = (s, i) => (s.finish ? 'finish' : s.done ? 'done' : s.soon ? 'soon' : i === firstOpen ? 'next' : 'locked');

const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 12.400l3.600 3.600 7.400-7.800" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const play = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.200v13.600a1 1 0 0 0 1.500.900l11-6.800a1 1 0 0 0 0-1.800l-11-6.800A1 1 0 0 0 8 5.200z"/></svg>';
const grid = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z"/></svg>';

// ---- build the stops ----
const items = stops.map((s, i) => {
  const li = document.createElement('li');
  li.className = `stop is-${status(s, i)}`;
  li.innerHTML = `<span class="stop__dot">${status(s, i) === 'done' ? tick : ''}</span>
    <button type="button" class="stop__num" aria-label="${s.finish ? 'Finish' : `Stage ${s.stage}: ${s.name}`}">${s.num}</button>`;
  li.querySelector('.stop__num').addEventListener('click', () => turnTo(i));
  nodes.append(li);
  return li;
});

// ---- dial geometry ----
let step = 21;
let small = 0.34;
function layout() {
  const box = dial.getBoundingClientRect();
  const phone = box.width < 600;
  step = phone ? 25 : 21;
  small = phone ? 0.42 : 0.34;
  const R = Math.max(300, Math.min(560, box.height * 0.62));
  const cx = box.width * (phone ? 0.16 : 0.3) - R; // the arc's right edge sits at 30% of the width
  const cy = box.height * (phone ? 0.42 : 0.52);
  dial.style.setProperty('--R', `${R}px`);
  dial.style.setProperty('--cx', `${cx}px`);
  dial.style.setProperty('--cy', `${cy}px`);
  arc.setAttribute('cx', cx);
  arc.setAttribute('cy', cy);
  arc.setAttribute('r', R);
  draw();
}

const view = { p: 0 };
let focus = 0;
function draw() {
  const p = view.p;
  nodes.style.transform = `rotate(${-p * step}deg)`;
  items.forEach((li, i) => {
    const d = Math.abs(i - p);
    const k = Math.min(1, d);
    li.style.transform = `rotate(${i * step}deg)`;
    const num = li.querySelector('.stop__num');
    num.style.transform = `translateY(-50%) scale(${1 - (1 - small) * k})`;
    num.style.opacity = d <= 1 ? 1 - 0.7 * d : Math.max(0.07, 0.3 - (d - 1) * 0.08);
    li.classList.toggle('is-focus', d < 0.5);
  });
}

// ---- details beside the number in focus ----
function fill(i) {
  const s = stops[i];
  const st = status(s, i);
  const label = { next: `Up next · Stage ${s.stage}`, done: `Done · Stage ${s.stage}`, soon: `Coming soon · Stage ${s.stage}`, locked: `Locked · Stage ${s.stage}`, finish: 'Finish' }[st];
  const desc = s.finish
    ? stops.every((x) => x.finish || x.done) ? 'You have finished every stage in this segment.' : 'Finish every stage to complete this segment.'
    : s.desc;
  let actions = '';
  if (st === 'next') actions = `<button type="button" class="btn primary path-btn" data-act="open">${play}<span>Start</span></button>`;
  if (st === 'done') actions = `<button type="button" class="btn primary path-btn" data-act="open">${play}<span>Practise again</span></button><button type="button" class="path-link" data-act="reset">Start over</button>`;
  if (st === 'soon' || st === 'locked') actions = `<button type="button" class="btn primary path-btn" disabled><span>${st === 'soon' ? 'Coming soon' : 'Locked'}</span></button>`;
  details.className = `dial__details is-${st}`;
  details.innerHTML = `<p class="details__label">${label}</p>
    <h2 class="details__name">${s.name}</h2>
    <p class="details__desc">${desc}</p>
    ${s.contents ? `<p class="details__contents">${grid}<span>${s.contents}</span></p>` : ''}
    <div class="details__actions">${actions}</div>`;
}

let turning = null;
function turnTo(i, { duration } = {}) {
  i = Math.max(0, Math.min(stops.length - 1, i));
  if (i === focus && !turning) return;
  const from = view.p;
  focus = i;
  turning?.kill();
  if (RM) {
    view.p = i;
    draw();
    fill(i);
    return;
  }
  const dist = Math.abs(i - from);
  const d = duration ?? 0.9 * Math.max(1, Math.min(2, dist * 0.6));
  turning = gsap.to(view, { p: i, duration: d, ease: 'power3.inOut', onUpdate: draw, onComplete: () => (turning = null) });
  // details leave to the left, are replaced at the halfway point, arrive from the right
  gsap.killTweensOf(details);
  gsap.to(details, {
    x: -14,
    opacity: 0,
    duration: 0.22,
    ease: 'power1.in',
    onComplete() {
      gsap.delayedCall(Math.max(0, d / 2 - 0.22), () => {
        fill(i);
        gsap.fromTo(details, { x: 18, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'power3.out', clearProps: 'transform,opacity' });
      });
    },
  });
}

// ---- opening a stage: launch cover, then go ----
function open(stage, button) {
  const cover = $('cover');
  const payload = { kicker: `Stage ${stage.stage}`, title: stage.name };
  try {
    sessionStorage.setItem(COVER_KEY, JSON.stringify(payload));
  } catch {
    /* ignore */
  }
  if (RM) {
    location.href = stage.href;
    return;
  }
  const b = button.getBoundingClientRect();
  const cx = b.left + b.width / 2;
  const cy = b.top + b.height / 2;
  const far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 40;
  cover.querySelector('.cover__kicker').textContent = payload.kicker;
  cover.querySelector('.cover__title').textContent = payload.title;
  const text = [cover.querySelector('.cover__kicker'), cover.querySelector('.cover__title')];
  cover.hidden = false;
  gsap.set(cover, { clipPath: `circle(0px at ${cx}px ${cy}px)` });
  gsap.set(text, { y: 26, opacity: 0 });
  gsap
    .timeline({ onComplete: () => (location.href = stage.href) })
    .to(cover, { clipPath: `circle(${far}px at ${cx}px ${cy}px)`, duration: 0.55, ease: 'power3.in' }, 0.08)
    .to(text, { y: 0, opacity: 1, duration: 0.45, stagger: 0.07, ease: 'power3.out' }, 0.45);
}

details.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const stage = stops[focus];
  if (btn.dataset.act === 'reset') clearStage(stage.id);
  open(stage, btn);
});
window.addEventListener('keydown', (e) => {
  if (['ArrowDown', 'ArrowRight'].includes(e.key)) {
    e.preventDefault();
    turnTo(focus + 1);
  } else if (['ArrowUp', 'ArrowLeft'].includes(e.key)) {
    e.preventDefault();
    turnTo(focus - 1);
  }
});
let wheelLock = 0;
dial.addEventListener('wheel', (e) => {
  const now = performance.now();
  if (now < wheelLock || Math.abs(e.deltaY) < 12) return;
  wheelLock = now + 450;
  turnTo(focus + (e.deltaY > 0 ? 1 : -1));
}, { passive: true });
window.addEventListener('resize', layout);
// coming back with the browser's Back button: hide a cover left on screen
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    $('cover').hidden = true;
    gsap.set($('cover'), { clearProps: 'all' });
  }
});

// ---- progress bar ----
const doneCount = stops.filter((s) => s.done).length;
$('bar-label').textContent = `${doneCount} of ${STAGES.length} done`;
requestAnimationFrame(() => ($('bar').style.width = `${(doneCount / STAGES.length) * 100}%`));

// ---- arrive ----
let justDone = null;
try {
  justDone = sessionStorage.getItem(JUST_DONE_KEY);
  sessionStorage.removeItem(JUST_DONE_KEY);
  // arriving from the Segments screen: its launch cover lifts into the top bar here
  const arriving = JSON.parse(sessionStorage.getItem(COVER_KEY));
  sessionStorage.removeItem(COVER_KEY);
  if (arriving) liftCover($('cover'), arriving);
} catch {
  /* ignore */
}
const doneIndex = stops.findIndex((s) => s.id === justDone && s.done);
focus = doneIndex >= 0 ? doneIndex : firstOpen >= 0 ? firstOpen : 0;
view.p = focus;
layout();
fill(focus);

if (!RM) {
  gsap.fromTo(arc, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.out' });
  gsap.from('.path__head > *', { y: 12, opacity: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' });
  gsap.from(items, { opacity: 0, duration: 0.6, stagger: 0.08, delay: 0.3, clearProps: 'opacity' });
  gsap.from(details, { x: 18, opacity: 0, duration: 0.5, delay: 0.45, ease: 'power3.out', clearProps: 'transform,opacity' });
}

// a stage was just finished: celebrate, then turn to the next stop
if (doneIndex >= 0) {
  const dot = items[doneIndex].querySelector('.stop__dot');
  if (!RM) gsap.from(dot, { scale: 0.2, duration: 0.8, ease: 'elastic.out(1,.45)', delay: 0.15, clearProps: 'transform' });
  gsap.delayedCall(0.5, () => confetti(dot));
  if (doneIndex < stops.length - 1) gsap.delayedCall(1.5, () => turnTo(doneIndex + 1, { duration: 1.15 }));
}

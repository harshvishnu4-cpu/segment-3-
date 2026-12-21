// Learning path, as in the roadmap design (shared/lesson/README.md, section 5).
// Left: a small line, the segment's name, "Your N stages", and the stages in a
// column joined by a grey line. A green line runs from the heading down to the
// chosen stage, where the marker (the mascot, when its picture is supplied)
// sits on the dot; the chosen stage's name is a white card. Right: one large
// card with the chosen stage's name, what it is about, two facts, Start and its
// picture in dashed rings. On a narrow screen the card opens under the stage.
// Shared by every segment: each segment's path page calls startPath() with its
// own stages.js (see ./path.js).
//
// Stages are done in order: the first one not done yet is "Up next" and the
// ones after it are locked until it is finished (tapping one only shakes it).
// A stage that is done can always be opened again. A segment whose stages may
// be done in any order exports IN_ORDER = false.
import { gsap } from '../../lib/gsap.min.js';
import { confetti, liftCover, reducedMotion } from '../ui/motion.js';

const svg = (body, cls = 'road__icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const L = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
const TICK = svg(`<path ${L} stroke-width="3.2" d="M5 12.5l4.5 4.5L19 7.5"/>`);
const LOCK = svg(`<rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path ${L} d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>`);
const PLAY = svg('<path fill="currentColor" d="M8 5.2v13.6a1 1 0 0 0 1.5.9l11-6.8a1 1 0 0 0 0-1.8l-11-6.8A1 1 0 0 0 8 5.2z"/>', 'road__play');

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** minutes, kind, fact: from the stage's own fields, or worked out from its "contents" line. */
const minutesOf = (s) => s.minutes ?? Number((s.contents || '').match(/about (\d+(?:\.\d+)?) minutes?/)?.[1] || 0);
const kindOf = (s) => s.kind ?? cap((s.contents || '').split(' · ')[0] || 'Stage');
function factOf(s) {
  if (s.fact) return s.fact;
  const m = (s.contents || '').split(' · ')[0].match(/^(\d+)\s+(.+)$/);
  return m ? [m[1], m[2]] : null;
}
/** The stage's time limit: 1.5 times its minutes, as each stage's own timer. */
function limitOf(s) {
  const t = minutesOf(s) * 1.5;
  if (!t) return '';
  const whole = Math.floor(t);
  return `${whole}${t - whole >= 0.5 ? '½' : ''} min`;
}
/** A long name gets a smaller title, so it never runs out of its column. */
const titleSize = (name) => (name.length <= 12 ? 72 : name.length <= 18 ? 60 : 52);

export function startPath({ STAGES, COVER_KEY, JUST_DONE_KEY, readProgress, clearStage, IN_ORDER = true, PATH_HEAD = null, MASCOT = null }) {
  const RM = reducedMotion();
  const $ = (id) => document.getElementById(id);
  const map = $('map');
  const list = $('nodes');
  const aside = $('aside');
  const track = list.parentElement;
  const wide = window.matchMedia('(min-width: 900px)');

  const progress = readProgress();
  const stops = STAGES.map((s) => ({ ...s, done: progress[s.id] === 'done' }));
  const firstOpen = stops.findIndex((s) => !s.done && !s.soon);
  const status = (s, i) => (s.done ? 'done' : s.soon ? 'soon' : i === firstOpen ? 'next' : IN_ORDER ? 'locked' : 'open');
  const closed = (st) => st === 'locked' || st === 'soon';

  // ---- heading ----
  if (PATH_HEAD) {
    if ($('road-crumb')) $('road-crumb').textContent = PATH_HEAD.crumb;
    if ($('road-seg')) $('road-seg').textContent = PATH_HEAD.title;
  }
  $('road-title').textContent = `Your ${STAGES.length} stage${STAGES.length === 1 ? '' : 's'}`;

  // ---- the grey line, the green line and the marker ----
  const line = document.createElement('i');
  line.className = 'road__line';
  const green = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  green.setAttribute('class', 'road__green');
  green.innerHTML = '<path/>';
  const marker = document.createElement('span');
  marker.className = 'road__marker';
  marker.innerHTML = MASCOT ? `<img src="${esc(MASCOT)}" alt="" draggable="false">` : '<i></i>';
  [line, green, marker].forEach((el) => el.setAttribute('aria-hidden', 'true'));
  track.prepend(line, green);
  track.append(marker);

  // ---- the stages ----
  const items = stops.map((s, i) => {
    const st = status(s, i);
    const li = document.createElement('li');
    li.className = `road__stop is-${st}`;
    const minutes = minutesOf(s);
    // as Segment 5's: "Watch · 8 min" (the spread, "± 2", read like a formula)
    const time = minutes ? ` · ${minutes} min` : '';
    const state = { next: 'Up next', done: 'Done', locked: 'Locked', soon: 'Coming soon' }[st] || '';
    const tag = st === 'next' ? ' · <b class="road__next">Up next</b>' : st === 'done' ? ' · <b class="road__done">Done</b>' : closed(st) ? ` · ${state}` : '';
    li.innerHTML = `
      <button type="button" class="road__row" aria-expanded="false" aria-label="Stage ${s.stage}: ${esc(s.name)}${state ? `, ${state.toLowerCase()}` : ''}">
        <span class="road__num">${s.stage}</span>
        <span class="road__dot">${st === 'done' ? TICK : closed(st) ? LOCK : ''}</span>
        <span class="road__text"><strong>${esc(s.name)}</strong><small>${s.soon ? 'Being built' : `${esc(kindOf(s))}${time}`}${tag}</small></span>
      </button>
      <section class="road__inline" hidden></section>`;
    li.querySelector('.road__row').addEventListener('click', () => select(i));
    list.append(li);
    return li;
  });

  // ---- the large card of the chosen stage ----
  function card(i) {
    const s = stops[i];
    const st = status(s, i);
    // A stage without a timer lists its own two facts; the others show one fact and the time limit.
    const pairs = s.facts || [factOf(s), limitOf(s) && [limitOf(s), 'time limit']];
    const facts = pairs.filter(Boolean).map(([value, label]) => `<li><b>${esc(value)}</b><span>${esc(label)}</span></li>`).join('');
    let actions = '';
    if (st === 'next' || st === 'open') actions = `<button type="button" class="road__start" data-act="open"><span class="road__disc">${PLAY}</span><span>Start</span></button>`;
    if (st === 'done')
      actions = `<button type="button" class="road__start road__start--long" data-act="open"><span class="road__disc">${PLAY}</span><span>Practise again</span></button><button type="button" class="road__link" data-act="reset">Start over</button>`;
    const note = closed(st)
      ? `<p class="road__lock">${LOCK}<span>${st === 'soon' ? 'This stage is being built.' : i === firstOpen + 1 ? `Finish Stage ${stops[firstOpen].stage} to open this stage.` : 'Finish the stages before this one to open it.'}</span></p>`
      : '';
    const chip = st === 'done' ? '<p class="road__chip is-done">Done</p>' : closed(st) ? `<p class="road__chip">${st === 'soon' ? 'Coming soon' : 'Locked'}</p>` : '';
    const art = s.icon ? `<img src="${esc(s.icon)}" alt="" draggable="false">` : `<span class="road__artnum">${s.stage}</span>`;
    return `
      <div class="road__hero">
        <div class="road__words">
          ${chip}
          <h2 class="road__name" style="--t: ${titleSize(s.name)}px">${esc(s.name)}</h2>
          <p class="road__desc">${esc(s.desc)}</p>
          ${facts ? `<ul class="road__facts">${facts}</ul>` : ''}
          ${actions ? `<div class="road__actions">${actions}</div>` : ''}
          ${note}
        </div>
        <div class="road__art" aria-hidden="true">${art}</div>
      </div>`;
  }

  // ---- lines and marker: measured from the dots, so they follow any layout ----
  function draw() {
    const box = track.getBoundingClientRect();
    const head = $('road-title').getBoundingClientRect();
    const dots = items.map((li) => li.querySelector('.road__dot').getBoundingClientRect());
    if (!dots.length) return;
    // on big screens the page is zoomed (Segment 5's --uz): the boxes are on-screen
    // pixels, the styles set here are the page's own, so divide by the zoom
    const z = track.currentCSSZoom || 1;
    const cx = (r) => (r.left + r.width / 2 - box.left) / z;
    const cy = (r) => (r.top + r.height / 2 - box.top) / z;
    const x = cx(dots[0]);
    const top = cy(dots[0]);
    line.style.left = `${x - 1.5}px`;
    line.style.top = `${top}px`;
    line.style.height = `${Math.max(0, cy(dots[dots.length - 1]) - top)}px`;
    // green: from the heading, round a bend to the left, into the first dot, then down to the chosen one
    const to = dots[Math.max(0, chosen)];
    const hy = (head.top + head.height * 0.62 - box.top) / z;
    const hx = (head.left - box.left) / z - 8;
    const bx = x - Math.min(40, Math.max(22, x - 6)); // how far the bend reaches to the left
    green.setAttribute('width', box.width / z);
    green.setAttribute('height', box.height / z);
    green.firstElementChild.setAttribute(
      'd',
      // it comes into the dot from above, so it never crosses the stage's number
      `M${hx.toFixed(1)} ${hy.toFixed(1)} H${(bx + 14).toFixed(1)} Q${bx.toFixed(1)} ${hy.toFixed(1)} ${bx.toFixed(1)} ${(hy + 14).toFixed(1)} V${Math.max(hy + 14, top - 48).toFixed(1)} C${bx.toFixed(1)} ${(top - 24).toFixed(1)} ${x.toFixed(1)} ${(top - 40).toFixed(1)} ${x.toFixed(1)} ${(top - 14).toFixed(1)} V${cy(to).toFixed(1)}`,
    );
    marker.style.left = `${cx(to)}px`;
    marker.style.top = `${cy(to)}px`;
  }

  let chosen = -1;
  function select(i, { scroll = true } = {}) {
    const st = status(stops[i], i);
    if (closed(st)) {
      // a locked stage cannot be chosen: its row only shakes
      const row = items[i].querySelector('.road__row');
      if (!RM) gsap.fromTo(row, { x: 0 }, { x: 0, keyframes: { x: [-7, 6, -4, 3, 0] }, duration: 0.42, ease: 'none', clearProps: 'transform' });
      return;
    }
    if (chosen >= 0) {
      const old = items[chosen];
      old.classList.remove('is-chosen');
      old.querySelector('.road__row').setAttribute('aria-expanded', 'false');
      const inl = old.querySelector('.road__inline');
      inl.hidden = true;
      inl.innerHTML = '';
    }
    chosen = i;
    const li = items[i];
    const box = wide.matches ? aside : li.querySelector('.road__inline');
    aside.innerHTML = '';
    box.innerHTML = card(i);
    box.hidden = false;
    aside.className = `road__card is-${st}`;
    li.classList.add('is-chosen');
    li.querySelector('.road__row').setAttribute('aria-expanded', 'true');
    if (!RM) {
      const words = box.querySelectorAll('.road__words > *');
      gsap.fromTo(words, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' });
      const art = box.querySelector('.road__art');
      if (art) gsap.fromTo(art, { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.6)', clearProps: 'transform,opacity' });
    }
    if (scroll && !wide.matches) li.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' });
    draw();
  }
  wide.addEventListener('change', () => select(chosen >= 0 ? chosen : Math.max(0, firstOpen), { scroll: false }));
  window.addEventListener('resize', draw);
  document.fonts?.ready.then(draw);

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

  let leaving = false;
  map.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || leaving || chosen < 0) return;
    leaving = true;
    const stage = stops[chosen];
    if (btn.dataset.act === 'reset') clearStage(stage.id);
    open(stage, btn);
  });
  // arrow keys walk along the list (locked stages are skipped)
  window.addEventListener('keydown', (e) => {
    const step = ['ArrowDown', 'ArrowRight'].includes(e.key) ? 1 : ['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 0;
    if (!step || e.target.closest?.('input, textarea')) return;
    e.preventDefault();
    let to = chosen >= 0 ? chosen : Math.max(0, firstOpen);
    for (let k = to + step; k >= 0 && k < stops.length; k += step) {
      if (!closed(status(stops[k], k))) {
        to = k;
        break;
      }
    }
    select(to);
    items[to].querySelector('.road__row').focus({ preventScroll: true });
  });
  // coming back with the browser's Back button: hide a cover left on screen
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      leaving = false;
      $('cover').hidden = true;
      gsap.set($('cover'), { clearProps: 'all' });
    }
  });

  // ---- arrive ----
  let justDone = null;
  try {
    justDone = sessionStorage.getItem(JUST_DONE_KEY);
    sessionStorage.removeItem(JUST_DONE_KEY);
    // arriving from the Segments screen: its launch cover lifts away here
    const arriving = JSON.parse(sessionStorage.getItem(COVER_KEY));
    sessionStorage.removeItem(COVER_KEY);
    if (arriving) liftCover($('cover'), arriving);
  } catch {
    /* ignore */
  }
  const doneIndex = stops.findIndex((s) => s.id === justDone && s.done);
  const lastDone = stops.map((s) => s.done).lastIndexOf(true);
  const start = doneIndex >= 0 ? doneIndex : firstOpen >= 0 ? firstOpen : Math.max(0, lastDone);
  select(start, { scroll: false });
  // one column (a phone): bring the chosen stage and its card into view
  if (!wide.matches) items[start].scrollIntoView({ block: 'start' });

  if (!RM) {
    gsap.from(items.map((li) => li.querySelector('.road__row')), { x: -12, opacity: 0, duration: 0.4, stagger: 0.05, delay: 0.1, ease: 'power3.out', clearProps: 'transform,opacity', onComplete: draw });
  }

  // a stage was just finished: celebrate, then move on to the next stage
  if (doneIndex >= 0) {
    const dot = items[doneIndex].querySelector('.road__dot');
    gsap.delayedCall(0.6, () => confetti(dot));
    const next = stops.findIndex((s, i) => i > doneIndex && !s.done && !s.soon);
    if (next >= 0) gsap.delayedCall(1.6, () => select(next));
  }
}

// Learning path: a winding map of round stage buttons, top to bottom, joined
// by a dashed trail. Choosing a stage shows its card: beside the map on a wide
// screen, under the stage on a narrow one.
// Shared by every segment: each segment's path page calls startPath() with its
// own list of stages and storage keys (see ./path.js and segment-7/src/path.js).
import { gsap } from '../../lib/gsap.min.js';
import { confetti, liftCover, reducedMotion } from '../ui/motion.js';

const svg = (body, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const ICON = {
  tick: svg('<path d="M5.500 12.600l4.200 4.200L18.500 7.600" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>'),
  play: svg('<path fill="currentColor" d="M8 5.200v13.600a1 1 0 0 0 1.500.900l11-6.800a1 1 0 0 0 0-1.800l-11-6.800A1 1 0 0 0 8 5.200z"/>'),
  lock: svg('<rect x="5" y="10.500" width="14" height="10" rx="2.500" fill="currentColor"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/>'),
  cup: svg('<path fill="currentColor" d="M7 3h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4v1.500A3.500 3.500 0 0 0 7.500 10M17 5h3v1.500a3.500 3.500 0 0 1-3.500 3.500M12 13v4M8 20.500h8" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>'),
  grid: svg('<path fill="none" stroke="currentColor" stroke-width="2" d="M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z"/>'),
};
// how far each stop sits from the centre line, as a share of the swing: a gentle S
const WAVE = [0, -0.55, -1, -0.55, 0, 0.55, 1, 0.55];

export function startPath({ STAGES, COVER_KEY, JUST_DONE_KEY, readProgress, clearStage }) {
  const RM = reducedMotion();
  const $ = (id) => document.getElementById(id);
  const map = $('map');
  const nodes = $('nodes');
  const aside = $('aside');
  const wide = window.matchMedia('(min-width: 900px)');

  const progress = readProgress();
  const stops = [...STAGES.map((s) => ({ ...s, done: progress[s.id] === 'done' })), { id: 'finish', finish: true, name: 'Segment complete' }];
  const allDone = stops.every((s) => s.finish || s.done);
  const firstOpen = stops.findIndex((s) => !s.done && !s.soon && !s.finish);
  const status = (s, i) => (s.finish ? 'finish' : s.done ? 'done' : s.soon ? 'soon' : i === firstOpen ? 'next' : 'open');
  const face = (s, st) => (st === 'done' ? ICON.tick : st === 'soon' ? ICON.lock : st === 'finish' ? ICON.cup : `<span class="node__num">${s.stage}</span>`);

  // ---- build the stops ----
  const items = stops.map((s, i) => {
    const st = status(s, i);
    const li = document.createElement('li');
    li.className = `node is-${st}${s.finish && allDone ? ' is-complete' : ''}`;
    li.style.setProperty('--w', WAVE[i % WAVE.length]);
    const label = s.finish ? 'Finish' : `Stage ${s.stage}: ${s.name}${st === 'done' ? ', done' : st === 'soon' ? ', coming soon' : ''}`;
    li.innerHTML = `<div class="node__row">
        ${st === 'next' ? '<span class="node__flag" aria-hidden="true">Start</span>' : ''}
        <button type="button" class="node__btn" aria-expanded="false" aria-label="${label}">${face(s, st)}</button>
        <span class="node__name" aria-hidden="true">${s.finish ? 'Finish' : s.name}</span>
      </div>
      <section class="node__card" hidden></section>`;
    li.querySelector('.node__btn').addEventListener('click', () => select(i === chosen ? -1 : i));
    nodes.append(li);
    return li;
  });

  // ---- the card under the chosen stop ----
  function card(i) {
    const s = stops[i];
    const st = status(s, i);
    const label = { next: `Up next · Stage ${s.stage}`, done: `Done · Stage ${s.stage}`, soon: `Coming soon · Stage ${s.stage}`, open: `Stage ${s.stage}`, finish: 'Finish' }[st];
    const desc = s.finish ? (allDone ? 'You have finished every stage in this segment.' : 'Finish every stage to complete this segment.') : s.desc;
    let actions = '';
    if (st === 'next' || st === 'open') actions = `<button type="button" class="btn primary path-btn" data-act="open">${ICON.play}<span>Start</span></button>`;
    if (st === 'done') actions = `<button type="button" class="btn primary path-btn" data-act="open">${ICON.play}<span>Practise again</span></button><button type="button" class="path-link" data-act="reset">Start over</button>`;
    if (st === 'soon') actions = '<button type="button" class="btn primary path-btn" disabled><span>Coming soon</span></button>';
    return `<span class="details__big" aria-hidden="true">${s.finish ? '★' : s.num}</span>
      <p class="details__label">${label}</p>
      <h2 class="details__name">${s.name}</h2>
      <p class="details__desc">${desc}</p>
      ${s.contents ? `<p class="details__contents">${ICON.grid}<span>${s.contents}</span></p>` : ''}
      ${actions ? `<div class="details__actions">${actions}</div>` : ''}`;
  }

  // ---- the dashed trail that joins the stops ----
  const trail = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  trail.setAttribute('class', 'map__trail');
  trail.setAttribute('aria-hidden', 'true');
  trail.innerHTML = '<path class="map__trail-all"/><path class="map__trail-done"/>';
  nodes.prepend(trail);
  function drawTrail() {
    const box = nodes.getBoundingClientRect();
    const pts = items.map((li) => {
      const r = li.querySelector('.node__btn').getBoundingClientRect();
      return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
    });
    const d = (list) =>
      list.reduce((out, [x, y], k) => {
        if (!k) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
        const [px, py] = list[k - 1];
        const my = (py + y) / 2;
        return `${out}C${px.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
      }, '');
    trail.setAttribute('width', box.width);
    trail.setAttribute('height', box.height);
    trail.children[0].setAttribute('d', d(pts));
    // green as far as the stage to do next
    const reach = firstOpen >= 0 ? firstOpen : stops.length - 1;
    trail.children[1].setAttribute('d', reach > 0 ? d(pts.slice(0, reach + 1)) : '');
  }

  let chosen = -1;
  function select(i, { scroll = true } = {}) {
    if (i < 0 && wide.matches) return; // beside the map there is always a card
    if (chosen >= 0) {
      const old = items[chosen];
      old.classList.remove('is-chosen');
      old.querySelector('.node__btn').setAttribute('aria-expanded', 'false');
      old.querySelector('.node__card').hidden = true;
    }
    chosen = i;
    aside.innerHTML = '';
    if (i >= 0) {
      const li = items[i];
      const box = wide.matches ? aside : li.querySelector('.node__card');
      box.innerHTML = card(i);
      box.hidden = false;
      aside.className = `map__aside is-${status(stops[i], i)}`;
      li.classList.add('is-chosen');
      li.querySelector('.node__btn').setAttribute('aria-expanded', 'true');
      if (!RM) gsap.fromTo(box, wide.matches ? { x: 14, opacity: 0 } : { y: -8, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.28, ease: 'power3.out', clearProps: 'transform,opacity' });
      if (scroll) li.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' });
    }
    drawTrail(); // a card under a stop moves the stops below it
  }
  wide.addEventListener('change', () => select(chosen >= 0 ? chosen : Math.max(0, firstOpen), { scroll: false }));
  window.addEventListener('resize', drawTrail);
  document.fonts?.ready.then(drawTrail);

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
  // arrow keys walk along the path
  window.addEventListener('keydown', (e) => {
    const step = ['ArrowDown', 'ArrowRight'].includes(e.key) ? 1 : ['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const from = chosen >= 0 ? chosen : Math.max(0, firstOpen);
    const to = Math.max(0, Math.min(stops.length - 1, from + step));
    select(to);
    items[to].querySelector('.node__btn').focus({ preventScroll: true });
  });
  // coming back with the browser's Back button: hide a cover left on screen
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      leaving = false;
      $('cover').hidden = true;
      gsap.set($('cover'), { clearProps: 'all' });
    }
  });

  // ---- progress ----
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
  const start = doneIndex >= 0 ? doneIndex : firstOpen >= 0 ? firstOpen : stops.length - 1;
  select(start, { scroll: false });
  items[start].scrollIntoView({ block: 'center' });

  if (!RM) {
    gsap.from('.path__head', { y: -12, opacity: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform,opacity' });
    gsap.from(items.map((li) => li.querySelector('.node__row')), { scale: 0.6, opacity: 0, duration: 0.45, stagger: 0.06, delay: 0.15, ease: 'back.out(1.8)', clearProps: 'transform,opacity' });
  }

  // a stage was just finished: celebrate, then move on to the next stop
  if (doneIndex >= 0) {
    const disc = items[doneIndex].querySelector('.node__btn');
    gsap.delayedCall(0.6, () => confetti(disc));
    const next = stops.findIndex((s, i) => i > doneIndex && !s.done && !s.soon);
    if (next >= 0) gsap.delayedCall(1.6, () => select(next));
  }
}

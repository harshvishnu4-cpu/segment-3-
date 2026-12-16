// Swiftee, the course mascot, as in Segment 5: sprite sheets of 256 px cells
// (cols across, frames in all), played at 20 frames a second. The sheets in
// ./swiftee/ are copies of Segment 5's (segment-5-reading.vercel.app).
//
//   import { swiftee } from './swiftee.js';
//   swiftee(el, 'reading');            // loops 'reading' inside el (el's size sets the size)
//   swiftee(el, 'flapping', 'blinking'); // plays 'flapping' once, then loops 'blinking'
//
// An element that leaves the page stops playing by itself.
const CLIPS = {
  reading: { cols: 6, frames: 30 },
  thinking: { cols: 7, frames: 47 },
  blinking: { cols: 7, frames: 40 },
  flapping: { cols: 6, frames: 27 },
  celebrating: { cols: 8, frames: 50 },
  happy: { cols: 7, frames: 40 },
};
const DIR = new URL('./swiftee/', import.meta.url);
const live = new Map(); // element -> { clip, then, f }
let timer = 0;

function draw(el, p) {
  const c = CLIPS[p.clip];
  if (!c) return;
  const size = el.clientWidth || 64;
  el.style.backgroundImage = `url("${new URL(`swiftee_${p.clip}@1x.webp`, DIR).href}")`;
  el.style.backgroundRepeat = 'no-repeat';
  el.style.backgroundSize = `${c.cols * size}px auto`;
  el.style.backgroundPosition = `${-(p.f % c.cols) * size}px ${-Math.floor(p.f / c.cols) * size}px`;
}

function tick() {
  live.forEach((p, el) => {
    if (!el.isConnected) {
      live.delete(el);
      return;
    }
    const c = CLIPS[p.clip];
    if (!c) return;
    if (++p.f >= c.frames) {
      p.f = 0;
      if (p.then) {
        p.clip = p.then;
        p.then = null;
      }
    }
    draw(el, p);
  });
  if (!live.size) {
    clearInterval(timer);
    timer = 0;
  }
}

export function swiftee(el, clip, then = null) {
  if (!el || !CLIPS[clip]) return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let p = live.get(el);
  if (!p) {
    p = { clip, then, f: 0 };
    live.set(el, p);
    el.classList.add('lk-swiftee');
  } else if (p.clip !== clip) {
    p.clip = clip;
    p.f = 0;
  }
  p.then = then;
  draw(el, p);
  if (reduced) {
    // reduced motion: a still picture, no playing
    live.delete(el);
    return;
  }
  if (!timer) timer = setInterval(tick, 50);
}

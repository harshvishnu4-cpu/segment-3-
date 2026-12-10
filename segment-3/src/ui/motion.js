// Shared motion, following design.md section 7. GSAP drives everything that
// answers the learner; CSS keyframes are kept only for small endless loops.
import { gsap } from '../../lib/gsap.min.js';

const RM = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
if (RM()) gsap.globalTimeline.timeScale(5); // anything left runs five times faster

const CLEAR = 'transform,opacity,visibility';

// content arrives: rise and fade in, one block after another
export const enter = (els, o = {}) =>
  gsap.from(els, { y: 22, opacity: 0, duration: 0.55, ease: 'power3.out', stagger: 0.06, clearProps: CLEAR, ...o });

// a number or tick pops
export const pop = (el, scale = 1.18) =>
  gsap.fromTo(el, { scale: 1 }, { scale, duration: 0.16, ease: 'power2.out', yoyo: true, repeat: 1, clearProps: 'transform' });

// a "not quite" answer shakes
export const shake = (el, amp = 7) =>
  gsap.to(el, { keyframes: { x: [0, -amp, amp, -amp * 0.7, amp * 0.7, -amp * 0.3, 0] }, duration: 0.45, ease: 'none', clearProps: 'transform' });

// a button that has just been unlocked settles with a spring
export const unlock = (el) =>
  gsap.fromTo(el, { scale: 0.92 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1,.4)', clearProps: 'transform' });

// picking an option: a quick pulse
export const pick = (el) =>
  gsap.fromTo(el, { scale: 1 }, { scale: 1.06, duration: 0.15, ease: 'power2.out', yoyo: true, repeat: 1, clearProps: 'transform' });

const CONFETTI = ['#c6f1d5', '#f3d3f6', '#fde8b0', '#d3eefa', '#fbd0e3', '#2fae62', '#16181d'];
export function confetti(from, count = 46) {
  if (RM() || !from) return;
  const box = from.getBoundingClientRect();
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  const layer = document.createElement('div');
  layer.className = 'confetti';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const rnd = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < count; i += 1) {
    const bit = document.createElement('i');
    const size = rnd(6, 12);
    bit.style.cssText = `left:${cx}px;top:${cy}px;width:${size}px;height:${size}px;background:${CONFETTI[i % CONFETTI.length]};border-radius:${Math.random() < 0.35 ? '50%' : '2px'}`;
    layer.append(bit);
    const angle = rnd(0, Math.PI * 2);
    const dist = rnd(70, 220);
    gsap
      .timeline()
      .to(bit, { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist - 40, rotation: rnd(-270, 270), duration: 0.65, ease: 'power3.out' })
      .to(bit, { y: `+=${rnd(160, 280)}`, opacity: 0, duration: 0.9, ease: 'power1.in' });
  }
  gsap.delayedCall(1.7, () => layer.remove());
}

// Called whenever an element goes from hidden to visible. The element's
// data-anim attribute picks the entrance.
export function appear(el) {
  const kind = el.dataset.anim;
  if (!kind || RM()) return;
  gsap.killTweensOf(el);
  switch (kind) {
    case 'bubble': // pops from the speaker's mouth; origin is the bubble's tail
      gsap.fromTo(
        el,
        { scale: 0.4, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.4)', transformOrigin: getComputedStyle(el).getPropertyValue('--tail-origin') || '50% 100%', clearProps: `${CLEAR},transformOrigin` },
      );
      break;
    case 'sheet': {
      gsap.fromTo(el, { yPercent: 100 }, { yPercent: 0, duration: 0.45, ease: 'back.out(1.1)', clearProps: CLEAR });
      const badge = el.querySelector('.sheet__badge');
      const btn = el.querySelector('.btn');
      if (badge) gsap.fromTo(badge, { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, duration: 0.55, ease: 'back.out(2.6)', delay: 0.18, clearProps: CLEAR });
      if (btn) gsap.fromTo(btn, { scale: 0.92 }, { scale: 1, duration: 0.5, ease: 'back.out(2)', delay: 0.2, clearProps: CLEAR });
      break;
    }
    case 'card': {
      gsap.fromTo(el, { x: 36, opacity: 0 }, { x: 0, opacity: 1, duration: 0.35, ease: 'power3.out', clearProps: CLEAR });
      const opts = el.querySelectorAll('.choice');
      if (opts.length) gsap.fromTo(opts, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.07, ease: 'back.out(2)', delay: 0.12, clearProps: CLEAR });
      break;
    }
    case 'pop':
      gsap.fromTo(el, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(2.2)', clearProps: CLEAR });
      break;
    case 'drop':
      gsap.fromTo(el, { y: -6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.2, ease: 'power2.out', clearProps: CLEAR });
      break;
    default: // 'rise'
      gsap.fromTo(el, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out', clearProps: CLEAR });
  }
}

// Launch cover (design.md 7.3): the black grows as a circle from the button,
// shows where the learner is going, then lifts into the top bar.
// onMid runs while the cover hides the stage; returns the cover's total time (ms).
export function launchCover(cover, from, { kicker, title, index = 0, total = 3 }, onMid) {
  if (RM() || !cover) {
    onMid();
    return 0;
  }
  const box = from.getBoundingClientRect();
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  const far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 40;
  const topbar = document.querySelector('.topbar')?.offsetHeight || 72;
  cover.querySelector('.cover__kicker').textContent = kicker;
  cover.querySelector('.cover__title').textContent = title;
  const dots = cover.querySelector('.cover__dots');
  dots.replaceChildren(
    ...Array.from({ length: total }, (_, i) => {
      const d = document.createElement('i');
      if (i < index) d.className = 'is-done';
      if (i === index) d.className = 'is-current';
      return d;
    }),
  );
  const text = [cover.querySelector('.cover__kicker'), cover.querySelector('.cover__title'), dots];
  const current = dots.querySelector('.is-current');
  cover.hidden = false;
  gsap.set(cover, { clipPath: `circle(0px at ${cx}px ${cy}px)` });
  gsap.set(text, { y: 26, opacity: 0 });
  gsap
    .timeline({
      onComplete() {
        cover.hidden = true;
        gsap.set([cover, ...text], { clearProps: 'all' });
      },
    })
    .to(cover, { clipPath: `circle(${far}px at ${cx}px ${cy}px)`, duration: 0.55, ease: 'power3.in' }, 0.08)
    .to(text, { y: 0, opacity: 1, duration: 0.45, stagger: 0.07, ease: 'power3.out' }, 0.45)
    .add(() => {
      gsap.set(cover, { clipPath: 'inset(0px 0px 0px 0px)' });
      onMid();
    }, 0.64)
    .to(current, { width: 40, duration: 0.35, ease: 'power2.out' }, 0.75)
    .to(text, { y: -28, opacity: 0, duration: 0.3, stagger: 0.04, ease: 'power2.in' }, 1.12)
    .to(cover, { clipPath: `inset(0px 0px ${innerHeight - topbar}px 0px)`, duration: 0.6, ease: 'power3.inOut' }, 1.18);
  return 1800;
}

// The second half of the launch cover, for a page that was opened from another
// page: the cover is already up; let the text go and lift it into the top bar.
export function liftCover(cover, { kicker, title }) {
  if (!cover) return;
  if (RM()) {
    cover.hidden = true; // reduced motion: no lift, and never a cover left on screen
    return;
  }
  // it lifts into the old top bar, or (the lesson layout, which has none) to the navy frame's top edge
  const bar = document.querySelector('.topbar');
  const topbar = bar && bar.offsetHeight ? bar.offsetHeight : 10;
  const k = cover.querySelector('.cover__kicker');
  const t = cover.querySelector('.cover__title');
  k.textContent = kicker;
  t.textContent = title;
  cover.querySelector('.cover__dots').replaceChildren();
  cover.hidden = false;
  gsap.set(cover, { clipPath: 'inset(0px 0px 0px 0px)' });
  gsap
    .timeline({
      onComplete() {
        cover.hidden = true;
        gsap.set([cover, k, t], { clearProps: 'all' });
      },
    })
    .to([k, t], { y: -28, opacity: 0, duration: 0.3, stagger: 0.04, ease: 'power2.in' }, 0.35)
    .to(cover, { clipPath: `inset(0px 0px ${innerHeight - topbar}px 0px)`, duration: 0.6, ease: 'power3.inOut' }, 0.42);
}

// The hero Start button: a ring pulses out of the play disc.
export function heroPulse(ring) {
  if (RM() || !ring) return null;
  return gsap.fromTo(
    ring,
    { scale: 1, opacity: 0.55 },
    { scale: 1.7, opacity: 0, duration: 1.1, ease: 'power2.out', repeat: -1, repeatDelay: 2.4, delay: 1.6 },
  );
}

export const reducedMotion = RM;

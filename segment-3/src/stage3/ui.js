// The HTML layer over the 3D map: HUD, direction arrows, room boards, landmark
// labels, the portrait marker, feedback toast, start and completion overlays.
import { icons } from '../ui/icons.js';
import { ROOMS, SIGNS } from './map.js';
const face = new URL('../assets/art/stage3/ananya-face.png', import.meta.url).href;

const arrow = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 38V11M13 22l11-11 11 11" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.600l2.900 6 6.600.900-4.800 4.600 1.200 6.500L12 17.500 6.100 20.600l1.200-6.500L2.500 9.500l6.600-.900z"/></svg>';
export const DIR_LABEL = { straight: 'Go straight', left: 'Turn left', right: 'Turn right' };

export function buildUi(root, completionArt) {
  root.insertAdjacentHTML('beforeend', `
<header class="topbar">
  <div class="topbar__side"><a class="tb-back" href="./path.html" aria-label="Back to the learning path">${icons.back}<span>Back</span></a></div>
  <a class="tb-place" href="./path.html" aria-label="Find Room 12. Go to the learning path">${icons.chat}<span>Find Room 12</span></a>
  <div class="topbar__side topbar__side--end"></div>
</header>
<div class="panel"><div class="panel__body">
<div class="stage g3" data-phase="boot">
  <canvas class="g3-canvas" data-ref="canvas" aria-hidden="true"></canvas>
  <p class="sr-only" aria-live="polite" data-ref="live"></p>

  <div class="g3-layer" data-ref="layer">
    ${Object.keys(SIGNS).map((name) => `<span class="g3-sign" data-sign="${name}" hidden>${name}</span>`).join('')}
    <span class="g3-marker" data-ref="marker"><img src="${face}" alt="" draggable="false"></span>
    ${['straight', 'left', 'right'].map((d) => `<button type="button" class="g3-arrow" data-dir="${d}" aria-label="${DIR_LABEL[d]}" hidden>${arrow}</button>`).join('')}
    ${ROOMS.map((r) => `<button type="button" class="g3-room" data-room="${r.id}" hidden>${r.label}</button>`).join('')}
  </div>

  <p class="g3-goal" data-ref="goal">Help Ananya reach <b>Room 12</b></p>
  <div class="g3-stars" data-ref="stars" role="img" aria-label="0 of 3 stars">${[0, 1, 2].map(() => `<i>${star}</i>`).join('')}</div>
  <p class="g3-toast" data-ref="toast" hidden></p>
  <p class="g3-transcript" data-ref="transcript" hidden></p>

  <button type="button" class="btn secondary g3-reset" data-ref="reset">${icons.replay}<span>Reset</span></button>
  <button type="button" class="btn secondary g3-ask" data-ref="ask">${icons.speaker}<span>Ask again</span></button>

  <div class="g3-start" data-ref="startOverlay">
    <div class="g3-start__card">
      <p class="g3-start__title">Help Ananya find Room 12</p>
      <p>Listen to the Senior’s directions. Then choose the way at each turning.</p>
      <button type="button" class="hero-start g3-start__btn" data-ref="start"><span class="hero-start__disc">${icons.play}</span><span>Start</span></button>
    </div>
  </div>

  <div class="g3-bars" aria-hidden="true"></div>
  <div class="g3-black" data-ref="black" aria-hidden="true"></div>
  <div class="g3-complete" data-ref="complete" hidden>
    <img src="${completionArt[0]}" alt="Ananya walks into the registration office, smiling, holding her folder. A staff member at the desk greets her." draggable="false">
    <img class="g3-complete__next" src="${completionArt[1]}" alt="Ananya hands her registration form to the staff member at the desk." draggable="false">
    <div class="g3-complete__card">
      <div class="g3-stars g3-stars--big">${[0, 1, 2].map(() => `<i class="is-on">${star}</i>`).join('')}</div>
      <p class="g3-complete__title">Registration Room Found!</p>
      <button type="button" class="btn primary g3-continue" data-ref="continue" hidden><span>Continue</span>${icons.play}</button>
    </div>
  </div>
  <p class="g3-fallback" data-ref="fallback" hidden>This game needs 3D graphics, which this device or browser has turned off.</p>
</div>
</div></div>`);
  const r = {};
  root.querySelectorAll('[data-ref]').forEach((el) => (r[el.dataset.ref] = el));
  r.stage = root.querySelector('.stage');
  r.arrows = Object.fromEntries([...root.querySelectorAll('.g3-arrow')].map((b) => [b.dataset.dir, b]));
  r.rooms = Object.fromEntries([...root.querySelectorAll('.g3-room')].map((b) => [b.dataset.room, b]));
  r.signs = Object.fromEntries([...root.querySelectorAll('.g3-sign')].map((s) => [s.dataset.sign, s]));
  return r;
}

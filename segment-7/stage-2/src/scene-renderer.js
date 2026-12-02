// Draws the place behind the controls. One renderer for every place: a supplied
// 16:9 picture when there is one, otherwise a PROTOTYPE drawing made here in
// code (see ASSETS.md). The framing never changes within a place; a new place
// cross-fades in with a slight push-in.

import { createBusFace } from './bus-face.js';
import { findAsset } from './audio-manager.js';
import { corridorSVG, figureSVG } from '../../src/art.js';

const IMG = ['webp', 'png', 'jpg'];
const INK = '#3a2a22';
const st = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;

/** A plain front-facing person behind a counter (prototype art only). */
function person({ x, skin, hair, top, collar = '#fff', extra = '' }) {
  return `
  <g class="npc" transform="translate(${x} 0)">
    <g class="npc__body">
      <path d="M-250 1080V760q0-130 150-150h200q150 20 150 150v320z" fill="${top}" ${st}/>
      <path d="M-70 612l70 96l70-96" fill="${collar}" ${st}/>
      <rect x="-42" y="520" width="84" height="110" rx="30" fill="${skin}" ${st}/>
      <g class="npc__head">
        <ellipse cx="0" cy="390" rx="150" ry="172" fill="${hair}" ${st}/>
        <ellipse cx="0" cy="410" rx="128" ry="150" fill="${skin}" ${st}/>
        <path d="M-128 372q8-128 128-132q120 4 128 132q-60-70-128-70q-68 0-128 70z" fill="${hair}"/>
        <g class="npc__eyes" fill="${INK}"><ellipse cx="-48" cy="404" rx="12" ry="16"/><ellipse cx="48" cy="404" rx="12" ry="16"/></g>
        <path d="M-74 366q26-14 52 0M22 366q26-14 52 0" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M-6 430q-10 26 8 34" stroke="#9a6243" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path class="npc__mouth npc__mouth--rest" d="M-38 488q38 26 76 0" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>
        <ellipse class="npc__mouth npc__mouth--open" cx="0" cy="494" rx="26" ry="18" fill="#7a2f2f" stroke="${INK}" stroke-width="5"/>
      </g>
      ${extra}
    </g>
  </g>`;
}

const PROTOTYPE = {
  // Eye-level view across a glass counter, a few shelves, a generic medicine strip.
  chemist: () => `
    <rect width="1920" height="1080" fill="#f6ead0"/>
    <rect x="0" y="0" width="1920" height="70" fill="#e7d6b0"/>
    ${[150, 360, 570]
      .map(
        (y) => `<rect x="110" y="${y}" width="640" height="18" fill="#b98a55" ${st}/>
        ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${140 + i * 100}" y="${y - 110 + (i % 2) * 20}" width="76" height="${110 - (i % 2) * 20}" rx="8" fill="${['#d3eefa', '#fde8b0', '#c6f1d5', '#f3d3f6'][(i + y) % 4]}" ${st}/>`).join('')}`,
      )
      .join('')}
    <rect x="1340" y="110" width="440" height="110" rx="18" fill="#17807a" ${st}/>
    <text x="1560" y="186" text-anchor="middle" font-size="64" font-weight="800" fill="#fff">CHEMIST</text>
    ${person({
      x: 1130,
      skin: '#c88c64',
      hair: '#2a1c1a',
      top: '#fdfdfd',
      collar: '#9fd3c7',
      extra: `<g class="npc__prop"><rect x="-430" y="560" width="180" height="110" rx="14" fill="#e9edf2" ${st}/>${[0, 1, 2, 3].map((i) => `<circle cx="${-395 + i * 37}" cy="${594}" r="13" fill="#f4b8b8" stroke="${INK}" stroke-width="3"/><circle cx="${-395 + i * 37}" cy="${636}" r="13" fill="#f4b8b8" stroke="${INK}" stroke-width="3"/>`).join('')}<path d="M-250 700q-40-60-90-40" stroke="#c88c64" stroke-width="56" stroke-linecap="round" fill="none"/></g>`,
    })}
    <rect x="0" y="800" width="1920" height="280" fill="#cfe7ea" fill-opacity=".8" ${st}/>
    <rect x="0" y="790" width="1920" height="26" fill="#17807a" ${st}/>
    <path d="M120 860l260 180M520 850l200 200" stroke="#fff" stroke-width="18" opacity=".5"/>`,
  // Eye-level enquiry window, a board behind, a clerk behind glass.
  railway: () => `
    <rect width="1920" height="1080" fill="#eadfc8"/>
    <rect x="150" y="90" width="620" height="330" rx="16" fill="#12324a" ${st}/>
    <text x="460" y="160" text-anchor="middle" font-size="46" font-weight="800" fill="#ffd166">DEPARTURES</text>
    ${[0, 1, 2, 3].map((i) => `<rect x="190" y="${196 + i * 52}" width="${300 + (i % 2) * 60}" height="26" rx="6" fill="#3d6382"/><rect x="620" y="${196 + i * 52}" width="110" height="26" rx="6" fill="#3d6382"/>`).join('')}
    <rect x="860" y="60" width="940" height="110" rx="18" fill="#17807a" ${st}/>
    <text x="1330" y="138" text-anchor="middle" font-size="68" font-weight="800" fill="#fff">ENQUIRY</text>
    <rect x="860" y="200" width="940" height="640" rx="20" fill="#d8ecef" ${st}/>
    ${person({
      x: 1330,
      skin: '#b97c56',
      hair: '#1d1516',
      top: '#27496b',
      collar: '#fff',
      extra: `<g class="npc__prop"><path d="M250 740q110-60 190-150" stroke="#b97c56" stroke-width="56" stroke-linecap="round" fill="none"/><circle cx="446" cy="584" r="34" fill="#b97c56" ${st}/></g>`,
    })}
    <rect x="860" y="200" width="940" height="640" rx="20" fill="#fff" fill-opacity=".14" ${st}/>
    <path d="M940 780l230-520M1090 800l150-340" stroke="#fff" stroke-width="20" opacity=".35"/>
    <ellipse cx="1330" cy="760" rx="150" ry="46" fill="#12324a" opacity=".85"/>
    <rect x="0" y="840" width="1920" height="240" fill="#c9a877" ${st}/>
    <rect x="0" y="830" width="1920" height="26" fill="#8a6a3d" ${st}/>`,
};

const svgScene = (inner) => `<svg class="s2-art s2-art--proto" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true" font-family="Outfit Variable, system-ui, sans-serif">${inner}</svg>`;

/** The recap picture: Ananya and Meera in the corridor (the Stage 1 placeholder figures). */
function corridor() {
  return `<div class="s2-art s2-corridor" aria-hidden="true"><div class="s2-corridor__world">
      ${corridorSVG()}
      <div class="fig" data-pose="smile" style="transform:translate(1010px,390px)"><div class="fig__flip">${figureSVG('meera')}</div></div>
      <div class="fig" data-pose="smile" data-face="left" style="transform:translate(1330px,390px)"><div class="fig__flip">${figureSVG('ananya')}</div></div>
    </div></div>`;
}

export function createRenderer(root) {
  root.innerHTML = '<div class="s2-layer"></div><div class="s2-layer"></div>';
  const layers = [...root.children];
  let top = 0;
  let current = '';
  let face = null;
  let frozen = false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function markup(key) {
    if (key === 'corridor') {
      const url = findAsset('assets/backgrounds/corridor', IMG);
      return url ? `<img class="s2-art" src="${url}" alt="" draggable="false">` : corridor();
    }
    const url = findAsset(`assets/backgrounds/${key}`, IMG);
    if (url) return `<img class="s2-art" src="${url}" alt="" draggable="false">`;
    return svgScene(PROTOTYPE[key] ? PROTOTYPE[key]() : '<rect width="1920" height="1080" fill="#eadfc8"/>');
  }

  return {
    /** Shows a place ('corridor' or a scene id). The same place again is left alone. */
    show(key) {
      if (key === current) return;
      current = key;
      const from = layers[top];
      top = 1 - top;
      const to = layers[top];
      to.innerHTML = markup(key);
      face = key === 'bus' && to.querySelector('img') ? createBusFace(to.querySelector('img')) : null;
      to.dataset.place = key;
      to.classList.remove('is-in');
      void to.offsetWidth; // restart the entrance
      to.classList.add('is-in');
      from.classList.remove('is-in');
    },
    /** fast | slow | listen | idle : drives the small gestures of a prototype figure. */
    setMood(mood) {
      root.dataset.mood = mood;
    },
    /** True while a supplied picture (not a prototype drawing) is on screen. */
    supplied: (key) => !!findAsset(`assets/backgrounds/${key}`, IMG),
    update(time, speech) {
      face?.update(speech.active ? speech.time : time, speech.active && ['fast', 'slow'].includes(root.dataset.mood), frozen, reduced.matches);
    },
    setFrozen(on) {
      frozen = on;
      root.classList.toggle('is-frozen', on);
    },
  };
}

// Segment 3's learning path: the shared dial with this segment's stages, in
// Segment 5's look (16 December 2026): Swiftee on the chosen stage, a
// full-screen button at the top right and the sound button at the bottom left.
import '../offline.js';
import { startPath } from './path-core.js';
import * as stages from './stages.js';
import { swiftee } from '../../../shared/lesson/swiftee.js';
import { isMuted, setMuted, followScreenZoom } from '../../../shared/lesson/lesson.js';

followScreenZoom(); // big screens: the page grows with the window, as Segment 5's home does
startPath(stages);

// Swiftee in the marker, blinking (flapping first, as it arrives)
const marker = document.querySelector('.road__marker');
if (marker) {
  marker.replaceChildren();
  const bird = document.createElement('span');
  bird.className = 'road__swiftee';
  marker.append(bird);
  marker.classList.add('has-swiftee');
  swiftee(bird, 'flapping', 'blinking');
}

// full screen (top right) and sound on / off (bottom left), as on Segment 5's path
const road = document.querySelector('.road') || document.body;
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="${d}"/></svg>`;
const fs = document.createElement('button');
fs.type = 'button';
fs.className = 'road__fs';
fs.setAttribute('aria-label', 'Full screen');
fs.innerHTML = svg('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5');
fs.addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.().catch(() => {});
});
const snd = document.createElement('button');
snd.type = 'button';
snd.className = 'road__sound';
const paint = () => {
  snd.setAttribute('aria-pressed', String(isMuted()));
  snd.setAttribute('aria-label', isMuted() ? 'Sound off · tap to turn it on' : 'Sound on · tap to turn it off');
  snd.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="${isMuted() ? 'M16 9.5l5 5M21 9.5l-5 5' : 'M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11'}"/></svg>`;
};
paint();
snd.addEventListener('click', () => {
  setMuted(!isMuted());
  paint();
});
road.append(fs, snd);

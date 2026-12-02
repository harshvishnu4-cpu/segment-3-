// Segments (design.md 6.1 and 7.4): ten planets on five orbits, drawn with
// three.js. One segment is open; the others are "Coming soon".
import '../offline.js';
import * as THREE from '../../lib/three.module.min.js';
import { gsap } from '../../lib/gsap.min.js';
import { reducedMotion } from '../ui/motion.js';
import { STAGES, COVER_KEY, readProgress } from '../path/stages.js';

const RM = reducedMotion();
const $ = (id) => document.getElementById(id);

// ---- the segments ----
const OPEN = 2; // the segment chosen when the page loads (Segment 3)
// Segments that can be opened, by index. Segment 7 is its own site in the next folder.
const READY = {
  2: { name: 'Ask Again', href: './path.html' },
  6: { name: 'Meet Meera', href: '../Segment%207%20site/index.html', external: true, doneKey: 'segment7.done' },
};
const SEGMENTS = Array.from({ length: 10 }, (_, i) => ({
  num: String(i + 1).padStart(2, '0'),
  name: `Segment ${i + 1}`,
  href: null,
  ...READY[i],
}));
const doneCount = STAGES.filter((s) => readProgress()[s.id] === 'done').length;
function externalDone(s) {
  try {
    return localStorage.getItem(s.doneKey) === '1';
  } catch {
    return false;
  }
}

// ---- scene settings (design.md 6.1) ----
const PAGE = 0xf3f4f6;
const RADII = [3.9, 4.85, 5.8, 6.75, 7.7];
const PLANETS = [[2, 0.92], [0, 0.64], [3, 0.8], [1, 0.58], [4, 0.82], [0, 0.56], [3, 0.64], [1, 0.72], [4, 0.6], [2, 0.66]];
const PALE = [0xfcf1d2, 0xe2f2fb, 0xf7e4f9, 0xdcf5e5];
const CHOSEN = [0xfde8b0, 0xd3eefa, 0xf3d3f6, 0xc6f1d5];
const TRAIL_POINTS = 22;
const TRAIL_ARC = 0.62;

const sceneBox = $('scene');
const canvas = $('orbit');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 100);
const CAM = new THREE.Vector3(0, 20.6, 12.3);
camera.up.set(0, 0, -1);
scene.add(new THREE.AmbientLight(0xffffff, 0.93 * Math.PI));
const sun = new THREE.DirectionalLight(0xffffff, 0.12 * Math.PI);
sun.position.set(-5, 10, -5);
scene.add(sun);

// orbits
RADII.forEach((r, o) => {
  const pts = Array.from({ length: 129 }, (_, k) => new THREE.Vector3(Math.cos((k / 128) * Math.PI * 2) * r, 0, Math.sin((k / 128) * Math.PI * 2) * r));
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: o === PLANETS[OPEN][0] ? 0x9aa0ab : 0xcfd3da }));
  scene.add(line);
});

// stars
{
  const pos = new Float32Array(240 * 3);
  for (let i = 0; i < 240; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const d = 2 + Math.random() * 13;
    pos.set([Math.cos(a) * d, -(3 + Math.random() * 7), Math.sin(a) * d], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  var stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xb3b8c2, size: 0.1, transparent: true, opacity: 0.75 }));
  scene.add(stars);
}

// planets, trails, number buttons
const labels = $('labels');
const page = new THREE.Color(PAGE);
const planets = PLANETS.map(([orbit, size], i) => {
  const open = !!SEGMENTS[i].href;
  const mat = new THREE.MeshLambertMaterial({ color: open ? 0x1d1f25 : PALE[i % 4] });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(size, 40, 28), mat);
  scene.add(mesh);

  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL_POINTS * 3), 3));
  const cols = new Float32Array(TRAIL_POINTS * 3);
  const base = new THREE.Color(open ? 0x2fae62 : 0x9aa0ab);
  for (let k = 0; k < TRAIL_POINTS; k += 1) base.clone().lerp(page, k / (TRAIL_POINTS - 1)).toArray(cols, k * 3);
  tg.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const trail = new THREE.Line(tg, new THREE.LineBasicMaterial({ vertexColors: true }));
  scene.add(trail);

  let ring = null;
  let moon = null;
  if (open) {
    ring = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.05, 12, 80), new THREE.MeshBasicMaterial({ color: 0x2fae62 }));
    ring.rotation.x = Math.PI / 2;
    moon = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), new THREE.MeshBasicMaterial({ color: 0x2fae62 }));
    scene.add(ring, moon);
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `seg__num${open ? ' is-open' : ''}`;
  btn.textContent = SEGMENTS[i].num;
  btn.setAttribute('aria-label', `Segment ${i + 1}${open ? `: ${SEGMENTS[i].name}` : ', coming soon'}`);
  btn.addEventListener('click', () => choose(i));
  btn.addEventListener('pointerenter', () => (hover = i));
  btn.addEventListener('pointerleave', () => hover === i && (hover = -1));
  labels.append(btn);
  return { orbit, size, mesh, mat, trail, ring, moon, btn, scale: 1, open };
});

// ---- state ----
const view = { rot: 0 };
let chosen = OPEN;
let hover = -1;
let leaving = false;
const pointer = { x: 0, y: 0 };
const lean = { x: 0, z: 0 };

function fillCentre(i) {
  const s = SEGMENTS[i];
  $('c-label').textContent = `Segment ${i + 1}`;
  $('c-name').textContent = s.name;
  const go = $('go');
  go.disabled = !s.href;
  if (s.external) {
    const done = externalDone(s);
    $('c-count').textContent = done ? '1 of 1 stage done' : '0 of 1 stage done';
    $('go-text').textContent = done ? 'Open' : 'Start';
    return;
  }
  $('c-count').textContent = s.href ? `${doneCount} of ${STAGES.length} stages done` : 'Coming soon';
  $('go-text').textContent = !s.href ? 'Coming soon' : doneCount === 0 ? 'Start' : doneCount >= STAGES.length ? 'Open' : 'Continue';
}

function choose(i) {
  if (leaving) return;
  cancelAuto();
  if (i === chosen) return;
  chosen = i;
  planets.forEach((p, k) => {
    if (!p.open) p.mat.color.setHex(k === i ? CHOSEN[k % 4] : PALE[k % 4]);
    p.btn.classList.toggle('is-chosen', k === i);
  });
  // the orbits get a push
  if (!RM) gsap.to(view, { rot: view.rot + 0.35, duration: 0.6, ease: 'back.out(2.5)' });
  fillCentre(i);
  if (!RM) gsap.fromTo('#centre > *', { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' });
}

// ---- auto start (first visit only): the pill fills with green over 5s ----
let auto = null;
function cancelAuto() {
  if (!auto) return;
  auto.kill();
  auto = null;
  gsap.set('#fill', { scaleX: 0 });
  $('hint').textContent = 'Tap a planet to look at a segment.';
}
function startAuto() {
  let seen = true;
  try {
    seen = sessionStorage.getItem('segments.seen') === '1';
    sessionStorage.setItem('segments.seen', '1');
  } catch {
    /* ignore */
  }
  if (seen || RM) return;
  const o = { t: 5 };
  auto = gsap.to(o, {
    t: 0,
    duration: 5,
    ease: 'none',
    onUpdate() {
      gsap.set('#fill', { scaleX: 1 - o.t / 5 });
      $('hint').textContent = `Opening Segment ${OPEN + 1} in ${Math.ceil(o.t)}… tap anywhere to stay.`;
    },
    onComplete() {
      auto = null;
      openSegment();
    },
  });
}

// ---- open the segment: pop, sweep, launch cover, go ----
function openSegment() {
  const s = SEGMENTS[chosen];
  if (!s.href || leaving) return;
  cancelAuto();
  leaving = true;
  const payload = { kicker: `Segment ${chosen + 1}`, title: s.name };
  try {
    // the launch cover is finished by the learning-path page; another site has none
    if (!s.external) sessionStorage.setItem(COVER_KEY, JSON.stringify(payload));
  } catch {
    /* ignore */
  }
  if (RM) {
    location.href = s.href;
    return;
  }
  const cover = $('cover');
  const big = $('big');
  big.textContent = s.num;
  cover.querySelector('.cover__kicker').textContent = payload.kicker;
  cover.querySelector('.cover__title').textContent = payload.title;
  const text = [cover.querySelector('.cover__kicker'), cover.querySelector('.cover__title')];
  const box = big.getBoundingClientRect();
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  const far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 40;
  gsap.set(text, { y: 26, opacity: 0 });
  gsap
    .timeline({ onComplete: () => (location.href = s.href) })
    .to('#centre > *', { y: -8, opacity: 0, duration: 0.18, stagger: 0.03 }, 0)
    .fromTo(big, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.2)' }, 0.18)
    .to(view, { rot: view.rot + 4.2, duration: 0.9, ease: 'power2.inOut' }, 0.18)
    .add(() => {
      cover.hidden = false;
      gsap.set(cover, { clipPath: `circle(0px at ${cx}px ${cy}px)` });
    }, 0.58)
    .to(cover, { clipPath: `circle(${far}px at ${cx}px ${cy}px)`, duration: 0.55, ease: 'power3.in' }, 0.6)
    .to(text, { y: 0, opacity: 1, duration: 0.45, stagger: 0.07, ease: 'power3.out' }, 0.97);
}

$('go').addEventListener('click', (e) => {
  e.stopPropagation();
  openSegment();
});
window.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('#go')) cancelAuto();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') cancelAuto();
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') choose((chosen + 1) % 10);
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') choose((chosen + 9) % 10);
});
sceneBox.addEventListener('pointermove', (e) => {
  const b = sceneBox.getBoundingClientRect();
  pointer.x = ((e.clientX - b.left) / b.width) * 2 - 1;
  pointer.y = ((e.clientY - b.top) / b.height) * 2 - 1;
});
sceneBox.addEventListener('pointerleave', () => (pointer.x = pointer.y = 0));
window.addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  leaving = false;
  $('cover').hidden = true;
  gsap.set(['#cover', '#big', '#centre > *'], { clearProps: 'all' });
});

// ---- layout and the frame loop ----
let W = 1;
let H = 1;
let fit = 1;
function resize() {
  W = sceneBox.clientWidth;
  H = sceneBox.clientHeight;
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  fit = Math.max(1, 1.32 / camera.aspect); // pull back on narrow screens so every orbit fits
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

const v = new THREE.Vector3();
const edge = new THREE.Vector3();
const right = new THREE.Vector3();
const toScreen = (vec) => {
  vec.project(camera);
  return [(vec.x * 0.5 + 0.5) * W, (-vec.y * 0.5 + 0.5) * H];
};
let last = performance.now();
let moonAngle = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!RM && !leaving) view.rot += dt * 0.05;
  if (!RM) {
    stars.rotation.y += dt * 0.012;
    moonAngle += dt * 1.1;
    lean.x += (pointer.x * 1.5 - lean.x) * Math.min(1, dt * 3);
    lean.z += (pointer.y * 1.5 - lean.z) * Math.min(1, dt * 3);
  }
  camera.position.set(CAM.x * fit + lean.x, CAM.y * fit, CAM.z * fit + lean.z);
  camera.lookAt(0, 0, 0.5);
  camera.updateMatrixWorld();
  right.setFromMatrixColumn(camera.matrixWorld, 0);

  planets.forEach((p, i) => {
    const a = i * 2.4 + 0.6 + view.rot * (1.25 - p.orbit * 0.14); // inner orbits move faster
    const r = RADII[p.orbit];
    p.mesh.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    const target = i === chosen && !p.open ? 1.22 : hover === i ? 1.1 : 1;
    p.scale += (target - p.scale) * Math.min(1, dt * 10);
    p.mesh.scale.setScalar(p.scale);

    const pos = p.trail.geometry.attributes.position;
    for (let k = 0; k < TRAIL_POINTS; k += 1) {
      const ta = a - (k / (TRAIL_POINTS - 1)) * TRAIL_ARC;
      pos.setXYZ(k, Math.cos(ta) * r, 0, Math.sin(ta) * r);
    }
    pos.needsUpdate = true;

    if (p.ring) {
      p.ring.position.copy(p.mesh.position);
      p.moon.position.set(p.mesh.position.x + Math.cos(moonAngle) * 1.42, 0, p.mesh.position.z + Math.sin(moonAngle) * 1.42);
    }

    // number button placed over the planet every frame, sized to the planet
    const [x, y] = toScreen(v.copy(p.mesh.position));
    const [ex] = toScreen(edge.copy(p.mesh.position).addScaledVector(right, p.size * p.scale));
    const d = Math.max(44, Math.abs(ex - x) * 2); // never smaller than a comfortable tap
    p.btn.style.transform = `translate(${x - d / 2}px, ${y - d / 2}px)`;
    p.btn.style.width = p.btn.style.height = `${d}px`;
  });

  // the centre text sits over the middle of the orbits
  const [cx, cy] = toScreen(v.set(0, 0, 0));
  const centre = $('centre');
  centre.style.left = `${cx}px`;
  centre.style.top = `${cy}px`;
  $('big').style.left = `${cx}px`;
  $('big').style.top = `${cy}px`;

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

// ---- arrive ----
resize();
fillCentre(chosen);
planets[OPEN].btn.classList.add('is-chosen');
if (!RM) {
  view.rot = -2.4;
  gsap.to(view, { rot: 0, duration: 1.8, ease: 'power3.out' });
  gsap.from('.seg__head > *', { y: 12, opacity: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' });
  gsap.from(sceneBox, { scale: 0.9, opacity: 0, duration: 0.6, ease: 'power3.out', clearProps: 'transform,opacity' });
  gsap.from('.seg__dock > *', { y: 14, opacity: 0, duration: 0.45, stagger: 0.06, delay: 0.35, ease: 'power3.out', clearProps: 'transform,opacity' });
}
requestAnimationFrame(frame);
gsap.delayedCall(1.2, startAuto);

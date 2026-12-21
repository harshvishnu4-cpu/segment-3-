// Ananya: an animated cut-out that stands upright and turns to the camera, on
// a purple floor ring. The sprite atlas was made with the sprite-gen skill
// (front, side and back views; the left-facing view is the side view mirrored).
// The game picks the view from the way she faces compared with the camera.
import * as THREE from '../../lib/three.module.min.js';
import { C } from './map.js';

const ART = new URL('../assets/art/stage3/', import.meta.url);
const CHAR_UNITS = 1.6;  // her height on the map, head to foot

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image failed: ' + url));
    img.src = url;
  });
}

async function loadAtlas() {
  const res = await fetch(new URL('ananya.json', ART));
  if (!res.ok) throw new Error('no atlas');
  const info = await res.json();
  const image = await loadImage(new URL(info.image, ART).href);
  return { info, image };
}

// A plain drawn stand-in, used only if the atlas files cannot be loaded.
function drawnAtlas() {
  const cw = 96, ch = 176;
  const rows = ['down_idle', 'side_idle', 'up_idle', 'down_walk', 'side_walk', 'up_walk'];
  const canvas = document.createElement('canvas');
  canvas.width = cw * 4; canvas.height = ch * rows.length;
  const g = canvas.getContext('2d');
  const anims = {};
  rows.forEach((name, row) => {
    const walk = name.endsWith('walk');
    const view = name.split('_')[0];
    const n = walk ? 4 : 1;
    anims[name] = { row, frames: [...Array(n).keys()], fps: walk ? 7 : 1 };
    for (let f = 0; f < n; f++) {
      const ox = f * cw + cw / 2, oy = row * ch;
      const swing = walk ? [8, 0, -8, 0][f] : 0;
      const lift = walk && f % 2 ? 3 : 0;
      g.fillStyle = '#3F68B3';
      if (view === 'side') {
        g.fillRect(ox - 6 + swing, oy + 108, 11, 46);
        g.fillRect(ox - 6 - swing, oy + 108, 11, 46);
      } else {
        g.fillRect(ox - 13, oy + 108, 11, 46 - (swing > 0 ? 6 : 0));
        g.fillRect(ox + 2, oy + 108, 11, 46 - (swing < 0 ? 6 : 0));
      }
      g.fillStyle = '#B63A86';
      g.beginPath();
      g.moveTo(ox - 15, oy + 50 - lift); g.lineTo(ox + 15, oy + 50 - lift);
      g.lineTo(ox + 22, oy + 114 - lift); g.lineTo(ox - 22, oy + 114 - lift);
      g.closePath(); g.fill();
      g.fillStyle = view === 'up' ? '#6B3F2A' : '#E0A070';
      g.beginPath(); g.arc(ox, oy + 32 - lift, 17, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#6B3F2A';
      g.beginPath(); g.arc(ox, oy + 27 - lift, 18, Math.PI, 0); g.fill();
      if (view !== 'down') g.fillRect(ox - (view === 'side' ? 20 : 4), oy + 30 - lift, 8, 34);
      g.fillStyle = '#F1DFC4';
      g.fillRect(ox + (view === 'up' ? 6 : -20), oy + 86 - lift, 15, 14);
    }
  });
  return {
    image: canvas,
    info: { sheet: { w: canvas.width, h: canvas.height }, cell: { w: cw, h: ch }, footLine: 156, headLine: 14, anims },
  };
}

export async function createPlayer(scene) {
  let atlas;
  let drawn = false;
  try { atlas = await loadAtlas(); } catch { atlas = drawnAtlas(); drawn = true; }
  const { info, image } = atlas;

  const tex = new THREE.Texture(image);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  // The ending is seen from behind. Keep this one-shot strip separate from
  // the walking atlas, and let a missing optional image fall back to idle.
  let doorTex = null;
  if (!drawn) {
    try {
      const doorImage = await loadImage(new URL('ananya-door.webp', ART).href);
      doorTex = new THREE.Texture(doorImage);
      doorTex.colorSpace = THREE.SRGBColorSpace;
      doorTex.magFilter = THREE.LinearFilter;
      doorTex.minFilter = THREE.LinearFilter;
      doorTex.generateMipmaps = false;
      doorTex.repeat.set(1 / 6, 1);
      doorTex.needsUpdate = true;
    } catch { /* optional art: the original door ending still works */ }
  }
  const cellU = info.cell.w / info.sheet.w;
  const cellV = info.cell.h / info.sheet.h;

  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const card = new THREE.PlaneGeometry(1, 1);
  card.translate(0, info.footLine / info.cell.h - 0.5, 0); // her feet at the origin
  const sprite = new THREE.Mesh(card, mat);
  sprite.rotation.order = 'YXZ';
  sprite.renderOrder = 10;
  const bodyFrac = (info.footLine - info.headLine) / info.cell.h;
  const cellUnits = CHAR_UNITS / bodyFrac;

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.62, 48),
    new THREE.MeshBasicMaterial({ color: C.purple, transparent: true, opacity: 0.95 }),
  );
  ring.rotation.x = -Math.PI / 2;
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.36, 32),
    new THREE.MeshBasicMaterial({ color: C.shadow, transparent: true, opacity: 0.18 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  ring.renderOrder = 2; shadow.renderOrder = 3;
  scene.add(ring, shadow, sprite);

  let animName = '', animTime = 0, mirrored = false, frameShown = -1;
  let leave = 0; // 0 = here, 1 = gone through the door
  let marker = 1; // her ring and shadow: 0 hides them (the ending, as she walks into Room 12)
  let pulse = 0;
  let action = null, actionTime = 0;

  function showFrame(anim, index, mirror) {
    const f = anim.frames[index];
    const key = anim.row * 100 + f + (mirror ? 0.5 : 0);
    if (key === frameShown) return;
    frameShown = key;
    tex.repeat.set(mirror ? -cellU : cellU, cellV);
    tex.offset.set(mirror ? (f + 1) * cellU : f * cellU, 1 - (anim.row + 1) * cellV);
  }

  return {
    drawn,
    get action() { return action; },
    playDoorAction() {
      action = doorTex ? 'door' : null;
      actionTime = 0;
    },
    clearAction() {
      action = null;
      actionTime = 0;
      mat.map = tex;
      frameShown = -1;
      animName = '';
      animTime = 0;
    },
    place(x, z) {
      sprite.position.set(x, 0.05, z);
      ring.position.set(x, 0.062, z);
      shadow.position.set(x, 0.066, z);
    },
    // Called every frame.
    // view: 'up' (seen from behind), 'down' (from the front) or 'side'.
    update(dt, { moving, view, mirror, camYaw, camPitch, still }) {
      const name = view + (moving ? '_walk' : '_idle');
      const anim = info.anims[name];
      if (name !== animName) {
        // Keep the step when only the view changes mid-walk.
        if (!(moving && animName.endsWith('_walk'))) animTime = 0;
        animName = name;
      } else if (!still || moving) animTime += dt;
      mirrored = mirror;
      if (action === 'door' && !still) {
        actionTime += dt;
        // Reach first, hold the push during the swing, then lower the arm.
        const frame = actionTime < 0.10 ? 0 : actionTime < 0.30 ? 1
          : actionTime < 0.55 ? 2 : actionTime < 1.15 ? 3 : actionTime < 1.40 ? 4 : 5;
        mat.map = doorTex;
        doorTex.offset.x = frame / 6;
      } else {
        mat.map = tex;
        showFrame(anim, Math.floor(animTime * anim.fps) % anim.frames.length, mirrored);
      }

      // Upright, turned to the camera; leaning back only when seen from high above.
      sprite.rotation.y = -camYaw;
      sprite.rotation.x = -Math.max(0, camPitch - 0.62) * 0.9;
      const k = 1 - 0.45 * leave;
      sprite.scale.set(cellUnits * (info.cell.w / info.cell.h) * k, cellUnits * k, 1);
      mat.opacity = 1 - leave;
      mat.depthTest = leave === 0; // stays in sight while she goes through the door

      pulse += dt;
      const s = still ? 1 : 1 + 0.04 * Math.sin(pulse * 3.2);
      ring.scale.set(s, s, 1);
      ring.material.opacity = 0.95 * (1 - leave) * marker;
      shadow.material.opacity = 0.18 * (1 - leave) * (0.4 + 0.6 * marker);
    },
    get marker() { return marker; },
    set marker(v) { marker = v; },
    setLeave(v) { leave = v; },
    get leave() { return leave; },
    set leave(v) { leave = v; },
    dispose() {
      scene.remove(ring, shadow, sprite);
      tex.dispose(); mat.dispose(); card.dispose();
      doorTex?.dispose();
      ring.geometry.dispose(); ring.material.dispose();
      shadow.geometry.dispose(); shadow.material.dispose();
    },
  };
}

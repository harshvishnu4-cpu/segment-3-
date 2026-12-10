// The persistent world: one indoor corridor map built from boxes on a grid.
// x grows east (right), z grows south (down). Units are the brief's tile units.
import * as THREE from '../../lib/three.module.min.js';

export const TILE = 0.8; // floor tile size; a corridor is 3 tiles = 2.4 units wide
const WALL_H = 0.8;

export const NODES = {
  START: { x: 0, z: 12 },
  J1: { x: 0, z: 8 },
  J2: { x: 0, z: 4 },
  J3: { x: 0, z: 0 },
  WING: { x: -2, z: 0 }, // short entry into the Classroom Wing (automatic transit)
  J4: { x: -4, z: 0 },
  J5: { x: -8, z: 0 },
  ROOMS: { x: -8, z: -5 },
};
// Floor rectangles [x0, x1, z0, z1]. Every branch joins the main corridor.
const RECTS = [
  [-1.2, 1.2, -4.4, 13.2], // main corridor; runs on north of J3 as a dead end
  [-4.4, 4.4, 10.8, 13.2], // short dead-end branches left and right of START
  [-5.2, -1.2, 6.8, 9.2], // Library (west of J1)
  [1.2, 5.2, 2.8, 5.2], // Canteen (east of J2)
  [-13.2, -1.2, -1.2, 1.2], // Classroom Wing, running west to the Washrooms
  [-5.2, -2.8, 1.2, 4.4], // Store Room (south of J4)
  [-9.2, -6.8, -5.2, -1.2], // room corridor (north of J5)
  [-11.6, -4.4, -6.8, -4.4], // alcove with the three room doors
];
export const ROOMS = [
  { id: '2', label: 'Room 2', x: -10.4 },
  { id: '12', label: 'Room 12', x: -8 },
  { id: '14', label: 'Room 14', x: -5.6 },
];
export const DOOR_Z = -6.8; // the alcove's north wall
// Landmark labels (HTML, revealed during play) and where they sit on the map.
export const SIGNS = {
  Library: { x: -4.6, z: 8 },
  Canteen: { x: 4.6, z: 4 },
  'Classroom Wing': { x: -2.6, z: -1.9 },
  'Store Room': { x: -4, z: 3.8 },
};

const C = { floorA: 0x93a0c6, floorB: 0xa3afd2, wall: 0xfff3e5, cap: 0xd9a05b, door: 0xe89a3c, doorDark: 0xb86f1e, teal: 0x1f7f8c, glass: 0xbfe6f5, green: 0x2fae62, plant: 0x5fae5a, pot: 0xf2e3cf, ground: 0xf3e6d6 };

export function buildMap(scene) {
  const cells = new Set();
  const key = (i, k) => `${i},${k}`;
  const idx = (v) => Math.round(v / TILE);
  for (const [x0, x1, z0, z1] of RECTS) {
    for (let i = idx(x0 + TILE / 2); i <= idx(x1 - TILE / 2); i += 1)
      for (let k = idx(z0 + TILE / 2); k <= idx(z1 - TILE / 2); k += 1) cells.add(key(i, k));
  }
  const has = (i, k) => cells.has(key(i, k));
  const list = [...cells].map((c) => c.split(',').map(Number));
  const lambert = (color, extra) => new THREE.MeshLambertMaterial({ color, ...extra });
  const dummy = new THREE.Object3D();
  const disposables = [];
  const track = (o) => (disposables.push(o), o);

  // ground under everything, so the map sits on a soft cream sheet (wide
  // enough that its edge never shows, even on a very wide, short stage)
  const ground = new THREE.Mesh(track(new THREE.PlaneGeometry(200, 120)), track(lambert(C.ground)));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(-3, -0.06, 3);
  scene.add(ground);

  // floor tiles, two shades in a checker
  const floor = new THREE.InstancedMesh(track(new THREE.BoxGeometry(TILE * 0.97, 0.1, TILE * 0.97)), track(lambert(0xffffff)), list.length);
  const col = new THREE.Color();
  list.forEach(([i, k], n) => {
    dummy.position.set(i * TILE, -0.05, k * TILE);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    floor.setMatrixAt(n, dummy.matrix);
    floor.setColorAt(n, col.setHex((i + k) % 2 ? C.floorA : C.floorB));
  });
  scene.add(floor);

  // low cutaway walls on every open edge, with a wooden cap
  const edges = [];
  for (const [i, k] of list) {
    if (!has(i, k - 1)) edges.push([i * TILE, k * TILE - TILE / 2, 0]);
    if (!has(i, k + 1)) edges.push([i * TILE, k * TILE + TILE / 2, 0]);
    if (!has(i - 1, k)) edges.push([i * TILE - TILE / 2, k * TILE, Math.PI / 2]);
    if (!has(i + 1, k)) edges.push([i * TILE + TILE / 2, k * TILE, Math.PI / 2]);
  }
  const instanced = (geo, material, y) => {
    const mesh = new THREE.InstancedMesh(track(geo), track(material), edges.length);
    edges.forEach(([x, z, r], n) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, r, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(n, dummy.matrix);
    });
    scene.add(mesh);
  };
  instanced(new THREE.BoxGeometry(TILE + 0.14, WALL_H, 0.14), lambert(C.wall), WALL_H / 2);
  instanced(new THREE.BoxGeometry(TILE + 0.16, 0.07, 0.2), lambert(C.cap), WALL_H + 0.035);

  const box = (w, h, d, color, x, y, z, extra) => {
    const m = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), track(lambert(color, extra)));
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  };
  // the three room doors on the alcove's north wall
  const doors = {};
  for (const room of ROOMS) {
    box(1.5, 1.5, 0.2, C.doorDark, room.x, 0.75, DOOR_Z - 0.02);
    doors[room.id] = box(1.2, 1.3, 0.24, C.door, room.x, 0.67, DOOR_Z + 0.02);
  }
  // a plain door at the end of each side branch (its name is revealed in HTML)
  const sideDoor = (x, z, alongX) => {
    box(alongX ? 0.2 : 1.5, 1.3, alongX ? 1.5 : 0.2, C.doorDark, x, 0.65, z);
    box(alongX ? 0.24 : 1.2, 1.1, alongX ? 1.2 : 0.24, C.teal, x, 0.57, z);
  };
  sideDoor(-5.2, 8, true); // Library
  sideDoor(5.2, 4, true); // Canteen
  sideDoor(-4, 4.4, false); // Store Room
  sideDoor(-13.2, 0, true); // Washrooms (label stays hidden)
  // windows at the dead ends
  for (const [x, z, alongX] of [[0, -4.4, false], [-4.4, 12, true], [4.4, 12, true]]) {
    box(alongX ? 0.18 : 1.5, 0.7, alongX ? 1.5 : 0.18, C.teal, x, 0.75, z);
    box(alongX ? 0.22 : 1.2, 0.46, alongX ? 1.2 : 0.22, C.glass, x, 0.75, z, { emissive: 0x9fd6ec, emissiveIntensity: 0.3 });
  }
  // very few props: a plant in three corners
  const potGeo = track(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 8));
  const leafGeo = track(new THREE.ConeGeometry(0.32, 0.8, 6));
  const potMat = track(lambert(C.pot));
  const leafMat = track(lambert(C.plant));
  for (const [x, z] of [[0.78, 12.8], [-12.7, -0.78], [-4.85, -6.35]]) {
    const pot = new THREE.Mesh(potGeo, potMat);
    pot.position.set(x, 0.15, z);
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(x, 0.68, z);
    scene.add(pot, leaf);
  }

  return {
    hasFloor: (x, z) => has(idx(x), idx(z)),
    glowDoor(id) {
      doors[id].material.color.setHex(C.green);
      doors[id].material.emissive.setHex(0x2fae62);
      doors[id].material.emissiveIntensity = 0.45;
    },
    resetDoors() {
      for (const d of Object.values(doors)) {
        d.material.color.setHex(C.door);
        d.material.emissive.setHex(0x000000);
      }
    },
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

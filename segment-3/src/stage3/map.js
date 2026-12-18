// The building: plan, places, sign positions, colours, and the 3D map itself.
// x grows to the east, z grows to the south. One floor tile is 0.8 units.
//
// It is built as a real indoor corridor: full-height walls with a skirting and
// a wood trim line, a ceiling with light panels, windows, doors and a few
// furnishings from the theme picture. Walls, ceiling and windows are drawn on
// their inside face only, so a camera that ends up outside a wall (or above
// the building) looks straight in, like a cut-away model.
import * as THREE from '../../lib/three.module.min.js';
import { gsap } from '../../lib/gsap.min.js';

export const TILE = 0.8;
const COL0 = 16; // column whose centre is x = 0 (main corridor)
const ROW0 = 8;  // row whose centre is z = 0 (Classroom Wing)

// Floor areas, in tile columns and rows (inclusive).
export const RECTS = [
  { name: 'main',     c0: 15, c1: 17, r0: 3,  r1: 24 },
  { name: 'start',    c0: 11, c1: 21, r0: 22, r1: 24 },
  { name: 'library',  c0: 10, c1: 14, r0: 17, r1: 19 },
  { name: 'canteen',  c0: 18, c1: 22, r0: 12, r1: 14 },
  { name: 'wing',     c0: 0,  c1: 14, r0: 7,  r1: 9 },
  { name: 'store',    c0: 10, c1: 12, r0: 10, r1: 13 },
  // Five tiles wide (the others are three), so all three room doors can be
  // seen from inside it without lifting the camera above the walls.
  { name: 'roomCorr', c0: 4,  c1: 8,  r0: 2,  r1: 6 },
  { name: 'alcove',   c0: 2,  c1: 10, r0: 0,  r1: 2 },
];

export const NODES = {
  START: { x: 0, z: 12 },
  J1: { x: 0, z: 8 },
  J2: { x: 0, z: 4 },
  J3: { x: 0, z: 0 },
  WING: { x: -2, z: 0 },
  J4: { x: -4, z: 0 },
  J5: { x: -8, z: 0 },
  ROOMS: { x: -8, z: -5 },
};

export const ROOMS = [
  { id: '2', label: 'Room 2', x: -10.4, z: -6.8 },
  { id: '12', label: 'Room 12', x: -8, z: -6.8 },
  { id: '14', label: 'Room 14', x: -5.6, z: -6.8 },
];

// Where each landmark's name pill floats (y is height above the floor).
export const SIGNS = {
  'Library': { x: -5.1, y: 2.5, z: 8 },
  'Canteen': { x: 5.1, y: 2.5, z: 4 },
  'Classroom Wing': { x: -4, y: 2.5, z: -1.15 },
  'Store Room': { x: -4, y: 2.5, z: 4.3 },
};

// Colours as set in code (the scene's lighting shifts them a little on screen).
export const C = {
  ground: 0xFFF3DC, // drawn unlit, so the floor outside the building meets the sky with no line
  tileDark: 0x98A4CB,
  tileLight: 0xA5B0D4,
  grout: 0xC6CEE6,
  wall: 0xFDE6D0,
  wallHigh: 0xFFF1E2,
  cap: 0xD9A05B,
  capShade: 0xB9803F,
  skirting: 0x8D99C2,
  ceiling: 0xFFF7EC,
  door: 0xE89A3C,
  doorFrame: 0xB86F1E,
  doorFound: 0x2FAE62,
  teal: 0x1F7F8C,
  glass: 0xBFE6F5,
  leaf: 0x5FAE5A,
  pot: 0xF2E3CF,
  purple: 0x8A4FB0,
  shadow: 0x20334A,
  cushion: 0xFBEBDD,
  benchWood: 0xE2A244,
  paper: 0xFFF6DD,
  lilac: 0xD9C7F2,
};

// ── Floor lookup ───────────────────────────────────────────────────────
const floor = new Set();
for (const r of RECTS) {
  for (let c = r.c0; c <= r.c1; c++) for (let row = r.r0; row <= r.r1; row++) floor.add(c + ',' + row);
}
const tileAt = (c, r) => floor.has(c + ',' + r);
const colOf = (x) => Math.round(x / TILE) + COL0;
const rowOf = (z) => Math.round(z / TILE) + ROW0;
const xOf = (c) => (c - COL0) * TILE;
const zOf = (r) => (r - ROW0) * TILE;

export function hasFloor(x, z) {
  return tileAt(colOf(x), rowOf(z));
}

// Can Ananya stand here? Her footprint is a square of half-width m.
export function canStand(x, z, m = 0.5) {
  for (const dx of [-m, 0, m]) for (const dz of [-m, 0, m]) if (!hasFloor(x + dx, z + dz)) return false;
  return true;
}

export const floorTileCount = () => floor.size;

export const WALL_H = 3.0;
const ART = new URL('../assets/art/stage3/props/', import.meta.url);
// Door, window and furniture pictures were drawn in the theme's style with the
// sprite-gen skill; their pixel sizes are in props.json beside them.
const LEAF_W = 1.08, LEAF_H = 2.08; // a door

// ── Painted surfaces ───────────────────────────────────────────────────
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
function canvasTexture(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
// A wall from floor to ceiling: skirting, wall colour, a wood trim line, a paler band above.
function wallTexture() {
  return canvasTexture(8, 512, (g, w, h) => {
    const y = (units) => h - (units / WALL_H) * h;
    g.fillStyle = hex(C.wallHigh); g.fillRect(0, 0, w, h);
    g.fillStyle = hex(C.wall); g.fillRect(0, y(2.5), w, h);
    g.fillStyle = hex(C.cap); g.fillRect(0, y(2.62), w, y(2.5) - y(2.62));
    g.fillStyle = hex(C.capShade); g.fillRect(0, y(2.5) - 3, w, 3);
    g.fillStyle = hex(C.skirting); g.fillRect(0, y(0.2), w, h);
    g.fillStyle = '#7682AD'; g.fillRect(0, y(0.2), w, 3);
  });
}
// A soft pool of light on the floor under each ceiling light.
function glowTexture() {
  return canvasTexture(64, 64, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,0.85)'); r.addColorStop(0.5, 'rgba(255,255,255,0.28)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
}
// What is seen through a room's doorway once its door is open: a lit office.
function roomTexture() {
  return canvasTexture(192, 352, (g, w, h) => {
    g.fillStyle = '#FFEBD3'; g.fillRect(0, 0, w, h);                 // far wall
    g.fillStyle = hex(C.cap); g.fillRect(0, 44, w, 9);
    g.fillStyle = hex(C.teal); g.fillRect(46, 78, 100, 24);          // a sign on the wall
    g.fillStyle = '#FFFFFF'; g.fillRect(58, 87, 76, 6);
    g.fillStyle = '#A3AFD2'; g.fillRect(0, 262, w, 90);              // floor
    g.fillStyle = hex(C.skirting); g.fillRect(0, 252, w, 10);
    g.fillStyle = '#C98A3C'; g.fillRect(34, 196, 124, 92);           // a desk
    g.fillStyle = '#E2A244'; g.fillRect(28, 186, 136, 14);
    g.fillStyle = '#3A3F4A'; g.fillRect(76, 150, 40, 30); g.fillRect(92, 180, 8, 8); // a monitor
    const glow = g.createRadialGradient(w / 2, 150, 10, w / 2, 150, 260);
    glow.addColorStop(0, 'rgba(255,246,214,0.55)'); glow.addColorStop(1, 'rgba(255,246,214,0)');
    g.fillStyle = glow; g.fillRect(0, 0, w, h);
  });
}
// ── Build ──────────────────────────────────────────────────────────────
export function buildMap(scene) {
  const group = new THREE.Group();
  scene.add(group);
  const lambert = (color, extra) => new THREE.MeshLambertMaterial({ color, ...extra });
  const box = new THREE.BoxGeometry(1, 1, 1);
  const dummy = new THREE.Object3D();

  function instanced(geometry, material, items) {
    const mesh = new THREE.InstancedMesh(geometry, material, items.length);
    items.forEach((it, i) => {
      dummy.position.set(it.p[0], it.p[1], it.p[2]);
      dummy.scale.set(it.s ? it.s[0] : 1, it.s ? it.s[1] : 1, it.s ? it.s[2] : 1);
      dummy.rotation.set(it.rx || 0, it.ry || 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      if (it.c !== undefined) mesh.setColorAt(i, new THREE.Color(it.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  }
  function part(color, size, pos, parent = group, extra) {
    const m = new THREE.Mesh(box, lambert(color, extra));
    m.scale.set(size[0], size[1], size[2]);
    m.position.set(pos[0], pos[1], pos[2]);
    parent.add(m);
    return m;
  }

  // Ground outside the building
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: C.ground }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(-3, -0.052, 3.5);
  ground.userData.floor = true;
  group.add(ground);

  // Floor tiles (two close blues, pale grout between), walls and ceiling
  const tiles = [], grout = [], walls = [], ceiling = [];
  for (const key of floor) {
    const [c, r] = key.split(',').map(Number);
    const x = xOf(c), z = zOf(r);
    tiles.push({ p: [x, 0, z], s: [0.78, 0.1, 0.78], c: (c + r) % 2 === 0 ? C.tileDark : C.tileLight });
    grout.push({ p: [x, -0.02, z], s: [TILE, 0.02, TILE] });
    ceiling.push({ p: [x, WALL_H, z], rx: Math.PI / 2 });
    // One wall panel on every open edge, facing into the corridor.
    if (!tileAt(c, r - 1)) walls.push({ p: [x, WALL_H / 2, z - TILE / 2], ry: 0 });
    if (!tileAt(c, r + 1)) walls.push({ p: [x, WALL_H / 2, z + TILE / 2], ry: Math.PI });
    if (!tileAt(c - 1, r)) walls.push({ p: [x - TILE / 2, WALL_H / 2, z], ry: Math.PI / 2 });
    if (!tileAt(c + 1, r)) walls.push({ p: [x + TILE / 2, WALL_H / 2, z], ry: -Math.PI / 2 });
  }
  instanced(box, lambert(0xffffff), tiles).userData.floor = true;
  instanced(box, lambert(C.grout), grout).userData.floor = true;
  instanced(new THREE.PlaneGeometry(TILE, WALL_H), lambert(0xffffff, { map: wallTexture() }), walls);
  instanced(new THREE.PlaneGeometry(TILE, TILE), new THREE.MeshBasicMaterial({ color: C.ceiling }), ceiling);

  // Ceiling lights down the middle of every corridor, each with a pool of light on the floor
  const lit = new Set();
  const everyOther = (from, to, add) => { for (let i = from; i <= to; i += 2) add(i); };
  everyOther(4, 24, (r) => lit.add('16,' + r));   // main corridor
  everyOther(11, 21, (c) => lit.add(c + ',23'));  // start corridor
  everyOther(10, 14, (c) => lit.add(c + ',18'));  // Library branch
  everyOther(18, 22, (c) => lit.add(c + ',13'));  // Canteen branch
  everyOther(0, 14, (c) => lit.add(c + ',8'));    // Classroom Wing
  everyOther(11, 13, (r) => lit.add('11,' + r));  // Store Room branch
  everyOther(3, 5, (r) => { lit.add('5,' + r); lit.add('7,' + r); }); // room corridor
  everyOther(2, 10, (c) => lit.add(c + ',1'));    // room alcove
  const lamps = [], pools = [];
  for (const key of lit) {
    const [c, r] = key.split(',').map(Number);
    lamps.push({ p: [xOf(c), WALL_H - 0.012, zOf(r)], rx: Math.PI / 2 });
    pools.push({ p: [xOf(c), 0.056, zOf(r)], rx: -Math.PI / 2 });
  }
  instanced(new THREE.PlaneGeometry(0.72, 0.34), new THREE.MeshBasicMaterial({ color: 0xffffff }), lamps);
  const poolMesh = instanced(new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, opacity: 0.5, depthWrite: false }), pools);
  poolMesh.renderOrder = 0;
  poolMesh.userData.floor = true;

  // ── Illustrated pictures ──────────────────────────────────────────────
  const loader = new THREE.TextureLoader();
  function art(name, onLoad) {
    const t = loader.load(new URL(name + '.webp', ART).href, onLoad);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  const picMat = (name) => new THREE.MeshBasicMaterial({ map: art(name), alphaTest: 0.5 });

  // Things on the walls. `face` is the direction the front looks toward.
  const ROT = { S: 0, E: Math.PI / 2, N: Math.PI, W: -Math.PI / 2 };
  function mount(x, z, face) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ROT[face];
    group.add(g);
    return g;
  }
  // A flat picture on a wall, visible from inside the corridor only.
  function picture(material, w, h, x, y, z, face) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    const g = mount(x, z, face);
    m.position.set(0, y, 0.014);
    g.add(m);
    return m;
  }
  // A cabinet against a wall: a box with its picture on the front.
  function cabinet(name, w, h, d, side, x, z, face) {
    const plain = lambert(side);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [plain, plain, plain, plain, picMat(name), plain]);
    const g = mount(x, z, face);
    m.position.set(0, h / 2 + 0.05, d / 2);
    g.add(m);
  }
  // A free-standing thing drawn as an upright cut-out that turns to the camera.
  const standing = [];
  function cutout(name, w, h, x, z) {
    const geo = new THREE.PlaneGeometry(w, h);
    geo.translate(0, h / 2, 0);
    const m = new THREE.Mesh(geo, picMat(name));
    m.position.set(x, 0.05, z);
    group.add(m);
    standing.push(m);
  }

  // ── Doors ─────────────────────────────────────────────────────────────
  function doorFrame(g, color) {
    for (const sx of [-1, 1]) part(color, [0.13, LEAF_H + 0.13, 0.12], [sx * (LEAF_W / 2 + 0.065), (LEAF_H + 0.13) / 2, 0.06], g);
    part(color, [LEAF_W + 0.26, 0.13, 0.12], [0, LEAF_H + 0.065, 0.06], g);
  }
  // A room door hangs on a hinge at its right edge, so it can swing open into
  // the room. Behind it is a picture of the room, seen once the door is open.
  const insideMat = new THREE.MeshBasicMaterial({ map: roomTexture() });
  const doorArt = art('door');
  function roomDoor(x, z) {
    const g = mount(x, z, 'S');
    doorFrame(g, C.doorFrame);
    const inside = new THREE.Mesh(new THREE.PlaneGeometry(LEAF_W, LEAF_H), insideMat);
    inside.position.set(0, LEAF_H / 2, 0.02);
    g.add(inside);
    const hinge = new THREE.Group();
    hinge.position.set(LEAF_W / 2, 0, 0.06);
    g.add(hinge);
    const slab = part(0xD98324, [LEAF_W, LEAF_H, 0.05], [-LEAF_W / 2, LEAF_H / 2, 0], hinge);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(LEAF_W, LEAF_H), new THREE.MeshBasicMaterial({ map: doorArt }));
    front.position.set(-LEAF_W / 2, LEAF_H / 2, 0.027);
    hinge.add(front);
    // Only what shows through the doorway is drawn once the door has swung past the wall.
    const doorway = [
      new THREE.Plane(new THREE.Vector3(1, 0, 0), -(x - LEAF_W / 2)),
      new THREE.Plane(new THREE.Vector3(-1, 0, 0), x + LEAF_W / 2),
      new THREE.Plane(new THREE.Vector3(0, -1, 0), LEAF_H),
    ];
    return { hinge, slab, front, doorway };
  }
  const tealDoor = picMat('door-teal');
  function sideDoor(x, z, face) {
    const g = mount(x, z, face);
    doorFrame(g, 0x17666F);
    part(C.teal, [LEAF_W, LEAF_H, 0.05], [0, LEAF_H / 2, 0.06], g);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(LEAF_W, LEAF_H), tealDoor);
    front.position.set(0, LEAF_H / 2, 0.087);
    g.add(front);
  }

  const doors = {};
  for (const room of ROOMS) doors[room.id] = roomDoor(room.x, room.z);
  sideDoor(-5.2, 8, 'E');    // Library
  sideDoor(5.2, 4, 'W');     // Canteen
  sideDoor(-4, 4.4, 'N');    // Store Room
  sideDoor(-13.2, 0, 'E');   // Washrooms

  // ── A framed opening at every turning ─────────────────────────────────
  // The wood trim line carries across as a beam, with a post each side.
  function opening(x, z, runs, w = 2.4) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    if (runs === 'z') g.rotation.y = Math.PI / 2;
    group.add(g);
    part(C.wallHigh, [w, WALL_H - 2.74, 0.12], [0, (WALL_H + 2.74) / 2, 0], g);
    part(C.cap, [w, 0.12, 0.18], [0, 2.68, 0], g);
    for (const sx of [-1, 1]) part(C.cap, [0.1, 2.62, 0.18], [sx * (w / 2 - 0.05), 1.31, 0], g);
  }
  opening(0, 10.8, 'x');     // start corridor → main corridor
  opening(-1.2, 8, 'z');     // → Library branch
  opening(1.2, 4, 'z');      // → Canteen branch
  opening(-1.2, 0, 'z');     // → Classroom Wing
  opening(-4, 1.2, 'x');     // → Store Room branch
  opening(-8, -1.2, 'x', 4); // → room corridor (wider)

  // ── Windows along the outside walls ───────────────────────────────────
  const glassMat = new THREE.MeshBasicMaterial({ map: art('window') });
  const win = (x, z, face) => picture(glassMat, 1.4, 1.94, x, 1.5, z, face);
  win(0, -4.4, 'S');                             // the end of the main corridor
  win(-4.4, 12, 'E'); win(4.4, 12, 'W');         // both ends of the start corridor
  win(-2.6, 13.2, 'N'); win(0, 13.2, 'N'); win(2.6, 13.2, 'N'); // start corridor, south wall
  win(1.2, 9.5, 'W'); win(1.2, 7.4, 'W');        // main corridor, east wall
  win(1.2, 1.0, 'W'); win(1.2, -1.2, 'W'); win(1.2, -3.3, 'W');
  win(-11.4, 1.2, 'N'); win(-9.4, 1.2, 'N'); win(-6.6, 1.2, 'N'); // Classroom Wing, south wall
  win(-11.6, -5.6, 'E'); win(-4.4, -5.6, 'W');   // room alcove, both ends
  win(3.9, 2.8, 'S'); win(-3.7, 6.8, 'S');       // Canteen and Library branches

  // ── On the walls: notice boards, clock, certificates ──────────────────
  const boardMat = picMat('notice-board'), certMat = picMat('certificate'), clockMat = picMat('clock');
  picture(boardMat, 1.5, 1.23, 2.95, 1.6, 10.8, 'S');
  picture(clockMat, 0.6, 0.61, 1.72, 2.05, 10.8, 'S');
  picture(boardMat, 1.5, 1.23, -5.05, 1.6, -1.2, 'S');
  for (const [x, z, face] of [[-3.3, 10.8, 'S'], [-2.3, 10.8, 'S'], [-1.2, 2.5, 'E'], [-1.2, 1.85, 'E'], [-3.75, -1.2, 'S'], [-11.4, -1.2, 'S'], [-10.6, -1.2, 'S']]) {
    picture(certMat, 0.54, 0.56, x, 1.85, z, face);
  }

  // ── Furniture ─────────────────────────────────────────────────────────
  cabinet('lockers', 1.5, 1.57, 0.34, 0x5F8FA6, -1.2, 5.7, 'E');
  cabinet('lockers', 1.5, 1.57, 0.34, 0x5F8FA6, -1.2, 4.1, 'E');
  cabinet('lockers', 1.5, 1.57, 0.34, 0x5F8FA6, -2.4, -1.2, 'S');
  cabinet('lockers', 1.5, 1.57, 0.34, 0x5F8FA6, -12.3, -1.2, 'S');
  cabinet('trophies', 1.3, 1.35, 0.34, 0xB9772A, -1.2, -2.9, 'E');
  cabinet('lockers', 1.5, 1.57, 0.34, 0x5F8FA6, -10.0, -2.8, 'E');   // room corridor
  picture(certMat, 0.54, 0.56, -6.0, 1.85, -2.5, 'W');
  picture(certMat, 0.54, 0.56, -6.0, 1.85, -3.2, 'W');
  cutout('plant', 0.8, 1.3, 4.0, 11.2);
  cutout('plant', 0.8, 1.3, -4.0, 11.25);
  cutout('plant', 0.8, 1.3, -12.75, -0.8);
  cutout('plant', 0.8, 1.3, -4.8, -6.4);
  cutout('plant', 0.8, 1.3, 0.75, -4.0);
  cutout('cooler', 0.46, 1.22, 0.92, 5.75);
  cutout('bin', 0.46, 0.64, -0.92, 10.35);
  cutout('bin', 0.46, 0.64, -12.8, 0.85);

  // A cushioned bench
  {
    const g = mount(-2.8, 10.8, 'S');
    part(C.benchWood, [1.5, 0.08, 0.5], [0, 0.3, 0.33], g);
    part(C.cushion, [1.36, 0.13, 0.42], [0, 0.4, 0.34], g);
    part(C.cushion, [1.36, 0.4, 0.1], [0, 0.68, 0.13], g);
    for (const sx of [-0.72, 0.72]) {
      part(C.benchWood, [0.08, 0.56, 0.5], [sx, 0.32, 0.33], g);
      part(C.benchWood, [0.1, 0.06, 0.54], [sx, 0.62, 0.33], g);
    }
  }

  // Lighting: soft, even daylight with a warm sun from the upper left
  scene.add(new THREE.HemisphereLight(0xffffff, 0xE8DCCB, 2.5));
  const sun = new THREE.DirectionalLight(0xFFF1DC, 1.6);
  sun.position.set(-8, 14, 6);
  scene.add(sun);

  // Room 12's door: it turns green when found, and swings open in the ending.
  const door12 = doors['12'];
  const plainFront = door12.front.material;
  const foundFront = new THREE.MeshBasicMaterial({ color: C.doorFound });
  // The green door is the same picture with its colour changed.
  loader.load(new URL('door.webp', ART).href, (t) => {
    const img = t.image;
    foundFront.map = canvasTexture(img.width, img.height, (g, w, h) => {
      g.drawImage(img, 0, 0);
      g.globalCompositeOperation = 'hue';
      g.fillStyle = hex(C.doorFound); g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(img, 0, 0);
    });
    foundFront.color.set(0xffffff);
    foundFront.needsUpdate = true;
  });
  let swing = null;
  const OPEN = 1.4; // radians: far enough to walk through, with the door still in view inside the room

  // While the door is open it is drawn over the room picture and cut to the
  // doorway, so it is seen inside the room from any angle.
  function throughDoorway(on) {
    for (const m of [door12.slab.material, plainFront, foundFront]) {
      m.depthTest = !on; m.depthWrite = !on;
      m.clippingPlanes = on ? door12.doorway : null;
      m.needsUpdate = true;
    }
    door12.slab.renderOrder = on ? 5 : 0;
    door12.front.renderOrder = on ? 6 : 0;
  }

  return {
    group,
    setRoomFound(found) {
      door12.front.material = found ? foundFront : plainFront;
      door12.slab.material.color.set(found ? C.doorFound : 0xD98324);
    },
    // The game's cut-away (game.js, updateCut): everything standing (walls,
    // frames, ceiling, pictures, furniture) is cut by the plane; the floor is
    // not, as it never hides her.
    cutAway(plane) {
      group.traverse((o) => {
        if (!o.isMesh || o.userData.floor) return;
        for (const m of [].concat(o.material)) { m.clippingPlanes = [plane]; m.needsUpdate = true; }
      });
    },
    // Called every frame: free-standing cut-outs turn to face the camera.
    update(camYaw) { for (const m of standing) m.rotation.y = -camYaw; },
    // Room 12's door swings open into the room.
    openDoor(seconds) {
      swing?.kill();
      throughDoorway(true);
      if (seconds <= 0) { door12.hinge.rotation.y = -OPEN; return; }
      swing = gsap.to(door12.hinge.rotation, { y: -OPEN, duration: seconds, ease: 'power2.inOut' });
    },
    closeDoor() {
      swing?.kill(); swing = null;
      door12.hinge.rotation.y = 0;
      throughDoorway(false);
    },
    doorOpen: () => Math.abs(door12.hinge.rotation.y),
  };
}

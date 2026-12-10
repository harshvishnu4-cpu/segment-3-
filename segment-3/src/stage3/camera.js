// Orthographic camera, fixed north-up, about 60 degrees above the ground.
// It never rotates: it only slides after a target point and changes its framing.
// frame() is the everyday follow (quick, springy). glide() is a timed, eased
// move for the ending's camera shots (push in, pan across the route).
// A framing may ask for a smallest scale (minPx: pixels per map unit). On a
// short or narrow stage (a phone, under the lesson's instruction panel and
// feedback bar) the camera then closes in instead of shrinking the map, so the
// arrows stay clear of the portrait and the room boards stay apart. The scale
// is blended along with the framing, so the camera never jumps.
import * as THREE from '../../lib/three.module.min.js';

const ELEVATION = (60 * Math.PI) / 180;
const DIST = 40;

const OFFSET = new THREE.Vector3(0, Math.sin(ELEVATION) * DIST, Math.cos(ELEVATION) * DIST);

export function createCamera() {
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const target = new THREE.Vector3(0, 0, 12);
  const want = new THREE.Vector3(0, 0, 12);
  let half = 12; // half the visible height, in world units
  let wantHalf = 12;
  let minPx = 0; // smallest pixels per world unit (0: no floor)
  let wantMinPx = 0;
  let aspect = 16 / 9;
  let pxH = 0; // the stage's height in pixels (0: unknown)
  const v = new THREE.Vector3();
  let shot = null; // a glide in progress: { from, fromHalf, to, toHalf, t, dur, resolve }
  const from = new THREE.Vector3();

  function apply() {
    // on narrow screens keep at least the same width in view as a 4:3 screen would
    let h = Math.max(half, (half * 1.25) / aspect);
    if (pxH && minPx > 0) h = Math.min(h, pxH / (2 * minPx));
    camera.left = -h * aspect;
    camera.right = h * aspect;
    camera.top = h;
    camera.bottom = -h;
    camera.updateProjectionMatrix();
    camera.position.copy(target).add(OFFSET);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }
  apply();

  return {
    camera,
    setAspect(a) {
      aspect = a;
      apply();
    },
    // the stage's size in pixels: its shape, and how short it is
    setViewport(width, height) {
      aspect = width / height;
      pxH = height;
      apply();
    },
    // where to look and how much to show (and the smallest scale, if any)
    frame(x, z, size, floorPx = 0) {
      want.set(x, 0, z);
      wantHalf = size;
      wantMinPx = floorPx;
    },
    snap() {
      target.copy(want);
      half = wantHalf;
      minPx = wantMinPx;
      apply();
    },
    // Move to a framing over a set time, easing in and out. Resolves on arrival
    // (or at once if it is cancelled).
    glide(x, z, size, seconds, floorPx = 0) {
      this.cancel();
      want.set(x, 0, z);
      wantHalf = size;
      wantMinPx = floorPx;
      return new Promise((resolve) => {
        from.copy(target);
        shot = { fromHalf: half, fromMinPx: minPx, t: 0, dur: Math.max(0.01, seconds), resolve };
      });
    },
    cancel() {
      if (!shot) return;
      const done = shot.resolve;
      shot = null;
      done();
    },
    update(dt, instant) {
      if (shot) {
        shot.t = instant ? 1 : Math.min(1, shot.t + dt / shot.dur);
        const e = shot.t < 0.5 ? 4 * shot.t ** 3 : 1 - (-2 * shot.t + 2) ** 3 / 2; // ease in and out
        target.lerpVectors(from, want, e);
        half = shot.fromHalf + (wantHalf - shot.fromHalf) * e;
        minPx = shot.fromMinPx + (wantMinPx - shot.fromMinPx) * e;
        apply();
        if (shot.t >= 1) this.cancel();
        return;
      }
      const alpha = instant ? 1 : 1 - Math.exp(-6 * dt);
      target.lerp(want, alpha);
      half += (wantHalf - half) * alpha;
      minPx += (wantMinPx - minPx) * alpha;
      apply();
    },
    settled: () => target.distanceTo(want) < 0.05 && Math.abs(half - wantHalf) < 0.05 && Math.abs(minPx - wantMinPx) < 0.5,
    // world point -> pixel position inside a box of the given size
    project(x, y, z, width, height) {
      v.set(x, y, z).project(camera);
      return [(v.x * 0.5 + 0.5) * width, (-v.y * 0.5 + 0.5) * height];
    },
  };
}

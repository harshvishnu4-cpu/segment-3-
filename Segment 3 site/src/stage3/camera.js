// Orthographic camera, fixed north-up, about 60 degrees above the ground.
// It never rotates: it only slides after a target point and changes its framing.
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
  let aspect = 16 / 9;
  const v = new THREE.Vector3();

  function apply() {
    // on narrow screens keep at least the same width in view as a 4:3 screen would
    const h = Math.max(half, (half * 1.25) / aspect);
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
    // where to look and how much to show
    frame(x, z, size) {
      want.set(x, 0, z);
      wantHalf = size;
    },
    snap() {
      target.copy(want);
      half = wantHalf;
      apply();
    },
    update(dt, instant) {
      const alpha = instant ? 1 : 1 - Math.exp(-6 * dt);
      target.lerp(want, alpha);
      half += (wantHalf - half) * alpha;
      apply();
    },
    settled: () => target.distanceTo(want) < 0.05 && Math.abs(half - wantHalf) < 0.05,
    // world point -> pixel position inside a box of the given size
    project(x, y, z, width, height) {
      v.set(x, y, z).project(camera);
      return [(v.x * 0.5 + 0.5) * width, (-v.y * 0.5 + 0.5) * height];
    },
  };
}

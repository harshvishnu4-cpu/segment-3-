// A third-person camera. It always stays inside the corridor, below the
// ceiling: in play it sits behind Ananya and turns with her; for the opening
// and the ending it glides between set views.
//
// A view is { x, y, z, yaw, pitch, dist }: the point looked at, the compass
// direction looked toward (0 = north, +90° = east), the angle above the
// ground, and the distance from the point. A view may also give `cap`, the
// widest the lens may open on an upright screen (degrees, top to bottom).
import * as THREE from '../../lib/three.module.min.js';
import { gsap } from '../../lib/gsap.min.js';

const FOV = 52; // degrees, top to bottom, on a wide stage
// On a stage narrower than 5:4 the lens widens so the view across stays the
// same, up to a limit: an upright phone gets a closer, narrower view instead
// of a thin strip of corridor.
const TAN_ACROSS = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * 1.25;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function createCamera() {
  const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400);
  const CAP = 78;
  const cur = { x: 0, y: 1.1, z: 9.6, yaw: 0, pitch: 0.16, dist: 7.5, cap: CAP };
  const goal = { ...cur };
  const v3 = new THREE.Vector3();
  let width = 1, height = 1;
  let following = false;
  let tween = null;

  function lens() {
    const aspect = width / height;
    cam.aspect = aspect;
    cam.fov = aspect >= 1.25 ? FOV : Math.min(cur.cap, THREE.MathUtils.radToDeg(2 * Math.atan(TAN_ACROSS / aspect)));
    cam.updateProjectionMatrix();
  }
  function apply() {
    if (width / height < 1.25) lens();
    const cp = Math.cos(cur.pitch), sp = Math.sin(cur.pitch);
    cam.position.set(
      cur.x - Math.sin(cur.yaw) * cp * cur.dist,
      cur.y + sp * cur.dist,
      cur.z + Math.cos(cur.yaw) * cp * cur.dist,
    );
    cam.lookAt(cur.x, cur.y, cur.z);
    cam.updateMatrixWorld(true);
  }
  function stopTween() {
    if (tween) { tween.kill(); tween = null; }
  }
  // Turn the short way round.
  const nearYaw = (yaw, from) => from + wrap(yaw - from);

  return {
    three: cam,
    resize(w, h) { width = Math.max(1, w); height = Math.max(1, h); lens(); apply(); },

    // Jump straight to a view.
    set(view) {
      stopTween();
      Object.assign(cur, { cap: CAP }, view); Object.assign(goal, cur);
      apply();
    },

    // Follow a moving view with a soft spring.
    follow(view) {
      Object.assign(goal, { cap: CAP }, view);
      goal.yaw = nearYaw(view.yaw, cur.yaw);
      following = true;
    },
    stopFollowing() { following = false; },

    // Timed glide. Resolves when it finishes or is cancelled.
    glide(view, seconds, ease = 'power2.inOut') {
      stopTween();
      following = false;
      const to = { cap: CAP, ...view, yaw: nearYaw(view.yaw, cur.yaw) };
      if (seconds <= 0) { this.set(to); return Promise.resolve(); }
      return new Promise((resolve) => {
        tween = gsap.to(cur, {
          ...to, duration: seconds, ease,
          onUpdate: apply,
          onComplete: () => { tween = null; Object.assign(goal, to); resolve(); },
          onInterrupt: resolve,
        });
      });
    },

    update(dt, snap = false) {
      if (!following || tween) return;
      const ease = (rate) => (snap ? 1 : 1 - Math.exp(-dt * rate));
      const kMove = ease(9), kTurn = ease(5), kZoom = ease(3);
      cur.x += (goal.x - cur.x) * kMove;
      cur.y += (goal.y - cur.y) * kMove;
      cur.z += (goal.z - cur.z) * kMove;
      cur.yaw += (goal.yaw - cur.yaw) * kTurn;
      cur.pitch += (goal.pitch - cur.pitch) * kZoom;
      cur.dist += (goal.dist - cur.dist) * kZoom;
      cur.cap += (goal.cap - cur.cap) * kZoom;
      apply();
    },

    // A map position → a position on the stage, in CSS px. `visible` is false
    // when the position is behind the camera.
    project(x, y, z) {
      v3.set(x, y, z).applyMatrix4(cam.matrixWorldInverse);
      const visible = v3.z < -0.3;
      v3.applyMatrix4(cam.projectionMatrix);
      return { x: (v3.x * 0.5 + 0.5) * width, y: (-v3.y * 0.5 + 0.5) * height, visible };
    },

    yaw() { return cur.yaw; },
    pitch() { return cur.pitch; },
    narrow() { return width / height < 1.25; },
    current() { return { ...cur }; },
    // How high the camera is above the floor (it should stay under the 3.0 ceiling).
    height() { return cur.y + Math.sin(cur.pitch) * cur.dist; },
    cancel() { stopTween(); },
  };
}

// Walking input. The camera never turns (it always looks up the map), so each
// arrow walks Ananya the way it points on the screen, for as long as it is held:
//   Up / W      forward, up the map (the Forward button)
//   Down / S    back, down the map (the Back button)
//   Left / A    to the left       Right / D   to the right
// The four on-screen arrow buttons do the same when held. A drag anywhere on
// the map (mouse or touch) works like a joystick centred where the press
// began: she walks the way it is pushed (up, down, left or right, whichever is
// most). A quick tap, let go before she has taken a step, turns her to face
// that way.
// (Before 18 December 2026 the camera sat behind her and turned with her, and
// Left and Right turned her: learners did not know what to press.)

const DIRS = {
  ArrowUp: 'N', KeyW: 'N',
  ArrowDown: 'S', KeyS: 'S',
  ArrowLeft: 'W', KeyA: 'W',
  ArrowRight: 'E', KeyD: 'E',
};
const DEAD = 10;   // px before a drag counts
const REACH = 46;  // px for full speed

export function createInput(stage, canvas, joy, pad) {
  const knob = joy.firstElementChild;
  // The on-screen arrow buttons, by the key each one stands for.
  const padBtn = {};
  for (const b of pad.querySelectorAll('[data-key]')) padBtn[b.dataset.key] = b;
  const ARROW = { KeyW: 'ArrowUp', KeyA: 'ArrowLeft', KeyD: 'ArrowRight', KeyS: 'ArrowDown' };
  const light = (code, on) => padBtn[ARROW[code] || code]?.classList.toggle('is-down', on);
  // Keys and buttons held now, oldest first: the one pressed last wins.
  let held = [];
  let tapped = null; // the last press, kept until the game has seen it (a quick tap turns her to face that way)
  let drag = null; // { id, ox, oy, x, z }

  const hold = (code) => { held = held.filter((c) => c !== code); held.push(code); tapped = code; light(code, true); };
  const letGo = (code) => { held = held.filter((c) => c !== code); light(code, false); };

  function onKeyDown(e) {
    if (!DIRS[e.code] || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if (e.code.startsWith('Arrow')) e.preventDefault();
    // A held key does not count again after the game has taken control away:
    // the learner presses afresh to walk on.
    if (e.repeat) return;
    hold(e.code);
  }
  function onKeyUp(e) { if (DIRS[e.code]) letGo(e.code); }
  function clearKeys() {
    for (const code of held) light(code, false);
    held = [];
    tapped = null;
  }

  // A button held down counts as its key held down.
  function onPadDown(e) {
    const btn = e.currentTarget;
    e.preventDefault();
    try { btn.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
    hold(btn.dataset.key);
  }
  function onPadUp(e) { letGo(e.currentTarget.dataset.key); }
  for (const b of Object.values(padBtn)) {
    b.addEventListener('pointerdown', onPadDown);
    b.addEventListener('pointerup', onPadUp);
    b.addEventListener('pointercancel', onPadUp);
    b.addEventListener('lostpointercapture', onPadUp);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  function place(e) {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function onPointerDown(e) {
    if (drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const p = place(e);
    drag = { id: e.pointerId, ox: p.x, oy: p.y, x: 0, z: 0 };
    try { canvas.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
    joy.style.transform = `translate(${p.x}px, ${p.y}px)`;
    knob.style.transform = '';
    joy.classList.add('is-on');
    stage.classList.add('is-dragging');
    e.preventDefault();
  }
  function onPointerMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const p = place(e);
    let dx = p.x - drag.ox, dy = p.y - drag.oy;
    const len = Math.hypot(dx, dy);
    if (len > REACH) { dx *= REACH / len; dy *= REACH / len; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    if (len < DEAD) { drag.x = 0; drag.z = 0; return; }
    drag.x = dx / REACH;
    drag.z = dy / REACH;
  }
  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    drag = null;
    joy.classList.remove('is-on');
    stage.classList.remove('is-dragging');
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', clearKeys);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('lostpointercapture', endDrag);

  return {
    // What the learner is asking for right now: dir 'N', 'E', 'S', 'W' or null
    // (the way on the map: N is up the screen), and speed 0 to 1.
    axes() {
      if (held.length) { tapped = null; return { dir: DIRS[held[held.length - 1]], speed: 1 }; }
      if (tapped) { const dir = DIRS[tapped]; tapped = null; return { dir, speed: 0 }; }
      if (drag) {
        const ax = Math.abs(drag.x), az = Math.abs(drag.z);
        const push = Math.max(ax, az);
        if (push > 0.2) {
          const dir = ax > az ? (drag.x < 0 ? 'W' : 'E') : (drag.z < 0 ? 'N' : 'S');
          return { dir, speed: Math.max(0.5, Math.min(1, push)) };
        }
      }
      return { dir: null, speed: 0 };
    },
    release() { clearKeys(); endDrag(); },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', endDrag);
      canvas.removeEventListener('pointercancel', endDrag);
      canvas.removeEventListener('lostpointercapture', endDrag);
    },
  };
}

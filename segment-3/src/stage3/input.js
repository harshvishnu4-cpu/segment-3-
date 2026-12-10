// Walking input for a camera that sits behind Ananya.
//   Up / W            walk the way she faces
//   Left, Right / A, D   turn her
//   Down / S          turn her around
// The four on-screen buttons do the same when held. A drag anywhere on the map
// (mouse or touch) works like a joystick centred where the press began: push
// up to walk, sideways to turn, pull back to turn round.

const FORWARD = new Set(['ArrowUp', 'KeyW']);
const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const AROUND = new Set(['ArrowDown', 'KeyS']);
const ALL = new Set([...FORWARD, ...LEFT, ...RIGHT, ...AROUND]);
const DEAD = 10;   // px before a drag counts
const REACH = 46;  // px for full speed

export function createInput(stage, canvas, joy, pad) {
  const knob = joy.firstElementChild;
  // The on-screen walking buttons, by the key each one stands for.
  const padBtn = {};
  for (const b of pad.querySelectorAll('[data-key]')) padBtn[b.dataset.key] = b;
  const ARROW = { KeyW: 'ArrowUp', KeyA: 'ArrowLeft', KeyD: 'ArrowRight', KeyS: 'ArrowDown' };
  const light = (code, on) => padBtn[ARROW[code] || code]?.classList.toggle('is-down', on);
  const flash = (code) => { light(code, true); setTimeout(() => light(code, false), 180); };
  const down = new Set();
  let around = false;
  let drag = null; // { id, ox, oy, x, z }

  const held = (set) => { for (const code of down) if (set.has(code)) return true; return false; };

  function onKeyDown(e) {
    if (!ALL.has(e.code) || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if (e.code.startsWith('Arrow')) e.preventDefault();
    // A held key does not count again after the game has taken control away:
    // the learner presses afresh to walk on.
    if (e.repeat) return;
    if (AROUND.has(e.code)) { around = true; flash(e.code); } else { down.add(e.code); light(e.code, true); }
  }
  function onKeyUp(e) { down.delete(e.code); if (!AROUND.has(e.code)) light(e.code, false); }
  function clearKeys() {
    for (const code of down) light(code, false);
    down.clear(); around = false;
  }

  // A button held down counts as its key held down.
  function onPadDown(e) {
    const btn = e.currentTarget, code = btn.dataset.key;
    e.preventDefault();
    try { btn.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
    if (AROUND.has(code)) { around = true; flash(code); } else { down.add(code); light(code, true); }
  }
  function onPadUp(e) {
    const code = e.currentTarget.dataset.key;
    if (AROUND.has(code)) return;
    down.delete(code); light(code, false);
  }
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
    // What the learner is asking for right now:
    //   forward 0 to 1, turn −1 (left) to 1 (right), around: true once per press.
    axes() {
      const turnAround = around;
      around = false;
      const forward = held(FORWARD) ? 1 : 0;
      const turn = (held(RIGHT) ? 1 : 0) - (held(LEFT) ? 1 : 0);
      if (forward || turn || turnAround) return { forward, turn, around: turnAround };
      if (drag) {
        // Pulled back: spin round, toward the side the knob leans.
        if (drag.z > 0.45) return { forward: 0, turn: drag.x < 0 ? -1 : 1, around: false };
        const push = -drag.z;
        return {
          forward: push > 0.2 ? Math.max(0.5, Math.min(1, push)) : 0,
          turn: Math.abs(drag.x) > 0.22 ? drag.x * 0.85 : 0,
          around: false,
        };
      }
      return { forward: 0, turn: 0, around: false };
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

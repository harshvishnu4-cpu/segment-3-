// Walking input for a camera that sits behind Ananya.
//   Up / W            walk the way she faces
//   Left, Right / A, D   turn her a quarter turn, once per press
//   Down / S          turn her around
// Walk works while held; each turn is one press (a tap), because every corridor
// meets the next at a right angle. (Turning while a key was held, at a set
// speed, left a quick tap with almost no turn, and walking on straightened her
// back: learners who tapped Turn left, as they are told to, missed the turning.)
// The four on-screen buttons do the same. A drag anywhere on the map (mouse or
// touch) works like a joystick centred where the press began: push up to walk;
// push sideways to turn once, pull back to turn round once (bring the knob back
// toward the middle to turn again).

const FORWARD = new Set(['ArrowUp', 'KeyW']);
const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const AROUND = new Set(['ArrowDown', 'KeyS']);
const ALL = new Set([...FORWARD, ...LEFT, ...RIGHT, ...AROUND]);
const DEAD = 10;   // px before a drag counts
const REACH = 46;  // px for full speed
const TURN_PUSH = 0.55;   // how far sideways (of REACH) a drag must go to turn her
const REARM = 0.3;        // and how near the middle it must come back to turn again
const MAX_QUEUED = 2;     // quarter turns kept while she is still turning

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
  let turns = 0;   // quarter turns asked for and not yet taken: − left, + right
  let drag = null; // { id, ox, oy, x, z, armed }

  function queueTurn(dir) { turns = Math.max(-MAX_QUEUED, Math.min(MAX_QUEUED, turns + dir)); }
  // One press: a quarter turn (Left, Right) or a half turn (Down).
  function press(code) {
    if (AROUND.has(code)) { around = true; turns = 0; return; }
    if (LEFT.has(code)) queueTurn(-1);
    else if (RIGHT.has(code)) queueTurn(1);
  }

  const held = (set) => { for (const code of down) if (set.has(code)) return true; return false; };

  function onKeyDown(e) {
    if (!ALL.has(e.code) || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if (e.code.startsWith('Arrow')) e.preventDefault();
    // A held key does not count again after the game has taken control away:
    // the learner presses afresh to walk on.
    if (e.repeat) return;
    if (FORWARD.has(e.code)) { down.add(e.code); light(e.code, true); } else { press(e.code); flash(e.code); }
  }
  function onKeyUp(e) { if (FORWARD.has(e.code)) { down.delete(e.code); light(e.code, false); } }
  function clearKeys() {
    for (const code of down) light(code, false);
    down.clear(); around = false; turns = 0;
  }

  // A button held down counts as its key held down.
  function onPadDown(e) {
    const btn = e.currentTarget, code = btn.dataset.key;
    e.preventDefault();
    try { btn.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
    if (FORWARD.has(code)) { down.add(code); light(code, true); } else { press(code); flash(code); }
  }
  function onPadUp(e) {
    const code = e.currentTarget.dataset.key;
    if (!FORWARD.has(code)) return;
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
    drag = { id: e.pointerId, ox: p.x, oy: p.y, x: 0, z: 0, armed: true };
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
    if (len < DEAD) { drag.x = 0; drag.z = 0; drag.armed = true; return; }
    drag.x = dx / REACH;
    drag.z = dy / REACH;
    if (!drag.armed) {
      if (Math.abs(drag.x) < REARM && drag.z < REARM) drag.armed = true;
      return;
    }
    // Pulled back: turn round. Pushed well to the side: a quarter turn that way.
    if (drag.z > 0.6 && Math.abs(drag.x) < drag.z) { drag.armed = false; around = true; turns = 0; }
    else if (Math.abs(drag.x) > TURN_PUSH && Math.abs(drag.x) > -drag.z) { drag.armed = false; queueTurn(drag.x < 0 ? -1 : 1); }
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
    //   forward 0 to 1 (while held); turn −1 (a quarter turn left), 1 (right)
    //   or 0, one per press; around: true once per press.
    axes() {
      const turnAround = around;
      around = false;
      let turn = 0;
      if (!turnAround && turns) { turn = Math.sign(turns); turns -= turn; }
      let forward = held(FORWARD) ? 1 : 0;
      if (!forward && drag) {
        const push = -drag.z;
        // pushed up, not off to the side: walk
        if (push > 0.2 && Math.abs(drag.x) < TURN_PUSH) forward = Math.max(0.5, Math.min(1, push));
      }
      return { forward, turn, around: turnAround };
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

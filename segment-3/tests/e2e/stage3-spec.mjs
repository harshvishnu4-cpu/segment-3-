// Acceptance test for the map game. Plays the whole route with every wrong
// option on the way, then checks Reset, reduced motion, a phone screen and the
// "No 3D" screen. The camera sits behind Ananya, so the test steers her the way
// a learner does: turn with Left and Right, walk with Up.
//
// Run from segment-3/, with the whole project served on port 5173
// (python3 -m http.server 5173 in the project folder):
//   npm install            (once; installs playwright-core)
//   npm run test:stage3    (or: node tests/e2e/stage3-spec.mjs http://localhost:5173/segment-3)
//
// It drives an installed Google Chrome. Set CHROME_PATH to use another browser.
import { chromium } from 'playwright-core';

const base = (process.argv[2] || 'http://localhost:5173/segment-3').replace(/\/$/, '');
const chrome = process.env.CHROME_PATH || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  : process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '/usr/bin/google-chrome');

let passed = 0, failed = 0;
const check = (name, ok, extra = '') => {
  if (ok) passed++; else failed++;
  console.log(`${ok ? '  ok  ' : 'FAIL  '}${name}${ok || !extra ? '' : '  → ' + extra}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ executablePath: chrome, headless: true, args: ['--enable-webgl', '--ignore-gpu-blocklist'] });

async function open(query = '?nosound', viewport = { width: 1440, height: 900 }, reducedMotion = 'no-preference') {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion });
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  await page.goto(`${base}/stage3.html${query}`, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '.devm { display: none !important; }' }); // the local dev menu's tab
  await page.waitForFunction(() => window.stage3 || !document.querySelector('.no3d').hidden, null, { timeout: 10000 });
  return page;
}
const st = (page) => page.evaluate(() => window.stage3.getState());
const msg = (page) => page.evaluate(() => { const m = document.querySelector('.msg'); return m.hidden ? '' : m.textContent; });
const until = (page, fn, arg, timeout = 15000) => page.waitForFunction(fn, arg, { timeout, polling: 30 });
const untilPhase = (page, phase, timeout) => until(page, (p) => window.stage3.getState().phase === p, phase, timeout);
// Hold a key until the game state satisfies `fn`.
async function hold(page, key, fn, arg) {
  await page.keyboard.down(key);
  try { await until(page, fn, arg, 12000); } finally { await page.keyboard.up(key); }
}
// The camera is behind Ananya: Left and Right turn her, Up walks her forward.
const HEADING = { N: 0, E: Math.PI / 2, S: Math.PI, W: -Math.PI / 2 };
const off = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
async function face(page, dir) {
  const d = off(HEADING[dir], (await st(page)).heading);
  if (Math.abs(d) < 0.09) return;
  await hold(page, d < 0 ? 'ArrowLeft' : 'ArrowRight', (t) => {
    const h = window.stage3.getState().heading;
    return Math.abs(Math.atan2(Math.sin(t - h), Math.cos(t - h))) < 0.09;
  }, HEADING[dir]);
}
// Turn her to a compass direction, then walk forward until `fn` holds.
async function walk(page, dir, fn, arg) {
  await face(page, dir);
  await hold(page, 'ArrowUp', fn, arg);
}
const near = (p, x, z) => Math.abs(p.x - x) < 0.02 && Math.abs(p.z - z) < 0.02;

// A wrong turning: she is stopped, told why, walked back, and nothing else changes.
async function wrongTurn(page, dir, words, backX, backZ, label, facesAfter = 'N') {
  const before = await st(page);
  await walk(page, dir, () => window.stage3.getState().phase === 'feedback');
  check(`${label}: red message`, (await msg(page)) === words, await msg(page));
  check(`${label}: message is red`, await page.evaluate(() => document.querySelector('.msg').classList.contains('is-wrong')));
  check(`${label}: Ask again is closed while the reason plays`, await page.evaluate(() => document.querySelector('.btn.ask').disabled));
  await untilPhase(page, 'play');
  const after = await st(page);
  check(`${label}: back at the junction`, near(after.pos, backX, backZ), JSON.stringify(after.pos));
  check(`${label}: turned to face the way she came`, after.facing === facesAfter, after.facing);
  check(`${label}: step, stars and signs unchanged`, after.step === before.step && after.stars === before.stars && after.revealedSigns.length === before.revealedSigns.length);
}

// ── 1. The whole route, with every wrong option ───────────────────────
{
  console.log('\nFull route');
  const page = await open();
  let s = await st(page);
  check('starts before "Start"', s.phase === 'boot');
  check('start card is shown', await page.evaluate(() => !document.querySelector('.veil').hidden));
  check('Reset is closed before "Start"', await page.evaluate(() => document.querySelector('.btn.reset').disabled));
  check('uses the generated Ananya sprite', s.drawnSprite === false);
  const camHeight = () => page.evaluate(() => window.stage3.screen().cameraHeight);
  check('before "Start" the camera is inside the corridor, under the ceiling', (await camHeight()) < 3, String(await camHeight()));
  check('start is on floor, outside is not', await page.evaluate(() => window.stage3.hasFloor(0, 12) && !window.stage3.hasFloor(6, 0)));

  await page.click('.start');
  await untilPhase(page, 'play');
  check('transcript appears when there is no sound', await page.evaluate(() => document.querySelector('.transcript').textContent.includes('Go straight. Take the second left. Then take the first right. Look for Room 12.')));
  check('Ask again is open while waiting', await page.evaluate(() => !document.querySelector('.btn.ask').disabled));
  check('four walking buttons appear when the learner takes over', await page.evaluate(() => !document.querySelector('.pad').hidden && [...document.querySelectorAll('.pad-btn')].map((b) => b.getAttribute('aria-label')).join('|') === 'Turn left|Walk forward|Turn right|Turn round'));
  check('the guide labels each button', await page.evaluate(() => document.querySelector('.pad').classList.contains('is-guiding') && [...document.querySelectorAll('.pad-cap')].map((c) => c.textContent).join('|') === 'Turn left|Walk|Turn right|Turn round' && getComputedStyle(document.querySelector('.pad-cap')).opacity !== '0'));
  check('the guide gives one line of help', await page.evaluate(() => document.querySelector('.pad-tip').textContent.startsWith('Guide Ananya')));

  await wrongTurn(page, 'W', 'Not left. Go straight first.', 0, 12, 'start, left');
  await wrongTurn(page, 'E', 'Not right. Go straight first.', 0, 12, 'start, right');

  await walk(page, 'N', () => window.stage3.getState().step === 1);
  check('start, straight: green message', (await msg(page)) === 'That’s right! Go straight.', await msg(page));
  check('the Walk button lights while Up is held', await page.evaluate(async () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));
    const lit = document.querySelector('.pad-btn[data-key="ArrowUp"]').classList.contains('is-down');
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowUp' }));
    return lit && !document.querySelector('.pad-btn[data-key="ArrowUp"]').classList.contains('is-down');
  }));
  await walk(page, 'N', () => window.stage3.getState().pos.z <= 8);
  check('footsteps sound as she walks', (await st(page)).sounds.steps >= 4, String((await st(page)).sounds.steps));
  check('no door sound yet', (await st(page)).sounds.doors === 0);
  check('the guide goes once she has walked a little', !(await st(page)).guiding && await page.evaluate(() => !document.querySelector('.pad').classList.contains('is-guiding')));
  check('no sign before she passes the Library', (await st(page)).revealedSigns.length === 0);
  await wrongTurn(page, 'W', 'This is the first left. Take the second left.', 0, 8, 'junction 1');

  await walk(page, 'N', () => window.stage3.getState().step === 2);
  check('junction 1, straight: green message', (await msg(page)) === 'Good! Keep going straight.', await msg(page));
  check('"Library" sign appears', (await st(page)).revealedSigns.includes('Library'));
  await walk(page, 'N', () => window.stage3.getState().pos.z <= 4);
  await wrongTurn(page, 'E', 'This is a right turning. Look for the second left.', 0, 4, 'junction 2');

  await walk(page, 'N', () => window.stage3.getState().step === 3);
  check('junction 2, straight: green message', (await msg(page)) === 'That’s right! Keep going straight.', await msg(page));
  check('"Canteen" sign appears', (await st(page)).revealedSigns.includes('Canteen'));
  await wrongTurn(page, 'N', 'This is the second left. Turn left here.', 0, 0, 'junction 3 (dead end)');

  await walk(page, 'W', () => window.stage3.getState().step === 4);
  s = await st(page);
  check('junction 3, left: green message', (await msg(page)) === 'Well done! Take the second left.', await msg(page));
  check('star 1 on entering the Classroom Wing', s.stars === 1);
  check('"Classroom Wing" sign appears', s.revealedSigns.includes('Classroom Wing'));
  check('she faces west', s.facing === 'W');
  await walk(page, 'W', () => window.stage3.getState().pos.x <= -4);
  await wrongTurn(page, 'S', 'Not left. Look for the first right.', -4, 0, 'junction 4', 'W');

  await walk(page, 'W', () => window.stage3.getState().step === 5);
  check('junction 4, straight: green message', (await msg(page)) === 'Good! Keep going straight.', await msg(page));
  check('"Store Room" sign appears', (await st(page)).revealedSigns.includes('Store Room'));
  await wrongTurn(page, 'W', 'This is the first right. Turn right here.', -8, 0, 'junction 5', 'W');

  check('room boards are hidden until she reaches the doors', await page.evaluate(() => document.querySelector('.board').hidden));
  await walk(page, 'N', () => window.stage3.getState().step === 6);
  check('junction 5, right: green message', (await msg(page)) === 'Great! Take the first right.', await msg(page));
  await walk(page, 'N', () => window.stage3.getState().stars === 2);
  check('star 2 at the doors', true);
  await sleep(1500);
  check('at the three doors the camera is still inside, under the ceiling', (await camHeight()) < 3, String(await camHeight()));
  check('all three room boards are in view from inside', await page.evaluate(() => {
    const s = document.querySelector('.stage').getBoundingClientRect();
    return [...document.querySelectorAll('.board')].every((b) => { const r = b.getBoundingClientRect(); return b.style.visibility !== 'hidden' && r.left >= s.left && r.right <= s.right && r.top >= s.top; });
  }));
  check('three room boards are shown', await page.evaluate(() => [...document.querySelectorAll('.board')].filter((b) => !b.hidden).map((b) => b.textContent).join('|') === 'Room 2|Room 12|Room 14'));
  await walk(page, 'N', () => window.stage3.getState().pos.z <= -5.3);

  await walk(page, 'W', () => window.stage3.getState().pos.x <= -10.4);
  await walk(page, 'N', () => window.stage3.getState().phase === 'feedback');
  check('Room 2: red message', (await msg(page)) === 'That’s Room 2. Look for Room 12.', await msg(page));
  check('Room 2: its board turns red', await page.evaluate(() => document.querySelectorAll('.board')[0].classList.contains('is-wrong')));
  await untilPhase(page, 'play');
  check('Room 2: stars unchanged', (await st(page)).stars === 2);

  await walk(page, 'E', () => window.stage3.getState().pos.x >= -5.6);
  await walk(page, 'N', () => window.stage3.getState().phase === 'feedback');
  check('Room 14: red message', (await msg(page)) === 'That’s Room 14. Look for Room 12.', await msg(page));
  await untilPhase(page, 'play');

  // kept in sessionStorage, which survives the move to the learning path
  await page.evaluate(() => window.addEventListener('game:complete', (e) => sessionStorage.setItem('test.complete', JSON.stringify(e.detail)), { once: true }));
  await walk(page, 'W', () => window.stage3.getState().pos.x <= -8);
  await walk(page, 'N', () => window.stage3.getState().phase !== 'play');
  check('Room 12: green message', (await msg(page)) === 'Excellent! You found Room 12.', await msg(page));
  check('Room 12: its board turns green', await page.evaluate(() => document.querySelectorAll('.board')[1].classList.contains('is-right')));
  await until(page, () => window.stage3.getState().stars === 3);
  check('star 3 for Room 12', true);
  check('a walked trail was laid', (await st(page)).trailDots > 30);
  await page.keyboard.press('ArrowDown');
  check('walking is locked during the ending', ['moving', 'cinema'].includes((await st(page)).phase));
  check('the walking buttons are put away for the ending', await page.evaluate(() => document.querySelector('.pad').hidden));
  check('Room 12’s door is still shut when she reaches it', (await st(page)).doorOpen === 0);
  let highest = 0;
  const watch = setInterval(async () => { try { highest = Math.max(highest, await camHeight()); } catch { /* page busy */ } }, 150);
  await until(page, () => { const d = window.stage3.getState().doorOpen; return d > 0.2 && d < 1.2; }, null, 20000);
  clearInterval(watch);
  check('the ending never lifts the camera above the walls', highest > 0 && highest < 3, String(highest));
  check('the door swings open before she walks through', true);
  await untilPhase(page, 'complete', 30000);
  check('the door ends fully open', (await st(page)).doorOpen > 1.35);
  check('the door sound plays once', (await st(page)).sounds.doors === 1, String((await st(page)).sounds.doors));
  await until(page, () => !document.querySelector('.continue').hidden, null, 20000);
  check('end pictures are shown', await page.evaluate(() => !document.querySelector('.end').hidden && document.querySelector('.end-2').naturalWidth > 0 && getComputedStyle(document.querySelector('.end-2')).opacity === '1'));
  check('end card title', await page.evaluate(() => document.querySelector('.endcard .title').textContent === 'Registration Room Found!'));
  check('"Continue" has the keyboard focus', await page.evaluate(() => document.activeElement === document.querySelector('.continue')));
  check('Reset is closed on the end screen', await page.evaluate(() => document.querySelector('.btn.reset').disabled));
  const errorsBefore = [...page.errors];
  await page.click('.continue');
  await page.waitForURL(/\/path\.html/);
  const detail = await page.evaluate(() => JSON.parse(sessionStorage.getItem('test.complete') || 'null'));
  check('"Continue" sends game:complete with three stars', detail?.gameId === 'find-room-12' && detail?.stars === 3, JSON.stringify(detail));
  check('"Continue" saves progress for the learning path', await page.evaluate(() => JSON.parse(localStorage.getItem('segment3.progress')).stage3 === 'done'));
  check('"Continue" goes to the learning path, which shows Stage 3 done', await page.evaluate(() => document.querySelectorAll('.road__stop')[2]?.classList.contains('is-done')));
  check('no page errors', errorsBefore.length === 0, errorsBefore.join(' | '));
  await page.close();
}

// ── 2. Reset at awkward moments, Ask again, pointer drag ──────────────
{
  console.log('\nReset, Ask again, drag');
  const page = await open();
  await page.click('.start');
  await sleep(300);
  await page.click('.btn.reset'); // during the opening
  await untilPhase(page, 'play');
  check('Reset during the opening plays it again', (await st(page)).session === 1);

  await walk(page, 'W', () => window.stage3.getState().phase === 'feedback');
  await page.click('.btn.reset'); // during feedback and the walk back
  await untilPhase(page, 'play');
  let s = await st(page);
  check('Reset during feedback returns her to the start, facing north', near(s.pos, 0, 12) && s.step === 0 && s.trailDots === 0 && s.facing === 'N', JSON.stringify(s.pos));

  await page.keyboard.press('ArrowDown');
  await until(page, () => window.stage3.getState().facing === 'S');
  check('Down arrow turns her around', true);
  await sleep(1200);
  const view = await page.evaluate(() => { const c = window.stage3.screen().camera, h = window.stage3.getState().heading; return Math.abs(Math.atan2(Math.sin(c.yaw - h), Math.cos(c.yaw - h))); });
  check('the camera swings round to sit behind her', view < 0.15, String(view));
  await face(page, 'N');

  await page.evaluate(() => window.stage3.jump('J4'));
  s = await st(page);
  check('jump sets stars and signs as if walked', s.stars === 1 && s.revealedSigns.length === 3 && near(s.pos, -4, 0));
  await page.click('.btn.reset');
  await untilPhase(page, 'play');
  s = await st(page);
  check('Reset clears stars and signs', s.stars === 0 && s.revealedSigns.length === 0 && near(s.pos, 0, 12));
  check('signs are hidden again', await page.evaluate(() => [...document.querySelectorAll('.sign')].every((n) => n.hidden)));

  check('Reset shows the walking guide again', (await st(page)).guiding);
  await page.click('.btn.ask');
  check('Ask again changes nothing', (await st(page)).step === 0 && near((await st(page)).pos, 0, 12));
  await until(page, () => !document.querySelector('.btn.ask').disabled);
  check('Ask again opens again after the replay', true);

  // Drag on the map: press, pull upward, hold.
  const box = await page.evaluate(() => { const r = document.querySelector('.stage').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.75 }; });
  await page.mouse.move(box.x, box.y);
  await page.mouse.down();
  await page.mouse.move(box.x, box.y - 60, { steps: 4 });
  check('the joystick shows while dragging', await page.evaluate(() => document.querySelector('.joy').classList.contains('is-on')));
  await until(page, () => window.stage3.getState().step === 1);
  await page.mouse.up();
  check('dragging upward walks her forward', (await st(page)).pos.z < 10.3);
  check('the joystick hides on release', await page.evaluate(() => !document.querySelector('.joy').classList.contains('is-on')));

  // The on-screen buttons: hold Walk, tap Turn round.
  const padAt = (key) => page.evaluate((k) => { const r = document.querySelector(`.pad-btn[data-key="${k}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, key);
  const z0 = (await st(page)).pos.z;
  let at = await padAt('ArrowUp');
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await sleep(500);
  await page.mouse.up();
  check('holding the Walk button walks her forward', (await st(page)).pos.z < z0 - 0.8, `${z0} → ${(await st(page)).pos.z}`);
  await sleep(150);
  const z1 = (await st(page)).pos.z;
  await sleep(250);
  check('she stops when the button is let go', Math.abs((await st(page)).pos.z - z1) < 0.01);
  at = await padAt('ArrowDown');
  await page.mouse.click(at.x, at.y);
  await until(page, () => window.stage3.getState().facing === 'S');
  check('the Turn round button turns her around', true);
  await face(page, 'N');

  // Rapid opposite keys must not break anything.
  for (let i = 0; i < 12; i++) { await page.keyboard.down(i % 2 ? 'ArrowLeft' : 'ArrowRight'); await page.keyboard.up(i % 2 ? 'ArrowLeft' : 'ArrowRight'); }
  check('rapid taps leave the game waiting for a move', (await st(page)).phase === 'play');

  // Reset during the ending's camera shots.
  await page.evaluate(() => window.stage3.jump('ROOMS'));
  await walk(page, 'N', () => window.stage3.getState().phase !== 'play');
  await sleep(700);
  await page.focus('.btn.reset');
  await page.keyboard.press('Enter');
  await untilPhase(page, 'play');
  s = await st(page);
  check('Reset during the ending restarts cleanly', s.stars === 0 && near(s.pos, 0, 12) && s.step === 0);
  check('Reset shuts Room 12’s door', s.doorOpen === 0);
  await sleep(2500);
  check('no late step from the old game', (await st(page)).phase === 'play' && await page.evaluate(() => document.querySelector('.end').hidden));
  check('no page errors', page.errors.length === 0, page.errors.join(' | '));
  await page.close();
}

// ── 3. Reduced motion ─────────────────────────────────────────────────
{
  console.log('\nReduced motion');
  const page = await open('?nosound', undefined, 'reduce');
  await page.click('.start');
  await untilPhase(page, 'play', 3000);
  check('the opening is short', true);
  await page.evaluate(() => window.stage3.jump('ROOMS'));
  const t0 = Date.now();
  await walk(page, 'N', () => window.stage3.getState().phase !== 'play');
  await until(page, () => !document.querySelector('.continue').hidden, null, 6000);
  check('the ending skips the pan and push-in', Date.now() - t0 < 5000, `${Date.now() - t0} ms`);
  check('the door is open without a swing', (await st(page)).doorOpen > 1.35);
  check('no page errors', page.errors.length === 0, page.errors.join(' | '));
  await page.close();
}

// ── 4. Phone screens ──────────────────────────────────────────────────
for (const [name, viewport] of [['phone portrait', { width: 390, height: 844 }], ['phone landscape', { width: 844, height: 390 }]]) {
  console.log('\n' + name);
  const page = await open('?nosound', viewport);
  const fits = await page.evaluate(() => {
    const s = document.querySelector('.stage').getBoundingClientRect();
    return document.documentElement.scrollHeight <= innerHeight && s.right <= innerWidth && s.bottom <= innerHeight && s.width > 200;
  });
  check('the page does not scroll and the stage fits', fits);
  await page.click('.start');
  await untilPhase(page, 'play');
  const sizes = await page.evaluate(() => ['.btn.reset', '.btn.ask', ...[...document.querySelectorAll('.pad-btn')].map((_, i) => `.pad-item:nth-child(${i + 1}) .pad-btn`)].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return Math.min(r.width, r.height); }));
  check('Reset, Ask again and the walking buttons are at least 48 px', sizes.every((v) => v >= 47.9), sizes.join(', '));
  const clear = await page.evaluate(() => {
    const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const s = document.querySelector('.stage').getBoundingClientRect();
    return ['.pad-row', '.pad-tip'].every((p) => {
      const r = document.querySelector(p).getBoundingClientRect();
      return r.left >= s.left && r.right <= s.right && !['.btn.reset', '.btn.ask'].some((q) => hit(r, document.querySelector(q).getBoundingClientRect()));
    });
  });
  check('the walking buttons fit and do not cover Reset or Ask again', clear);
  await page.evaluate(() => window.stage3.jump('ROOMS'));
  await sleep(1200);
  const overlap = await page.evaluate(() => {
    const r = [...document.querySelectorAll('.board')].map((b) => b.getBoundingClientRect());
    return r[0].right > r[1].left || r[1].right > r[2].left;
  });
  check('the room boards do not overlap', !overlap);
  const inside = await page.evaluate(() => {
    const s = document.querySelector('.stage').getBoundingClientRect();
    return [...document.querySelectorAll('.board')].every((b) => { const r = b.getBoundingClientRect(); return r.left >= s.left && r.right <= s.right; });
  });
  check('all three boards are on screen', inside);
  await walk(page, 'N', () => window.stage3.getState().stars === 3);
  check('the route can be finished', true);
  check('no page errors', page.errors.length === 0, page.errors.join(' | '));
  await page.close();
}

// ── 5. No 3D graphics ─────────────────────────────────────────────────
{
  console.log('\nNo 3D');
  const page = await open('?no3d');
  check('the "No 3D" message is shown', await page.evaluate(() => !document.querySelector('.no3d').hidden && document.querySelector('.no3d').textContent.startsWith('This game needs 3D graphics')));
  check('no map and no start card', await page.evaluate(() => document.querySelector('.veil').hidden && document.querySelector('canvas.map').hidden));
  await page.close();
}

// ── 6. In Segment 3: recorded voices, the launch cover, Back ──────────
{
  console.log('\nIn Segment 3');
  const clips = await (await fetch(`${base}/src/assets/audio/stage3/clips.json`)).json();
  const missing = [];
  for (const name of clips) if (!(await fetch(`${base}/src/assets/audio/stage3/${name}`, { method: 'HEAD' })).ok) missing.push(name);
  check('clips.json lists the 20 recorded lines, and every file is there', clips.length === 20 && missing.length === 0, missing.join(', '));

  // With sound: the recorded clips play (each is cut short here, so the test does not wait for them).
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  await page.addInitScript(() => {
    window.__played = [];
    HTMLMediaElement.prototype.play = function play() {
      window.__played.push(this.src.split('/').pop());
      setTimeout(() => this.dispatchEvent(new Event('ended')), 50);
      return Promise.resolve();
    };
    // arriving from the learning path, as its Start button does
    sessionStorage.setItem('segment3.cover', JSON.stringify({ kicker: 'Stage 3', title: 'Find Room 12' }));
  });
  await page.goto(`${base}/stage3.html`, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '.devm { display: none !important; }' });
  check('the launch cover from the learning path is there on arrival', await page.evaluate(() => !!document.querySelector('.cover')));
  await until(page, () => document.querySelector('.cover').hidden, null, 4000);
  check('the launch cover lifts away', true);
  await page.click('.start');
  await untilPhase(page, 'play');
  const played = await page.evaluate(() => window.__played.join(','));
  check('the opening plays the recorded narrator and Senior', played === 'intro.mp3,directions.mp3', played);
  check('no transcript when the recorded voices play', await page.evaluate(() => document.querySelector('.transcript').hidden));
  await page.click('.tb-back');
  await page.waitForURL(/\/path\.html/);
  check('Back goes to the learning path', true);
  check('no page errors', page.errors.length === 0, page.errors.join(' | '));
  await page.close();
}

await browser.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

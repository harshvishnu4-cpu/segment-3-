// Acceptance test for the map game. Plays the whole route with every wrong
// option on the way, then checks "Start again" (in the Pause pop-up), Pause,
// the timer, reduced motion, phone screens and the "No 3D" screen. The camera
// never turns (it always looks up the map), so the test steers her the way a
// learner does: hold the arrow that points the way she should go. The screen is the shared lesson layout: the
// opening scene first, then the header, the instruction, the game and moves
// cards, and the feedback bar.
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
// The feedback bar: its first words ("That’s it!", "Not quite", "Here it is", "Hint") and the rest.
const bar = (page) => page.evaluate(() => {
  const fb = document.querySelector('.lk-fb');
  const title = fb.querySelector('b')?.textContent || '';
  return { kind: fb.dataset.kind || '', title, text: fb.querySelector('.lk-fb__text').textContent.slice(title.length) };
});
const msg = async (page) => (await bar(page)).text;
// "Start again" in the Pause pop-up (the game's old Reset).
async function startAgain(page) {
  await page.click('.lk-pause');
  await page.locator('.lk-modal .lk-btn', { hasText: 'Start again' }).click();
}
const START = '.lk-start';
const until = (page, fn, arg, timeout = 15000) => page.waitForFunction(fn, arg, { timeout, polling: 30 });
const untilPhase = (page, phase, timeout) => until(page, (p) => window.stage3.getState().phase === p, phase, timeout);
// Hold a key until the game state satisfies `fn`.
async function hold(page, key, fn, arg) {
  await page.keyboard.down(key);
  try { await until(page, fn, arg, 12000); } finally { await page.keyboard.up(key); }
}
// The camera always looks up the map: each arrow walks her the way it points.
const KEY = { N: 'ArrowUp', E: 'ArrowRight', S: 'ArrowDown', W: 'ArrowLeft' };
// Hold the arrow for a compass direction until `fn` holds.
async function walk(page, dir, fn, arg) {
  await hold(page, KEY[dir], fn, arg);
}
const camYaw = (page) => page.evaluate(() => Math.abs(window.stage3.screen().camera.yaw));
const near = (p, x, z) => Math.abs(p.x - x) < 0.02 && Math.abs(p.z - z) < 0.02;

// A wrong turning: she is stopped, told why, walked back, and nothing else changes.
async function wrongTurn(page, dir, words, backX, backZ, label, facesAfter = 'N', title = 'Not quite') {
  const before = await st(page);
  await walk(page, dir, () => window.stage3.getState().phase === 'feedback');
  const b = await bar(page);
  check(`${label}: the reason in the feedback bar`, b.text === words, b.text);
  check(`${label}: amber, "${title}"`, b.kind === 'fix' && b.title === title, JSON.stringify(b));
  check(`${label}: Hint appears`, (await st(page)).hintShown);
  check(`${label}: Ask again is closed while the reason plays`, await page.evaluate(() => document.querySelector('.ask').disabled));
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
  // (the narrator and the corridor's still load a moment after the page: wait up to 5 s for them)
  // The narrator speaks alone in the middle, her words in the caption at the foot (review, round 3).
  check('the opening scene is shown: the narrator alone in the middle while she speaks (a still of the corridor waits until she has finished), her words at her foot, Start', await page.waitForFunction(() => {
    const o = document.querySelector('.lk-open');
    const nar = o?.querySelector('.lk-open__guide').getBoundingClientRect(), words = o?.querySelector('.lk-open__words').getBoundingClientRect();
    return !!o && !!o.querySelector('.lk-open__guide .narrator') && o.querySelector('.lk-open__pic > img').src.startsWith('data:image')
      && Math.abs((nar.left + nar.right) / 2 - innerWidth / 2) < 40 && words.top > nar.top + nar.height / 2
      && o.classList.contains('is-held') && !o.querySelector('.lk-open__pic').checkVisibility()
      && o.querySelector('.lk-open__words').textContent === 'Once again, listen carefully to the senior’s directions and follow them to help Ananya reach Room 12.' && !!o.querySelector('.lk-start');
  }, null, { timeout: 5000, polling: 50 }).then(() => true, () => false));
  check('the header: Back, seven dots, the title, Pause, the timer', await page.evaluate(() => !!document.querySelector('.lk-back') && document.querySelectorAll('.lk-dots li').length === 7
    && document.querySelector('.lk-title').textContent === 'Find Room 12' && !!document.querySelector('.lk-pause') && !document.querySelector('.lk-timer').hidden));
  check('Segment 5\'s look: no stage icon, content as wide as the Communication design\'s (the frame less 73.5 px a side at 1440 x 900, 22 December 2026), the task bar white with a blue left edge, then the task line and the game', await page.evaluate(() => {
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    const body = r('.lk-body'), line = r('.g3-board'), task = r('.g3-task'), plan = r('.g3-plan');
    const cs = getComputedStyle(document.querySelector('.g3-board'));
    return document.querySelector('#app').classList.contains('lk--seg5') && getComputedStyle(document.querySelector('.lk-icon')).display === 'none'
      && Math.abs(body.width - (innerWidth - 20 - 2 * 73.5 * Math.min(1.4,Math.max(0.62,Math.min(innerWidth*0.000694,innerHeight*0.00111))))) < 1 && line.top >= body.top - 1 && line.bottom <= task.top && task.bottom <= plan.top && Math.abs(plan.bottom - body.bottom) < 2
      // on big screens the bar is zoomed (Segment 5's --uz): its 6 px edge is reported in the bar's own pixels
      && cs.backgroundColor === 'rgb(255, 255, 255)' && Math.round(parseFloat(cs.borderLeftWidth) * (document.querySelector('.g3-board').currentCSSZoom || 1)) === 6 && !!document.querySelector('.g3-board [data-lk-instr]')
      && !!document.querySelector('.lk-mute') && !!document.querySelector('.lk-fs');
  }));
  check('no Hint before a wrong try, and Listen is off',!s.hintShown && await page.evaluate(() => document.querySelector('.lk-listen').disabled));
  check('the timer waits for the game to begin', !s.timerRunning && s.timeLeft === 270, `${s.timerRunning} ${s.timeLeft}`);
  check('uses the generated Ananya sprite', s.drawnSprite === false);
  const camHeight = () => page.evaluate(() => window.stage3.screen().cameraHeight);
  check('before "Start" the camera is inside the corridor, under the ceiling', (await camHeight()) < 3, String(await camHeight()));
  check('start is on floor, outside is not', await page.evaluate(() => window.stage3.hasFloor(0, 12) && !window.stage3.hasFloor(6, 0)));

  await page.click(START);
  await until(page, () => !document.querySelector('.lk-open'), null, 8000);
  check('the opening scene goes once she has spoken', true);
  await untilPhase(page, 'play');
  s = await st(page);
  check('the instruction says what to do', s.instruction === 'Walk Ananya to Room 12. Follow the Senior’s directions.', s.instruction);
  check('the timer runs once the learner takes over', s.timerRunning);
  check('Listen is on in play', await page.evaluate(() => !document.querySelector('.lk-listen').disabled));
  check('transcript appears when there is no sound', await page.evaluate(() => document.querySelector('.transcript').textContent.includes('Go straight. Take the second left. Then take the first right. Look for Room 12.')));
  check('Ask again is open while waiting', await page.evaluate(() => !document.querySelector('.ask').disabled));
  check('the four walking buttons open when the learner takes over', await page.evaluate(() => !document.querySelector('.pad').classList.contains('is-locked') && [...document.querySelectorAll('.pad-btn')].map((b) => b.getAttribute('aria-label')).join('|') === 'Walk forward|Walk left|Walk back|Walk right'));
  check('each button has its words', await page.evaluate(() => document.querySelector('.pad').classList.contains('is-guiding') && [...document.querySelectorAll('.pad-cap')].map((c) => c.textContent).join('|') === 'Forward|Left|Back|Right'));
  check('the moves card gives one line of help', await page.evaluate(() => document.querySelector('.pad-tip').textContent.startsWith('Hold an arrow')));

  await wrongTurn(page, 'W', 'Not left. Go straight first.', 0, 12, 'start, left');
  await page.click('.lk-hint');
  let b = await bar(page);
  check('Hint: the hint in the feedback sheet', b.kind === 'info' && b.title === 'Hint' && b.text === 'Go straight first. Hold Forward.', JSON.stringify(b));
  check('Hint: the Forward button lights up', (await st(page)).pointing === 'ArrowUp' && await page.evaluate(() => document.querySelector('.pad-btn[data-key="ArrowUp"]').classList.contains('is-hint')));
  await wrongTurn(page, 'E', 'Not right. Go straight first.', 0, 12, 'start, right (second miss)', 'N', 'Here it is');
  check('second miss: the Forward button is lit once she is back', (await st(page)).pointing === 'ArrowUp');

  await walk(page, 'N', () => window.stage3.getState().step === 1);
  b = await bar(page);
  check('start, straight: her praise ("That’s right!") as the green sheet\'s title', b.kind === 'good' && b.title === 'That’s right!' && b.text === 'Go straight.', JSON.stringify(b));
  s = await st(page);
  check('a right turning puts the Hint away and moves the dots on', !s.hintShown && s.pointing === null && await page.evaluate(() => document.querySelectorAll('.lk-dots li')[0].classList.contains('is-done') && document.querySelectorAll('.lk-dots li')[1].classList.contains('is-current')));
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
  check('junction 1, straight: green message', (await msg(page)) === 'Keep going straight.', await msg(page));
  check('"Library" sign appears', (await st(page)).revealedSigns.includes('Library'));
  await walk(page, 'N', () => window.stage3.getState().pos.z <= 4);
  await wrongTurn(page, 'E', 'This is a right turning. Look for the second left.', 0, 4, 'junction 2');

  await walk(page, 'N', () => window.stage3.getState().step === 3);
  check('junction 2, straight: green message', (await msg(page)) === 'Keep going straight.', await msg(page));
  check('"Canteen" sign appears', (await st(page)).revealedSigns.includes('Canteen'));
  await wrongTurn(page, 'N', 'This is the second left. Turn left here.', 0, 0, 'junction 3 (dead end)');

  await walk(page, 'W', () => window.stage3.getState().step === 4);
  s = await st(page);
  check('junction 3, left: green message', (await msg(page)) === 'Take the second left.', await msg(page));
  check('star 1 on entering the Classroom Wing', s.stars === 1);
  check('"Classroom Wing" sign appears', s.revealedSigns.includes('Classroom Wing'));
  check('she faces west', s.facing === 'W');
  await walk(page, 'W', () => window.stage3.getState().pos.x <= -4);
  await wrongTurn(page, 'S', 'Not left. Look for the first right.', -4, 0, 'junction 4', 'W');

  await walk(page, 'W', () => window.stage3.getState().step === 5);
  check('junction 4, straight: green message', (await msg(page)) === 'Keep going straight.', await msg(page));
  check('"Store Room" sign appears', (await st(page)).revealedSigns.includes('Store Room'));
  await wrongTurn(page, 'W', 'This is the first right. Turn right here.', -8, 0, 'junction 5', 'W');

  check('room boards are hidden until she reaches the doors', await page.evaluate(() => document.querySelector('.board').hidden));
  await walk(page, 'N', () => window.stage3.getState().step === 6);
  check('junction 5, right: green message', (await msg(page)) === 'Take the first right.', await msg(page));
  await walk(page, 'N', () => window.stage3.getState().stars === 2);
  check('star 2 at the doors', true);
  check('at the doors the instruction asks which door', (await st(page)).instruction === 'Which door is Room 12? Walk Ananya up to it.', (await st(page)).instruction);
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
  check('Room 2: the reason, "Not quite"', (await msg(page)) === 'That’s Room 2. Look for Room 12.' && (await bar(page)).title === 'Not quite', await msg(page));
  check('Room 2: its board turns amber', await page.evaluate(() => document.querySelectorAll('.board')[0].classList.contains('is-wrong')));
  await untilPhase(page, 'play');
  check('Room 2: stars unchanged', (await st(page)).stars === 2);

  await walk(page, 'E', () => window.stage3.getState().pos.x >= -5.6);
  await walk(page, 'N', () => window.stage3.getState().phase === 'feedback');
  check('Room 14 (second miss): "Here it is"', (await msg(page)) === 'That’s Room 14. Look for Room 12.' && (await bar(page)).title === 'Here it is', await msg(page));
  await untilPhase(page, 'play');
  check('second miss at the doors: Room 12’s board lights up', await page.evaluate(() => document.querySelectorAll('.board')[1].classList.contains('is-hint')));

  // kept in sessionStorage, which survives the move to the learning path
  await page.evaluate(() => window.addEventListener('game:complete', (e) => sessionStorage.setItem('test.complete', JSON.stringify(e.detail)), { once: true }));
  await walk(page, 'W', () => window.stage3.getState().pos.x <= -8);
  await walk(page, 'N', () => window.stage3.getState().phase !== 'play');
  check('Room 12: green message', (await msg(page)) === 'You found Room 12.' && (await bar(page)).kind === 'good', await msg(page));
  check('the timer stops when Room 12 is chosen', !(await st(page)).timerRunning);
  check('Room 12: its board turns green', await page.evaluate(() => document.querySelectorAll('.board')[1].classList.contains('is-right')));
  await until(page, () => window.stage3.getState().stars === 3);
  check('star 3 for Room 12', true);
  check('a walked trail was laid', (await st(page)).trailDots > 30);
  await page.keyboard.press('ArrowDown');
  check('walking is locked during the ending', ['moving', 'cinema'].includes((await st(page)).phase));
  check('the walking buttons are put away for the ending', await page.evaluate(() => document.querySelector('.pad').classList.contains('is-locked') && document.querySelector('.g3-moves').classList.contains('is-cinema')));
  check('Room 12’s door is still shut when she reaches it', (await st(page)).doorOpen === 0);
  let highest = 0;
  const watch = setInterval(async () => { try { highest = Math.max(highest, await camHeight()); } catch { /* page busy */ } }, 150);
  await until(page, () => { const d = window.stage3.getState().doorOpen; return d > 0.2 && d < 1.2; }, null, 20000);
  clearInterval(watch);
  check('the ending never lifts the camera above the walls', highest > 0 && highest < 3, String(highest));
  check('the door swings open before she walks through', true);
  await untilPhase(page, 'complete', 30000);
  check('the door ends fully open', (await st(page)).doorOpen > 1.35);
  // 21 December 2026: she used to stop in the doorway and fade there; now she goes in, to the desk
  check('she walks into Room 12, up to its desk', (await st(page)).pos.z < -7.8, String((await st(page)).pos.z));
  check('the door sound plays once', (await st(page)).sounds.doors === 1, String((await st(page)).sounds.doors));
  await until(page, () => !document.querySelector('.continue').hidden, null, 20000);
  check('end pictures are shown', await page.evaluate(() => !document.querySelector('.end').hidden && document.querySelector('.end-2').naturalWidth > 0 && getComputedStyle(document.querySelector('.end-2')).opacity === '1'));
  check('end card title', await page.evaluate(() => document.querySelector('.endcard .title').textContent === 'Segment 3 complete!'));
  // 22 December 2026: the pictures were cut top and bottom (cover); now whole, the space beside them the same picture blurred
  check('the end pictures show whole (nothing cut), the space beside them filled', await page.evaluate(() => [...document.querySelectorAll('.end > img')].every((i) => { const cs = getComputedStyle(i); const r = i.getBoundingClientRect(); return cs.objectFit === 'contain' && (r.width / r.height <= 16 / 9 + 0.01 || /glow\.webp/.test(cs.backgroundImage)); })));
  check('"Continue" has the keyboard focus', await page.evaluate(() => document.activeElement === document.querySelector('.continue')));
  check('the end pictures take the whole width (no moves card)', await page.evaluate(() => document.querySelector('.g3').classList.contains('is-ending') && getComputedStyle(document.querySelector('.g3-moves')).display === 'none'));
  check('all seven dots are done', await page.evaluate(() => [...document.querySelectorAll('.lk-dots li')].every((d) => d.classList.contains('is-done'))));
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
  console.log('\nStart again, Pause, Ask again, drag');
  const page = await open();
  await page.click(START);
  await sleep(250);
  await startAgain(page); // during the opening scene
  await untilPhase(page, 'play');
  check('"Start again" during the opening scene closes it and plays the directions', (await st(page)).session === 1 && await page.evaluate(() => !document.querySelector('.lk-open')));

  await walk(page, 'W', () => window.stage3.getState().phase === 'feedback');
  await startAgain(page); // during feedback and the walk back
  await untilPhase(page, 'play');
  let s = await st(page);
  check('"Start again" during feedback returns her to the start, facing north', near(s.pos, 0, 12) && s.step === 0 && s.trailDots === 0 && s.facing === 'N', JSON.stringify(s.pos));
  check('"Start again" puts the Hint away and clears the feedback bar', !s.hintShown && !s.feedback, JSON.stringify(s.feedback));
  check('"Start again" gives the full time again', s.timeLeft >= 269, String(s.timeLeft));

  // Pause: she stands still, and so does the timer.
  await page.click('.lk-pause');
  const p0 = await st(page);
  await page.keyboard.down('ArrowUp');
  await sleep(700);
  await page.keyboard.up('ArrowUp');
  const p1 = await st(page);
  check('Pause: walking does nothing', near(p1.pos, p0.pos.x, p0.pos.z) && p1.paused, JSON.stringify(p1.pos));
  check('Pause: the timer stands still', Math.abs(p1.timeLeft - p0.timeLeft) <= 1, `${p0.timeLeft} → ${p1.timeLeft}`);
  await page.keyboard.press('Escape');
  check('Escape resumes', !(await st(page)).paused);

  await page.keyboard.press('ArrowDown');
  await until(page, () => window.stage3.getState().facing === 'S');
  check('Down arrow faces her down the map', true);
  await sleep(1200);
  check('the camera does not turn round with her', (await camYaw(page)) < 0.01, String(await camYaw(page)));

  await page.evaluate(() => window.stage3.jump('J4'));
  s = await st(page);
  check('jump sets stars and signs as if walked', s.stars === 1 && s.revealedSigns.length === 3 && near(s.pos, -4, 0));
  await startAgain(page);
  await untilPhase(page, 'play');
  s = await st(page);
  check('"Start again" clears stars and signs', s.stars === 0 && s.revealedSigns.length === 0 && near(s.pos, 0, 12));
  check('signs are hidden again', await page.evaluate(() => [...document.querySelectorAll('.sign')].every((n) => n.hidden)));

  check('"Start again" shows the walking guide again', (await st(page)).guiding);
  await page.click('.ask');
  check('Ask again changes nothing', (await st(page)).step === 0 && near((await st(page)).pos, 0, 12));
  await until(page, () => !document.querySelector('.ask').disabled);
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

  // The on-screen buttons: hold Up, then Down.
  const padAt = (key) => page.evaluate((k) => { const r = document.querySelector(`.pad-btn[data-key="${k}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, key);
  const z0 = (await st(page)).pos.z;
  let at = await padAt('ArrowUp');
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await sleep(500);
  await page.mouse.up();
  check('holding the Forward button walks her up the map', (await st(page)).pos.z < z0 - 0.8, `${z0} → ${(await st(page)).pos.z}`);
  await sleep(150);
  const z1 = (await st(page)).pos.z;
  await sleep(250);
  check('she stops when the button is let go', Math.abs((await st(page)).pos.z - z1) < 0.01);
  at = await padAt('ArrowDown');
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await sleep(400);
  await page.mouse.up();
  check('holding the Down button walks her down the map', (await st(page)).facing === 'S' && (await st(page)).pos.z > z1 + 0.5, `${z1} → ${(await st(page)).pos.z}`);

  // Rapid opposite keys must not break anything.
  for (let i = 0; i < 12; i++) { await page.keyboard.down(i % 2 ? 'ArrowLeft' : 'ArrowRight'); await page.keyboard.up(i % 2 ? 'ArrowLeft' : 'ArrowRight'); }
  check('rapid taps leave the game waiting for a move', (await st(page)).phase === 'play');

  // "Start again" during the ending's camera shots.
  await page.evaluate(() => window.stage3.jump('ROOMS'));
  await walk(page, 'N', () => window.stage3.getState().phase !== 'play');
  await sleep(700);
  await startAgain(page);
  await untilPhase(page, 'play');
  s = await st(page);
  check('"Start again" during the ending restarts cleanly', s.stars === 0 && near(s.pos, 0, 12) && s.step === 0);
  check('"Start again" shuts Room 12’s door', s.doorOpen === 0);
  await sleep(2500);
  check('no late step from the old game', (await st(page)).phase === 'play' && await page.evaluate(() => document.querySelector('.end').hidden));
  check('no page errors', page.errors.length === 0, page.errors.join(' | '));
  await page.close();
}

// ── 3. Reduced motion ─────────────────────────────────────────────────
{
  console.log('\nReduced motion');
  const page = await open('?nosound', undefined, 'reduce');
  await page.click(START);
  await untilPhase(page, 'play', 3000);
  check('the opening scene goes without a zoom', await page.evaluate(() => !document.querySelector('.lk-open')));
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
  check('the opening scene fits: narrator, her words and Start on screen (the picture comes when she has finished)', await page.evaluate(() => ['.lk-open__guide .narrator', '.lk-open__words', '.lk-start'].every((q) => {
    const r = document.querySelector(q).getBoundingClientRect();
    return r.width > 40 && r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1;
  })));
  await page.click(START);
  await untilPhase(page, 'play');
  await sleep(1000); // the walking buttons pop up one after another first
  const sizes = await page.evaluate(() => ['.ask', ...document.querySelectorAll('.pad-btn')].map((q) => { const r = (typeof q === 'string' ? document.querySelector(q) : q).getBoundingClientRect(); return Math.min(r.width, r.height); }));
  check('Ask again and the walking buttons are at least 48 px', sizes.every((v) => v >= 47.9), sizes.join(', '));
  const clear = await page.evaluate(() => {
    const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const game = document.querySelector('.g3-visual').getBoundingClientRect();
    const moves = document.querySelector('.g3-moves').getBoundingClientRect();
    const fb = document.querySelector('.lk-fb').getBoundingClientRect();
    const line = document.querySelector('.g3-board').getBoundingClientRect();
    const ask = document.querySelector('.ask').getBoundingClientRect();
    return !hit(game, moves) && !hit(moves, fb) && moves.bottom <= innerHeight && moves.right <= innerWidth
      && [...document.querySelectorAll('.pad-btn')].every((b) => { const r = b.getBoundingClientRect(); return r.left >= moves.left - 1 && r.right <= moves.right + 1 && r.top >= moves.top - 1 && r.bottom <= moves.bottom + 1; })
      && ask.left >= line.left - 1 && ask.right <= line.right + 1 && ask.top >= line.top - 1 && ask.bottom <= line.bottom + 1 && ask.right <= innerWidth;
  });
  check('the moves card sits beside or under the game, inside the screen, with every walking button inside it; Ask again is on the board line', clear);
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
  check('no map, no opening scene and no moves card', await page.evaluate(() => !document.querySelector('.lk-open') && document.querySelector('canvas.map').hidden && document.querySelector('.g3-moves').hidden));
  await page.close();
}

// ── 6. In Segment 3: recorded voices, the launch cover, Back ──────────
{
  console.log('\nIn Segment 3');
  const clips = await (await fetch(`${base}/src/assets/audio/stage3/clips.json`)).json();
  const missing = [];
  for (const name of clips) if (!(await fetch(`${base}/src/assets/audio/stage3/${name}`, { method: 'HEAD' })).ok) missing.push(name);
  check('clips.json lists the 21 recorded lines, and every file is there', clips.length === 21 && clips.includes('controls.mp3') && missing.length === 0, missing.join(', '));

  // With sound: the recorded clips play (each is cut short here, so the test does not wait for them).
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  await page.addInitScript(() => {
    window.__played = [];
    HTMLMediaElement.prototype.play = function play() {
      if (this.muted) return Promise.resolve(); // a silent video (the narrator's) is no sound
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
  await until(page, () => document.querySelector('.lk-open__guide :is(.narrator-layer, .nv-still)')?.complete, null, 6000);
  await page.click(START);
  await untilPhase(page, 'play');
  const played = await page.evaluate(() => window.__played.join(','));
  await until(page, () => window.__played.includes('controls.mp3'), null, 4000).catch(() => {});
  const playedAll = await page.evaluate(() => window.__played.join(','));
  check('the opening scene plays the narrator’s recorded line, then the Senior’s; then she says how to walk Ananya', played.startsWith('intro.mp3,directions.mp3') && playedAll.startsWith('intro.mp3,directions.mp3,controls.mp3'), playedAll);
  check('no transcript when the recorded voices play', await page.evaluate(() => document.querySelector('.transcript').hidden));
  await page.click('.lk-back');
  await page.waitForURL(/\/path\.html/);
  check('Back goes to the learning path', true);
  check('no page errors', page.errors.length === 0, page.errors.join(' | '));
  await page.close();
}

// ── 7. Time is up ─────────────────────────────────────────────────────
{
  console.log('\nTime is up');
  const page = await open('?nosound&limit=3');
  await page.click(START);
  await untilPhase(page, 'play');
  await until(page, () => !document.querySelector('.lk-modal').hidden, null, 6000);
  check('at 0 the "Time is up" pop-up shows', await page.evaluate(() => document.querySelector('.lk-modal__title').textContent === 'Time is up'));
  const s0 = await st(page);
  check('the game stands still behind it', s0.paused);
  await page.locator('.lk-modal .lk-btn', { hasText: 'Start again' }).click();
  await untilPhase(page, 'play');
  const s1 = await st(page);
  check('"Start again" begins the game again', s1.session === s0.session + 1 && near(s1.pos, 0, 12) && s1.timerRunning, JSON.stringify({ a: s0.session, b: s1.session }));
  check('no page errors', page.errors.length === 0, page.errors.join(' | '));
  await page.close();
}

// ── 8. The camera never turns; each arrow walks her its way ──────────
{
  console.log('\nArrows and a camera that never turns');
  const page = await open();
  const padAt = (key) => page.evaluate((k) => { const r = document.querySelector(`.pad-btn[data-key="${k}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, key);
  // Hold an on-screen arrow until `fn` holds, noting the camera's widest turn meanwhile.
  let widest = 0;
  const holdPad = async (key, fn) => {
    const at = await padAt(key);
    await page.mouse.move(at.x, at.y); await page.mouse.down();
    const watch = setInterval(async () => { try { widest = Math.max(widest, await camYaw(page)); } catch { /* page busy */ } }, 80);
    try { await until(page, fn, null, 8000); } finally { clearInterval(watch); await page.mouse.up(); }
  };
  // the second left: hold Left
  await page.evaluate(() => window.stage3.jump('J3'));
  await holdPad('ArrowLeft', () => window.stage3.getState().step === 4);
  check('at the second left, holding Left walks her into the left corridor', (await bar(page)).kind !== 'fix');
  check('she faces the way she walks (left)', (await st(page)).facing === 'W');
  // on along the wing to the first right: hold Left, then Up
  await holdPad('ArrowLeft', () => window.stage3.getState().pos.x <= -8);
  await holdPad('ArrowUp', () => window.stage3.getState().step === 6);
  check('at the first right, holding Up takes her into the room corridor', (await bar(page)).kind !== 'fix');
  await sleep(500);
  check('the camera never turned while she walked left and up', widest < 0.01 && (await camYaw(page)) < 0.01, String(widest));
  // the arrow keys and a drag do the same
  await page.evaluate(() => window.stage3.jump('J3'));
  await hold(page, 'ArrowLeft', () => window.stage3.getState().step === 4);
  check('the left arrow key walks her left', (await st(page)).facing === 'W');
  await page.evaluate(() => window.stage3.jump('J3'));
  const box = await page.evaluate(() => { const r = document.querySelector('.stage').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.7 }; });
  await page.mouse.move(box.x, box.y); await page.mouse.down();
  await page.mouse.move(box.x - 50, box.y, { steps: 5 });
  try { await until(page, () => window.stage3.getState().step === 4, null, 8000); } finally { await page.mouse.up(); }
  check('a drag to the left walks her left', (await st(page)).facing === 'W');
  // the hint for the first right lights Forward
  await page.evaluate(() => window.stage3.jump('J5'));
  await hold(page, 'ArrowLeft', () => window.stage3.getState().phase === 'feedback'); // past the first right: a wrong try
  await untilPhase(page, 'play');
  await page.click('.lk-hint');
  check('the hint for the first right lights the Forward button', (await st(page)).pointing === 'ArrowUp' && (await bar(page)).text.includes('her right is forward'), (await bar(page)).text);
  check('no page errors', page.errors.length === 0, page.errors.join(' | '));
  await page.close();
}

await browser.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

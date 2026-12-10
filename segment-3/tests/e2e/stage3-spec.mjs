// Stage 3 acceptance check (STAGE3.md section 12). Needs Google Chrome.
//   node tests/e2e/stage3-spec.mjs [base-url] [screenshot-folder]
// Default base is the dev server; pass http://localhost:4173 to test the built site.
// The page uses the shared lesson layout (shared/lesson/README.md): the header
// (dots, Hint, Pause, Listen, timer), the instruction panel and the feedback bar.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const base = process.argv[2] || 'http://localhost:5173';
const only = process.env.ONLY; // e.g. ONLY=offline runs just that section
const out = process.argv[3] || 'tests/e2e/screenshots';
mkdirSync(out, { recursive: true });
let ok = 0, fail = 0;
const check = (name, cond, extra = '') => { cond ? ok++ : fail++; console.log(`${cond ? '  ok  ' : '  FAIL'} ${name}${cond || !extra ? '' : ' — ' + extra}`); };
const args = ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'];
const b = await chromium.launch({ channel: 'chrome', headless: true, args });

async function open({ viewport = { width: 1440, height: 900 }, reducedMotion, blockAudio, offline, query = '', cover } = {}) {
  const ctx = await b.newContext({ viewport, reducedMotion });
  const page = await ctx.newPage();
  page.errs = [];
  page.on('pageerror', (e) => page.errs.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/net::ERR|Failed to load resource/.test(m.text()) && page.errs.push(m.text().slice(0, 140)));
  if (blockAudio) await page.route('**/*.mp3', (r) => r.abort());
  await page.addInitScript((arriving) => {
    window.__max = 0; window.__completes = 0; let n = 0;
    window.addEventListener('game:complete', () => window.__completes++);
    window.lessonConfig = { onComplete: () => {} }; // stay on the page after Continue
    if (arriving) sessionStorage.setItem('segment3.cover', JSON.stringify(arriving)); // as if opened from the learning path
    const P = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      this.addEventListener('playing', () => { n++; window.__max = Math.max(window.__max, n); }, { once: true });
      const end = () => { n = Math.max(0, n - 1); };
      this.addEventListener('pause', end, { once: true }); this.addEventListener('ended', end, { once: true });
      return P.call(this);
    };
  }, cover || null);
  await page.goto(base + '/stage3.html' + query);
  // a dropped connection on a busy test server can lose a script: try once more
  await page.waitForFunction(() => window.stage3, null, { timeout: 15000 }).catch(async () => { await page.reload(); await page.waitForFunction(() => window.stage3); });
  if (offline) await ctx.setOffline(true);
  return { ctx, page };
}
const st = (page) => page.evaluate(() => window.stage3.getState());
const ready = (page, t = 60000) => page.waitForFunction(() => window.stage3.getState().phase === 'ready', null, { timeout: t });
const arrow = (page, d) => page.locator(`.g3-arrow[data-dir="${d}"]`);
const room = (page, id) => page.locator(`.g3-room[data-room="${id}"]`);
// the feedback bar: its bold title ("That’s it!", "Not quite", "Here it is", "Hint") and the words after it
const bar = (page) => page.evaluate(() => { const p = document.querySelector('.lk-fb__text'); const t = p.querySelector('b')?.textContent || ''; return { kind: document.querySelector('.lk-fb').dataset.kind || '', title: t, text: p.textContent.slice(t.length) }; });
const instr = (page) => page.evaluate(() => { const i = document.querySelector('.lk-instr'); return i.hidden ? null : i.textContent.trim(); });
const dots = (page) => page.evaluate(() => [...document.querySelectorAll('.lk-dots li')].map((d) => (d.className.includes('is-current') ? 'C' : d.className.includes('is-done') ? 'D' : '.')).join(''));
const shown = async (page) => { const o = []; for (const d of ['straight', 'left', 'right']) if (await arrow(page, d).isVisible()) o.push(d); return o.join(','); };
const signs = (page) => page.evaluate(() => [...document.querySelectorAll('.g3-sign')].filter((s) => !s.hidden).map((s) => s.textContent).join(','));
const same = (a, b) => a.node === b.node && a.heading === b.heading && a.stars === b.stars && a.pos.x === b.pos.x && a.pos.z === b.pos.z && a.revealedSigns.join() === b.revealedSigns.join();
// "Start again" in the pause pop-up (it replaced the old Reset button)
async function startAgain(page) {
  await page.locator('.lk-pause').click();
  await page.locator('.lk-modal .lk-btn', { hasText: 'Start again' }).click();
}
// how far a control strays from where it stood while it shakes (px)
async function shakeDrift(page, loc) {
  const at = async () => { const q = await loc.boundingBox(); return [q.x + q.width / 2, q.y + q.height / 2]; };
  const home = await at();
  await loc.click();
  let worst = 0;
  for (let i = 0; i < 10; i++) { const p = await at(); worst = Math.max(worst, Math.hypot(p[0] - home[0], p[1] - home[1])); await page.waitForTimeout(40); }
  return worst;
}

// ---------- full route with every wrong option on the way ----------
if (!only || only === 'route') {
console.log('\n# Full route, every incorrect branch, desktop');
{
  const { ctx, page } = await open();
  const topo = await page.evaluate(() => {
    const need = [[0, 12], [0, 8], [0, 4], [0, 0], [-4, 0], [-8, 0], [-8, -5], [-4.6, 8], [4.6, 4], [-4, 3.8], [-12.6, 0], [0, -4], [-3.8, 12], [3.8, 12], [-10.4, -6], [-5.6, -6]];
    const walls = [[2, 8], [-2, 4], [2, 0], [-6, -3], [-2, -3]];
    return { floor: need.every(([x, z]) => window.stage3.hasFloor(x, z)), walls: walls.every(([x, z]) => !window.stage3.hasFloor(x, z)) };
  });
  check('map: every node and branch end is on walkable floor; walls are where they should be', topo.floor && topo.walls, JSON.stringify(topo));
  check('the shared lesson header replaces the old top bar: title, back to the path, seven dots', await page.evaluate(() => document.querySelector('.lk-title')?.textContent === 'Find Room 12' && document.querySelector('.lk-back')?.getAttribute('href') === './path.html' && document.querySelectorAll('.lk-dots li').length === 7 && !document.querySelector('.topbar') && !document.querySelector('[data-ref="reset"], [data-ref="ask"], [data-ref="toast"]')));
  const s0 = await st(page);
  check('before Start: no arrows, no signs, no instruction; the timer (1.5 × 3 min = 4:30) is not running', (await signs(page)) === '' && (await shown(page)) === '' && (await instr(page)) === null && !s0.timerRunning && s0.timeLeftS === 270, JSON.stringify(s0));
  await page.screenshot({ path: `${out}/s3-00-start.png` });
  await page.locator('[data-ref="start"]').click();
  await page.waitForTimeout(1600);
  const op = await st(page);
  check('opening: choices hidden, no instruction, the opening line in the bar, timer still waiting', (await shown(page)) === '' && op.phase === 'intro' && (await instr(page)) === null && (await bar(page)).text === 'Follow the Senior’s directions and help Ananya reach Room 12.' && !op.timerRunning, JSON.stringify(op));
  await ready(page);
  await page.screenshot({ path: `${out}/s3-01-START.png` });
  const s1 = await st(page);
  check('first junction: the instruction asks, the timer runs, the first dot is current, Listen is open', (await instr(page)) === 'Which way did the Senior say? Tap an arrow.' && s1.timerRunning && (await dots(page)) === 'C......' && await page.locator('.lk-listen').isEnabled(), await dots(page));

  // [node, arrows offered, wrong options with their exact feedback, correct option, its feedback, next node]
  const steps = [
    ['START', 'straight,left,right', [['left', 'Not left. Go straight first.'], ['right', 'Not right. Go straight first.']], 'straight', 'Go straight.', 'J1'],
    ['J1', 'straight,left', [['left', 'This is the first left. Take the second left.']], 'straight', 'Keep going straight.', 'J2'],
    ['J2', 'straight,right', [['right', 'This is a right turning. Look for the second left.']], 'straight', 'Keep going straight.', 'J3'],
    ['J3', 'straight,left', [['straight', 'This is the second left. Turn left here.']], 'left', 'Take the second left.', 'J4'],
    ['J4', 'straight,left', [['left', 'Not left. Look for the first right.']], 'straight', 'Keep going straight.', 'J5'],
    ['J5', 'straight,right', [['straight', 'This is the first right. Turn right here.']], 'right', 'Take the first right.', 'ROOMS'],
  ];
  const expectSigns = { J1: '', J2: 'Library', J3: 'Library,Canteen', J4: 'Library,Canteen,Classroom Wing', J5: 'Library,Canteen,Classroom Wing,Store Room', ROOMS: 'Library,Canteen,Classroom Wing,Store Room' };
  const expectStars = { J1: 0, J2: 0, J3: 0, J4: 1, J5: 1, ROOMS: 2 };
  for (const [node, offered, wrongs, right, okText, next] of steps) {
    const before = await st(page);
    check(`${node}: offers ${offered}`, before.node === node && (await shown(page)) === offered, await shown(page));
    if (node === 'J4' || node === 'J5') {
      // relative directions on the westbound wing: Left is south (below), Right is north (above), Straight is west (left)
      const m = await page.locator('[data-ref="marker"]').boundingBox();
      const pos = async (d) => { const bx = await arrow(page, d).boundingBox(); return [bx.x + bx.width / 2 - (m.x + m.width / 2), bx.y + bx.height / 2 - (m.y + m.height)]; };
      const s = await pos('straight');
      const o = await pos(node === 'J4' ? 'left' : 'right');
      check(`${node}: Straight points west; ${node === 'J4' ? 'Left points south' : 'Right points north'}`, s[0] < -40 && Math.abs(s[1]) < 30 && (node === 'J4' ? o[1] > 40 : o[1] < -40), JSON.stringify({ s, o }));
    }
    for (const [i, [dir, text]] of wrongs.entries()) {
      const drift = node === 'START' && i === 0 ? await shakeDrift(page, arrow(page, dir)) : (await arrow(page, dir).click(), 0);
      if (node === 'START' && i === 0) check('a wrong arrow shakes where it stands (no jump while it shakes)', drift <= 8, `moved ${drift.toFixed(1)}px`);
      await page.waitForTimeout(250);
      const f = await bar(page);
      const first = i === 0;
      check(`${node}: wrong "${dir}" gives the exact feedback (${first ? '"Not quite"' : '"Here it is"'}) and changes nothing`, f.text === text && f.title === (first ? 'Not quite' : 'Here it is') && same(before, await st(page)), JSON.stringify(f));
      if (node === 'START' && first) {
        await page.screenshot({ path: `${out}/s3-01b-wrong.png` });
        check('after a wrong try Hint appears in the header', (await st(page)).hintShown);
      }
      await ready(page, 20000);
      if (node === 'START' && !first) check('a second wrong try shows the way: the right arrow has the dashed green edge', await arrow(page, right).evaluate((e) => e.classList.contains('is-answer')));
    }
    if (node === 'J1') {
      // Hint: the right arrow lights up, the Senior's words go in the bar, the directions are said again
      await page.locator('.lk-hint').click();
      await page.waitForTimeout(300);
      const f = await bar(page);
      check('Hint: the right arrow lights up, the hint is in the bar and the directions replay', await arrow(page, right).evaluate((e) => e.classList.contains('is-hint')) && f.title === 'Hint' && f.text.includes('second left') && (await st(page)).phase === 'replay', JSON.stringify(f));
      await page.screenshot({ path: `${out}/s3-01c-hint.png` });
      await ready(page, 30000);
    }
    await arrow(page, right).click();
    await page.waitForTimeout(260);
    const f = await bar(page);
    const mid = await st(page);
    check(`${node}: correct "${right}" says "That’s it!" and the direction; arrows hidden while she moves; Hint gone`, f.title === 'That’s it!' && f.text === okText && mid.phase === 'moving' && (await shown(page)) === '' && !mid.hintShown, JSON.stringify(f) + ' / ' + mid.phase);
    if (node === 'J3') await page.screenshot({ path: `${out}/s3-02-turning.png` });
    await ready(page, 30000);
    const after = await st(page);
    check(`${node} → ${next}: arrives, signs "${expectSigns[next]}", ${expectStars[next]} star(s)`, after.node === next && (await signs(page)) === expectSigns[next] && after.stars === expectStars[next], JSON.stringify(after));
    if (node === 'J3') check('J3: passes through the wing to J4 without another tap, now facing west', after.pos.x === -4 && after.pos.z === 0 && after.heading === 'W');
    if (next === 'J4' || next === 'J5') await page.screenshot({ path: `${out}/s3-03-${next}.png` });
  }
  check('at the rooms: the instruction, the seventh dot, an empty feedback bar', (await instr(page)) === 'Which room is Room 12? Tap its board.' && (await dots(page)) === 'DDDDDDC' && (await bar(page)).kind === '', await dots(page));
  // Listen (the old "Ask again") does not change progress
  const b4 = await st(page);
  await page.locator('.lk-listen').click();
  await page.waitForTimeout(400);
  check('Listen replays the directions and locks the choices meanwhile', (await st(page)).phase === 'replay' && await room(page, '12').isDisabled());
  await ready(page, 30000);
  check('Listen leaves position, heading, stars, signs and state unchanged', same(b4, await st(page)));
  // Pause freezes everything; Resume carries on
  await page.locator('.lk-pause').click();
  const p1 = await st(page); await page.waitForTimeout(1200); const p2 = await st(page);
  check('Pause: the pop-up opens, the timer stops counting and nothing moves', p1.paused && p2.paused && await page.locator('.lk-modal').isVisible() && p1.timeLeftS === p2.timeLeftS && same(p1, p2), JSON.stringify(p2));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  check('Escape resumes; the timer runs again', !(await st(page)).paused && (await st(page)).timerRunning);
  // rooms
  await page.screenshot({ path: `${out}/s3-04-ROOMS.png` });
  const boards = await page.evaluate(() => [...document.querySelectorAll('.g3-room')].map((r) => { const q = r.getBoundingClientRect(); return [r.textContent, !r.hidden && q.left >= 0 && q.right <= innerWidth && q.top >= 0, Math.round(q.height)]; }));
  check('all three room boards are shown, on screen and at least 48px tall', boards.length === 3 && boards.every((x) => x[1] && x[2] >= 48) && boards.map((x) => x[0]).join() === 'Room 2,Room 12,Room 14', JSON.stringify(boards));
  for (const [id, text] of [['2', 'That’s Room 2. Look for Room 12.'], ['14', 'That’s Room 14. Look for Room 12.']]) {
    const before = await st(page);
    const drift = await shakeDrift(page, room(page, id));
    const f = await bar(page);
    await ready(page, 20000);
    check(`ROOMS: wrong Room ${id} gives the exact feedback, shakes in place and changes nothing`, f.text === text && drift <= 8 && same(before, await st(page)), `${JSON.stringify(f)} drift ${drift.toFixed(1)}`);
  }
  await page.evaluate(() => { const r = document.querySelector('.g3-room[data-room="12"]'); r.click(); r.click(); r.click(); }); // rapid taps
  await page.waitForTimeout(260);
  const f12 = await bar(page);
  const e1 = await st(page);
  check('ROOMS: Room 12 says "That’s it!"; the timer stops; every dot is done', f12.title === 'That’s it!' && f12.text === 'You found Room 12.' && !e1.timerRunning && (await dots(page)) === 'DDDDDDD', JSON.stringify(f12));
  // the ending: tracking shot, pan across the route, black, then the pictures
  check('ending: letterbox on, the goal out of the way, no instruction, Listen closed', await page.evaluate(() => document.querySelector('.g3').classList.contains('is-cinema') && getComputedStyle(document.querySelector('[data-ref="goal"]')).pointerEvents === 'none' && document.querySelector('.lk-instr').hidden && document.querySelector('.lk-listen').disabled));
  await page.waitForFunction(() => window.stage3.getState().phase === 'cinema', null, { timeout: 20000 });
  const size = () => page.evaluate(() => { const m = document.querySelector('[data-ref="marker"]').getBoundingClientRect(); const d = document.querySelector('.g3').getBoundingClientRect(); return [(m.x - d.x) / d.width, (m.y - d.y) / d.height]; });
  const close = await size(); await page.screenshot({ path: `${out}/s3-04a-track.png` });
  await page.waitForTimeout(2700); const wide = await size(); await page.screenshot({ path: `${out}/s3-04b-pan.png` });
  check('ending: the camera pans away from the door to show the route', Math.hypot(close[0] - wide[0], close[1] - wide[1]) > 0.15 && (await st(page)).phase === 'cinema', `${close} -> ${wide}`);
  await page.waitForFunction(() => +getComputedStyle(document.querySelector('[data-ref="black"]')).opacity > 0.98, null, { timeout: 10000 });
  check('ending: the screen is black before any picture shows', await page.evaluate(() => document.querySelector('[data-ref="complete"]').hidden) && (await st(page)).phase === 'cinema');
  await page.waitForFunction(() => window.stage3.getState().phase === 'complete', null, { timeout: 20000 });
  await page.waitForFunction(() => !document.querySelector('[data-ref="continue"]').hidden, null, { timeout: 30000 });
  await page.waitForTimeout(500);
  check('ending: the black screen has gone once the picture is up', await page.evaluate(() => +getComputedStyle(document.querySelector('[data-ref="black"]')).opacity === 0));
  await page.screenshot({ path: `${out}/s3-05-complete.png` });
  check('completion: registration room shown, 3 stars, title and Continue', (await st(page)).stars === 3 && (await page.locator('.g3-complete__title').textContent()) === 'Registration Room Found!' && await page.locator('[data-ref="continue"]').isVisible());
  await page.evaluate(() => { const c = document.querySelector('[data-ref="continue"]'); c.click(); c.click(); });
  check('Continue fires game:complete exactly once and saves the stage as done', (await page.evaluate(() => window.__completes)) === 1 && (await page.evaluate(() => JSON.parse(localStorage.getItem('segment3.progress')).stage3)) === 'done');
  check('no solid lips under the controls', await page.evaluate(() => [...document.querySelectorAll('.lk button, .g3-goal, .g3-stars')].every((e) => !/\) 0px [1-9][\d.]*px 0px/.test(getComputedStyle(e).boxShadow))));
  check('voiceovers never overlapped', (await page.evaluate(() => window.__max)) <= 1, 'max ' + await page.evaluate(() => window.__max));
  check('no errors', page.errs.length === 0, page.errs.join(' | '));
  await ctx.close();
}
}

// ---------- Start again (the pause pop-up), rapid clicks, pause during a walk ----------
if (!only || only === 'reset') {
console.log('\n# Start again, pause and rapid clicks');
{
  const { ctx, page } = await open();
  await page.locator('[data-ref="start"]').click();
  await page.waitForTimeout(2500);
  await startAgain(page); // during the opening voiceover
  await page.waitForTimeout(300);
  check('Start again during the opening restarts it cleanly', (await st(page)).phase === 'intro' && (await st(page)).session === 1 && !(await st(page)).paused);
  await ready(page);
  await page.evaluate(() => { const a = document.querySelector('.g3-arrow[data-dir="straight"]'); a.click(); a.click(); a.click(); });
  await ready(page, 30000);
  check('triple click on an arrow advances exactly one junction', (await st(page)).node === 'J1');
  await arrow(page, 'straight').click();
  await page.waitForTimeout(700); // mid-movement
  await page.locator('.lk-pause').click();
  const w1 = await st(page); await page.waitForTimeout(1000); const w2 = await st(page);
  check('Pause during a walk: Ananya and the camera stand still, the voice stops', w1.phase === 'moving' && w1.pos.z === w2.pos.z && w1.trail === w2.trail && await page.evaluate(() => [...document.querySelectorAll('audio')].every((a) => a.paused)), JSON.stringify([w1.pos, w2.pos]));
  await page.locator('.lk-modal .lk-btn', { hasText: 'Resume' }).click();
  await page.waitForTimeout(900);
  check('Resume: the walk carries on', (await st(page)).pos.z < w2.pos.z, JSON.stringify((await st(page)).pos));
  await arrow(page, 'straight').waitFor({ state: 'visible', timeout: 30000 }).catch(() => {});
  await ready(page, 30000);
  await arrow(page, 'straight').click();
  await page.waitForTimeout(700); // mid-movement
  const moving = await st(page);
  await startAgain(page);
  await page.waitForTimeout(400);
  const r1 = await st(page);
  check('Start again during movement returns to START facing north, trail and signs cleared, fresh timer', moving.phase === 'moving' && r1.node === 'START' && r1.heading === 'N' && r1.pos.z === 12 && r1.trail === 0 && r1.revealedSigns.length === 0 && r1.stars === 0 && r1.timeLeftS === 270 && !r1.timerRunning, JSON.stringify(r1));
  await page.waitForTimeout(4000);
  check('no stale callback moved the game on after Start again', (await st(page)).node === 'START');
  await ready(page);
  await arrow(page, 'left').click(); await page.waitForTimeout(200);
  await startAgain(page); await page.waitForTimeout(300);
  check('Start again during feedback works; Hint and the feedback are cleared', (await st(page)).phase === 'intro' && !(await st(page)).hintShown && (await bar(page)).kind !== 'fix');
  await ready(page);
  await page.locator('.lk-listen').click(); await page.waitForTimeout(500);
  await startAgain(page); await page.waitForTimeout(300);
  check('Start again during Listen works', (await st(page)).phase === 'intro');
  await ready(page);
  check('after all restarts the game is playable from START', (await st(page)).node === 'START' && (await shown(page)) === 'straight,left,right');
  check('voiceovers never overlapped', (await page.evaluate(() => window.__max)) <= 1);
  check('no errors', page.errs.length === 0, page.errs.join(' | '));
  await ctx.close();
}
console.log('\n# The timer runs out (?limit=3)');
{
  const { ctx, page } = await open({ query: '?limit=3' });
  await page.evaluate(() => window.stage3.jump('J2'));
  await page.waitForFunction(() => !document.querySelector('.lk-modal').hidden, null, { timeout: 10000 });
  const title = await page.locator('.lk-modal__title').textContent();
  await page.locator('.lk-modal .lk-btn', { hasText: 'Start again' }).click(); await page.waitForTimeout(300);
  const s = await st(page);
  check('?limit= sets the timer; at 0 "Time is up", and Start again plays the opening from START', title === 'Time is up' && s.phase === 'intro' && s.node === 'START' && s.timeLeftS === 3 && !s.timerRunning, `${title} ${JSON.stringify(s)}`);
  await ctx.close();
}
}

// ---------- keyboard, reduced motion, small landscape, missing audio ----------
async function quickRoute(page, viaKeys) {
  await ready(page);
  for (const [dir, key] of [['straight', 'ArrowUp'], ['straight', 'ArrowUp'], ['straight', 'ArrowUp'], ['left', 'ArrowLeft'], ['straight', 'ArrowUp'], ['right', 'ArrowRight']]) {
    if (viaKeys) await page.keyboard.press(key); else await arrow(page, dir).click();
    await page.waitForTimeout(300);
    await ready(page, 40000);
  }
  return st(page);
}
if (!only || only === 'more') {
console.log('\n# Keyboard');
{
  const { ctx, page } = await open();
  await page.locator('[data-ref="start"]').focus(); await page.keyboard.press('Enter');
  const s = await quickRoute(page, true);
  check('arrow keys follow the whole route (Up, Left and Right are relative to her heading)', s.node === 'ROOMS', JSON.stringify(s));
  for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement?.dataset.room === '12')) break; }
  const ring = await page.evaluate(() => document.activeElement?.dataset.room === '12' && getComputedStyle(document.activeElement).outlineStyle !== 'none');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.stage3.getState().phase === 'complete', null, { timeout: 20000 });
  check('Room 12 can be reached with Tab (visible focus ring) and chosen with Enter', ring);
  await ctx.close();
}
console.log('\n# Reduced motion, arriving from the learning path');
{
  const { ctx, page } = await open({ reducedMotion: 'reduce', cover: { kicker: 'Stage 3', title: 'Find Room 12' } });
  await page.waitForTimeout(800);
  const clear = await page.evaluate(() => { const c = document.querySelector('.cover'); const s = document.querySelector('[data-ref="start"]').getBoundingClientRect(); const top = document.elementFromPoint(s.x + s.width / 2, s.y + s.height / 2); return (!c || c.hidden) && !!top?.closest('[data-ref="start"]'); });
  check('with reduced motion the launch cover never covers the page (Start can be tapped)', clear);
  await page.locator('[data-ref="start"]').click();
  const s = await quickRoute(page, false);
  check('route completes with reduced motion', s.node === 'ROOMS' && s.stars === 2);
  await ctx.close();
}
console.log('\n# Arriving from the learning path (the cover lifts)');
{
  const { ctx, page } = await open({ cover: { kicker: 'Stage 3', title: 'Find Room 12' } });
  const lifted = await page.waitForFunction(() => { const c = document.querySelector('.cover'); return !!c && c.hidden; }, null, { timeout: 8000 }).then(() => true, () => false);
  check('the launch cover lifts and is gone after about a second', lifted);
  await ctx.close();
}
for (const [w, h] of [[740, 360], [844, 390], [390, 844]]) {
  console.log(`\n# Small screen (${w}x${h})`);
  const { ctx, page } = await open({ viewport: { width: w, height: h } });
  await page.locator('[data-ref="start"]').click();
  await ready(page);
  await page.waitForTimeout(600); // the instruction panel has just appeared: let the map re-fit
  const sizes = await page.evaluate(() => [...document.querySelectorAll('.g3-arrow')].filter((e) => !e.hidden).map((e) => { const q = e.getBoundingClientRect(); return [Math.round(q.width), Math.round(q.height), q.left >= 0 && q.right <= innerWidth && q.top >= 0 && q.bottom <= innerHeight]; }));
  const head = await page.evaluate(() => ['.lk-pause', '.lk-listen', '.lk-back'].every((s) => { const q = document.querySelector(s).getBoundingClientRect(); return q.width >= 40 && q.height >= 40; }));
  const face = await page.evaluate(() => { const m = document.querySelector('[data-ref="marker"]').getBoundingClientRect(); return [...document.querySelectorAll('.g3-arrow')].filter((e) => !e.hidden).every((e) => { const q = e.getBoundingClientRect(); const ox = Math.min(q.right, m.right) - Math.max(q.left, m.left); const oy = Math.min(q.bottom, m.bottom) - Math.max(q.top, m.top); return ox <= 12 || oy <= 12; }); });
  check('every arrow is at least 48px and on screen; the header buttons at least 40px', sizes.length === 3 && sizes.every(([sw, sh, on]) => sw >= 48 && sh >= 48 && on) && head, JSON.stringify(sizes));
  check('no arrow covers Ananya’s portrait (12px of rim at most)', face);
  await page.screenshot({ path: `${out}/s3-06-small-${w}x${h}.png` });
  const s = await quickRoute(page, false);
  const boards = await page.evaluate(() => { const q = [...document.querySelectorAll('.g3-room')].map((r) => r.getBoundingClientRect()); return q.every((r) => r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight) && q[0].right <= q[1].left + 1 && q[1].right <= q[2].left + 1; });
  check('route completes; all room boards are on screen and do not overlap', s.node === 'ROOMS' && boards);
  await ctx.close();
}
console.log('\n# Missing audio (all recordings blocked)');
{
  const { ctx, page } = await open({ blockAudio: true });
  await page.locator('[data-ref="start"]').click();
  await ready(page, 90000);
  check('game still reaches the first choice; a labelled transcript is shown', await page.locator('[data-ref="transcript"]').isVisible() && (await page.locator('[data-ref="transcript"]').textContent()).startsWith('Transcript (audio is not available'));
  await arrow(page, 'straight').click(); await page.waitForTimeout(300); await ready(page, 60000);
  check('choices still work without audio', (await st(page)).node === 'J1');
  await ctx.close();
}
}
if (base.includes('4173')) {
  console.log('\n# Offline (built site, after first load)');
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  await page.goto(base + '/stage3.html');
  await page.waitForFunction(() => navigator.serviceWorker.getRegistration().then((r) => Boolean(r && r.active && r.active.state === 'activated')), null, { timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 10000 });
  await ctx.setOffline(true);
  await page.reload();
  await page.waitForFunction(() => window.stage3, null, { timeout: 10000 });
  await page.locator('[data-ref="start"]').click();
  await ready(page);
  await arrow(page, 'straight').click(); await page.waitForTimeout(300); await ready(page, 40000);
  const img = await page.evaluate(async () => { const i = document.querySelector('.g3-complete img'); await i.decode().catch(() => {}); return i.naturalWidth > 0 && document.querySelector('.g3-marker img').naturalWidth > 0; });
  check('offline: the game loads, plays with audio and has its pictures', (await st(page)).node === 'J1' && img && !(await page.locator('[data-ref="transcript"]').isVisible()));
  await ctx.close();
}
console.log(`\n${ok} passed, ${fail} failed`);
await b.close();
process.exit(fail ? 1 : 0);

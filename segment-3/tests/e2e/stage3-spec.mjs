// Stage 3 acceptance check (the brief's section 12). Needs Google Chrome.
//   node tests/e2e/stage3-spec.mjs [base-url] [screenshot-folder]
// Default base is the dev server; pass http://localhost:4173 to test the built site.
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

async function open({ viewport = { width: 1440, height: 900 }, reducedMotion, blockAudio, offline } = {}) {
  const ctx = await b.newContext({ viewport, reducedMotion });
  const page = await ctx.newPage();
  page.errs = [];
  page.on('pageerror', (e) => page.errs.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/net::ERR|Failed to load resource/.test(m.text()) && page.errs.push(m.text().slice(0, 140)));
  if (blockAudio) await page.route('**/*.mp3', (r) => r.abort());
  await page.addInitScript(() => {
    window.__max = 0; window.__completes = 0; let n = 0;
    window.addEventListener('game:complete', () => window.__completes++);
    window.lessonConfig = { onComplete: () => {} }; // stay on the page after Continue
    const P = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      this.addEventListener('playing', () => { n++; window.__max = Math.max(window.__max, n); }, { once: true });
      const end = () => { n = Math.max(0, n - 1); };
      this.addEventListener('pause', end, { once: true }); this.addEventListener('ended', end, { once: true });
      return P.call(this);
    };
  });
  await page.goto(base + '/stage3.html');
  await page.waitForFunction(() => window.stage3);
  if (offline) await ctx.setOffline(true);
  return { ctx, page };
}
const st = (page) => page.evaluate(() => window.stage3.getState());
const ready = (page, t = 60000) => page.waitForFunction(() => window.stage3.getState().phase === 'ready', null, { timeout: t });
const arrow = (page, d) => page.locator(`.g3-arrow[data-dir="${d}"]`);
const room = (page, id) => page.locator(`.g3-room[data-room="${id}"]`);
const toast = (page) => page.locator('[data-ref="toast"]').textContent();
const shown = async (page) => { const o = []; for (const d of ['straight', 'left', 'right']) if (await arrow(page, d).isVisible()) o.push(d); return o.join(','); };
const signs = (page) => page.evaluate(() => [...document.querySelectorAll('.g3-sign')].filter((s) => !s.hidden).map((s) => s.textContent).join(','));
const same = (a, b) => a.node === b.node && a.heading === b.heading && a.stars === b.stars && a.pos.x === b.pos.x && a.pos.z === b.pos.z && a.revealedSigns.join() === b.revealedSigns.join();

// ---------- full route with every wrong option on the way ----------
console.log('\n# Full route, every incorrect branch, desktop');
{
  const { ctx, page } = await open();
  const topo = await page.evaluate(() => {
    const need = [[0, 12], [0, 8], [0, 4], [0, 0], [-4, 0], [-8, 0], [-8, -5], [-4.6, 8], [4.6, 4], [-4, 3.8], [-12.6, 0], [0, -4], [-3.8, 12], [3.8, 12], [-10.4, -6], [-5.6, -6]];
    const walls = [[2, 8], [-2, 4], [2, 0], [-6, -3], [-2, -3]];
    return { floor: need.every(([x, z]) => window.stage3.hasFloor(x, z)), walls: walls.every(([x, z]) => !window.stage3.hasFloor(x, z)) };
  });
  check('map: every node and branch end is on walkable floor; walls are where they should be', topo.floor && topo.walls, JSON.stringify(topo));
  check('landmarks hidden and no arrows before the game starts', (await signs(page)) === '' && (await shown(page)) === '');
  await page.screenshot({ path: `${out}/s3-00-start.png` });
  await page.locator('[data-ref="start"]').click();
  await page.waitForTimeout(1200);
  check('choices hidden while the intro and directions play', (await shown(page)) === '' && (await st(page)).phase === 'intro');
  await ready(page);
  await page.screenshot({ path: `${out}/s3-01-START.png` });

  // [node, arrows offered, wrong options with their exact feedback, correct option, its feedback, next node]
  const steps = [
    ['START', 'straight,left,right', [['left', 'Not left. Go straight first.'], ['right', 'Not right. Go straight first.']], 'straight', 'That’s right! Go straight.', 'J1'],
    ['J1', 'straight,left', [['left', 'This is the first left. Take the second left.']], 'straight', 'Good! Keep going straight.', 'J2'],
    ['J2', 'straight,right', [['right', 'This is a right turning. Look for the second left.']], 'straight', 'That’s right! Keep going straight.', 'J3'],
    ['J3', 'straight,left', [['straight', 'This is the second left. Turn left here.']], 'left', 'Well done! Take the second left.', 'J4'],
    ['J4', 'straight,left', [['left', 'Not left. Look for the first right.']], 'straight', 'Good! Keep going straight.', 'J5'],
    ['J5', 'straight,right', [['straight', 'This is the first right. Turn right here.']], 'right', 'Great! Take the first right.', 'ROOMS'],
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
    for (const [dir, text] of wrongs) {
      await arrow(page, dir).click();
      await page.waitForTimeout(250);
      const t = await toast(page);
      await ready(page, 20000);
      check(`${node}: wrong "${dir}" gives the exact feedback and changes nothing`, t === text && same(before, await st(page)), t);
    }
    await arrow(page, right).click();
    await page.waitForTimeout(260);
    const t = await toast(page);
    const mid = await st(page);
    check(`${node}: correct "${right}" gives the exact feedback; arrows hidden while she moves`, t === okText && mid.phase === 'moving' && (await shown(page)) === '', t + ' / ' + mid.phase);
    if (node === 'J3') await page.screenshot({ path: `${out}/s3-02-turning.png` });
    await ready(page, 30000);
    const after = await st(page);
    check(`${node} → ${next}: arrives, signs "${expectSigns[next]}", ${expectStars[next]} star(s)`, after.node === next && (await signs(page)) === expectSigns[next] && after.stars === expectStars[next], JSON.stringify(after));
    if (node === 'J3') check('J3: passes through the wing to J4 without another tap, now facing west', after.pos.x === -4 && after.pos.z === 0 && after.heading === 'W');
    if (next === 'J4' || next === 'J5') await page.screenshot({ path: `${out}/s3-03-${next}.png` });
  }
  // ask again does not change progress
  const b4 = await st(page);
  await page.locator('[data-ref="ask"]').click();
  await page.waitForTimeout(400);
  check('Ask again locks the choices while the directions replay', (await st(page)).phase === 'replay' && await room(page, '12').isDisabled());
  await ready(page, 30000);
  check('Ask again leaves position, heading, stars, signs and state unchanged', same(b4, await st(page)));
  // rooms
  await page.screenshot({ path: `${out}/s3-04-ROOMS.png` });
  const boards = await page.evaluate(() => [...document.querySelectorAll('.g3-room')].map((r) => { const q = r.getBoundingClientRect(); return [r.textContent, !r.hidden && q.left >= 0 && q.right <= innerWidth && q.top >= 0, Math.round(q.height)]; }));
  check('all three room boards are shown, on screen and at least 48px tall', boards.length === 3 && boards.every((x) => x[1] && x[2] >= 48) && boards.map((x) => x[0]).join() === 'Room 2,Room 12,Room 14', JSON.stringify(boards));
  for (const [id, text] of [['2', 'That’s Room 2. Look for Room 12.'], ['14', 'That’s Room 14. Look for Room 12.']]) {
    const before = await st(page);
    await room(page, id).click();
    await page.waitForTimeout(250);
    const t = await toast(page);
    await ready(page, 20000);
    check(`ROOMS: wrong Room ${id} gives the exact feedback and changes nothing`, t === text && same(before, await st(page)), t);
  }
  await page.evaluate(() => { const r = document.querySelector('.g3-room[data-room="12"]'); r.click(); r.click(); r.click(); }); // rapid taps
  await page.waitForTimeout(260);
  check('ROOMS: Room 12 gives the exact feedback', (await toast(page)) === 'Excellent! You found Room 12.');
  // the ending: tracking shot, pan across the route, black, then the pictures
  check('ending: letterbox on and the controls are out of the way', await page.evaluate(() => document.querySelector('.g3').classList.contains('is-cinema') && getComputedStyle(document.querySelector('[data-ref="reset"]')).pointerEvents === 'none'));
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
  check('voiceovers never overlapped', (await page.evaluate(() => window.__max)) <= 1, 'max ' + await page.evaluate(() => window.__max));
  check('no errors', page.errs.length === 0, page.errs.join(' | '));
  await ctx.close();
}

// ---------- reset, rapid clicks ----------
console.log('\n# Reset and rapid clicks');
{
  const { ctx, page } = await open();
  await page.locator('[data-ref="start"]').click();
  await page.waitForTimeout(2500);
  await page.locator('[data-ref="reset"]').click(); // during the opening voiceover
  await page.waitForTimeout(300);
  check('Reset during the opening restarts it cleanly', (await st(page)).phase === 'intro' && (await st(page)).session === 1);
  await ready(page);
  await page.evaluate(() => { const a = document.querySelector('.g3-arrow[data-dir="straight"]'); a.click(); a.click(); a.click(); });
  await ready(page, 30000);
  check('triple click on an arrow advances exactly one junction', (await st(page)).node === 'J1');
  await arrow(page, 'straight').click();
  await page.waitForTimeout(700); // mid-movement
  const moving = await st(page);
  await page.locator('[data-ref="reset"]').click();
  await page.waitForTimeout(400);
  const r1 = await st(page);
  check('Reset during movement returns to START facing north, trail and signs cleared', moving.phase === 'moving' && r1.node === 'START' && r1.heading === 'N' && r1.pos.z === 12 && r1.trail === 0 && r1.revealedSigns.length === 0 && r1.stars === 0, JSON.stringify(r1));
  await page.waitForTimeout(4000);
  check('no stale callback moved the game on after Reset', (await st(page)).node === 'START');
  await ready(page);
  await arrow(page, 'left').click(); await page.waitForTimeout(200);
  await page.locator('[data-ref="reset"]').click(); await page.waitForTimeout(300);
  check('Reset during feedback works', (await st(page)).phase === 'intro');
  await ready(page);
  await page.locator('[data-ref="ask"]').click(); await page.waitForTimeout(500);
  await page.locator('[data-ref="reset"]').click(); await page.waitForTimeout(300);
  check('Reset during Ask again works', (await st(page)).phase === 'intro');
  await ready(page);
  check('after all resets the game is playable from START', (await st(page)).node === 'START' && (await shown(page)) === 'straight,left,right');
  check('voiceovers never overlapped', (await page.evaluate(() => window.__max)) <= 1);
  check('no errors', page.errs.length === 0, page.errs.join(' | '));
  await ctx.close();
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
console.log('\n# Reduced motion');
{
  const { ctx, page } = await open({ reducedMotion: 'reduce' });
  await page.locator('[data-ref="start"]').click();
  const s = await quickRoute(page, false);
  check('route completes with reduced motion', s.node === 'ROOMS' && s.stars === 2);
  await ctx.close();
}
console.log('\n# Small landscape (740x360)');
{
  const { ctx, page } = await open({ viewport: { width: 740, height: 360 } });
  await page.locator('[data-ref="start"]').click();
  await ready(page);
  const sizes = await page.evaluate(() => [...document.querySelectorAll('.g3-arrow, [data-ref="reset"], [data-ref="ask"]')].filter((e) => !e.hidden).map((e) => { const q = e.getBoundingClientRect(); return [Math.round(q.width), Math.round(q.height), q.left >= 0 && q.right <= innerWidth && q.top >= 0 && q.bottom <= innerHeight]; }));
  check('every control is at least 48px and on screen', sizes.length === 5 && sizes.every(([w, h, on]) => w >= 48 && h >= 48 && on), JSON.stringify(sizes));
  await page.screenshot({ path: `${out}/s3-06-small.png` });
  const s = await quickRoute(page, false);
  const boards = await page.evaluate(() => [...document.querySelectorAll('.g3-room')].every((r) => { const q = r.getBoundingClientRect(); return q.left >= 0 && q.right <= innerWidth && q.top >= 0 && q.bottom <= innerHeight; }));
  check('route completes and all room boards are on screen', s.node === 'ROOMS' && boards);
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

// Ananya opening Room 12's door: reach before the swing, push during it, "Start again" (Pause),
// reduced motion, and a missing picture. Run from segment-3/ with the project
// served on port 5173: node tests/e2e/door-action-spec.mjs [http://localhost:5173/segment-3]
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--enable-webgl', '--ignore-gpu-blocklist'] });
const base = (process.argv[2] || 'http://localhost:5173/segment-3').replace(/\/$/, '');
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const state = () => page.evaluate(() => window.stage3.getState());
const until = (fn, timeout = 20000) => page.waitForFunction(fn, null, { timeout, polling: 20 });
async function approach(query = '') {
  await page.goto(`${base}/stage3.html?nosound${query}`, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '.devm { display: none !important; }' }); // the local dev menu's tab
  await until(() => window.stage3);
  await page.evaluate(() => window.stage3.jump('ROOMS'));
  await page.keyboard.down('ArrowUp');
  await until(() => window.stage3.getState().phase !== 'play');
  await page.keyboard.up('ArrowUp');
}
try {
  await approach();
  const reach = await (await until(() => {
    const s = window.stage3.getState();
    return (s.playerAction === 'door' || s.doorOpen > 0) ? s : false;
  })).jsonValue();
  assert.equal(reach.playerAction, 'door', 'character must reach before door starts opening');
  assert.equal(reach.doorOpen, 0, 'door stays shut during reach');
  await until(() => window.stage3.getState().doorOpen > 0.25);
  assert.equal((await state()).playerAction, 'door', 'push remains active during swing');
  await page.screenshot({ path: 'tests/e2e/screenshots/door-in-game.png' });
  await until(() => window.stage3.getState().moving);
  assert.equal((await state()).playerAction, null, 'action ends before walking through');
  console.log('PASS reach, synchronized push, return to walking');

  await approach();
  await until(() => window.stage3.getState().playerAction === 'door');
  // "Start again" in the Pause pop-up, from the keyboard.
  await page.focus('.lk-pause');
  await page.keyboard.press('Enter');
  await page.locator('.lk-modal .lk-btn', { hasText: 'Start again' }).focus();
  await page.keyboard.press('Enter');
  assert.equal((await state()).playerAction, null, '"Start again" cancels action');
  await new Promise(r => setTimeout(r, 1800));
  assert.equal((await state()).doorOpen, 0, 'cancelled sequence must not reopen door');
  console.log('PASS "Start again" during reach');

  await approach('&reduced');
  await until(() => window.stage3.getState().doorOpen > 1.35);
  assert.equal((await state()).playerAction, null, 'reduced motion skips the action');
  console.log('PASS reduced motion');

  await page.route('**/ananya-door.webp', (route) => route.abort());
  await approach();
  await until(() => window.stage3.getState().doorOpen > 0.25);
  assert.equal((await state()).playerAction, null, 'missing optional art keeps the original ending');
  await until(() => window.stage3.getState().moving);
  console.log('PASS missing action asset fallback');
  assert.deepEqual(errors, []);
} finally { await browser.close(); }

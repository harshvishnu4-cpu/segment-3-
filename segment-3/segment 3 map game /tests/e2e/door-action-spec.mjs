import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--enable-webgl', '--ignore-gpu-blocklist'] });
const base = process.argv[2] || 'http://localhost:5273';
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.setViewport({ width: 1440, height: 900 });
const state = () => page.evaluate(() => window.stage3.getState());
const until = (fn, timeout = 20000) => page.waitForFunction(fn, { timeout, polling: 20 });
async function approach(query = '') {
  await page.goto(`${base}/stage3.html?nosound${query}`, { waitUntil: 'networkidle0' });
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
  await page.screenshot({ path: 'assets/generated/sprites/ananya/previews/door-in-game.png' });
  await until(() => window.stage3.getState().moving);
  assert.equal((await state()).playerAction, null, 'action ends before walking through');
  console.log('PASS reach, synchronized push, return to walking');

  await approach();
  await until(() => window.stage3.getState().playerAction === 'door');
  // The cinematic hides pointer controls; exercise its existing keyboard Reset.
  await page.focus('.btn.reset');
  await page.keyboard.press('Enter');
  assert.equal((await state()).playerAction, null, 'Reset cancels action');
  await new Promise(r => setTimeout(r, 1800));
  assert.equal((await state()).doorOpen, 0, 'cancelled sequence must not reopen door');
  console.log('PASS Reset during reach');

  await approach('&reduced');
  await until(() => window.stage3.getState().doorOpen > 1.35);
  assert.equal((await state()).playerAction, null, 'reduced motion skips the action');
  console.log('PASS reduced motion');

  await page.setCacheEnabled(false);
  await page.setRequestInterception(true);
  page.on('request', request => request.url().endsWith('ananya-door.webp') ? request.abort() : request.continue());
  await approach();
  await until(() => window.stage3.getState().doorOpen > 0.25);
  assert.equal((await state()).playerAction, null, 'missing optional art keeps the original ending');
  await until(() => window.stage3.getState().moving);
  console.log('PASS missing action asset fallback');
  assert.deepEqual(errors, []);
} finally { await browser.close(); }

import { chromium } from 'playwright-core';
// The filmed narrator (narrator-video.js; the Drive folder "seg 3", Video 1,
// 22 December 2026) in Stages 1, 2 and 3: her still while she is quiet, her
// video while she talks, her own lines (bus, market, phone, wrap-up) in step
// with the video, Pause and Resume, a clean outline, the sound button, offline,
// and the drawn narrator where the video cannot play (?narrator=drawn).
// Needs Google Chrome and a static server in the repository root:
//   python3 -m http.server 5173   (in another terminal), then: node tests/e2e/narrator-video.mjs
// BASE_URL overrides the address of this folder (default http://localhost:5173/segment-3/).
const BASE = process.env.BASE_URL || 'http://localhost:5173/segment-3/';
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--autoplay-policy=no-user-gesture-required'],
});
let ok = 0, fail = 0;
const check = (name, cond, extra = '') => { cond ? ok++ : fail++; console.log(`${cond ? '  ok  ' : '  FAIL'} ${name}${cond ? '' : ' — ' + extra}`); };
const open = async (path, viewport = { width: 1280, height: 720 }) => {
  const context = await browser.newContext({ viewport });
  await context.addInitScript(() => { window.N = () => window.askAgain._debug.narrator; }); // Stage 1's narrator
  const page = await context.newPage();
  page.errs = [];
  page.on('pageerror', (e) => page.errs.push(e.message));
  await page.goto(new URL(path, BASE).href);
  return { context, page };
};
const talking = (page, timeout = 15000) => page.waitForFunction(() => document.querySelector('.narrator')?.dataset.mouth === 'talk', null, { timeout }).then(() => true, () => false);

try {
  // ---------- Stage 1 ----------
  const { context, page } = await open('index.html?sw=on');
  await page.evaluate(() => askAgain._debug.narrator.ready);
  check('Stage 1: the filmed narrator (her video), not the drawn one', await page.evaluate(() => N().element.classList.contains('narrator--video') && !document.querySelector('.narrator-mouth')));
  check('her picture keeps the video\'s shape (720 × 896) on the page', await page.evaluate(() => { const b = N().element.getBoundingClientRect(); return Math.abs(b.width / b.height - 720 / 896) < 0.01; }));
  check('before Start: her still, mouth shut', await page.evaluate(() => { const n = N(); return n.still.complete && n.still.naturalWidth === 720 && n.element.dataset.mouth === 'X' && !n.element.classList.contains('is-talking'); }));
  await page.waitForFunction(() => N().video.src.startsWith('blob:') && N().video.readyState >= 1, null, { timeout: 15000 });
  check('her video is held in memory, so it can jump to any line on any server', await page.evaluate(() => { const v = N().video; return v.seekable.length > 0 && v.seekable.end(0) > 35; }));
  check('the video makes no sound', await page.evaluate(() => N().video.muted));

  await page.click('.lk-start');
  check('Start: she talks in her video while the opening plays', await talking(page));
  const moved = await page.evaluate(() => new Promise((done) => { const v = N().video, a = v.currentTime; setTimeout(() => done(v.currentTime - a), 1000); }));
  check('her video runs with the line (about 1 s in 1 s)', moved > 0.7 && moved < 1.3, String(moved));
  check('only her video shows while she talks (the still is hidden)', await page.evaluate(() => getComputedStyle(N().still).opacity === '0'));

  // her outline: nothing at the picture's edge, and no green at the hair
  const edge = await page.evaluate(() => {
    const n = N(), gl = n.gl;
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const px = new Uint8Array(720 * 896 * 4); gl.readPixels(0, 0, 720, 896, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let top = 0, green = 0;
    for (let x = 0; x < 720; x++) top = Math.max(top, px[((895) * 720 + x) * 4 + 3]); // the top row (GL rows run bottom up)
    for (let i = 0; i < px.length; i += 4) { const a = px[i + 3]; if (a > 8 && a < 250) { const r = px[i] / a, g = px[i + 1] / a, b = px[i + 2] / a; if (g > Math.max(r, b) + 0.02) green++; } }
    return { top, green };
  });
  check('her outline: no smudge along the top edge, no green along her edges', edge.top === 0 && edge.green === 0, JSON.stringify(edge));

  // Pause and Resume
  await page.click('.lk-pause');
  await page.waitForFunction(() => N().audio.paused && N().element.dataset.mouth === 'X', null, { timeout: 5000 });
  check('Pause: her still again, her video stopped', await page.evaluate(() => N().video.paused && !N().element.classList.contains('is-talking')));
  await page.click('.lk-modal button:has-text("Resume")');
  check('Resume: she talks again', await talking(page, 8000));

  // the sound button off and on again: her video stays silent
  await page.click('.lk-mute'); await page.click('.lk-mute');
  await page.waitForTimeout(300);
  check('the sound button off and on: her video stays muted', await page.evaluate(() => N().video.muted));

  // her own words: the bus line is cut from her video, so the video follows it exactly
  await page.evaluate(() => askAgain.jump(0));
  await page.waitForFunction(() => askAgain._debug.ui.currentClip === 'bus-context' && N().element.dataset.mouth === 'talk', null, { timeout: 30000 });
  const steps = [];
  for (let i = 0; i < 6; i++) {
    steps.push(await page.evaluate(() => { const n = N(); return n.audio.paused ? null : n.video.currentTime - (VideoNarrator.LINES['bus-context'] + n.audio.currentTime); }));
    await page.waitForTimeout(400);
  }
  const off = steps.filter((d) => d !== null).map(Math.abs);
  check('the bus line: her video in step with her voice (within 0.15 s)', off.length >= 4 && Math.max(...off) < 0.15, JSON.stringify(steps));
  await page.waitForFunction(() => askAgain._debug.ui.currentClip !== 'bus-context', null, { timeout: 15000 });
  check('when she has finished: her still again', await page.evaluate(() => !N().session && N().element.dataset.mouth === 'X'));
  check('Stage 1: no page errors', page.errs.length === 0, page.errs.join(' | '));

  // offline: her video comes from the offline copy
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  await page.evaluate(() => askAgain._debug.narrator.ready);
  await page.click('.lk-start');
  check('offline: she talks in her video', await talking(page));
  await context.setOffline(false);
  await context.close();

  // ---------- the drawn narrator, where the video cannot play ----------
  {
    const { context, page } = await open('index.html?narrator=drawn');
    await page.evaluate(() => askAgain._debug.narrator.ready);
    check('?narrator=drawn: the drawn narrator (her layers, nine mouths)', await page.evaluate(() => !document.querySelector('.narrator--video') && document.querySelectorAll('.actor--narrator .narrator-mouth').length === 9));
    await page.click('.lk-start');
    check('the drawn narrator\'s lips move', await page.waitForFunction(() => N().element.dataset.mouth !== 'X', null, { timeout: 15000 }).then(() => true, () => false));
    check('no page errors', page.errs.length === 0, page.errs.join(' | '));
    await context.close();
  }

  // ---------- Stages 2 and 3 ----------
  for (const [file, name, ready] of [['stage2.html', 'Stage 2', () => window.stage2?.isReady()], ['stage3.html', 'Stage 3', () => !!document.querySelector('.lk-start')]]) {
    const { context, page } = await open(file, { width: 1440, height: 900 });
    await page.waitForFunction(ready, null, { timeout: 20000 });
    await page.waitForFunction(() => document.querySelector('.lk-open__guide .nv-still')?.complete, null, { timeout: 10000 }).catch(() => {});
    check(`${name}: the filmed narrator in the opening`, await page.evaluate(() => !!document.querySelector('.lk-open__guide .narrator.narrator--video')));
    // (with sound allowed, a stage may begin without its Start button)
    if (await page.locator('.lk-start').isVisible().catch(() => false)) await page.click('.lk-start');
    check(`${name}: she talks in her video`, await talking(page));
    check(`${name}: her whole picture inside the opening`, await page.evaluate(() => { const n = document.querySelector('.narrator').getBoundingClientRect(), o = document.querySelector('.lk-open').getBoundingClientRect(); return n.left >= o.left - 1 && n.right <= o.right + 1 && n.top >= o.top - 1 && n.bottom <= o.bottom + 1; }));
    check(`${name}: no page errors`, page.errs.length === 0, page.errs.join(' | '));
    await context.close();
  }
} finally {
  await browser.close();
}
console.log(`\n${ok} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

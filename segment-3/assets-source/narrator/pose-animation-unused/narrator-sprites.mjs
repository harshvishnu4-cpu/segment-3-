// Browser test for the narrator's sprite sheet (narrator.js, assets/narrator/sprites.webp).
// Serve the repository root (python3 -m http.server 5173), then from segment-3:
//   node tests/e2e/narrator-sprites.mjs
// DEMO_URL names another address for the folder that holds narrator-demo.html.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const BASE = process.env.DEMO_URL || 'http://localhost:5173/segment-3/';
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => errors.push(`not loaded: ${request.url()}`));
  await page.goto(new URL('narrator-demo.html', BASE).href);
  await page.evaluate(() => window.narrator.ready);
  assert.equal(await page.locator('.narrator').getAttribute('data-renderer'), 'sprite-sheet');

  // Drive the pose player by hand, one 60 fps frame at a time, with the page's own loop stopped.
  const seen = await page.evaluate(() => {
    const narrator = window.narrator;
    cancelAnimationFrame(narrator.raf);
    narrator._tick = () => {};
    const canvas = narrator.element.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const pixels = () => ctx.getImageData(0, 0, 512, 512).data;
    let time = 0;
    const frame = (shape, eye = 'open', speaking = true, length = 30) => {
      time += 1 / 60;
      narrator.gestures.draw({ shape }, eye, time, length, speaking, 1000 / 60);
    };
    const settle = (shape, eye, speaking) => { for (let i = 0; i < 40; i++) narrator.gestures.draw({ shape }, eye, time, 30, speaking, 1000 / 60); };
    // How many pixels differ, inside and outside a box. A difference of a few
    // levels is rounding at the soft edge of the figure (the browser may redraw
    // the canvas another way after it has been read), not a change.
    const changed = (a, b, [x, y, w, h]) => {
      let inside = 0, outside = 0;
      for (let i = 0; i < a.length; i += 4) {
        if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) <= 12) continue;
        const px = (i / 4) % 512, py = Math.floor(i / 4 / 512);
        if (px >= x && px < x + w && py >= y && py < y + h) inside++; else outside++;
      }
      return { inside, outside };
    };
    const result = {};

    // 1. Silent: the first pose, mouth closed.
    settle('X', 'open', false);
    const resting = pixels();
    result.restingPose = canvas.dataset.pose;

    // 2. Talking and blinking change only the lips and the eyes.
    time = 0.1;
    settle('D', 'open', true);
    result.talking = changed(resting, pixels(), [237, 132, 67, 43]);
    settle('X', 'closed', false);
    result.blinking = changed(resting, pixels(), [218, 86, 95, 50]);
    settle('X', 'open', false);

    // 3. A long line: she moves through other poses, and while one pose melts
    //    into the next the figure never turns see-through or jumps.
    time = 0;
    const poses = new Set();
    const solid = [[256, 300], [262, 130], [256, 440]]; // chest, face, hips
    let thinnest = 255, fadeFrames = 0, biggestStep = 0, before = null;
    const chest = () => { const d = ctx.getImageData(200, 230, 110, 200).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s / (d.length / 4) / 3; };
    for (let i = 0; i < 60 * 9; i++) {
      frame('XXBCDCBXEFEXACDHGBX'[Math.floor(i / 5) % 19]);
      poses.add(canvas.dataset.pose);
      for (const [x, y] of solid) thinnest = Math.min(thinnest, ctx.getImageData(x, y, 1, 1).data[3]);
      if (canvas.dataset.fade !== '1.00') fadeFrames++;
      const now = chest();
      if (before !== null) biggestStep = Math.max(biggestStep, Math.abs(now - before));
      before = now;
    }
    result.poses = [...poses];
    result.thinnest = thinnest;
    result.fadeFrames = fadeFrames;
    result.biggestStep = +biggestStep.toFixed(2);

    // 4. When the line stops she comes back to the first pose.
    for (let i = 0; i < 60; i++) frame('X', 'open', false);
    result.afterPose = canvas.dataset.pose;
    result.afterSame = changed(resting, pixels(), [0, 0, 0, 0]).outside;
    return result;
  });
  assert.equal(seen.restingPose, 'open');
  assert.ok(seen.talking.inside > 0, 'the lips must move during speech');
  assert.equal(seen.talking.outside, 0, 'speech may change only the lips');
  assert.ok(seen.blinking.inside > 0, 'a blink must close the eyes');
  assert.equal(seen.blinking.outside, 0, 'a blink may change only the eyes');
  for (const pose of ['open', 'raise', 'tilt', 'both']) assert.ok(seen.poses.includes(pose), `a long line must reach the pose "${pose}"`);
  assert.ok(seen.fadeFrames >= 60, 'pose changes must take several frames each, not cut');
  assert.ok(seen.thinnest >= 250, `the body must stay solid while poses change (lowest opacity ${seen.thinnest} of 255; a few levels are rounding)`);
  assert.ok(seen.biggestStep < 6, `the body must not jump between two frames (largest step ${seen.biggestStep})`);
  assert.equal(seen.afterPose, 'open');
  assert.equal(seen.afterSame, 0, 'after speaking she must be exactly the resting picture again');

  // 5. Reduced motion: lips still move, the pose does not.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const still = await page.evaluate(() => {
    const narrator = window.narrator, canvas = narrator.element.querySelector('canvas');
    const poses = new Set(), mouths = new Set();
    for (let i = 0; i < 60 * 6; i++) {
      narrator.gestures.draw({ shape: 'XXDDXXFF'[Math.floor(i / 8) % 8] }, 'open', i / 60, 30, true, 1000 / 60);
      poses.add(canvas.dataset.pose); mouths.add(canvas.dataset.mouth);
    }
    return { poses: [...poses], mouths: [...mouths].sort() };
  });
  assert.deepEqual(still.poses, ['open']);
  assert.deepEqual(still.mouths, ['closed', 'open', 'round']);
  assert.deepEqual(errors, []);
  console.log(`PASS: resting picture, lips-only and eyes-only changes, all four poses, ${seen.fadeFrames} cross-fade frames with a solid body (largest step ${seen.biggestStep}, lowest opacity ${seen.thinnest} of 255), return to rest, reduced motion, no page errors`);
} finally {
  await browser.close();
}

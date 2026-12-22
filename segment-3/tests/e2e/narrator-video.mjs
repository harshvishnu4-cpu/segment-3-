import { chromium } from 'playwright-core';
// The filmed narrator (narrator-video.js; the Drive folder "seg 3", take 2,
// 22 December 2026) in Stages 1, 2 and 3: her still while she is quiet, her
// video while she talks, her lips following each line's cue file (the mouth
// drawn on her face), her video running on through the short pauses between
// lines, Pause and Resume, a clean outline, the sound button, offline, and the
// drawn narrator where the video cannot play (?narrator=drawn).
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

  // her lips: the mouth drawn on her face is the one the line's cue file asks for
  // (the ElevenLabs recording's timing), and her video keeps step with the sound
  check('her mouths are loaded: nine of them, and her face\'s place in every frame', await page.evaluate(() => { const m = N().mouths; return !!m && Object.keys(m.cells).length === 9 && m.pose.length === m.frames && m.frames === 900; }));
  check('her mouths are for this video, and are left off on any other (an older take left in a cache)', await page.evaluate(() => {
    const n = N(), bytes = n.videoBytes;
    const same = n.mouths.files['narrator.mp4'] === bytes;
    n.videoBytes = bytes - 1; n._checkMouths(); const off = n.mouths === null;
    n.videoBytes = bytes; n._checkMouths();
    return same && off && n.mouths !== null;
  }));
  await page.evaluate(() => askAgain.jump(0));
  await page.waitForFunction(() => askAgain._debug.ui.currentClip === 'bus-context' && N().element.dataset.mouth === 'talk', null, { timeout: 30000 });
  const lips = await page.evaluate(async () => {
    const n = N(), cues = (await (await fetch('src/assets/audio/bus-context.json')).json()).mouthCues;
    const at = (t) => cues.find((c) => c.start <= t && t < c.end)?.value || 'X';
    const out = { n: 0, right: 0, drift: 0, shapes: new Set() };
    await new Promise((done) => {
      const t0 = performance.now();
      const step = () => {
        if (n.session?.started && !n.audio.paused && n.element.dataset.viseme) {
          const t = n.audio.currentTime, v = n.element.dataset.viseme;
          out.n++; out.shapes.add(v);
          if ([t - 0.05, t, t + 0.05].some((x) => at(x) === v)) out.right++;
          out.drift = Math.max(out.drift, Math.abs(n.video.currentTime - (n.session.start + t)));
        }
        if (performance.now() - t0 < 2500) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
    return { n: out.n, right: out.right, drift: out.drift, shapes: out.shapes.size };
  });
  check('the bus line: her mouth is the cue file\'s at every moment (within 0.05 s)', lips.n >= 60 && lips.right >= lips.n * 0.97, JSON.stringify(lips));
  check('the bus line: several different mouths, not one', lips.shapes >= 4, JSON.stringify(lips));
  check('the bus line: her video in step with her voice (within 0.15 s)', lips.drift < 0.15, JSON.stringify(lips));
  await page.waitForFunction(() => askAgain._debug.ui.currentClip !== 'bus-context', null, { timeout: 15000 });
  check('when she has finished: her mouth closed, no line left', await page.evaluate(() => !N().session && N().element.dataset.mouth === 'X'));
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

  // ---------- the short pauses between her lines ----------
  {
    const { context, page } = await open('index.html');
    await page.evaluate(() => askAgain._debug.narrator.ready);
    await page.click('.lk-start');
    const run = await page.evaluate(() => new Promise((done) => {
      const n = N(), out = { stills: 0, pause: 0, closed: 0, jumps: 0, parts: [] };
      let was = null, seen = false;
      const t0 = performance.now();
      const step = () => {
        const part = (n.audio.src.match(/intro-\d/) || [''])[0];
        const film = n.element.classList.contains('is-talking');
        if (film) seen = true;
        if (seen && part) {
          if (!out.parts.includes(part)) out.parts.push(part);
          if (!film) out.stills++;
          else {
            if (n.element.dataset.mouth === 'X') { out.pause++; if (n.element.dataset.viseme === 'X') out.closed++; }
            const d = was === null ? 0 : n.video.currentTime - was;
            if (d > 0.25 || d < -0.05) out.jumps++;
          }
          was = film ? n.video.currentTime : null;
        }
        const over = (part === 'intro-3' && n.element.dataset.mouth === 'talk') || performance.now() - t0 > 30000;
        if (over) done(out); else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }));
    check('the opening\'s parts follow one another', run.parts.join() === 'intro-1,intro-2,intro-3', JSON.stringify(run));
    check('in the pauses between them her video runs on: never her still', run.stills === 0 && run.pause > 10, JSON.stringify(run));
    check('in those pauses her mouth is closed', run.closed >= run.pause * 0.9, JSON.stringify(run));
    check('the next part carries on from the same moment of her video (no jump)', run.jumps === 0, JSON.stringify(run));
    // after her last line of a screen, and a longer quiet: her still
    await page.evaluate(() => { askAgain._debug.audio.stop(); });
    check('a line that is stopped: her still at once', await page.waitForFunction(() => !N().element.classList.contains('is-talking') && N().video.paused, null, { timeout: 2000 }).then(() => true, () => false));
    check('no page errors', page.errs.length === 0, page.errs.join(' | '));
    await context.close();
  }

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

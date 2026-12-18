// Video colours against their scene pictures (18 December 2026; used by make-scene-videos.mjs).
// Draws a video's frame and its still picture into the same canvas in Chrome (as the
// page shows them), prints how far their colours are apart, and saves the pixel pairs
// for scripts/video-colours/fit.py, which writes the colour tables
// (assets-source/video/colour/<source>.cube) that make-scene-videos.mjs applies.
//
//   npm start                                   (the local server, port 5173)
//   node scripts/video-colours/measure.mjs "" "" pairs-start.json          first frames
//   node scripts/video-colours/measure.mjs '[["video/bus-clear.mp4","../../assets/bus-conductor/scene.png",3.9], ...]' "" pairs-end.json   last frames
//   python3 scripts/video-colours/fit.py pairs-start.json,pairs-end.json assets-source/video/colour '{"video/bus-clear.mp4":"bus-reply", ...}' [earlier tables to build on]
//   node scripts/make-scene-videos.mjs
//
// The tables now in assets-source/video/colour were made in two passes: first
// frames of the plain clips, then first and last frames of the corrected ones
// (built on the first tables). Needs Chrome, and numpy for fit.py.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const PAIRS = (process.argv[2] ? JSON.parse(process.argv[2]) : [
  ['video/bus-clear.mp4', '../../assets/bus-conductor/scene.png', 0.05],
  ['video/bus-question.mp4', '../../assets/bus-conductor/scene.png', 0.05],
  ['video/market-clear.mp4', '../../assets/market-shopkeeper/scene.png', 0.05],
  ['video/market-question.mp4', '../../assets/market-shopkeeper/scene.png', 0.05],
  ['video/stage2/senior-fast.mp4', 'art/stage2/talk.webp', 0.05],
  ['video/stage2/senior-clear.mp4', 'art/stage2/talk.webp', 0.05],
]);
const base = process.argv[3] || 'http://localhost:5173/segment-3/src/assets/';
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage();
await p.goto('http://localhost:5173/segment-3/index.html');
const out = {};
for (const [v, img, t] of PAIRS) {
  const r = await p.evaluate(async ({ v, img, t, base }) => {
    const W = 320, H = 180;
    const vid = document.createElement('video'); vid.muted = true; vid.src = URL.createObjectURL(await (await fetch(new URL(v, base).href)).blob()); vid.preload = 'auto';
    await new Promise((res, rej) => { vid.onloadeddata = res; vid.onerror = rej; });
    vid.currentTime = t; await new Promise((res) => (vid.onseeked = res));
    const im = new Image(); im.src = new URL(img, base).href; await im.decode();
    const grab = (src) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(src, 0, 0, W, H); return x.getImageData(0, 0, W, H).data; };
    const a = grab(vid), s = grab(im);
    const n = W * H; const sum = [0, 0, 0], sumS = [0, 0, 0], pairs = [];
    let kept = 0;
    for (let i = 0; i < n; i++) {
      const k = i * 4; const d = Math.abs(a[k] - s[k]) + Math.abs(a[k + 1] - s[k + 1]) + Math.abs(a[k + 2] - s[k + 2]);
      for (let c = 0; c < 3; c++) { sum[c] += a[k + c]; sumS[c] += s[k + c]; }
      pairs.push(a[k], a[k + 1], a[k + 2], s[k], s[k + 1], s[k + 2]);
    }
    return { at: vid.currentTime, meanVideo: sum.map((x) => +(x / n).toFixed(1)), meanStill: sumS.map((x) => +(x / n).toFixed(1)), pairs };
  }, { v, img, t, base });
  out[v] = r;
  const diff = r.meanVideo.map((x, i) => +(x - r.meanStill[i]).toFixed(1));
  // mean absolute difference per pixel and in the 80% most similar pixels (characters move)
  const P = r.pairs; const ds = [];
  for (let i = 0; i < P.length; i += 6) ds.push(Math.abs(P[i] - P[i + 3]) + Math.abs(P[i + 1] - P[i + 4]) + Math.abs(P[i + 2] - P[i + 5]));
  ds.sort((x, y) => x - y);
  console.log(v.padEnd(32), "t=" + r.at, 'video', r.meanVideo.join('/'), 'still', r.meanStill.join('/'), 'diff RGB', diff.join('/'), 'median |d|', ds[Math.floor(ds.length / 2)] / 3);
}
fs.writeFileSync(process.argv[4] || 'pairs.json', JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.pairs]))));
await b.close();

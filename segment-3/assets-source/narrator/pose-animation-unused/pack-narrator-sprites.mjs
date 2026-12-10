// Builds the narrator's sprite sheet (assets/narrator/sprites.webp) from the drawn
// sheet of six poses (assets-source/narrator/sprites-source.png, 3 x 2 cells of 512).
//
//   node scripts/pack-narrator-sprites.mjs [--preview preview.png]
//
// Run it from the segment-3 folder. It needs Chrome and cwebp.
//
// The drawn sheet has one mouth per cell, and every cell is a separate drawing, so
// showing a different cell for every mouth shape makes the whole head flicker. This
// script gives each of the four poses its own three mouths and its own blink
// instead, by moving only a small soft-edged patch around the lips from another
// cell and by drawing eyelids. The page then changes the mouth and eyes inside one
// pose, and cross-fades from one pose to the next.
//
// Output: 5 columns x 4 rows of 512 x 512.
//   rows:    0 open hands, 1 one hand raised, 2 hand raised with head tilted, 3 both hands raised
//   columns: 0 mouth closed, 1 mouth open, 2 mouth rounded,
//            3 eyes half shut (eye patches only), 4 eyes shut (eye patches only)
// It prints the mouth and eye boxes of each pose; they go into SPRITE_POSES in narrator.js.
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SOURCE = 'assets-source/narrator/sprites-source.png';
const OUTPUT = 'assets/narrator/sprites.webp';
const previewOut = process.argv.includes('--preview') ? process.argv[process.argv.indexOf('--preview') + 1] : null;

// All numbers are pixels inside one 512 cell.
// A mouth entry either keeps the cell's own mouth ('own') or takes a patch:
//   from   source cell (0 to 5, left to right, top row first)
//   at     centre of the patch in this pose        take  the point of the source cell laid on it
//   size   half width and half height of the patch turn  degrees the source is turned (clockwise)
//   tilt   degrees the patch itself is turned      soft  where the soft edge starts (0 to 1)
// An eye is [centre x, centre y, half width, half height, tilt in degrees].
const FRONT = { at: [270, 153], take: [270, 153], size: [33, 20], tilt: -4, soft: 0.72 };
const FRONT_EYES = { eyes: [[240, 112.5, 18, 12, 8], [290.5, 107.5, 16.5, 12.5, -12]], tone: [[240, 127], [292, 123]] };
const POSES = [
  { name: 'open', cell: 0, closed: 'own', open: { from: 1, ...FRONT }, round: { from: 2, ...FRONT }, ...FRONT_EYES },
  { name: 'raise', cell: 3, closed: { from: 0, ...FRONT }, open: 'own', round: { from: 2, ...FRONT }, ...FRONT_EYES },
  { name: 'tilt', cell: 4,
    closed: { from: 5, at: [264, 150], take: [266, 153], size: [29, 17], tilt: -17, turn: -2, soft: 0.7 },
    open: 'own',
    round: { from: 2, at: [263, 151], take: [270, 155], size: [31, 17], tilt: -17, turn: -9, soft: 0.8 },
    eyes: [[229, 116.5, 18.5, 12, 4], [275.5, 103.5, 16.5, 12.5, -18]], tone: [[228, 131], [277, 117]] },
  { name: 'both', cell: 5,
    closed: 'own',
    open: { from: 4, at: [266, 153], take: [264, 150], size: [29, 17], tilt: -16, turn: 2, soft: 0.7 },
    round: { from: 2, at: [265, 154], take: [270, 155], size: [31, 17], tilt: -16, turn: -9, soft: 0.8 },
    eyes: [[234, 122.5, 17, 12, 8], [281, 111.5, 16, 12.5, -18]], tone: [[233, 136], [283, 125]] },
];

const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
let result;
try {
  const page = await browser.newPage();
  result = await page.evaluate(async ({ url, POSES, preview }) => {
    const CELL = 512;
    const sheet = new Image();
    sheet.src = url;
    await sheet.decode();
    const canvasOf = (width, height) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      return canvas;
    };
    const cellPixels = cell => {
      const canvas = canvasOf(CELL, CELL);
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(sheet, (cell % 3) * CELL, Math.floor(cell / 3) * CELL, CELL, CELL, 0, 0, CELL, CELL);
      return ctx.getImageData(0, 0, CELL, CELL);
    };
    const cells = [0, 1, 2, 3, 4, 5].map(cellPixels);
    const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const sample = (image, x, y) => { // bilinear
      const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
      const out = [0, 0, 0];
      for (const [px, py, w] of [[x0, y0, (1 - fx) * (1 - fy)], [x0 + 1, y0, fx * (1 - fy)], [x0, y0 + 1, (1 - fx) * fy], [x0 + 1, y0 + 1, fx * fy]]) {
        const i = (Math.min(CELL - 1, Math.max(0, py)) * CELL + Math.min(CELL - 1, Math.max(0, px))) * 4;
        for (let c = 0; c < 3; c++) out[c] += image.data[i + c] * w;
      }
      return out;
    };

    // Lays a soft-edged oval of one cell's mouth over another cell's face. The
    // patch is shifted to the skin colour of the face it lands on, measured on
    // the skin around the oval in both drawings.
    const mouth = (target, spec) => {
      const out = new ImageData(new Uint8ClampedArray(target.data), CELL, CELL);
      if (spec === 'own') return { image: out, box: null };
      const source = cells[spec.from];
      const [cx, cy] = spec.at, [sx, sy] = spec.take, [rx, ry] = spec.size;
      const tilt = (spec.tilt || 0) * Math.PI / 180, turn = (spec.turn || 0) * Math.PI / 180;
      const reach = Math.ceil(Math.max(rx, ry) * 1.15);
      const from = (x, y) => { // the source point that lands on (x, y)
        const dx = x - cx, dy = y - cy;
        return [sx + dx * Math.cos(-turn) - dy * Math.sin(-turn), sy + dx * Math.sin(-turn) + dy * Math.cos(-turn)];
      };
      const distance = (x, y) => {
        const dx = x - cx, dy = y - cy;
        const u = (dx * Math.cos(-tilt) - dy * Math.sin(-tilt)) / rx, v = (dx * Math.sin(-tilt) + dy * Math.cos(-tilt)) / ry;
        return Math.sqrt(u * u + v * v);
      };
      const ring = [[0, 0, 0], [0, 0, 0]];
      let n = 0;
      for (let y = cy - reach; y <= cy + reach; y++) {
        for (let x = cx - reach; x <= cx + reach; x++) {
          const d = distance(x, y);
          if (d < 0.88 || d > 1.1) continue;
          const i = (y * CELL + x) * 4;
          const a = [target.data[i], target.data[i + 1], target.data[i + 2]];
          const b = sample(source, ...from(x, y));
          const skin = p => p[0] > 200 && p[0] - p[2] > 60 && p[1] > 130; // leaves out lips, lines and hair
          if (!skin(a) || !skin(b)) continue;
          for (let c = 0; c < 3; c++) { ring[0][c] += a[c]; ring[1][c] += b[c]; }
          n++;
        }
      }
      const shift = n > 20 ? ring[0].map((v, c) => (v - ring[1][c]) / n) : [0, 0, 0];
      const box = [CELL, CELL, 0, 0];
      for (let y = cy - reach; y <= cy + reach; y++) {
        for (let x = cx - reach; x <= cx + reach; x++) {
          const w = 1 - smooth(spec.soft ?? 0.7, 1, distance(x, y));
          if (w <= 0) continue;
          const i = (y * CELL + x) * 4;
          const b = sample(source, ...from(x, y));
          for (let c = 0; c < 3; c++) out.data[i + c] = Math.round(target.data[i + c] * (1 - w) + (b[c] + shift[c]) * w);
          box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
        }
      }
      return { image: out, box, shift: shift.map(v => +v.toFixed(1)), skinPixels: n };
    };

    // Eyelids, drawn on a clear cell so the page can lay them over any mouth.
    const eyelids = (pose, amount) => {
      const canvas = canvasOf(CELL, CELL);
      const ctx = canvas.getContext('2d');
      const base = cells[pose.cell];
      pose.eyes.forEach(([x, y, rx, ry, tilt], index) => {
        const [tx, ty] = pose.tone[index];
        const skin = sample(base, tx, ty).map(Math.round);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(tilt * Math.PI / 180);
        ctx.filter = 'blur(0.5px)';
        ctx.fillStyle = `rgb(${skin})`;
        ctx.strokeStyle = '#34201a';
        ctx.lineCap = 'round';
        if (amount === 1) {
          ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
          // the shut eye: one curved lash line low in the socket
          ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(-rx * 0.82, ry * 0.12); ctx.quadraticCurveTo(0, ry * 0.86, rx * 0.82, ry * 0.12); ctx.stroke();
          ctx.lineWidth = 1.5;
          const out = index === 0 ? -1 : 1; // lashes flick away from the nose
          ctx.beginPath(); ctx.moveTo(out * rx * 0.8, ry * 0.14); ctx.lineTo(out * rx * 1.02, -ry * 0.12); ctx.stroke();
        } else {
          // half shut: the lid comes down over the upper part of the eye
          ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.clip();
          ctx.beginPath(); ctx.moveTo(-rx - 2, -ry - 2); ctx.lineTo(rx + 2, -ry - 2); ctx.lineTo(rx + 2, 0);
          ctx.quadraticCurveTo(0, ry * 0.42, -rx - 2, 0); ctx.closePath(); ctx.fill();
          ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(-rx, 0); ctx.quadraticCurveTo(0, ry * 0.42, rx, 0); ctx.stroke();
        }
        ctx.restore();
      });
      const box = [CELL, CELL, 0, 0];
      for (const [x, y, rx, ry] of pose.eyes) {
        const r = Math.ceil(Math.max(rx, ry)) + 4;
        box[0] = Math.min(box[0], Math.floor(x - r)); box[1] = Math.min(box[1], Math.floor(y - r));
        box[2] = Math.max(box[2], Math.ceil(x + r)); box[3] = Math.max(box[3], Math.ceil(y + r));
      }
      return { canvas, box };
    };

    const atlas = canvasOf(CELL * 5, CELL * POSES.length);
    const ctx = atlas.getContext('2d');
    const report = [];
    POSES.forEach((pose, row) => {
      const base = cells[pose.cell];
      const boxes = [];
      ['closed', 'open', 'round'].forEach((kind, column) => {
        const made = mouth(base, pose[kind]);
        ctx.putImageData(made.image, column * CELL, row * CELL);
        if (made.box) boxes.push(made.box);
        if (made.box) report.push(`${pose.name} ${kind}: colour shift ${made.shift}, measured on ${made.skinPixels} skin pixels`);
      });
      const mouthBox = [Math.min(...boxes.map(b => b[0])) - 1, Math.min(...boxes.map(b => b[1])) - 1, Math.max(...boxes.map(b => b[2])) + 1, Math.max(...boxes.map(b => b[3])) + 1];
      const half = eyelids(pose, 0.5), shut = eyelids(pose, 1);
      ctx.drawImage(half.canvas, 3 * CELL, row * CELL);
      ctx.drawImage(shut.canvas, 4 * CELL, row * CELL);
      const rect = b => [b[0], b[1], b[2] - b[0] + 1, b[3] - b[1] + 1];
      report.push(`    { name:'${pose.name}', mouth:[${rect(mouthBox)}], eyes:[${rect(shut.box)}] },`);
    });

    let previewData = null;
    if (preview) { // every pose's head with each mouth and each blink, enlarged, on the page's lilac
      const [hx, hy, hw, hh, zoom] = [170, 50, 190, 150, 2];
      const sheetCanvas = canvasOf(5 * (hw * zoom + 4), POSES.length * (hh * zoom + 4));
      const g = sheetCanvas.getContext('2d');
      g.fillStyle = '#e9e4f7'; g.fillRect(0, 0, sheetCanvas.width, sheetCanvas.height);
      POSES.forEach((pose, row) => {
        for (let column = 0; column < 5; column++) {
          const x = column * (hw * zoom + 4), y = row * (hh * zoom + 4);
          const mouthColumn = column < 3 ? column : 0;
          g.drawImage(atlas, mouthColumn * CELL + hx, row * CELL + hy, hw, hh, x, y, hw * zoom, hh * zoom);
          if (column >= 3) g.drawImage(atlas, column * CELL + hx, row * CELL + hy, hw, hh, x, y, hw * zoom, hh * zoom);
        }
      });
      previewData = sheetCanvas.toDataURL('image/png').split(',')[1];
    }
    return { atlas: atlas.toDataURL('image/png').split(',')[1], preview: previewData, report, size: `${atlas.width} x ${atlas.height}` };
  }, { url: 'data:image/png;base64,' + readFileSync(SOURCE).toString('base64'), POSES, preview: Boolean(previewOut) });
} finally {
  await browser.close();
}

const temp = mkdtempSync(join(tmpdir(), 'narrator-sprites-'));
try {
  const png = join(temp, 'sprites.png');
  writeFileSync(png, Buffer.from(result.atlas, 'base64'));
  execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', '-m', '6', '-exact', png, '-o', OUTPUT]);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
if (previewOut) writeFileSync(previewOut, Buffer.from(result.preview, 'base64'));
console.log(`${OUTPUT}: ${result.size}`);
console.log(result.report.join('\n'));

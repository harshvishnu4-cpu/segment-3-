// Makes the "puzzled" version of a Stage 1 scene from two pictures of that scene:
// the scene picture the page already shows, and a second drawing of it in which
// the learner looks puzzled (a different face, a question mark).
//
//   node scripts/match-scene-colours.mjs <puzzled drawing> <scene picture> <output.png> [--areas "x,y,w,h x,y,w,h"] [--mask mask.png]
//
// The result is the scene picture itself, with only the parts that are really
// drawn differently taken from the puzzled drawing. So when the page swaps the two
// pictures, nothing moves or changes tone except the learner's face and the
// question mark. The puzzled drawings arrived in slightly different colours from
// the scene pictures; the parts taken from them are shifted to the scene's colours,
// measured on the unchanged area around them.
//
// By default the script finds the changed parts itself. That works when the two
// drawings have the same colours. When they do not, name the parts with --areas:
// one oval per part, given by the box around it in the scene picture's pixels.
//
// It prints how much of the picture was replaced. --mask saves the mask (white =
// taken from the puzzled drawing) so it can be checked by eye.
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync } from 'node:fs';

const [from, to, out, ...options] = process.argv.slice(2);
if (!out) throw new Error('Usage: node scripts/match-scene-colours.mjs <puzzled drawing> <scene picture> <output.png> [--areas "x,y,w,h ..."] [--mask mask.png]');
const option = name => (options.includes(name) ? options[options.indexOf(name) + 1] : null);
const maskOut = option('--mask');
const areas = (option('--areas') || '').split(/\s+/).filter(Boolean).map(area => area.split(',').map(Number));
const dataURL = path => `data:image/${path.endsWith('.webp') ? 'webp' : 'png'};base64,` + readFileSync(path).toString('base64');
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
try {
  const page = await browser.newPage();
  const result = await page.evaluate(async ({ from, to, areas }) => {
    const load = async url => {
      const image = new Image();
      image.src = url;
      await image.decode();
      return image;
    };
    const [puzzled, scene] = [await load(from), await load(to)];
    const [width, height] = [scene.width, scene.height];
    const read = image => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(image, 0, 0, width, height); // the puzzled drawing is stretched to the scene's size
      return { canvas, ctx, image: ctx.getImageData(0, 0, width, height) };
    };
    const a = read(puzzled);
    const b = read(scene);
    const px = a.image.data;
    const base = b.image.data;
    const count = width * height;

    // ---- a colour change described by a few terms, fitted by least squares ----
    const cubic = (r, g, bl) => [1, r, g, bl, r * r, g * g, bl * bl, r * g, r * bl, g * bl,
      r * r * r, g * g * g, bl * bl * bl, r * r * g, r * r * bl, g * g * r, g * g * bl, bl * bl * r, bl * bl * g, r * g * bl];
    const plain = (r, g, bl) => [1, r, g, bl];
    const solve = (matrix, vector) => {
      const n = vector.length;
      const m = matrix.map((row, i) => [...row, vector[i]]);
      for (let col = 0; col < n; col++) {
        let pivot = col;
        for (let row = col + 1; row < n; row++) if (Math.abs(m[row][col]) > Math.abs(m[pivot][col])) pivot = row;
        [m[col], m[pivot]] = [m[pivot], m[col]];
        for (let row = 0; row < n; row++) {
          if (row === col) continue;
          const factor = m[row][col] / m[col][col];
          for (let k = col; k <= n; k++) m[row][k] -= factor * m[col][k];
        }
      }
      return m.map((row, i) => row[n] / m[i][i]);
    };
    const apply = (weights, t) => {
      let sum = 0;
      for (let k = 0; k < t.length; k++) sum += weights[k] * t[k];
      return sum * 255;
    };
    // use(i) says whether pixel i takes part; keep(i, weights) drops pixels an earlier pass could not explain
    const fit = (terms, use, passes) => {
      const n = terms(0, 0, 0).length;
      let weights = null;
      for (let pass = 0; pass < passes; pass++) {
        const ata = Array.from({ length: n }, () => new Float64Array(n));
        const atb = [new Float64Array(n), new Float64Array(n), new Float64Array(n)];
        for (let y = 0; y < height; y += 2) {
          for (let x = 0; x < width; x += 2) {
            const p = y * width + x;
            if (!use(p)) continue;
            const i = p * 4;
            const t = terms(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255);
            if (weights) {
              const miss = Math.abs(apply(weights[0], t) - base[i]) + Math.abs(apply(weights[1], t) - base[i + 1])
                + Math.abs(apply(weights[2], t) - base[i + 2]);
              if (miss > 24) continue;
            }
            for (let u = 0; u < n; u++) {
              for (let v = u; v < n; v++) ata[u][v] += t[u] * t[v];
              for (let c = 0; c < 3; c++) atb[c][u] += t[u] * base[i + c] / 255;
            }
          }
        }
        for (let u = 0; u < n; u++) for (let v = 0; v < u; v++) ata[u][v] = ata[v][u];
        for (let u = 0; u < n; u++) ata[u][u] += 1e-6; // keeps the sums solvable
        weights = atb.map(v => solve(ata.map(row => [...row]), v));
      }
      return weights;
    };

    // ---- a blur over a square of pixels, used to grow and soften the mask ----
    const blur = (input, radius) => {
      const temp = new Float32Array(count);
      const output = new Float32Array(count);
      const span = radius * 2 + 1;
      for (let y = 0; y < height; y++) {
        let sum = 0;
        for (let x = -radius; x <= radius; x++) sum += input[y * width + Math.min(width - 1, Math.max(0, x))];
        for (let x = 0; x < width; x++) {
          temp[y * width + x] = sum / span;
          sum += input[y * width + Math.min(width - 1, x + radius + 1)] - input[y * width + Math.max(0, x - radius)];
        }
      }
      for (let x = 0; x < width; x++) {
        let sum = 0;
        for (let y = -radius; y <= radius; y++) sum += temp[Math.min(height - 1, Math.max(0, y)) * width + x];
        for (let y = 0; y < height; y++) {
          output[y * width + x] = sum / span;
          sum += temp[Math.min(height - 1, y + radius + 1) * width + x] - temp[Math.max(0, y - radius) * width + x];
        }
      }
      return output;
    };

    // 1. Where are the two pictures drawn differently? Either the ovals that were
    //    named, or: compare the pictures after a rough colour match of the whole
    //    picture, and keep only areas where most pixels differ.
    const hard = new Float32Array(count);
    if (areas.length) {
      for (const [x, y, w, h] of areas) {
        for (let row = Math.max(0, Math.floor(y)); row < Math.min(height, y + h); row++) {
          for (let col = Math.max(0, Math.floor(x)); col < Math.min(width, x + w); col++) {
            const dx = (col - (x + w / 2)) / (w / 2);
            const dy = (row - (y + h / 2)) / (h / 2);
            if (dx * dx + dy * dy <= 1) hard[row * width + col] = 1;
          }
        }
      }
    } else {
      const rough = fit(cubic, () => true, 2);
      const differs = new Float32Array(count);
      for (let p = 0; p < count; p++) {
        const i = p * 4;
        const t = cubic(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255);
        const miss = Math.abs(apply(rough[0], t) - base[i]) + Math.abs(apply(rough[1], t) - base[i + 1]) + Math.abs(apply(rough[2], t) - base[i + 2]);
        differs[p] = miss > 70 ? 1 : 0;
      }
      const dense = blur(differs, 9);
      const core = new Float32Array(count);
      for (let p = 0; p < count; p++) core[p] = dense[p] > 0.22 ? 1 : 0;
      const grown = blur(core, 16); // anything within 16 px of a changed area
      for (let p = 0; p < count; p++) hard[p] = grown[p] > 0.004 ? 1 : 0;
    }
    const mask = blur(blur(hard, 5), 5); // soft edge
    const near = blur(hard, 70); // the unchanged surroundings, used to match colours

    // 2. The colour change for the parts that are taken over: a plain shift, so
    //    colours that only exist there (lips, the question mark) stay natural.
    const local = fit(plain, p => hard[p] === 0 && near[p] > 0.02, 2);

    // 3. The scene picture, with the changed parts laid over it.
    let replaced = 0;
    for (let p = 0; p < count; p++) {
      const m = mask[p];
      if (m <= 0.001) continue;
      replaced += m;
      const i = p * 4;
      const t = plain(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255);
      for (let c = 0; c < 3; c++) {
        const value = Math.max(0, Math.min(255, apply(local[c], t)));
        base[i + c] = Math.round(base[i + c] * (1 - m) + value * m);
      }
    }
    b.ctx.putImageData(b.image, 0, 0);
    const picture = b.canvas.toDataURL('image/png').split(',')[1];
    for (let p = 0; p < count; p++) {
      const value = Math.round(mask[p] * 255);
      px[p * 4] = px[p * 4 + 1] = px[p * 4 + 2] = value;
      px[p * 4 + 3] = 255;
    }
    a.ctx.putImageData(a.image, 0, 0);
    return { picture, mask: a.canvas.toDataURL('image/png').split(',')[1], size: `${width} x ${height}`, share: (replaced / count * 100).toFixed(1) };
  }, { from: dataURL(from), to: dataURL(to), areas });
  writeFileSync(out, Buffer.from(result.picture, 'base64'));
  if (maskOut) writeFileSync(maskOut, Buffer.from(result.mask, 'base64'));
  console.log(`${out}: ${result.size}, ${result.share}% of the picture taken from the puzzled drawing, the rest is the scene picture unchanged.`);
} finally {
  await browser.close();
}

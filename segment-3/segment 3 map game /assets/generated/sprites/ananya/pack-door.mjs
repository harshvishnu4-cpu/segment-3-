// Normalize generated frames to the existing atlas's 192x352 cells and foot line.
import fs from 'node:fs/promises';
import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
try {
  const page = await browser.newPage();
  const source = await fs.readFile(new URL('./raw/door/open.png', import.meta.url));
  const result = await page.evaluate(async data => {
    const img = new Image(); img.src = data; await img.decode();
    const src = document.createElement('canvas'); src.width = img.width; src.height = img.height;
    const sg = src.getContext('2d'); sg.drawImage(img, 0, 0);
    const out = document.createElement('canvas'); out.width = 1152; out.height = 352;
    const g = out.getContext('2d');
    const metrics = [];
    for (let f = 0; f < 6; f++) {
      const sw = img.width / 6;
      const pixels = sg.getImageData(f * sw, 0, sw, img.height).data;
      let top = img.height, bottom = 0, leftFoot = sw, rightFoot = 0;
      for (let y = 0; y < img.height; y++) {
        let count = 0;
        for (let x = 0; x < sw; x++) if (pixels[(y * sw + x) * 4 + 3] > 150) count++;
        if (count > 12) { top = Math.min(top, y); bottom = y; }
      }
      for (let y = bottom - 35; y <= bottom; y++) for (let x = 0; x < sw; x++) {
        if (pixels[(y * sw + x) * 4 + 3] > 150) { leftFoot = Math.min(leftFoot, x); rightFoot = Math.max(rightFoot, x); }
      }
      const scale = 286 / (bottom - top);
      const dx = 96 - (leftFoot + rightFoot) / 2 * scale;
      const dy = 319 - bottom * scale;
      g.save(); g.beginPath(); g.rect(f * 192, 0, 192, 352); g.clip();
      g.drawImage(img, f * sw, 0, sw, img.height, f * 192 + dx, dy, sw * scale, img.height * scale);
      g.restore();
      metrics.push({ frame: f, top, bottom, scale, dx, dy });
    }
    return { url: out.toDataURL('image/webp', 1), metrics };
  }, `data:image/png;base64,${source.toString('base64')}`);
  await fs.writeFile(new URL('../../../../src/assets/art/stage3/ananya-door.webp', import.meta.url), Buffer.from(result.url.split(',')[1], 'base64'));
  await fs.writeFile(new URL('./reports/door-pack.json', import.meta.url), JSON.stringify(result.metrics, null, 2));
  console.log(result.metrics);
} finally { await browser.close(); }

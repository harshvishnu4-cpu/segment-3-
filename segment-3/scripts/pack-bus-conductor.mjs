// Build registered facial animation layers. Pass --market to pack the shopkeeper.
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync } from 'node:fs';

const phone = process.argv.find(arg => arg === '--phone-learner' || arg === '--phone-friend')?.slice(8);
const market = process.argv.includes('--market');
const folder = phone ? `public/assets/phone-call/${phone}` : market ? 'public/assets/market-shopkeeper' : 'public/assets/bus-conductor';
const dataURL = path => 'data:image/png;base64,' + readFileSync(path).toString('base64');
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
try {
  const page = await browser.newPage();
  const layers = await page.evaluate(async ({scene, market, phone}) => {
    const load = async url => {
      const image = new Image();
      image.src = url;
      await image.decode();
      return image;
    };
    const artwork = await load(scene);
    const [originX, originY] = phone === 'learner' ? [518,177] : phone === 'friend' ? [1350,125] : market ? [1170, 175] : [1150, 75];
    const canvas = document.createElement('canvas');
    canvas.width = phone === 'learner' ? 180 : phone === 'friend' ? 145 : market ? 115 : 168;
    canvas.height = phone === 'learner' ? 180 : phone === 'friend' ? 120 : market ? 155 : 190;
    const ctx = canvas.getContext('2d');
    const stroke = (path, color, width) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.stroke(new Path2D(path));
    };
    const result = {};
    const save = name => {
      result[name] = canvas.toDataURL().split(',')[1];
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    // The source image underneath supplies the open eyes and whole character.
    save('body');
    save('eyes_open');
    const eyes = phone === 'learner' ? [
      {x:18, y:59, patch:'M11 65 Q35 31 58 43 Q68 48 75 61 Q61 68 48 73 Q29 77 11 68Z', lid:'M14 66 Q35 72 71 61', half:'M15 64 Q42 52 71 61'},
      {x:120, y:34, patch:'M116 45 Q121 13 156 13 Q165 15 168 21 Q160 45 116 49Z', lid:'M119 44 Q142 43 163 22', half:'M119 44 Q134 28 163 23'},
    ] : phone === 'friend' ? [
      {x:22, y:56, patch:'M20 54 Q34 43 45 49 Q49 53 51 60 Q41 64 28 65Z', lid:'M23 56 Q36 62 48 58', half:'M23 54 Q36 51 49 58'},
      {x:76, y:37, patch:'M75 43 Q79 27 97 28 Q105 28 111 33 Q103 50 75 50Z', lid:'M77 45 Q90 48 107 34', half:'M77 43 Q90 35 108 34'},
    ] : market ? [
      { x: 31, y: 61, patch: 'M29.5 56 Q34 54 37.5 60 Q40 65 38 72 Q36 77 34.5 77 Q34 66 29.5 56Z',
        lid: 'M33 62 Q36 63 38 66', half: 'M32 60 Q36 61 38 65' },
      { x: 54, y: 55, patch: 'M52 46 Q63 39 72 50 Q81 57 73 60 Q67 67 62 68 Q55 67 52 56 Z',
        lid: 'M54 53 Q62 57 73 55', half: 'M54 51 Q64 51 74 55' },
    ] : [
      { x: 33, y: 105, patch: 'M32 98 Q40 96 45 101 Q50 107 46 114 Q41 116 33 114 Q31 107 32 98Z',
        lid: 'M33 107 Q39 109 45 108', half: 'M33 105 Q39 102 46 106' },
      { x: 64, y: 103, patch: 'M63 96 Q73 91 82 98 Q88 102 89 111 Q83 116 69 116 Q64 114 63 108 Z',
        lid: 'M66 106 Q75 110 85 105', half: 'M65 104 Q73 99 85 105' },
    ];
    for (const state of ['half','closed']) {
      for (const eye of eyes) {
        ctx.save();
        ctx.clip(new Path2D(eye.patch));
        const skin = ctx.createLinearGradient(0, phone ? 28 : market ? 44 : 94, 0, phone ? 78 : market ? 77 : 118);
        skin.addColorStop(0, phone ? '#f9a56d' : market ? '#f7a368' : '#f19d59');
        skin.addColorStop(1, phone ? '#ffb779' : market ? '#ffb77c' : '#f8ab68');
        ctx.fillStyle = skin;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        if (state === 'half') {
          ctx.save();
          ctx.beginPath();
          ctx.rect(eye.x, eye.y + 1, 25, 10);
          ctx.clip();
          ctx.drawImage(artwork, originX + eye.x, originY + eye.y, 25, 13, eye.x, eye.y + 1, 25, 6);
          ctx.restore();
        }
        stroke(eye[state === 'half' ? 'half' : 'lid'], '#4b291a', 1.7);
        ctx.restore();
      }
      save('eyes_' + state);
    }

    if (phone === 'learner') {
      // Cover the baked-in open smile once per pose. This small feathered
      // patch matches the surrounding cheek and stays below the nose.
      const skinPatch = new Path2D(
        'M80 126 Q92 118 109 113 Q132 101 148 107 Q159 111 155 127 ' +
        'Q154 149 145 159 Q130 167 113 165 Q103 161 97 150 Q91 142 80 135Z',
      );
      const poses = {
        X: { width: 25, height: 0, teeth: false },
        A: { width: 23, height: 0, teeth: false },
        B: { width: 26, height: 4.5, teeth: true },
        C: { width: 24, height: 11, teeth: true },
        D: { width: 24, height: 19, teeth: true },
        E: { width: 17, height: 14, teeth: false },
        F: { width: 12, height: 7, teeth: false },
        G: { width: 24, height: 5.5, teeth: true },
        H: { width: 22, height: 13, teeth: true },
      };
      for (const [shape, { width, height, teeth }] of Object.entries(poses)) {
        ctx.save();
        ctx.filter = 'blur(2px)';
        ctx.fillStyle = '#fdaa69';
        ctx.fill(skinPatch);
        ctx.restore();

        // Draw in mouth-local coordinates so all poses follow her tilted smile.
        ctx.save();
        ctx.translate(117, 131);
        ctx.rotate(-.28);
        const round = shape === 'E' || shape === 'F';
        const bottom = 7 + height;
        const peak = round ? -8 : -6;
        const rim = new Path2D(
          `M${-width} 0 Q${-width*.7} -3 -6 ${peak} Q0 ${peak-1} 4 ${peak} ` +
          `Q${width*.52} ${peak-3} ${width} -1 Q${width*.82} ${bottom} 1 ${bottom} ` +
          `Q${-width*.64} ${bottom-1} ${-width} 0Z`,
        );
        const lip = ctx.createLinearGradient(0, -10, 0, bottom + 2);
        lip.addColorStop(0, '#e97152');
        lip.addColorStop(.47, '#b74a37');
        lip.addColorStop(.74, '#e47054');
        lip.addColorStop(1, '#cc5b43');
        ctx.fillStyle = lip;
        ctx.fill(rim);

        if (!height) {
          stroke(`M${-width+1} 0 Q-7 3 1 1 Q${width*.68} 2 ${width-1} -1`, '#713524', 1.6);
        } else {
          const opening = new Path2D(
            `M${-width+2} 0 Q-7 ${round ? -6 : -2} 2 ${round ? -4 : -1} ` +
            `Q${width*.72} -2 ${width-2} -1 Q${width*.66} ${height} 1 ${height} ` +
            `Q${-width*.57} ${height} ${-width+2} 0Z`,
          );
          ctx.fillStyle = '#4c1f19';
          ctx.fill(opening);
          ctx.save();
          ctx.clip(opening);
          if (height >= 10) {
            ctx.fillStyle = '#b95347';
            ctx.beginPath();
            ctx.ellipse(1, height + 1, width * .55, shape === 'H' ? 7 : 5, -.07, 0, Math.PI * 2);
            ctx.fill();
          }
          if (teeth) {
            const toothDepth = shape === 'G' ? 4 : 3;
            ctx.fillStyle = '#fff2e2';
            ctx.fill(new Path2D(
              `M${-width} -1 Q0 -5 ${width} -2 L${width} 1 Q0 ${toothDepth+3} ${-width} 1Z`,
            ));
          }
          ctx.restore();
        }
        ctx.restore();
        save('mouth_' + shape);
      }
      return result;
    }

    // The idle shape reveals the original smile exactly. Speech shapes move
    // only pixels from that smile, so the teeth, lip color and corners match.
    save('mouth_X');
    if (phone === 'friend') {
      // Place a small opening inside the existing lips. Glasses and the rest
      // of the face are supplied by the original scene underneath.
      const fill = (path, color) => {
        ctx.fillStyle = color;
        ctx.fill(new Path2D(path));
      };
      const openings = { A: 0, B: 2, C: 5, D: 8, E: 6, F: 3, G: 2.5, H: 5.5 };
      for (const [shape, depth] of Object.entries(openings)) {
        if (depth > 0) {
          const left = shape === 'E' || shape === 'F' ? 67 : 62;
          const right = shape === 'E' || shape === 'F' ? 86 : 92;
          fill(`M${left} 103 Q72 97 ${right} 97 Q82 ${100+depth} 75 ${102+depth} Q68 ${103+depth} ${left} 103Z`, '#57231f');
          if (depth >= 5) fill(`M${left+2} 102 Q73 97 ${right-2} 98 Q80 100 ${left+2} 102Z`, '#fff2e4');
        }
        save('mouth_' + shape);
      }
      return result;
    }
    const source = document.createElement('canvas');
    source.width = canvas.width;
    source.height = canvas.height;
    const sourceCtx = source.getContext('2d');
    sourceCtx.drawImage(artwork, originX, originY, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
    const pixels = sourceCtx.getImageData(0, 0, canvas.width, canvas.height).data;
    const opening = market ? { A: .46, B: .66, C: .87, D: 1.14, E: .98, F: .62, G: .56, H: 1.05 } : { A: .36, B: .60, C: 1.14, D: 1.46, E: 1.19, F: .75, G: .53, H: 1.28 };
    // The hinge follows the upper lip or moustache edge. Taper the motion at
    // both corners and follow the chin contour, especially in the market profile.
    const hinge = market ? [[53,102,110], [58,100,118], [64,97,127], [70,94,132],
      [76,90,133], [81,86,132], [86,82,132]] : [[43,145], [48,140], [53,141], [60,143.7], [66,143.4],
      [72,141.8], [77,139.7], [82,137.8]];
    const smooth = progress => {
      const t = Math.max(0, Math.min(1, progress));
      return t * t * (3 - 2 * t);
    };
    const startX = hinge[0][0];
    const endX = hinge.at(-1)[0];
    for (const [shape, amount] of Object.entries(opening)) {
      const frame = ctx.createImageData(canvas.width, canvas.height);
      for (let x = startX; x < endX; x++) {
        const i = hinge.findIndex(([point]) => point > x);
        const [left, rise, leftBottom] = hinge[i - 1];
        const [right, fall, rightBottom] = hinge[i];
        const position = (x - left) / (right - left);
        const top = rise + (fall - rise) * position;
        const cornerWeight = smooth((x - startX) / 9) * smooth((endX - x) / 9);
        const bottom = market ? leftBottom + (rightBottom - leftBottom) * position : 164;
        const pivot = top + (market ? Math.min(11, (bottom - top) * .55) : 8);
        const destination = top + (pivot - top) * (1 + (amount - 1) * cornerWeight);
        for (let y = Math.ceil(top); y < bottom; y++) {
          const sample = y < destination
            ? top + (y - top) * (pivot - top) / (destination - top)
            : pivot + (y - destination) * (bottom - pivot) / (bottom - destination);
          const row = Math.floor(sample);
          const blend = sample - row;
          const dst = (y * canvas.width + x) * 4;
          const src = (row * canvas.width + x) * 4;
          for (let channel = 0; channel < 3; channel++) {
            frame.data[dst + channel] = pixels[src + channel] * (1 - blend)
              + pixels[src + canvas.width * 4 + channel] * blend;
          }
          frame.data[dst + 3] = 255 * smooth((y - top) / 2)
            * smooth((bottom - y) / 4) * smooth(cornerWeight * 4);
        }
      }
      ctx.putImageData(frame, 0, 0);
      save('mouth_' + shape);
    }
    return result;
  }, {scene: dataURL(phone ? 'public/assets/phone-call/scene.png' : folder+'/scene.png'), market, phone});
  for (const [name, bytes] of Object.entries(layers)) {
    if (process.argv.includes('--mouth-only') && !name.startsWith('mouth_')) continue;
    writeFileSync(`${folder}/${name}.png`, Buffer.from(bytes,'base64'));
  }
} finally {
  await browser.close();
}

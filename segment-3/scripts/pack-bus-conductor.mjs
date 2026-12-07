// Builds the small face layers (blinking eyes, talking mouths) that sit on top of
// the three Stage 1 scene pictures. Run it from the segment-3 folder after a scene
// picture changes:
//
//   node scripts/pack-bus-conductor.mjs --all            all four faces
//   node scripts/pack-bus-conductor.mjs                  the bus conductor
//   node scripts/pack-bus-conductor.mjs --market         the woman who gives directions in the market
//   node scripts/pack-bus-conductor.mjs --phone-learner  the learner on the phone
//   node scripts/pack-bus-conductor.mjs --phone-friend   the friend in the round inset
//
// Each face is a patch of the scene: `origin` is its top left corner in the scene's
// own pixels and `size` its width and height. The same four numbers are in
// src/styles/main.css (.bus-conductor, .market-shopkeeper, .phone-learner,
// .phone-friend). Change them in both places together.
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync } from 'node:fs';

const FACES = {
  bus: { folder: 'assets/bus-conductor', scene: 'assets/bus-conductor/scene.png', origin: [1110, 150], size: [150, 140] },
  market: { folder: 'assets/market-shopkeeper', scene: 'assets/market-shopkeeper/scene.png', origin: [960, 250], size: [110, 110] },
  learner: { folder: 'assets/phone-call/learner', scene: 'assets/phone-call/scene.png', origin: [518, 177], size: [180, 180] },
  friend: { folder: 'assets/phone-call/friend', scene: 'assets/phone-call/scene.png', origin: [1350, 125], size: [145, 120] },
};
const args = process.argv.slice(2);
const wanted = args.includes('--all')
  ? Object.keys(FACES)
  : [args.includes('--phone-learner') ? 'learner' : args.includes('--phone-friend') ? 'friend' : args.includes('--market') ? 'market' : 'bus'];
const dataURL = path => 'data:image/png;base64,' + readFileSync(path).toString('base64');
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});

async function pack(page, face, { scene, origin, size }) {
  return page.evaluate(async ({ scene, face, origin, size }) => {
    const market = face === 'market';
    const phone = face === 'learner' || face === 'friend' ? face : null;
    const load = async url => {
      const image = new Image();
      image.src = url;
      await image.decode();
      return image;
    };
    const artwork = await load(scene);
    const [originX, originY] = origin;
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = size;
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

    // The face patch as it is in the scene, for reading colours and moving pixels.
    const source = document.createElement('canvas');
    source.width = canvas.width;
    source.height = canvas.height;
    const sourceCtx = source.getContext('2d', { willReadFrequently: true });
    sourceCtx.drawImage(artwork, originX, originY, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
    const pixels = sourceCtx.getImageData(0, 0, canvas.width, canvas.height).data;
    // The colour of the scene at a point of the patch (mean of 3 x 3 pixels).
    const pick = (x, y) => {
      const sum = [0, 0, 0];
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const at = ((Math.round(y) + j) * canvas.width + Math.round(x) + i) * 4;
        for (let c = 0; c < 3; c++) sum[c] += pixels[at + c];
      }
      return `rgb(${sum.map(v => Math.round(v / 9)).join(' ')})`;
    };
    // The phone picture was re-graded slightly darker than the one these colours
    // were first matched to. `skin` and `lips` move a colour by the same amount.
    const grade = (hex, factors) => '#' + [1, 3, 5]
      .map((at, c) => Math.min(255, Math.round(parseInt(hex.slice(at, at + 2), 16) * factors[c])).toString(16).padStart(2, '0'))
      .join('');
    const skin = hex => grade(hex, [.953, .94, .975]);
    const lips = hex => grade(hex, [.935, .93, 1.05]);

    // The source image underneath supplies the open eyes and whole character.
    save('body');
    save('eyes_open');

    if (!phone) {
      // Conductor and the woman in the market. The lid comes down over the eye:
      // skin above a lash line. `tone` is a point of plain skin between the eyes.
      const eyes = market ? [
        { patch: 'M27 15.5 Q33.5 12 40.5 17.5 Q44 26 42.5 34.5 Q37 40 30.5 39 Q27.5 37 27 33Z',
          cover: 'M27 26 Q34 23 43.5 28 L46 6 L24 6Z', half: 'M27.6 26 Q34 23 42 28', lid: 'M27.8 31 Q34 36.5 41.5 31.5' },
        { patch: 'M63.5 34 Q67 25.5 77 24.5 Q89 26 96.5 41.5 Q94.5 48 89 51.5 Q78 54 68.5 51 Q62.6 44 63.5 34Z',
          cover: 'M63 38 Q78 33 97.5 42.5 L99 16 L61 16Z', half: 'M65.5 38 Q78 33 95 42.2', lid: 'M66 43 Q78 51 94.5 43.5' },
      ] : [
        { patch: 'M23.8 35.5 Q30 30.5 38.5 36.5 Q43 45 41.5 53 Q36.5 58.5 30 58 Q26 57 23.8 53.5Z',
          cover: 'M23.8 46 Q31 43.5 42 48.5 L45 26 L20 26Z', half: 'M24.4 46 Q31 43.5 40.5 48.2', lid: 'M24.4 50 Q31 55 39.8 50' },
        { patch: 'M57.2 45 Q61 36.5 71 35.2 Q81 36.5 87.5 49 Q86 55.5 80 59.5 Q70 62 61 59.5 Q56.6 53 57.2 45Z',
          cover: 'M57 49 Q71 45 88 51.2 L90 28 L55 28Z', half: 'M59 49 Q71 45 86 51', lid: 'M59.5 52 Q70 59 85.5 51.5' },
      ];
      const [toneX, toneTop, toneBottom] = market ? [52, 28, 50] : [49, 37, 57];
      const tone = ctx.createLinearGradient(0, toneTop, 0, toneBottom);
      tone.addColorStop(0, pick(toneX, toneTop));
      tone.addColorStop(1, pick(toneX, toneBottom));
      for (const state of ['half', 'closed']) {
        for (const eye of eyes) {
          ctx.save();
          ctx.clip(new Path2D(eye.patch));
          if (state === 'half') ctx.clip(new Path2D(eye.cover));
          ctx.fillStyle = tone;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.restore();
          stroke(eye[state === 'half' ? 'half' : 'lid'], '#2b1a14', 2.3);
        }
        save('eyes_' + state);
      }
    } else {
      const eyes = phone === 'learner' ? [
        {x:18, y:59, tone:[45,80], patch:'M11 65 Q35 31 58 43 Q68 48 75 61 Q61 68 48 73 Q29 77 11 68Z', lid:'M14 66 Q35 72 71 61', half:'M15 64 Q42 52 71 61'},
        {x:120, y:34, tone:[140,52], patch:'M116 45 Q121 13 156 13 Q165 15 168 21 Q160 45 116 49Z', lid:'M119 44 Q142 43 163 22', half:'M119 44 Q134 28 163 23'},
      ] : [
        {x:22, y:56, tone:[38,70], patch:'M20 54 Q34 43 45 49 Q49 53 51 60 Q41 64 28 65Z', lid:'M23 56 Q36 62 48 58', half:'M23 54 Q36 51 49 58'},
        {x:76, y:37, tone:[90,56], patch:'M75 43 Q79 27 97 28 Q105 28 111 33 Q103 50 75 50Z', lid:'M77 45 Q90 48 107 34', half:'M77 43 Q90 35 108 34'},
      ];
      for (const state of ['half','closed']) {
        for (const eye of eyes) {
          ctx.save();
          ctx.clip(new Path2D(eye.patch));
          // The lid takes the colour of the skin just under that eye.
          ctx.fillStyle = pick(...eye.tone);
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
        ctx.fillStyle = skin('#fdaa69');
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
        lip.addColorStop(0, lips('#e97152'));
        lip.addColorStop(.47, lips('#b74a37'));
        lip.addColorStop(.74, lips('#e47054'));
        lip.addColorStop(1, lips('#cc5b43'));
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
            ctx.fillStyle = lips('#b95347');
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

    // The idle shape reveals the mouth in the picture exactly.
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

    // Conductor and the woman in the market. The picture shows the mouth wide open,
    // so speech shapes close it by different amounts, moving only pixels of the
    // picture: teeth, tongue and lip colours stay the character's own. Each entry
    // is [x, top, bottom]: the edge under the upper lip (or moustache) where the
    // mouth hinges, and how far down the chin moves with it. `drop` is how far
    // the lower lip is under the hinge at its lowest.
    const opening = { A: .16, B: .34, C: .62, D: 1.06, E: .8, F: .46, G: .3, H: .9 };
    const hinge = market
      ? [[32, 76, 90], [36, 76, 97], [40, 76, 101], [46, 76.5, 103], [54, 77, 103], [60, 77.5, 100], [64, 77, 94], [67, 76.5, 88]]
      : [[33, 88, 96], [37, 88, 104], [41, 88, 111], [46, 88.4, 115], [56, 88.6, 115], [64, 89, 115], [68, 89.6, 113], [72, 90.2, 109]];
    const drop = market ? 16.5 : 15.5;
    const taper = 5;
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
        const cornerWeight = smooth((x - startX) / taper) * smooth((endX - x) / taper);
        const bottom = leftBottom + (rightBottom - leftBottom) * position;
        const pivot = top + Math.min(drop, (bottom - top) * .6);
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
  }, { scene: dataURL(scene), face, origin, size });
}

try {
  const page = await browser.newPage();
  for (const face of wanted) {
    const layers = await pack(page, face, FACES[face]);
    for (const [name, bytes] of Object.entries(layers)) {
      if (args.includes('--mouth-only') && !name.startsWith('mouth_')) continue;
      writeFileSync(`${FACES[face].folder}/${name}.png`, Buffer.from(bytes, 'base64'));
    }
    console.log(`${face}: ${Object.keys(layers).length} layers in ${FACES[face].folder}`);
  }
} finally {
  await browser.close();
}

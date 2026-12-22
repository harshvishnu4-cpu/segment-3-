// Build-time only. The narrator as filmed: the Drive folder "seg 3", file
// "video 2.mp4" (take 2: 1080 × 1920, 25 fps, 74.1 s, green screen; chosen on
// 22 December 2026). The take was filmed to an older script, so her mouth in it
// says other words. Her mouth is therefore put in as she draws, from the line's
// lip cues (the ElevenLabs recording's own timing), out of nine mouths cut from
// this same take; the rest of her (eyes, head, hands) is the take as filmed.
//
//   node scripts/make-narrator-video.mjs "/path/to/video 2.mp4" [out folder]   (needs ffmpeg, cwebp and dwebp)
//
// Writes, in assets/narrator-video/:
//   narrator.mp4  her talking, 36 s (the take's 12.0–48.0 s): the colour (laid
//       over black) on top and her see-through mask (white = her) underneath,
//       720 × 896 each. Browsers cannot play a see-through H.264 video, so
//       narrator-video.js puts the two halves back together as it draws.
//   idle.webp     her still (frame 85: mouth shut, arms down), shown when she is quiet.
//   mouths.webp   the nine mouths (Rhubarb's X, A–H): her lips and the skin
//       round them, straightened, with a soft see-through edge that stays on
//       plain skin (inside her jaw's outline, under her nose, above her chin).
//   mouths.json   for every frame of narrator.mp4, where her face is (so a mouth
//       lands exactly on it) and the colour of her skin around the mouth (so a
//       mouth from another frame matches it); where each mouth is in mouths.webp.
// FOOTAGE_END and STARTS in narrator-video.js follow FOOTAGE and the frames below.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { trackFace } from './lib/face-track.mjs';

const source = process.argv[2];
if (!source || !existsSync(source)) {
  console.error('Usage: node scripts/make-narrator-video.mjs "/path/to/video 2.mp4"');
  process.exit(1);
}
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[3] || join(root, 'assets/narrator-video');
mkdirSync(out, { recursive: true });
const ff = (...args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });

// The picture sits between black bars: rows 286–1633 are clean green, so keep
// 288–1631 (1080 × 1344, shown at 720 × 896: 2/3). Green #00F700; 0.32 keys the
// hair's edge cleanly. Premultiplying before scaling keeps the green out of her outline.
const TOP = 288, FW = 1080, FH = 1344, K = 2 / 3, W = 720, H = 896;
const KEY = `crop=${FW}:${FH}:0:${TOP},format=rgba,colorkey=0x00F700:0.32:0.06,premultiply=inplace=1,scale=${W}:${H}:flags=lanczos,format=rgba`;
const FOOTAGE = [300, 1200]; // frames of the take: 12.0–48.0 s, her face steady enough throughout
const IDLE = 85;
// The mouths: a frame of the take for each of Rhubarb's mouth shapes.
const MOUTHS = {
  X: 85, // shut, at rest (the same frame as her still)
  A: 60, // shut, pressed (M, B, P)
  B: 278, // teeth together, lips a little apart (most consonants, "ee")
  C: 93, // open (e, a)
  D: 583, // wide open (ah)
  E: 818, // open, a little round (o, er)
  F: 409, // round, pursed (oo, w)
  G: 461, // teeth on the lower lip (f, v)
  H: 420, // open, tongue up (l)
};
// The mouth patch: this box of her picture in the reference frame. Inside it a
// soft mask says how much of a mouth goes over the frame. The mask is worked out
// from the take itself (step 3, below): its edge runs only where her face is
// plain skin in every frame, between her lips and the lines round them (her nose
// above, her jaw's outline at the sides and below). So an edge of the patch is
// always skin on skin and cannot be seen, and her jaw, chin and neck are always
// the frame's own: no second jaw line, whatever her head or her jaw is doing.
const BOX = [290, 228, 147, 117]; // x, y, w, h in picture pixels (720 × 896)
const AROUND = 14; // the lines round the patch are looked for this far outside the box
const RARE = 0.015; // "plain skin": something else there in under 1.5% of the frames
const LINE = 0.08; // a line the patch keeps clear of: there in over 8% of the frames (less: a passing shadow)
const smooth = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
let maskGrid = null; // BOX-sized, 0–1 (step 3)
const maskAt = (X, Y) => { // full-frame reference pixels
  const x = X * K - BOX[0] - 0.5, y = (Y - TOP) * K - BOX[1] - 0.5;
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  const at = (i, j) => (i < 0 || j < 0 || i >= BOX[2] || j >= BOX[3] ? 0 : maskGrid[j * BOX[2] + i]);
  return at(x0, y0) * (1 - fx) * (1 - fy) + at(x0 + 1, y0) * fx * (1 - fy) + at(x0, y0 + 1) * (1 - fx) * fy + at(x0 + 1, y0 + 1) * fx * fy;
};
const isSkin = (r, g, b) => r > 170 && g > 110 && g < 215 && b < 190 && r - b > 50;

function rawFrames(args, size, onFrame) {
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', ['-loglevel', 'error', ...args, '-f', 'rawvideo', 'pipe:1']);
    let chunks = [], have = 0, n = 0;
    p.stdout.on('data', (d) => {
      chunks.push(d); have += d.length;
      if (have < size) return;
      let all = Buffer.concat(chunks);
      while (all.length >= size) { onFrame(Buffer.from(all.subarray(0, size)), n++); all = all.subarray(size); }
      chunks = [Buffer.from(all)]; have = all.length;
    });
    p.on('close', (code) => (code ? reject(new Error(`ffmpeg exited ${code}`)) : resolve(n)));
  });
}

// 1. Her face in every frame of the take.
console.log('Following her face…');
const poses = await trackFace(source, 10);
// a pose in picture pixels (reference picture -> frame picture): same turn and size
const inPicture = ([a, b, tx, ty]) => [a, b, (tx - b * TOP) * 1, (ty + a * TOP - TOP)].map((v, i) => (i < 2 ? v : v * K));

// 2. Her talking.
console.log('narrator.mp4…');
ff('-i', source, '-filter_complex',
  `[0:v]trim=start_frame=${FOOTAGE[0]}:end_frame=${FOOTAGE[1]},setpts=PTS-STARTPTS,${KEY},split[c][m];[c]format=rgb24[colour];[m]alphaextract,format=rgb24[mask];[colour][mask]vstack,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]`,
  '-map', '[v]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-g', '25',
  // tagged, so every browser turns it back into the same colours as the still
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
  '-movflags', '+faststart', join(out, 'narrator.mp4'));

// 3. Her still: the same key, then the green taken out of a 3-pixel band along
// her outline and every gap in it (the hair's edge picks up the green). Only the
// band: her sage blazer keeps its colour. narrator-video.js does the same to the video.
console.log('idle.webp…');
const tmp = join(out, 'tmp.png');
const DESPILL = "geq=r='r(X,Y)':g='min(g(X,Y),max(r(X,Y),b(X,Y)))':b='b(X,Y)':a='alpha(X,Y)'";
ff('-i', source, '-frames:v', '1', '-filter_complex',
  `[0:v]select='eq(n\\,${IDLE})',${KEY},unpremultiply=inplace=1,format=gbrap,split=3[base][grey][m];[grey]${DESPILL},format=gbrap[clean];` +
  "[m]alphaextract,format=gray,erosion,erosion,erosion,lut=y='if(gte(val,250),255,0)',format=gbrap[inside];[clean][base][inside]maskedmerge,format=rgba[v]",
  '-map', '[v]', tmp);
execFileSync('cwebp', ['-quiet', '-q', '90', '-alpha_q', '100', tmp, '-o', join(out, 'idle.webp')]);

// 4. The mouth frames, keyed (not premultiplied).
const frameNos = [...new Set(Object.values(MOUTHS))].sort((a, b) => a - b);
const keyed = new Map();
let k = 0;
await rawFrames(['-i', source, '-vf', `select='${frameNos.map((f) => `eq(n\\,${f})`).join('+')}',crop=${FW}:${FH}:0:${TOP},format=rgba,colorkey=0x00F700:0.32:0.06`, '-fps_mode', 'passthrough', '-pix_fmt', 'rgba'],
  FW * FH * 4, (buf) => keyed.set(frameNos[k++], buf));
const [bx, by, bw, bh] = BOX, PAD = 2, CW = bw + 2 * PAD, CH = bh + 2 * PAD, COLS = 3;

// 5. The mask. Her face is straightened in every frame of narrator.mp4 (and in
// the mouth frames), and each point round her mouth is counted: how often is it
// not plain skin? Her mouth is the patch of such points round the mouth's
// middle; everything else that is ever not skin (nose, jaw line, hair, neck's
// shadow line) is a line the patch must keep clear of. The mask is 1 on her
// mouth and fades to 0 between the two, at most 15 px out.
console.log('The mask (where her mouth goes, in every frame)…');
{
  const gx0 = bx - AROUND, gy0 = by - AROUND, gw = bw + 2 * AROUND, gh = bh + 2 * AROUND, GN = gw * gh;
  const seen = new Float64Array(GN), other = new Float64Array(GN), always = new Uint8Array(GN);
  // one frame: sample(px, py) gives [r, g, b] at a point of the reference picture, or null
  const count = (sample, mark) => {
    const cols = new Array(GN); let r = 0, g = 0, b = 0, n = 0;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const c = cols[j * gw + i] = sample(gx0 + i + 0.5, gy0 + j + 0.5);
      if (c && isSkin(c[0], c[1], c[2])) { r += c[0]; g += c[1]; b += c[2]; n++; }
    }
    if (n < GN / 8) return;
    r /= n; g /= n; b /= n; // her skin in this frame
    for (let q = 0; q < GN; q++) {
      const c = cols[q];
      if (!c) continue;
      const off = Math.max(Math.abs(c[0] - r), Math.abs(c[1] - g), Math.abs(c[2] - b)) > 48;
      if (mark) { if (off) always[q] = 1; } else { seen[q]++; if (off) other[q]++; }
    }
  };
  await rawFrames(['-i', join(out, 'narrator.mp4'), '-vf', `crop=${W}:${H}:0:0`, '-pix_fmt', 'rgb24'], W * H * 3, (buf, n) => {
    const [a, b, tx, ty] = inPicture(poses[FOOTAGE[0] + n]);
    count((X, Y) => {
      const x = Math.round(a * X - b * Y + tx), y = Math.round(b * X + a * Y + ty);
      if (x < 0 || y < 0 || x >= W || y >= H) return null;
      const o = (y * W + x) * 3;
      return [buf[o], buf[o + 1], buf[o + 2]];
    }, false);
  });
  for (const f of frameNos) {
    const img = keyed.get(f), [a, b, tx, ty] = poses[f];
    count((PX, PY) => {
      const X = PX / K, Y = PY / K + TOP;
      const x = Math.round(a * X - b * Y + tx), y = Math.round(b * X + a * Y + ty - TOP);
      if (x < 0 || y < 0 || x >= FW || y >= FH) return null;
      const o = (y * FW + x) * 4;
      return img[o + 3] < 128 ? [0, 0, 0] : [img[o], img[o + 1], img[o + 2]];
    }, true);
  }
  const share = (q) => (seen[q] ? other[q] / seen[q] : 1);
  // her mouth's core: the points nearly always not skin, joined to its middle
  let seed = -1, best = Infinity;
  for (let q = 0; q < GN; q++) if (share(q) > 0.9) {
    const d = Math.hypot((q % gw) - (AROUND + bw / 2), Math.floor(q / gw) - (AROUND + bh * 0.3));
    if (d < best) { best = d; seed = q; }
  }
  if (seed < 0) throw new Error('Her mouth was not found in the straightened frames.');
  const core = new Uint8Array(GN), stack = [seed];
  core[seed] = 1;
  while (stack.length) {
    const q = stack.pop(), i = q % gw, j = Math.floor(q / gw);
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ii = i + di, jj = j + dj, n = jj * gw + ii;
      if (ii < 0 || jj < 0 || ii >= gw || jj >= gh || core[n] || share(n) <= 0.3) continue;
      core[n] = 1; stack.push(n);
    }
  }
  const points = (test) => { const list = []; for (let q = 0; q < GN; q++) if (test(q)) list.push([q % gw, Math.floor(q / gw)]); return list; };
  const nearest = (list, i, j) => { let d = Infinity; for (const [x, y] of list) { const e = (x - i) * (x - i) + (y - j) * (y - j); if (e < d) d = e; } return Math.sqrt(d); };
  const corePts = points((q) => core[q]), linePts = points((q) => !core[q] && share(q) > 0.3);
  // every point that is ever not skin: her mouth's (nearer its core) or a line's
  const mouth = new Uint8Array(GN);
  for (let q = 0; q < GN; q++) if (core[q] || always[q] || share(q) > RARE) {
    const i = q % gw, j = Math.floor(q / gw);
    mouth[q] = core[q] || nearest(corePts, i, j) < nearest(linePts, i, j) ? 1 : share(q) > LINE ? 2 : 0;
  }
  const mouthPts = points((q) => mouth[q] === 1), otherPts = points((q) => mouth[q] === 2);
  maskGrid = new Float32Array(bw * bh);
  let gap = Infinity, area = 0, x0 = bw, x1 = 0, y0 = bh, y1 = 0, edge = 0;
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
    const gi = i + AROUND, gj = j + AROUND, q = gj * gw + gi;
    let m = 0;
    if (mouth[q] === 1) m = 1;
    else if (mouth[q] !== 2) {
      const dm = nearest(mouthPts, gi, gj), dl = nearest(otherPts, gi, gj);
      m = (1 - smooth(0.3, 0.7, dm / (dm + dl))) * (1 - smooth(8, 15, dm));
      if (dm < 1.5) gap = Math.min(gap, dm + dl);
    }
    maskGrid[j * bw + i] = m;
    if (m > 0.02) { area++; x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); if (!i || !j || i === bw - 1 || j === bh - 1) edge++; }
  }
  console.log(`  her mouth: ${mouthPts.length} px; the patch: x ${bx + x0}–${bx + x1}, y ${by + y0}–${by + y1} of her picture (${area} px); narrowest plain skin between her mouth and a line: ${gap.toFixed(1)} px`);
  if (process.env.NARRATOR_DEBUG) { // a picture of it: red her mouth, green the lines, white the mask
    const pic = Buffer.alloc(GN * 3);
    for (let q = 0; q < GN; q++) {
      const i = (q % gw) - AROUND, j = Math.floor(q / gw) - AROUND, m = i >= 0 && j >= 0 && i < bw && j < bh ? maskGrid[j * bw + i] : 0;
      pic[q * 3] = mouth[q] === 1 ? 255 : Math.round(m * 110); pic[q * 3 + 1] = mouth[q] === 2 ? 255 : Math.round(m * 110); pic[q * 3 + 2] = Math.round(m * 110) + (core[q] ? 100 : 0);
    }
    writeFileSync(join(out, 'mask-debug.ppm'), Buffer.concat([Buffer.from(`P6\n${gw} ${gh}\n255\n`), pic]));
  }
  if (edge) throw new Error('The mask reaches the edge of BOX: make BOX bigger.');
  if (gap < 3 && !process.env.NARRATOR_DEBUG) throw new Error('Her mouth meets a line (nose or jaw) in the straightened frames: the tracking or the mouth frames need a look.');
}

// 6. The mouths: each one's frame straightened into the reference picture,
// 3 × 3 samples a pixel, times the soft mask.
console.log('mouths.webp…');
const names = Object.keys(MOUTHS), AW = CW * COLS, AH = CH * Math.ceil(names.length / COLS);
const atlas = Buffer.alloc(AW * AH * 4);
const cells = {};
const SS = 3;
names.forEach((name, n) => {
  const f = MOUTHS[name], img = keyed.get(f), [a, b, tx, ty] = poses[f];
  const cx = (n % COLS) * CW + PAD, cy = Math.floor(n / COLS) * CH + PAD;
  cells[name] = [cx, cy];
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
    // colour: hers (straight, not premultiplied); see-through: mask × her own
    let r = 0, g = 0, bl = 0, seen = 0, cover = 0;
    for (let sj = 0; sj < SS; sj++) for (let si = 0; si < SS; si++) {
      const X = (bx + i + (si + 0.5) / SS) / K, Y = (by + j + (sj + 0.5) / SS) / K + TOP; // full-frame reference pixels
      const m = maskAt(X, Y); // (colour everywhere in the cell, so a smooth edge never pulls in black)
      const x = a * X - b * Y + tx, y = b * X + a * Y + ty - TOP;
      const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
      let here = 0;
      for (const [dx, dy, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
        const o = ((y0 + dy) * FW + x0 + dx) * 4, wa = (w * img[o + 3]) / 255;
        r += wa * img[o]; g += wa * img[o + 1]; bl += wa * img[o + 2]; here += wa;
      }
      seen += here; cover += m * here;
    }
    const o = ((cy + j) * AW + cx + i) * 4;
    if (seen > 0) { atlas[o] = Math.round(r / seen); atlas[o + 1] = Math.round(g / seen); atlas[o + 2] = Math.round(bl / seen); }
    atlas[o + 3] = Math.round(Math.min(1, cover / (SS * SS)) * 255);
  }
});
const rawPath = join(out, 'tmp.rgba');
writeFileSync(rawPath, atlas);
ff('-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${AW}x${AH}`, '-i', rawPath, tmp);
execFileSync('cwebp', ['-quiet', '-q', '92', '-alpha_q', '100', '-exact', tmp, '-o', join(out, 'mouths.webp')]);
rmSync(rawPath); rmSync(tmp);

// 7. Where to blend: the mask's soft edge, where both the patch and the frame
// show her skin. Its colour is measured on the files
// as a browser gets them (mouths.webp, and narrator.mp4 decoded), so the mouth's
// colour can be matched to each frame.
console.log('mouths.json…');
const seam = [];
for (let j = 0; j < bh; j += 2) for (let i = 0; i < bw; i += 2) {
  const X = (bx + i + 0.5) / K, Y = (by + j + 0.5) / K + TOP, m = maskAt(X, Y);
  if (m > 0.1 && m < 0.9) seam.push([i + 0.5, j + 0.5]);
}
const pam = join(out, 'tmp.pam');
execFileSync('dwebp', ['-quiet', '-pam', join(out, 'mouths.webp'), '-o', pam]);
const pamBuf = readFileSync(pam); rmSync(pam);
const pamData = pamBuf.subarray(pamBuf.indexOf('ENDHDR\n') + 7);
const seamColour = {};
for (const name of names) {
  const [cx, cy] = cells[name];
  let r = 0, g = 0, b = 0, n = 0;
  for (const [i, j] of seam) {
    const o = ((cy + Math.floor(j)) * AW + cx + Math.floor(i)) * 4;
    if (pamData[o + 3] < 20 || !isSkin(pamData[o], pamData[o + 1], pamData[o + 2])) continue;
    r += pamData[o]; g += pamData[o + 1]; b += pamData[o + 2]; n++;
  }
  seamColour[name] = n ? [r / n, g / n, b / n].map(Math.round) : [0, 0, 0];
}
const framePose = [];
await rawFrames(['-i', join(out, 'narrator.mp4'), '-vf', `crop=${W}:${H}:0:0`, '-pix_fmt', 'rgb24'], W * H * 3, (buf, n) => {
  const P = inPicture(poses[FOOTAGE[0] + n]);
  const [a, b, tx, ty] = P;
  let r = 0, g = 0, bl = 0, cnt = 0;
  for (const [i, j] of seam) {
    const X = bx + i, Y = by + j, x = Math.round(a * X - b * Y + tx), y = Math.round(b * X + a * Y + ty);
    const o = (y * W + x) * 3;
    if (!isSkin(buf[o], buf[o + 1], buf[o + 2])) continue;
    r += buf[o]; g += buf[o + 1]; bl += buf[o + 2]; cnt++;
  }
  framePose.push([...P.map((v, q) => +v.toFixed(q < 2 ? 5 : 2)), ...(cnt > 8 ? [r / cnt, g / cnt, bl / cnt].map(Math.round) : [0, 0, 0])]);
});
writeFileSync(join(out, 'mouths.json'), JSON.stringify({
  note: 'scripts/make-narrator-video.mjs. box: the mouth patch in her picture (px, as in the reference frame); cells: each mouth\'s top-left in mouths.webp; seam: the skin colour along each mouth\'s soft edge; files: the files these poses and mouths were made for, by size in bytes (narrator-video.js draws the mouths only on that video, never on another take left in a cache); pose: per frame of narrator.mp4, a, b, tx, ty (reference picture to this frame: x\' = a x - b y + tx, y\' = b x + a y + ty) and the skin colour along the same edge in this frame (0 0 0: not measured).',
  files: Object.fromEntries(['narrator.mp4', 'mouths.webp'].map((f) => [f, statSync(join(out, f)).size])),
  fps: 25, frames: framePose.length, box: BOX, atlas: [AW, AH], cells, seam: seamColour, pose: framePose,
}));
console.log(`narrator.mp4 (${framePose.length} frames), idle.webp, mouths.webp (${AW} × ${AH}) and mouths.json written.`);

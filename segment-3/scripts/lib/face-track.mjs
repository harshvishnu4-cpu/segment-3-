// Build-time only (scripts/make-narrator-video.mjs). Follows the narrator's face
// through every frame of a take filmed on the green screen (1080 × 1920): where
// it is, how far it is turned and how big, as a similarity from a reference
// frame (x' = a x − b y + tx, y' = b x + a y + ty, full-frame pixels).
//
// Three patches of the reference frame are looked for in each frame: the left
// eye with its brow, the right eye with its brow, and the nose with its stud.
// Each frame is first straightened with the last frame's pose, the patches are
// found in the straightened picture (normalised cross-correlation, near the
// spot first at half size, then at full size to a fraction of a pixel), and the
// pose is corrected from where they were found. A blink or a glance moves an
// eye patch a little, so each patch counts by how well it matched.
import { spawn } from 'node:child_process';

// The face area of the frame (room for her to move) and the patches, all in
// full-frame pixels of the reference frame (take 2 of the Drive folder "seg 3":
// frame 10).
const CX = 180, CY = 300, W = 720, H = 680;
const PATCHES = [
  { name: 'eyeL', x: 432, y: 508, w: 104, h: 92 },
  { name: 'eyeR', x: 556, y: 508, w: 104, h: 92 },
  { name: 'nose', x: 506, y: 600, w: 84, h: 62 },
];
const SX = 400, SY = 480, SW = 300, SH = 220; // the straightened area (reference space)

function grayFrames(video) {
  return new Promise((resolve, reject) => {
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-i', video, '-vf', `crop=${W}:${H}:${CX}:${CY},format=gray`, '-f', 'rawvideo', 'pipe:1']);
    const size = W * H, frames = [];
    let chunks = [], have = 0;
    ff.stdout.on('data', (d) => {
      chunks.push(d); have += d.length;
      if (have < size) return;
      let all = Buffer.concat(chunks);
      while (all.length >= size) { frames.push(new Uint8Array(all.subarray(0, size))); all = all.subarray(size); }
      chunks = [Buffer.from(all)]; have = all.length;
    });
    ff.on('close', (code) => (code ? reject(new Error(`ffmpeg exited ${code}`)) : resolve(frames)));
  });
}

const apply = (A, x, y) => [A.a * x - A.b * y + A.tx, A.b * x + A.a * y + A.ty];
const compose = (A, D) => ({ a: A.a * D.a - A.b * D.b, b: A.a * D.b + A.b * D.a, tx: A.a * D.tx - A.b * D.ty + A.tx, ty: A.b * D.tx + A.a * D.ty + A.ty });
// the similarity taking points P to Q (weighted least squares)
function fit(P, Q, wts) {
  let sw = 0, mpx = 0, mpy = 0, mqx = 0, mqy = 0;
  P.forEach((p, i) => { const w = wts[i]; sw += w; mpx += w * p[0]; mpy += w * p[1]; mqx += w * Q[i][0]; mqy += w * Q[i][1]; });
  mpx /= sw; mpy /= sw; mqx /= sw; mqy /= sw;
  let sa = 0, sb = 0, sp = 0;
  P.forEach((p, i) => {
    const w = wts[i], px = p[0] - mpx, py = p[1] - mpy, qx = Q[i][0] - mqx, qy = Q[i][1] - mqy;
    sa += w * (px * qx + py * qy); sb += w * (px * qy - py * qx); sp += w * (px * px + py * py);
  });
  const a = sa / sp, b = sb / sp;
  return { a, b, tx: mqx - (a * mpx - b * mpy), ty: mqy - (b * mpx + a * mpy) };
}
function straighten(f, A) {
  const o = new Float32Array(SW * SH);
  for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) {
    const [x, y] = apply(A, SX + i, SY + j), lx = x - CX, ly = y - CY;
    const x0 = Math.floor(lx), y0 = Math.floor(ly), fx = lx - x0, fy = ly - y0;
    if (x0 < 0 || y0 < 0 || x0 + 1 >= W || y0 + 1 >= H) continue;
    const k = y0 * W + x0;
    o[j * SW + i] = (f[k] * (1 - fx) + f[k + 1] * fx) * (1 - fy) + (f[k + W] * (1 - fx) + f[k + W + 1] * fx) * fy;
  }
  return o;
}
function cut(img, x, y, w, h) {
  const t = new Float32Array(w * h);
  let m = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = img[(y + j) * SW + x + i]; t[j * w + i] = v; m += v; }
  m /= w * h;
  let s = 0;
  for (let k = 0; k < t.length; k++) { t[k] -= m; s += t[k] * t[k]; }
  const n = Math.sqrt(s) || 1;
  for (let k = 0; k < t.length; k++) t[k] /= n;
  return t;
}
function ncc(img, t, w, h, x, y) {
  if (x < 0 || y < 0 || x + w > SW || y + h > SH) return -2;
  let s = 0, s1 = 0, s2 = 0;
  for (let j = 0; j < h; j++) {
    const r = (y + j) * SW + x, q = j * w;
    for (let i = 0; i < w; i++) { const v = img[r + i]; s += v * t[q + i]; s1 += v; s2 += v * v; }
  }
  const vr = s2 - (s1 * s1) / (w * h);
  return vr > 1e-6 ? s / Math.sqrt(vr) : -2;
}
function search(img, t, w, h, cx, cy, r) {
  let best = -3, bx = cx, by = cy;
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
    const v = ncc(img, t, w, h, x, y);
    if (v > best) { best = v; bx = x; by = y; }
  }
  const g = (x, y) => ncc(img, t, w, h, x, y);
  const peak = (a, b, c) => { const d = a - 2 * b + c; return d < 0 ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / d)) : 0; };
  return { x: bx + peak(g(bx - 1, by), best, g(bx + 1, by)), y: by + peak(g(bx, by - 1), best, g(bx, by + 1)), score: best };
}

/**
 * The face's pose in every frame of `video`, from frame `ref`.
 * Returns [a, b, tx, ty, eyeL score, eyeR score, nose score, misfit px] per frame.
 */
export async function trackFace(video, ref = 10) {
  const frames = await grayFrames(video);
  const I = { a: 1, b: 0, tx: 0, ty: 0 };
  const refS = straighten(frames[ref], I);
  const T = PATCHES.map((p) => ({ ...p, lx: p.x - SX, ly: p.y - SY, t: cut(refS, p.x - SX, p.y - SY, p.w, p.h), cx: p.x + p.w / 2, cy: p.y + p.h / 2 }));
  const track = (f, A0, r0) => {
    let A = A0, scores = [], misfit = 0;
    for (let it = 0; it < 3; it++) {
      const S = straighten(frames[f], A);
      const found = T.map((t) => search(S, t.t, t.w, t.h, t.lx, t.ly, it === 0 ? r0 : 3));
      scores = found.map((m) => m.score);
      const P = T.map((t) => [t.cx, t.cy]);
      const Q = T.map((t, k) => [t.cx + found[k].x - t.lx, t.cy + found[k].y - t.ly]);
      const D = fit(P, Q, scores.map((s) => Math.max(0.05, s) ** 2));
      A = compose(A, D);
      misfit = Math.max(...P.map((p, k) => { const [x, y] = apply(D, p[0], p[1]); return Math.hypot(x - Q[k][0], y - Q[k][1]); }));
      if (Math.hypot(D.tx, D.ty) < 0.05 && Math.abs(D.b) < 1e-4) break;
    }
    return { A, scores, misfit };
  };
  const out = new Array(frames.length);
  let A = I;
  for (let f = ref; f < frames.length; f++) { out[f] = track(f, A, f === ref ? 4 : 10); A = out[f].A; }
  A = out[ref].A;
  for (let f = ref - 1; f >= 0; f--) { out[f] = track(f, A, 10); A = out[f].A; }
  return out.map(({ A: P, scores, misfit }) => [P.a, P.b, P.tx, P.ty, ...scores, misfit]);
}

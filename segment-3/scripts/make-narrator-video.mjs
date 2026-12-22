// Build-time only. The narrator as filmed: the Drive folder "seg 3", file
// "Video 1.mp4" (1080 × 1920, 25 fps, green screen, 22 December 2026).
//   node scripts/make-narrator-video.mjs "/path/to/Video 1.mp4"   (needs ffmpeg and cwebp)
// Writes
//   assets/narrator-video/narrator.mp4  her talking, 35.7 s: the colour (laid
//       over black) on top and her see-through mask (white = her) underneath,
//       720 × 896 each. Browsers cannot play a see-through H.264 video, so
//       narrator-video.js puts the two halves back together as it draws.
//   assets/narrator-video/idle.webp     her still, mouth shut, arms down (0.4 s)
//   src/assets/audio/{bus-context,market-context,phone-context,wrap}.mp3
//       the four lines she says word for word in the video, cut from its sound,
//       so her lips match them exactly. The earlier recordings are kept in
//       assets-source/audio/pre-video/.
// After running it: delete those four files from assets-source/audio/word-times/,
// run node scripts/make-word-times.mjs, then node scripts/make-cues-from-word-times.mjs.
// FOOTAGE, LINES and their times are listed in narrator-video.js as well.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = process.argv[2];
if (!source || !existsSync(source)) {
  console.error('Usage: node scripts/make-narrator-video.mjs "/path/to/Video 1.mp4"');
  process.exit(1);
}
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'assets/narrator-video');
mkdirSync(out, { recursive: true });
const ff = (...args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });

// The picture sits between black bars: rows 286–1633 are clean green, so keep
// 288–1631. Green #00F700; 0.32 keys the hair's edge cleanly. Premultiplying
// before scaling keeps the green out of her outline.
const KEY = 'crop=1080:1344:0:288,format=rgba,colorkey=0x00F700:0.32:0.06,premultiply=inplace=1,scale=720:896:flags=lanczos,format=rgba';
const FOOTAGE = { from: 27.0, to: 62.7 }; // the bus, market and phone lines and the wrap-up
const LINES = { // seconds in the source video (ElevenLabs speech-to-text, scratch notes)
  'bus-context': [27.02, 32.56],
  'market-context': [32.56, 38.56],
  'phone-context': [38.7, 45.36],
  wrap: [45.58, 62.6],
};

ff('-ss', String(FOOTAGE.from), '-to', String(FOOTAGE.to), '-i', source, '-filter_complex',
  `[0:v]${KEY},split[c][m];[c]format=rgb24[colour];[m]alphaextract,format=rgb24[mask];[colour][mask]vstack,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]`,
  '-map', '[v]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-g', '25',
  // tagged, so every browser turns it back into the same colours as the still
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
  '-movflags', '+faststart', join(out, 'narrator.mp4'));

// The still: the same key, then the green taken out of a 3-pixel band along
// her outline and every gap in it (anything within 3 pixels of a pixel that is
// at all see-through: the hair's edge picked up the green). Only the band: her
// sage blazer keeps its colour. narrator-video.js does the same to the video.
const png = join(out, 'idle.tmp.png');
const DESPILL = "geq=r='r(X,Y)':g='min(g(X,Y),max(r(X,Y),b(X,Y)))':b='b(X,Y)':a='alpha(X,Y)'";
ff('-ss', '0.4', '-i', source, '-frames:v', '1', '-filter_complex',
  `[0:v]${KEY},unpremultiply=inplace=1,format=gbrap,split=3[base][grey][m];[grey]${DESPILL},format=gbrap[clean];` +
  "[m]alphaextract,format=gray,erosion,erosion,erosion,lut=y='if(gte(val,250),255,0)',format=gbrap[inside];[clean][base][inside]maskedmerge,format=rgba[v]",
  '-map', '[v]', png);
execFileSync('cwebp', ['-quiet', '-q', '90', '-alpha_q', '100', png, '-o', join(out, 'idle.webp')]);
rmSync(png);

const keep = join(root, 'assets-source/audio/pre-video');
mkdirSync(keep, { recursive: true });
for (const [id, [from, to]] of Object.entries(LINES)) {
  const mp3 = join(root, 'src/assets/audio', `${id}.mp3`);
  if (existsSync(mp3) && !existsSync(join(keep, `${id}.mp3`))) copyFileSync(mp3, join(keep, `${id}.mp3`));
  const length = to - from;
  ff('-ss', String(from), '-to', String(to), '-i', source, '-vn', '-ac', '1', '-ar', '44100',
    '-af', `afade=t=in:d=0.03,afade=t=out:st=${(length - 0.08).toFixed(2)}:d=0.08`,
    '-c:a', 'libmp3lame', '-b:a', '128k', mp3);
  console.log(`${id}: ${length.toFixed(2)} s`);
}
console.log('narrator.mp4, idle.webp and the four lines written.');

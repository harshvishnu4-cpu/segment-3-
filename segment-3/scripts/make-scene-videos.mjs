// The talking scene videos (from the Drive folder of 17 December 2026; see
// ASSETS.md, "Scene videos"). Each source clip in assets-source/video is one
// character saying one line; this script makes the files the pages play:
//
//   src/assets/video/<clip>.mp4          Stage 1 (bus and market)
//   src/assets/video/stage2/<clip>.mp4   Stage 2 (the Senior and Ananya)
//   src/assets/video/stage2/senior-*.gestures.json  when the Senior's words come (captions, arrows)
//
//   node scripts/make-scene-videos.mjs                        every clip
//   node scripts/make-scene-videos.mjs bus-unclear bus-clear  only these
//   node tools/refresh-file-lists.mjs     (afterwards: the pages find the files by name)
//
// Needs ffmpeg. No API key: the words and their times were heard once with
// ElevenLabs speech-to-text and are kept beside each clip (<source>.words.json).
//
// What it does to each clip:
// - Lines it up with the scene picture it plays over (`fit`), so the picture and
//   the video can swap without a jump. The clips were made from those pictures
//   at about 75.5 % size; `fit` is where the picture's corners are in the clip
//   (top left, top right, bottom left, bottom right, in the clip's pixels),
//   measured on its first and last frames (they differ by under 4 px) and averaged.
//   Ananya's clip is a close-up, so it is not lined up with anything.
// - Matches its colours to the scene picture (18 December 2026): the clips came
//   out a little darker and warmer than the pictures they play over, so the
//   picture changed tone when the video started. assets-source/video/colour/
//   <source>.cube is a colour table fitted on the clip's first frame against the
//   picture, as Chrome shows them (scripts/video-colours/ makes them).
//   Ananya's close-up uses the corridor's table (the same scene, not lined up).
// - Sets the voice to the same loudness as the other lines.
// - The "unclear" versions (the line the learner cannot catch) are made from the
//   clear clip: faster, with the bus's engine or the market's crowd mixed in. The
//   Senior's fast directions get the corridor's noise and a bell before he starts.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'assets-source/video');
const AMB = join(root, 'assets-source/audio');
const OUT = join(root, 'src/assets/video');
mkdirSync(join(OUT, 'stage2'), { recursive: true });

const FIT = {
  bus: { 'bus-question': [[0.04, -6.82], [1258.2, 0.7], [-4.2, 702.88], [1253.97, 710.39]], 'bus-reply': [[-1.79, -7.16], [1261.8, 0.3], [-5.91, 702.93], [1257.68, 710.38]] },
  market: { 'market-question': [[-2.61, -2.0], [1260.33, -1.5], [-2.9, 708.78], [1260.04, 709.28]], 'market-reply': [[-0.12, -1.6], [1256.99, -3.03], [0.68, 705.91], [1257.8, 704.48]] },
  corridor: { 'senior-fast': [[-2.49, -6.7], [1260.36, -5.41], [-3.22, 704.04], [1259.63, 705.32]], 'senior-clear': [[-2.06, -8.34], [1261.03, -5.31], [-3.77, 702.53], [1259.32, 705.56]] },
};
const fitOf = (src) => Object.values(FIT).find((f) => f[src])?.[src];
const COLOUR = join(SRC, 'colour');
const colourOf = (src) => join(COLOUR, `${src === 'ananya-ask' ? 'senior-clear' : src}.cube`);

// out: the file made; src: the source clip; from: seconds cut from its start
// (the bus question has a long silence first); speed: faster delivery;
// noise: the ambience mixed under it; lead / tail: the first / last frame held
// still for this long (the bell rings during the lead).
const CLIPS = [
  { out: 'bus-question', src: 'bus-question', from: 1.0 },
  { out: 'bus-unclear', src: 'bus-reply', speed: 1.2, noise: 'amb-bus.mp3' },
  { out: 'bus-clear', src: 'bus-reply' },
  { out: 'market-question', src: 'market-question' },
  { out: 'market-unclear', src: 'market-reply', speed: 1.2, noise: 'amb-market.mp3' },
  { out: 'market-clear', src: 'market-reply' },
  { out: 'stage2/senior-fast', src: 'senior-fast', corridor: true, lead: 0.9, tail: 0.3 },
  { out: 'stage2/senior-clear', src: 'senior-clear', tail: 0.2 },
  { out: 'stage2/ananya-ask', src: 'ananya-ask' },
];

const ff = (args) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]);
const probe = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const meanVolume = (f) => Number(/mean_volume: ([-0-9.]+) dB/.exec(spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'volumedetect', '-f', 'null', '-']).stderr.toString())[1]);
const tmp = (name) => join(OUT, `_${name.replace('/', '-')}.wav`);
const VIDEO = ['-c:v', 'libx264', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-crf', '22', '-r', '24'];
const AUDIO = ['-c:a', 'aac', '-b:a', '128k', '-ac', '1', '-ar', '44100'];

function make(clip) {
  const src = join(SRC, `${clip.src}.mp4`);
  const speed = clip.speed || 1;
  const from = clip.from || 0;
  const lead = clip.lead || 0;
  const tail = clip.tail || 0;
  const length = (probe(src) - from) / speed;
  const total = +(lead + length + tail).toFixed(3);

  // the voice: cut, sped up, levelled (a plain gain: loudnorm is unreliable on clips this short)
  const voice = tmp(`${clip.out}-voice`);
  ff(['-ss', `${from}`, '-i', src, '-vn', '-ac', '1', '-ar', '44100', '-af', `highpass=f=70${speed !== 1 ? `,atempo=${speed}` : ''}`, voice]);
  const target = clip.noise ? -21 : -18;
  const gain = (target - meanVolume(voice)).toFixed(1);
  const levelled = tmp(`${clip.out}-levelled`);
  ff(['-i', voice, '-af', `volume=${gain}dB,alimiter=limit=0.89,adelay=${Math.round(lead * 1000)}:all=1,apad=whole_dur=${total}`, '-t', `${total}`, levelled]);

  // the picture: lined up with the scene, sped up, the first / last frame held
  const fit = fitOf(clip.src);
  const v = [];
  if (existsSync(colourOf(clip.src))) v.push(`lut3d=file='${colourOf(clip.src).replace(/'/g, "\\'")}':interp=tetrahedral`);
  if (fit) v.push(`perspective=${fit.flatMap(([x, y], i) => [`x${i}=${x}`, `y${i}=${y}`]).join(':')}:sense=source:interpolation=cubic`);
  if (speed !== 1) v.push(`setpts=PTS/${speed}`);
  if (lead || tail) v.push(`tpad=start_duration=${lead}:start_mode=clone:stop_duration=${tail}:stop_mode=clone`);
  v.push('fps=24', 'format=yuv420p');

  const outFile = join(OUT, `${clip.out}.mp4`);
  const inputs = ['-ss', `${from}`, '-i', src, '-i', levelled];
  let audioGraph = '[1:a]anull[a]';
  if (clip.noise) {
    // fast speech, a little muffled, in loud ambience (as the earlier recorded "unclear" lines)
    inputs.push('-stream_loop', '-1', '-i', join(AMB, clip.noise));
    audioGraph = `[1:a]lowpass=f=3800,volume=0.9[s];` +
      `[2:a]atrim=0:${total},asetpts=N/SR/TB,loudnorm=I=-17:TP=-2,afade=t=in:d=0.25,afade=t=out:st=${(total - 0.3).toFixed(2)}:d=0.3[n];` +
      `[s][n]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.9[a]`;
  } else if (clip.corridor) {
    // quiet corridor chatter and a bell first; the Senior stays clearly above them
    inputs.push('-stream_loop', '-1', '-i', join(AMB, 'stage2/amb-corridor.mp3'), '-i', join(AMB, 'stage2/sfx-bell.mp3'));
    audioGraph = `[2:a]atrim=0:${total},asetpts=N/SR/TB,loudnorm=I=-30:TP=-6,afade=t=in:d=0.3,afade=t=out:st=${(total - 0.3).toFixed(2)}:d=0.3[n];` +
      `[3:a]loudnorm=I=-27:TP=-6,afade=t=out:st=1.2:d=0.6[b];` +
      `[1:a][n][b]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.9[a]`;
  }
  ff([...inputs, '-filter_complex', `[0:v]${v.join(',')}[v];${audioGraph}`, '-map', '[v]', '-map', '[a]', '-t', `${total}`,
    ...VIDEO, ...AUDIO, '-movflags', '+faststart', outFile]);
  rmSync(voice, { force: true });
  rmSync(levelled, { force: true });
  return { total, lead, speed, from };
}

// When the Senior's words come, for his captions and the arrows by his hand
// (keys as STAGE2_GESTURES in src/core/manifest.js).
function wordTimes(src, made, cues) {
  const { words } = JSON.parse(readFileSync(join(SRC, `${src}.words.json`), 'utf8'));
  const norm = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const out = {};
  for (const [key, phrase] of cues) {
    const want = phrase.split(' ').map(norm);
    const i = words.findIndex((_, k) => want.every((w, j) => norm(words[k + j]?.text || '') === w));
    if (i < 0) throw new Error(`${src}: "${phrase}" not heard in the clip`);
    out[key] = +((words[i].start - made.from) / made.speed + made.lead).toFixed(2);
  }
  return out;
}

// With names after the command, only those clips are made (the others are left as they are).
const only = process.argv.slice(2);
const made = {};
for (const clip of CLIPS) {
  if (only.length && !only.includes(clip.out)) continue;
  made[clip.out] = make(clip);
  console.log(`video  ${clip.out}.mp4  ${made[clip.out].total.toFixed(2)} s`);
}
if (only.length) process.exit(0); // the Senior's cue times below need both of his clips made in this run
const fast = wordTimes('senior-fast', made['stage2/senior-fast'], [
  ['registration', 'Registration'], ['room', 'room 12'], ['straight', 'Go straight'], ['left', 'then take'], ['leftWord', 'second left'], ['right', 'and first'],
]);
writeFileSync(join(OUT, 'stage2/senior-fast.gestures.json'), `${JSON.stringify({ ...fast, duration: made['stage2/senior-fast'].total }, null, 2)}\n`);
const clear = wordTimes('senior-clear', made['stage2/senior-clear'], [
  ['registration', 'Registration'], ['straight', 'Go straight'], ['left', 'then take'], ['right', 'and first'],
]);
writeFileSync(join(OUT, 'stage2/senior-clear.gestures.json'), `${JSON.stringify(clear, null, 2)}\n`);
console.log('Senior cue times: fast', fast, 'clear', clear);

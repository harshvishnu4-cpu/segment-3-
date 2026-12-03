// Works out the narrator's mouth shapes for every clip she speaks in a stage,
// and writes them to <stage>/src/mouth-cues.js. Build-time only: the page needs
// the written file, not this tool. Needs ffmpeg.
//
//   node tools/make-mouth-cues.mjs            every stage
//   node tools/make-mouth-cues.mjs stage-4    one stage
//
// Run it again whenever a narrator clip is replaced or added.
//
// Segment 3 times its cues with Rhubarb Lip Sync, which reads the words. This
// tool reads the sound instead (loudness, hiss and how much of the sound is
// low), so the mouth opens and closes in step with the voice but does not know
// the letters. To use Rhubarb cues for a clip, put them in the same shape in
// the written file: a flat list of start time, shape, start time, shape.

import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (file) => import(pathToFileURL(join(root, file)).href);

// The clips the narrator speaks, stage by stage. A clip that is not listed
// here has no cues, and the narrator does not move her mouth for it.
const NARRATOR_CLIPS = {
  'stage-2': async () => {
    const { SCENES, NARRATION, SHARED } = await load('stage-2/src/scenes.js');
    return [NARRATION, SHARED.asked, SHARED.skipped, SHARED.complete, ...SCENES.flatMap((s) => [s.correctFeedback, s.explanation, ...Object.values(s.wrongFeedback)])].map((c) => c.audio);
  },
  'stage-3': async () => [(await load('stage-3/src/calls.js')).NARRATION.audio],
  'stage-4': async () => {
    const { TEACH, QUESTIONS, VOCAB } = await load('stage-4/src/content.js');
    return [TEACH.narration.audio, ...QUESTIONS.map((q) => q.audioSrc), ...VOCAB.map((w) => w.audioSrc)];
  },
  'stage-5': async () => [(await load('stage-5/src/content.js')).NARRATION.audio],
  'stage-6': async () => {
    const { NARRATION, TAGS } = await load('stage-6/src/content.js');
    return [NARRATION.audio, ...Object.values(TAGS).map((t) => t.example.audio)];
  },
  'stage-7': async () => [(await load('stage-7/src/content.js')).END.narration.audio],
};

const RATE = 16000;
const STEP = 160; // one reading every 10 ms
const WIN = 400; // each over 25 ms of sound
const EXT = ['mp3', 'm4a', 'ogg', 'wav'];

function readings(file) {
  const pcm = execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', file, '-ac', '1', '-ar', String(RATE), '-f', 's16le', '-'], { maxBuffer: 256 * 1024 * 1024 });
  const x = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 2));
  // The part of the sound below about 900 Hz, to tell rounded "oh" and "oo" from open "ah" and "ee".
  const low = new Float32Array(x.length);
  const a = Math.exp((-2 * Math.PI * 900) / RATE);
  for (let i = 0, y = 0; i < x.length; i++) low[i] = y = (1 - a) * x[i] + a * y;
  const out = [];
  for (let i = 0; i + WIN <= x.length; i += STEP) {
    let all = 0;
    let lows = 0;
    let crossings = 0;
    for (let k = i; k < i + WIN; k++) {
      all += x[k] * x[k];
      lows += low[k] * low[k];
      if (k > i && x[k] >= 0 !== x[k - 1] >= 0) crossings++;
    }
    out.push({ rms: Math.sqrt(all / WIN), low: all ? lows / all : 0, hiss: crossings / WIN });
  }
  return { frames: out, duration: x.length / RATE };
}

const percentile = (values, p) => {
  const v = [...values].sort((m, n) => m - n);
  return v.length ? v[Math.min(v.length - 1, Math.floor(p * v.length))] : 0;
};

function cuesFor(file) {
  const { frames, duration } = readings(file);
  const loud = percentile(frames.map((f) => f.rms), 0.95) || 1;
  const voiced = frames.filter((f) => f.rms / loud > 0.2 && f.hiss < 0.2);
  const round = percentile(voiced.map((f) => f.low), 0.8); // the fifth of the voice with the most low sound
  let shapes = frames.map((f) => {
    const level = f.rms / loud;
    if (level < 0.05) return 'X';
    if (f.hiss > 0.25) return 'B'; // s, sh, f: teeth together
    if (level < 0.2) return 'A'; // quiet and voiced: m, n, the closing of a word
    if (f.low >= round && f.low > 0.5) return level < 0.5 ? 'F' : 'E'; // oo, oh
    return level < 0.45 ? 'B' : level < 0.8 ? 'C' : 'D';
  });
  // Take out single readings that disagree with both neighbours.
  shapes = shapes.map((s, i) => (i && i < shapes.length - 1 && shapes[i - 1] === shapes[i + 1] ? shapes[i - 1] : s));

  let runs = [];
  for (const s of shapes) {
    const last = runs[runs.length - 1];
    if (last && last.shape === s) last.n++;
    else runs.push({ shape: s, n: 1 });
  }
  // A silence shorter than 0.11 s inside speech is a consonant, not a pause: lips together.
  runs.forEach((r, i) => {
    if (r.shape === 'X' && r.n < 11 && i && i < runs.length - 1) r.shape = 'A';
  });
  // Every shape is held for at least 0.06 s, so the mouth never flickers.
  const merged = [];
  for (const r of runs) {
    const last = merged[merged.length - 1];
    if (last && (last.shape === r.shape || r.n < 6)) last.n += r.n;
    else if (last && last.n < 6 && merged.length > 1) {
      last.shape = r.shape;
      last.n += r.n;
    } else merged.push({ ...r });
  }
  const flat = [];
  let at = 0;
  for (const r of merged) {
    if (flat[flat.length - 1] !== r.shape) flat.push(+((at * STEP) / RATE).toFixed(2), r.shape);
    at += r.n;
  }
  if (flat[flat.length - 1] !== 'X') flat.push(+duration.toFixed(2), 'X');
  return flat;
}

const stages = process.argv[2] ? [process.argv[2]] : Object.keys(NARRATOR_CLIPS);
for (const stage of stages) {
  if (!NARRATOR_CLIPS[stage]) throw new Error(`No narrator clips are listed for ${stage}`);
  const lines = [];
  for (const base of [...new Set(await NARRATOR_CLIPS[stage]())]) {
    const file = EXT.map((e) => join(root, stage, `${base}.${e}`)).find(existsSync);
    if (!file) {
      console.log(`  ${stage}/${base}: no sound file, skipped`);
      continue;
    }
    const cues = cuesFor(file);
    lines.push(`  ${JSON.stringify(base)}: ${JSON.stringify(cues)},`);
  }
  writeFileSync(
    join(root, stage, 'src/mouth-cues.js'),
    `// Written by tools/make-mouth-cues.mjs. Do not edit by hand.\n// The narrator's mouth for each clip she speaks: start time in seconds, then\n// the mouth shape from that moment (X is closed). A clip with no entry here is\n// not hers, and she stays still for it.\nexport const MOUTH = {\n${lines.join('\n')}\n};\n`,
  );
  console.log(`${stage}: ${lines.length} narrator clip(s) -> ${stage}/src/mouth-cues.js`);
}

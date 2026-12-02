// Generates Stage 3's PROTOTYPE voice clips with ElevenLabs, and measures the
// loudness of each clip for the waveform (src/levels.js). The clips are
// synthetic stand-ins, not production voiceover (see ASSETS.md).
//
//   node stage-3/tools/make-audio.mjs [--force]      (run inside segment-7)
//   node stage-3/tools/make-audio.mjs --levels       (only re-measure the clips that are there)
//
// Needs ffmpeg, and ELEVENLABS_API_KEY in a .env file (segment-7/.env, or the
// one already in segment-3). The words come straight from src/calls.js, so a
// change there and a re-run keeps sound and text the same. Every utterance is
// its own recording. The stage itself never contacts a speech service.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CALLS, NARRATION } from '../src/calls.js';

const stage = join(dirname(fileURLToPath(import.meta.url)), '..');
const force = process.argv.includes('--force');
const levelsOnly = process.argv.includes('--levels');

const VOICE = {
  narrator: 'ORVGo3ZHEjX3DEHCzG6S', // Samayra: the narrator used in Segment 3 and Stage 2
  model: '8GP6ihnH7Itwx8V1VRX4', // Saavi: the learner-role voice, heard only in review
  clinic: 'fBJDfBxPazPKo9oZ1P8t', // Anya
  shop: '5rR8D4LXIhQAry0agfx4', // Krishna Prakash
  neighbour: 'unOLncGEZHyisV6yF1a5', // Aakancha
};

// [clip, voice, speed]: openings at a natural pace, clarifications deliberately clear
const jobs = [[NARRATION, 'narrator', 0.95]];
for (const c of CALLS) {
  jobs.push([c.open, c.id, 1.02], [c.reply, c.id, 0.82], [c.close, c.id, 0.95]);
  for (const m of c.models) jobs.push([m, 'model', 0.92]);
}

if (!levelsOnly) {
  const envFile = [join(stage, '../.env'), join(stage, '../../segment-3/.env')].find(existsSync);
  const KEY = envFile && /^ELEVENLABS_API_KEY=(.+)$/m.exec(readFileSync(envFile, 'utf8'))?.[1].trim();
  if (!KEY) throw new Error('ELEVENLABS_API_KEY not found in segment-7/.env or segment-3/.env');
  let made = 0;
  for (const [clip, voice, speed] of jobs) {
    const out = join(stage, `${clip.audio}.mp3`);
    if (existsSync(out) && !force) continue;
    mkdirSync(dirname(out), { recursive: true });
    const text = clip.text.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE[voice]}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.15, speed } }),
    });
    if (!res.ok) throw new Error(`${clip.audio}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
    const raw = `${out}.raw.mp3`;
    writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
    // one loudness for every clip; trim the silence at each end
    const filters = ['silenceremove=start_periods=1:start_threshold=-45dB', 'areverse', 'silenceremove=start_periods=1:start_threshold=-45dB', 'areverse', 'loudnorm=I=-17:TP=-1.5:LRA=11', 'apad=pad_dur=0.15'];
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-af', filters.join(','), '-ac', '1', '-ar', '44100', '-b:a', '112k', out]);
    rmSync(raw);
    made++;
    console.log(`made ${clip.audio}.mp3  (${voice})`);
  }
  console.log(`${made} clip(s) made, ${jobs.length - made} already there.`);
}

// ---------- loudness of each clip, 25 values a second, for the waveform ----------
const HZ = 25;
const RATE = 8000;
const dir = join(stage, 'assets/audio');
const levels = {};
for (const file of existsSync(dir) ? readdirSync(dir).sort() : []) {
  if (!/\.(mp3|m4a|ogg|wav)$/i.test(file)) continue;
  const pcm = execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', join(dir, file), '-ac', '1', '-ar', String(RATE), '-f', 's16le', '-'], { maxBuffer: 64 * 1024 * 1024 });
  const samples = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 2));
  const win = RATE / HZ;
  const rms = [];
  for (let i = 0; i + win <= samples.length; i += win) {
    let sum = 0;
    for (let k = 0; k < win; k++) sum += (samples[i + k] / 32768) ** 2;
    rms.push(Math.sqrt(sum / win));
  }
  const top = Math.max(...rms, 0.001);
  levels[file.replace(/\.[^.]+$/, '')] = rms.map((v) => +Math.sqrt(v / top).toFixed(2)); // square root: quiet speech still shows
}
writeFileSync(
  join(stage, 'src/levels.js'),
  `// Written by tools/make-audio.mjs. Do not edit by hand.\n// Loudness of each bundled clip, ${HZ} values a second (0..1), for the waveform.\nexport const LEVEL_HZ = ${HZ};\nexport const LEVELS = {\n${Object.entries(levels)
    .map(([k, v]) => `  ${JSON.stringify(k)}: [${v.join(',')}],`)
    .join('\n')}\n};\n`,
);
console.log(`loudness measured for ${Object.keys(levels).length} clip(s). Now run: node tools/refresh-assets.mjs stage-3`);

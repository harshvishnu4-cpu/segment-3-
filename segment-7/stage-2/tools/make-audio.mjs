// Generates Stage 2's PROTOTYPE voice clips with ElevenLabs. These are
// synthetic stand-ins, not production voiceover (see ASSETS.md).
//
//   node stage-2/tools/make-audio.mjs [--force]      (run inside segment-7)
//
// Needs ffmpeg, and ELEVENLABS_API_KEY in a .env file (segment-7/.env, or the
// one already in segment-3). The words come straight from src/scenes.js, so a
// change there and a re-run keeps sound and text the same.
// Fast and slow versions are separate recordings, not one clip stretched.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENES, NARRATION, TEACH, SHARED } from '../src/scenes.js';

const stage = join(dirname(fileURLToPath(import.meta.url)), '..');
const envFile = [join(stage, '../.env'), join(stage, '../../segment-3/.env')].find(existsSync);
const KEY = envFile && /^ELEVENLABS_API_KEY=(.+)$/m.exec(readFileSync(envFile, 'utf8'))?.[1].trim();
if (!KEY) throw new Error('ELEVENLABS_API_KEY not found in segment-7/.env or segment-3/.env');
const force = process.argv.includes('--force');

const VOICE = {
  narrator: 'ORVGo3ZHEjX3DEHCzG6S', // Samayra: the narrator used in Segment 3
  learner: '8GP6ihnH7Itwx8V1VRX4', // Saavi: the example phrases on the teaching card
  chemist: '5rR8D4LXIhQAry0agfx4', // Krishna Prakash
  bus: '0fG9G8SOloOw7kMp3Ijj', // Kumar
  bank: '9FTUWXd0yHJL1ZiZ71RK', // Anika
  railway: 'a9paacvZxTlkONiCPzfC', // Dev Shah
};

// [clip, voice, ElevenLabs speed, extra tempo applied locally]
const jobs = [[NARRATION, 'narrator', 0.95, 1]];
for (const t of TEACH) jobs.push([{ ...t, text: t.id === 'detail' ? 'Sorry, how many days?' : t.phrase }, 'learner', 0.95, 1]);
for (const k of ['asked', 'skipped', 'complete']) jobs.push([SHARED[k], 'narrator', 0.95, 1]);
for (const s of SCENES) {
  jobs.push([s.fast, s.id, 1.2, 1.12]); // brisk and natural, not distorted
  jobs.push([s.slow, s.id, 0.8, 1]); // deliberate, with a pause at each full stop
  jobs.push([s.correctFeedback, 'narrator', 0.95, 1]);
  jobs.push([s.explanation, 'narrator', 0.95, 1]);
  for (const w of Object.values(s.wrongFeedback)) jobs.push([w, 'narrator', 0.95, 1]);
}

const seen = new Set();
let made = 0;
for (const [clip, voice, speed, tempo] of jobs) {
  if (seen.has(clip.audio)) continue; // two wrong answers can share one line
  seen.add(clip.audio);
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
  const filters = [`atempo=${tempo}`, 'silenceremove=start_periods=1:start_threshold=-45dB', 'areverse', 'silenceremove=start_periods=1:start_threshold=-45dB', 'areverse', 'loudnorm=I=-17:TP=-1.5:LRA=11', 'apad=pad_dur=0.15'];
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-af', filters.join(','), '-ac', '1', '-ar', '44100', '-b:a', '112k', out]);
  rmSync(raw);
  made++;
  console.log(`made ${clip.audio}.mp3  (${voice})`);
}
console.log(`${made} clip(s) made, ${seen.size - made} already there. Now run: node tools/refresh-assets.mjs stage-2`);

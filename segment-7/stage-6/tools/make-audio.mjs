// Generates Stage 6's PROTOTYPE voice clips with ElevenLabs. They are synthetic
// stand-ins, not production voiceover (see ASSETS.md).
//
//   node stage-6/tools/make-audio.mjs [--force]      (run inside segment-7)
//
// Needs ffmpeg, and ELEVENLABS_API_KEY in a .env file (segment-7/.env, or the
// one already in segment-3). The words come straight from src/content.js. The
// stage itself never contacts a speech service: it plays the files in assets/audio.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NARRATION, TAGS, SANA, CARDS } from '../src/content.js';

const stage = join(dirname(fileURLToPath(import.meta.url)), '..');
const envFile = [join(stage, '../.env'), join(stage, '../../segment-3/.env')].find(existsSync);
const KEY = envFile && /^ELEVENLABS_API_KEY=(.+)$/m.exec(readFileSync(envFile, 'utf8'))?.[1].trim();
if (!KEY) throw new Error('ELEVENLABS_API_KEY not found in segment-7/.env or segment-3/.env');
const force = process.argv.includes('--force');

const VOICE = {
  narrator: 'ORVGo3ZHEjX3DEHCzG6S', // Samayra: the narrator of the earlier stages
  sana: 'fBJDfBxPazPKo9oZ1P8t', // Anya
  model: '8GP6ihnH7Itwx8V1VRX4', // Saavi: the learner-role voice, heard only when a model is asked for
};
const jobs = [[NARRATION, 'narrator', 0.92], ...Object.values(TAGS).map((t) => [t.example, 'narrator', 0.92]), [SANA.voice, 'sana', 0.98], ...CARDS.map((c) => [c.model, 'model', 0.92])];

let made = 0;
for (const [clip, voice, speed] of jobs) {
  const out = join(stage, `${clip.audio}.mp3`);
  if (existsSync(out) && !force) continue;
  mkdirSync(dirname(out), { recursive: true });
  const text = clip.text.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE[voice]}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.2, speed } }),
  });
  if (!res.ok) throw new Error(`${clip.audio}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  const raw = `${out}.raw.mp3`;
  writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  const filters = ['silenceremove=start_periods=1:start_threshold=-45dB', 'areverse', 'silenceremove=start_periods=1:start_threshold=-45dB', 'areverse', 'loudnorm=I=-17:TP=-1.5:LRA=11', 'apad=pad_dur=0.15'];
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-af', filters.join(','), '-ac', '1', '-ar', '44100', '-b:a', '112k', out]);
  rmSync(raw);
  made++;
  console.log(`made ${clip.audio}.mp3  (${voice})`);
}
console.log(`${made} clip(s) made, ${jobs.length - made} already there. Now run: node tools/refresh-assets.mjs stage-6`);

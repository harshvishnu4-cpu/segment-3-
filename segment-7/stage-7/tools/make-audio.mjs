// Generates Stage 7's one PROTOTYPE voice clip (the end-card narration) with
// ElevenLabs. It is a synthetic stand-in, not production voiceover.
//
//   node stage-7/tools/make-audio.mjs [--force]      (run inside segment-7)
//
// Needs ffmpeg, and ELEVENLABS_API_KEY in a .env file (segment-7/.env, or the
// one already in segment-3). The stage itself never contacts a speech service.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { END } from '../src/content.js';

const stage = join(dirname(fileURLToPath(import.meta.url)), '..');
const envFile = [join(stage, '../.env'), join(stage, '../../segment-3/.env')].find(existsSync);
const KEY = envFile && /^ELEVENLABS_API_KEY=(.+)$/m.exec(readFileSync(envFile, 'utf8'))?.[1].trim();
if (!KEY) throw new Error('ELEVENLABS_API_KEY not found in segment-7/.env or segment-3/.env');
const out = join(stage, `${END.narration.audio}.mp3`);
if (existsSync(out) && !process.argv.includes('--force')) {
  console.log('already there');
} else {
  mkdirSync(dirname(out), { recursive: true });
  const res = await fetch('https://api.elevenlabs.io/v1/text-to-speech/ORVGo3ZHEjX3DEHCzG6S?output_format=mp3_44100_128', {
    method: 'POST',
    headers: { 'xi-api-key': KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ text: END.narration.text, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.15, speed: 0.95 } }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  const raw = `${out}.raw.mp3`;
  writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  const filters = ['silenceremove=start_periods=1:start_threshold=-45dB', 'areverse', 'silenceremove=start_periods=1:start_threshold=-45dB', 'areverse', 'loudnorm=I=-17:TP=-1.5:LRA=11', 'apad=pad_dur=0.15'];
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-af', filters.join(','), '-ac', '1', '-ar', '44100', '-b:a', '112k', out]);
  rmSync(raw);
  console.log('made room-12-narration.mp3  (narrator: Samayra)');
}
console.log('Now run: node tools/refresh-assets.mjs stage-7');

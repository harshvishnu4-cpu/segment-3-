// Generates Stage 4's PROTOTYPE voice clips with ElevenLabs. They are synthetic
// stand-ins, not production voiceover (see ASSETS.md).
//
//   node stage-4/tools/make-audio.mjs [--force]      (run inside segment-7)
//
// Needs ffmpeg, and ELEVENLABS_API_KEY in a .env file (segment-7/.env, or the
// one already in segment-3). The words come straight from src/content.js, so a
// change there and a re-run keeps sound and text the same. The stage itself
// never contacts a speech service: it plays the files in assets/audio.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { QUESTIONS, VOCAB, TEACH } from '../src/content.js';

const stage = join(dirname(fileURLToPath(import.meta.url)), '..');
const envFile = [join(stage, '../.env'), join(stage, '../../segment-3/.env')].find(existsSync);
const KEY = envFile && /^ELEVENLABS_API_KEY=(.+)$/m.exec(readFileSync(envFile, 'utf8'))?.[1].trim();
if (!KEY) throw new Error('ELEVENLABS_API_KEY not found in segment-7/.env or segment-3/.env');
const force = process.argv.includes('--force');
const NARRATOR = 'ORVGo3ZHEjX3DEHCzG6S'; // Samayra: the narrator of Segment 3 and Stages 2 and 3; one voice for the whole stage

// [file, exact words, speed]
const jobs = [[TEACH.narration.audio, TEACH.narration.text, 0.95]];
for (const q of QUESTIONS) jobs.push([q.audioSrc, q.sentence, 0.92]); // the sentence, nothing added
for (const w of VOCAB) jobs.push([w.audioSrc, `${w.word[0].toUpperCase()}${w.word.slice(1)}. ... ${w.example}`, 0.9]); // the word, a pause, then its sentence

let made = 0;
for (const [file, words, speed] of jobs) {
  const out = join(stage, `${file}.mp3`);
  if (existsSync(out) && !force) continue;
  mkdirSync(dirname(out), { recursive: true });
  const text = words.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${NARRATOR}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.15, speed } }),
  });
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  const raw = `${out}.raw.mp3`;
  writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  // one loudness for every clip; trim the silence at each end
  const filters = ['silenceremove=start_periods=1:start_threshold=-45dB', 'areverse', 'silenceremove=start_periods=1:start_threshold=-45dB', 'areverse', 'loudnorm=I=-17:TP=-1.5:LRA=11', 'apad=pad_dur=0.15'];
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-af', filters.join(','), '-ac', '1', '-ar', '44100', '-b:a', '112k', out]);
  rmSync(raw);
  made++;
  console.log(`made ${file}.mp3`);
}
console.log(`${made} clip(s) made, ${jobs.length - made} already there. Now run: node tools/refresh-assets.mjs stage-4`);

// Stage 2 (The Senior's Directions): voices from ElevenLabs, the "fast"
// version mixed locally, lip-sync cues for the narrator, and the times at
// which the senior's three gestures should appear.
//
//   RHUBARB=/path/to/rhubarb node scripts/make-stage2-audio.mjs [--force] [--mix] [line ids...]
//
// Line ids (e.g. intro closing) limit the work to those lines (with --force, only
// they are recorded again). The narrator's lines are recorded with ElevenLabs'
// letter timings; without Rhubarb her lip-sync is built from them
// (lib/letter-cues.mjs), and a line without them keeps the cues it has.
//
// Needs ELEVENLABS_API_KEY in .env and ffmpeg. Output: src/assets/audio/stage2.
//
// Since 17 December 2026 the Senior's two lines and Ananya's question are videos
// (scripts/make-scene-videos.mjs, which also writes the times of the Senior's
// words), so this script makes only the narrator's lines now. Their earlier
// voices and the corridor sounds stay in assets-source/audio/stage2.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cuesFromLetters } from './lib/letter-cues.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAW = join(root, 'assets-source/audio/stage2');
const OUT = join(root, 'src/assets/audio/stage2');
mkdirSync(RAW, { recursive: true });
mkdirSync(OUT, { recursive: true });
const KEY = /^ELEVENLABS_API_KEY=(.+)$/m.exec(readFileSync(join(root, '.env'), 'utf8'))?.[1].trim();
if (!KEY) throw new Error('ELEVENLABS_API_KEY is missing from .env');
const force = process.argv.includes('--force');
const mixOnly = process.argv.includes('--mix');
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const picked = (id) => !only.length || only.includes(id);
const rhubarb = process.env.RHUBARB || 'rhubarb';
const haveRhubarb = spawnSync(rhubarb, ['--version']).status === 0;

const VOICES = {
  narrator: { id: 'ORVGo3ZHEjX3DEHCzG6S', name: 'Samayra - Student Doubt Support Agent' }, // same narrator as Stage 1
  senior: { id: 'a9paacvZxTlkONiCPzfC', name: 'Dev Shah - Warm and Professional' },
  ananya: { id: '8GP6ihnH7Itwx8V1VRX4', name: 'Saavi - Young & Clear Teacher' },
};
// Lines from STAGE2-BUILD.md. The source repeats Part A's first sentence; the
// review of 16 December 2026 asked for it to be said once.
export const LINES = {
  intro: { voice: 'narrator', speed: 0.95, text: 'It’s obvious that guessing might not be a wrong approach, but it is always better to reconfirm to be sure. Ananya asks a senior where she needs to go for registration and what time it starts.' },
  'senior-fast': { voice: 'senior', speed: 1.2, timestamps: true, text: "Registration starts at 10 o'clock. It's in Room 12. Go straight, then take the second left and first right." },
  guess: { voice: 'narrator', speed: 0.95, text: 'That didn’t work. Try asking.' },
  ask: { voice: 'narrator', speed: 0.95, text: 'Just like you practised. Asking works.' },
  'ananya-ask': { voice: 'ananya', speed: 0.95, text: 'Sorry, could you say that again?' },
  'senior-clear': { voice: 'senior', speed: 0.85, timestamps: true, text: 'Registration is in Room 12. Go straight, then take the second left and first right.' },
  closing: { voice: 'narrator', speed: 0.95, text: 'Ananya asked again and confirmed the directions in her own words. Now she knows where to go. Can you help her reach the registration room by following the directions?' },
  next: { voice: 'narrator', speed: 0.95, text: 'Now, help Ananya follow the directions to reach Registration, Room 12.' },
};

const ff = (a) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a]);
const probe = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const meanVolume = (f) => Number(/mean_volume: ([-0-9.]+) dB/.exec(spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'volumedetect', '-f', 'null', '-']).stderr.toString())[1]);
const raw = (id) => join(RAW, `${id}.mp3`);
const MP3 = ['-ac', '1', '-ar', '44100', '-b:a', '128k'];

if (!mixOnly) {
  for (const [id, line] of Object.entries(LINES)) {
    if (!picked(id)) continue;
    const haveTiming = !line.timestamps || existsSync(join(RAW, `${id}.timing.json`));
    if (existsSync(raw(id)) && haveTiming && !force) continue;
    const voice = VOICES[line.voice];
    const stamps = line.timestamps || line.voice === 'narrator'; // the narrator's: for lip-sync without Rhubarb
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice.id}${stamps ? '/with-timestamps' : ''}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ text: line.text.replace(/’/g, "'"), model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.15, speed: line.speed } }),
    });
    if (!res.ok) throw new Error(`${id}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
    if (stamps) {
      const data = await res.json();
      writeFileSync(raw(id), Buffer.from(data.audio_base64, 'base64'));
      writeFileSync(join(RAW, `${id}.timing.json`), JSON.stringify(data.alignment));
    } else writeFileSync(raw(id), Buffer.from(await res.arrayBuffer()));
    console.log(`voice ${id} (${voice.name})`);
  }
  if (!existsSync(raw('amb-corridor')) || (force && !only.length)) {
    try {
      const res = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
        method: 'POST',
        headers: { 'xi-api-key': KEY, 'content-type': 'application/json' },
        body: JSON.stringify({ text: 'Busy college corridor between classes, many students chatting loudly, footsteps and echo, steady, no clear words', duration_seconds: 10, prompt_influence: 0.5 }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      writeFileSync(raw('amb-corridor'), Buffer.from(await res.arrayBuffer()));
      console.log('ambient corridor');
    } catch (e) {
      console.log(`ambient corridor unavailable (${e.message}); synthetic noise will be used`);
    }
  }
}

if (!mixOnly && (!existsSync(raw('sfx-bell')) || (force && !only.length))) {
  try {
    const res = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
      method: 'POST',
      headers: { 'xi-api-key': KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ text: 'A single short school bell ringing once in a hallway', duration_seconds: 2, prompt_influence: 0.6 }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    writeFileSync(raw('sfx-bell'), Buffer.from(await res.arrayBuffer()));
    console.log('sfx bell');
  } catch (e) {
    console.log(`bell unavailable (${e.message}); Part A plays without it`);
  }
}

// ---- level each clear clip to the same loudness ----
function level(id, target = -18, lead = 120, tail = 0.2) {
  const tmp = join(RAW, `_${id}.wav`);
  ff(['-i', raw(id), tmp]);
  const gain = (target - meanVolume(tmp)).toFixed(1);
  ff(['-i', tmp, '-af', `volume=${gain}dB,alimiter=limit=0.89,adelay=${lead}:all=1,apad=pad_dur=${tail}`, ...MP3, join(OUT, `${id}.mp3`)]);
  rmSync(tmp, { force: true });
}
const VIDEO_LINES = ['senior-fast', 'senior-clear', 'ananya-ask']; // now in the scene videos
for (const id of Object.keys(LINES)) if (!VIDEO_LINES.includes(id) && picked(id)) level(id);

// (Part A's fast mix and the times of the Senior's words: make-scene-videos.mjs.)

// ---- narrator lip-sync cues, timed against the final files ----
for (const [id, line] of Object.entries(LINES)) {
  if (line.voice !== 'narrator' || !picked(id)) continue;
  const json = join(OUT, `${id}.json`);
  if (!haveRhubarb) {
    const timing = join(RAW, `${id}.timing.json`);
    if (existsSync(timing)) {
      const d = cuesFromLetters(JSON.parse(readFileSync(timing, 'utf8')), 0.12, join(OUT, `${id}.mp3`), id); // 0.12: level()'s lead
      writeFileSync(json, `${JSON.stringify(d, null, 2)}\n`);
      console.log(`  ${id}: ${d.mouthCues.length} cues from letter timings`);
    }
    continue;
  }
  const wav = join(RAW, `_cue-${id}.wav`);
  const dialog = join(RAW, `_cue-${id}.txt`);
  ff(['-i', join(OUT, `${id}.mp3`), '-ac', '1', '-ar', '16000', wav]);
  writeFileSync(dialog, line.text);
  execFileSync(rhubarb, ['-f', 'json', '--extendedShapes', 'GHX', '-d', dialog, '-o', json, wav], { stdio: 'ignore' });
  { const d = JSON.parse(readFileSync(json, 'utf8')); d.metadata.soundFile = `${id}.mp3`; writeFileSync(json, `${JSON.stringify(d, null, 2)}\n`); } // no local paths in published files
  rmSync(wav, { force: true });
  rmSync(dialog, { force: true });
}
console.log(haveRhubarb ? 'narrator cues written' : 'Rhubarb not found: narrator cues from letter timings where there are some');
for (const id of Object.keys(LINES)) if (!VIDEO_LINES.includes(id) && picked(id)) console.log(`  ${id}.mp3  ${probe(join(OUT, `${id}.mp3`)).toFixed(2)} s`);

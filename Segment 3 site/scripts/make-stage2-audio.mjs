// Stage 2 (The Senior's Directions): voices from ElevenLabs, the "fast"
// version mixed locally, lip-sync cues for the narrator, and the times at
// which the senior's three gestures should appear.
//
//   RHUBARB=/path/to/rhubarb node scripts/make-stage2-audio.mjs [--force] [--mix]
//
// Needs ELEVENLABS_API_KEY in .env and ffmpeg. Output: src/assets/audio/stage2.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAW = join(root, 'assets-source/audio/stage2');
const OUT = join(root, 'src/assets/audio/stage2');
mkdirSync(RAW, { recursive: true });
mkdirSync(OUT, { recursive: true });
const KEY = /^ELEVENLABS_API_KEY=(.+)$/m.exec(readFileSync(join(root, '.env'), 'utf8'))?.[1].trim();
if (!KEY) throw new Error('ELEVENLABS_API_KEY is missing from .env');
const force = process.argv.includes('--force');
const mixOnly = process.argv.includes('--mix');
const rhubarb = process.env.RHUBARB || 'rhubarb';
const haveRhubarb = spawnSync(rhubarb, ['--version']).status === 0;

const VOICES = {
  narrator: { id: 'ORVGo3ZHEjX3DEHCzG6S', name: 'Samayra - Student Doubt Support Agent' }, // same narrator as Stage 1
  senior: { id: 'a9paacvZxTlkONiCPzfC', name: 'Dev Shah - Warm and Professional' },
  ananya: { id: '8GP6ihnH7Itwx8V1VRX4', name: 'Saavi - Young & Clear Teacher' },
};
// Exact lines from STAGE2-BUILD.md. In Part A the first sentence is repeated in
// the source and is kept as written.
export const LINES = {
  intro: { voice: 'narrator', speed: 0.95, text: 'Ananya asks a senior where she needs to go for registration and what time it starts.' },
  'senior-fast': { voice: 'senior', speed: 1.2, timestamps: true, text: "Registration starts at 10 o'clock. Registration starts at 10 o'clock. It's in Room 12. Go straight, then take the second left and first right." },
  guess: { voice: 'narrator', speed: 0.95, text: 'That didn’t work. Try asking.' },
  ask: { voice: 'narrator', speed: 0.95, text: 'Just like you practised. Asking works.' },
  'ananya-ask': { voice: 'ananya', speed: 0.95, text: 'Sorry, could you say that again?' },
  'senior-clear': { voice: 'senior', speed: 0.85, timestamps: true, text: 'Registration is in Room 12. Go straight, then take the second left and first right.' },
  closing: { voice: 'narrator', speed: 0.95, text: 'Ananya asked, and now she knows the way.' },
  next: { voice: 'narrator', speed: 0.95, text: 'Now, help Ananya follow the directions to reach Registration, Room 12.' },
};

const ff = (a) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a]);
const probe = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const meanVolume = (f) => Number(/mean_volume: ([-0-9.]+) dB/.exec(spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'volumedetect', '-f', 'null', '-']).stderr.toString())[1]);
const raw = (id) => join(RAW, `${id}.mp3`);
const MP3 = ['-ac', '1', '-ar', '44100', '-b:a', '128k'];

if (!mixOnly) {
  for (const [id, line] of Object.entries(LINES)) {
    const haveTiming = !line.timestamps || existsSync(join(RAW, `${id}.timing.json`));
    if (existsSync(raw(id)) && haveTiming && !force) continue;
    const voice = VOICES[line.voice];
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice.id}${line.timestamps ? '/with-timestamps' : ''}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ text: line.text.replace(/’/g, "'"), model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.15, speed: line.speed } }),
    });
    if (!res.ok) throw new Error(`${id}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
    if (line.timestamps) {
      const data = await res.json();
      writeFileSync(raw(id), Buffer.from(data.audio_base64, 'base64'));
      writeFileSync(join(RAW, `${id}.timing.json`), JSON.stringify(data.alignment));
    } else writeFileSync(raw(id), Buffer.from(await res.arrayBuffer()));
    console.log(`voice ${id} (${voice.name})`);
  }
  if (!existsSync(raw('amb-corridor')) || force) {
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

if (!mixOnly && (!existsSync(raw('sfx-bell')) || force)) {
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
for (const id of Object.keys(LINES)) if (id !== 'senior-fast') level(id);

// ---- Part A: fast speech over QUIET hallway ambience and a bell. The speech
// stays audible: sound effects are kept well below the dialogue. ----
const TEMPO = 1.12;
const LEAD = 0.9; // the bell rings first
const timesOf = (id, scale, lead, phrases) => {
  const a = JSON.parse(readFileSync(join(RAW, `${id}.timing.json`), 'utf8'));
  const text = a.characters.join('');
  const out = {};
  for (const [key, phrase, nth = 0] of phrases) {
    let i = -1;
    for (let k = 0; k <= nth; k += 1) i = text.indexOf(phrase, i + 1);
    if (i < 0) throw new Error(`${id}: "${phrase}" not found in the spoken text`);
    out[key] = +(a.character_start_times_seconds[i] / scale + lead).toFixed(2);
  }
  return out;
};
{
  const tmp = join(RAW, '_fast.wav');
  ff(['-i', raw('senior-fast'), '-af', `atempo=${TEMPO}`, tmp]);
  const gain = (-18 - meanVolume(tmp)).toFixed(1);
  const total = (probe(tmp) + LEAD + 0.5).toFixed(2);
  const amb = existsSync(raw('amb-corridor')) ? ['-stream_loop', '-1', '-i', raw('amb-corridor')] : ['-f', 'lavfi', '-i', 'anoisesrc=color=pink:amplitude=0.4,bandpass=f=1100:w=1600'];
  const bell = existsSync(raw('sfx-bell')) ? ['-i', raw('sfx-bell')] : ['-f', 'lavfi', '-t', '0.1', '-i', 'anullsrc=r=44100:cl=mono'];
  ff([
    '-i', tmp, ...amb, ...bell, '-filter_complex',
    `[0]volume=${gain}dB,adelay=${LEAD * 1000}:all=1[s];` +
      `[1]atrim=0:${total},loudnorm=I=-30:TP=-6,afade=t=in:d=0.3,afade=t=out:st=${(total - 0.3).toFixed(2)}:d=0.3[n];` +
      `[2]loudnorm=I=-27:TP=-6,afade=t=out:st=1.2:d=0.6[b];` +
      `[s][n][b]amix=inputs=3:duration=longest:normalize=0,alimiter=limit=0.9`,
    '-t', total, ...MP3, join(OUT, 'senior-fast.mp3'),
  ]);
  rmSync(tmp, { force: true });
  const t = timesOf('senior-fast', TEMPO, LEAD, [
    ['registration', 'Registration'], ['room', 'Room 12'], ['straight', 'Go straight'], ['left', 'then take'], ['leftWord', 'second left'], ['right', 'and first'],
  ]);
  writeFileSync(join(OUT, 'senior-fast.gestures.json'), `${JSON.stringify({ ...t, duration: +total }, null, 2)}\n`);
  console.log('Part A mixed; cue times', t);
}
// ---- Part B: the clear version; times for its gestures and caption phrases ----
{
  const t = timesOf('senior-clear', 1, 0.12, [['registration', 'Registration'], ['straight', 'Go straight'], ['left', 'then take'], ['right', 'and first']]);
  writeFileSync(join(OUT, 'senior-clear.gestures.json'), `${JSON.stringify(t, null, 2)}\n`);
  console.log('Part B cue times', t);
}

// ---- narrator lip-sync cues, timed against the final files ----
for (const [id, line] of Object.entries(LINES)) {
  if (line.voice !== 'narrator') continue;
  const json = join(OUT, `${id}.json`);
  if (!haveRhubarb) {
    rmSync(json, { force: true });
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
console.log(haveRhubarb ? 'narrator cues written' : 'Rhubarb not found: narrator mouth will follow volume');
for (const id of Object.keys(LINES)) console.log(`  ${id}.mp3  ${probe(join(OUT, `${id}.mp3`)).toFixed(2)} s`);

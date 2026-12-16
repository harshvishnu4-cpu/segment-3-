// Generates the six character lines with ElevenLabs and mixes the "unclear"
// versions (speed, background noise, phone dropouts) locally with ffmpeg.
//
//   node scripts/make-character-audio.mjs            # generate anything missing
//   node scripts/make-character-audio.mjs --force    # regenerate every take
//   node scripts/make-character-audio.mjs --mix      # only redo the local mixes
//
// Needs ELEVENLABS_API_KEY in .env (never committed) and ffmpeg on the PATH.
// Raw takes are kept in assets-source/audio; finished clips go to
// src/assets/audio/<clip-id>.mp3, where the build picks them up by name.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAW = join(root, 'assets-source/audio');
const OUT = join(root, 'src/assets/audio');
mkdirSync(RAW, { recursive: true });
mkdirSync(OUT, { recursive: true });

const env = Object.fromEntries(
  readFileSync(join(root, '.env'), 'utf8')
    .split('\n')
    .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
);
const KEY = env.ELEVENLABS_API_KEY;
if (!KEY) throw new Error('ELEVENLABS_API_KEY is missing from .env');

const force = process.argv.includes('--force');
const mixOnly = process.argv.includes('--mix');
const API = 'https://api.elevenlabs.io/v1';
const MODEL = 'eleven_multilingual_v2';

// Voices from the account's library (Indian English).
// The market's shopkeeper is a woman: her voice was a man's until the review of
// 16 December 2026 ("check the character's voice-over"). The bus and market
// learners got their own voices then for "Sorry, could you say that again?"
// (the phone learner's line, phone-ask-again, was already recorded).
const VOICES = {
  conductor: { id: '0fG9G8SOloOw7kMp3Ijj', name: 'Kumar - Regular Indian voice' },
  shopkeeper: { id: 'ch9J8IB6HKlEHQaWQFdk', name: 'Surabhi - Warm Indian Female' },
  friend: { id: '9FTUWXd0yHJL1ZiZ71RK', name: 'Anika - Engaging Teacher' },
  busLearner: { id: 'FwuKjlVpi0N3exead7ji', name: 'Raj - Indian English (young man)' },
  marketLearner: { id: 'fBJDfBxPazPKo9oZ1P8t', name: 'Anya - Storyteller & Educator (young woman)' },
};
const PHRASE = 'Sorry, could you say that again?';

// The phone address must be identical in both versions (see STORYBOARD.md).
const ADDRESS = '12 Lake View Road, near the post office.';
const TAKES = [
  { file: 'bus-clear', voice: 'conductor', speed: 0.92, text: 'Next stop, Gandhi Chowk. Get down from the back door.' },
  { file: 'bus-fast', voice: 'conductor', speed: 1.2, text: 'Next stop Gandhi Chowk, get down from the back door!' },
  { file: 'market-clear', voice: 'shopkeeper', speed: 0.92, text: 'Go past the temple, turn right, third shop.' },
  { file: 'market-fast', voice: 'shopkeeper', speed: 1.2, text: 'Go past the temple, turn right, third shop.' },
  { file: 'phone-clear', voice: 'friend', speed: 0.92, text: ADDRESS },
  { file: 'phone-natural', voice: 'friend', speed: 1.05, text: ADDRESS },
  { file: 'bus-ask-again', voice: 'busLearner', speed: 0.95, text: PHRASE },
  { file: 'market-ask-again', voice: 'marketLearner', speed: 0.95, text: PHRASE },
];
const AMBIENCE = [
  { file: 'amb-bus', seconds: 8, text: 'Inside a moving city bus, loud diesel engine rumble and rattling, steady, no speech' },
  { file: 'amb-market', seconds: 8, text: 'Busy outdoor street market, loud crowd chatter and vendors calling, steady, no clear words' },
];

async function post(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'xi-api-key': KEY, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path} -> HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return Buffer.from(await res.arrayBuffer());
}

const ff = (args) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]);
const duration = (file) =>
  Number(
    execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString(),
  );
const raw = (name) => join(RAW, `${name}.mp3`);
const out = (name) => join(OUT, `${name}.mp3`);
const MP3 = ['-ac', '1', '-ar', '44100', '-b:a', '128k'];

if (!mixOnly) {
  for (const take of TAKES) {
    if (existsSync(raw(take.file)) && !force) continue;
    const voice = VOICES[take.voice];
    const audio = await post(`/text-to-speech/${voice.id}?output_format=mp3_44100_128`, {
      text: take.text,
      model_id: MODEL,
      voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.2, speed: take.speed },
    });
    writeFileSync(raw(take.file), audio);
    console.log(`voice   ${take.file}  (${voice.name}, ${take.text.length} chars)`);
  }
  for (const amb of AMBIENCE) {
    if (existsSync(raw(amb.file)) && !force) continue;
    try {
      const audio = await post('/sound-generation?output_format=mp3_44100_128', {
        text: amb.text,
        duration_seconds: amb.seconds,
        prompt_influence: 0.5,
      });
      writeFileSync(raw(amb.file), audio);
      console.log(`ambient ${amb.file}`);
    } catch (err) {
      console.log(`ambient ${amb.file} unavailable (${err.message.slice(0, 120)}) -> synthetic noise will be used`);
    }
  }
}

// ---- local mixes ----
const clean = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,asetpts=N/SR/TB';
const pad = 'adelay=150:all=1,apad=pad_dur=0.2';

// Clear replies: trimmed, levelled to the same loudness, short pads.
// (loudnorm is unreliable on clips this short, so measure and apply plain gain.)
function meanVolume(file) {
  const log = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'volumedetect', '-f', 'null', '-']).stderr.toString();
  return Number(/mean_volume: ([-0-9.]+) dB/.exec(log)[1]);
}
function levelled(input, filters, target) {
  const tmp = join(RAW, `_level-${Math.random().toString(36).slice(2)}.wav`);
  ff(['-i', input, '-af', filters, tmp]);
  const gain = (target - meanVolume(tmp)).toFixed(1);
  return { tmp, gain };
}
for (const id of ['bus-clear', 'market-clear', 'phone-clear', 'bus-ask-again', 'market-ask-again']) {
  const { tmp, gain } = levelled(raw(id), clean, -18);
  ff(['-i', tmp, '-af', `volume=${gain}dB,alimiter=limit=0.89,${pad}`, ...MP3, out(id)]);
  rmSync(tmp, { force: true });
}

// Bus and market: fast speech buried in loud ambience.
function noisy(id, take, ambFile, synth) {
  const tmp = join(RAW, `_${id}-speech.wav`);
  { const l = levelled(raw(take), `${clean},atempo=1.18`, -21); ff(['-i', l.tmp, '-af', `volume=${l.gain}dB`, tmp]); rmSync(l.tmp, { force: true }); }
  const total = (duration(tmp) + 1.1).toFixed(2);
  const haveAmb = existsSync(raw(ambFile));
  const ambInput = haveAmb ? ['-stream_loop', '-1', '-i', raw(ambFile)] : ['-f', 'lavfi', '-i', synth];
  ff([
    '-i', tmp,
    ...ambInput,
    '-filter_complex',
    `[0]adelay=500:all=1,lowpass=f=3800,volume=0.9[s];` +
      `[1]atrim=0:${total},loudnorm=I=-17:TP=-2,afade=t=in:d=0.25,afade=t=out:st=${(total - 0.3).toFixed(2)}:d=0.3[n];` +
      `[s][n]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.9`,
    '-t', total, ...MP3, out(`${id}-unclear`),
  ]);
  return haveAmb ? 'ElevenLabs ambience' : 'synthetic noise';
}
const busNoise = noisy('bus', 'bus-fast', 'amb-bus', 'anoisesrc=color=brown:amplitude=0.9,lowpass=f=320,tremolo=f=11:d=0.35');
const marketNoise = noisy('market', 'market-fast', 'amb-market', 'anoisesrc=color=pink:amplitude=0.7,bandpass=f=1100:w=1600,tremolo=f=3.1:d=0.6');

// Phone: telephone band, two dropouts that swallow parts of the address, crackle.
{
  const tmp = join(RAW, '_phone-speech.wav');
  { const l = levelled(raw('phone-natural'), clean, -19); ff(['-i', l.tmp, '-af', `volume=${l.gain}dB`, tmp]); rmSync(l.tmp, { force: true }); }
  const d = duration(tmp);
  const t = (f) => (d * f).toFixed(2);
  const gaps = [[0.2, 0.38], [0.6, 0.8]]; // around "Lake View" and "post office"
  const mute = gaps.map(([a, b]) => `volume=0.03:enable='between(t,${t(a)},${t(b)})'`).join(',');
  const crackle = gaps.map(([a, b]) => `between(t,${(+t(a) + 0.15).toFixed(2)},${(+t(b) + 0.15).toFixed(2)})`).join('+');
  const total = (d + 0.5).toFixed(2);
  ff([
    '-i', tmp,
    '-f', 'lavfi', '-i', 'anoisesrc=color=white:amplitude=0.5',
    '-filter_complex',
    `[0]highpass=f=350,lowpass=f=3000,${mute},adelay=150:all=1[s];` +
      `[1]atrim=0:${total},highpass=f=1500,tremolo=f=18:d=0.9,volume='0.035+0.3*(${crackle})':eval=frame[n];` +
      `[s][n]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.9`,
    '-t', total, ...MP3, out('phone-unclear'),
  ]);
}

for (const id of ['bus', 'market', 'phone']) rmSync(join(RAW, `_${id}-speech.wav`), { force: true });
console.log(`mixed   bus-unclear (${busNoise}), market-unclear (${marketNoise}), phone-unclear (dropouts + crackle)`);
for (const id of ['bus-unclear', 'bus-clear', 'market-unclear', 'market-clear', 'phone-unclear', 'phone-clear', 'bus-ask-again', 'market-ask-again']) {
  console.log(`  ${id}.mp3  ${duration(out(id)).toFixed(2)} s`);
}

// Lip-sync cues for the talking faces, timed against the finished files
// (RHUBARB=/path/to/rhubarb). The learners on the bus and at the market have no
// talking face, so their lines need none.
const rhubarb = process.env.RHUBARB || 'rhubarb';
if (spawnSync(rhubarb, ['--version']).status === 0) {
  const SAID = {
    'bus-clear': TAKES.find((t) => t.file === 'bus-clear').text,
    'bus-unclear': TAKES.find((t) => t.file === 'bus-fast').text,
    'market-clear': TAKES.find((t) => t.file === 'market-clear').text,
    'market-unclear': TAKES.find((t) => t.file === 'market-fast').text,
    'phone-clear': ADDRESS,
    'phone-unclear': ADDRESS,
  };
  for (const [id, text] of Object.entries(SAID)) {
    const wav = join(RAW, `_cue-${id}.wav`);
    const dialog = join(RAW, `_cue-${id}.txt`);
    const json = join(OUT, `${id}.json`);
    ff(['-i', out(id), '-ac', '1', '-ar', '16000', wav]);
    writeFileSync(dialog, text);
    execFileSync(rhubarb, ['-q', '-f', 'json', '--extendedShapes', 'GHX', '-d', dialog, '-o', json, wav], { stdio: 'ignore' });
    const d = JSON.parse(readFileSync(json, 'utf8'));
    d.metadata = { soundFile: `${id}.mp3`, duration: d.metadata.duration }; // no local paths in published files
    writeFileSync(json, `${JSON.stringify(d, null, 2)}\n`);
    rmSync(wav, { force: true });
    rmSync(dialog, { force: true });
  }
  console.log('cues    rebuilt with Rhubarb');
} else console.log('cues    kept as they were (Rhubarb not found)');

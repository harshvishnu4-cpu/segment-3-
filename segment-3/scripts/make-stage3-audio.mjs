// Stage 3 (Help Ananya Find Room 12): every voice clip, from ElevenLabs.
// These are AI voices standing in for approved voiceover.
//   node scripts/make-stage3-audio.mjs [--force] [line ids...]
// Line ids (e.g. intro done-narrator) limit the work to those lines; with
// --force, only they are recorded again.
// Needs ELEVENLABS_API_KEY in .env and ffmpeg. Output: src/assets/audio/stage3 (64 kbps mono).
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAW = join(root, 'assets-source/audio/stage3');
const OUT = join(root, 'src/assets/audio/stage3');
mkdirSync(RAW, { recursive: true });
mkdirSync(OUT, { recursive: true });
const KEY = /^ELEVENLABS_API_KEY=(.+)$/m.exec(readFileSync(join(root, '.env'), 'utf8'))?.[1].trim();
if (!KEY) throw new Error('ELEVENLABS_API_KEY is missing from .env');
const VOICES = {
  narrator: 'ORVGo3ZHEjX3DEHCzG6S', // Samayra, the narrator in every stage
  senior: 'a9paacvZxTlkONiCPzfC', // Dev Shah, the senior in Stage 2
  ananya: '8GP6ihnH7Itwx8V1VRX4', // Saavi, Ananya in Stage 2
};
// [voice, text] — the words are exactly the ones in the build brief (intro and
// done-narrator: script of 21 December 2026)
export const LINES = {
  intro: ['narrator', 'Once again, listen carefully to the senior’s directions and follow them to help Ananya reach Room 12.'],
  directions: ['senior', 'Go straight. Take the second left. Then take the first right. Look for Room 12.'],
  // after the directions, how to move her (review, 16 December 2026; the camera
  // stopped turning and the buttons became arrows on 18 December 2026)
  controls: ['narrator', 'Now guide Ananya. Press and hold an arrow to walk her that way. On a keyboard, use the arrow keys.'],
  'ok-start': ['narrator', 'That’s right! Go straight.'],
  'ok-j1': ['narrator', 'Good! Keep going straight.'],
  'ok-j2': ['narrator', 'That’s right! Keep going straight.'],
  'ok-j3': ['narrator', 'Well done! Take the second left.'],
  'ok-j4': ['narrator', 'Good! Keep going straight.'],
  'ok-j5': ['narrator', 'Great! Take the first right.'],
  'ok-rooms': ['narrator', 'Excellent! You found Room 12.'],
  'no-start-left': ['narrator', 'Not left. Go straight first.'],
  'no-start-right': ['narrator', 'Not right. Go straight first.'],
  'no-j1': ['narrator', 'This is the first left. Take the second left.'],
  'no-j2': ['narrator', 'This is a right turning. Look for the second left.'],
  'no-j3': ['narrator', 'This is the second left. Turn left here.'],
  'no-j4': ['narrator', 'Not left. Look for the first right.'],
  'no-j5': ['narrator', 'This is the first right. Turn right here.'],
  'no-room-2': ['narrator', 'That’s Room 2. Look for Room 12.'],
  'no-room-14': ['narrator', 'That’s Room 14. Look for Room 12.'],
  'done-ananya': ['ananya', 'Here it is! Room 12.'],
  'done-narrator': ['narrator', 'Well done! You listened carefully, understood the instructions and followed the directions in the correct order.'],
};
const meanVolume = (f) => Number(/mean_volume: ([-0-9.]+) dB/.exec(spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'volumedetect', '-f', 'null', '-']).stderr.toString())[1]);
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
for (const [id, [voice, text]] of Object.entries(LINES)) {
  if (only.length && !only.includes(id)) continue;
  const raw = join(RAW, `${id}.mp3`);
  if (!existsSync(raw) || process.argv.includes('--force')) {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICES[voice]}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ text: text.replace(/’/g, "'"), model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.15, speed: voice === 'senior' ? 0.9 : 0.97 } }),
    });
    if (!res.ok) throw new Error(`${id}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
    writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  }
  const tmp = join(RAW, `_${id}.wav`);
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, tmp]);
  const gain = (-18 - meanVolume(tmp)).toFixed(1);
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', tmp, '-af', `volume=${gain}dB,alimiter=limit=0.89,adelay=80:all=1,apad=pad_dur=0.12`, '-ac', '1', '-ar', '44100', '-b:a', '64k', join(OUT, `${id}.mp3`)]);
  rmSync(tmp, { force: true });
}
writeFileSync(join(OUT, 'clips.json'), `${JSON.stringify(Object.keys(LINES).map((id) => `${id}.mp3`).sort(), null, 2)}\n`);
console.log(`${Object.keys(LINES).length} clips written to src/assets/audio/stage3`);

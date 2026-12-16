// Generates the narrator's lines with ElevenLabs and builds matching lip-sync
// cue files with Rhubarb. Output: src/assets/audio/<clip-id>.mp3 + .json,
// which the build picks up by name (and which override the bundled synthetic
// stand-ins in public/audio).
//
//   RHUBARB=/path/to/rhubarb node scripts/make-narrator-audio.mjs [--force] [clip ids...]
//
// Needs ELEVENLABS_API_KEY in .env and ffmpeg. Without Rhubarb the audio is
// still produced and the narrator falls back to volume-driven mouth movement.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLIPS, INTRO_PARTS } from '../src/data/content.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAW = join(root, 'assets-source/audio');
const OUT = join(root, 'src/assets/audio');
mkdirSync(RAW, { recursive: true });
mkdirSync(OUT, { recursive: true });

const KEY = /^ELEVENLABS_API_KEY=(.+)$/m.exec(readFileSync(join(root, '.env'), 'utf8'))?.[1].trim();
if (!KEY) throw new Error('ELEVENLABS_API_KEY is missing from .env');

const VOICE = { id: 'ORVGo3ZHEjX3DEHCzG6S', name: 'Samayra - Student Doubt Support Agent' };
const MODEL = 'eleven_multilingual_v2';
const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.filter((a) => !a.startsWith('--'));
const ids = Object.keys(CLIPS).filter((id) => CLIPS[id].speaker === 'Narrator' && (!only.length || only.includes(id)));
const rhubarb = process.env.RHUBARB || 'rhubarb';
const haveRhubarb = spawnSync(rhubarb, ['--version']).status === 0;

// Rhubarb's mouth shapes, chosen from the letter being spoken.
const SHAPE = { a: 'D', e: 'C', i: 'B', o: 'E', u: 'F', w: 'F', q: 'F', m: 'A', b: 'A', p: 'A', f: 'G', v: 'G', l: 'H' };
function cuesFromLetters(a, offset, mp3, id) {
  const duration = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3]).toString());
  const cues = [];
  const push = (start, end, value) => {
    const last = cues[cues.length - 1];
    if (end - start < 0.001) return;
    if (last && last.value === value) last.end = end;
    else if (last && last.value !== 'X' && value !== 'X' && last.end - last.start < 0.07) last.end = end; // let each shape show for a moment before changing
    else cues.push({ start, end, value });
  };
  let t = 0;
  a.characters.forEach((ch, k) => {
    if (!/[a-z]/i.test(ch)) return;
    const start = a.character_start_times_seconds[k] + offset;
    const end = a.character_end_times_seconds[k] + offset;
    if (start - t >= 0.15 || !cues.length) push(t, start, 'X'); // a real pause, or before the first word: mouth closed
    else if (cues.length) cues[cues.length - 1].end = start;
    push(Math.max(t, start), end, SHAPE[ch.toLowerCase()] || 'B');
    t = end;
  });
  push(t, duration, 'X');
  const round = (n) => Math.round(n * 100) / 100;
  return {
    metadata: { soundFile: `${id}.mp3`, duration: round(duration), generator: 'letter timings from ElevenLabs (Rhubarb not installed)' },
    mouthCues: cues.map((c) => ({ start: round(c.start), end: round(c.end), value: c.value })),
  };
}

const ff = (a) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a]);
const meanVolume = (file) =>
  Number(/mean_volume: ([-0-9.]+) dB/.exec(spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'volumedetect', '-f', 'null', '-']).stderr.toString())[1]);

// The opening is ONE spoken passage shown in four parts (INTRO_PARTS). Record
// it as a single take and cut it in the pauses, so voice, pace and level do not
// change from part to part. Inside the first part a short silence is added
// after each sentence (review, 16 December 2026: "add a short pause"); the
// pauses between the parts are the page's (INTRO_GAPS_MS).
const JOINT = INTRO_PARTS;
const SENTENCE_PAUSE_S = 0.45;
const fixedGain = {};
if (ids.some((id) => JOINT.includes(id))) {
  const full = join(RAW, 'narrator-intro4-full.mp3');
  const timing = join(RAW, 'narrator-intro4-full.json');
  const plain = (t) => t.replace(/[“”]/g, '"');
  const parts = JOINT.map((id) => plain(CLIPS[id].text));
  const text = parts.join(' ');
  if (!existsSync(full) || !existsSync(timing) || force) {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE.id}/with-timestamps?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': KEY, 'content-type': 'application/json' },
      body: JSON.stringify({
        text,
        model_id: MODEL,
        voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.15, speed: 0.95 },
      }),
    });
    if (!res.ok) throw new Error(`intro: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
    const data = await res.json();
    writeFileSync(full, Buffer.from(data.audio_base64, 'base64'));
    writeFileSync(timing, JSON.stringify(data.alignment));
  }
  const a = JSON.parse(readFileSync(timing, 'utf8'));
  const spoken = (k) => /[a-z0-9]/i.test(a.characters[k] || '');
  // The time halfway through the pause that follows the letter before `at`.
  function cutBefore(at) {
    let i = at - 1;
    while (i > 0 && !spoken(i)) i -= 1;
    let j = at;
    while (j < a.characters.length && !spoken(j)) j += 1;
    return (a.character_end_times_seconds[i] + a.character_start_times_seconds[j]) / 2;
  }
  // where each part starts in the take
  const starts = [];
  parts.reduce((at, p) => (starts.push(at), at + p.length + 1), 0);
  const cuts = [0, ...starts.slice(1).map(cutBefore), Infinity];
  const wavFull = join(RAW, '_intro-full.wav');
  ff(['-i', full, wavFull]);
  const gain = (-18 - meanVolume(wavFull)).toFixed(1);
  JOINT.forEach((id, k) => {
    const from = cuts[k];
    const to = cuts[k + 1];
    const piece = (a0, b0, file) => ff(['-i', wavFull, '-ss', a0.toFixed(3), ...(Number.isFinite(b0) ? ['-to', b0.toFixed(3)] : []), file]);
    const dest = join(RAW, `narrator-${id}.wav`);
    if (k === 0) {
      // sentence by sentence, with a short silence between them
      const local = [];
      const re = /[^.!?]+[.!?]+/g;
      let m;
      while ((m = re.exec(parts[0]))) local.push(m.index + m[0].length - m[0].trimStart().length);
      const inner = local.slice(1).map((at) => cutBefore(at));
      const bounds = [from, ...inner, to];
      const files = bounds.slice(0, -1).map((b, n) => {
        const f = join(RAW, `_intro-s${n}.wav`);
        piece(b, bounds[n + 1], f);
        return f;
      });
      const silence = join(RAW, '_intro-gap.wav');
      ff(['-f', 'lavfi', '-i', `anullsrc=r=44100:cl=mono`, '-t', String(SENTENCE_PAUSE_S), silence]);
      const list = join(RAW, '_intro-list.txt');
      writeFileSync(list, files.flatMap((f, n) => (n ? [silence, f] : [f])).map((f) => `file '${f}'`).join('\n'));
      ff(['-f', 'concat', '-safe', '0', '-i', list, '-ac', '1', '-ar', '44100', dest]);
      [...files, silence, list].forEach((f) => rmSync(f, { force: true }));
    } else piece(from, to, dest);
    ff(['-i', dest, join(RAW, `narrator-${id}.mp3`)]);
    rmSync(dest, { force: true });
    fixedGain[id] = gain; // one gain for every part
  });
  rmSync(wavFull, { force: true });
  console.log(`intro: single take, ${JOINT.length} parts, cut at ${cuts.slice(1, -1).map((c) => c.toFixed(2)).join(', ')}s, gain ${gain} dB`);
}

for (const id of ids) {
  const text = CLIPS[id].text;
  const raw = join(RAW, `narrator-${id}.mp3`);
  if (!JOINT.includes(id) && (!existsSync(raw) || force)) {
    // "with-timestamps" also returns when each letter is spoken; that is the
    // fallback for lip-sync when Rhubarb is not installed.
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE.id}/with-timestamps?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': KEY, 'content-type': 'application/json' },
      body: JSON.stringify({
        text: text.replace(/[“”]/g, '"'),
        model_id: MODEL,
        voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.15, speed: 0.95 },
      }),
    });
    if (!res.ok) throw new Error(`${id}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
    const data = await res.json();
    writeFileSync(raw, Buffer.from(data.audio_base64, 'base64'));
    writeFileSync(join(RAW, `narrator-${id}.timing.json`), JSON.stringify(data.alignment));
  }
  // Level every clip to the same loudness and add short pads.
  const tmp = join(RAW, `_narrator-${id}.wav`);
  ff(['-i', raw, tmp]);
  const gain = fixedGain[id] ?? (-18 - meanVolume(tmp)).toFixed(1);
  // Short pads; the pauses between the opening's parts are the page's.
  const lead = 120;
  const tail = 0.2;
  const mp3 = join(OUT, `${id}.mp3`);
  ff(['-i', tmp, '-af', `volume=${gain}dB,alimiter=limit=0.89,adelay=${lead}:all=1,apad=pad_dur=${tail}`, '-ac', '1', '-ar', '44100', '-b:a', '128k', mp3]);
  rmSync(tmp, { force: true });

  let cues = 'no Rhubarb: volume-driven mouth';
  if (haveRhubarb) {
    // Cues are timed against the FINAL mp3 so they stay in sync with playback.
    const wav = join(RAW, `_cue-${id}.wav`);
    const dialog = join(RAW, `_cue-${id}.txt`);
    const json = join(OUT, `${id}.json`);
    ff(['-i', mp3, '-ac', '1', '-ar', '16000', wav]);
    writeFileSync(dialog, text.replace(/[“”]/g, ''));
    execFileSync(rhubarb, ['-f', 'json', '--extendedShapes', 'GHX', '-d', dialog, '-o', json, wav], { stdio: ['ignore', 'ignore', 'ignore'] });
    const data = JSON.parse(readFileSync(json, 'utf8'));
    data.metadata.soundFile = `${id}.mp3`;
    data.metadata.generator = 'Rhubarb Lip Sync 1.14.0; pocketSphinx + supplied dialogue';
    writeFileSync(json, `${JSON.stringify(data, null, 2)}\n`);
    rmSync(wav, { force: true });
    rmSync(dialog, { force: true });
    cues = `${data.mouthCues.length} cues, ${data.metadata.duration}s`;
  }
  const timing = join(RAW, `narrator-${id}.timing.json`);
  if (!haveRhubarb && existsSync(timing)) {
    // No Rhubarb: build the mouth cues from the letter timings instead. Less
    // exact than Rhubarb's sound analysis, but in step with the words.
    const data = cuesFromLetters(JSON.parse(readFileSync(timing, 'utf8')), lead / 1000, mp3, id);
    writeFileSync(join(OUT, `${id}.json`), `${JSON.stringify(data, null, 2)}\n`);
    cues = `${data.mouthCues.length} cues from letter timings, ${data.metadata.duration}s`;
  }
  console.log(`${id}: ${VOICE.name} (${text.length} chars) -> ${cues}`);
}

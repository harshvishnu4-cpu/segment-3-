// Lip-sync cues for the drawn narrator (narrator.js) from a clip's word times,
// for clips that were not made by ElevenLabs text-to-speech here and so have no
// letter timings: the four lines cut from the narrator's video
// (scripts/make-narrator-video.mjs). Each word's letters share the time the
// word is heard; lib/letter-cues.mjs picks the mouth shapes.
//   node scripts/make-cues-from-word-times.mjs [id ...]
// Reads assets-source/audio/word-times/<id>.json (scripts/make-word-times.mjs),
// writes src/assets/audio/<id>.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cuesFromLetters } from './lib/letter-cues.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['bus-context', 'market-context', 'phone-context', 'wrap'];
for (const id of ids) {
  const words = JSON.parse(readFileSync(join(root, 'assets-source/audio/word-times', `${id}.json`), 'utf8'));
  const list = Array.isArray(words) ? words : words.words;
  const a = { characters: [], character_start_times_seconds: [], character_end_times_seconds: [] };
  for (const w of list) {
    const letters = [...w.text];
    const step = (w.end - w.start) / letters.length;
    letters.forEach((ch, k) => {
      a.characters.push(ch);
      a.character_start_times_seconds.push(w.start + k * step);
      a.character_end_times_seconds.push(w.start + (k + 1) * step);
    });
    a.characters.push(' ');
    a.character_start_times_seconds.push(w.end);
    a.character_end_times_seconds.push(w.end);
  }
  const mp3 = join(root, 'src/assets/audio', `${id}.mp3`);
  const data = cuesFromLetters(a, 0, mp3, id);
  data.metadata.generator = 'word times from ElevenLabs speech-to-text, letters spread over each word';
  writeFileSync(join(root, 'src/assets/audio', `${id}.json`), `${JSON.stringify(data, null, 2)}\n`);
  console.log(`${id}: ${data.mouthCues.length} cues, ${data.metadata.duration}s`);
}

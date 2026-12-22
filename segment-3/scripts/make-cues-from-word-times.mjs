// Lip-sync cues (the drawn narrator's and the filmed narrator's mouths) from a
// clip's word times, for clips that have no ElevenLabs letter timings: Stage 3's
// opening line, the one Stage 3 line she says on screen. Each word's letters
// share the time the word is heard; lib/letter-cues.mjs picks the mouth shapes.
//   node scripts/make-cues-from-word-times.mjs [id ...]      (default: stage3/intro)
// Reads assets-source/audio/word-times/<id>.json (scripts/make-word-times.mjs; a
// "/" in the id is "--" in that file's name), writes src/assets/audio/<id>.json
// beside the clip.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cuesFromLetters } from './lib/letter-cues.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['stage3/intro'];
for (const id of ids) {
  const words = JSON.parse(readFileSync(join(root, 'assets-source/audio/word-times', `${id.replace('/', '--')}.json`), 'utf8'));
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
  const data = cuesFromLetters(a, 0, mp3, id.split('/').pop());
  data.metadata.generator = 'word times from ElevenLabs speech-to-text, letters spread over each word';
  writeFileSync(join(root, 'src/assets/audio', `${id}.json`), `${JSON.stringify(data, null, 2)}\n`);
  console.log(`${id}: ${data.mouthCues.length} cues, ${data.metadata.duration}s`);
}

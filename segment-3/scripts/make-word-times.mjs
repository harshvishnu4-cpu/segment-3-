// When each word of the narrator's on-screen lines is said, so the words can
// appear in step with her voice (review, 16 December 2026: "the words should
// appear in sync with the voice-over"). Each finished clip is sent to
// ElevenLabs speech-to-text once (the answer is kept in assets-source/audio/
// word-times/), and its words are matched to the script's words.
//
//   node scripts/make-word-times.mjs [--force]
//
// Needs ELEVENLABS_API_KEY in .env. Output: src/data/word-times.js. Run it again
// after any of these clips is recorded again.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLIPS, INTRO_PARTS } from '../src/data/content.js';
import { LINES as S2 } from '../src/stage2/content.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(root, 'assets-source/audio/word-times');
mkdirSync(CACHE, { recursive: true });
const KEY = /^ELEVENLABS_API_KEY=(.+)$/m.exec(readFileSync(join(root, '.env'), 'utf8'))?.[1].trim();
const force = process.argv.includes('--force');

// Stage 3's narrator lines, read from scripts/make-stage3-audio.mjs (the same
// words as LINES in src/stage3/game.js) without running that script.
const S3 = Object.fromEntries(
  [...readFileSync(join(root, 'scripts/make-stage3-audio.mjs'), 'utf8').matchAll(/^\s*'?([\w-]+)'?:\s*\['narrator',\s*'((?:[^'\\]|\\.)*)'\]/gm)].map((m) => [m[1], m[2]]),
);
// key -> [finished clip, the words shown on screen]: the opening, the
// situations' introductions, the feedback and the wrap-up (Segment 5's look
// marks each word as she says it).
const ENTRIES = {
  ...Object.fromEntries(
    [...INTRO_PARTS, 'bus-context', 'market-context', 'phone-context', ...Object.keys(CLIPS).filter((id) => id.startsWith('feedback-')), 'wrap'].map((id) => [id, [`src/assets/audio/${id}.mp3`, CLIPS[id].text]]),
  ),
  ...Object.fromEntries(['intro', 'closing', 'guess', 'ask'].map((id) => [`stage2/${id}`, [`src/assets/audio/stage2/${id}.mp3`, S2[id].text]])),
  ...Object.fromEntries(Object.entries(S3).map(([id, text]) => [`stage3/${id}`, [`src/assets/audio/stage3/${id}.mp3`, text]])),
};

async function transcribe(key, mp3) {
  const cache = join(CACHE, `${key.replace(/\//g, '--')}.json`);
  if (existsSync(cache) && !force) return JSON.parse(readFileSync(cache, 'utf8'));
  if (!KEY) throw new Error('ELEVENLABS_API_KEY is missing from .env');
  const form = new FormData();
  form.append('file', new Blob([readFileSync(join(root, mp3))], { type: 'audio/mpeg' }), 'clip.mp3');
  form.append('model_id', 'scribe_v1');
  form.append('language_code', 'en');
  form.append('timestamps_granularity', 'word');
  const res = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': KEY }, body: form });
  if (!res.ok) throw new Error(`${key}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  const words = (await res.json()).words.filter((w) => w.type === 'word').map((w) => ({ text: w.text, start: w.start, end: w.end }));
  writeFileSync(cache, `${JSON.stringify(words, null, 1)}\n`);
  return words;
}

const norm = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
// Match the script's words to the heard words (edit distance), then give every
// script word the start time of its match; unmatched words are spread evenly
// between their neighbours.
function align(script, heard) {
  const a = script.map(norm);
  const b = heard.map((w) => norm(w.text));
  const n = a.length;
  const m = b.length;
  const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  const at = new Array(n).fill(null);
  for (let i = n, j = m; i > 0 && j > 0; ) {
    if (d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      at[i - 1] = heard[j - 1].start;
      i -= 1;
      j -= 1;
    } else if (d[i][j] === d[i - 1][j] + 1) i -= 1;
    else j -= 1;
  }
  // fill gaps
  for (let i = 0; i < n; i += 1) {
    if (at[i] != null) continue;
    let k = i;
    while (k < n && at[k] == null) k += 1;
    const from = i > 0 ? at[i - 1] : (heard[0]?.start ?? 0);
    const to = k < n ? at[k] : (heard[heard.length - 1]?.end ?? from + 0.3 * (k - i));
    for (let q = i; q < k; q += 1) at[q] = from + ((to - from) * (q - i + 1)) / (k - i + 1);
    i = k - 1;
  }
  return at.map((t) => Math.round(t * 100) / 100);
}

const out = {};
for (const [key, [mp3, text]] of Object.entries(ENTRIES)) {
  const heard = await transcribe(key, mp3);
  const script = text.split(/\s+/).filter(Boolean);
  out[key] = align(script, heard);
  console.log(`${key}: ${script.length} words, heard ${heard.length}, ${out[key][0]}s … ${out[key][out[key].length - 1]}s`);
}
const body = Object.entries(out).map(([k, v]) => `  '${k}': [${v.join(', ')}],`).join('\n');
writeFileSync(
  join(root, 'src/data/word-times.js'),
  `// When each word of the narrator's on-screen lines starts, in seconds from the
// start of its clip (one number per word, words split at spaces). Made by
// scripts/make-word-times.mjs from the finished clips; do not edit by hand.
export const WORD_TIMES = {
${body}
};
`,
);
console.log('src/data/word-times.js written');

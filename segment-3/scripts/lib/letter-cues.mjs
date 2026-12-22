// Lip-sync cues without Rhubarb: Rhubarb's mouth shapes, chosen from the letter
// being spoken, timed by ElevenLabs' letter timings ("with-timestamps"). Less
// exact than Rhubarb's sound analysis, but in step with the words. (Rhubarb's
// Mac release runs on Intel Macs only.) Used by make-narrator-audio.mjs and
// make-stage2-audio.mjs.
import { execFileSync } from 'node:child_process';

// Rhubarb's mouth shapes, chosen from the letter being spoken.
const SHAPE = { a: 'D', e: 'C', i: 'B', o: 'E', u: 'F', w: 'F', q: 'F', m: 'A', b: 'A', p: 'A', f: 'G', v: 'G', l: 'H' };
export function cuesFromLetters(a, offset, mp3, id) {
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


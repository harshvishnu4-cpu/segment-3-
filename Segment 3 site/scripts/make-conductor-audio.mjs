// Generate local synthetic dialogue and matched cues for the illustrated bus.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CLIPS } from '../src/data/content.js';

const work = mkdtempSync(join(tmpdir(), 'bus-dialogue-'));
try {
  for (const id of ['bus-unclear', 'bus-clear']) {
    const fast = id.endsWith('-unclear');
    const aiff = join(work, 'voice.aiff');
    const wav = join(work, 'clean.wav');
    const dialog = join(work, 'dialog.txt');
    const ffmpeg = (args) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...args]);
    writeFileSync(dialog, CLIPS[id].text);
    execFileSync('say', ['-v', process.env.BUS_VOICE || 'Rishi', '-r', fast ? '248' : '145', '-o', aiff, CLIPS[id].text]);
    ffmpeg(['-i', aiff, '-ac', '1', '-ar', '16000', wav]);
    // Mix in a soft engine rumble on the fast version without altering timing.
    const engine = fast ? ['-f', 'lavfi', '-i', 'anoisesrc=color=brown:amplitude=0.6:sample_rate=22050:seed=42',
      '-filter_complex', '[1:a]lowpass=f=550[engine];[0:a][engine]amix=inputs=2:duration=first:weights=1 0.48:normalize=0'] : [];
    ffmpeg(['-i', aiff, ...engine, '-q:a', '4', `public/audio/${id}.mp3`]);
    const output = `public/audio/${id}.json`;
    execFileSync(process.env.RHUBARB || 'rhubarb', ['-q', '-f', 'json', '-d', dialog, '-o', output, wav]);
    const cues = JSON.parse(readFileSync(output, 'utf8'));
    cues.metadata.soundFile = `${id}.mp3`;
    writeFileSync(output, JSON.stringify(cues, null, 2) + '\n');
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}

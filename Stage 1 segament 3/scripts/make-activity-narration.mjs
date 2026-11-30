// Offline synthetic stand-in recordings for the visible narrator scenes.
import { execFileSync } from 'node:child_process';
import { CLIPS, NARRATOR_AUDIO_IDS } from '../src/data/content.js';
for (const id of (process.argv.length > 2 ? process.argv.slice(2) : NARRATOR_AUDIO_IDS)) {
  execFileSync('/usr/bin/say',['-v','Samantha','-r','155','-o',`/tmp/ask-again-${id}.aiff`,CLIPS[id].text]);
  execFileSync('/opt/homebrew/bin/ffmpeg',['-y','-loglevel','error','-i',`/tmp/ask-again-${id}.aiff`,'-codec:a','libmp3lame','-q:a','4',`public/audio/${id}.mp3`]);
}
console.log('Created narrator recordings with the installed offline voice.');

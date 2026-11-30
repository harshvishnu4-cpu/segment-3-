// Build-time only. Runtime needs only the resulting MP3 + JSON, not Rhubarb.
// Usage: RHUBARB=/path/to/rhubarb node scripts/make-narrator-cues.mjs
import {execFileSync} from 'node:child_process';
import {writeFileSync,readFileSync} from 'node:fs';
import {CLIPS, NARRATOR_AUDIO_IDS} from '../src/data/content.js';
const binary=process.env.RHUBARB || 'rhubarb';
const lines={...Object.fromEntries(NARRATOR_AUDIO_IDS.map(id=>[id,CLIPS[id].text])),line_01:'Hello! I am your learning companion. Tap play whenever you are ready. Let us learn something new together.'};
for(const [id,text] of Object.entries(lines)){
 if(process.argv.length>2 && !process.argv.slice(2).includes(id))continue;
 const wav=`/tmp/narrator-${id}.wav`,dialog=`/tmp/narrator-${id}.txt`;
 writeFileSync(dialog,text);
 execFileSync('/opt/homebrew/bin/ffmpeg',['-y','-loglevel','error','-i',`public/audio/${id}.mp3`,'-ac','1','-ar','16000',wav]);
 execFileSync(binary,['-f','json','--extendedShapes','GHX','-d',dialog,'-o',`public/audio/${id}.json`,wav],{stdio:'inherit'});
 const data=JSON.parse(readFileSync(`public/audio/${id}.json`,'utf8'));
 data.metadata.soundFile=`${id}.mp3`;
 data.metadata.generator='Rhubarb Lip Sync 1.14.0; pocketSphinx + supplied dialogue';
 writeFileSync(`public/audio/${id}.json`,JSON.stringify(data,null,2)+'\n');
 console.log(`${id}: ${data.mouthCues.length} sound-timed cues`);
}

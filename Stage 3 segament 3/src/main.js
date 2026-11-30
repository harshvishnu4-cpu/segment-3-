import '@fontsource-variable/outfit';
import './styles/main.css';
import './styles/design.css'; // design.md system: must come after main.css
import { NARRATOR_AUDIO_IDS } from './data/content.js';
import { readConfig } from './config.js';
import { audioSources, cueSources } from './core/assets.js';
import { createActivity } from './ui/activity.js';

const config = readConfig();
const bundledClips = [...NARRATOR_AUDIO_IDS, 'bus-unclear', 'bus-clear'];
const activity = createActivity(document.getElementById('app'), {
  ...config,
  narratorCues: {
    ...Object.fromEntries(bundledClips
      .filter(id => config.demoNarration && !audioSources[id] && !Object.hasOwn(config.audio,id))
      .map(id => [id, `./audio/${id}.json`])),
    ...Object.fromEntries(Object.entries(cueSources).filter(([id]) => !Object.hasOwn(config.audio,id))),
    ...config.narratorCues,
  },
  audioSources: {
    ...(config.demoNarration ? Object.fromEntries(bundledClips.map(id => [id, `./audio/${id}.mp3`])) : {}),
    ...audioSources, ...config.audio,
  },
});
window.askAgain = activity; // lets a host call askAgain.destroy() on exit

// Offline after first load: versioned cache of the local production build.
if (import.meta.env.PROD && config.sw && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

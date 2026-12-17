import { NARRATOR_AUDIO_IDS } from './data/content.js';
import { readConfig } from './config.js';
import { audioSources, cueSources, videoSources } from './core/assets.js';
import { createActivity } from './ui/activity.js';
import './offline.js';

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
  videoSources: { ...videoSources, ...config.video },
  audioSources: {
    ...(config.demoNarration ? Object.fromEntries(bundledClips.map(id => [id, `./audio/${id}.mp3`])) : {}),
    ...audioSources, ...config.audio,
  },
});
// A host calls askAgain.destroy() on exit; the dev menu and the tests use
// askAgain.jump(id) and askAgain.screen() (ids: intro, 0, 1, 2, wrap).
window.askAgain = activity;

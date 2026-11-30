The replacement bus illustration is preserved in
`public/assets/bus-conductor/scene.png`. `scripts/pack-bus-conductor.mjs`
registers the blink layers and makes speaking frames from the original mouth
pixels. Each speaking frame adjusts the opening below the moustache, while
the idle frame leaves the original smile visible.

The generated mouth atlas is archived here from an earlier version.
`scripts/make-conductor-audio.mjs` generates the two local synthetic dialogue
recordings and Rhubarb cues. Both scripts run only when preparing assets.
The activity uses the resulting local PNG, MP3, and JSON files.

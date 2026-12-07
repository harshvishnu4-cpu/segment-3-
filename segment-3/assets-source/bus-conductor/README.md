The scene pictures for Stage 1 are in `assets/bus-conductor/scene.png`,
`assets/market-shopkeeper/scene.png` and `assets/phone-call/scene.png`.
`scripts/pack-bus-conductor.mjs` makes the blink and speaking layers that sit
over one face in each scene. For the conductor, each speaking frame moves the
pixels of his own open mouth below the moustache, and the idle frame leaves the
picture as it is. How to redo the layers when a scene changes is in `ASSETS.md`
("The talking faces in the Stage 1 scenes").

Each scene folder also holds `scene-puzzled.webp`, the same picture with the
learner looking puzzled. `scripts/match-scene-colours.mjs` makes it; see
`ASSETS.md` ("The puzzled pictures in the Stage 1 scenes").

`mouth-atlas.png` here is archived from an earlier version of the conductor and
is not used. `scripts/make-conductor-audio.mjs` generates the two local synthetic
dialogue recordings and Rhubarb cues. Both scripts run only when preparing assets.
The activity uses the resulting local PNG, MP3, and JSON files.

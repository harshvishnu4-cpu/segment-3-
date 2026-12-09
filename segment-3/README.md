# Ask Again — interactive activity

> **Folder layout changed.** The orbit page (`segments.html`) is no longer in this folder. It is now the home page at the repository root (`../index.html`, with its script in `../home/`). Serve the repository root and open `/`; mentions of `segments.html` below are out of date.


A playable 16:9 HTML activity in which the learner practises one repair phrase,
**“Sorry, could you say that again?”**, in three everyday situations (bus,
market, phone). No scoring, no penalties, nothing leaves the device.

Plain HTML, CSS and JavaScript modules. No framework, no build step, no CDN, no backend.

> **Status of media:** this build runs end to end. The illustrations are
> **AI-generated stand-ins** in the reference style (not the artist's original
> layers) and there is **no recorded audio**; missing audio is covered by a
> labelled development fallback voice. See [ASSETS.md](ASSETS.md)
> for exactly what must be supplied before release.

## Run

There is no build step and nothing to install. The pages are plain HTML, CSS and
JavaScript and load the files in this folder as they are. They only need to be
served over http (opening a file by double-click does not work, because
browsers block JavaScript modules and audio on `file://` pages).

```bash
cd "segment-3"
python3 -m http.server 5173      # then open http://localhost:5173/segments.html
```

Any static server or host works the same way (Vercel, Netlify, GitHub Pages, an
LMS file area): upload this folder and open `segments.html`.

## What is where

```
segments.html  path.html  index.html  stage2.html  stage3.html   the pages
src/           JavaScript modules, styles (src/styles) and media (src/assets)
lib/           three.js and GSAP, as local files (no CDN)
assets/ audio/ narrator.js   the lip-synced characters and their recordings
sw.js          offline cache (generated)
tools/         one helper script (below)
```

## After adding or removing media

Pictures and audio are found by filename from a generated list. After adding,
removing or renaming a picture or an audio file, refresh the lists:

```bash
node tools/refresh-file-lists.mjs
```

It rewrites `src/core/manifest.js` (the media list) and `sw.js` (the offline
cache's file list). Editing HTML, CSS or JavaScript needs nothing: just reload.
It is also worth running before a release, so the offline cache picks up the
latest files.

## Offline

Every page registers `sw.js`, which caches the whole site on the first visit.
Online, pages always come from the network and refresh the cache; offline, the
cached copy is used. It is switched off on `localhost` so edits show at once;
add `?sw=on` to an address to test it locally.

## Test

```bash
npm install                 # only for the tests (installs Playwright)
npm test                    # unit tests
npm run test:stage2         # needs the server above running, and Google Chrome
npm run test:stage3
```

## Host integration

When the learner presses **Continue** on the wrap screen the activity fires,
exactly once per page load:

```js
window.addEventListener('activityComplete', (e) => {
  // e.detail = { activityId: 'ask-again', completed: true, situationsCompleted: 3 }
});
```

Optional configuration, set before the script loads:

```html
<script>
  window.__askAgainConfig = {
    autoplay: true,      // host already has a user gesture: skip "Tap to listen"
    idleSeconds: 120,    // inactivity limit
    tts: true,           // false disables the development fallback voice
    sw: true,            // false disables the offline service worker
    audio: {},           // { clipId: url } overrides, ids as in ASSETS.md
  };
</script>
```

Call `window.askAgain.destroy()` when the host removes the activity. It stops
audio and recording, discards the local recording and removes listeners.

Development URL switches: `?tts=off` (no fallback voice), `?idle=5` (inactivity
limit in seconds), `?sw=off` (no service worker).

## Design system

The interface and motion follow [design.md](design.md): black frame, 72px top bar,
light panel, pill buttons on a solid lip, question card, amber/green feedback sheet,
launch cover, GSAP entrances and confetti. The rules live in `src/styles/design.css`
(loaded after `main.css`) and `src/ui/motion.js`. GSAP, three.js and the fonts are
local files in `lib/` and `src/assets/fonts/`, so nothing loads from a CDN.

## Segments

`segments.html` is the first screen (design.md 6.1): ten planets on five orbits,
drawn with three.js. Segment 3 is open and leads to the learning path; the others
show "Coming soon". The segment list and the open one are at the top of
`src/segments/segments.js`.

Order of screens: `segments.html` → `path.html` → `index.html` (Stage 1, Ask Again)
or `stage2.html` (Stage 2, The Senior's Directions).

## Stage 2: The Senior's Directions

A short listening story with one decision, built to [STAGE2-BUILD.md](STAGE2-BUILD.md).
Page: `stage2.html`. Code: `src/stage2/` and `src/styles/stage2.css`. Words:
`src/stage2/content.js`. Pictures: `src/assets/art/stage2/`. Voices and cue times:
`src/assets/audio/stage2/`.

Flow: narrator intro → Part A (fast directions, fragment captions) → Guess / Ask
again → "Practise it" → practice (Ananya says the phrase, the learner says it,
Done) → Part B (clear directions with full captions) → narrator closing →
Continue. Guess shows a wrong corridor and returns to the choice.

The practice step is a change from STAGE2-BUILD.md, which sends Ask again
straight into Part B. It uses the same controls as Stage 1: the microphone is
optional, the recording stays on the device and is discarded on Done, and
nothing is scored. Replay Part B still starts at Ananya's question.

Host integration (optional), set before the page's script loads:

```html
<script>window.lessonConfig = { nextActivityUrl: null, onComplete: null };</script>
```

Continue at the closing calls `onComplete` once if it is set, otherwise opens
`nextActivityUrl`, otherwise shows the handoff screen.

Regenerate voices: `RHUBARB=/path/to/rhubarb node scripts/make-stage2-audio.mjs`.
Check against the spec: `node tests/e2e/stage2-spec.mjs` (dev server running).

This is an image-based animatic: the supplied pictures are flat, so gestures are
shown by switching between whole pictures, with arrows as a supplement. For real
character animation these separate assets are still needed: a clean lobby with no
people; the senior and Ananya as separate layers; the senior's arm poses (straight
ahead, two fingers left, one finger right); Ananya uncertain, asking and nodding;
mouth shapes for both; a wrong-corridor scene in the same style.

## Stage 3: Help Ananya Find Room 12

A listening game on one continuous top-down 3D map, in `stage3.html`,
`src/stage3/` and `src/styles/stage3.css`.

Full reference (rules, words, layout, colours, type, the map, motion, assets,
known problems): [STAGE3.md](STAGE3.md), with screenshots in `references/stage3/`.

- `map.js`: the corridor map (floor, low walls, doors) from boxes on a grid; node
  coordinates, room doors and landmark positions.
- `camera.js`: orthographic camera, fixed north-up, that follows the marker.
- `audio.js`: one voice at a time; recorded clip, then the device voice, then text.
- `ui.js`: the HTML over the map (goal, stars, Reset, Ask again, arrows, room
  boards, landmark labels, the portrait marker, start and completion overlays).
- `game.js`: the route, the state machine, movement and the animation loop.

Route: START straight, J1 straight, J2 straight, J3 left (then on to J4 by
itself), J4 straight, J5 right, then Room 12. Wrong choices change nothing and
give the brief's exact feedback. Stars are milestones: entering the Classroom
Wing, reaching the rooms, choosing Room 12.

Ending: when Room 12 is chosen the camera closes in and follows Ananya to the
door (tracking), pans back along the dotted route to the whole building, comes
back in on the door as she walks through, and the screen goes black. The two
registration pictures then come up out of the black. Letterbox bars are on for
these shots and the controls are hidden. With reduced motion the pan is left
out: the screen goes black and the pictures follow. The timed camera move is
`glide()` in `camera.js`.

Host integration: `Continue` fires `window` event `game:complete` once. Set
`window.lessonConfig = { onComplete, nextActivityUrl }` to take over what happens
next; otherwise it returns to the learning path.

Regenerate the voices: `node scripts/make-stage3-audio.mjs`.
Acceptance check: `npm run test:stage3` (server running).

## Learning path

`path.html` is the hub for moving between stages (design.md 6.2): a winding map
with one round button per stage. `src/path/path-core.js` and `src/styles/path.css`
are shared with Segment 7's path. To add a stage, edit `src/path/stages.js`.

Stages are done in order. A finished stage is green with a tick and can be opened
again; the first one not finished is black with a "Start" flag; the ones after it
are locked: a grey disc with a star, no number and no Start button, and a card
that says which stage to finish first. The last stop is a cup, grey until every
stage is done and then gold. Finishing a stage (saved in the browser's local
storage) unlocks the next one. A stage's own address still opens it directly, and
the DEV menu still jumps anywhere. To let a segment's stages be done in any order,
add `export const IN_ORDER = false;` to its `stages.js`.

## Documents

- [STORYBOARD.md](STORYBOARD.md) — the brief this implements
- [FLOW.md](FLOW.md) — states and transitions
- [BUILD.md](BUILD.md) — architecture and testing
- [ASSETS.md](ASSETS.md) — required art and audio, and what is still missing

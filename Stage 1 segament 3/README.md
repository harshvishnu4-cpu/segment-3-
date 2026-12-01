# Ask Again — interactive activity

A playable 16:9 HTML activity in which the learner practises one repair phrase,
**“Sorry, could you say that again?”**, in three everyday situations (bus,
market, phone). No scoring, no penalties, nothing leaves the device.

Built with Vite, semantic HTML, CSS and vanilla ES modules. No CDN, no backend.

> **Status of media:** this build runs end to end. The illustrations are
> **AI-generated stand-ins** in the reference style (not the artist's original
> layers) and there is **no recorded audio**; missing audio is covered by a
> labelled development fallback voice. See [ASSETS.md](ASSETS.md)
> for exactly what must be supplied before release.

## Run

Requires Node 20.19+ (developed on Node 24).

```bash
npm install
npm run dev        # http://localhost:5173
```

## Build

```bash
npm run build      # output in dist/ (relative paths, deploy the folder anywhere)
npm run preview    # serves dist/ on http://localhost:4173
```

The production build registers a versioned service worker (`dist/sw.js`), so
the activity works offline after the first load. Serve it over HTTPS or
localhost; both the service worker and the microphone need a secure context.

## Test

```bash
npm test           # unit tests: state machine + inactivity timer
npm run test:e2e   # browser tests against dist/ (needs Google Chrome installed)
npm run test:all   # unit tests, build, browser tests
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
(loaded after `main.css`) and `src/ui/motion.js`. GSAP and the Outfit font are
bundled from npm, so nothing loads from a CDN.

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
again → Part B (Ananya asks, clear directions with full captions) → narrator
closing → Continue. Guess shows a wrong corridor and returns to the choice.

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

Host integration: `Continue` fires `window` event `game:complete` once. Set
`window.lessonConfig = { onComplete, nextActivityUrl }` to take over what happens
next; otherwise it returns to the learning path.

Regenerate the voices: `node scripts/make-stage3-audio.mjs`.
Acceptance check: `node tests/e2e/stage3-spec.mjs` (dev server running), or
`node tests/e2e/stage3-spec.mjs http://localhost:4173` against `npm run preview`.

## Learning path

`path.html` is the hub for moving between stages (design.md 6.2): a dial with one
stop per stage. Stage 1 opens this activity; Stages 2 and 3 show "Coming soon".
To add a stage, edit `src/path/stages.js` (give it an `href`, remove `soon`).
Finishing the activity marks Stage 1 done in the browser's local storage.

## Documents

- [STORYBOARD.md](STORYBOARD.md) — the brief this implements
- [FLOW.md](FLOW.md) — states and transitions
- [BUILD.md](BUILD.md) — architecture and testing
- [ASSETS.md](ASSETS.md) — required art and audio, and what is still missing

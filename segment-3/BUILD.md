# Build notes — architecture and testing

> **Note:** this document was written when the project was bundled with Vite. The project now has **no build step**: see README.md for how it runs. `vite.config.js`, `dist/` and `src/core/assets.js`'s build-time lookups described below no longer exist; media is listed in `src/core/manifest.js` and the offline cache is `sw.js`, both written by `tools/refresh-file-lists.mjs`.


## Layout of the source

```
index.html                  single <main id="app">
src/main.js                 bootstrap, config, service worker registration
src/config.js               host config + development URL switches
src/data/content.js         ALL content: phrase, situations, clip scripts
src/core/stateMachine.js    pure deterministic flow (see FLOW.md)
src/core/audioManager.js    the single audio channel + development fallback
src/core/micManager.js      local-only recording
src/core/idleTimer.js       inactivity timer (injectable clock)
src/core/assets.js          filename-based lookup of art and audio
src/ui/activity.js          controller: machine ↔ DOM, audio, mic, idle
src/ui/progress.js          the one progress-dots component
src/ui/icons.js             inline SVG icons
src/styles/main.css         all styling
scripts/make-placeholders.mjs   generates the placeholder SVG layers
vite.config.js              build + generated, versioned service worker
tests/unit, tests/e2e       tests
```

## How it fits together

- **Data-driven situations.** `SITUATIONS` in `content.js` lists background,
  actors, speaker name and reply for each situation. One stage template in
  `activity.js` renders any of them; there is no per-situation code. Scene
  differences (the phone inset) are CSS keyed on `data-scene`.
- **State machine.** `send(event)` in the controller calls the pure
  `transition`. If the state object did not change, nothing happens. On a phase
  change `enterPhase` starts that phase’s audio; `render()` then shows or hides
  elements from state alone. The reply text element is hidden until
  `clearResponse`, and choices until `decision`.
- **Audio manager.** One channel. `play()` always stops the current sound
  first and resolves with `ended`, `stopped` or `unavailable`; it never
  rejects. Source order: recorded file → development fallback voice → nothing.
  The controller runs clips in sequences tagged with a run number, so a stale
  sequence (after a replay or phase change) can never advance the flow.
- **Autoplay.** If the page has had no user gesture
  (`navigator.userActivation`), the intro shows “Tap to listen” instead of
  trying to play. Hosts that already have a gesture can set `autoplay: true`.
- **Microphone.** Requested only when the mic button is pressed. Recording
  stays in memory as a Blob behind an object URL for “Hear my try”. It is
  never uploaded, scored or stored. Leaving rehearsal, retrying, hiding the
  tab mid-recording, `pagehide` and `destroy()` stop the tracks and revoke the
  URL. Recording auto-stops after 15 s. Denied, unsupported and failed states
  all show “Say it out loud, then tap Done”; Done is always enabled.
- **Inactivity.** `IdleTimer` accumulates time only while a prompt is
  actionable, nothing is playing or recording, and the tab is visible.
- **Layout.** The stage is a 16:9 box sized to fit the viewport, with
  `container-type: inline-size`; every size inside is in `cqw`, so the whole
  composition scales as one piece. Small text has pixel minimums.
- **Accessibility.** Real `<button>` elements with labels, visible focus
  rings, a polite live region for new prompts, scene descriptions for screen
  readers, focus kept on a sensible control when one disappears, optional
  transcript (the unclear line stays collapsed until opened; Esc closes), and
  `prefers-reduced-motion` removes all animation and transitions.
- **Offline.** `vite.config.js` emits `sw.js` with a precache list of every
  built file and a cache name hashed from their contents. Old `ask-again-*`
  caches are deleted on activate. Cache-first, same-origin GET only.
- **Completion.** `activityComplete` is dispatched when the machine sets
  `completionEmitted`, which can only happen once per page load.

## Changing content

Edit `src/data/content.js`. To add recorded audio or final art, drop files
into `src/assets/audio` or `src/assets/art` using the names in ASSETS.md and
rebuild.

## Testing

### Unit (`npm test`, Node’s built-in runner)

10 tests. State machine: full path, all six choice branches, locked Start /
choices / Next / Continue, duplicate and bogus events ignored, progress exactly
once per situation, completion flag surviving restart. Idle timer: fires at
120 s, pauses while inactive or hidden, resets on interaction and on a new
prompt.

### Browser (`npm run test:e2e`)

`tests/e2e/run.mjs` serves `dist/` with `vite preview` and drives the
installed Google Chrome headlessly through `playwright-core`. It injects short
silent WAV files as stand-ins for recorded audio so the real file-playback
path is exercised, and counts concurrently playing audio elements.

| Section | What it checks |
| --- | --- |
| Full flow | Tap-to-listen gate, locked Start, hidden choices/reply while listening, equal choice buttons, feedback text per branch, dot fills only after the clear reply, Next/Continue labels, event detail and exactly-once dispatch, Play again with the opposite branches (all six branches), no overlapping audio, no console errors |
| Rapid clicks and replay | Replay spam, triple Start, clicks on hidden choices, both choices in one tick, double Done, replaying the clear reply after completion |
| Missing media | No files and no voice: notice, manual Continue through the whole activity, transcript open/collapsed/Esc |
| Fallback voice | Labelled notice and skip path |
| Microphone granted | Fake device: record, stop, playback, Done while recording, every object URL revoked, tracks released |
| Microphone denied | Message and completion without a mic |
| Inactivity | With `?idle=2`: re-presentation, no state change, audio repeats capped at 2 |
| Responsive | 568×320, 1024×768, 1920×800: 16:9 stage, no scrollbars, and on every screen no element outside the stage, no text overflow, no overlapping controls |
| Keyboard only | Tab/Enter through a situation, focus ring present, focus not lost |
| Reduced motion | No running animations or transitions |
| Offline | Service worker installs one versioned cache; offline reload renders and plays on |

Screenshots of every screen are written to `tests/e2e/screenshots/`.

### Not covered by automated tests

- Real speech output of the fallback voice and real microphones (headless
  Chrome uses a fake device).
- Hidden-tab behaviour in a real browser (the pause logic is unit-tested).
- Safari, Firefox and physical phones or tablets.
- Screen-reader output.

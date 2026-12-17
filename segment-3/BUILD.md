# Build notes — architecture and testing

> **Changed on 17 December 2026: Segment 5's later look.** Segment 5's live site had changed since 16 December; its new parts are applied, with no change to the words: the "say it" screens (Stage 1's practice, Stage 2's practice) are Segment 5's speaking question (one wide picture with the answer bar on its bottom edge: the phrase, the recording time and a big round mic that shows a moving sound wave while it records; under it the row with what to do, Optional, Hear my try and Done); the caption under a picture card is small and grey; Listen stays white while a line plays; the learning path's chosen stage has its title and description across the panel with the numbers and Start beside the picture, and Start as wide as the numbers; the dev menu's tab is Segment 5's round list button at the bottom left, with the sound button above it. See `shared/lesson/README.md`, section 8.

> **Changed on 17 December 2026: scene videos.** The talking scenes are now videos from the Drive folder https://drive.google.com/drive/folders/1OtL7x-maXCc9Px14boK2PrsPwwHRT05g (each clip is one character saying one line, in its own voice). Stage 1, bus and market: after the narrator sets the scene, the learner in the scene asks ("Which is the next station?", "Excuse me, where is the chemist shop?", shown in the learner's speech bubble); then the reply comes fast in the noise (the same video sped up, with the bus's engine or the market's crowd mixed in); after the learner asks again it comes clearly. Stage 2: the Senior's fast and clear directions, and Ananya's "Sorry, could you say that again?" (her video shows the two of them, so the split screen no longer comes). The videos are lined up with the scene pictures, show while the line plays and fade back to the picture. The phone scene is unchanged: in its two videos the speakers are the other way round from the story. See ASSETS.md, "Scene videos".

> **Changed on 16 December 2026: Segment 5's look.** Segment 3 now looks like Segment 5 (segment-5-reading.vercel.app), as asked: the lesson kit's `look: 'seg5'` (`shared/lesson/README.md`, section 8). The question bar is back under the header; the question and practice screens are a picture card on the left and an answer card on the right; feedback is a sheet across the bottom with Swiftee; the sound button and the previous / next part buttons are in the bottom corners; the opening has the narrator big on the left beside the scene, her words one sentence at a time; what the narrator says over a scene is in a caption with each word marked as she says it; the learning path has no card on the right, a divider, and Swiftee on the chosen stage. Where Segment 5 and the review of the same day differed, the user chose Segment 5: this replaces the review's "options at the bottom" and "only the narrator on screen". The review's other fixes stay.

> **Changed on 16 December 2026: review fixes.**
> - Learning path wording: Stage 1 "A simple phrase to use when you miss what someone says.", Stage 2 "Ananya asks for directions to registration.", Stage 3 "Listen to the directions and guide Ananya to Room 12."
> - Openings (all three stages): only the narrator is on screen, on her own background. Her words appear as she says them (word times in `src/data/word-times.js`, made by `scripts/make-word-times.mjs`). When she has finished, the picture turns into the stage's scene and zooms in.
> - Stage 1's opening is four clips (`intro-1` to `intro-4`) with pauses: the first part has a short pause after each sentence; "Asking takes just one line:" comes on its own; the phrase comes in a dialogue box; then "Let us practise until it comes easily." The narrator's situation introductions and feedback also show her alone on her background.
> - Question and practice screens (Stages 1 and 2): the characters keep the whole scene and the question card is docked at its bottom (this replaced grid G1). On upright phones the card is under the picture; on phones held sideways it is beside it.
> - Stage 1: Pause/Resume carries on from where the voice stopped. Back goes to the previous screen in Stages 1 and 2; only the opening's Back leaves for the learning path.
> - Stage 1 voices: the bus and market learners now say "Sorry, could you say that again?" themselves (`bus-ask-again`, `market-ask-again`), before the learner's turn and before the clear reply. The market woman now has a woman's voice (ElevenLabs "Surabhi"; it was a man's).
> - Stage 2: Part A says "Registration starts at 10 o'clock" once. The Senior's words are in a speech bubble. Ananya looks puzzled from the end of Part A. Her question is shown on a split screen (the Senior and Ananya side by side). The closing line is shown once. The end is a "Well done!" screen with "Next: Find Room 12" (behind the launch cover), the learning path, or the story again.
> - Stage 3: after the Senior's directions, the narrator explains how to walk Ananya (`controls.mp3`).

> **Changed on 14 December 2026: the formats layout.** Segment 3 now uses the lesson kit's formats layout (`shared/lesson/README.md`, section 7), built to the "Segment 6 · Layout Formats" spec: 1280 × 720 screens, the stage icon in the header, 38 px round buttons, a larger half-ring timer, no instruction strip (the words are the first line of the question card, or of Stage 3's navy board line), feedback as a toast at the top of the screen, navy pill buttons on a dark lip, and grid G1 (question card left, scene card right) on the question and practice screens of Stages 1 and 2. Stage 3 uses grid G3: board line, task line and the game across the whole width with the walking buttons floating in its bottom-right corner. The opening scene puts the picture across the top with the narrator standing on it. Where this file says instruction panel, feedback bar, the scene card on the left or the moves card on the right, read the formats layout instead.

> **Note:** this document was written when the project was bundled with Vite. The project now has **no build step**: see README.md for how it runs. `vite.config.js`, `dist/` and `src/core/assets.js`'s build-time lookups described below no longer exist; media is listed in `src/core/manifest.js` and the offline cache is `sw.js`, both written by `tools/refresh-file-lists.mjs`.


## Layout of the source

```
index.html                  single <main id="app">
src/main.js                 bootstrap, config, service worker registration
src/config.js               host config + development URL switches (?limit, ?tts, ?sw)
src/data/content.js         ALL content: phrase, situations, clip scripts, hints, TIMING
src/core/stateMachine.js    pure deterministic flow (see FLOW.md)
src/core/audioManager.js    the single audio channel + development fallback
src/core/micManager.js      local-only recording
src/core/idleTimer.js       inactivity timer (injectable clock); no longer used by the
                            stage (the lesson timer replaced it), kept for its unit tests
src/core/assets.js          filename-based lookup of art and audio
src/ui/activity.js          controller: machine ↔ DOM, audio, mic, lesson kit
src/ui/progress.js          no longer used (the kit's header has the dots); still in
                            sw.js's file list, so remove it when sw.js is regenerated
src/ui/icons.js             inline SVG icons
src/styles/main.css         base layout of the 16:9 scene
src/styles/design.css       design system (shared with the path and Stages 2 and 3)
src/styles/stage1.css       Stage 1's rules for the shared lesson layout
../shared/lesson/           the lesson kit: header, instruction, feedback bar, timer
scripts/make-placeholders.mjs   generates the placeholder SVG layers
vite.config.js              build + generated, versioned service worker
tests/unit, tests/e2e       tests
```

## How it fits together

- **Data-driven situations.** `SITUATIONS` in `content.js` lists background,
  actors, speaker name and reply for each situation. One stage template in
  `activity.js` renders any of them; there is no per-situation code. Scene
  differences (the phone inset) are CSS keyed on `data-scene`.
- **Lesson kit.** `createLesson()` (`../shared/lesson/lesson.js`) builds the
  header (back, one dot per situation, title, Hint, Pause, Listen, timer), the
  instruction panel and the feedback bar; the stage puts its 16:9 scene in
  `lesson.body`. `render()` sets the dots, the instruction (the question, or
  "Say it: …"; none while a scene plays), Hint, Listen and the body layout:
  `scene` (the scene alone) or `question` (scene card + choices card, kit
  `.lk-cols`/`.lk-card`). Right/wrong goes to `lesson.feedback()`.
- **State machine.** `send(event)` in the controller calls the pure
  `transition`. If the state object did not change, nothing happens. On a phase
  change `enterPhase` starts that phase’s line (`phaseLine()` says which clips
  play and what follows); `render()` then shows or hides elements from state
  alone. The reply text element is hidden until `clearResponse`, and choices
  until `decision`.
- **Moving on by itself.** There is no Next or Continue inside the stage. When a
  line ends the controller waits `TIMING.afterLineMs` (1.2 s) and sends the next
  event (`FEEDBACK_DONE`, `NEXT`, `WRAP_CONTINUE`); after a recording it waits
  `TIMING.afterRecordingMs`. Every wait is `lesson.after`/`lesson.wait`, so Pause
  holds it, and `enterPhase` cancels it (`lesson.cancelWaits()`).
- **Audio manager.** One channel. `play()` always stops the current sound
  first and resolves with `ended`, `stopped` or `unavailable`; it never
  rejects. Source order: recorded file → development fallback voice → nothing.
  The controller runs clips in sequences tagged with a run number, so a stale
  sequence (after a replay or phase change) can never advance the flow. When a
  clip is `unavailable` the words stay up for `readTime(text)` and the flow goes on.
- **Pause, Listen, Hint.** Pause (header, or leaving the tab) stops the sound and
  any recording; Resume plays the interrupted line from its start. Listen plays
  the current line again (on the question, the unclear line). Hint appears after
  a guess: on the feedback it replays the unclear line, makes "Ask again" glow and
  puts the hint in the bar; while practising it points at the phrase.
- **Autoplay.** If the page has had no user gesture
  (`navigator.userActivation`), the opening scene shows Start under its
  picture instead of trying to play (it was “Tap to listen” before
  10 December 2026). Hosts that already have a gesture can set `autoplay: true`.
- **Microphone.** Requested only when the mic button is pressed. Recording
  stays in memory as a Blob behind an object URL for “Hear my try”. It is
  never uploaded, scored or stored. Leaving rehearsal, retrying, hiding the
  tab mid-recording, `pagehide` and `destroy()` stop the tracks and revoke the
  URL. Recording auto-stops after 15 s. Denied, unsupported and failed states
  all show “Say it out loud, then tap Done”; Done is always enabled.
- **Timer.** The kit's stage timer: `TIMING.stageLimitS` (15 min, 1.5 × the
  path's 10 min; `?limit=<seconds>` overrides it). It starts on the first
  `decision`, stops at `wrap`; "Time is up" and "Start again" restart the stage
  (`GOTO intro`). The old inactivity nudge (`IdleTimer`) is no longer used.
- **Layout.** The scene is a 16:9 box sized to fit the kit's body, with
  `container-type: inline-size`; every size inside is in `cqw`, so the whole
  composition scales as one piece. Small text has pixel minimums. On portrait
  screens the words and controls go under the picture, on short landscape screens
  beside it (`stage1.css`).
- **Accessibility.** Real `<button>` elements with labels, visible focus
  rings, a polite live region for new prompts, scene descriptions for screen
  readers, focus kept on a sensible control when one disappears, optional
  transcript (the unclear line stays collapsed until opened; Esc closes), and
  `prefers-reduced-motion` removes all animation and transitions.
- **Offline.** `vite.config.js` emits `sw.js` with a precache list of every
  built file and a cache name hashed from their contents. Old `ask-again-*`
  caches are deleted on activate. Cache-first, same-origin GET only.
- **Completion.** `activityComplete` is dispatched when the machine sets
  `completionEmitted` (the wrap-up's line has played), which can only happen
  once per page load.
- **Dev hooks.** `window.askAgain.jump(id)` / `.screen()` (ids `intro`, `0`, `1`,
  `2`, `wrap`) replace the old screens menu for the dev menu and the tests.

## Changing content

Edit `src/data/content.js`. To add recorded audio or final art, drop files
into `src/assets/audio` or `src/assets/art` using the names in ASSETS.md and
rebuild.

## Testing

### Unit (`npm test`, Node’s built-in runner)

12 tests. State machine: full path, all six choice branches, locked Start /
choices / Next / Continue, duplicate and bogus events ignored, progress exactly
once per situation, completion flag surviving restart. Idle timer: fires at
120 s, pauses while inactive or hidden, resets on interaction and on a new
prompt. Timing: the stage timer is 1.5 × the path's minutes.

### Browser (Stage 1)

Three scripts drive the installed Google Chrome headlessly through
`playwright-core`. They need a static server in the repository root
(`python3 -m http.server 5173`); `BASE_URL` points them at another address
(default `http://localhost:5173/segment-3/`).

| Script | What it checks |
| --- | --- |
| `narrator-activity.mjs` | The lesson layout (title, back link, three dots, no old top bar / sheet / menu / replay / speaker), the narrator's layers, blinking and cue lip sync on the one audio channel, hidden-tab pause, Pause and Resume, the dev hooks, offline reload and playback, `destroy()`, and the stage timer with `?limit=3`: it starts at the first question and "Time is up" → "Start again" restarts the stage |
| `narrator-context.mjs` | The whole stage with short WAV stand-ins for the intro and wrap: the three narrated contexts and character hand-offs, the dots, no instruction during scenes, the question screen in two cards with the question in the instruction panel, Listen replaying the unclear line (and a choice cancelling it), "That’s it!" / "Not quite" in the feedback bar, the Hint after a guess (on the question and while practising), practice and the next situation coming by themselves, Done, small screens, reduced motion, wrap-up, completion event, offline playback |
| `narrator.mjs` | The narrator rig on `narrator-demo.html` |

Screenshots are written to `tests/e2e/screenshots/`.

### Not covered by automated tests

- Real speech output of the fallback voice and real microphones (headless
  Chrome uses a fake device).
- Hidden-tab behaviour in a real browser (the pause logic is unit-tested).
- Safari, Firefox and physical phones or tablets.
- Screen-reader output.

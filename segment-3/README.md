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
# from the repository root: the stages load the shared lesson layout from ../shared/lesson/
python3 -m http.server 5173      # then open http://localhost:5173/segment-3/path.html
```

Any static server or host works the same way (Vercel, Netlify, GitHub Pages, an
LMS file area): upload the repository (this folder and `shared/`) and open the home page.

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
node tests/e2e/narrator-activity.mjs   # Stage 1: layout, Pause, timer, dev hooks, offline
node tests/e2e/narrator-context.mjs    # Stage 1 from start to finish
node tests/e2e/narrator.mjs            # the narrator rig on its demo page
```

The Stage 1 tests open `http://localhost:5173/segment-3/`; set `BASE_URL` to use
another server, e.g. `BASE_URL=http://localhost:5186/segment-3/ node tests/e2e/narrator-context.mjs`.

## Host integration

When the wrap-up narration has played (the stage then ends by itself on the
"Well done!" card) the activity fires, exactly once per page load:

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
    tts: true,           // false disables the development fallback voice
    sw: true,            // false disables the offline service worker
    audio: {},           // { clipId: url } overrides, ids as in ASSETS.md
  };
</script>
```

Call `window.askAgain.destroy()` when the host removes the activity. It stops
audio and recording, discards the local recording and removes listeners.
`window.askAgain.jump(id)` and `window.askAgain.screen()` are for the dev menu and
the tests (ids `intro`, `0`, `1`, `2` for the situations, `wrap`).

Development URL switches: `?tts=off` (no fallback voice), `?limit=20` (the stage
timer in seconds), `?sw=off` (no service worker), `?sw=on` (service worker on localhost).

## Design system

The interface and motion follow [design.md](design.md), updated to the shared
lesson layout ([../shared/lesson/README.md](../shared/lesson/README.md)): navy
frame, white cards, navy buttons with soft shadows (no solid lip), launch cover,
GSAP entrances and confetti. The rules live in `src/styles/design.css` and
`src/ui/motion.js`; Stage 1's own rules for the lesson layout are in
`src/styles/stage1.css`. GSAP, three.js and the fonts are local files in `lib/`
and `src/assets/fonts/`, so nothing loads from a CDN.

## Stage 1: Ask Again (layout and behaviour)

`index.html`, `src/ui/activity.js`. The screen is the shared lesson layout
(`createLesson` in `../shared/lesson/lesson.js`):

- **Header**: back to the learning path, one dot per situation (bus, market,
  phone), the title "Ask Again", then Hint (only after a guess), Pause, Listen and
  the stage timer.
- **Instruction panel**: the question ("Do you guess, or ask?") on the question
  screen and "Say it: “Sorry, could you say that again?”" while practising;
  nothing while a scene plays (a small caption in the scene says who is speaking).
- **Body**: the 16:9 scene. On the question screen the scene moves into a white
  card on the left and the two choices ("Ask again", "Guess") into a white card
  on the right. Portrait phones stack the two cards; phones held sideways keep
  the picture on the left and put the words and controls beside it.
- **Feedback bar**: "That’s it!" (green) or "Not quite" (amber) with the
  narrator's line, which she also says.
- **Guess = the wrong try**: "Not quite" and the Hint button. Hint replays the
  line that was hard to catch, makes the "Ask again" choice glow and puts the hint
  in the bar; while practising it points at the line to say. Either way the stage
  then goes on to the practice, as before.
- **No Next or Continue**: every screen moves on by itself 1.2 s after its line
  (or, without sound, once it has had time to be read). Buttons inside the stage:
  Tap to listen and Start on the first screen; the mic, "Hear my try" and Done
  while practising (after a recording the stage also moves on by itself, 4 s
  later); "Learning path" and "Play again" on the last card.
- **Timer**: 15 minutes (1.5 × the 10 minutes on the learning path,
  `TIMING.stageLimitS` in `src/data/content.js`; `?limit=<seconds>` for testing).
  It starts at the first question, stops at the wrap-up, and "Time is up" starts
  the stage again. Pause (and leaving the tab) stops it, the sound, any recording
  and every wait; Resume plays the interrupted line again.
- **Listen** plays the current line again (on the question screen, the speaker's
  unclear line). The transcript button stays in the corner of the scene.

## Segments

`segments.html` is the first screen (design.md 6.1): ten planets on five orbits,
drawn with three.js. Segment 3 is open and leads to the learning path; the others
show "Coming soon". The segment list and the open one are at the top of
`src/segments/segments.js`.

Order of screens: `segments.html` → `path.html` → `index.html` (Stage 1, Ask Again)
or `stage2.html` (Stage 2, The Senior's Directions).

The learning path (`path.html`) lists the three stages on the left and shows
the chosen one in a large card on the right: name, what it is about, two facts,
Start and its picture. What it shows for each stage (kind, minutes, fact,
picture) and the heading are in `src/path/stages.js`; the layout is described in
`../shared/lesson/README.md`, section 5.

## Stage 2: The Senior's Directions

A short listening story with one decision, built to [STAGE2-BUILD.md](STAGE2-BUILD.md).
Page: `stage2.html`. Code: `src/stage2/` and `src/styles/stage2.css`. Words:
`src/stage2/content.js`. Pictures: `src/assets/art/stage2/`. Voices and cue times:
`src/assets/audio/stage2/`.

Flow: narrator intro → Part A (fast directions, fragment captions) → Guess / Ask
again → practice (Ananya says the phrase, the learner says it) → Part B (clear
directions with full captions) → narrator closing → Continue. Guess shows a
wrong corridor and returns to the choice by itself.

Layout: the shared lesson kit ([shared/lesson/README.md](../shared/lesson/README.md)).
The header has the back button, five progress dots (Senior speaks, choose,
practise, Senior again, closing; the narrator's opening comes before the first),
the title, Hint, Pause, Listen and the timer. The 16:9 story frame fills the
body; on the choice and the practice screens the body splits into two cards
(the scene on the left, the choices or the mic on the right) under an
instruction panel. Choice feedback is in the kit's feedback bar: "Not quite"
for a guess (Hint then appears: "Ask again" lights up), "Here it is" on a
second guess, "That's it!" for Ask again. There are no Next or Continue buttons
inside the story: each part moves on when its line ends and its words have had
time to be read (`readTime`). Kept: "Start listening" when the browser needs a
tap for sound, the mic with "Hear my try" and Done (a finished recording also
moves on by itself), and the closing's Continue and Replay Part B. Listen plays
the current line again (on the choice, the fast directions; on Part B, from
Ananya's question). Captions can be switched off in the picture.

Timer: 6:00 (1.5 × the 4 minutes on the learning path, `TIMING.stageLimitS` in
`src/stage2/content.js`). It starts when Part A begins and stops at the closing;
Pause stops it with the sound and every wait. At 0, or with "Start again" in the
pause pop-up, the story starts again. `?limit=20` sets it in seconds for testing;
`?read=300` shortens how long feedback stays.

The practice step is a change from STAGE2-BUILD.md, which sends Ask again
straight into Part B. It uses the same controls as Stage 1: the microphone is
optional, the recording stays on the device and is discarded when the story
moves on, and nothing is scored.

Host integration (optional), set before the page's script loads:

```html
<script>window.lessonConfig = { nextActivityUrl: null, onComplete: null };</script>
```

Continue at the closing calls `onComplete` once if it is set, otherwise opens
`nextActivityUrl`, otherwise shows the handoff screen.

Regenerate voices: `RHUBARB=/path/to/rhubarb node scripts/make-stage2-audio.mjs`.
Check against the spec: `node tests/e2e/stage2-spec.mjs [base-url] [screenshot-folder]`
(server running at the repository root; the base defaults to
`http://localhost:5173/segment-3`).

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
- `ui.js`: the lesson frame (shared kit) and the HTML over the map (goal, stars,
  arrows, room boards, landmark labels, the portrait marker, the no-sound
  transcript, start and completion overlays).
- `game.js`: the route, the state machine, movement and the animation loop.

Layout: the shared lesson kit ([shared/lesson/README.md](../shared/lesson/README.md)).
The header has back, seven dots (one per decision: Start, Junctions 1 to 5, the
rooms), the title, Hint, Pause, Listen and the timer; the map fills the body.
The instruction panel says "Which way did the Senior say? Tap an arrow." (or
"Which room is Room 12? Tap its board."); the feedback bar says "That's it!" with
the direction, or "Not quite" with the reason (then Hint: the right arrow lights
up, the Senior's words for that stop appear and the directions are said again).
A second wrong try at a stop says "Here it is" and gives the right arrow a
dashed green edge. Listen replaces "Ask again"; "Start again" in the pause
pop-up replaces Reset. The game moves on by itself after each right choice.

Timer: 4:30 (1.5 × the 3 minutes on the learning path, `STAGE_LIMIT_S` in
`game.js`), from the first junction until Room 12 is chosen. Pause stops it and
freezes the voice, the walk and the camera. At 0 the game starts again.
`?limit=20` sets it in seconds for testing.

Route: START straight, J1 straight, J2 straight, J3 left (then on to J4 by
itself), J4 straight, J5 right, then Room 12. Wrong choices change nothing and
give the brief's exact feedback. Stars are milestones: entering the Classroom
Wing, reaching the rooms, choosing Room 12.

Ending: when Room 12 is chosen the camera closes in and follows Ananya to the
door (tracking), pans back along the dotted route to the whole building, comes
back in on the door as she walks through, and the screen goes black. The two
registration pictures then come up out of the black. Letterbox bars are on for
these shots and the goal is hidden. With reduced motion the pan is left
out: the screen goes black and the pictures follow. The timed camera move is
`glide()` in `camera.js`.

Host integration: `Continue` fires `window` event `game:complete` once. Set
`window.lessonConfig = { onComplete, nextActivityUrl }` to take over what happens
next; otherwise it returns to the learning path.

Regenerate the voices: `node scripts/make-stage3-audio.mjs`.
Acceptance check: `node tests/e2e/stage3-spec.mjs http://localhost:5173/segment-3`
(server running at the repository root).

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

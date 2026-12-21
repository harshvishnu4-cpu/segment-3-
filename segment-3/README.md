# Ask Again — interactive activity

> **Changed on 21 December 2026: Ananya goes into Room 12.** At the end of Stage 3 she opened the door and only stepped into the doorway, where she shrank and faded away: behind the door was just a picture. Room 12 is now a real small office behind the wall (the wall has a doorway; inside: floor, walls, a ceiling light, the registration desk with a computer and papers, a plant, the "Registration Office" sign). After the door swings open she walks through and up to the desk, the camera easing after her, and then the screen fades to the end pictures. Her ring under her fades as she goes; the half-seen walking buttons are hidden for the ending, and the header's Learn / Practise label is put away while it plays. See STAGE3-GAME.md; `tests/e2e/stage3-spec.mjs` checks that she ends inside, at the desk.

> **Changed on 21 December 2026: Learn or Practise, and the narrator's lips at the start.** Learners could not tell whether a part was to listen to or their turn: the header now has a label after the title, blue "Learn | Listen and watch" while the narrator or the story is told, green "Practise | Your turn" when it is the learner's turn (on phones the word only, in a row just under the header). Stage 1: Learn for her opening, her telling of each situation and her wrap-up; Practise from the scene to the question, the speaking practice and the clear reply. Stage 2: Learn for the opening, Part A, Part B and the closing; Practise for the choice and the speaking practice. Stage 3: Learn for the opening; Practise for the game. The label is `lesson.setMode()` (`shared/lesson/README.md`). Bug: arriving from the learning path (no Start needed), Stage 1's 16-second opening began before the narrator's pictures were ready, so it played as plain sound and her mouth stayed shut throughout; it now waits for them (a tenth of a second) and her lips move with her voice. Stage 3's Start likewise opens only once she is ready. `tests/e2e/narrator-activity.mjs` checks both.

> **Changed on 21 December 2026: bug fixes and polish.** Bugs: Stage 2's practise no longer shows an empty white answer card while Ananya's question plays on the whole picture; Stage 3's ending picture on an upright screen (phone) no longer has black bands above and below (the space is filled with the picture's own sky and floor colours); Stage 3's help line ("Hold an arrow…") is hidden while Ananya cannot be moved (walking in, the ending). Polish, keeping Segment 5's layout: each stage on the learning path has a round picture from its own story (`src/assets/art/path/stage1.webp`, `stage2.webp`, `stage3.webp`: the bus, the Senior and Ananya in the corridor, Ananya at Room 12's door) in place of the tilted line icon; the stage time reads "Practise · 10 min" (the "± 2" spread is gone); Stage 1's wrap-up and Stage 2's closing show the narrator on the plain page, not in the violet room. The home page's orbit is as `design.md` (6.1, 7.4) specifies and is unchanged. No other words changed.

> **Changed on 18 December 2026: Forward and Back.** Stage 3's up and down arrow buttons are called Forward and Back (Forward walks Ananya up the map, into the picture; Back toward the camera). The first Hint says "Go straight first. Hold Forward." and the Hint for the first right says "… so her right is forward. Press Forward there."

> **Changed on 18 December 2026: Stage 3's camera never turns.** It sat behind Ananya and swung round every time she turned, with Walk, Turn left, Turn round and Turn right buttons; many learners did not know what to press. Now the camera always looks up the map (from behind and just above her, sliding along to keep her in view), and the buttons are arrows: Up, Left, Down, Right. Holding one walks her that way on the screen; a quick tap turns her to face it; the arrow keys, W A S D and dragging on the map do the same. While she walks along a corridor that runs left to right, the walls and furniture between the camera and her are cut away (the floor stays). New words: the narrator's how-to line ("Now guide Ananya. Press and hold an arrow to walk her that way. On a keyboard, use the arrow keys.", recorded again with the same voice, with its word times), the help line under the game, the first Hint ("Go straight first. Hold Up.") and the Hint for the first right ("… Ananya is walking left, so her right is up. Press Up there."), which lights Up. On an upright phone the arrows are in the order Left, Up, Down, Right, and the sound button no longer covers Left while a message shows. See STAGE3-GAME.md, "How to play".

> **Changed on 18 December 2026: Stage 2 uses Stage 1's narrator layouts.** Its opening is told as Stage 1's situations: the narrator on the left, the corridor on the right, her words under it in the see-through box; then the picture grows into Part A. The closing is as Stage 1's end (the narrator in the middle, her caption at the foot), and the "Well done!" card is in the middle of the screen, bigger, with no violet scene behind it (as Stage 1's).

> **Changed on 18 December 2026: situations told beside their picture; see-through subtitles.** Stage 1: after her opening (alone in the middle) the narrator moves to the left and the bus picture comes in on the right; she tells each situation there, her words under the picture, then the picture grows into the stage and the dialogue begins (the market and the phone likewise). Every subtitle (the narrator's words, the captions over the scenes, Stage 2's caption line) is in a frosted, see-through box.

> **Changed on 17 December 2026: review, round 3.** Narration: in every stage the narrator speaks alone in the middle of the screen, her words in a white caption at the foot and the phrase box beside her head; the scene is not on screen with her. When she has told a situation (Stage 1) or finished the opening (Stages 2, 3) she goes, the picture comes in small in the middle, then grows into the stage. Stage 1: no phrase box during "Let us practise until it comes easily."; after the learner's turn, "Sorry, could you say that again?" is shown on the whole scene with the learner puzzled for a moment before the clear reply; the launch cover ("Situation 2 of 3 · At the market") between the examples; the market's second speaker is a stranger (narrator: "You are in a busy market looking for a chemist. You ask a stranger for directions.", recorded again with its lip sync and word times); at the end the narrator stands in the middle; the "Well done" screen has Swiftee and the words only. Stage 2: captions at the foot in the white caption, with no "Senior:" label, and never repeating a speech box; Ananya's question plays on the whole picture before the learner's turn. Not changed: the stranger's own words are those in the market video ("Go past the temple, turn right, third shop."); the review's "It is the third shop." needs a new video clip.

> **Changed on 17 December 2026: narrator-first openings in Stages 2 and 3.** As in Stage 1, the opening of Stage 2 and of Stage 3 shows only the narrator while she speaks (her words on the right where the picture will be); when she has finished, the corridor picture comes into its place beside her, then grows into the stage. No words changed.

> **Changed on 17 December 2026: the narrator tells each situation on screen.** Stage 1: before each situation (bus, market, phone) the narrator tells it herself, big on the left with her lips moving to her voice, the situation's picture on the right and her words under it; when she has finished, the picture grows into the middle and the dialogue begins (before, her voice played over the scene once it had already grown). After her opening, the bus picture comes in beside her for this. The learner in the scene says "Sorry, could you say that again?" once, before the learner's turn (it was said again before the clear reply). Stage 2: the Senior's and Ananya's speech boxes are the same box as Stage 1's (Outfit 600 at 1.5% of the picture, as wide as the words). No words changed.

> **Changed on 17 December 2026: Stage 1's opening, narrator first.** In Stage 1's opening the narrator now sets the scene alone (as in the earlier narrator-only opening): her words are on the right where the picture will be. When she has finished, the bus picture comes into that place, she goes, and it grows into the bus scene as before. No words changed.

> **Changed on 17 December 2026: Segment 5's margins on every screen size.** Segment 3 matched Segment 5 only at 1280 × 720; on other windows it kept a 1020 px column, so its margins were wider than Segment 5's on bigger screens (200 px a side at 1440 against 120) and narrower on smaller ones (20 against 96 at 1024). It now follows Segment 5's rules: 120 px side margins (9.375% of the width on narrower windows), and on big screens the header, question bar, cards, feedback sheet and learning path grow with the window (Segment 5's `--uz`, 1.13 at 1440 × 900). Story pictures reach into the margins as Segment 5's do, and the opening's picture, words and narrator are placed in Segment 5's frame. No words changed. See `shared/lesson/README.md`, section 8, "Every window size".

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
    autoplay: true,      // host already has a user gesture: no Start in the opening scene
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

- **Opening scene**: the narrator stands big on the left; the bus picture (the
  first situation) sits on the right in a white frame with her words under it,
  the word she is saying lightly marked. Start is there only when the browser
  needs a tap for sound. When she has said both intro lines she slides away and
  the bus picture zooms into the stage, where the bus situation begins (there is
  no Start after her intro any more).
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
  Start in the opening scene (only when the browser needs a tap for sound); the
  mic, "Hear my try" and Done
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

Flow: opening scene (the narrator on the left, the corridor picture on the right
with her words under it; the picture then zooms into Part A) → Part A (fast
directions, fragment captions) → Guess / Ask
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
time to be read (`readTime`). Kept: Start in the opening scene when the
browser needs a tap for sound, the mic with "Hear my try" and Done (a finished recording also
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

A listening game in a 3D school corridor, in `stage3.html`, `src/stage3/` and
`src/styles/stage3.css`. The learner hears the Senior's directions, then walks
Ananya to Room 12 with the arrow keys, four on-screen buttons, or by dragging on
the map. The camera never turns: it looks up the map, and each arrow walks her the
way it points on the screen.

- How the game works, how to play, its files and how it differs from the design
  it was built from: [STAGE3-GAME.md](STAGE3-GAME.md).
- How it was made (the tools, Claude and ChatGPT, the rounds of feedback):
  [STAGE3-HOW-IT-WAS-MADE.md](STAGE3-HOW-IT-WAS-MADE.md).
- The design it was built from (route, every word, colours, signs, ending):
  [STAGE3.md](STAGE3.md). That file still describes the earlier tap-an-arrow
  version, which this game replaced on 10 December 2026.

It uses the shared lesson layout like the other stages (`shared/lesson/`):

- **Opening scene**: the narrator on the left, the corridor (a still of the game
  as it begins) in a white frame on the right, her line under it, and Start.
  She speaks, slides away, and the picture zooms into the game card. Then the
  Senior gives the directions.
- **Header**: Back, seven progress dots (the six turnings and the doors), the
  title, Hint, Pause, Listen and the timer.
- **Instruction panel**: "Listen to the Senior's directions.", then "Walk Ananya
  to Room 12. Follow the Senior's directions.", then "Which door is Room 12?
  Walk Ananya up to it." at the doors.
- **Body**: the game in a white card on the left; on the right a card with the
  four walking buttons (laid out like the arrow keys) and Ask again. On an
  upright phone the moves card is one row under the game.
- **Feedback bar**: "That's it!" for a right turning, "Not quite" and the reason
  for a wrong one, "Here it is" from the second wrong try on the same turning
  (then the walking button to press lights up). Hint appears after a wrong try:
  it puts a hint in the bar and lights up the button to press (at the doors,
  Room 12's board).
- **Pause** stops her, the voices, the camera and the timer; its "Start again"
  is the old Reset. **Listen** plays the narrator's latest line again; **Ask
  again** plays the Senior's directions.
- **Timer**: 4:30 (1.5 × the 3 minutes on the learning path, `LIMIT_S` in
  `src/stage3/game.js`; `?limit=<seconds>` for testing). It starts when the
  learner takes over and stops when Room 12 is chosen. At 0, "Time is up" starts
  the game again from the directions.
- **End**: the two ending pictures and the end card take the whole width.

In Segment 3: Back goes to the learning path; Continue on the end card marks the
stage done (`markDone` in `src/path/stages.js`), fires the `window` event
`game:complete` once and goes to the learning path. Set
`window.lessonConfig = { onComplete, nextActivityUrl, exitUrl }` to change that.
Arriving from the learning path, its launch cover lifts away.

Voices: the 20 recorded clips in `src/assets/audio/stage3/`, listed in
`clips.json` there. A line with no clip is read by the device's own voice.
Footsteps and the door sound are made in the browser (`src/stage3/sfx.js`).
Regenerate the voices: `node scripts/make-stage3-audio.mjs`, then check that
`clips.json` still lists every file.

Source art (the generated sprite rows, prop sheets and full-size ending
pictures; not needed to run the game): `assets-source/stage3-map-game/`. The
theme picture the art was drawn from: `references/stage3/theme.png`.

Tests (server running at the repository root): `npm run test:stage3` runs
`tests/e2e/stage3-spec.mjs` (the opening scene, the whole route with every
wrong turning, Hint and "Here it is", "Start again", Pause, the timer and "Time
is up", Ask again, the walking buttons, drag, reduced motion, phone sizes,
"No 3D", and the Segment 3 links: voices, launch cover, Back, Continue) and
`tests/e2e/door-action-spec.mjs` (Ananya opening Room 12's door). Page options:
`?nosound`, `?reduced`, `?no3d`; in the console, `stage3.jump('J4')` jumps to a
stop (`START`, `J1` to `J5`, `ROOMS`, `done`).

## Learning path

`path.html` is the hub for moving between stages (design.md 6.2): a winding map
with one round button per stage. `src/path/path-core.js` and `src/styles/path.css`
are written so another segment's path page can use them too. To add a stage, edit `src/path/stages.js`.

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

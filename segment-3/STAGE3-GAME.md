# Find Room 12 (Segment 3 · Stage 3)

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

A listening game. The learner hears a senior student's directions once ("Go straight. Take the second left. Then take the first right. Look for Room 12.") and then walks Ananya through a college corridor to Room 12. The camera never turns: it always looks up the map from behind and above her and slides along to keep her in view, and each arrow walks her the way it points on the screen. (Until 18 December 2026 it sat behind her and turned with her, and Left and Right turned her; many learners did not know what to press, so the turning camera was taken out.)

Built with three.js (the map and Ananya), GSAP (motion) and plain HTML, CSS and JavaScript. There is no build step.

This game was made in its own folder and moved into Segment 3 on 10 December 2026, replacing the earlier tap-an-arrow version. How it was made: [STAGE3-HOW-IT-WAS-MADE.md](STAGE3-HOW-IT-WAS-MADE.md).

## Run it

The page uses JavaScript modules, so it must be served, not opened as a file. From the repository root:

```
python3 -m http.server 5173
```

Then open <http://localhost:5173/segment-3/stage3.html>, or the learning path at <http://localhost:5173/segment-3/path.html>.

## How to play

- **The opening scene:** the narrator stands on the left with a still of the corridor in a frame on the right and her line under it. Press Start; she speaks, slides away, and the picture zooms into the game. Then the Senior gives the directions.
- **Arrow buttons:** four buttons in the card to the right of the game, laid out like the arrow keys: Forward on top; Left, Back and Right below (on an upright phone, one row: Left, Forward, Back, Right). Forward walks her up the map, into the picture, and Back toward the camera; Left and Right walk her across the screen. Hold one and Ananya walks that way; let go and she stops. A quick tap turns her to face that way.
- **Keyboard:** the arrow keys (or W, A, S, D) do the same. The matching button lights up.
- **Drag:** press anywhere on the map and drag, like a joystick: she walks the way it is pushed (up, down, left or right, whichever is most).
- **Her left and right:** the directions are hers. Walking up the map her left is Left; along the Classroom Wing she walks left, so the first right (her right) is Forward. The Hint for that turning says so and lights the Forward button.
- **The cut-away:** while she walks along a corridor that runs left to right, the walls, frames and furniture between the camera and that corridor are not drawn (the floor is), so nothing crosses her. It slides in as she steps out of the main corridor.
- **The guide:** once the Senior has given the directions, the buttons pop up one by one. The guide goes when she has walked a little, comes back if the learner does nothing for 10 seconds, and shows again after "Start again".
- **Ask again** (under the walking buttons) replays the Senior's directions. **Listen** (in the header) plays the narrator's latest line again. **Pause** stops everything; its **Start again** starts over from the directions.
- A wrong turning costs nothing: Ananya is stopped, the reason is shown in the feedback bar ("Not quite") and spoken, and she is walked back to the junction and turned to face the way she came. **Hint** appears: it puts a hint in the feedback bar and lights up the walking button to press. From the second wrong try on the same turning the bar says "Here it is" and, once she is back, that button lights up by itself.
- Walk up to a room door to choose it. (After two wrong doors, Room 12's board lights up.)
- **Timer:** 4:30, in the header. It starts when the learner takes over and stops when Room 12 is chosen. At 0, "Time is up" starts the game again from the directions.

## In Segment 3

| What | Where |
|---|---|
| Back (top left) | Goes to the learning path, `path.html` |
| Continue (end card) | Marks the stage done on the learning path (`markDone('stage3')` from `src/path/stages.js`), fires the `window` event `game:complete` once with `{ gameId: 'find-room-12', stars }`, and goes to the learning path |
| Arriving from the learning path | Its navy launch cover ("Stage 3", "Find Room 12") lifts away (`liftCover` in `src/ui/motion.js`). With reduced motion it is never shown |
| Screen | The shared lesson kit's formats layout (`shared/lesson/README.md`, section 7), grid G3: header with Back, seven dots (the six turnings and the doors), the stage icon, the title, Hint, Pause, Listen and the timer; the navy board line ("Your task", the instruction, Ask again); the task line (how to move); the game across the whole width with the walking buttons floating in its bottom-right corner; feedback in the toast at the top. It begins with the layout's opening scene |
| Offline | `src/offline.js` registers the segment's service worker; `sw.js` lists every file of the game (`node tools/refresh-file-lists.mjs`) |
| Dev menu | Jumps to Start, Junctions 1 to 5, the rooms and the end (`dev/dev-menu.js`, key `s3-3`) |
| Learning path card | "Play · 3 ± 1 min", "7 turns to choose" and "4½ min time limit" (`fact` in `src/path/stages.js`; the limit is 1.5 × the minutes) |
| Timer | 270 seconds (`LIMIT_S` in `src/stage3/game.js`); `?limit=20` sets it in seconds for testing |
| Host page | `window.lessonConfig = { onComplete, nextActivityUrl, exitUrl }` changes what Continue and Back do |

Since 10 December 2026 the game sits in the shared lesson layout, like every other stage. Its 3D view, walking, route checks, door and ending are unchanged; what changed is the frame around it (no black top bar, no Reset or Ask again over the map, no green and red messages over the map: they are in the header, the moves card and the feedback bar).

## What differs from STAGE3.md

[STAGE3.md](STAGE3.md) describes the earlier version, where the learner taps an arrow at each junction. This game keeps its route, words, layout, colours, stars, signs and ending, with these changes:

| Change | Detail |
|---|---|
| Ananya is walked freely | No arrow buttons. The game checks each turning as she walks into it. The six junction checks and the three doors are the same seven decisions. |
| Camera | STAGE3.md has a camera that looks down from the south and never turns. Here it also never turns (since 18 December 2026; before, it sat behind Ananya and turned with her), but it is low, just above head height, with perspective, behind (south of) her, and slides along with her; in a left-to-right corridor the near side is cut away. It always stays under the ceiling: there is no view of the building from above, before "Start", at the doors or in the ending. Near the three doors it stops at the mouth of the room corridor and looks north, so all three doors are in sight. |
| The last corridor is wider | The corridor leading to the room doors is five tiles wide (three in STAGE3.md), so all three doors can be seen from inside it. |
| No pull-back in the ending | STAGE3.md pulls the camera back to show the whole building and the dotted route. Here the ending goes from the door turning green straight to the door opening. |
| A real indoor corridor | STAGE3.md has low walls (0.8) seen from above. Here the walls are full height (3.0) with a skirting and a wood trim line, and there is a ceiling with light panels and pools of light on the floor. Every turning has a framed opening: a wood beam across the top and a post each side. Doors, windows, notice boards, the clock, certificates, lockers, a trophy cabinet, a water cooler, bins and plants are pictures drawn in the theme's style. Walls, ceiling and wall pictures are drawn on their inside face only, so the camera looks straight in when it is behind a wall (as it is at the start, just outside the south wall). |
| Sizes | Ananya is 1.6 units tall and doors are 1.08 × 2.08, so a 2.4-wide corridor reads as a corridor. |
| Sound effects | Footsteps as she walks and a door sound as Room 12 opens. STAGE3.md has no sound effects. |
| Room 12's door opens | Ananya reaches out and pushes as the door swings open on its hinge into Room 12, a small office behind the wall (floor, walls, ceiling light, the registration desk with a computer and the office's sign); she walks through the doorway and in, up to the desk, while the camera eases after her (it stays in the corridor); then the screen fades to the end pictures. The walking buttons are hidden for the ending. (Until 21 December 2026 the room was only a picture in the doorway, and she faded away as she stepped into it.) Reduced motion skips the gesture. STAGE3.md has her fade out at a shut door. |
| Walking buttons and a guide | Four buttons with their words, and a guide that pops them up, described under "How to play". STAGE3.md has neither. |
| Ananya is a full-body animated character | Front, side and back views, standing and walking, in place of the round face portrait. |
| Doors are taller | 2.4 units for room doors and 2.2 for side doors (1.5 and 1.3 in STAGE3.md), so they read as doors beside a full-body character. |
| Room boards are labels | They are not buttons. They appear when she reaches the doors. |
| Praise does not stop her | A green message appears at once; its spoken line waits for any line already playing. |
| The lesson layout | The kit's formats layout, grid G3: the header (dots, the stage icon, Hint, Pause with "Start again", Listen, the timer), the navy board line with the instruction and Ask again, the task line, and the game across the whole width. The walking buttons float in the game's bottom-right corner (under the game on an upright phone, beside it on a phone held sideways); feedback is the toast at the top. The stage begins with the opening scene. |

## Sound

The narrator's opening line (`intro.mp3`) is played by the narrator herself in the opening scene, lip-synced from its loudness (it has no cue file); if it cannot play, the game's own voice player says it. Every other line plays its recorded clip from `src/assets/audio/stage3/` (`intro.mp3`, `directions.mp3`, `ok-start.mp3` and so on: the line ids in `LINES` in `src/stage3/game.js`, the same names as section 3.2 of STAGE3.md). The clips are listed by name in `clips.json` in the same folder; a clip that is not listed is not tried. They are AI voices made with ElevenLabs by `scripts/make-stage3-audio.mjs` (narrator "Samayra", Senior "Dev Shah", Ananya "Saavi"), not approved voiceover.

A line with no clip is read by the device's own speech voice (English, India, where the device has one). If a device has no speech voice either, the game carries on with the on-screen words and shows the directions as a transcript.

### Sound effects

Footsteps and the door sound are made in the browser by `src/stage3/sfx.js`, so they need no files. To use recordings instead, put `footstep.mp3` and/or `door-open.mp3` in `src/assets/audio/stage3/` and add their names to `clips.json`.

## Files

Paths are from `segment-3/`.

| Path | What it holds |
|---|---|
| `stage3.html` | The page (it also loads `narrator.js`, the narrator for the opening scene) |
| `src/stage3/game.js` | The route, the words, the hints, the state, the flow (opening scene, directions, play, ending), walking, Pause, the timer, completion, and the links to the learning path |
| `src/stage3/map.js` | The plan, the places, the colours; builds the 3D corridor (walls, ceiling, lights, windows, doors, furnishings) |
| `src/stage3/player.js` | Ananya's sprite, floor ring and shadow |
| `src/stage3/input.js` | Keyboard, the arrow buttons and drag-to-walk (each walks her the way it points on the screen) |
| `src/stage3/camera.js` | The third-person camera: follow, timed glide, map position to screen position |
| `src/stage3/audio.js` | One voice at a time: clip, then device voice, then silence; Pause holds it |
| `src/stage3/sfx.js` | Footsteps and the door sound |
| `src/stage3/ui.js` | The lesson layout around the game (`createLesson` with `format: 'formats'`), the board line, the task line, the game and everything over the map, and the floating walking buttons |
| `src/styles/stage3.css` | Styles: the two cards, the walking buttons, the map's signs and boards, the ending and the launch cover (it loads `shared/lesson/lesson.css` first) |
| `src/assets/art/stage3/` | Ananya's sprite sheet (`ananya-sheet.webp`, `ananya.json`), her six-frame reach-and-push strip for the door (`ananya-door.webp`), the two ending pictures, and `props/` (door, window, lockers and the other corridor pictures) |
| `src/assets/audio/stage3/` | The 20 recorded lines and `clips.json` |
| `lib/` | three.js r187 and GSAP 3.15.1, stored locally and shared with the rest of Segment 3 |
| `assets-source/stage3-map-game/` | Source of the generated art: the sprite-gen run for Ananya, the prop sheets and the full-size ending pictures. Not needed to run the game |
| `references/stage3/theme.png` | The theme picture the art was drawn from |
| `docs/stage3/` | The design note and plan for the door-opening animation |
| `tests/e2e/stage3-spec.mjs` | Acceptance test |
| `tests/e2e/door-action-spec.mjs` | Test for Ananya opening the door: reach before the swing, push during it, Reset, reduced motion, and a missing picture |

To change a feedback sentence, edit `LINES` in `game.js` (and make its clip again). To change how far behind or above her the camera sits, edit `chaseView()` in the same file. To change where a turning is checked, edit `PASSES` and `WRONG` in the same file. To change the building, edit `RECTS`, `NODES`, `ROOMS` and `SIGNS` in `map.js`.

## Test

With the server running at the repository root, from `segment-3/`:

```
npm install
npm run test:stage3
```

The tests drive an installed Google Chrome through Playwright. The main test checks the opening scene, walks the whole route with every wrong option on the way (with Hint and "Here it is"), then checks "Start again" at awkward moments, Pause, the timer and "Time is up", Ask again, the walking buttons and their guide, drag-to-walk, reduced motion, two phone sizes, the "No 3D" screen, and the Segment 3 links: the recorded voices, the launch cover, Back and Continue.

Page options for testing: `?nosound` (no voices, short waits), `?reduced` (reduced motion), `?no3d` (the "No 3D" screen), `?limit=20` (the timer in seconds). In the browser console, `stage3.jump('J4')` jumps to a stop (`START`, `J1` to `J5`, `ROOMS`, `done`).

## Art and licences

- Ananya's sprites, the two ending pictures and the corridor props were generated with GPT from `references/stage3/theme.png`, using the sprite-gen skill. QA notes are in `assets-source/stage3-map-game/sprites/ananya/qa-notes.md` and `assets-source/stage3-map-game/props/qa-notes.md`.
- Fonts: Outfit (SIL Open Font Licence, `src/assets/fonts/outfit/OFL.txt`) and Switzer (Fontshare licence, `src/assets/fonts/switzer/FFL.txt`).
- three.js is MIT licensed (`lib/three.LICENSE.txt`). GSAP is under GreenSock's standard licence.

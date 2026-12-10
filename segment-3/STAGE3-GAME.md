# Find Room 12 (Segment 3 · Stage 3)

A listening game. The learner hears a senior student's directions once ("Go straight. Take the second left. Then take the first right. Look for Room 12.") and then walks Ananya through a college corridor to Room 12. The camera sits behind her (third person) and turns with her, so "left" and "right" on screen are her own left and right.

Built with three.js (the map and Ananya), GSAP (motion) and plain HTML, CSS and JavaScript. There is no build step.

This game was made in its own folder and moved into Segment 3 on 10 December 2026, replacing the earlier tap-an-arrow version. How it was made: [STAGE3-HOW-IT-WAS-MADE.md](STAGE3-HOW-IT-WAS-MADE.md).

## Run it

The page uses JavaScript modules, so it must be served, not opened as a file. From the repository root:

```
python3 -m http.server 5173
```

Then open <http://localhost:5173/segment-3/stage3.html>, or the learning path at <http://localhost:5173/segment-3/path.html>.

## How to play

- **Walking buttons:** four round icon buttons at the bottom of the game: Turn left, Walk, Turn right, Turn round. Hold one to move her.
- **Keyboard:** Up arrow (or W) walks her the way she faces. Left and Right (A, D) turn her. Down (S) turns her around. The matching button lights up.
- **Drag:** press anywhere on the map and drag, like a joystick: push up to walk, sideways to turn, pull back to turn round.
- **The guide:** once the narrator has set the scene and the Senior has given the directions, the buttons pop up one by one with a caption each and one line of help. The guide goes when she has walked a little, comes back if the learner does nothing for 10 seconds, and shows again after Reset.
- **Ask again** replays the Senior's directions. **Reset** starts over.
- A wrong turning costs nothing: Ananya is stopped, the reason is shown and spoken, and she is walked back to the junction and turned to face the way she came.
- Walk up to a room door to choose it.

## In Segment 3

| What | Where |
|---|---|
| Back (top left) | Goes to the learning path, `path.html` |
| Continue (end card) | Marks the stage done on the learning path (`markDone('stage3')` from `src/path/stages.js`), fires the `window` event `game:complete` once with `{ gameId: 'find-room-12', stars }`, and goes to the learning path |
| Arriving from the learning path | Its black launch cover ("Stage 3", "Find Room 12") lifts away into the top bar (`liftCover` in `src/ui/motion.js`). With reduced motion it is never shown |
| Offline | `src/offline.js` registers the segment's service worker; `sw.js` lists every file of the game (`node tools/refresh-file-lists.mjs`) |
| Dev menu | Jumps to Start, Junctions 1 to 5, the rooms and the end (`dev/dev-menu.js`, key `s3-3`) |
| Learning path card | "Play · 3 ± 1 min", "7 turns to choose", "3 stars to earn". No time limit is shown, because this game has no timer (`facts` in `src/path/stages.js`) |
| Host page | `window.lessonConfig = { onComplete, nextActivityUrl, exitUrl }` changes what Continue and Back do |

The game keeps its own look (a black top bar, its own Reset and Ask again buttons). It does not use the shared lesson layout in `shared/lesson/`, so it has no progress dots, Hint, Pause or stage timer.

## What differs from STAGE3.md

[STAGE3.md](STAGE3.md) describes the earlier version, where the learner taps an arrow at each junction. This game keeps its route, words, layout, colours, stars, signs and ending, with these changes:

| Change | Detail |
|---|---|
| Ananya is walked freely | No arrow buttons. The game checks each turning as she walks into it. The six junction checks and the three doors are the same seven decisions. |
| Third-person camera | STAGE3.md has a camera that looks down from the south and never turns. Here it sits behind Ananya, just above head height, with perspective, and turns with her. It always stays inside the corridor, under the ceiling: there is no view of the building from above, before "Start", at the doors or in the ending. Near the three doors it stops at the mouth of the room corridor and looks north, so all three doors are in sight. |
| The last corridor is wider | The corridor leading to the room doors is five tiles wide (three in STAGE3.md), so all three doors can be seen from inside it. |
| No pull-back in the ending | STAGE3.md pulls the camera back to show the whole building and the dotted route. Here the ending goes from the door turning green straight to the door opening. |
| A real indoor corridor | STAGE3.md has low walls (0.8) seen from above. Here the walls are full height (3.0) with a skirting and a wood trim line, and there is a ceiling with light panels and pools of light on the floor. Every turning has a framed opening: a wood beam across the top and a post each side. Doors, windows, notice boards, the clock, certificates, lockers, a trophy cabinet, a water cooler, bins and plants are pictures drawn in the theme's style. Walls, ceiling and wall pictures are drawn on their inside face only, so the camera looks straight in when it is behind a wall (as it is at the start, just outside the south wall). |
| Sizes | Ananya is 1.6 units tall and doors are 1.08 × 2.08, so a 2.4-wide corridor reads as a corridor. |
| Sound effects | Footsteps as she walks and a door sound as Room 12 opens. STAGE3.md has no sound effects. |
| Room 12's door opens | Ananya reaches out and pushes as the door swings open on its hinge into a lit office, then walks through it. Reduced motion skips the gesture. STAGE3.md has her fade out at a shut door. |
| Walking buttons and a guide | Four icon buttons and a captioned guide, described under "How to play". STAGE3.md has neither. |
| Ananya is a full-body animated character | Front, side and back views, standing and walking, in place of the round face portrait. |
| Doors are taller | 2.4 units for room doors and 2.2 for side doors (1.5 and 1.3 in STAGE3.md), so they read as doors beside a full-body character. |
| Room boards are labels | They are not buttons. They appear when she reaches the doors. |
| Praise does not stop her | A green message appears at once; its spoken line waits for any line already playing. |
| Its own frame | A black top bar with Back and the title, and Reset and Ask again on the map, instead of the shared lesson layout (header with dots, Hint, Pause, Listen and the timer) that STAGE3.md describes. There is no stage timer. |

## Sound

Each line plays its recorded clip from `src/assets/audio/stage3/` (`intro.mp3`, `directions.mp3`, `ok-start.mp3` and so on: the line ids in `LINES` in `src/stage3/game.js`, the same names as section 3.2 of STAGE3.md). The clips are listed by name in `clips.json` in the same folder; a clip that is not listed is not tried. They are AI voices made with ElevenLabs by `scripts/make-stage3-audio.mjs` (narrator "Samayra", Senior "Dev Shah", Ananya "Saavi"), not approved voiceover.

A line with no clip is read by the device's own speech voice (English, India, where the device has one). If a device has no speech voice either, the game carries on with the on-screen words and shows the directions as a transcript.

### Sound effects

Footsteps and the door sound are made in the browser by `src/stage3/sfx.js`, so they need no files. To use recordings instead, put `footstep.mp3` and/or `door-open.mp3` in `src/assets/audio/stage3/` and add their names to `clips.json`.

## Files

Paths are from `segment-3/`.

| Path | What it holds |
|---|---|
| `stage3.html` | The page |
| `src/stage3/game.js` | The route, the words, the state, the flow, walking, completion, and the links to the learning path |
| `src/stage3/map.js` | The plan, the places, the colours; builds the 3D corridor (walls, ceiling, lights, windows, doors, furnishings) |
| `src/stage3/player.js` | Ananya's sprite, floor ring and shadow |
| `src/stage3/input.js` | Keyboard, the walking buttons and drag-to-walk (walk forward, turn, turn around) |
| `src/stage3/camera.js` | The third-person camera: follow, timed glide, map position to screen position |
| `src/stage3/audio.js` | One voice at a time: clip, then device voice, then silence |
| `src/stage3/sfx.js` | Footsteps and the door sound |
| `src/stage3/ui.js` | All the HTML over the map |
| `src/styles/stage3.css` | Styles, including the learning path's launch cover |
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

The tests drive an installed Google Chrome through Playwright. The main test walks the whole route with every wrong option on the way, then checks Reset at awkward moments, Ask again, the walking buttons and their guide, drag-to-walk, reduced motion, two phone sizes, the "No 3D" screen, and the Segment 3 links: the recorded voices, the launch cover, Back and Continue.

Page options for testing: `?nosound` (no voices, short waits), `?reduced` (reduced motion), `?no3d` (the "No 3D" screen). In the browser console, `stage3.jump('J4')` jumps to a stop (`START`, `J1` to `J5`, `ROOMS`, `done`).

## Art and licences

- Ananya's sprites, the two ending pictures and the corridor props were generated with GPT from `references/stage3/theme.png`, using the sprite-gen skill. QA notes are in `assets-source/stage3-map-game/sprites/ananya/qa-notes.md` and `assets-source/stage3-map-game/props/qa-notes.md`.
- Fonts: Outfit (SIL Open Font Licence, `src/assets/fonts/outfit/OFL.txt`) and Switzer (Fontshare licence, `src/assets/fonts/switzer/FFL.txt`).
- three.js is MIT licensed (`lib/three.LICENSE.txt`). GSAP is under GreenSock's standard licence.

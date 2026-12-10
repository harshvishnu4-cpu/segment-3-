# Lesson kit: the screen layout every stage shares

Every stage in Segment 3 and Segment 7 uses this one layout, Segment 3's
walking game (Stage 3, Find Room 12) included. It follows the
"Segment 6 · Finding Information" design guide: navy frame, white cards, the
instruction on top, the visual on the left and the answers on the right, a
feedback bar at the bottom, and no Next buttons.

Files:

| File | What it is |
|---|---|
| `lesson.css` | The layout, colours and parts. Loaded first by `segment-3/src/styles/design.css` and `segment-7/src/styles.css`. Every class starts with `lk-`. |
| `lesson.js` | `createLesson(app, options)`: builds the header, instruction panel, body, feedback bar and pop-ups, runs the timer, and shows the opening scene. |

## 1. The screen

```
┌──────────────────────── navy frame #0E1A40, 10 px ─────────────────────────┐
│ ┌──────────────── light panel #F3F4F6, corners 28 ─────────────────────┐ │
│ │ (‹)  ● ● ▬ ○ ○  Stage title                 [💡 Hint] (❚❚) (🔊) ◠ 4:12│ │ header, 64 high
│ │ ┃ Instruction: the question or what to do                            │ │ instruction panel
│ │ ┌──────── visual card ─────────┐ ┌──────── answers card ───────────┐ │ │
│ │ │ picture / sentence / chat    │ │ options, boxes, the mic        │ │ │ body
│ │ └──────────────────────────────┘ └─────────────────────────────────┘ │ │
│ │ ✓ That's it!  the reason            (space always kept, 66 high)     │ │ feedback bar
│ └──────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘
```

- **Header**: back to the learning path, one progress dot per question (done
  green, current a long navy bar), the stage title, then Hint (only after a
  first wrong try), Pause, Listen (plays the current line again) and the timer.
- **Instruction panel**: only the instruction text. No "1 of 4", "Check",
  "Practice" or "Not graded" chips; the dots show progress.
- **Body**: the stage's own content. Question screens use two white cards:
  the visual on the left, the answers on the right (`.lk-cols` + `.lk-card`).
  Story and scene screens keep their 16:9 picture in the body.
- **Feedback bar**: green with a tick, "That's it!" and the reason; amber with
  a bulb, "Not quite" (first wrong try) or "Here it is" (the answer is shown).
  Its space is always kept, so the screen never jumps.
- On a narrow screen (portrait phone) the two cards stack, the dots hide and
  Hint shows only its bulb.

## 2. Colours, type, shape

| Token | Hex | Use |
|---|---|---|
| `--lk-navy` | `#0E1A40` | frame, primary buttons, text on cards |
| `--lk-bg` | `#F3F4F6` | inside the panel |
| `--lk-card` | `#FFFFFF` | every container |
| `--lk-accent` | `#3557C5` (`#1F4FD8`) | selected, focus ring, the instruction edge, links |
| `--lk-good` on `--lk-good-soft` | `#136C3E` on `#DCF6E6` | right answer, ticks |
| `--lk-fix` on `--lk-fix-soft` | `#A3610C` on `#FDF2DF` | not quite, hints |
| `--lk-mark` / `--lk-mark-2` | `#FFF1A8` / `#FFE08A` | highlighted words, the Hint button |
| `--lk-muted` | `#6A7080` | labels |
| `--lk-done` | `#2FAE62` | done dots |

- Font: Outfit only (weights 500 to 750). Instruction 20 px / 600; title
  19 px / 700; feedback 17 px, its first words 19 px / 750; buttons 17 px / 700.
- Corners: 28 px panels and pop-ups, 20 px cards, 14 px buttons and options.
- Shadows: soft only (`--lk-shadow`). No solid "lip" under buttons or cards.
- Answer options: white, 2 px `#E3E6EC` edge; hover and selected blue; wrong
  amber; right green; the answer shown after two misses has a dashed green edge.
- A button that is off (disabled) is shown at 45 % opacity.
- Nothing is ever red except the recording light.

## 3. How the stages behave

| Rule | What happens |
|---|---|
| Timer | Per stage, in the header. It starts after the opening, stops while paused or the page is hidden, turns amber in the last 30 seconds, and at 0 shows "Time is up" with "Start again", which restarts the stage. Each stage's limit is 1.5 times the minutes on its learning path, kept in one constant in the stage, and `?limit=20` (seconds) overrides it for testing. |
| Pause | Stops the timer, the sound and any wait to move on. Pop-up: "Resume", "Start again", "Back to the learning path". Leaving the tab pauses too. Escape resumes. |
| Listen | Plays the current line again (the question, the narrator's line, the speaker's line). Greyed out when there is nothing to play. |
| Hint | Appears after the first wrong try. It points at the key word, line or thing and puts the hint in the feedback bar. |
| Wrong tries | First wrong: "Not quite" with why, and Hint appears. Second wrong: "Here it is" with the answer and the reason. |
| No Next buttons | A screen moves on by itself once the narration ends or the feedback has had time to be read (`readTime(text)`: 2.6 to 9 seconds). |
| Start | A stage may keep one Start button on its first screen when sound needs a tap to begin: it sits in the opening scene, under the picture. The end card keeps its way out (next stage, play again). |
| Opening scene | Every stage begins with it (section 4). The timer starts only after it. A stage opened at a later part (a jump from the dev menu) skips it. |
| Recording | The microphone button and "Done" (which ends a recording) stay; after a recording the stage moves on by itself. |

## 4. Using it in a stage

```js
import { createLesson, readTime } from '../../shared/lesson/lesson.js';

const lesson = createLesson(document.getElementById('app'), {
  title: 'Words Around the Word',
  backUrl: '../path.html',
  steps: 5,            // progress dots
  timeLimit: 12 * 60,  // seconds; 0 hides the timer
  onPause: () => audio.stop(),
  onResume: () => {},
  onListen: () => playCurrentLine(),
  onHint: () => showHint(),
  onTimeUp: restartStage,
  onRestart: restartStage, // optional: "Start again" in the pause pop-up
});
lesson.body.innerHTML = '<div class="frame">…</div>';

lesson.setStep(i, doneCount);          // dots
lesson.instruction('Tap the line …');  // or null to hide the panel
lesson.feedback('good', 'Walk down and door tell you it is inside.'); // 'fix', 'shown', 'info'; optional third argument replaces the title
lesson.clearFeedback();
lesson.showHint(true);
lesson.setListen(true);                // enable Listen
lesson.timer.start();                  // after the opening
lesson.timer.reset(limit, left);       // full time, and the time still left (after a reload)
lesson.after(readTime(text), next);    // a wait that holds while paused
lesson.cancelWaits();                  // when the screen changes
```

### The opening scene

```
┌─ header (back · dots · title · Pause · Listen · timer) ───────────────────┐
│                         ┌────────────────────────────────────────┐        │
│   ┌──────────┐          │   the stage's picture (white frame)    │        │
│   │ narrator │          └────────────────────────────────────────┘        │
│   │ (big)    │            Her words, centred, navy; the word being        │
│   │          │            said is lightly marked in yellow.                │
│   │          │                    ( ▶  Start )  only when sound needs a tap│
└───┴──────────┴─────────────────────────────────────────────────────────────┘
```

- The narrator stands on the bottom edge of the panel in the left column (her
  square picture as tall as the column allows, never wider than it). The
  picture is on the right in a white frame (10 px padding, corners 20, a lifted
  shadow), as large as the room under it allows; her words are 22 px / 600
  (19 px for a long line), the marked word on `--lk-mark`.
- When she has finished, `zoom(target)`: she slides away to the left and
  fades, the words fade, a short "zoom" sound plays (made in the browser, no
  file), and the picture grows into `target` (the stage's own picture or game
  card) in 0.76 s; then the scene fades and the stage is underneath.
- On an upright phone the picture and words are on top and the narrator stands
  below them. With reduced motion there is no slide or zoom.

```js
const op = lesson.opening({
  picture: './assets/…/scene.png', // or a data: URL (Stage 3 takes a still of its 3D view)
  ratio: 16 / 9,                    // the picture's shape (the target's shape)
  narrator: narratorHostElement,    // moved into the scene; put back by close()
  text: 'Her line…',
  start: 'Start',                   // only when the browser needs a tap for sound
  onStart: () => playHerLine(),     // runs inside the tap
});
op.words('Her next line…');                          // a new line under the picture
op.follow(() => audio.currentTime / audio.duration); // marks the word being said (-1: none)
await op.zoom(stagePicture, { onGrown });            // onGrown: the picture covers the target
op.close();                                          // a jump past the opening
```

Segment 3 uses it in all three stages: Stage 1 (the bus picture, zooming into
the bus situation), Stage 2 (the corridor, zooming into Part A) and Stage 3 (a
still of the corridor, zooming into the game card).

`lesson.isPaused()` is true while the Pause or the "Time is up" pop-up is open; a frame loop or a step that would end the stage checks it and stands still. `lesson.destroy()`
removes the listeners.

Segment 7 Stage 4 (`segment-7/stage-4/src/ui.js` and `main.js`) is the worked
example: the sentence card on the left, the three meanings on the right, the
feedback in the bar, and the next sentence coming by itself.

## 5. The learning path

The learning path (`segment-3/src/path/path-core.js`, `segment-3/src/styles/path.css`,
shared by both segments) has no frame and no header: a light grey page
(`#F3F4F6`) with a round back button in the top left corner.

```
 (‹)
      Segment 3 · Communication Skills      ┌────────────── white card, corners 28 ──────────────┐
      Ask Again                             │                                                    │
     ╭─ Your 3 stages                       │   Ask Again                     ╭ ─ ─ ─ ─ ╮        │
     ╰╮                                     │                                ╎  ╭────╮  ╎        │
   1  ● ┌───────────────────────────────┐   │   One line that helps when you ╎  │icon│  ╎        │
      │ │ Ask Again                     │   │   miss what someone says: …    ╎  ╰────╯  ╎        │
      │ │ Practise · 10±2 min · Up next │   │                                ╰ ─ ─ ─ ─ ╯        │
      │ └───────────────────────────────┘   │   ┌──────────┐ ┌──────────┐                        │
   2  ○   The Senior's Directions           │   │ 3        │ │ 15 min   │                        │
      │   Watch · 4 ± 1 min · Locked        │   │situations│ │time limit│                        │
   3  ○   Find Room 12                      │   └──────────┘ └──────────┘                        │
          Play · 3 ± 1 min · Locked         │   ( ▶  Start )                                     │
                                            └────────────────────────────────────────────────────┘
```

Left column (400 px):

- A small grey line (13 px / 600, `#9AA0AB`) and the segment's name
  (38 px / 800, letter spacing -0.035 em). Both come from `PATH_HEAD` in the
  segment's `stages.js`.
- "Your N stages" (21 px / 750, `#4A5068`), starting over the column of dots.
- One row per stage: its number (13 px / 700, green when chosen), a 20 px ring
  dot (green with a tick when done, grey with a lock when locked), and the name
  (18 px / 750) with "kind · minutes ± spread min" under it (13.5 px, muted),
  plus a green "Up next" or "Done". Rows are 71 px high, 8 px apart.
- The chosen stage's name and line sit in a white card (corners 16, soft shadow).
- A grey line (3 px, `#DDE0E6`) joins the dots. A green line (3 px, `#2F9E52`)
  starts at the heading, bends out to the left, comes into the first dot from
  above and runs down to the chosen stage.
- The marker sits on the chosen dot and slides when another stage is chosen.
  Until the mascot's picture is supplied it is a green disc with a white ring
  and a soft green halo. To use the mascot, export `MASCOT` (the picture's path)
  from the segment's `stages.js`.
- A locked stage cannot be chosen: tapping it only shakes its row. Arrow keys
  move between the stages that can be chosen.

Right: one large white card (corners 28, faint shadow), its content centred
from top to bottom:

- The stage's name: 72 px / 800 (60 px for a name of 13 to 18 letters, 52 px for
  a longer one), letter spacing -0.045 em, line height 0.95.
- What the stage is about: 23 px / 500, line height 1.5, about 370 px wide.
- Two fact boxes (white, 1.5 px `#E3E6EC` edge, corners 16): the stage's `fact`
  from `stages.js` (for example "3 situations") and its time limit, which is
  1.5 times its minutes. The number is 26 px / 800, the words 13.5 px.
- Start: a navy pill 64 px high on a darker 6 px edge, a white disc with the
  play sign, "Start" at 24 px / 750. A done stage says "Practise again" and has
  "Start over" beside it; a locked stage shows why instead.
- The stage's picture (`icon` in `stages.js`) in two rings: a dashed peach
  ring outside (`#F0C3A6`) and a faint one inside. Without a picture, the
  stage's number is shown there.

Smaller windows: under 760 px high everything is about a fifth smaller; under
1180 px wide the picture shrinks first; under 900 px wide there is one column
and the card opens under the chosen stage (under 560 px without the picture).

Segment 3's stage pictures are `segment-3/src/assets/art/path/ask-again.svg`,
`directions.svg` and `room-12.svg`.

## 6. The home page

The orbit of segments sits in the same navy frame and light panel; the open
segments are navy planets, and the numbers are in Outfit. Segment 7 is hidden
for now (`SHOW_SEGMENT_7` in `home/registry.js` and `dev/dev-menu.js`): its
planet shows as not open yet, and its pages stay in `segment-7/`.

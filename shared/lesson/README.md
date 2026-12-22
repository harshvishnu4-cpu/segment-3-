# Lesson kit: the screen layout every stage shares

Every stage in Segment 3 uses this one layout, its walking game (Stage 3,
Find Room 12) included. (Segment 7 used it too; its folder was removed from
the repository on 16 December 2026 and is in the git history.) It follows the
"Segment 6 · Finding Information" design guide: navy frame, white cards, the
instruction on top, the visual on the left and the answers on the right, a
feedback bar at the bottom, and no Next buttons.

**Segment 3 uses the kit's formats layout** (section 7), which follows the
later, exact spec "Segment 6 · Layout Formats" (LAYOUT-FORMATS): 1280 × 720
screens, the question card on the left and what the learner looks at on the
right, a feedback toast at the top, no instruction strip. Sections 1 to 6
describe the kit's usual layout, which a new segment gets without `format`.

Files:

| File | What it is |
|---|---|
| `lesson.css` | The layout, colours and parts. Loaded first by `segment-3/src/styles/design.css`. Every class starts with `lk-`. |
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
  onBack: () => goBack(),  // optional: Back goes to the previous screen; return
                           // true when it did, false on the first screen (Back
                           // then leaves for backUrl). The pause pop-up's
                           // "Back to the learning path" always leaves.
});
lesson.body.innerHTML = '<div class="frame">…</div>';

lesson.setStep(i, doneCount);          // dots
lesson.setMode('learn');               // the header's label: 'learn' (blue, "Teaching | Listen and watch"; the word was "Learn" until 22 December 2026)
                                       // while the narrator or the story is told, 'practise' (green,
                                       // "Practise | Your turn") on the learner's turn, null for none.
                                       // It pops once when it changes; on phones it hangs under the header.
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

**Words in step with her voice** (`reveal: true`). The words are not all shown
at once: each appears as she says it, and the one being said is marked. Give
each line the second each of its words starts (one number per word, words split
at spaces), and follow the clip's clock:

```js
const op = lesson.opening({ …, text, times: [0.2, 0.66, …], reveal: true });
op.followTime(() => (playing ? audio.currentTime : -1)); // -1: she is not speaking
op.words('Her next line…', times);  // a new line: it keeps the height of the tallest so far
op.showAll();                       // no voice (or the line is over): every word at once
op.bubble('Sorry, could you say that again?'); // a dialogue box beside her; null hides it
op.bubble(['Pardon?', 'Could you please repeat that?'], 1); // a list, its first n lines shown
op.actions(continueButtons);       // the page's buttons under her words (put back on close)
await op.zoom(stagePicture, { picture: stageScene }); // her background turns into the
                                                       // stage's scene, then grows
```

Without times, `followTime(now, duration)` spreads the words over the clip's
length. Segment 3 makes its times from the finished clips with
`segment-3/scripts/make-word-times.mjs` (ElevenLabs speech-to-text) into
`segment-3/src/data/word-times.js`.

Segment 3 uses it in all three stages, with only the narrator on screen while
she speaks (review of 16 December 2026): her own background is the picture,
her words appear as she says them, and when she has finished the picture turns
into the stage's scene and zooms in: Stage 1 (the bus situation; her four-part
opening, the phrase in the dialogue box), Stage 2 (the corridor, Part A) and
Stage 3 (a still of the corridor, the game card).

`lesson.isPaused()` is true while the Pause or the "Time is up" pop-up is open; a frame loop or a step that would end the stage checks it and stands still. `lesson.destroy()`
removes the listeners.

Segment 3 Stage 2 (`segment-3/src/stage2/stage2.js`) is the worked example: the
story frame, the question card docked under it, the feedback toast, and each
part moving on by itself.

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
   1  ● ┌───────────────────────────────┐   │   A simple phrase to use when  ╎  │icon│  ╎        │
      │ │ Ask Again                     │   │   you miss what someone says.  ╎  ╰────╯  ╎        │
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
segments are navy planets, and the numbers are in Outfit. Only Segment 3 opens;
the other planets show as not open yet (`home/registry.js` lists the open ones).

## 7. The formats layout (Segment 3)

`createLesson(app, { format: 'formats', icon })` switches the kit to the
screens of the "Segment 6 · Layout Formats" spec (LAYOUT-FORMATS). The class
`lk--formats` on the root carries every difference, so the usual layout is untouched.
Sizes below are at the spec's design size, 1280 × 720.

```
0                                                                                  1280
┌──────────────────────────────── frame #0E1A40 ─────────────────────────────────────┐ 0
│ ┌──────────────────────── panel #F3F4F6, r28 (10 px inset) ────────────────────────┐ │ 10
│ │  (‹) ▬•• [icon] Stage title          [ toast ]       [Hint] (❚❚) (🔊)  ◠3:56◠     │ │ 24–88
│ │  ┌──────────────────────── content 1160 × 586 ──────────────────────────────┐   │ │ 96
│ │  │  G1: question card 445 │ 24 │ visual card 691                            │   │ │
│ │  │  G3: board line 50 · task line 25 · plan (the rest)                       │   │ │
│ │  └──────────────────────────────────────────────────────────────────────────┘   │ │ 682
│ └──────────────────────────────────────────────────────────────────────────────────┘ │ 710
└──────────────────────────────────────────────────────────────────────────────────────┘ 720
```

| Part | Format |
|---|---|
| Panel | Padding 14 top, 28 bottom; the content column is at most 1160 wide and centred (sides `max(20px, (100% − 1160px) / 2)`), 8 px under the header. Text sizes follow `--lf-rem` = `clamp(16px, .42vw + 11.5px, 21px)` (16.876 px at 1280). |
| Header | Back, Pause and Listen are 38 px white circles. Dots 10 px, 7 apart: current 24 × 10 navy, done `#22A35A`, others `#D9DCE2`. The stage icon (`icon`) is 38 px, before the title (1.45 rem, 700, −0.02 em, `#16181D`). |
| Hint | After the first wrong try: a white pill 46 high, blue edge `0 0 0 1.5px #C7D2FE, 0 3px 0 #C7D2FE`, "Hint" 16 px w900 `#3557C5`. The bulb on a soft blue disc stands where the Swiftee bird goes (no art yet). |
| Timer | A half ring 76 × 42 (`M6 38 A32 32 0 0 1 70 38`, stroke 4, track `#D9DCE2`, fill navy) with the time under its centre (1 rem, 750). Last 30 s: `#F59E0B`, text `#B45309`. At 0: `#E2262D`. |
| Instruction | No strip. `instruction(text)` fills every element marked `data-lk-instr` in the stage (the question card's first line, or Stage 3's board line) and hides it when there is no text. `lesson.instructionText` reads it back. |
| Feedback | A toast at the top centre, 8 px from the top, over the header: as wide as the gap between the dots and the first button on the right allows (14 px clear each side, 280–760 px; 575 at 1280). White at 94 %, r22. A 46 px badge: tick on `#16A34A` (That's it!), bulb on `#F5B82E` (Not quite), bulb on `#3557C5` (Here it is), speaker on `#8B909C` (info). While it shows, the header's dots, icon and title fade out. The markup is the same `.lk-fb` (`data-kind` as before, plus `data-tone`). Segment 3 keeps moving on by itself, so the toast has no "Next question" button. |
| Buttons | `.lk-btn`: navy pill, h56, padding 14 × 28, 1.1 rem w650, lip `0 4px 0 #060C22`; hover up 1 px (lip 5), press down 3 px (lip 1). `.lk-btn--ghost`: white with a light ring and lip. |
| Pop-ups | Figma "Pop-up card" (22 December 2026), class `.lk-pop`: overlay `rgba(10,12,18,.55)`; white card r42, padding 48 / 60 / 54, gap 18; Swiftee 200 px (`popPose('paused' \| 'time-up' \| 'proud' \| 'excited')`); title Outfit 800 48 px `#0e1a40`; line Outfit 500 27 px `#3d4250`; buttons centred under it. Sizes are at 1440 × 900 (`--pu` = 1 px) and shrink with the window. A stage's own end card uses the same classes (`lk-pop`, `lk-pop__sw`, `lk-pop__title`, `lk-pop__text`, `lk-pop__actions`). |
| Opening scene | The picture across the whole content width at the top (r28), the narrator standing on it (centred at 21 % from the left, 6 % up, 66 % of its height), her words under it (1.35 rem, `#333`, the word being said in `#DCE5FF` / `#1E3A8A`), then Start as a primary button. It still zooms into the stage. |

Grids and parts for the stage's own content (any page may use them):

| Class | What it is |
|---|---|
| `.lk-g1` | Grid G1: `minmax(0,1fr) minmax(0,1.55fr)`, gap 24 (445 and 691 at 1280). |
| `.lk-qcard` | The question card (first in G1, `order: -1`): white, r28, padding 16 × 20, ring `0 0 0 1px #E7E9EE`; flex column. |
| `.lk-boardcard` | The card on the right: white, r22, padding 22/26/16, board shadow. |
| `.lk-g3`, `.lk-boardline`, `.lk-boardline__tag`, `.lk-boardline__text`, `.lk-task` | Grid G3: the navy board line (h50, r20, a white-on-navy tag pill and the sentence), the task line (1.1 rem, 600) and the plan (the rest). |
| `.lk-teach` | Grid G4: one teaching card (r28, teaching shadow). |
| `.lk-q`, `.lk-help` | The question (1.3 rem, 600) and its help line (0.95 rem, 500, `#6A7080`). |
| `.lk-opts`, `.lk-opt`, `.lk-opt__key` | Answer options: 54 high, r16, 1 px `#E7E9EE`, a 30 px letter chip (r9, `#EEF0F4`). States: `is-right` (`#DCF6E6`, `#136C3E`, chip `#16A34A`), `is-wrong` (`#FDF1F1`, `#E7A9A9`, `#8F2A2A`, chip `#D1495B`), `is-answer` (glows `inset 0 0 0 4px #F5B82E` three times), `is-hint` (amber pulse). `.lk-opts.is-entering` brings them in one by one; `.lk-opts.is-done` fades the others to 55 %. |

How Segment 3 uses it:

| Stage | Layout |
|---|---|
| Stage 1 · Ask Again | Scene screens: the 16:9 scene alone. The question, "Not quite / That's it" and "Say it" screens: the scene keeps the whole body and the question card (`.lk-qcard`: the question, then options A Ask again / B Guess side by side, or the mic, "Hear my try" and Done) is docked 16 px above its bottom edge, at most 700 wide (review of 16 December 2026; this replaced G1). Upright phones: the card under the picture; phones on their side: beside it. |
| Stage 2 · The Senior's Directions | The same docked card on the choice and the practice screens (options A Guess / B Ask again, or the phrase and the mic); the practice screen is a split screen (the Senior and Ananya side by side). |
| Stage 3 · Find Room 12 | G3: the board line ("Your task" and the instruction, with Ask again on its right), and the plan (the game across the whole width; the task line, which said how to move, was removed on 22 December 2026). The four walking buttons float in the plan's bottom-right corner; on phones they sit under (upright) or beside (on its side) the game. |
| Learning path | `body.path-page--formats` (in `segment-3/src/styles/path.css`): the stages screen (F1) in the navy frame: the list column 400 wide and the overview card (stage name 53.76 px, description 26 px, stat boxes on `#F7F8FA`, Start 68 high, the icon on a white tile tilted −8° inside the two rings). |

## 8. Segment 5's look (Segment 3, from 16 December 2026)

`createLesson(app, { format: 'formats', look: 'seg5', onBack, onNext })` gives
the screens of Segment 5 (segment-5-reading.vercel.app), on top of the formats
layout. The class `lk--seg5` on the root carries every difference. Sizes at
1280 × 720:

| Part | In Segment 5's look |
|---|---|
| Content | The frame less Segment 5's side margins: `min(120px, 9.375vw)` a side (`--s5-side`), so 1020 wide at 1280 (x 130), 812 at 1024; 92 px kept free under it for the corner buttons and the feedback sheet. On big screens it all grows: see "Every window size" below. |
| Header | Back, dots, title (24.5 px / 700), Hint, Pause, Listen, **full screen**, the timer. No stage icon. During the opening: Back, title and the buttons only. |
| Question bar | `instruction(text, say)` shows a white bar under the header (y 95, 55 high, a 6 px blue `#3557C5` left edge, radius 16, text 19.8 px / 500). With `say` ({ times, now }) each word is marked as it is read out and the bar has a blue ring. `instructionBar: false`: the stage keeps its own bar (`[data-lk-instr]`), as Stage 3 does. |
| Grid G1 | What you look at on the left, where you answer on the right: 1.2 : 1, gap 18 (`.lk-g1.is-wide`: 1.5 : 1). `.lk-pic` / `.lk-pic__cap`: a picture card with its caption under it. |
| Question screen (Stages 1 and 2 of Segment 3) | From 22 December 2026 the Communication design's (266:1866, 289:2894; layout only): `[data-layout='question']` on a window over 760 × 560 puts the picture big in the middle (the biggest 16:9 box under the question bar, `48 × --cd` kept free under it), the bar across the whole column, and the answer card (`.lk-qcard`) over the picture's foot: 42 `--cd` in from each side, 13 over the bottom edge, the help line on top and the two options side by side; the picture darkens to its foot (`.lk-pic::after`). `lesson.js` keeps the feedback panel's height in `--lk-fb-h` on the lesson's root; with `.lk--toast` the card moves up when the panel would otherwise cover an option. Smaller windows keep their earlier layouts. |
| Answer card | `.lk-qcard`: white, radius 18, padding 18; `.lk-help` "Tap to select an option." (14 px). |
| Options | `.lk-opt`: big cards sharing the card's height, 21.8 px / 600, a 38 px letter chip. Right: green `#C9F0D6` with a `#136C3E` edge. Wrong: grey, faded. They come in one by one with a blue sweep; the Hint sweeps the right one. |
| Feedback | `feedback(kind, text, title, say)`: since 22 December 2026 the Communication design's feedback panel: a card floating in the middle, 24 px above the foot, as wide as its words (padding 22 × 40, 84 on the left beside Swiftee, r22, a soft grey glow; 640 px at most, then the words take a second line and `fitFeedback()` closes the panel round them; until the night of 22 December 2026: padding 36 × 80 and no limit), that slides up. Good: `#dcffde`; Not quite / Here it is: `#fcebbd`; both with Swiftee reading on the left edge (83 × 98, 21 px over it). Words `#111b40`, 24 px semibold. Hint (`info`): white with a bulb. With `say` the words are marked as the narrator says them. On wide screens the corner buttons stay put (the panel keeps 134 px free on each side); on small ones the panel runs across the foot and they step up over it by its height (`--lk-fb-h`); on a phone on its side the panel sits between them. Since 22 December 2026 (late) the label (`b`) is a small line of its own over the words, in the colour of its kind (`#7a4a00`, `--s5-good`, `--s5-accent`). The header's Listen again button has its own icon (`LK_ICON.listen`, a speaker with a turning arrow); on phones up to 520 px the Hint button is Swiftee alone (named "Hint" by `aria-label`) and the title moves to the line under the header when the timer or the Hint is in it. |
| Corners | Sound on / off at the bottom left (every sound file follows it; kept on the device), previous / next part at the bottom right (`onBack`, `onNext`; `setNav({ prev, next })`). |
| Opening | The narrator big on the left, the stage's picture on the right (16:9, radius 22), her words under it one sentence at a time with the word being said marked. A dialogue box (`op.bubble`) goes under her words. `opening({ hold: true })` (Stages 1, 2 and 3, from 17 December 2026; review, round 3): only the narrator while she speaks, in the middle, her words in a white caption at the foot, the dialogue box beside her head; when she has finished (`op.showPicture()`, or `op.zoom()` does it first) she and her words go, the picture comes in small in the middle (`.is-picture`), stays a moment, then grows into the stage. Since 22 December 2026 every narrator screen in Segment 3 uses `hold: true` (her place on Stage 1's first screen), including Stage 1's wrap-up and Stage 2's closing (no picture; `op.actions()` puts Continue under her words). |
| Captions | `.lk-cap`: a white pill over the bottom of a scene for what the narrator says; fill it with `lesson.speakWords(el, text, { times, now, sentence })`. |
| Swiftee | `swiftee.js` plays the mascot's sprite sheets (copied from Segment 5 into `swiftee/`): thinking in the Hint button, reading in the "not quite" sheet, celebrating at the end of a stage, blinking on the learning path. |

`speakWords`, `isMuted` and `setMuted` are also exported from `lesson.js`.

**Segment 5's later changes (its live site of 16 December 2026, 11:05), applied 17 December 2026:**

| Part | Now |
|---|---|
| Speaking question | One wide picture with the answer bar on its bottom edge, the row of buttons under it (Segment 5's "Your Turn", question 2). The page puts `.lk-speakpic` on the picture box and inside it `.lk-ansbar` (720 × 60 white pill, 24 px above the picture's bottom edge) holding `.lk-ansbar__words` (an optional `.lk-ansbar__label`, then `.lk-ansbar__text`), `.lk-ansbar__time` and the mic `.lk-ansmic` (a navy circle inside the bar's end: 48 px, 44 on phones; since 22 December 2026 it no longer stands out of the bar with a white rim). With the `seg5` look on big screens the bar is two thirds of the picture (480 px at least), `72 × --cd` high, the mic `56 × --cd` (44 px at least), and the picture ends `12 × --cd` above the row of buttons. While recording: `.is-rec` on the bar (blue ring), `.is-recording` on the mic (blue-to-pink gradient) with `LK_WAVE` (a moving sound wave) in it, and `micClock(el)` counting mm:ss in the bar. What to do is the bar's grey placeholder (`showSaid(el, mic, notes)`, notes being the page's line for each mic state; two lines at most on a narrow bar), not a note under the picture. Under the picture, `.lk-speakrow`: `.lk-optnote` "Optional" and the buttons, on the right. Picture 1020 × 390, row 42 high, gap 16. |
| Picture caption | `.lk-pic__cap` is small and grey (`#6A7080`, 14–16 px, 500), so the question and the options lead. |
| Listen | Stays white while a line plays (the words being said are marked instead). |

**Every window size (Segment 5's margins and scaling), applied 17 December 2026:**

Segment 5 is drawn for 1280 × 720 and keeps the same proportions on every
window; Segment 3 now does the same (before, it stopped at 1020 px and left wide
margins on bigger screens and narrow ones on smaller screens).

| Part | Rule |
|---|---|
| Side margins | `min(120px, 9.375vw)` a side (`--s5-side`): 120 px from 1280 wide up, 96 px at 1024. Small screens (≤ 760 wide or ≤ 560 high) keep 12 px. |
| Big screens | `followScreenZoom()` (lesson.js; `createLesson` calls it for `look: 'seg5'`) sets `--uz` on `<html>` to the smaller of width / 1280 and height / 720 (1 below 1.08, at most 1.6) and the class `lk-uz` above 1; `screenZoom()` returns the number. The header and the question bar are zoomed by it, and so are the question and speaking screens (`.lk-body > [data-layout='question' / 'speak']`, which are also size containers so their cq units stay their own). The side margins stay 120 px. 1440 × 900: 1.13; 1920 × 1080: 1.5. |
| Header | 20 px (× `--uz`) from the buttons to what is under them. Windows taller than 820: 42 px buttons and a title of `clamp(1.5rem, 1.1rem + 1vw, 2rem)` (Segment 5's), still 20 px under the buttons or the title. |
| Story pictures | A scene alone (`[data-layout='scene']`) may reach into the side margins, to 20 px from the frame (`--s5-wide`), so a 16:9 picture is as large as the height allows (1230 × 692 at 1440 × 900). |
| Opening | A 16:9 frame the size of a story picture; the picture is its right 60%, 5% under its top; her words 5% under the picture (`clamp(18px, 1.85vw, 28px)`); the narrator stands on the frame's foot in the middle of the room left of the picture, as tall as that room is wide (× 1.09), at most 86% of the height. |
| Feedback sheet | 16 px and the side margins as padding; words `clamp(18px, 1.55vw, 22px)` (19.8 px × `--uz` on big screens); Swiftee `max(86px, 8vw)` (100 px × `--uz`), the words 30 px after her. The corner buttons step over the taller sheet. |
| Learning path | Sides `clamp(40px, 9.375vw, 140px)`, the list and the chosen stage 1 : 1.2, 4% of the width either side of the divider, the titles and Start grow with the width (`3.6vw`, `4.6vw`, `2.3vw`); narrower than 1180, no picture. On big screens the whole panel is zoomed by `--uz` with the 1280 sizes (the sound button keeps its size); `path-core.js` divides its measured rail by the zoom. |
| Stage 3 | The task bar, the hint and the moves card are zoomed with the header; the game picture fills the space unzoomed. |


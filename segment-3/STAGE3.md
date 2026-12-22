# Segment 3 · Stage 3 · Find Room 12 (the map game)

> **Replaced on 10 December 2026.** Stage 3 now runs a different game: Ananya is walked freely through a 3D corridor, with the camera behind her. This file describes the earlier tap-an-arrow version, whose code has been removed (it is in the git history up to commit `47450e4c`). The new game was built from this design and keeps its route, words, colours, stars, signs and ending; [STAGE3-GAME.md](STAGE3-GAME.md) describes it and lists every difference. The portrait file `ananya-face.png` named below no longer exists.

Everything about the map game in one file: what the learner does, every word and spoken line, the page layout at three screen sizes, colours and type, the map itself, every part on screen with its states, the motion, the pictures and sounds, and how the code is put together.

The page uses the **shared lesson layout** that every stage in Segments 3 and 7 now uses ([shared/lesson/README.md](../shared/lesson/README.md)): a navy frame, a header with the back button, progress dots, title, Hint, Pause, Listen and the stage timer, an instruction panel, the stage's body (here: the map) and a feedback bar. This file describes the game inside that frame.

Use it to understand the game, to change it, or to rebuild it in a design tool or in another codebase.

Positions, sizes, colours and type sizes were measured on the running page in Chrome on 8 December 2026, at 1440 × 900 (desktop), 390 × 844 (phone portrait) and 844 × 390 (phone landscape), and measured again on 9 December 2026 after the move to the shared lesson layout (everything in sections 4, 5, 6.5, 7 and 9 that the move changed; 1280 × 720 was checked too). Rules and timings are copied from the code. The type sizes are the real ones on the page. (The repository's `FIGMA.md` covers the same stage but deliberately uses a smaller 12 to 14 px type scale, and still shows the old top bar; this file does not.)

Page address: `segment-3/stage3.html`. Reference screenshots: [references/stage3/](references/stage3/).

## Contents

1. At a glance
2. How the game works
3. All the words and spoken lines
4. Page layout
5. Colours, type and effects
6. The map
7. Parts on screen
8. Screens, one by one
9. Motion and timing
10. Pictures, sounds, fonts and libraries
11. How it is built
12. Testing and the dev menu
13. Known problems and open points
14. How to change it

---

## 1. At a glance

| | |
|---|---|
| What it is | A listening game. The learner hears a senior student's directions once, then guides Ananya through a school building, seen from above, to Room 12. |
| Learning goal | Listen to spoken directions, hold them in mind, and follow them step by step: "Go straight. Take the second left. Then take the first right. Look for Room 12." |
| Where it sits | Third and last stage of Segment 3. Stage 2 (the story where Ananya asks the senior for directions) ends with a button that opens this game. |
| Name on the learning path | "Find Room 12" · "Listen to the directions and guide Ananya to Room 12." · "Game · about 3 minutes" (the line changed in the review of 16 December 2026) |
| Length | Played with no mistakes and no pauses, about 47 seconds from "Start" to "Continue" (timed on 9 December 2026; 44 before, as a right answer's words now get their reading time before the next choice). The learner's thinking time comes on top; the learning path allows "about 3 minutes" and the stage timer 4:30 from the first junction. |
| Choices | Six junctions (two or three arrows each), then one of three room doors. Seven choices in all. |
| Scoring | None. No lives, no marks. A wrong choice is explained and nothing else changes. Everyone finishes with three stars. Like every stage in the segment, a stage timer (4:30) runs in the header; if it runs out, the game starts again. |
| Characters | Ananya (the learner's marker), the Senior (voice only), the narrator (voice only). |
| Works with | Mouse, touch and keyboard. Works without sound (the directions are written out). Needs 3D graphics in the browser. |

![The game at the first junction](references/stage3/03-start-junction.png)

---

## 2. How the game works

### 2.1 The flow

1. **Before it begins.** The header is already there (back, seven grey progress dots, "Find Room 12", Pause, a greyed Listen, the timer at 4:30). The whole building is shown under a pale veil, with a card: "Help Ananya find Room 12" and a "Start" button. Tapping "Start" also lets the browser play sound.
2. **Opening.** The building is shown for 0.8 seconds. The camera then moves in on Ananya at the start. The narrator says the opening line (also written in the feedback bar). Then the Senior says the directions. The directions are spoken only, not written. There is no instruction panel yet, and the timer has not started.
3. **Six junctions.** The instruction panel appears: "Which way did the Senior say? Tap an arrow." The timer starts. At each junction, round arrow buttons stand on the corridors Ananya can take. The learner taps one.
   - **Wrong:** the arrow turns amber and shakes, the feedback bar says **Not quite** and gives the reason, and the narrator says the same words. Nothing else changes. The **Hint** button appears in the header. The learner chooses again. A second wrong try at the same stop says **Here it is** instead and gives the right arrow a dashed green edge.
   - **Right:** the arrow turns green for a moment, the feedback bar says **That's it!** and the direction ("Go straight."), the narrator says the whole line ("That's right! Go straight."), and Ananya walks to the next junction, leaving a dotted purple trail. The next choice opens by itself; there is no Next button.
4. **Three doors.** After the last turn the camera moves in on three doors: Room 2, Room 12 and Room 14. The instruction says "Which room is Room 12? Tap its board." The learner taps a room board. Wrong boards behave like wrong arrows.
5. **Ending.** Choosing Room 12 stops the timer, marks every dot done, hides the instruction panel and starts three camera shots (section 9.3); the screen goes black, and two pictures of the registration office come up. Ananya says "Here it is! Room 12." and the narrator praises the learner.
6. **Continue.** The "Continue" button (the only button inside the game besides "Start") marks the stage as done and returns to the Segment 3 learning path.

### 2.2 The route

Ananya starts at the south end of the building, facing north. "Straight", "left" and "right" always mean her own left and right, as in the Senior's directions. The arrows on screen point the way the corridor really runs on the map (north is always up), so after she turns west, "Go straight" is an arrow pointing left.

| Stop | She faces | Arrows offered | Right choice | What happens on the right choice |
|---|---|---|---|---|
| Start | north | straight, left, right | straight | Walks to Junction 1 |
| Junction 1 (Library on her left) | north | straight, left | straight | Walks to Junction 2. The "Library" sign appears |
| Junction 2 (Canteen on her right) | north | straight, right | straight | Walks to Junction 3. The "Canteen" sign appears |
| Junction 3 (the second left) | north | straight, left | **left** | Turns west into the Classroom Wing and carries on to Junction 4 without another tap. The "Classroom Wing" sign appears. **Star 1** as she enters the wing |
| Junction 4 (Store Room on her left) | west | straight, left | straight | Walks to Junction 5. The "Store Room" sign appears |
| Junction 5 (the first right) | west | straight, right | **right** | Turns north and walks up to the three doors. **Star 2** on arrival |
| Rooms | north | Room 2, Room 12, Room 14 | **Room 12** | **Star 3**, then the ending |

Where the arrows point on screen:

| Stop | Straight | Left | Right |
|---|---|---|---|
| Start, Junctions 1 to 3 | up | left | right |
| Junctions 4 and 5 (she faces west) | left | down | up |

Why the route teaches the directions: "the second left" only works if the learner passes the first left (the Library) and does not take the right turn (the Canteen). "The first right" only works if the learner passes the left turn in the wing (the Store Room). The dead-end corridor north of Junction 3 is the tempting wrong answer there.

### 2.3 Rules

| Rule | Detail |
|---|---|
| A wrong choice costs nothing | Position, facing, stars, signs and trail stay exactly as they were. Only the feedback bar's words and the spoken reason appear (and Hint). |
| One voice at a time | A new line always stops the one before it. |
| Choices lock while a line plays | During feedback, the other buttons are dimmed and cannot be tapped. They open again when the line ends. |
| Double taps are ignored | A second tap during feedback or walking does nothing. |
| Listen (header) | Replays the Senior's full directions from the beginning. It replaced the old "Ask again" button. Only open while the game waits for a choice (greyed out otherwise); lit blue while the directions replay. Changes nothing else. |
| Start again (pause pop-up) | Pause, then "Start again": returns Ananya to the start, clears stars, signs, trail, Hint and the feedback bar, resets the timer and plays the opening again. It replaced the old Reset button. Works at any time, before "Start" and on the end screen too. It cancels anything in progress (a walk, a spoken line, the ending's camera shots). |
| Pause (header) | Opens the pop-up "Paused" (Resume, Start again, Back to the learning path). The voice stops where it is, Ananya and the camera stand still, the timer and every wait stop. Resume (or Escape) carries on from there. Hiding the tab pauses too. |
| Hint (header) | Appears after a wrong try at a stop and goes when the right choice is made. It lights up the right arrow (or Room 12's board) for 2.6 s, puts the Senior's words for that stop in the feedback bar under "Hint" (section 3.3), and says the directions again. Tapped while the reason is still being said, it waits for the end of it. |
| Second wrong try | At the same stop: "Here it is" in the feedback bar with the reason, and a dashed green edge on the right arrow or board until it is chosen. |
| Timer | 4:30 in the header (1.5 × the "about 3 minutes" on the learning path). It starts when the first choice opens, after the opening; it stops while paused and when Room 12 is chosen. Amber in the last 30 seconds. At 0: the pop-up "Time is up" with "Start again", which plays the opening from the start. `?limit=20` sets it in seconds for testing. |
| No Next button | After a right choice the next one opens by itself, once she has arrived, the line has ended and the feedback has had time to be read (`readTime` in the lesson kit: 2.6 s at least). `?read=300` shortens that for testing. |
| Stars | Three milestones, not a score: entering the Classroom Wing, reaching the doors, choosing Room 12. |
| Signs | A landmark's name appears only after Ananya has walked past it, so the signs cannot be used to guess. The Washrooms door at the far end of the wing never gets a sign. |
| Keyboard | Arrow Up = straight, Arrow Left = left, Arrow Right = right (her own left and right); not while paused. The room boards are reached with Tab and chosen with Enter. Escape closes the Pause pop-up. Every control shows a focus ring. |
| Finishes once | "Continue" works one time. |

### 2.4 When something is missing

| Situation | What the game does |
|---|---|
| A sound file cannot play | The device's own speech voice reads the line (English, India; slightly slow). |
| No speech voice either | The game carries on with the on-screen words. After the directions would have played, a box appears at the bottom of the map: "Transcript (audio is not available on this device): …" with the directions written out. It stays until "Start again". |
| A line gets stuck | The game never waits for a line for more than 12 seconds plus 0.09 seconds per character. |
| No 3D graphics | No map and no start card. A message says: "This game needs 3D graphics, which this device or browser has turned off." Only "Back" works. |
| Reduced motion is switched on | Waits are cut to 0.06 seconds at most, walks take 45% of the usual time, the camera jumps instead of gliding, nothing shakes or pops, the Hint glow does not pulse, and the ending skips the pan and push-in (straight to black, then the pictures). Opened from the learning path, the launch cover is not shown. |
| The tab is hidden | The game pauses: the Pause pop-up opens and the voice, the walk, the camera and the timer stop. It carries on only after Resume. |

---

## 3. All the words and spoken lines

All text uses a curly apostrophe (’).

### 3.1 On screen

| Where | Words |
|---|---|
| Browser tab | "Help Ananya Find Room 12" |
| Header | back button (read out as "Back to the learning path") · "Find Room 12" · "Hint" (after a wrong try) · Pause · Listen (read out as "Listen again") · the timer (read out as "Time left: 4:30") |
| Instruction panel | "Which way did the Senior say? Tap an arrow." · "Which room is Room 12? Tap its board." |
| Feedback bar | the opening line (no title) · **That’s it!** + the direction (section 3.2) · **Not quite** + the reason · **Here it is** + the reason (a second wrong try at a stop) · **Hint** + the Senior's words for the stop (section 3.3) |
| Pause pop-up | "Paused" · "Take your time. The timer has stopped." · "Resume" · "Start again" · "Back to the learning path" |
| Time is up pop-up | "Time is up" · "Let’s start this stage again from the beginning." · "Start again" |
| Cover when opened from the learning path | "Stage 3" / "Find Room 12" |
| Start card | "Help Ananya find Room 12" · "Listen to the Senior’s directions. Then choose the way at each turning." · "Start" |
| Goal (always shown) | "Help Ananya reach **Room 12**" |
| Landmark signs | "Library" · "Canteen" · "Classroom Wing" · "Store Room" |
| Room boards | "Room 2" · "Room 12" · "Room 14" |
| No sound | "Transcript (audio is not available on this device): Go straight. Take the second left. Then take the first right. Look for Room 12." |
| End card | Pop-up card (22 Dec 2026), Swiftee excited: "Segment 3 complete!" · "Ananya found Room 12. You can ask again when you miss something, then follow the directions in order." · "Continue" |
| No 3D | "This game needs 3D graphics, which this device or browser has turned off." |
| For screen readers only | "Which way? Choose an arrow." · "Which way now?" · "Which room? Room 2, Room 12 or Room 14." · stars: "0 of 3 stars" to "3 of 3 stars" · arrow names: "Go straight", "Turn left", "Turn right" |
| Picture descriptions (alt text) | "Ananya walks into the registration office, smiling, holding her folder. A staff member at the desk greets her." · "Ananya hands her registration form to the staff member at the desk." |

### 3.2 Spoken lines

Each feedback line is spoken and written in the feedback bar at the same time. For a right choice the bar's title "That’s it!" stands in for the spoken praise ("That’s right!", "Good!", "Well done!", "Great!", "Excellent!") and the rest of the line follows it. The file names are in `src/assets/audio/stage3/`.

| File | Voice | Words | Length | In the feedback bar |
|---|---|---|---|---|
| `intro.mp3` | Narrator | "Once again, listen carefully to the senior’s directions and follow them to help Ananya reach Room 12." (21 December 2026) | 6.5 s | The whole line, no title |
| `directions.mp3` | Senior | "Go straight. Take the second left. Then take the first right. Look for Room 12." | 5.6 s | No (only as a transcript when there is no sound) |
| `ok-start.mp3` | Narrator | "That’s right! Go straight." | 1.6 s | “That’s it!” + the words after the first “!” |
| `no-start-left.mp3` | Narrator | "Not left. Go straight first." | 2.2 s | “Not quite” (or “Here it is”) + the whole line |
| `no-start-right.mp3` | Narrator | "Not right. Go straight first." | 2.0 s | “Not quite” (or “Here it is”) + the whole line |
| `ok-j1.mp3` | Narrator | "Good! Keep going straight." | 1.7 s | “That’s it!” + the words after the first “!” |
| `no-j1.mp3` | Narrator | "This is the first left. Take the second left." | 2.5 s | “Not quite” (or “Here it is”) + the whole line |
| `ok-j2.mp3` | Narrator | "That’s right! Keep going straight." | 2.2 s | “That’s it!” + the words after the first “!” |
| `no-j2.mp3` | Narrator | "This is a right turning. Look for the second left." | 3.2 s | “Not quite” (or “Here it is”) + the whole line |
| `ok-j3.mp3` | Narrator | "Well done! Take the second left." | 2.2 s | “That’s it!” + the words after the first “!” |
| `no-j3.mp3` | Narrator | "This is the second left. Turn left here." | 2.2 s | “Not quite” (or “Here it is”) + the whole line |
| `ok-j4.mp3` | Narrator | "Good! Keep going straight." | 1.9 s | “That’s it!” + the words after the first “!” |
| `no-j4.mp3` | Narrator | "Not left. Look for the first right." | 2.4 s | “Not quite” (or “Here it is”) + the whole line |
| `ok-j5.mp3` | Narrator | "Great! Take the first right." | 2.1 s | “That’s it!” + the words after the first “!” |
| `no-j5.mp3` | Narrator | "This is the first right. Turn right here." | 2.5 s | “Not quite” (or “Here it is”) + the whole line |
| `ok-rooms.mp3` | Narrator | "Excellent! You found Room 12." | 2.3 s | “That’s it!” + the words after the first “!” |
| `no-room-2.mp3` | Narrator | "That’s Room 2. Look for Room 12." | 2.2 s | “Not quite” (or “Here it is”) + the whole line |
| `no-room-14.mp3` | Narrator | "That’s Room 14. Look for Room 12." | 2.9 s | “Not quite” (or “Here it is”) + the whole line |
| `done-ananya.mp3` | Ananya | "Here it is! Room 12." | 1.9 s | No |
| `done-narrator.mp3` | Narrator | "Well done! You listened carefully, understood the instructions and followed the directions in the correct order." (21 December 2026) | 6.7 s | No |

Words inside the pictures (part of the art, not text): "REGISTRATION OFFICE" on a teal sign in both end pictures.

### 3.3 Hint lines

Written only (the Hint also says the Senior's directions again, `directions.mp3`). They live in `HINTS` in `src/stage3/game.js`.

| Stop | Hint |
|---|---|
| Start | The Senior said: “Go straight.” |
| Junction 1 | The Senior said: “Take the second left.” This is the first left. |
| Junction 2 | The Senior said: “Take the second left.” This turning is on the right. |
| Junction 3 | The Senior said: “Take the second left.” This is the second left. |
| Junction 4 | The Senior said: “Then take the first right.” This turning is on the left. |
| Junction 5 | The Senior said: “Then take the first right.” This is the first right. |
| Rooms | The Senior said: “Look for Room 12.” Read the boards. |

---

## 4. Page layout

### 4.1 The page

The page never scrolls. It is the shared lesson layout (`shared/lesson/README.md`). From the outside in, and from top to bottom:

1. **Frame**: navy (#0E1A40), 10 px all round (6 px on screens up to 760 wide or 560 high).
2. **Panel**: a light grey rounded sheet (#F3F4F6, corners 28; 22 on small screens) inside the frame. Everything else is inside it.
3. **Header**: back (a round white button with a chevron), the seven progress dots, the title "Find Room 12", then on the right Hint (only after a wrong try), Pause, Listen and the timer (a half ring with the time under it). The dots are hidden on screens up to 520 wide, and Hint then shows only its bulb.
4. **Instruction panel**: a white card with a blue left edge. Only while the learner plays (section 7.7).
5. **Body: the map.** A cream rounded frame (corners 20) that fills the space left. Everything in the game is inside it and is clipped by it. It has no fixed shape: when the instruction panel comes or goes, the map grows or shrinks and the camera re-fits (section 6.5).
6. **Feedback bar**: under the map; its space is always kept.

| | Desktop 1440 × 900 | Phone portrait 390 × 844 | Phone landscape 844 × 390 |
|---|---|---|---|
| Panel | 1420 × 880 at 10, 10 · radius 28 | 378 × 832 at 6, 6 · radius 22 | 832 × 378 at 6, 6 · radius 22 |
| Header | 1420 × 64 at 10, 10 (sides 20) | 378 × 54 at 6, 6 (sides 12) | 832 × 54 at 6, 6 (sides 12) |
| Back | 44 × 44 at 30, 25 | 44 × 44 at 18, 15 | 44 × 44 at 18, 15 |
| Dots | 106 × 10 at 88, 42 | hidden | 106 × 10 at 70, 32 |
| Title | at 208, 36 (19 px) | at 70, 27 (16 px) | at 184, 27 (16 px) |
| Pause · Listen · timer | 44 × 44 at 1238, 25 · 44 × 44 at 1292, 25 · 64 × 44 at 1346, 25 | 44 × 44 at 208, 15 · 258, 15 · 64 × 44 at 308, 15 | 44 × 44 at 654, 15 · 708, 15 · 64 × 44 at 762, 15 |
| Instruction panel | 1380 × 55 at 30, 84 (one line) | 354 × 63 at 18, 68 (two lines) | 808 × 42 at 18, 68 (one line) |
| Map, no instruction (before Start, opening, ending) | 1380 × 716 at 30, 84 | 354 × 698 at 18, 68 | 808 × 244 at 18, 68 |
| Map while playing | 1380 × 651 at 30, 149 | 354 × 627 at 18, 139 | 808 × 194 at 18, 118 |
| Feedback bar | 1380 × 66 at 30, 810 | 354 × 56 at 18, 774 | 808 × 56 at 18, 320 |

At 1280 × 720 the map is 1220 × 536 (1220 × 471 while playing), with the feedback bar at y 630.

### 4.2 Inside the map

The map fills its frame. The goal and the stars sit over it, 12 px from its edges; the transcript (no sound only) at the bottom centre. There are no buttons at the bottom any more: Reset and Ask again became the header's Pause → "Start again" and Listen.

```
┌──────────────────────────────────────────────────────────────┐
│ [Help Ananya reach Room 12]                          [★ ★ ★] │
│                                                              │
│                          the map                             │
│              arrows · Ananya · signs · room boards           │
│                                                              │
│                       [ transcript ]                         │
└──────────────────────────────────────────────────────────────┘
```

| Part | Place | Desktop | Phone portrait | Phone landscape |
|---|---|---|---|---|
| Goal | top left | 229 × 36 at 42, 96 (42, 161 while playing) | 188 × 30 at 30, 80 (30, 151) | 205 × 34 at 30, 80 (30, 130) |
| Stars | top right | 111 × 40 at 1287, 96 | 100 × 36 at 260, 80 | 100 × 36 at 714, 80 |
| Transcript | bottom centre, 12 above the map's bottom | up to 620 wide | the map's width less 24 | up to 620 wide |

Ananya stays in the same place on screen and the map slides under her: at junctions her feet are at 720, 510 on desktop (a little below the middle of the map), 640, 410 at 1280 × 720, 195, 471 at phone portrait and 422, 214 at phone landscape (the middle of the short map, section 6.5).

### 4.3 Layer order

Back to front:

| Order | Layer |
|---|---|
| 1 | The map (a 3D drawing, section 6) |
| 2 | Landmark signs |
| 3 | Ananya's portrait |
| 4 | Direction arrows and room boards |
| 5 | Letterbox bars (ending only) |
| 6 | Goal, stars, transcript |
| 7 | Black cut (ending only) |
| 8 | Start veil and card |
| 9 | End pictures and end card |
| 10 | "No 3D" message (on the cream background, so nothing shows through) |

The header, instruction panel and feedback bar are outside the map. The pop-ups (Pause, Time is up) cover the whole panel, and the launch cover the whole page.

The signs, the portrait, the arrows and the boards are ordinary page elements, not part of the 3D drawing. Every frame the game works out where their map position falls on the screen and moves them there. This keeps text sharp and buttons at a tappable size whatever the zoom.

### 4.4 How sizes scale

Sizes are tied to the map's width, with a floor so that nothing gets too small to read or tap. On a small map the controls therefore look large against it; on a short one the camera closes in so they still stand apart (section 6.5).

| Part | Rule | Desktop | 1280 × 720 | Both phone sizes |
|---|---|---|---|---|
| Portrait | 5.4% of map width, 52 to 78 px | 75 | 66 | 52 |
| Arrow | 4.6% of map width, 48 to 64 px | 63 | 56 | 48 |
| Room board | at least 8.2% of map width or 92 px wide; 48 high | 113 × 48 | 100 × 48 | 92 × 48 |
| Star | 2% of map width, at least 24 px | 28 | 24 | 24 |
| Header buttons (kit) | 44 (40 on screens up to 760 wide or 560 high) | 44 | 44 | 44 |

Every control on the map is at least 48 px in both directions.

---

## 5. Colours, type and effects

### 5.1 Colours

Page and controls. The frame, header, instruction panel, feedback bar and pop-ups are the lesson kit's (`shared/lesson/lesson.css`); its tokens are in brackets.

| Name | Value | Used for |
|---|---|---|
| Navy (`--lk-navy`) | #0E1A40 | The frame around the page, text, arrow and board outlines and glyphs, Start and Continue, the current progress dot |
| Panel grey (`--lk-bg`) | #F3F4F6 | The light panel inside the frame; the start veil at 72% |
| White (`--lk-card`) | #FFFFFF | Header buttons, the instruction panel, arrows, boards, cards, portrait rim, sign text; goal and stars pills at 94%; end card at 96% |
| Stage cream | #F3E6D6 | The map's rounded frame behind the map; the "No 3D" screen |
| Accent blue (`--lk-accent`) | #3557C5 | Hover outline and glyph on arrows and boards (fill #EEF2FD), the instruction panel's left edge, the focus ring, Listen while the directions replay, the Hint glow |
| Right green (`--good`) | #136C3E on #DCF6E6 | A right choice (outline, glyph, fill); the "That's it!" bar |
| Answer green | #136C3E dashed, on #F2FBF5 | The right arrow or board after a second wrong try |
| Not quite amber (`--fix`) | #A3610C on #FDF2DF | A wrong choice (outline, glyph, fill); the "Not quite", "Here it is" and "Hint" bar; the transcript box (edge #F1CF9A) |
| Mark yellow (`--lk-mark`) | #FFF1A8 | The Hint button; the right arrow or board while the Hint lights it |
| Done green (`--lk-done`) | #2FAE62 | Done progress dots |
| Muted (`--lk-muted`) | #6A7080 | Grey progress dots (#D3D7DF), labels |
| Body text | #3D4560 | Start card sentence, "No 3D" message |
| Learner purple | #8A4FB0 | Ring round the portrait, ring on the floor, trail dots (Ananya's colour; no longer on the arrows) |
| Teal | #1F7F8C | Landmark signs (also side doors and window frames on the map) |
| Star on | fill #E2A53A, outline #C98A1C | Earned stars |
| Star off | no fill, outline #B9BEC8 | Stars not yet earned |
| Portrait backing | #F2DCC8 | Behind the portrait picture |

Nothing is red any more: wrong choices are amber, as in every stage of the segment.

Map colours. "Set" is the colour given in the code. "On screen" is what the learner sees after the scene's lighting; use the on-screen value in a design tool.

| Part | Set | On screen |
|---|---|---|
| Ground | #F3E6D6 | #FFF3DC |
| Floor tile, dark | #93A0C6 | #9EA9CC |
| Floor tile, light | #A3AFD2 | #AFB9D8 |
| Wall face | #FFF3E5 | #F5E3CC |
| Wall cap (wood) | #D9A05B | #E9A95E |
| Room door | #E89A3C | #DF8F34 |
| Door frame | #B86F1E | #C6751F |
| Room 12 door once found | #2FAE62, glowing | #37C46C |
| Side doors, window frames | #1F7F8C | #1D767C to #228690 |
| Window glass | #BFE6F5, faint glow | #C9F1FA |
| Plant leaves | #5FAE5A | #5EA854 to #66B55A |
| Plant pot | #F2E3CF | |
| Floor ring and trail | #8A4FB0 | #8A4FB0 (not lit) |
| Shadow under Ananya | #20334A at 18% | |

The "on screen" values were sampled from the page earlier in the project; the "set" values were read from the code today.

### 5.2 Type

One family, stored in the project (`src/assets/fonts/outfit/`): **Outfit** (variable weight). The two titles used Switzer before; the segment's design file now points its title face at Outfit too.

| Text | Weight | Desktop | Phone portrait | Phone landscape | Colour |
|---|---|---|---|---|---|
| Header title "Find Room 12" | 700 | 19 | 16 | 16 | #0E1A40 |
| Instruction panel | 600, line height 1.35 | 20 | 16 | 16 | #0E1A40 |
| Feedback bar | 500; its title 750 | 17; title 19 | 15; title 16 | 15; title 16 | text #0E1A40; title green or amber |
| Goal | 600; "Room 12" 900 | 16 | 13 | 14 | #0E1A40 |
| Landmark sign | 700 | 15 | 12 | 12 | #FFFFFF |
| Room board | 700 | 18 | 15 | 15 | #0E1A40 |
| Transcript | 400, line height 1.4 | 15 | 14 | 15 | #0E1A40 |
| Start card title | 750, line height 1.1, letter spacing −2.5%, centred | 34 | 24 | 24 | #0E1A40 |
| Start card sentence | 400, line height 24, centred | 16 | 16 | 16 | #3D4560 |
| "Start" | 700 | 27 | 17 | 17 | #FFFFFF |
| End card title | 750, letter spacing −2.5%, centred | 34 | 22 | 22 | #0E1A40 |
| "Continue" | 700, letter spacing 0.5% | 17 | 17 | 17 | #FFFFFF |
| "No 3D" message | 400, centred | 16 | 16 | 16 | #3D4560 |
| Pop-up title / text / buttons | 750 / 400 / 700 | 26 / 17 / 17 | same | same | navy, muted, white on navy |

Sizes are in px, rounded. Text that scales on the map follows the map's width with a floor: goal 1.15% (at least 14, and 13 on screens up to 640 wide), sign 1.05% (at least 12), board 1.3% (at least 15), titles 2.6% (24 or 22 at least, 34 at most). The header, instruction and feedback sizes are the kit's (smaller on screens up to 760 wide or 560 high).

### 5.3 Corners, shadows, strokes

| Part | Corner radius | Shadow or stroke |
|---|---|---|
| Panel (kit) | 28 (22 on small screens) | none; a 10 px navy frame around it (6 on small screens) |
| Header buttons, instruction panel, feedback bar (kit) | circle / 20 / 20 | soft (`--lk-shadow`); the instruction panel adds a 6 px blue inner left edge |
| Map | 20 | soft: 0 1 2 #0E1A40 6% plus 0 6 18 −10 #0E1A40 22% |
| Goal, stars | 99 (pill) | the same soft shadow |
| Arrow | circle | 3 px outline; lifted soft shadow: 0 2 4 #0E1A40 8% plus 0 14 30 −14 #0E1A40 35% |
| Room board | 14 | 3 px outline; the same lifted shadow |
| Sign | 99 | none |
| Portrait | circle | 3 px white rim, then a 3 px purple ring outside it; 0 6 12 −4 #0E1A40 50% |
| Start, Continue | 20 (Start), 14 (Continue) | lifted soft shadow |
| Start card, end card | 20 | lifted soft shadow |
| Transcript | 14 | 2 px amber inner edge plus the soft shadow |
| Pop-ups (kit) | 28 | lifted soft shadow over a navy veil |

There are no solid "lips" (hard shadows with no blur under buttons) any more: the segment's new look uses soft shadows only.

---

## 6. The map

### 6.1 What it is

One small school building seen from the south and from above, drawn live in 3D with three.js. It is built from simple boxes: square floor tiles, low walls with a wooden cap, doors, windows and three plants. There is no picture file for the map.

The camera never turns. North is always up. It looks down at 60° above the ground and has no perspective, so things do not get smaller with distance. It only slides to follow Ananya and zooms in or out. Because of this, the whole map could be replaced by one flat illustration that is scaled and moved.

### 6.2 The plan

The map is measured in units. One floor tile is 0.8 units. Every corridor is 3 tiles wide (2.4 units). Walls are 0.8 units high. The floor has 216 tiles on a grid of 23 columns by 25 rows.

```
column   0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2
                 2     12    14                              doors on the north wall
row  0       · · · · · · · · ·                               room alcove
     1       · · · · · · · · ·
     2       · · · · R · · · ·                               R  where she stands to choose
     3             · · ·               · · ·                 window at the top of the main corridor
     4             · · ·               · · ·
     5             · · ·               · · ·                 (dead end above Junction 3)
     6             · · ·               · · ·
     7   · · · · · · · · · · · · · · · · · ·
     8   · · · · · · 5 · · · · 4 · · · · 3 ·                 Classroom Wing; Washrooms door at its west end
     9   · · · · · · · · · · · · · · · · · ·
    10                       · · ·     · · ·
    11                       · · ·     · · ·                 Store Room branch (door at its south end)
    12                       · · ·     · · · · · · · ·
    13                       · · ·     · 2 · · · · · ·       Canteen branch (door at its east end)
    14                                 · · · · · · · ·
    15                                 · · ·
    16                                 · · ·
    17                       · · · · · · · ·
    18                       · · · · · · 1 ·                 Library branch (door at its west end)
    19                       · · · · · · · ·
    20                                 · · ·
    21                                 · · ·
    22                         · · · · · · · · · · ·
    23                         · · · · · S · · · · ·         S  start; a window at each end
    24                         · · · · · · · · · · ·
```

`·` is a floor tile. `S` is the start, `1` to `5` the junctions, `R` the place where Ananya stands to choose a room.

| Area | Columns | Rows | Tiles |
|---|---|---|---|
| Main corridor (north–south) | 15–17 | 3–24 | 3 × 22 |
| Start corridor (east–west, at the south end) | 11–21 | 22–24 | 11 × 3 |
| Library branch (west) | 10–14 | 17–19 | 5 × 3 |
| Canteen branch (east) | 18–22 | 12–14 | 5 × 3 |
| Classroom Wing (west, to the Washrooms) | 0–14 | 7–9 | 15 × 3 |
| Store Room branch (south off the wing) | 10–12 | 10–13 | 3 × 4 |
| Room corridor (north off the wing) | 5–7 | 2–6 | 3 × 5 |
| Room alcove | 2–10 | 0–2 | 9 × 3 |

### 6.3 Places, in map units

x grows to the east, z grows to the south. This is how the code stores them (`src/stage3/map.js`).

| Place | x | z |
|---|---|---|
| Start | 0 | 12 |
| Junction 1 | 0 | 8 |
| Junction 2 | 0 | 4 |
| Junction 3 | 0 | 0 |
| Wing entry (passed through without stopping) | −2 | 0 |
| Junction 4 | −4 | 0 |
| Junction 5 | −8 | 0 |
| Room choice stand | −8 | −5 |
| Room 2 door | −10.4 | −6.8 |
| Room 12 door | −8 | −6.8 |
| Room 14 door | −5.6 | −6.8 |
| "Library" sign | −4.6 | 8 |
| "Canteen" sign | 4.6 | 4 |
| "Classroom Wing" sign | −2.6 | −1.9 |
| "Store Room" sign | −4 | 3.8 |

Junctions are 4 units apart on the main corridor and in the wing. The room doors are 2.4 units apart.

### 6.4 What stands on the map

| Thing | How many | Size (units) | Where |
|---|---|---|---|
| Floor tile | 216 | 0.78 square, 0.1 thick; two blues in a checkerboard | the plan above |
| Wall | on every open floor edge | 0.8 high, 0.14 thick; a wood cap 0.07 high on top | |
| Room door | 3 | frame 1.5 wide × 1.5 high; orange door 1.2 × 1.3 in front | north wall of the alcove |
| Side door | 4 | frame 1.5 wide × 1.3 high; teal door 1.2 × 1.1 | ends of the Library, Canteen and Store Room branches; west end of the wing (Washrooms) |
| Window | 3 | teal frame 1.5 × 0.7; pale blue glass 1.2 × 0.46 | north end of the main corridor; both ends of the start corridor |
| Plant | 3 | cream pot 0.3 high; green cone 0.8 high | right of the start; far west end of the wing; right of Room 14 |
| Ground | 1 | a large cream sheet under everything | |

Doors and windows on east and west walls are seen edge-on, as short slivers in the wall line. Only the room doors, the Store Room door and the north window face the camera.

Lighting: soft, even daylight (a sky light at strength 2.5 and a warm sun from the upper left at 1.6). Nothing casts a shadow; the side of a wall that faces the camera just reads a little darker than its top.

On the map but belonging to Ananya: a purple ring on the floor under her (radius 0.5 to 0.62 units), a faint round shadow, and the trail, one purple dot (radius 0.09) every 0.55 units along the centre line of the corridors she has walked.

### 6.5 Camera framings

The camera has five framings. "Half height" is how many units fit between the middle and the top of the stage.

| Framing | Half height | Looks at | Used |
|---|---|---|---|
| Overview | 12.5 | the middle of the building (x −3, z 3.5) | before "Start", the first 0.8 s, the ending's pan |
| Junction | 6.2 | 0.8 units north of Ananya | every junction and every walk |
| Rooms | 4.7 | 0.9 units north of the room stand | the room choice |
| Ending, tracking | 2.9 | just below Room 12's door | first shot of the ending |
| Ending, push-in | 2.3 | Room 12's doorstep | last shot of the ending |

Each framing in `game.js` (`VIEW`) also has a smallest scale, in px per map unit. The overview and the ending's shots have none; the junction framing has 28 and the rooms framing 40. Where the map is too short (or too narrow) for that, the camera closes in instead of shrinking the map, so on a phone the arrows stay clear of Ananya's portrait and the three room boards do not overlap. The scale is blended with the framing, so the camera never jumps. On a map under 360 px high the camera also looks at her (not 0.8 units ahead) at junctions, and 1.4 units north of her (not 0.9) at the doors, so the arrow behind her and the boards above the doors stay on screen.

Scale on screen, in px per unit across the screen (multiply by 0.8 for one tile; distances up and down the screen are 0.866 of this for floor depth, and 0.5 of this for height). Measured on 9 December 2026 on the map's real size (the instruction panel is shown at junctions and doors, not in the overview or the ending):

| Framing | Desktop | 1280 × 720 | Phone portrait | Phone landscape |
|---|---|---|---|---|
| Overview | 28.6 | 21.4 | 11.3 | 9.8 |
| Junction | 52.5 | 38.0 | 28.0 (floor) | 28.0 (floor) |
| Rooms | 69.3 | 50.1 | 40.0 (floor) | 40.0 (floor) |
| Ending, tracking | 123.4 | 92.4 | 48.8 | 42.1 |
| Ending, push-in | 155.7 | 116.5 | 61.6 | 53.0 |

Rule: on a map wider than 5:4, `2 × half height` units fit from top to bottom. On a narrower map the camera zooms out so that `2.5 × half height` units fit across, which is why the building looks small on an upright phone. Then the floor above applies.

Example: at the desktop junction framing one tile is 42 px wide and 36 px deep, and an arrow stands 2.7 units from Ananya, which is 142 px to the side or 123 px above or below her.

---

## 7. Parts on screen

Sizes are for desktop unless a line says otherwise.

### 7.1 Ananya (the marker)

A round portrait that always stays upright, standing on the purple floor ring.

- Circle 75 on desktop (52 on phones). Picture `ananya-face.png`, cropped to her face (focus 45% across, 30% down), on #F2DCC8.
- 3 px white rim, 3 px purple ring outside it, soft drop shadow.
- Placed so that its bottom edge is just below the point on the floor where she stands (8% of its height below).

| State | Look |
|---|---|
| Standing | still |
| Walking | bobs up and down 2.5 px, about twice a second; trail dots appear behind her |
| Leaving (ending) | fades out and shrinks to 55% over 0.7 s as she goes through the door |

### 7.2 Direction arrow

A round button standing on the corridor it leads to, 2.7 units from Ananya.

- Circle 64 (48 on phones), white, 3 px navy outline, a lifted soft shadow (no lip).
- Glyph: an arrow with a straight shaft and an open head, 58% of the button, navy with round ends. It is drawn pointing up and rotated to the direction on the map.
- Spoken names: "Go straight", "Turn left", "Turn right".

| State | Fill | Outline | Glyph | Other |
|---|---|---|---|---|
| Ready | #FFFFFF | #0E1A40 | #0E1A40 | lifted soft shadow |
| Hover | #EEF2FD | #3557C5 | #3557C5 | 0.15 s colour change |
| Locked (a line is playing) | | | | 60% opacity |
| Right | #DCF6E6 | #136C3E | #136C3E | held 0.18 s, then all arrows disappear |
| Wrong | #FDF2DF | #A3610C | #A3610C | shakes in place; stays amber until the spoken reason ends |
| Hint | #FFF1A8 | #3557C5 | #0E1A40 | a blue ring pulses out of it three times (0.9 s each); 2.6 s in all |
| The way (after a second wrong try) | #F2FBF5 | #136C3E, dashed | #136C3E | until it is chosen |
| Focus | | | | 3 px blue focus ring, 2 px outside |

Positions (top-left corner; "down" is Junction 4's Left):
Desktop: up 688, 355 · left 547, 478 · right 830, 478 · down 688, 601 (63 px buttons).
Phone portrait: up 171, 382 · left 95, 447 · right 247, 447 · down 171, 513.
Phone landscape: up 398, 124 · left 322, 190 · right 474, 190 · down 398, 255.
On the phones the "straight" arrow touches the portrait's rim by up to 6 px; nothing else touches it.

### 7.3 Room board

A number board floating above each room door.

- At least 8.2% of the map's width or 92 px wide, 48 high; white, 3 px navy outline, radius 14, a lifted soft shadow, padding 6 / 12.
- Centred over its door.

States as for the arrows (hover, locked, right, wrong, Hint, the way, focus). A board that shows green, amber, yellow or the dashed edge is at full opacity; only a plain locked board is at 60%.

Desktop positions (113 × 48): Room 2 at 497, 338 · Room 12 at 663, 338 · Room 14 at 830, 338.
Phone portrait (92 × 48): 53, 352 · 149, 352 · 245, 352. Phone landscape (92 × 48): 280, 143 · 376, 143 · 472, 143. The boards are 4 px apart on the phones; they no longer overlap.

### 7.4 Landmark sign

A teal name pill over a side branch. Not a button.

- Hugs its text, padding 4 / 12, fill #1F7F8C, white text, pill corners. 26 high on desktop, 23 on phones.
- Widths on desktop: "Library" 73, "Canteen" 80, "Classroom Wing" 133, "Store Room" about 102.
- Appears the moment Ananya leaves the junction beside it and stays for the rest of the game.

### 7.5 Goal

"Help Ananya reach **Room 12**". A white pill (94% white), padding 8 / 14, soft shadow, top left. Fades out during the ending.

### 7.6 Stars

Three stars in a white pill (94% white), padding 6 / 10, gap 4, top right. Each star is a five-pointed outline; earned stars are filled gold. They fill from the left. A star pops (grows to 150% and back) when it is earned. The stars stay on screen during the ending.

### 7.7 Instruction panel and feedback bar (lesson kit)

Both are the kit's, above and below the map; neither covers it.

- **Instruction panel**: a white card with a blue left edge, between the header and the map. "Which way did the Senior say? Tap an arrow." at junctions, "Which room is Room 12? Tap its board." at the doors. It is shown while the learner plays (choosing, feedback, walking, Listen) and hidden before "Start", during the opening and from the moment Room 12 is chosen. When it appears or goes, the map grows or shrinks to fill the space and the camera keeps Ananya in the same place.
- **Feedback bar**: under the map; its space is always kept, so the map never jumps. Green with a tick: "That's it!" and the direction. Amber with a bulb: "Not quite" (first wrong try at a stop), "Here it is" (later wrong tries) or "Hint". White with an i: the opening line. A right answer's words stay until the next choice opens; a wrong answer's stay until the next tap. Cleared by "Start again" and when the ending's pan begins.

### 7.8 Transcript

Shown only when no sound can play. Amber-cream box (#FDF2DF, 2 px #F1CF9A inner edge, soft shadow), radius 14, padding 10 / 16, at most 620 wide, at the bottom centre of the map, 12 above its edge.

### 7.9 Header controls (lesson kit)

The old "Reset" and "Ask again" buttons on the map are gone. Their jobs moved to the shared header:

| Control | What it does here | Open when |
|---|---|---|
| Back (chevron) | to the learning path | always |
| Progress dots | seven: Start, Junctions 1 to 5, the rooms. Done green, the current stop a long navy bar. All done from the moment Room 12 is chosen | (not a button) |
| Hint | lights the right arrow or board, writes the hint, says the directions again (section 2.3) | after a wrong try, until the right choice |
| Pause | the Pause pop-up: Resume, Start again (the old Reset), Back to the learning path | always |
| Listen | the Senior's directions again (the old Ask again) | only while the game waits for a choice; lit blue while they play |
| Timer | 4:30 half ring, counts down from the first junction | always shown |

### 7.10 Start card

- **Veil**: the whole map, #F3F4F6 at 72% with a 3 px blur of the map behind it.
- **Card**: white, radius 20, padding 26 top / 28 sides / 28 bottom, at most 460 wide, items centred with 12 between them, a lifted soft shadow.
- Title, one sentence, then the **Start** button: a navy button (radius 20) with a white disc holding a play triangle, then the word "Start".

| | Card | Start button |
|---|---|---|
| Desktop | 460 × 257 at 490, 313 | 197 × 88; disc 63 |
| Phone portrait | 322 × 239 at 34, 298 (title on two lines) | 120 × 54; disc 40 |
| Phone landscape | 460 × 212 at 192, 84 | 122 × 54; disc 40 |

### 7.11 Letterbox and black cut

Two black bars across the top and bottom of the map, each 9% of its height (64 px on desktop). They slide in for the ending. The black cut is a black sheet over the whole map that fades in and out.

### 7.12 End pictures and end card

- Two pictures, each shown whole in the map's frame (since 22 December 2026; before, they were cropped to cover it, losing about a sixth at the top and bottom on a computer screen). Where the frame is wider than the picture, the space at its sides is the same picture blurred (`registration-1-glow.webp`, `registration-2-glow.webp`, made from the pictures with ffmpeg); where it is taller, the wall's peach above and the floor's lavender below. The second fades in over the first.
- **Card**: 96% white, radius 20, padding 16 top / 28 sides / 20 bottom, centred, 16 above the frame's bottom, a lifted soft shadow. Three gold stars (34 px each, gap 6), the title, then **Continue** (navy, radius 14, 149 × 52, with a small play triangle after the word).
- "Continue" is hidden until the narrator has finished. It then takes the keyboard focus.

| | Card with Continue | Card before Continue |
|---|---|---|
| Desktop | 442 × 181 at 499, 603 | 442 × 121 at 499, 663 |
| Phone portrait | 306 × 166 at 42, 584 | 306 × 106 |
| Phone landscape | 306 × 166 at 269, 130 | 306 × 106 |

### 7.13 Launch cover

When the stage is opened from the learning path, a navy cover with "Stage 3" and "Find Room 12" is already over the page. Its words rise and fade, then the cover lifts away upwards (about 1 second in all). Opened any other way, there is no cover. With reduced motion there is no cover either (the cover is created hidden, and `liftCover()` in `src/ui/motion.js` hides it).

---

## 8. Screens, one by one

| # | Screen | Picture |
|---|---|---|
| 1 | Before it begins | ![Before it begins](references/stage3/01-before-start.png) |
| 2 | Opening line | ![Opening](references/stage3/02-opening-line.png) |
| 3 | Start junction: three arrows | ![Start junction](references/stage3/03-start-junction.png) |
| 4 | A wrong turn: "Not quite", Hint appears | ![Wrong turn](references/stage3/04-wrong-turn.png) |
| 4b | The Hint: the right arrow lights up, the directions replay | ![Hint](references/stage3/04b-hint.png) |
| 5 | A right turn: she walks | ![Walking](references/stage3/05-right-turn-walking.png) |
| 6 | Junction 2 (the Library sign has appeared) | ![Junction 2](references/stage3/06-junction-2.png) |
| 7 | Junction 3: turning left into the wing | ![Junction 3](references/stage3/07-junction-3-turn-left.png) |
| 8 | Junction 4, in the wing: first star | ![Junction 4](references/stage3/08-junction-4-in-the-wing.png) |
| 9 | Junction 5: turning right to the rooms | ![Junction 5](references/stage3/09-junction-5-turn-right.png) |
| 10 | Choose the room: second star | ![Rooms](references/stage3/10-choose-the-room.png) |
| 11 | A wrong room | ![Wrong room](references/stage3/11-wrong-room.png) |
| 12 | Ending, shot 1: to the door, every dot done | ![Tracking](references/stage3/12-ending-tracking.png) |
| 13 | Ending, shot 2: the route she walked | ![Pan](references/stage3/13-ending-pan.png) |
| 14 | Registration, picture 1 | ![Registration 1](references/stage3/14-registration-1.jpg) |
| 15 | Registration, picture 2, with Continue | ![Registration 2](references/stage3/15-registration-2-continue.jpg) |

Phone portrait:

| Before it begins | Start junction | Junction 4 | Choose the room |
|---|---|---|---|
| ![](references/stage3/phone-portrait-1-before-start.png) | ![](references/stage3/phone-portrait-2-start-junction.png) | ![](references/stage3/phone-portrait-3-junction-4.png) | ![](references/stage3/phone-portrait-4-choose-the-room.png) |

Phone landscape:

| Before it begins | Start junction |
|---|---|
| ![](references/stage3/phone-landscape-1-before-start.png) | ![](references/stage3/phone-landscape-2-start-junction.png) |

| Junction 4 | Choose the room |
|---|---|
| ![](references/stage3/phone-landscape-3-junction-4.png) | ![](references/stage3/phone-landscape-4-choose-the-room.png) |

All pictures were taken on 9 December 2026 from a real play-through (not dev-menu jumps), so the trail shows.

What is open on each screen:

| State of the game | Arrows or boards | Instruction panel | Listen | Hint | Pause, Start again | Feedback bar | Timer |
|---|---|---|---|---|---|---|---|
| Before "Start" | hidden | hidden | greyed | hidden | open | empty | 4:30, waiting |
| Opening (the two lines play) | hidden | hidden | greyed | hidden | open | the opening line, then empty | waiting |
| Waiting for a choice | shown, open | shown | open | after a wrong try | open | the last wrong answer, or empty | running |
| Feedback on a wrong choice | shown, locked | shown | greyed | shown | open | "Not quite" / "Here it is" | running |
| Walking | hidden | shown | greyed | hidden | open | "That's it!" | running |
| Listen or Hint is replaying | shown, locked | shown | lit blue | as before | open | as before ("Hint" after a Hint) | running |
| Ending, camera shots | hidden | hidden | greyed | hidden | open | "That's it!" (first shot only) | stopped |
| End pictures | hidden | hidden | greyed | hidden | open | empty | stopped |

---

## 9. Motion and timing

### 9.1 Opening

| When | What |
|---|---|
| Tap "Start" | The veil and card disappear at once |
| 0 to 0.8 s | The whole building is held on screen |
| 0.8 s | The camera eases in on Ananya (settles in about 1 s). The opening line is written in the feedback bar and spoken (4.5 s; the bar stays at least 4.8 s, its reading time) |
| after it | The bar clears. The directions are spoken (5.6 s). Nothing is written |
| after them | The instruction panel appears (the map shrinks to make room), the arrows appear and the timer starts, about 12.7 s after "Start" |

### 9.2 During play

| What | How |
|---|---|
| Arrows, boards, signs, the instruction panel, the feedback bar's words | appear and disappear at once (the bar's colour fades over 0.2 s) |
| Hover on an arrow | colour change over 0.15 s |
| Wrong choice | shakes sideways 6 px, fading out, over 0.45 s (a CSS animation of `translate`, so it never fights the frame loop, which places the button with `transform`); stays amber until the spoken reason ends (at least 0.3 s) |
| Right choice | green for 0.18 s ("That's it!" in the bar at once), then the walk starts and the line is spoken alongside it |
| Walk | gentle start and stop along the centre of the corridor. Time = distance ÷ 3 + 0.25 s: 1.6 s between junctions, 0.9 s + 0.9 s through the turn into the wing, 1.9 s up to the doors |
| Portrait while walking | bobs 2.5 px, about twice a second |
| Trail | a dot every 0.55 units |
| Camera | follows her with a soft spring; never turns |
| Arriving at the doors | the camera zooms from the junction framing to the rooms framing |
| Star earned | pops to 150% and back, 0.16 s each way |
| Next choice opens | when she has arrived, the line has ended, the camera has settled, at least 0.25 s have passed and the bar's words have had their reading time (2.6 s at least, from the tap); then the bar clears |
| Hint | the right arrow or board turns yellow with a blue ring pulsing out three times; back to normal after 2.6 s |
| Pause | everything stands still where it is: the voice, the walk, the bob, the camera, the timer, every wait. CSS fades already running (the black cut) finish |

### 9.3 The ending

It starts when Room 12 is tapped. Nothing can be tapped during it except Back and Pause (Listen is greyed out).

| Step | Length | What happens |
|---|---|---|
| Tap | | The timer stops, every dot turns green, Hint goes, the instruction panel goes (the map grows), "That's it! You found Room 12." is in the feedback bar. The board is green for 0.18 s |
| Shot 1, tracking | 1.7 s | Letterbox bars slide in (0.6 s). The goal fades out (0.3 s). "Excellent! You found Room 12." is spoken. The camera closes in and follows Ananya to the door. On arrival the door turns green and the third star pops |
| Hold | until the line ends, at least 0.5 s | |
| Shot 2, pan | 2.6 s, then 0.45 s still | The feedback bar clears. The camera pulls back to the whole building, showing all four signs and the dotted route from the start to Room 12 |
| Shot 3, push-in | 1.8 s | The camera moves in close on Room 12's door. 0.9 s in, Ananya walks through the door (1 s) while her portrait fades and shrinks. 0.25 s later the stage fades to black (0.7 s) |
| Black | 0.4 s | |
| Picture 1 | fades in over 0.7 s | Ananya arrives at the registration desk. She says "Here it is! Room 12." |
| Picture 2 | fades in over 0.5 s | She hands over her form. 0.45 s later the narrator says the closing line |
| Continue | appears at once | After the narrator finishes. It has the keyboard focus |

From tapping Room 12 to "Continue" is about 16 to 18 seconds (the pictures start after about 9). The camera shots ease in and out.

---

## 10. Pictures, sounds, fonts and libraries

Paths are inside `segment-3/`.

### 10.1 Pictures

| File | Size | Format | Used for | Status |
|---|---|---|---|---|
| `src/assets/art/stage3/ananya-face.png` | 320 × 320, 131 KB | PNG | Ananya's portrait | **Temporary.** Cropped from the Stage 2 corridor picture, so a piece of a clock shows at its left edge and part of a teal sign at its right edge. A clean portrait on a plain background is needed |
| `src/assets/art/stage3/registration-1-arrives.webp` | 1672 × 941, 146 KB | WebP | End picture 1 | Supplied |
| `src/assets/art/stage3/registration-2-hands-over.webp` | 1672 × 941, 147 KB | WebP | End picture 2 | Supplied |

Everything else is drawn by the code: the map, doors, windows, plants, arrows, stars, trail, signs and boards. There is no picture of the map.

### 10.2 Sounds

- 20 clips in `src/assets/audio/stage3/`, listed in section 3.2. MP3, mono, 44.1 kHz, 64 kbps. 437 KB in all.
- They are **AI voices** made with ElevenLabs, standing in for approved voiceover: narrator "Samayra", Senior "Dev Shah", Ananya "Saavi". The same three voices are used in the rest of Segment 3.
- The untouched downloads are kept in `assets-source/audio/stage3/` (not published).
- To make them again: `node scripts/make-stage3-audio.mjs` (add `--force` to re-record lines that already exist). It needs `ELEVENLABS_API_KEY` in the `.env` file, which is never committed, and `ffmpeg`. The script evens out the loudness of every clip and adds a short silence at the start and end. The words to record are in the same script.
- There is no music and there are no sound effects.

### 10.3 Icons

Drawn in code, not picture files. The header's icons (back chevron, bulb, pause, loudspeaker, clock, tick, i) are the lesson kit's (`shared/lesson/lesson.js`). The game's own: play triangle (Start, Continue; `src/ui/icons.js`), the direction arrow and the star (`src/stage3/ui.js`).

### 10.4 Fonts

| Family | File | Licence file |
|---|---|---|
| Outfit, variable weight | `src/assets/fonts/outfit/outfit-latin-wght-normal.woff2` (and `-latin-ext-`) | `OFL.txt` |
| Switzer, variable weight | `src/assets/fonts/switzer/Switzer-Variable.woff2` | `FFL.txt` (still loaded by the segment's design file; no longer used on this page) |

### 10.5 Libraries

| Library | File | Used for |
|---|---|---|
| three.js r187 | `lib/three.module.min.js` (891 KB) | drawing the map |
| GSAP 3.15.1 | `lib/gsap.min.js` (92 KB) | the star pop, the launch cover (the shake is CSS now) |

Both are stored in the project. The page loads nothing from other websites.

---

## 11. How it is built

Plain HTML, CSS and JavaScript. There is no build step: the browser loads the files as they are.

### 11.1 Files

| File | What it holds |
|---|---|
| `stage3.html` | The page: an empty `<main id="app">`, the style sheet and the game script |
| `src/stage3/game.js` | The route, the words (feedback, instructions, hints), the state, the flow, the stage timer's length, the camera framings, movement, the animation loop, input, completion |
| `src/stage3/map.js` | The plan, the places, the sign positions, the map's colours; builds the 3D map |
| `src/stage3/camera.js` | The camera: follow, timed glide, the smallest scale on short screens, and turning a map position into a screen position |
| `src/stage3/audio.js` | One voice at a time: recorded clip, then the device's voice, then silence; pause and resume for the Pause pop-up |
| `src/stage3/ui.js` | Builds the lesson frame (`createLesson`) and all the HTML over the map |
| `shared/lesson/lesson.js`, `lesson.css` | The lesson kit shared by every stage: header, dots, Hint, Pause pop-up, Listen, timer, instruction panel, feedback bar, waits that stop while paused (`lesson.wait`), `readTime` |
| `src/styles/stage3.css` | This stage's styles. It imports `src/styles/design.css`, the segment's shared styles (buttons, fonts, colours, the new look), which imports the kit's `lesson.css` first |
| `src/ui/motion.js`, `src/ui/icons.js` | Shared motion helpers and icons |
| `src/path/stages.js` | The learning path's list of stages and the saved progress |
| `src/core/manifest.js` | Generated list of media files; the game finds its sound files through it |
| `scripts/make-stage3-audio.mjs` | Makes the sound files |
| `tests/e2e/stage3-spec.mjs` | The acceptance test |

A comment at the top of `game.js` says it was "built to STAGE3-BUILD.md". That file is not in the repository; this file is the reference now.

### 11.2 State

The game keeps one state object:

| Field | Values |
|---|---|
| `node` | `START`, `J1`, `J2`, `J3`, `J4`, `J5`, `ROOMS` |
| `heading` | `N`, `W` (also `S`, `E` are understood) |
| `phase` | `boot`, `intro`, `ready`, `feedback`, `moving`, `replay`, `cinema`, `complete` |
| `stars` | 0 to 3 |
| `revealedSigns` | names of the signs shown so far |
| `pos` | Ananya's place on the map (x, z) |
| `wrongHere` | wrong tries at the current stop (1: "Not quite"; 2 or more: "Here it is") |
| `session` | a counter that goes up on every "Start again" (and dev-menu jump) |

Beside it, a few flags: `ending` (Room 12 has been chosen), `held` (the Pause pop-up or "Time is up" is open: the frame loop stands still), `pendingHint` (Hint tapped while a reason was still being said).

What each phase means:

| Phase | Meaning |
|---|---|
| `boot` | Before "Start" |
| `intro` | The opening lines are playing |
| `ready` | Waiting for a choice. The only phase in which a choice, Listen or Hint is acted on (the timer starts the first time) |
| `feedback` | A choice was tapped; its colour and (if wrong) its reason are showing |
| `moving` | Ananya is walking; also the ending's first shot |
| `replay` | Listen (or Hint) is replaying the directions |
| `cinema` | The ending's pan, push-in and black |
| `complete` | The end pictures |

The route is one table in `game.js` (`ROUTE`): for each stop, the arrows offered, the right one, where the walk goes, the sign to show, where a star is earned, any new facing, and the words for the right answer and for each wrong answer.

How "Start again" stays safe: every step that waits (for a line, a walk, a pause) remembers the session number it started in and stops quietly if the number has changed. So a restart in the middle of anything cannot be followed by a late step from the old game. Waits use the kit's `lesson.wait()`, which stands still while the Pause pop-up is open and is dropped on a restart.

One loop runs every frame: unless the game is paused, it moves Ananya, lays trail dots and moves the camera; then it places the portrait, arrows, boards and signs on screen and draws the map.

### 11.3 Links to the rest of the site

| What | How |
|---|---|
| Arriving | Opened from the learning path (`path.html`) or from the end of Stage 2. The learning path leaves a note in the browser's session storage (`segment3.cover`) so the launch cover can be shown |
| Finishing | "Continue" saves `{ stage3: 'done' }` under `segment3.progress` in the browser's local storage, and notes `segment3.justDone` so the learning path can celebrate |
| Telling a host page | "Continue" sends a `game:complete` event on `window`, with `{ gameId: 'find-room-12', stars }` |
| Taking over what happens next | A host can set `window.lessonConfig = { onComplete, nextActivityUrl }` before the game loads. With `onComplete`, the game calls it and stays put. With `nextActivityUrl`, it goes there. With neither, it goes to `./path.html` |
| For tests and tools | `window.stage3` offers `getState()` (node, heading, phase, stars, revealedSigns, pos, trail, session, and from the lesson kit `timeLeftS`, `timerRunning`, `paused`, `hintShown`), `hasFloor(x, z)`, `jump(id)`, `screen()` and `teardown()` |
| Offline | After the first visit to the published site, the whole segment works without a connection. This is switched off on a local test server |

---

## 12. Testing and the dev menu

- **Acceptance test**: with the local server running at the repository root, in `segment-3/` run
  `node tests/e2e/stage3-spec.mjs http://localhost:5173/segment-3`
  It checks the lesson frame (header, seven dots, no old top bar or map buttons), then plays the whole route with every wrong option on the way ("Not quite", "Here it is", the dashed answer edge, Hint, the shake staying in place, "That's it!" with the direction), Listen, Pause and Escape, the timer (4:30, starting at the first junction, stopping at Room 12, `?limit=3` running out), "Start again" at awkward moments (opening, a walk, feedback, Listen), Pause freezing a walk, rapid taps, the keyboard, reduced motion with the launch cover, the cover lifting without it, three small screens (740 × 360, 844 × 390, 390 × 844: arrows on screen and clear of the portrait, room boards not overlapping), soft shadows only, and missing sound. On 9 December 2026, against `python3 -m http.server`: **83 passed, 0 failed.** (8 December, before the move: 61 passed.)
  The page loader tries once more if a script does not arrive in 15 s: Python's simple server sometimes drops a connection when Chrome opens many at once.
- The test's offline check only runs against a built copy on port 4173, so it did not run. Offline play was not checked for this file.
- **Dev menu**: a small yellow hamburger button in the top-left corner of every page (key `` ` ``) jumps straight to any screen; its list closes when a screen is chosen, on a click outside it and on Escape. For this stage: `START`, `J1`, `J2`, `J3`, `J4`, `J5`, `ROOMS`, `done`. A jump sets the stars and signs as if the route so far had been walked, but lays no trail.

---

## 13. Known problems and open points

Checked on the running page on 9 December 2026, after the move to the shared lesson layout. Numbers 1 to 13 are the list from 8 December, kept so they can be followed up.

| # | Problem | Where | Now |
|---|---|---|---|
| 1 | A wrong arrow or board jumped while it shook: the GSAP shake and the frame loop both wrote the button's `transform` | all sizes | **Fixed.** The shake is a CSS animation of the separate `translate` property (`.is-shaking` in `stage3.css`); the frame loop keeps `transform`. The test checks that a shaking arrow and board stay within 8 px of where they stand |
| 2 | With reduced motion, opening the stage from the learning path left a black cover over the whole page that never lifted | all sizes | **Fixed.** The cause was `liftCover()` in `src/ui/motion.js`, which returned early with reduced motion and left a visible cover up. It has since been changed (outside this stage's work, 9 December) to hide the cover with reduced motion. The stage also creates its cover hidden, so it is safe either way. The test checks that Start can be tapped |
| 3 | The room boards overlapped each other on phones | phones | **Fixed.** On a short or narrow map the rooms framing keeps at least 40 px per map unit (the doors are then 96 px or more apart). Checked at 390 × 844, 844 × 390 and 740 × 360 |
| 4 | Messages and the transcript used half the stage's width on phones | phones | **Gone** for messages (they are in the feedback bar). The transcript now uses the map's width less 24 px |
| 5 | The message covered the end of the goal pill | phone landscape | **Gone** (no message on the map) |
| 6 | The "straight" arrow covered the top of Ananya's face | phones | **Fixed.** Junction framings keep at least 28 px per map unit, and on a map under 360 px high the camera looks at her rather than 0.8 units ahead. The "straight" arrow can still touch the top of the portrait's rim (up to 7 px) |
| 7 | Room boards stayed at 70% opacity while green or red | all sizes | **Fixed.** Every marked board or arrow is at full opacity |
| 8 | Reset and Ask again looked lighter when closed | all sizes | **Gone** (they are Pause's "Start again" and the header's Listen) |
| 9 | The "Classroom Wing" sign sits on the ground beside the wing, not over it | all sizes | Still there |
| 10 | The portrait picture is a temporary crop (section 10.1) | | Still there |
| 11 | The voices are AI stand-ins, not approved voiceover | | Still there |
| 12 | The Senior's directions are the build brief's proposed wording and still need confirming with the curriculum owner | | Still there |
| 13 | On the "No 3D" screen a sliver of the portrait showed at the top left corner | | **Fixed.** The message now has the cream background and sits over the map layer. Checked with WebGL turned off |
| 14 | On a phone on its side the map is short (about 190 px at 844 × 390): the lesson's header, instruction panel and feedback bar take the rest. Everything fits and can be tapped, but the map shows little of the building around Ananya | phone landscape | New, by design of the shared layout |
| 15 | The hint lines (section 3.3) are new wording written for this layout from the route's own feedback; they should be checked with the curriculum owner | | New |

Not checked for this file: offline play, and real phones (the phone sizes were measured in desktop Chrome at those window sizes).

---

## 14. How to change it

| To change | Edit |
|---|---|
| A feedback sentence | The words in `ROUTE` or `ROOM_FEEDBACK` in `src/stage3/game.js`, **and** the same line in `scripts/make-stage3-audio.mjs`; then make the sound again with `--force`. The acceptance test checks the exact words, so update `tests/e2e/stage3-spec.mjs` too |
| The Senior's directions | `LINES.directions` in `game.js` and in the audio script. If the route itself changes, change `ROUTE` and the map to match |
| The route (which turn is right) | `ROUTE` in `game.js`: `correct`, `path`, `next`, `heading`, `starAt`, `reveal` |
| The building | `RECTS` (floor areas), `NODES` (stops), `ROOMS` (doors) and `SIGNS` in `src/stage3/map.js`. Every stop must be on floor, and arrows are placed 2.7 units from a stop, so branches should be at least that long |
| Map colours | The `C` table in `map.js` |
| Control colours, sizes, type | `src/styles/stage3.css` (the header, instruction panel, feedback bar and pop-ups: `shared/lesson/lesson.css`, shared by every stage; do not change it for one stage) |
| The stage timer | `STAGE_LIMIT_S` at the top of `src/stage3/game.js` (270 = 1.5 × 3 minutes) |
| The instructions or hints | `INSTRUCTION` and `HINTS` in `src/stage3/game.js` |
| Ananya's portrait | Replace `src/assets/art/stage3/ananya-face.png` (square, at least 160 × 160; her face should sit a little above the middle) |
| The end pictures | Replace the two `registration-*.webp` files (16:9) and their descriptions in `src/stage3/ui.js` |
| Timings of the ending | `chooseRoom()` in `game.js` |
| Camera zoom | `VIEW` (half height and smallest scale of each framing) and the numbers passed to `cam.glide(...)` in `game.js`; `ahead()` and `roomsAhead()` for how far north of her the camera looks (section 6.5) |

After adding, removing or renaming a picture or sound file, run `node tools/refresh-file-lists.mjs` in `segment-3/` so the page and the offline copy know about it. Then run the acceptance test.

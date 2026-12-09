# Segment 3 · Stage 3 · Find Room 12 (the map game)

Everything about the map game in one file: what the learner does, every word and spoken line, the page layout at three screen sizes, colours and type, the map itself, every part on screen with its states, the motion, the pictures and sounds, and how the code is put together.

Use it to understand the game, to change it, or to rebuild it in a design tool or in another codebase.

Positions, sizes, colours and type sizes were measured on the running page in Chrome on 8 December 2026, at 1440 × 900 (desktop), 390 × 844 (phone portrait) and 844 × 390 (phone landscape). Rules and timings are copied from the code. The type sizes are the real ones on the page. (The repository's `FIGMA.md` covers the same stage but deliberately uses a smaller 12 to 14 px type scale; this file does not.)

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
| Name on the learning path | "Find Room 12" · "A listening game: hear the Senior’s directions and guide Ananya through the corridors to Room 12." · "Game · about 3 minutes" |
| Length | Played with no mistakes and no pauses, 44 seconds from "Start" to "Continue" (timed). The learner's thinking time comes on top; the learning path allows "about 3 minutes". |
| Choices | Six junctions (two or three arrows each), then one of three room doors. Seven choices in all. |
| Scoring | None. No timer, no lives, no marks. A wrong choice is explained and nothing else changes. Everyone finishes with three stars. |
| Characters | Ananya (the learner's marker), the Senior (voice only), the narrator (voice only). |
| Works with | Mouse, touch and keyboard. Works without sound (the directions are written out). Needs 3D graphics in the browser. |

![The game at the first junction](references/stage3/03-start-junction.png)

---

## 2. How the game works

### 2.1 The flow

1. **Before it begins.** The whole building is shown under a pale veil, with a card: "Help Ananya find Room 12" and a "Start" button. Tapping "Start" also lets the browser play sound.
2. **Opening.** The building is shown for 0.8 seconds. The camera then moves in on Ananya at the start. The narrator says the opening line (also shown as a message). Then the Senior says the directions. The directions are spoken only, not written.
3. **Six junctions.** At each junction, round arrow buttons stand on the corridors Ananya can take. The learner taps one.
   - **Wrong:** the arrow turns red and shakes, a red message gives the reason, and the narrator says the same words. Nothing else changes. The learner chooses again.
   - **Right:** the arrow turns green for a moment, a green message appears and is spoken, and Ananya walks to the next junction, leaving a dotted purple trail.
4. **Three doors.** After the last turn the camera moves in on three doors: Room 2, Room 12 and Room 14. The learner taps a room board. Wrong boards behave like wrong arrows.
5. **Ending.** Choosing Room 12 starts three camera shots (section 9.3), the screen goes black, and two pictures of the registration office come up. Ananya says "Here it is! Room 12." and the narrator praises the learner.
6. **Continue.** The "Continue" button marks the stage as done and returns to the Segment 3 learning path.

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
| A wrong choice costs nothing | Position, facing, stars, signs and trail stay exactly as they were. Only the message and the spoken reason appear. |
| One voice at a time | A new line always stops the one before it. |
| Choices lock while a line plays | During feedback, the other buttons are dimmed and cannot be tapped. They open again when the line ends. |
| Double taps are ignored | A second tap during feedback or walking does nothing. |
| Ask again | Bottom right. Replays the Senior's full directions from the beginning. Only open while the game waits for a choice. Changes nothing else. |
| Reset | Bottom left. Returns Ananya to the start, clears stars, signs and trail, and plays the opening again. Open at any time except before "Start" and on the end screen. It cancels anything in progress (a walk, a spoken line, the ending's camera shots). |
| Stars | Three milestones, not a score: entering the Classroom Wing, reaching the doors, choosing Room 12. |
| Signs | A landmark's name appears only after Ananya has walked past it, so the signs cannot be used to guess. The Washrooms door at the far end of the wing never gets a sign. |
| Keyboard | Arrow Up = straight, Arrow Left = left, Arrow Right = right (her own left and right). The room boards are reached with Tab and chosen with Enter. Every control shows a focus ring. |
| Finishes once | "Continue" works one time. |

### 2.4 When something is missing

| Situation | What the game does |
|---|---|
| A sound file cannot play | The device's own speech voice reads the line (English, India; slightly slow). |
| No speech voice either | The game carries on with the on-screen words. After the directions would have played, a box appears at the bottom: "Transcript (audio is not available on this device): …" with the directions written out. It stays until "Reset". |
| A line gets stuck | The game never waits for a line for more than 12 seconds plus 0.09 seconds per character. |
| No 3D graphics | No map and no start card. A message says: "This game needs 3D graphics, which this device or browser has turned off." Only "Back" works. |
| Reduced motion is switched on | Waits are cut to 0.06 seconds at most, walks take 45% of the usual time, the camera jumps instead of gliding, nothing shakes or pops, and the ending skips the pan and push-in (straight to black, then the pictures). |
| The tab is hidden | The game pauses drawing. On return it does not jump ahead. |

---

## 3. All the words and spoken lines

All text uses a curly apostrophe (’).

### 3.1 On screen

| Where | Words |
|---|---|
| Browser tab | "Help Ananya Find Room 12" |
| Top bar | "Back" · "Find Room 12" |
| Cover when opened from the learning path | "Stage 3" / "Find Room 12" |
| Start card | "Help Ananya find Room 12" · "Listen to the Senior’s directions. Then choose the way at each turning." · "Start" |
| Goal (always shown) | "Help Ananya reach **Room 12**" |
| Buttons (always shown) | "Reset" · "Ask again" |
| Landmark signs | "Library" · "Canteen" · "Classroom Wing" · "Store Room" |
| Room boards | "Room 2" · "Room 12" · "Room 14" |
| No sound | "Transcript (audio is not available on this device): Go straight. Take the second left. Then take the first right. Look for Room 12." |
| End card | "Registration Room Found!" · "Continue" |
| No 3D | "This game needs 3D graphics, which this device or browser has turned off." |
| For screen readers only | "Which way? Choose an arrow." · "Which way now?" · "Which room? Room 2, Room 12 or Room 14." · stars: "0 of 3 stars" to "3 of 3 stars" · arrow names: "Go straight", "Turn left", "Turn right" |
| Picture descriptions (alt text) | "Ananya walks into the registration office, smiling, holding her folder. A staff member at the desk greets her." · "Ananya hands her registration form to the staff member at the desk." |

### 3.2 Spoken lines

Each feedback line is spoken and shown as a message at the same time. The file names are in `src/assets/audio/stage3/`.

| File | Voice | Words | Length | Also shown? |
|---|---|---|---|---|
| `intro.mp3` | Narrator | "Follow the Senior’s directions and help Ananya reach Room 12." | 4.5 s | White message |
| `directions.mp3` | Senior | "Go straight. Take the second left. Then take the first right. Look for Room 12." | 5.6 s | No (only as a transcript when there is no sound) |
| `ok-start.mp3` | Narrator | "That’s right! Go straight." | 1.6 s | Green message |
| `no-start-left.mp3` | Narrator | "Not left. Go straight first." | 2.2 s | Red message |
| `no-start-right.mp3` | Narrator | "Not right. Go straight first." | 2.0 s | Red message |
| `ok-j1.mp3` | Narrator | "Good! Keep going straight." | 1.7 s | Green message |
| `no-j1.mp3` | Narrator | "This is the first left. Take the second left." | 2.5 s | Red message |
| `ok-j2.mp3` | Narrator | "That’s right! Keep going straight." | 2.2 s | Green message |
| `no-j2.mp3` | Narrator | "This is a right turning. Look for the second left." | 3.2 s | Red message |
| `ok-j3.mp3` | Narrator | "Well done! Take the second left." | 2.2 s | Green message |
| `no-j3.mp3` | Narrator | "This is the second left. Turn left here." | 2.2 s | Red message |
| `ok-j4.mp3` | Narrator | "Good! Keep going straight." | 1.9 s | Green message |
| `no-j4.mp3` | Narrator | "Not left. Look for the first right." | 2.4 s | Red message |
| `ok-j5.mp3` | Narrator | "Great! Take the first right." | 2.1 s | Green message |
| `no-j5.mp3` | Narrator | "This is the first right. Turn right here." | 2.5 s | Red message |
| `ok-rooms.mp3` | Narrator | "Excellent! You found Room 12." | 2.3 s | Green message |
| `no-room-2.mp3` | Narrator | "That’s Room 2. Look for Room 12." | 2.2 s | Red message |
| `no-room-14.mp3` | Narrator | "That’s Room 14. Look for Room 12." | 2.9 s | Red message |
| `done-ananya.mp3` | Ananya | "Here it is! Room 12." | 1.9 s | No |
| `done-narrator.mp3` | Narrator | "Well done! You listened carefully and followed the directions correctly." | 5.0 s | No |

Words inside the pictures (part of the art, not text): "REGISTRATION OFFICE" on a teal sign in both end pictures.

---

## 4. Page layout

### 4.1 The page

The page never scrolls. From top to bottom:

1. **Top bar**: black, full width. "Back" on the left, the stage name in a pill in the centre. Both go to the learning path. There is no status pill and no button on the right.
2. **Panel**: a light grey rounded sheet (#F3F4F6) that fills the rest of the black page, with a 10 px black margin left, right and below.
3. **Stage**: the game. A cream rounded frame inside the panel. Everything in the game is inside this frame and is clipped by it.

The stage keeps a 16:9 shape and is made as large as fits in the panel. When the screen is taller than it is wide, the stage drops the 16:9 shape and fills the whole panel.

| | Desktop 1440 × 900 | Phone portrait 390 × 844 | Phone landscape 844 × 390 |
|---|---|---|---|
| Top bar | 1440 × 72, side padding 28 | 390 × 72, side padding 12 | 844 × 48, side padding 14 |
| Back | 86 × 44 at 28, 14 (chevron + "Back") | 44 × 44 circle at 12, 14 (chevron only) | 86 × 40 at 14, 4 |
| Stage name pill | 150 × 40 at 645, 16 | 150 × 40 at 120, 16 | 150 × 36 at 347, 6 |
| Panel | 1420 × 818 at 10, 72 · radius 28 · padding 10 | 370 × 762 at 10, 72 · radius 28 · padding 8 | 832 × 336 at 6, 48 · radius 18 · padding 6 |
| Stage | 1400 × 788 at 20, 87 · 16:9 | 354 × 746 at 18, 80 · fills the panel | 576 × 324 at 134, 54 · 16:9, centred |

### 4.2 Inside the stage

The map fills the stage. Controls sit in fixed places over it, 12 px from the stage's edges:

```
┌──────────────────────────────────────────────────────────────┐
│ [Help Ananya reach Room 12]     [ message ]          [★ ★ ★] │
│                                                              │
│                                                              │
│                          the map                             │
│              arrows · Ananya · signs · room boards           │
│                                                              │
│                                                              │
│ [↻ Reset]              [ transcript ]          [🔊 Ask again] │
└──────────────────────────────────────────────────────────────┘
```

| Part | Place | Desktop | Phone portrait | Phone landscape |
|---|---|---|---|---|
| Goal | top left | 231 × 36 at 32, 99 | 188 × 30 at 30, 92 | 205 × 34 at 146, 66 |
| Stars | top right | 112 × 40 at 1296, 99 | 100 × 36 at 260, 92 | 100 × 36 at 598, 66 |
| Message | top centre | 41 high at y 99, one line | 177 wide at 107, 138 (under the goal), 2 to 4 lines | y 66, up to 288 wide, 1 or 2 lines |
| Reset | bottom left | 105 × 48 at 32, 815 | 92 × 48 at 30, 766 | 96 × 48 at 146, 318 |
| Ask again | bottom right | 137 × 48 at 1271, 815 | 119 × 48 at 241, 766 | 125 × 48 at 573, 318 |
| Transcript | bottom centre, 72 above the stage's bottom | up to 620 wide | 177 wide | up to 288 wide |

Ananya stays in the same place on screen and the map slides under her: at junctions her feet are at 720, 524 on desktop (a little below the middle of the stage), 195, 468 at phone portrait and 422, 234 at phone landscape.

### 4.3 Layer order

Back to front:

| Order | Layer |
|---|---|
| 1 | The map (a 3D drawing, section 6) |
| 2 | Landmark signs |
| 3 | Ananya's portrait |
| 4 | Direction arrows and room boards |
| 5 | Letterbox bars (ending only) |
| 6 | Goal, stars, Reset, Ask again, transcript |
| 7 | Message |
| 8 | Black cut (ending only) |
| 9 | Start veil and card |
| 10 | End pictures and end card |
| 11 | "No 3D" message |

The signs, the portrait, the arrows and the boards are ordinary page elements, not part of the 3D drawing. Every frame the game works out where their map position falls on the screen and moves them there. This keeps text sharp and buttons at a tappable size whatever the zoom.

### 4.4 How sizes scale

Sizes are tied to the stage's width, with a floor so that nothing gets too small to read or tap. On a small stage the controls therefore look large against the map.

| Part | Rule | Desktop | Both phone sizes |
|---|---|---|---|
| Portrait | 5.4% of stage width, 52 to 78 px | 76 | 52 |
| Arrow | 4.6% of stage width, 48 to 64 px | 64 | 48 |
| Room board | at least 8.2% of stage width or 92 px wide; 48 high | 115 × 48 | 92 × 48 |
| Star | 2% of stage width, at least 24 px | 28 | 24 |
| Reset, Ask again | 48 high | 48 | 48 |

Every control is at least 48 px in both directions.

---

## 5. Colours, type and effects

### 5.1 Colours

Page and controls:

| Name | Value | Used for |
|---|---|---|
| Page black | #000000 | Top bar, page margin, letterbox bars, black cut, behind the end pictures |
| Panel grey | #F3F4F6 | The panel; the start veil at 72% |
| Stage cream | #F3E6D6 | The stage behind the map |
| Text | #16181D | All dark text, arrow glyphs |
| Body text | #3D4250 | Start card sentence, "No 3D" message |
| White | #FFFFFF | Cards, white message, portrait rim, sign text; goal and stars pills at 94%; end card at 96% |
| Learner purple | #8A4FB0 | Arrow outline, ring round the portrait, ring on the floor, trail dots |
| Purple lip | #6D3B8E | Solid shadow under the arrows |
| Arrow and board fill | #FFFAF2 | Arrows, room boards |
| Arrow hover | #F3D3F6 | Arrow under the pointer |
| Teal | #1F7F8C | Sign fill, room board outline (also side doors and window frames on the map) |
| Teal lip | #155E68 | Solid shadow under the room boards |
| Board hover | #D3EEFA | Room board under the pointer |
| Right green | #136C3E | Text, outline and lip of a right choice; green message text |
| Right green, soft | #DCF6E6 | Fill of a right choice; green message fill (edge #BFE5CC) |
| Wrong red | #D93636 | Outline of a wrong choice |
| Wrong red, dark | #B42323 | Lip of a wrong choice; red message text |
| Wrong red, soft | #FDECEC | Red message fill (edge #F3B8B8) |
| Star on | fill #E2A53A, outline #C98A1C | Earned stars |
| Star off | no fill, outline #B9BEC8 | Stars not yet earned |
| Button grey | fill #E9EBEF, lip #C9CDD5 | Reset and Ask again |
| Button, disabled | fill #FFFFFF 96%, text #9AA0AB, lip #CFD3DA | Reset and Ask again when closed |
| Dark button | fill #1D1F25 (hover #2A2D35), lip #000000, text #FFFFFF | Start, Continue |
| Transcript | fill #FDF2DF, edge #F1CF9A | Transcript box |
| Portrait backing | #F2DCC8 | Behind the portrait picture |
| Focus ring | #3557C5 | 3 px outline, 2 px outside the control |
| Top bar pill | #FFFFFF 8% | Stage name pill; "Back" has a 1.5 px #FFFFFF 24% outline |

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

Two families, both stored in the project (`src/assets/fonts/`):

- **Outfit** (variable weight) for everything except titles.
- **Switzer** (variable weight) for the two titles.

| Text | Family, weight | Desktop | Phone portrait | Phone landscape | Colour |
|---|---|---|---|---|---|
| "Back", stage name pill | Outfit 700 | 15 | 15 | 15 | #FFFFFF |
| Goal | Outfit 600; "Room 12" 900 | 16 | 13 | 14 | #16181D |
| Message | Outfit 700, centred | 17 | 15 | 15 | by kind |
| Landmark sign | Outfit 700 | 15 | 12 | 12 | #FFFFFF |
| Room board | Outfit 700 | 18 | 15 | 15 | #16181D |
| Reset, Ask again | Outfit 700, letter spacing 0.5% | 16 | 14 | 15 | #16181D |
| Transcript | Outfit 400 | 14 | 14 | 14 | #16181D |
| Start card title | Switzer 750, line height 1.1, letter spacing −2.5%, centred | 34 | 24 | 24 | #16181D |
| Start card sentence | Outfit 400, line height 24, centred | 16 | 16 | 16 | #3D4250 |
| "Start" | Outfit 700 | 27 | 17 | 17 | #FFFFFF |
| End card title | Switzer 750, letter spacing −2.5%, centred | 34 | 22 | 22 | #16181D |
| "Continue" | Outfit 700, letter spacing 0.5% | 17 | 17 | 17 | #FFFFFF |
| "No 3D" message | Outfit 400, centred | 16 | 16 | 16 | #3D4250 |

Sizes are in px, rounded. Where no line height is given it is the font's default (about 1.25 times the size). Text that scales follows the stage's width with a floor: goal 1.15% (at least 14, and 13 on screens up to 640 wide), message 1.2% (at least 15), sign 1.05% (at least 12), board 1.3% (at least 15), buttons 1.15% (at least 15), titles 2.6% (24 or 22 at least, 34 at most).

### 5.3 Corners, shadows, strokes

| Part | Corner radius | Shadow or stroke |
|---|---|---|
| Panel | 28 (18 at phone landscape) | none |
| Stage | 16 | soft: 0 1 2 #101828 5% plus 0 4 10 −6 #101828 8% |
| Goal, stars | 99 (pill) | the same soft shadow |
| Message | 99 (16 at phone portrait) | white: 1 px #E7E9EE edge. Green and red: 2 px inner edge. All: 0 8 18 −10 #101828 45% |
| Arrow | circle | 3 px outline; solid lip 0 4 0; plus 0 8 14 −6 #101828 45% |
| Room board | 14 | 3 px outline; solid lip 0 4 0 |
| Sign | 99 | none |
| Portrait | circle | 3 px white rim, then a 3 px purple ring outside it; 0 6 12 −4 #101828 50% |
| Reset, Ask again | 99 | solid lip 0 4 0 |
| Start, Continue | 99 | solid lip (6 px on desktop Start, 4 px on Continue) |
| Start card | 28 | 0 12 30 −18 #101828 45% |
| End card | 24 | 0 12 30 −16 #101828 50% |
| Transcript | 14 | 2 px inner edge |

The "solid lip" is a hard shadow with no blur directly under a button. It makes buttons look like raised keys and is the house style across the segment.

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

Scale on screen, in px per unit across the screen (multiply by 0.8 for one tile; distances up and down the screen are 0.866 of this for floor depth, and 0.5 of this for height):

| Framing | Desktop | Phone portrait | Phone landscape |
|---|---|---|---|
| Overview | 31.5 | 11.3 | 13.0 |
| Junction | 63.5 | 22.8 | 26.1 |
| Rooms | 83.8 | 30.1 | 34.5 |
| Ending, tracking | 135.8 | 48.8 | 55.9 |
| Ending, push-in | 171.2 | 61.6 | 70.4 |

Rule: on a stage wider than 5:4, `2 × half height` units fit from top to bottom. On a narrower stage the camera zooms out so that `2.5 × half height` units fit across, which is why the building looks small on an upright phone.

Example: at the desktop junction framing one tile is 51 px wide and 44 px deep, and an arrow stands 2.7 units from Ananya, which is 172 px to the side or 149 px above or below her.

---

## 7. Parts on screen

Sizes are for desktop unless a line says otherwise.

### 7.1 Ananya (the marker)

A round portrait that always stays upright, standing on the purple floor ring.

- Circle 76 (52 on phones). Picture `ananya-face.png`, cropped to her face (focus 45% across, 30% down), on #F2DCC8.
- 3 px white rim, 3 px purple ring outside it, soft drop shadow.
- Placed so that its bottom edge is just below the point on the floor where she stands (8% of its height below).

| State | Look |
|---|---|
| Standing | still |
| Walking | bobs up and down 2.5 px, about twice a second; trail dots appear behind her |
| Leaving (ending) | fades out and shrinks to 55% over 0.7 s as she goes through the door |

### 7.2 Direction arrow

A round button standing on the corridor it leads to, 2.7 units from Ananya.

- Circle 64 (48 on phones), fill #FFFAF2, 3 px purple outline, purple lip.
- Glyph: an arrow with a straight shaft and an open head, 58% of the button, stroke #16181D with round ends. It is drawn pointing up and rotated to the direction on the map.
- Spoken names: "Go straight", "Turn left", "Turn right".

| State | Fill | Outline | Lip | Other |
|---|---|---|---|---|
| Ready | #FFFAF2 | #8A4FB0 | #6D3B8E + soft shadow | |
| Hover | #F3D3F6 | | | 0.15 s colour change |
| Locked (a line is playing) | | | | 60% opacity |
| Right | #DCF6E6 | #136C3E | #136C3E | held 0.18 s, then all arrows disappear |
| Wrong | #FFFAF2 | #D93636 | #B42323 | shakes; stays red until the spoken reason ends |
| Focus | | | none | focus ring |

Desktop positions (top-left corner): up 688, 343 · left 516, 492 · right 860, 492 · down 688, 640.
Phone portrait: up 171, 391 · left 109, 444 · right 233, 444 · down 171, 498.
Phone landscape: up 398, 148 · left 328, 209 · right 469, 209 · down 398, 271.

### 7.3 Room board

A number board floating above each room door.

- At least 115 × 48 (92 × 48 on phones), fill #FFFAF2, 3 px teal outline, radius 14, teal lip, padding 6 / 12.
- Centred over its door.

| State | Fill | Outline | Lip | Opacity |
|---|---|---|---|---|
| Ready | #FFFAF2 | #1F7F8C | #155E68 | 100% |
| Hover | #D3EEFA | | | |
| Locked | | | | 70% |
| Right (Room 12) | #DCF6E6 | #136C3E | #136C3E | 70% |
| Wrong (Room 2, Room 14) | #FFFAF2 | #D93636 | #B42323 | 70%, shakes |

Desktop positions: Room 2 at 461, 321 · Room 12 at 663, 321 · Room 14 at 864, 321.
Phone portrait: 77, 380 · 149, 380 · 221, 380. Phone landscape: 293, 136 · 376, 136 · 459, 136.

### 7.4 Landmark sign

A teal name pill over a side branch. Not a button.

- Hugs its text, padding 4 / 12, fill #1F7F8C, white text, pill corners. 27 high on desktop, 23 on phones.
- Widths on desktop: "Library" 74, "Canteen" 81, "Classroom Wing" 134, "Store Room" 103.
- Appears the moment Ananya leaves the junction beside it and stays for the rest of the game.

### 7.5 Goal

"Help Ananya reach **Room 12**". A white pill (94% white), padding 8 / 14, soft shadow, top left. Fades out during the ending.

### 7.6 Stars

Three stars in a white pill (94% white), padding 6 / 10, gap 4, top right. Each star is a five-pointed outline; earned stars are filled gold. They fill from the left. A star pops (grows to 150% and back) when it is earned. The stars stay on screen during the ending.

### 7.7 Message

One line of feedback at the top centre. It never blocks anything and removes itself 3.6 seconds after it appears, or as soon as the next one replaces it.

| Kind | Fill | Text | Used for |
|---|---|---|---|
| Plain | #FFFFFF | #16181D | the opening line |
| Right | #DCF6E6 | #136C3E | a right choice |
| Wrong | #FDECEC | #B42323 | a wrong choice |

Padding 10 / 18, pill corners, at most 560 wide. On desktop every message fits on one line (widths from 225 to 511). On screens up to 640 wide it moves down to sit under the goal, has 16 px corners, and wraps.

### 7.8 Transcript

Shown only when no sound can play. Cream box (#FDF2DF, 2 px #F1CF9A edge), radius 14, padding 10 / 16, at most 620 wide, bottom centre.

### 7.9 Reset and Ask again

Grey pill buttons, 48 high, padding 8 / 18, an icon then a word.

- "Reset": a circular arrow icon. "Ask again": a loudspeaker icon. Icons are 19 px (17 on phones).
- Pressed: the button dims slightly. Closed: near-white with grey text.
- Both fade out during the ending.

| Button | Open when |
|---|---|
| Reset | always, except before "Start" and on the end screen |
| Ask again | only while the game waits for a choice |

### 7.10 Start card

- **Veil**: the whole stage, #F3F4F6 at 72% with a 3 px blur of the map behind it.
- **Card**: white, radius 28, padding 26 top / 28 sides / 28 bottom, at most 460 wide, items centred with 12 between them.
- Title, one sentence, then the **Start** button: a dark pill with a white disc holding a play triangle, then the word "Start".

| | Card | Start button |
|---|---|---|
| Desktop | 460 × 258 at 490, 352 | 200 × 89; disc 64; icon 30 |
| Phone portrait | 322 × 239 at 34, 334 (title on two lines) | 120 × 54; disc 40; icon 18 |
| Phone landscape | 460 × 212 at 192, 110 | 120 × 54; disc 40; icon 18 |

### 7.11 Letterbox and black cut

Two black bars across the top and bottom of the stage, each 9% of its height (71 px on desktop). They slide in for the ending. The black cut is a black sheet over the whole stage that fades in and out.

### 7.12 End pictures and end card

- Two pictures, each filling the stage and cropped to cover it. The second fades in over the first.
- **Card**: 96% white, radius 24, padding 16 top / 28 sides / 20 bottom, centred, 16 above the stage's bottom. Three gold stars (34 px each, gap 6), the title, then **Continue** (dark pill 149 × 52 with a small play triangle after the word).
- "Continue" is hidden until the narrator has finished. It then takes the keyboard focus.

| | Card with Continue | Card before Continue |
|---|---|---|
| Desktop | 450 × 183 at 495, 676 | 450 × 123 at 495, 736 |
| Phone portrait | 311 × 168 at 40, 642 | 311 × 108 |
| Phone landscape | 311 × 168 at 267, 194 | 311 × 108 |

### 7.13 Launch cover

When the stage is opened from the learning path, a black cover with "Stage 3" and "Find Room 12" is already over the page. Its words rise and fade, then the black lifts up into the top bar (about 1 second in all). Opened any other way, there is no cover.

---

## 8. Screens, one by one

| # | Screen | Picture |
|---|---|---|
| 1 | Before it begins | ![Before it begins](references/stage3/01-before-start.png) |
| 2 | Opening line | ![Opening](references/stage3/02-opening-line.png) |
| 3 | Start junction: three arrows | ![Start junction](references/stage3/03-start-junction.png) |
| 4 | A wrong turn | ![Wrong turn](references/stage3/04-wrong-turn.png) |
| 5 | A right turn: she walks | ![Walking](references/stage3/05-right-turn-walking.png) |
| 6 | Junction 2 (the Library sign has appeared) | ![Junction 2](references/stage3/06-junction-2.png) |
| 7 | Junction 3: turn left here | ![Junction 3](references/stage3/07-junction-3-turn-left.png) |
| 8 | Junction 4, in the wing: first star | ![Junction 4](references/stage3/08-junction-4-in-the-wing.png) |
| 9 | Junction 5: turn right here | ![Junction 5](references/stage3/09-junction-5-turn-right.png) |
| 10 | Choose the room: second star | ![Rooms](references/stage3/10-choose-the-room.png) |
| 11 | A wrong room | ![Wrong room](references/stage3/11-wrong-room.png) |
| 12 | Ending, shot 1: to the door, third star | ![Tracking](references/stage3/12-ending-tracking.png) |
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

What is open on each screen:

| State of the game | Arrows or boards | Ask again | Reset | Message |
|---|---|---|---|---|
| Before "Start" | hidden | closed | closed | none |
| Opening (the two lines play) | hidden | closed | open | opening line, 3.6 s |
| Waiting for a choice | shown, open | open | open | the last one, until its 3.6 s run out |
| Feedback on a wrong choice | shown, locked | closed | open | red |
| Walking | hidden | closed | open | green |
| Ask again is replaying | shown, locked | closed | open | none |
| Ending, camera shots | hidden | hidden | faded out and not tappable, but still works from the keyboard | green, first shot only |
| End pictures | hidden | hidden | closed | none |

---

## 9. Motion and timing

### 9.1 Opening

| When | What |
|---|---|
| Tap "Start" | The veil and card disappear at once |
| 0 to 0.8 s | The whole building is held on screen |
| 0.8 s | The camera eases in on Ananya (settles in about 1 s). The opening line is shown and spoken (4.5 s) |
| after it | The directions are spoken (5.6 s). Nothing is written |
| after them | The arrows appear, about 12 s after "Start" |

### 9.2 During play

| What | How |
|---|---|
| Arrows, boards, signs, messages | appear and disappear at once |
| Hover on an arrow | colour change over 0.15 s |
| Wrong choice | shakes sideways 6 px, fading out, over 0.45 s; stays red until the spoken reason ends (at least 0.3 s) |
| Right choice | green for 0.18 s, then the walk starts and the line is spoken alongside it |
| Walk | gentle start and stop along the centre of the corridor. Time = distance ÷ 3 + 0.25 s: 1.6 s between junctions, 0.9 s + 0.9 s through the turn into the wing, 1.9 s up to the doors |
| Portrait while walking | bobs 2.5 px, about twice a second |
| Trail | a dot every 0.55 units |
| Camera | follows her with a soft spring; never turns |
| Arriving at the doors | the camera zooms from the junction framing to the rooms framing |
| Star earned | pops to 150% and back, 0.16 s each way |
| Next choice opens | when she has arrived, the line has ended, and at least 0.25 s have passed |

### 9.3 The ending

It starts when Room 12 is tapped. Nothing can be tapped during it except "Back".

| Step | Length | What happens |
|---|---|---|
| Shot 1, tracking | 1.7 s | Letterbox bars slide in (0.6 s). Goal, Reset and Ask again fade out (0.3 s). The green message "Excellent! You found Room 12." is shown and spoken. The camera closes in and follows Ananya to the door. On arrival the door turns green and the third star pops |
| Hold | until the line ends, at least 0.5 s | |
| Shot 2, pan | 2.6 s, then 0.45 s still | The message goes. The camera pulls back to the whole building, showing all four signs and the dotted route from the start to Room 12 |
| Shot 3, push-in | 1.8 s | The camera moves in close on Room 12's door. 0.9 s in, Ananya walks through the door (1 s) while her portrait fades and shrinks. 0.25 s later the stage fades to black (0.7 s) |
| Black | 0.4 s | |
| Picture 1 | fades in over 0.7 s | Ananya arrives at the registration desk. She says "Here it is! Room 12." |
| Picture 2 | fades in over 0.5 s | She hands over her form. 0.45 s later the narrator says the closing line |
| Continue | appears at once | After the narrator finishes. It has the keyboard focus |

From tapping Room 12 to "Continue" is about 16 seconds (the pictures start after 8). The camera shots ease in and out.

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

Drawn in code (`src/ui/icons.js` and `src/stage3/ui.js`), not picture files: back chevron, speech bubble (stage name pill), circular arrow (Reset), loudspeaker (Ask again), play triangle (Start, Continue), the direction arrow and the star.

### 10.4 Fonts

| Family | File | Licence file |
|---|---|---|
| Outfit, variable weight | `src/assets/fonts/outfit/outfit-latin-wght-normal.woff2` (and `-latin-ext-`) | `OFL.txt` |
| Switzer, variable weight | `src/assets/fonts/switzer/Switzer-Variable.woff2` | `FFL.txt` |

### 10.5 Libraries

| Library | File | Used for |
|---|---|---|
| three.js r187 | `lib/three.module.min.js` (891 KB) | drawing the map |
| GSAP 3.15.1 | `lib/gsap.min.js` (92 KB) | the shake, the star pop, the launch cover |

Both are stored in the project. The page loads nothing from other websites.

---

## 11. How it is built

Plain HTML, CSS and JavaScript. There is no build step: the browser loads the files as they are.

### 11.1 Files

| File | What it holds |
|---|---|
| `stage3.html` | The page: an empty `<main id="app">`, the style sheet and the game script |
| `src/stage3/game.js` | The route, the words, the state, the flow, movement, the animation loop, input, completion |
| `src/stage3/map.js` | The plan, the places, the sign positions, the map's colours; builds the 3D map |
| `src/stage3/camera.js` | The camera: follow, timed glide, and turning a map position into a screen position |
| `src/stage3/audio.js` | One voice at a time: recorded clip, then the device's voice, then silence |
| `src/stage3/ui.js` | All the HTML over the map |
| `src/styles/stage3.css` | This stage's styles. It imports `src/styles/design.css`, the segment's shared styles (top bar, panel, buttons, fonts, colours) |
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
| `session` | a counter that goes up on every Reset |

What each phase means:

| Phase | Meaning |
|---|---|
| `boot` | Before "Start" |
| `intro` | The opening lines are playing |
| `ready` | Waiting for a choice. The only phase in which a choice or "Ask again" is accepted |
| `feedback` | A choice was tapped; its colour and (if wrong) its reason are showing |
| `moving` | Ananya is walking; also the ending's first shot |
| `replay` | "Ask again" is replaying the directions |
| `cinema` | The ending's pan, push-in and black |
| `complete` | The end pictures |

The route is one table in `game.js` (`ROUTE`): for each stop, the arrows offered, the right one, where the walk goes, the sign to show, where a star is earned, any new facing, and the words for the right answer and for each wrong answer.

How Reset stays safe: every step that waits (for a line, a walk, a pause) remembers the session number it started in and stops quietly if the number has changed. So a Reset in the middle of anything cannot be followed by a late step from the old game.

One loop runs every frame: it moves Ananya, lays trail dots, moves the camera, places the portrait, arrows, boards and signs on screen, and draws the map.

### 11.3 Links to the rest of the site

| What | How |
|---|---|
| Arriving | Opened from the learning path (`path.html`) or from the end of Stage 2. The learning path leaves a note in the browser's session storage (`segment3.cover`) so the launch cover can be shown |
| Finishing | "Continue" saves `{ stage3: 'done' }` under `segment3.progress` in the browser's local storage, and notes `segment3.justDone` so the learning path can celebrate |
| Telling a host page | "Continue" sends a `game:complete` event on `window`, with `{ gameId: 'find-room-12', stars }` |
| Taking over what happens next | A host can set `window.lessonConfig = { onComplete, nextActivityUrl }` before the game loads. With `onComplete`, the game calls it and stays put. With `nextActivityUrl`, it goes there. With neither, it goes to `./path.html` |
| For tests and tools | `window.stage3` offers `getState()`, `hasFloor(x, z)`, `jump(id)`, `screen()` and `teardown()` |
| Offline | After the first visit to the published site, the whole segment works without a connection. This is switched off on a local test server |

---

## 12. Testing and the dev menu

- **Acceptance test**: with the local server running at the repository root, in `segment-3/` run
  `node tests/e2e/stage3-spec.mjs http://localhost:5173/segment-3`
  It plays the whole route with every wrong option on the way, then checks Reset at awkward moments, rapid taps, the keyboard, reduced motion, a small landscape screen and missing sound. On 8 December 2026: **61 passed, 0 failed.**
- The test's offline check only runs against a built copy on port 4173, so it did not run. Offline play was not checked for this file.
- **Dev menu**: a small "DEV" tab at the bottom left of every page (key `` ` ``) jumps straight to any screen. For this stage: `START`, `J1`, `J2`, `J3`, `J4`, `J5`, `ROOMS`, `done`. A jump sets the stars and signs as if the route so far had been walked, but lays no trail.

---

## 13. Known problems and open points

Checked on the running page on 8 December 2026 unless marked.

| # | Problem | Where |
|---|---|---|
| 1 | **A wrong arrow or board is misplaced while it shakes.** For the 0.45 s of the shake it can jump to the left edge of the stage, and a board can sit half its width to the right. It snaps back afterwards. The shake and the game's own placing of the button both write the button's position | all sizes |
| 2 | **With reduced motion switched on, opening the stage from the learning path leaves a black cover over the whole page**, top bar included. It never lifts, so the game cannot be seen or used. Opened any other way, or without reduced motion, the page is fine | all sizes |
| 3 | The room boards overlap each other on phones: they are 92 wide but the doors are closer together than that (by 20 px upright, 9 px on its side) | phones |
| 4 | Messages and the transcript can only use half the stage's width on phones. Upright, every message becomes a narrow 177 px column, two to four lines deep | phones |
| 5 | The message covers the right end of the goal pill, hiding "Room 12" | phone landscape |
| 6 | The "straight" arrow covers the top of Ananya's face, and the left and right arrows touch its sides | phone portrait |
| 7 | Room boards stay at 70% opacity while they show green or red, so the colour is weaker than on the arrows | all sizes |
| 8 | Reset and Ask again look lighter when closed than when open, the reverse of the usual pattern | all sizes |
| 9 | The "Classroom Wing" sign sits on the ground beside the wing, not over it | all sizes |
| 10 | The portrait picture is a temporary crop (section 10.1) | |
| 11 | The voices are AI stand-ins, not approved voiceover | |
| 12 | The Senior's directions are the build brief's proposed wording and still need confirming with the curriculum owner | |
| 13 | On the "No 3D" screen a sliver of the portrait shows at the stage's top left corner. Seen earlier in the project; not checked again for this file | |

Not checked for this file: hover colours (taken from the style sheet), the "No 3D" screen, offline play, and real phones (the phone sizes were measured in desktop Chrome at those window sizes).

---

## 14. How to change it

| To change | Edit |
|---|---|
| A feedback sentence | The words in `ROUTE` or `ROOM_FEEDBACK` in `src/stage3/game.js`, **and** the same line in `scripts/make-stage3-audio.mjs`; then make the sound again with `--force`. The acceptance test checks the exact words, so update `tests/e2e/stage3-spec.mjs` too |
| The Senior's directions | `LINES.directions` in `game.js` and in the audio script. If the route itself changes, change `ROUTE` and the map to match |
| The route (which turn is right) | `ROUTE` in `game.js`: `correct`, `path`, `next`, `heading`, `starAt`, `reveal` |
| The building | `RECTS` (floor areas), `NODES` (stops), `ROOMS` (doors) and `SIGNS` in `src/stage3/map.js`. Every stop must be on floor, and arrows are placed 2.7 units from a stop, so branches should be at least that long |
| Map colours | The `C` table in `map.js` |
| Control colours, sizes, type | `src/styles/stage3.css` |
| Ananya's portrait | Replace `src/assets/art/stage3/ananya-face.png` (square, at least 160 × 160; her face should sit a little above the middle) |
| The end pictures | Replace the two `registration-*.webp` files (16:9) and their descriptions in `src/stage3/ui.js` |
| Timings of the ending | `chooseRoom()` in `game.js` |
| Camera zoom | The numbers passed to `cam.frame(...)` and `cam.glide(...)` in `game.js` (section 6.5) |

After adding, removing or renaming a picture or sound file, run `node tools/refresh-file-lists.mjs` in `segment-3/` so the page and the offline copy know about it. Then run the acceptance test.

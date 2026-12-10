# Segment 7 "Meet Meera": design reference

> **Changed on 9 December 2026: new layout and look.** Every stage in both segments, both learning paths and the home page now use the shared lesson layout in [`shared/lesson/README.md`](../shared/lesson/README.md): navy frame, a header with progress dots, Hint, Pause, Listen and a stage timer, an instruction panel, white cards (visual on the left, answers on the right), a feedback bar, navy buttons with soft shadows, Outfit only, and no Next buttons inside a stage. The learning path is now a list of stages with an overview card. Where this file describes the black frame, the 72 px top bar, buttons on a solid lip, Switzer headings or the winding learning path, the new guide wins. Content, pictures, sound and the story of each stage are unchanged.

Everything about how Segment 7 looks and is laid out, in one file: the page shell, the frame sizes, fonts and text styles, colours, shadows, every shared component, the learning path, and all seven stages screen by screen with their words, motion and pictures. Use it to build a new stage or a new segment in the same style, or to rebuild Segment 7 in a design tool.

Every position, size, colour, font size and text in it was measured on the running pages in Chrome, or copied from the code, on 3 December 2026. The type is the real type of the pages. (The repository's `FIGMA.md` covers the whole site and deliberately uses a smaller 12 to 14 px type scale; this file does not.)

## Contents

1. How to read this file
2. Segment 7 at a glance
3. Layout and build
4. Foundations
5. Shared components
6. Motion shared by all stages
7. Learning path
8. Stage 1 · Meet Meera
9. Stage 2 · Ask Before You Guess
10. Stage 3 · Speak in the Gap
11. Stage 4 · Words Around the Word
12. Stage 5 · Say It Another Way
13. Stage 6 · Join Your Ideas
14. Stage 7 · Write It Joined
15. Every screen, and how the pages connect
16. Checklist for new work in this style

## 1. How to read this file

- Sections 2 and 3 are the overview: the stages, the page layout, the layout formats the stages reuse, and how a stage is put together in code.
- Sections 4 to 6 are the foundations and the parts every stage shares.
- Section 7 is the learning path. Sections 8 to 14 are the seven stages.
- Section 15 lists every screen and how the pages connect. Section 16 is a checklist for new work in this style.

Screens are written as layer trees:

- One line is one layer. Indented lines are its children, in order from back to front.
- `x, y` is the layer's top left corner in the 1440 × 900 window and `w × h` its size, in pixels, unless the line names another size.
- "Auto layout" gives the direction, the gap between children, the padding and the alignment (in code: a flex row or column). "Absolute" means the layer is placed by its x and y.
- A text size is written "size / line height", for example "Switzer 42 / 48, weight 750".
- "drop shadow x 0, y 3, blur 0, spread 0, #000000" is the solid edge under a button or card, called the lip (in code: `box-shadow: 0 3px 0 #000`).
- Words in "double quotes" are the exact text on the page.
- "instance of `Button/Primary`" means the shared part of that name from section 5.
- "Note:" marks something in the real pages that looks inconsistent; it is recorded as it is. "Not measured:" marks a value that could not be read from the page.

To see any screen for real, serve the repository (`python3 -m http.server 5173` in its root), open <http://localhost:5173/segment-7/path.html>, press the yellow "DEV" tab at the bottom left and choose the screen. Each screen in this file carries its jump id, the name it has in that list. The DEV tab is a build tool, not part of the design.

## 2. Segment 7 at a glance

Segment 7 teaches asking for help when someone speaks too fast, taking turns on a call, guessing a new word from the words around it, saying something another way, and joining ideas with "and", "but" and "because". The learner goes from the learning path into one stage at a time; a stage opens only when the one before it is finished.

| Stage | Name | What the learner does | Line on the learning path | Page |
|---|---|---|---|---|
| 1 | Meet Meera | Watches Ananya ask a stranger the way to Room 12, then plays Ananya and speaks her lines, listens back and answers two questions | "Story with speaking practice · about 7 minutes" | `segment-7/index.html` |
| 2 | Ask Before You Guess | At a chemist, on a bus, at a bank and at a station: hears a fast line, asks, hears it slowly, picks the detail | "4 places · listening and asking · about 10 minutes" | `segment-7/stage-2/index.html` |
| 3 | Speak in the Gap | Three short phone calls with gaps to speak in, then hears the call back beside a model | "3 calls · speaking in turns · about 10 minutes" | `segment-7/stage-3/index.html` |
| 4 | Words Around the Word | Five sentences, each with one new word; chooses its meaning from the clues; keeps a ten-word library | "5 sentences · guessing from clues · about 8 minutes" | `segment-7/stage-4/index.html` |
| 5 | Say It Another Way | Chooses better replies in two conversations, then tells an auto driver where to go in their own words | "2 conversations and your turn · about 9 minutes" | `segment-7/stage-5/index.html` |
| 6 | Join Your Ideas | Finds the joining words in a voice message, sorts them, then says two ideas as one sentence | "Listening and speaking · about 8 minutes" | `segment-7/stage-6/index.html` |
| 7 | Write It Joined | Writes four one-sentence replies in a chat, each with a joining word, and compares them with examples | "4 written replies · about 10 minutes" | `segment-7/stage-7/index.html` |

The learning path is `segment-7/path.html`.

People in the segment: Ananya (the learner's character), Meera (Stage 1), Sana (Stages 6 and 7), the people at the counters and on the calls, and the narrator, who appears as a lip-synced character in Stages 2 to 7.

Rules that hold on every screen:

- Black is the colour of action: the main button is black on a black lip. Green means done or right. Amber means "not quite". Nothing is marked wrong in red; red is only the recording light.
- Depth comes from the solid lip under a button or card, not from blur.
- Nothing moves when hovered or pressed; buttons only darken.
- One sound plays at a time. A missing sound or a refused microphone never blocks the learner.
- Nothing is scored. Recordings stay on the device and are deleted when the stage is left.

## 3. Layout and build

### 3.1 The page

Every page is the same shell: a black page, a black top bar across the top, and under it one light rounded panel that fills the rest. A stage puts one 16:9 frame, the stage frame, inside the panel, and everything the learner does happens inside that frame. The page itself never scrolls.

```
┌─────────────────────────── black page (#000000) ───────────────────────────┐
│ top bar, 72 high:  [Back]          ( icon  Stage name )          [status]   │
│ ┌──────────── panel (#F3F4F6), corner radius 28, 10 from the sides ───────┐ │
│ │ ┌───────── stage frame, 16:9, corner radius 22, 10 inside the panel ──┐ │ │
│ │ │  the scene or the stage's own background, with cards and controls   │ │ │
│ │ └─────────────────────────────────────────────────────────────────────┘ │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

Three window sizes are designed and measured throughout this file. The exact positions of the top bar, panel and frame at each are in section 4.

| Name | Window | What changes |
|---|---|---|
| Desktop | 1440 × 900 | The main layout. The stage frame is 1400 × 788 |
| Phone portrait | 390 × 844 | The frame is no longer 16:9: it fills the panel, the picture goes to the top and the controls go underneath |
| Phone landscape | 844 × 390 | The desktop layout, smaller and tighter: top bar 52 high, the stage frame 569 × 320 |

The layout answers to four conditions, not to device names:

| Condition | What it does |
|---|---|
| The window is taller than it is wide | Portrait layout: picture on top, controls underneath |
| The window is shorter than 560 | Tighter top bar and panel (phone landscape) |
| The window is shorter than 560 and wider than it is tall | The phone-landscape rules inside a stage |
| The window is narrower than 700 | "Back" loses its word and the status pill is hidden |

### 3.2 How sizes scale

Inside the stage frame nothing has a fixed size. Every size is a share of the frame's width with a pixel minimum, so the whole stage scales as one picture and text and touch targets never get too small. One unit is 1% of the frame's width: 14 px at desktop. In the stylesheets this is written `max(20px, calc(var(--u) * 2.5))`: 2.5 units, never under 20 px. Text has a minimum of about 12 to 16 px and anything that can be tapped a minimum of 44 px.

The shell (top bar, panel) uses fixed pixel sizes.

### 3.3 Layout formats the stages reuse

| Format | What it is | Used in |
|---|---|---|
| Card on a sheet | A white card centred in the stage frame, over the scene or the stage's background: a title, one or two lines, one main button | Opening, teaching and end screens of every stage; time-ran-out and paused cards |
| Card with the narrator | The same card with the narrator's tall panel joined to its left side; in portrait she becomes a round picture on the card's top edge | Stage 2 opening and end; Stage 3 opening; the teaching cards of Stages 4, 5 and 6 |
| Scene with controls | A full-frame picture with a prompt at the top, a speech bubble, the microphone and hints at the bottom, subtitles | Stage 1; the four places of Stage 2 (with a lower card) |
| Question | A question, three option rows, one line of feedback, one button | The two checks of Stage 1; the question in each place of Stage 2; the meanings in Stage 4 |
| Call | The other person's portrait, name and role, the turn in hand, the microphone | Stage 3 |
| Conversation | A portrait, a thread of bubbles, three reply cards, one line of coaching | Stage 5 |
| Phone and chat | A phone-shaped panel with a voice message or a chat thread and a text box | Stages 6 and 7 |
| Library grid | A header and a grid of picture cards with a sound button each | Stage 4's word library |

Each stage has its own small set of colours on top of the shared ones (for example the cream background and tan lip of Stages 4 to 7); they are listed at the start of that stage's section.

### 3.4 How a stage is built in code

Plain HTML, CSS and JavaScript modules. No build step, no framework, nothing loaded from the internet. Each stage is a folder that works on its own.

| File | Job |
|---|---|
| `index.html` | The page: the top bar, the panel, the empty stage frame |
| `styles.css` | Imports the shared `segment-7/src/styles.css` (shell, buttons, cards, microphone, narrator places) and adds only what this stage needs, every rule under the stage's own prefix (`.s4`, `.s5-…`) so nothing leaks to other pages |
| `src/content.js` (`scenes.js` in Stage 2, `calls.js` in Stage 3) | Every word, every sound file name and the timing rules. The only place content lives |
| `src/state-machine.js` | The single source of truth: `transition(session, event)`, a pure function. A late, repeated or out-of-order event returns the same session, so a double tap cannot advance twice |
| `src/main.js` | The controller: one frame loop, sends events, tells the other parts what to do, saves progress |
| `src/ui.js` | Builds the screens from the session |
| `src/audio.js` (`audio-manager.js` in Stage 2) | One sound at a time; a missing clip is reported, never waited for |
| `src/mouth-cues.js` | The narrator's mouth shapes for each clip she speaks (written by `segment-7/tools/make-mouth-cues.mjs`) |
| `src/asset-list.js` | Which picture and sound files exist |
| `assets/` | The stage's pictures and sounds |
| `tests/` | State-machine tests and a browser test |
| `README.md`, `BUILD.md`, `ASSETS.md` | What the stage is, its brief, and the state of its assets |

Shared by all stages, in `segment-7/src/`: `styles.css` (the shell and design system), `cover.js` (the launch cover), `stages.js` (the stage list and saved progress), `guide.js` (the narrator), `path.js` (the learning path page).

### 3.5 File formats

| Kind | Format | Notes |
|---|---|---|
| Pictures (scenes, portraits, word pictures) | WebP | 46 files in Segment 7. Full-frame scenes are drawn for a 16:9 frame |
| Sounds | MP3 | 82 files. All voices are prototype text-to-speech clips, not production voiceover |
| Fonts | WOFF2, variable | `segment-7/assets/fonts/outfit-latin-wght-normal.woff2` and `segment-7/assets/fonts/Switzer-Variable.woff2` |
| The narrator | 13 PNG layers, 1254 × 1254 | In `segment-3/assets/narrator/`, used where they are, not copied |
| Icons | Inline SVG on a 24 × 24 grid | Drawn in the code; they take the colour of the text around them |
| Saved progress | The browser's local storage | Which stages are done, on this device only |

## 4. Foundations

Everything in this part is shared by more than one page. Every stage uses the same shell (black page, top bar, light panel, stage frame).

All measurements were taken on the running pages at 1440 × 900 unless a line says otherwise. Positions are in the viewport, so at 1440 × 900 they are positions in the Figma frame.

### Colour variables

Make one variable collection, "Colour". Opacity is given as a percentage when a colour is not solid.

**Surface**

| Figma name | Value | What it is for |
|---|---|---|
| `Surface/Shell` | #000000 | The page behind everything, the top bar, the launch cover |
| `Surface/Panel` | #F3F4F6 | The light rounded panel under the top bar. Also the stage frame fill at phone portrait |
| `Surface/Card` | #FFFFFF | Cards, bubbles, option fills, hint card |
| `Surface/Soft` | #EEF0F4 | The letter disc of an option |
| `Surface/Frame dark` | #1A1F27 | Stage frame fill at desktop and phone landscape (shows only behind pictures). Stages 4 to 7 replace it with their own cream #F8F1E1 |
| `Surface/Overlay dim` | #16181D at 42% | The dim layer behind a card (Sheet, variant Dim) |
| `Surface/Overlay clear` | #16181D at 14% | The lighter dim layer (Sheet, variant Clear) |
| `Surface/Overlay pause` | #16181D at 70% | The pause layer |
| `Surface/Subtitle` | #16181D at 90% | Subtitle bar |
| `Surface/Status dark` | #0E1620 at 86% | Microphone status pill over a picture (desktop and landscape) |
| `Surface/Top bar pill` | #FFFFFF at 8% | Place pill, status pill, hover fill of the back button |
| `Surface/Top bar pill hover` | #FFFFFF at 14% | Place pill when it is a link and the pointer is on it |
| `Surface/Top bar outline` | #FFFFFF at 24% | The 1.5 px inside stroke of the back button |

**Text**

| Figma name | Value | What it is for |
|---|---|---|
| `Text/Primary` | #16181D | Titles, option text, button text on light buttons |
| `Text/Body` | #3D4250 | Lead text and other running text on cards, the text button |
| `Text/Muted` | #6A7080 | Notes, counts ("1 of 2"), options that can no longer be chosen |
| `Text/On dark` | #FFFFFF | Text and icons on black, green, amber and red fills |
| `Text/Top bar status` | #C9CCD3 | Status pill text |
| `Text/Cover kicker` | #A3A7B1 | The small line above the title on the launch cover |
| `Text/Disabled` | #9AA0AB | Text and icons of a locked button |
| `Text/Icon dark` | #1D2433 | The icon on a round icon button |
| `Text/Ink` | Stages: #16181D · learning path: #1D1F25 | A second text colour. Note: the same name has two values. No shared part uses it; the learning path uses its #1D1F25. Keep it as two modes or leave it out of the shared library |
| `Text/Accent` | #3557C5 | The focus ring, "busy" notes |

**Pastel**

| Figma name | Value | What it is for |
|---|---|---|
| `Pastel/Butter` | #FDE8B0 | Confetti. No other shared part uses it |
| `Pastel/Sky` | #D3EEFA | Confetti only |
| `Pastel/Lilac` | #F3D3F6 | The disc behind the question-mark icon in a question head |
| `Pastel/Mint` | #C6F1D5 | The speaker's name in a subtitle, confetti |
| `Pastel/Pink` | #FBD0E3 | Confetti only |
| `Pastel/Tip` | #8A4FB0 | The question-mark icon on the lilac disc, the "YOU CAN SAY" label |
| `Pastel/Narrator room 1`, `2`, `3` | #F6EEFA, #E9E1F6, #DDD5F0 | The gradient behind the narrator while her backdrop picture loads (168°, stops at 0%, 55%, 100%) |

**Feedback**

| Figma name | Value | What it is for |
|---|---|---|
| `Feedback/Good` | #136C3E | Right answer: text, stroke, lip |
| `Feedback/Good soft` | #DCF6E6 | Right answer fill, green feedback strip |
| `Feedback/Good pale` | #F2FBF5 | Fill of the "this was the answer" option (dashed stroke) |
| `Feedback/Good line` | #BFE5CC | Lip of the "answer" option |
| `Feedback/Fix` | #A3610C | "Not quite": text, stroke, lip. Amber, never red. Note: the stylesheet first sets this name to #8A4F08 and later replaces it with #A3610C, so #A3610C is what every page shows |
| `Feedback/Fix soft` | #FDF2DF | "Not quite" fill, amber feedback strip, time warning |
| `Feedback/Fix line` | #F1CF9A | Lip of the time warning |
| `Feedback/Path` | #2FAE62 | A finished progress dot, the recording ring of the microphone, confetti |

**Stage** (the first, older set of names; the restyle replaced most of them)

| Figma name | Value | What it is for |
|---|---|---|
| `Stage/Record` | #C62F2F | Microphone button while recording (lip #7D1B1B) |
| `Stage/Record dot` | #FF5A5A | The blinking dot in the microphone status pill |
| `Stage/Amber` | #E08A1E | The second, "extra time" arc of the microphone ring |
| `Stage/Mic off` | #9AA0AB | Microphone button when there is no microphone (lip #7C828D) |
| `Stage/Ring track` | #FFFFFF at 92% (desktop, landscape) · #D3D7DF (portrait) | The track of the microphone ring |
| `Stage/Navy` | #1D1F25 | Was #12324A; replaced. Now the same as the button black |
| `Stage/Teal`, `Teal bright`, `Cream`, `Cream line`, `Letterbox` | #0F7F79, #2BB3AA, #FFF6DF, #ECD9A4, #0E1116 | Still defined. Note: no shared part and no stage uses them after the restyle. Leave them out of the Figma library |
| `Stage/Cream` | #F8F1E1 | Stage frame fill in Stages 4 to 7 (each of those stages defines it itself with this same value) |
| `Stage/Cream lip` | #DCCFB2 | The lip under cards in Stages 4 to 7 |

**Button**

| Figma name | Value | What it is for |
|---|---|---|
| `Button/Black` | #1D1F25 | Primary button, prompt pill, microphone button, current progress dot |
| `Button/Black hover` | #2A2D35 | Primary button with the pointer on it (learning path) |
| `Button/Black lip` | #000000 | Lip under every black part |
| `Button/Ghost` | #E9EBEF | Ghost button (lip #C9CDD5, text #16181D) |
| `Button/Ghost lip` | #C9CDD5 | |
| `Button/Disabled` | #E3E6EB | Any locked button (lip #CFD3DA, text #9AA0AB) |
| `Button/Disabled lip` | #CFD3DA | |
| `Button/Round` | #FFFFFF at 94% | Round icon button (lip #D5D9E0) |
| `Button/Round lip` | #D5D9E0 | |
| `Option/Line` | #E1E4EA | Stroke and lip of an option at rest, the dashed rule between two hint lines |
| `Dot/Idle` | #D3D7DF | A progress dot not reached yet |
| `Shadow/Base` | #101828 | Colour of every soft shadow, at 5% to 45% |

### Text styles

Two families. **Outfit** (variable, weights 100 to 900) is the body face. **Switzer** (variable, weights 100 to 900) is the title face. Files: Outfit at `segment-7/assets/fonts/outfit-latin-wght-normal.woff2`; Switzer at `segment-7/assets/fonts/Switzer-Variable.woff2`.

Weights in use: Outfit 400, 500, 600, 650, 700, 800. Switzer 400, 650, 700, 750, 800. Without the variable fonts, use Outfit Regular, Medium, SemiBold, Bold, ExtraBold and Switzer Regular, Semibold, Bold, Extrabold; 650 is half way between SemiBold and Bold (SemiBold is the nearer look at small sizes) and 750 is half way between Bold and Extrabold (use Bold).

"Auto" line height is the font's own: about 126% of the size for Outfit (15 → 19, 14 → 18, 27 → 34) and about 132% for Switzer. Letter spacing is given as a percentage of the size.

**Shell (the same at every screen size)**

| Style | Family | Size / line | Weight | Spacing | Colour | Used for |
|---|---|---|---|---|---|---|
| `Shell/Top bar label` | Outfit | 15 / auto (19) | 700 | 0 | #FFFFFF | "Back", the page name in the place pill |
| `Shell/Top bar status` | Outfit | 14 / auto (18) | 600 | 0 | #C9CCD3 | Status pill |
| `Cover/Kicker` | Outfit | 15 / auto (19) | 600 | 0 | #A3A7B1 | Small line on the launch cover |
| `Cover/Title` | Switzer | 80 / 82 desktop · 42 / 42 portrait · 62 / 63 landscape | 800 | −4.5% | #FFFFFF | Big line on the launch cover, centred |

**Cards and controls** (sizes grow with the stage frame; the three values are desktop · phone portrait · phone landscape)

| Style | Family | Size / line | Weight | Spacing | Colour | Used for |
|---|---|---|---|---|---|---|
| `Title/Display` | Switzer | 70 / 74 · 40 / 42 · 30 / 32 | 750 | −2.5% | #16181D | The stage name on an opening card, centred |
| `Title/Card` | Switzer | 42 / 48 · 24 / 28 · 22 / 25 | 750 | −2.5% | #16181D | Card titles, centred |
| `Title/Question` | Switzer | 32 / 40 · 19 / 23 · 18 / 23 | 650 | −1% | #16181D | A question on a check card, left aligned |
| `Title/Prompt` | Switzer | 34 / 42 · 13 / 16 · 17 / 21 | 700 | −1% | #FFFFFF | Prompt pill, centred |
| `Body/Lead` | Outfit | 27 / 36 · 16 / 22 · 16 / 22 | 400 | 0 | #3D4250 | The sentence under a card title, centred |
| `Body/Note` | Outfit | 21 / 27 · 14 / 18 · 14 / 18 | 400 | 0 | #6A7080 | Small note with an icon. "Busy" note: weight 600, #3557C5 |
| `Button/Label` | Outfit | 27 / auto · 15 · 15 | 700 | 0.5% | by variant | Primary and Ghost buttons |
| `Button/Label big` | Outfit | 31 / auto · 18 · 17 | 700 | 0.5% | by variant | The big size |
| `Button/Text link` | Outfit | 27 / auto · 15 · 15 | 600 | 0.5% | #3D4250 | Text button, underlined |
| `Option/Text` | Outfit | 26 / 32 · 15 / 19 · 15 / 19 | 600 | 0 | by state | Option rows. The letter in the disc: same size, weight 800 |
| `Option/Tag` | Outfit | 21 / 26 · 12 / 15 · 12 / 15 | 800 | 0 | by state | "Not quite", "Correct", "Answer" at the right of a row |
| `Feedback/Text` | Outfit | 24 / 31 · 14 / 18 · 14 / 18 | 600 | 0 | #136C3E or #A3610C | Feedback strip |
| `Label/Question head` | Outfit | 18 / auto · 13 · 13 | 650 | 0 | #16181D | "Check" beside the lilac disc. The count at the right: weight 600, #6A7080 |
| `Hint/Label` | Outfit | 19 / 24 · 11 / 14 · not shown | 700 | 6%, upper case | #8A4FB0 | "YOU CAN SAY" |
| `Hint/Line` | Outfit | 26 / 34 · 15 / 20 · 14 / 17 | 600 | 0 | #16181D | Each suggested sentence, centred |
| `Mic/Status` | Outfit | 24 / auto · 14 · 13 | 600 | 0, tabular figures | #FFFFFF | Microphone status pill |
| `Subtitle/Text` | Outfit | 29 / 38 · 13 / 17 · 15 / 20 | 400 | 0 | #FFFFFF | Subtitle bar. The speaker's name: weight 700, #C6F1D5, followed by ":" |
| `Label/Time warning` | Outfit | 20 / auto · 13 · 13 | 700 | 0 | #A3610C | Time warning pill |

### Corner radii

| Name | Value | Where |
|---|---|---|
| `Radius/Panel` | 28 | Panel (18 on screens shorter than 560) |
| `Radius/Frame` | 22 | Stage frame (14 on screens shorter than 560) |
| `Radius/Card` | 28 at desktop, never less than 18 | Cards |
| `Radius/Bubble` | 22 | Hint card (desktop) |
| `Radius/Option` | 16, never less than 12 | Options, feedback strip |
| `Radius/Pill` | 99 | Every button, pill and dot |
| `Radius/Round` | 50% | Round icon buttons, microphone, discs, the narrator's round places |

### Effect styles

A "lip" is a hard drop shadow straight down with no blur: it reads as the button's thick lower edge. Nothing in the interface moves when hovered or pressed; the lip stays.

| Name | Figma effect | Where |
|---|---|---|
| `Lip/3` | Drop shadow x 0, y 3, blur 0, spread 0, colour of the part's lip | Every button, option, prompt pill, microphone; round icon buttons |
| `Shadow/Frame` | Drop shadow x 0, y 1, blur 2, spread 0, #101828 at 5% + drop shadow x 0, y 4, blur 10, spread −6, #101828 at 8% | Stage frame |
| `Shadow/Card` | Drop shadow x 0, y 1, blur 2, spread 0, #101828 at 6% + drop shadow x 0, y 18, blur 36, spread −18, #101828 at 45% | Cards (Stages 1 to 3) |
| `Shadow/Card lip` | Drop shadow x 0, y 3, blur 0, spread 0, #DCCFB2 | Cards in Stages 4 to 7, in place of `Shadow/Card` |
| `Shadow/Hint` | Drop shadow x 0, y 1, blur 2, spread 0, #101828 at 6% + drop shadow x 0, y 12, blur 24, spread −14, #101828 at 40% | Hint card |
| `Shadow/Bubble S7` | Drop shadow x 0, y 6, blur 18, spread −10, #000000 at 50% | Empty speech bubble |
| `Shadow/Narrator round` | Drop shadow x 0, y 6, blur 18, spread −6, #0E1620 at 55% | The narrator's round places |
| `Shadow/Narrator tall` | Drop shadow x 0, y 18, blur 50, spread −20, #000000 at 60% | The narrator's tall place in Stages 2 and 3. In Stages 4 to 6 it is `Shadow/Card lip` instead, to match the card |
| `Stroke/Top bar outline` | Inside stroke 1.5, #FFFFFF at 24% (the page draws it as an inner shadow x 0, y 0, blur 0, spread 1.5) | Back button |

### Spacing

Shell: top bar padding 28 left and right, 12 between its three columns, 10 between items in a side group. Panel: 10 from the left, right and bottom of the page, touching the top bar. Inside the panel: 10 padding.

Inside a stage frame every size is a share of the frame's width with a pixel minimum. One "unit" is 1% of the frame width: 14 at desktop. The steps in use, at desktop: 6, 8, 11, 13, 15, 20, 28, 34, 42 (0.4, 0.6, 0.8, 0.9, 1.1, 1.4, 2, 2.4 and 3 units). Card padding is 34 top and bottom, 42 left and right; gap between a card's blocks 15; gap between buttons side by side 20, stacked 8; a sheet's padding 28; parts pinned to a corner of the frame sit 20 from its edges.

### Focus ring

Every control shows the same ring when reached with the keyboard: a 3 px solid stroke, #3557C5, drawn 2 px outside the control and following its corner radius. On top bar controls the ring is #FFFFFF instead. Make it a boolean property "Focus" on every button, option and pill that can be tapped. The first control of a new card usually has it when the card opens (for example "Continue" on a teaching card), so many screenshots show it.

### Frame sizes and how the layout answers

Three frames: Desktop 1440 × 900, Phone portrait 390 × 844, Phone landscape 844 × 390. The page is a black column: the top bar, then the panel filling the rest. The stage frame sits inside the panel.

Three rules decide the layout. On a screen shorter than 560 the top bar and panel get tighter. On a screen narrower than 700 the back button loses its word and the status pill is hidden. On a screen taller than it is wide (portrait) the stage stops being one 16:9 picture: the picture goes to the top and the controls go underneath.

Measured on Stage 4 (`segment-7/stage-4/index.html`); Stage 1 and Stage 2 give the same shell.

| | Desktop 1440 × 900 | Phone portrait 390 × 844 | Phone landscape 844 × 390 |
|---|---|---|---|
| Top bar | 0, 0 · 1440 × 72 · padding 28 | 0, 0 · 390 × 72 · padding 12 | 0, 0 · 844 × 52 · padding 14 |
| Back button | 28, 14 · 86 × 44 | 12, 14 · 44 × 44, icon only | 14, 8 · 86 × 36 |
| Place pill | centred, y 16 · height 40 | centred, y 16 · height 40 | centred, y 10 · height 32 |
| Status pill | right edge at 1412, y 21 · height 30 | hidden | right edge at 830, y 11 · height 30 |
| Panel | 10, 72 · 1420 × 818 · radius 28 | 10, 72 · 370 × 762 · radius 28 | 6, 52 · 832 × 332 · radius 18 |
| Padding inside the panel | 10 | 10 | 6 |
| Stage frame | 20, 87 · 1400 × 788 · radius 22 | 20, 82 · 350 × 742 · radius 22 (fills the panel, not 16:9) | 138, 58 · 569 × 320 · radius 14 |
| Stage frame fill | #1A1F27 | #F3F4F6 | #1A1F27 |
| Picture area inside the frame | the whole frame | 20, 82 · 350 × 197 at the top; controls fill the 545 below it | the whole frame |
| One unit (1% of the frame width) | 14 | 8 below the picture (2.3% of 350), 5 inside the picture (1.3% of 350) | 6 (5.69) |

At desktop the frame is as wide as the panel allows (1400) and 16:9, so it is 788 high and sits 5 px inside the panel's 798 of free height. At landscape the height is the limit (320), so the frame is 569 wide and centred with 126 of grey panel on each side.

Note: on the learning path the shell is slightly different at phone landscape: top bar 48 high, back button 40 high, place pill 36 high, panel 832 × 336 at 6, 48. Those measurements are in the Learning path part.

**How to scale.** Sizes inside the stage frame grow with the frame's width. A part measured at desktop (frame 1400 wide) is drawn at 569 ÷ 1400 = 0.41 of that size at phone landscape, unless it has reached its pixel minimum (text never below about 12 to 16, anything tappable never below 44). At phone portrait, parts below the picture are drawn at 8 ÷ 14 = 0.575 of desktop and parts inside the picture at 5 ÷ 14 = 0.33, again with the minimums. Each component below gives its measured values at all three sizes, so no formula is needed.

## 5. Shared components

### Shell/Top bar

A black bar across the top of every page except the launch cover.

- **Top bar** (frame) · 0, 0 · 1440 × 72 · fill #000000 · three columns: left group, centre, right group; the centre is as wide as its content and the two sides share the rest equally, so the centre is always in the middle of the page. Padding 28 left and right, 12 between columns. Everything is centred vertically.
  - **Left group** (auto layout, horizontal, gap 10, left aligned): instance of `Shell/Back button`.
  - **Centre**: instance of `Shell/Place pill`.
  - **Right group** (auto layout, horizontal, gap 10, right aligned): instance of `Shell/Status pill` when the page has one.

| Variant | What changes |
|---|---|
| Desktop | Height 72, padding 28 |
| Phone portrait (narrower than 700) | Height 72, padding 12; back button is icon only; status pill hidden |
| Phone landscape (shorter than 560) | Height 52, padding 14 (48 high on the learning path) |

Which pages show what: stages show Back, the stage name and usually a status. The learning path shows a back button reading "Segments" with no icon, the place pill "Learning path" with no icon, and nothing at the right.

### Shell/Back button

An outlined pill at the left of the top bar. It goes one level up (stage → learning path → home).

- **Back button** (auto layout, horizontal, gap 6, centred vertically) · 86 × 44 · padding 10 left, 16 right · no fill · inside stroke 1.5, #FFFFFF at 24% · radius 99
  - **Icon** (icon `Icon/Back`) · 20 × 20 · #FFFFFF
  - **Label** (text) · `Shell/Top bar label` · "Back"

| Variant / state | What changes |
|---|---|
| Icon and label (stages) | 86 × 44, as above, "Back" |
| Label only (learning path) | 96 × 44, padding 14 both sides, no icon, "Segments" |
| Icon only (stages on screens narrower than 700) | 44 × 44, no padding, icon centred |
| Hover | Fill #FFFFFF at 8%, 150 ms ease |
| Focus | Focus ring, white |
| Disabled | Whole button at 38% opacity. The stylesheet defines it; no page disables the button |
| Phone landscape | Height 36; width unchanged (40 high on the learning path) |

### Shell/Place pill

A translucent pill in the middle of the top bar that says where the learner is.

- **Place pill** (auto layout, horizontal, gap 8, centred vertically) · height 40 · padding 16 left and right · fill #FFFFFF at 8% · radius 99 · width hugs the content (142 for "Meet Meera", 225 for "Words Around the Word")
  - **Icon** (icon `Icon/Chat`) · 20 × 20 · #FFFFFF
  - **Name** (text) · `Shell/Top bar label` · the stage name, on one line

| Variant / state | What changes |
|---|---|
| Plain (stages) | Not tappable; no hover |
| Link (learning path) | Goes one level up. Hover: fill #FFFFFF at 14%, 150 ms ease |
| No icon (learning path) | Text only, "Learning path" |
| Phone landscape | Height 32 (36 on the learning path) |

### Shell/Status pill

A small translucent pill at the right of the top bar with a word or two about progress.

- **Status pill** (auto layout, padding 6 top and bottom, 14 left and right) · height 30 · fill #FFFFFF at 8% · radius 99 · right aligned, its right edge 28 from the page edge
  - **Text** · `Shell/Top bar status` · for example "Story", "Watch and try", "Question 1 of 2", "Sentence 1 of 5", "Chemist · 1 of 4"

Hidden on screens narrower than 700. Not interactive; no states.

### Shell/Panel

The light rounded area that holds the stage.

- **Panel** (frame, clips its content) · 10, 72 · 1420 × 818 · fill #F3F4F6 · radius 28 · padding 10 · its one child, the stage frame, is centred

Phone portrait: 10, 72 · 370 × 762, radius 28, padding 10. Phone landscape: 6, 52 · 832 × 332; radius 18, padding 6.

### Shell/Stage frame

The 16:9 rounded frame inside the panel. Everything a stage draws is inside it and is clipped by it.

- **Stage frame** (frame, clips its content) · 20, 87 · 1400 × 788 · radius 22 · `Shadow/Frame` · fill by variant

| Variant | Fill | Notes |
|---|---|---|
| Stages 1 to 3 | #1A1F27 | A full-frame picture covers it |
| Stages 4 to 7 | #F8F1E1 | The cream is the visible background |

| Size | Stage frame |
|---|---|
| Phone portrait | 20, 82 · 350 × 742 · radius 22 · fill #F3F4F6 · vertical auto layout: the picture 350 × 197 at the top (square corners, clipped by the frame's top corners), the controls in the 545 below |
| Phone landscape | 138, 58 · 569 × 320 · radius 14 |

### Button/Primary

A black pill on a black lip. The main action of a card or a scene.

Anatomy (the same at every stage):

- **Button** (auto layout, horizontal, gap 12, centred both ways) · height 59 · at least 126 wide · padding 37 left and right · fill #1D1F25 · radius 99 · `Lip/3` #000000
  - **Icon** (optional, before the label) · 125% of the label size in Stages 1 and 2 (33 × 33 beside a 27 label); 105% in Stages 3 to 6 (28 × 28) · colour as the label
  - **Label** · `Button/Label` · #FFFFFF · one line

Measured: "Continue" 186 × 59, "Done" 140 × 59, "Finish" 147 × 59.

| Property | Values |
|---|---|
| Size | Default · Big |
| State | Default · Hover · Pressed · Focus · Disabled |

Sizes:

| Size | Desktop | Phone portrait | Phone landscape |
|---|---|---|---|
| Default | height 59, min width 126, padding 37, text 27, gap 12 | height 44, min width 88, padding 21, text 15, gap 7 ("Continue" 107 × 44) | height 44, min width 88, padding 21, text 15 ("Continue" 105 × 44) |
| Big | height 59, min width 224, padding 43, text 31, gap 14 ("Start", "Continue", "Listen" all 224 × 59) | height 44, min width 140, padding 25, text 18 (140 × 44) | height 44, min width 140, padding 24, text 17 (140 × 44) |

States:

| State | What changes |
|---|---|
| Hover | The whole button at 92% brightness (fill reads #1B1D22). 100 ms ease. Nothing moves |
| Pressed | The same 92% brightness |
| Focus | Focus ring |
| Disabled | Fill #E3E6EB, label #9AA0AB, lip #CFD3DA. Full opacity |

### Button/Ghost

A light grey pill on a grey lip. The second action beside a Primary.

Same anatomy and sizes as `Button/Primary`. Fill #E9EBEF · label #16181D · lip #C9CDD5.

Measured: "Listen" with `Icon/Speaker` 189 × 59 (Stage 4, icon 28 × 28), "Play" with `Icon/Play` 174 × 59 and "Replay" with `Icon/Retry` 204 × 59 (Stage 1, icon 33 × 33), "Skip" 127 × 59.

| State | What changes |
|---|---|
| Hover | 92% brightness |
| Pressed | 92% brightness |
| Focus | Focus ring |
| Disabled | Fill #E3E6EB, label #9AA0AB, lip #CFD3DA |
| Playing (Stages 4, 5 and 6: while the button's sound plays) | Fill #1D1F25, label #FFFFFF, lip #000000, icon changes to `Icon/Stop` |
| Playing (Stage 2) | A 3 px ring, #2FAE62 at 50%, 2 px outside the button |

### Button/Text

An underlined text link the size of a button, for a quieter second choice ("Start without microphone").

- **Text button** · 386 × 59 for that label · padding 37 left and right · no fill, no lip · radius 99 · label `Button/Text link`, #3D4250, underlined (underline 5 below the baseline)

States: hover and pressed, 92% brightness. Focus, focus ring. Disabled, the pill fills with #E3E6EB and the label turns #9AA0AB, still underlined, no lip (seen for a moment while a card is busy). Phone portrait 222 × 44, text 15. Phone landscape 217 × 44, text 15.

### Button/Round icon

A round, almost white button holding one icon, placed over a picture. Sound and captions.

- **Round icon** (frame) · 51 × 51 · fill #FFFFFF at 94% · radius 50% · `Lip/3` #D5D9E0
  - **Icon** · centred · #1D2433 · 28 × 28

Where it sits: top right of the frame, 20 from the top and right edges (1349, 107); a second button sits 8 to its left (1290, 107).

| State | What changes |
|---|---|
| Hover | 92% brightness |
| Pressed | 92% brightness |
| Focus | Focus ring |
| On (sound off: icon changes to `Icon/Speaker off`) | Only the icon changes in Stage 1. In Stages 2 and 3 a button that is "on" (captions) is fill #1D1F25, icon #FFFFFF, lip #000000 |
| Phone portrait | 44 × 44, icon 23, 6 from the picture's top and right (320, 88) |
| Phone landscape | 44 × 44, icon 23, 8 from the edges |

### Card

A white rounded card holding a title, a sentence and buttons. It is always centred by a `Sheet`.

- **Card** (auto layout, vertical, gap 15, padding 34 top and bottom, 42 left and right) · 644 wide · height hugs · fill #FFFFFF · radius 28 · `Shadow/Card` · text centred · if the content is taller than the frame the card scrolls inside itself
  - usually: **Title** (`Title/Display` or `Title/Card`), **Lead** (`Body/Lead`), **Note** (optional), **Actions**

| Property | Values |
|---|---|
| Width | Default 644 · Wide 812 |
| Shadow | Soft (`Shadow/Card`; Stages 1 to 3) · Lip (`Shadow/Card lip`, #DCCFB2; Stages 4 to 7) |
| Narrator | None · Tall beside it (see `Narrator/Tall`) |

| Size | Default | Wide | Padding | Gap | Radius |
|---|---|---|---|---|---|
| Desktop | 644 | 812 | 34 / 42 | 15 | 28 |
| Phone portrait | 322 | 322 | 19 / 24 | 9 | 18 |
| Phone landscape | 300 | 330 | 14 / 17 | 6 | 18 |

Parts used inside cards:

- **Note** (auto layout, horizontal, gap 11, centred) · icon 26 × 26 (`Icon/Mic` or `Icon/Mic off`) #6A7080 · text `Body/Note`. Phone sizes: icon 18, gap 7.
- **Actions, stacked** (auto layout, vertical, gap 8, centred) · 6 of extra space above. **Actions, row** (auto layout, horizontal, gap 20, centred, wraps). Phone portrait: gaps 5 and 11. Phone landscape: gaps 3 and 8.

Measured examples: opening card "Meet Meera" 398, 259 · 644 × 445; end card "Well done" 398, 340 · 644 × 282; check card 314, 201 · 812 × 561; pause card 398, 383 · 644 × 195.

Note: at phone landscape a check card with three options and a two-line feedback strip is taller than the frame (its content runs to y 408 in a 320-high frame). The card scrolls; the feedback strip overlaps the button row until it is scrolled.

### Sheet

A layer covering the whole stage frame that dims what is behind and centres one card.

- **Sheet** (frame, fills the stage frame) · 20, 87 · 1400 × 788 · padding 28 · the card is centred both ways

| Variant | Fill | Used for |
|---|---|---|
| Dim | #16181D at 42% | Most cards: teaching, review, checks |
| Clear | #16181D at 14% | Stage 1 opening and end cards, where the picture should stay visible |
| None | no fill | Stages 4 to 6 teaching and end cards (the cream frame is the background) |
| Pause | #16181D at 70% | The pause layer, above everything else in the frame |

Phone portrait: padding 14. Phone landscape: padding 11. It fades in over 200 ms.

Stage 2 gives its opening and end sheets a different look (a gradient that darkens toward the bottom, with the card at the bottom); that belongs to Stage 2.

### Pause overlay

Every stage. Shown when the learner leaves the page and comes back.

- **Sheet**, variant Pause
  - **Card** 644 wide · 398, 383 · 644 × 195
    - **Title** · `Title/Card` · "Paused"
    - **Button** · instance of `Button/Primary`, Big · 608, 486 · 224 × 59 · "Continue"

### Question head

A small row at the top of a question: a lilac disc with a question mark, a label, and a count at the far right.

| Part | Value |
|---|---|
| Row | auto layout, horizontal, gap 11, centred vertically; the count is pushed to the right edge |
| Disc | 40 × 40 · #F3D3F6 · radius 50% |
| Icon | `Icon/Question` 23 × 23 · #8A4FB0 |
| Label | `Label/Question head` · "Check" |
| Count | 18, weight 600, #6A7080 · "1 of 2" |
| Phone sizes | disc 29, icon 16, text 13 |

### Option/Row

One answer in a list of answers on a check card: a letter in a disc, the answer, and after it is judged a tag at the right.

- **Option** (auto layout, horizontal, gap 18, centred vertically) · 728 × 69 (fills the card's width; at least 62 high) · padding 9 top and bottom, 23 left and right · fill #FFFFFF · stroke 2, #E1E4EA, inside · radius 16 · `Lip/3` #E1E4EA
  - **Letter** (frame) · 47 × 47 · fill #EEF0F4 · radius 50% · text `Option/Text` weight 800, #16181D, centred · "A"
  - **Text** · `Option/Text` · #16181D · left aligned · fills the space
  - **Tag** (optional; auto layout, horizontal, gap 6) · `Option/Tag` · with `Icon/Check` 26 × 26 before "Correct" and "Answer"; "Not quite" has no icon

Options are stacked with a gap of 10.

| State | Fill | Stroke | Lip | Text and letter | Letter disc | Tag |
|---|---|---|---|---|---|---|
| Default | #FFFFFF | 2 solid #E1E4EA | #E1E4EA | #16181D | #EEF0F4 | none |
| Hover | 92% brightness | | | | | |
| Pressed | 92% brightness | | | | | |
| Focus | focus ring | | | | | |
| Wrong ("Not quite"; can no longer be chosen) | #FDF2DF | 2 solid #A3610C | #A3610C | #A3610C | #FFFFFF | "Not quite" |
| Right | #DCF6E6 | 2 solid #136C3E | #136C3E | #136C3E | #FFFFFF | tick + "Correct" |
| Answer (shown after two wrong tries) | #F2FBF5 | 2 dashed #136C3E | #BFE5CC | #136C3E | #FFFFFF | tick + "Answer" |
| Disabled (the others once the question is settled) | #FFFFFF | 2 solid #E1E4EA | #E1E4EA | text #6A7080; the letter stays #16181D | #EEF0F4 | none |

Phone portrait and landscape: 44 high, radius 12, padding 5 / 14, gap 11, letter disc 27, text 15 / 19, tag 12 / 15, gap between options 6 (portrait) and 4 (landscape).

### Feedback/Strip

One line of feedback under the options.

- **Strip** (auto layout, horizontal, gap 14, centred vertically) · 728 wide · padding 12 top and bottom, 21 left and right · radius 16 · text `Feedback/Text`, left aligned
  - **Icon** · 30 × 30 · same colour as the text
  - **Text**

| Variant | Fill | Text and icon | Icon | Example |
|---|---|---|---|---|
| Good | #DCF6E6 | #136C3E | `Icon/Check` | "Yes. She didn't guess. She asked." (55 high) |
| Fix, try again | #FDF2DF | #A3610C | `Icon/Retry` | "Ananya didn't guess. Listen to what she said after Meera spoke fast. Try again." (86 high) |
| Fix, answer shown | #FDF2DF | #A3610C | `Icon/Check` | "The answer is B: She asked her to speak slowly. Ananya politely asked Meera to speak slowly instead of guessing." |

The strip sits in a slot that keeps at least 62 of height when empty, so the card does not jump. Phone sizes: radius 12, padding 7 / 13, gap 8, icon 18, text 14 / 18.

### Prompt pill

Stages 1, 3, 4 and 5 use the shared one. A black pill at the top centre of the picture telling the learner what to do.

- **Prompt** (text in a frame) · 550, 115 · 340 × 70 for "Ask her the way." · padding 14 top and bottom, 44 left and right · fill #1D1F25 · radius 99 · `Lip/3` #000000 · text `Title/Prompt`, centred · centred horizontally, 28 below the frame's top · never wider than 76% of the frame

Not interactive. Phone portrait: inside the picture, 4 below its top · 124 × 23 · padding 3 / 13 · text 13 / 16. Phone landscape: 172 × 36 · 11 below the top · padding 7 / 22 · text 17 / 21. It fades in and drops 8 px over 200 ms.

### Bubble/Empty

Stage 1 uses the shared one (Stages 5 to 7 draw their own bubbles). An empty white speech bubble beside the character whose turn it is to speak: the learner says the words.

- **Bubble** (frame) · 238 × 119 · fill #FFFFFF · stroke 3, #1D1F25 · radius 36 · `Shadow/Bubble S7` · no content
  - **Tail** · a 31 × 31 square, fill #FFFFFF, stroke 3 #1D1F25 on its right and bottom sides only, bottom-right corner radius 4, skewed 28° and turned 45° so it reads as a pointed tail leaning right · its box starts 22 from the bubble's right edge and hangs 17 below the bottom edge

The stage places the bubble by its bottom-right corner next to the speaker's head (at 700, 252 on the screen with jump id `g-stop1`). Phone portrait: 59 × 29, stroke 2, radius 12, tail 10. Phone landscape: 97 × 48, stroke 2, radius 15, tail 13. It fades in over 200 ms.

### Mic/Ring button

Stages 1 and 2. A round black microphone button inside a progress ring that fills while the learner records.

- **Mic** (frame) · 118 × 118
  - **Track** · a ring, centre line radius 54, stroke 8, #FFFFFF at 92%, no fill
  - **Main arc** · same ring, stroke 8, #2FAE62, round caps · starts at 12 o'clock and grows clockwise over the five seconds of recording · empty at rest
  - **Extra arc** · same ring, #E08A1E, round caps · grows the same way during three extra seconds
  - **Button** (frame) · 92 × 92, centred (13 in from each side) · fill #1D1F25 · radius 50% · `Lip/3` #000000
    - **Icon** (`Icon/Mic`) · 49 × 49 · #FFFFFF · centred

| State | Button fill | Lip | Icon | Ring |
|---|---|---|---|---|
| Idle | #1D1F25 | #000000 | `Icon/Mic` | empty |
| Hover (idle) | 92% brightness | | | |
| Recording, and Saving | #C62F2F | #7D1B1B | `Icon/Mic` | green arc growing, then amber |
| Off (no microphone) | #9AA0AB | #7C828D | `Icon/Mic off` | empty |
| Focus | focus ring on the button | | | |

Phone portrait: 72 × 72, button 56, icon 30, track #D3D7DF. Phone landscape: 60 × 60, button 47, icon 30.

It sits in a **microphone row** (auto layout, horizontal, gap 34, centred): `Button/Ghost` "Skip" (only while recording) · the mic · `Button/Primary` "Continue" (reads "Done" while recording). At desktop the row is at y 540 to 658, centred; the row, the status pill and the hint card are stacked with a gap of 13 in a column 1036 wide whose bottom is 25 above the frame's bottom. Phone portrait: the column fills the space under the picture, padding 18 / 14, gap 14, centred vertically; row gap 19. Phone landscape: column 421 wide, 6 above the bottom, gap 4; row gap 14.

### Mic/Status pill

A one-line status under the microphone.

| Part | Value |
|---|---|
| Frame | auto layout, horizontal, gap 12 · height 44 · padding 7 / 24 · radius 99 · fill #0E1620 at 86% |
| Text | `Mic/Status` #FFFFFF |
| Place | under the microphone row, centred (454, 670 · 532 × 44) |
| Recording | a 17 × 17 dot, #FF5A5A, before the text, blinking between 100% and 25% once a second; text "Recording · 3" (614, 670 · 212 × 44) |
| Phone portrait | height 26, text 14, fill solid #1D1F25 |
| Phone landscape | height 20, text 13, padding 2 / 12 |

Words: "Tap the microphone to record, or say it aloud."

### Hint card

Stage 1 (the shared stylesheet defines it; it is the only stage that shows it). A white card under the microphone with one or two sentences the learner can say.

- **Hint card** (frame) · 202, 727 · 1036 × 123 · padding 11 top and bottom, 28 left and right · fill #FFFFFF · radius 22 · `Shadow/Hint` · text centred
  - **Label** · `Hint/Label` · "YOU CAN SAY" (written "You can say", shown in capitals)
  - **Line** · `Hint/Line` · "Excuse me, where is Room 12?"
  - **Line** · the same, with a 1 px dashed rule #E1E4EA above it and 4 of padding between the rule and the words · "Excuse me, how do I get to Room 12?"

Phone portrait: 34, 579 · 322 × 71 · radius 13 · padding 6 / 16 · label 11 · lines 15 / 20. Phone landscape: 421 × 45 · radius 9 · padding 3 / 12 · lines 14 / 17 · the label is hidden.

### Subtitle bar

Stages 1 and 2. What a character is saying, as text over the bottom of the picture.

- **Subtitle** (text in a frame) · 477, 774 · 485 × 68 for the example · padding 15 top and bottom, 32 left and right · fill #16181D at 90% · radius 17 · centred, 33 above the frame's bottom · never wider than 82% of the frame · text `Subtitle/Text`, centred: the speaker's name in weight 700 #C6F1D5 followed by ":" and a space, then the words in #FFFFFF · example "**Meera:** Come, let's go together."

Phone portrait: inside the picture, 6 above its bottom · text 13 / 17 · padding 7 / 14 · radius 5 · up to 96% wide. Phone landscape: text 15 / 20 · padding 8 / 17 · radius 7. Stage 2 moves it to the top of the picture and can add a second, smaller line in #FDE8B0.

### Time warning

Stages 1, 2, 3 and 5. A small amber pill at the top left of the picture when little time is left.

- **Time warning** (text in a frame) · 40, 107 · 144 × 39 · padding 7 top and bottom, 18 left and right · fill #FDF2DF · radius 99 · `Lip/3` #F1CF9A · text `Label/Time warning` · "1 minute left" (Stage 2: "30 seconds left here") · 20 from the frame's top and left

Phone portrait: 95 × 25 at 6 from the picture's top and left, text 13. Phone landscape: 95 × 25 at 8 from the top and left.

Note: it uses the same corner as `Narrator/Pop`; a stage that has both would overlap them. Stage 1 has no narrator.

### Review marker

Stage 1 only (defined in the shared stylesheet). One of four small tiles on the "Listen to your run" card, one for each thing the learner said.

- **Marker** (auto layout, vertical, gap 4, centred) · 174 × 110 · padding 13 top and bottom, 6 left and right · fill #FFFFFF · stroke 2 · radius 17
  - **Icon** · 26 × 26 · `Icon/Mic` when recorded, `Icon/Dash` when not
  - **Name** · Outfit 21 / 25, weight 700 · "Ask the way", "Ask again", "Say it back", "Give your name"
  - **Small line** · Outfit 17 / 21, weight 500, #6A7080 · "recorded" or "not recorded"

| State | Stroke | Fill | Text |
|---|---|---|---|
| Recorded | 2 solid #E1E4EA | #FFFFFF | #16181D |
| Not recorded | 2 dashed #E1E4EA | #FFFFFF | #6A7080 |
| Playing now | 2 solid #136C3E | #DCF6E6 | #16181D, with `Lip/3` #136C3E |

Four in a row with a gap of 11 at desktop and landscape; two by two at phone portrait.

### Launch cover

A black cover over the whole screen with a small line and a big title. It carries the learner from one place to the next: it grows from the button that was tapped, shows where the learner is going, and then lifts up into the top bar.

- **Cover** (frame, fills the page, above everything) · 0, 0 · 1440 × 900 · fill #000000 · auto layout, vertical, gap 14, centred both ways
  - **Kicker** · `Cover/Kicker` · #A3A7B1 · centred
  - **Title** · `Cover/Title` · #FFFFFF · centred

| Variant | Kicker | Title | Measured at desktop |
|---|---|---|---|
| Home → learning path | "Segment 7" (the segment's number) | the segment's name | — |
| Learning path → stage | "Stage 4" (the stage's number) | the stage's name, for example "Words Around the Word" | kicker 694, 393 · title 303, 426 · 835 × 82 |

Title size: 80 / 82 at desktop, 42 / 42 at phone portrait, 62 / 63 at phone landscape. At phone portrait a long title wraps to two lines ("Words Around the Word" is 390 × 85).

Measured by showing the page's own cover with these words; in normal use it is only on screen for about a second. With reduced motion the cover is not shown at all.

### Confetti

The learning path only. A burst of 46 small pieces from the centre of a part: the stop of a stage the learner has just finished. Each piece is a square 6 to 12 px (about one in three is a circle; the rest have corner radius 2), in one of #C6F1D5, #F3D3F6, #FDE8B0, #D3EEFA, #FBD0E3, #2FAE62, #16181D. Not shown with reduced motion. For a static Figma frame, leave it out or scatter a few pieces within 220 px of the part.

### Icons

All icons are drawn on a 24 × 24 grid and take the colour of the text around them. Lines have round ends and round joins. Line weight is 2.6 on the grid in Stages 6 and 7, 2.4 in Stages 1 to 5; a few icons use a heavier line, given below. When an icon is drawn at 20 px a 2.6 line is about 2 px. Any rounded, medium-weight icon set (for example Lucide or Phosphor Bold) is a close match for the outline icons; the solid ones are simple shapes.

| Name | What it shows | Drawn as | Used |
|---|---|---|---|
| `Icon/Back` | A chevron pointing left | Outline, line 2.6 (2.8 in Stages 1 to 5) | Back button, 20 × 20 |
| `Icon/Chat` | A solid rounded speech bubble with a small tail at the bottom left | Solid | Place pill, 20 × 20 |
| `Icon/Speaker` | A solid loudspeaker with two sound waves to its right | Solid body, outline waves | Sound button, "Listen" buttons |
| `Icon/Speaker off` | The same loudspeaker with a small × in place of the waves | Solid body, outline × | Sound button when muted |
| `Icon/Captions` | A rounded rectangle with a short line above a longer line inside | Outline | Captions button (Stages 2 and 3) |
| `Icon/Mic` | A solid capsule microphone in a U-shaped holder on a short stand with a foot | Solid capsule, outline holder | Microphone buttons, notes, review markers |
| `Icon/Mic off` | The same with the capsule at 50% and a diagonal line through it from top left to bottom right | | Stage 1, no microphone |
| `Icon/Play` | A solid triangle pointing right with slightly rounded corners | Solid | "Play" button |
| `Icon/Pause` | Two solid upright bars with rounded ends | Solid | Stages 3 and 6 |
| `Icon/Stop` | A solid rounded square, 11 of the 24 grid | Solid | "Playing" buttons |
| `Icon/Retry` | A circular arrow, open at the top right, with a solid arrowhead | Outline with solid head | Replay buttons, "try again" feedback |
| `Icon/Check` | A tick | Outline, line 3 | Option tags, feedback strip |
| `Icon/Info` | An outlined circle with an "i" inside | Outline; the dot is solid | Tips in Stages 4 to 7 |
| `Icon/Question` | A question mark: a hook with a solid dot under it | Outline, line 3 | Question head |
| `Icon/Dash` | A short horizontal line | Outline | "Not recorded" review marker |
| `Icon/Search` | A magnifying glass, handle to the bottom right | Outline, handle line 3 | Stages 2 and 4 |
| `Icon/Next` | An arrow pointing right | Outline, line 2.8 | Stage 3 |

Sizes: 20 × 20 in the top bar; inside a button 125% of the label size (33 at desktop; Stages 3 to 6 use 105%, 28); 28 on a round icon button; 49 in the microphone.

### Narrator/Character

The narrator is one character. She is a young Indian woman drawn in a flat cartoon style with dark brown outlines: shoulder-length wavy dark brown hair swept to one side, brown eyes, warm tan skin, small gold stud earrings, a sage green blazer with the sleeves pushed up over a cream collarless blouse with small buttons, a round teal pin on the lapel, a gold wristwatch, and the top of dark grey trousers. She is shown from the head to just below the waist. The hand on the viewer's left is raised with the palm up, as if showing something; the other forearm rests across her waist. She has a soft, closed-mouth smile at rest.

She is built from 13 pictures of the same size, 1254 × 1254, with transparent backgrounds, stacked exactly on top of each other. Only one eyes layer and one mouth layer are visible at a time.

| Layer (bottom to top) | File in `segment-3/assets/narrator/` | What it holds |
|---|---|---|
| Body | `body.png` | The whole figure with open eyes and no mouth (a blank patch of skin where the mouth goes) |
| Eyes | `eyes_open.png` | Empty: the open eyes are already on the body. Use it, or nothing, for "open" |
| | `eyes_half.png` | Half-lowered eyelids over both eyes |
| | `eyes_closed.png` | Closed eyes: two dark lash lines |
| Mouth | `mouth_X.png` | Rest: closed lips in a soft smile, slightly higher on the viewer's right |
| | `mouth_A.png` | Closed lips pressed together (for m, b, p); almost the same as rest, a touch flatter |
| | `mouth_B.png` | Slightly open, a thin line of teeth showing |
| | `mouth_C.png` | Open, upper teeth and the dark of the mouth showing |
| | `mouth_D.png` | Wide open, teeth above and tongue below |
| | `mouth_E.png` | Rounded and open ("oh"), teeth just showing |
| | `mouth_F.png` | Small and puckered ("oo") |
| | `mouth_G.png` | A wide smile with the upper teeth resting on the lower lip (for f, v) |
| | `mouth_H.png` | Open with the tongue raised behind the teeth (for l) |

In the 1254 × 1254 picture her face is a little right of centre (the middle of her face is about 57% across) and the mouth sits at about x 716, y 430.

In Figma: make a component `Narrator/Character`, a 1254 × 1254 frame with the body, one eyes picture and one mouth picture at 0, 0, and two properties: Eyes (Open, Half, Closed) and Mouth (X, A, B, C, D, E, F, G, H). Scale instances of it; never crop the layers separately. Default: Eyes Open, Mouth X.

What to export from the repository: the 13 PNG files above (1254 × 1254 each) and her backdrop `segment-3/src/assets/art/bg-narrator.webp` (1672 × 941): a very pale lilac wall with a soft, warm patch of window light and the faint shadow of a window frame at the left edge. There is also a flat fallback picture `segment-3/src/assets/art/narrator.webp` (1018 × 1546), used only if the layers fail to load; it is not needed in Figma.

How she moves (for prototypes): she breathes (the whole figure stretches 1% taller and back every 3 s, from her feet); she blinks every 2.5 to 5 s (open, half, closed, half, open over 150 ms); while she speaks her mouth changes shape with the sound and she nods slightly and moves her raised hand. With reduced motion she does not breathe or gesture but still blinks and moves her mouth.

### Narrator/Tall

Stages 2 to 6. A panel joined to the left side of a card, showing the narrator from the head to the waist in front of her backdrop. The panel and the card read as one piece.

- **Row** (auto layout, horizontal, no gap, both children the same height, centred in the sheet) · 181, 233 · 1078 × 496 on Stage 4's teaching card
  - **Narrator panel** (frame, clips its content) · 181, 233 · 266 × 496 · radius 28 on the two left corners, 0 on the right · fill: the backdrop picture `bg-narrator.webp`, scaled to cover, anchored 30% across and 40% down; under it a gradient at 168° from #F6EEFA to #E9E1F6 at 55% to #DDD5F0 · shadow the same as the card's (`Shadow/Card lip` in Stages 4 to 6, `Shadow/Narrator tall` in Stages 2 and 3) · drawn above the card's shadow
    - **Narrator** (instance of `Narrator/Character`) · a square whose side is the larger of 98% of the panel's height and 150% of the panel's width · placed so that the point 55.5% across the square is on the panel's centre line, and its top is 2% of the panel's height below the panel's top
  - **Card** (instance of `Card`, Wide) · 447, 233 · 812 × 496 · radius 0 on the two left corners, 28 on the right

Measured:

| Screen | Panel | Narrator square (relative to the panel's top left) | What shows |
|---|---|---|---|
| Stage 4 teaching card (panel 496 high) | 266 × 496 | 486 × 486 at −137, +10 | Head to below the waist; her raised hand is cut by the left edge, her watch hand shows at the bottom |
| Stage 2 opening card (panel 335 high) | 266 × 335 | 399 × 399 at −88, +7 | Head to mid-chest |

| Size | Panel | Narrator square | Card |
|---|---|---|---|
| Phone landscape | 85 wide, as high as the card (256 on Stage 4) · radius 16 on the left corners | 251 × 251 at −96, +5 | radius 18 on the right corners only |
| Phone portrait | becomes a circle 105 × 105 centred above the card, overlapping the card's top edge by 52 · stroke 3, #FFFFFF, inside · `Shadow/Narrator round` | 187 × 187 at −52, 0 (head and shoulders) | all four corners radius 16; top padding grows to 60 to clear the circle |

Portrait positions on Stage 4: circle 143, 165; card 34, 217 · 322 × 524.

Note: at phone landscape the panel's corner radius is 16 and the card's is 18, so the outer corners of the joined piece do not quite match.

Note: in Stages 2 and 3 the panel has a wide dark shadow and the card a softer one, so the join between them is faintly visible; in Stages 4 to 6 both have the same cream lip.

### Narrator/Pop

Stages 2, 4 and 7. A round picture of the narrator's head and shoulders in the top-left corner of the stage frame. It is only seen while she is speaking.

- **Pop** (frame, clips its content, circle) · 40, 107 · 119 × 119 · stroke 4, #FFFFFF, inside · radius 50% · fill: her backdrop picture and gradient as in `Narrator/Tall` · `Shadow/Narrator round` · 20 from the frame's top and left edges
  - **Narrator** (instance of `Narrator/Character`) · 211 × 211 at −58, +1 from the frame's top left · her face fills the circle from the top of her hair to her collar

| State | What it looks like |
|---|---|
| Hidden (she is silent; the default) | Opacity 0, scaled to 86% about a point 30% across and 30% down. It cannot be tapped and takes no space |
| Speaking | Opacity 100%, full size. Her mouth moves |

The change takes 220 ms each way (see Motion). With reduced motion it appears and disappears at once, at full size.

| Size | Stage 2 (the pop is inside the picture) | Stage 7 (the pop is in the frame, on its end card) | Stage 4 (its own, smaller sizes) |
|---|---|---|---|
| Desktop | 119 × 119 at 20, 20 inside the frame · stroke 4 · narrator 211 × 211 at −58, +1 | the same | the same |
| Phone portrait | 56 × 56 at 6, 6 inside the picture · stroke 3 · narrator 95 × 95 at −24, +2 | 68 × 68 at 11, 11 inside the frame · stroke 3 · narrator 119 × 119 at −31, +1 | 52 × 52 at 10, 8 inside the frame · stroke 3 |
| Phone landscape | 56 × 56 at 8, 8 inside the frame · stroke 3 · narrator 95 × 95 at −25, +1 | 56 × 56 at 8, 8 inside the frame · stroke 3 | 48 × 48 at 8, 6 · stroke 3 |

The shared rule is one size (8.5% of the frame's width, never under 56) and one corner offset (1.4% of the width). The portrait sizes differ because Stage 2 puts the pop inside the small picture and Stage 7 puts it in the taller frame, and the two measure their width differently there.

If a tall or badge place is on the same screen she stands there instead, and the pop stays hidden.

### Narrator/Badge

Stage 4's word library is the only screen that has one. A round picture like the pop, but it stays on screen and sits in the layout beside a title instead of floating in the corner.

- **Badge** (frame, clips its content, circle) · the same circle, stroke, fill and shadow as `Narrator/Pop` · always visible · her mouth moves when she speaks

The shared size is the pop's (119 at desktop, 56 at phone sizes). Not measured at that size: no screen uses it. On Stage 4's word library (jump id `library`) it is smaller:

| Size | Circle | Stroke | Narrator square |
|---|---|---|---|
| Desktop | 68, 122 · 76 × 76 | 4 | 128 × 128 at −34, +2 |
| Phone portrait | 32, 92 · 48 × 48 | 3 | 80 × 80 at −20, +2 |
| Phone landscape | 150, 64 · 48 × 48 | 3 | 80 × 80 at −21, +2 |

Stage 1 has no narrator in any place.

## 6. Motion shared by all stages

Nothing moves when a control is hovered or pressed: buttons only change colour or brightness. Movement is kept for things arriving and for answers.

| What | When | How | Time and easing |
|---|---|---|---|
| Button, option, microphone, round icon button: hover | Pointer over it | The whole part to 92% brightness | 100 ms ease |
| The same parts: pressed | While held down | 92% brightness. The lip stays; the part does not sink | 100 ms ease |
| Back button, place pill (when a link): hover | Pointer over it | Fill to #FFFFFF at 8% (place pill: 14%) | 150 ms ease |
| Sheet, pause layer, microphone column, empty bubble | Shown | Fades in from opacity 0 | 200 ms ease |
| Prompt pill | Shown | Fades in and drops 8 px into place | 200 ms ease |
| Microphone status dot | While recording | Blinks between 100% and 25% opacity, in two hard steps | 1 s, repeating |
| Microphone ring | While recording | The green arc grows clockwise from the top for 5 s, then the amber arc for 3 more | Follows the clock |
| Narrator pop | She starts or stops speaking | Opacity 0 ↔ 100% and scale 86% ↔ 100%, about a point 30% across and 30% down | 220 ms ease, both ways |
| Narrator, idle | Always | Breathes: stretches 1% taller from her feet and back. Blinks: open, half, closed, half, open | Breath 3 s ease in-out, repeating. Blink 150 ms, every 2.5 to 5 s |
| Narrator, speaking | While her sound plays | Mouth shapes follow the sound, each blending into the next; small nods and a moving hand | Mouth blend up to 42 ms |
| Launch cover, first half (played by the page the learner leaves) | A segment or a stage is opened | A black circle grows from the centre of the tapped button until it covers the screen; then the kicker and the title rise 26 px and fade in one after another | Circle 550 ms, slow start then fast, starting 80 ms after the tap. Words 450 ms each, fast start then slow, 70 ms apart, starting at 450 ms |
| Launch cover, second half (played by the page that opens) | The new page is drawn under the cover | The words rise 28 px and fade out; then the cover is cut away from the bottom upward until only the height of the top bar is left, so it seems to lift into the top bar | Words 300 ms, slow start (kicker at 350 ms, title 40 ms later). Lift 600 ms ease in-out, starting at 420 ms |
| Confetti | The learner comes back to the learning path from a stage just finished | 46 pieces fly 70 to 220 px outward and a little upward, spinning, then fall 160 to 280 px and fade | Out 650 ms, fall 900 ms; gone after 1.7 s |
| Reduced motion | The device asks for less motion | No fade or drop on the prompt, bubble, microphone column, sheet and pause layer; the status dot does not blink; the launch cover is not shown; the narrator pop appears at once at full size; the narrator does not breathe or gesture | — |

## 7. Learning path

The map of one segment: a winding line of round stage buttons, top to bottom, ending at a "Finish" stop with a cup. The learner sees which stages are done, which is next and which are still locked, picks a stop to read about it in a card, and starts the stage from that card. Stages are done in order: the first stage not finished yet is "next"; the ones after it are locked until it is finished; a finished stage can always be opened again.

The learner comes to this page from the home page (an orbit of segments, outside Segment 7), and "Segments" in the top bar goes back to it.

Page address: `segment-7/path.html`. Dev menu: "Segment 7 · Learning path", no jump id.

Top bar: instance of `Shell/Top bar` with, at the left, an instance of `Shell/Back button` that here has no arrow icon, only the word "Segments" (96 × 44 at 28, 14, padding 0 / 14; it goes to the home page), and in the middle an instance of `Shell/Place pill` with no icon, "Learning path" (129 × 40 at 656, 16; it also goes to the home page; hover fill #FFFFFF 14%). Nothing at the right.

### Colours and styles this page adds

| Name | Value | Where it is used |
|---|---|---|
| Path green | #2FAE62 | Face of a finished stop, finished progress pips, the finished part of the trail, ring of the tick badge |
| Path green, deep | #1F8A4A | Lip of a finished stop, the tick, "Start" flag text, "Up next" and "Done" |
| Ring, green pale | #CDEEDA | Ring round a finished or next stop |
| Ring, green chosen | #A9E2BF | Ring round a finished or next stop when it is chosen |
| Stop grey face / lip / ring | #E5E6EA / #B9BCC4 / #EEF0F3 | Locked, coming-soon and finish stops |
| Ring, grey chosen | #CFD4DC | Ring round a chosen grey stop |
| Stop icon grey | #AFB2BA | Star and cup on grey stops |
| Gold face / lip / ring / ring chosen | #FDE8B0 / #E2BD5C / #FDF3D6 / #F6DC93 | Finish stop when every stage is done |
| Gold ink | #8A5A00 | The cup and the word "Finish" when complete |
| Trail grey | #D3D7DF | Dots of the trail not reached yet |
| Flag stroke | #E1E4EA | Outline and lip of the "Start" flag, dividers in the card |
| Header card | #1D1F25, lip #000000 | Dark card with the progress |
| Pip, to do | #3A3D45 | Progress pips not reached |
| Header pill | #2B2E36 (hover #353943) | "Word library" link |
| Locked line fill / text / star | #F1F2F5 / #5D6470 / #AFB4BD | The line under a locked stage's card |
| Locked label text | #9AA0AB, #8B919C | Small lines and name beside a locked stop |
| Text style Path/Title | Switzer 30 / 33, weight 800, letter spacing −1.05, #FFFFFF | "Your learning path" |
| Text style Path/Stage name | Switzer 35 / 37, weight 800, letter spacing −1.2, #16181D | Name in the stage card (28 at phone landscape, 26 at phone portrait) |
| Text style Path/Stop name | Switzer 22 / 25, weight 800, letter spacing −0.66 | Name beside a stop (18 / 20 at phone landscape, 16 / 18 at phone portrait) |
| Text style Path/Stop number | Switzer, weight 800, letter spacing −3% | Number on a stop: 33 on an 88 stop, 36 on a 96 stop, 29 on 76, 32 on 84 |

### Components this page adds

**`Path/Stage button`** — the round stop. A flat circle (the face) on a solid lip, wrapped by a 5 px ring. Build it from four circles, bottom to top: ring, lower (diameter d + 10, 8 lower than the face) · ring, upper (diameter d + 10, centred on the face) · lip (diameter d, 8 lower than the face) · face (diameter d). In shadow terms: drop shadow x 0, y 8, blur 0, spread 0 in the lip colour; then x 0, y 0, spread 5 and x 0, y 8, spread 5 in the ring colour. The whole thing is d + 10 wide and d + 18 high. The content (number or icon) is centred on the face.

| Variant | Diameter d (desktop / phones) | Face | Lip | Ring | On the face |
|---|---|---|---|---|---|
| Next | 96 / 84 | #1D1F25 | #000000 | #CDEEDA | Stage number, #FFFFFF, 36 / 32 px; a `Path/Start flag` above |
| Done | 88 / 76 | #2FAE62 | #1F8A4A | #CDEEDA | Stage number, #FFFFFF, 33 / 29 px; a tick badge at the lower right |
| Locked | 88 / 76 | #E5E6EA | #B9BCC4 | #EEF0F3 | Star icon, #AFB2BA, 44 / 38 |
| Coming soon | 58 / 52 | #E5E6EA | #B9BCC4 | #EEF0F3 | Star icon, #AFB2BA, 29 / 26; the stop sits 14 higher than its place in the row |
| Finish | 88 / 76 | #E5E6EA | #B9BCC4 | #EEF0F3 | Cup icon, #AFB2BA, 44 / 38 |
| Finish complete | 88 / 76 | #FDE8B0 | #E2BD5C | #FDF3D6 | Cup icon, #8A5A00 |
| Open (only for a segment whose stages may be done in any order; no segment uses it now) | 88 / 76 | #FFFFFF | #CFD4DC | #E9ECF1 | Stage number, #1D1F25 |

| State | What changes |
|---|---|
| Chosen | Ring colour: #A9E2BF on next and done; #CFD4DC on locked, coming soon and finish; #F6DC93 on finish complete |
| Hover | The face, lip and ring at 96% brightness |
| Pressed | Same as hover; nothing moves |
| Focus | Outline 3 px #3557C5, 2 px outside the face circle |

Note: no stage is marked "coming soon" today; that variant comes from the style rules. Not measured: the coming-soon and open variants on a real page.

Drawings on the face (all on a 24 × 24 grid, scaled to half the face's diameter):

- **Star**: a five-pointed star, filled, with a 2.6 stroke in the same colour and round joins, so the points are soft. It spans about 3 to 21 across and 3.5 to 20 down.
- **Cup (trophy)**: a filled bowl with a flat top (7.5 to 16.5 across, top at 4) and a round bottom reaching 13.3; a small open handle on each side (stroke 2, round ends) curving from the rim down to the bowl; a short stem (stroke 2.8, from 13.6 to 17.2) and a flat base line (8.3 to 15.7 across at 19.4, stroke 2.8, round ends).
- **Tick badge** (done only): a white circle 30 × 30 with a 3 px ring #2FAE62 outside it, overlapping the lower right of the stop: its left edge is 24 from the face's right edge and its top is 18 above the face's bottom (on an 88 stop: x + 64, y + 70). Inside, a tick 19 across, stroke #1F8A4A about 3, round ends and joins (short stroke down to the right, long stroke up to the right).

**`Path/Start flag`** — the label over the next stop. 65 × 31, fill #FFFFFF, corner radius 12, padding 6 / 14, text "Start" Outfit 15, weight 800, #1F8A4A. A 2 px outline #E1E4EA and a 3 px lip of the same colour under it (shadows: spread 2; and x 0, y 3, spread 2). A pointer under the middle: a 12 × 12 white square turned 45°, half below the flag, with a 2 px edge #E1E4EA on its two lower sides. The flag is centred over the stop, its bottom 18 above the top of the face.

**`Path/Stop label`** — the words beside a stop, 200 wide (132 at phone landscape, 104 at phone portrait), 24 from the face (16 on phones), centred on the face's height. Stops swing left and right down the page; the label is on the outer side of each bend: to the right of the stop (left aligned) for stops 1, 3, 4, 6, 7, and to the left (right aligned) for stops 2, 5 and 8. Three lines:
- "Stage N" · Outfit 14 / 17, weight 600, #6A7080
- the stage name · Path/Stop name, #16181D, 2 above and 3 below
- the time, as written at the end of the stage's fact line, in lower case ("about 7 minutes") · Outfit 14 / 17, weight 600, #6A7080

| Variant | What changes |
|---|---|
| Next, done | As above |
| Locked | Small lines #9AA0AB, name #8B919C |
| Coming soon | Only "Stage N", #9AA0AB |
| Finish | Only "Finish", Switzer 16 / 18, weight 800, letter spacing −0.48, #9AA0AB |
| Finish complete | "Finish" in #8A5A00 |

**`Path/Trail`** — the line that joins the stops, behind them. A dotted line: round dots 7 across, one every 17, along a smooth S-curve from the centre of each face to the centre of the next (each curve leaves one stop straight down and arrives at the next straight down). All dots #D3D7DF; on top, the part from the first stop to the "next" stop (or to the finish stop when everything is done) is #2FAE62. With nothing done there is no green part.

**`Path/Header card`** — the dark card: fill #1D1F25, corner radius 22, drop shadow x 0, y 4, blur 0, #000000, padding 22 / 26 / 24. Auto layout vertical: the segment ("Segment 7") Outfit 15, weight 600, #A3A7B1 · 2 below it the title "Your learning path", Path/Title · 18 below, the progress row · 14 below, the `Path/Word library link`.

**`Path/Progress pips`** — the progress row: auto layout horizontal, gap 14: a row of pips that fills the space, then the count. One pip per stage, all the same width, 8 high, corner radius 99, 5 apart. Done #2FAE62, the next one #FFFFFF, the rest #3A3D45. Count: "N of M stages done", Outfit 14, weight 600, #C9CCD3, no wrap. At desktop the pip row is 260 wide: seven pips of 33.

**`Path/Word library link`** — A pill 143 × 44, fill #2B2E36, corner radius 99, drop shadow x 0, y 3, blur 0, #000000, auto layout horizontal, gap 8, padding 0 / 16 / 0 / 14. Icon 18 × 18, #FFFFFF, stroke 2.4, round: a closed book seen from the front (an upright rectangle whose left side curls into a spine at the bottom, with one short line near the top for the title). Text "Word library" Outfit 15, weight 700, #FFFFFF. Hover: fill #353943. It opens Stage 4 at its word library, with no launch cover.

**`Path/Stage card`** — the white card about the chosen stop. Fill #FFFFFF, corner radius 22, padding 26 / 26 / 28, drop shadows x 0, y 1, blur 2, #101828 5% and x 0, y 12, blur 24, spread −18, #101828 35%. Auto layout vertical:
- **Label row**, auto layout horizontal, gap 10: "Stage N" Outfit 15, weight 600, #6A7080, then a state word with a 2 px vertical divider #E1E4EA on its left and 10 of space after the divider, Outfit 15, weight 700
- 6 below: **Name**, Path/Stage name
- 10 below: **Description**, Outfit 17 / 25.5, weight 400, #3D4250
- 18 below: **Facts**, a row that wraps (6 between rows), Outfit 15, weight 600, #16181D; each fact has 14 of space each side and a 2 px divider #E1E4EA on its left, except the first, which starts at the card's edge with no divider
- 24 below: **Actions**, auto layout horizontal, gap 18
- or 18 below the facts: **Locked line** (`Path/Locked line`)

| Variant | State word | Actions |
|---|---|---|
| Next | "Up next", #1F8A4A | "Start": instance of `Button/Primary`, full width, 56 high, fill #1D1F25, lip x 0, y 4 #000000, Outfit 18, weight 700, #FFFFFF, no icon |
| Done | "Done", #1F8A4A | "Practise again": the same button, taking the space left (293 wide at desktop); then the text link "Start over", Outfit 15, weight 600, #6A7080, underlined (3 below the text), 44 high |
| Locked | "Locked", #6A7080 | No button. A `Path/Locked line` instead |
| Coming soon | "Not open yet", #6A7080 | None |
| Finish | no state word; the label row reads "The end of this segment" | None; name "Finish"; description "Finish every stage to complete this segment." |
| Finish complete | as finish | None; description "You have finished every stage in this segment." |

Button states: hover fill #2A2D35; pressed 90% brightness (the lip stays); focus outline 3 px #3557C5, offset 2.

**`Path/Locked line`** — why a locked stage has no button. A row, fill #F1F2F5, corner radius 14, padding 12 / 14, auto layout horizontal, gap 10, centred: the star icon 22 × 22 in #AFB4BD, then text Outfit 16 / 21, weight 600, #5D6470. For the stage straight after the next one: "Finish Stage N to open this stage." (N is the number of the next stage). For every later stage: "Finish the stages before this one to open it."

### The stages

The header card reads "Segment 7".

| Stop | Name | Description | Facts in the card | Time beside the stop | Opens |
|---|---|---|---|---|---|
| 1 | "Meet Meera" | "Ananya asks a stranger the way to Room 12, asks her to speak slowly, says it back and makes a friend." | "Story with speaking practice" · "About 7 minutes" | "about 7 minutes" | Stage 1 |
| 2 | "Ask Before You Guess" | "At the chemist, on the bus, at the bank and at the station, people speak fast. Ask them, hear it slowly, then pick the detail." | "4 places" · "Listening and asking" · "About 10 minutes" | "about 10 minutes" | Stage 2 |
| 3 | "Speak in the Gap" | "Three short calls: a clinic, a shop and a neighbour. Ask for what you missed, listen, then say it back. Afterwards, hear your call and a model." | "3 calls" · "Speaking in turns" · "About 10 minutes" | "about 10 minutes" | Stage 3 |
| 4 | "Words Around the Word" | "Five sentences, each with one new word. Look at the words around it, choose what it means, and check that it fits. Then keep the ten-word library." | "5 sentences" · "Guessing from clues" · "About 8 minutes" | "about 8 minutes" | Stage 4 |
| 5 | "Say It Another Way" | "When someone does not understand you, saying it louder does not help. Choose better replies in two conversations, then tell an auto driver where you want to go, your own way." | "2 conversations and your turn" · "About 9 minutes" | "about 9 minutes" | Stage 5 |
| 6 | "Join Your Ideas" | "and, but, because: three small words. Listen to Sana’s voice message, find the four joining words and what each one does, then say two ideas as one sentence." | "Listening and speaking" · "About 8 minutes" | "about 8 minutes" | Stage 6 |
| 7 | "Write It Joined" | "Chat with Sana in writing. Reply in one sentence each time, joining your ideas with the word shown, then compare your four replies with examples." | "4 written replies" · "About 10 minutes" | "about 10 minutes" | Stage 7 |
| 8 | "Finish" | "Finish every stage to complete this segment." / "You have finished every stage in this segment." | — | — | — |

### Screens

#### Learning path, some stages done (Stages 1 and 2 done)

The usual view. When the page opens the "next" stop is chosen and its card is shown.

Desktop 1440 × 900 layer tree:

- **Page** (frame) · 0, 0 · 1440 × 900 · fill #000000
  - **Top bar** (instance of `Shell/Top bar`) · 0, 0 · 1440 × 72
    - **Back** (instance of `Shell/Back button`, no icon) · 28, 14 · 96 × 44 · text at 42, 27 "Segments"
    - **Place** (instance of `Shell/Place pill`, no icon) · 656, 16 · 129 × 40 · text at 672, 27 "Learning path"
  - **Panel** (instance of `Shell/Panel`) · 10, 72 · 1420 × 818 · fill #F3F4F6 · corner radius 28 · clips content; what is inside scrolls up and down
    - **Column** (frame) · 130, 72 · 1180 wide, as tall as its content (1326 here) · padding 44 / 48 / 96 · two columns: route 558 wide at x 178, card column 440 wide at x 822, 86 between them
      - **Side** (frame) · 822, 116 · 440 wide · auto layout vertical, gap 14 · stays in place 44 below the top of the panel while the route scrolls
        - **Header** (instance of `Path/Header card`) · 822, 116 · 440 × 194
          - **Segment** (text) · 848, 138 · "Segment 7"
          - **Title** (text) · 848, 159 · 388 × 33 · "Your learning path"
          - **Progress** (instance of `Path/Progress pips`) · 848, 210 · 388 × 18 · pips at y 215, each 33 × 8, starting at x 848, 886, 924, 962, 1000, 1038, 1076: green, green, white, then four #3A3D45 · count at 1123, 210 "2 of 7 stages done"
          - **Word library** (instance of `Path/Word library link`) · 848, 242 · 143 × 44 · icon at 862, 255 · text at 888, 255 "Word library"
        - **Card** (instance of `Path/Stage card`, next) · 822, 324 · 440 × 324
          - **Label row** · 848, 350 · "Stage 3" then "Up next" (starts at 909, text after the divider)
          - **Name** (text) · 848, 375 · 388 × 37 · "Speak in the Gap"
          - **Description** (text) · 848, 422 · 388 × 77 (three lines) · "Three short calls: a clinic, a shop and a neighbour. Ask for what you missed, listen, then say it back. Afterwards, hear your call and a model."
          - **Facts** · 848, 517 · 388 × 23 · "3 calls" (55 wide) · "Speaking in turns" (146 wide, at 903) · "About 10 minutes" (147 wide, at 1049)
          - **Start** (instance of `Button/Primary`) · 848, 564 · 388 × 56 · "Start" centred
      - **Route** (frame) · 178, 116 · 558 × 1186 · absolute children
        - **Trail** (instance of `Path/Trail`) · through the face centres 402, 224 → 511, 366 → 448, 512 → 402, 658 → 511, 800 → 448, 942 → 402, 1084 → 511, 1226 · green as far as 448, 512
        - **Stop 1** (instance of `Path/Stage button`, done) · face 358, 180 · 88 × 88 · "1" · tick badge at 422, 250
          - **Label** (instance of `Path/Stop label`, right side) · 470, 192 · 200 × 63 · "Stage 1" / "Meet Meera" / "about 7 minutes"
        - **Stop 2** (done) · face 467, 322 · 88 × 88 · "2" · tick badge at 531, 392
          - **Label** (left side, right aligned) · 243, 322 · 200 × 88 · "Stage 2" / "Ask Before You Guess" (two lines) / "about 10 minutes"
        - **Stop 3** (next, chosen) · face 400, 464 · 96 × 96 · "3" · ring #A9E2BF
          - **Flag** (instance of `Path/Start flag`) · 416, 415 · 65 × 31 · "Start"
          - **Label** (right side) · 520, 480 · 200 × 63 · "Stage 3" / "Speak in the Gap" / "about 10 minutes"
        - **Stop 4** (locked) · face 358, 614 · 88 × 88 · star at 380, 636, 44 × 44
          - **Label** (right side, locked) · 470, 614 · 200 × 88 · "Stage 4" / "Words Around the Word" (two lines) / "about 8 minutes"
        - **Stop 5** (locked) · face 467, 756 · **Label** (left side) · 243, 768 · "Stage 5" / "Say It Another Way" / "about 9 minutes"
        - **Stop 6** (locked) · face 404, 898 · **Label** (right side) · 516, 910 · "Stage 6" / "Join Your Ideas" / "about 8 minutes"
        - **Stop 7** (locked) · face 358, 1040 · **Label** (right side) · 470, 1052 · "Stage 7" / "Write It Joined" / "about 10 minutes"
        - **Finish** (instance of `Path/Stage button`, finish) · face 467, 1182 · cup at 489, 1204, 44 × 44 · **Label** (left side) · 243, 1217 · "Finish"

Where the stops go: the route's centre line is x 457. Face centres sit −55, +55, −8, −55, +55, −8, −55, +55 from it, in that order. Each stop is 142 below the one before it; a "next" stop is 8 taller, which pushes the ones below it down 8.

States on this screen:

- Choosing another stop changes the card and the rings; the page scrolls so that stop is in the middle. On desktop there is always a card.
- The Up / Left and Down / Right arrow keys walk along the stops.
- Only the lower stops are below the fold: the panel shows 818 of the 1326 height, and the route scrolls while the side column stays.
- Note: with stops 1 and 2 done, the "Start" flag over stop 3 sits right under stop 2 and covers part of the trail's dots between them.

Phone portrait 390 × 844: one column, 342 wide at x 24 (panel padding 16 top, 14 each side, 80 bottom). The back button keeps its word "Segments" (96 × 44 at 12, 14); place pill at 131, 16. Header card 342 × 194 at 24, 88, with the same contents (seven pips of 19, count "2 of 7 stages done", "Word library"). There is no side card: the route starts straight under the header card, 72 below it. Stops are smaller: 76 (next 84), numbers 29 (32), stars and cups 38; centre line x 195, offsets −38, +38, −6; each stop 130 below the one before. Faces: stop 1 at 119, 354 · stop 2 at 195, 484 · stop 3 (next) at 147, 614 · and, after the card, stop 4 at 119, 1143 · stop 5 at 195, 1273 · stop 6 at 151, 1403 · stop 7 at 119, 1533 · finish at 195, 1663. Labels are 104 wide, 16 from the face, name 16 / 18, and wrap ("Ask Before You Guess" and "about 10 minutes" take two lines each). The chosen stop's `Path/Stage card` opens under that stop, 28 below it and full width (342 × 363 at 24, 734 for stop 3: name 26 / 28, description 16 / 24 on four lines, the third fact wraps to a second row, Start 290 × 56), pushing the later stops down. Tapping the chosen stop again closes its card.
Note: on the phone the "Start" flag overlaps the lower left of the ring of the stop above it.

Phone landscape 844 × 390: the same one-column layout as the phone portrait, 520 wide at x 162 (the column is at most 560 wide, centred). Top bar 48 high (back 96 × 40 at 14, 4; place pill 129 × 36 at 358, 6); panel 832 × 336 at 6, 48, corner radius 18. Header card 520 × 194 at 162, 64 (seven pips of 44). Stops 76 (next 84); centre line x 422, offsets −43, +43, −7; labels 132 wide with the name at 18 / 20. Card under the chosen stop 520 wide (name 28 / 30, description 17 / 25.5 on three lines, all three facts on one row). Only about 290 of the height shows at a time, so when the page opens it scrolls to put the next stop in the middle.

#### Learning path, nothing done

Pips white, then six #3A3D45; count "0 of 7 stages done". Stop 1 is next and chosen: face 354, 180, 96 × 96, "1", flag "Start" at 370, 131, label at 474, 196. Stops 2 to 7 are locked: faces at 467, 330 · 404, 472 · 358, 614 · 467, 756 · 404, 898 · 358, 1040; finish at 467, 1182. The trail is all grey. Card (440 × 298 at 822, 324): "Stage 1" / "Up next" · "Meet Meera" · the description on two lines · "Story with speaking practice" · "About 7 minutes" · "Start" (388 × 56 at 848, 538).

#### Learning path, a locked stage chosen

The learner taps a grey stop. Its ring turns #CFD4DC. The card (Stages 1 and 2 done, Stage 4 chosen; 440 × 337 at 822, 324):

- "Stage 4" then "Locked" (#6A7080)
- "Words Around the Word"
- the description on three lines
- facts on two rows: "5 sentences" · "Guessing from clues" on the first row, "About 8 minutes" on the second
- no button; instead a `Path/Locked line` 388 × 46 at 848, 587: star at 862, 599 and "Finish Stage 3 to open this stage."

With Stage 5, 6 or 7 chosen the line reads "Finish the stages before this one to open it." (Stage 5's card is 440 × 333; its description takes four lines.)
Note: when the facts wrap, the fact that starts the second row keeps its left divider and its 14 of space, so "About 8 minutes" starts 16 in from the card's text edge with a short rule at the edge.

#### Learning path, a finished stage chosen

The learner taps a green stop. Its ring turns #A9E2BF (the next stop's ring goes back to #CDEEDA). Card for Stage 1 (440 × 298 at 822, 324): "Stage 1" then "Done" (#1F8A4A) · "Meet Meera" · description · facts · actions at y 538: "Practise again" (293 × 56 at 848, 538) and the text link "Start over" (77 × 44 at 1159, 544).

"Practise again" opens the stage. "Start over" first removes the stage's "done" mark, then opens the stage; both go through the launch cover.

#### Learning path, the finish stop chosen

Card (440 × 152): "The end of this segment" · "Finish" · "Finish every stage to complete this segment." The stop's ring turns #CFD4DC. No button.

#### Learning path, everything done

Every stage stop is green with a tick, all pips are green, the count reads "7 of 7 stages done", the whole trail is green, and the finish stop is chosen when the page opens: gold face #FDE8B0 on lip #E2BD5C with ring #F6DC93, cup and the word "Finish" in #8A5A00. The card reads "The end of this segment" · "Finish" · "You have finished every stage in this segment." There is no "Start" flag anywhere. All stops are 88 (142 apart): the finish face is at 467, 1174 in the page (the view scrolls to show it).

#### Learning path, a stage just finished

When the learner comes back from a stage they have just finished, that stage's stop (now green) is the chosen one and its card shows "Done". After 0.6 s confetti bursts from that stop: 46 small pieces, 6 to 12 across, squares with 2 px corners and some circles, in #C6F1D5, #F3D3F6, #FDE8B0, #D3EEFA, #FBD0E3, #2FAE62 and #16181D; they fly out 70 to 220 in every direction, turn, then fall and fade. After 1.6 s the next stop becomes the chosen one and its card ("Up next", "Start") slides in. Nothing happens with reduced motion except the choice of the stop.

### All the words

- Top bar: "Segments" · "Learning path"
- Header card: "Segment 7" · "Your learning path" · "0 of 7 stages done" (the numbers change) · "Word library"
- Flag: "Start"
- Beside the stops: "Stage 1" … "Stage 7", the stage names and times from the list of stages, "Finish"
- Card labels: "Stage 1" … "Stage 7" · "Up next" · "Done" · "Locked" · "Not open yet" · "The end of this segment"
- Card names, descriptions and facts: as in the list of stages
- Card for the finish stop: "Finish" · "Finish every stage to complete this segment." · "You have finished every stage in this segment."
- Buttons: "Start" · "Practise again" · "Start over"
- Locked line: "Finish Stage 1 to open this stage." (the number is the next stage's) · "Finish the stages before this one to open it."
- Launch cover when a stage opens: "Stage 1" … "Stage 7" and the stage's name

### Motion

| What | When | How long | Easing |
|---|---|---|---|
| Launch cover from the home page: words drift up 28 and fade (title 0.04 s after the kicker) | 0.35 s after the page opens | 0.3 s | Ease in |
| The black cover slides up into the top bar | 0.42 s after the page opens | 0.6 s | Ease in-out |
| Header card drops in from 12 above and fades in | Page opens | 0.45 s | Ease out |
| Stops pop in from 60%, top to bottom, 0.06 s apart | 0.15 s after the page opens | 0.45 s each | Overshoot |
| Card slides in from 14 to the right and fades in (desktop); from 8 above (phones) | A stop is chosen | 0.28 s | Ease out |
| Page scrolls the chosen stop to the middle | A stop is chosen | Smooth scroll | |
| Stop dims to 96% | Hover | 0.1 s | Ease |
| Confetti from the finished stop: out for 0.65 s, then falls and fades for 0.9 s | 0.6 s after coming back from a finished stage | 1.55 s | Ease out, then ease in |
| Next stop is chosen | 1.6 s after coming back from a finished stage | | |
| Launch cover circle grows from the middle of the pressed button | Start / Practise again / Start over (after 0.08 s) | 0.55 s | Ease in |
| Kicker and title rise 26 and fade in (0.07 s apart) | 0.45 s after the press | 0.45 s | Ease out |
| The stage opens | About 0.97 s after the press | | |

With reduced motion nothing animates: stages open at once and no cover is shown.

### How the screens connect

| From | What the learner does | To |
|---|---|---|
| Learning path | "Segments" (back) or the "Learning path" pill | Home |
| Learning path | Taps a stop, or uses the arrow keys | The same page with that stop chosen and its card shown |
| Learning path (phones) | Taps the chosen stop again | The same page with no card open |
| Card of the next stage | "Start" | That stage, through the launch cover ("Stage N", name) |
| Card of a finished stage | "Practise again" | That stage, through the launch cover |
| Card of a finished stage | "Start over" | That stage, marked as not done, through the launch cover |
| Card of a locked stage, or of the finish stop | No button | — |
| Header card | "Word library" | Stage 4, word library view |
| A stage | Finishes it and comes back | Learning path with that stop just finished (confetti, then the next stop) |

### Pictures and sounds used

None. Every drawing on this page (star, cup, tick, book) is an icon described above.

### Launch cover on this page

The `Launch cover` is one black layer over the whole window, with a kicker and a title. Measured layer tree, desktop 1440 × 900:

- **Launch cover** (frame) · 0, 0 · 1440 × 900 · auto layout vertical, gap 14, centred both ways · fill #000000 · above everything, including the top bar
  - **Kicker** (text) · centred, y 383 · 19 high · Outfit 15, weight 600, #A3A7B1, centred
  - **Title** (text) · centred, y 416 · 82 high · Switzer 80 / 82, weight 800, letter spacing −3.6, #FFFFFF, centred
  - **Dots** (frame) · auto layout horizontal, gap 8 · 6 below the usual gap · empty (0 high): no cover on this page shows dots

Title size: 80 at desktop, 62 / 63 with letter spacing −2.8 at phone landscape (kicker at y 137, title at y 170), 42 / 42 with letter spacing −1.9 at phone portrait (kicker at y 374, title at y 407).

| Where | Trigger | Kicker | Title |
|---|---|---|---|
| Home → this page | Start with Segment 7 chosen | "Segment 7" | "Meet Meera" |
| This page → a stage | "Start", "Practise again" or "Start over" in the stage card | "Stage N" (the stage's number, "Stage 1" … "Stage 7") | the stage's name, as in the list of stages above |

How it moves: the black grows as a circle from the middle of the button that was pressed (on the home page, from the middle of the orbits) until it covers the screen; the kicker and title rise 26 into place and fade in. The page that is being opened is drawn with the cover already up; the words then drift up 28 and fade, and the black slides up until only the top bar's height is left, where it becomes the top bar. Timings are in the motion table above and in the shared motion table.

## 8. Stage 1 · Meet Meera

The learner watches a short picture story twice. Ananya leaves Room 2, asks a stranger the way to Room 12, asks her to speak slowly, says the directions back and gives her name. The first time (the guided round) the story stops three times and the learner says Ananya's line with two example sentences on screen. The second time (the independent round) it stops four times with no examples. The learner then listens back to the recordings, answers two questions and sees "Well done".

Page address: `segment-7/index.html`. Jump to a screen with `window.meetMeera.jump('<id>')`.

Top bar on this page: instance of `Shell/Top bar` with `Shell/Back button` ("Back", goes to the Segment 7 learning path), `Shell/Place pill` with a speech-bubble icon and "Meet Meera", and one `Shell/Status pill` at the right. There is no button at the right of the top bar. The status pill text follows the screen:

| Screen | Status pill |
|---|---|
| Title | "Story" |
| Guided round (story and stops) | "Watch and try" |
| "Now you are Ananya", independent round | "Your turn" |
| Listen to your run | "Listen back" |
| Question 1 | "Question 1 of 2" |
| Question 2 | "Question 2 of 2" |
| Well done | "Done" |
| Time is up | "Time is up" |

There is no narrator character on this stage. When the stage is opened from the home page an instance of `Launch cover` is shown first and lifts into the top bar.

Sizes of the shell on this page:

| | Desktop 1440 × 900 | Phone portrait 390 × 844 | Phone landscape 844 × 390 |
|---|---|---|---|
| Top bar | 0, 0 · 1440 × 72 | 0, 0 · 390 × 72 | 0, 0 · 844 × 52 |
| Back button | 28, 14 · 86 × 44, icon and "Back" | 12, 14 · 44 × 44, icon only | 14, 8 · 86 × 36 |
| Place pill | 649, 16 · 142 × 40 | 124, 16 · 142 × 40 | 351, 10 · 142 × 32 |
| Status pill | right edge at 1412, y 21, 30 high ("Story" is 62 wide) | not shown | right edge at 830, y 11, 30 high |
| Panel | 10, 72 · 1420 × 818, radius 28 | 10, 72 · 370 × 762, radius 28 | 6, 52 · 832 × 332, radius 18 |
| Stage frame | 20, 87 · 1400 × 788, radius 22 | 20, 82 · 350 × 742, radius 22 | 138, 58 · 569 × 320, radius 14 |
| Picture inside the frame | fills the frame | top of the frame: 20, 82 · 350 × 197 | fills the frame |

The stage frame clips its content. Its own fill is #1A1F27 at desktop and landscape (never seen, the picture covers it) and #F3F4F6 in portrait, where the picture sits at the top and the controls sit below it on the light fill.

### Colours and styles this stage adds

Some of these may also be in the shared list; they are given here because this stage uses them by value.

| Name | Value | Where it is used |
|---|---|---|
| Recording red | #C62F2F | Microphone button while recording |
| Recording red lip | #7D1B1B | Drop shadow under the red microphone button |
| Recording dot | #FF5A5A | Blinking dot in the microphone status pill |
| Ring green | #2FAE62 | Five-second progress ring |
| Ring amber | #E08A1E | Extra three-second progress ring |
| Ring track | #FFFFFF at 92% (desktop, landscape); #D3D7DF (portrait) | Ring behind the progress |
| Microphone off grey | #9AA0AB, lip #7C828D | Microphone button when there is no microphone |
| Status pill dark | #0E1620 at 86% (desktop, landscape); #1D1F25 solid (portrait) | Microphone status pill |
| Subtitle bar | #16181D at 90% | Subtitle bar fill |
| Speaker name mint | #C6F1D5 | Speaker's name in a subtitle |
| Tip purple | #8A4FB0 | "You can say" label, question-mark icon |
| Lilac | #F3D3F6 | Circle behind the question-mark icon |
| Amber text | #A3610C | "Not quite" option, hint feedback, time warning |
| Amber soft | #FDF2DF | Fill of the same |
| Amber lip | #F1CF9A | Drop shadow under the time warning |
| Green text | #136C3E | Correct option, good feedback, "You" in the review |
| Green soft | #DCF6E6 | Fill of the same |
| Answer pale green | #F2FBF5, lip #BFE5CC | The revealed answer option |
| Line grey | #E1E4EA | Option stroke and lip, marker stroke, divider in the hints card |
| Chip grey | #EEF0F4 | Circle behind an option letter |
| Disabled button | fill #E3E6EB, lip #CFD3DA, text #9AA0AB | Any disabled pill button |
| Scrim light | #16181D at 14% | Over the picture behind the title and "Well done" cards |
| Scrim | #16181D at 42% | Behind the other cards |
| Scrim paused | #16181D at 70% | Behind the "Paused" card |
| Focus ring | #3557C5, 3 thick, 2 outside the edge | Keyboard focus on any control inside the panel (white in the top bar) |

Text styles this stage adds (desktop / portrait / landscape sizes):

| Name | Font | Size / line height | Weight | Other |
|---|---|---|---|---|
| S7-1/Title | Switzer | 70 / 74 · 40 / 42 · 30 / 32 | 750 | letter spacing −2.5%, #16181D, centred |
| S7-1/Card title | Switzer | 42 / 48 · 24 / 28 · 22 / 25 | 750 | letter spacing −2.5%, #16181D, centred |
| S7-1/Lead | Outfit | 27 / 36 · 16 / 22 · 16 / 22 | 400 | #3D4250, centred |
| S7-1/Note | Outfit | 21 / 27 · 14 / 18 · 14 / 18 | 400 | #6A7080, centred |
| S7-1/Prompt | Switzer | 34 / 42 · 13 / 16 · 17 / 21 | 700 | letter spacing −1%, #FFFFFF, centred |
| S7-1/Subtitle | Outfit | 29 / 38 · 13 / 17 · 15 / 20 | 400 (name 700) | #FFFFFF, name #C6F1D5, centred |
| S7-1/Hint line | Outfit | 26 / 34 · 15 / 20 · 14 / 17 | 600 | #16181D, centred |
| S7-1/Hint label | Outfit | 19 / 24 · 11 / 14 · not shown | 700 | upper case, letter spacing 6%, #8A4FB0 |
| S7-1/Mic status | Outfit | 24 · 14 · 13 | 600 | #FFFFFF, numbers fixed width |
| S7-1/Button label | Outfit | 27 · 15 · 15 (big: 31 · 18 · 17) | 700 | letter spacing 0.5% |
| S7-1/Question | Switzer | 32 / 40 · 19 / 23 · 18 / 23 | 650 | letter spacing −1%, #16181D, left |
| S7-1/Option text | Outfit | 26 / 32 · 15 / 19 · 15 / 19 | 600 (letter 800) | #16181D |
| S7-1/Option tag | Outfit | 21 / 26 · 12 / 15 · 12 / 15 | 800 | colour of the option state |
| S7-1/Feedback | Outfit | 24 / 31 · 14 / 18 · 14 / 18 | 600 | colour of the feedback kind, left |
| S7-1/Marker label | Outfit | 21 / 25 · 13 / 16 · 13 / 16 | 700 | centred |
| S7-1/Marker small | Outfit | 17 / 21 · 11 / 13 · 11 / 13 | 500 | #6A7080 |
| S7-1/Review line | Outfit | 22 / 30 · 14 / 19 · 14 / 19 | 400 (name 700) | #16181D, name #136C3E |

The font files are Outfit (variable) and Switzer (variable).

### Components this stage adds

Pill buttons here are instances of `Button/Primary` and `Button/Ghost`. Their measured size on this stage: desktop 59 high, at least 126 wide, side padding 37, label 27; big size at least 224 wide, side padding 43, label 31. Portrait and landscape: 44 high, at least 88 wide, side padding 21, label 15; big size 140 × 44, label 18 (portrait) or 17 (landscape). Hover and pressed: the whole button at 92% brightness, no movement. Disabled: fill #E3E6EB, lip #CFD3DA, label #9AA0AB.

#### `S7-1/Text button`
The second, quieter choice on the title card. No fill, no shadow, radius 99, same height and padding as a regular pill button. Label Outfit 27 (portrait and landscape 15), weight 600, #3D4250, underlined (underline 20% of the text size below the baseline).

| State | What changes |
|---|---|
| Default | As above |
| Hover, pressed | 92% brightness |
| Disabled | Becomes a pill: fill #E3E6EB, label #9AA0AB, still underlined, no lip |

#### `S7-1/Sound button`
Instance of `Button/Round icon` in the top right corner of the picture. Desktop 51 × 51, fill #FFFFFF at 94%, drop shadow x 0, y 3, blur 0, spread 0, #D5D9E0; icon 28 × 28, #1D2433. Portrait and landscape 44 × 44, icon 23.

| State | Icon |
|---|---|
| Sound on | A loudspeaker with two sound waves |
| Sound off | The same loudspeaker with a small cross in place of the waves |
| Hover, pressed | 92% brightness |

#### `S7-1/Prompt pill`
Tells the learner what to say at a stop. Hugs its text, centred on the picture, never wider than 76% of the frame (78% in portrait). Fill #1D1F25, radius 99, no stroke, drop shadow x 0, y 3, blur 0, spread 0, #000000. Text style S7-1/Prompt.

| Size | Padding (top/bottom, sides) | Distance from the top of the picture |
|---|---|---|
| Desktop | 14, 44 | 28 |
| Portrait | 3, 13 | 4 |
| Landscape | 7, 22 | 11 |

#### `S7-1/Empty bubble`
An empty speech bubble beside Ananya's head, to show it is the learner's turn to speak. White fill, stroke #1D1F25 inside, drop shadow x 0, y 6, blur 18, spread −10, #000000 at 50%. A tail hangs from the bottom edge near the right corner: a white square turned 45° and slanted, with the same stroke on its two lower sides, pointing down towards Ananya's face.

| Size | Bubble | Stroke | Corner radius | Tail |
|---|---|---|---|---|
| Desktop | 238 × 119 | 3 | 36 | square 31 × 31, its box starts 179 from the bubble's left and 100 from its top, so it shows 17 below the bubble; 22 in from the right edge |
| Portrait | 59 × 29 | 2 | 12 | 10 × 10, 7 in from the right edge |
| Landscape | 97 × 48 | 2 | 15 | 13 × 13, 9 in from the right edge |

#### `S7-1/Microphone`
A round microphone button inside a progress ring.

Anatomy at desktop (118 × 118):
- **Ring track**: circle centred in the frame, diameter 109, stroke 8 centred on the line, no fill, #FFFFFF at 92% (#D3D7DF in portrait).
- **Ring, first five seconds**: arc on the same circle, stroke 8, round ends, #2FAE62. It starts at 12 o'clock and grows clockwise to a full circle in 5 seconds.
- **Ring, extra three seconds**: arc on the same circle, drawn over the green one, stroke 8, round ends, #E08A1E. It starts at 12 o'clock when the green ring is full and grows clockwise to a full circle in 3 seconds.
- **Button**: circle 92 × 92 centred (13 in from each side), drop shadow x 0, y 3, blur 0, spread 0.
- **Icon**: 49 × 49, #FFFFFF, a microphone (filled capsule, a cradle arc under it, a short stand and base line).

Sizes: desktop 118 (button 92, icon 49); portrait 72 (button 56, icon 30); landscape 60 (button 47, icon 30).

| State | Button fill | Button lip | Icon | Rings | Can be tapped |
|---|---|---|---|---|---|
| Ready (microphone offered) | #1D1F25 | #000000 | microphone | track only | yes; hover 92% brightness |
| Opening | #1D1F25 | #000000 | microphone | track only | no |
| Recording, 0–5 s | #C62F2F | #7D1B1B | microphone | green arc growing | no |
| Still recording, 5–8 s | #C62F2F | #7D1B1B | microphone | green full, amber arc growing | no |
| Saving | #C62F2F | #7D1B1B | microphone | as they were | no |
| No microphone | #9AA0AB | #7C828D | microphone with its body at 50% opacity and a diagonal line through it | track only | no |

#### `S7-1/Microphone status`
A small dark pill under the microphone row. Hugs its text. Fill #0E1620 at 86% (portrait: #1D1F25 solid), radius 99, horizontal auto layout, text style S7-1/Mic status.

| Size | Height | Padding (top/bottom, sides) | Gap | Dot |
|---|---|---|---|---|
| Desktop | 44 | 7, 24 | 12 | 17 × 17 |
| Portrait | 26 | 4, 14 | 7 | 10 × 10 |
| Landscape | 20 | 2, 12 | 7 | 9 × 9 |

| Variant | Dot | Text |
|---|---|---|
| Ready | none | "Tap the microphone to record, or say it aloud." |
| Opening | none | "Opening the microphone…" |
| Recording | red dot #FF5A5A, blinking | "Recording · 5", then "Recording · 4" … "Recording · 1" |
| Still recording | red dot, blinking | "Still recording · 3 more seconds", "Still recording · 2 more seconds", "Still recording · 1 more second" |
| Saving | red dot, blinking | "Saving…" |
| No microphone | none | "You can still say it aloud." |

#### `S7-1/Hints card`
Two example sentences, shown only in the guided round. White fill, no stroke, drop shadows x 0, y 1, blur 2, #101828 at 6% and x 0, y 12, blur 24, spread −14, #101828 at 40%. Vertical, text centred.

- **Label** "YOU CAN SAY" (written "You can say", shown in upper case), style S7-1/Hint label. Not shown in landscape.
- **Line 1**, style S7-1/Hint line.
- **Divider**: 1 thick dashed line, #E1E4EA, full inner width, with 4 of space above and below it.
- **Line 2**, style S7-1/Hint line.

| Size | Width × height | Radius | Padding (top/bottom, sides) |
|---|---|---|---|
| Desktop | 1036 × 123 | 22 | 11, 28 |
| Portrait | 322 × 71 | 13 | 6, 16 |
| Landscape | 421 × 45 | 9 | 3, 12 |

#### `S7-1/Subtitle bar`
The words of the line being spoken. Hugs its text up to 82% of the frame width (96% in portrait), then wraps. Fill #16181D at 90%. One text layer, style S7-1/Subtitle: the speaker's name in weight 700, #C6F1D5, followed by a colon, a space, then the line in #FFFFFF.

| Size | Radius | Padding (top/bottom, sides) | Bottom edge above the bottom of the picture |
|---|---|---|---|
| Desktop | 17 | 15, 32 | 34 |
| Portrait | 5 | 7, 14 | 6 |
| Landscape | 7 | 8, 17 | 14 |

#### `S7-1/Time warning`
A small amber pill in the top left corner of the picture. Fill #FDF2DF, radius 99, drop shadow x 0, y 3, blur 0, spread 0, #F1CF9A, text Outfit weight 700, #A3610C. Desktop: 144 × 39 at 20 from the frame's top and left, padding 7 and 18, text 20. Portrait and landscape: 95 × 25, 6 (portrait) or 8 (landscape) from the top and left, padding 5 and 12, text 13. Text: "1 minute left".

#### `S7-1/Marker`
One of four tiles on "Listen to your run", one for each thing the learner said. Vertical auto layout, centred, gap 4 (3 on phones). Fill #FFFFFF, stroke 2 inside, #E1E4EA. Icon, then label (S7-1/Marker label), then small text (S7-1/Marker small).

| Size | Tile | Radius | Padding (top/bottom, sides) | Icon |
|---|---|---|---|---|
| Desktop | 174 × 110 | 17 | 13, 6 | 26 × 26 |
| Portrait | 134 × 69 | 10 | 8, 4 | 16 × 16 |
| Landscape | 71 × 98 (the label wraps to two lines) | 7 | 8, 4 | 16 × 16 |

| State | Stroke | Fill | Icon | Label colour | Small text | Effect |
|---|---|---|---|---|---|---|
| Recorded | solid #E1E4EA | #FFFFFF | microphone, #16181D | #16181D | "recorded" | none |
| Not recorded | dashed #E1E4EA | #FFFFFF | short horizontal dash, #6A7080 | #6A7080 | "not recorded" | none |
| Playing now | solid #136C3E | #DCF6E6 | microphone, #16181D | #16181D | "recorded" | drop shadow x 0, y 3, blur 0, spread 0, #136C3E |

#### `S7-1/Question head`
The top row of a question card. Horizontal, centred vertically, gap 11 (8 on phones). A lilac circle (#F3D3F6; desktop 40 × 40, phones 29 × 29) holding a question-mark icon (#8A4FB0; desktop 23, phones 16); the label "Check" (Outfit, weight 650, #16181D; desktop 18, phones 13); and at the far right the count "1 of 2" or "2 of 2" (Outfit, weight 600, #6A7080, same size).

#### `S7-1/Option`
An answer choice. Full width of the card, horizontal auto layout, centred vertically. Fill #FFFFFF, stroke 2 inside #E1E4EA, drop shadow x 0, y 3, blur 0, spread 0, #E1E4EA. Parts: a letter chip (circle, fill #EEF0F4, letter "A", "B" or "C" in weight 800), the answer text (fills the space), and in some states a tag at the right.

| Size | Height | Radius | Gap | Padding (top/bottom, sides) | Letter chip |
|---|---|---|---|---|---|
| Desktop | 69 | 16 | 18 | 9, 23 | 47 × 47 |
| Portrait, landscape | 44 | 12 | 11 | 5, 14 | 27 × 27 |

| State | Fill | Stroke | Lip | Text and letter | Letter chip | Tag |
|---|---|---|---|---|---|---|
| Default | #FFFFFF | solid #E1E4EA | #E1E4EA | #16181D | #EEF0F4 | none |
| Hover, pressed | 92% brightness | | | | | |
| Focus | focus ring | | | | | |
| Not quite (a wrong choice, locked) | #FDF2DF | solid #A3610C | #A3610C | #A3610C | #FFFFFF | "Not quite" |
| Correct (locked) | #DCF6E6 | solid #136C3E | #136C3E | #136C3E | #FFFFFF | tick icon and "Correct" |
| Answer (revealed after two wrong, locked) | #F2FBF5 | dashed #136C3E | #BFE5CC | #136C3E | #FFFFFF | tick icon and "Answer" |
| Locked, not chosen (after the question is settled) | #FFFFFF | solid #E1E4EA | #E1E4EA | text #6A7080, letter #16181D | #EEF0F4 | none |

The tag is S7-1/Option tag; its tick icon is the size of the tag text line (desktop 26, phones 15) with a gap of 6 (4 on phones).

#### `S7-1/Feedback`
A tinted row under the options. Horizontal, centred vertically, an icon then the text (S7-1/Feedback), which wraps. Desktop: radius 16, padding 12 and 21, gap 14, icon 30 × 30. Phones: radius 12, padding 7 and 13, gap 8, icon 18 × 18.

| Variant | Fill | Text and icon colour | Icon |
|---|---|---|---|
| Good | #DCF6E6 | #136C3E | tick |
| Try again | #FDF2DF | #A3610C | a circular arrow (almost a full circle with an arrowhead at the top right) |
| Answer shown | #FDF2DF | #A3610C | tick |

### Screens

In the real page the main control of each screen takes keyboard focus as the screen opens, so it shows the focus ring (3 thick, #3557C5, 2 outside the edge) without a key being pressed. Draw the screens without it and keep it as the focus state.

#### Title (jump id `intro`)
The first screen. The learner reads what the stage is about and taps "Start" (the browser then asks for the microphone) or "Start without microphone".

Desktop 1440 × 900:
- **Top bar** (instance of `Shell/Top bar`) · 0, 0 · 1440 × 72 · Back button, place pill "Meet Meera", status pill "Story"
- **Panel** (instance of `Shell/Panel`) · 10, 72 · 1420 × 818
  - **Stage frame** (instance of `Shell/Stage frame`) · 20, 87 · 1400 × 788 · radius 22 · clips content
    - **Picture** (image) · 20, 87 · 1400 × 788 · fill mode "fill" · the picture of Ananya stepping out of Room 2
    - **Sound button** (instance of `S7-1/Sound button`, sound on) · 1349, 107 · 51 × 51
    - **Scrim** (instance of `Sheet`) · 20, 87 · 1400 × 788 · fill #16181D at 14% · padding 28 · centres the card
      - **Title card** (instance of `Card`) · 398, 259 · 644 × 445 · vertical auto layout, gap 15, padding 34 top and bottom, 42 sides · fill #FFFFFF · radius 28 · drop shadows x 0, y 1, blur 2, #101828 at 6% and x 0, y 18, blur 36, spread −18, #101828 at 45%
        - **Title** (text) · 440, 292 · 560 × 74 · S7-1/Title · "Meet Meera"
        - **Lead** (text) · 440, 381 · 560 × 72 · S7-1/Lead · "Ananya needs to find Room 12. Help her ask the way."
        - **Privacy note** (frame) · 440, 468 · 560 × 55 · horizontal, gap 11, centred
          - **Icon** (icon) · 440, 482 · 26 × 26 · microphone, #6A7080
          - **Text** (text) · 477, 468 · 523 × 55 · S7-1/Note · "Your voice is recorded on this device only. Nobody else can hear it."
        - **Actions** (frame) · 440, 544 · 560 × 126 · vertical, gap 8, centred
          - **Start** (instance of `Button/Primary`, big) · 608, 544 · 224 × 59 · "Start"
          - **Start without microphone** (instance of `S7-1/Text button`) · 527, 611 · 386 × 59 · "Start without microphone"

States on this screen:
- **Waiting for the browser's permission question** (after "Start" is tapped): a line appears between the privacy note and the buttons, "Please allow the microphone if your browser asks." (Outfit 21 / 27, weight 600, #3557C5, centred, 560 × 27), both buttons are disabled, and the card grows to 644 × 488 at 398, 237.
- **This browser cannot record**: the privacy note becomes the microphone-off icon and "This browser cannot record here. You can still say it aloud." There is no "Start without microphone" button. Card 644 × 378 at 398, 292; "Start" at 608, 577.

Phone portrait 390 × 844: the picture is 350 × 197 at the top of the frame (20, 82) and the scrim covers the whole frame (350 × 742). Sound button 44 × 44 at 320, 88. Card 322 × 283 at 34, 311, radius 18, padding 19 and 24, gap 9. Title 40 / 42, lead 16 / 22 (two lines), note 14 / 18 with an 18 icon, "Start" 140 × 44 at 125, 482, text button 222 × 44 at 84, 531.

Phone landscape 844 × 390: picture fills the frame (138, 58 · 569 × 320). Sound button 44 × 44 at 654, 66. Card 300 × 251 at 272, 93, radius 18, padding 14 and 17, gap 6. Title 30 / 32, lead 16 / 22, note 14 / 18, "Start" 140 × 44 at 352, 238, text button 217 × 44 at 313, 286.

#### Guided: story starts (jump id `g-start`) and Independent: story starts (jump id `i-start`)
The story plays by itself. The learner only watches; the one control is the sound button. The two screens look the same; they differ in which lines get a subtitle (see "The story, scene by scene" below).

Desktop 1440 × 900:
- **Stage frame** · 20, 87 · 1400 × 788
  - **Picture** (image) · fills the frame and moves slowly (see Motion) · Ananya stepping out of Room 2, then one step further
  - **Sound button** (instance of `S7-1/Sound button`) · 1349, 107 · 51 × 51
  - **Subtitle bar** (instance of `S7-1/Subtitle bar`) · only while a line is spoken · centred, bottom edge at y 842
    - one line of text, for example "Ananya: Excuse me, how do I get to Room 12?": 388, 774 · 665 × 68
    - the longest line, "Student: Room twelve's just past Reception next to Accounts but the queue's long so go now.", wraps to two lines: 146, 735 · 1148 × 106
  - **Time warning** (instance of `S7-1/Time warning`) · 40, 107 · 144 × 39 · only in the last minute of the seven-minute limit

Phone portrait: picture 350 × 197 at 20, 82; the rest of the frame below it is empty (#F3F4F6). Subtitle bar inside the picture, 6 above its bottom edge; the longest line is 336 × 47 at 27, 226 (text 13 / 17, two lines). Time warning 95 × 25 at 26, 88.

Phone landscape: as desktop, scaled to the 569 × 320 frame, with the minimum sizes: subtitle text 15 / 20, the longest line 466 × 54 at 189, 310; time warning 95 × 25 at 146, 66; sound button 44 × 44 at 654, 66.

#### Guided stops (jump ids `g-stop1`, `g-stop2`, `g-stop3`)
The story freezes and it is the learner's turn. A prompt says what to do, an empty bubble points at Ananya, and the learner records the line (or says it aloud) with two example sentences to help.

Desktop 1440 × 900, as it opens through the jump (microphone offered, not yet recording):
- **Stage frame** · 20, 87 · 1400 × 788
  - **Picture** (image) · −154, 86 · 1576 × 886 (about 113% of the frame, leaning towards Ananya on the right; clipped by the frame) · frozen
  - **Sound button** · 1349, 107 · 51 × 51
  - **Prompt** (instance of `S7-1/Prompt pill`) · centred on x 720, y 115, 70 high · "Ask her the way." is 340 wide (550, 115)
  - **Bubble** (instance of `S7-1/Empty bubble`) · 700, 252 · 238 × 119
  - **Dock** (frame) · 202, 540 · 1036 × 310 · vertical auto layout, gap 13, centred · bottom edge 25 above the frame's bottom
    - **Microphone row** (frame) · 552, 540 · 337 × 118 · horizontal, gap 34, centred
      - **Microphone** (instance of `S7-1/Microphone`, ready) · 552, 540 · 118 × 118
      - **Continue** (instance of `Button/Primary`) · 703, 569 · 186 × 59 · "Continue"
    - **Status** (instance of `S7-1/Microphone status`, ready) · 454, 670 · 532 × 44 · "Tap the microphone to record, or say it aloud."
    - **Hints** (instance of `S7-1/Hints card`) · 202, 727 · 1036 × 123
      - **Label** · 230, 738 · 980 × 24 · "YOU CAN SAY"
      - **Line 1** · 230, 762 · 980 × 34
      - **Line 2** · 230, 800 · 980 × 39 (dashed divider on its top edge)

| Screen | Jump id | Picture | Prompt | Hint line 1 | Hint line 2 |
|---|---|---|---|---|---|
| Stop 1, ask the way | `g-stop1` | Ananya raises her hand to the other student | "Ask her the way." (340 wide) | "Excuse me, where is Room 12?" | "Excuse me, how do I get to Room 12?" |
| Stop 2, too fast | `g-stop2` | The two students face each other, Ananya holding her folder | "Too fast! Ask her." (348 wide) | "Sorry, could you speak slowly, please?" | "Could you say that again, more slowly, please?" |
| Stop 3, say it back | `g-stop3` | Same picture as stop 2 | "Say it back." (262 wide) | "Just past Reception, next to Accounts. Thank you!" | "So, Room 12 is past Reception, next to Accounts. Is that right?" |

Microphone states at a stop (the same at every stop, guided and independent):

| State | When | Microphone row | Status pill |
|---|---|---|---|
| Ready | The learner chose "Start without microphone", or arrived by a jump | Microphone (ready) and "Continue" | "Tap the microphone to record, or say it aloud." (532 × 44 at 454, 670) |
| Opening (asking permission) | Just after the microphone is tapped, while the browser opens it | Microphone (opening) and "Continue", disabled | "Opening the microphone…" (332 × 44 at 554, 670) |
| Recording | The learner allowed the microphone at "Start" (recording then begins by itself at every stop), or tapped the microphone | Row becomes 452 × 118 at 494, 540: "Skip" (instance of `Button/Ghost`, 127 × 59 at 494, 569), microphone (recording, 655, 540), "Done" (instance of `Button/Primary`, 140 × 59 at 806, 569) | Red dot and "Recording · 5" counting down to "Recording · 1" (212 × 44 at 614, 670) |
| Still recording | From 5 to 8 seconds | Same row; green ring full, amber ring growing | Red dot and "Still recording · 3 more seconds" … "Still recording · 1 more second" (405 × 44 at 518, 670) |
| Saving | A moment after "Done", "Skip" or the 8-second end | Microphone stays red; "Continue", disabled; no "Skip" | Red dot and "Saving…" |
| No microphone | The browser cannot record, or the learner refused the microphone | Microphone (no microphone) and "Continue" | "You can still say it aloud." (305 × 44 at 567, 670) |

"Done" keeps the recording and the story goes on. "Skip" throws the recording away and the story goes on. "Continue" goes on without a recording. At 8 seconds the recording ends by itself and is kept.

Phone portrait 390 × 844: the picture, prompt and bubble are in the top 350 × 197; the dock is the rest of the frame (20, 279 · 350 × 545, padding 18 and 14, gap 14, content centred vertically, no entry animation). Prompt 124 × 23 at 133, 86 (text 13 / 16). Bubble 59 × 29 at 190, 124. Ready: microphone 72 × 72 at 96, 453; "Continue" 107 × 44 at 187, 467; status 313 × 26 at 39, 539; hints 322 × 71 at 34, 579 (label 11 / 14, lines 15 / 20). Recording: "Skip" 88 × 44 at 52, 467; microphone at 159, 453; "Done" 88 × 44 at 250, 467; status 125 × 26 at 133, 539.

Phone landscape 844 × 390: everything is over the picture, as desktop. Prompt 172 × 36 at 336, 69 (text 17 / 21). Bubble 97 × 48 at 414, 125. Dock 421 × 133 at 212, 239, gap 4, bottom edge 6 above the frame's bottom. Ready: microphone 60 × 60 at 333, 239; "Continue" 105 × 44 at 406, 247; status 288 × 20 at 278, 303 (text 13); hints 421 × 45 at 212, 327 with no label, two lines of 14 / 17. Recording: "Skip" 88 × 44 at 290, 247; microphone at 392, 239; "Done" 88 × 44 at 466, 247; status 113 × 20 at 365, 303.

Note: the bubble sits at the same place at every stop (its lower right corner at 66% of the frame's width and 36% of its height), because the page keeps it from going higher. It does not touch Ananya's face.

Note: the measurements of the picture at a stop were taken through the jump. In a real run the picture is frozen part-way through its lean towards Ananya and can differ by a few pixels (about −160, 83 · 1587 × 893 at stop 1).

#### Independent stops (jump ids `i-stop1`, `i-stop2`, `i-stop3`, `i-stop4`)
The same as a guided stop, without the hints card, so the dock is shorter and lower.

Desktop 1440 × 900: picture, sound button, prompt and bubble as in the guided stop.
- **Dock** (frame) · 202, 675 · 1036 × 174 · vertical, gap 13, centred
  - **Microphone row** · 552, 675 · 337 × 118 (ready) · microphone at 552, 675; "Continue" at 703, 704
  - **Status** · 454, 805 · 532 × 44

The microphone states are the same as in the table above, 135 lower.

| Screen | Jump id | Picture | Prompt |
|---|---|---|---|
| Stop 1 | `i-stop1` | Ananya raises her hand | "Ask the way." (281 wide) |
| Stop 2 | `i-stop2` | The two students face each other | "Ask her to slow down." (425 wide) |
| Stop 3 | `i-stop3` | Same as stop 2 | "Say it back." (262 wide) |
| Stop 4, your name | `i-stop4` | Ananya raises her hand | "Tell her your name." (378 wide) |

Phone portrait: prompt "Ask the way." 101 × 23 at 144, 86. Microphone 72 × 72 at 96, 495; "Continue" at 187, 509; status at 39, 581.
Phone landscape: prompt 142 × 36 at 351, 69. Dock 421 × 84 at 212, 288: microphone at 333, 288; "Continue" at 406, 296; status at 278, 352.

#### Now you are Ananya (jump id `g-end`)
Shown when the guided round ends. The learner taps "Start" to play the story again as Ananya.

Desktop 1440 × 900:
- **Stage frame** · 20, 87 · 1400 × 788
  - **Picture** (image) · −15, 68 · 1470 × 827 (105%, centred) · the two students arriving at the door of Room 12
  - **Sound button** · 1349, 107 · 51 × 51
  - **Scrim** (instance of `Sheet`) · fills the frame · #16181D at 42%
    - **Card** (instance of `Card`) · 398, 340 · 644 × 282 · vertical, gap 15, padding 34 and 42
      - **Title** (text) · 440, 373 · 560 × 48 · S7-1/Card title · "Now you are Ananya"
      - **Lead** (text) · 440, 437 · 560 × 72 · S7-1/Lead · "Watch again. This time there are no hints. You say her lines."
      - **Start** (instance of `Button/Primary`, big) · 608, 530 · 224 × 59 · "Start"

Phone portrait: card 322 × 174 at 34, 366; title 24 / 28; lead 16 / 22; "Start" 140 × 44 at 125, 477.
Phone landscape: card 300 × 155 at 272, 141; title 22 / 25; lead 16 / 22; "Start" 140 × 44 at 352, 238.

#### Listen to your run (jump id `review`)
Shown when the independent round ends. The learner can play back what they recorded, with the other student's replies in between, or go straight on. Listening is optional.

Desktop 1440 × 900 (picture and sound button as on "Now you are Ananya"; scrim #16181D at 42%):
- **Card** (instance of `Card`, wide) · 314, 257 · 812 × 447 · vertical, gap 15, padding 34 and 42
  - **Title** (text) · 356, 291 · 728 × 48 · S7-1/Card title · "Listen to your run"
  - **Lead** (text) · 356, 355 · 728 × 36 · S7-1/Lead · "Did you ask, ask again, say it back and give your name?"
  - **Markers** (frame) · 356, 406 · 728 × 110 · four equal columns, gap 11
    - **Marker 1** (instance of `S7-1/Marker`) · 356, 406 · 174 × 110 · "Ask the way"
    - **Marker 2** · 541, 406 · 174 × 110 · "Ask again"
    - **Marker 3** · 726, 406 · 174 × 110 · "Say it back"
    - **Marker 4** · 910, 406 · 174 × 110 · "Give your name"
  - **Line being played** (text) · 356, 531 · 728 × 60 · S7-1/Review line · empty until "Play" is tapped
  - **Actions** (frame) · 356, 612 · 728 × 59 · horizontal, gap 20, centred
    - **Play** (instance of `Button/Ghost`) · 530, 612 · 174 × 59 · play triangle icon 33 × 33 and "Play"
    - **Continue** (instance of `Button/Primary`) · 724, 612 · 186 × 59 · "Continue"

States on this screen:
- Each marker is "Recorded" or "Not recorded" (through the jump all four are "not recorded"; after a real round with the microphone all four are "recorded").
- **Playing**: "Play" becomes "Stop" with a filled rounded square icon (177 × 59 at 529, 612). The learner's clips and the other student's lines play in order, one at a time. While one of the learner's clips plays, its marker is in the "Playing now" state and the line reads "You: Ask the way" (or "Ask again", "Say it back", "Give your name"). While a reply plays, no marker is lit and the line shows the reply, for example "Student: Room 12 is just past Reception. It's next to Accounts." and last "Meera: Come, let's go together." A stop with no recording is passed over. When the list ends the button is "Play" again and the line is empty.

Phone portrait: card 322 × 375 at 34, 265. Markers in two columns and two rows, each 134 × 69, gap 6 (58, 373 · 198, 373 · 58, 449 · 198, 449). Line being played 274 × 38 at 58, 527. "Play" 100 × 44 at 86, 577; "Continue" 107 × 44 at 197, 577.
Phone landscape: card 330 × 297 at 257, 69. Markers in four columns, each 71 × 98, gap 5, first at 274, 164. Line being played 296 × 38 at 274, 268. "Play" 98 × 44 at 317, 314; "Continue" 105 × 44 at 423, 314.

#### Question 1 (jump id `check1`) and Question 2 (jump id `check2`)
One question with three choices. The learner taps a choice. "Continue" opens when the question is settled.

Desktop 1440 × 900 (scrim #16181D at 42%):
- **Card** (instance of `Card`, wide) · 314, 201 · 812 × 561 · vertical, gap 15, padding 34 and 42
  - **Head** (instance of `S7-1/Question head`) · 356, 234 · 728 × 40 · lilac circle 40 × 40 at 356, 234 · "Check" at 407, 243 · "1 of 2" right-aligned to x 1084
  - **Question** (text) · 356, 290 · 728 × 40 · S7-1/Question
  - **Options** (frame) · 356, 345 · 728 × 226 · vertical, gap 10
    - **Option A** (instance of `S7-1/Option`) · 356, 345 · 728 × 69 · letter chip 47 × 47 at 381, 356 · text from x 446
    - **Option B** · 356, 424 · 728 × 69
    - **Option C** · 356, 502 · 728 × 69
  - **Feedback place** (frame) · 356, 586 · 728 × 62 · empty at first, at least 62 high
  - **Continue** (instance of `Button/Primary`, disabled) · 627, 669 · 186 × 59 · "Continue"

| | Question 1 (`check1`) | Question 2 (`check2`) |
|---|---|---|
| Count | "1 of 2" | "2 of 2" |
| Question | "What did Ananya do when Meera spoke too fast?" | "Why is Meera going to Room 12?" |
| A | "She guessed." | "She works there." |
| B (right) | "She asked her to speak slowly." | "She is new too." |
| C | "She walked away." | "She is lost." |

Answer states:

| State | Options | Feedback | Continue |
|---|---|---|---|
| Open | all Default | empty | disabled |
| Right | the right one is "Correct"; the others are "Locked, not chosen" | `S7-1/Feedback`, Good, 728 × 55 at 356, 590 | enabled |
| Not quite (first wrong choice) | the chosen one is "Not quite"; the other two stay Default and can be tapped | `S7-1/Feedback`, Try again, with that choice's own hint followed by " Try again."; two lines, 728 × 86, and the card grows to 812 × 585 at 314, 189 | disabled |
| Answer shown (second wrong choice) | both wrong ones are "Not quite"; the right one is "Answer" | `S7-1/Feedback`, Answer shown: "The answer is B: " then the answer text, a space, then the reason | enabled |

Feedback words are in "All the words". The tag of a chosen option is right-aligned to x 1059 ("Not quite" 89 × 26, "Correct" 106 × 26, "Answer" 107 × 26).

Note: in a real run the picture behind both questions is the Room 12 picture (as on "Listen to your run"). Opened through the jump, the opening picture shows instead.

Phone portrait: card 322 × 379 at 34, 263 (hint: 322 × 408 at 34, 249; answer shown: 322 × 434 at 34, 236). Head 29 high; question 19 / 23 on two lines; options 274 × 44, gap 6; feedback place at least 40 high; "Continue" 107 × 44 centred.
Phone landscape: card 330 × 297 at 257, 69, which is the full height the frame allows. Question 18 / 23 on two lines; options 296 × 44, gap 4.

Note: on a phone held sideways the question card is taller than the frame. The card stays 297 high and scrolls inside: the feedback row is cut off at the card's bottom edge and "Continue" is out of sight until the learner scrolls the card.

#### Well done (jump id `done`)
The end of the stage. "Continue" goes back to the Segment 7 learning path (or to the next activity when the host page names one). "Replay" starts the stage again from the title.

Desktop 1440 × 900:
- **Picture** (image) · −15, 68 · 1470 × 827 · the two students at the door of Room 12
- **Sound button** · 1349, 107 · 51 × 51
- **Scrim** (instance of `Sheet`) · #16181D at 14%
  - **Card** (instance of `Card`) · 398, 340 · 644 × 282 · vertical, gap 15, padding 34 and 42
    - **Title** (text) · 440, 373 · 560 × 48 · S7-1/Card title · "Well done"
    - **Lead** (text) · 440, 437 · 560 × 72 · S7-1/Lead · "You asked, asked again, said it back and gave your name."
    - **Actions** (frame) · 440, 530 · 560 × 59 · horizontal, gap 20, centred
      - **Replay** (instance of `Button/Ghost`) · 515, 530 · 204 × 59 · circular-arrow icon 33 × 33 and "Replay"
      - **Continue** (instance of `Button/Primary`) · 739, 530 · 186 × 59 · "Continue"

Variant without a next activity: a note "That is the end of this part." (S7-1/Note, 560 × 27 at 440, 503) sits between the lead and the buttons, there is no "Continue", and "Replay" is alone and centred (204 × 59 at 618, 551). Card 644 × 325 at 398, 318.

Note: the page as it is built never shows the variant without a next activity. "Continue" always has somewhere to go (the learning path), so the note is never reached. It was measured by putting the same layers into the live card.

Phone portrait: card 322 × 174 at 34, 366; "Replay" 118 × 44 at 77, 477; "Continue" 107 × 44 at 206, 477.
Phone landscape: card 300 × 155 at 272, 141; "Replay" 115 × 44 at 308, 238; "Continue" 105 × 44 at 431, 238.

#### 1 minute left
Not a screen: instance of `S7-1/Time warning` that appears over the picture when one minute of the seven-minute limit is left, and stays until the stage ends or restarts. Desktop 40, 107 · 144 × 39. Portrait 26, 88 · 95 × 25. Landscape 146, 66 · 95 × 25.

#### Time is up
Shown when seven minutes have passed since "Start" (the clock does not run on the title, on "Well done" or while paused). Recordings are deleted. No jump id.

Desktop 1440 × 900 (the picture is whatever was showing; scrim #16181D at 42%):
- **Card** (instance of `Card`) · 398, 358 · 644 × 247
  - **Title** (text) · 440, 391 · 560 × 48 · S7-1/Card title · "Time is up"
  - **Lead** (text) · 440, 455 · 560 × 36 · S7-1/Lead · "Let's start again from the beginning."
  - **Start again** (instance of `Button/Primary`, big) · 596, 512 · 248 × 59 · "Start again"

Not measured: this card at the two phone sizes. It uses the same card as "Now you are Ananya" with a one-line lead.

#### Paused
Shown over any screen except the title, "Well done" and "Time is up" when the learner comes back after the page was hidden (another tab, a locked phone). The story, the sound and the clock wait. A recording in progress was ended and kept. No jump id.

Desktop 1440 × 900:
- **Scrim** (frame) · 20, 87 · 1400 × 788 · #16181D at 70% · above everything else in the frame
  - **Card** (instance of `Card`) · 398, 383 · 644 × 195
    - **Title** (text) · 440, 417 · 560 × 48 · S7-1/Card title · "Paused"
    - **Continue** (instance of `Button/Primary`, big) · 608, 486 · 224 × 59 · "Continue"

Phone portrait: card 322 × 122 at 34, 392; "Continue" 140 × 44 at 125, 451.
Not measured: this card at phone landscape. It is the same card at the landscape card width (300).

#### The story, scene by scene
Both rounds play the same thirteen scenes. A line without a voice file is held on screen for a time worked out from its length; no voice files are supplied, so every line is a timed subtitle.

| Scene | Picture | What happens | Subtitle (guided round) | Independent round |
|---|---|---|---|---|
| 1 | Ananya steps out of Room 2; after 1.7 s, one step further | 4 s, nobody speaks | none | same |
| 2 | The two students meet; after 2.4 s, Ananya raises her hand | 4 s, nobody speaks | none | same |
| 3 | Ananya raises her hand | Stop 1 | none | Stop 1 |
| 4 | Ananya raises her hand | Ananya speaks, about 3.9 s | "Ananya: Excuse me, how do I get to Room 12?" | no subtitle, 0.9 s |
| 5 | The two students face each other | The other student speaks fast, about 3.6 s | "Student: Room twelve's just past Reception next to Accounts but the queue's long so go now." | same |
| 6 | The two students face each other | Stop 2 | none | Stop 2 |
| 7 | Ananya raises her hand | Ananya speaks, about 3.2 s | "Ananya: Sorry, could you speak slowly, please?" | no subtitle, 0.9 s |
| 8 | The two students face each other | The other student speaks slowly, about 6.3 s | "Student: Room 12 is just past Reception. It's next to Accounts." | same |
| 9 | The two students face each other | Stop 3 | none | Stop 3 |
| 10 | Ananya raises her hand | Ananya speaks, about 3.9 s | "Ananya: Just past Reception, next to Accounts. Thank you!" | no subtitle, 0.9 s |
| 11 | The two students face each other | The other student speaks, about 5 s | "Student: That's right. I'm going there too, because I'm new. I'm Meera." | same |
| 12 | Ananya raises her hand | Ananya speaks, about 4.3 s | "Ananya: I'm Ananya. This is my first day too!" | Stop 4 after 0.5 s, then no subtitle |
| 13 | The two face each other; after 2.6 s, walking together down the corridor (a "Meera" name tag is part of the picture); after 5.6 s, arriving at Room 12 | Meera speaks, 7.2 s in all | "Meera: Come, let's go together." | same |

The other student is labelled "Student" until she has said her name, then "Meera".

### All the words

Top bar: "Back", "Meet Meera"; status "Story", "Watch and try", "Your turn", "Listen back", "Question 1 of 2", "Question 2 of 2", "Done", "Time is up".

Title: "Meet Meera" · "Ananya needs to find Room 12. Help her ask the way." · "Your voice is recorded on this device only. Nobody else can hear it." · "Start" · "Start without microphone" · while waiting for permission: "Please allow the microphone if your browser asks." · where recording is not possible: "This browser cannot record here. You can still say it aloud."

Subtitles: "Ananya: Excuse me, how do I get to Room 12?" · "Student: Room twelve's just past Reception next to Accounts but the queue's long so go now." · "Ananya: Sorry, could you speak slowly, please?" · "Student: Room 12 is just past Reception. It's next to Accounts." · "Ananya: Just past Reception, next to Accounts. Thank you!" · "Student: That's right. I'm going there too, because I'm new. I'm Meera." · "Ananya: I'm Ananya. This is my first day too!" · "Meera: Come, let's go together."

Stops:

| Stop | Guided prompt | Independent prompt | Hints (guided only) |
|---|---|---|---|
| 1 | "Ask her the way." | "Ask the way." | "Excuse me, where is Room 12?" · "Excuse me, how do I get to Room 12?" |
| 2 | "Too fast! Ask her." | "Ask her to slow down." | "Sorry, could you speak slowly, please?" · "Could you say that again, more slowly, please?" |
| 3 | "Say it back." | "Say it back." | "Just past Reception, next to Accounts. Thank you!" · "So, Room 12 is past Reception, next to Accounts. Is that right?" |
| 4 | no stop | "Tell her your name." | none |

At a stop: "You can say" (shown in upper case) · "Skip" · "Done" · "Continue" · "Tap the microphone to record, or say it aloud." · "Opening the microphone…" · "Recording · 5" to "Recording · 1" · "Still recording · 3 more seconds" · "Still recording · 2 more seconds" · "Still recording · 1 more second" · "Saving…" · "You can still say it aloud."

Now you are Ananya: "Now you are Ananya" · "Watch again. This time there are no hints. You say her lines." · "Start"

Listen to your run: "Listen to your run" · "Did you ask, ask again, say it back and give your name?" · markers "Ask the way", "Ask again", "Say it back", "Give your name" · "recorded" · "not recorded" · "Play" · "Stop" · "Continue" · line being played: "You: Ask the way", "You: Ask again", "You: Say it back", "You: Give your name", and the four replies as in the subtitles ("Student: …" three times, then "Meera: Come, let's go together.").

Question 1: "Check" · "1 of 2" · "What did Ananya do when Meera spoke too fast?" · A "She guessed." · B "She asked her to speak slowly." · C "She walked away."
- Right: "Yes. She didn't guess. She asked."
- After A: "Ananya didn't guess. Listen to what she said after Meera spoke fast. Try again."
- After C: "She stayed and asked again. Try again."
- Answer shown: "The answer is B: She asked her to speak slowly. Ananya politely asked Meera to speak slowly instead of guessing."

Question 2: "Check" · "2 of 2" · "Why is Meera going to Room 12?" · A "She works there." · B "She is new too." · C "She is lost."
- Right: "Yes. Meera is new too. Ananya has a friend now."
- After A: "Listen to Meera's last line again: 'because I'm new'. Try again."
- After C: "Meera knows the way. Listen for 'because'. Try again."
- Answer shown: "The answer is B: She is new too. Meera is also a new student and is going to Room 12."

Option tags: "Not quite" · "Correct" · "Answer". Button: "Continue".

Well done: "Well done" · "You asked, asked again, said it back and gave your name." · "Replay" · "Continue" · without a next activity: "That is the end of this part."

Other: "1 minute left" · "Time is up" · "Let's start again from the beginning." · "Start again" · "Paused" · "Continue"

### Motion

| What | When | How |
|---|---|---|
| Picture change | A scene shows a new picture | The new picture fades in over the old one, opacity 0 to 100% in 0.45 s, ease |
| Slow push-in | A scene where nobody speaks (scenes 1, 2, 13) | The picture grows from 100% to 105% about its centre over the scene (at least 4 s), linear |
| Lean towards the speaker | A line starts, or a stop begins | The picture moves to 115%, top edge on the frame's top edge, with the speaker's side in view: left-aligned when the other student speaks, right-aligned when Ananya speaks or it is the learner's turn. 0.7 s, ease in and out |
| Stop | The story reaches a stop | The picture freezes where it is (at a stop this is about 84% of the way through its lean) |
| Prompt pill | A stop begins | Fades in and drops 8 into place, 0.2 s, ease |
| Bubble, dock | A stop begins | Fade in, 0.2 s, ease (no fade for the dock in portrait) |
| Card and its scrim, paused scrim | A card opens | Fade in, 0.2 s, ease |
| Green ring | Recording | Fills clockwise from 12 o'clock in 5 s, linear |
| Amber ring | After 5 s of recording | Fills clockwise from 12 o'clock in 3 s, linear; at 8 s the recording ends |
| Recording dot | Recording and saving | Blinks between 100% and 25% opacity, one full cycle each second, in two hard steps |
| Buttons, options, round buttons, microphone | Hover or press | 92% brightness, 0.1 s; fill and colour changes 0.15 s, ease; nothing moves |
| Launch cover | Arriving from the home page | Shared; see `Launch cover` |
| Reduced motion | The learner's device asks for less motion | No fades, no push-in, no lean, no blink; pictures change at once |

### How the screens connect

| From | What the learner does (or what ends) | To |
|---|---|---|
| Any screen | Taps "Back" in the top bar | Segment 7 learning path |
| Title (`intro`) | Taps "Start", then answers the browser's microphone question | Guided: story starts (`g-start`); recording begins by itself at each stop if allowed |
| Title | Taps "Start without microphone" | Guided: story starts; each stop offers the microphone |
| Guided: story starts | Scenes 1 and 2 end (8 s) | Guided stop 1 (`g-stop1`) |
| Guided stop 1 | "Done", "Skip", "Continue", or 8 s of recording | Story plays scenes 4 and 5, then guided stop 2 (`g-stop2`) |
| Guided stop 2 | The same | Story plays scenes 7 and 8, then guided stop 3 (`g-stop3`) |
| Guided stop 3 | The same | Story plays scenes 10 to 13, then "Now you are Ananya" (`g-end`) |
| Now you are Ananya | Taps "Start" | Independent: story starts (`i-start`) |
| Independent: story starts | Scenes 1 and 2 end | Independent stop 1 (`i-stop1`) |
| Independent stop 1 | "Done", "Skip", "Continue", or 8 s | Story (scenes 4, 5), then stop 2 (`i-stop2`) |
| Independent stop 2 | The same | Story (scenes 7, 8), then stop 3 (`i-stop3`) |
| Independent stop 3 | The same | Story (scenes 10, 11, start of 12), then stop 4 (`i-stop4`) |
| Independent stop 4 | The same | Story (rest of 12, 13), then "Listen to your run" (`review`) |
| Listen to your run | Taps "Play" / "Stop" | Stays; playback starts or stops |
| Listen to your run | Taps "Continue" | Question 1 (`check1`) |
| Question 1 | Taps a choice | Stays; right, not quite or answer shown |
| Question 1, settled | Taps "Continue" | Question 2 (`check2`) |
| Question 2, settled | Taps "Continue" | Well done (`done`) |
| Well done | Taps "Continue" | Segment 7 learning path, where this stage is now marked done (or the next activity) |
| Well done | Taps "Replay" | Title, everything cleared |
| Any screen after the title except "Well done" | Seven minutes pass | Time is up |
| Time is up | Taps "Start again" | Title, everything cleared |
| Any screen except the title, "Well done", "Time is up" | The page is hidden and shown again | Paused, over the same screen |
| Paused | Taps "Continue" | The screen underneath, carrying on |
| Any screen | Taps the sound button | Stays; sound on or off |

### Pictures and sounds used

| What it shows | File | Size | Where it is used |
|---|---|---|---|
| A bright college corridor with a glass wall and garden at the left, a "Reception" arrow sign, a door numbered 12 and a no-entry sign; Ananya (purple kurta, jeans, cream bag, folder held to her chest) steps out of the open door of Room 2 at the right | `segment-7/assets/scenes/out-1.webp` | 1672 × 941 | Title; scene 1; behind a question opened by a jump |
| The same view, Ananya one step further into the corridor | `segment-7/assets/scenes/out-2.webp` | 1672 × 941 | Scene 1 after 1.7 s |
| Close view: a student with curly hair, an orange printed top, a green shoulder bag and a notebook walks in from the left and smiles at Ananya, who stands at the right holding her folder; a "Silence" sign, door 12 and a no-entry sign behind | `segment-7/assets/scenes/meets.webp` | 1672 × 941 | Scenes 2, 5, 6, 8, 9, 11, 13; stops 2 and 3 |
| The same view, Ananya raising her open hand to greet | `segment-7/assets/scenes/waves.webp` | 1672 × 941 | Scenes 2, 3, 4, 7, 10, 12; stops 1 and 4 |
| The two students walking side by side down the corridor towards the viewer; a small teal "Meera" name tag above the curly-haired student | `segment-7/assets/scenes/together.webp` | 1672 × 941 | Scene 13 from 2.6 s |
| Inside Room 12: the two students in the open doorway at the left under a "Room 12" sign, a queue of three students at a desk where a woman in a blue sari hands out papers | `segment-7/assets/scenes/room-12.webp` | 1672 × 941 | Scene 13 from 5.6 s; behind "Now you are Ananya", "Listen to your run", the questions and "Well done" |
| Icons (drawn in the page, 24 × 24 grid, 2.4 stroke, round ends): back chevron, speech bubble, microphone, microphone off, loudspeaker with waves, loudspeaker with cross, play triangle, stop square, tick, circular arrow, dash, question mark | none | scale freely | As named in the screens |

Sounds: none are supplied. The folders for Ananya's voice, Meera's voice, corridor ambience and a completion sound are empty, so every line is a subtitle held for a set time and the stage is silent apart from the learner's own recordings on "Listen to your run". The sound button still shows and switches between its two icons.

## 9. Stage 2 · Ask Before You Guess

The learner is a customer at four counters in turn: a chemist, a city bus, a bank and a railway enquiry window. At each one the loop is the same: hear the person say something once, fast; ask them politely to say it again (by recording, by saying it aloud, or by skipping); hear it again slowly, as often as wanted; then pick the one detail that mattered (a number) from three cards. Before the counters the narrator recaps Stage 1 and a card teaches three ways to ask; at the end the narrator says "Great!".

Page address: `segment-7/stage-2/index.html`. Jump to a screen with `window.stage2.jump('<id>')`.

Top bar on this page (instances of the shared parts):

| Part | Desktop 1440 × 900 | Phone portrait 390 × 844 | Phone landscape 844 × 390 |
|---|---|---|---|
| `Shell/Top bar` | 0, 0 · 1440 × 72 | 0, 0 · 390 × 72 | 0, 0 · 844 × 52 |
| `Shell/Back button` | 28, 14 · 86 × 44 · chevron icon 20 and "Back" | 12, 14 · 44 × 44 · icon only | 14, 8 · 86 × 36 · icon and "Back" |
| `Shell/Place pill` | 616, 16 · 208 × 40 · filled speech-bubble icon 20, then "Ask Before You Guess" (text 148 × 19) | 91, 16 · 208 × 40 | 318, 10 · 208 × 32 |
| `Shell/Status pill` | right edge at x 1412, y 21, 30 high | not shown | right edge at x 830, y 11, 30 high |
| `Shell/Panel` | 10, 72 · 1420 × 818 · radius 28 | 10, 72 · 370 × 762 · radius 28 | 6, 52 · 832 × 332 · radius 18 |
| `Shell/Stage frame` | 20, 87 · 1400 × 788 · radius 22 · fill #1A1F27 | 20, 82 · 350 × 742 · radius 22 · fill #F3F4F6 | 138, 58 · 569 × 320 · radius 14 · fill #1A1F27 |
| Picture area inside the frame | fills the frame | the top of the frame: 20, 82 · 350 × 197 | fills the frame |

Status pill words and widths: "Story" (62) on the title and on "Three ways to ask"; "Chemist · 1 of 4" (121), "City bus · 2 of 4" (122), "Bank · 3 of 4" (103), "Railway enquiry · 4 of 4" (172) on every screen of that place, including its time-ran-out card; "Done" (62) on "Great!". There is no button at the right of the top bar. "Back" goes to the Segment 7 learning path.

The stage frame clips its content. In portrait the picture sits at the top of the frame and the controls sit below it on the light fill (#F3F4F6); at desktop and landscape everything sits over the picture. When the stage is opened from the learning path an instance of `Launch cover` is shown first and lifts into the top bar.

### Colours and styles this stage adds

Some of these may also be in the shared list; they are given here because this stage uses them by value.

| Name | Value | Where it is used |
|---|---|---|
| Text | #16181D | Titles, questions, phrases, numbers |
| Body 2 | #3D4250 | Leads, "Listening…", the instruction lines |
| Muted | #6A7080 | Narration before it is played, "Tap to ask", the small line under each teaching phrase, locked number cards, the play icon on the teaching rows |
| Ink | #1D1F25, lip #000000 | Fast speaker button, microphone, recording status pill, current place dot, captions button when on |
| Picture base | #EADFC8 | Fill behind the place picture while it loads |
| Corner button | #FFFFFF at 94%, lip #D5D9E0, icon #1D2433 | Captions and sound buttons |
| Dots pill | #FFFFFF at 92%, lip #D5D9E0 | Place dots pill |
| Dot to do | #D3D7DF | A place not reached |
| Dot done | #2FAE62 | A finished place |
| Good | #136C3E | Slow speaker, "SLOW" tag text, "Correct" and "Answer" cards, good feedback, listening bars on the title card |
| Good soft | #DCF6E6 | "SLOW" tag, good feedback, "Correct" card |
| Slow lip | #0B4126 | Drop shadow under the green slow speaker |
| Playing ring | #2FAE62 at 45% (speaker), at 50% ("Slow" button) | Outline round a sound that is playing |
| Amber | #A3610C | "FAST" tag text, "Not quite" cards, hint and answer feedback, time note text |
| Amber soft | #FDF2DF | "FAST" tag, "Not quite" card, hint and answer feedback, time note |
| Amber lip | #F1CF9A | Drop shadow under the time note |
| Answer pale green | #F2FBF5, lip #BFE5CC | The revealed answer card |
| Line grey | #E1E4EA | Number card and teaching row stroke and lip; microphone ring track |
| Phrase grey | #F3F4F6 | Fill of the three "You can say" rows |
| Tip purple | #8A4FB0 | Icons on the phrase rows, teaching rows and question circle |
| Lilac | #F3D3F6 | Circle behind the teaching icons and the question mark |
| Recording red | #C62F2F, lip #7D1B1B | Microphone while recording; its progress ring |
| Recording dot | #FF5A5A | Blinking dot in the recording status pill |
| Ghost button | fill #E9EBEF, lip #C9CDD5, label #16181D | `Button/Ghost` as measured here |
| Disabled button | fill #E3E6EB, lip #CFD3DA, label #9AA0AB | Any disabled pill button |
| Caption bar | #16181D at 90%; speaker name #C6F1D5; note #FDE8B0 | Caption bar |
| Lower card shadow | x 0, y 1, blur 2, #101828 at 6% and x 0, y 16, blur 32, spread −18, #101828 at 55% | The white lower card |
| Scrim | #16181D at 42% | Behind "Three ways to ask" and "Let’s try again" |
| Scrim, low | linear gradient top to bottom: #16181D at 0% down to 35% of the height, then to #16181D at 35% at the bottom | Behind the title card and "Great!" |
| Scrim, paused | #16181D at 70% | Behind "Paused" |
| Focus ring | #3557C5, 3 thick, 2 outside the edge | Keyboard focus on any control inside the panel (white in the top bar) |

Text styles this stage adds (desktop / portrait / landscape sizes, rounded to whole pixels):

| Name | Font | Size / line height | Weight | Other |
|---|---|---|---|---|
| S7-2/Title | Switzer | 62 / 65 · 35 / 37 · 28 / 29 | 750 | letter spacing −2.5%, #16181D, centred |
| S7-2/Card title | Switzer | 42 / 48 · 24 / 28 · 22 / 25 | 750 | letter spacing −2.5%, #16181D, centred |
| S7-2/Lead | Outfit | 27 / 36 · 16 / 22 · 16 / 22 | 400 | #3D4250, centred (the narration on the title card is left-aligned) |
| S7-2/Step title | Switzer | 29 / 34 · 18 / 21 · 16 / 18 | 750 | letter spacing −2%, #16181D, centred ("Ask the person") |
| S7-2/Line | Outfit | 24 / 31 · 15 / 20 · 15 / 20 | 400 | #3D4250, left |
| S7-2/Tag | Outfit | 18 · 12 · 12 | 800 | upper case, letter spacing 6%, colour of the tag |
| S7-2/Phrase | Outfit | 24 / 30 · 15 / 19 · 13 / 16 | 600 | #16181D, left |
| S7-2/Mic word | Outfit | 21 · 14 · 14 | 600 | #6A7080, left |
| S7-2/Recording status | Outfit | 24 · 14 · 13 | 600 | #FFFFFF, numbers fixed width |
| S7-2/Question | Switzer | 34 / 42 · 19 / 24 · 19 / 24 | 750 | letter spacing −1%, #16181D, left |
| S7-2/Number | Courier Bold as seen (asked for: Roboto Mono) | 39 / 43 · 23 / 25 · 22 / 24 | 700 | centred, colour of the card state |
| S7-2/Number tag | Outfit | 15 · 11 · 11 | 800 | colour of the card state |
| S7-2/Feedback | Outfit | 24 / 31 · 14 / 18 · 14 / 18 | 600 | colour of the feedback, left |
| S7-2/Feedback wide | Outfit | 25 / 33 · 15 / 20 · 15 / 20 | 600 | colour of the feedback, left |
| S7-2/Teach phrase | Outfit | 25 / 32 · 15 / 19 · 15 / 19 | 700 | #16181D, left |
| S7-2/Teach note | Outfit | 19 · 13 · 13 | 500 | #6A7080, left |
| S7-2/Caption | Outfit | 29 / 38 · 13 / 17 · 15 / 20 | 400 (name 700) | #FFFFFF, name #C6F1D5, centred |
| S7-2/Time note | Outfit | 20 · 13 · 13 | 700 | #A3610C |
| S7-2/Button label | Outfit | 27 · 15 · 15 (big: 31 · 18 · 17) | 700 | letter spacing 0.5% |

The font files are Outfit (variable) and Switzer (variable).

Note: the number cards ask for the font "Roboto Mono", which Stage 2's stylesheet never loads (the only copy of the font file is in `segment-3/src/assets/fonts/roboto-mono/`) and which was not installed on the measuring machine. The browser falls back to its default monospace font, and the numbers are seen in Courier Bold (slab serifs). Draw them in Courier Bold to match the page, and flag it.

Icons. All are drawn on a 24 × 24 grid with a 2.4 stroke, round ends and round joins, in the colour of the text beside them:

| Icon | What is drawn | Where |
|---|---|---|
| Back | Chevron pointing left (stroke 2.8) | Back button |
| Speech bubble | Filled rounded rectangle with a tail at the bottom left | Place pill |
| Captions | Rounded rectangle outline with two lines inside, a short one above a longer one | Captions corner button |
| Speaker | Filled loudspeaker with two sound waves | Sound corner button; fast speaker button; play icon on the teaching rows |
| Speaker off | The same loudspeaker with a small cross in place of the waves | Sound corner button when off |
| Play | Filled triangle with rounded corners pointing right | "Listen" |
| Microphone | Filled capsule, a cradle arc under it, a short stand and a base line | Microphone button |
| Circular arrow | An almost full circle with a filled arrowhead at the top right | "Sorry, could you say that again" rows; try-again feedback; skipped feedback; "Replay" |
| Tortoise | A filled dome shell, head and neck reaching to the right, two short legs and a tail | "Could you speak slowly" rows; slow speaker button; "Slow" button |
| Magnifier | A circle outline with a thick handle (stroke 3) to the bottom right | Third phrase row; "You missed one detail" row |
| Question mark | Thick question mark (stroke 3) with a filled dot | Question circle |
| Tick | Stroke 3 | Good feedback; answer feedback; "Correct" and "Answer" tags |

### Components this stage adds

Pill buttons here are instances of `Button/Primary` and `Button/Ghost`. Their measured size on this stage: desktop 59 high, at least 126 wide, side padding 37, label 27, icon 33 with a gap of 12; big size at least 224 wide, side padding 43, label 31, icon 39, gap 14. Portrait: 44 high, at least 88 wide, side padding 21, label 15, icon 19; big 140 × 44, label 18, icon 22. Landscape: 44 high, at least 88 wide, side padding 21, label 15, icon 19; big 140 × 44, label 17, icon 21. Primary: fill #1D1F25, lip #000000, label #FFFFFF. Ghost: fill #E9EBEF, lip #C9CDD5, label #16181D. Hover and pressed: the whole button at 92% brightness, no movement. Disabled: fill #E3E6EB, lip #CFD3DA, label and icon #9AA0AB. Playing (only the "Slow" ghost button while the slow line replays): an outline 3 thick, 2 outside the edge, #2FAE62 at 50%.

#### `S7-2/Corner button`
Round buttons side by side (gap 8) in the top right corner of the picture: captions on the left, sound on the right. Instance of `Button/Round icon`. Desktop 51 × 51, fill #FFFFFF at 94%, drop shadow x 0, y 3, blur 0, spread 0, #D5D9E0, icon 28 × 28 #1D2433. Phones 44 × 44, icon 23. They stay bright above the card scrims (not dimmed), and go under the paused scrim.

| Variant | Fill | Lip | Icon |
|---|---|---|---|
| Captions off | #FFFFFF at 94% | #D5D9E0 | captions box, #1D2433 |
| Captions on (selected) | #1D1F25 | #000000 | captions box, #FFFFFF |
| Sound on | #FFFFFF at 94% | #D5D9E0 | speaker with waves |
| Sound off | #FFFFFF at 94% | #D5D9E0 | speaker with a cross |
| Hover, pressed | 92% brightness | | |

Positions: desktop captions 1290, 107, sound 1349, 107 (20 from the frame's top and right edges). Portrait 268, 88 and 320, 88. Landscape 602, 66 and 654, 66.

#### `S7-2/Place dots`
Shows which of the four places the learner is at. Pill, fill #FFFFFF at 92%, radius 99, drop shadow x 0, y 3, blur 0, spread 0, #D5D9E0, horizontal auto layout, gap 8, padding 8 top and bottom, 12 sides, centred vertically. Four dots, each 10 × 10, radius 99. The same pixel size at all three viewports.

| Dot state | Size | Fill |
|---|---|---|
| To do | 10 × 10 | #D3D7DF |
| Current | 30 × 10 | #1D1F25 |
| Done | 10 × 10 | #2FAE62 |

The pill is 108 × 26 while a dot is current and 88 × 26 when none is (from the moment the place's question is settled, and on "Great!", where all four are done). It is centred at the top of the picture: desktop y 110, portrait y 89, landscape y 67. Hidden on the title and on "Three ways to ask".

#### `S7-2/Lower card`
The white card at the bottom of the picture that holds each step's controls. Fill #FFFFFF, drop shadows x 0, y 1, blur 2, #101828 at 6% and x 0, y 16, blur 32, spread −18, #101828 at 55%. Its height hugs the content and it grows upwards.

| Size | Width | Radius | Padding (top/bottom, sides) | Where |
|---|---|---|---|---|
| Desktop | 1204, centred | 28 | 18, 25 | bottom edge 23 above the frame's bottom (y 852) |
| Portrait | 326 | 16 | 16 | under the picture, at 32, 291 (the area under the picture is 20, 279 · 350 × 545 with padding 12, content at its top) |
| Landscape | 489, centred | 16 | 7, 12 | bottom edge 5 above the frame's bottom (y 373) |

#### `S7-2/Speaker button`
A round sound button at the left of the listening card. Desktop 84 × 84, icon 46; phones 56 × 56, icon 30; icon #FFFFFF; drop shadow x 0, y 4, blur 0, spread 0.

| Variant | Fill | Lip | Icon |
|---|---|---|---|
| Fast | #1D1F25 | #000000 | speaker with waves |
| Slow | #136C3E | #0B4126 | tortoise |

| State | What changes |
|---|---|
| Ready (a button) | As above; hover 90% brightness |
| Playing | An outline ring 4 thick, 3 outside the edge, #2FAE62 at 45%. While the fast line and the first slow line play it is not a button; while the slow line replays it stays a button |

#### `S7-2/Tag`
A small label pill above the line on the listening card. Hugs its text; radius 99; padding 2 top and bottom, 14 sides (phones 1 and 10); style S7-2/Tag. Space under it: 4 (phones 3).

| Variant | Fill | Text | Size desktop / phones |
|---|---|---|---|
| Fast | #FDF2DF | "FAST" (written "Fast"), #A3610C | 76 × 27 / 52 × 18 |
| Slow | #DCF6E6 | "SLOW" (written "Slow"), #136C3E | 84 × 27 / 57 × 18 |

#### `S7-2/Listening bars`
Four bars that show a sound is playing. Horizontal, gap 3, bars aligned to the bottom of a box one text line high (desktop 25 × 24; phones 25 × 15; on the title card 25 × 27). Each bar 4 wide, radius 2, in the colour of the text it sits before (#3D4250 on the lower card, #136C3E on the title card). Each bar's height moves between 25% and 100% of the box (see Motion), so they are never all the same height.

#### `S7-2/Phrase row`
One of the three things the learner can say, listed on the ask step. Fill #F3F4F6, horizontal auto layout, centred vertically, icon #8A4FB0 then the text (S7-2/Phrase), which wraps.

| Size | Radius | Padding (top/bottom, sides) | Gap | Icon | One-line height |
|---|---|---|---|---|---|
| Desktop | 17 | 8, 21 | 14 | 30 × 30 | 46 |
| Portrait | 12 | 5, 14 | 9 | 19 × 19 | 29 |
| Landscape | 12 | 2, 10 | 8 | 16 × 16 | 20 |

Variants by icon: Again (circular arrow), Slowly (tortoise), Detail (magnifier).

#### `S7-2/Microphone`
A round microphone button inside a progress ring.

Anatomy at desktop (98 × 98):
- **Ring track**: circle centred in the frame, diameter 90 (92% of the frame), stroke 7 centred on the line, no fill, #E1E4EA.
- **Progress ring**: arc on the same circle, stroke 7, round ends, #C62F2F. It starts at 12 o'clock and grows clockwise to a full circle in 8 seconds while recording.
- **Button**: circle 76 × 76 centred (11 in from each side), drop shadow x 0, y 3, blur 0, spread 0.
- **Icon**: 49 × 49, #FFFFFF, microphone.

Sizes: desktop 98 (button 76, icon 49, stroke 7); portrait 64 (button 50, icon 30, stroke 4.5); landscape 58 (button 45, icon 30, stroke 4).

| State | Button fill | Lip | Opacity | Ring | Can be tapped |
|---|---|---|---|---|---|
| Ready | #1D1F25 | #000000 | 100% | track only | yes; hover 92% brightness |
| Opening (the browser is asking) | #1D1F25 | #000000 | 60% | track only | no |
| Recording | #C62F2F | #7D1B1B | 100% | red arc growing over 8 s | no |

#### `S7-2/Recording status`
A dark pill under the microphone row while recording. Hugs its text. Fill #1D1F25, radius 99, horizontal auto layout, centred vertically, style S7-2/Recording status. A red dot #FF5A5A (round) blinks before the text.

| Size | Measured | Padding (top/bottom, sides) | Gap | Dot |
|---|---|---|---|---|
| Desktop | 212 × 44 | 7, 24 | 12 | 17 × 17 |
| Portrait | 125 × 26 | 4, 14 | 7 | 10 × 10 |
| Landscape | 113 × 20 | 2, 12 | 7 | 9 × 9 |

Text: "Recording · 8", then "Recording · 7" … "Recording · 1", one step a second.

#### `S7-2/Number card`
An answer choice: a number. Vertical auto layout, centred both ways, padding 3. Fill #FFFFFF, stroke 2 inside #E1E4EA, drop shadow x 0, y 3, blur 0, spread 0, #E1E4EA. The number (S7-2/Number); in some states a tag under it (S7-2/Number tag), with a tick icon before "Correct" and "Answer" (desktop 18, phones 14, gap 3). With a tag, number and tag are centred together, so the number moves up.

| Size | Card | Radius | Number text box |
|---|---|---|---|
| Desktop | 133 × 87 | 18 | 24 × 43 for one digit, 47 × 43 for two |
| Portrait | 93 × 56 (the three cards share the width) | 12 | 14 × 25 |
| Landscape | 64 × 46, 49 when a tag shows | 12 | 13 × 24 |

| State | Fill | Stroke | Lip | Number and tag | Tag |
|---|---|---|---|---|---|
| Default | #FFFFFF | solid #E1E4EA | #E1E4EA | #16181D | none |
| Hover, pressed | 95% brightness | | | | |
| Focus | focus ring | | | | |
| Locked (while feedback plays, or after the question is settled) | #FFFFFF | solid #E1E4EA | #E1E4EA | #6A7080 | none |
| Not quite (a wrong choice, locked) | #FDF2DF | solid #A3610C | #A3610C | #A3610C | "Not quite" |
| Correct (locked) | #DCF6E6 | solid #136C3E | #136C3E | #136C3E | tick and "Correct" |
| Answer (shown after two wrong choices, locked) | #F2FBF5 | dashed #136C3E | #BFE5CC | #136C3E | tick and "Answer" |

#### `S7-2/Question head`
A lilac circle (#F3D3F6) holding the question-mark icon (#8A4FB0), then the question text (S7-2/Question). Horizontal, centred vertically. Desktop: circle 49 × 49, icon 28, gap 13. Phones: circle 33 × 33, icon 19, gap 9.

#### `S7-2/Feedback`
A tinted row: an icon then the text, which wraps. Horizontal, centred vertically.

| Variant | Fill | Text and icon colour | Icon |
|---|---|---|---|
| Good | #DCF6E6 | #136C3E | tick |
| Try again | #FDF2DF | #A3610C | circular arrow |
| Answer shown | #FDF2DF | #A3610C | tick |

| Size | Where | Radius | Padding (top/bottom, sides) | Gap | Icon | Text |
|---|---|---|---|---|---|---|
| Desktop | in the question card | 16 | 12, 21 | 14 | 30 × 30 | S7-2/Feedback |
| Desktop, wide | alone on the lower card (asked, skipped) | 16 | 13, 23 | 15 | 32 × 32 | S7-2/Feedback wide |
| Phones | in the question card | 12 | 7, 13 | 8 | 18 × 18 | S7-2/Feedback |
| Phones, wide | alone on the lower card | 12 | 8, 14 | 9 | 19 × 19 | S7-2/Feedback wide |

#### `S7-2/Teach row`
One of the three ways to ask on the teaching card. Tapping it plays that phrase. Full width of the card, horizontal auto layout, centred vertically. Fill #FFFFFF, stroke 2 inside #E1E4EA, drop shadow x 0, y 3, blur 0, spread 0, #E1E4EA. Parts: a lilac circle (#F3D3F6) with the icon (#8A4FB0); a text column (gap 2) with the phrase (S7-2/Teach phrase) and the note under it (S7-2/Teach note); a speaker icon #6A7080 at the right.

| Size | Row height (one-line / two-line phrase) | Radius | Padding (top/bottom, sides) | Gap | Circle | Icon | Speaker icon |
|---|---|---|---|---|---|---|---|
| Desktop | 77 / 109 | 20 | 8, 14 | 14 | 54 × 54 | 28 | 26 |
| Phones | 75 (two lines) / 94 (three lines) | 14 | 8, 14 | 14 | 38 × 38 | 20 | 20 |

| State | What changes |
|---|---|
| Default | As above |
| Hover, pressed | 96% brightness |
| Playing | stroke #136C3E and lip #136C3E |

#### `S7-2/Caption bar`
The words of a counter person's line, shown only when the captions button is on (and, on a dev switch, when sound is turned off for the whole page). Hugs its text up to 70% of the frame width (96% in portrait), then wraps. Fill #16181D at 90%. One text layer, style S7-2/Caption: the speaker's name in weight 700, #C6F1D5, then a colon and a space, then the line in #FFFFFF.

| Size | Radius | Padding (top/bottom, sides) | Place |
|---|---|---|---|
| Desktop | 17 | 15, 32 | centred, top edge at y 188 (101 below the frame's top) |
| Portrait | 5 | 7, 14 | centred, inside the picture, bottom edge 6 above the picture's bottom |
| Landscape | 7 | 8, 17 | centred, top edge at y 99 |

Variant "no sound file": a second line under the words, "(no sound file: text shown instead)", at 72% of the text size, #FDE8B0. It appears only if a sound file is missing; with the files supplied it is never seen. Not measured: this variant cannot be reached with the supplied files; the description is from the stage's styles.

#### `S7-2/Time note`
A small amber pill in the top left corner of the picture. Fill #FDF2DF, radius 99, drop shadow x 0, y 3, blur 0, spread 0, #F1CF9A, style S7-2/Time note. Desktop 215 × 39 at 40, 107, padding 7 and 18. Portrait 143 × 25 at 26, 88; landscape 143 × 25 at 146, 66; padding 5 and 12. Text: "30 seconds left here".

#### The narrator on this stage
She is a woman with shoulder-length dark wavy hair, a sage-green blazer over a white blouse and a small teal pin. Her mouth follows her own clips (the recap, "Good. You asked…", "Guessing is risky…", every right, hint and answer line, and "Great!…"). She does not speak or move her mouth for the counter staff's lines or for the three teaching phrases, which are in other voices. If her pictures cannot be loaded, her places are not shown and the cards stand alone with all four corners rounded.

| Place | Component | Where and when | Desktop | Phone portrait | Phone landscape |
|---|---|---|---|---|---|
| Beside the title card and the "Great!" card | `Narrator/Tall` | always, while those cards are up | joined to the card's left edge, same height as the card; radius 28 on the left corners, 0 on the right; drop shadow x 0, y 18, blur 50, spread −20, #000000 at 60%; title: 266 × 335 at 181, 512 with the figure 399 × 399 at 93, 519 (head to waist, clipped); "Great!": 266 × 247 at 265, 600 with the figure 399 × 399 at 177, 605 | a round picture 105 × 105, white stroke 3, drop shadow x 0, y 6, blur 18, spread −6, #0E1620 at 55%, centred above the card with its lower half over the card's top edge (title: 143, 452; "Great!": 143, 542); the figure 187 × 187, head and shoulders | radius 16 on the left corners; title 85 × 202 at 214, 165 (figure 198 × 198); "Great!" 85 × 155 at 229, 212 (figure 151 × 151) |
| Top left corner of the picture at a counter | `Narrator/Pop` | only while she speaks a feedback line (asked, skipped, right, hint, answer shown) | round, 119 × 119 at 40, 107, white stroke 4, drop shadow x 0, y 6, blur 18, spread −6, #0E1620 at 55%; the figure 211 × 211 at −18, 108, head and shoulders; above the picture, under the lower card and the corner buttons | 56 × 56 at 26, 88, stroke 3 | 56 × 56 at 146, 66, stroke 3 |

Behind her in every place: the lilac room picture `segment-3/src/assets/art/bg-narrator.webp` (crop to cover, anchored 30% across and 40% down) over a linear gradient at 168°, #F6EEFA 0%, #E9E1F6 55%, #DDD5F0 100%.

Note: the time note and the pop narrator share the same top-left corner. When the time note is up and she speaks (for example "Guessing is risky. Try asking."), the note sits over the top of her round picture and covers her forehead.

### Screens

In the real page the main control of each screen takes keyboard focus as the screen opens, so it shows the focus ring (3 thick, #3557C5, 2 outside the edge) without a key being pressed. Draw the screens without it and keep it as the focus state.

#### Title and recap (jump id `intro`)
The first screen. The narrator stands beside a wide card low in the frame, so Ananya and Meera stay in view above it. Nothing plays until the learner taps "Listen"; the narrator then reads the recap aloud, and "Start" opens when she finishes.

Desktop 1440 × 900:
- **Top bar** (instance of `Shell/Top bar`) · 0, 0 · 1440 × 72 · Back button, place pill "Ask Before You Guess", status pill "Story" (62 × 30 at 1350, 21)
- **Panel** (instance of `Shell/Panel`) · 10, 72 · 1420 × 818
  - **Stage frame** (instance of `Shell/Stage frame`) · 20, 87 · 1400 × 788 · radius 22 · clips content
    - **Picture base** (frame) · 20, 87 · 1400 × 788 · fill #EADFC8 · clips content
      - **Picture** (image) · 20, 87 · 1400 × 788 at first, growing to 1442 × 812 at −1, 75 (103%, about the centre) over 6 s · fill mode "fill" · the corridor: Meera and Ananya walking side by side towards the viewer
    - **Captions button** (instance of `S7-2/Corner button`, captions off) · 1290, 107 · 51 × 51
    - **Sound button** (instance of `S7-2/Corner button`, sound on) · 1349, 107 · 51 × 51
    - **Scrim** (instance of `Sheet`) · 20, 87 · 1400 × 788 · fill: Scrim, low (gradient) · padding 28 · places its content at the bottom centre
      - **Narrator and card** (frame) · 48, 512 · 1344 × 335 · horizontal auto layout, gap 0, centred, children stretched to the same height
        - **Narrator** (instance of `Narrator/Tall`) · 181, 512 · 266 × 335 · see "The narrator on this stage"
        - **Card** (instance of `Card`, wide) · 447, 512 · 812 × 335 · vertical auto layout, gap 15, padding 34 top and bottom, 42 sides · fill #FFFFFF · radius 0 on the left corners, 28 on the right · drop shadows x 0, y 1, blur 2, #101828 at 6% and x 0, y 18, blur 36, spread −18, #101828 at 45%
          - **Title** (text) · 489, 546 · 728 × 65 · S7-2/Title · "Ask Before You Guess"
          - **Narration** (text) · 489, 626 · 728 × 108 · S7-2/Lead, left-aligned, #6A7080 until it is played · "Meera spoke too fast, and Ananya asked her to slow down. People at counters often speak fast too. Don't guess. Ask, and they will say it again." (three lines)
          - **Actions** (frame) · 489, 754 · 728 × 59 · vertical, gap 8, centred
            - **Listen** (instance of `Button/Primary`, big) · 740, 754 · 225 × 59 · play icon 39 × 39 and "Listen"

States on this screen:

| State | Narration | Button | Narrator |
|---|---|---|---|
| Ready (as opened) | #6A7080 | "Listen" (225 × 59 at 740, 754) | still |
| Playing (10.9 s) | #3D4250, with `S7-2/Listening bars` (green, #136C3E, 25 × 27 at 489, 629, then a gap of 13) before the first word | "Start", disabled (224 × 59 at 741, 754) | speaks; mouth and hands move |
| Done | #3D4250, no bars | "Start", enabled | still |

Phone portrait 390 × 844: the picture is 350 × 197 at the top of the frame (20, 82); the scrim covers the whole frame (350 × 742), so the light area under the picture darkens towards the bottom. Corner buttons 44 × 44 at 268, 88 and 320, 88. The narrator is a round picture 105 × 105 at 143, 452; the card is 322 × 305 at 34, 505, radius 16 on all corners, padding 60 top (room for the narrator), 24 sides, 19 bottom, gap 9. Title 274 × 74 at 58, 565, 35 / 37, two lines ("Ask Before You" / "Guess"). Narration 274 × 86 at 58, 648, 16 / 22, four lines. "Listen" (and later "Start") 140 × 44 at 125, 747; play icon 22.

Phone landscape 844 × 390: the picture fills the frame (138, 58 · 569 × 320). Corner buttons 44 × 44 at 602, 66 and 654, 66. Narrator 85 × 202 at 214, 165; card 330 × 202 at 300, 165, radius 18 on the right corners, padding 14 and 17, gap 6. Title 296 × 29 at 317, 178, 28 / 29, one line. Narration 296 × 86 at 317, 214, 16 / 22, four lines. "Listen" / "Start" 140 × 44 at 395, 309.

Note: on phones the corners of the joined narrator and card do not match the other cards: in portrait the title and "Great!" cards have radius 16 where every other card has 18; in landscape the narrator's left corners are 16 and the card's right corners 18.

#### Three ways to ask (jump id `teach`)
Shown after "Start". A centred card teaches three polite ways to ask. The learner can tap each row to hear it said, then taps "Continue".

Desktop 1440 × 900:
- **Picture** (image) · the corridor, as on the title (settled at 1442 × 812 at −1, 75)
- **Captions button**, **Sound button** · as on the title
- **Scrim** (instance of `Sheet`) · 20, 87 · 1400 × 788 · fill #16181D at 42% · padding 28 · centres the card
  - **Card** (instance of `Card`, wide) · 314, 233 · 812 × 496 · vertical auto layout, gap 15, padding 34 and 42 · radius 28
    - **Title** (text) · 356, 267 · 728 × 48 · S7-2/Card title · "Three ways to ask"
    - **Rows** (frame) · 356, 330 · 728 × 285 · vertical, gap 11
      - **Row 1** (instance of `S7-2/Teach row`) · 356, 330 · 728 × 77
        - **Circle** · 372, 342 · 54 × 54 · circular-arrow icon 28 at 385, 355
        - **Text** (frame) · 441, 340 · 586 × 57 · vertical, gap 2
          - **Phrase** (text) · 441, 340 · 586 × 32 · "Sorry, could you say that again, please?"
          - **Note** (text) · 441, 373 · 586 × 24 · "You missed everything."
        - **Speaker icon** · 1041, 353 · 26 × 26
      - **Row 2** · 356, 419 · 728 × 77 · tortoise · "Could you speak slowly, please?" · "It was too fast."
      - **Row 3** · 356, 507 · 728 × 109 · magnifier (circle at 372, 534) · "Sorry, how many days? / which bus? / which counter?" (two lines, 586 × 63) · "You missed one detail."
    - **Actions** (frame) · 356, 637 · 728 × 59 · vertical, centred
      - **Continue** (instance of `Button/Primary`, big) · 608, 637 · 224 × 59 · "Continue"

States on this screen: a tapped row is "Playing" while its phrase plays (about 1.3–1.9 s); tapping another row stops the first. "Continue" is open from the start. Each time a row starts or stops playing the card is redrawn, and the three rows rise in again (see Motion). The narrator is not shown here.

Phone portrait: the scrim covers the whole frame. Card 322 × 388 at 34, 259, radius 18, padding 19 and 24, gap 9. Title 274 × 28 at 58, 278 (24 / 28). Rows 274 wide, gap 6: 274 × 75 at 58, 315; 274 × 75 at 58, 396; 274 × 94 at 58, 478; circle 38 × 38 (icon 20) at 17 from the row's left; text column 154 wide; phrase 15 / 19 on two or three lines; note 13; speaker icon 20. "Continue" 140 × 44 at 125, 584.

Phone landscape: card 330 × 297 at 257, 69, which is the full height the frame allows; radius 18, padding 14 and 17, gap 6. Title 296 × 25 at 274, 83 (22 / 25). Rows 296 wide, gap 5: at 274, 115 (75 high), 274, 194 (75), 274, 274 (94); text column 176 wide. "Continue" 140 × 44 at 352, 376.

Note: on a phone held sideways the card is taller than the frame. It stays 297 high and scrolls inside: the third row is cut at the card's bottom edge and "Continue" (at y 376, below the card's bottom at 366) is out of sight until the learner scrolls the card.

#### The four places: layers shared by every counter screen
Every screen of every place has the same frame layers; only the lower card changes from step to step.

Desktop 1440 × 900:
- **Top bar** · status pill "Chemist · 1 of 4" (121 × 30 at 1291, 21; other places in the table below)
- **Stage frame** · 20, 87 · 1400 × 788
  - **Picture base** (frame) · fill #EADFC8
    - **Picture** (image) · the place's picture, 1400 × 788 at 20, 87 growing to 1442 × 812 at −1, 75 over 6 s after the place appears · fill mode "fill"
  - **Place dots** (instance of `S7-2/Place dots`) · 666, 110 · 108 × 26
  - **Captions button** · 1290, 107 · 51 × 51
  - **Sound button** · 1349, 107 · 51 × 51
  - **Narrator** (instance of `Narrator/Pop`) · 40, 107 · 119 × 119 · hidden until she speaks
  - **Caption bar** (instance of `S7-2/Caption bar`) · only while a counter person's line plays and captions are on
  - **Time note** (instance of `S7-2/Time note`) · 40, 107 · only in the last 30 seconds of the place's time
  - **Lower card** (instance of `S7-2/Lower card`) · centred, bottom edge at y 852 · contents per step, below

Phone portrait: picture 350 × 197 at 20, 82; dots 108 × 26 at 141, 89; corner buttons at 268, 88 and 320, 88; pop narrator 56 × 56 at 26, 88; the lower card under the picture at 32, 291, 326 wide; the rest of the frame below it is empty (#F3F4F6).
Phone landscape: picture 569 × 320 at 138, 58; dots 108 × 26 at 368, 67; corner buttons at 602, 66 and 654, 66; pop narrator 56 × 56 at 146, 66; the lower card 489 wide, centred, bottom edge at y 373.

| | Chemist | City bus | Bank | Railway enquiry |
|---|---|---|---|---|
| Jump ids | `chemist:fast`, `chemist:ask`, `chemist:slow`, `chemist:check` | `bus:fast`, `bus:ask`, `bus:slow`, `bus:check` | `bank:fast`, `bank:ask`, `bank:slow`, `bank:check` | `railway:fast`, `railway:ask`, `railway:slow`, `railway:check` |
| Status pill | "Chemist · 1 of 4" (121) | "City bus · 2 of 4" (122) | "Bank · 3 of 4" (103) | "Railway enquiry · 4 of 4" (172) |
| Place dots | 1st current | 1st done, 2nd current | 1st and 2nd done, 3rd current | 1st to 3rd done, 4th current |
| Picture | A pharmacist (white coat, teal shirt, moustache) behind a glass counter holds up a strip of tablets; shelves of boxes and brown bottles; a window and a potted plant at the left | Inside a bus: a conductor in a khaki uniform with a brown shoulder bag holds a ticket machine and a yellow pole; hand straps above; trees, buildings and an auto-rickshaw through the window; a green seat at the bottom left | A bank clerk (teal shirt, lanyard and ID card) at her desk holds up a slip; a monitor, pen pot and plant at the left; files on a shelf; a glass partition at the right; a teal "4" counter sign on the desk front | An enquiry window: an older clerk with glasses and a light-blue shirt behind glass under an "ENQUIRY" board; a "TRAIN TIMES" board (Local 10:15, Express 11:40, Passenger 12:25); files and a speaker grille; a platform and train at the far left |
| Name on the caption bar | "Pharmacist" | "Conductor" | "Clerk" | "Enquiry clerk" |
| Third phrase on the ask step | "Sorry, how many days?" (246 wide) | "Sorry, which bus?" (185) | "Sorry, which counter?" (231) | "Sorry, which platform?" (244) |
| Question | "How many days?" (264 wide) | "Which bus?" (183) | "Which counter?" (247) | "Which platform?" (258) |
| Number cards (right one in bold) | 3, **5**, 7 | 12, **21**, 31 | **4**, 14, 40 | **3**, 4, 13 |
| What moves | nothing but the push-in | the picture sways; the conductor's lips move while his own line plays and he blinks every 4.7 s (drawn over the picture) | nothing but the push-in | nothing but the push-in |

The words heard and the feedback for each place are in "All the words".

Note: at desktop and landscape the caption bar sits over the speaker's face: the pharmacist from the eyes to the moustache, the conductor's eyes and nose, the bank clerk's eyes, and the top of the railway clerk's head.
Note: on the railway picture the place dots pill sits over the middle of the "ENQUIRY" board and hides the letters "QU".
Note: on the bank picture the counter sign "4" on the desk front is behind the lower card at every step (only a sliver of its lower edge shows), so the learner never sees it.
Note: in portrait the time note (x 26 to 169) overlaps the place dots pill (x 141 to 249); the note is on top and hides the left end of the pill and most of the current dot.

Dev menu names for these screens: "Chemist: fast", "Chemist: ask", "Chemist: slow", "Chemist: question", and the same four for "City bus", "Bank" and "Railway".

All four places were measured at desktop. At the phone sizes the chemist was measured; the other places use the same sizes with their own words.

#### Fast (jump ids `chemist:fast`, `bus:fast`, `bank:fast`, `railway:fast`)
A place appears (after "Continue" on "Three ways to ask", after "Next" on the previous place, or after "Try again"). After 0.9 s the counter person's fast line plays by itself, once. The learner cannot replay it.

Desktop 1440 × 900, the lower card:
- **Lower card** · 118, 732 · 1204 × 120 · padding 18 and 25
  - **Listen row** (frame) · 143, 750 · 1154 × 84 · horizontal, gap 22, centred vertically
    - **Speaker** (instance of `S7-2/Speaker button`, Fast) · 143, 750 · 84 × 84 · icon 46 at 162, 769
    - **Text** (frame) · 250, 761 · 1047 × 62 · vertical
      - **Tag** (instance of `S7-2/Tag`, Fast) · 250, 761 · 76 × 27 · "FAST"
      - **Line** (text) · 250, 792 · 1047 × 31 · S7-2/Line · "Listen carefully. You will hear it once."

| State | Speaker | Line |
|---|---|---|
| Ready (0.9 s; the learner can tap the speaker to start sooner) | a button | "Listen carefully. You will hear it once." |
| Playing (2.2–5 s, the length of the line) | Playing ring; not a button | `S7-2/Listening bars` (25 × 24 at 250, 796), gap 14, then "Listening…" |
| Playing, captions on | as above | as above; the caption bar shows the line at the top of the picture: chemist 980 × 106 at 230, 188 and bus 980 × 106 at 230, 188 (two lines each); bank 948 × 68 at 246, 188 and railway 975 × 68 at 232, 188 (one line each) |

Phone portrait: lower card 326 × 94 at 32, 291 (ready) or 326 × 88 (playing), padding 16, row gap 13. Speaker 56 × 56 at 48, 310 (icon 30). Text column 225 wide at 117: tag 52 × 18 at 117, 309; line 15 / 20; "Listen carefully. You will hear it once." wraps to two lines (225 × 39 at 117, 330); "Listening…" is one line with bars 25 × 15. Caption bar (chemist) 336 × 64 at 27, 209, three lines, 13 / 17.
Phone landscape: lower card 489 × 70 at 177, 303, padding 7 and 12, row gap 9. Speaker 56 × 56 at 189, 310. Text column 400 wide at 254: tag 52 × 18 at 254, 319; line 400 × 20 at 254, 340, one line. Caption bar (chemist) 398 × 74 at 223, 99, three lines, 15 / 20.

#### Ask (jump ids `chemist:ask`, `bus:ask`, `bank:ask`, `railway:ask`)
Shown when the fast line ends. The learner asks the person to say it again: by tapping the microphone and saying a phrase (recorded for 8 seconds at most, kept only until the place is finished), or by skipping. Three phrases are listed to help.

Desktop 1440 × 900, the lower card (ready):
- **Lower card** · 118, 663 · 1204 × 190 · padding 18 and 25
  - **Ask layout** (frame) · 143, 681 · 1154 × 153 · horizontal, gap 34, centred vertically; the controls hug (at least 364 wide), the phrases fill the rest
    - **Controls** (frame) · 143, 687 · 390 × 142 · vertical, gap 10, centred
      - **Title** (text) · 239, 687 · 200 × 34 · S7-2/Step title · "Ask the person"
      - **Microphone row** (frame) · 143, 730 · 390 × 98 · horizontal, gap 20, centred
        - **Skip** (instance of `Button/Ghost`) · 143, 750 · 127 × 59 · "Skip"
        - **Microphone** (instance of `S7-2/Microphone`, ready) · 290, 730 · 98 × 98 · button 76 × 76 at 301, 741
        - **Mic word** (text) · 408, 766 · 126 × 26 (at least 126 wide) · S7-2/Mic word · "Tap to ask"
    - **Phrases** (frame) · 567, 681 · 730 × 153 · vertical, gap 7
      - **Phrase 1** (instance of `S7-2/Phrase row`, Again) · 567, 681 · 730 × 46 · "Sorry, could you say that again, please?" (text 420 × 30 at 633, 689)
      - **Phrase 2** (instance of `S7-2/Phrase row`, Slowly) · 567, 734 · 730 × 46 · "Could you speak slowly, please?"
      - **Phrase 3** (instance of `S7-2/Phrase row`, Detail) · 567, 788 · 730 × 46 · the place's third phrase, for the chemist "Sorry, how many days?"

States on this screen (the phrases stay in every state):

| State | When | Controls (desktop) |
|---|---|---|
| Ready | as opened | as above |
| Opening | just after the microphone is tapped, while the browser asks | Controls 547 × 142 at 143, 687 (phrases narrow to 573 wide); row: "Cancel" (instance of `Button/Ghost`, 159 × 59 at 143, 750), microphone (opening) at 322, 730, mic word "Opening the microphone…" (251 × 26 at 439, 766) |
| Recording | the browser allowed the microphone | Lower card 1204 × 232 at 118, 620. Controls 436 × 196 at 143, 639: title at 261, 639; row 436 × 98 at 143, 682 with "Cancel" 159 × 59 at 143, 702, microphone (recording) at 322, 682, "Done" (instance of `Button/Primary`, 140 × 59 at 439, 702); under the row `S7-2/Recording status` 212 × 44 at 255, 790. Phrases 684 × 153 at 613, 660 |
| No microphone | the browser refused or cannot record | Controls 403 × 143 at 143, 686: title at 245, 686; a line "You can say it aloud without recording." (S7-2/Line, centred, 403 × 31 at 143, 730); a row 343 × 59 at 173, 770 with "Skip" (127 × 59 at 173, 770) and "I’ve asked" (instance of `Button/Primary`, 196 × 59 at 320, 770). Phrases 717 wide at 580, 681 |

"Cancel" (while opening or recording) closes the microphone, throws the recording away and goes back to Ready; it does not count as asking. "Done", or 8 seconds of recording, keeps the recording and goes to "Asked". "I’ve asked" goes to "Asked". "Skip" goes to "Skipped".

Phone portrait (the lower card stacks the controls above the phrases, gap 14):
- Ready: card 326 × 255 at 32, 291. Title 122 × 21 at 134, 307 (18 / 21). Row 263 × 64 at 64, 338, gap 11: "Skip" 88 × 44 at 64, 348; microphone 64 × 64 at 163, 338 (button 50); "Tap to ask" 88 × 18 at 238, 361 (14). Phrases 294 wide at 48, gap 4: 294 × 48 at 48, 416 (two lines), 294 × 29 at 48, 468, 294 × 29 at 48, 501; text 15 / 19, icon 19.
- Opening: row 294 × 64 at 48, 338: "Cancel" 88 × 44 at 48, 348; microphone at 147, 338; "Opening the microphone…" on two lines, 119 × 36 at 223, 352.
- Recording: card 326 × 292. Row 266 × 64 at 62, 338: "Cancel" 91 × 44 at 62, 348; microphone at 165, 338; "Done" 88 × 44 at 240, 348. Status pill 125 × 26 at 133, 412. Phrases from y 452.
- No microphone: card 326 × 265. Line 254 × 20 at 68, 338 (15 / 20, centred); row 212 × 44 at 89, 367: "Skip" 88 × 44, "I’ve asked" 113 × 44 at 188, 367. Phrases from y 425.

Phone landscape (controls and phrases side by side, gap 14):
- Ready: card 489 × 113 at 177, 260, padding 7 and 12. Controls 250 × 79 at 189, 277, gap 3: title 109 × 18 at 260, 277 (16 / 18); row 250 × 58 at 189, 298, gap 8: "Skip" 88 × 44 at 189, 305; microphone 58 × 58 at 285, 298 (button 45); "Tap to ask" 88 × 18 at 351, 318. Phrases 202 wide at 453, 267, gap 3: 202 × 37 (two lines), 202 × 37 (two lines), 202 × 20; text 13 / 16, icon 16.
- Opening: the long mic word does not wrap, so the controls grow to 331 wide and the phrases shrink to 121 wide (four, three and two lines). The card grows to 489 × 178 at 177, 195: "Cancel" 90 × 44 at 189, 273; microphone at 287, 266; "Opening the microphone…" 167 × 18 at 353, 286.
- Recording: card 489 × 116 at 177, 257. Row: "Cancel" 90 × 44 at 189, 292; microphone at 287, 285; "Done" 88 × 44 at 353, 292. Status pill 113 × 20 at 258, 346. Phrases 200 wide at 454, 265.
- No microphone: card 489 × 113 at 177, 260. Controls 254 wide: title at 262, 273; line 254 × 20 at 189, 294 (one line); row 206 × 44 at 213, 316: "Skip" 88 × 44, "I’ve asked" 110 × 44 at 309, 316. Phrases 197 wide at 457, 267.

Note: on a phone held sideways, while the microphone is opening, the lower card covers more than half of the picture (178 of 320) and the three phrases are squeezed into a 121-wide column of very short lines.

#### Asked and Skipped (part of the slow step; no jump id of their own)
The narrator answers the learner's choice, then the slow line starts by itself. She appears in the top left corner while she speaks (`Narrator/Pop`).

Desktop 1440 × 900, the lower card:
- **Lower card** · 118, 758 · 1204 × 94 · padding 18 and 25
  - **Feedback** (instance of `S7-2/Feedback`, wide) · 143, 776 · 1154 × 58 · icon 32 at 166, 789 · text from x 212

| Path | Variant | Text | Narrator's line |
|---|---|---|---|
| Asked (recorded, or "I’ve asked") | Good: fill #DCF6E6, tick and text #136C3E | "Good. You asked, and now you will hear it slowly." (545 × 33) | 2.8 s |
| Skipped | Try again: fill #FDF2DF, circular arrow and text #A3610C | "Guessing is risky. Try asking." (318 × 33) | 2.4 s |

Phone portrait: card 326 × 86 (asked; the text wraps to two lines, 239 × 39) or 326 × 67 (skipped; one line), feedback 294 wide at 48, 307, text 15 / 20, icon 19.
Phone landscape: card 489 × 49 at 177, 324; feedback 465 × 35 at 189, 331, one line.

#### Slow (jump ids `chemist:slow`, `bus:slow`, `bank:slow`, `railway:slow`)
After the narrator's answer, the counter person says the line again, slowly. When it ends the learner can replay it as often as wanted, then taps "Continue". The jump opens the ready state (as after "Skip").

Desktop 1440 × 900, the lower card (ready):
- **Lower card** · 118, 732 · 1204 × 120 · padding 18 and 25
  - **Listen row** (frame) · 143, 750 · 1154 × 84 · horizontal, gap 22, centred vertically
    - **Speaker** (instance of `S7-2/Speaker button`, Slow) · 143, 750 · 84 × 84 · tortoise icon 46
    - **Text** (frame) · 250, 761 · 839 × 62 · vertical
      - **Tag** (instance of `S7-2/Tag`, Slow) · 250, 761 · 84 × 27 · "SLOW"
      - **Line** (text) · 250, 792 · 839 × 31 · S7-2/Line · "Listen again as many times as you like."
    - **Continue** (instance of `Button/Primary`) · 1111, 763 · 186 × 59 · "Continue"

| State | Speaker | Line | Continue |
|---|---|---|---|
| Playing, first time (3–4.6 s) | Playing ring; not a button | bars and "Listening…" | not shown (the text column is 1047 wide) |
| Ready | a button | "Listen again as many times as you like." | shown |
| Replaying (after a tap) | Playing ring; still a button | bars and "Listening…" | shown |

With captions on, the slow line shows in the caption bar while it plays (chemist: 923 × 68 at 258, 188, one line).

Phone portrait (ready): card 326 × 114 at 32, 291. Speaker 56 × 56 at 48, 320; text column 106 wide at 117: tag 57 × 18 at 117, 309; line on three lines (106 × 59 at 117, 330); "Continue" 107 × 44 at 235, 326.
Phone landscape (ready): card 489 × 70 at 177, 303. Speaker 56 × 56 at 189, 310; text column 286 wide at 254: tag 57 × 18, line one line 286 × 20 at 254, 340; "Continue" 105 × 44 at 550, 316.

#### Question (jump ids `chemist:check`, `bus:check`, `bank:check`, `railway:check`)
The learner picks the detail from three number cards. "Slow" replays the slow line; "Next" opens when the question is settled.

Desktop 1440 × 900, the lower card (open):
- **Lower card** · 118, 658 · 1204 × 195 · padding 18 and 25
  - **Question layout** (frame, grid of two columns and two rows) · 143, 676 · 1154 × 158 · columns 699 (fills) and 427 (hugs) · column gap 28 · row gap 13 · each cell centred vertically
    - **Question head** (instance of `S7-2/Question head`) · 143, 695 · 699 × 49 · circle 49 × 49 at 143, 695 · question text 264 × 42 at 206, 698 · "How many days?"
    - **Numbers** (frame) · 870, 676 · 427 × 87 · horizontal, gap 14
      - **3** (instance of `S7-2/Number card`) · 870, 676 · 133 × 87
      - **5** · 1017, 676 · 133 × 87
      - **7** · 1164, 676 · 133 × 87
    - **Feedback place** (frame) · 143, 777 · 699 × 56 · empty at first, at least 56 high
    - **Buttons** (frame) · 870, 775 · 427 × 59 · horizontal, gap 14, right-aligned
      - **Slow** (instance of `Button/Ghost`) · 971, 775 · 179 × 59 · tortoise icon 33 and "Slow"
      - **Next** (instance of `Button/Primary`, disabled) · 1163, 775 · 133 × 59 · "Next"

Answer states:

| State | Number cards | Feedback (in the feedback place) | Slow | Next | Narrator |
|---|---|---|---|---|---|
| Open | all Default | empty | enabled | disabled | hidden |
| Hint (first wrong choice, while the narrator says the hint) | the chosen one "Not quite"; the other two Locked | `S7-2/Feedback`, Try again: that choice's hint, 699 × 55 at 143, 777 | disabled | disabled | speaks |
| Open again (after the hint) | the wrong one stays "Not quite"; the other two Default | the hint stays | enabled | disabled | hidden |
| Correct (while the narrator says it) | the right one "Correct"; the others Locked (a card already "Not quite" stays so) | `S7-2/Feedback`, Good: the place's right line ("Yes, five days.", 149 × 31) | disabled | disabled | speaks |
| Answer shown (second wrong choice, while the narrator says it) | both wrong ones "Not quite"; the right one "Answer" | `S7-2/Feedback`, Answer shown: "The answer is " + the number + ". " + the reason; two lines, 699 × 86 at 143, 749; the card grows to 1204 × 221 at 118, 631 | disabled | disabled | speaks |
| Settled (after "Correct" or "Answer shown") | as above | stays | enabled | enabled | hidden |
| Slow replaying (in Open or Settled) | unchanged | unchanged | Playing (green outline) | unchanged | hidden |

The right line plays for 1.1–1.4 s, a hint for 1.5–4.7 s and an answer for 2.7–3.7 s (see "Pictures and sounds used"). When the question is settled the place's dot turns green and the dots pill becomes 88 wide. The time note, if it was up, disappears.

In the hint state at desktop the "Not quite" tag is 63 × 19 at 905, 731 and the number above it moves up to y 688. In the answer-shown state everything in the card moves up with it: number cards at y 649, tags at y 705 ("Not quite" 63 × 19 at 905 and 1199, "Answer" 74 × 19 at 1046, its tick 18 × 18), buttons at y 762.

Phone portrait (one column: question head, numbers, feedback, buttons; gap 12, all centred):
- Open: card 326 × 241 at 32, 291. Head 294 × 33 at 48, 307 (circle 33, question 19 / 24 at 90, 311). Numbers 294 × 56 at 48, 352, gap 8: three cards 93 × 56 at x 48, 149 and 249. Feedback place 294 × 40 at 48, 420. Buttons 294 × 44 at 48, 472, centred, gap 8: "Slow" 103 × 44 at 96, 472 (icon 19); "Next" 88 × 44 at 206, 472.
- Hint and answer shown: card 326 × 251; feedback 294 × 50 at 48, 420 (two lines, 14 / 18); buttons at y 482.
Phone landscape (two columns as desktop: 250 and 203, column gap 12, row gap 4):
- Open: card 489 × 108 at 177, 265. Head 250 × 33 at 189, 278 (question 19 / 24). Numbers 203 × 46 at 451, 272, gap 6: three cards 64 × 46 at x 451, 521 and 591. Feedback place 250 × 34 at 189, 327. Buttons 203 × 44 at 451, 322: "Slow" 101 × 44 at 460, "Next" 88 × 44 at 567.
- Correct: card 489 × 111 at 177, 262; cards 64 × 49; feedback 250 × 32 at 189, 328 (one line).
- Answer shown: card 489 × 135 at 177, 238; feedback 250 × 69 at 189, 297 (three lines); buttons at y 310.

#### Great! (jump id `done`)
Shown after "Next" on the railway question. The narrator stands beside the card and says the closing line. "Continue" leaves the stage; "Replay" starts again from the title.

Desktop 1440 × 900:
- **Top bar** · status pill "Done" (62 × 30)
- **Stage frame** · 20, 87 · 1400 × 788
  - **Picture** (image) · the corridor, growing to 1442 × 812 at −1, 75
  - **Place dots** · 676, 110 · 88 × 26 · all four done
  - **Captions button**, **Sound button** · 1290, 107 and 1349, 107
  - **Scrim** (instance of `Sheet`) · fill: Scrim, low (gradient) · padding 28 · bottom centre
    - **Narrator and card** (frame) · 48, 600 · 1344 × 247 · horizontal, gap 0, centred, stretched
      - **Narrator** (instance of `Narrator/Tall`) · 265, 600 · 266 × 247 · speaks the closing line (3.1 s)
      - **Card** (instance of `Card`) · 531, 600 · 644 × 247 · vertical, gap 15, padding 34 and 42 · radius 0 on the left, 28 on the right
        - **Title** (text) · 573, 634 · 560 × 48 · S7-2/Card title · "Great!"
        - **Lead** (text) · 573, 697 · 560 × 36 · S7-2/Lead · "You practised asking instead of guessing."
        - **Actions** (frame) · 573, 754 · 560 × 59 · horizontal, gap 20, centred
          - **Replay** (instance of `Button/Ghost`) · 648, 754 · 204 × 59 · circular-arrow icon 33 and "Replay"
          - **Continue** (instance of `Button/Primary`) · 872, 754 · 186 × 59 · "Continue"

Phone portrait: narrator round 105 × 105 at 143, 542; card 322 × 216 at 34, 594, padding 60 top, 24 sides, 19 bottom, gap 9; title 274 × 28 at 58, 655 (24 / 28); lead 274 × 43 at 58, 691, two lines; "Replay" 118 × 44 at 77, 747 (icon 19); "Continue" 107 × 44 at 206, 747. Dots 88 × 26 centred at y 89.
Phone landscape: narrator 85 × 155 at 229, 212; card 300 × 155 at 315, 212, radius 18 on the right, padding 14 and 17, gap 6; title 266 × 25 at 332, 226 (22 / 25); lead 266 × 43 at 332, 257, two lines; "Replay" 115 × 44 at 351, 309; "Continue" 105 × 44 at 474, 309.

#### 30 seconds left here
Not a screen: instance of `S7-2/Time note` that appears over the picture when 30 of the place's 150 seconds are left, and stays until the place's question is settled, the time runs out, or the place starts again. Desktop 40, 107 · 215 × 39. Portrait 26, 88 · 143 × 25. Landscape 146, 66 · 143 × 25. It sits above the pop narrator and the place dots (see the notes above) and under the paused scrim.

#### Let’s try again (time ran out; no jump id; open the page with `?limit=6000` added to the address and wait)
Shown when 150 seconds pass in one place before its question is settled. The clock does not run on the title, "Three ways to ask" or "Great!", waits while the browser asks for the microphone and while paused, and stops once the question is settled. Any recording is thrown away.

Desktop 1440 × 900 (the place picture, dots and corner buttons stay; the lower card goes):
- **Scrim** (instance of `Sheet`) · 20, 87 · 1400 × 788 · #16181D at 42% · centres the card
  - **Card** (instance of `Card`) · 398, 340 · 644 × 282 · vertical, gap 15, padding 34 and 42 · radius 28
    - **Title** (text) · 440, 373 · 560 × 48 · S7-2/Card title · "Let’s try again"
    - **Lead** (text) · 440, 437 · 560 × 72 · S7-2/Lead · "Time ran out for this place. Let’s try it once more." (two lines)
    - **Try again** (instance of `Button/Primary`, big) · 608, 530 · 224 × 59 · "Try again"

Phone portrait: card 322 × 174 at 34, 366, radius 18, padding 19 and 24; title 24 / 28; lead 274 × 43, two lines; "Try again" 140 × 44 at 125, 477.
Phone landscape: card 300 × 155 at 272, 141; title 22 / 25; lead 266 × 43, two lines; "Try again" 140 × 44 at 352, 238.

#### Paused (no jump id)
Shown over any counter screen (not the title, "Three ways to ask", "Great!" or "Let’s try again") when the learner comes back after the page was hidden (another tab, a locked phone). Sound, the place's clock and the picture's motion wait. A recording in progress, or the microphone opening, is cancelled first, so the learner comes back to the ask step.

Desktop 1440 × 900:
- **Scrim** (frame) · 20, 87 · 1400 × 788 · #16181D at 70% · above everything in the frame, including the corner buttons and the time note · padding 28 · centres the card
  - **Card** (instance of `Card`) · 398, 383 · 644 × 195 · vertical, gap 15, padding 34 and 42
    - **Title** (text) · 440, 417 · 560 × 48 · S7-2/Card title · "Paused"
    - **Continue** (instance of `Button/Primary`, big) · 608, 486 · 224 × 59 · "Continue"

Phone portrait: the scrim covers the whole frame (350 × 742); card 322 × 122 at 34, 392; "Continue" 140 × 44 at 125, 451.
Phone landscape: card 300 × 105 at 272, 165; title 22 / 25; "Continue" 140 × 44 at 352, 213.

### All the words

Top bar: "Back" · "Ask Before You Guess" · status "Story", "Chemist · 1 of 4", "City bus · 2 of 4", "Bank · 3 of 4", "Railway enquiry · 4 of 4", "Done".

Title and recap: "Ask Before You Guess" · "Meera spoke too fast, and Ananya asked her to slow down. People at counters often speak fast too. Don't guess. Ask, and they will say it again." (also spoken by the narrator) · "Listen" · "Start".

Three ways to ask: "Three ways to ask"
- "Sorry, could you say that again, please?" · "You missed everything."
- "Could you speak slowly, please?" · "It was too fast."
- "Sorry, how many days? / which bus? / which counter?" · "You missed one detail."
- "Continue"
(The third row's sound says only "Sorry, how many days?".)

Fast step: "Fast" (shown as "FAST") · "Listen carefully. You will hear it once." · "Listening…"

Ask step: "Ask the person" · "Skip" · "Tap to ask" · "Cancel" · "Opening the microphone…" · "Done" · "Recording · 8" to "Recording · 1" · "You can say it aloud without recording." · "I’ve asked" · phrases "Sorry, could you say that again, please?", "Could you speak slowly, please?" and the place's own: "Sorry, how many days?", "Sorry, which bus?", "Sorry, which counter?", "Sorry, which platform?"

After asking: "Good. You asked, and now you will hear it slowly." · after skipping: "Guessing is risky. Try asking." (both also spoken by the narrator)

Slow step: "Slow" (shown as "SLOW") · "Listening…" · "Listen again as many times as you like." · "Continue"

Question step: "Slow" · "Next" · tags "Not quite", "Correct", "Answer".

| Place | Fast line (heard once; shown only in the caption bar) | Slow line (heard; shown only in the caption bar) | Question | Numbers | Right | After a wrong choice | Answer shown |
|---|---|---|---|---|---|---|---|
| Chemist ("Pharmacist") | "Take one after breakfast and one after dinner, for five days, and come back if the fever doesn't go." | "One after breakfast. One after dinner. For five days." | "How many days?" | 3, 5, 7 | "Yes, five days." | 3 or 7: "Listen to the slow version again. Count the days." | "The answer is 5. The chemist said “for five days”, so the answer is 5." |
| City bus ("Conductor") | "This bus doesn't go to the station, get down at the next stop and take twenty-one from the other side." | "Get down at the next stop. Take bus twenty-one." | "Which bus?" | 12, 21, 31 | "Yes, bus 21." | 12: "Not 12. The numbers are swapped. Listen again." · 31: "Listen for 'twenty-one'." | "The answer is 21. Twenty-one means 21, not 12 or 31." |
| Bank ("Clerk") | "Fill this slip, sign at the back, and stand in line at counter four." | "Fill the slip. Sign at the back. Go to counter four." | "Which counter?" | 4, 14, 40 | "Yes, counter four." | 14 or 40: "Four, not fourteen or forty. Listen to the end of the number." | "The answer is 4. The clerk said counter four, so choose 4." |
| Railway enquiry ("Enquiry clerk") | "Train's on platform three at four-forty, take the bridge." | "Platform three. Four-forty. Take the bridge." | "Which platform?" | 3, 4, 13 | "Yes, platform three." | 4: "Four-forty is the time. Which platform?" · 13: "Three, not thirteen. Listen again." | "The answer is 3. Three is the platform number; four-forty is the time." |

In the caption bar the line reads, for example, "Pharmacist: Take one after breakfast and one after dinner, for five days, and come back if the fever doesn't go." If a sound file were missing, the bar would add "(no sound file: text shown instead)".

The narrator speaks the right line, each hint and the answer shown; her sound for "Answer shown" is only the reason (for example "The chemist said “for five days”, so the answer is 5."), while the screen adds "The answer is 5." in front.

Time: "30 seconds left here" · "Let’s try again" · "Time ran out for this place. Let’s try it once more." · "Try again".

Paused: "Paused" · "Continue".

Great!: "Great!" · "You practised asking instead of guessing." (the narrator says "Great! You practised asking instead of guessing.") · "Replay" · "Continue".

### Motion

| What | When | How |
|---|---|---|
| Place picture change | A new place, or the title / "Great!" corridor | The new picture fades in (opacity 0 to 100%) while the old one fades out, 0.35 s, ease |
| Push-in | Each time a picture arrives | The picture grows from 100% to 103% about its centre over 6 s, ease-out, then stays still |
| Bus sway | Always on the bus picture | The picture moves up and down by 0.25% of its height and turns between −0.12° and 0.12°, 3.6 s each way, ease in and out, back and forth, forever |
| Conductor's face | Bus picture | His lips part and close quickly while his own fast or slow line plays; he blinks for about 0.17 s every 4.7 s. Drawn over the picture in code |
| Place dots | A place starts or is settled | The current dot widens from 10 to 30 (or narrows back) and changes colour, 0.25 s, ease |
| Card and its scrim | A card opens (title, "Three ways to ask", time ran out, "Great!", "Paused") | Fade in, 0.2 s, ease |
| Lower card | It first appears after "Three ways to ask" | Fade in, 0.2 s, ease (no fade in portrait); between steps its contents change at once |
| Teaching rows | "Three ways to ask" opens, and again each time a row starts or stops playing (the card is redrawn) | Each row rises 10 into place and fades in, 0.4 s, ease; the rows start 0, 0.18 and 0.36 s apart |
| Listening bars | While a sound plays | Each bar's height goes from 25% to 100% and back, 0.7 s each way, ease in and out, forever; bars 2, 3 and 4 start 0.2, 0.45 and 0.1 s into the cycle |
| Fast speaker | 0.9 s after a place appears | The fast line starts by itself |
| Recording ring | While recording | The red arc grows clockwise from 12 o'clock to a full circle in 8 s, linear; at 8 s the recording ends by itself |
| Recording status | While recording | The number counts down from 8 to 1, one step a second; the red dot blinks between 100% and 25% opacity, one full cycle a second, in two hard steps |
| Narrator, pop | She starts or stops a feedback line | Fades in and grows from 86% to 100% (growing out of her top-left area), 0.22 s, ease; the reverse when she stops |
| Narrator, mouth and gestures | While one of her clips plays | See `Narrator/Tall` and `Narrator/Pop` |
| Buttons, number cards, rows, corner buttons, microphone | Hover or press | Brightness 92% (speaker buttons 90%, number cards 95%, teaching rows 96%), 0.1 s; fill, stroke and colour changes 0.15 s, ease; nothing moves |
| Paused | The page is hidden | All picture motion stops where it is |
| Launch cover | Arriving from the learning path | Shared; see `Launch cover` |
| Reduced motion | The learner's device asks for less motion | No push-in, no sway, no conductor blink, no bar motion, no teaching-row rise, no fades; pictures change at once; the pop narrator appears and disappears at once; the recording dot does not blink |

### How the screens connect

| From | What the learner does (or what ends) | To |
|---|---|---|
| Any screen | Taps "Back" in the top bar | Segment 7 learning path |
| Title (`intro`), ready | Taps "Listen" | Title, narration playing (10.9 s); "Start" disabled |
| Title, playing | The narration ends | Title, "Start" open |
| Title, done | Taps "Start" | Three ways to ask (`teach`) |
| Three ways to ask | Taps a row | Stays; that phrase plays and the row is "Playing" |
| Three ways to ask | Taps "Continue" | Chemist: fast (`chemist:fast`) |
| Fast, ready | 0.9 s pass (or the learner taps the speaker) | Fast, playing |
| Fast, playing | The line ends | Ask (`<place>:ask`) |
| Ask, ready | Taps the microphone | Ask, opening (the browser asks for the microphone the first time) |
| Ask, opening | The microphone opens | Ask, recording |
| Ask, opening | The browser refuses, or cannot record | Ask, no microphone |
| Ask, opening or recording | Taps "Cancel" | Ask, ready (nothing counted) |
| Ask, recording | Taps "Done", or 8 s pass | Asked |
| Ask, no microphone | Taps "I’ve asked" | Asked |
| Ask, ready or no microphone | Taps "Skip" | Skipped |
| Asked / Skipped | The narrator's line ends (2.8 s / 2.4 s) | Slow, playing |
| Slow, playing | The line ends | Slow, ready (`<place>:slow`) |
| Slow, ready | Taps the green speaker | Stays; the slow line plays again |
| Slow, ready | Taps "Continue" | Question (`<place>:check`); a replay still playing stops |
| Question, open | Taps the right number | Correct, then Settled when the narrator finishes |
| Question, open (no wrong yet) | Taps a wrong number | Hint, then Open again when the narrator finishes |
| Question, open again | Taps the other wrong number | Answer shown, then Settled |
| Question, open again | Taps the right number | Correct, then Settled |
| Question, open or settled | Taps "Slow" | Stays; the slow line plays again |
| Chemist, bus or bank question, settled | Taps "Next" | The next place's fast step (`bus:fast`, `bank:fast`, `railway:fast`) |
| Railway question, settled | Taps "Next" | Great! (`done`) |
| Great! | Taps "Continue" | Segment 7 learning path, where this stage is now marked done (or the next activity, when the host page names one) |
| Great! | Taps "Replay" | Title, ready, all places cleared |
| Any counter screen before its question is settled | 150 s of active time pass in that place | Let’s try again |
| Let’s try again | Taps "Try again" | The same place's fast step; places already done stay done |
| Any counter screen except "Let’s try again" | The page is hidden and shown again | Paused, over the same screen (over the ask step if a recording was cancelled) |
| Paused | Taps "Continue" | The screen underneath, carrying on |
| Any screen | Taps the captions button | Stays; captions on or off (a line already playing shows at once) |
| Any screen | Taps the sound button | Stays; sound on or off. Sound off does not show the words; that needs the captions button |

### Pictures and sounds used

| What it shows | File | Size | Where it is used |
|---|---|---|---|
| A bright college corridor: Meera (curly hair, orange printed top, green bag, notebook, a teal "Meera" name tag above her) and Ananya (purple kurta, cream bag, folder) walking side by side towards the viewer; glass wall and garden at the left, doors "12" and "2", a "Silence" sign and a no-entry sign at the right | `segment-7/stage-2/assets/backgrounds/corridor.webp` | 1672 × 941 | Title, Three ways to ask, Great! |
| Chemist: the pharmacist behind a glass counter with a strip of tablets (described in the place table) | `segment-7/stage-2/assets/backgrounds/chemist.webp` | 1672 × 941 | Chemist screens |
| City bus: the conductor with a ticket machine | `segment-7/stage-2/assets/backgrounds/bus.webp` | 1672 × 941 | City bus screens (with the moving mouth and blink drawn over it) |
| Bank: the clerk holding a slip, counter sign "4" | `segment-7/stage-2/assets/backgrounds/bank.webp` | 1672 × 941 | Bank screens |
| Railway enquiry window: the clerk behind glass, "ENQUIRY" and "TRAIN TIMES" boards | `segment-7/stage-2/assets/backgrounds/railway.webp` | 1672 × 941 | Railway screens |
| The narrator character, in layers: body, three eye pictures, nine mouth shapes | `segment-3/assets/narrator/body.png`, `eyes_open.png`, `eyes_half.png`, `eyes_closed.png`, `mouth_X.png`, `mouth_A.png` to `mouth_H.png` | 1254 × 1254 each | `Narrator/Tall` (title, Great!), `Narrator/Pop` (counter screens) |
| The narrator's lilac room | `segment-3/src/assets/art/bg-narrator.webp` | 1672 × 941 | Behind the narrator in both places |
| Icons (drawn in the page, 24 × 24 grid) | none | scale freely | As listed under "Icons" |

If one of the five picture files were missing, a plain drawing made in code would show in its place (or a flat #EADFC8 fill); with all five supplied it is never seen and is not part of the design.

Sounds (all in `segment-7/stage-2/assets/audio/`; prototype text-to-speech voices; one sound at a time, a new one stops the one before):

| What is said | File | Length | Where |
|---|---|---|---|
| Narrator: the recap | `intro/narrator.mp3` | 10.9 s | Title, on "Listen" |
| Learner's voice: "Sorry, could you say that again, please?" | `teaching/again.mp3` | 1.9 s | Three ways to ask, row 1 |
| Learner's voice: "Could you speak slowly, please?" | `teaching/slowly.mp3` | 1.4 s | Row 2 |
| Learner's voice: "Sorry, how many days?" | `teaching/detail.mp3` | 1.3 s | Row 3 |
| Narrator: "Good. You asked, and now you will hear it slowly." | `feedback/asked.mp3` | 2.8 s | Asked |
| Narrator: "Guessing is risky. Try asking." | `feedback/skipped.mp3` | 2.4 s | Skipped |
| Narrator: "Great! You practised asking instead of guessing." | `feedback/complete.mp3` | 3.1 s | Great! |
| Pharmacist, fast / slow | `chemist/fast.mp3` / `chemist/slow.mp3` | 5.0 s / 4.6 s | Chemist fast / slow |
| Narrator: right / hint / reason | `chemist/correct.mp3` / `chemist/wrong.mp3` / `chemist/explain.mp3` | 1.1 s / 3.5 s / 3.7 s | Chemist question |
| Conductor, fast / slow | `bus/fast.mp3` / `bus/slow.mp3` | 4.0 s / 3.0 s | Bus fast / slow |
| Narrator: right / hint after 12 / hint after 31 / reason | `bus/correct.mp3` / `bus/wrong-12.mp3` / `bus/wrong-31.mp3` / `bus/explain.mp3` | 1.4 s / 3.4 s / 1.5 s / 2.8 s | Bus question |
| Clerk, fast / slow | `bank/fast.mp3` / `bank/slow.mp3` | 3.0 s / 4.6 s | Bank fast / slow |
| Narrator: right / hint / reason | `bank/correct.mp3` / `bank/wrong.mp3` / `bank/explain.mp3` | 1.1 s / 4.7 s / 2.7 s | Bank question |
| Enquiry clerk, fast / slow | `railway/fast.mp3` / `railway/slow.mp3` | 2.2 s / 3.5 s | Railway fast / slow |
| Narrator: right / hint after 4 / hint after 13 / reason | `railway/correct.mp3` / `railway/wrong-4.mp3` / `railway/wrong-13.mp3` / `railway/explain.mp3` | 1.3 s / 2.3 s / 1.6 s / 3.0 s | Railway question |

No ambience or effect sounds. The learner's own recordings are kept in the page's memory only until the place is finished and are never played back.

## 10. Stage 3 · Speak in the Gap

The learner takes three short calls: a clinic receptionist, a shop supervisor and a neighbour. In each call the other person speaks, leaves a gap, answers, leaves a second gap and confirms; the learner speaks aloud in the two gaps (first to ask for what was missed, then to say it back). After each call the learner hears their own call, hears a model, and ticks three boxes for themselves. Nothing is scored.

Page address: `segment-7/stage-3/index.html`. All positions below are in the viewport; the stage frame is 1400 × 788 at 20, 87 on desktop, 350 × 742 at 20, 82 on phone portrait and 569 × 320 at 138, 58 on phone landscape.

Top bar on this page (instance of `Shell/Top bar`):

| Part | Desktop 1440 × 900 | Phone portrait 390 × 844 | Phone landscape 844 × 390 |
|---|---|---|---|
| `Shell/Back button`, chevron-left icon 20 and "Back", links to the learning path | 28, 14 · 86 × 44 | 12, 14 · 44 × 44, icon only | 14, 8 · 86 × 36 |
| `Shell/Place pill`, filled speech-bubble icon 20 and "Speak in the Gap" | 632, 16 · 176 × 40 | 107, 16 · 176 × 40 | 334, 10 · 176 × 32 |
| `Shell/Status pill` | right edge at 1412, y 21, height 30 | hidden | right edge at 830, y 11, height 30 |

Status pill text: "Story" on the title and teaching screens; the call's name on every call screen and on the time-ran-out card ("City Clinic", "The shop", "Your neighbour"); "Done" on the end screen.

Arriving from the learning path shows an instance of `Launch cover` first, with the small line "Stage 3" and the title "Speak in the Gap".

### Colours and styles this stage adds

| Name | Value | Where it is used |
|---|---|---|
| S7-3/Cream | #F8F1E1 | Fill of the stage frame (seen only while pictures load) |
| S7-3/Wash | #FAF4E6 at 74% | Layer over the blurred place picture on every call screen |
| S7-3/Teal | #0F6B66 | Waveform bars, step icon discs, microphone icon in the privacy note, permission note text and bars, turn pill of the other person once played |
| S7-3/Teal soft | #B9DDD6 | Turn pill of the other person, not yet played |
| S7-3/You | #8A4FB0 | Turn pill of the learner or the model, once played |
| S7-3/You soft | #E4CFF1 | Turn pill of the learner or the model, not yet played |
| S7-3/Lip | #DCCFB2 | Hard drop shadow under the dots pill, the portrait, the current player card and the self-check card |
| S7-3/Portrait back | #E9DFC8 | Fill behind the portrait picture |
| S7-3/Dot to come | #CFD3DA | A call dot not yet reached; lip of disabled round buttons |
| S7-3/Green | #2FAE62 | A finished call dot; the 5-second ring |
| S7-3/Amber | #E08A1E | The thin 3-second "a little more time" ring |
| S7-3/Record red | #C62F2F, lip #7D1B1B | Microphone disc while recording |
| S7-3/Record dot | #FF5A5A | Blinking dot in the microphone status line |
| S7-3/Waiting grey | #9AA0AB, lip #7C828D | Microphone disc before the turn opens; arrows between steps; disabled icons |
| S7-3/Dark | #1D1F25, lip #000000 | Microphone disc when speaking aloud with no recording, play buttons, ticked boxes, current-call dot ring, captions button when on |
| S7-3/Status pill | #0E1620 at 86% (desktop and phone landscape); #1D1F25 solid (phone portrait) | Fill of the microphone status line |
| S7-3/Caption | #16181D at 88% | Fill of the caption bar |
| S7-3/Word tile | #E6F1E4, label #0C4A47 | Place-word tiles on the teaching card |
| S7-3/Card dots back | #F3F4F6 | Dots pill on the end card; hover fill of a tick row |
| S7-3/Quiet | fill #FDF2DF, text #A3610C | The "That's OK…" line on the self-check; the time warning pill (lip #F1CF9A) |
| S7-3/Good text | #136C3E | Self-check feedback when all three boxes are ticked |
| S7-3/Player idle | #FFFFFF at 62% | Fill of the player card that is not the current step |
| Text colours | #16181D (titles, prompts, body on cards), #3D4250 (secondary text), #6A7080 (narration before it has been heard) | |

Fonts: Switzer for titles, names, prompts and labels in tiles; Outfit for everything else.

### Components this stage adds

#### `S7-3/Call dots`
Three dots, one per call, in a pill centred at the top of the frame on every call screen (not on the title, teaching, time-ran-out or end screens).

- Pill: auto layout horizontal, fill #FFFFFF at 94%, corner radius 99, drop shadow x 0, y 3, blur 0, spread 0, #DCCFB2.
- Dot: circle.

| Size | Pill | Padding | Gap | Dot |
|---|---|---|---|---|
| Desktop | 97 × 34 at 671, 110 | 10 top/bottom, 15 left/right | 11 | 15 |
| Phone portrait | 64 × 24 at 163, 96 | 7, 10 | 7 | 10 |
| Phone landscape | 64 × 24 at 390, 67 | 7, 10 | 7 | 10 |

| Dot state | Look |
|---|---|
| To come | fill #CFD3DA |
| Current | fill #FFFFFF, inner shadow spread 4 (3 on phones) #1D1F25, which reads as a dark ring |
| Done | fill #2FAE62 |

Variant "On card" (end screen): same pill, fill #F3F4F6, no shadow, all three dots done.

Dots by call: clinic = current, to come, to come; shop = done, current, to come; neighbour = done, done, current.

#### `S7-3/Backdrop`
The place behind a call. Image fills the frame at 108% of its size, centred (desktop 1512 × 851 at −36, 56), clipped by the frame. The pictures are already blurred in the files. On top, a rectangle the size of the frame, fill #FAF4E6 at 74%. Title, teaching and end screens use the unblurred corridor picture instead, at 100%, with no wash.

#### `S7-3/Caller`
Round portrait, name and role. Stays in place for the whole call.

- Portrait: circle, fill #E9DFC8, inside stroke #FFFFFF, image fills the circle (cover), drop shadow x 0, y = stroke width, blur 0, #DCCFB2.
- Name: Switzer, weight 750, letter spacing −2%, line height 110%, #16181D.
- Role: Outfit, weight 400, #3D4250. Format "<role> · <how>".

| Variant | Used on | Portrait | Stroke | Name size | Role size | Layout |
|---|---|---|---|---|---|---|
| Stack, desktop | setup, permission, speaking, gap | 238 | 6 | 35 / 38.5 | 20 | vertical, centred, gap 13, role 5 under name |
| Side, desktop | review, self-check | 168 | 6 | 35 / 38.5 | 20 | vertical, centred, in the left column |
| Stack, phone portrait | setup, permission, speaking, gap | 161 | 4 | 20 / 22 | 13 | vertical, centred, gap 7 |
| Row, phone portrait | review, self-check | 64 | 4 | 20 / 22 | 13 | horizontal, portrait left, text left-aligned, gap 12, the group centred |
| Side, phone landscape | every call screen | 84 | 4 | 20 / 22 | 13 | vertical, centred, in the left column; "Receptionist · On the phone" wraps to two lines |

#### `S7-3/Note`
One line of small text above the Start call button. Outfit 22 / 30 (14 / 19 on phones), centred, max width 728 on desktop.

| Variant | Look | Words |
|---|---|---|
| Privacy (first call, before the microphone has been asked for) | microphone icon 28 (18 on phones) #0F6B66 at the left, gap 13; text #3D4250 weight 400 | "Your voice is recorded on this device only, so you can hear your own call. Nobody else can hear it." |
| Microphone allowed | text only, #3D4250 | "The microphone opens by itself when it is your turn." |
| No microphone | text only, #3D4250 | "No microphone. You can say your turns aloud." |
| Asking (permission) | `S7-3/Busy bars` #0F6B66 at the left; text #0F6B66 weight 600 | "Allow the microphone, so you can hear your call afterwards." |

#### `S7-3/Busy bars`
Four small vertical bars that bounce, meaning "sound is playing" or "waiting". Each bar 3 wide, corner radius 2, gap 2, bottom-aligned, full height 90% of the text size (24 beside 26.6 px text, 20 beside 22.4 px text); fill is the colour of the text beside it. Each bar scales between 35% and 100% of its height from the bottom.

#### `S7-3/Waveform`
Shown while the other person speaks. 29 vertical bars in a row, centre-aligned, corner radius 99, fill #0F6B66. Bar heights follow the loudness of the clip: the newest value is in the middle bar and older values move outwards, so the shape is always mirrored left and right. A bar is never shorter than 8% of the full height. Under it, one line: "<Role> is speaking", Outfit, #3D4250, centred.

| Size | Waveform box | Bar width | Gap | Line under it |
|---|---|---|---|---|
| Desktop | 420 × 133 | 8 | 6 | 20 px, 17 below |
| Phone portrait | 241 × 76 | 5 | 4 | 13 px, 10 below |
| Phone landscape | 200 × 64 | 4 | 3 | 13 px, 7 below |

#### `S7-3/Mic ring`
The learner's turn. A square holding three concentric parts, drawn from the centre:

- Track: circle outline, diameter 88% of the square, stroke 7% of the square, #FFFFFF.
- Main ring: same circle, stroke #2FAE62, round caps, starts at 12 o'clock and fills clockwise over 5 seconds.
- Grace ring: circle outline, diameter 98% of the square, stroke 2.5% of the square, #E08A1E, round caps, starts at 12 o'clock and fills clockwise over the next 3 seconds.
- Disc: circle, 74% of the square, centred; drop shadow x 0, y 3, blur 0; white microphone icon (a filled capsule over a U-shaped stand).

| Size | Square | Track and main ring | Grace ring | Disc | Icon |
|---|---|---|---|---|---|
| Desktop | 182 | diameter 160, stroke 13 | diameter 178, stroke 5 | 135 | 77 |
| Phone portrait | 132 | diameter 116, stroke 9 | diameter 129, stroke 3 | 98 | 45 |
| Phone landscape | 96 | diameter 84, stroke 7 | diameter 94, stroke 2 | 71 | 43 |

| State | Disc | Rings | Status line under it | Done button |
|---|---|---|---|---|
| Get ready (first 0.2 s, or up to 2.5 s while the microphone opens) | fill #9AA0AB, shadow #7C828D | white track only | "Get ready", no dot | disabled |
| Recording | fill #C62F2F, shadow #7D1B1B; pulses to 104.5% and back every 1.6 s | green ring filling | red dot, "Recording · 5" counting down to "Recording · 1" | enabled |
| Say it aloud (no microphone, or it would not open) | fill #1D1F25, shadow #000000, no pulse | green ring filling | no dot, "Say it aloud · 5" counting down to 1 | enabled |
| A little more time (seconds 5 to 8) | as Recording or Say it aloud | green ring full, amber ring filling | "A little more time · 3" counting down to 1; the red dot stays if recording | enabled |

#### `S7-3/Mic status line`
Pill under the ring. Auto layout horizontal, centred; corner radius 99; text Outfit weight 600, #FFFFFF, tabular numbers. The dot is a circle #FF5A5A that blinks (100% and 25% opacity, each half a second); it is present only while recording.

| Size | Height | Padding | Gap | Text | Dot | Fill |
|---|---|---|---|---|---|---|
| Desktop | 44 | 7, 24 | 12 | 24 | 17 | #0E1620 at 86% |
| Phone portrait | 26 | 4, 14 | 7 | 14 | 10 | #1D1F25 |
| Phone landscape | 20 | 2, 12 | 7 | 13 | 9 | #0E1620 at 86% |

Note: the fill is a different dark on phone portrait than on the other two sizes.

#### `S7-3/Player`
One of two cards on the review screen: "Listen to your call" and "Hear the model".

- Card: auto layout horizontal, centre-aligned. Corner radius 25 (14 on phones).
- Play button: circle, play triangle icon (pause icon, two upright bars, while playing).
- Title: Switzer weight 700, letter spacing −1%, #16181D.
- Turn lanes: five pills in a row, equal widths, corner radius 99. Pills 1, 3 and 5 (the other person) sit on the upper lane; pills 2 and 4 (the learner, or the model) sit lower by 16 (10 on phones).

| Size | Card | Padding | Gap | Play button | Icon | Title | Pill | Pill gap |
|---|---|---|---|---|---|---|---|---|
| Desktop | 439 × 118 | 21, 24 | 20 | 76 | 35 | 24.5 | 55 × 12 | 6 |
| Phone portrait | 318 × 72 | 12, 14 | 12 | 48 | 23 | 15 | 43 × 8 | 3 |
| Phone landscape | 183 × 82 | 8, 10 | 8 | 48 | 23 | 15 | 19 × 8 | 3 |

| Part | State | Look |
|---|---|---|
| Card | Current step | fill #FFFFFF, drop shadow x 0, y 3, blur 0, #DCCFB2 |
| Card | Not the current step | fill #FFFFFF at 62%, no shadow |
| Play button | Default | fill #1D1F25, drop shadow x 0, y 3, blur 0, #000000, icon #FFFFFF |
| Play button | Hover | 8% darker |
| Play button | Playing | pause icon |
| Play button | Disabled (the model, until the learner's own call has been heard or skipped) | fill #E3E6EB, shadow #CFD3DA, icon #9AA0AB |
| Play button | Focus | outline 3, #3557C5, 2 outside |
| Pill, other person | Not yet played / playing or played | #B9DDD6 / #0F6B66 |
| Pill, learner or model | Not yet played / playing or played | #E4CFF1 / #8A4FB0 |
| Pill | Playing now | also a 2 px #FFFFFF outline, 1 outside |

#### `S7-3/Mini play button`
Instance of `Button/Ghost` at a smaller size, with a play triangle at the left: "Your call" and "The model" on the self-check. Desktop height 53, text 21.7, weight 700, icon 23, padding 30 left and right, gap 10; phones height 44, text 14, icon 15. Playing: fill #1D1F25, lip #000000, text and icon #FFFFFF, pause icon.

#### `S7-3/Tick row`
A checkbox line on the self-check. Auto layout horizontal, centre-aligned. The whole row is the tap target and reaches 17 (10 on phones) past the text column on both sides.

| Size | Row height | Box | Box radius | Gap | Text | Row radius |
|---|---|---|---|---|---|---|
| Desktop | 59 | 36 | 10 | 15 | Outfit 24.5 / 32, weight 400, #16181D | 15 |
| Phones | 44 (47 on landscape, where the text wraps to two lines) | 26 | 7 | 10 | 15 / 19.5 | 10 |

| State | Look |
|---|---|
| Not ticked | box: no fill, stroke 2 #1D1F25 (2.5 in the code) |
| Ticked | box: fill #1D1F25, white tick icon, scaled to 106% |
| Hover | row fill #F3F4F6 |
| Focus | box outline 3, #3557C5, 2 outside |

#### `S7-3/Step chip` and `S7-3/Place word tile` (teaching card)
- Step chip: teal disc (#0F6B66) with a white line icon, then a label in Switzer weight 700, #16181D. Desktop disc 56, icon 29, label 26.6, gap 13. Icons: "Ask again" a circular arrow; "Listen" an ear; "Say it back" a tick. Between chips, a right-arrow icon, #9AA0AB, 33.
- Place word tile: fill #E6F1E4, corner radius 20 (12 on phones), clipped. Picture on top, full width, ratio 440 : 394. Label under it, Switzer weight 700, #0C4A47, centred, padding 8 top, 13 bottom.

#### `S7-3/Caption`
The words being said, shown only when the captions button is on (or a sound file is missing). Bar under the call content: fill #16181D at 88%, corner radius 17 (12 on phones), padding 10, 25 (6, 15 on phones). Text Outfit 22.4 / 30 (14 / 19 on phones), #FFFFFF, centred: the speaker's role in weight 700 followed by a colon, then the line in weight 400. Max width 980 on desktop.

#### `S7-3/Time warning`
Pill at the top left of the frame, shown when 30 seconds of the call's 180 are left. Fill #FDF2DF, corner radius 99, drop shadow x 0, y 3, blur 0, #F1CF9A, padding 7, 18. Text "30 seconds left for this call", Outfit 19.6, weight 700, #A3610C. Desktop 274 × 39 at 40, 107.

#### Round buttons at the top right of the frame
Two instances of `Button/Round icon`, on every screen of this stage, above the dimming layer of a sheet. Fill #FFFFFF at 94%, drop shadow x 0, y 3, blur 0, #D5D9E0, icon #1D2433.

| | Desktop | Phone portrait | Phone landscape |
|---|---|---|---|
| Captions button | 51 × 51 at 1288, 107 | 44 × 44 at 263, 93 | 44 × 44 at 602, 66 |
| Sound button | 51 × 51 at 1349, 107 | 44 × 44 at 315, 93 | 44 × 44 at 654, 66 |
| Icon | 28 | 23 | 23 |

| Button | State | Look |
|---|---|---|
| Captions (a rounded rectangle outline with two text lines inside) | Off | as above |
| Captions | On | fill #1D1F25, shadow #000000, icon #FFFFFF |
| Sound | On | speaker with two sound waves |
| Sound | Off | speaker with a cross; fill unchanged |
| Both | Hover, pressed | 8% darker |

### Screens

#### Title (jump id `intro`)
The first screen. The learner taps Listen, hears the narrator, then taps Start.

Desktop 1440 × 900 layer tree:
- **Stage frame** (instance of `Shell/Stage frame`) · 20, 87 · 1400 × 788 · fill #F8F1E1 · corner radius 22 · clips content
  - **Picture** (image) · 20, 87 · 1400 × 788 · `segment-7/assets/scenes/together.webp`, fill (cover). Two young women walking side by side down a bright college corridor, a green name sign "Meera" above one of them, glass wall and garden on the left, doors with signs "Silence", "12", a no-entry sign and "2" on the right.
  - **Captions button** (instance of `Button/Round icon`) · 1288, 107 · 51 × 51
  - **Sound button** (instance of `Button/Round icon`) · 1349, 107 · 51 × 51
  - **Sheet** (instance of `Sheet`) · 20, 87 · 1400 × 788 · fill #16181D at 42% · padding 28 · centres its content
    - **Narrator and card** (frame) · 181, 327 · 1078 × 308 · auto layout horizontal, gap 0, stretch
      - **Narrator** (instance of `Narrator/Tall`) · 181, 327 · 266 × 308 · corner radius 28 top-left and bottom-left, 0 on the right · fill: the lilac room picture `segment-3/src/assets/art/bg-narrator.webp` (cover, anchored 30% across, 40% down) over a linear gradient at 168°, #F6EEFA 0%, #E9E1F6 55%, #DDD5F0 100% · drop shadow x 0, y 18, blur 50, spread −20, #000000 at 60% · clips content. Inside, the narrator figure 399 × 399 at 93, 333: a woman with shoulder-length dark wavy hair, sage-green blazer over a white blouse, small teal pin; she is seen from the head to the waist.
      - **Card** (instance of `Card`, wide) · 447, 327 · 812 × 308 · fill #FFFFFF · corner radius 0 on the left, 28 on the right · drop shadow x 0, y 1, blur 2, #101828 at 6% and x 0, y 18, blur 36, spread −18, #101828 at 45% · auto layout vertical, gap 15, padding 34 top and bottom, 42 left and right
        - **Title** (text) · 489, 361 · 728 × 74 · Switzer 70 / 73.5, weight 750, letter spacing −1.75, #16181D, centred · "Speak in the Gap"
        - **Narration** (text) · 489, 450 · 728 × 72 · Outfit 26.6 / 36, weight 400, #6A7080, centred, two lines · "A real conversation has turns. If you miss something, ask for it again. Listen, then say it back to check you understood."
        - **Listen** (instance of `Button/Primary`, big) · 741, 542 · 224 × 59 · play triangle icon 32, gap 14, "Listen" Outfit 30.8, weight 700, #FFFFFF

States on this screen:

| State | Narration text | Button |
|---|---|---|
| Ready | #6A7080 | "Listen" with play icon, enabled |
| Playing (after Listen; the narrator's mouth moves with the 8.6-second clip) | #3D4250, with `S7-3/Busy bars` (18 × 24) before the first word | "Start", no icon, disabled: fill #E3E6EB, lip #CFD3DA, text #9AA0AB, same 224 × 59 |
| Heard | #3D4250, no bars | "Start", enabled, focused |

Phone portrait 390 × 844: the sheet has 14 padding. The narrator becomes a round picture (head and shoulders) 105 × 105 at 143, 269 with a 3 px white stroke and drop shadow x 0, y 6, blur 18, spread −6, #0E1620 at 55%; it sits half over the card's top edge. Card 322 × 315 at 34, 321, corner radius 16 on all corners, padding 60 top, 24 sides, 19 bottom, gap 9. Title 40 / 42, two lines ("Speak in the" / "Gap"), 274 × 85 at 58, 382. Narration 16 / 21.6, four lines, at 58, 475. Button 140 × 44 at 125, 574, text 17.7, icon 19.

Phone landscape 844 × 390: narrator beside the card as on desktop, 85 × 182 at 214, 127, corner radius 16 on the left. Card 330 × 182 at 300, 127, corner radius 18 on the right, padding 14, 17, gap 6. Title 30 / 31.5, one line. Narration 16 / 21.6, three lines. Button 140 × 44 at 395, 252, text 17.

#### Take turns (jump id `teach`)
Shows the three steps of every call and the four place words the learner will hear. One button.

Desktop 1440 × 900 layer tree:
- **Stage frame** · 20, 87 · 1400 × 788
  - **Picture** (image) · as on the title screen
  - **Captions button**, **Sound button** · as on the title screen
  - **Sheet** (instance of `Sheet`) · fill #16181D at 42%
    - **Card** (instance of `Card`, wide) · 314, 210 · 812 × 542 · corner radius 28 · auto layout vertical, gap 18, padding 34, 42
      - **Title** (text) · 356, 244 · 728 × 48 · Switzer 42 / 48, weight 750, letter spacing −1.05, #16181D, centred · "Take turns"
      - **Steps** (frame) · 356, 310 · 728 × 56 · auto layout horizontal, gap 18, centred
        - **Step 1** (instance of `S7-3/Step chip`) · 383, 310 · 189 × 56 · circular-arrow icon · "Ask again"
        - **Arrow** (icon) · 591, 322 · 33 × 33 · right arrow, #9AA0AB
        - **Step 2** (instance of `S7-3/Step chip`) · 642, 310 · 144 × 56 · ear icon · "Listen"
        - **Arrow** (icon) · 805, 322 · 33 × 33
        - **Step 3** (instance of `S7-3/Step chip`) · 856, 310 · 201 × 56 · tick icon · "Say it back"
      - **Lead** (text) · 356, 384 · 728 × 28 · Outfit 21.7, weight 400, #3D4250, centred · "You will hear these place words:"
      - **Words** (frame) · 356, 431 · 728 × 205 · auto layout horizontal, gap 15, four equal tiles
        - **Tile 1** (instance of `S7-3/Place word tile`) · 356, 431 · 170 × 205 · picture 170 × 153 · label Switzer 23.8 · "just past"
        - **Tile 2** · 542, 431 · "behind"
        - **Tile 3** · 728, 431 · "in front of"
        - **Tile 4** · 914, 431 · "across from"
      - **Continue** (instance of `Button/Primary`, big) · 608, 659 · 224 × 59 · "Continue"

Tile pictures (flat drawings on pale green): "just past" a small orange temple on a dark green line whose arrow ends at a red dot just beyond it; "behind" a grey box with a teal ball half hidden behind it and a dark arrow pointing at the ball; "in front of" a teal ball in front of a grey box with an arrow pointing at the ball; "across from" two small shops facing each other across a road with a double-headed arrow between them.

States on this screen: none. Continue is enabled and focused from the start.

Phone portrait 390 × 844: card 322 × 555 at 34, 176, corner radius 18, padding 19, 24, gap 10. Title 24 / 28. Steps wrap to two rows (gap 8): "Ask again", arrow, "Listen", arrow on the first row; "Say it back" centred on the second; disc 32, icon 17, label 15.3, arrow 19. Lead 14. Words in two columns and two rows, tile 133 × 151 (picture 133 × 119, label 14), gap 8. Button 140 × 44 at 125, 667.

Phone landscape 844 × 390: card 330 × 297 at 257, 69, corner radius 18, padding 14, 17, gap 7. Title 22 / 25. Steps in one row; labels 15. Lead 14. Four tiles in one row, each 69 wide, picture 69 × 62, label 14. Button 140 × 44 at 352, 311.
Note: at this size the step row is too narrow. "Ask again" and "Say it back" wrap to two lines and the three teal discs come out at three different sizes (22, 32 and 20). "in front of" and "across from" wrap to two lines, so those two tiles' labels are 51 high and the other two 32.

#### Start call (jump ids `clinic:setup`, `shop:setup`, `neighbour:setup`)
The first screen of each call: who is calling and one button. On the very first Start call the browser asks for the microphone.

Desktop 1440 × 900 layer tree (clinic, before the microphone has been asked for):
- **Stage frame** · 20, 87 · 1400 × 788
  - **Backdrop** (instance of `S7-3/Backdrop`) · picture `segment-7/stage-3/assets/backgrounds/clinic.webp`
  - **Call dots** (instance of `S7-3/Call dots`) · 671, 110 · 97 × 34
  - **Captions button**, **Sound button** · as on the title screen
  - **Call** (frame) · 20, 87 · 1400 × 788 · auto layout vertical, gap 28, centred both ways · padding 78 top, 56 sides, 34 bottom
    - **Caller** (instance of `S7-3/Caller`, stack) · 599, 245 · 243 × 319
      - **Portrait** (image in a circle) · 601, 245 · 238 × 238 · `segment-7/stage-3/assets/portraits/clinic.webp`
      - **Name** (text) · 599, 496 · 243 × 39 · Switzer 35 / 38.5, weight 750, letter spacing −0.7, #16181D, centred · "City Clinic"
      - **Role** (text) · 599, 539 · 243 × 25 · Outfit 20.3, weight 400, #3D4250, centred · "Receptionist · On the phone"
    - **Setup** (frame) · 356, 592 · 728 × 142 · auto layout vertical, gap 22, centred
      - **Note** (instance of `S7-3/Note`, privacy) · 356, 592 · 728 × 60 · microphone icon 28 at 356, 608 · text two lines
      - **Start call** (instance of `Button/Primary`, big) · 589, 675 · 263 × 59 · telephone handset icon 32, gap 14 · "Start call"

Other states of this layout (desktop; the group is always centred in the frame, so positions move with the note's height):

| State | When | Portrait top-left | Name y | Role y | Note | Button |
|---|---|---|---|---|---|---|
| Privacy note | first call, microphone not yet asked for | 601, 245 | 496 | 539 | privacy, two lines, 728 × 60 at 356, 592 | "Start call" 263 × 59 at 589, 675 |
| Microphone allowed | later calls and retries | 601, 260 | 511 | 554 | "The microphone opens by itself when it is your turn." 504 × 30 at 468, 607 | "Start call" at 589, 660 |
| No microphone | refused, missing, or it failed during a gap | 601, 260 | 511 | 554 | "No microphone. You can say your turns aloud." 449 × 30 at 496, 607 | "Start call" at 589, 660 |
| Asking for the microphone | after the first Start call, while the browser's own prompt is open | 601, 260 | 511 | 554 | asking variant, 643 × 30 at 398, 607 | instance of `Button/Ghost` "Continue without the microphone" 484 × 59 at 478, 660, Outfit 26.6, weight 700, #16181D |

Per call:

| Jump id | Dots | Name | Role line | Portrait | Backdrop | Status pill |
|---|---|---|---|---|---|---|
| `clinic:setup` | current, to come, to come | "City Clinic" | "Receptionist · On the phone" | `portraits/clinic.webp`: a young woman with a dark ponytail, a headset with microphone, lilac shirt and a lanyard, sitting at a desk, pale green wall | `backgrounds/clinic.webp`: blurred clinic reception in pale greens and creams | "City Clinic" |
| `shop:setup` | done, current, to come | "The shop" | "Supervisor · At work" | `portraits/shop.webp`: a smiling man with short dark hair in a dark teal polo shirt with a "Supervisor" badge, shop shelves behind | `backgrounds/shop.webp`: blurred shop interior in creams and soft green | "The shop" |
| `neighbour:setup` | done, done, current | "Your neighbour" | "Neighbour · At her gate" | `portraits/neighbour.webp`: an older woman with grey hair in a bun and a red bindi, sage-green sari over a teal blouse, standing in front of a wooden door with a plant beside it | `backgrounds/neighbour.webp`: blurred house front in creams and soft greens | "Your neighbour" |

Phone portrait 390 × 844: one centred column, padding 64 top, 16 sides, 18 bottom. Caller (stack) at the top: portrait 161 at 115, 146; name at y 314; role at y 340. The rest of the frame (y 370 to 792) holds the setup group, centred: note 14 / 19, three lines, 318 wide at 36, 524, icon 18; "Start call" 151 × 44 at 119, 594, text 17.7, icon 19.

Phone landscape 844 × 390: two columns for every call screen. Left column 144 wide from x 155: caller (side) with portrait 84 at 185, 162, name at y 251, role (two lines) at y 276. Right column 373 wide from x 316: note 14 / 19, three lines, 296 wide at 355, 174; "Start call" 145 × 44 at 430, 240. Frame padding 44 top, 17 sides, 10 bottom; column gap 17.

Asking for the microphone on the phones: same layout, with the note in teal (two lines) and the ghost button in place of Start call. Phone portrait: note 318 × 38 at 36, 533 (busy bars 18 × 13); "Continue without the microphone" 278 × 44 at 56, 584, text 15.3. Phone landscape: note 296 × 38 at 355, 184; button 273 × 44 at 366, 231, text 15.

#### The other person speaks (reached from `<call>:setup` by Start call; also between and after the gaps)
Shown three times in each call: the opening line, the answer after gap 1, and the closing line after gap 2. Nothing to tap; it moves on when the clip ends. It has no jump id of its own: the dev menu counts the opening line under `<call>:setup`, the answer under `<call>:gap1` and the closing line under `<call>:gap2`. To open it, jump to `<call>:setup` and tap Start call.

Desktop 1440 × 900 layer tree (shop, captions off):
- **Stage frame**, **Backdrop**, **Call dots**, **Captions button**, **Sound button** · as on Start call
- **Call** (frame) · auto layout vertical, gap 28, centred
  - **Caller** (instance of `S7-3/Caller`, stack) · portrait 601, 228 · 238 × 238; name y 479; role y 523
  - **Speaking** (frame) · 510, 576 · 420 × 175 · auto layout vertical, gap 17, centred
    - **Waveform** (instance of `S7-3/Waveform`) · 510, 576 · 420 × 133
    - **State** (text) · 621, 725 · 198 × 25 · Outfit 20.3, weight 400, #3D4250, centred · "Supervisor is speaking"

With captions on, the whole group moves up 25 and a caption is added:
- **Caller** · portrait 601, 203; name y 454; role y 497
- **Speaking** · 510, 550
- **Caption** (instance of `S7-3/Caption`) · 303, 753 · 833 × 50 · "Supervisor:" bold, then "Put the boxes behind the counter and the bags in front of the door."

Per call (state line, and the three lines the person says, which appear only in the caption):

| Call | State line | Opening | Answer after gap 1 | Closing after gap 2 |
|---|---|---|---|---|
| Clinic | "Receptionist is speaking" | "Hello, this is City Clinic. Your appointment is on Thursday at ten-thirty with Doctor Rao, room fourteen." | "Ten-thirty. Half past ten." | "That's right. Please come ten minutes early." |
| Shop | "Supervisor is speaking" | "Put the boxes behind the counter and the bags in front of the door." | "The boxes, behind the counter. The bags, in front of the door." | "Yes. Thank you." |
| Neighbour | "Neighbour is speaking" | "The medical shop is just past the temple, across from the bank." | "The temple. Just past the temple." | "That's it." |

States on this screen: the waveform moves with the voice. Captions button on or off. If the page is hidden while someone speaks, the Paused card appears (below).

Phone portrait 390 × 844: caller (stack) at the top as on Start call. Waveform 241 × 76 at 74, 505, state line 13 px at y 591. Caption pinned at the bottom of the frame, full width: 318 × 50 at 36, 756, two lines, text 14 / 19.

Phone landscape 844 × 390: two columns. Caller (side) on the left (portrait 84 at 185, 170). Waveform 200 × 64 at 403, 161, state line at y 232. Caption across the right column at the bottom: 373 × 50 at 316, 318.

#### The gap: the learner's turn (jump ids `clinic:gap1`, `clinic:gap2`, `shop:gap1`, `shop:gap2`, `neighbour:gap1`, `neighbour:gap2`)
The other person has stopped. The microphone opens by itself 0.2 seconds later and the learner speaks. The turn ends when the learner taps Done, or by itself after 8 seconds (5 on the green ring, 3 on the amber ring).

Desktop 1440 × 900 layer tree (clinic, gap 1, recording):
- **Stage frame**, **Backdrop**, **Call dots**, **Captions button**, **Sound button** · as on Start call
- **Call** (frame) · auto layout vertical, gap 28, centred
  - **Caller** (instance of `S7-3/Caller`, stack) · portrait 601, 166 · 238 × 238; name 599, 416; role 599, 460
  - **Gap** (frame) · 76, 513 · 1288 × 311 · auto layout vertical, gap 18, centred
    - **Prompt** (text) · 511, 513 · 419 × 48 · Switzer 42 / 48, weight 750, letter spacing −0.84, #16181D, centred · "Ask for the time again."
    - **Row** (frame) · 76, 579 · 1288 × 182 · three columns: empty, the ring (182), the Done button; gap 34; the ring is exactly on the frame's centre line
      - **Mic ring** (instance of `S7-3/Mic ring`, recording) · 629, 579 · 182 × 182 · disc 135 at 653, 603 · icon 77
      - **Done** (instance of `Button/Ghost`) · 845, 641 · 140 × 59 · "Done" Outfit 26.6, weight 700, #16181D
    - **Status** (instance of `S7-3/Mic status line`) · 614, 779 · 212 × 44 · red dot 17, "Recording · 4"

States on this screen: the four states of `S7-3/Mic ring` (see the component). Status line sizes on desktop: "Get ready" 156 × 44 at 642, 779; "Recording · 4" 212 × 44 at 614, 779; "Say it aloud · 4" 199 × 44 at 620, 779; "A little more time · 3" 286 × 44 at 577, 779 (with the dot). Done is disabled while "Get ready" shows (fill #E3E6EB, lip #CFD3DA, text #9AA0AB) and takes the keyboard focus (outline 3, #3557C5) as soon as the turn is live.

A failed gap: when the microphone was allowed but does not open, the screen stays on "Get ready" for up to 2.5 seconds, then goes on as "Say it aloud" with the dark disc. Nothing is recorded. The gap is kept as an error, not as silence: on the review the learner's turn reads "You: No recording here", the self-check does not show the "That's OK…" line, and later Start call screens show the "No microphone" note.

No microphone at all (refused or missing): every gap opens straight in the "Say it aloud" state.

Per gap:

| Jump id | Prompt | Prompt box on desktop |
|---|---|---|
| `clinic:gap1` | "Ask for the time again." | 419 × 48 at 511, 513 |
| `clinic:gap2` | "Say it back." | 215 × 48 at 613, 513 |
| `shop:gap1` | "Ask them to speak slowly." | 490 × 48 at 475, 513 |
| `shop:gap2` | "Say it back." | 215 × 48 at 613, 513 |
| `neighbour:gap1` | "Ask for the place you missed." | 549 × 48 at 446, 513 |
| `neighbour:gap2` | "Say it back." | 215 × 48 at 613, 513 |

Phone portrait 390 × 844: caller (stack) at the top. Gap group centred in the rest: prompt 24 / 28 at y 443; ring 132 × 132 at 129, 487; Done moves under the ring, 88 × 44 at 151, 633 (text 15.3); status line 125 × 26 at 133, 693. Gaps 16 between prompt, row and status; 14 between ring and Done.

Phone landscape 844 × 390: two columns. Caller (side) on the left. Right column: prompt 22 / 25 at 393, 153; ring 96 × 96 at 455, 184; Done to the right of it, 88 × 44 at 564, 210; status line 113 × 20 at 446, 286. Gaps 6.

#### Review: your call, then the model (jump ids `clinic:review`, `shop:review`, `neighbour:review`)
After the closing line. Two players: first the learner's own call, then the model. The model player is locked until the learner's call has been heard to the end or skipped with Next.

Desktop 1440 × 900 layer tree (clinic, first step, nothing playing):
- **Stage frame**, **Backdrop**, **Call dots**, **Captions button**, **Sound button** · as on Start call
- **Call** (frame) · two columns: 348 wide from x 76, and 898 wide from x 466; column gap 42; centred vertically
  - **Caller** (instance of `S7-3/Caller`, side) · portrait 166, 379 · 168 × 168; name 128, 559 · 243 × 39; role 128, 603
  - **Review** (frame) · 466, 345 · 898 × 290 · auto layout vertical, gap 20
    - **Players** (frame) · 466, 345 · 898 × 118 · auto layout horizontal, gap 20
      - **Your call** (instance of `S7-3/Player`, current step) · 466, 345 · 439 × 118
        - **Play** (button) · 490, 366 · 76 × 76 · play icon 35
        - **Title** (text) · 585, 367 · Switzer 24.5, weight 700 · "Listen to your call"
        - **Turn lanes** · 585, 410 · 297 × 29 · pills 55 × 12 at x 585, 645, 706, 766, 826; upper lane y 410, lower lane y 426
      - **The model** (instance of `S7-3/Player`, not current, play disabled) · 925, 345 · 439 × 118
        - **Play** · 948, 366 · 76 × 76 · **Title** · 1044, 367 · "Hear the model" · **Turn lanes** · 1044, 410
    - **Turn line** (text) · 466, 482 · 898 × 69 · Outfit 24.5 / 34, #16181D, centred · empty until something plays
    - **Next** (instance of `Button/Ghost`) · 828, 575 · 173 × 59 · "Next" then a right-arrow icon 28

States on this screen:

| State | What changes |
|---|---|
| Step 1, idle | "Your call" card is the current step; the model's play button is disabled; button "Next" |
| Step 1, playing | play icon becomes pause; the pill of the turn being played is dark with a white outline, earlier pills stay dark; the turn line shows who is speaking |
| Step 2 (after the learner's call ends, or Next) | "The model" card is the current step and its play button is enabled and focused; "Your call" card becomes the faded one but can still be played; button "Continue" then the arrow, 226 × 59 at 802, 575 |
| Step 2, playing | as step 1, in the model card |
| After the model ends, or Continue | the self-check opens |

Tapping a playing player pauses it; tapping again resumes. Starting one player stops the other.

Turn line while playing (label in weight 700, text in weight 400):

| Player | Turn | Turn line |
|---|---|---|
| Either | 1, 3, 5 (the other person) | the role alone, for example "Receptionist"; with captions on, the role, a colon and the line, for example "Receptionist: Hello, this is City Clinic. Your appointment is on Thursday at ten-thirty with Doctor Rao, room fourteen." (two lines) |
| Your call | 2, 4, recorded | "You" while the learner's own recording plays |
| Your call | 2, 4, nothing recorded (no microphone, or it failed) | "You: No recording here", held for 1.4 seconds |
| Your call | 2, 4, recorded but silent | "You: A quiet gap", held for 1.4 seconds |
| The model | 2, 4 | "Model:" and the model line, always shown as text |

Model lines:

| Call | Turn 2 | Turn 4 |
|---|---|---|
| Clinic | "Model: Sorry, what time, please?" | "Model: Thursday at ten-thirty, room fourteen. Thank you." |
| Shop | "Model: Could you speak slowly, please?" | "Model: The boxes behind the counter, the bags in front of the door." |
| Neighbour | "Model: Sorry, past the what?" | "Model: Just past the temple, across from the bank. Thank you." |

The three calls differ only in the caller, the backdrop, the dots and these lines.

Phone portrait 390 × 844: caller becomes a row at the top (portrait 64 at 79, 146, name and role to its right, left-aligned). Players stack: "Your call" 318 × 72 at 36, 375, "The model" 318 × 72 at 36, 457, gap 10. Turn line 15 / 21 at y 540 (42 high). Button 44 high, centred, at y 597 ("Continue" 130 wide).

Phone landscape 844 × 390: two columns. Caller (side) on the left. Right column: the two players side by side, 183 × 82 each, at 316, 138 and 507, 138, gap 8; "Listen to your call" wraps to two lines; turn line 15 / 21 at y 228; button 44 high at y 277.

#### Self-check (jump ids `clinic:check`, `shop:check`, `neighbour:check`)
The learner ticks what they did. Nothing is scored and Next is always open.

Desktop 1440 × 900 layer tree (clinic, nothing ticked):
- **Stage frame**, **Backdrop**, **Call dots**, **Captions button**, **Sound button** · as on Start call
- **Call** (frame) · two columns as on the review
  - **Caller** (instance of `S7-3/Caller`, side) · portrait 166, 379; name 128, 559; role 128, 603
  - **Check card** (frame) · 466, 252 · 898 × 475 · fill #FFFFFF · corner radius 28 · drop shadow x 0, y 3, blur 0, #DCCFB2 · auto layout vertical, gap 15, padding 27, 31
    - **Lead** (text) · 497, 278 · 837 × 35 · Switzer 26.6, weight 700, letter spacing −0.27, #16181D, left · "Listen to your call. Now listen to the model."
    - **Players** (frame) · 497, 329 · auto layout horizontal, gap 13
      - **Your call** (instance of `S7-3/Mini play button`) · 497, 329 · 179 × 53 · "Your call"
      - **The model** (instance of `S7-3/Mini play button`) · 688, 329 · 198 × 53 · "The model"
    - **Ticks** (frame) · 497, 397 · 837 × 183 · auto layout vertical, gap 4
      - **Tick 1** (instance of `S7-3/Tick row`) · row 479, 397 · 871 × 59 · box 497, 408 · text 548, 411 · "I said 'Sorry' or 'please'."
      - **Tick 2** · row y 460 · "I asked for what I missed."
      - **Tick 3** · row y 522 · "I said it back to check."
    - **Feedback** (text) · 497, 596 · 837 × 30 · Outfit 22.4 / 30, weight 600 · empty until a box is ticked
    - **Actions** (frame) · 497, 642 · 837 × 59 · auto layout horizontal, gap 20, right-aligned
      - **Try this call again** (instance of `Button/Ghost`) · 851, 642 · 329 × 59 · circular-arrow icon 28 then "Try this call again"
      - **Next** (instance of `Button/Primary`) · 1200, 642 · 133 × 59 · "Next"

States on this screen:

| State | What changes |
|---|---|
| Nothing ticked | feedback line empty (its 30 px of height stays) |
| All three ticked | "Well done. You asked, listened and checked." in #136C3E |
| Some ticked, but not the third | "Saying it back is the last step. It shows you understood." in #3D4250 |
| The third ticked, but not all | "Keep practising these three steps." in #3D4250 |
| A player is playing | that mini button turns dark with a pause icon; no turn line on this screen |
| A gap was measured as silent | an extra box between the feedback line and the buttons: 837 × 55, fill #FDF2DF, corner radius 15, padding 12, 20, text Outfit 22.4 / 30, weight 600, #A3610C: "That's OK. Listen to the model, then try this call again." The card grows to 898 × 546 at 466, 217; lead y 243, mini buttons y 294, feedback y 561, the box y 607, buttons y 677 |
| The retry has been used for this call | "Try this call again" is not there; Next stays at the right |
| Last call (`neighbour:check`) | the primary button reads "Finish", 147 × 59 at 1186, 642, and the retry button sits at 837, 642 |

The three calls share all the words on this screen.

Phone portrait 390 × 844: caller row at the top as on the review. Card 318 × 357 at 36, 330, corner radius 16, padding 16, gap 10. Lead 16, two lines. Mini buttons 44 high ("Your call" 115 wide, "The model" 128 wide). Tick rows 44 high, box 26, text 15. Feedback 14 / 19. The two buttons share the width equally, 137 × 44 each, at 52, 626 and 201, 626. With the "That's OK…" box the card is 318 × 439 at 36, 289.
Note: on phone portrait the label and icon of "Try this call again" are wider than its 137 px button; the icon starts 4 px outside the button's left edge.

Phone landscape 844 × 390: two columns, caller (side) on the left. The card (373 × 220 at 316, 119, corner radius 16, padding 10, 14) is itself two columns: the three tick rows on the left (160 wide, text wraps to two lines, rows 47 high) with the feedback line under them; on the right a column 173 wide with "Your call", "The model", "Try this call again" and "Next" stacked, each 173 × 44, gap 6. The lead line is not shown. The "That's OK…" box runs across the bottom of the card, 345 × 53, and the card grows to 373 × 285 at 316, 87.
Note: in that taller state the card's top-right corner runs under the two round buttons (602 to 698, y 66 to 110) and its top edge under the dots pill.

#### Well done (jump id `done`)
After Finish on the third call. Replay starts the stage again; Continue goes back to the learning path.

Desktop 1440 × 900 layer tree:
- **Stage frame** · 20, 87 · 1400 × 788
  - **Picture** (image) · the corridor picture, as on the title screen
  - **Captions button**, **Sound button**
  - **Sheet** (instance of `Sheet`) · fill #16181D at 42%
    - **Card** (instance of `Card`) · 398, 304 · 644 × 355 · corner radius 28 · auto layout vertical, gap 15, padding 34, 42
      - **Dots** (instance of `S7-3/Call dots`, on card) · 671, 337 · 97 × 34 · three green dots
      - **Title** (text) · 440, 387 · 560 × 48 · Switzer 42 / 48, weight 750, letter spacing −1.05, #16181D, centred · "Well done"
      - **Recap** (frame) · 440, 451 · 560 × 43 · auto layout horizontal, gap 18, centred · Switzer 32.2, weight 700, #16181D
        - "Ask" · 522, 451 — arrow icon 40, #9AA0AB · 597, 452 — "Listen" · 656, 451 — arrow · 764, 452 — "Check" · 823, 451
      - **Lead** (text) · 440, 509 · 560 × 36 · Outfit 26.6 / 36, weight 400, #3D4250, centred · "You practised three turns in every call."
      - **Actions** (frame) · 440, 566 · auto layout horizontal, gap 20, centred
        - **Replay** (instance of `Button/Ghost`) · 518, 566 · 199 × 59 · circular-arrow icon 28 then "Replay"
        - **Continue** (instance of `Button/Primary`) · 737, 566 · 186 × 59 · "Continue", focused

Phone portrait 390 × 844: card 322 × 220 at 34, 343, corner radius 18. Title 24 / 28; recap 18.5 with arrows 23; lead 16; buttons 44 high ("Replay" 114 wide, "Continue" 107 wide).

Phone landscape 844 × 390: card 300 × 214 at 272, 111, corner radius 18. Title 22 / 25; recap 17; lead 16, two lines; buttons 44 high.

#### Time ran out (no jump id; any call screen from the opening line to the self-check, after 180 seconds)
A card over the call's washed backdrop. The dots and the call content are hidden; the round buttons stay.

- **Sheet** (instance of `Sheet`) · fill #16181D at 42%
  - **Card** (instance of `Card`) · desktop 644 × 282 at 398, 340
    - **Title** (text) · 440, 373 · Switzer 42 / 48, weight 750, centred · "Let’s try this call again"
    - **Lead** (text) · 440, 437 · 560 × 72 · Outfit 26.6 / 36, #3D4250, centred, two lines · "Time ran out for this call. It starts again from the beginning."
    - **Try again** (instance of `Button/Primary`, big) · 608, 530 · 224 × 59 · "Try again"

Phone portrait: card 322 × 174 at 34, 366. Phone landscape: card 300 × 155 at 272, 141. Thirty seconds before this, the `S7-3/Time warning` pill appears at the top left of the frame.

The time warning pill on the phones is 182 × 25, text 13: at 31, 93 on phone portrait and at 146, 66 on phone landscape.
Note: on phone portrait the pill (x 31 to 213) is drawn on top of the dots pill (x 163 to 227) at the same height and covers most of it.

#### Paused (no jump id; when the page is hidden during a call)
A layer over everything in the frame, including the round buttons: fill #16181D at 70%. Card (instance of `Card`) · desktop 644 × 195 at 398, 383 · "Paused" (Switzer 42 / 48, weight 750, at 440, 417) · instance of `Button/Primary`, big, "Continue", 224 × 59 at 608, 486. Sound stops and any recording in progress is thrown away; after Continue an interrupted turn starts again with its full time.

Phone portrait: card 322 × 122 at 34, 392, title 24 / 28, button 140 × 44. Phone landscape: card 300 × 105 at 272, 165, title 22 / 25, button 140 × 44.

### All the words

Top bar: "Back" · "Speak in the Gap" · status "Story", "City Clinic", "The shop", "Your neighbour", "Done".

Launch cover: "Stage 3" · "Speak in the Gap".

Title: "Speak in the Gap" · "A real conversation has turns. If you miss something, ask for it again. Listen, then say it back to check you understood." · "Listen" · "Start".

Take turns: "Take turns" · "Ask again" · "Listen" · "Say it back" · "You will hear these place words:" · "just past" · "behind" · "in front of" · "across from" · "Continue".

Start call: "Your voice is recorded on this device only, so you can hear your own call. Nobody else can hear it." · "The microphone opens by itself when it is your turn." · "No microphone. You can say your turns aloud." · "Start call" · "Allow the microphone, so you can hear your call afterwards." · "Continue without the microphone".

| | Clinic | Shop | Neighbour |
|---|---|---|---|
| Name | "City Clinic" | "The shop" | "Your neighbour" |
| Role line | "Receptionist · On the phone" | "Supervisor · At work" | "Neighbour · At her gate" |
| While speaking | "Receptionist is speaking" | "Supervisor is speaking" | "Neighbour is speaking" |
| Opening (heard; text in captions) | "Hello, this is City Clinic. Your appointment is on Thursday at ten-thirty with Doctor Rao, room fourteen." | "Put the boxes behind the counter and the bags in front of the door." | "The medical shop is just past the temple, across from the bank." |
| Gap 1 prompt | "Ask for the time again." | "Ask them to speak slowly." | "Ask for the place you missed." |
| Answer | "Ten-thirty. Half past ten." | "The boxes, behind the counter. The bags, in front of the door." | "The temple. Just past the temple." |
| Gap 2 prompt | "Say it back." | "Say it back." | "Say it back." |
| Closing | "That's right. Please come ten minutes early." | "Yes. Thank you." | "That's it." |
| Model, turn 2 | "Sorry, what time, please?" | "Could you speak slowly, please?" | "Sorry, past the what?" |
| Model, turn 4 | "Thursday at ten-thirty, room fourteen. Thank you." | "The boxes behind the counter, the bags in front of the door." | "Just past the temple, across from the bank. Thank you." |

Gap: "Get ready" · "Recording · 5" (then 4, 3, 2, 1) · "Say it aloud · 5" (then 4, 3, 2, 1) · "A little more time · 3" (then 2, 1) · "Done".

Review: "Listen to your call" · "Hear the model" · "Next" · "Continue" · turn-line labels "You", "Model", and the role ("Receptionist", "Supervisor", "Neighbour") · "No recording here" · "A quiet gap".

Self-check: "Listen to your call. Now listen to the model." · "Your call" · "The model" · "I said 'Sorry' or 'please'." · "I asked for what I missed." · "I said it back to check." · "Well done. You asked, listened and checked." · "Saying it back is the last step. It shows you understood." · "Keep practising these three steps." · "That's OK. Listen to the model, then try this call again." · "Try this call again" · "Next" · "Finish".

Time: "30 seconds left for this call" · "Let’s try this call again" · "Time ran out for this call. It starts again from the beginning." · "Try again".

Paused: "Paused" · "Continue".

Well done: "Well done" · "Ask" · "Listen" · "Check" · "You practised three turns in every call." · "Replay" · "Continue".

Caption when a sound file is missing: the line, followed by "(no sound file: text shown instead)" at 70% opacity.

### Motion

| What | When | How |
|---|---|---|
| Launch cover | arriving from the learning path | as `Launch cover`: words drift up 28 and fade (300 ms), then the black cover lifts into the top bar (600 ms) |
| Sheet (title, teaching, time ran out, end, paused) | when it appears | fade in, 200 ms, ease |
| Narrator's mouth and gestures | while the title narration plays (8.6 s) | follows the clip |
| Busy bars | narration playing; waiting for the microphone prompt | each bar 35% → 100% → 35% height, 900 ms, ease-in-out, repeating; bars start 150 ms apart |
| Backdrop | changing between the corridor and a call's place, or between calls | cross-fade, 500 ms, ease |
| Caller | a new call appears | fade in and scale 97% → 100%, 260 ms, ease-out |
| Portrait size | stack ↔ side layout | width change, 300 ms, ease |
| Waveform bars | while someone speaks | height follows loudness; each change eases over 90 ms, linear |
| Gap block | the learner's turn opens | fade in and rise 8 px, 220 ms, ease-out |
| Microphone opens | 200 ms after the speaker ends | "Get ready" → "Recording" (or → "Say it aloud" after at most 2.5 s) |
| Disc colour | state change | 200 ms, ease |
| Disc pulse | recording | scale 100% → 104.5% → 100%, 1.6 s, ease-in-out, repeating |
| Status dot | recording | 100% ↔ 25% opacity, 1 s per cycle, hard steps |
| Green ring | turn live | fills clockwise in 5 s, linear |
| Amber ring | after the green ring | fills clockwise in 3 s, linear; the turn then ends |
| Turn pills | review playback | colour change, 150 ms, ease |
| "No recording here" / "A quiet gap" | review playback of a turn with no clip | held 1.4 s |
| Tick box | ticking | fill 120 ms, scale to 106% 120 ms, ease |
| Buttons | hover and press | 8% darker over 100 ms; buttons never move |
| Reduced motion | system setting | no caller entrance, no gap rise, no busy-bar bounce, no disc pulse, no backdrop fade, no waveform easing, no tick scale; the rings and countdown still run |

### How the screens connect

| From | What the learner does (or what ends) | To |
|---|---|---|
| Learning path | opens Stage 3 | Launch cover, then Title |
| Title, ready | taps "Listen" | Title, playing |
| Title, playing | the narration ends | Title, heard |
| Title, heard | taps "Start" | Take turns |
| Take turns | taps "Continue" | Clinic: start call |
| Start call (first time) | taps "Start call" | Start call, asking for the microphone |
| Asking for the microphone | allows or blocks in the browser's prompt, or taps "Continue without the microphone" | The other person speaks (opening) |
| Start call (later) | taps "Start call" | The other person speaks (opening) |
| Speaking, opening | the clip ends | Gap 1 |
| Gap 1 | taps "Done", or 8 seconds pass | Speaking, answer |
| Speaking, answer | the clip ends | Gap 2 |
| Gap 2 | taps "Done", or 8 seconds pass | Speaking, closing |
| Speaking, closing | the clip ends | Review, step 1 |
| Review, step 1 | plays "Listen to your call" to the end, or taps "Next" | Review, step 2 |
| Review, step 2 | plays "Hear the model" to the end, or taps "Continue" | Self-check |
| Self-check | taps "Try this call again" (once per call) | Start call of the same call |
| Self-check (clinic, shop) | taps "Next" | Start call of the next call |
| Self-check (neighbour) | taps "Finish" | Well done |
| Any screen from the opening line to the self-check | 180 seconds pass | Time ran out |
| Time ran out | taps "Try again" | Start call of the same call |
| Speaking, gap, or playback | the page is hidden | Paused |
| Paused | taps "Continue" | the screen it was on |
| Well done | taps "Replay" | Title |
| Well done | taps "Continue" | Segment 7 learning path, with Stage 3 marked done |
| Any screen | taps "Back" | Segment 7 learning path |

### Pictures and sounds used

| What it shows | File path in the repository | Size in pixels | Where it is used |
|---|---|---|---|
| Two women walking down a college corridor | `segment-7/assets/scenes/together.webp` | 1672 × 941 | Title, Take turns, Well done (behind the sheet) |
| Narrator's lilac room | `segment-3/src/assets/art/bg-narrator.webp` | 1672 × 941 | Behind the narrator beside the title card |
| Narrator figure (body, eyes and mouth shapes as separate layers) | `segment-3/assets/narrator/` (`body.png`, `eyes_open.png`, `eyes_half.png`, `eyes_closed.png`, `mouth_X.png`, `mouth_A.png` … `mouth_H.png`) | 1254 × 1254 each | Title |
| Clinic reception, blurred | `segment-7/stage-3/assets/backgrounds/clinic.webp` | 640 × 360 | Backdrop of the clinic call |
| Shop interior, blurred | `segment-7/stage-3/assets/backgrounds/shop.webp` | 640 × 360 | Backdrop of the shop call |
| House front, blurred | `segment-7/stage-3/assets/backgrounds/neighbour.webp` | 640 × 360 | Backdrop of the neighbour call |
| Receptionist with headset | `segment-7/stage-3/assets/portraits/clinic.webp` | 560 × 560 | Caller, clinic |
| Shop supervisor | `segment-7/stage-3/assets/portraits/shop.webp` | 560 × 560 | Caller, shop |
| Older neighbour in a sari | `segment-7/stage-3/assets/portraits/neighbour.webp` | 560 × 560 | Caller, neighbour |
| "just past": arrow passing a temple | `segment-7/stage-3/assets/teach/just-past.webp` | 440 × 394 | Take turns |
| "behind": ball behind a box | `segment-7/stage-3/assets/teach/behind.webp` | 440 × 394 | Take turns |
| "in front of": ball in front of a box | `segment-7/stage-3/assets/teach/in-front-of.webp` | 440 × 394 | Take turns |
| "across from": two shops across a road | `segment-7/stage-3/assets/teach/across-from.webp` | 440 × 394 | Take turns |
| Narration, 8.6 s | `segment-7/stage-3/assets/audio/intro.mp3` | sound | Title, after Listen |
| Clinic: opening 8.7 s, answer 2.9 s, closing 2.8 s | `segment-7/stage-3/assets/audio/A_open.mp3`, `A_reply.mp3`, `A_close.mp3` | sound | Clinic call, and both review players |
| Clinic: model lines 1.7 s, 3.6 s | `segment-7/stage-3/assets/audio/A_model1.mp3`, `A_model2.mp3` | sound | "Hear the model" |
| Shop: opening 3.7 s, answer 4.8 s, closing 1.2 s | `segment-7/stage-3/assets/audio/B_open.mp3`, `B_reply.mp3`, `B_close.mp3` | sound | Shop call, and both review players |
| Shop: model lines 1.7 s, 3.6 s | `segment-7/stage-3/assets/audio/B_model1.mp3`, `B_model2.mp3` | sound | "Hear the model" |
| Neighbour: opening 3.3 s, answer 2.6 s, closing 0.8 s | `segment-7/stage-3/assets/audio/C_open.mp3`, `C_reply.mp3`, `C_close.mp3` | sound | Neighbour call, and both review players |
| Neighbour: model lines 1.3 s, 3.6 s | `segment-7/stage-3/assets/audio/C_model1.mp3`, `C_model2.mp3` | sound | "Hear the model" |
| The learner's own voice | recorded in the browser, never saved | sound | "Listen to your call", turns 2 and 4 |

All icons are drawn in the page (24 × 24 grid, 2.4 stroke, round caps and joins): chevron-left, speech bubble, captions, speaker, speaker with cross, microphone, play, pause, tick, circular arrow, ear, telephone handset, right arrow.

## 11. Stage 4 · Words Around the Word

The learner reads five sentences, each with one unfamiliar word in bold, and chooses one of three meanings using the words around it. There are two tries; highlighting clue words is offered and never judged. The stage ends with a library of ten words, each with a picture and a sound, which can also be opened by itself from the learning path.

Page address: `segment-7/stage-4/index.html` (the library alone: `segment-7/stage-4/index.html?view=library`). The stage frame is 1400 × 788 at 20, 87 on desktop, 350 × 742 at 20, 82 on phone portrait and 569 × 320 at 138, 58 on phone landscape. There is no picture behind this stage: the frame is plain cream, and there are no round buttons at its top right.

Top bar on this page (instance of `Shell/Top bar`):

| Part | Desktop 1440 × 900 | Phone portrait 390 × 844 | Phone landscape 844 × 390 |
|---|---|---|---|
| `Shell/Back button`, chevron-left icon 20 and "Back", links to the learning path | 28, 14 · 86 × 44 | 12, 14 · 44 × 44, icon only | 14, 8 · 86 × 36 |
| `Shell/Place pill`, filled speech-bubble icon 20 and "Words Around the Word" | 608, 16 · 225 × 40 | 83, 16 · 225 × 40 | 310, 10 · 225 × 32 |
| `Shell/Status pill` | right edge at 1412, y 21, height 30 | hidden | right edge at 830, y 11, height 30 |

Status pill text: "Story" on the teaching card; "Sentence 1 of 5" … "Sentence 5 of 5" on the sentence screens and on the "look again" card; "Word library" in the library (108 wide on desktop); "Done" on the end card.

Arriving from the learning path shows an instance of `Launch cover` first, with the small line "Stage 4" and the title "Words Around the Word".

### Colours and styles this stage adds

| Name | Value | Where it is used |
|---|---|---|
| S7-4/Cream | #F8F1E1 | Fill of the stage frame on every screen; fill of the example box on the teaching card |
| S7-4/Lip | #DCCFB2 | Hard drop shadow (x 0, y 3, blur 0) under every card on this stage: dots pill, meaning cards, teaching card and the narrator panel joined to it, end card, word cards, example picture |
| S7-4/Teal | #0F6B66 | Clue underline, clue note, example underline and arrow, sound button while playing |
| S7-4/Teal lip | #08403D | Lip of a sound button while playing |
| S7-4/Teal glow | #0F6B66 at 22% | Flash behind the clue words after a first wrong choice |
| S7-4/Teal ring | #0F6B66 at 18% | Pulsing ring round a sound button while playing |
| S7-4/Mark | #FFE14D | The learner's own highlight behind a word |
| S7-4/Right | fill #DCF6E6, lip #9FD8B6, text and key #136C3E | Correct meaning card and "Yes…" feedback |
| S7-4/Not this one | fill #EEF0F3, lip #D5D9E0, label #5D6472, key #9AA0AB, tag #A3610C | A wrong meaning card |
| S7-4/Hint | fill #FDF2DF, text #A3610C | Feedback after a first wrong choice |
| S7-4/Info | fill #E9ECF1, text #16181D | Feedback when the meaning is given |
| S7-4/Picture back | #E6F1E4 | Behind each library picture |
| S7-4/Dot to come | #CFD3DA | A sentence dot not yet reached |
| S7-4/Green | #2FAE62 | A finished sentence dot |
| S7-4/Dark | #1D1F25, lip #000000 | Sound buttons, option keys, current dot ring |
| Disabled round button | fill #E3E6EB, lip #CFD3DA, icon #9AA0AB | A sound button with no sound file |
| Text colours | #16181D (sentence, titles, labels), #3D4250 (secondary text), #6A7080 ("You can skip this.") | |

Fonts: Switzer for the sentence, titles, library words and option keys; Outfit for everything else.

Four marks that must stay different: the target word is bold only (no colour, no underline); the learner's highlights are yellow behind dark text; the expected clues get a teal underline; a chosen meaning gets a tag with an icon and words on its card.

### Components this stage adds

#### `S7-4/Sentence dots`
Five dots, one per sentence, in a pill centred at the top of the frame on the sentence screens and behind the "look again" card. They show which sentences are finished and which is in hand; they say nothing about right or wrong.

- Pill: auto layout horizontal, fill #FFFFFF, corner radius 99, drop shadow x 0, y 3, blur 0, #DCCFB2.

| Size | Pill | Padding | Gap | Dot |
|---|---|---|---|---|
| Desktop | 149 × 34 at 646, 110 | 10 top/bottom, 15 left/right | 11 | 15 |
| Phone portrait | 98 × 24 at 146, 96 | 7, 10 | 7 | 10 |
| Phone landscape | 98 × 24 at 373, 66 | 7, 10 | 7 | 10 |

| Dot state | Look |
|---|---|
| To come | fill #CFD3DA |
| In hand | fill #FFFFFF, inner shadow spread 4 (3 on phones) #1D1F25, which reads as a dark ring |
| Done | fill #2FAE62 |

A sentence's dot turns green the moment it is settled (correct, or meaning given), before Continue is tapped. So on `<id>:ask` and `<id>:hint` the dot is "in hand", and on `<id>:done` and `<id>:shown` it is "done" with no dot in hand.

#### `S7-4/Sentence`
The sentence itself, as the main thing on the screen. Switzer weight 500, letter spacing −1.5%, #16181D, left-aligned, wraps inside its block. Every word is its own tap target.

| Size | Type | Block |
|---|---|---|
| Desktop | 51.8 / 77.7 | up to 1036 wide; all five sentences take two lines (155 high) |
| Phone portrait | 25 / 35 | 318 wide; two or three lines |
| Phone landscape | 19 / 26.6 | up to 421 wide; two lines |

| Mark | Look |
|---|---|
| Target word | weight 800; nothing else |
| Learner's highlight | fill #FFE14D behind the word, corner radius 20% of the type size (10 on desktop), reaching 12% of the type size (6 on desktop) past the word on each side; text #16181D. The space between two highlighted neighbours is filled too, so a run reads as one bar |
| Expected clue (after a first wrong choice, and on every settled sentence) | underline #0F6B66, thickness 11% of the type size (6 on desktop), 20% of the type size below the baseline (10 on desktop), unbroken across the spaces inside one clue and not cut by descenders |
| Clue flash (first 0.9 s after a first wrong choice) | fill #0F6B66 at 22% behind each clue word that is not highlighted, holding for 0.4 s then fading out |
| Keyboard focus on a word | outline 3, #3557C5, 2 outside |

A word can carry a highlight and a clue underline at the same time. Highlighting stops once the sentence is settled; the marks already made stay.

Under the sentence, when clues are shown, the clue note: a small teal bar (32 × 4, corner radius 2; 21 × 3 on phone portrait, 18 × 2 on phone landscape), then "The underlined words are the clues." in Outfit weight 600, #0F6B66 (20.3 on desktop, 13 on phone portrait, 11 on phone landscape), 12 below the sentence on desktop.

#### `S7-4/Sound button`
Round button with a white speaker icon (a speaker with two sound waves). Used beside each sentence and on each library card.

| Where | Desktop | Phone portrait | Phone landscape | Icon |
|---|---|---|---|---|
| Beside the sentence ("Hear the sentence") | 78 | 48 | 46 | 39 / 25 / 25 |
| On a library card | 62 | 44 | 44 | 32 / 21 / 21 |

| State | Look |
|---|---|
| Default | fill #1D1F25, drop shadow x 0, y 3, blur 0, #000000, icon #FFFFFF |
| Hover | 6% darker |
| Playing | fill #0F6B66, lip #08403D, icon becomes a white rounded square (stop); a ring #0F6B66 at 18% grows to 8 (6 on phones) outside the button and back, every 1.5 s |
| Disabled (no sound file) | fill #E3E6EB, lip #CFD3DA, icon #9AA0AB |
| Focus | outline 3, #3557C5, 2 outside |

One tap plays the clip once; a tap while it plays stops it. Only one sound plays at a time.

#### `S7-4/Option`
One of three meaning cards, always in the order A, B, C. A is always the right one.

- Card: fill #FFFFFF, drop shadow x 0, y 3, blur 0, #DCCFB2. Auto layout horizontal: key, then a column with the label and (when there is one) the tag.
- Key: circle, fill #1D1F25, letter in Switzer weight 700, #FFFFFF, centred vertically in the card.
- Label: Outfit weight 600, #16181D, left-aligned, up to two lines.
- Tag: small line under the label: icon then words, Outfit weight 700.

| Size | Card | Corner radius | Padding | Key | Key letter | Gap key to label | Label | Tag | Tag icon |
|---|---|---|---|---|---|---|---|---|---|
| Desktop | 407 × 118 (135 when a two-line label also has a tag; all three cards in the row take the same height) | 25 | 15, 21 | 46 | 24 | 15 | 29.4 / 36.75 | 20 / 25, 6 under the label | 22 |
| Phone portrait | 318 × 56 | 14 | 7, 14 | 26 | 14 | 12 | 17 / 21 | 11.6 / 14.5 | 13 |
| Phone landscape | 173 × 50 (58 with a tag) | 14 | 5, 10 | 22 | 11.5 | 6 | 14 / 16.8 | 9.5 / 11.4 | 10 |

| State | Card | Key | Label | Tag |
|---|---|---|---|---|
| Default | fill #FFFFFF, lip #DCCFB2 | #1D1F25 | #16181D | none |
| Hover | 6% darker | | | |
| Focus | outline 3, #3557C5, 2 outside | | | |
| Held (0.9 s after a first wrong choice, all three cards) | as they are, not tappable | | | |
| Not this one (a wrong choice) | fill #EEF0F3, lip #D5D9E0, not tappable | #9AA0AB | #5D6472 | circular-arrow icon, "Not this one", #A3610C |
| Correct | fill #DCF6E6, lip #9FD8B6 | #136C3E | #16181D | tick icon, "Correct", #136C3E |
| The meaning (given after two wrong choices) | fill #FFFFFF, lip #DCCFB2, plus a dashed stroke 3, #136C3E, drawn inside the card's edge | #136C3E | #16181D | letter "i" in a circle icon, "The meaning", #136C3E |
| Other cards once the sentence is settled | default look, not tappable | | | |

Fill, lip and text colour changes ease over 180 ms.

Note: a one-line label with no tag is not centred against the key. On desktop it sits about 15 above the card's centre line (label box 37 high at 26 from the card's top, in a 118 card).

#### `S7-4/Feedback`
One line of feedback under the meaning cards. Auto layout horizontal, top-aligned: icon, then text in Outfit weight 600. It always has an icon and words, never colour alone.

| Size | Padding | Corner radius | Gap | Text | Icon |
|---|---|---|---|---|---|
| Desktop | 16, 27 | 20 | 16 | 26.6 / 36 | 33 |
| Phone portrait | 8, 12 | 12 | 9 | 15 / 20 | 19 |
| Phone landscape | 5, 10 | 12 | 8 | 13 / 16 | 16 |

| Kind | When | Fill | Text and icon | Icon |
|---|---|---|---|---|
| Hint | after a first wrong choice | #FDF2DF | #A3610C | magnifying glass |
| Good | correct | #DCF6E6 | #136C3E | tick |
| Info | meaning given after a second wrong choice | #E9ECF1 | #16181D | letter "i" in a circle |

#### `S7-4/Word card`
One entry in the library. Card: fill #FFFFFF, drop shadow x 0, y 3, blur 0, #DCCFB2. Auto layout horizontal, centre-aligned: picture, text column (fills), sound button.

| Size | Card | Corner radius | Padding | Gap | Picture | Picture radius | Word | Example | Sound button |
|---|---|---|---|---|---|---|---|---|---|
| Desktop | 643 × 110 | 21 | 8 top/bottom/left, 17 right | 18 | 104 × 93 | 14 | Switzer 28, weight 750, letter spacing −1.5%, #16181D | Outfit 21.7 / 28, #3D4250, 2 under the word | 62 |
| Phone portrait | 326 × 64 | 12 | 6, 12 right | 12 | 64 × 57 | 8 | 16 | 13 / 17, up to two lines | 44 |
| Phone landscape | 268 × 64 | 12 | 3, 7 right | 7 | 64 × 57 | 8 | 16 | 13 / 17, two lines | 44 |

Picture: fills its box (cover), ratio 440 : 394, with #E6F1E4 behind it. If a picture file is missing, the box shows "Picture to come" in 12 px #6A7080 on #EEF0F3 with a 2 px dashed #C3C8D1 stroke.

#### `S7-4/Example`
The worked example on the teaching card: a cream box (fill #F8F1E1, corner radius 25 on desktop, 14 on phones) holding the line "Please wait in the queue.", a curved arrow, and a picture of a queue.

- Line: Switzer weight 500, letter spacing −1.5%, #16181D, one line. "wait" has a teal bar under it (#0F6B66, full width of the word, 4 high on desktop, corner radius 2, 4 below the text box). "queue" is weight 800.
- Arrow: a hand-drawn curve rising from lower left and coming down to an arrowhead at the right, stroke #0F6B66, round caps. It points from the sentence to the picture.
- Picture: `segment-7/stage-4/assets/images/teach-queue.webp`, ratio 16 : 9, fill (cover), 3 px #FFFFFF stroke, drop shadow x 0, y 3, blur 0, #DCCFB2.

| Size | Box | Padding | Gap | Line | Arrow | Picture |
|---|---|---|---|---|---|---|
| Desktop | 728 × 149, horizontal | 20, 25 | 20 | 35 | 84 × 42, stroke 3.5 | 196 × 110, corner radius 15 |
| Phone portrait | 274 × 224, vertical: line, arrow, picture | 14 | 6 | 20 | 44 × 22, turned 72° so it points down | 240 × 135, corner radius 10 |
| Phone landscape | 358 × 62, horizontal | 6, 10 | 8 | 17 | 34 × 17 | 88 × 50, corner radius 10 |

#### The narrator on this stage
She is the same character in three places; every clip in this stage is her voice.

| Place | Component | Where and when | Desktop | Phone portrait | Phone landscape |
|---|---|---|---|---|---|
| Beside the teaching card | `Narrator/Tall` | always, while the teaching card is up | 266 × 496 at 181, 233, joined to the card's left edge; corner radius 28 on the left only; drop shadow x 0, y 3, blur 0, #DCCFB2 (the card's lip, not the usual soft shadow); the figure is 486 × 486 at 44, 243, seen from head to hip, clipped | round, 105 × 105 at 143, 165, 3 px white stroke, half over the card's top edge | 85 × 256 at 183, 90, corner radius 16 on the left |
| Corner of the sentence screens | `Narrator/Pop` | only while the sentence is being read aloud | round, 119 × 119 at 40, 107, 4 px white stroke, drop shadow x 0, y 6, blur 18, spread −6, #0E1620 at 55%; head and shoulders | 52 × 52 at 30, 90, 3 px stroke | 48 × 48 at 146, 64, 3 px stroke |
| Library header | `Narrator/Badge` | always, in the library; her mouth moves while a word plays | round, 76 × 76 at 68, 122, 4 px white stroke, same shadow | 48 × 48 at 32, 92, 3 px stroke | 48 × 48 at 150, 64 |

Behind her in every place: the lilac room picture `segment-3/src/assets/art/bg-narrator.webp` over a linear gradient at 168°, #F6EEFA 0%, #E9E1F6 55%, #DDD5F0 100%.

### Screens

#### Teaching card (jump id `teach`)
The first screen. It shows the idea with one example. "Listen" plays the narrator; "Continue" is open from the start.

Desktop 1440 × 900 layer tree:
- **Stage frame** (instance of `Shell/Stage frame`) · 20, 87 · 1400 × 788 · fill #F8F1E1 · corner radius 22
  - **Sheet** (instance of `Sheet`) · 20, 87 · 1400 × 788 · no fill on this screen · padding 28 · centres its content
    - **Narrator and card** (frame) · 181, 233 · 1078 × 496 · auto layout horizontal, gap 0, stretch
      - **Narrator** (instance of `Narrator/Tall`) · 181, 233 · 266 × 496 · see "The narrator on this stage"
      - **Card** (instance of `Card`, wide) · 447, 233 · 812 × 496 · fill #FFFFFF · corner radius 0 on the left, 28 on the right · drop shadow x 0, y 3, blur 0, #DCCFB2 · auto layout vertical, gap 17, padding 34 top and bottom, 42 left and right
        - **Title** (text) · 489, 266 · 728 × 48 · Switzer 42 / 48, weight 750, letter spacing −0.84, #16181D, centred · "Use the words around the word"
        - **Narration** (text) · 489, 332 · 728 × 72 · Outfit 26.6 / 36, weight 400, #3D4250, centred, two lines · "Don't know a word? Look at the words around it. They give you clues."
        - **Example** (instance of `S7-4/Example`) · 489, 420 · 728 × 149
          - **Line** (text) · 502, 472 · 383 × 46 · Switzer 35 · "Please wait in the queue." · "wait" at 613, 473 (66 wide) with the teal bar 66 × 4 under it at y 516 · "queue" at 776, 473, weight 800
          - **Arrow** (icon) · 905, 474 · 84 × 42 · #0F6B66
          - **Picture** (image) · 1008, 440 · 196 × 110 · people standing in a line, one behind another, in a bright bank hall with a counter on the right and a "Bank" sign
        - **Support** (text) · 489, 586 · 728 × 28 · Outfit 22.4, weight 400, #3D4250, centred · "Look for clues. Guess the meaning. Check if it makes sense."
        - **Actions** (frame) · 489, 637 · 728 × 59 · auto layout horizontal, gap 20, centred
          - **Listen** (instance of `Button/Ghost`) · 637, 637 · 189 × 59 · speaker icon 28 then "Listen", Outfit 26.6, weight 700, #16181D
          - **Continue** (instance of `Button/Primary`, big) · 845, 637 · 224 × 59 · "Continue", focused

States on this screen:

| State | What changes |
|---|---|
| Just opened (first 0.5 s) | the teal bar under "wait" and the arrow are not there yet |
| Idle | bar and arrow drawn |
| Narration playing (after Listen) | the ghost button turns dark (fill #1D1F25, lip #000000, text and icon #FFFFFF) and reads "Stop" with a rounded-square icon, 172 × 59 at 645, 637 (Continue moves to 837, 637); the narrator's mouth moves; the bar and arrow are hidden, and draw in again when the clip ends |
| No sound file | the ghost button reads "No sound" and is disabled |

Phone portrait 390 × 844: narrator round, 105 × 105 at 143, 165, half over the card. Card 322 × 524 at 34, 217, corner radius 16 on all corners, padding 60 top, 24 sides, 19 bottom, gap 10. Title 24 / 28, two lines. Narration 16 / 21.6, two lines. Example box 274 × 224 at 58, 395, vertical: line at y 409, arrow pointing down, picture 240 × 135 at 75, 470. Support 14, two lines. Buttons: "Listen" 109 × 44 at 65, 678 (text 15.3, icon 16), "Continue" 140 × 44 at 185, 678 (text 17.7).

Phone landscape 844 × 390: narrator beside the card, 85 × 256 at 183, 90. Card 392 × 256 at 269, 90, corner radius 18 on the right, padding 10, 17, gap 6. Title 22 / 25, one line. Narration 16 / 21.6, two lines. Example box 358 × 62 at 286, 180, horizontal. Support 14, two lines. Buttons 44 high: "Listen" 107 wide at 337, 292, "Continue" 140 wide at 452, 292.

#### Sentence: asking (jump ids `corridor:ask`, `queue:ask`, `landmark:ask`, `mild:ask`, `urgent:ask`)
A new sentence. Nothing is chosen, no clue is shown, all three cards are open. The learner may highlight words (tap one, or drag across several), hear the sentence, and choose a meaning.

Desktop 1440 × 900 layer tree (corridor):
- **Stage frame** · 20, 87 · 1400 × 788 · fill #F8F1E1
  - **Sentence dots** (instance of `S7-4/Sentence dots`) · 646, 110 · 149 × 34
  - **Narrator** (instance of `Narrator/Pop`) · 40, 107 · 119 × 119 · hidden until the sentence is played
  - **Question** (frame) · 20, 87 · 1400 × 788 · auto layout vertical, gap 20, padding 76 top, 70 left and right, 34 bottom; the sentence row takes the spare height
    - **Help row** (frame) · 90, 163 · 1260 × 44 · auto layout horizontal, gap 20, centred
      - **Prompt** (text) · 287, 170 · 652 × 29 · Outfit 22.4 / 29, weight 400, centred · "Highlight words that help you guess the meaning." in #3D4250, then " You can skip this." in #6A7080
      - **Clear highlights** (text button) · 959, 163 · 194 × 44 · no fill, Outfit 21, weight 700, #16181D, underlined · "Clear highlights" · shown only while at least one word is highlighted; its place is kept when it is not, so the prompt does not move
    - **Sentence row** (frame) · 90, 226 · 1260 × 333 · auto layout horizontal, gap 28, centred both ways
      - **Hear the sentence** (instance of `S7-4/Sound button`) · 149, 354 · 78 × 78
      - **Sentence** (instance of `S7-4/Sentence`) · 255, 315 · 1036 × 155 · line 1 "Walk down the corridor. Room 12 is the third" · line 2 "door on the left." · "corridor" weight 800
    - **Pick** (frame) · 90, 579 · 1260 × 158 · auto layout vertical, gap 13
      - **Ask** (text) · 90, 579 · 1260 × 28 · Outfit 22.4, weight 400, #3D4250, centred · "What does “corridor” mean?"
      - **Options** (frame) · 90, 620 · 1260 × 118 · auto layout horizontal, gap 20, three equal cards
        - **Option A** (instance of `S7-4/Option`) · 90, 620 · 407 × 118 · key at 111, 656 · label at 172, 637, two lines · "a long passage inside a building"
        - **Option B** · 517, 620 · label at 599, 646 · "a big garden"
        - **Option C** · 943, 620 · label at 1025, 646 · "a staircase"
    - **Foot** (frame) · 90, 757 · 1260 × 84 · empty on this screen

States on this screen:

| State | What changes |
|---|---|
| Words highlighted | yellow marks on those words; "Clear highlights" appears in the help row |
| Sentence playing | the sound button turns teal with a stop icon and a pulsing ring; the narrator's round picture fades in at the top left; both go back when the 3 to 5 second clip ends |
| Card A tapped | goes to "correct" |
| Card B or C tapped | goes to "first wrong" |
| No tap or key for 90 seconds | the "look again" card |

Phone portrait 390 × 844: one column, padding 52 top, 16 sides, 12 bottom, gap 9. Prompt 13 / 17 in two centred lines, 210 wide at 90, 134 (the row keeps 54 clear on each side for the narrator's picture); "Clear highlights" (14 px) goes on a line of its own under it, and the row is 78 high either way. Sound button 48 at 36, 221, above the sentence, left-aligned. Sentence 25 / 35 at 36, 277, 318 wide, three lines for corridor ("Walk down the corridor." / "Room 12 is the third door on" / "the left."). Ask line 14 px at y 391. Options stacked, 318 × 56 each, gap 8, at y 416, 480 and 544.

Phone landscape 844 × 390: as desktop in arrangement, with pixel minimums rather than a straight scale. Padding 40 top, 17 sides, 8 bottom, gap 5. Prompt 12 / 15.6, two lines, at 211, 104. Sound button 46 at 183, 182. Sentence 19 / 26.6 at 240, 179, 421 wide, two lines ("Walk down the corridor. Room 12 is the third door" / "on the left."). The ask line is not shown. Options three across, 173 × 50, gap 8, at y 269. Foot 46 high at y 324.

#### Sentence: first wrong (jump ids `corridor:hint`, `queue:hint`, `landmark:hint`, `mild:hint`, `urgent:hint`)
The learner chose a wrong meaning (the dev menu chooses B). The clue words are underlined and flash once, a hint appears, and after 0.9 seconds the two remaining cards open again for one more try. The learner's own highlights stay.

Desktop 1440 × 900 (corridor), what differs from "asking":
- **Sentence** · 255, 297 · 1036 × 155 · "Walk down" and "door" underlined in teal
- **Clue note** · 255, 464 · 1036 × 25 · teal bar 32 × 4 then "The underlined words are the clues."
- **Hear the sentence** · 149, 354 (unchanged)
- **Option B** (instance of `S7-4/Option`, not this one) · 517, 620 · 407 × 118 · label at 599, 640 · tag at 599, 692 · "Not this one"
- **Options A and C** · default; held for the first 0.9 s, then open
- **Feedback** (instance of `S7-4/Feedback`, hint) · 90, 765 · 1260 × 68 · magnifying-glass icon at 117, 783 · text at 166, 781 · "Look at 'walk down' and 'door'."

Phone portrait: clue note 13 px at y 386; ask line y 411; options at y 436, 500, 564; feedback 318 × 52 at 36, 629. Phone landscape: sentence at y 171, clue note 11 px at y 226; options unchanged at y 269; feedback 535 × 27 at 155, 334.

#### Sentence: correct (jump ids `corridor:done`, `queue:done`, `landmark:done`, `mild:done`, `urgent:done`)
The learner chose A, on the first or the second try. The sentence is settled: highlighting is off, the help row disappears (its 44 px of height stays empty), the clues are underlined, and Continue appears.

Desktop 1440 × 900 (corridor), what differs from "asking":
- **Sentence dots** · first dot green
- **Help row** · empty
- **Hear the sentence** · 149, 345 · **Sentence** · 255, 288 · clues underlined · **Clue note** · 255, 456
- **Ask** · 90, 562
- **Options** · 90, 602 · 1260 × 135
  - **Option A** (correct) · 90, 602 · 407 × 135 · label at 172, 618 · tag "Correct" with a tick at 172, 697
  - **Options B and C** · default look, not tappable, 407 × 135, labels at y 632
- **Feedback** (instance of `S7-4/Feedback`, good) · 90, 765 · 1014 × 68 · "Yes. 'Walk down' and 'door' tell you it is inside a building."
- **Continue** (instance of `Button/Primary`, big) · 1126, 770 · 224 × 59 · "Continue", focused

If a wrong card was chosen first, it keeps its "Not this one" look here.

Phone portrait: options at y 436, 500, 564 (A with its tag fits in 56); feedback 318 × 57 at 36, 629; Continue under it, full width, 318 × 44 at 36, 694. Phone landscape: options 173 × 58 at y 261; feedback 429 × 27 at 155, 334; Continue 98 × 44 at 592, 325, text 14.

#### Sentence: meaning given (jump ids `corridor:shown`, `queue:shown`, `landmark:shown`, `mild:shown`, `urgent:shown`)
The learner chose wrongly twice. The meaning is given, not marked as correct, and there is no third try.

Desktop 1440 × 900 (corridor), what differs from "correct":
- **Hear the sentence** · 149, 335 · **Sentence** · 255, 278 · **Clue note** · 255, 446 · **Ask** · 90, 542
- **Options** · 90, 583 · 1260 × 135
  - **Option A** (the meaning) · dashed green stroke · tag "The meaning" with the "i" icon at 172, 678
  - **Options B and C** (not this one) · labels at y 607, tags at y 668
- **Feedback** (instance of `S7-4/Feedback`, info) · 90, 737 · 1014 × 104 · two lines · "The meaning is: a long passage inside a building. 'Walk down' and 'door' tell you it is inside a building."
- **Continue** · 1126, 760 · 224 × 59

Phone portrait: feedback 318 × 77 at 36, 629 (three lines); Continue 318 × 44 at 36, 714. Phone landscape: feedback 429 × 43 at 155, 326 (two lines); Continue 98 × 44 at 592, 325.

#### The five sentences
All five use the four layouts above. Sentence line breaks, card heights and feedback heights on desktop are given per sentence; vertical positions follow from them because the sentence row takes the spare height.

**1 · Corridor** — status pill "Sentence 1 of 5" · dots: in hand, then 4 to come (after settling: done, then 4 to come)

| Part | Words |
|---|---|
| Sentence, desktop line 1 | "Walk down the **corridor**. Room 12 is the third" |
| Sentence, desktop line 2 | "door on the left." |
| Target word | "corridor" |
| Clue words (underlined) | "Walk down" · "door" |
| Ask | "What does “corridor” mean?" |
| A (right) | "a long passage inside a building" (two lines on desktop) |
| B | "a big garden" |
| C | "a staircase" |
| `corridor:hint` feedback | "Look at 'walk down' and 'door'." (1260 × 68) |
| `corridor:done` feedback | "Yes. 'Walk down' and 'door' tell you it is inside a building." (1014 × 68; cards 135 high) |
| `corridor:shown` feedback | "The meaning is: a long passage inside a building. 'Walk down' and 'door' tell you it is inside a building." (1014 × 104, two lines; cards 135 high) |
| Button when settled | "Continue" |
| Sound | `assets/audio/questions/corridor.mp3`, 4.6 s |

**2 · Queue** — status pill "Sentence 2 of 5" · dots: done, in hand, 3 to come

| Part | Words |
|---|---|
| Sentence, desktop line 1 | "There is a long **queue** at the bank. Please" |
| Sentence, desktop line 2 | "wait for your turn." |
| Target word | "queue" |
| Clue words | "wait for your turn" |
| Ask | "What does “queue” mean?" |
| A (right) | "a line of people waiting" (two lines on desktop) |
| B | "a kind of form" |
| C | "a closed door" |
| `queue:hint` feedback | "What do people do at a bank when it is busy? Look at 'wait'." (1260 × 68) |
| `queue:done` feedback | "Yes. 'Wait for your turn' is the clue." (1014 × 68; cards 135 high) |
| `queue:shown` feedback | "The meaning is: a line of people waiting. 'Wait for your turn' is the clue." (1014 × 68, one line; cards 135 high; sentence at y 288, options at y 602, as on `queue:done`) |
| Button when settled | "Continue" |
| Sound | `assets/audio/questions/queue.mp3`, 3.2 s |

**3 · Landmark** — status pill "Sentence 3 of 5" · dots: done, done, in hand, 2 to come

| Part | Words |
|---|---|
| Sentence, desktop line 1 | "The temple is a good **landmark**. Everyone in" |
| Sentence, desktop line 2 | "the area knows it." |
| Target word | "landmark" |
| Clue words | "Everyone in the area knows it" (the underline runs to the end of line 1 and on along line 2) |
| Ask | "What does “landmark” mean?" |
| A (right) | "a place that helps you find your way" (two lines on desktop) |
| B | "a map" |
| C | "a bus stop" |
| `landmark:hint` feedback | "Look at 'everyone in the area knows it'." (1260 × 68) |
| `landmark:done` feedback | "Yes. 'Everyone knows it', so it helps people find a place." (1014 × 68; cards 135 high) |
| `landmark:shown` feedback | "The meaning is: a place that helps you find your way. 'Everyone knows it', so it helps people find a place." (1014 × 104, two lines; cards 135 high) |
| Button when settled | "Continue" |
| Sound | `assets/audio/questions/landmark.mp3`, 4.0 s |

**4 · Mild** — status pill "Sentence 4 of 5" · dots: 3 done, in hand, 1 to come

| Part | Words |
|---|---|
| Sentence, desktop line 1 | "The doctor said the pain is **mild**, so you do not" |
| Sentence, desktop line 2 | "need to worry." |
| Target word | "mild" |
| Clue words | "you do not need to worry" (across both lines) |
| Ask | "What does “mild” mean?" |
| A (right) | "not strong" |
| B | "very bad" |
| C | "new" |
| `mild:hint` feedback | "Would the doctor say 'don't worry' if the pain was very bad?" (1260 × 68) |
| `mild:done` feedback | "Yes. 'You do not need to worry' means it is not strong." (1014 × 68) |
| `mild:shown` feedback | "The meaning is: not strong. 'You do not need to worry' means it is not strong." (1014 × 68, one line) |
| Button when settled | "Continue" |
| Sound | `assets/audio/questions/mild.mp3`, 3.6 s |

All three labels are one line, so the cards stay 118 high in every state and the sentence, ask line and cards stay where they are on `mild:hint` (sentence y 297, clue note y 464, cards y 620) for `mild:done` and `mild:shown` too.

**5 · Urgent** — status pill "Sentence 5 of 5" · dots: 4 done, in hand

| Part | Words |
|---|---|
| Sentence, desktop line 1 | "This letter is **urgent**. Please give it to the" |
| Sentence, desktop line 2 | "manager today." |
| Target word | "urgent" |
| Clue words | "today" |
| Ask | "What does “urgent” mean?" |
| A (right) | "must be done quickly" |
| B | "very long" |
| C | "not important" |
| `urgent:hint` feedback | "Look at 'today'. When must the manager get it?" (1260 × 68) |
| `urgent:done` feedback | "Yes. 'Today' tells you it can't wait." (752 × 68 at 90, 765; cards 118 high at y 620) |
| `urgent:shown` feedback | "The meaning is: must be done quickly. 'Today' tells you it can't wait." (752 × 104 at 90, 737, two lines because the button is wider; cards 118 high at y 600, sentence at y 287) |
| Button when settled | "Continue to the word library" · 485 × 59 at 865, 770 (865, 760 on `urgent:shown`). Phone portrait 318 × 44; phone landscape 214 × 44, text 14 |
| Sound | `assets/audio/questions/urgent.mp3`, 3.1 s |

On every `<id>:hint` screen the dev menu marks card B "Not this one"; on every `<id>:shown` screen cards B and C are both "Not this one".

#### Word library (jump id `library`)
Ten words from the segment. Tapping a speaker plays the word and then its sentence. Reached after the fifth sentence, from the end card, or by itself from the learning path.

Desktop 1440 × 900 layer tree:
- **Stage frame** · 20, 87 · 1400 × 788 · fill #F8F1E1
  - **Library** (frame) · 20, 87 · 1400 × 788 · auto layout vertical, gap 20, padding 34 top, 48 left and right, 31 bottom
    - **Header** (frame) · 68, 121 · 1305 × 77 · auto layout horizontal, gap 28, centre-aligned
      - **Narrator** (instance of `Narrator/Badge`) · 68, 122 · 76 × 76
      - **Words** (frame, fills) · 171, 121
        - **Title** (text) · 171, 121 · Switzer 42 / 46, weight 750, letter spacing −0.84, #16181D, left · "Word library"
        - **Lead** (text) · 171, 172 · Outfit 21, weight 400, #3D4250 · "Ten words from this segment. Tap a speaker to hear the word and its sentence."
      - **Leave** (instance of `Button/Primary`) · 1225, 130 · 147 × 59 · "Finish", focused
    - **Cards** (frame) · 68, 218 · 1305 × 626 · two columns of five, column gap 20, row gap 13; scrolls if it does not fit (it fits on desktop)
      - ten instances of `S7-4/Word card`, 643 × 110 each; left column at x 68, right column at x 730; rows at y 218, 340, 462, 584, 706. Inside a card (first card): picture 76, 226 · 104 × 93; word 198, 239; example 198, 278; sound button 632, 242 · 62 × 62

The ten cards, in order (left to right, top to bottom):

| # | Position | Word | Example sentence | Picture | Sound |
|---|---|---|---|---|---|
| 1 | row 1, left | "excuse me" | "Excuse me, where is Room 12?" | `excuse-me.webp`: a raised open hand | `vocab/excuse-me.mp3`, 3.0 s |
| 2 | row 1, right | "repeat" | "Could you repeat that, please?" | `repeat.webp`: a dark green arrow going round in a circle | `vocab/repeat.mp3`, 2.6 s |
| 3 | row 2, left | "slowly" | "Please speak slowly." | `slowly.webp`: a tortoise | `vocab/slowly.mp3`, 3.2 s |
| 4 | row 2, right | "corridor" | "Walk down the corridor." | `corridor.webp`: a long passage inside a building with doors along one side | `vocab/corridor.mp3`, 2.7 s |
| 5 | row 3, left | "queue" | "Please wait in the queue." | `queue.webp`: people standing in a line at a bank | `vocab/queue.mp3`, 2.4 s |
| 6 | row 3, right | "landmark" | "The temple is a good landmark." | `landmark.webp`: a temple with a red map pin beside it | `vocab/landmark.mp3`, 3.5 s |
| 7 | row 4, left | "just past" | "The shop is just past the temple." | `just-past.webp`: an arrow goes past a temple and stops at a red dot just after it | `vocab/just-past.mp3`, 3.9 s |
| 8 | row 4, right | "behind" | "Put the boxes behind the counter." | `behind.webp`: a teal ball behind a grey box | `vocab/behind.mp3`, 2.7 s |
| 9 | row 5, left | "in front of" | "Put the bags in front of the door." | `in-front-of.webp`: a teal ball in front of a grey box | `vocab/in-front-of.mp3`, 3.1 s |
| 10 | row 5, right | "across from" | "The medical shop is across from the bank." | `across-from.webp`: two shops facing each other across a road, a double-headed arrow between them | `vocab/across-from.mp3`, 3.6 s |

Pictures are in `segment-7/stage-4/assets/images/`, sounds in `segment-7/stage-4/assets/audio/`.

States on this screen:

| State | What changes |
|---|---|
| A word is playing | that card's sound button turns teal with a stop icon and a pulsing ring; the narrator's mouth moves; starting another word stops the first |
| Opened after the fifth sentence | button "Finish" (147 × 59 at 1225, 130); status pill "Word library" |
| Opened from the end card | button "Back" (136 × 59 at 1237, 130) |
| Opened from the learning path | button "Back to the path" (276 × 59 at 1097, 130); the stage is not marked done |

Reaching it from the learning path: in the dark header card of Segment 7's learning path, under the progress line, there is a pill link (desktop 143 × 44 at 848, 242): fill #2B2E36 (hover #353943), corner radius 99, drop shadow x 0, y 3, blur 0, #000000, padding 14 left, 16 right, gap 8; a white open-book icon 18 and "Word library" in Outfit 15, weight 700, #FFFFFF. It opens this screen alone.

Phone portrait 390 × 844: padding 14 top and bottom, 12 sides, gap 10. Header top-aligned: narrator 48 at 32, 92; title 24 / 27 at 96, 96; lead 13 px in four lines, 158 wide; "Finish" 88 × 44 at 270, 96. Cards in one column, 326 × 64, gap 8, from y 200; the list is 610 high and scrolls (ten cards need 712).

Phone landscape 844 × 390: padding 8, 12, gap 6. Header: narrator 48 at 150, 64; title 22 / 24 at 209, 76; no lead line; "Finish" 88 × 44 at 606, 66. Cards in two columns, 268 × 64, column gap 8, row gap 5, from y 116; the list is 254 high and scrolls (five rows need 340).

#### Well done (jump id `done`)
After "Finish" in the library. The card sits on the plain cream frame with no dimming.

Desktop 1440 × 900 layer tree:
- **Stage frame** · fill #F8F1E1
  - **Sheet** (instance of `Sheet`) · no fill
    - **Card** (instance of `Card`) · 398, 300 · 644 × 362 · corner radius 28 · drop shadow x 0, y 3, blur 0, #DCCFB2 · auto layout vertical, gap 15, padding 34, 42
      - **Title** (text) · 440, 333 · 560 × 48 · Switzer 42 / 48, weight 750, letter spacing −1.05, #16181D, centred · "Well done"
      - **Lead** (text) · 440, 397 · 560 × 72 · Outfit 26.6 / 36, #3D4250, centred, two lines · "Don’t know a word? Look for the clues around it."
      - **Actions** (frame) · 440, 490 · auto layout horizontal, gap 20, centred
        - **Word library** (instance of `Button/Ghost`) · 482, 490 · 270 × 59 · open-book icon 28 then "Word library"
        - **Continue** (instance of `Button/Primary`) · 772, 490 · 186 × 59 · "Continue", focused
      - **Play again** (text button) · 619, 570 · 202 × 59 · no fill, no shadow, Outfit 26.6, weight 600, #3D4250 · "Play again"

Phone portrait: card 322 × 231 at 34, 338, corner radius 18; title 24 / 28; lead 16 / 21.6, two lines; "Word library" 155 × 44 at 58, 449; "Continue" 107 × 44 at 225, 449; "Play again" 116 × 44 at 137, 505. Phone landscape: card 300 × 207 at 272, 114; "Word library" 152 × 44; "Continue" 105 × 44; "Play again" 114 × 44.

#### Let’s look at this sentence again (no jump id; after 90 seconds with no tap or key on an open sentence, or 8 minutes of active time in all)
A card over a dimmed frame. The sentence behind it is cleared (its marks and tries are gone; finished sentences are kept); the dots stay visible under the dimming.

- **Sheet** (instance of `Sheet`) · fill #16181D at 42%
  - **Card** (instance of `Card`) · desktop 644 × 331 at 398, 316 · drop shadow x 0, y 3, blur 0, #DCCFB2
    - **Title** (text) · 440, 349 · 560 × 97 · Switzer 42 / 48, weight 750, centred, two lines · "Let’s look at this sentence again"
    - **Lead** (text) · 440, 461 · 560 × 72 · Outfit 26.6 / 36, #3D4250, centred, two lines · "It has been a while. This sentence starts again; the ones you finished are kept."
    - **Try again** (instance of `Button/Primary`, big) · 608, 554 · 224 × 59 · "Try again"

Phone portrait: card 322 × 224 at 34, 341. Phone landscape: card 300 × 201 at 272, 117. No countdown is shown before it.

### All the words

Top bar: "Back" · "Words Around the Word" · status "Story", "Sentence 1 of 5", "Sentence 2 of 5", "Sentence 3 of 5", "Sentence 4 of 5", "Sentence 5 of 5", "Word library", "Done".

Launch cover: "Stage 4" · "Words Around the Word".

Teaching card: "Use the words around the word" · "Don't know a word? Look at the words around it. They give you clues." · "Please wait in the queue." · "Look for clues. Guess the meaning. Check if it makes sense." · "Listen" · "Stop" · "No sound" · "Continue".

Every sentence screen: "Highlight words that help you guess the meaning." · "You can skip this." · "Clear highlights" · "The underlined words are the clues." · tags "Correct", "The meaning", "Not this one" · "Continue" · "Continue to the word library".

| Sentence | Ask | A | B | C | After a first wrong choice | When correct | When the meaning is given |
|---|---|---|---|---|---|---|---|
| "Walk down the corridor. Room 12 is the third door on the left." | "What does “corridor” mean?" | "a long passage inside a building" | "a big garden" | "a staircase" | "Look at 'walk down' and 'door'." | "Yes. 'Walk down' and 'door' tell you it is inside a building." | "The meaning is: a long passage inside a building. 'Walk down' and 'door' tell you it is inside a building." |
| "There is a long queue at the bank. Please wait for your turn." | "What does “queue” mean?" | "a line of people waiting" | "a kind of form" | "a closed door" | "What do people do at a bank when it is busy? Look at 'wait'." | "Yes. 'Wait for your turn' is the clue." | "The meaning is: a line of people waiting. 'Wait for your turn' is the clue." |
| "The temple is a good landmark. Everyone in the area knows it." | "What does “landmark” mean?" | "a place that helps you find your way" | "a map" | "a bus stop" | "Look at 'everyone in the area knows it'." | "Yes. 'Everyone knows it', so it helps people find a place." | "The meaning is: a place that helps you find your way. 'Everyone knows it', so it helps people find a place." |
| "The doctor said the pain is mild, so you do not need to worry." | "What does “mild” mean?" | "not strong" | "very bad" | "new" | "Would the doctor say 'don't worry' if the pain was very bad?" | "Yes. 'You do not need to worry' means it is not strong." | "The meaning is: not strong. 'You do not need to worry' means it is not strong." |
| "This letter is urgent. Please give it to the manager today." | "What does “urgent” mean?" | "must be done quickly" | "very long" | "not important" | "Look at 'today'. When must the manager get it?" | "Yes. 'Today' tells you it can't wait." | "The meaning is: must be done quickly. 'Today' tells you it can't wait." |

Word library: "Word library" · "Ten words from this segment. Tap a speaker to hear the word and its sentence." · "Finish" · "Back" · "Back to the path" · the ten words and sentences:
"excuse me" · "Excuse me, where is Room 12?"
"repeat" · "Could you repeat that, please?"
"slowly" · "Please speak slowly."
"corridor" · "Walk down the corridor."
"queue" · "Please wait in the queue."
"landmark" · "The temple is a good landmark."
"just past" · "The shop is just past the temple."
"behind" · "Put the boxes behind the counter."
"in front of" · "Put the bags in front of the door."
"across from" · "The medical shop is across from the bank."

Look again: "Let’s look at this sentence again" · "It has been a while. This sentence starts again; the ones you finished are kept." · "Try again".

Well done: "Well done" · "Don’t know a word? Look for the clues around it." · "Word library" · "Continue" · "Play again".

Learning path link: "Word library".

Note: the teaching card uses "Don't" with a straight apostrophe and the end card uses "Don’t" with a curly one. The teaching card teaches "queue" with a picture of a queue, and sentence 2 then asks what "queue" means.

### Motion

| What | When | How |
|---|---|---|
| Launch cover | arriving from the learning path | as `Launch cover` |
| Example underline | 0.5 s after the teaching card opens, and again when the narration ends | the teal bar grows from the left to full width, 450 ms, ease-out |
| Example arrow | with the underline | fades in over 250 ms after a 350 ms delay; its curve draws from left to right over 500 ms, ease-out, after a 400 ms delay |
| Narrator's mouth and gestures | while any clip plays (teaching 4.6 s, sentences 3.1 to 4.6 s, library words 2.4 to 3.9 s) | follows the clip |
| Narrator's round picture on a sentence screen | when the sentence starts and stops playing | fades in and scales from 86% to 100% (from a point 30% across, 30% down), 220 ms, ease; the reverse when the clip ends |
| Sentence screen, library | when it appears | fade in, 200 ms, ease |
| Sound button ring | while its clip plays | ring from 0 to 8 (6 on phones) outside and back, 1.5 s, ease-in-out, repeating |
| Meaning card | when its state changes | fill, lip and text colour ease over 180 ms |
| Clue flash | after a first wrong choice | teal 22% behind the clue words for 0.4 s, fading to nothing by 0.9 s, once, ease-out |
| Cards held | after a first wrong choice | no card can be tapped for 0.9 s |
| Feedback line | when it appears | fade in, 200 ms, ease |
| "Look again" card | 90 s without a tap or key on an open sentence (time does not count while a clip plays or the page is hidden) | sheet fades in, 200 ms |
| Buttons | hover and press | 8% darker over 100 ms (6% for sound buttons and meaning cards); nothing moves |
| Reduced motion | system setting | no fades, no ring, no flash, no drawing-in: the underline and arrow are simply there, and the narrator's round picture appears without scaling |

### How the screens connect

| From | What the learner does (or what ends) | To |
|---|---|---|
| Learning path | opens Stage 4 | Launch cover, then Teaching card |
| Learning path | taps the "Word library" link | Word library alone ("Back to the path") |
| Teaching card | taps "Listen" | Teaching card, narration playing; back to idle when it ends or on "Stop" |
| Teaching card | taps "Continue" | Sentence 1, asking (or the first sentence not yet finished, if the learner left part-way last time) |
| Sentence, asking | taps card A | Sentence, correct |
| Sentence, asking | taps card B or C | Sentence, first wrong |
| Sentence, first wrong | after 0.9 s, taps card A | Sentence, correct |
| Sentence, first wrong | after 0.9 s, taps the other wrong card | Sentence, meaning given |
| Sentence 1 to 4, correct or meaning given | taps "Continue" | Next sentence, asking |
| Sentence 5, correct or meaning given | taps "Continue to the word library" | Word library ("Finish") |
| Sentence, asking or first wrong | 90 seconds with no tap or key | Let’s look at this sentence again |
| Let’s look at this sentence again | taps "Try again" | The same sentence, asking |
| Word library ("Finish") | taps "Finish" | Well done |
| Well done | taps "Word library" | Word library ("Back") |
| Word library ("Back") | taps "Back" | Well done |
| Word library ("Back to the path") | taps "Back to the path" | Segment 7 learning path |
| Well done | taps "Continue" | Segment 7 learning path, with Stage 4 marked done |
| Well done | taps "Play again" | Teaching card |
| Any screen | taps "Back" in the top bar | Segment 7 learning path |

### Pictures and sounds used

| What it shows | File path in the repository | Size in pixels | Where it is used |
|---|---|---|---|
| People queuing in a bank | `segment-7/stage-4/assets/images/teach-queue.webp` | 640 × 360 | Teaching card example |
| A raised hand | `segment-7/stage-4/assets/images/excuse-me.webp` | 440 × 394 | Library, "excuse me" |
| An arrow going round in a circle | `segment-7/stage-4/assets/images/repeat.webp` | 440 × 394 | Library, "repeat" |
| A tortoise | `segment-7/stage-4/assets/images/slowly.webp` | 440 × 394 | Library, "slowly" |
| A corridor with doors | `segment-7/stage-4/assets/images/corridor.webp` | 440 × 394 | Library, "corridor" |
| People in a line at a bank | `segment-7/stage-4/assets/images/queue.webp` | 440 × 394 | Library, "queue" |
| A temple with a map pin | `segment-7/stage-4/assets/images/landmark.webp` | 440 × 394 | Library, "landmark" |
| An arrow passing a temple | `segment-7/stage-4/assets/images/just-past.webp` | 440 × 394 | Library, "just past" |
| A ball behind a box | `segment-7/stage-4/assets/images/behind.webp` | 440 × 394 | Library, "behind" |
| A ball in front of a box | `segment-7/stage-4/assets/images/in-front-of.webp` | 440 × 394 | Library, "in front of" |
| Two shops across a road | `segment-7/stage-4/assets/images/across-from.webp` | 440 × 394 | Library, "across from" |
| Narrator's lilac room | `segment-3/src/assets/art/bg-narrator.webp` | 1672 × 941 | Behind the narrator in all three places |
| Narrator figure (body, eyes and mouth shapes as separate layers) | `segment-3/assets/narrator/` (`body.png`, `eyes_open.png`, `eyes_half.png`, `eyes_closed.png`, `mouth_X.png`, `mouth_A.png` … `mouth_H.png`) | 1254 × 1254 each | Teaching card, sentence screens, library header |
| Narration, 4.6 s | `segment-7/stage-4/assets/audio/intro.mp3` | sound | Teaching card, "Listen" |
| The five sentences read aloud, 3.1 to 4.6 s | `segment-7/stage-4/assets/audio/questions/corridor.mp3`, `queue.mp3`, `landmark.mp3`, `mild.mp3`, `urgent.mp3` | sound | "Hear the sentence" on each sentence screen |
| Each library word and its sentence, 2.4 to 3.9 s | `segment-7/stage-4/assets/audio/vocab/excuse-me.mp3`, `repeat.mp3`, `slowly.mp3`, `corridor.mp3`, `queue.mp3`, `landmark.mp3`, `just-past.mp3`, `behind.mp3`, `in-front-of.mp3`, `across-from.mp3` | sound | The speaker on each library card |

No sound plays by itself on this stage, and the microphone is not used. All icons are drawn in the page (24 × 24 grid, 2.4 stroke, round caps and joins): chevron-left, speech bubble, speaker, stop (rounded square), tick, circular arrow, magnifying glass, "i" in a circle, open book.

## 12. Stage 5 · Say It Another Way

The learner finds out that saying the same words again, louder, does not make them clear. A checklist card teaches five points. Then come two short conversations (a delivery person on the phone, a shopkeeper at a mobile shop) in which the learner chooses one of three replies and sees how the other person reacts. Last, an auto-rickshaw driver does not understand the learner; the learner says where they want to go in their own words (by speaking or typing), ticks what they used on the five-point checklist, and compares with a model answer. Nothing is scored and nothing is red.

Page address: `segment-7/stage-5/index.html`. Jump to a screen with `window.stage5.jump('<id>')`.

Top bar on this page (instances of the shared parts):

| Part | Desktop 1440 × 900 | Phone portrait 390 × 844 | Phone landscape 844 × 390 |
|---|---|---|---|
| `Shell/Top bar` | 0, 0 · 1440 × 72 | 0, 0 · 390 × 72 | 0, 0 · 844 × 52 |
| `Shell/Back button` | 28, 14 · 86 × 44 · chevron-left icon 20 and "Back" | 12, 14 · 44 × 44 · icon only, no word | 14, 8 · 86 × 36 · icon and "Back" |
| `Shell/Place pill` | 624, 16 · 193 × 40 · filled speech-bubble icon 20, then "Say It Another Way" | 99, 16 · 193 × 40 | 326, 10 · 193 × 32 |
| `Shell/Status pill` | right edge at x 1412, y 21, height 30 · text changes with the screen (below) | not shown | right edge at x 830, y 11, height 30 |
| `Shell/Panel` | 10, 72 · 1420 × 818 · radius 28 | 10, 72 · 370 × 762 · radius 28 | 6, 52 · 832 × 332 · radius 18 |
| `Shell/Stage frame` | 20, 87 · 1400 × 788 · radius 22 | 20, 82 · 350 × 742 · radius 22 | 138, 58 · 569 × 320 · radius 14 |

Status pill words: "Story" on the checklist screen (62 wide), "Part A" (68 wide), "Part B" (67 wide), "Part C" (68 wide) on every screen of that part, "Done" on the end screen (62 wide). There is no top bar button on this page. The Back button goes to the Segment 7 learning path.

When the learner arrives from the learning path, an instance of `Launch cover` is on top and lifts into the top bar. Not measured: the two lines of words on the cover are set by the learning path page, not by this stage.

In this stage the `Shell/Stage frame` has the fill #F8F1E1 (cream) instead of its usual fill.

### Colours and styles this stage adds

| Name | Value | Where it is used |
|---|---|---|
| S7-5/Cream | #F8F1E1 | Stage frame fill; checklist box on the teaching card; right-hand panel in the auto-driver part |
| S7-5/Cream lip | #DCCFB2 | Drop shadow (x 0, y 3, blur 0) under every white card, bubble, chip and sound button of this stage; under the narrator's tall place |
| S7-5/Picture base | #E9DFC8 | Fill behind the scene picture while it loads |
| S7-5/Wash | #FAF4E6 at 80% | Layer over the blurred picture in the two conversations |
| S7-5/Teal | #0F6B66 | Checklist icon circles; "?" on the question mark; prop chip text and icon; a sound button while it plays |
| S7-5/Teal lip | #08403D | Drop shadow under a playing sound button in the conversations |
| S7-5/Coach | #E9ECF1 | Fill of coaching feedback and of the notes in the auto-driver part |
| Good soft | #DCF6E6 | Fill of success feedback |
| Good | #136C3E | Text and tick of success feedback |
| S7-5/Dot grey | #CFD3DA | A part dot not reached yet |
| S7-5/Dot green | #2FAE62 | A part dot that is finished |
| S7-5/Dot chip | #F3F4F6 | Fill of the dots pill inside the end card |
| S7-5/Portrait back | #DFE7D6 | Fill behind a portrait while it loads |
| S7-5/Switch track | #E7DCC2 | Track of the Speak / Type switch; top stroke of the reminder |
| S7-5/Switch text | #4B4533 | Text and icon of the unselected side of the switch |
| S7-5/Row hover | #F1EAD8 | Fill of a tick row under the pointer |
| S7-5/Record | #C62F2F | Microphone button and dot while recording; pulse ring at 18% |
| S7-5/Record lip | #7D1B1B | Drop shadow under the recording microphone button |
| S7-5/Mic off | #9AA0AB, lip #7C828D | Microphone button while the microphone is opening |
| S7-5/Placeholder | #7B8190 | Placeholder in the answer field |
| S7-5/Quiet text | #6A7080 | Privacy line under the recorder; rows not ticked beside the model |
| S7-5/Quiet stroke | #B9BEC8 | Stroke of a tick box not ticked, beside the model |
| S7-5/Time note | fill #FDF2DF, text #A3610C, lip #F1CF9A | The "30 seconds left" note |
| S7-5/No picture | fill #EEF0F3, text #6A7080 | Fallback box when a picture file is missing |
| Ink | #1D1F25 (lip #000000) | Learner's bubble, model card, selected switch side, ticked box, microphone button (also used by `Button/Primary`) |
| Text | #16181D | Main text |
| Body 2 | #3D4250 | Secondary text |
| Focus ring | #3557C5, 3 thick, 2 away from the edge | Any focused control |

Text styles (desktop size first; phone sizes are in each screen). Letter spacing is a percentage of the font size. Where the line height is "auto" the page uses the font's own (about 126% for Outfit).

| Name | Font | Desktop size / line height | Weight | Letter spacing | Colour |
|---|---|---|---|---|---|
| S7-5/Stage title | Switzer | 70 / 74 | 750 | −2.5% | #16181D |
| S7-5/Lead | Outfit | 27 / 36 | 400 | 0 | #3D4250 |
| S7-5/Checklist teach | Outfit | 29 / 37 | 600 | 0 | #16181D |
| S7-5/Checklist number | Switzer | same size as its row | 800 | 0 | as its row |
| S7-5/Situation | Switzer | 32 / 42 | 500 (quoted words 800) | −1.2% | #16181D |
| S7-5/Question mark | Switzer | 53 / auto | 800 | 0 | #0F6B66 |
| S7-5/Person name | Switzer | 28 / 31 | 750 | −2% | #16181D |
| S7-5/Person place | Outfit | 18 / auto | 400 | 0 | #3D4250 |
| S7-5/Bubble | Outfit | 27 / 35 | 500 | 0 | #16181D or #FFFFFF |
| S7-5/Reply | Outfit | 27 / 35 | 600 | 0 | #16181D |
| S7-5/Ask | Outfit | 22 / auto | 400 | 0 | #3D4250 |
| S7-5/Feedback | Outfit | 27 / 36 | 600 | 0 | #16181D or #136C3E |
| S7-5/Chip | Outfit | 18 / auto | 700 | 0 | #0F6B66 |
| S7-5/Driver line | Switzer | 35 / 46 | 750 | −1% | #16181D |
| S7-5/Panel prompt | Outfit | 25 / 33 | 400 | 0 | #16181D |
| S7-5/Panel title | Switzer | 35 / 39 | 750 | −2% | #16181D |
| S7-5/Panel lead | Outfit | 21 / auto | 400 | 0 | #3D4250 |
| S7-5/Switch | Outfit | 24 / auto | 700 | 0 | #FFFFFF or #4B4533 |
| S7-5/Recorder state | Outfit | 24 / 31 | 600 | 0, tabular numbers | #16181D |
| S7-5/Small print | Outfit | 18 / auto | 400 | 0 | #6A7080 |
| S7-5/Field | Outfit | 27 / 36 | 400 | 0 | #16181D |
| S7-5/Note | Outfit | 21 / 28 | 600 | 0 | #16181D |
| S7-5/Label | Outfit | 18 / auto | 700 | 0 | #3D4250 |
| S7-5/Checklist tick | Outfit | 25 / 32 | 400 | 0 | #16181D |
| S7-5/Checklist small | Outfit | 20 / 25 (reminder), 21 / 26 (beside the model) | 400 | 0 | #16181D or #6A7080 |
| S7-5/Model | Switzer | 29 / 38 | 600 | −1% | #FFFFFF |
| S7-5/End title | Switzer | 53 / 61 | 750 | −3% | #16181D |
| S7-5/Card title | Switzer | 42 / 48 | 750 | −2.5% | #16181D |
| S7-5/Time note | Outfit | 20 / auto | 700 | 0 | #A3610C |

Icons. All are drawn on a 24 × 24 grid with a 2.4 stroke, round caps and round joins, in the colour of the text beside them:

| Icon | What is drawn |
|---|---|
| Speech bubble (outline) | Rounded rectangle with a small tail at the bottom left. Checklist point 1; the "Type" side of the switch |
| Key | Ring on the left, shaft to the right with two teeth. Checklist point 2 |
| Map pin | Pin outline with a filled dot. Checklist point 3 |
| Pointing hand | Outline of a hand pointing to the right. Checklist point 4 |
| Question mark | Thick stroke (3) with a filled dot. Checklist point 5 |
| Speaker | Filled speaker with two sound waves. Listen button; every sound button |
| Stop | Filled rounded square 11 × 11. Any sound that is playing; the microphone button while recording |
| Play | Filled triangle pointing right. "Play", "Play my recording" |
| Microphone | Filled capsule with a stand arc and a foot. Microphone button; the "Speak" side of the switch |
| Tick | Stroke 3. Success feedback; ticked boxes |
| Retry | Open circle with an arrowhead at the top right. "Try another way", "Re-record", "Play again" |
| Information | Circle outline with an "i". Coaching feedback |
| Phone | Outline of a phone with a short line near the bottom. Prop chip |

### Components this stage adds

Every size below is the desktop value (stage frame 1400 wide). Phone values are in the tables under each screen.

#### `S7-5/Part dots`

Shows which of the three parts (A delivery, B shop, C auto) is in hand. Shown on every screen except the checklist screen.

- Pill: 97 × 34, fill #FFFFFF, radius 99, drop shadow x 0, y 3, blur 0, #DCCFB2. Auto layout horizontal, gap 11, padding 10 top and bottom, 15 left and right.
- Three dots, each 15 × 15, round.

| Property | Values | What changes |
|---|---|---|
| Dot state | to do | Fill #CFD3DA |
| | current | Fill #FFFFFF with an inside stroke of 4, #1D1F25 (a ring) |
| | done | Fill #2FAE62 |
| Place | on the frame | As above, centred at the top of the stage frame (671, 110) |
| | in the end card | Fill #F3F4F6, no shadow, all three dots done |

Phone sizes (both): pill 64 × 24, padding 7 and 10, gap 7, dots 10 × 10, ring 3.

#### `S7-5/Checklist row`

One of the five points. The same five rows are used four times: on the teaching card, as a small reminder, as tick rows in the self-check, and beside the model.

Anatomy, left to right, auto layout horizontal, centred vertically, gap 15:
1. (tick and done variants only) **Tick box**: 36 × 36, radius 10, fill #FFFFFF, stroke 2 #1D1F25, with a white tick icon 26 that shows only when ticked.
2. **Icon circle**: round, fill #0F6B66, white icon in the middle.
3. **Text**: the number in Switzer 800 (in a space 1.1 × the font size wide), a space, then the words in Outfit.

| Variant | Icon circle / icon | Text | Other |
|---|---|---|---|
| Teach | 43 / 28 | 29 / 37, weight 600, #16181D | Row 43 high |
| Reminder | 34 / 23 | 20 / 25, weight 400, #16181D | Two columns of rows |
| Tick, not ticked | 43 / 28 | 25 / 32, weight 400, #16181D | Row at least 59 high, padding 4 top and bottom, 15 left and right, radius 15; the row is 15 wider than the list on each side, so its hover fill sticks out |
| Tick, ticked | same | same | Box fill #1D1F25, white tick |
| Tick, hover | same | same | Row fill #F1EAD8 |
| Tick, focus | same | same | Focus ring around the box only |
| Done, ticked | 34 / 23 | 21 / 26, weight 400, #16181D | Box fill #1D1F25, stroke #1D1F25, white tick; row 36 high |
| Done, not ticked | 34 / 23 | 21 / 26, #6A7080 | Box fill #FFFFFF, stroke 2 #B9BEC8, no tick |

Note: the tick box stroke is written as 2.5 in the code and is drawn 2 thick at 1×.

The five rows (number, icon, words): "1" speech bubble "Short, simple words" · "2" key "Say the key word clearly" · "3" map pin "Add a place or detail" · "4" pointing hand "Show or point" · "5" question mark "Check: “Is that clear?”".

#### `S7-5/Situation card`

The white card at the bottom of a situation screen.

- Frame: fill #FFFFFF, radius 31, drop shadow x 0, y 3, blur 0, #000000 at 25%. Auto layout horizontal, centred vertically, gap 34, padding 25 top, 31 right, 25 bottom, 36 left. Width hugs its content up to 1148.
- Text: S7-5/Situation. In the two conversations the quoted words are weight 800.
- Button: instance of `Button/Primary` big, 224 × 59, "Continue".

#### `S7-5/Question mark`

Only on the auto-driver situation screen. A white drop-shaped badge, 84 × 84, corner radius 50% on three corners and 12% on the bottom-left corner, drop shadow x 0, y 3, blur 0, #000000 at 25%. "?" centred, S7-5/Question mark.

#### `S7-5/Portrait`

The other person's face in a conversation. Circle 154 × 154, white stroke 5 inside the 154 (the picture shows 144 × 144), fill #DFE7D6 behind the picture, drop shadow x 0, y 6, blur 0, #DCCFB2. Picture fills the circle, cropped, never stretched.

| Person | Mood | Picture | When |
|---|---|---|---|
| Delivery person | neutral | `delivery-neutral`: a crop of the market scene; he holds his phone to his ear, market stalls behind | Start of the conversation and after "Try another way" |
| | annoyed | `delivery-annoyed`: frown, lowered brows, plain green background | Reply a |
| | confused | `delivery-confused`: raised brows, slightly open mouth, plain green background | Reply c |
| | happy | `delivery-happy`: wide smile, plain green background | Reply b |
| Shopkeeper | neutral | `shop-neutral`: a crop of the shop scene; she smiles and holds the charger and cable, shelves behind | Start and after "Try another way" |
| | annoyed | `shop-annoyed`: frown, lowered brows, plain green background | Reply a |
| | confused | `shop-confused`: raised brows, open mouth, plain green background | Reply c |
| | happy | `shop-happy`: wide smile, plain green background | Reply b |

Note: the two neutral pictures are crops of the wide scenes, so the background behind the head changes (scene to plain green) when the mood changes.

If a picture is missing the circle shows the fill #EEF0F3 with "Picture to come" in Outfit 12, #6A7080, centred. Not measured: this fallback was not rendered; the values are from the code.

#### `S7-5/Bubble`

Auto layout, padding 13 top and bottom, 21 left and right, radius 25 with one small corner of 4, drop shadow x 0, y 3, blur 0. A message is never wider than 84% of the conversation column.

| Variant | Fill | Text | Small corner | Shadow colour | Side |
|---|---|---|---|---|---|
| Other person | #FFFFFF | S7-5/Bubble, #16181D | bottom left | #DCCFB2 | left; a sound button follows it, gap 11 |
| Learner | #1D1F25 | S7-5/Bubble, #FFFFFF | bottom right | #000000 | right; the prop chip, when present, sits to its left, gap 11 |
| Driver | #FFFFFF | S7-5/Driver line | bottom right | #000000 at 25% | over the picture, top left; a sound button follows it, gap 11 |

Note: the driver's bubble sits on the left but has its small corner at the bottom right, like the learner's bubble.

#### `S7-5/Sound button`

Round button that plays a line again. 56 × 56, fill #FFFFFF, speaker icon 30 in #1D1F25, drop shadow x 0, y 3, blur 0.

| State | What changes |
|---|---|
| Default | Shadow #DCCFB2 in a conversation; #000000 at 25% beside the driver's line; #000000 on the model card |
| Hover | The whole button 6% darker |
| Playing | Fill #0F6B66, icon white. In a conversation the shadow becomes #08403D and the icon stays the speaker. On the model card the icon becomes the stop icon |
| Disabled (no sound file) | Fill #E3E6EB, icon #9AA0AB, shadow #CFD3DA. Only possible on the model card; in the conversations and beside the driver a button with no sound is not shown at all |
| Focus | Focus ring |
| Hidden | While a line of the story is playing, and before the driver has finished speaking |

Note: beside the driver's line and on the model card the playing button keeps its own shadow colour (black) and does not take the dark teal one.

#### `S7-5/Prop chip`

Only with the good reply in the shop. Pill, fill #FFFFFF, radius 99, drop shadow x 0, y 3, blur 0, #DCCFB2, 231 × 40. Auto layout horizontal, gap 6, padding 6 top and bottom, 9 left, 15 right. Phone icon 27 in #0F6B66, then "You show your phone" in S7-5/Chip.

#### `S7-5/Reply card`

One of three replies the learner can choose. Full width of the conversation column (952), at least 70 high (one line) and 92 with two lines; fill #FFFFFF, radius 22, drop shadow x 0, y 3, blur 0, #DCCFB2; padding 11 top and bottom, 22 left and right; text S7-5/Reply, left aligned.

| State | What it looks like |
|---|---|
| Default | As above. Nothing marks the good reply |
| Hover | 6% darker |
| Pressed | Same as hover |
| Focus | Focus ring. The first card is focused when the three cards appear |
| Chosen | The card is not restyled. All three cards and the question leave at once, and the chosen one travels up into the conversation and becomes the learner's bubble (see Motion) |
| Outcome shown | The cards are gone; `S7-5/Feedback` is in their place |
| Tried already | There is no such look. After "Try another way" all three cards come back in the default state, in the same order, the tried one included |

There is no disabled state: the cards are simply not on screen while a line is playing.

#### `S7-5/Feedback`

The coach area under the conversation after the other person has answered. A row (auto layout horizontal, centred vertically, gap 22): the message box, which fills the space left, and one button.

- Message box: radius 20, padding 17 top and bottom, 27 left and right, auto layout horizontal, top aligned, gap 16; icon 33; text S7-5/Feedback. 70 high with one line, 106 with two.
- Button: instance of `Button/Primary` big, 59 high.

| Variant | Box fill | Icon and text colour | Icon | Button |
|---|---|---|---|---|
| Coach (replies a and c) | #E9ECF1 | #16181D | information | retry icon 32 and "Try another way", 365 wide (box is then 565 wide) |
| Good (reply b) | #DCF6E6 | #136C3E | tick | "Next", 224 wide (box is then 706 wide) |

#### `S7-5/Speak-Type switch`

Chooses how to answer. Track 543 × 64, fill #E7DCC2, radius 99, padding 4, two equal sides with a gap of 4. Each side 266 × 56, radius 99, icon 26 and word centred, gap 11, S7-5/Switch.

| State | What changes |
|---|---|
| Speak selected | Left side fill #1D1F25, white microphone icon and "Speak"; right side no fill, #4B4533 speech-bubble icon and "Type" |
| Type selected | The reverse |
| Focus | Focus ring around the focused side |
| Locked (microphone opening or recording) | Both sides at 55% opacity; cannot be changed |

#### `S7-5/Mic button`

Round, 98 × 98, icon 53 white, drop shadow x 0, y 3, blur 0.

| State | Fill | Shadow | Icon |
|---|---|---|---|
| Idle | #1D1F25 | #000000 | microphone |
| Hover | 6% darker | | |
| Opening | #9AA0AB | #7C828D | microphone; cannot be tapped |
| Recording | #C62F2F | #7D1B1B, plus a ring that grows to 10 wide in #C62F2F at 18% and back, every 1.5 s | stop |
| Recorded | #1D1F25 | #000000 | microphone (a tap records again) |
| Focus | Focus ring | | |

#### `S7-5/Recorder`

White card that holds the microphone button and its words. 543 wide, fill #FFFFFF, radius 25, drop shadow x 0, y 3, blur 0, #DCCFB2, padding 17, auto layout horizontal, centred vertically, gap 20. Left: `S7-5/Mic button`. Right: a column of text.

| State | Right-hand column | Card height |
|---|---|---|
| Idle | "Tap the microphone and say it another way." in S7-5/Recorder state (two lines), then "Your voice stays on this device. Nobody else can hear it." in S7-5/Small print (two lines), 3 below | 145 |
| Opening | "Opening the microphone…" | 132 |
| Recording | A red dot 14 × 14 (#C62F2F), 11 to its right "Recording", then the time, for example "0:02" (minutes:seconds, counts up, stops by itself at 0:30) | 132 |
| Recorded | "Recorded. Listen, record again, or use it." (two lines), then 10 below two instances of `S7-5/Small button`: play icon "Play" (116 × 44) and retry icon "Re-record" (173 × 44), gap 10 | 149 |

#### `S7-5/Small button`

`Button/Ghost` at a smaller size: 44 high, padding 21 left and right, icon 22, Outfit 21, weight 700, gap 9. While its sound plays: fill #1D1F25, text and icon #FFFFFF, shadow #000000, the icon becomes stop and the word becomes "Stop" (119 wide).

#### `S7-5/Answer field`

Text box, 543 × 154, fill #FFFFFF, stroke 2 #1D1F25, radius 20, padding 14 top and bottom, 18 left and right. Text S7-5/Field, top left. Cannot be resized.

| State | What it looks like |
|---|---|
| Empty | Placeholder "Say it another way…" in #7B8190 |
| Focus | Focus ring outside the stroke. The field is focused as soon as "Type" is chosen |
| Typing | The learner's words in #16181D, exactly as typed |
| Nothing to use | Field unchanged; `S7-5/Note` appears under it (see below). The only check is "is there at least one character that is not a space"; there is no minimum length and no "wrong" look |
| Sent | The field is gone; the words are shown in `S7-5/Your response card` on the next screens |

#### `S7-5/Note`

A calm grey note. Full panel width (543), fill #E9ECF1, radius 15, padding 12 top and bottom, 19 left and right, text S7-5/Note. 80 high with two lines. Used for the "nothing here yet" note (under the recorder or the field) and for the four microphone notes (above the recorder).

#### `S7-5/Text button`

"Go on without a response". No fill, no shadow, 59 high, padding 8 left and right, Outfit 21, weight 600, #3D4250, underlined (underline 4 below the baseline). Hover: 8% darker. Disabled (microphone opening or recording): text #9AA0AB and a pill fill #E3E6EB appears behind it.

Note: the disabled look gives this text-only button a grey pill fill that it does not have when enabled.

#### `S7-5/Your response card`

Shows the learner's own answer on the self-check and model screens. Fill #FFFFFF, radius 20, drop shadow x 0, y 3, blur 0, #DCCFB2, padding 13 top and bottom, 17 left and right, 543 wide. First line "Your response" in S7-5/Label, then 5 below:

| Variant | Content | Height |
|---|---|---|
| Typed | The learner's words in S7-5/Panel prompt, line breaks kept; the text area is at most 160 high (nearly five lines), then it scrolls inside the card | 120 with two lines |
| Recorded | `S7-5/Small button` with play icon and "Play my recording" (248 × 44); while playing: "Stop" | 98 |
| None | "You went on without a response." in Outfit 21, #3D4250 | 80 |

#### `S7-5/Model card`

The model answer. 543 × 148, fill #1D1F25, radius 25, drop shadow x 0, y 3, blur 0, #000000, padding 17 top and bottom, 21 left and right, auto layout horizontal, centred vertically, gap 17. Left: the model sentence in S7-5/Model (three lines, 428 wide). Right: `S7-5/Sound button` (56).

#### `S7-5/Time note`

Pill at the top left of the stage frame, shown for the last 30 seconds of a part. 282 × 39 at 40, 107; fill #FDF2DF; radius 99; drop shadow x 0, y 3, blur 0, #F1CF9A; padding 7 top and bottom, 18 left and right; "30 seconds left for this part" in S7-5/Time note. Phone sizes: 187 × 25, Outfit 13, padding 5 and 12; at 31, 93 (portrait) and 146, 66 (landscape).

### Screens

#### Checklist (jump id `teach`)

The first screen. The narrator stands beside a wide card with the stage title, one sentence and the five points. Nothing plays until the learner taps. The learner can tap "Listen" to hear the narrator say the sentence, or "Start" to begin. This screen is not timed and has no part dots.

Desktop 1440 × 900:

- **Stage frame** (instance of `Shell/Stage frame`) · 20, 87 · 1400 × 788 · fill #F8F1E1 · radius 22
  - **Sheet** (instance of `Sheet`) · 20, 87 · 1400 × 788 · no dim fill on this screen · padding 28 · centres its content
    - **Narrator and card** (frame) · 181, 190 · 1078 × 582 · auto layout horizontal, gap 0, both stretched to the same height
      - **Narrator** (instance of `Narrator/Tall`) · 181, 190 · 266 × 582 · radius 28 on the two left corners, 0 on the right · drop shadow x 0, y 3, blur 0, #DCCFB2 · lilac room behind her; she is shown from the head to the waist: dark brown wavy hair, sage-green blazer over a white shirt, a gold watch, arms folded low
      - **Card** (instance of `Card`, wide) · 447, 190 · 812 × 582 · fill #FFFFFF · radius 0 on the two left corners, 28 on the right · drop shadow x 0, y 3, blur 0, #DCCFB2 · auto layout vertical, gap 15, padding 34 top and bottom, 42 left and right
        - **Title** (text) · 489, 223 · 728 × 74 · S7-5/Stage title, centred · "Say It Another Way"
        - **Narrator line** (text) · 489, 312 · 728 × 36 · S7-5/Lead, centred · "Sometimes people don't understand you. Say it another way."
        - **Checklist box** (frame) · 489, 364 · 728 × 295 · fill #F8F1E1 · radius 25 · auto layout vertical, gap 11, padding 17 top and bottom, 25 left and right
          - **Row 1** (instance of `S7-5/Checklist row`, Teach) · 514, 380 · 678 × 43 · "1" "Short, simple words"
          - **Row 2** · 514, 435 · 678 × 43 · "2" "Say the key word clearly"
          - **Row 3** · 514, 490 · 678 × 43 · "3" "Add a place or detail"
          - **Row 4** · 514, 544 · 678 × 43 · "4" "Show or point"
          - **Row 5** · 514, 599 · 678 × 43 · "5" "Check: “Is that clear?”"
          - In each row: icon circle 43 at x 514, white icon 28; text starts at x 573
        - **Buttons** (frame) · 489, 680 · 728 × 59 · auto layout horizontal, centred, gap 20
          - **Listen** (instance of `Button/Ghost`) · 637, 680 · 189 × 59 · speaker icon 28, gap 12, "Listen" · Outfit 27, weight 700
          - **Start** (instance of `Button/Primary`, big) · 845, 680 · 224 × 59 · "Start" · Outfit 31, weight 700

States on this screen:
- "Start" has the focus ring when the screen opens.
- Listen, playing (3.4 s, or until tapped again): the button becomes fill #1D1F25, text and icon #FFFFFF, shadow #000000, stop icon and the word "Stop" (172 wide; the pair of buttons stays centred, so Stop is at 645 and Start at 837). The narrator's mouth moves with the sound.
- Listen, no sound file: `Button/Ghost` disabled, fill #E3E6EB, text #9AA0AB, shadow #CFD3DA, speaker icon and the words "No sound" (228 wide).

Phone portrait 390 × 844: the narrator becomes a round picture sitting on the top edge of the card.
- Narrator: circle 105 × 105 at 143, 181, white stroke 3, drop shadow x 0, y 6, blur 18, spread −6, #0E1620 at 55%; head and shoulders. Its lower half overlaps the card.
- Card: 34, 234 · 322 × 491 · radius 16 on all corners · padding 60 top, 24 sides, 19 bottom · gap 9.
- Title 40 / 42, two lines ("Say It Another" / "Way"). Narrator line 16 / 22, two lines.
- Checklist box 274 × 210, radius 14, padding 10 and 14, gap 7. Icon circle 30, icon 19, row gap 10, text 17 / 21; row 2 wraps to two lines.
- Buttons at y 661: Listen 109 × 44 (Outfit 15, icon 16), Start 140 × 44 (Outfit 18), gap 11.

Phone landscape 844 × 390: as desktop, side by side, but tighter.
- Narrator panel 85 × 297 at 214, 69, radius 16 on the left corners. Card 330 × 297 at 300, 69, radius 18 on the right corners, padding 14 and 17, gap 6.
- Title 30 / 32, one line. Narrator line 16 / 22, two lines.
- Checklist box 296 × 144, radius 14, padding 6 and 12, gap 3; icon circle 24, icon 16; text 14 / 18.
- Buttons at y 323: Listen 107 × 44, Start 140 × 44, gap 8.
- Note: here the buttons end 1 below the card's bottom edge (buttons end at y 367, card at y 366), so the card has no bottom padding and the button lips hang over its edge.

#### Situation (jump ids `A:intro`, `B:intro`, `C:intro`)

Opens each part. The wide picture fills the stage frame; a white card at the bottom says what happened. The learner taps "Continue". The part's 180 seconds start when this screen appears.

Desktop 1440 × 900 (shown for `A:intro`):

- **Stage frame** · 20, 87 · 1400 × 788 · clips its content
  - **Picture** (image) · fills the frame · image fill, cropped to fill, centred · `scenes/delivery.webp` · it grows slowly to 102.5% from its centre and stays there (1435 × 807 at 3, 77)
  - **Part dots** (instance of `S7-5/Part dots`) · 671, 110 · 97 × 34 · first dot current, the other two to do
  - **Situation card** (instance of `S7-5/Situation card`) · 146, 704 · 1148 × 134 · bottom centred, 36 from the frame's bottom edge
    - **Text** · 182, 729 · 823 × 84, two lines · "You said: **“My house is near the market.”** The delivery person does not understand." (the quoted sentence with its quotation marks is weight 800)
    - **Continue** (instance of `Button/Primary`, big) · 1039, 742 · 224 × 59 · "Continue" · has the focus ring when the screen opens

| Screen | Jump id | Picture | Part dots | Card | Text | Extra |
|---|---|---|---|---|---|---|
| Delivery: situation | `A:intro` | `scenes/delivery.webp`: a busy market street; a delivery person in an orange polo shirt and blue cap, parcel under his arm, talks on his phone | current, to do, to do | 146, 704 · 1148 × 134 | "You said: **“My house is near the market.”** The delivery person does not understand." (two lines) | Status pill "Part A" |
| Shop: situation | `B:intro` | `scenes/shop.webp`: a mobile shop; the shopkeeper, a woman with short curly hair and a pink shirt, holds up a laptop charger and its cable | done, current, to do | 152, 729 · 1135 × 109 · text 189, 763 · 810 × 42 · button 1033, 754 | "You said: **“I want a charger.”** She brings a laptop charger." (one line) | Status pill "Part B" |
| Auto: situation | `C:intro` | `scenes/auto.webp`: a green and yellow auto-rickshaw at a market; the driver, grey hair and moustache, blue shirt, leans out and looks at the learner | done, done, current | 146, 704 · 1148 × 134 | "You want to go to Gandhi Hospital. The driver does not understand. Say it another way." (two lines, all weight 500) | Status pill "Part C" · **Question mark** (instance of `S7-5/Question mark`) at 874, 158 · 84 × 84 |

Note: the part dots pill lies over the picture and covers part of the person's head (the delivery person's cap, the shopkeeper's hair).
Note: on `C:intro` the question mark covers the top right of the driver's hair and forehead on desktop.

Phone portrait 390 × 844: the picture fills the 350 × 742 frame (only the middle strip of it is seen, so the person fills the screen). Part dots at 163, 95. The card becomes a column: 322 wide at x 34, 14 from the frame's bottom; padding 16; gap 12; radius 18; text 19 / 25 (three lines for A and C: card 162 high at y 648; two lines for B: card 137 high at y 673); "Continue" under the text, full width 290 × 44, Outfit 18. Question mark 48 × 48 at 234, 230, "?" 31.
Note: in portrait the question mark sits over the driver's shoulder, to the left of his chin, not above his head.

Phone landscape 844 × 390: as desktop, scaled to the 569 × 320 frame. Part dots at 390, 66. Card 466 wide at x 189, 8 from the frame's bottom; radius 16; padding 8 top, 10 right, 8 bottom, 14 left; gap 10; text 15 / 20 in a 292-wide column (two lines for A and B: card 60 high at y 310; three lines for C: card 75 high at y 295); "Continue" 140 × 44, Outfit 17. Question mark 44 × 44 at 485, 87, "?" 26.

#### Conversation: three replies (jump ids `A:choose`, `B:choose`)

The picture steps back (blurred and washed out). The other person's face, name and place are at the top; their first line is a bubble; under it the question and three reply cards. The learner taps one reply, or taps the sound button to hear the line again.

Desktop 1440 × 900 (shown for `A:choose`):

- **Stage frame** · 20, 87 · 1400 × 788 · clips its content
  - **Picture** (image) · the part's scene, scaled to 110% from its centre (1540 × 866 at −50, 48) · layer blur 21 · saturation 80%
  - **Wash** (rectangle) · fills the frame · #FAF4E6 at 80%
  - **Part dots** (instance of `S7-5/Part dots`) · 671, 110
  - **Conversation column** (frame) · 244, 87 · 952 × 788 · three rows: person (hugs), thread (fills what is left, scrolls if needed), bottom area (hugs) · gap 17 · padding 73 top, 28 bottom
    - **Person** (frame) · 244, 160 · 952 × 216 · auto layout vertical, centred, gap 8
      - **Portrait** (instance of `S7-5/Portrait`, delivery, neutral) · 643, 160 · 154 × 154
      - **Name** (text) · 619, 322 · 201 × 31 · S7-5/Person name, centred · "Delivery person"
      - **Place** (text) · 619, 353 · 201 × 23 · S7-5/Person place, centred · "On the phone"
    - **Thread** (frame) · 244, 393 · 952 × 141 · auto layout vertical, gap 13, padding 2 top and sides, 6 bottom
      - **Message** (frame) · 246, 395 · auto layout horizontal, centred vertically, gap 11
        - **Bubble** (instance of `S7-5/Bubble`, other person) · 246, 395 · 640 × 60 · "Madam, I'm near the market. Where is your house?"
        - **Hear it again** (instance of `S7-5/Sound button`) · 897, 397 · 56 × 56
    - **Bottom area** (frame) · 244, 551 · 952 × 296
      - **Question** (text) · 244, 551 · 952 × 28 · S7-5/Ask, centred · "What do you say now?"
      - **Replies** (frame) · 244, 590 · 952 × 257 · auto layout vertical, gap 13
        - **Reply a** (instance of `S7-5/Reply card`) · 244, 590 · 952 × 70 · "Near the market, I told you!" · has the focus ring when the cards appear
        - **Reply b** · 244, 673 · 952 × 92 · "The vegetable market. My house is just past the temple. Blue gate. Is that clear?" (two lines)
        - **Reply c** · 244, 777 · 952 × 70 · "It's there only, you know."

| Screen | Jump id | Picture behind | Portrait | Name / place | First line (bubble size) | Replies a, b, c | Part dots |
|---|---|---|---|---|---|---|---|
| Delivery: three replies | `A:choose` | `scenes/delivery.webp` | `delivery-neutral` | "Delivery person" / "On the phone" | "Madam, I'm near the market. Where is your house?" (640 × 60; sound button at x 897) | "Near the market, I told you!" · "The vegetable market. My house is just past the temple. Blue gate. Is that clear?" · "It's there only, you know." | current, to do, to do |
| Shop: three replies | `B:choose` | `scenes/shop.webp` | `shop-neutral` | "Shopkeeper" / "At the mobile shop" | "This one?" (153 × 60; sound button at x 411) | "Charger, charger!" · "A phone charger. For this phone. Type-C." · "No, not that." (all one line: cards at y 612, 694, 777, each 70 high; question at y 572) | done, current, to do |

States on this screen:
- **Line playing** (reached from the situation screen by "Continue"; lasts as long as the first line: 2.7 s for the delivery person, 0.6 s for the shopkeeper): the same layout with only the person and the first bubble. No sound button, no question, no reply cards; the bottom area is empty. When the line ends the question and the three cards appear and the first card takes the focus.
- **Hear it again, playing**: the sound button turns teal (see `S7-5/Sound button`). The reply cards stay usable.
- **After "Try another way"**: this screen again, portrait back to neutral, only the first bubble in the thread, all three cards in the default state.
- Reply cards: hover, pressed, focus as in `S7-5/Reply card`.

Phone portrait 390 × 844: one column 322 wide at x 34; padding 54 top, 14 bottom; gap 10. Picture blur 12. Part dots at 163, 95. Portrait 96 × 96 at 147, 136 (white stroke 4, shadow y 3); name 17 / 19; place 12. Thread starts at y 281: bubble text 16 / 21, padding 7 and 12, radius 14 (small corner 4), a message may be 92% of the column; the delivery person's line wraps to two lines (bubble 242 × 56); sound button 44 × 44, icon 21. Question 14, at y 621. Reply cards 322 wide at the bottom of the frame: 48 high with one line, 54 with two; radius 14; padding 6 and 13; text 16 / 21; gap 7.

Phone landscape 844 × 390: two columns. Left column 121 wide at x 148, centred vertically: portrait 76 × 76 (stroke 4, shadow y 3), name 17 / 19 ("Delivery person" wraps onto two lines), place 12. Right column 416 wide at x 280: thread from y 98 (bubble text 14 / 18, padding 5 and 10, radius 14; sound button 44), then the three reply cards at the bottom, each 416 × 44, radius 14, padding 4 and 10, text 14 / 17, gap 5 (y 228, 277, 326). The question "What do you say now?" is not shown. Part dots at 390, 66. Blur 10.

#### Conversation: outcome (jump ids `A:a`, `A:c`, `A:b`, `B:a`, `B:c`, `B:b`)

After a reply is chosen: the learner's words are in the thread as a dark bubble, the other person has answered, the face has changed, and the coach area gives one line of feedback with one button. Wrong replies (a and c) offer "Try another way"; the good reply (b) offers "Next".

Desktop 1440 × 900 (shown for `A:a`). Picture, wash, part dots, person block as on the three-replies screen, except the portrait:

- **Portrait** (instance of `S7-5/Portrait`, delivery, annoyed) · 643, 160 · 154 × 154
- **Thread** (frame) · 244, 393 · 952 wide · auto layout vertical, gap 13
  - **First line** · bubble 246, 395 · 640 × 60 · "Madam, I'm near the market. Where is your house?" · sound button 897, 397
  - **Learner's reply** (instance of `S7-5/Bubble`, learner) · right aligned, right edge at x 1194 · 832, 467 · 362 × 60 · "Near the market, I told you!"
  - **Answer** (instance of `S7-5/Bubble`, other person) · 246, 540 · 506 × 60 · "I am at the market only! Which market?" · **Hear it again** (instance of `S7-5/Sound button`) · 763, 542
- **Coach area** (instance of `S7-5/Feedback`, coach) · 244, 740 · 952 × 106 · bottom of the column
  - **Message box** · 244, 740 · 565 × 106 · information icon 33 at 271, 760 · text at 320, 758 · "Saying it louder doesn't help. Add a place or a detail." (two lines)
  - **Try another way** (instance of `Button/Primary`, big) · 831, 764 · 365 × 59 · retry icon 32, "Try another way" · has the focus ring

| Screen | Jump id | Portrait | Learner's bubble (x, y · size) | Answer bubble (size) and its sound button x | Coach area | Feedback words | Button |
|---|---|---|---|---|---|---|---|
| Delivery: reply a (annoyed) | `A:a` | `delivery-annoyed` | "Near the market, I told you!" · 832, 467 · 362 × 60 | "I am at the market only! Which market?" · 506 × 60 at y 540 · 763 | coach · y 740 · box 565 × 106 | "Saying it louder doesn't help. Add a place or a detail." | "Try another way" at 831, 764 |
| Delivery: reply c (confused) | `A:c` | `delivery-confused` | "It's there only, you know." · 867, 467 · 327 × 60 | "Sorry, I don't know this area." · 375 × 60 at y 540 · 632 | coach · y 740 · box 565 × 106 | "'There' and 'you know' don't tell him anything. Use a landmark." | "Try another way" at 831, 764 |
| Delivery: reply b (success) | `A:b` | `delivery-happy` | "The vegetable market. My house is just past the temple. Blue gate. Is that clear?" · 398, 467 · 796 × 94 (two lines) | "OK, I can see the temple. Blue gate. I'm coming." · 599 × 60 at y 574 · 856 | good · y 776 · box 706 × 70 | "Yes. You used a landmark, a detail and a check." (one line) | "Next" · 972, 782 · 224 × 59 |
| Shop: reply a (annoyed) | `B:a` | `shop-annoyed` | "Charger, charger!" · 941, 467 · 253 × 60 | "Charger only, no? This is a charger." · 453 × 60 at y 540 · 710 | coach · y 740 · box 565 × 106 | "Repeating the same word doesn't help. Say what kind of charger." | "Try another way" at 831, 764 |
| Shop: reply c (confused) | `B:c` | `shop-confused` | "No, not that." · 1004, 467 · 190 × 60 | "Which phone?" · 209 × 60 at y 540 · 467 | coach · y 776 · box 565 × 70 | "Now say what you do want." (one line) | "Try another way" at 831, 782 |
| Shop: reply b (success) | `B:b` | `shop-happy` | "A phone charger. For this phone. Type-C." · 668, 467 · 526 × 60 · with **Prop chip** (instance of `S7-5/Prop chip`) to its left at 426, 477 · 231 × 40 · "You show your phone" | "Ah, Type-C. Here." · 254 × 60 at y 540 · 511 | good · y 740 · box 706 × 106 | "Yes. Short words, the key word 'phone', and you showed it." (two lines) | "Next" · 972, 764 · 224 × 59 |

In the shop screens the first line is "This one?" (bubble 153 × 60, sound button at x 411) and the name block reads "Shopkeeper" / "At the mobile shop". In all six the part dots are the same as on that part's three-replies screen.

Note: on the two success screens the part's dot is still "current"; it turns green only on the next screen, after "Next".

States on this screen:
- **Reply landing** (between the tap and the outcome): the three cards and the question leave; the chosen card travels into the thread and becomes the learner's bubble (0.3 s); the face changes at once (0.2 s cross-fade); the answer bubble fades in 0.4 s later and its sound starts 0.45 s after the tap. While the answer plays the coach area is empty and no sound buttons are shown. When the answer ends (0.8 to 3.0 s, see the sounds table) the coach area fades in, the sound buttons appear, and the button takes the focus.
- **Hear it again, playing**: that sound button turns teal.
- On a success screen the part can no longer time out, and the time note is removed.

Phone portrait 390 × 844: person block and thread as on the three-replies screen. The learner's bubble is right aligned (up to 293 wide; the long delivery reply takes three lines, 293 × 77); the prop chip goes under the learner's bubble, right aligned, 6 below it, 152 × 26, icon 18, text 12. The coach area is a column at the bottom, gap 10: message box 322 wide, radius 12, padding 10 and 16, icon 20, text 16 / 22 (64 high with two lines, 42 with one), then the button full width 322 × 44 (Outfit 18, icon 19).

Phone landscape 844 × 390: left column as on the three-replies screen with the new portrait. Right column: thread from y 98 (bubbles 14 / 18; the prop chip stays to the left of the learner's bubble, 152 × 26); coach area is one row at the bottom (y 325), gap 8: message box radius 12, padding 5 and 10, icon 16, text 13 / 18 (242 wide for coach, 338 for good; 45 high with two lines, 28 with one), button 44 high, Outfit 14: "Try another way" 166 wide with icon 15, "Next" 70 wide.

#### Auto: speak (jump id `C:speak`)

The auto-driver part uses a split screen: the picture keeps the left 56% with the driver's line over it; a cream panel on the right holds the task. This screen is the first one after the driver has spoken, with "Speak" selected. The learner can record (tap the microphone, tap again to stop), listen, record again, switch to typing, use the response, or go on without one.

Desktop 1440 × 900:

- **Stage frame** · 20, 87 · 1400 × 788 · clips its content
  - **Picture** (image) · 20, 87 · 784 × 788 · `scenes/auto.webp`, cropped to fill, centred (the middle of the picture: the driver and the front of the auto) · no blur
  - **Part dots** (instance of `S7-5/Part dots`) · 671, 110 · done, done, current · it lies over the picture
  - **Driver's line** (frame) · 54, 163 · auto layout horizontal, centred vertically, gap 11
    - **Bubble** (instance of `S7-5/Bubble`, driver) · 54, 163 · 302 × 71 · "Kahan? Where?"
    - **Hear the driver again** (instance of `S7-5/Sound button`) · 366, 170 · 56 × 56 · shadow #000000 at 25%
  - **Panel** (frame) · 804, 87 · 616 × 788 · fill #F8F1E1 · auto layout vertical, gap 15, padding 70 top, 36 left and right, 28 bottom · scrolls vertically if its content is taller
    - **Prompt** (text) · 840, 157 · 543 × 66 · S7-5/Panel prompt · "You want to go to Gandhi Hospital. The driver does not understand. Say it another way."
    - **Switch** (instance of `S7-5/Speak-Type switch`, Speak selected) · 840, 239 · 543 × 64 · "Speak" at 844, 243 · "Type" at 1114, 243
    - **Recorder** (instance of `S7-5/Recorder`, idle) · 840, 318 · 543 × 145
      - **Mic button** (instance of `S7-5/Mic button`, idle) · 857, 342 · 98 × 98 · has the focus ring when the screen opens
      - **State** (text) · 975, 335 · 392 wide · "Tap the microphone and say it another way."
      - **Privacy line** (text) · 975, 400 · 392 × 46 · "Your voice stays on this device. Nobody else can hear it."
    - **Actions** (frame) · 840, 479 · 543 × 126 · auto layout horizontal, wraps, gap 17 across and 8 down
      - **Use my response** (instance of `Button/Primary`) · 840, 479 · 280 × 59 · "Use my response" · Outfit 27, weight 700
      - **Go on without a response** (instance of `S7-5/Text button`) · 840, 546 · 258 × 59 · "Go on without a response"
    - **Reminder** (frame) · 840, 654 · 543 × 193 · pinned to the bottom of the panel · top stroke 2 #E7DCC2 · padding 14 top
      - **Title** (text) · 840, 670 · S7-5/Label · "The five points"
      - **Rows** (frame) · 840, 701 · 543 × 146 · two columns of 263, gap 17 across and 7 down · five instances of `S7-5/Checklist row`, Reminder: row 1 at 840, 701 · row 2 at 1120, 701 (wraps to two lines) · row 3 at 840, 757 · row 4 at 1120, 757 · row 5 at 840, 798 (wraps to two lines)

Note: the two action buttons do not fit on one line (280 + 17 + 258 is more than 543), so "Go on without a response" always sits on a second line under "Use my response".

States on this screen:
- **Driver speaking** (reached from `C:intro` by "Continue"; 0.9 s): the panel shows only the prompt and, 15 below it at 840, 239, "Auto driver is speaking…" in S7-5/Panel lead. No sound button beside the driver's bubble. Then this screen appears.
- **Opening the microphone** (after a tap on the microphone, until the browser answers): recorder in the opening state; the switch is locked (55%); "Use my response" is `Button/Primary` disabled (fill #E3E6EB, text #9AA0AB, shadow #CFD3DA); the text button is disabled.
- **Recording**: recorder in the recording state (card 132 high, so the actions move up to y 465); switch locked; both actions disabled as above. A tap on the microphone stops it. It stops by itself at 30 seconds; no countdown is shown. The driver's sound button does nothing while recording.
- **Recorded (done)**: recorder in the recorded state (card 149 high; actions at y 483); switch and actions usable again. "Play" plays the learner's own recording (the button reads "Stop" while it plays); "Re-record" or a tap on the microphone deletes it and records again.
- **No microphone**: the recorder goes back to idle and an instance of `S7-5/Note` appears above it at 840, 318 (543 × 80); the recorder moves down to y 413, the actions to y 574. Four wordings, one for each cause: refused ("The microphone is off for this page. You can type your response instead."), cannot record ("This browser cannot record here. You can type your response instead."), failed ("The recording did not work. Try again, or type your response instead."), page was hidden during a recording ("Recording stopped because the page was hidden. Record again when you are ready."). The note goes away when the learner taps the microphone again.
- **Nothing to use** ("Use my response" with no recording): an instance of `S7-5/Note` appears between the recorder and the actions at 840, 479: "Nothing here yet. Try a few words, or go on to see a model." The actions move down to y 574. The note goes away when a recording starts, when the learner types, or when the way of answering is switched.
- Note: whenever a note is showing, the panel's content is taller than the panel (the reminder would end at y 908, the panel ends at y 875), so the last reminder row is cut off and the panel scrolls.
- **Switching to Type**: a tap on "Type" goes to the type screen. A recording that was made is kept and is still there on coming back; a typed draft is kept the same way. Only the one on screen is sent by "Use my response".

Phone portrait 390 × 844: picture on top, panel under it.
- Picture 350 × 208 at 20, 82 (the top 28% of the frame; almost the whole picture is seen). Part dots at 163, 95. Driver's bubble at 32, 134 · 173 × 41 · Switzer 20 / 26 · padding 7 and 12 · radius 14; sound button 44 × 44 at 212, 132.
- Note: here the bubble and its sound button lie over the driver; the sound button covers his face.
- Panel 350 × 534 at 20, 290 · padding 16 top and sides, 14 bottom · gap 12. Prompt 15 / 20 (two lines). Switch 318 × 52 (sides 153 × 44, Outfit 15, icon 17). Recorder 318 × 91, radius 14, padding 10, gap 11; mic 64 × 64, icon 33; state 15 / 20; privacy line 12. "Use my response" 161 × 44 (Outfit 15); "Go on without a response" 172 × 44 (Outfit 14) on the next line. Reminder at the bottom: one column of five rows, each 24 high, gap 4, icon circle 24, icon 16, text 13 / 16; title 12.
- Recorded: recorder 108 high; "Play" 78 × 44, "Re-record" 115 × 44, Outfit 14, icon 15. Recording: recorder 83 high, dot 9. Note: 318 × 53, radius 10, padding 8 and 13, text 14 / 19; with a note showing the panel scrolls.

Phone landscape 844 × 390: as desktop, scaled, side by side. Picture 319 × 320 at 138, 58. Part dots at 390, 66. Driver's bubble at 148, 103 · 161 × 35 · Switzer 19 / 25; sound button 44 at 313, 98. Panel 250 × 320 at 456, 58 · padding 38 top, 12 sides, 8 bottom · gap 7. Sizes of the parts as in portrait, but only 226 wide: prompt three lines; switch 226 × 52 (sides 107 × 44); recorder 226 × 120 (state text three lines); "Use my response" 158 × 44; reminder in two columns of 110. The content is about 560 high in a 320 panel, so the panel always scrolls here; at rest the learner sees the prompt, the switch, the recorder and the top of "Use my response".

#### Auto: type (jump id `C:type`)

The same screen with "Type" selected. The recorder is replaced by the answer field.

Desktop 1440 × 900: everything as on the speak screen except:

- **Switch** (instance of `S7-5/Speak-Type switch`, Type selected) · 840, 239
- **Answer field** (instance of `S7-5/Answer field`, empty) · 840, 318 · 543 × 154 · placeholder "Say it another way…" · takes the focus when the screen opens
- **Actions** · 840, 488 · "Use my response" at 840, 488 · "Go on without a response" at 840, 555
- **Reminder** · 840, 654 (unchanged)

States on this screen:
- Empty, focus, typing, as in `S7-5/Answer field`. There is no character count, spellcheck or correction.
- **Nothing to use** ("Use my response" with an empty field or only spaces): `S7-5/Note` at 840, 488 with "Nothing here yet. Try a few words, or go on to see a model."; actions move to y 583, reminder to y 724 (cut off at the bottom; the panel scrolls). The note goes away at the next keystroke.
- **Sent**: "Use my response" with any text goes to the self-check; the words are shown there exactly as typed.
- A tap on "Speak" goes back to the speak screen; the draft is kept.

Phone portrait: field 318 × 92 at 36, 422, radius 12, padding 8 and 10, text 16 / 22; actions at y 526 and 575; reminder as on the speak screen. Phone landscape: field 226 × 92 at 468, 223; the panel scrolls.

#### Auto: self-check (jump id `C:check`)

After "Use my response". The learner sees their own response and ticks which of the five points they used. Any number of ticks is fine, none is needed, none is ticked for them. Then "See a model". The model is not on this screen.

Desktop 1440 × 900: picture, part dots and driver's line as on the speak screen. Panel content:

- **Title** (text) · 840, 157 · 543 × 39 · S7-5/Panel title · "What did you use?"
- **Lead** (text) · 840, 203 · 543 × 26 · S7-5/Panel lead · "Tick what you used. Any number is fine." (7 below the title, not the usual 15)
- **Your response** (instance of `S7-5/Your response card`, typed) · 840, 244 · 543 × 120 · label "Your response" at 857, 257 · text at 857, 285, 510 wide · in the jumped screen: "Gandhi Hospital. Big hospital, near the bus stand." (two lines)
- **Tick list** (frame) · 840, 379 · 543 × 322 · auto layout vertical, gap 7 · five instances of `S7-5/Checklist row`, Tick, not ticked, each 59 high, at y 379, 445, 511, 577, 642 · tick box 36 at x 840 · icon circle 43 at x 892 · text at x 951 · the first row's box has the focus ring when the screen opens
- **Actions** · 840, 717 · **See a model** (instance of `Button/Primary`) · 222 × 59 · "See a model"

States on this screen:
- Each row toggles between not ticked and ticked on a tap anywhere on the row; hover and focus as in `S7-5/Checklist row`.
- Response recorded instead of typed: the card is the Recorded variant (98 high), so the tick list starts at y 357 and the button is at y 695.
- The jumped screen always shows the sample text above; in real use the card shows what the learner typed or recorded.

Phone portrait: panel as before (350 × 534 at 20, 290). Title 20 / 22; lead 14; response card 318 × 74 (radius 12, padding 7 and 10, label 12, text 15 / 20); tick rows 44 high, gap 4, box 26 (radius 7), icon circle 30, text 15 / 19; "See a model" 128 × 44 at y 699. Phone landscape: the same sizes 226 wide (lead wraps to two lines, three of the rows wrap); the panel scrolls; "See a model" 125 × 44.

#### Auto: model (jump id `C:model`)

After "See a model" (or straight from the speak or type screen by "Go on without a response"). The model answer is shown and played once; the learner's own response and ticks are beside it for comparison. Nothing is marked. "Continue" ends the stage.

Desktop 1440 × 900: picture, part dots and driver's line as before. Panel content:

- **Title** (text) · 840, 157 · S7-5/Panel title · "One way to say it"
- **Model** (instance of `S7-5/Model card`) · 840, 211 · 543 × 148 · text at 861, 228 · 428 × 115 · "Gandhi Hospital. The big hospital. Near the bus stand. Is that clear?" · **Hear the model** (instance of `S7-5/Sound button`) · 1307, 257 · 56 × 56
- **Your response** (instance of `S7-5/Your response card`, typed) · 840, 375 · 543 × 120
- **Checklist** (frame) · 840, 510 · 543 × 210 · auto layout vertical, gap 7 · five instances of `S7-5/Checklist row`, Done, each 36 high, at y 510, 553, 597, 640, 684 · box 36 at x 840 · icon circle 34 at x 892 · text at x 941 · rows the learner ticked are the "ticked" variant, the others "not ticked" (grey text, pale box)
- **Actions** · 840, 735 · **Continue** (instance of `Button/Primary`, big) · 224 × 59 · "Continue" · has the focus ring when the screen opens

States on this screen:
- **Model playing** (starts by itself on arrival, 5.1 s; again on a tap): the sound button is teal with a white stop icon; a tap stops it.
- **No sound file**: the sound button is disabled.
- **Response recorded**: the response card is the Recorded variant (98 high); checklist starts at y 488, "Continue" at y 713.
- **No response** (came by "Go on without a response"): the response card is the None variant at 840, 375 · 543 × 80 with "You went on without a response."; the checklist is not shown at all; "Continue" is at 840, 470.
- The jumped screen shows the sample text and no ticks.

Phone portrait: title 20 / 22; model card 318 × 86 at 36, 340 (radius 14, padding 10 and 12, text 17 / 22, three lines; sound button 44); response card 318 × 74; checklist rows 26 high, gap 4, box 26, icon circle 24, text 13 / 16; "Continue" 140 × 44 at y 681. Phone landscape: model card 226 × 102 (four lines); the rest as portrait, 226 wide; the panel scrolls.

#### End (jump id `done`)

After "Continue" on the model screen. The stage is marked done on the learning path.

Desktop 1440 × 900:

- **Stage frame** · 20, 87 · 1400 × 788 · fill #F8F1E1 · no picture
  - **Part dots** (instance of `S7-5/Part dots`, on the frame) · 671, 110 · all three done
  - **Sheet** (instance of `Sheet`) · no dim fill · padding 28
    - **Card** (instance of `Card`) · 398, 309 · 644 × 345 · fill #FFFFFF · radius 28 · drop shadow x 0, y 3, blur 0, #DCCFB2 · auto layout vertical, gap 15, padding 34 top and bottom, 42 left and right
      - **Dots** (instance of `S7-5/Part dots`, in the end card) · 671, 342 · 97 × 34 · centred · all three done
      - **Title** (text) · 440, 392 · 560 × 61 · S7-5/End title, centred · "Say it another way."
      - **Lead** (text) · 440, 468 · 560 × 72 · S7-5/Lead, centred, two lines · "Short words, the key word, a place or detail, show or point, then check."
      - **Buttons** · 440, 561 · auto layout horizontal, centred, gap 20
        - **Play again** (instance of `Button/Ghost`) · 496, 561 · 244 × 59 · retry icon 28, "Play again"
        - **Continue** (instance of `Button/Primary`) · 759, 561 · 186 × 59 · "Continue" · has the focus ring

Note: the three green dots appear twice on this screen, once in the pill at the top of the frame and once inside the card.

Phone portrait: card 322 × 215 at 34, 346, radius 18, padding 19 and 24, gap 9; title 31 / 35; lead 16 / 22 (two lines); "Play again" 140 × 44, "Continue" 107 × 44, Outfit 15. Part dots at 163, 95. Phone landscape: card 300 × 189 at 272, 123, radius 18, padding 14 and 17; title 26 / 30; buttons 137 × 44 and 105 × 44.

#### Time ran out (no jump id; open any part with `?limit=2500` added to the address and wait)

Each part has 180 seconds from its situation screen. With 30 seconds left the `S7-5/Time note` appears at the top left and stays. At zero, sound and recording stop, that part's conversation, draft, recording and ticks are cleared, and this card is shown over whatever layout was on screen (the picture stays as it was; the content of the stage is removed).

Desktop 1440 × 900:

- **Sheet** (instance of `Sheet`) · 20, 87 · 1400 × 788 · fill #16181D at 42% (it also dims the part dots) · padding 28
  - **Card** (instance of `Card`) · 398, 340 · 644 × 282 · radius 28 · drop shadow x 0, y 3, blur 0, #DCCFB2 · padding 34 and 42 · gap 15
    - **Title** (text) · 440, 373 · 560 × 48 · S7-5/Card title, centred · "Let’s start this part again"
    - **Lead** (text) · 440, 437 · 560 × 72 · S7-5/Lead, centred · "Time ran out for this part. It starts again from its beginning; the parts you finished are kept."
    - **Try again** (instance of `Button/Primary`, big) · 608, 530 · 224 × 59 · "Try again" · has the focus ring

Phone portrait: card 322 × 196 at 34, 355, radius 18; title 24 / 28; lead 16 / 22 (three lines); button 140 × 44. Phone landscape: card 300 × 176 at 272, 130; title 22 / 25.

### All the words

Top bar: "Back" · "Say It Another Way" · status pill "Story", "Part A", "Part B", "Part C", "Done".

Checklist (`teach`):
- "Say It Another Way"
- "Sometimes people don't understand you. Say it another way." (also spoken by the narrator)
- "1 Short, simple words"
- "2 Say the key word clearly"
- "3 Add a place or detail"
- "4 Show or point"
- "5 Check: “Is that clear?”"
- Buttons: "Listen" (while playing "Stop"; with no sound file "No sound") · "Start"

Part A, delivery:
- Situation: "You said: “My house is near the market.” The delivery person does not understand." · "Continue"
- Name and place: "Delivery person" · "On the phone"
- First line: "Madam, I'm near the market. Where is your house?"
- Question: "What do you say now?"

| Reply | Learner's words | Other person's answer | Feedback | Button |
|---|---|---|---|---|
| a | "Near the market, I told you!" | "I am at the market only! Which market?" | "Saying it louder doesn't help. Add a place or a detail." | "Try another way" |
| b | "The vegetable market. My house is just past the temple. Blue gate. Is that clear?" | "OK, I can see the temple. Blue gate. I'm coming." | "Yes. You used a landmark, a detail and a check." | "Next" |
| c | "It's there only, you know." | "Sorry, I don't know this area." | "'There' and 'you know' don't tell him anything. Use a landmark." | "Try another way" |

Part B, shop:
- Situation: "You said: “I want a charger.” She brings a laptop charger." · "Continue"
- Name and place: "Shopkeeper" · "At the mobile shop"
- First line: "This one?"
- Question: "What do you say now?"

| Reply | Learner's words | Other person's answer | Feedback | Button |
|---|---|---|---|---|
| a | "Charger, charger!" | "Charger only, no? This is a charger." | "Repeating the same word doesn't help. Say what kind of charger." | "Try another way" |
| b | "A phone charger. For this phone. Type-C." with the chip "You show your phone" | "Ah, Type-C. Here." | "Yes. Short words, the key word 'phone', and you showed it." | "Next" |
| c | "No, not that." | "Which phone?" | "Now say what you do want." | "Try another way" |

Part C, auto:
- Situation: "?" · "You want to go to Gandhi Hospital. The driver does not understand. Say it another way." · "Continue"
- Driver's line: "Kahan? Where?"
- While he speaks: "Auto driver is speaking…"
- Prompt: "You want to go to Gandhi Hospital. The driver does not understand. Say it another way."
- Switch: "Speak" · "Type"
- Recorder: "Tap the microphone and say it another way." · "Your voice stays on this device. Nobody else can hear it." · "Opening the microphone…" · "Recording" and the time, for example "0:02" · "Recorded. Listen, record again, or use it." · "Play" (while playing "Stop") · "Re-record"
- Answer field placeholder: "Say it another way…"
- Notes: "Nothing here yet. Try a few words, or go on to see a model." · "The microphone is off for this page. You can type your response instead." · "This browser cannot record here. You can type your response instead." · "The recording did not work. Try again, or type your response instead." · "Recording stopped because the page was hidden. Record again when you are ready."
- Actions: "Use my response" · "Go on without a response"
- Reminder: "The five points" and the five rows as on the checklist card
- Self-check: "What did you use?" · "Tick what you used. Any number is fine." · "Your response" · the five rows · "See a model"
- Model: "One way to say it" · "Gandhi Hospital. The big hospital. Near the bus stand. Is that clear?" · "Your response" · "Play my recording" (while playing "Stop") or the learner's typed words or "You went on without a response." · the five rows · "Continue"
- Sample text shown by the jump ids `C:check` and `C:model` (not part of the content): "Gandhi Hospital. Big hospital, near the bus stand."

End (`done`): "Say it another way." · "Short words, the key word, a place or detail, show or point, then check." · "Play again" · "Continue"

Time: "30 seconds left for this part" · "Let’s start this part again" · "Time ran out for this part. It starts again from its beginning; the parts you finished are kept." · "Try again"

Missing picture fallback: "Picture to come"

All of the above were checked against the running page and match the content file.

### Motion

| What | When | How long | Easing |
|---|---|---|---|
| Launch cover lifts into the top bar | Arriving from the learning path | See `Launch cover` | See `Launch cover` |
| Sheet (checklist card, end card, timeout card) fades in | When it appears | 0.2 s | ease |
| Narrator's mouth follows the sound; she breathes and gestures | While "Listen" plays | Length of the clip (3.4 s) | See `Narrator/Tall` |
| Picture shows or hides (opacity) | Leaving the checklist screen; arriving at the end screen | 0.25 s | ease |
| Picture changes to the next part's picture (cross-fade between two layers) | Start of parts B and C | 0.25 s | ease |
| Picture grows from 100% to 102.5% and stays | On each situation screen | 1.2 s | ease-out |
| Situation card and question mark fade in | On each situation screen | 0.25 s | ease |
| Picture blurs (0 to 21), loses saturation (to 80%), scales to 110%; the wash goes from 0% to 80% | Situation to conversation | 0.25 s | ease |
| Conversation column fades in | Situation to conversation | 0.25 s | ease |
| Chosen reply card travels from its place to the learner's bubble (moves and resizes from its top-left corner) | Tap on a reply | 0.3 s | cubic-bezier(0.2, 0.7, 0.2, 1) |
| Portrait cross-fades to the new mood | Tap on a reply; "Try another way" | 0.2 s | ease |
| Answer bubble fades in and rises 6 | 0.4 s after the tap on a reply | 0.22 s | ease-out |
| Answer sound starts | 0.45 s after the tap (0.12 s with reduced motion) | Length of the clip | n/a |
| Coach area fades in | When the answer sound ends | 0.2 s | ease |
| Split screen (picture and panel) fades in; the picture jumps to its 56% width with no slide | Auto situation to the driver's line | 0.25 s | ease |
| Microphone button ring pulses from 0 to 10 wide and back (#C62F2F at 18%) | While recording | 1.5 s, repeats | ease-in-out |
| Recording time counts up | While recording | Every second, up to 0:30 | n/a |
| Buttons change fill and text colour | Hover, playing, disabled | 0.15 s (darkening on hover 0.1 s) | ease |
| Buttons never move on hover or press | | | |

With reduced motion: no growing picture, no fades of the columns, no travelling card (the bubble simply appears), no late arrival of the answer bubble, no pulse; the picture and portrait change at once.

Timing with no sound file: a line stays on screen for a reading time instead (0.36 s for each word plus 0.5 s, at least 1.4 s) before the next step.

### How the screens connect

| From | What the learner does (or what ends) | To |
|---|---|---|
| Any screen | Taps "Back" in the top bar | Segment 7 learning path |
| Checklist (`teach`) | Taps "Listen" | Stays; the narrator's line plays; button reads "Stop" |
| Checklist (`teach`) | Taps "Start" | Delivery: situation (`A:intro`) |
| Delivery: situation (`A:intro`) | Taps "Continue" | Delivery: line playing, then by itself after 2.7 s: three replies (`A:choose`) |
| Delivery: three replies (`A:choose`) | Taps the sound button | Stays; the first line plays again |
| Delivery: three replies (`A:choose`) | Taps reply a | Reply landing, then when the answer ends (about 2.8 s): `A:a` |
| Delivery: three replies (`A:choose`) | Taps reply b | Reply landing, then (about 3.5 s): `A:b` |
| Delivery: three replies (`A:choose`) | Taps reply c | Reply landing, then (about 2.0 s): `A:c` |
| `A:a`, `A:c` | Taps "Try another way" | Delivery: three replies (`A:choose`), all three open again |
| `A:b` | Taps "Next" | Shop: situation (`B:intro`) |
| Shop: situation (`B:intro`) | Taps "Continue" | Shop: line playing, then after 0.6 s: three replies (`B:choose`) |
| Shop: three replies (`B:choose`) | Taps reply a / b / c | Reply landing, then `B:a` (about 2.9 s) / `B:b` (about 1.9 s) / `B:c` (about 1.3 s) |
| `B:a`, `B:c` | Taps "Try another way" | Shop: three replies (`B:choose`) |
| `B:b` | Taps "Next" | Auto: situation (`C:intro`) |
| Auto: situation (`C:intro`) | Taps "Continue" | Driver speaking, then after 0.9 s: Auto: speak (`C:speak`) |
| Auto: speak (`C:speak`) | Taps the microphone | Opening the microphone, then Recording (or a "no microphone" note) |
| Recording | Taps the microphone, or 30 s pass | Recorded |
| Recorded | Taps "Play" | Stays; own recording plays |
| Recorded | Taps "Re-record" or the microphone | Recording (the earlier take is deleted) |
| Auto: speak (`C:speak`) | Taps "Type" | Auto: type (`C:type`) |
| Auto: type (`C:type`) | Taps "Speak" | Auto: speak (`C:speak`) |
| Auto: speak with a recording, or Auto: type with text | Taps "Use my response" | Auto: self-check (`C:check`) |
| Auto: speak with no recording, or Auto: type with nothing typed | Taps "Use my response" | Stays; "Nothing here yet…" note appears |
| Auto: speak or Auto: type | Taps "Go on without a response" | Auto: model (`C:model`), "no response" variant, no self-check |
| Auto: self-check (`C:check`) | Taps a row | Stays; that row ticks or unticks |
| Auto: self-check (`C:check`) | Taps "See a model" | Auto: model (`C:model`); the model plays once |
| Auto: model (`C:model`) | Taps the sound button | Stays; the model plays or stops |
| Auto: model (`C:model`) | Taps "Continue" | End (`done`) |
| End (`done`) | Taps "Play again" | Checklist (`teach`), everything cleared |
| End (`done`) | Taps "Continue" | Segment 7 learning path, with Stage 5 marked done |
| Any screen of a part before it is won (parts A, B) or before "Continue" on the model (part C) | 150 s pass since that part's situation screen | Stays; the time note appears |
| The same | 180 s pass | Time ran out |
| Time ran out | Taps "Try again" | That part's situation screen (`A:intro`, `B:intro` or `C:intro`); finished parts stay finished |

### Pictures and sounds used

| What it shows | File path in the repository | Size in pixels | Where it is used |
|---|---|---|---|
| Market street; delivery person in an orange polo and blue cap on his phone, parcel under his arm | `segment-7/stage-5/assets/scenes/delivery.webp` | 1672 × 941 | `A:intro` full frame; blurred behind every part A conversation screen |
| Mobile shop; shopkeeper with short curly hair and a pink shirt holding a laptop charger and cable | `segment-7/stage-5/assets/scenes/shop.webp` | 1672 × 941 | `B:intro` full frame; blurred behind every part B conversation screen |
| Green and yellow auto-rickshaw at a market; the driver leans out | `segment-7/stage-5/assets/scenes/auto.webp` | 1672 × 941 | `C:intro` full frame; left side of every other part C screen |
| Delivery person, listening (crop of the scene) | `segment-7/stage-5/assets/portraits/delivery-neutral.webp` | 480 × 480 | `A:choose` |
| Delivery person, annoyed | `segment-7/stage-5/assets/portraits/delivery-annoyed.webp` | 480 × 480 | `A:a` |
| Delivery person, confused | `segment-7/stage-5/assets/portraits/delivery-confused.webp` | 480 × 480 | `A:c` |
| Delivery person, happy | `segment-7/stage-5/assets/portraits/delivery-happy.webp` | 480 × 480 | `A:b` |
| Shopkeeper, listening (crop of the scene) | `segment-7/stage-5/assets/portraits/shop-neutral.webp` | 480 × 480 | `B:choose` |
| Shopkeeper, annoyed | `segment-7/stage-5/assets/portraits/shop-annoyed.webp` | 480 × 480 | `B:a` |
| Shopkeeper, confused | `segment-7/stage-5/assets/portraits/shop-confused.webp` | 480 × 480 | `B:c` |
| Shopkeeper, happy | `segment-7/stage-5/assets/portraits/shop-happy.webp` | 480 × 480 | `B:b` |
| The narrator and her lilac room | See `Narrator/Tall` (artwork in `segment-3/assets/narrator/` and `segment-3/src/assets/art/bg-narrator.webp`) | See `Narrator/Tall` | `teach` |
| Fonts: Outfit (variable) and Switzer (variable) | `segment-7/assets/fonts/outfit-latin-wght-normal.woff2`, `segment-7/assets/fonts/Switzer-Variable.woff2` | n/a | Whole stage |

All icons are drawn in the code (no files); see the icon table above. The auto-driver part has no portrait.

| Sound (words) | File path in the repository | Length | Where it is used |
|---|---|---|---|
| Narrator: "Sometimes people don't understand you. Say it another way." | `segment-7/stage-5/assets/audio/narrator_intro.mp3` | 3.4 s | `teach`, on "Listen" |
| Delivery person: "Madam, I'm near the market. Where is your house?" | `segment-7/stage-5/assets/audio/delivery_open.mp3` | 2.7 s | After `A:intro`; sound button on part A screens |
| Delivery person: "I am at the market only! Which market?" | `segment-7/stage-5/assets/audio/delivery_a.mp3` | 2.3 s | Before `A:a`; its sound button |
| Delivery person: "OK, I can see the temple. Blue gate. I'm coming." | `segment-7/stage-5/assets/audio/delivery_b.mp3` | 3.0 s | Before `A:b`; its sound button |
| Delivery person: "Sorry, I don't know this area." | `segment-7/stage-5/assets/audio/delivery_c.mp3` | 1.6 s | Before `A:c`; its sound button |
| Shopkeeper: "This one?" | `segment-7/stage-5/assets/audio/shop_open.mp3` | 0.6 s | After `B:intro`; sound button on part B screens |
| Shopkeeper: "Charger only, no? This is a charger." | `segment-7/stage-5/assets/audio/shop_a.mp3` | 2.4 s | Before `B:a`; its sound button |
| Shopkeeper: "Ah, Type-C. Here." | `segment-7/stage-5/assets/audio/shop_b.mp3` | 1.4 s | Before `B:b`; its sound button |
| Shopkeeper: "Which phone?" | `segment-7/stage-5/assets/audio/shop_c.mp3` | 0.8 s | Before `B:c`; its sound button |
| Auto driver: "Kahan? Where?" | `segment-7/stage-5/assets/audio/auto_open.mp3` | 0.9 s | After `C:intro`; sound button beside his line |
| Model learner: "Gandhi Hospital. The big hospital. Near the bus stand. Is that clear?" | `segment-7/stage-5/assets/audio/auto_model.mp3` | 5.1 s | `C:model`, once on arrival and on its sound button |
| The learner's own recording | not a file; kept only in the page's memory, up to 30 s | up to 30 s | "Play" on `C:speak`; "Play my recording" on `C:check` and `C:model` |

Only one sound plays at a time: starting one stops any other. The learner's reply cards and the feedback are not voiced. All eleven clips are text-to-speech stand-ins for human recordings.

Not measured: hover looks were not photographed; their values (6% darker for reply cards, sound buttons and the microphone button; 8% darker for the shared buttons; #F1EAD8 for a tick row) are from the style rules. The "Opening the microphone…" state was reached by holding the browser's answer back; in real use it lasts only until the browser's permission answer arrives.

## 13. Stage 6 · Join Your Ideas

The learner meets three joining words (and, but, because), listens to a voice message from Sana, finds the four joining words in it, says what each one does (Add, Different, Reason), and then says two ideas as one sentence on four speaking cards. Nothing is scored. Everything after the teaching card happens inside one phone-shaped column in the middle of the stage frame.

Page address: `segment-7/stage-6/index.html`.

Top bar on this page (instance of `Shell/Top bar`):

- `Shell/Back button` "Back", links to the Segment 7 learning path. Desktop 28, 14 · 86 × 44.
- `Shell/Place pill` with a chat icon (a filled speech bubble with a tail at the lower left, 20 × 20, #FFFFFF) and "Join Your Ideas". Desktop 638, 16 · 163 × 40.
- `Shell/Status pill`, right edge at x 1412, y 21, 30 high. Its text changes with the screen:

| Screen | Status pill text | Width at desktop |
|---|---|---|
| Three words | "Story" | 62 |
| Sana's voice message | "Listen" | 66 |
| Find the four words, Four words found | "Find 4 words" | 108 |
| Classify, word 1 to 4 | "Word 1 of 4" … "Word 4 of 4" | 98 to 101 |
| Speaking card 1 to 4 (with or without the model) | "Card 1 of 4" … "Card 4 of 4" | 95 to 98 |
| End | "Done" | 62 |
| Time ran out | empty | 28 × 12 |

Note: on the "Time ran out" card the status pill has no text but is still drawn, as an empty 28 × 12 pill at 1384, 30.

When the learner arrives from the learning path, an instance of `Launch cover` is shown first with the small line "Stage 6" (Outfit 15, weight 600, #A3A7B1, at 694, 393) and the title "Join Your Ideas" (Switzer 80 / 82, weight 800, letter spacing -3.6, #FFFFFF, at 459, 426 · 521 × 82), gap 14, centred on #000000.

### Colours and styles this stage adds

| Name | Value | Where it is used |
|---|---|---|
| S7-6/Cream | #F8F1E1 | Fill of the stage frame |
| S7-6/Lip | #DCCFB2 | The lip (drop shadow x 0, y 3, blur 0, spread 0) under the phone, every card in this stage and the narrator's tall place |
| S7-6/Teal | #0B4F57 | Phone header, filled part of the voice message progress bar |
| S7-6/Mark | #1D1F25 | Bar under a chosen word, ring round the word being classified, ring round the current chip, ring round the right tag button |
| S7-6/Phone body | #F3F0E8 | Fill of the phone's middle area |
| S7-6/Bubble lip | #DDD7C8 | Lip under the voice player, the message bubble, the idea cards; under a chip (y 2) |
| S7-6/Footer line | #ECE6D6 | 2 px line on top of the phone's footer |
| S7-6/Chosen word | #E8E2D0 | Fill behind a chosen word |
| S7-6/Track | #E4E0D4 | Empty part of the voice progress bar |
| S7-6/Avatar back | #F6E3BF | Fill behind Sana's picture |
| S7-6/Add | #25834D | Tag colour for "and" / "Add" |
| S7-6/Add soft | #DFF1E6 | Soft pair of Add |
| S7-6/Different | #B75B16 | Tag colour for "but" / "Different" |
| S7-6/Different soft | #FBE9D9 | Soft pair of Different |
| S7-6/Reason | #2464A8 | Tag colour for "because" / "Reason" |
| S7-6/Reason soft | #DFEAF7 | Soft pair of Reason |
| S7-6/Tried fill | #EEF0F3 | A tag button that was the wrong answer |
| S7-6/Tried text | #5D6472 | Text and icon on that button |
| S7-6/Tried lip | #D5D9E0 | Lip under that button |
| S7-6/Note fill | #E9ECF1 | Neutral feedback line, microphone note |
| S7-6/Good soft | #DCF6E6 | Fill of a "right" feedback line |
| S7-6/Good | #136C3E | Text and icon of a "right" feedback line |
| S7-6/Record | #C62F2F | Microphone button while recording, recording dot |
| S7-6/Record lip | #7D1B1B | Lip under the recording button |
| S7-6/Record pulse | #C62F2F at 18% | Ring that grows round the recording button |
| S7-6/Mic off | #9AA0AB | Microphone button when it cannot be pressed; lip #7C828D |
| S7-6/Chip text | #6A7080 | Word on a chip that is not the current one; small privacy line |

Text colours used throughout: #16181D (main text), #3D4250 (second text), #FFFFFF.

Fonts: Switzer (titles, the word cards' words, the classify sentence, idea cards, the model sentence) and Outfit (everything else).

Icons in this stage are all drawn on a 24 × 24 grid, rounded line ends and joins, in the colour of the text beside them:

| Icon | What is drawn |
|---|---|
| Plus | A plus sign, line 3.2 |
| Two-way arrow | A horizontal line with an arrowhead at each end, line 2.8 |
| Question mark | A question mark with a round dot, line 3 |
| Speaker | A filled speaker cone with two sound-wave arcs to its right |
| Stop | A filled square, 11 × 11, corner radius 2.5 |
| Play | A filled triangle pointing right, rounded corners |
| Pause | Two filled upright bars, 4.5 × 14, corner radius 1.5 |
| Replay | A circular arrow, open ring running clockwise, with a filled triangular arrowhead at the top right |
| Microphone | A filled capsule with a U-shaped holder, a short stem and a base line |
| Tick | A tick, line 3 |
| Info | A circle outline with a dot above a short upright bar |

### Components this stage adds

#### `S7-6/Word card`

One of the three joining words on the teaching card: the word, what it does, an example and a round sound button.

Anatomy at desktop (288 × 250):

- Frame: fill = the tag's soft colour, inside stroke 2 = the tag colour, corner radius 22. Vertical auto layout, gap 7, padding 17 top, 18 left and right, 70 bottom, items left aligned.
- Word row: horizontal auto layout, gap 14, centre aligned. Tag icon 35 × 35 in the tag colour, then the word in Switzer 35, weight 900, letter spacing -0.7, tag colour.
- Meaning: Outfit 20 / 25, weight 700, #16181D.
- Example: Outfit 20 / 26, weight 400, #3D4250.
- Sound button: circle 56 × 56, absolute, 8 from the right edge and 8 from the bottom edge. Fill #FFFFFF, drop shadow x 0, y 2, blur 0, spread 0, #000000 at 15%. Speaker icon 30 × 30 in the tag colour.

| Property | Values | What changes |
|---|---|---|
| Tag | Add | Soft #DFF1E6, colour #25834D, plus icon, "and", "Add one more thing", "I asked, and she helped me." |
| | Different | Soft #FBE9D9, colour #B75B16, two-way arrow icon, "but", "Show a different or opposite idea", "I asked, but she spoke too fast." |
| | Reason | Soft #DFEAF7, colour #2464A8, question mark icon, "because", "Give the reason", "I asked again because I didn't understand." |
| Sound button state | Default | As above |
| | Hover | 6% darker |
| | Playing | Fill = the tag colour, icon = stop square in #FFFFFF |
| | Disabled (sound file missing) | Icon #9AA0AB, fill stays #FFFFFF |
| | Focus | Ring 3, #3557C5, 2 away from the button |

#### `S7-6/Phone`

The phone-shaped column that holds every screen after the teaching card.

- Frame, vertical auto layout, gap 0, clip content on. Fill #FFFFFF, corner radius 34, drop shadow x 0, y 3, blur 0, spread 0, #DCCFB2. Desktop 342, 110 · 756 × 743 (centred in the stage frame, 22 from its top and bottom).
- Parts from the top: `S7-6/Phone header` (fixed height), body (fills the rest, fill #F3F0E8, vertical auto layout, scrolls if its content is taller), `S7-6/Phone footer` (hugs its content; not there on the speaking cards, and hidden on the classify screen until there is feedback).

#### `S7-6/Phone header`

| Variant | Anatomy at desktop |
|---|---|
| Sana | 756 × 95, fill #0B4F57, horizontal auto layout, gap 17, padding 15 top and bottom, 25 left and right, centre aligned. Avatar: circle 64 × 64, picture of Sana (fill, crop to cover), fill behind #F6E3BF, inside stroke 2, #FFFFFF at 90%. Then a text stack: "Sana" in Switzer 29 / 32, weight 750, letter spacing -0.29, #FFFFFF; under it "Voice message" in Outfit 18, weight 400, #FFFFFF at 80%. |
| Speaking | 756 × 101, fill #0B4F57, vertical auto layout, gap 11, padding 18 top and bottom, 25 left and right, centred. `S7-6/Progress dots`, then "Say the two ideas as one sentence." in Switzer 29, weight 700, letter spacing -0.29, #FFFFFF, centred. |

If Sana's picture cannot be loaded the avatar is the same circle with the letter "S" in #0B4F57, weight 800.

#### `S7-6/Voice player`

Sana's voice message as a chat bubble with a play button, a progress bar, a time and a play-again button.

Anatomy at desktop (504 × 84): fill #FFFFFF, corner radius 25, 25, 25, 4 (the bottom-left corner is 4), drop shadow x 0, y 3, blur 0, spread 0, #DDD7C8. Horizontal auto layout, gap 14, padding 11 top and bottom, 15 left and right, centre aligned. Left aligned in the phone body.

- Play button: circle 62 × 62, fill #1D1F25, drop shadow x 0, y 3, blur 0, #000000. Play icon 33 × 33, #FFFFFF.
- Progress bar: fills the space between (257 × 8), corner radius 99, fill #E4E0D4, clip content. Inside it a bar from the left, same height, corner radius 99, fill #0B4F57; its width is the share of the message that has played.
- Time: "0:00", Outfit 20, weight 600, #3D4250, numbers of equal width; the text box is at least 51 wide.
- Play-again button: circle 62 × 62, fill #E9EBEF, drop shadow x 0, y 3, blur 0, #C9CDD5. Replay icon 33 × 33, #16181D.

| State | What changes |
|---|---|
| Idle | Play icon, empty bar, "0:00" |
| Playing | Pause icon; the bar fills from left to right; the time counts up ("0:05" with the bar 82 of 257 wide); the clip is 16 seconds long |
| Paused | Play icon; the bar and the time stay where they were ("0:04") |
| Played (the message has ended) | Back to idle: play icon, empty bar, "0:00" |
| Hover (either button) | 6% darker |
| Focus (either button) | Ring 3, #3557C5, 2 away |
| No sound (file missing) | Both buttons: fill #E3E6EB, icon #9AA0AB, drop shadow #CFD3DA. Time reads "No sound" (82 wide, the bar shrinks to 226) |

Tapping play-again always starts the message from the beginning.

#### `S7-6/Message bubble`

Fill #FFFFFF, corner radius 25, 25, 25, 4, drop shadow x 0, y 3, blur 0, #DDD7C8, padding 15 top and bottom, 21 left and right. Left aligned; hugs its text up to the full width of the phone body.

| Variant | Text inside |
|---|---|
| Message | Sana's whole message as one text: Outfit 29 / 50, weight 400, #16181D |
| Pick | The same text, but every word is its own instance of `S7-6/Word` so it can be tapped; the layout and line breaks are the same as Message |
| One sentence | One sentence of the message in Switzer 36 / 55, weight 500, letter spacing -0.36, #16181D, with one word shown as `S7-6/Word`, state Focus |

#### `S7-6/Word`

| State | Look (desktop) |
|---|---|
| Default | Text only, Outfit 29 / 50, weight 400, #16181D. Its tap area is the word's width × 43 high, corner radius 6 |
| Chosen | Fill #E8E2D0 behind the word, corner radius 6, plus a 5 px bar in #1D1F25 along the inside of the bottom edge (inner shadow x 0, y -5, blur 0). When two neighbouring words are both chosen, the space between them gets the same fill and bar, so the pair reads as one mark |
| Answer (after the four words are settled) | No fill; the 5 px bar stays; weight 700 |
| Keyboard focus | Ring 3, #3557C5, 2 away |
| Focus, neutral (classify screen, not yet answered) | Switzer 36, weight 800, #16181D. Padding 2 top and bottom, 11 left and right, corner radius 11, inside stroke 2.5, #1D1F25, no fill. "but" is 78 × 49 |
| Focus, Add | Same box, fill #DFF1E6, text and stroke #25834D |
| Focus, Different | Same box, fill #FBE9D9, text and stroke #B75B16 |
| Focus, Reason | Same box, fill #DFEAF7, text and stroke #2464A8 |

A word is never given a tag colour before the learner has settled it. A chosen word has the same neutral mark whether it is a joining word or not.

#### `S7-6/Feedback line`

One line of feedback in the phone footer. Horizontal auto layout, gap 13, padding 13 top and bottom, 21 left and right, corner radius 17, items top aligned. Icon 30 × 30, then text in Outfit 24 / 32, weight 600. Fills the footer's width (706). One line of text makes it 58 high, two lines 90.

| Kind | Fill | Text and icon colour | Icon |
|---|---|---|---|
| Good | #DCF6E6 | #136C3E | Tick |
| Info and Hint | #E9ECF1 | #16181D | Info |

#### `S7-6/Phone footer`

Fill #FFFFFF, a 2 px line in #ECE6D6 along the top. Vertical auto layout, gap 11, padding 15 top, 25 left and right, 20 bottom. Holds an optional `S7-6/Feedback line` and a button row 59 high (horizontal, gap 17, centre aligned; space-between when it holds a count and a button, right aligned when it holds one button). Heights at desktop: 96 with only the button row, 165 with one line of feedback, 197 with two lines.

#### `S7-6/Found chip`

One of the four words listed above the sentence on the classify screen.

- Pill, 42 high, padding 0 top and bottom, 16 left and right, corner radius 99, fill #FFFFFF, drop shadow x 0, y 2, blur 0, #DDD7C8. Horizontal auto layout, gap 9, centre aligned. The word in Outfit 20, weight 700, #6A7080.

| State | What changes |
|---|---|
| Waiting | As above. Widths: "but" 73, "and" 77, "because" 118 |
| Current | Word in #16181D; the drop shadow is replaced by a ring: outside stroke 2.5, #1D1F25 |
| Settled | An instance of `S7-6/Tag label` is added after the word ("but" + Different is 185 wide) |

#### `S7-6/Tag label`

A tag shown as icon and word, with no background: horizontal auto layout, gap 6, tag icon at the text's height (20 × 20 on a chip), then the label in weight 700, both in the tag colour.

| Tag | Icon | Label | Colour |
|---|---|---|---|
| Add | Plus | "Add" | #25834D |
| Different | Two-way arrow | "Different" | #B75B16 |
| Reason | Question mark | "Reason" | #2464A8 |

Variant "Word" (used on the end card): the label is the joining word instead ("and", "but", "because"), in Switzer 32, weight 700, with a 32 × 32 icon and gap 10.

#### `S7-6/Tag button`

The three big answer buttons on the classify screen.

Anatomy at desktop (226 × 121): corner radius 22, fill = the tag colour, drop shadow x 0, y 3, blur 0, #000000 at 35%. Vertical auto layout, centred both ways, gap 4, padding 11. Tag icon 35 × 35, label in Outfit 27, weight 700, then a small note line in Outfit 18, weight 700 (empty at first, but its 22 px of height is kept). Icon, label and note are #FFFFFF.

| Property | Values | What changes |
|---|---|---|
| Tag | Add / Different / Reason | Fill #25834D / #B75B16 / #2464A8; plus / two-way arrow / question mark icon; "Add" / "Different" / "Reason" |
| State | Default | As above |
| | Hover | 6% darker |
| | Focus | Ring 3, #3557C5, 2 away |
| | Tried (this was a wrong answer; cannot be pressed) | Fill #EEF0F3, icon and text #5D6472, drop shadow x 0, y 3, blur 0, #D5D9E0. Note: "Not this one" |
| | Right, found by the learner | Tag fill and white text as Default, plus a ring: stroke 3, #1D1F25, 2 away from the button. Note: "Yes" |
| | Right, shown after two wrong tries | Same as above. Note: "The answer" |
| | Other (the word is settled and this button was not tried) | Fill #FFFFFF, icon and text in the tag colour, inside stroke 2 in the tag colour, no drop shadow, empty note |

#### `S7-6/Progress dots`

Four dots in the speaking header. Horizontal auto layout, gap 11, each dot 15 × 15.

| Dot state | Look |
|---|---|
| To come | Fill #FFFFFF at 35% |
| Current | No fill, inside stroke 4, #FFFFFF (a ring) |
| Done | Fill #FFFFFF |

The dots say only how far the learner is; they never show how a card went.

#### `S7-6/Idea card`

One of the two ideas to join. Fill #FFFFFF, corner radius 22, drop shadow x 0, y 3, blur 0, #DDD7C8, padding 15 top and bottom, 21 left and right. Text in Switzer 32 / 40, weight 600, letter spacing -0.39, #16181D. 706 × 71 at desktop.

#### `S7-6/Mic button`

Circle 112 × 112, fill #1D1F25, drop shadow x 0, y 3, blur 0, #000000. Microphone icon 60 × 60, #FFFFFF.

| State | Look | Text beside it (Outfit 25, weight 600, #16181D) |
|---|---|---|
| Idle | As above | "Tap the microphone and say it." and under it, in Outfit 18, weight 400, #6A7080: "Your voice stays on this device. Nobody else can hear it." |
| Starting (the browser is asking for the microphone) | Fill #9AA0AB, drop shadow #7C828D, cannot be pressed | "Opening the microphone…" |
| Recording | Fill #C62F2F, drop shadow x 0, y 3, blur 0, #7D1B1B, icon = stop square 60 × 60. A ring in #C62F2F at 18% grows to 10 px round the button and shrinks again, 1.5 s, without end | A red dot 15 × 15 (#C62F2F), "Recording", then the time, counting up ("0:04") |
| Recorded | As Idle (it can be tapped to record again) | "Recorded." |
| Off (said aloud, or the model is showing) | Fill #9AA0AB, drop shadow #7C828D, cannot be pressed | "Said aloud." or "Recorded." |
| Hover | 6% darker | |
| Focus | Ring 3, #3557C5, 2 away | |

Not measured: the Starting state lasts only while the browser's permission prompt is open and could not be held for a measurement; its look is taken from the style rules.

#### `S7-6/Mic note`

Shown above the microphone row when recording is not possible. Fill #E9ECF1, corner radius 17, padding 12 top and bottom, 20 left and right. Text Outfit 22 / 29, weight 600, #16181D. 706 × 53 at desktop.

#### `S7-6/Small button`

`Button/Primary` and `Button/Ghost` in a smaller size used on the speaking cards: 44 high, padding 0 top and bottom, 24 left and right, text Outfit 22, weight 700, an optional 23 × 23 icon before the text with gap 10. No minimum width.

| State | What changes |
|---|---|
| Default | As `Button/Primary` or `Button/Ghost` |
| Playing (its sound is playing) | Fill #1D1F25, text and icon #FFFFFF, lip #000000, whichever kind it was |
| Hover, focus | As the shared buttons |

#### `S7-6/Model sentence`

The model answer, shown only after the learner asks for it. Fill #1D1F25, corner radius 22, drop shadow x 0, y 3, blur 0, #000000, padding 14 top and bottom, 20 left and right. Text Switzer 29 / 38, weight 600, #FFFFFF. 706 × 66 at desktop.

### Screens

#### Three words (jump id `teach`)

The first screen. The narrator stands in her tall place beside a wide card that teaches the three words. Nothing plays by itself. The learner can tap "Listen" to hear the narrator say the title, tap a word card's sound button to hear its example, or tap "Start".

Desktop 1440 × 900:

- **Top bar** (instance of `Shell/Top bar`) · 0, 0 · 1440 × 72 · status "Story"
- **Panel** (instance of `Shell/Panel`) · 10, 72 · 1420 × 818
  - **Stage frame** (instance of `Shell/Stage frame`) · 20, 87 · 1400 × 788 · fill #F8F1E1
    - **Sheet** (instance of `Sheet`) · 20, 87 · 1400 × 788 · no fill on this screen · padding 28, content centred
      - **Narrator and card** (frame) · 97, 209 · 1246 × 544 · horizontal auto layout, gap 0, both children the same height
        - **Narrator** (instance of `Narrator/Tall`) · 97, 209 · 266 × 544 · corner radius 28 on the two left corners, 0 on the right · fill: the narrator's lilac room picture (crop to cover, anchored 30% across and 40% down) over a gradient at 168° from #F6EEFA to #E9E1F6 at 55% to #DDD5F0 · drop shadow x 0, y 3, blur 0, spread 0, #DCCFB2 · clip content. Inside it the narrator character, a square 533 × 533 at -66, 220, cut off by the panel so she is seen from the head to the waist: a woman with dark brown wavy shoulder-length hair, a sage green blazer over a white blouse, a small teal pin and a gold watch, hands folded in front of her.
        - **Teaching card** (instance of `Card`, wide size) · 363, 209 · 980 × 544 · fill #FFFFFF · corner radius 0 on the two left corners, 28 on the right · drop shadow x 0, y 3, blur 0, spread 0, #DCCFB2 · vertical auto layout, gap 17, padding 34 top and bottom, 42 left and right
          - **Title** (text) · 405, 243 · 896 × 84 · Switzer 36 / 42, weight 750, letter spacing -0.73, #16181D, centred, two lines · "and, but, because. Three small words that join your ideas."
          - **Word cards** (frame) · 405, 343 · 896 × 250 · three equal columns of 288, gap 15
            - **Word card: and** (instance of `S7-6/Word card`, Tag = Add) · 405, 343 · 288 × 250 · icon at 423, 365 · "and" at 472, 360 · "Add one more thing" at 423, 413 · "I asked, and she helped me." at 423, 445 · sound button at 629, 529
            - **Word card: but** (instance of `S7-6/Word card`, Tag = Different) · 709, 343 · 288 × 250 · "but" · "Show a different or opposite idea" (two lines) · "I asked, but she spoke too fast." (two lines) · sound button at 933, 529
            - **Word card: because** (instance of `S7-6/Word card`, Tag = Reason) · 1013, 343 · 288 × 250 · "because" · "Give the reason" · "I asked again because I didn't understand." (two lines) · sound button at 1237, 529
          - **Note** (text) · 405, 610 · 896 × 28 · Outfit 22, weight 400, #3D4250, centred · "Joining two ideas can make your message clearer."
          - **Actions** (frame) · 405, 661 · 896 × 59 · horizontal auto layout, gap 20, centred
            - **Listen** (instance of `Button/Ghost`) · 637, 661 · 189 × 59 · speaker icon 28 × 28 then "Listen", Outfit 27, weight 700
            - **Start** (instance of `Button/Primary`, big size) · 845, 661 · 224 × 59 · "Start", Outfit 31, weight 700

States on this screen:

- "Start" has keyboard focus when the screen opens (ring 3, #3557C5, 2 away).
- Tapping "Listen" plays the narrator's line. While it plays the button becomes a black pill (fill #1D1F25, text #FFFFFF, lip #000000), 172 × 59 at 645, 661, with a stop icon and the word "Stop", and "Start" moves to 837, 661. The narrator's mouth moves with the sound. Tapping "Stop", or the end of the clip, puts "Listen" back.
- Tapping a word card's sound button plays that example; that button goes to its Playing state (for "but": fill #B75B16, white stop icon) and the narrator's mouth moves. Tapping it again stops it. Only one sound plays at a time: starting one stops the other.
- If the narrator's sound file is missing, "Listen" is disabled and reads "No sound" (228 × 59 at 617, 661, fill #E3E6EB, text #9AA0AB, lip #CFD3DA). If an example file is missing its sound button is disabled.
- If the narrator's picture cannot be loaded her place is left out and the card is centred on its own with all four corners at radius 28.

Phone portrait 390 × 844:

- Top bar 72 high: the back button is a round 44 × 44 button with only the chevron (12, 14); the place pill is at 113, 16 · 163 × 40; the status pill is not shown. Panel 10, 72 · 370 × 762. Stage frame 20, 82 · 350 × 742.
- The narrator moves above the card as a round picture: circle 105 × 105 at 143, 146, stroke 3, #FFFFFF, drop shadow x 0, y 6, blur 18, spread -6, #0E1620 at 55%, showing her head and shoulders. It overlaps the top of the card by half its height.
- Teaching card 34, 198 · 322 × 562, corner radius 16 on all corners, padding 60 top, 24 left and right, 19 bottom, gap 10.
- Title 58, 259 · 274 × 72, Switzer 21 / 24, three lines.
- The three word cards are stacked in one column, gap 8, each 274 wide: "and" 58, 341 · 88 high; "but" 58, 437 · 88 high; "because" 58, 533 · 105 high. Corner radius 14, padding 10 top and bottom, 12 left, 60 right. Word Switzer 20 with a 20 × 20 icon, gap 8; meaning Outfit 13 / 16; example 13 / 17. The sound button is 44 × 44 at the top right of each card (8 from the top, 5 from the right), icon 21 × 21.
- Note 58, 648 · 274 × 36, Outfit 14, two lines.
- Buttons 44 high: "Listen" 65, 697 · 109 × 44 (text 15, icon 16); "Start" 185, 697 · 140 × 44 (text 18), gap 11.

Phone landscape 844 × 390:

- Top bar 52 high: back button 14, 8 · 86 × 36; place pill 340, 10 · 163 × 32; status pill 768, 11 · 62 × 30. Panel 6, 52 · 832 × 332, corner radius 18. Stage frame 138, 58 · 569 × 320, corner radius 14 (desktop scaled to 41%).
- Same side-by-side layout as desktop. Narrator's tall place 180, 74 · 85 × 289, left corners radius 16. Card 266, 74 · 398 × 289, right corners radius 18, padding 14 top and bottom, 17 left and right, gap 7.
- Title 283, 87 · 364 × 46, Switzer 20 / 23, two lines.
- Word cards 117 × 131 each at x 283, 406, 530, y 140, gap 6, corner radius 14, padding 6 top, 8 left and right, 48 bottom. Word Switzer 17 with a 17 × 17 icon. The meaning line is not shown. Example Outfit 13 / 17. Sound button 44 × 44 at the bottom right, icon 21.
- Note 283, 278, Outfit 14, one line. "Listen" 337, 305 · 107 × 44 (text 15); "Start" 452, 305 · 140 × 44 (text 17).

#### Sana's voice message (jump id `listen`)

Opens when the learner taps "Start". The phone shows Sana's voice message with its words written out. The learner can play, pause and replay the message, and goes on with "Find the joining words" whenever they like; listening is not forced. The first task's time (3 minutes of active time) starts here.

Desktop 1440 × 900:

- **Top bar** · status "Listen"
- **Stage frame** · 20, 87 · 1400 × 788 · fill #F8F1E1
  - **Phone** (instance of `S7-6/Phone`) · 342, 110 · 756 × 743
    - **Header** (instance of `S7-6/Phone header`, Sana) · 342, 110 · 756 × 95 · avatar at 367, 125 · 64 × 64 · "Sana" at 448, 130 · "Voice message" at 448, 162
    - **Body** (frame) · 342, 205 · 756 × 552 · fill #F3F0E8 · vertical auto layout, gap 17, padding 22 top and bottom, 25 left and right
      - **Voice player** (instance of `S7-6/Voice player`, Idle) · 367, 227 · 504 × 84 · play button at 383, 238 · bar at 458, 265 · 257 × 8 · "0:00" at 729, 257 · play-again button at 794, 238
      - **Message** (instance of `S7-6/Message bubble`, Message) · 367, 328 · 706 × 232 · text at 388, 343 · 664 × 201, four lines · "Hi! I reached the bus stand at eight, but the bus was late. I waited and waited. I took an auto because I didn't want to be late. I reached on time, and I was so happy!"
      - **Instruction** (text) · 367, 576 · 706 × 30 · Outfit 22 / 30, weight 400, #3D4250 · "Find the 4 joining words in Sana’s message. What does each one do?"
    - **Footer** (instance of `S7-6/Phone footer`) · 342, 757 · 756 × 96
      - **Find the joining words** (instance of `Button/Primary`, big size) · 675, 774 · 398 × 59 · right aligned · "Find the joining words", Outfit 31, weight 700

The message wraps at desktop as: "Hi! I reached the bus stand at eight, but the bus was" / "late. I waited and waited. I took an auto because I" / "didn't want to be late. I reached on time, and I was" / "so happy!".

States on this screen: the play button has keyboard focus when the screen opens. The voice player moves through Idle, Playing, Paused and back to Idle as described in the component. If the message is still playing when the learner taps "Find the joining words", it carries on playing on the next screen.

Phone portrait 390 × 844: the phone fills the whole stage frame (20, 82 · 350 × 742), with no corner radius or lip of its own; the stage frame's 22 radius clips its corners. Header 350 × 60 (padding 10 top and bottom, 14 left and right; avatar 40 × 40; "Sana" Switzer 17; "Voice message" Outfit 12). Body 20, 142 · 350 × 612, padding 14, gap 12. Voice player 34, 156 · 290 × 57, corner radius 14 with 4 at the bottom left (buttons 44 × 44, icon 23, bar 126 × 6, time Outfit 13). Message bubble 34, 225 · 322 × 166, padding 9 top and bottom, 12 left and right, text Outfit 17 / 30, five lines. Instruction 34, 403 · 322 × 38, Outfit 14 / 19, two lines. Footer 20, 754 · 350 × 70, padding 10 top, 14 left and right, 14 bottom; button 127, 766 · 229 × 44, text 18.

Phone landscape 844 × 390: phone 142, 62 · 561 × 312, corner radius 12, with its lip. Header 561 × 40 (padding 4 top and bottom, 12 left and right; avatar 32 × 32; "Sana" Switzer 17; the "Voice message" line is not shown). Body 142, 102 · 561 × 214, padding 8 top and bottom, 12 left and right, gap 6. Voice player 154, 110 · 260 × 53 (buttons 44 × 44, bar 109 × 6, time 13). Message bubble 154, 169 · 537 × 85, corner radius 14 with 4 at the bottom left, text Outfit 15 / 24, three lines. Instruction 154, 260 · 537 × 19, Outfit 14. Footer 142, 316 · 561 × 58, padding 6 top and bottom, 12 left and right; button 471, 324 · 220 × 44, text 17.

#### Find the four words (jump id `highlight`)

Same phone, with the message now made of separate words. The learner chooses the four joining words by tapping a word (tap again to take it away), by dragging across words, or with the keyboard (arrow keys move, Space or Enter chooses). Then they tap "Check". The voice player still works.

Desktop 1440 × 900: as "Sana's voice message", with these differences.

- **Top bar** · status "Find 4 words"
- **Message** (instance of `S7-6/Message bubble`, Pick) · 367, 328 · 706 × 232 · 37 instances of `S7-6/Word` in the same places as the plain text. The four joining words sit at: "but" 838, 347 · 42 × 43; first "and" 557, 397 · 49 × 43; "because" 891, 397 · 105 × 43; second "and" 902, 447 · 49 × 43.
- **Footer** (instance of `S7-6/Phone footer`) · 342, 757 · 756 × 96 · the button row is space-between
  - **Count** (text) · 367, 789 · Outfit 22, weight 600, #3D4250, numbers of equal width · "0 of 4 chosen"
  - **Check** (instance of `Button/Primary`) · 922, 774 · 151 × 59 · "Check", Outfit 27, weight 700

States on this screen:

| State | How it is reached | What is shown |
|---|---|---|
| Nothing chosen | On arrival | No word is marked; "0 of 4 chosen" |
| Some words chosen | Tap or drag | Each chosen word is in the Chosen state; the count reads "1 of 4 chosen" to "4 of 4 chosen". A word that is not a joining word is marked in exactly the same way (for example "waited" next to "and": both filled, and the space between them filled too) |
| A fifth word | Tap a fifth word while four are chosen | The fifth word is not marked. Footer grows to 342, 687 · 756 × 165 with a `S7-6/Feedback line` (Info) at 367, 705 · 706 × 58: "You can choose 4 words. Tap one to take it away first." The note goes away at the next change |
| First wrong check | "Check" with anything other than exactly the four joining words | The wrong words lose their mark and the right ones keep it; the count drops to match. Feedback line (Info): "Not yet. Have another look." |
| Hint | The learner's next change after a first wrong check | The feedback line changes to a hint that points to the first joining word still missing: "Look in the sentence about the bus stand." / "Look in the sentence about waiting." / "Look in the sentence about the auto." / "There is one more. Look in the last sentence." |
| Shown after a second wrong check | "Check" wrong a second time | Same as "Four words found" below, but the feedback line is Info, two lines (footer 342, 655 · 756 × 197, line 367, 672 · 706 × 90): "The four joining words are: but, and, because, and. Each one joins two ideas." |

In every state with a feedback line the phone body gets shorter by the same amount (482 high with a one-line message, 450 with two lines); the voice player, bubble and instruction do not move.

Phone portrait 390 × 844: layout as "Sana's voice message" in portrait; words Outfit 17 / 30, a chosen word's bar is 3 px, corner radius 3. Footer row: count Outfit 14 at 34, 779; "Check" 268, 766 · 88 × 44, text 15. With feedback the footer is 20, 711 · 350 × 113; the feedback line is 34, 723 · 322 × 37, corner radius 10, padding 8 top and bottom, 14 left and right, icon 19 × 19, text Outfit 15 / 20.

Phone landscape 844 × 390: layout as "Sana's voice message" in landscape; words Outfit 15 / 24, bar 2 px. Count at 154, 337 (14); "Check" 602, 324 · 88 × 44. With feedback the footer is 142, 275 · 561 × 99 and the feedback line 154, 283 · 537 × 37.

Note: in landscape, when the feedback line is showing, the phone body is only 173 high and the instruction line (at y 260 to 279) runs 4 px under the footer; the body scrolls.

#### Four words found (jump id `found`)

Shown when the learner's check is right. The four joining words are marked as the answer (still with no tag colours) and "Continue" replaces "Check".

Desktop 1440 × 900: as "Find the four words", with these differences.

- The four joining words are in the Answer state (bold, bar underneath, no fill): "but" 838, 347 · 44 × 43; "and" 557, 397 · 51 × 43; "because" 892, 397 · 108 × 43; "and" 902, 447 · 51 × 43. No other word is marked and the words can no longer be tapped.
- **Footer** · 342, 687 · 756 × 165
  - **Feedback** (instance of `S7-6/Feedback line`, Good) · 367, 705 · 706 × 58 · "Yes, 4 joining words."
  - **Continue** (instance of `Button/Primary`) · 887, 774 · 186 × 59 · right aligned (the count is empty) · "Continue" · has keyboard focus

Phone portrait 390 × 844: footer 20, 711 · 350 × 113; feedback 34, 723 · 322 × 37; "Continue" 249, 766 · 107 × 44.

Phone landscape 844 × 390: footer 142, 275 · 561 × 99; feedback 154, 283 · 537 × 37; "Continue" 586, 324 · 105 × 44.

#### Classify: first word (jump id `classify`) and Classify: third word (jump id `classify:3`)

One layout, shown four times, once for each joining word in the order they come in the message. The four words are listed as chips; the sentence the current word comes from is shown with that word boxed; the learner taps one of three tag buttons.

Desktop 1440 × 900 (first word, before any answer):

- **Top bar** · status "Word 1 of 4"
- **Stage frame** · fill #F8F1E1
  - **Phone** (instance of `S7-6/Phone`) · 342, 110 · 756 × 743
    - **Header** (instance of `S7-6/Phone header`, Sana) · 342, 110 · 756 × 95
    - **Body** (frame) · 342, 205 · 756 × 648 · fill #F3F0E8 · vertical auto layout, gap 17, padding 22 top and bottom, 25 left and right
      - **Found words** (frame) · 367, 227 · 706 × 42 · horizontal auto layout, wraps, gap 10
        - **but** (instance of `S7-6/Found chip`, Current) · 367, 227 · 73 × 42
        - **and** (instance of `S7-6/Found chip`, Waiting) · 450, 227 · 77 × 42
        - **because** (instance of `S7-6/Found chip`, Waiting) · 537, 227 · 118 × 42
        - **and** (instance of `S7-6/Found chip`, Waiting) · 665, 227 · 77 × 42
      - **Sentence** (instance of `S7-6/Message bubble`, One sentence) · 367, 286 · 706 × 140 · text at 388, 301 · 664 × 109, two lines · "I reached the bus stand at eight, but the" / "bus was late." · the word "but" is an instance of `S7-6/Word`, Focus neutral, at 907, 304 · 78 × 49
      - **Question** (text) · 367, 443 · 706 × 30 · Outfit 22 / 30, weight 400, #3D4250 · "What does “but” do here?"
      - **Tag buttons** (frame) · 367, 490 · 706 × 121 · three equal columns of 226, gap 14
        - **Add** (instance of `S7-6/Tag button`, Add, Default) · 367, 490 · 226 × 121
        - **Different** (instance of `S7-6/Tag button`, Different, Default) · 607, 490 · 226 × 121
        - **Reason** (instance of `S7-6/Tag button`, Reason, Default) · 847, 490 · 226 × 121
    - No footer until there is something to say.

States on this screen:

| State | How it is reached | What is shown |
|---|---|---|
| Asking | On arrival at each word | As the tree above. The first tag button has keyboard focus |
| First wrong tag | Tap a wrong button | That button goes to Tried ("Not this one"). The footer appears at 342, 655 · 756 × 197 with a `S7-6/Feedback line` (Hint, two lines) at 367, 672 · 706 × 90: "Not this one. Try again. Ask: is it one more thing, a different idea, or a reason?" The body shrinks to 450 high. The boxed word stays neutral |
| Right | Tap the right button (first or second try) | That button: Right, "Yes". Buttons not tried: Other. A button tried before stays Tried. The boxed word takes the tag's colours. The current chip gains its `S7-6/Tag label` (chip "but" + "Different" is 185 × 42 and the chips after it move right). Footer 342, 687 · 756 × 165 with a Good feedback line at 367, 705 and "Continue" (instance of `Button/Primary`, big size) at 849, 774 · 224 × 59, with keyboard focus |
| Shown after a second wrong tag | Tap two wrong buttons | Both wrong buttons: Tried. The right button: Right, "The answer". The word and chip are coloured as in "Right". The feedback line is Info (fill #E9ECF1, info icon) with the same sentence as in "Right" |

Note: in the "First wrong tag" state the footer keeps an empty 59 px button row under the hint, so there is a blank white band at the bottom of the phone (y 774 to 833).

The four words:

| Word | Jump id | Status pill | Sentence in the bubble (boxed word in bold) | Question | Right tag | Feedback when settled |
|---|---|---|---|---|---|---|
| 1 | `classify` | "Word 1 of 4" | "I reached the bus stand at eight, **but** the bus was late." | "What does “but” do here?" | Different | "Different: she was there, but the bus was late." |
| 2 | reached by "Continue" from word 1 | "Word 2 of 4" | "I waited **and** waited." | "What does “and” do here?" | Add | "Add: one more thing — she kept waiting." |
| 3 | `classify:3` | "Word 3 of 4" | "I took an auto **because** I didn't want to be late." | "What does “because” do here?" | Reason | "Reason: why did she take an auto?" |
| 4 | reached by "Continue" from word 3 | "Word 4 of 4" | "I reached on time, **and** I was so happy!" | "What does “and” do here?" | Add | "Add: one more thing." |

On `classify:3` the first two chips are already settled ("but" + "Different" at 367, 227 · 185 wide; "and" + "Add" after it), "because" is the Current chip, and the sentence reads "I took an auto because I didn't want to" / "be late." with "because" boxed. After "Reason" is tapped the chip row reads: but ↔ Different · and + Add · because ? Reason (current, ringed) · and.

Phone portrait 390 × 844: body 20, 142 · 350 wide, padding 14, gap 12. Chips 30 high, padding 10 left and right, text Outfit 13, gap 6; widths 47, 50, 76, 50 in one row at y 156; when tags are added the chips wrap onto a second row (first row y 156, second row y 192). Sentence bubble 34, 198 · 322 × 81, text Switzer 21 / 31, two lines; boxed word padding 1 top and bottom, 6 left and right, corner radius 6. Question 34, 291, Outfit 14 / 19. Tag buttons 34, 321 · three of 102 × 72, gap 8, corner radius 14, icon 21 × 21, label Outfit 16, note 11. Footer with a one-line feedback: 20, 711 · 350 × 113, "Continue" 216, 766 · 140 × 44 (text 18). The two-line hint makes the footer 20, 670 · 350 × 154 with a three-line feedback line 322 × 77.

Phone landscape 844 × 390: body 142, 102 · 561 wide, padding 8 top and bottom, 12 left and right, gap 6. Chips 30 high at y 110 (47, 50, 76, 50 wide). The sentence fits on one line and the bubble hugs it: 154, 146 · 377 × 37 for word 1, text Switzer 15 / 24; boxed word padding 1 top and bottom, 5 left and right, corner radius 5. Question 154, 189, Outfit 14. Tag buttons 154, 213 · three of 175 × 48, gap 6; here icon (21 × 21), label (16) and note (11) sit in one row, gap 6, instead of stacked. Footer with one-line feedback 142, 275 · 561 × 99, "Continue" 550, 324 · 140 × 44; with the two-line hint 142, 255 · 561 × 119.

#### Speaking card 1 to 4 (jump ids `card:1`, `card:2`, `card:3`, `card:4`)

After the fourth word, the phone changes to the speaking cards. Each card shows two short ideas. The learner taps the microphone, says them as one sentence, and taps again to stop. The second task's time (5 minutes of active time) starts at card 1.

Desktop 1440 × 900 (card 1, before recording):

- **Top bar** · status "Card 1 of 4"
- **Stage frame** · fill #F8F1E1
  - **Phone** (instance of `S7-6/Phone`) · 342, 110 · 756 × 743
    - **Header** (instance of `S7-6/Phone header`, Speaking) · 342, 110 · 756 × 101
      - **Dots** (instance of `S7-6/Progress dots`) · 674, 128 · 92 × 15 · first dot Current, the rest To come
      - **Instruction** (text) · 485, 154 · 470 × 39 · "Say the two ideas as one sentence."
    - **Body** (frame) · 342, 211 · 756 × 641 · fill #F3F0E8 · vertical auto layout, gap 13, padding 22 top and bottom, 25 left and right, children stretch to the full width
      - **Ideas** (frame) · 367, 233 · 706 × 153 · vertical auto layout, gap 11
        - **Idea 1** (instance of `S7-6/Idea card`) · 367, 233 · 706 × 71 · "The shop is open."
        - **Idea 2** (instance of `S7-6/Idea card`) · 367, 316 · 706 × 71 · "The owner is not there."
      - **Record row** (frame) · 367, 399 · 706 × 112 · horizontal auto layout, gap 20, centre aligned
        - **Microphone** (instance of `S7-6/Mic button`, Idle) · 367, 399 · 112 × 112
        - **State** (frame) · 499, 426 · 442 × 58 · vertical, gap 4
          - **State line** (text) · 499, 426 · Outfit 25, weight 600, #16181D · "Tap the microphone and say it."
          - **Privacy line** (text) · 499, 461 · Outfit 18, weight 400, #6A7080 · "Your voice stays on this device. Nobody else can hear it."
      - **After** (frame) · 367, 524 · empty until the learner has made an attempt

States on this screen:

| State | How it is reached | What is shown |
|---|---|---|
| Idle | On arrival | As the tree above; the microphone has keyboard focus |
| Recording | Tap the microphone and allow it | `S7-6/Mic button` Recording (red, stop square, pulsing ring). Beside it at 499, 440: red dot 15 × 15, "Recording", then the time at 642, 440 ("0:04"). The privacy line is gone. Recording stops by itself after 30 seconds |
| Recorded | Tap the stop square | Microphone back to its black look (tap to record again; that replaces the take). "Recorded." at 499, 440. A button row appears at 367, 524 · 44 high, gap 11: "Play mine" (instance of `S7-6/Small button`, Ghost, play icon) 367, 524 · 178 × 44 and "Hear a model" (instance of `S7-6/Small button`, Primary, speaker icon) 556, 524 · 215 × 44, which has keyboard focus |
| Playing my recording | Tap "Play mine" | "Play mine" goes to its Playing look until the clip ends or it is tapped again |
| No microphone | Recording is refused, not possible, failed, or the page was hidden | An instance of `S7-6/Mic note` appears above the record row at 367, 399 · 706 × 53 and the row moves down to y 463. The state line reads "Tap the microphone and say it." and under it, at 499, 518, is "Practise aloud" (instance of `S7-6/Small button`, Ghost) 191 × 44. The privacy line is gone. The microphone can still be tried again |
| Said aloud | Tap "Practise aloud" | The note goes. Microphone Off (grey). "Said aloud." at 499, 440. The button row holds only "Hear a model" (Primary) at 367, 524 · 215 × 44 |

The four microphone notes: "The microphone is off for this page. Say it aloud instead." (refused) · "This browser cannot record here. Say it aloud instead." (not possible) · "The recording did not work. Try again, or say it aloud." (failed) · "Recording stopped because the page was hidden. Record again when you are ready." (page hidden while recording).

The four cards:

| Card | Jump id | Status pill | Dots | Idea 1 | Idea 2 |
|---|---|---|---|---|---|
| 1 | `card:1` | "Card 1 of 4" | current, to come, to come, to come | "The shop is open." | "The owner is not there." |
| 2 | `card:2` | "Card 2 of 4" | done, current, to come, to come | "I missed the bus." | "I woke up late." |
| 3 | `card:3` | "Card 3 of 4" | done, done, current, to come | "I have a pen." | "I have a notebook." |
| 4 | `card:4` | "Card 4 of 4" | done, done, done, current | "I called her." | "She didn’t answer." |

Phone portrait 390 × 844: header 20, 82 · 350 × 59 (padding 10 top and bottom, 14 left and right; dots 10 × 10 with gap 7 at 165, 92; instruction Switzer 17 at 59, 108). Body 20, 141 · 350 × 683, padding 14, gap 12. Idea cards 322 × 41 at 34, 155 and 34, 203 (gap 7), corner radius 14, padding 9 top and bottom, 12 left and right, text Switzer 19 / 24. Record row 34, 257 · 322 × 72: microphone 72 × 72 with a 38 × 38 icon, gap 11; state line Outfit 15; privacy line Outfit 12, two lines. With the microphone note: note 34, 257 · 322 × 53 (text 14 / 19, corner radius 10, padding 8 top and bottom, 13 left and right), row at y 316, "Practise aloud" 117, 343 · 123 × 44. Recording: red dot 9 × 9, the ring grows to 7 px.

Phone landscape 844 × 390: header 142, 62 · 561 × 35, with the dots (10 × 10) and the instruction (Switzer 17) in one row, gap 12, centred (dots at 250, 75; instruction at 323, 68). Body 142, 97 · 561 × 277, padding 8 top and bottom, 12 left and right, gap 5. The two idea cards sit side by side: 154, 105 · 266 × 36 and 424, 105 · 266 × 36 (gap 5, padding 8 top and bottom, 10 left and right, text Switzer 16 / 20). Record row 154, 147 · 537 × 56: microphone 56 × 56 with a 30 × 30 icon, gap 8; state line 15; privacy line 12 on one line. With the note: note 154, 147 · 537 × 34, microphone at 154, 193, "Practise aloud" 218, 212 · 123 × 44.

#### Card 1 to 4: model and self-check (jump ids `card:1:model`, `card:2:model`, `card:3:model`, `card:4:model`)

Shown when the learner taps "Hear a model" after an attempt. The model sentence is played and written out, and the learner checks their own answer. Nothing is judged.

Desktop 1440 × 900 (card 1, after a recording):

- **Phone**, **Header**, **Ideas**: as "Speaking card 1"
- **Record row** · 367, 399 · 706 × 112
  - **Microphone** (instance of `S7-6/Mic button`, Off) · 367, 399 · 112 × 112
  - **State line** (text) · 499, 440 · "Recorded."
- **After** (frame) · 367, 524 · 706 × 256 · vertical auto layout, gap 13
  - **Listen row** (frame) · 367, 524 · 706 × 44 · horizontal auto layout, gap 11, wraps
    - **Play mine** (instance of `S7-6/Small button`, Ghost, play icon) · 367, 524 · 178 × 44 · "Play mine"
    - **Hear a model** (instance of `S7-6/Small button`, Ghost, speaker icon) · 556, 524 · 215 × 44 · "Hear a model" · Playing look while the model is being spoken (about 2 to 3 seconds), then Ghost
  - **Model** (instance of `S7-6/Model sentence`) · 367, 580 · 706 × 66 · "The shop is open, but the owner is not there."
  - **Self-check** (frame) · 367, 659 · 706 × 121 · vertical auto layout, gap 10
    - **Question** (text) · 367, 659 · Outfit 25, weight 700, #16181D · "Did you use the same joining word?"
    - **Choices** (frame) · 367, 700 · 706 × 44 · horizontal auto layout, gap 11, wraps
      - **Mine is like the model** (instance of `S7-6/Small button`, Primary) · 367, 700 · 260 × 44 · has keyboard focus
      - **Try again** (instance of `S7-6/Small button`, Ghost, replay icon) · 639, 700 · 174 × 44
    - **Note** (text) · 367, 754 · 706 × 26 · Outfit 20 / 26, weight 400, #3D4250 · "Other correct answers are possible."

States on this screen:

- Arriving with the dev jump id shows the "Said aloud" route: the state line reads "Said aloud.", there is no "Play mine", and "Hear a model" is at 367, 524 · 215 × 44. The model is not played by the jump.
- "Hear a model" can be tapped again to replay the model; tapping while it plays stops it.
- "Try again" is offered once per card. It clears the recording and takes the learner back to the Idle state of the same card. After that retry the second choice is "Go on" (instance of `S7-6/Small button`, Ghost, no icon) at 639, 700 · 107 × 44 instead of "Try again".
- "Mine is like the model" and "Go on" both finish the card: the dot becomes Done and the next card opens. After card 4 the end card opens.

The four models:

| Card | Jump id | Model sentence | Note under the choices |
|---|---|---|---|
| 1 | `card:1:model` | "The shop is open, but the owner is not there." | "Other correct answers are possible." |
| 2 | `card:2:model` | "I missed the bus because I woke up late." | "Other correct answers are possible. “I woke up late, so I missed the bus” is also fine." (two lines, 706 × 53; the self-check is 147 high) |
| 3 | `card:3:model` | "I have a pen and a notebook." | "Other correct answers are possible." |
| 4 | `card:4:model` | "I called her, but she didn’t answer." | "Other correct answers are possible." |

Phone portrait 390 × 844: the buttons in each row share the row's width equally (two buttons: 158 × 44 each, gap 6; one button: 322 × 44), text Outfit 14, icon 15. Listen row at 34, 341. Model 34, 392 · 322 × 60, corner radius 14, padding 8 top and bottom, 11 left and right, text Switzer 17 / 22, two lines. Question 34, 460, Outfit 15. Choices at 34, 484. Note 34, 534, Outfit 13 / 18 (two lines on card 2).

Phone landscape 844 × 390: listen row at 154, 209 ("Play mine" 115 × 44, "Hear a model" 139 × 44, gap 5, text 14). Model 154, 258 · 537 × 33, padding 6 top and bottom, 8 left and right, text Switzer 17 / 22, one line. Question 154, 297 (15). Choices at 154, 320: "Mine is like the model" 168 × 44, "Try again" 113 × 44. Note 154, 368 (13).

Note: in landscape this content ends at y 385 while the phone body ends at y 374, so the last line (the note) is cut off until the learner scrolls the body.

#### End (jump id `done`)

Shown after the fourth card (or after "Finish here" on the time-out card). The phone is gone; a card sits in the middle of the cream stage frame. The stage is marked done on the learning path as soon as this card appears.

Desktop 1440 × 900:

- **Top bar** · status "Done"
- **Stage frame** · fill #F8F1E1
  - **Sheet** (instance of `Sheet`) · 20, 87 · 1400 × 788 · no fill on this screen
    - **Card** (instance of `Card`) · 398, 311 · 644 × 341 · fill #FFFFFF · corner radius 28 · drop shadow x 0, y 3, blur 0, spread 0, #DCCFB2 · vertical auto layout, gap 15, padding 34 top and bottom, 42 left and right, centred
      - **Title** (text) · 440, 344 · 560 × 48 · Switzer 42 / 48, weight 750, letter spacing -1.05, #16181D, centred · "Well done"
      - **Three words** (frame) · 440, 408 · 560 × 43 · horizontal auto layout, gap 20, centred
        - **and** (instance of `S7-6/Tag label`, Word, Add) · 519, 408 · 99 × 43 · plus icon, "and", #25834D
        - **but** (instance of `S7-6/Tag label`, Word, Different) · 638, 408 · 91 × 43 · two-way arrow icon, "but", #B75B16
        - **because** (instance of `S7-6/Tag label`, Word, Reason) · 749, 408 · 172 × 43 · question mark icon, "because", #2464A8
      - **Line** (text) · 440, 466 · 560 × 72 · Outfit 27 / 36, weight 400, #3D4250, centred, two lines · "and, but, because: three small words that join your ideas."
      - **Actions** (frame) · 440, 559 · 560 × 59 · horizontal auto layout, gap 20, centred
        - **Play again** (instance of `Button/Ghost`) · 496, 559 · 244 × 59 · replay icon 28 × 28, "Play again"
        - **Continue** (instance of `Button/Primary`) · 759, 559 · 186 × 59 · "Continue" · has keyboard focus

Phone portrait 390 × 844: card 34, 349 · 322 × 208, corner radius 18, padding 19 top and bottom, 24 left and right. Title Switzer 24 / 28. Three words Switzer 19 with 19 × 19 icons, gap 11. Line Outfit 16 / 22. "Play again" 66, 494 · 140 × 44; "Continue" 217, 494 · 107 × 44; text 15.

Phone landscape 844 × 390: card 272, 125 · 300 × 186, corner radius 18, padding 14 top and bottom, 17 left and right. Title Switzer 22 / 25. Three words Switzer 18 with 18 × 18 icons. Line Outfit 16 / 22. "Play again" 297, 253 · 137 × 44; "Continue" 442, 253 · 105 × 44; text 15.

#### Time ran out (no jump id; two versions)

Shown when a task's active time is used up: 3 minutes for listening, finding and classifying, 5 minutes for the four speaking cards. No countdown is ever shown. The phone is emptied and hidden; a card sits on a darkened stage frame. For checking, the limits can be shortened by adding `?task1=1200` or `?task2=1200` to the page address.

Desktop 1440 × 900:

- **Top bar** · status pill empty
- **Stage frame** · fill #F8F1E1
  - **Sheet** (instance of `Sheet`) · 20, 87 · 1400 × 788 · fill #16181D at 42%
    - **Card** (instance of `Card`) · 398, 322 · 644 × 318 · fill #FFFFFF · corner radius 28 · drop shadow x 0, y 3, blur 0, spread 0, #DCCFB2 · vertical auto layout, gap 15, padding 34 top and bottom, 42 left and right
      - **Title** (text) · 440, 355 · 560 × 48 · Switzer 42 / 48, weight 750, letter spacing -1.05, #16181D, centred
      - **Line** (text) · 440, 419 · 560 × 108 · Outfit 27 / 36, weight 400, #3D4250, centred, three lines
      - **Actions** (frame) · 440, 548 · 560 × 59 · horizontal auto layout, gap 20, centred
        - **Go on** (instance of `Button/Ghost`)
        - **Start again** (instance of `Button/Primary`) · has keyboard focus

| Version | Title | Line | Ghost button | Primary button |
|---|---|---|---|---|
| Listening task | "Let’s start this task again" | "Time ran out for the listening task. It can start again, with your choices cleared. Or you can go on to speaking." | "Go on to speaking" · 456, 548 · 294 × 59 | "Start again" · 770, 548 · 214 × 59 |
| Speaking task | "Let’s start the speaking again" | "Time ran out for the speaking cards. They can start again from card 1, with your recordings cleared. Or you can finish here." | "Finish here" · 499, 548 · 208 × 59 | "Start again" · 727, 548 · 214 × 59 |

Phone portrait 390 × 844: card 34, 327 · 322 × 251, corner radius 18. Title Switzer 24 / 28. Line Outfit 16 / 22. The two buttons do not fit in one row and stack, centred, gap 11: "Go on to speaking" 110, 460 · 169 × 44 above "Start again" 133, 515 · 123 × 44.

Phone landscape 844 × 390: card 272, 93 · 300 × 250. Title Switzer 22 / 25. Line Outfit 16 / 22, four lines. Buttons stacked, gap 8: "Go on to speaking" 339, 233 · 166 × 44 above "Start again" 362, 285 · 121 × 44.

### All the words

Top bar: "Back" · "Join Your Ideas" · status: "Story", "Listen", "Find 4 words", "Word 1 of 4", "Word 2 of 4", "Word 3 of 4", "Word 4 of 4", "Card 1 of 4", "Card 2 of 4", "Card 3 of 4", "Card 4 of 4", "Done".

Launch cover: "Stage 6" · "Join Your Ideas".

Three words:

- "and, but, because. Three small words that join your ideas."
- "and" · "Add one more thing" · "I asked, and she helped me."
- "but" · "Show a different or opposite idea" · "I asked, but she spoke too fast."
- "because" · "Give the reason" · "I asked again because I didn't understand."
- "Joining two ideas can make your message clearer."
- Buttons: "Listen" (while playing: "Stop"; with no sound file: "No sound") · "Start"

Sana's voice message:

- "Sana" · "Voice message"
- "0:00" (while playing, the time; with no sound file: "No sound")
- "Hi! I reached the bus stand at eight, but the bus was late. I waited and waited. I took an auto because I didn't want to be late. I reached on time, and I was so happy!"
- "Find the 4 joining words in Sana’s message. What does each one do?"
- Button: "Find the joining words"

Find the four words and Four words found:

- Count: "0 of 4 chosen", "1 of 4 chosen", "2 of 4 chosen", "3 of 4 chosen", "4 of 4 chosen"
- "You can choose 4 words. Tap one to take it away first."
- "Not yet. Have another look."
- Hints: "Look in the sentence about the bus stand." · "Look in the sentence about waiting." · "Look in the sentence about the auto." · "There is one more. Look in the last sentence."
- "Yes, 4 joining words."
- "The four joining words are: but, and, because, and. Each one joins two ideas."
- Buttons: "Check" · "Continue"

Classify:

- Chips: "but" · "and" · "because" · "and"; tag labels "Different", "Add", "Reason"
- Sentences: "I reached the bus stand at eight, but the bus was late." · "I waited and waited." · "I took an auto because I didn't want to be late." · "I reached on time, and I was so happy!"
- Questions: "What does “but” do here?" · "What does “and” do here?" · "What does “because” do here?"
- Tag buttons: "Add" · "Different" · "Reason"; notes on them: "Not this one" · "Yes" · "The answer"
- "Not this one. Try again. Ask: is it one more thing, a different idea, or a reason?"
- "Different: she was there, but the bus was late."
- "Add: one more thing — she kept waiting."
- "Reason: why did she take an auto?"
- "Add: one more thing."
- Button: "Continue"

Speaking cards:

- "Say the two ideas as one sentence."
- Card 1: "The shop is open." · "The owner is not there." · model "The shop is open, but the owner is not there."
- Card 2: "I missed the bus." · "I woke up late." · model "I missed the bus because I woke up late."
- Card 3: "I have a pen." · "I have a notebook." · model "I have a pen and a notebook."
- Card 4: "I called her." · "She didn’t answer." · model "I called her, but she didn’t answer."
- "Tap the microphone and say it."
- "Your voice stays on this device. Nobody else can hear it."
- "Opening the microphone…"
- "Recording" (followed by the time, for example "0:04")
- "Recorded."
- "Said aloud."
- "The microphone is off for this page. Say it aloud instead."
- "This browser cannot record here. Say it aloud instead."
- "The recording did not work. Try again, or say it aloud."
- "Recording stopped because the page was hidden. Record again when you are ready."
- Buttons: "Practise aloud" · "Play mine" · "Hear a model" · "Mine is like the model" · "Try again" · "Go on"
- "Did you use the same joining word?"
- "Other correct answers are possible."
- On card 2 only, after it: "“I woke up late, so I missed the bus” is also fine."

End:

- "Well done"
- "and" · "but" · "because"
- "and, but, because: three small words that join your ideas."
- Buttons: "Play again" · "Continue"

Time ran out:

- "Let’s start this task again" · "Time ran out for the listening task. It can start again, with your choices cleared. Or you can go on to speaking." · "Go on to speaking" · "Start again"
- "Let’s start the speaking again" · "Time ran out for the speaking cards. They can start again from card 1, with your recordings cleared. Or you can finish here." · "Finish here" · "Start again"

### Motion

| What | When | How long | Easing |
|---|---|---|---|
| Launch cover: the two lines rise 28 px and fade out; then the black cover is clipped away upwards until only the top bar's height is left | On arrival from the learning path (not on a reload, not with reduced motion) | Lines 300 ms, starting at 350 ms and 390 ms; cover 600 ms, starting at 420 ms | Lines cubic-bezier(0.55, 0.085, 0.68, 0.53); cover cubic-bezier(0.645, 0.045, 0.355, 1) |
| Sheet (teaching card, time-out card, end card) fades in from 0% | When the sheet appears; off with reduced motion | 200 ms | ease |
| Buttons: fill and text colour change; hover darkening | Hover, press, state change | 150 ms; darkening 100 ms | ease |
| Voice progress bar | While Sana's message plays | Follows the sound frame by frame over its 16 s | linear |
| Recording ring round the microphone button: 0 to 10 px and back (7 px on phones) | While recording; off with reduced motion | 1.5 s, repeating | ease-in-out |
| Recording time | While recording | Counts up each second; recording ends by itself at 30 s | — |
| Narrator: mouth shapes follow her clip; she also breathes, blinks and gestures | While "Listen" or an example is playing | Length of the clip (5.6 s title; 2.2, 2.3, 2.4 s examples) | set by the mouth timing data |

Everything else changes at once, with no transition: the phone's screens, a word's mark, a tag button's state, feedback lines, the model sentence.

### How the screens connect

| From | What the learner does (or what ends) | To |
|---|---|---|
| Learning path | Opens Stage 6 | Launch cover, then Three words |
| Any screen | "Back" in the top bar | Segment 7 learning path |
| Three words | "Listen" | Same screen; the narrator speaks the title |
| Three words | A word card's sound button | Same screen; the example plays |
| Three words | "Start" | Sana's voice message |
| Sana's voice message | Play / pause / play again | Same screen; player state changes |
| Sana's voice message | "Find the joining words" | Find the four words |
| Find the four words | Tap, drag or key on words | Same screen; marks and count change |
| Find the four words | "Check" with exactly the four joining words | Four words found |
| Find the four words | "Check" wrong, first time | Same screen: "Not yet. Have another look.", then a hint at the next change |
| Find the four words | "Check" wrong, second time | Four words found, with the words shown and the neutral line |
| Four words found | "Continue" | Classify: word 1 |
| Classify: word 1, 2, 3 | Right tag, or two wrong tags, then "Continue" | Classify: the next word |
| Classify: word 4 | Right tag, or two wrong tags, then "Continue" | Speaking card 1 |
| Listening, finding or classifying | 3 minutes of active time used up | Time ran out (listening task) |
| Time ran out (listening task) | "Start again" | Sana's voice message, with choices cleared |
| Time ran out (listening task) | "Go on to speaking" | Speaking card 1 |
| Speaking card N | Tap the microphone | Same card: Recording (or No microphone) |
| Speaking card N | Tap stop, or 30 seconds pass | Same card: Recorded |
| Speaking card N (No microphone) | "Practise aloud" | Same card: Said aloud |
| Speaking card N (Recorded or Said aloud) | "Hear a model" | Card N: model and self-check |
| Card N: model and self-check | "Try again" (once per card) | Speaking card N, Idle |
| Card N: model and self-check, N = 1 to 3 | "Mine is like the model" or "Go on" | Speaking card N + 1 |
| Card 4: model and self-check | "Mine is like the model" or "Go on" | End |
| Any speaking card | 5 minutes of active time used up | Time ran out (speaking task) |
| Time ran out (speaking task) | "Start again" | Speaking card 1, recordings cleared |
| Time ran out (speaking task) | "Finish here" | End |
| End | "Play again" | Three words |
| End | "Continue" | Segment 7 learning path (Stage 6 now shows as done, Stage 7 is open) |

### Pictures and sounds used

| What it shows | File path in the repository | Size in pixels | Where it is used |
|---|---|---|---|
| Sana: head and shoulders of a young woman with dark hair in a long braid over one shoulder, small earrings, a mustard-yellow top, on a pale cream ground | `segment-7/stage-6/assets/images/sana.webp` | 256 × 256 | Avatar in the phone header |
| The narrator character, in layers: body, three eye pictures, nine mouth shapes | `segment-3/assets/narrator/body.png`, `eyes_open.png`, `eyes_half.png`, `eyes_closed.png`, `mouth_X.png`, `mouth_A.png` to `mouth_H.png` | 1254 × 1254 each | `Narrator/Tall` beside the teaching card |
| The narrator's room, a soft lilac interior | `segment-3/src/assets/art/bg-narrator.webp` | 1672 × 941 | Background of the narrator's place |
| Narrator: "and, but, because. Three small words that join your ideas." | `segment-7/stage-6/assets/audio/teach-intro.mp3` | 5.6 s | "Listen" on the teaching card |
| Narrator: "I asked, and she helped me." | `segment-7/stage-6/assets/audio/teach-and.mp3` | 2.2 s | Sound button on the "and" card |
| Narrator: "I asked, but she spoke too fast." | `segment-7/stage-6/assets/audio/teach-but.mp3` | 2.3 s | Sound button on the "but" card |
| Narrator: "I asked again because I didn't understand." | `segment-7/stage-6/assets/audio/teach-because.mp3` | 2.4 s | Sound button on the "because" card |
| Sana's voice message | `segment-7/stage-6/assets/audio/sana-voice.mp3` | 16.0 s | Voice player |
| Model sentence, card 1 | `segment-7/stage-6/assets/audio/model-01.mp3` | 2.8 s | "Hear a model" |
| Model sentence, card 2 | `segment-7/stage-6/assets/audio/model-02.mp3` | 2.3 s | "Hear a model" |
| Model sentence, card 3 | `segment-7/stage-6/assets/audio/model-03.mp3` | 1.6 s | "Hear a model" |
| Model sentence, card 4 | `segment-7/stage-6/assets/audio/model-04.mp3` | 2.1 s | "Hear a model" |
| The learner's own recording | kept in the page's memory only, never saved | up to 30 s | "Play mine" |
| Fonts | `segment-7/assets/fonts/outfit-latin-wght-normal.woff2`, `segment-7/assets/fonts/Switzer-Variable.woff2` | — | All text |

Sana's voice and the model sentences are other voices than the narrator's; the narrator's mouth does not move for them.

## 14. Stage 7 · Write It Joined

The learner chats with Sana in writing. She asks four questions; each time the learner types a one-sentence reply that joins two ideas with the word shown ("but", "and", "because", then "and" or "but"). Three live checks sit above the text box; only the joining word decides whether a reply can be sent. After the fourth reply the learner compares their four replies with example replies, and an end picture of Room 12 (with the narrator speaking the closing line) leads back to the learning path. Nothing is scored, and there is no microphone in this stage. It is the last stage of Segment 7.

Page address: `segment-7/stage-7/index.html`.

Top bar on this page (instance of `Shell/Top bar`):

- `Shell/Back button` "Back", links to the Segment 7 learning path (`segment-7/path.html`). Desktop 28, 14 · 86 × 44.
- `Shell/Place pill` with a chat icon (a filled speech bubble with a tail at the lower left, 20 × 20, #FFFFFF) and "Write It Joined". Desktop 640, 16 · 160 × 40.
- `Shell/Status pill`, right edge at x 1412, y 21, 30 high. Its text changes with the screen:

| Screen | Status pill text | Width at desktop |
|---|---|---|
| Chat, reply 1 to 4 (also while the time-out card is up) | "Reply 1 of 4" … "Reply 4 of 4" | 99 ("Reply 1 of 4"), 101 (2 and 3), 102 (4) |
| All four sent | "All sent" | 75 |
| Compare | "Compare" | 87 |
| End | "Next" | 58 |

When the learner arrives from the learning path, an instance of `Launch cover` is shown first with the small line "Stage 7" (Outfit 15, weight 600, #A3A7B1, at 695, 393 · 51 × 19) and the title "Write It Joined" (Switzer 80 / 82, weight 800, letter spacing -3.6, #FFFFFF, at 469, 426 · 502 × 82), gap 14, centred on #000000.

### Colours and styles this stage adds

| Name | Value | Where it is used |
|---|---|---|
| S7-7/Cream | #F8F1E1 | Fill of the stage frame (same value as S7-6/Cream) |
| S7-7/Lip | #DCCFB2 | Lip (drop shadow x 0, y 3, blur 0, spread 0) under the chat phone, each reply pair on the compare screen and the time-out card |
| S7-7/Teal | #0B4F57 | Chat header; the end card's sound button while the narration plays |
| S7-7/Teal lip | #06343A | Lip under the sound button while it plays |
| S7-7/Rule fill | #E7F0EF | Band with the instruction under the chat header |
| S7-7/Rule text | #17454B | Text of that band |
| S7-7/Thread | #F6F4EE | Fill of the message area |
| S7-7/Sana bubble | #ECEEF2 | Sana's bubbles; the "Example" boxes on the compare screen |
| S7-7/Me bubble | #D6F0DD | The learner's bubbles; the "You wrote" boxes on the compare screen |
| S7-7/Me lip | #A9D8B6 | Lip under the learner's bubbles (drop shadow x 0, y 2, blur 0) |
| S7-7/OK | #1B6B3C | A check that is met: filled circle behind the tick, and its words |
| S7-7/Check grey | #5D6472 | A check that is not met (ring and words); "Not answered" text |
| S7-7/Chip | #1D1F25 | The "use: …" word chip; send button when ready; the bar under a marked joining word |
| S7-7/Footer line | #ECE6D6 | 2 px line on top of the composer |
| S7-7/Note fill | #E9ECF1 | Help line, example box, "You skipped this one." pill, storage notice, "Example used" flag |
| S7-7/Read-only fill | #F3F4F6 | Text box while Sana is answering; "Not answered" box |
| S7-7/Read-only stroke | #C9CDD5 | Text box stroke while Sana is answering |
| S7-7/Placeholder | #7B8190 | "Write your reply…" |
| S7-7/Send off | #E3E6EB fill, #9AA0AB icon, #CFD3DA lip | Send button before the joining word is there |
| S7-7/Avatar back | #F6E3BF | Fill behind Sana's picture |
| S7-7/End card lip | #000000 at 25% | Drop shadow x 0, y 3, blur 0 under the end card |
| S7-7/Picture missing | #DFE7D6 | Fill shown in place of the Room 12 picture if it cannot be loaded |

Text colours used throughout: #16181D (main text), #3D4250 (second text), #FFFFFF.

Fonts: Switzer (Sana's name, the word chips, the compare title, "Next: Filling the Form", the time-out title) and Outfit (everything else).

Focus look (shared): ring 3, #3557C5, 2 away from the layer; white in the top bar. The text box shows this ring whenever the cursor is in it.

Icons in this stage are all drawn on a 24 × 24 grid, rounded line ends and joins, in the colour of the text beside them:

| Icon | What is drawn |
|---|---|
| Send | A filled paper plane pointing right, with a notch in its back edge |
| Ring | An empty circle outline, line 2.2 (a check not yet met) |
| Tick | A tick, line 3 (a check that is met; drawn white on a filled circle) |
| Info | A circle outline, line 2.2, with a round dot above a short upright bar |
| Speaker | A filled speaker cone with two sound-wave arcs to its right |
| Stop | A filled square, 11 × 11, corner radius 2.5 |

### Components this stage adds

#### `S7-7/Chat phone`

The phone-shaped column that holds the whole chat.

- Frame, vertical auto layout, gap 0, clip content on. Fill #FFFFFF, corner radius 34, drop shadow x 0, y 3, blur 0, spread 0, #DCCFB2. Desktop 314, 110 · 812 × 743 (centred in the stage frame, 23 from its top and 22 from its bottom).
- Parts from the top: `S7-7/Chat header` (hugs), Rule band (hugs), optional Storage notice (hugs), Thread (fills the rest, scrolls), `S7-7/Composer` (hugs its content).
- Rule band: fill #E7F0EF, padding 10 top and bottom, 25 left and right; text Outfit 21 / 27, weight 600, #17454B: "Reply in one sentence. Join your ideas using the word shown." Desktop 812 × 47.
- Storage notice (only when the browser will not save progress): fill #E9ECF1, padding 7 top and bottom, 25 left and right; text Outfit 18, weight 400, #16181D: "This browser is not saving your progress. It will be lost if the page is reloaded." Desktop 314, 243 · 812 × 37; the thread then starts at y 280 and is 421 high.
- Thread: fill #F6F4EE, vertical auto layout, gap 11, padding 20 top and bottom, 25 left and right. Holds instances of `S7-7/Message`. It scrolls; the newest message is always brought into view at the bottom, and older ones slide up under the rule band.

#### `S7-7/Chat header`

812 × 87 at desktop, fill #0B4F57, horizontal auto layout, gap 17, padding 13 top and bottom, 25 left and right, centre aligned. Avatar: circle 62 × 62, picture of Sana (fill, crop to cover), fill behind #F6E3BF, inside stroke 2, #FFFFFF at 90%. Then "Sana" in Switzer 31, weight 750, letter spacing -0.31, #FFFFFF (73 × 41).

If Sana's picture cannot be loaded every avatar is the same circle with the letter "S" in #0B4F57, weight 800. Not measured: this fallback was not shown on screen; it is taken from the code.

#### `S7-7/Message`

One entry in the thread. Bubbles hug their text up to 86% of the thread's inner width (655 at desktop). Text is shown exactly as the learner typed it: spaces and line breaks are kept, capitals are not changed, and a very long word breaks anywhere.

| Variant | Anatomy at desktop |
|---|---|
| Sana | Horizontal auto layout, gap 11, bottom aligned, left aligned in the thread. Avatar: circle 42 × 42, picture of Sana, fill behind #F6E3BF, no stroke. Bubble: fill #ECEEF2, corner radius 24, 24, 24, 4 (bottom-left 4), padding 11 top and bottom, 18 left and right, text Outfit 26 / 35, weight 400, #16181D. One line makes the bubble 57 high; the avatar's bottom lines up with the bubble's bottom |
| Learner | No avatar, right aligned in the thread. Bubble: fill #D6F0DD, corner radius 24, 24, 4, 24 (bottom-right 4), drop shadow x 0, y 2, blur 0, spread 0, #A9D8B6, same padding and text as Sana's |
| Skipped | A centred pill: fill #E9ECF1, corner radius 99, padding 5 top and bottom, 18 left and right, text Outfit 18, weight 400, #3D4250: "You skipped this one." 203 × 34 at desktop |

Bubble widths at desktop (all 57 high): "Hi! Can you come to the market today?" 480 · "I want to come, but I am busy till 5." 425 · "Oh OK!" 121 · "OK! What do you need to buy?" 383 · "I need a notebook and a pen." 366 · "Nice!" 94 · "Why do you need them?" 311 · "I need them because my classes start tomorrow." 585 · "Good luck!" 158 · "How was your first day?" 309 · "I got lost, but Meera helped me." 395 · "So happy for you!" 236.

#### `S7-7/Word chip`

Black pill with the word to use. Fill #1D1F25, corner radius 99, Switzer weight 700, #FFFFFF, never wraps.

| Size | Look (desktop) | Widths |
|---|---|---|
| Composer | 41 high, padding 6 top and bottom, 20 left and right, text 22 | "use: but" 123 · "use: and" 128 · "use: because" 179 · "use: and / but" 180 |
| Small (compare screen) | 32 high, padding 4 top and bottom, 16 left and right, text 18 | 96 · 100 · 140 · 140 |

#### `S7-7/Check`

One of the three live checks above the text box: "Joining word used", "Capital letter", "End punctuation". Horizontal auto layout, gap 6, centre aligned. Icon 26 × 26, then the words in Outfit 19.

| State | Look |
|---|---|
| Not yet | Ring icon in #5D6472 (no fill); words weight 400, #5D6472. Widths 181, 140, 168 |
| Met | Icon: circle 26 × 26, fill #1B6B3C, with a white tick 19 × 19 inside (3 in from each side); words weight 700, #1B6B3C. Widths 187, 146, 173 |

"Joining word used" is met when the reply holds the asked word as a whole word, in any case ("butter" does not count). "Capital letter" is met when the reply starts with a capital. "End punctuation" is met when it ends with ".", "?" or "!". They update on every key and on paste. The three checks always start as Not yet at a new turn.

#### `S7-7/Text box`

Where the learner types. Fill #FFFFFF, inside stroke 2, #1D1F25, corner radius 22, padding 14 top and bottom, 23 left and right. Text Outfit 26 / 35, weight 400, #16181D. Desktop 693 × 63 with one line; it grows with the text to at most 120 high and then scrolls inside. Enter sends; Shift + Enter makes a new line. The box is never focused for the learner when a turn opens; once they are in it, the cursor stays there between turns.

| State | Look |
|---|---|
| Empty | Placeholder "Write your reply…" in #7B8190 |
| Typing | The learner's text in #16181D |
| Focus | Ring 3, #3557C5, 2 away (shown whenever the cursor is in the box) |
| Grown | Height follows the lines (two lines on a phone: 61 high), up to 120 at desktop; the send button stays at the bottom |
| Read-only (while Sana answers, about half a second) | Fill #F3F4F6, stroke #C9CDD5; empty, so the placeholder shows; focus ring kept |

#### `S7-7/Send button`

Circle 67 × 67 at desktop with the send icon 37 × 37. It can always be tapped; when the joining word is missing it only looks off, and a tap explains why (see the help line).

| State | Look |
|---|---|
| Off (the joining word is missing, or Sana is answering) | Fill #E3E6EB, icon #9AA0AB, drop shadow x 0, y 3, blur 0, #CFD3DA |
| Ready | Fill #1D1F25, icon #FFFFFF, drop shadow x 0, y 3, blur 0, #000000 |
| Ready, hover | Brightness 92% |
| Focus | Ring 3, #3557C5, 2 away |

#### `S7-7/Advice line`

Plain text under the checks, no fill: Outfit 20, weight 400, #3D4250. Shown only after the learner has typed something, and only for what is missing: "Start with a capital letter." and/or "End with a full stop." (both on one line when both are missing). It never stops Send. Desktop 773 × 25.

#### `S7-7/Help line`

Shown at the top of the composer after a Send without the joining word. Fill #E9ECF1, corner radius 17, horizontal auto layout, gap 11, padding 11 top and bottom, 20 left and right, items top aligned. Info icon 28 × 28, #16181D; text Outfit 22 / 30, weight 600, #16181D. Fills the composer's width (773 × 53 at desktop).

| Kind | Text |
|---|---|
| Not sent | "Not sent yet. Have another look at your reply." |
| Hint (from the learner's next edit) | "Use 'but' to join your two ideas." (the word changes with the turn; turn 4: "Use 'and' or 'but' to join your two ideas.") |

#### `S7-7/Example box`

Shown at the top of the composer after the second Send without the joining word, in place of the help line. Fill #E9ECF1, corner radius 17, vertical auto layout, gap 8, padding 16 top and bottom, 20 left and right. Desktop 773 × 158.

- Line 1 (Outfit 22 / 30, #16181D): "An example:" in weight 700, a space, then the example reply in weight 400, with its joining word as `S7-7/Joining word mark`.
- Line 2: the reason, Outfit 22 / 30, weight 400, #3D4250 (for example "“but” shows a different idea.").
- Button row, 7 below line 2, horizontal auto layout, gap 11, wraps: "Use example and continue" (instance of `S7-7/Small button`, Primary, 309 × 44) and "Skip" (instance of `S7-7/Small button`, Ghost, 91 × 44).

#### `S7-7/Joining word mark`

The joining word inside an example or a reply, made bold and underlined (a mark, not a grade): text weight 800 in the surrounding size, no fill, padding 0 top and bottom, 4 left and right, corner radius 6, and a bar in #1D1F25 along the inside of the bottom edge (inner shadow x 0, y -4, blur 0; 4 px at desktop, 2 px on phones). "but" in the example box is 42 × 28; in a compare box 46 × 31.

#### `S7-7/Small button`

`Button/Primary` and `Button/Ghost` in a smaller size: 44 high, padding 0 top and bottom, 24 left and right, no minimum width, text Outfit 22 / 29, weight 700, letter spacing 0.11. Primary: fill #1D1F25, text #FFFFFF, lip #000000. Ghost: fill #E9EBEF, text #16181D, lip #C9CDD5. Hover: brightness 92%. Focus: ring 3, #3557C5, 2 away.

#### `S7-7/Composer`

The white area at the bottom of the chat phone. Fill #FFFFFF, a 2 px line in #ECE6D6 along the top. Vertical auto layout, gap 10, padding 14 top, 20 left and right, 17 bottom. From the top: an optional `S7-7/Help line` or `S7-7/Example box`; the Guide row (horizontal auto layout, wraps, gap 17 across and 8 down, centre aligned: `S7-7/Word chip` then the three `S7-7/Check`s, gap 17 between them); an optional `S7-7/Advice line`; the Write row (horizontal auto layout, gap 13, bottom aligned: `S7-7/Text box` filling the width, then `S7-7/Send button`).

| Variant | Height at desktop | Top at desktop (the thread above shrinks to match) |
|---|---|---|
| Open | 151 | 701 (thread 458 high) |
| With advice line | 186 | 667 (thread 423) |
| With help line | 213 | 639 (thread 396) |
| With example box | 319 | 533 (thread 290) |
| Open, text box at its tallest (120) | 204 | 649 (thread 405) |
| Done (all four sent) | 108: only a centred "Compare" (instance of `Button/Primary`, big size, 224 × 59), padding 8 top and bottom | 744 (thread 501) |

#### `S7-7/Reply pair`

One question with the learner's reply and the example, on the compare screen. Fill #FFFFFF, corner radius 24, drop shadow x 0, y 3, blur 0, #DCCFB2, padding 14 top and bottom, 20 left and right.

- Ask: Sana's question in Outfit 22, weight 600, #16181D, then a `S7-7/Word chip`, Small, after it (wraps to its own line when there is no room), gap 11.
- Two columns, "You wrote" and "Example", each: a label in Outfit 18, weight 700, #3D4250, then 4 below it a `S7-7/Reply box`.

| Layout | Where | Look |
|---|---|---|
| Wide | Desktop and phone landscape | A grid of two columns: Ask (339 wide at desktop, top aligned, no avatar) and the answers (904 wide), gap 22 across and 8 down, centred vertically. The answers are two equal columns (444 each), gap 17 |
| Stacked | Phone portrait | One column: Ask (with Sana's avatar 30 × 30 first), then "You wrote", then "Example", gap 8 |

#### `S7-7/Reply box`

Corner radius 20, padding 12 top and bottom, 21 left and right, text Outfit 25 / 33, weight 400, #16181D, with the joining word(s) as `S7-7/Joining word mark`. Spaces and capitals are shown exactly as typed.

| Variant | Fill | Text |
|---|---|---|
| Yours | #D6F0DD | The learner's reply, unchanged |
| Not answered (no reply sent, or skipped) | #F3F4F6 | "Not answered" in #5D6472, no mark |
| Example | #ECEEF2 | The example reply |

`S7-7/Flag` "Example used": a pill after the "You wrote" label, 11 to its right: fill #E9ECF1, corner radius 99, padding 2 top and bottom, 11 left and right, Outfit 18, weight 600, #16181D. 130 × 27 at desktop. Shown when the learner sent the example.

#### `S7-7/End card`

The white bar over the bottom of the Room 12 picture. Fill #FFFFFF, corner radius 31, drop shadow x 0, y 3, blur 0, spread 0, #000000 at 25%. Horizontal auto layout, gap 28, padding 22 top and bottom, 28 right, 34 left, centre aligned. Desktop 1176 × 131, centred, 34 above the bottom of the stage frame.

- Text stack (fills the width): "Ananya and Meera found Room 12. Next, they have to fill in a form." in Outfit 25 / 34, weight 400, #3D4250; under it (6 below) "Next: Filling the Form" in Switzer 42 / 46, weight 800, letter spacing -0.84, #16181D.
- Buttons (horizontal, gap 14, centre aligned): `S7-7/Sound button`, then "Continue" (instance of `Button/Primary`, big size, 224 × 59).

#### `S7-7/Sound button`

Circle 62 × 62 at desktop, icon 33 × 33. Hears the narrator's line again.

| State | Look |
|---|---|
| Idle | Fill #E9EBEF, speaker icon #16181D, drop shadow x 0, y 3, blur 0, #C9CDD5 |
| Playing | Fill #0B4F57, stop icon #FFFFFF, drop shadow x 0, y 3, blur 0, #06343A. Tapping it stops the line |
| Focus | Ring 3, #3557C5, 2 away |
| No sound file | The button is not there; "Continue" moves to the right end (1056, 746) and the text stack widens to 862 |

### Screens

#### Chat: reply 1 (jump id `turn:1`)

The first screen. Sana's first question is in the thread; the composer shows "use: but", the three checks, an empty text box and an off Send button. The learner types a reply and sends it. The stage's time (10 minutes of active time for the chat and the comparison) starts here.

Desktop 1440 × 900:

- **Top bar** (instance of `Shell/Top bar`) · 0, 0 · 1440 × 72 · status "Reply 1 of 4"
- **Panel** (instance of `Shell/Panel`) · 10, 72 · 1420 × 818
  - **Stage frame** (instance of `Shell/Stage frame`) · 20, 87 · 1400 × 788 · fill #F8F1E1
    - **Chat phone** (instance of `S7-7/Chat phone`) · 314, 110 · 812 × 743
      - **Header** (instance of `S7-7/Chat header`) · 314, 110 · 812 × 87 · avatar at 339, 122 · 62 × 62 · "Sana" at 418, 133 · 73 × 41
      - **Rule** (frame, the rule band of `S7-7/Chat phone`) · 314, 196 · 812 × 47 · fill #E7F0EF · its text at 339, 206 · "Reply in one sentence. Join your ideas using the word shown."
      - **Thread** (frame) · 314, 243 · 812 × 458 · fill #F6F4EE · vertical auto layout, gap 11, padding 20 top and bottom, 25 left and right
        - **Question 1** (instance of `S7-7/Message`, Sana) · 339, 263 · 533 × 57 · avatar 339, 278 · 42 × 42 · bubble 392, 263 · 480 × 57 · text 411, 274 · 443 × 33 · "Hi! Can you come to the market today?"
      - **Composer** (instance of `S7-7/Composer`, Open) · 314, 701 · 812 × 151
        - **Guide row** (frame) · 334, 717 · 773 × 41
          - **Word chip** (instance of `S7-7/Word chip`, Composer) · 334, 717 · 123 × 41 · "use: but"
          - **Checks** (frame) · 473, 725 · 522 × 26 · horizontal auto layout, gap 17
            - **Joining word used** (instance of `S7-7/Check`, Not yet) · 473, 725 · 181 × 26
            - **Capital letter** (instance of `S7-7/Check`, Not yet) · 671, 725 · 140 × 26
            - **End punctuation** (instance of `S7-7/Check`, Not yet) · 828, 725 · 168 × 26
        - **Write row** (frame) · 334, 768 · 773 × 67
          - **Text box** (instance of `S7-7/Text box`, Empty) · 334, 773 · 693 × 63 · "Write your reply…"
          - **Send** (instance of `S7-7/Send button`, Off) · 1039, 768 · 67 × 67 · icon at 1054, 784

States on this screen (the same for every turn; turn 1 values shown):

| State | How it is reached | What is shown (desktop) |
|---|---|---|
| Empty | On arrival | As the tree above. Nothing has focus |
| Typing, without the joining word | Type, e.g. "i want to come" | All three checks Not yet; Send Off. `S7-7/Advice line` at 334, 734: "Start with a capital letter. End with a full stop." The composer grows to 314, 667 · 812 × 186; the guide row moves up to y 683 |
| Typing, with the joining word | Type, e.g. "i want to come but i am busy" | "Joining word used" Met (187 wide; the other checks move right to 677 and 834); Send Ready. The advice line stays while the capital and end punctuation are missing |
| Typing, all three met | Type, e.g. "I want to come, but I am busy till 5." | All three checks Met (473, 677, 840); Send Ready; no advice line; composer back to 314, 701 · 812 × 151 |
| Long reply | Keep typing | The text box grows to 334, 716 · 693 × 120 and then scrolls inside; the composer is 314, 649 · 812 × 204; Send stays at 1039, 768 |
| Not sent | Send (or Enter) without the joining word, the first time in this turn | Nothing is added to the thread. `S7-7/Help line`, Not sent, at 334, 655 · 773 × 53 (icon 354, 666; text 393, 666): "Not sent yet. Have another look at your reply." Composer 314, 639 · 812 × 213; guide row stays at y 717 |
| Hint | The learner's next edit after "Not sent" | The help line changes to "Use 'but' to join your two ideas." (text 311 wide) |
| Example | Send without the joining word a second time | The help line is replaced by `S7-7/Example box` at 334, 549 · 773 × 158: "An example:" (354, 566) + "I want to come, but I am busy till 5." (486, 566, "but" marked at 642, 566 · 42 × 28); "“but” shows a different idea." (354, 603); "Use example and continue" 354, 648 · 309 × 44; "Skip" 674, 648 · 91 × 44. Composer 314, 533 · 812 × 319; thread 290 high. The learner may still edit and send their own reply |
| Example used | "Use example and continue" | The box closes; the example is put in the text box (all three checks Met, Send Ready) and the cursor is placed in the box. The learner still sends it themselves |
| Sent | Send with the joining word | The learner's bubble appears in the thread (fading in), e.g. 676, 333 · 425 × 57. The text box empties and goes Read-only, Send goes Off, the checks go back to Not yet. About half a second later (at once with reduced motion) Sana's answer ("Oh OK!", bubble 121 × 57) and her next question appear, the chip changes to the next word and the status pill to the next number |
| Skipped | "Skip" | "You skipped this one." (instance of `S7-7/Message`, Skipped) appears centred in the thread at 619, 331 · 203 × 34, and Sana asks the next question straight away, with no answer to the skipped one |

Phone portrait 390 × 844:

- Top bar 72 high: the back button is a round 44 × 44 button with only the chevron (12, 14); the place pill is at 115, 16 · 160 × 40; the status pill is not shown. Panel 10, 72 · 370 × 762. Stage frame 20, 82 · 350 × 742.
- The chat phone fills the whole stage frame (20, 82 · 350 × 742), with no corner radius or lip of its own; the stage frame's 22 radius clips its corners.
- Header 20, 82 · 350 × 56, padding 8 top and bottom, 14 left and right, gap 10; avatar 40 × 40 at 34, 90; "Sana" Switzer 18 at 84, 98.
- Rule 20, 138 · 350 × 50, padding 8 top and bottom, 14 left and right, Outfit 13 / 17, two lines ("Reply in one sentence. Join your ideas using the word" / "shown.").
- Thread 20, 188 · 350 × 491, padding 12, gap 8. Sana's avatar 30 × 30, gap 6. Bubbles: corner radius 14 (4 at the tail corner), padding 6 top and bottom, 10 left and right, text Outfit 16 / 22. Question 1 bubble 68, 200 · 244 × 56, two lines ("Hi! Can you come to the market" / "today?"); a one-line bubble is 34 high. The learner's bubbles end 12 from the right edge (e.g. "I want to come, but I am busy till 5." 97, 264 · 261 × 34).
- Composer 20, 678 · 350 × 146, padding 10 top, 12 left and right, 12 bottom, gap 8. The chip sits on its own line (32, 690 · 77 × 26, Switzer 14, padding 4 top and bottom, 13 left and right); the checks wrap under it in two rows: "Joining word used" 32, 721 · 115 × 16 and "Capital letter" 157, 721 · 89 × 16, then "End punctuation" 32, 740 · 106 × 16 (icons 16 × 16, text Outfit 12). Write row 32, 764: text box 32, 768 · 271 × 44 (corner radius 14, padding 9 top and bottom, 14 left and right, text Outfit 16 / 22), Send 310, 764 · 48 × 48 (icon 25 × 25), gap 7.
- Advice line: Outfit 13 at 32, 740 · 326 × 16; composer 20, 654 · 350 × 170.
- All three met with "I want to come, but I am busy till 5.": the text wraps, the text box grows to 32, 751 · 271 × 61 (two lines); composer 20, 665 · 350 × 159.
- Help line 32, 631 · 326 × 52, corner radius 10, padding 7 top and bottom, 13 left and right, gap 7, icon 18 × 18, text Outfit 14 / 19 ("Not sent yet. Have another look at your reply." on two lines); composer 20, 619 · 350 × 205.
- Example box 32, 567 · 326 × 115, corner radius 10, padding 10 top and bottom, 13 left and right, gap 5, text Outfit 14 / 19 (the example fits on one line); buttons 44 high, text 14, padding 15 left and right, gap 6: "Use example and continue" 45, 629 · 199 × 44, "Skip" 250, 629 · 59 × 44. Composer 20, 555 · 350 × 269; thread 367 high.
- "You skipped this one." pill 128, 264 · 134 × 22, padding 4 top and bottom, 12 left and right, Outfit 12.
- Storage notice 20, 188 · 350 × 38, padding 4 top and bottom, 14 left and right, Outfit 12, two lines; thread 20, 226 · 350 × 453.

Phone landscape 844 × 390:

- Top bar 52 high: back button 14, 8 · 86 × 36 with "Back"; place pill 342, 10 · 160 × 32; status pill right edge at 830, y 11, 30 high ("Reply 1 of 4" 99 wide, "Reply 4 of 4" 102, "All sent" 75, "Compare" 87, "Next" 58). Panel 6, 52 · 832 × 332, corner radius 18. Stage frame 138, 58 · 569 × 320, corner radius 14.
- Chat phone 142, 62 · 561 × 312, corner radius 12, with its lip.
- Header 142, 62 · 561 × 36, padding 3 top and bottom, 12 left and right; avatar 30 × 30; "Sana" Switzer 18.
- Rule 142, 98 · 561 × 22, padding 3 top and bottom, 12 left and right, Outfit 12 / 16, one line.
- Thread 142, 120 · 561 × 163, padding 6 top and bottom, 12 left and right, gap 5. Bubbles 28 high, padding 4 top and bottom, 10 left and right, text Outfit 15 / 20, corner radius 14 (4 at the tail); Sana's avatar 30 × 30. Question 1 bubble 188, 127 · 277 × 28.
- Composer 142, 283 · 561 × 91, padding 5 top, 10 left and right, 6 bottom, gap 4. Guide row in one line at 152, 290: chip 77 × 26 (Switzer 14), checks from 235, 295 (16 high, text 12, gap 7). Write row 152, 320: text box 152, 324 · 488 × 44 (one line even with the full model reply), Send 644, 320 · 48 × 48.
- Advice line Outfit 13 at 152, 300; composer 142, 263 · 561 × 111.
- Help line 152, 253 · 541 × 33 (one line); composer 142, 246 · 561 × 128.
- Example box 152, 171 · 541 × 115; buttons at 164, 232: 199 × 44 and 59 × 44, gap 5. Composer 142, 164 · 561 × 210.
- Storage notice 142, 120 · 561 × 21, Outfit 12, one line; thread 142, 140 · 561 × 143.

Note: in landscape, with the example box showing, the thread is only 44 high (142, 120 · 561 × 44) and shows nothing but Sana's latest question.

Not measured: the "Typing, with the joining word", "Long reply", "Example used" and "Sent" states at phone sizes, and the "You skipped this one." pill in landscape; they use the same parts at the sizes given above (the skipped pill is Outfit 12 at both phone sizes by the style rules).

#### Chat: reply 2 to 4 (jump ids `turn:2`, `turn:3`, `turn:4`)

Same layout as reply 1. The thread now holds the earlier turns. With the jump ids, each earlier turn is answered with the example reply.

| Turn | Jump id | Status pill | Sana's question | Chip | Example reply (joining word marked) | Reason in the example box | Hint | Sana's answer after a sent reply |
|---|---|---|---|---|---|---|---|---|
| 1 | `turn:1` | "Reply 1 of 4" | "Hi! Can you come to the market today?" | "use: but" | "I want to come, **but** I am busy till 5." | "“but” shows a different idea." | "Use 'but' to join your two ideas." | "Oh OK!" |
| 2 | `turn:2` | "Reply 2 of 4" | "OK! What do you need to buy?" | "use: and" | "I need a notebook **and** a pen." | "“and” adds one more thing." | "Use 'and' to join your two ideas." | "Nice!" |
| 3 | `turn:3` | "Reply 3 of 4" | "Why do you need them?" | "use: because" | "I need them **because** my classes start tomorrow." | "“because” gives the reason." | "Use 'because' to join your two ideas." | "Good luck!" |
| 4 | `turn:4` | "Reply 4 of 4" | "How was your first day?" | "use: and / but" | "I got lost, **but** Meera helped me." | "“but” shows a different idea." | "Use 'and' or 'but' to join your two ideas." | "So happy for you!" |

On turn 4 either "and" or "but" meets "Joining word used", and both are marked wherever they appear.

Thread contents at desktop (bubble x and y):

- `turn:2`: Question 1 (392, 263) · learner "I want to come, but I am busy till 5." (676, 331) · "Oh OK!" (392, 400, avatar 339, 415) · Question 2 (392, 469). Everything fits; the thread does not scroll.
- `turn:3`: the thread is scrolled up 50: Question 1 at 392, 213 (half hidden under the rule band) … "Nice!" (392, 556) · Question 3 (392, 624). Learner "I need a notebook and a pen." at 735, 487 · 366 × 57.
- `turn:4`: scrolled up 255; the first two messages are out of view and "OK! What do you need to buy?" is cut by the top edge of the thread. Visible: learner "I need a notebook and a pen." (735, 282), "Nice!" (392, 351), "Why do you need them?" (392, 419), learner "I need them because my classes start tomorrow." (516, 488 · 585 × 57), "Good luck!" (392, 556), "How was your first day?" (392, 625). Chip "use: and / but" 334, 717 · 180 × 41; checks from 530, 725.

Phone portrait 390 × 844 (`turn:4`): bubbles from y 200: Question 1 (two lines, 56 high), learner 97, 264 · 261 × 34, "Oh OK!" 68, 306 · 73 × 34, Question 2 68, 349 · 235 × 34, learner 133, 391 · 225 × 34, "Nice!" 68, 434 · 56 × 34, Question 3 68, 476 · 191 × 34, learner "I need them because my classes start tomorrow." 78, 519 · 280 × 56 (two lines), "Good luck!" 68, 583 · 96 × 34, Question 4 68, 625 · 189 × 34. Chip 32, 690 · 112 × 26.

Phone landscape 844 × 390 (`turn:4`): the thread shows the last five messages, from "Oh OK!" (188, 7, cut off above) down to "How was your first day?" (188, 248 · 178 × 28); learner bubbles end at x 691.

#### All four sent (jump id `sent`)

After Sana answers the fourth reply ("So happy for you!"), the text box, chip and checks give way to one button. The whole chat stays visible above it.

Desktop 1440 × 900: as "Chat: reply 1", with these differences.

- **Top bar** · status "All sent"
- **Thread** · 314, 243 · 812 × 501, scrolled to the end: … learner "I got lost, but Meera helped me." 706, 599 · 395 × 57 · "So happy for you!" bubble 392, 668 · 236 × 57
- **Composer** (instance of `S7-7/Composer`, Done) · 314, 744 · 812 × 108
  - **Compare** (instance of `Button/Primary`, big size) · 608, 768 · 224 × 59 · "Compare", Outfit 31, weight 700 · has keyboard focus when it appears

Phone portrait 390 × 844: thread 20, 188 · 350 × 559; composer 20, 746 · 350 × 78; "Compare" 125, 763 · 140 × 44 (text 18).

Phone landscape 844 × 390: thread 142, 120 · 561 × 191; composer 142, 310 · 561 × 64; "Compare" 352, 321 · 140 × 44 (text 17).

#### Compare (jump id `compare`)

Opens when the learner taps "Compare" (or "Compare completed replies" on the time-out card). The chat is gone; the four questions are listed on the cream stage frame with the learner's reply beside the example. Nothing is judged. The title takes focus (no ring is drawn).

Desktop 1440 × 900:

- **Top bar** · status "Compare"
- **Stage frame** · 20, 87 · 1400 × 788 · fill #F8F1E1
  - **Compare** (frame) · 20, 87 · 1400 × 788 · vertical auto layout, gap 17, padding 31 top and bottom, 48 left and right · scrolls if its content is taller
    - **Head** (frame) · 68, 118 · 1305 × 83
      - **Title** (text) · 68, 118 · 1305 × 45 · Switzer 41 / 45, weight 750, letter spacing -0.81, #16181D · "Compare your replies"
      - **Line** (text) · 68, 170 · 1305 × 31 · Outfit 23 / 31, weight 400, #3D4250 · "Your replies don't have to match. Check: did you use the joining word to join two ideas?"
    - **Pairs** (frame) · 68, 218 · 1305 × 537 · vertical auto layout, gap 13
      - **Pair 1** (instance of `S7-7/Reply pair`, Wide) · 68, 218 · 1305 × 127
        - **Ask** (frame) · 87, 232 · 339 × 99
          - **Question** (text) · 87, 232 · 339 × 56 · two lines · "Hi! Can you come to the market" / "today?"
          - **Chip** (instance of `S7-7/Word chip`, Small) · 87, 299 · 96 × 32 · "use: but"
        - **Answers** (frame) · 449, 239 · 904 × 85
          - **You wrote** (text) · 449, 239 · 444 × 23 · "You wrote"
          - **Yours** (instance of `S7-7/Reply box`, Yours) · 449, 266 · 444 × 58 · "I want to come, but I am busy till 5." · "but" marked at 640, 279 · 46 × 31
          - **Example label** (text) · 909, 239 · 444 × 23 · "Example"
          - **Example** (instance of `S7-7/Reply box`, Example) · 909, 266 · 444 × 58 · same sentence · "but" marked at 1100, 279
      - **Pair 2** · 68, 357 · 1305 × 113 · question 87, 378 · 303 × 28 · chip 87, 417 · 100 × 32 · labels at y 371 · boxes at y 398 · 444 × 58
      - **Pair 3** · 68, 483 · 1305 × 146 · question 87, 520 · 240 × 28 · chip 87, 559 · 140 × 32 · labels at y 497 · boxes at y 524 · 444 × 91, two lines ("I need them because my classes" / "start tomorrow.")
      - **Pair 4** · 68, 641 · 1305 × 113 · question 87, 662 · 240 × 28 · chip 87, 701 · 140 × 32 · labels at y 655 · boxes at y 683 · 444 × 58
    - **Footer** (frame) · 68, 771 · 1305 × 61 · right aligned
      - **Continue** (instance of `Button/Primary`, big size) · 1148, 771 · 224 × 59 · "Continue"

The four pairs: as the turn table above; the "You wrote" box holds whatever the learner sent, and the "Example" box the example reply.

States on this screen:

| State | How it is reached | What is shown |
|---|---|---|
| All answered | Four replies sent | As the tree above (with the jump id the replies are the examples) |
| Example used | The learner sent the example on a turn | `S7-7/Flag` "Example used" after "You wrote" on that pair (pair 1: 539, 237 · 130 × 27) |
| Own words | The learner sent their own reply | Their text exactly as typed, e.g. "i need a pen and   a BOOK" (three spaces kept), with "and" marked |
| Not answered | A skipped turn, or a turn not reached before time ran out | That pair's "You wrote" box is `S7-7/Reply box`, Not answered (444 × 58, even beside a two-line example) |

Phone portrait 390 × 844:

- Compare frame 20, 82 · 350 × 742, padding 16 top and bottom, 12 left and right, gap 12; it scrolls (content ends at y 1062).
- Title 32, 98 · 326 × 26, Switzer 23 / 26. Line 32, 128 · 326 × 38, Outfit 14 / 19, two lines.
- Pairs Stacked, gap 7, each 326 wide, corner radius 14, padding 12, gap 8: pair 1 32, 178 · 206 high; pair 2 32, 390 · 206; pair 3 32, 603 · 217; pair 4 32, 827 · 177. Ask row: avatar 30 × 30, question Outfit 14, weight 600, chip (Switzer 12, 22 high, widths 66, 69, 96, 96) on the next line, or beside the question when it fits (pairs 3 and 4). Labels Outfit 12; boxes 302 wide, corner radius 12, padding 8 top and bottom, 13 left and right, text Outfit 15 / 20 (one line 35 high, two lines 56). "Example used" flag 89 × 17.
- "Continue" fills the width: 32, 1016 · 326 × 44 (text 18), at the end of the scroll.

Phone landscape 844 × 390:

- Compare frame 138, 58 · 569 × 320, padding 8 top and bottom, 12 left and right, gap 8; it scrolls.
- Title 150, 66 · 545 × 24, Switzer 22 / 24. Line 150, 94 · 545 × 19, Outfit 14, one line.
- Pairs Wide, gap 5, each 545 wide, corner radius 14, padding 6 top and bottom, 8 left and right; ask column 142 wide (question Outfit 14, two lines, chip below it, Switzer 12), answer columns 186 each, gap 7, column gap 9. Boxes text Outfit 15 / 20, two lines (56 high; 76 for pair 3). Pairs at y 121, 211, 301, 411; heights 85, 85, 105, 85.
- "Continue" 554, 504 · 140 × 44 (text 17).

Note: in landscape only the first two and a half pairs fit in the stage frame (it ends at y 378); the fourth pair and "Continue" (y 504) are reached only by scrolling.

#### End: Room 12 (jump id `end`)

Shown after "Continue" on the compare screen. The Room 12 picture fills the stage frame with the end card over its bottom. The narrator's line plays once on arrival; while she speaks, her round picture (instance of `Narrator/Pop`) shows at the top left and her mouth moves with the words. This screen is not timed. Stage 7 is marked done only when the learner taps "Continue" here.

Desktop 1440 × 900 (while the narrator speaks):

- **Top bar** · status "Next"
- **Stage frame** · 20, 87 · 1400 × 788
  - **End** (frame) · 20, 87 · 1400 × 788 · fades in
    - **Room 12 picture** (image) · 20, 87 · 1400 × 788 · fill, crop to cover, anchored 30% across and 40% down
    - **Narrator** (instance of `Narrator/Pop`) · 40, 107 · 119 × 119 · circle · inside stroke 4, #FFFFFF · drop shadow x 0, y 6, blur 18, spread -6, #0E1620 at 55% · fill: the narrator's lilac room picture (crop to cover, anchored 30% across and 40% down) over a gradient at 168° from #F6EEFA to #E9E1F6 at 55% to #DDD5F0 · clip content · above the picture. Inside, the narrator character's head and shoulders: a smiling woman with dark brown wavy shoulder-length hair, a sage green blazer over a white blouse
    - **End card** (instance of `S7-7/End card`) · 132, 710 · 1176 × 131
      - **Text** (frame) · 166, 732 · 787 × 87
        - **Line** (text) · 166, 732 · 787 × 34 · "Ananya and Meera found Room 12. Next, they have to fill in a form."
        - **Next** (text) · 166, 773 · 787 × 46 · "Next: Filling the Form"
      - **Buttons** (frame) · 980, 745 · 300 × 62 · horizontal auto layout, gap 14
        - **Hear it again** (instance of `S7-7/Sound button`, Playing) · 980, 745 · 62 × 62 · stop icon 33 × 33 at 995, 759
        - **Continue** (instance of `Button/Primary`, big size) · 1056, 746 · 224 × 59 · "Continue" · has keyboard focus

The picture: a bright office room with pale green walls and long ceiling lights. At the left an orange wooden door stands open onto a glass-walled corridor with trees outside; in the doorway stand two young women, one in a purple kurta and jeans holding papers, with a cream shoulder bag, the other with curly hair in a red patterned top and jeans holding orange folders, with an olive bag. A teal sign on the wall reads "Room 12". Inside, four students queue: a young woman in a sage kurta with a tote bag, a young man with glasses in a white shirt and olive trousers with a backpack, a young woman in a navy top looking at her phone, and a young man in a mustard shirt handing a form across a wooden desk to a smiling older woman in a blue sari. On the desk are a tray of papers, a stack of forms and a pen pot; behind are a wooden cabinet with plants and files and a green notice board with pinned papers. A potted plant stands at the lower left.

States on this screen:

| State | How it is reached | What is shown |
|---|---|---|
| Speaking | On arrival (the 4.7 s line plays), or tap the sound button | Narrator/Pop shown as above; sound button Playing (teal, white stop square) |
| Quiet | The line ends, or tap the sound button while it plays | Narrator/Pop hidden (opacity 0, scaled to 86% from a point 30% across and 30% down, so it is printed at 45, 112 · 102 × 102); sound button Idle (grey, speaker icon) |
| No sound file | The narration file is missing | The sound button is not there and the narrator never appears |
| No picture | The Room 12 picture is missing | The picture is replaced by a fill of #DFE7D6 with a centred label "Room 12" (fill #0B4F57, corner radius 8, padding 0.3 × the text size top and bottom and 1 × the text size left and right, Switzer weight 800, #FFFFFF) |

Not measured: the "No picture" state could not be produced without changing files; its look is taken from the style rules (label text size: 4% of the stage frame's width, at least 24).

Phone portrait 390 × 844:

- The picture takes the top 46% of the stage frame: 20, 82 · 350 × 341, cropped to the left part (the door, the two friends, the "Room 12" sign and three of the queue).
- Narrator/Pop 31, 93 · 68 × 68, stroke 3.
- The end card becomes the whole lower part of the frame: 20, 423 · 350 × 401, fill #FFFFFF, no corner radius (the frame's 22 radius rounds its bottom corners), no drop shadow; vertical auto layout, gap 16, padding 20 top and bottom, 16 left and right. Line 36, 443 · 318 × 41, Outfit 15 / 20, two lines ("Ananya and Meera found Room 12. Next, they" / "have to fill in a form."). "Next: Filling the Form" 36, 487 · 318 × 27, Switzer 24 / 27. Buttons row 36, 760 · 318 × 44, space-between: sound button 36, 760 · 44 × 44 (icon 22); "Continue" 88, 760 · 266 × 44 (fills the rest, text 18).

Note: in portrait the text block stretches to fill the card (318 × 301), so the words sit at the top of the white area and the buttons at its bottom, with about 245 px of empty white between them.

Phone landscape 844 × 390:

- Picture fills the stage frame 138, 58 · 569 × 320 (as desktop, scaled to 41%).
- Narrator/Pop 146, 66 · 56 × 56, stroke 3.
- End card 183, 296 · 478 × 74, corner radius 16, padding 8 top and bottom, 12 left and right, gap 10, 8 above the frame's bottom. Line 195, 304 · 254 × 35, Outfit 13 / 18, two lines; "Next: Filling the Form" 195, 342 · 254 × 20, Switzer 18 / 20. Sound button 459, 311 · 44 × 44; "Continue" 509, 311 · 140 × 44 (text 17), gap 6.

#### Time ran out (no jump id)

Shown when 10 minutes of active time have passed in the chat (time does not run while the page is hidden). No countdown is ever shown and nothing is lost: the chat stays behind the card, dimmed. Running out of time while comparing changes nothing, and the end screen is not timed. For checking, the limit can be shortened by adding `?limit=1200` to the page address.

Desktop 1440 × 900:

- **Top bar** · status unchanged ("Reply 1 of 4" in the measured case)
- **Stage frame** · the chat as it was, behind:
  - **Sheet** (instance of `Sheet`) · 20, 87 · 1400 × 788 · fill #16181D at 42% · padding 28, content centred
    - **Card** (instance of `Card`) · 398, 301 · 644 × 361 · fill #FFFFFF · corner radius 28 · drop shadow x 0, y 3, blur 0, spread 0, #DCCFB2 · vertical auto layout, gap 15, padding 34 top and bottom, 42 left and right
      - **Title** (text) · 440, 334 · 560 × 48 · Switzer 42 / 48, weight 750, letter spacing -1.05, #16181D, centred · "You have been here a while"
      - **Line** (text) · 440, 398 · 560 × 72 · Outfit 27 / 36, weight 400, #3D4250, centred, two lines · "Nothing is lost. You can carry on writing, or compare the replies you have sent."
      - **Actions** (frame) · 440, 491 · 560 × 137 · horizontal auto layout, wraps, gap 20, centred
        - **Compare completed replies** (instance of `Button/Ghost`) · 514, 491 · 413 × 59 · text Outfit 27, weight 700
        - **Resume** (instance of `Button/Primary`) · 635, 569 · 171 × 59 · has keyboard focus

Note: the two buttons do not fit side by side in the card at any size, so "Resume" always wraps onto a second row under "Compare completed replies".

Phone portrait 390 × 844: sheet over the stage frame, padding 14. Card 34, 313 · 322 × 279, corner radius 18, padding 19 top and bottom, 24 left and right, gap 9. Title 58, 333 · 274 × 56, Switzer 24 / 28, two lines. Line 58, 397 · 274 × 65, Outfit 16 / 22, three lines. "Compare completed replies" 76, 474 · 237 × 44 above "Resume" 146, 529 · 98 × 44 (text 15), gap 11.

Phone landscape 844 × 390: card 272, 91 · 300 × 253, corner radius 18, padding 14 top and bottom, 17 left and right. Title 289, 105 · 266 × 51, Switzer 22 / 25, two lines. Line 289, 162, Outfit 16 / 22, three lines. "Compare completed replies" 306, 235 · 233 × 44 above "Resume" 374, 287 · 96 × 44 (text 15), gap 8.

### All the words

Top bar: "Back" · "Write It Joined" · status: "Reply 1 of 4", "Reply 2 of 4", "Reply 3 of 4", "Reply 4 of 4", "All sent", "Compare", "Next".

Launch cover: "Stage 7" · "Write It Joined".

Chat:

- "Sana"
- "Reply in one sentence. Join your ideas using the word shown."
- Only when progress cannot be saved: "This browser is not saving your progress. It will be lost if the page is reloaded."
- Sana's questions: "Hi! Can you come to the market today?" · "OK! What do you need to buy?" · "Why do you need them?" · "How was your first day?"
- Sana's answers: "Oh OK!" · "Nice!" · "Good luck!" · "So happy for you!"
- Chips: "use: but" · "use: and" · "use: because" · "use: and / but"
- Checks: "Joining word used" · "Capital letter" · "End punctuation"
- Advice: "Start with a capital letter." · "End with a full stop."
- Text box placeholder: "Write your reply…"
- "Not sent yet. Have another look at your reply."
- Hints: "Use 'but' to join your two ideas." · "Use 'and' to join your two ideas." · "Use 'because' to join your two ideas." · "Use 'and' or 'but' to join your two ideas."
- Example box: "An example:" followed by "I want to come, but I am busy till 5." / "I need a notebook and a pen." / "I need them because my classes start tomorrow." / "I got lost, but Meera helped me."; reasons "“but” shows a different idea." · "“and” adds one more thing." · "“because” gives the reason." (turn 4 repeats "“but” shows a different idea.")
- Buttons: "Use example and continue" · "Skip" · "Compare"
- "You skipped this one."

Compare:

- "Compare your replies"
- "Your replies don't have to match. Check: did you use the joining word to join two ideas?"
- "You wrote" · "Example" · "Example used" · "Not answered"
- Button: "Continue"

Time ran out: "You have been here a while" · "Nothing is lost. You can carry on writing, or compare the replies you have sent." · "Compare completed replies" · "Resume".

End: "Ananya and Meera found Room 12. Next, they have to fill in a form." · "Next: Filling the Form" · "Continue" · only if the picture is missing: "Room 12".

Note: the hints put the word in straight single quotes ('but') while the reasons use curly double quotes (“but”), and "don't" in the compare line uses a straight apostrophe. The advice says "End with a full stop." although the check also accepts "?" and "!".

### Motion

| What | When | How long | Easing |
|---|---|---|---|
| Launch cover: the two lines rise 28 px and fade out; then the black cover is clipped away upwards until only the top bar's height is left | On arrival from the learning path (not on a reload, not with reduced motion) | Lines 300 ms, starting at 350 ms and 390 ms; cover 600 ms, starting at 420 ms | Lines cubic-bezier(0.55, 0.085, 0.68, 0.53); cover cubic-bezier(0.645, 0.045, 0.355, 1) |
| A new message (learner's bubble, Sana's answer and question, the skipped pill) fades in from 0% and rises 6 px into place | Each time one is added; off with reduced motion | 180 ms | ease-out |
| Sana's answer follows the learner's message | After every sent reply (not after Skip) | 450 ms pause; none with reduced motion | — |
| Thread jumps to the newest message | When a message is added or the composer grows | Instant | — |
| Text box grows with its lines (up to 120 at desktop) | Typing | Instant | — |
| Time-out sheet fades in from 0% | When it appears; off with reduced motion | 200 ms | ease |
| End screen fades in from 0% | On arrival; off with reduced motion | 250 ms | ease |
| Narrator/Pop: opacity 0% to 100% and scale 86% to 100% (from 30% across, 30% down); back again when she stops | When the narrator starts and stops speaking; with reduced motion it just appears and disappears, no scale | 220 ms | ease |
| Narrator: mouth shapes follow her line; she also breathes, blinks and gestures | While the end line plays | 4.7 s | set by the mouth timing data |
| Buttons: fill and text colour change; hover darkening | Hover, press, state change | 150 ms; darkening 100 ms | ease |

Everything else changes at once, with no transition: the checks, the send button, the advice line, the help line, the example box, the word chip, the status pill, the composer turning into "Compare", and the switch to the compare screen.

### How the screens connect

| From | What the learner does (or what ends) | To |
|---|---|---|
| Learning path | Opens Stage 7 | Launch cover, then Chat: reply 1 |
| Any screen | "Back" in the top bar | Segment 7 learning path |
| Any screen | Reload the page | The same screen, with the same messages and the draft put back; the time already used is kept |
| Chat: reply N | Type | Same screen; checks, advice line and send button update |
| Chat: reply N | Send or Enter, with the joining word | Learner's bubble; after 450 ms Sana's answer and Chat: reply N + 1 |
| Chat: reply N | Send or Enter without the joining word, first time | Same screen, Not sent line |
| Chat: reply N (Not sent) | Any edit | Same screen, Hint line |
| Chat: reply N | Send or Enter without the joining word, second time | Same screen, Example box |
| Example box | "Use example and continue" | Same turn, the example in the text box, ready to send |
| Example box | "Skip" | "You skipped this one.", then Chat: reply N + 1 |
| Chat: reply 4 | Send with the joining word, or "Skip" | All four sent (after "So happy for you!" when sent) |
| All four sent | "Compare" | Compare |
| Chat (any reply) | 10 minutes of active time used up | Time ran out |
| Time ran out | "Resume" | The same chat turn, draft kept, a fresh 10 minutes |
| Time ran out | "Compare completed replies" | Compare, with unsent turns as "Not answered" |
| Compare | "Continue" | End: Room 12 (the narrator's line plays) |
| End | Sound button | Same screen; the line plays again, or stops |
| End | "Continue" (the last button of the segment) | Stage 7 is marked done, the saved replies are removed from the device, and the learner goes to the Segment 7 learning path. Stage 7 shows as done there; with all seven stages done, the path's last stop, "Segment complete", reads "You have finished every stage in this segment." (a host page may send the learner to its own next activity instead) |

### Pictures and sounds used

| What it shows | File path in the repository | Size in pixels | Where it is used |
|---|---|---|---|
| Sana: head and shoulders of a young woman with dark hair in a long braid over one shoulder, small earrings, a mustard-yellow top, on a pale cream ground (the same file as Stage 6's) | `segment-7/stage-7/assets/images/sana.webp` | 256 × 256 | Chat header avatar; small avatar beside each of her messages; avatar on each pair of the compare screen in portrait |
| Room 12: Ananya and Meera at the open door of Room 12, a queue of students and a woman at a desk with forms (the same picture Stage 1 ends on, `segment-7/assets/scenes/room-12.webp`) | `segment-7/stage-7/assets/images/room-12-end.webp` | 1672 × 941 | End screen |
| The narrator character, in layers: body, three eye pictures, nine mouth shapes | `segment-3/assets/narrator/body.png`, `eyes_open.png`, `eyes_half.png`, `eyes_closed.png`, `mouth_X.png`, `mouth_A.png` to `mouth_H.png` | 1254 × 1254 each | `Narrator/Pop` on the end screen |
| The narrator's room, a soft lilac interior | `segment-3/src/assets/art/bg-narrator.webp` | 1672 × 941 | Background inside the narrator's round picture |
| Narrator: "Ananya and Meera found Room 12. Next, they have to fill in a form." | `segment-7/stage-7/assets/audio/room-12-narration.mp3` | 4.7 s | Plays on arrival at the end screen; the sound button |
| Fonts | `segment-7/assets/fonts/outfit-latin-wght-normal.woff2`, `segment-7/assets/fonts/Switzer-Variable.woff2` | — | All text |

Sana's messages are text only; the narration is the only sound in this stage. The learner's replies are kept on the device only (until "Continue" on the end screen) and are never sent anywhere.

## 15. Every screen, and how the pages connect

### 15.1 Between pages

| From | What the learner does | To |
|---|---|---|
| Home (the orbit of segments, outside Segment 7) | Chooses Segment 7 and presses Start | The launch cover, then the learning path |
| Learning path | Presses "Segments" or the place pill in the top bar | Home |
| Learning path | Chooses the next stage or a finished stage and presses its button | The launch cover, then that stage |
| Learning path | Chooses a locked stage | Its card says "Locked" and has no Start button |
| Learning path | Presses "Word library" | Stage 4, opened on the word library alone, with a "Back to the path" button |
| Any stage | Presses "Back" in the top bar | The learning path |
| Any stage | Finishes it and presses the last button | The learning path, with the finished stage shown as just done (confetti, then the next stop is chosen) |

The exact buttons and words at the end of each stage are in that stage's "How the screens connect" table.

### 15.2 Screen list

Every screen, in the order it is met, with its jump id. States of a screen (locked, recording, right, not quite and so on) are in the stage's own section.

| Page | Screens (jump id) |
|---|---|
| Learning path | Learning path |
| Stage 1 · Meet Meera | Title (`intro`) · Guided: story starts (`g-start`) · Guided: stop 1, ask the way (`g-stop1`) · Guided: stop 2, too fast (`g-stop2`) · Guided: stop 3, say it back (`g-stop3`) · Now you are Ananya (`g-end`) · Independent: story starts (`i-start`) · Independent: stop 1 (`i-stop1`) · stop 2 (`i-stop2`) · stop 3 (`i-stop3`) · stop 4, your name (`i-stop4`) · Listen to your run (`review`) · Question 1 (`check1`) · Question 2 (`check2`) · Well done (`done`) |
| Stage 2 · Ask Before You Guess | Title and recap (`intro`) · Three ways to ask (`teach`) · for each of Chemist (`chemist`), City bus (`bus`), Bank (`bank`), Railway (`railway`): fast (`<place>:fast`), ask (`<place>:ask`), slow (`<place>:slow`), question (`<place>:check`) · Great! (`done`) |
| Stage 3 · Speak in the Gap | Title (`intro`) · Take turns (`teach`) · for each of Clinic (`clinic`), Shop (`shop`), Neighbour (`neighbour`): start call (`<call>:setup`), gap 1 (`<call>:gap1`), gap 2 (`<call>:gap2`), review (`<call>:review`), self-check (`<call>:check`) · Well done (`done`) |
| Stage 4 · Words Around the Word | Teaching card (`teach`) · for each of Corridor (`corridor`), Queue (`queue`), Landmark (`landmark`), Mild (`mild`), Urgent (`urgent`): sentence (`<word>:ask`), first wrong (`<word>:hint`), correct (`<word>:done`), meaning given (`<word>:shown`) · Word library (`library`) · Well done (`done`) |
| Stage 5 · Say It Another Way | Checklist (`teach`) · for each of Delivery (`A`) and Shop (`B`): situation (`<id>:intro`), three replies (`<id>:choose`), reply a, annoyed (`<id>:a`), reply c, confused (`<id>:c`), reply b, success (`<id>:b`) · Auto: situation (`C:intro`) · Auto: speak (`C:speak`) · Auto: type (`C:type`) · Auto: self-check (`C:check`) · Auto: model (`C:model`) · End (`done`) |
| Stage 6 · Join Your Ideas | Three words (`teach`) · Sana's voice message (`listen`) · Find the four words (`highlight`) · Four words found (`found`) · Classify: first word (`classify`) · Classify: third word (`classify:3`) · Speaking cards 1 to 4 (`card:1` … `card:4`) · each card's model and self-check (`card:1:model` … `card:4:model`) · End (`done`) |
| Stage 7 · Write It Joined | Reply 1, but (`turn:1`) · Reply 2, and (`turn:2`) · Reply 3, because (`turn:3`) · Reply 4, and / but (`turn:4`) · All four sent (`sent`) · Compare (`compare`) · Room 12 end card (`end`) |

## 16. Checklist for new work in this style

The page

- [ ] Black page, a 72-high black top bar, one light panel with 28 corners, one 16:9 stage frame with 22 corners inside it.
- [ ] The top bar shows "Back" at the left, the stage name in the middle pill and a short status at the right.
- [ ] The page never scrolls on a laptop. Portrait puts the picture on top and the controls underneath.
- [ ] Sizes inside the frame are shares of its width with pixel minimums; nothing tappable is under 44.

Type and colour

- [ ] Switzer for titles and questions, Outfit for everything else, at the sizes and weights of the text styles in section 4.
- [ ] Only the colours of section 4, plus the stage's own small set, named and listed at the top of its section.
- [ ] Black for action, green for done or right, amber for "not quite". No red for wrong.

Parts

- [ ] Buttons are pills on a solid lip. Hover and pressed only darken them.
- [ ] Cards, sheets, options, feedback, the microphone and the narrator's places are the shared parts of section 5, not new versions.
- [ ] Every control has the focus ring and works from the keyboard.
- [ ] The narrator stands in one of her three places and only moves her mouth for her own clips.

Behaviour

- [ ] Opening a stage plays the launch cover; finishing it returns to the learning path.
- [ ] One sound at a time; a missing sound or refused microphone never blocks the learner.
- [ ] Reduced motion is respected: no entrances, no cover, no pulsing.
- [ ] All words live in the stage's content file, and the screens are built from it.

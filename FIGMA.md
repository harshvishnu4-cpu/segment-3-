# Communication Skills: Figma build file

> **Changed on 16 December 2026: Segment 5's look.** Segment 3 now looks like Segment 5 (segment-5-reading.vercel.app), as asked: the lesson kit's `look: 'seg5'` (`shared/lesson/README.md`, section 8). The question bar is back under the header; the question and practice screens are a picture card on the left and an answer card on the right; feedback is a sheet across the bottom with Swiftee; the sound button and the previous / next part buttons are in the bottom corners; the opening has the narrator big on the left beside the scene, her words one sentence at a time; what the narrator says over a scene is in a caption with each word marked as she says it; the learning path has no card on the right, a divider, and Swiftee on the chosen stage. Where Segment 5 and the review of the same day differed, the user chose Segment 5: this replaces the review's "options at the bottom" and "only the narrator on screen". The review's other fixes stay.

> **16 December 2026: the `segment-7` folder was removed from the repository.** The Segment 7 sections below describe its Figma screens; its code is in the git history (for example commit `22eedf50`).

> **Changed on 16 December 2026: review fixes.** The site changed after the review of 16 December 2026 (see `segment-3/README.md`): narrator-only openings with words in step with her voice, the question card docked under the whole scene in Stages 1 and 2, Stage 2's split screen and "Well done!" end, and new learning-path wording. The Figma screens have not been captured again since, so they show the earlier screens.

> **Changed on 14 December 2026: the formats layout.** Segment 3 now uses the lesson kit's formats layout (`shared/lesson/README.md`, section 7), built to the "Segment 6 · Layout Formats" spec: 1280 × 720 screens, the stage icon in the header, 38 px round buttons, a larger half-ring timer, no instruction strip (the words are the first line of the question card, or of Stage 3's navy board line), feedback as a toast at the top of the screen, navy pill buttons on a dark lip, and grid G1 (question card left, scene card right) on the question and practice screens of Stages 1 and 2. Stage 3 uses grid G3: board line, task line and the game across the whole width with the walking buttons floating in its bottom-right corner. The opening scene puts the picture across the top with the narrator standing on it. Where this file says instruction panel, feedback bar, the scene card on the left or the moves card on the right, read the formats layout instead.

> **Changed on 9 December 2026: new layout and look.** Every stage in both segments, both learning paths and the home page now use the shared lesson layout in [`shared/lesson/README.md`](shared/lesson/README.md): navy frame, a header with progress dots, Hint, Pause, Listen and a stage timer, an instruction panel, white cards (visual on the left, answers on the right), a feedback bar, navy buttons with soft shadows, Outfit only, and no Next buttons inside a stage. The learning path is now a list of stages with an overview card. Where this file describes the black frame, the 72 px top bar, buttons on a solid lip, Switzer headings or the winding learning path, the new guide wins. Content, pictures, sound and the story of each stage are unchanged.

> **Changed on 10 December 2026: the opening scene.** Every Segment 3 stage now begins with the shared opening scene ([`shared/lesson/README.md`](shared/lesson/README.md), "The opening scene"): the narrator big on the left, standing on the bottom edge; the stage's picture in a white frame on the right with her words under it; Start only when sound needs a tap; then the picture zooms into the stage. Stage 1's "Tap to listen" gate and the Start button after her intro are gone, and so are Stage 2's narrator bubble ("10:00 — …") and its "Part A" cover. Stage 3 (Find Room 12) is now the walking game in the shared layout ([`segment-3/STAGE3-GAME.md`](segment-3/STAGE3-GAME.md)). Where this file shows those screens, the guide wins.

This file holds everything needed to rebuild the whole interface of Communication Skills in Figma: the home page, the two learning paths, the three stages of Segment 3 and the seven stages of Segment 7. Every position, size, colour, text and state in it was measured on the running pages or copied from the code on 3 December 2026.

One thing is deliberately different from the running pages: the type. In this file every text is 12, 13 or 14 px in regular weight, and nothing is bold. The real pages use larger and heavier type. The rule is at the start of "Text styles" in section 4.

It is written for a designer who knows Figma and has never seen this project, and for an AI agent that has Figma tools. Nothing in it needs the code to be opened.

## Contents

1. How to use this file
2. The Figma file
3. Build order
4. Foundations
5. Shared components
6. Motion shared by all stages
7. Home · Choose your segment
8. Learning path (Segment 3 and Segment 7)
9. Segment 3 · Stage 1 · Ask Again
10. Segment 3 · Stage 2 · The Senior's Directions
11. Segment 3 · Stage 3 · Find Room 12
12. Segment 7 · Stage 1 · Meet Meera
13. Segment 7 · Stage 2 · Ask Before You Guess
14. Segment 7 · Stage 3 · Speak in the Gap
15. Segment 7 · Stage 4 · Words Around the Word
16. Segment 7 · Stage 5 · Say It Another Way
17. Segment 7 · Stage 6 · Join Your Ideas
18. Segment 7 · Stage 7 · Write It Joined
19. Every screen, and how the pages connect
20. Checklist

## 1. How to use this file

1. Read sections 2 and 3 once. They say how the Figma file is laid out, what things are called and what to build first.
2. Build section 4 (foundations) as Figma variables, text styles and effect styles.
3. Build section 5 (shared components). Every screen is made of these.
4. Build the pages in order, sections 7 to 18. Each stage section lists the colours and components that stage adds, then every screen as a layer tree, then all its words, its motion, how its screens connect and the pictures it uses.
5. Wire the prototype from each stage's "How the screens connect" table and from section 19.
6. Go through the checklist in section 20.

The file is long, about 8,000 lines. Work through it one section at a time. If you hand it to an AI agent, give it sections 1 to 6 first, then one page section at a time (7 to 18), so it builds each page from the shared parts.

How to read a layer tree:

- One line is one layer. Indented lines are its children, in order from back to front.
- `x, y` is the layer's top left corner inside the frame, and `w × h` its size, in pixels, at the desktop size (1440 × 900) unless the line says otherwise.
- "Auto layout" gives the direction, the gap between children, the padding and the alignment. "Absolute" means the layer is placed by its x and y and ignores auto layout.
- A shadow written as "drop shadow x 0, y 3, blur 0, spread 0, #000000" goes into Figma's effect panel with those numbers. Most buttons and cards in this design stand on a solid edge under them, called the lip. The lip is a drop shadow with blur 0, never a second layer.
- Words in "double quotes" are the exact text to type, with the same capitals and punctuation.
- A type size is written "size / line height", for example "Switzer 14 / 20, weight 400". Only three sizes exist: 14 / 20, 13 / 18 and 12 / 16. Text layers hug their words, so ignore the measured width and height of a text layer and keep its alignment and anchor.
- "instance of `Button/Primary`" means: place that component from section 5 and set its text. Its insides are described once, in section 5.
- A line starting "Note:" describes something in the real pages that looks inconsistent. It is recorded as it is, so the Figma file matches the product; decide with the team whether to carry it over or fix it.
- A line starting "Not measured:" marks a value that could not be read from the page. Check it on the real screen before building it.

To see any screen for real, open the site on a computer, press the yellow "DEV" tab at the bottom left and choose the screen. Each screen in this file carries its jump id (for example `corridor:hint`), which is the name it has in that list. The DEV tab is a build tool and is not part of the design.

```bash
cd "Module 1 segament 3 "
python3 -m http.server 5173
# then open http://localhost:5173
```

## 2. The Figma file

### 2.1 Pages

Make one Figma file with these pages, in this order.

| Page | What goes on it |
|---|---|
| `Cover` | File name, date, a link to this document |
| `Foundations` | Colour variables shown as swatches, text styles, effect styles, corner radii, spacing, the three frame sizes (section 4) |
| `Components · Shared` | The shell, buttons, cards, sheets, the narrator and every other part used by more than one stage (section 5) |
| `Components · Stages` | The parts each stage adds, grouped by stage prefix (`Home/`, `Path/`, `S3-1/` … `S7-7/`) |
| `Home` | The orbit of ten segments (section 7) |
| `Learning path` | Segment 3's and Segment 7's path, every state (section 8) |
| `S3 · 1 Ask Again` | Section 9 |
| `S3 · 2 The Senior's Directions` | Section 10 |
| `S3 · 3 Find Room 12` | Section 11 |
| `S7 · 1 Meet Meera` | Section 12 |
| `S7 · 2 Ask Before You Guess` | Section 13 |
| `S7 · 3 Speak in the Gap` | Section 14 |
| `S7 · 4 Words Around the Word` | Section 15 |
| `S7 · 5 Say It Another Way` | Section 16 |
| `S7 · 6 Join Your Ideas` | Section 17 |
| `S7 · 7 Write It Joined` | Section 18 |
| `Pictures` | Every picture exported from the repository, named by its file path, for reuse as fills |

### 2.2 Frames

Every screen is drawn at three sizes.

| Name | Frame size | What it stands for |
|---|---|---|
| Desktop | 1440 × 900 | A laptop. The main design; every layer tree in this file is at this size |
| Phone portrait | 390 × 844 | A phone held upright. The picture goes on top and the controls underneath |
| Phone landscape | 844 × 390 | A phone on its side. The desktop layout, smaller and tighter |

On each stage page, lay the screens out in rows: one row per screen in the order they are met, with the three sizes side by side (Desktop, Phone portrait, Phone landscape), 200 apart. Put different states of one screen (locked, answered, error) in the same row after the three sizes, or in a second row directly under it.

The page never scrolls on a laptop. On a phone some cards scroll inside themselves; where they do, the stage section says so.

### 2.3 Names

| Thing | Pattern | Example |
|---|---|---|
| Screen frame | `<prefix> · <two-digit order> <screen name> · <size>` | `S7-4 · 03 Corridor, first wrong · Desktop` |
| State of a screen | add the state after the screen name in brackets | `S7-1 · 04 Stop 1 (recording) · Desktop` |
| Shared component | the names in section 5 | `Button/Primary`, `Shell/Top bar` |
| Stage component | the stage prefix, then the part | `S7-4/Option`, `Path/Stage button` |
| Variant properties | `Size`, `State`, `Tone`, `Segment`, with the values given in the component's table | `State=Pressed`, `Tone=Go` |
| Colour variable | group, then name | `Surface/Panel`, `Feedback/Good` |
| Text style | role, then name | `Title/Card`, `Body/Lead` |
| Picture | its file path in the repository | `segment-7/stage-4/assets/images/teach-queue.webp` |

Prefixes: `Home`, `Path`, `S3-1`, `S3-2`, `S3-3`, `S7-1`, `S7-2`, `S7-3`, `S7-4`, `S7-5`, `S7-6`, `S7-7`.

### 2.4 Rules that hold everywhere

- Use auto layout for every card, button, row and list, with the gaps and padding given. Use absolute position only where a layer tree says "absolute" (layers that float over a picture, the narrator, bubbles).
- Bind every fill, stroke and text colour to a colour variable from section 4 or from the stage's own table. Do not type a hex value into a layer.
- Use the text styles. All text is 12, 13 or 14 px in regular weight (400); Medium (500) is only for a word that has to stand out inside its own text. Nothing is bold. The rule in section 4 wins over any other line in this file.
- Use the real pictures from the repository, at the path given. Never redraw a scene or a character, and never use a stock picture in its place.
- Type the real words. No placeholder text anywhere.
- Black is the colour of action: the main button on a screen is black on a black lip. Green means done or right. Amber means "not quite". Nothing is ever marked wrong in red, except the recording light on the microphone.
- Depth comes from the solid lip under a button or card, not from blur.

## 3. Build order

1. **Fonts.** Outfit, Switzer and Roboto Mono (section 4). Outfit and Roboto Mono are in Figma already. Switzer comes from Fontshare and has to be installed on the computer first. Roboto Mono is used only for numbers: the segment numbers on the home page and the number cards in Segment 7 Stage 2.
2. **Variables and styles.** Colour variables, text styles, effect styles, radii (section 4).
3. **Pictures.** Export the pictures listed at the end of each stage section and place them on the `Pictures` page. Scenes and characters are WebP files; convert them to PNG if your Figma does not take WebP.
4. **Shared components.** The shell first (top bar, panel, stage frame), then buttons, cards and sheets, then the narrator, then the rest (section 5).
5. **Home and the learning path** (sections 7 and 8). The path's stage button is the most detailed component in the file; build all its variants before the screens.
6. **One stage at a time** (sections 9 to 18): its colours, its components, then its screens at desktop size, then the two phone sizes.
7. **Prototype.** Connect the screens (each stage's table, and section 19).
8. **Check** (section 20).

## 4. Foundations

Everything in this part is shared by more than one page. Segment 3 and Segment 7 use the same shell (black page, top bar, light panel, stage frame). Inside the stage frame the two segments draw some parts differently; where they do, the component below carries both as variants named "Segment 3" and "Segment 7".

All measurements were taken on the running pages at 1440 × 900 unless a line says otherwise. Positions are in the viewport, so at 1440 × 900 they are positions in the Figma frame.

### Colour variables

Make one variable collection, "Colour". Opacity is given as a percentage when a colour is not solid.

**Surface**

| Figma name | Value | What it is for |
|---|---|---|
| `Surface/Shell` | #000000 | The page behind everything, the top bar, the launch cover |
| `Surface/Panel` | #F3F4F6 | The light rounded panel under the top bar. Also the stage frame fill in Segment 7 at phone portrait, and the fade layer between Segment 3 screens |
| `Surface/Card` | #FFFFFF | Cards, bubbles, option fills, hint card, instruction bar, menus |
| `Surface/Line` | #E7E9EE | The 1 px ring round the screens menu and the transcript panel |
| `Surface/Soft` | #EEF0F4 | Hover fill of a screens-menu row, the letter disc of an option, hover fill of the top bar button |
| `Surface/Soft 2` | #F7F8FA | Stage frame fill in Segment 3 (shows only while a picture loads) |
| `Surface/Frame dark` | #1A1F27 | Stage frame fill in Segment 7 at desktop and phone landscape (shows only behind pictures). Stages 4 to 7 replace it with their own cream #F8F1E1 |
| `Surface/Overlay dim` | #16181D at 42% | The dim layer behind a card (Sheet, variant Dim) |
| `Surface/Overlay clear` | #16181D at 14% | The lighter dim layer (Sheet, variant Clear) |
| `Surface/Overlay pause` | #16181D at 70% | The pause layer |
| `Surface/Subtitle` | #16181D at 90% | Subtitle bar |
| `Surface/Status dark` | #0E1620 at 86% | Microphone status pill over a picture (Segment 7, desktop and landscape) |
| `Surface/Top bar pill` | #FFFFFF at 8% | Place pill, status pill, hover fill of the back button |
| `Surface/Top bar pill hover` | #FFFFFF at 14% | Place pill when it is a link and the pointer is on it |
| `Surface/Top bar outline` | #FFFFFF at 24% | The 1.5 px inside stroke of the back button and the top bar icon button |

**Text**

| Figma name | Value | What it is for |
|---|---|---|
| `Text/Primary` | #16181D | Titles, option text, button text on light buttons |
| `Text/Body` | #3D4250 | Lead text and other running text on cards, the text button |
| `Text/Muted` | #6A7080 | Notes, counts ("1 of 2"), icons of unselected option tiles, options that can no longer be chosen |
| `Text/On dark` | #FFFFFF | Text and icons on black, green, amber and red fills |
| `Text/Top bar status` | #C9CCD3 | Status pill text (a number inside it is #FFFFFF) |
| `Text/Cover kicker` | #A3A7B1 | The small line above the title on the launch cover |
| `Text/Disabled` | #9AA0AB | Text and icons of a locked button |
| `Text/Icon dark` | #1D2433 | The icon on a round icon button |
| `Text/Ink` | Segment 3: #1E3A8A · Segment 7: #16181D · learning paths: #1D1F25 | A second text colour. Note: the same name has three values. No shared part uses it; the learning path uses its #1D1F25. Keep it as three modes or leave it out of the shared library |
| `Text/Accent` | #3557C5 | The focus ring, the bars of the instruction bar, the round speaker button while a message plays (lip #2C48A8), "busy" notes in Segment 7 |

**Pastel**

| Figma name | Value | What it is for |
|---|---|---|
| `Pastel/Butter` | #FDE8B0 | Confetti. Defined in both segments; no other shared part uses it |
| `Pastel/Sky` | #D3EEFA | Confetti. Segment 3 only |
| `Pastel/Lilac` | #F3D3F6 | The disc behind the question-mark icon in a question head |
| `Pastel/Mint` | #C6F1D5 | Done dots on the launch cover, the speaker's name in a subtitle, confetti |
| `Pastel/Pink` | #FBD0E3 | Confetti only |
| `Pastel/Tip` | #8A4FB0 | The question-mark icon on the lilac disc, the "YOU CAN SAY" label |
| `Pastel/Narrator room 1`, `2`, `3` | #F6EEFA, #E9E1F6, #DDD5F0 | The gradient behind the narrator while her backdrop picture loads (168°, stops at 0%, 55%, 100%) |
| `Pastel/Learner bubble` | #ECE9FB | Fill of the learner's speech line in Segment 3 at phone portrait |

**Feedback**

| Figma name | Value | What it is for |
|---|---|---|
| `Feedback/Good` | #136C3E | Right answer: text, stroke, lip. Also the fill of the Go button |
| `Feedback/Good soft` | #DCF6E6 | Right answer fill, green feedback strip and green bottom sheet |
| `Feedback/Good pale` | #F2FBF5 | Fill of the "this was the answer" option (dashed stroke) |
| `Feedback/Good line` | #BFE5CC | Lip of the "answer" option, top line and badge lip of the green bottom sheet |
| `Feedback/Good deep` | #0B4126 | Lip of the Go button |
| `Feedback/Fix` | #A3610C | "Not quite": text, stroke, lip. Amber, never red. Note: Segment 7's stylesheet first sets this name to #8A4F08 and later replaces it with #A3610C, so #A3610C is what every page shows in both segments |
| `Feedback/Fix soft` | #FDF2DF | "Not quite" fill, amber feedback strip, amber bottom sheet, notice, time warning |
| `Feedback/Fix line` | #F1CF9A | Top line and badge lip of the amber bottom sheet, inside stroke of the notice, lip of the time warning |
| `Feedback/Fix deep` | #6E4108 | Lip of the amber Go button |
| `Feedback/Path` | #2FAE62 | A finished progress dot, the recording ring of the Segment 7 microphone, confetti |

**Stage** (Segment 7's first, older set of names; the restyle replaced most of them)

| Figma name | Value | What it is for |
|---|---|---|
| `Stage/Record` | #C62F2F | Segment 7 microphone button while recording (lip #7D1B1B) |
| `Stage/Record dot` | #FF5A5A | The blinking dot in the Segment 7 microphone status pill |
| `Stage/Record S3` | #E2262D | Segment 3 microphone button while recording (lip #A3151B), and its pulsing ring |
| `Stage/Amber` | #E08A1E | The second, "extra time" arc of the Segment 7 microphone ring |
| `Stage/Mic off` | #9AA0AB | Segment 7 microphone button when there is no microphone (lip #7C828D) |
| `Stage/Ring track` | #FFFFFF at 92% (desktop, landscape) · #D3D7DF (portrait) | The track of the Segment 7 microphone ring |
| `Stage/Navy` | #1D1F25 | Was #12324A; replaced. Now the same as the button black |
| `Stage/Teal`, `Teal bright`, `Cream`, `Cream line`, `Letterbox` | #0F7F79, #2BB3AA, #FFF6DF, #ECD9A4, #0E1116 | Still defined. Note: no shared part and no stage uses them after the restyle. Leave them out of the Figma library |
| `Stage/Cream` | #F8F1E1 | Stage frame fill in Segment 7 Stages 4 to 7 (each of those stages defines it itself with this same value) |
| `Stage/Cream lip` | #DCCFB2 | The lip under cards in Segment 7 Stages 4 to 7 |

**Button**

| Figma name | Value | What it is for |
|---|---|---|
| `Button/Black` | #1D1F25 | Primary button, prompt pill, microphone button, current progress dot, current screens-menu row |
| `Button/Black hover` | #2A2D35 | Primary button with the pointer on it (Segment 3) |
| `Button/Black lip` | #000000 | Lip under every black part |
| `Button/Ghost` | #E9EBEF | Ghost button (lip #C9CDD5, text #16181D) |
| `Button/Ghost lip` | #C9CDD5 | |
| `Button/Disabled` | #E3E6EB | Any locked button (lip #CFD3DA, text #9AA0AB) |
| `Button/Disabled lip` | #CFD3DA | |
| `Button/Round` | #FFFFFF at 94% | Round icon button (lip #D5D9E0) |
| `Button/Round lip` | #D5D9E0 | |
| `Button/Top bar` | #FFFFFF | Top bar button (lip #A9AEB8, text #16181D) |
| `Button/Top bar lip` | #A9AEB8 | |
| `Option/Line` | #E1E4EA | Stroke and lip of an option at rest, the dashed rule between two hint lines |
| `Option/Line hover` | #C4C9D4 | Stroke and lip of a Segment 3 option tile with the pointer on it |
| `Dot/Idle` | #D3D7DF | A progress dot not reached yet |
| `Dot/Cover idle` | #3A3D45 | A launch-cover dot not reached yet |
| `Shadow/Base` | #101828 | Colour of every soft shadow, at 5% to 45% |

### Text styles

Two families. **Outfit** (variable, weights 100 to 900) is the body face. **Switzer** (variable, weights 100 to 900) is the title face. Files: Outfit at `segment-7/assets/fonts/outfit-latin-wght-normal.woff2` (also in `segment-3/src/assets/fonts/outfit/`, with a Latin Extended file beside it); Switzer at `segment-7/assets/fonts/Switzer-Variable.woff2` (also `segment-3/src/assets/fonts/switzer/`). The shared Segment 3 stylesheet also loads **Roboto Mono** (the project ships only its Bold file; in Figma use Roboto Mono Regular) (`segment-3/src/assets/fonts/roboto-mono/roboto-mono-latin-700-normal.woff2`) for stage and segment numbers on the learning paths and the home page; no part in this section uses it.

**The type rule for this file.** Every text is 12, 13 or 14 px, in regular weight (400). Nothing is bold. This rule comes before every other line in the file: if a line anywhere still gives a larger size or a heavier weight, use the step below instead.

| Step | Size / line height | Weight | Used for |
|---|---|---|---|
| 14 | 14 / 20 | Regular, 400 | Titles, questions, the main sentence on a card, big button labels, option text |
| 13 | 13 / 18 | Regular, 400 | Supporting text: notes, feedback, smaller buttons, names, descriptions |
| 12 | 12 / 16 | Regular, 400 | Small labels: the top bar, status pills, tags, captions, counts |

- Sizes are in pixels and are the same at all three frame sizes. Where a phone note gives a different step from the desktop layer tree for the same text, use the desktop one.
- The families stay: Switzer for titles and questions, Outfit for everything else, Roboto Mono for the numbers on the home page and in Segment 7 Stage 2. All in their Regular cut.
- One other weight exists: Medium (500). It is only for a word that has to stand out inside its own text: the word being taught in Stage 4, the joining words in Stages 6 and 7, a speaker's name before a caption, the letter on an option, words quoted inside a sentence. It is written "weight 500" where it applies.
- Letter spacing is 0 everywhere. Labels written in upper case stay in upper case.
- Line height is fixed by the step (20, 18 or 16), never "auto".
- The steps keep the order of importance of the real pages, which use larger and heavier type (titles up to 80 px, weights up to 800). Text that is 26 px or more on the real desktop page is step 14 here, 17 to 25 px is step 13, and anything smaller is step 12.
- Text layers hug their words. The positions and sizes of frames, cards, pictures, buttons and pills in the layer trees were measured with the real, larger type and stay as given. For a text layer, keep its alignment and its anchor (its left edge, or its centre when it is centred) and ignore the measured width and height. Text takes fewer lines than on the real pages, so cards have more empty space.

**Shell (the same at every screen size)**

| Style | Family | Size / line | Weight | Spacing | Colour | Used for |
|---|---|---|---|---|---|---|
| `Shell/Top bar label` | Outfit | 12 / 16 | 400 | 0 | #FFFFFF | "Back", the page name in the place pill |
| `Shell/Top bar status` | Outfit | 12 / 16 | 400 | 0 | #C9CCD3 | Status pill. A number in it: weight 500, #FFFFFF |
| `Shell/Top bar button` | Outfit | 12 / 16 | 400 | 0 | #16181D | Top bar button |
| `Shell/Menu item` | Outfit | 12 / 16 | 400 | 0 | #16181D | Rows of the screens menu |
| `Cover/Kicker` | Outfit | 12 / 16 | 400 | 0 | #A3A7B1 | Small line on the launch cover |
| `Cover/Title` | Switzer | 14 / 20 | 400 | 0 | #FFFFFF | Big line on the launch cover, centred |

**Segment 7 cards and controls**

| Style | Family | Size / line | Weight | Spacing | Colour | Used for |
|---|---|---|---|---|---|---|
| `Title/Display` | Switzer | 14 / 20 | 400 | 0 | #16181D | The stage name on an opening card, centred |
| `Title/Card` | Switzer | 14 / 20 | 400 | 0 | #16181D | Card titles, centred |
| `Title/Question` | Switzer | 14 / 20 | 400 | 0 | #16181D | A question on a check card, left aligned |
| `Title/Prompt` | Switzer | 14 / 20 | 400 | 0 | #FFFFFF | Prompt pill, centred |
| `Body/Lead` | Outfit | 14 / 20 | 400 | 0 | #3D4250 | The sentence under a card title, centred |
| `Body/Note` | Outfit | 13 / 18 | 400 | 0 | #6A7080 | Small note with an icon. "Busy" note: weight 400, #3557C5 |
| `Button/Label` | Outfit | 14 / 20 | 400 | 0 | by variant | Primary and Ghost buttons |
| `Button/Label big` | Outfit | 14 / 20 | 400 | 0 | by variant | The big size |
| `Button/Text link` | Outfit | 14 / 20 | 400 | 0 | #3D4250 | Text button, underlined |
| `Option/Text` | Outfit | 14 / 20 | 400 | 0 | by state | Option rows. The letter in the disc: same size, weight 500 |
| `Option/Tag` | Outfit | 13 / 18 | 400 | 0 | by state | "Not quite", "Correct", "Answer" at the right of a row |
| `Feedback/Text` | Outfit | 13 / 18 | 400 | 0 | #136C3E or #A3610C | Feedback strip |
| `Label/Question head` | Outfit | 13 / 18 | 400 | 0 | #16181D | "Check" beside the lilac disc. The count at the right: weight 400, #6A7080 |
| `Hint/Label` | Outfit | 13 / 18 (not shown at phone landscape) | 400 | 0 | #8A4FB0 | "YOU CAN SAY" |
| `Hint/Line` | Outfit | 14 / 20 | 400 | 0 | #16181D | Each suggested sentence, centred |
| `Mic/Status` | Outfit | 13 / 18 | 400 | 0 | #FFFFFF | Microphone status pill |
| `Subtitle/Text` | Outfit | 14 / 20 | 400 | 0 | #FFFFFF | Subtitle bar. The speaker's name: weight 500, #C6F1D5, followed by ":" |
| `Label/Time warning` | Outfit | 13 / 18 | 400 | 0 | #A3610C | Time warning pill |

**Segment 3 scene controls**

| Style | Family | Size / line | Weight | Spacing | Colour | Used for |
|---|---|---|---|---|---|---|
| `S3/Button label` | Outfit | 12 / 16 | 400 | 0 | by variant | Primary, Ghost, Go in Segment 3 |
| `S3/Button label small` | Outfit | 12 / 16 | 400 | 0 | #16181D | Small ghost button ("Hear my try") |
| `S3/Button label main` | Outfit | 13 / 18 | 400 | 0 | #FFFFFF | The main action at the bottom of a scene |
| `S3/Button label sheet` | Outfit | 13 / 18 | 400 | 0 | #FFFFFF | The button on the bottom sheet |
| `S3/Button label hero` | Outfit | 14 / 20 | 400 | 0 | #FFFFFF | Hero start button |
| `S3/Bubble speech` | Outfit | 13 / 18 | 400 | 0 | #16181D | Speech bubbles, centred (left aligned at portrait) |
| `S3/Title narrator` | Switzer | 14 / 20 | 400 | 0 | #16181D | The narrator's big bubble, centred |
| `S3/Title done` | Switzer | 14 / 20 | 400 | 0 | #16181D | "Well done!" on the done card |
| `S3/Title sheet` | Switzer | 13 / 18 | 400 | 0 | #136C3E or #A3610C | Title on the bottom sheet |
| `S3/Body sheet` | Outfit | 12 / 16 | 400 | 0 | #16181D | Sentence on the bottom sheet |
| `S3/Label question head` | Outfit | 12 / 16 | 400 | 0 | #16181D | "Your choice". The count: 13 · 12 · 12, weight 400, #6A7080 |
| `S3/Title question` | Switzer | 13 / 18 | 400 | 0 | #16181D | The question on the question card |
| `S3/Option label` | Outfit | 13 / 18 | 400 | 0 | by state | Option tiles |
| `S3/Instruction` | Outfit | 12 / 16 | 400 | 0 | #16181D | Instruction bar |
| `S3/Status hint` | Outfit | 12 / 16 | 400 | 0 | #3D4250 | The one-line hint above the microphone |
| `S3/Body done` | Outfit | 12 / 16 | 400 | 0 | #3D4250 | Sentence on the done card |
| `S3/Notice` | Outfit | 12 / 16 | 400 | 0 | #16181D | Notice text |
| `S3/Transcript` | Outfit | 12 / 16 | 400 | 0 | #3D4250 | Transcript panel. The speaker's name: weight 500, #16181D |

### Corner radii

| Name | Value | Where |
|---|---|---|
| `Radius/Panel` | 28 | Panel (18 on screens shorter than 560) |
| `Radius/Frame` | 22 | Stage frame (Segment 7: 14 on screens shorter than 560. Segment 3 at portrait: the frame has no corner, the picture has 16) |
| `Radius/Card` | 28 at desktop, never less than 18 | Segment 7 cards; Segment 3 question card, done card, narrator bubble (these three shrink with the frame: 20 at portrait, 12 at landscape) |
| `Radius/Bubble` | 22 | Segment 3 speech bubble, hint card, instruction bar (desktop) |
| `Radius/Popover` | 18 | Screens menu, transcript panel |
| `Radius/Option` | 16, never less than 12 | Options, feedback strip, notice |
| `Radius/Menu item` | 12 | Rows of the screens menu |
| `Radius/Pill` | 99 | Every button, pill and dot |
| `Radius/Round` | 50% | Round icon buttons, microphone, discs, the narrator's round places |

### Effect styles

A "lip" is a hard drop shadow straight down with no blur: it reads as the button's thick lower edge. Nothing in the interface moves when hovered or pressed; the lip stays.

| Name | Figma effect | Where |
|---|---|---|
| `Lip/3` | Drop shadow x 0, y 3, blur 0, spread 0, colour of the part's lip | Every Segment 7 button, option, prompt pill, microphone; round icon buttons; top bar button |
| `Lip/4` | Drop shadow x 0, y 4, blur 0, spread 0 | Segment 3 buttons, option tiles and the bottom-sheet badge at desktop (buttons and tiles: 3 at phone sizes) |
| `Lip/5` | Drop shadow x 0, y 5, blur 0, spread 0 | Segment 3 main action and microphone at desktop |
| `Lip/6` | Drop shadow x 0, y 6, blur 0, spread 0 | Segment 3 hero start button at desktop |
| `Shadow/Frame` | Drop shadow x 0, y 1, blur 2, spread 0, #101828 at 5% + drop shadow x 0, y 4, blur 10, spread −6, #101828 at 8% | Stage frame, instruction bar, status hint pill |
| `Shadow/Card` | Drop shadow x 0, y 1, blur 2, spread 0, #101828 at 6% + drop shadow x 0, y 18, blur 36, spread −18, #101828 at 45% | Segment 7 cards (Stages 1 to 3) |
| `Shadow/Card lip` | Drop shadow x 0, y 3, blur 0, spread 0, #DCCFB2 | Segment 7 cards in Stages 4 to 7, in place of `Shadow/Card` |
| `Shadow/Hint` | Drop shadow x 0, y 1, blur 2, spread 0, #101828 at 6% + drop shadow x 0, y 12, blur 24, spread −14, #101828 at 40% | Hint card |
| `Shadow/Question card` | Drop shadow x 0, y 1, blur 2, spread 0, #101828 at 6% + drop shadow x 0, y 17, blur 34, spread −17, #101828 at 35% | Segment 3 question card |
| `Shadow/Bubble S3` | Drop shadow x 0, y 1, blur 2, spread 0, #101828 at 6% + drop shadow x 0, y 8, blur 17, spread −10, #101828 at 30% | Segment 3 speech bubbles |
| `Shadow/Bubble S7` | Drop shadow x 0, y 6, blur 18, spread −10, #000000 at 50% | Segment 7 empty speech bubble |
| `Shadow/Bottom sheet` | Drop shadow x 0, y −1, blur 0, spread 0, #BFE5CC (amber sheet: #F1CF9A) + drop shadow x 0, y −18, blur 41, spread −21, #101828 at 40% | Segment 3 bottom sheet |
| `Shadow/Done card` | Drop shadow x 0, y 13, blur 31, spread −18, #101828 at 35% | Segment 3 done card |
| `Shadow/Popover` | Drop shadow x 0, y 6, blur 16, spread −10, #101828 at 25% + drop shadow x 0, y 0, blur 0, spread 1, #E7E9EE | Transcript panel. The screens menu adds a third: drop shadow x 0, y 18, blur 40, spread −20, #101828 at 40% |
| `Shadow/Narrator round` | Drop shadow x 0, y 6, blur 18, spread −6, #0E1620 at 55% | The narrator's round places |
| `Shadow/Narrator tall` | Drop shadow x 0, y 18, blur 50, spread −20, #000000 at 60% | The narrator's tall place in Stages 2 and 3. In Stages 4 to 6 it is `Shadow/Card lip` instead, to match the card |
| `Shadow/Narrator figure` | Drop shadow x 0, y 5, blur 8, spread 0, #1F1B6B at 16% | The narrator standing free in a Segment 3 scene (follows her outline, so apply it to the picture) |
| `Stroke/Top bar outline` | Inside stroke 1.5, #FFFFFF at 24% (the page draws it as an inner shadow x 0, y 0, blur 0, spread 1.5) | Back button, top bar icon button |
| `Stroke/Notice` | Inside stroke 2, #F1CF9A (drawn as an inner shadow, spread 2) | Notice |

### Spacing

Shell: top bar padding 28 left and right, 12 between its three columns, 10 between items in a side group. Panel: 10 from the left, right and bottom of the page, touching the top bar. Inside the panel: 10 padding.

Inside a Segment 7 stage frame every size is a share of the frame's width with a pixel minimum. One "unit" is 1% of the frame width: 14 at desktop. The steps in use, at desktop: 6, 8, 11, 13, 15, 20, 28, 34, 42 (0.4, 0.6, 0.8, 0.9, 1.1, 1.4, 2, 2.4 and 3 units). Card padding is 34 top and bottom, 42 left and right; gap between a card's blocks 15; gap between buttons side by side 20, stacked 8; a sheet's padding 28; parts pinned to a corner of the frame sit 20 from its edges.

Inside a Segment 3 stage frame sizes are also shares of the frame width, written from a 1400-wide frame: 8, 10, 12, 14, 18, 21, 28. Parts pinned to the bottom sit 24 above the frame's bottom edge (3% of its height); corner buttons sit 21 from the side and 19 from the top.

### Focus ring

Every control shows the same ring when reached with the keyboard: a 3 px solid stroke, #3557C5, drawn 2 px outside the control and following its corner radius. In Segment 7 the ring on top bar controls is #FFFFFF instead; in Segment 3 it stays #3557C5 on the top bar. Make it a boolean property "Focus" on every button, option and pill that can be tapped. The first control of a new card usually has it when the card opens (for example "Continue" on a teaching card), so many screenshots show it.

### Frame sizes and how the layout answers

Three frames: Desktop 1440 × 900, Phone portrait 390 × 844, Phone landscape 844 × 390. The page is a black column: the top bar, then the panel filling the rest. The stage frame sits inside the panel.

Three rules decide the layout. On a screen shorter than 560 the top bar and panel get tighter. On a screen narrower than 700 the back button loses its word and the status pill is hidden. On a screen taller than it is wide (portrait) the stage stops being one 16:9 picture: the picture goes to the top and the controls go underneath.

**Segment 7** (measured on Stage 4, `segment-7/stage-4/index.html`; Stage 1 and Stage 2 give the same shell)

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

**Segment 3** (measured on Stage 1, `segment-3/index.html`)

| | Desktop 1440 × 900 | Phone portrait 390 × 844 | Phone landscape 844 × 390 |
|---|---|---|---|
| Top bar | 0, 0 · 1440 × 72 · padding 28 | 0, 0 · 390 × 72 · padding 12 | 0, 0 · 844 × 48 · padding 14 |
| Back button | 28, 14 · 86 × 44 | 12, 14 · 44 × 44, icon only | 14, 4 · 86 × 40 |
| Place pill | centred, y 16 · height 40 | centred, y 16 · height 40 | centred, y 6 · height 36 |
| Status pill | right edge at 1412, y 21 · height 30 | hidden | right edge at 830, y 9 · height 30 |
| Panel | 10, 72 · 1420 × 818 · radius 28 | 10, 72 · 370 × 762 · radius 28 | 6, 48 · 832 × 336 · radius 18 |
| Padding inside the panel | 10 | 8 | 6 |
| Stage frame | 20, 87 · 1400 × 788 · radius 22 | 18, 80 · 354 × 746 · no fill, no radius, no shadow | 134, 54 · 576 × 324 · radius 22 |
| Stage frame fill | #F7F8FA | none | #F7F8FA |
| Picture area inside the frame | the whole frame | 18, 80 · 354 × 199 at the top · radius 16 · `Shadow/Frame` | the whole frame |

The two segments are the same at desktop. They differ at phone landscape (top bar 48 against 52, back button 40 against 36, place pill 36 against 32, frame 576 × 324 with radius 22 against 569 × 320 with radius 14) and at phone portrait (panel padding 8 against 10; Segment 7 keeps a rounded grey frame, Segment 3 drops the frame and rounds only the picture).

**How to scale.** Sizes inside the stage frame grow with the frame's width. A part measured at desktop (frame 1400 wide) is drawn at 569 ÷ 1400 = 0.41 of that size in Segment 7 landscape and 576 ÷ 1400 = 0.41 in Segment 3 landscape, unless it has reached its pixel minimum (text never below about 12 to 16, anything tappable never below 44). At phone portrait, Segment 7 parts below the picture are drawn at 8 ÷ 14 = 0.575 of desktop and parts inside the picture at 5 ÷ 14 = 0.33, again with the minimums; Segment 3 uses fixed phone sizes there. Each component below gives its measured values at all three sizes, so no formula is needed.

## 5. Shared components

A part marked "Segment 3" or "Segment 7" exists only there; a part with both is one component with a "Segment" property.

### Shell/Top bar

A black bar across the top of every page except the launch cover.

- **Top bar** (frame) · 0, 0 · 1440 × 72 · fill #000000 · three columns: left group, centre, right group; the centre is as wide as its content and the two sides share the rest equally, so the centre is always in the middle of the page. Padding 28 left and right, 12 between columns. Everything is centred vertically.
  - **Left group** (auto layout, horizontal, gap 10, left aligned): instance of `Shell/Back button`, and on Segment 3 Stage 1 only an instance of `Shell/Top bar icon button`.
  - **Centre**: instance of `Shell/Place pill`.
  - **Right group** (auto layout, horizontal, gap 10, right aligned): instance of `Shell/Status pill` when the page has one.

| Variant | What changes |
|---|---|
| Desktop | Height 72, padding 28 |
| Phone portrait (narrower than 700) | Height 72, padding 12; back button is icon only; status pill hidden |
| Phone landscape, Segment 7 (shorter than 560) | Height 52, padding 14 |
| Phone landscape, Segment 3 | Height 48, padding 14 |

Which pages show what: stages show Back, the stage name and usually a status (Segment 3 Stage 3 opens with none). The learning paths show a back button reading "Segments" with no icon, the place pill "Learning path" with no icon, and nothing at the right. The home page shows only the place pill "Segments" with the chat icon.

### Shell/Back button

An outlined pill at the left of the top bar. It goes one level up (stage → learning path → home).

- **Back button** (auto layout, horizontal, gap 6, centred vertically) · 86 × 44 · padding 10 left, 16 right · no fill · inside stroke 1.5, #FFFFFF at 24% · radius 99
  - **Icon** (icon `Icon/Back`) · 20 × 20 · #FFFFFF
  - **Label** (text) · `Shell/Top bar label` · "Back"

| Variant / state | What changes |
|---|---|
| Icon and label (stages) | 86 × 44, as above, "Back" |
| Label only (learning paths) | 96 × 44, padding 14 both sides, no icon, "Segments" |
| Icon only (stages on screens narrower than 700) | 44 × 44, no padding, icon centred |
| Hover | Fill #FFFFFF at 8%, 150 ms ease |
| Focus | Focus ring (white in Segment 7, #3557C5 in Segment 3) |
| Disabled | Whole button at 38% opacity. The stylesheet defines it; no page disables the button |
| Phone landscape | Height 36 in Segment 7, 40 in Segment 3; width unchanged |

### Shell/Top bar icon button

Segment 3 Stage 1 only: a round outlined button to the right of Back that opens the screens menu.

- **Icon button** (frame) · 124, 14 · 44 × 44 · no fill · inside stroke 1.5, #FFFFFF at 24% · radius 99
  - **Icon** (icon `Icon/Menu`) · 20 × 20 · #FFFFFF · centred

States: hover and open, fill #FFFFFF at 8%. Focus, ring #3557C5. Phone portrait: 66, 14 · 44 × 44. Phone landscape: 110, 4 · 40 × 40.

### Shell/Screens menu

Segment 3 Stage 1 only. Opens 10 below the icon button, left edges aligned. Listed here because it is part of that stage's top bar; no other page has it.

- **Menu** (auto layout, vertical, gap 2, padding 8) · 124, 68 · 210 × 219 · fill #FFFFFF · radius 18 · `Shadow/Popover` with the third shadow
  - **Row** × 5 (text in a frame) · 194 × 39 · padding 10 top and bottom, 14 left and right · radius 12 · `Shell/Menu item`, left aligned · "Introduction", "1. Bus", "2. Market", "3. Phone", "Wrap-up"

Row states: default, no fill, #16181D. Hover, fill #EEF0F4. Current screen, fill #1D1F25, text #FFFFFF. The menu drops in (see Motion). On a narrow screen it is never wider than the page minus 24.

### Shell/Place pill

A translucent pill in the middle of the top bar that says where the learner is.

- **Place pill** (auto layout, horizontal, gap 8, centred vertically) · height 40 · padding 16 left and right · fill #FFFFFF at 8% · radius 99 · width hugs the content (142 for "Meet Meera", 225 for "Words Around the Word", 129 for "Ask Again")
  - **Icon** (icon `Icon/Chat`) · 20 × 20 · #FFFFFF
  - **Name** (text) · `Shell/Top bar label` · the stage name, on one line

| Variant / state | What changes |
|---|---|
| Plain (Segment 7 stages, home) | Not tappable; no hover |
| Link (Segment 3 stages, learning paths) | Goes one level up. Hover: fill #FFFFFF at 14%, 150 ms ease |
| No icon (learning paths) | Text only, "Learning path" |
| Phone landscape | Height 32 in Segment 7, 36 in Segment 3 |

### Shell/Status pill

A small translucent pill at the right of the top bar with a word or two about progress.

- **Status pill** (auto layout, padding 6 top and bottom, 14 left and right) · height 30 · fill #FFFFFF at 8% · radius 99 · right aligned, its right edge 28 from the page edge
  - **Text** · `Shell/Top bar status` · for example "Story", "Watch and try", "Question 1 of 2", "Sentence 1 of 5", "Chemist · 1 of 4"

Variant "With number" (Segment 3 Stage 1): the count is weight 500, #FFFFFF, the rest stays #C9CCD3: "**0** of 3 done". Hidden on screens narrower than 700. Not interactive; no states.

### Shell/Top bar button

A white pill button for the right of the top bar.

Not measured: the shared Segment 3 stylesheet defines this button, but no page in the project places one, so there is no screen to measure it on. The values below are the stylesheet's.

- **Top bar button** · height 44 · at least 112 wide · padding 22 left and right · fill #FFFFFF · radius 99 · `Lip/3` in #A9AEB8 · text `Shell/Top bar button`, #16181D, centred

| State | What changes |
|---|---|
| Hover | Fill #EEF0F4 |
| Pressed | 90% brightness; the lip is removed while pressed (the only button where it is) |
| Disabled | Fill #FFFFFF at 6%, text #FFFFFF at 42%, no lip, inside stroke 1, #FFFFFF at 12% |
| Screens shorter than 560 | Height 36 |

### Shell/Panel

The light rounded area that holds the stage.

- **Panel** (frame, clips its content) · 10, 72 · 1420 × 818 · fill #F3F4F6 · radius 28 · padding 10 · its one child, the stage frame, is centred

Phone portrait: 10, 72 · 370 × 762, radius 28, padding 10 (Segment 3: 8). Phone landscape: Segment 7 6, 52 · 832 × 332; Segment 3 6, 48 · 832 × 336; radius 18, padding 6.

### Shell/Stage frame

The 16:9 rounded frame inside the panel. Everything a stage draws is inside it and is clipped by it.

- **Stage frame** (frame, clips its content) · 20, 87 · 1400 × 788 · radius 22 · `Shadow/Frame` · fill by variant

| Variant | Fill | Notes |
|---|---|---|
| Segment 7, Stages 1 to 3 | #1A1F27 | A full-frame picture covers it |
| Segment 7, Stages 4 to 7 | #F8F1E1 | The cream is the visible background |
| Segment 3 | #F7F8FA | A full-frame picture covers it |

| Size | Segment 7 | Segment 3 |
|---|---|---|
| Phone portrait | 20, 82 · 350 × 742 · radius 22 · fill #F3F4F6 · vertical auto layout: the picture 350 × 197 at the top (square corners, clipped by the frame's top corners), the controls in the 545 below | 18, 80 · 354 × 746 · no fill, radius or shadow, content not clipped. The picture is 354 × 199 at the top with radius 16 and `Shadow/Frame`; controls are placed in the open grey panel below |
| Phone landscape | 138, 58 · 569 × 320 · radius 14 | 134, 54 · 576 × 324 · radius 22 |

### Button/Primary

A black pill on a black lip. The main action of a card or a scene.

Segment 7 anatomy (the same at every stage):

- **Button** (auto layout, horizontal, gap 12, centred both ways) · height 59 · at least 126 wide · padding 37 left and right · fill #1D1F25 · radius 99 · `Lip/3` #000000
  - **Icon** (optional, before the label) · 125% of the label size in Stages 1 and 2 (33 × 33 beside a 27 label); 105% in Stages 3 to 6 (28 × 28) · colour as the label
  - **Label** · `Button/Label` · #FFFFFF · one line

Measured: "Continue" 186 × 59, "Done" 140 × 59, "Finish" 147 × 59.

| Property | Values |
|---|---|
| Segment | 7 · 3 |
| Size | Default · Big (Segment 7) · Main action, Sheet, Small, Gate (Segment 3) |
| State | Default · Hover · Pressed · Focus · Disabled |

Segment 7 sizes:

| Size | Desktop | Phone portrait | Phone landscape |
|---|---|---|---|
| Default | height 59, min width 126, padding 37, text 14 / 20, gap 12 | height 44, min width 88, padding 21, text 12 / 16, gap 7 ("Continue" 107 × 44) | height 44, min width 88, padding 21, text 12 / 16 ("Continue" 105 × 44) |
| Big | height 59, min width 224, padding 43, text 14 / 20, gap 14 ("Start", "Continue", "Listen" all 224 × 59) | height 44, min width 140, padding 25, text 13 / 18 (140 × 44) | height 44, min width 140, padding 24, text 13 / 18 (140 × 44) |

Segment 7 states:

| State | What changes |
|---|---|
| Hover | The whole button at 92% brightness (fill reads #1B1D22). 100 ms ease. Nothing moves |
| Pressed | The same 92% brightness |
| Focus | Focus ring |
| Disabled | Fill #E3E6EB, label #9AA0AB, lip #CFD3DA. Full opacity |

Segment 3 anatomy: the same pill, smaller, and its lip is thicker at desktop.

- **Button** (auto layout, horizontal, gap 8, centred) · height 47 (44 on the done card) · padding 8 top and bottom, 21 left and right · fill #1D1F25 · radius 99 · `Lip/4` #000000 · label `S3/Button label` #FFFFFF · an optional icon is 120% of the text size

Segment 3 sizes:

| Size | Desktop | Phone portrait | Phone landscape |
|---|---|---|---|
| Default ("Learning path" on the done card) | 149 × 44, text 12 / 16, lip 4 | 138 × 48, padding 8 / 20, text 12 / 16, lip 3 | 96 × 44, text 12 / 16, lip 3 |
| Main action (bottom centre of a scene: "Done", "Next", "Continue", with `Icon/Play` 15 × 15 after the label) | 182 × 55 at 629, 797 (centred, 24 above the frame's bottom) · min width 182 · padding 10 / 31 · gap 10 · text 13 / 18 · `Lip/5` | 168 × 52 at 111, 758 (16 above the bottom of the stage area) · padding 10 / 24 · gap 8 · text 13 / 18 · lip 4 | 128 × 44 at 358, 324 · text 12 / 16 · lip 4 |
| Gate ("Tap to listen" with `Icon/Play` 25 × 25 before the label; Stage 1 only) | 213 × 62 at 706, 434 · padding 11 / 31 · text 13 / 18 · lip 4 | 159 × 52, text 12 / 16, lip 3, bottom centre | 146 × 48, text 12 / 16, lip 3 |

Segment 3 states:

| State | What changes |
|---|---|
| Hover | Fill #2A2D35, 150 ms ease. Nothing moves |
| Pressed | 90% brightness, 100 ms; the lip stays |
| Focus | Focus ring |
| Disabled (locked until a sound has finished) | Fill #E3E6EB, label and icon #9AA0AB, lip #CFD3DA |

How the two segments differ: the colours, the pill shape and the disabled look are the same. Segment 7's button is larger (59 high against 47, label 14 / 20 against 16) because its cards are larger; its lip is 3 px at every size where Segment 3's is 4 or 5 at desktop; hovering dims it to 92% where Segment 3 changes the fill to #2A2D35; pressing dims it to 92% where Segment 3 dims to 90%. Segment 7 puts an icon before the label; Segment 3's main action puts a small play triangle after it.

### Button/Ghost

A light grey pill on a grey lip. The second action beside a Primary.

Same anatomy and sizes as `Button/Primary` in each segment. Fill #E9EBEF · label #16181D · lip #C9CDD5.

Measured in Segment 7: "Listen" with `Icon/Speaker` 189 × 59 (Stage 4, icon 28 × 28), "Play" with `Icon/Play` 174 × 59 and "Replay" with `Icon/Retry` 204 × 59 (Stage 1, icon 33 × 33), "Skip" 127 × 59. Measured in Segment 3: "Play again" 122 × 44 (`Lip/4`).

| State | Segment 7 | Segment 3 |
|---|---|---|
| Hover | 92% brightness | No change |
| Pressed | 92% brightness | 90% brightness |
| Focus | Focus ring | Focus ring |
| Disabled | Fill #E3E6EB, label #9AA0AB, lip #CFD3DA | The same |
| Playing (Segment 7 Stages 4, 5 and 6: while the button's sound plays) | Fill #1D1F25, label #FFFFFF, lip #000000, icon changes to `Icon/Stop` | — |
| Playing (Segment 7 Stage 2) | A 3 px ring, #2FAE62 at 50%, 2 px outside the button | — |

Size "Small" (Segment 3 only; "Hear my try" with `Icon/Play` 17 × 17 before the label, "Continue without audio"): 135 × 40 · padding 5 top and bottom, 15 left and right · gap 8 · text 12 / 16 · `Lip/4` #C9CDD5. Phone sizes: height 40, text 12 / 16, lip 3 ("Hear my try" 97 × 40 at portrait, 103 × 40 at landscape).

### Button/Go

Segment 3 only. A green pill on a dark green lip: the button on the feedback bottom sheet.

- **Button** (auto layout, centred) · 135 × 53 · padding 8 top and bottom, 28 left and right · fill #136C3E · radius 99 · `Lip/4` #0B4126 · label `S3/Button label sheet` #FFFFFF · "Practise it"

| Variant / state | What changes |
|---|---|
| Good (on the green sheet) | Fill #136C3E, lip #0B4126 |
| Fix (on the amber sheet) | Fill #A3610C, lip #6E4108 |
| Hover | No change |
| Pressed | 90% brightness |
| Focus | Focus ring |
| Disabled | Fill #E3E6EB, label #9AA0AB, lip #CFD3DA |
| Phone portrait | 102 × 48, padding 8 / 16, text 14 / 20, lip 3 |
| Phone landscape | 89 × 44, text 13 / 18, lip 3 |

### Button/Text

Segment 7 only. An underlined text link the size of a button, for a quieter second choice ("Start without microphone").

- **Text button** · 386 × 59 for that label · padding 37 left and right · no fill, no lip · radius 99 · label `Button/Text link`, #3D4250, underlined (underline 5 below the baseline)

States: hover and pressed, 92% brightness. Focus, focus ring. Disabled, the pill fills with #E3E6EB and the label turns #9AA0AB, still underlined, no lip (seen for a moment while a card is busy). Phone portrait 222 × 44, text 12 / 16. Phone landscape 217 × 44, text 12 / 16.

### Button/Hero start

Segment 3 only (all three stages open with it). A large black pill with a white disc holding a play triangle, and the word "Start".

- **Hero start** (auto layout, horizontal, gap 18, centred vertically) · 706, 560 · 200 × 89 · padding 12 top, bottom and left, 42 right · fill #1D1F25 · radius 99 · `Lip/6` #000000
  - **Disc** (frame) · 64 × 64 · fill #FFFFFF · radius 50%
    - **Ring** · 64 × 64, same centre · no fill · stroke 3, #FFFFFF, outside · hidden at rest; it pulses outward (see Motion)
    - **Icon** (`Icon/Play`) · 30 × 30 · #000000 · centred, nudged 4 to the right
  - **Label** · `S3/Button label hero` · #FFFFFF · "Start"

| State | What changes |
|---|---|
| Hover | Fill #2A2D35 |
| Pressed | 90% brightness; lip stays |
| Focus | Focus ring |
| Disabled | Fill #E3E6EB, label #9AA0AB, lip #CFD3DA, play icon #9AA0AB on the white disc |
| Phone portrait | 146 × 64, bottom centre of the stage area (20 above its bottom) · padding 8 / 30 right · gap 14 · disc 48, icon 22 · text 14 / 20 · lip 2 |
| Phone landscape | 120 × 54 · padding 7 / 22 right · gap 10 · disc 40, icon 18 · text 14 / 20 · lip 3 |

### Button/Round icon

A round, almost white button holding one icon, placed over a picture. Sound, captions, transcript, replay.

- **Round icon** (frame) · 51 × 51 · fill #FFFFFF at 94% · radius 50% · `Lip/3` #D5D9E0
  - **Icon** · centred · #1D2433 · 28 × 28 in Segment 7, 25 × 25 in Segment 3

Where it sits. Segment 7: top right of the frame, 20 from the top and right edges (1349, 107); a second button sits 8 to its left (1290, 107). Segment 3: top right, 21 from the right and 19 from the top (1348, 106), a second button 10 to its left (1287, 106); the replay button is bottom left (41, 803).

| State | Segment 7 | Segment 3 |
|---|---|---|
| Hover | 92% brightness | No change |
| Pressed | 92% brightness | 90% brightness; lip stays |
| Focus | Focus ring | Focus ring |
| Disabled | — | 50% opacity |
| On (sound off: icon changes to `Icon/Speaker off`) | Only the icon changes in Stage 1. In Stages 2 and 3 a button that is "on" (captions) is fill #1D1F25, icon #FFFFFF, lip #000000 | Stage 2: sound off is fill #1D1F25, icon #FFFFFF, lip #000000; captions off is 55% opacity |
| Playing (Segment 3 speaker while the message plays) | — | Fill #3557C5, icon #FFFFFF, lip #2C48A8 |
| Phone portrait | 44 × 44, icon 23, 6 from the picture's top and right (320, 88) | 44 × 44, icon 20, 8 from the picture's top and right (320, 88); replay moves to the picture's top left (26, 88) |
| Phone landscape | 44 × 44, icon 23, 8 from the edges | 44 × 44, icon 20 |

### Card

Segment 7. A white rounded card holding a title, a sentence and buttons. It is always centred by a `Sheet`.

- **Card** (auto layout, vertical, gap 15, padding 34 top and bottom, 42 left and right) · 644 wide · height hugs · fill #FFFFFF · radius 28 · `Shadow/Card` · text centred · if the content is taller than the frame the card scrolls inside itself
  - usually: **Title** (`Title/Display` or `Title/Card`), **Lead** (`Body/Lead`), **Note** (optional), **Actions**

| Property | Values |
|---|---|
| Width | Default 644 · Wide 812 |
| Shadow | Soft (`Shadow/Card`; Stages 1 to 3) · Lip (`Shadow/Card lip`, #DCCFB2; Stages 4 to 7) |
| Narrator | None · Tall beside it (see `Narrator/Tall`) |

| Size | Default | Wide | Padding | Gap | Radius |
|---|---|---|---|---|---|
| Desktop | 644 | 812 | 14 / 20 | 15 | 28 |
| Phone portrait | 322 | 322 | 14 / 20 | 9 | 18 |
| Phone landscape | 300 | 330 | 13 / 18 | 6 | 18 |

Parts used inside cards:

- **Note** (auto layout, horizontal, gap 11, centred) · icon 26 × 26 (`Icon/Mic` or `Icon/Mic off`) #6A7080 · text `Body/Note`. Phone sizes: icon 18, gap 7.
- **Actions, stacked** (auto layout, vertical, gap 8, centred) · 6 of extra space above. **Actions, row** (auto layout, horizontal, gap 20, centred, wraps). Phone portrait: gaps 5 and 11. Phone landscape: gaps 3 and 8.

Measured examples: opening card "Meet Meera" 398, 259 · 644 × 445; end card "Well done" 398, 340 · 644 × 282; check card 314, 201 · 812 × 561; pause card 398, 383 · 644 × 195.

Note: at phone landscape a check card with three options and a two-line feedback strip is taller than the frame (its content runs to y 408 in a 320-high frame). The card scrolls; the feedback strip overlaps the button row until it is scrolled.

### Sheet

Segment 7. A layer covering the whole stage frame that dims what is behind and centres one card.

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

Segment 7, every stage. Shown when the learner leaves the page and comes back.

- **Sheet**, variant Pause
  - **Card** 644 wide · 398, 383 · 644 × 195
    - **Title** · `Title/Card` · "Paused"
    - **Button** · instance of `Button/Primary`, Big · 608, 486 · 224 × 59 · "Continue"

### Question head

A small row at the top of a question: a lilac disc with a question mark, a label, and a count at the far right.

| | Segment 7 | Segment 3 |
|---|---|---|
| Row | auto layout, horizontal, gap 11, centred vertically; the count is pushed to the right edge | auto layout, horizontal, gap 10 |
| Disc | 40 × 40 · #F3D3F6 · radius 50% | 33 × 33 · #F3D3F6 |
| Icon | `Icon/Question` 23 × 23 · #8A4FB0 | `Icon/Question` 19 × 19 · #8A4FB0 |
| Label | `Label/Question head` · "Check" | `S3/Label question head` · "Your choice" |
| Count | 18, weight 400, #6A7080 · "1 of 2" | 13, weight 400, #6A7080 · "1 of 3" |
| Phone sizes | disc 29, icon 16, text 13 / 18 | disc 26, icon 14, text 12 / 16 |

### Option/Row

Segment 7. One answer in a list of answers on a check card: a letter in a disc, the answer, and after it is judged a tag at the right.

- **Option** (auto layout, horizontal, gap 18, centred vertically) · 728 × 69 (fills the card's width; at least 62 high) · padding 9 top and bottom, 23 left and right · fill #FFFFFF · stroke 2, #E1E4EA, inside · radius 16 · `Lip/3` #E1E4EA
  - **Letter** (frame) · 47 × 47 · fill #EEF0F4 · radius 50% · text `Option/Text` weight 500, #16181D, centred · "A"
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

Phone portrait and landscape: 44 high, radius 12, padding 5 / 14, gap 11, letter disc 27, text 14 / 20, tag 12 / 16, gap between options 6 (portrait) and 4 (landscape).

### Feedback/Strip

Segment 7. One line of feedback under the options.

- **Strip** (auto layout, horizontal, gap 14, centred vertically) · 728 wide · padding 12 top and bottom, 21 left and right · radius 16 · text `Feedback/Text`, left aligned
  - **Icon** · 30 × 30 · same colour as the text
  - **Text**

| Variant | Fill | Text and icon | Icon | Example |
|---|---|---|---|---|
| Good | #DCF6E6 | #136C3E | `Icon/Check` | "Yes. She didn't guess. She asked." (55 high) |
| Fix, try again | #FDF2DF | #A3610C | `Icon/Retry` | "Ananya didn't guess. Listen to what she said after Meera spoke fast. Try again." (86 high) |
| Fix, answer shown | #FDF2DF | #A3610C | `Icon/Check` | "The answer is B: She asked her to speak slowly. Ananya politely asked Meera to speak slowly instead of guessing." |

The strip sits in a slot that keeps at least 62 of height when empty, so the card does not jump. Phone sizes: radius 12, padding 7 / 13, gap 8, icon 18, text 12 / 16.

### Question card

Segment 3 (Stages 1 and 2). A white card at the bottom centre of the scene with the question and two option tiles side by side.

- **Question card** (auto layout, vertical, gap 12, padding 16 top, 18 sides, 20 bottom) · 440, 674 · 560 × 177 · fill #FFFFFF · radius 28 · `Shadow/Question card` · centred, 24 above the frame's bottom
  - **Head** · instance of `Question head`, Segment 3 · "Your choice" · "1 of 3"
  - **Question** · `S3/Title question` · "Do you guess, or ask?"
  - **Options** (two equal columns, gap 14) · two instances of `Option/Tile`, each 255 × 55

While the feedback bottom sheet is up the card rises to 440, 584 so the marked options stay visible (the move takes 350 ms).

Phone portrait: 26, 559 · 338 × 155 (8 from each side, 12 above the bottom; 112 above it while the sheet is up) · padding 14 · gap 10 · radius 20 · question 14 / 20 · tiles 151 × 56. Phone landscape: 330 wide · radius 12 · padding 10 / 12 / 12 · gap 8 · tiles 149 × 44.

### Option/Tile

Segment 3. One of two choices in the question card: an icon and a short label, centred.

- **Tile** (auto layout, horizontal, gap 10, centred both ways) · 255 × 55 · padding 14 top and bottom, 8 left and right · fill #FFFFFF · stroke 2, #E1E4EA, inside · radius 16 · `Lip/4` #E1E4EA
  - **Icon** · 21 × 21 · #6A7080 · `Icon/Question` for "Ask again", `Icon/Shrug` for "Guess"
  - **Label** · `S3/Option label` · #16181D

| State | Fill | Stroke | Lip | Label and icon |
|---|---|---|---|---|
| Default | #FFFFFF | 2 solid #E1E4EA | #E1E4EA | label #16181D, icon #6A7080 |
| Hover | #FFFFFF | 2 solid #C4C9D4 | #C4C9D4 | unchanged. Nothing moves |
| Pressed | 90% brightness | | #C4C9D4 | |
| Focus | focus ring | | | |
| Wrong ("Not quite") | #FDF2DF | 2 solid #A3610C | #A3610C | both #A3610C |
| Right | #DCF6E6 | 2 solid #136C3E | #136C3E | both #136C3E |
| Answer (the right one, shown after a wrong pick) | #F2FBF5 | 2 dashed #136C3E | #BFE5CC | both #136C3E |
| Disabled (after a pick, the tile not picked and not marked) | as Default | | | as Default |

Phone portrait: 151 × 56, text 14 / 20, icon 18, gap 8, radius 12, lip 3. Phone landscape: 149 × 44, text 13 / 18, icon 16, radius 12, lip 3.

How the two segments differ: Segment 7 options are full-width rows with a letter disc and a tag, stacked; Segment 3 options are two equal tiles with an icon and no tag. The four colour states (default, wrong, right, answer) are identical.

### Feedback/Bottom sheet

Segment 3 (Stages 1 and 2). A coloured sheet that slides up from the bottom edge of the stage frame after a choice, with a round badge, a title, a sentence and one button.

- **Bottom sheet** (frame, full width of the stage frame, pinned to its bottom) · 20, 780 · 1400 × 95 · padding 18 top and bottom, 28 left and right · radius 28 on the two top corners, 0 on the bottom · `Shadow/Bottom sheet`
  - **Inner row** (auto layout, horizontal, gap 18, centred vertically) · 160, 798 · 1120 × 59 (80% of the frame, centred)
    - **Badge** (frame) · 59 × 59 · fill #FFFFFF · radius 50% · `Lip/4` · icon 34 × 34 centred
    - **Text** (fills the space; left aligned)
      - **Title** · `S3/Title sheet`
      - **Sentence** · `S3/Body sheet` · #16181D
    - **Button** · instance of `Button/Go` · 1145, 801 · 135 × 53 · "Practise it"

| Variant | Sheet fill | Top line and badge lip | Title | Badge icon | Button |
|---|---|---|---|---|---|
| Good | #DCF6E6 | #BFE5CC | "That’s it!" in #136C3E | `Icon/Check disc` #136C3E | `Button/Go` Good |
| Fix | #FDF2DF | #F1CF9A | "Not quite" in #A3610C | `Icon/Info disc` #A3610C | `Button/Go` Fix |

Sentences on Stage 1: "Good instinct — asking beats guessing." and "Guessing is risky. Let’s try asking instead."

Phone portrait: 10, 742 · 370 × 92 — it is as wide as the panel, 8 wider than the stage area on each side, and reaches the panel's bottom edge · radius 22 on top · padding 14 / 16 / 18 · gap 12 · badge 44 with a 26 icon and a 1 px lip · title 14 / 20 · sentence 13 / 18 (wraps to two lines) · button 102 × 48. Phone landscape: 134, 314 · 576 × 64 · radius 12 on top · padding 10 / 12 · badge 38 · title 14 / 20 · sentence 12 / 16 · button 89 × 44.

How the two segments differ: Segment 3 gives feedback as this bottom sheet over the scene, with the narrator standing in the middle; Segment 7 gives it as a `Feedback/Strip` inside the card.

### Prompt pill

Segment 7 (Stages 1, 3, 4 and 5 use the shared one). A black pill at the top centre of the picture telling the learner what to do.

- **Prompt** (text in a frame) · 550, 115 · 340 × 70 for "Ask her the way." · padding 14 top and bottom, 44 left and right · fill #1D1F25 · radius 99 · `Lip/3` #000000 · text `Title/Prompt`, centred · centred horizontally, 28 below the frame's top · never wider than 76% of the frame

Not interactive. Phone portrait: inside the picture, 4 below its top · 124 × 23 · padding 3 / 13 · text 12 / 16. Phone landscape: 172 × 36 · 11 below the top · padding 7 / 22 · text 13 / 18. It fades in and drops 8 px over 200 ms.

### Bubble/Empty

Segment 7 Stage 1 uses the shared one (Stages 5 to 7 draw their own bubbles). An empty white speech bubble beside the character whose turn it is to speak: the learner says the words.

- **Bubble** (frame) · 238 × 119 · fill #FFFFFF · stroke 3, #1D1F25 · radius 36 · `Shadow/Bubble S7` · no content
  - **Tail** · a 31 × 31 square, fill #FFFFFF, stroke 3 #1D1F25 on its right and bottom sides only, bottom-right corner radius 4, skewed 28° and turned 45° so it reads as a pointed tail leaning right · its box starts 22 from the bubble's right edge and hangs 17 below the bottom edge

The stage places the bubble by its bottom-right corner next to the speaker's head (at 700, 252 on the screen with jump id `g-stop1`). Phone portrait: 59 × 29, stroke 2, radius 12, tail 10. Phone landscape: 97 × 48, stroke 2, radius 15, tail 13. It fades in over 200 ms.

### Bubble/Speech

Segment 3 (Stages 1 and 2). A white speech bubble with words, beside a speaker.

- **Bubble** (auto layout, centred) · padding 13 top and bottom, 20 left and right · fill #FFFFFF · radius 22 · `Shadow/Bubble S3` · no stroke
  - **Words** · `S3/Bubble speech` · centred, lines balanced
  - **Tail** · a 21 × 21 square, fill #FFFFFF, corner radius 3, turned 45°, half hidden behind the bubble so 10 px sticks out

| Variant | Size and place (Stage 1, bus scene) | Tail |
|---|---|---|
| Learner | 314, 316 · 294 × 81 (21% of the frame wide) · "Sorry, could you say that again?" | on the right side, 19 below the top, pointing right |
| Reply | 888, 105 · 322 × 81 (23% wide) · "Next stop Gandhi Chowk. Get down from the back door." | on the bottom edge, 47% along, pointing down |
| Narrator | 706, 261 · 476 × 137 (34% wide) · padding 24 / 31 · radius 28 · text `S3/Title narrator` | on the left side, 47 below the top, pointing left |

Each scene sets its own bubble positions and tail side; those are in the stage parts. Phone portrait: bubbles become plain lines under the picture with no tail: radius 16, padding 10 / 14, text 12 / 16 left aligned; the learner's line is #ECE9FB and starts 18% in from the left (82, 291 · 282 × 40); a reply ends 18% in from the right, 56 lower; the narrator's is full width (26, 297 · 338 × 87), padding 16 / 18, text 13 / 18 centred. Phone landscape: as desktop, scaled by 0.41 (learner bubble 121 × 42, radius 9, text 12 / 16; narrator bubble 196 × 59, radius 12, text 13 / 18). Bubbles pop in from their tail (see Motion).

How the two segments differ: Segment 3 bubbles carry words, have no stroke and a soft shadow; the Segment 7 bubble is empty, outlined in black, and is a place for the learner's own voice.

### Mic/Ring button

Segment 7 (Stages 1 and 2). A round black microphone button inside a progress ring that fills while the learner records.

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

### Mic/Round button

Segment 3 (Stages 1 and 2). A plain round black microphone button to the left of the main action.

- **Mic** (frame) · 555, 792 · 64 × 64 · fill #1D1F25 · radius 50% · `Lip/5` #000000 · its right edge is 10 left of the main action
  - **Icon** (`Icon/Mic`) · 32 × 32 · #FFFFFF

| State | Fill | Lip | Icon | Extra |
|---|---|---|---|---|
| Idle | #1D1F25 | #000000 | `Icon/Mic` | |
| Pressed | 90% brightness | | | |
| Recording | #E2262D | #A3151B | `Icon/Stop` | a ring the size of the button, stroke 4 outside, #E2262D, growing to 150% and fading out every 1.3 s |
| Disabled | #E3E6EB | #CFD3DA | #9AA0AB | |
| Focus | focus ring | | | |

Phone portrait: 52 × 52 at 49, 758, icon 26. Note: its lip is only 1 px there, while the button beside it keeps 4. Phone landscape: 44 × 44, icon 22, lip 2.

How the two segments differ: Segment 7's microphone is larger, sits inside a timing ring and is the centre of its row; Segment 3's is smaller, has no ring at rest, and shows recording with a red fill, a stop icon and a pulsing ring.

### Mic/Status pill

A one-line status under (Segment 7) or above (Segment 3) the microphone.

| | Segment 7 | Segment 3 |
|---|---|---|
| Frame | auto layout, horizontal, gap 12 · height 44 · padding 7 / 24 · radius 99 · fill #0E1620 at 86% | height 32 · padding 7 / 17 · radius 99 · fill #FFFFFF · `Shadow/Frame` |
| Text | `Mic/Status` #FFFFFF | `S3/Status hint` #3D4250 |
| Place | under the microphone row, centred (454, 670 · 532 × 44) | centred, 14 above the row (518, 751 · 405 × 32) |
| Recording | a 17 × 17 dot, #FF5A5A, before the text, blinking between 100% and 25% once a second; text "Recording · 3" (614, 670 · 212 × 44) | text only |
| Phone portrait | height 26, text 13 / 18, fill solid #1D1F25 | 330 wide, wraps to two lines, radius 16, padding 8 / 14, 66 above the row |
| Phone landscape | height 20, text 13 / 18, padding 2 / 12 | height 21, text 12 / 16 |

Words. Segment 7: "Tap the microphone to record, or say it aloud." Segment 3: "Tap the mic and say it. No mic? Say it aloud, then tap Done." · "Recording… tap to stop." · "Nice! Kept on this device only. Tap the mic to try again."

### Hint card

Segment 7 Stage 1 (the shared stylesheet defines it; it is the only stage that shows it). A white card under the microphone with one or two sentences the learner can say.

- **Hint card** (frame) · 202, 727 · 1036 × 123 · padding 11 top and bottom, 28 left and right · fill #FFFFFF · radius 22 · `Shadow/Hint` · text centred
  - **Label** · `Hint/Label` · "YOU CAN SAY" (written "You can say", shown in capitals)
  - **Line** · `Hint/Line` · "Excuse me, where is Room 12?"
  - **Line** · the same, with a 1 px dashed rule #E1E4EA above it and 4 of padding between the rule and the words · "Excuse me, how do I get to Room 12?"

Phone portrait: 34, 579 · 322 × 71 · radius 13 · padding 6 / 16 · label 12 / 16 · lines 14 / 20. Phone landscape: 421 × 45 · radius 9 · padding 3 / 12 · lines 13 / 18 · the label is hidden.

### Instruction bar

Segment 3 Stage 1. A white bar at the bottom centre of the scene while the learner only has to listen.

- **Instruction bar** (auto layout, horizontal, gap 11, centred vertically) · 586, 791 · 268 × 60 · padding 12 top and bottom, 21 left and right · fill #FFFFFF · radius 22 · `Shadow/Frame` · centred, 24 above the frame's bottom
  - **Bars** (auto layout, horizontal, gap 5, centred vertically) · 43 × 36 · four vertical bars, each 7 wide, fully rounded, #3557C5 · at rest each is 40% of the height (14); while sound plays each grows to 100% and back in 0.9 s, one after another 0.15 s apart
  - **Text** · `S3/Instruction` · "Listen to the situation…" (later "Listen to the conductor…", "Listen to the shopkeeper…", "Listen to the friend…")

Phone portrait: 83, 763 · 225 × 43 · radius 99 · padding 12 / 18 · gap 10 · bars 3 wide in an 18-high row, gap 3 · text 14 / 20. Phone landscape: as desktop scaled, text 13 / 18.

### Subtitle bar

Segment 7 (Stages 1 and 2). What a character is saying, as text over the bottom of the picture.

- **Subtitle** (text in a frame) · 477, 774 · 485 × 68 for the example · padding 15 top and bottom, 32 left and right · fill #16181D at 90% · radius 17 · centred, 33 above the frame's bottom · never wider than 82% of the frame · text `Subtitle/Text`, centred: the speaker's name in weight 500 #C6F1D5 followed by ":" and a space, then the words in #FFFFFF · example "**Meera:** Come, let's go together."

Phone portrait: inside the picture, 6 above its bottom · text 13 / 18 · padding 7 / 14 · radius 5 · up to 96% wide. Phone landscape: text 14 / 20 · padding 8 / 17 · radius 7. Stage 2 moves it to the top of the picture and can add a second, smaller line in #FDE8B0.

### Time warning

Segment 7 (Stages 1, 2, 3 and 5). A small amber pill at the top left of the picture when little time is left.

- **Time warning** (text in a frame) · 40, 107 · 144 × 39 · padding 7 top and bottom, 18 left and right · fill #FDF2DF · radius 99 · `Lip/3` #F1CF9A · text `Label/Time warning` · "1 minute left" (Stage 2: "30 seconds left here") · 20 from the frame's top and left

Phone portrait: 95 × 25 at 6 from the picture's top and left, text 13 / 18. Phone landscape: 95 × 25 at 8 from the top and left.

Note: it uses the same corner as `Narrator/Pop`; a stage that has both would overlap them. Stage 1 has no narrator.

### Review marker

Segment 7 Stage 1 only (defined in the shared stylesheet). One of four small tiles on the "Listen to your run" card, one for each thing the learner said.

- **Marker** (auto layout, vertical, gap 4, centred) · 174 × 110 · padding 13 top and bottom, 6 left and right · fill #FFFFFF · stroke 2 · radius 17
  - **Icon** · 26 × 26 · `Icon/Mic` when recorded, `Icon/Dash` when not
  - **Name** · Outfit 13 / 18, weight 400 · "Ask the way", "Ask again", "Say it back", "Give your name"
  - **Small line** · Outfit 13 / 18, weight 400, #6A7080 · "recorded" or "not recorded"

| State | Stroke | Fill | Text |
|---|---|---|---|
| Recorded | 2 solid #E1E4EA | #FFFFFF | #16181D |
| Not recorded | 2 dashed #E1E4EA | #FFFFFF | #6A7080 |
| Playing now | 2 solid #136C3E | #DCF6E6 | #16181D, with `Lip/3` #136C3E |

Four in a row with a gap of 11 at desktop and landscape; two by two at phone portrait.

### Done card

Segment 3 Stage 1. A white card at the bottom centre of the last screen.

- **Done card** (auto layout, vertical, gap 10, centred, padding 22 top, 42 sides, 27 bottom) · 526, 645 · 389 × 183 · fill #FFFFFF · radius 28 · `Shadow/Done card` · width hugs the content · centred, 47 above the frame's bottom
  - **Title** · `S3/Title done` · "Well done!"
  - **Sentence** · `S3/Body done` · "You practised asking again in three places."
  - **Actions** (auto layout, horizontal, gap 13; 6 of extra space above) · `Button/Primary` Segment 3 "Learning path" 149 × 44 · `Button/Ghost` Segment 3 "Play again" 122 × 44

Phone portrait: 26, 654 · 338 × 156 (8 from each side, 16 above the bottom) · padding 18 / 16 / 20 · gap 8 · radius 20 · title 14 / 20 · sentence 14 / 20, centred, may wrap · buttons 48 high, gap 10. Phone landscape: 284, 244 · 277 × 115 · radius 12 · title 14 / 20 · sentence 13 / 18 · buttons 44 high, text 12 / 16.

How the two segments differ: Segment 7 ends a stage with an ordinary `Card` in a `Sheet` (title, lead, "Replay" and "Continue"); Segment 3 uses this smaller card that leaves the narrator and her bubble in view. Confetti bursts from it when it appears.

### Notice

Segment 3 Stage 1. A small amber box at the top left of the scene when sound cannot be played.

- **Notice** (auto layout, vertical, gap 8, left aligned) · 41, 106 · 364 × 104 · padding 11 top and bottom, 13 left and right · fill #FDF2DF · inside stroke 2, #F1CF9A · radius 16 · at most 26% of the frame wide
  - **Text** · `S3/Notice` · "Audio is not available on this device. Open the transcript, or continue."
  - **Button** · instance of `Button/Ghost`, Small · 184 × 40 · "Continue without audio"

Measured by placing a copy of the page's own notice on the opening screen, since it only appears when sound fails. Phone portrait: full width under the picture, 26, 291 · 338 × 101, radius 14, text 12 / 16. Phone landscape: 143, 62 · 150 × 93.

Note: at phone landscape the button (152 wide) is wider than the notice (150) and sticks out of its right side by 7.

### Transcript panel

Segment 3 (Stages 1 and 2). A white panel that opens over the scene from the transcript button and shows what was said.

- **Transcript** (frame, scrolls if long) · 412, 158 · 924 × 132 on the opening screen · from 28% to 94% of the frame's width, 9% below its top · padding 14 top, 17 sides and bottom · fill #FFFFFF · radius 18 · `Shadow/Popover`
  - **Paragraph** per line said · `S3/Transcript` · the speaker's name in weight 500 #16181D ("Narrator:") then the words · 13 between paragraphs

Phone portrait: full width under the picture (8 from each side), radius 16, padding 12 / 14, text 13 / 18, at most 42% of the stage area high. It drops in over 200 ms.

### Progress dots

Segment 3's shared stylesheet defines a row of question dots: 10 × 10 dots 8 apart, #D3D7DF; a finished one #2FAE62; the current one a 30 × 10 pill in #1D1F25; width and colour change over 250 ms.

Note: Segment 3 Stage 1 builds this row but the strip that holds it (with "Communication Skills · Stage 1" and "Not graded") is switched off, so the dots are not seen on any Segment 3 page. Progress is shown by the status pill instead. Segment 7 Stage 2 draws dots of this same look inside its own white pill; see that stage. The same dot shapes are used on the launch cover (next component).

### Launch cover

A black cover over the whole screen with a small line and a big title. It carries the learner from one place to the next: it grows from the button that was tapped, shows where the learner is going, and then lifts up into the top bar.

- **Cover** (frame, fills the page, above everything) · 0, 0 · 1440 × 900 · fill #000000 · auto layout, vertical, gap 14, centred both ways
  - **Kicker** · `Cover/Kicker` · #A3A7B1 · centred
  - **Title** · `Cover/Title` · #FFFFFF · centred
  - **Dots** (optional; auto layout, horizontal, gap 8; 6 of extra space above) · each dot 8 × 8, radius 99, #3A3D45 · done dots #C6F1D5 · the current one a 28 × 8 pill in #FFFFFF that widens to 40 while the cover is up

| Variant | Kicker | Title | Dots | Measured at desktop |
|---|---|---|---|---|
| Home → learning path | "Segment 7" (the segment's number) | the segment's name | none | — |
| Learning path → stage | "Stage 4" (the stage's number) | the stage's name, for example "Words Around the Word" | none | kicker 694, 393 · title 303, 426 · 835 × 82 |
| Inside Segment 3 Stage 1, between situations | "Ask Again · Situation 2 of 3" ("Ask Again" before the wrap-up) | "On the bus", "At the market", "On the phone", "Wrap-up" | three: done, current, to come | kicker 631, 379 · title 487, 412 · 466 × 82 · dots 690, 513 · 60 × 8 |

Title size: 14 / 20 at every frame size, on one line.

Measured by showing the page's own cover with these words; in normal use it is only on screen for about a second. With reduced motion the cover is not shown at all.

### Confetti

Segment 3 (Stage 1 and the learning path). A burst of 46 small pieces from the centre of a part: on choosing "Ask again", and when the done card appears. Each piece is a square 6 to 12 px (about one in three is a circle; the rest have corner radius 2), in one of #C6F1D5, #F3D3F6, #FDE8B0, #D3EEFA, #FBD0E3, #2FAE62, #16181D. Not shown with reduced motion. For a static Figma frame, leave it out or scatter a few pieces within 220 px of the part.

### Icons

All icons are drawn on a 24 × 24 grid and take the colour of the text around them. Lines have round ends and round joins. Line weight is 2.6 on the grid in Segment 3 and in Segment 7 Stages 6 and 7, 2.4 in Segment 7 Stages 1 to 5; a few icons use a heavier line, given below. When an icon is drawn at 20 px a 2.6 line is about 2 px. Any rounded, medium-weight icon set (for example Lucide or Phosphor Bold) is a close match for the outline icons; the solid ones are simple shapes.

| Name | What it shows | Drawn as | Used |
|---|---|---|---|
| `Icon/Back` | A chevron pointing left | Outline, line 2.6 (2.8 in Segment 7 Stages 1 to 5) | Back button, 20 × 20 |
| `Icon/Chat` | A solid rounded speech bubble with a small tail at the bottom left | Solid | Place pill, 20 × 20 |
| `Icon/Menu` | Three horizontal lines | Outline, line 3 | Top bar icon button (Segment 3 Stage 1) |
| `Icon/Speaker` | A solid loudspeaker with two sound waves to its right | Solid body, outline waves | Sound button, "Listen" buttons, replay-the-message button |
| `Icon/Speaker off` | The same loudspeaker with a small × in place of the waves | Solid body, outline × | Sound button when muted (Segment 7) |
| `Icon/Captions` | A rounded rectangle with a short line above a longer line inside | Outline | Transcript button (Segment 3), captions button (Segment 7 Stages 2 and 3) |
| `Icon/Mic` | A solid capsule microphone in a U-shaped holder on a short stand with a foot | Solid capsule, outline holder | Microphone buttons, notes, review markers |
| `Icon/Mic off` | The same with the capsule at 50% and a diagonal line through it from top left to bottom right | | Segment 7 Stage 1, no microphone |
| `Icon/Play` | A solid triangle pointing right with slightly rounded corners | Solid | Hero start, "Tap to listen", "Play", after the label on the Segment 3 main action |
| `Icon/Pause` | Two solid upright bars with rounded ends | Solid | Segment 7 Stages 3 and 6 |
| `Icon/Stop` | A solid rounded square, 11 of the 24 grid | Solid | Segment 3 microphone while recording; "playing" buttons |
| `Icon/Retry` | A circular arrow, open at the top right, with a solid arrowhead | Outline with solid head | Replay buttons, "try again" feedback |
| `Icon/Check` | A tick | Outline, line 3 | Option tags, feedback strip (Segment 7) |
| `Icon/Check disc` | A solid disc filling the grid with a white tick cut out | Solid, tick #FFFFFF line 2.8 | Badge of the green bottom sheet (Segment 3) |
| `Icon/Info disc` | A solid disc with a white "i" | Solid, "i" #FFFFFF | Badge of the amber bottom sheet (Segment 3) |
| `Icon/Info` | An outlined circle with an "i" inside | Outline; the dot is solid | Tips in Segment 7 Stages 4 to 7 |
| `Icon/Question` | A question mark: a hook with a solid dot under it | Outline, line 3 (3.2 in Segment 3) | Question head; "Ask again" tile |
| `Icon/Shrug` | A small solid figure: round head, square body, both arms raised in a shrug | Solid, outline arms | "Guess" tile (Segment 3) |
| `Icon/Dash` | A short horizontal line | Outline | "Not recorded" review marker |
| `Icon/Search` | A magnifying glass, handle to the bottom right | Outline, handle line 3 | Segment 7 Stages 2 and 4 |
| `Icon/Next` | An arrow pointing right | Outline, line 2.8 | Segment 7 Stage 3 |

Sizes: 20 × 20 in the top bar; inside a Segment 7 button 125% of the label size (33 at desktop; Stages 3 to 6 use 105%, 28); 28 on a Segment 7 round icon button, 25 on a Segment 3 one; 49 in the Segment 7 microphone, 32 in the Segment 3 one.

### Narrator/Character

The narrator is one character, shared by both segments. She is a young Indian woman drawn in a flat cartoon style with dark brown outlines: shoulder-length wavy dark brown hair swept to one side, brown eyes, warm tan skin, small gold stud earrings, a sage green blazer with the sleeves pushed up over a cream collarless blouse with small buttons, a round teal pin on the lapel, a gold wristwatch, and the top of dark grey trousers. She is shown from the head to just below the waist. The hand on the viewer's left is raised with the palm up, as if showing something; the other forearm rests across her waist. She has a soft, closed-mouth smile at rest.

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

### Narrator in a Segment 3 scene

In Segment 3 she stands free in the scene, with no frame round her. All three places use `Narrator/Character` as a square.

| Place | When | Desktop | Phone portrait | Phone landscape |
|---|---|---|---|---|
| Presenter | Opening, wrap-up and end screens, in front of her backdrop picture, left of centre | 48, 154 · 732 × 732 (her feet run 11 below the frame's bottom edge and are clipped) | 25, 97 · 185 × 185, inside the picture | 146, 82 · 301 × 301 |
| Situation intro | In the middle of a blurred scene while she describes it | 389, 225 · 662 × 662 · `Shadow/Narrator figure` | 111, 115 · 167 × 167 | scaled by 0.41 |
| Feedback | In the middle, above the question card, while the bottom sheet is up | 484, 111 · 473 × 473 · `Shadow/Narrator figure` | 135, 86 · 119 × 119 | 325, 64 · 194 × 194 |

While she is in the middle, the scene picture behind her is blurred (layer blur 15 at desktop), darkened to 88% brightness, 85% saturation, and scaled to 106% so the soft edges fall outside the frame. Other characters' animated faces are hidden.

### Narrator/Tall

Segment 7 (Stages 2 to 6). A panel joined to the left side of a card, showing the narrator from the head to the waist in front of her backdrop. The panel and the card read as one piece.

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

Segment 7 (Stages 2, 4 and 7). A round picture of the narrator's head and shoulders in the top-left corner of the stage frame. It is only seen while she is speaking.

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

Segment 7 (Stage 4's word library is the only screen that has one). A round picture like the pop, but it stays on screen and sits in the layout beside a title instead of floating in the corner.

- **Badge** (frame, clips its content, circle) · the same circle, stroke, fill and shadow as `Narrator/Pop` · always visible · her mouth moves when she speaks

The shared size is the pop's (119 at desktop, 56 at phone sizes). Not measured at that size: no screen uses it. On Stage 4's word library (jump id `library`) it is smaller:

| Size | Circle | Stroke | Narrator square |
|---|---|---|---|
| Desktop | 68, 122 · 76 × 76 | 4 | 128 × 128 at −34, +2 |
| Phone portrait | 32, 92 · 48 × 48 | 3 | 80 × 80 at −20, +2 |
| Phone landscape | 150, 64 · 48 × 48 | 3 | 80 × 80 at −21, +2 |

Segment 7 Stage 1 has no narrator in any place.

## 6. Motion shared by all stages

Nothing moves when a control is hovered or pressed: buttons only change colour or brightness. Movement is kept for things arriving and for answers.

| What | When | How | Time and easing |
|---|---|---|---|
| Button, option, microphone, round icon button: hover | Pointer over it | Segment 7: the whole part to 92% brightness. Segment 3: a Primary or Hero button changes fill to #2A2D35; an option tile's stroke and lip change to #C4C9D4; others do not change | Colour 150 ms ease; brightness 100 ms ease |
| The same parts: pressed | While held down | Segment 7: 92% brightness. Segment 3: 90% brightness. The lip stays; the part does not sink | 100 ms ease |
| Back button, place pill (when a link), top bar icon button: hover | Pointer over it | Fill to #FFFFFF at 8% (place pill: 14%) | 150 ms ease |
| Segment 7 sheet, pause layer, microphone column, empty bubble | Shown | Fades in from opacity 0 | 200 ms ease |
| Segment 7 prompt pill | Shown | Fades in and drops 8 px into place | 200 ms ease |
| Segment 7 microphone status dot | While recording | Blinks between 100% and 25% opacity, in two hard steps | 1 s, repeating |
| Segment 7 microphone ring | While recording | The green arc grows clockwise from the top for 5 s, then the amber arc for 3 more | Follows the clock |
| Narrator pop | She starts or stops speaking | Opacity 0 ↔ 100% and scale 86% ↔ 100%, about a point 30% across and 30% down | 220 ms ease, both ways |
| Narrator, idle | Always | Breathes: stretches 1% taller from her feet and back. Blinks: open, half, closed, half, open | Breath 3 s ease in-out, repeating. Blink 150 ms, every 2.5 to 5 s |
| Narrator, speaking | While her sound plays | Mouth shapes follow the sound, each blending into the next; small nods and a moving hand | Mouth blend up to 42 ms |
| Launch cover, first half (played by the page the learner leaves, or inside Segment 3 Stages 1 and 2) | A segment, a stage or "Start" / "Next" is tapped | A black circle grows from the centre of the tapped button until it covers the screen; then the kicker, the title (and dots) rise 26 px and fade in one after another | Circle 550 ms, slow start then fast, starting 80 ms after the tap. Words 450 ms each, fast start then slow, 70 ms apart, starting at 450 ms |
| Launch cover, dots (Segment 3 Stage 1) | While the cover is up | The current dot widens from 28 to 40 | 350 ms, starting at 750 ms |
| Launch cover, second half (played by the page that opens) | The new page is drawn under the cover | The words rise 28 px and fade out; then the cover is cut away from the bottom upward until only the height of the top bar is left, so it seems to lift into the top bar | Words 300 ms, slow start (kicker at 350 ms, title 40 ms later). Lift 600 ms ease in-out, starting at 420 ms. Inside one page the whole cover takes 1.8 s |
| Segment 3: content arriving ("rise") | Instruction bar, microphone row shown | Rises 12 px and fades in | 350 ms, fast start then slow |
| Segment 3: speech bubble | Shown | Grows from 40% to full size from its tail, fading in, with a small overshoot | 450 ms, back-out |
| Segment 3: question card | Shown | Slides in 36 px from the right and fades in; its two tiles then rise 12 px one after the other | Card 350 ms. Tiles 350 ms, 70 ms apart, after 120 ms, small overshoot |
| Segment 3: feedback bottom sheet arriving | After a choice | Slides up from below the frame's bottom edge with a slight overshoot; its badge spins in from −40° while growing from nothing; its button grows from 92% | Sheet 450 ms back-out. Badge 550 ms after 180 ms. Button 500 ms after 200 ms |
| Segment 3: question card making room | While the sheet is up | Rises from 24 to 114 above the frame's bottom | 350 ms, fast start then slow |
| Segment 3: pop | Hero start, "Tap to listen", done card, "Hear my try" shown | Grows from 60% with an overshoot, fading in | 550 ms back-out |
| Segment 3: drop | Screens menu, notice, transcript shown | Drops 6 px and fades in | 200 ms |
| Segment 3: choosing an option | Tap on a tile | The tile pulses to 106% and back. "Ask again" also throws confetti; a wrong pick shakes left and right (7, 7, 5, 5, 2 px) | Pulse 150 ms each way. Shake 450 ms |
| Segment 3: a button unlocking | The main action becomes available after a sound ends | Settles from 92% to full size with a spring | 600 ms, elastic |
| Segment 3: hero start ring | While the Start button waits | A white ring leaves the disc, growing to 170% and fading from 55% to 0 | 1.1 s, then 2.4 s of rest; first pulse after 1.6 s |
| Segment 3: microphone recording ring | While recording | A red ring grows to 150% and fades out | 1.3 s ease-out, repeating |
| Segment 3: instruction bars | While sound plays | Each bar grows from 40% to 100% of the height and back | 0.9 s ease in-out, repeating, bars 0.15 s apart |
| Segment 3: scene blur | The narrator steps in or out | The picture blurs, darkens and grows to 106%, or returns | 700 ms ease |
| Segment 3: narrator stepping in and out | Situation intro, feedback | In: rises 17 px and fades in. Out: sinks 20 px, shrinks to 97% and fades out | In 450 ms ease-out. Out 650 ms ease-in |
| Segment 3: fade between screens | A screen changes without the cover | A layer of #F3F4F6 over the frame fades in and out | 350 ms ease |
| Confetti | "Ask again" chosen; done card shown | 46 pieces fly 70 to 220 px outward and a little upward, spinning, then fall 160 to 280 px and fade | Out 650 ms, fall 900 ms; gone after 1.7 s |
| Reduced motion, Segment 7 | The device asks for less motion | No fade or drop on the prompt, bubble, microphone column, sheet and pause layer; the status dot does not blink; the launch cover is not shown; the narrator pop appears at once at full size; the narrator does not breathe or gesture | — |
| Reduced motion, Segment 3 | The same | No confetti, no launch cover, no hero ring, no entrances for parts arriving (they simply appear); colour changes are instant; the recording ring, instruction bars and scene transitions are still; the few movements left (a tile's pulse and shake, a button unlocking) run five times faster | — |

## 7. Home · Choose your segment

The first page of the course. Ten numbered planets circle on five orbits; each planet is one segment. The learner taps a planet to see that segment's name and progress in the middle of the orbits, then presses the button under the orbits to open it. Segments 3 and 7 can be opened; the other eight say "Coming soon".

Page address: the site root (`index.html`). Dev menu: "Home · Segments (orbit)", no jump id.

Top bar: instance of `Shell/Top bar` with only an instance of `Shell/Place pill` in the middle ("Segments", with an icon). There is no back button and nothing at the right.

### Colours and styles this page adds

| Name | Value | Where it is used |
|---|---|---|
| Orbit line | #CFD3DA | Four of the five orbit lines, 1 px |
| Orbit line, strong | #9AA0AB | The fourth orbit (the one Segment 3 is on), 1 px. Also the start colour of the trail behind a "coming soon" planet |
| Planet, ready | #1D1F25 | Segments 3 and 7 |
| Planet pale butter | #FCF1D2 | Segments 1, 5, 9 |
| Planet pale sky | #E2F2FB | Segments 2, 6, 10 |
| Planet pale mint | #DCF5E5 | Segments 4, 8 |
| Planet chosen butter / sky / mint | #FDE8B0 / #D3EEFA / #C6F1D5 | The same planets when chosen |
| Path green | #2FAE62 | Ring and moon of a ready planet, its trail, its glow, the auto-start fill of the button |
| Planet number | #8F95A1 | Number on a "coming soon" planet |
| Planet number, chosen | #4A4F5C | Number on a chosen "coming soon" planet |
| Star speck | #B3B8C2 at 75% | Background specks |
| Text style Home/Title | Switzer 14 / 20, weight 400, #16181D | "Choose your segment" |
| Text style Home/Centre name | Switzer 14 / 20, weight 400, #16181D | Segment name in the middle |
| Text style Home/Planet number | Roboto Mono 12 / 16, weight 400, slashed zero | Numbers on planets (17 and white on ready planets) |
| Text style Home/Big number | Roboto Mono 14 / 20, weight 400, #1D1F25 | The number that pops in the middle on Start |

Note: a pale lilac (#F7E4F9, chosen #F3D3F6) is defined for the third and seventh planets, but both are "ready" and drawn dark, so lilac never shows.

### Components this page adds

**`Home/Orbit scene`** — the illustration. In the real page it is a 3D scene seen from above and slightly in front; draw it flat as below (values are for the desktop frame, the scene area is 1420 × 608 at x 10, y 168, transparent over the panel).

- **Orbits**: five ellipses, 1 px stroke, no fill, all centred on x 720. From the inside out (x, y, w × h): 572, 338, 296 × 255 · 535, 312, 369 × 319 · 499, 287, 443 × 383 · 462, 263, 516 × 448 (this one #9AA0AB) · 425, 240, 591 × 514. The others are #CFD3DA. The ellipses are not concentric: each larger one sits a little lower (the far side is squeezed by the viewing angle).
- **Planets**: ten circles, each on one orbit. Resting positions (centre x, y · diameter · orbit · fill):

| Segment | Centre | Diameter | Orbit | Fill |
|---|---|---|---|---|
| 01 | 915, 570 | 75 | 3 | butter |
| 02 | 572, 474 | 49 | 1 | sky |
| 03 | 866, 302 | 55 | 4 | ready, #1D1F25 |
| 04 | 731, 631 | 49 | 2 | mint |
| 05 | 533, 298 | 56 | 5 | butter |
| 06 | 868, 460 | 43 | 1 | sky |
| 07 | 506, 613 | 53 | 4 | ready, #1D1F25 |
| 08 | 740, 313 | 50 | 2 | mint |
| 09 | 915, 690 | 52 | 5 | butter |
| 10 | 510, 417 | 49 | 3 | sky |

  Each pale planet is softly lit from the upper left: a linear gradient from upper left to lower right, measured butter #FFF4D5 → #F4E9CB, sky #E5F5FE → #DBEAF3, mint #DFF8E8 → #D5EDDE (chosen butter #FFEBB2 → #F5E1AA). Ready planets are almost flat, #1E2026 → #1C1E23. No stroke, no shadow.
- **Ring and moon** (ready planets only): an ellipse around the planet, stroke #2FAE62, no fill, and a small filled circle #2FAE62 that travels round the ring. Segment 03: ring 97 × 75 at x 818, y 266, stroke 3, moon diameter 10. Segment 07: ring 119 × 112 at x 447, y 558, stroke 4, moon diameter 13. Draw the moon at the right end of the ring (915, 302 and 565, 612).
- **Glow** (ready planets only): a soft green halo on the planet circle, drop shadow x 0, y 0, blur 14, spread 3, #2FAE62 at 22%, pulsing to blur 22, spread 6, 34%.
- **Trail**: behind every planet a 1 px line follows its own orbit anticlockwise for about a tenth of the way round (35°), fading from the start colour at the planet (#2FAE62 for ready, #9AA0AB for the others) to the panel colour #F3F4F6 at its end. Trail end points: 01 → 939, 452 · 02 → 607, 548 · 03 → 735, 263 · 04 → 844, 589 · 05 → 439, 418 · 06 → 838, 388 · 07 → 649, 702 · 08 → 639, 328 · 09 → 1011, 541 · 10 → 508, 535.
- **Stars**: about 240 specks, 1–2 px, #B3B8C2 at 75%, scattered at random over the whole scene area, denser near the orbits. Their places are random on every visit.
- **Planet number**: text centred on each planet, "01" to "10". Roboto Mono, weight 400, with a slashed zero; 12 / 16 #8F95A1 on "coming soon" planets, 13 / 18 #FFFFFF on ready planets. The number is the tap target; it is a circle the size of the planet and never smaller than 44.

| State of a planet | What changes |
|---|---|
| Coming soon, default | Pale fill, number #8F95A1 |
| Coming soon, chosen | Fill changes to the chosen colour, the planet grows to 122%, number #4A4F5C |
| Ready, default | #1D1F25, green ring, moon, glow, white number |
| Ready, chosen | No change on the planet itself (only the middle text and the button change) |
| Hover (any) | The planet grows to 110% |
| Focus | Outline 3 px #3557C5, 2 px outside the number circle |

**`Home/Centre text`** — three centred lines over the middle of the orbits, 383 wide (27% of the scene, at least 200), centred on x 720, y 456. Auto layout vertical, gaps 6. Lines: label "Segment N" Outfit 12 / 16, weight 400, #6A7080 · name, Home/Centre name · status Outfit 12 / 16, weight 400, #3D4250.

**`Home/Start button`** — instance of `Button/Primary`, 190 × 54 (minimum width 190), fill #1D1F25, corner radius 99, drop shadow x 0, y 4, blur 0, #000000. Auto layout horizontal, gap 10, padding 12 / 28, centred. Label Outfit 13 / 18, weight 400, #FFFFFF, then a play triangle icon 16 × 16 (a solid triangle with rounded corners pointing right), #FFFFFF. Inside the pill, under the label, a rectangle #2FAE62 the full height of the button grows from the left edge during the auto-start countdown (clipped by the pill).

| State | What changes |
|---|---|
| Default | As above, label "Start" |
| Progress saved | Label "Continue" (some stages done) or "Open" (all stages done) |
| Hover | Fill #2A2D35 |
| Pressed | 90% brightness; the lip stays |
| Focus | Outline 3 px #3557C5, offset 2 |
| Disabled (coming soon) | Fill #E3E6EB, lip #CFD3DA, label "Coming soon" and icon #9AA0AB |
| Counting down | Green fill 0 → 190 wide over 5 s, label and icon stay white on top |

### Screens

#### Segments, at rest (Segment 3 chosen)

Shown when the page opens (after the first-visit countdown has been stopped, or on any later visit). Segment 3 is chosen at the start.

Desktop 1440 × 900 layer tree:

- **Page** (frame) · 0, 0 · 1440 × 900 · fill #000000
  - **Top bar** (instance of `Shell/Top bar`) · 0, 0 · 1440 × 72
    - **Place** (instance of `Shell/Place pill`) · 656, 16 · 128 × 40 · auto layout horizontal, gap 8, padding 0 / 16 · fill #FFFFFF 8% · corner radius 99
      - **Route icon** (icon) · 672, 26 · 20 × 20 · #FFFFFF, stroke 2, round ends: an S-shaped line that runs right, bends back left and runs right again, with a small ring at its top right end and another at its bottom left end
      - **Label** (text) · 700, 27 · Outfit 12 / 16, weight 400, #FFFFFF · "Segments"
  - **Panel** (instance of `Shell/Panel`) · 10, 72 · 1420 × 818 · auto layout vertical · fill #F3F4F6 · corner radius 28 · clips content
    - **Head** (frame) · 10, 72 · 1420 × 96 · padding 36 / 20 / 0 · centred text
      - **Kicker** (text) · 30, 108 · 1380 × 19 · Outfit 12 / 16, weight 400, #6A7080, centred · "Communication Skills"
      - **Title** (text) · 30, 131 · 1380 × 37 · Home/Title, centred · "Choose your segment"
    - **Scene** (instance of `Home/Orbit scene`) · 10, 168 · 1420 × 608 · absolute children
      - **Stars**, **Orbit 1–5**, **Trails**, **Planets 01–10**, **Rings and moons**, **Planet numbers 01–10** as listed in the component
      - **Centre text** (instance of `Home/Centre text`) · 528, 418 · 383 × 77
        - **Label** (text) · 528, 418 · 383 × 18 · "Segment 3"
        - **Name** (text) · 528, 442 · 383 × 29 · "Ask Again"
        - **Status** (text) · 528, 477 · 383 × 18 · "0 of 3 stages done"
      - **Big number** (text) · centred on 720, 456 · hidden (opacity 0) until Start is pressed
    - **Dock** (frame) · 10, 776 · 1420 × 114 · auto layout vertical, gap 10, padding 4 / 20 / 30, centred
      - **Start** (instance of `Home/Start button`) · 625, 780 · 190 × 54 · label at 686, 797 "Start" · icon at 738, 799
      - **Hint** (text) · 623, 844 · 194 × 16 · Outfit 12 / 16, weight 400, #6A7080 · "Tap a planet to look at a segment."

States on this screen:

- The whole system turns slowly clockwise all the time (inner orbits a little faster), the moons circle their rings, the stars drift, and the view leans a little towards the pointer. The positions above are the resting ones.
- Tapping a planet chooses it: the orbits get a short push round, and the three middle lines are replaced (they rise 8 and fade in).
- Left / Up and Right / Down arrow keys choose the previous or next segment.

Phone portrait 390 × 844: top bar 72 high, place pill at 131, 16. Panel 370 × 762 at 10, 72. The kicker "Communication Skills" is not shown. Title Switzer 14 / 20 at y 110, centred. Scene 370 × 580 at 10, 141; the orbits are drawn much smaller so all five fit the width: from the inside out 136 × 117 at 127, 367 · 170 × 146 at 110, 354 · 203 × 174 at 94, 341 · 236 × 203 at 77, 329 · 270 × 232 at 60, 316. Planet diameters 20 to 33 (01 is 33 at 281, 474; 03 is 27 at 266, 349 with a ring 47 × 38; 07 is 23 at 101, 492 with a ring 52 × 47). Planet numbers 14 px (17 on ready planets). Centre text 150 wide centred on 195, 423: label 13 / 18, name Switzer 14 / 20, status 13 / 18. Start button 190 × 54 at 100, 724; hint at 98, 788.
Note: on the phone the numbers are larger than the pale planets they sit on, and the middle text ("Ask Again", "0 of 3 stages done") touches the numbers 02 and 06 on the inner orbit.

Phone landscape 844 × 390: top bar 48 high (place pill 128 × 36 at 358, 6). Panel 832 × 336 at 6, 48, corner radius 18, split in two columns. Left column 549 wide: the scene, 549 × 336 at 6, 48, drawn as desktop at 55% (orbits from 164 × 141 at 199, 142 to 327 × 284 at 117, 88; planet diameters 24 to 41; centre text 148 wide centred on 281, 207 with label 12 / 16, name Switzer 14 / 20, status 12 / 16). Right column 283 wide from x 555, left aligned: kicker Outfit 14 / 20 at y 66, title Switzer 14 / 20 at y 89; at the bottom the Start button 160 × 54 at 555, 286 and the hint at 555, 350.

#### Segments, first visit: auto-start countdown

Only on the first visit in a browser session, and not when the device asks for reduced motion. 1.2 s after the page opens, the button starts to fill with green from the left and the hint counts down. After 5 s Segment 3 opens by itself (the same as pressing Start).

Differences from "at rest": inside the Start button a #2FAE62 rectangle grows from the left edge (84 wide when the hint says 3); the hint reads "Opening Segment 3 in 5… tap anywhere to stay." and the number counts 5, 4, 3, 2, 1 (hint is 273 wide, at 584, 844).

A tap anywhere outside the button, the Escape key or choosing a planet stops the countdown: the green fill disappears at once and the hint goes back to "Tap a planet to look at a segment."

#### Segments, a ready segment chosen

| Chosen | Label | Name | Status with nothing done | Button |
|---|---|---|---|---|
| Segment 3 | "Segment 3" | "Ask Again" | "0 of 3 stages done" | "Start" |
| Segment 7 | "Segment 7" | "Meet Meera" | "0 of 7 stages done" | "Start" |

With progress saved the status counts the finished stages ("1 of 3 stages done", "7 of 7 stages done") and the button label becomes "Continue" while some but not all stages are done, and "Open" when all are done. The play icon stays; it sits 10 to the right of the label, and the label and icon stay centred in the 190-wide pill.

#### Segments, a "coming soon" segment chosen

For segments 1, 2, 4, 5, 6, 8, 9 and 10. Measured with Segment 1 chosen: its planet is 91 across (122%) with fill #FDE8B0 and number #4A4F5C. Centre text: label "Segment 1", name "Segment 1", status "Coming soon". The button is disabled: fill #E3E6EB, lip #CFD3DA, label "Coming soon" #9AA0AB at 656, 797, play icon #9AA0AB. The hint is unchanged. The other seven read the same with their own number in the label and the name ("Segment 2" … "Segment 10").

#### Segments, leaving (Start pressed)

1. The three middle lines rise 8 and fade out.
2. The big number of the chosen segment ("03" or "07", Home/Big number, 104 × 122 centred on 720, 456) pops in from 40% size, while the orbits sweep round fast.
3. A black circle grows from the middle of the orbits until it covers the whole screen: this is the `Launch cover` (see below), with the kicker "Segment 3" and the title "Ask Again" (or "Segment 7", "Meet Meera") rising into place.
4. The segment's learning path opens with the cover still up; there the words drift up and the cover lifts into the top bar.

With reduced motion the path opens at once, with no cover.

### Launch cover on these pages

The `Launch cover` is one black layer over the whole window, with a kicker, a title and (inside Stage 1 only) a row of dots. Measured layer tree, desktop 1440 × 900:

- **Launch cover** (frame) · 0, 0 · 1440 × 900 · auto layout vertical, gap 14, centred both ways · fill #000000 · above everything, including the top bar
  - **Kicker** (text) · centred, y 383 · 19 high · Outfit 12 / 16, weight 400, #A3A7B1, centred
  - **Title** (text) · centred, y 416 · 82 high · Switzer 14 / 20, weight 400, #FFFFFF, centred
  - **Dots** (frame) · auto layout horizontal, gap 8 · 6 below the usual gap · empty (0 high) on the home page and the learning paths

With dots (inside Stage 1), the three rows sit at y 379 (kicker), 412 (title) and 513 (dots): each dot is 8 × 8, corner radius 99, #3A3D45; a finished situation's dot is #C6F1D5; the current one is a white pill 28 × 8 that stretches to 40 × 8 while the cover is up.

Title size: 14 / 20 at every frame size. At phone landscape the kicker is at y 137 and the title at y 170; at phone portrait the kicker is at y 374 and the title at y 407.

| Where | Trigger | Kicker | Title | Dots |
|---|---|---|---|---|
| Home → Segment 3 path | Start (or the countdown ending) with Segment 3 chosen | "Segment 3" | "Ask Again" | none |
| Home → Segment 7 path | Start with Segment 7 chosen | "Segment 7" | "Meet Meera" | none |
| Path → a stage | "Start", "Practise again" or "Start over" in the stage card | "Stage N" (the stage's number, "Stage 1" … "Stage 7") | the stage's name, as in the lists of stages below | none |
| Stage 1, introduction → bus | Start | "Ask Again · Situation 1 of 3" | "On the bus" | white pill, grey, grey |
| Stage 1, bus → market | Next | "Ask Again · Situation 2 of 3" | "At the market" | mint, white pill, grey |
| Stage 1, market → phone | Next | "Ask Again · Situation 3 of 3" | "On the phone" | mint, mint, white pill |
| Stage 1, phone → wrap-up | Continue | "Ask Again" | "Wrap-up" | mint, mint, mint |

How it moves: the black grows as a circle from the middle of the button that was pressed (on the home page, from the middle of the orbits) until it covers the screen; the kicker and title rise 26 into place and fade in. When the destination is another page, that page opens with the cover already up; the words then drift up 28 and fade, and the black slides up until only the top bar's height is left, where it becomes the top bar. Inside Stage 1 the same happens without a page change. Timings are in the motion tables.

### All the words

- Top bar: "Segments"
- Head: "Communication Skills" · "Choose your segment"
- Planet numbers: "01" "02" "03" "04" "05" "06" "07" "08" "09" "10"
- Middle, ready: "Segment 3" / "Ask Again" · "Segment 7" / "Meet Meera" · "0 of 3 stages done" (the numbers change; "stage" is singular only when a segment has one stage)
- Middle, coming soon: "Segment 1" (… "Segment 10") twice, then "Coming soon"
- Button: "Start" · "Continue" · "Open" · "Coming soon"
- Hint: "Tap a planet to look at a segment." · "Opening Segment 3 in 5… tap anywhere to stay." (5 counts down to 1)
- Big number: "03" or "07"
- Launch cover: "Segment 3" / "Ask Again" · "Segment 7" / "Meet Meera"

### Motion

| What | When | How long | Easing |
|---|---|---|---|
| Orbits sweep into place from a little way round | Page opens | 1.8 s | Strong ease out |
| Kicker and title rise 12 and fade in, one after the other (0.06 s apart) | Page opens | 0.5 s | Ease out |
| Scene grows from 90% and fades in | Page opens | 0.6 s | Ease out |
| Button and hint rise 14 and fade in (0.06 s apart) | 0.35 s after the page opens | 0.45 s | Ease out |
| Whole system turns clockwise; moons circle (one turn in about 5.7 s); stars drift | Always | Endless | Linear |
| Glow on ready planets pulses | Always | 2.6 s loop | Ease in-out |
| Planet grows to 110% (hover) or 122% (chosen, coming soon) | Hover / choose | About 0.3 s | Eases towards the size |
| Orbits get a push round | A planet is chosen | 0.6 s | Overshoot (back out) |
| Middle lines rise 8 and fade in (0.04 s apart) | A planet is chosen | 0.3 s | Ease out |
| Green fill grows across the button; hint counts down | First visit, 1.2 s after opening | 5 s | Linear |
| Middle lines rise 8 and fade out (0.03 s apart) | Start | 0.18 s | Ease out |
| Big number pops from 40% | 0.18 s after Start | 0.45 s | Overshoot |
| Orbits sweep round | 0.18 s after Start | 0.9 s | Ease in-out |
| Launch cover circle grows from the middle of the orbits | 0.6 s after Start | 0.55 s | Ease in |
| Kicker and title rise 26 and fade in (0.07 s apart) | 0.97 s after Start | 0.45 s | Ease out |
| Next page opens | About 1.5 s after Start | | |

### How the screens connect

| From | What the learner does (or what ends) | To |
|---|---|---|
| Segments | Taps a planet, or uses the arrow keys | Segments with that segment chosen |
| Segments, first visit | Waits 5 s | Segment 3 learning path, through the launch cover |
| Segments, first visit | Taps anywhere else, or presses Escape | Segments, at rest |
| Segments, Segment 3 chosen | Start / Continue / Open | Segment 3 learning path, through the launch cover |
| Segments, Segment 7 chosen | Start / Continue / Open | Segment 7 learning path, through the launch cover |
| Segments, a coming-soon segment chosen | Button is disabled | — |

### Pictures and sounds used

None. The scene is drawn by the page; there are no picture or sound files.
Not measured: the exact places of the star specks (random on every visit).

## 8. Learning path (Segment 3 and Segment 7)

The map of one segment: a winding line of round stage buttons, top to bottom, ending at a "Finish" stop with a cup. The learner sees which stages are done, which is next and which are still locked, picks a stop to read about it in a card, and starts the stage from that card. Stages are done in order: the first stage not finished yet is "next"; the ones after it are locked until it is finished; a finished stage can always be opened again.

Page addresses: `segment-3/path.html` and `segment-7/path.html`. Both pages share one design; only the stages and the "Word library" link differ. Dev menu: "Segment 3 · Learning path" and "Segment 7 · Learning path", no jump ids.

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
| Text style Path/Title | Switzer 14 / 20, weight 400, #FFFFFF | "Your learning path" |
| Text style Path/Stage name | Switzer 14 / 20, weight 400, #16181D | Name in the stage card (28 at phone landscape, 26 at phone portrait) |
| Text style Path/Stop name | Switzer 13 / 18, weight 400| Name beside a stop (13 / 18 at phone landscape, 12 / 16 at phone portrait) |
| Text style Path/Stop number | Switzer, weight 400 | Number on a stop: 33 on an 88 stop, 36 on a 96 stop, 29 on 76, 32 on 84 |

### Components this page adds

**`Path/Stage button`** — the round stop. A flat circle (the face) on a solid lip, wrapped by a 5 px ring. Build it from four circles, bottom to top: ring, lower (diameter d + 10, 8 lower than the face) · ring, upper (diameter d + 10, centred on the face) · lip (diameter d, 8 lower than the face) · face (diameter d). In shadow terms: drop shadow x 0, y 8, blur 0, spread 0 in the lip colour; then x 0, y 0, spread 5 and x 0, y 8, spread 5 in the ring colour. The whole thing is d + 10 wide and d + 18 high. The content (number or icon) is centred on the face.

| Variant | Diameter d (desktop / phones) | Face | Lip | Ring | On the face |
|---|---|---|---|---|---|
| Next | 96 / 84 | #1D1F25 | #000000 | #CDEEDA | Stage number, #FFFFFF, 14 / 20; a `Path/Start flag` above |
| Done | 88 / 76 | #2FAE62 | #1F8A4A | #CDEEDA | Stage number, #FFFFFF, 14 / 20; a tick badge at the lower right |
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

Note: no stage in either segment is marked "coming soon" today; that variant comes from the style rules. Not measured: the coming-soon and open variants on a real page.

Drawings on the face (all on a 24 × 24 grid, scaled to half the face's diameter):

- **Star**: a five-pointed star, filled, with a 2.6 stroke in the same colour and round joins, so the points are soft. It spans about 3 to 21 across and 3.5 to 20 down.
- **Cup (trophy)**: a filled bowl with a flat top (7.5 to 16.5 across, top at 4) and a round bottom reaching 13.3; a small open handle on each side (stroke 2, round ends) curving from the rim down to the bowl; a short stem (stroke 2.8, from 13.6 to 17.2) and a flat base line (8.3 to 15.7 across at 19.4, stroke 2.8, round ends).
- **Tick badge** (done only): a white circle 30 × 30 with a 3 px ring #2FAE62 outside it, overlapping the lower right of the stop: its left edge is 24 from the face's right edge and its top is 18 above the face's bottom (on an 88 stop: x + 64, y + 70). Inside, a tick 19 across, stroke #1F8A4A about 3, round ends and joins (short stroke down to the right, long stroke up to the right).

**`Path/Start flag`** — the label over the next stop. 65 × 31, fill #FFFFFF, corner radius 12, padding 6 / 14, text "Start" Outfit 12 / 16, weight 400, #1F8A4A. A 2 px outline #E1E4EA and a 3 px lip of the same colour under it (shadows: spread 2; and x 0, y 3, spread 2). A pointer under the middle: a 12 × 12 white square turned 45°, half below the flag, with a 2 px edge #E1E4EA on its two lower sides. The flag is centred over the stop, its bottom 18 above the top of the face.

**`Path/Stop label`** — the words beside a stop, 200 wide (132 at phone landscape, 104 at phone portrait), 24 from the face (16 on phones), centred on the face's height. Stops swing left and right down the page; the label is on the outer side of each bend: to the right of the stop (left aligned) for stops 1, 3, 4, 6, 7, and to the left (right aligned) for stops 2, 5 and 8. Three lines:
- "Stage N" · Outfit 12 / 16, weight 400, #6A7080
- the stage name · Path/Stop name, #16181D, 2 above and 3 below
- the time, as written at the end of the stage's fact line, in lower case ("about 7 minutes") · Outfit 12 / 16, weight 400, #6A7080

| Variant | What changes |
|---|---|
| Next, done | As above |
| Locked | Small lines #9AA0AB, name #8B919C |
| Coming soon | Only "Stage N", #9AA0AB |
| Finish | Only "Finish", Switzer 12 / 16, weight 400, #9AA0AB |
| Finish complete | "Finish" in #8A5A00 |

**`Path/Trail`** — the line that joins the stops, behind them. A dotted line: round dots 7 across, one every 17, along a smooth S-curve from the centre of each face to the centre of the next (each curve leaves one stop straight down and arrives at the next straight down). All dots #D3D7DF; on top, the part from the first stop to the "next" stop (or to the finish stop when everything is done) is #2FAE62. With nothing done there is no green part.

**`Path/Header card`** — the dark card: fill #1D1F25, corner radius 22, drop shadow x 0, y 4, blur 0, #000000, padding 22 / 26 / 24. Auto layout vertical: the segment ("Segment 3" or "Segment 7") Outfit 12 / 16, weight 400, #A3A7B1 · 2 below it the title "Your learning path", Path/Title · 18 below, the progress row · on Segment 7 only, 14 below, the `Path/Word library link`.

**`Path/Progress pips`** — the progress row: auto layout horizontal, gap 14: a row of pips that fills the space, then the count. One pip per stage, all the same width, 8 high, corner radius 99, 5 apart. Done #2FAE62, the next one #FFFFFF, the rest #3A3D45. Count: "N of M stages done", Outfit 12 / 16, weight 400, #C9CCD3, no wrap. At desktop the pip row is 260 wide: seven pips of 33 on Segment 7, three pips of 83 on Segment 3.

**`Path/Word library link`** — Segment 7 only. A pill 143 × 44, fill #2B2E36, corner radius 99, drop shadow x 0, y 3, blur 0, #000000, auto layout horizontal, gap 8, padding 0 / 16 / 0 / 14. Icon 18 × 18, #FFFFFF, stroke 2.4, round: a closed book seen from the front (an upright rectangle whose left side curls into a spine at the bottom, with one short line near the top for the title). Text "Word library" Outfit 12 / 16, weight 400, #FFFFFF. Hover: fill #353943. It opens Segment 7 Stage 4 at its word library, with no launch cover.

**`Path/Stage card`** — the white card about the chosen stop. Fill #FFFFFF, corner radius 22, padding 26 / 26 / 28, drop shadows x 0, y 1, blur 2, #101828 5% and x 0, y 12, blur 24, spread −18, #101828 35%. Auto layout vertical:
- **Label row**, auto layout horizontal, gap 10: "Stage N" Outfit 12 / 16, weight 400, #6A7080, then a state word with a 2 px vertical divider #E1E4EA on its left and 10 of space after the divider, Outfit 12 / 16, weight 400
- 6 below: **Name**, Path/Stage name
- 10 below: **Description**, Outfit 13 / 18, weight 400, #3D4250
- 18 below: **Facts**, a row that wraps (6 between rows), Outfit 12 / 16, weight 400, #16181D; each fact has 14 of space each side and a 2 px divider #E1E4EA on its left, except the first, which starts at the card's edge with no divider
- 24 below: **Actions**, auto layout horizontal, gap 18
- or 18 below the facts: **Locked line** (`Path/Locked line`)

| Variant | State word | Actions |
|---|---|---|
| Next | "Up next", #1F8A4A | "Start": instance of `Button/Primary`, full width, 56 high, fill #1D1F25, lip x 0, y 4 #000000, Outfit 13 / 18, weight 400, #FFFFFF, no icon |
| Done | "Done", #1F8A4A | "Practise again": the same button, taking the space left (293 wide at desktop); then the text link "Start over", Outfit 12 / 16, weight 400, #6A7080, underlined (3 below the text), 44 high |
| Locked | "Locked", #6A7080 | No button. A `Path/Locked line` instead |
| Coming soon | "Not open yet", #6A7080 | None |
| Finish | no state word; the label row reads "The end of this segment" | None; name "Finish"; description "Finish every stage to complete this segment." |
| Finish complete | as finish | None; description "You have finished every stage in this segment." |

Button states: hover fill #2A2D35; pressed 90% brightness (the lip stays); focus outline 3 px #3557C5, offset 2.

**`Path/Locked line`** — why a locked stage has no button. A row, fill #F1F2F5, corner radius 14, padding 12 / 14, auto layout horizontal, gap 10, centred: the star icon 22 × 22 in #AFB4BD, then text Outfit 12 / 16, weight 400, #5D6470. For the stage straight after the next one: "Finish Stage N to open this stage." (N is the number of the next stage). For every later stage: "Finish the stages before this one to open it."

### The stages

Segment 3 ("Segment 3" in the header card):

| Stop | Name | Description | Facts in the card | Time beside the stop | Opens |
|---|---|---|---|---|---|
| 1 | "Ask Again" | "One line that helps when you miss what someone says: on the bus, at the market and on the phone." | "3 situations" · "About 10 minutes" | "about 10 minutes" | Segment 3 Stage 1 |
| 2 | "The Senior’s Directions" | "A short story: Ananya asks a senior the way to registration. Does she guess, or ask again?" | "Story" · "About 4 minutes" | "about 4 minutes" | Segment 3 Stage 2 |
| 3 | "Find Room 12" | "A listening game: hear the Senior’s directions and guide Ananya through the corridors to Room 12." | "Game" · "About 3 minutes" | "about 3 minutes" | Segment 3 Stage 3 |
| 4 | "Finish" | "Finish every stage to complete this segment." / "You have finished every stage in this segment." | — | — | — |

Segment 7 ("Segment 7" in the header card):

| Stop | Name | Description | Facts in the card | Time beside the stop | Opens |
|---|---|---|---|---|---|
| 1 | "Meet Meera" | "Ananya asks a stranger the way to Room 12, asks her to speak slowly, says it back and makes a friend." | "Story with speaking practice" · "About 7 minutes" | "about 7 minutes" | Segment 7 Stage 1 |
| 2 | "Ask Before You Guess" | "At the chemist, on the bus, at the bank and at the station, people speak fast. Ask them, hear it slowly, then pick the detail." | "4 places" · "Listening and asking" · "About 10 minutes" | "about 10 minutes" | Segment 7 Stage 2 |
| 3 | "Speak in the Gap" | "Three short calls: a clinic, a shop and a neighbour. Ask for what you missed, listen, then say it back. Afterwards, hear your call and a model." | "3 calls" · "Speaking in turns" · "About 10 minutes" | "about 10 minutes" | Segment 7 Stage 3 |
| 4 | "Words Around the Word" | "Five sentences, each with one new word. Look at the words around it, choose what it means, and check that it fits. Then keep the ten-word library." | "5 sentences" · "Guessing from clues" · "About 8 minutes" | "about 8 minutes" | Segment 7 Stage 4 |
| 5 | "Say It Another Way" | "When someone does not understand you, saying it louder does not help. Choose better replies in two conversations, then tell an auto driver where you want to go, your own way." | "2 conversations and your turn" · "About 9 minutes" | "about 9 minutes" | Segment 7 Stage 5 |
| 6 | "Join Your Ideas" | "and, but, because: three small words. Listen to Sana’s voice message, find the four joining words and what each one does, then say two ideas as one sentence." | "Listening and speaking" · "About 8 minutes" | "about 8 minutes" | Segment 7 Stage 6 |
| 7 | "Write It Joined" | "Chat with Sana in writing. Reply in one sentence each time, joining your ideas with the word shown, then compare your four replies with examples." | "4 written replies" · "About 10 minutes" | "about 10 minutes" | Segment 7 Stage 7 |
| 8 | "Finish" | as Segment 3 | — | — | — |

### Screens

#### Learning path, some stages done (Segment 7, Stages 1 and 2 done)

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

Phone portrait 390 × 844: one column, 342 wide at x 24 (panel padding 16 top, 14 each side, 80 bottom). The back button keeps its word "Segments" (96 × 44 at 12, 14); place pill at 131, 16. Header card 342 × 194 at 24, 88, with the same contents (seven pips of 19, count "2 of 7 stages done", "Word library"). There is no side card: the route starts straight under the header card, 72 below it. Stops are smaller: 76 (next 84), numbers 29 (32), stars and cups 38; centre line x 195, offsets −38, +38, −6; each stop 130 below the one before. Faces: stop 1 at 119, 354 · stop 2 at 195, 484 · stop 3 (next) at 147, 614 · and, after the card, stop 4 at 119, 1143 · stop 5 at 195, 1273 · stop 6 at 151, 1403 · stop 7 at 119, 1533 · finish at 195, 1663. Labels are 104 wide, 16 from the face, name 14 / 20, and wrap ("Ask Before You Guess" and "about 10 minutes" take two lines each). The chosen stop's `Path/Stage card` opens under that stop, 28 below it and full width (342 × 363 at 24, 734 for stop 3: name 14 / 20, description 14 / 20 on four lines, the third fact wraps to a second row, Start 290 × 56), pushing the later stops down. Tapping the chosen stop again closes its card.
Note: on the phone the "Start" flag overlaps the lower left of the ring of the stop above it.

Phone landscape 844 × 390: the same one-column layout as the phone portrait, 520 wide at x 162 (the column is at most 560 wide, centred). Top bar 48 high (back 96 × 40 at 14, 4; place pill 129 × 36 at 358, 6); panel 832 × 336 at 6, 48, corner radius 18. Header card 520 × 194 at 162, 64 (seven pips of 44). Stops 76 (next 84); centre line x 422, offsets −43, +43, −7; labels 132 wide with the name at 14 / 20. Card under the chosen stop 520 wide (name 14 / 20, description 14 / 20 on three lines, all three facts on one row). Only about 290 of the height shows at a time, so when the page opens it scrolls to put the next stop in the middle.

#### Learning path, nothing done

Segment 7: pips white, then six #3A3D45; count "0 of 7 stages done". Stop 1 is next and chosen: face 354, 180, 96 × 96, "1", flag "Start" at 370, 131, label at 474, 196. Stops 2 to 7 are locked: faces at 467, 330 · 404, 472 · 358, 614 · 467, 756 · 404, 898 · 358, 1040; finish at 467, 1182. The trail is all grey. Card (440 × 298 at 822, 324): "Stage 1" / "Up next" · "Meet Meera" · the description on two lines · "Story with speaking practice" · "About 7 minutes" · "Start" (388 × 56 at 848, 538).

Segment 3: the header card is 440 × 136 (no "Word library"), three pips of 83 (white, grey, grey), count "0 of 3 stages done". The card starts at y 266 (440 × 298): "Stage 1" / "Up next" · "Ask Again" · description on two lines · "3 situations" · "About 10 minutes" · "Start" (at 848, 480). Stops: 1 next at 354, 180 · 2 locked at 467, 330 (label left, "Stage 2" / "The Senior’s Directions" on two lines / "about 4 minutes") · 3 locked at 404, 472 ("Stage 3" / "Find Room 12" / "about 3 minutes") · finish at 358, 614 with its label "Finish" on the right. The whole route fits the panel without scrolling.

#### Learning path, a locked stage chosen

The learner taps a grey stop. Its ring turns #CFD4DC. The card (Segment 7, Stages 1 and 2 done, Stage 4 chosen; 440 × 337 at 822, 324):

- "Stage 4" then "Locked" (#6A7080)
- "Words Around the Word"
- the description on three lines
- facts on two rows: "5 sentences" · "Guessing from clues" on the first row, "About 8 minutes" on the second
- no button; instead a `Path/Locked line` 388 × 46 at 848, 587: star at 862, 599 and "Finish Stage 3 to open this stage."

With Stage 5, 6 or 7 chosen the line reads "Finish the stages before this one to open it." (Stage 5's card is 440 × 333; its description takes four lines.)
Note: when the facts wrap, the fact that starts the second row keeps its left divider and its 14 of space, so "About 8 minutes" starts 16 in from the card's text edge with a short rule at the edge.

#### Learning path, a finished stage chosen

The learner taps a green stop. Its ring turns #A9E2BF (the next stop's ring goes back to #CDEEDA). Card for Segment 7 Stage 1 (440 × 298 at 822, 324): "Stage 1" then "Done" (#1F8A4A) · "Meet Meera" · description · facts · actions at y 538: "Practise again" (293 × 56 at 848, 538) and the text link "Start over" (77 × 44 at 1159, 544).

"Practise again" opens the stage. "Start over" first removes the stage's "done" mark, then opens the stage; both go through the launch cover.

#### Learning path, the finish stop chosen

Card (440 × 152): "The end of this segment" · "Finish" · "Finish every stage to complete this segment." The stop's ring turns #CFD4DC. No button.

#### Learning path, everything done

Every stage stop is green with a tick, all pips are green, the count reads "7 of 7 stages done" (Segment 3: "3 of 3 stages done"), the whole trail is green, and the finish stop is chosen when the page opens: gold face #FDE8B0 on lip #E2BD5C with ring #F6DC93, cup and the word "Finish" in #8A5A00. The card reads "The end of this segment" · "Finish" · "You have finished every stage in this segment." There is no "Start" flag anywhere. All stops are 88 (142 apart): on Segment 7 the finish face is at 467, 1174 in the page (the view scrolls to show it); on Segment 3 the faces are at 358, 180 · 467, 322 · 404, 464 and the gold finish at 358, 606.

#### Learning path, a stage just finished

When the learner comes back from a stage they have just finished, that stage's stop (now green) is the chosen one and its card shows "Done". After 0.6 s confetti bursts from that stop: 46 small pieces, 6 to 12 across, squares with 2 px corners and some circles, in #C6F1D5, #F3D3F6, #FDE8B0, #D3EEFA, #FBD0E3, #2FAE62 and #16181D; they fly out 70 to 220 in every direction, turn, then fall and fade. After 1.6 s the next stop becomes the chosen one and its card ("Up next", "Start") slides in. Nothing happens with reduced motion except the choice of the stop.

### All the words

- Top bar: "Segments" · "Learning path"
- Header card: "Segment 3" or "Segment 7" · "Your learning path" · "0 of 3 stages done" / "0 of 7 stages done" (numbers change) · "Word library" (Segment 7)
- Flag: "Start"
- Beside the stops: "Stage 1" … "Stage 7", the stage names and times from the lists of stages, "Finish"
- Card labels: "Stage 1" … "Stage 7" · "Up next" · "Done" · "Locked" · "Not open yet" · "The end of this segment"
- Card names, descriptions and facts: as in the lists of stages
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
| Segment 7 header card | "Word library" | Segment 7 Stage 4, word library view |
| A stage | Finishes it and comes back | Learning path with that stop just finished (confetti, then the next stop) |

### Pictures and sounds used

None. Every drawing on this page (star, cup, tick, book) is an icon described above.

## 9. Segment 3 · Stage 1 · Ask Again

The learner practises one line, "Sorry, could you say that again?", in three everyday situations: on a bus, at a market and on the phone. In each one the narrator sets the scene, someone speaks too fast or unclearly, the learner chooses to ask again or to guess, hears what the narrator thinks of the choice, says the line aloud (recording is optional and stays on the device), and then hears the reply clearly. Nothing is scored.

Page address: `segment-3/index.html`.

Top bar (instance of `Shell/Top bar`): at the left an instance of `Shell/Back button` (86 × 44 at 28, 14: a chevron pointing left, 20 × 20, then "Back") and a round outlined button for the screens menu (44 × 44 at 124, 14, transparent with an inner 1.5 px outline #FFFFFF 24%, icon of three horizontal lines 20 × 20, hover fill #FFFFFF 8%); in the middle an instance of `Shell/Place pill` (129 × 40 at 655, 16: a solid speech-bubble icon 20 × 20, then "Ask Again"; it goes to the learning path); at the right an instance of `Shell/Status pill` (99 × 30 at 1313, 21): "0 of 3 done", where the number is #FFFFFF weight 500 and the rest #C9CCD3 weight 400, Outfit 12 / 16. The number is how many situations are finished.

Back goes to the learning path from the introduction, to the introduction from the bus, to the situation before from the market and the phone, and to the phone situation from the wrap-up.

### Colours and styles this stage adds

| Name | Value | Where it is used |
|---|---|---|
| Stage accent | #3557C5 (lip #2C48A8) | Sound bars in the "Listen" bar, the speaker button while a sound plays, focus outline |
| Round button ink / lip | #1D2433 / #D5D9E0 | Icon and lip of the round buttons |
| Question chip | #F3D3F6 with #8A4FB0 | Round chip with the question mark in the question card |
| Option stroke | #E1E4EA (hover #C4C9D4) | Outline and lip of an option |
| Right green | #136C3E on #DCF6E6, edge #BFE5CC, lip #0B4126 | Right option, "That’s it!" sheet, its badge and button |
| Answer wash | #F2FBF5 | The right option shown after a wrong choice (dashed outline) |
| Fix amber | #A3610C on #FDF2DF, edge #F1CF9A, lip #6E4108 | Chosen "Guess" option, "Not quite" sheet, its badge and button, the missing-audio notice |
| Record red | #E2262D, lip #A3151B | Microphone button while recording |
| Learner bubble (phone portrait only) | #ECE9FB | The learner's line when shown under the picture |
| Transcript edge | #E7E9EE | 1 px edge of the transcript and the screens menu |
| Text style S3-1/Phrase | Switzer 14 / 20, weight 400, #16181D | The narrator's phrase bubble, "Well done!" |
| Text style S3-1/Speech | Outfit 13 / 18, weight 400, #16181D | Speech bubbles in the scenes |
| Text style S3-1/Question | Switzer 13 / 18, weight 400, #16181D | "Do you guess, or ask?" |

### Components this stage adds

Sizes are for the desktop stage frame (1400 × 788). Everything inside the frame shrinks with the frame's width down to fixed minimums; phone sizes are given with each screen.

**`S3-1/Hero start`** — the big Start on the introduction. A pill 200 × 89, fill #1D1F25, corner radius 99, drop shadow x 0, y 6, blur 0, #000000; auto layout horizontal, gap 18, padding 12 / 42 / 12 / 12. A white disc 64 × 64 with a play triangle 30 × 30 #000000 (set 6% right of centre), then "Start" Outfit 14 / 20, weight 400, #FFFFFF.

| State | What changes |
|---|---|
| Locked (narration still playing) | Fill #E3E6EB, lip #CFD3DA, "Start" and the triangle #9AA0AB, disc stays white |
| Ready | As above; a 3 px white ring pulses out of the disc (to 170% size, 55% → 0% opacity) |
| Hover | Fill #2A2D35 |
| Pressed | 90% brightness |
| Focus | Outline 3 px #3557C5, offset 2 |

**`S3-1/Listen gate`** — "Tap to listen": instance of `Button/Primary`, big: 213 × 62, padding 11 / 31, gap 8, lip y 4; play triangle 25 × 25, then "Tap to listen" Outfit 13 / 18, weight 400, #FFFFFF. Disabled look (fill #E3E6EB, lip #CFD3DA, #9AA0AB) for the moment before the narrator's pictures have loaded.

**`S3-1/Phrase bubble`** — the narrator's bubble: 476 × 137, fill #FFFFFF, corner radius 28, padding 24 / 31, drop shadows x 0, y 1, blur 2, #101828 6% and x 0, y 8, blur 17, spread −10, #101828 30%. Text S3-1/Phrase, centred, two lines: "Sorry, could you / say that again?". Tail: a white 21 × 21 square with 3 px corners, turned 45°, half outside the left edge, its top 47 below the bubble's top.

**`S3-1/Speech bubble`** — what the learner and the other person say in a scene. Fill #FFFFFF, corner radius 22, padding 13 / 20, the same shadows as the phrase bubble, text S3-1/Speech centred. Tail as above (21 × 21, turned 45°, half outside). Variants by where the tail is: right side, left side, bottom, top (places are given per situation).

**`S3-1/Listen bar`** — "Listen to …": a white bar 60 high, corner radius 22, padding 12 / 21, auto layout horizontal, gap 11, drop shadows x 0, y 1, blur 2, #101828 5% and x 0, y 4, blur 10, spread −6, #101828 8%. Four sound bars, each 7 wide with fully round ends, #3557C5, 5 apart, centred in a 43 × 36 box: 15 high at rest; while a sound plays each one grows to 36 and back, one after the other. Then the text, Outfit 12 / 16, weight 400, #16181D.

**`S3-1/Round button`** — instance of `Button/Round icon`: 51 × 51, fill #FFFFFF 94%, drop shadow x 0, y 3, blur 0, #D5D9E0, icon 25 × 25 #1D2433.

| Variant | Icon | Notes |
|---|---|---|
| Replay | A circular arrow: an open ring (stroke 2.6, round ends) with a solid triangle arrowhead at the upper right | Bottom left of the frame |
| Transcript | A rounded rectangle outline with two short lines inside, like a caption card | Top right of the frame |
| Speaker | A solid loudspeaker with two curved sound waves | Top right, to the right of Transcript; only while listening and deciding |

| State | What changes |
|---|---|
| Default | As above |
| Playing (speaker only, while any sound plays) | Fill #3557C5, lip #2C48A8, icon #FFFFFF |
| Disabled | 50% opacity |
| Pressed | 90% brightness |
| Focus | Outline 3 px #3557C5, offset 2 |

**`S3-1/Question card`** — 560 × 177, fill #FFFFFF, corner radius 28, padding 16 / 18 / 20, auto layout vertical, gap 12, drop shadows x 0, y 1, blur 2, #101828 6% and x 0, y 17, blur 34, spread −17, #101828 35%.
- Head row, gap 10: a round chip 33 × 33 #F3D3F6 with a question-mark icon 19 × 19 #8A4FB0 (drawn with a 3 px round line and a dot) · "Your choice" Outfit 12 / 16, weight 400, #16181D · at the far right "1 of 3" Outfit 12 / 16, weight 400, #6A7080
- Question: S3-1/Question, "Do you guess, or ask?"
- Two `S3-1/Option` side by side, each 255 × 55, 14 apart

**`S3-1/Option`** — 255 × 55, fill #FFFFFF, stroke 2 px #E1E4EA, corner radius 16, drop shadow x 0, y 4, blur 0, #E1E4EA; auto layout horizontal, gap 10, centred, padding 14 / 8. Icon 21 × 21 #6A7080, then the label Outfit 13 / 18, weight 400, #16181D. Icons: "Ask again" has the question mark; "Guess" has a small person shrugging (a round head, a block body, and both arms as one line curving up and out at the sides).

| State | What changes |
|---|---|
| Default | As above |
| Hover | Stroke and lip #C4C9D4 |
| Pressed | Lip #C4C9D4, 90% brightness |
| Focus | Outline 3 px #3557C5, offset 2 |
| Right ("Ask again" chosen) | Fill #DCF6E6, stroke and lip #136C3E, label and icon #136C3E |
| Wrong ("Guess" chosen) | Fill #FDF2DF, stroke and lip #A3610C, label and icon #A3610C |
| Answer ("Ask again" after "Guess" was chosen) | Fill #F2FBF5, stroke 2 px dashed #136C3E, lip #BFE5CC, label and icon #136C3E |
| Not chosen ("Guess" after "Ask again") | Unchanged; it can no longer be pressed |

**`S3-1/Feedback sheet`** — a band across the bottom of the frame, 1400 × 95, corner radius 28 at the top two corners only, padding 18 / 28, drop shadows x 0, y −1, blur 0 in the edge colour and x 0, y −18, blur 41, spread −21, #101828 40%. Inside, a row 1120 wide, centred, gap 18: a white badge circle 59 × 59 with a lip (x 0, y 4, blur 0, edge colour) holding an icon 34 × 34 · a text block: title Switzer 13 / 18, weight 400, then the line Outfit 12 / 16, weight 400, #16181D · an instance of `Button/Go` 135 × 53, "Practise it" Outfit 13 / 18, weight 400, #FFFFFF, lip y 4.

| Variant | Fill | Edge colour | Title | Badge icon | Button |
|---|---|---|---|---|---|
| Ask | #DCF6E6 | #BFE5CC | "That’s it!" #136C3E | A solid #136C3E circle with a white tick | Fill #136C3E, lip #0B4126 |
| Guess | #FDF2DF | #F1CF9A | "Not quite" #A3610C | A solid #A3610C circle with a white letter i | Fill #A3610C, lip #6E4108 |

**`S3-1/Mic button`** — a circle 64 × 64, fill #1D1F25, drop shadow x 0, y 5, blur 0, #000000, microphone icon 32 × 32 #FFFFFF (a solid capsule with a U-shaped holder, a stem and a foot).

| State | What changes |
|---|---|
| Default | As above |
| Recording | Fill #E2262D, lip #A3151B, icon becomes a solid rounded square (stop), and a 4 px red ring pulses out from the edge (to 150% size, fading) |
| Disabled (asking for permission, or no microphone support) | Fill #E3E6EB, lip #CFD3DA, icon #9AA0AB |
| Pressed | 90% brightness |

**`S3-1/Status pill`** — the line above the microphone row: fill #FFFFFF, corner radius 99, padding 7 / 17, Outfit 12 / 16, weight 400, #3D4250, one line, the same soft shadow as the listen bar. Centred on the frame, its bottom 14 above the row of buttons.

**`S3-1/Done card`** — 389 × 183, fill #FFFFFF, corner radius 28, padding 22 / 42 / 27, auto layout vertical, gap 10, centred, drop shadow x 0, y 13, blur 31, spread −18, #101828 35%. "Well done!" in S3-1/Phrase · "You practised asking again in three places." Outfit 12 / 16, weight 400, #3D4250 · a row, gap 13, 6 lower: "Learning path" (instance of `Button/Primary`, 149 × 44, Outfit 12 / 16, weight 400) and "Play again" (instance of `Button/Ghost`, 122 × 44).

**`S3-1/Notice`** — the missing-audio box: fill #FDF2DF, corner radius 16, inner stroke 2 px #F1CF9A, padding 11 / 13, auto layout vertical, gap 8, left aligned, at most 364 wide. Text Outfit 12 / 16, weight 400, #16181D, then an instance of `Button/Ghost`, small (40 high, padding 5 / 15, Outfit 12 / 16, weight 400, fill #E9EBEF, lip y 4 #C9CDD5).

**`S3-1/Transcript`** — the popup with the words of what is being said: fill #FFFFFF, corner radius 18, padding 14 / 17 / 17, drop shadow x 0, y 6, blur 16, spread −10, #101828 25% and a 1 px edge #E7E9EE. Text Outfit 12 / 16, weight 400, #3D4250, with the speaker's name in weight 500 #16181D at the start of each paragraph; 13 between paragraphs. A line that was hard to hear is folded: a small triangle, the speaker's name, then "hard to hear — show the words"; tapping it turns the triangle down and shows the words on the next line, 22 in from the left.

**`S3-1/Screens menu`** — the list that drops from the round menu button: 210 × 219, fill #FFFFFF, corner radius 18, padding 8, auto layout vertical, gap 2, drop shadows x 0, y 6, blur 16, spread −10, #101828 25%; a 1 px edge #E7E9EE; x 0, y 18, blur 40, spread −20, #101828 40%. Five rows, each 194 × 39, corner radius 12, padding 10 / 14, Outfit 12 / 16, weight 400, #16181D, left aligned. Row states: hover fill #EEF0F4; current screen fill #1D1F25 with #FFFFFF text.

### Screens

All screens share this frame (desktop):

- **Page** (frame) · 0, 0 · 1440 × 900 · fill #000000
  - **Top bar** (instance of `Shell/Top bar`) · as described above
  - **Panel** (instance of `Shell/Panel`) · 10, 72 · 1420 × 818 · padding 10
    - **Stage** (instance of `Shell/Stage frame`) · 20, 87 · 1400 × 788 · fill #F7F8FA · corner radius 22 · drop shadows x 0, y 1, blur 2, #101828 5% and x 0, y 4, blur 10, spread −6, #101828 8% · clips content · absolute children
      - **Picture** (image) · 20, 87 · 1400 × 788 · fills the frame
      - **Replay** (instance of `S3-1/Round button`, replay) · 41, 803 · 51 × 51
      - **Transcript** (instance of `S3-1/Round button`, transcript) · 1348, 106 · 51 × 51 (at 1287, 106 when the speaker button is shown; the speaker is then at 1348, 106)
      - the layers of the screen, listed under each screen below

#### Introduction (jump id `intro`)

The narrator stands at the left of a pale lilac room and explains the idea. Three steps.

**Step 1, tap to listen** — shown when the page has just opened and the browser has not been tapped yet.

- **Picture** (image) · the narrator's room: a soft lilac wall with a pale window-light pattern at the left
- **Narrator** (image, the narrator character, full figure cut-out) · 48, 154 · 732 × 732 · her box starts 28 from the frame's left edge, is 93% of the frame's height and hangs 12 below the frame's bottom edge (clipped). She faces the learner with her right hand open towards the left. She blinks and breathes, and her mouth follows the narration. The character itself is described in the narrator part of this file.
- **Tap to listen** (instance of `S3-1/Listen gate`) · 706, 434 · 213 × 62 · icon at 737, 452 · text at 770, 452 "Tap to listen"
- **Replay** · 50% opacity (disabled)
- **Transcript**

**Step 2, narration playing** — after the tap the narrator speaks (about 24 s in two parts).

- **Start** (instance of `S3-1/Hero start`, locked) · 706, 560 · 200 × 89 · disc at 718, 572 · "Start" at 800, 587
- When the second part of the narration starts (after about 18 s), the **Phrase bubble** pops out from its tail.

**Step 3, ready** — when the narration ends.

- **Phrase bubble** (instance of `S3-1/Phrase bubble`) · 706, 261 · 476 × 137 · text at 737, 284, 414 × 89 · "Sorry, could you say that again?"
- **Start** (instance of `S3-1/Hero start`, ready) · 706, 560 · 200 × 89

States: Replay plays the narration again from the start. Transcript opens the popup. Start plays the launch cover ("Ask Again · Situation 1 of 3", "On the bus") and opens the bus situation.

Phone portrait 390 × 844: top bar 72 high: back is a round 44 × 44 button with only the chevron at 12, 14; menu button at 66, 14; place pill at 130, 16; the status pill is not shown. Panel 370 × 762 at 10, 72, padding 8. The stage has no frame of its own here: the picture is a rounded card at the top, 354 × 199 at 18, 80, corner radius 16, with the soft shadow; everything the learner reads or taps sits below it on the panel. Narrator 185 × 185 at 25, 97 inside the picture. Replay 44 × 44 at 26, 88 (top left of the picture); Transcript 44 × 44 at 320, 88; icons 20. Phrase bubble under the picture, 338 × 87 at 26, 297, corner radius 16, padding 16 / 18, Switzer 14 / 20 centred, no tail. Start pinned to the bottom: 146 × 64 at 122, 742, disc 48, "Start" Outfit 14 / 20; "Tap to listen" in the same place, 52 high, Outfit 14 / 20.
Note: in the phone portrait the Start pill's lip is under 2 px, much thinner than at desktop.

Phone landscape 844 × 390: top bar 48 high: back 86 × 40 at 14, 4; menu 40 × 40 at 110, 4; place pill 129 × 36 at 357, 6; status pill 99 × 30 at 731, 9. Panel 832 × 336 at 6, 48, corner radius 18, padding 6. Stage frame 576 × 324 at 134, 54, as desktop at 41%, with these minimums: narrator 301 × 301 at 146, 82; phrase bubble 196 × 59 at 416, 125, corner radius 12, Switzer 14 / 20, tail 9; Start 120 × 54 at 416, 248, disc 40, Outfit 14 / 20; round buttons 44 × 44 with 20 icons (Transcript at 657, 62; Replay at 143, 326).

#### 1 · Bus conductor (jump id `0`), 2 · Market (jump id `1`), 3 · Phone call (jump id `2`)

The three situations use one set of seven screens. They are described in full for the bus; the table after them gives the pictures, words and places for the market and the phone.

**Screen A, context** — the narrator stands in the middle over the blurred scene and says where the learner is.

- **Picture** (image) · the scene, enlarged to 106% (1484 × 835 at −22, 64, so its soft edges fall outside the frame), blurred (15 px in the page; a layer blur of about 31 in Figma), 88% brightness, 85% saturation
- **Narrator** (image, the narrator character) · 389, 225 · 662 × 662 · centred on the frame, 84% of its height, hanging 12 below the bottom edge · drop shadow x 0, y 5, blur 8, #1F1B6B 16%
- **Listen bar** (instance of `S3-1/Listen bar`) · 586, 791 · 268 × 60 · bars at 607, 803 · text at 661, 811 "Listen to the situation…"
- **Replay**, **Transcript**

When the narration ends she sinks 20 and fades out while the picture sharpens, and screen B follows by itself.

**Screen B, listening** — the scene is sharp; the other person says their line fast or unclearly.

- **Picture** (image) · the scene, sharp, 1400 × 788
- **Speaker** (instance of `S3-1/Round button`, speaker, playing and disabled: #3557C5 at 50% opacity) · 1348, 106
- **Transcript** · 1287, 106
- **Listen bar** · 581, 791 · 278 × 60 · "Listen to the conductor…"
- **Replay**

The speaking person's face moves (mouth and eyes) while their line plays. When it ends, screen C follows by itself.

**Screen C, decision** — the learner chooses.

- **Picture** · sharp · the scene's puzzled picture: the same drawing with the learner looking puzzled and a question mark by the learner's head. It fades in over 0.35 s when this screen opens and stays through screens D, E and F; screen G shows the first picture again.
- **Speaker** (default) · 1348, 106 · plays the unclear line again; turns #3557C5 while any sound plays
- **Transcript** · 1287, 106
- **Question card** (instance of `S3-1/Question card`) · 440, 674 · 560 × 177
  - **Chip** · 458, 690 · 33 × 33 · question mark at 465, 697
  - **Label** (text) · 501, 698 · "Your choice"
  - **Count** (text) · 951, 699 · "1 of 3"
  - **Question** (text) · 458, 735 · 524 × 29 · "Do you guess, or ask?"
  - **Ask again** (instance of `S3-1/Option`) · 458, 777 · 255 × 55 · icon at 530, 794 · label at 561, 793 "Ask again"
  - **Guess** (instance of `S3-1/Option`) · 727, 777 · 255 × 55 · icon at 814, 794 · label at 845, 793 "Guess"
- **Replay** · plays the narrator's context line and then the unclear line again. While the context line replays, the picture blurs again and the narrator appears smaller above the card: 394 × 394 at 523, 182.

After two minutes with no tap the two options pulse once and the unclear line plays again (at most twice).

**Screen D, feedback for "Ask again"** — the chosen option turns green, confetti bursts from it, and a green sheet slides up. The narrator comes back over the blurred scene and says the feedback line.

- **Picture** · blurred as in screen A
- **Narrator** (image) · 484, 111 · 473 × 473 · centred, 60% of the frame's height, standing above the question card · the same drop shadow
- **Transcript** · 1348, 106 (the speaker button is gone)
- **Question card** · moved up to 440, 584 · "Ask again" in the right state, "Guess" unchanged
- **Feedback sheet** (instance of `S3-1/Feedback sheet`, ask) · 20, 780 · 1400 × 95
  - **Badge** · 160, 798 · 59 × 59 · tick icon at 173, 810
  - **Title** (text) · 237, 803 · "That’s it!"
  - **Line** (text) · 237, 829 · "Good instinct — asking beats guessing."
  - **Practise it** (instance of `Button/Go`) · 1145, 801 · 135 × 53

**Screen E, feedback for "Guess"** — the same layout. The chosen "Guess" option shakes and turns amber (wrong state); "Ask again" shows the answer state (pale green, dashed outline). Sheet variant guess: "Not quite" · "Guessing is risky. Let’s try asking instead." · "Practise it" in amber. No confetti.

Both sheets lead to the same next screen. Note: while the sheet is up it covers the Replay button at the bottom left of the frame.

**Screen F, rehearsal** — the learner says the line. The scene is sharp again; the learner's line is shown as a speech bubble.

- **Picture** · sharp, still the puzzled picture
- **Learner bubble** (instance of `S3-1/Speech bubble`, tail right) · 314, 316 · 294 × 81 · text at 334, 329, 255 × 55 · "Sorry, could you say that again?" on two lines · tail on the right edge, 19 below the top
- **Status** (instance of `S3-1/Status pill`) · 518, 751 · 405 × 32 · "Tap the mic and say it. No mic? Say it aloud, then tap Done."
- **Mic** (instance of `S3-1/Mic button`) · 555, 792 · 64 × 64 · icon at 571, 808
- **Done** (instance of `Button/Primary`) · 629, 797 · 182 × 55 · lip y 5 · "Done" Outfit 13 / 18, weight 400 at 686, 812 · play triangle 15 × 15 at 739, 816
- **Hear my try** (instance of `Button/Ghost`, small) · 821, 804 · 135 × 40 · play triangle 17 × 17 at 836, 815 · "Hear my try" Outfit 12 / 16, weight 400 at 862, 815 · only after a recording has been made
- **Replay**, **Transcript**

| State | Mic button | Status pill | Hear my try |
|---|---|---|---|
| Ready | Default | "Tap the mic and say it. No mic? Say it aloud, then tap Done." (405 wide) | Hidden |
| Asking for permission | Disabled | "Allow the microphone to record…" | Hidden |
| Recording | Recording (red, stop icon, pulsing ring) | "Recording… tap to stop." (184 wide, at 628, 751) | Hidden |
| Recorded | Default | "Nice! Kept on this device only. Tap the mic to try again." (375 wide, at 533, 751) | Pops in |
| Microphone refused | Default | "The microphone is off. Say it out loud, then tap Done." | Hidden |
| No microphone support | Disabled | "No microphone here. Say it out loud, then tap Done." | Hidden |
| Microphone error | Default | "The microphone did not work. Say it out loud, then tap Done." | Hidden |

Done always works, with or without a recording. Not measured: the permission, refused, no-support and error states on a real screen; their words come from the code and they use the same pill.

**Screen G, clear response** — the other person repeats the line clearly and their bubble appears.

- **Learner bubble** · as in screen F
- **Reply bubble** (instance of `S3-1/Speech bubble`, tail bottom) · 888, 105 · 322 × 81 · text at 908, 118, 283 × 55 · "Next stop Gandhi Chowk. Get down from the back door." on two lines · tail on the bottom edge, 151 from the left, pointing down at the conductor
- **Next** (instance of `Button/Primary`) · 629, 797 · 182 × 55 · "Next" at 688, 812 · play triangle at 737, 816 · locked while the reply plays (fill #E3E6EB, lip #CFD3DA, label and icon #9AA0AB), then it turns black and settles with a small spring
- **Replay**, **Transcript**

When the reply ends, the top bar's count goes up by one ("1 of 3 done"). Next plays the launch cover for the next situation (see the table of covers) and opens its screen A.

Per situation:

| | 1 · Bus conductor (`0`) | 2 · Market (`1`) | 3 · Phone call (`2`) |
|---|---|---|---|
| Picture | Inside a crowded city bus: yellow poles and hand straps, seated passengers; the learner, a young man in glasses with a backpack, stands in the aisle facing us, turned towards the conductor in a khaki uniform who holds up a ticket and a ticket machine, by the blue door at the right | A busy market lane under a tree, stalls with awnings on both sides and shoppers walking away from us; in the middle the learner, a young woman in a yellow kurta with a cream dupatta and a low ponytail, turns to a woman in a lilac striped kurta with a cream dupatta and a tote bag, who smiles and points to the right | A warm bedroom: the learner, a young woman in a denim jacket, sits at a desk at the left holding a phone to her ear and looking unsure; at the top right a round inset shows her friend in glasses on the phone, with a small weak-signal sign (one orange bar, three empty) beside it |
| Puzzled picture (screens C to F) | The same picture; the learner frowns with his mouth a little open, and a dark teal question mark stands at the upper right of his head | The same picture; the learner's brows are raised and her mouth is open, and a dark teal question mark stands at the upper left of her head | The same picture; the learner frowns with her lips parted, and a dark teal question mark stands at the upper left of her head, by the curtain |
| Moving face patch over the picture | Conductor's face, 126 × 117 at 951, 212 | The woman's face, 92 × 92 at 824, 296 (mouth and eyes) | Learner's face, 151 × 151 at 454, 235, and friend's face, 121 × 100 at 1150, 192 |
| Screen A narration (transcript) | "You’re in a crowded bus. You ask the conductor, “Which is the next station?”" | "You’re in a busy market looking for a chemist. You ask a shopkeeper." | "Your friend has invited you home and is telling you her address on the phone. The line keeps breaking." |
| Screen B listen bar | "Listen to the conductor…" (278 wide) | "Listen to the shopkeeper…" (290 wide, at 575, 791) | "Listen to the friend…" (248 wide, at 596, 791) |
| Unclear line (only in the transcript, folded) | "Next stop Gandhi Chowk, get down from the back door!" | "Go past the temple, turn right, third shop." | "12 Lake View Road, near the post office." |
| Question card count | "1 of 3" | "2 of 3" | "3 of 3" |
| Screen F learner bubble | 294 × 81 at 314, 316, tail on the right edge 19 below the top | 294 × 81 at 363, 101, tail on the bottom edge 182 from the left, pointing down at the learner | 294 × 81 at 720, 316, tail on the left edge 28 below the top |
| Screen F sound | None | None | The learner in the picture says the line aloud once |
| Screen G reply bubble | "Next stop Gandhi Chowk. Get down from the back door." · 322 × 81 at 888, 105, tail on the bottom edge 151 from the left | "Go past the temple, turn right, third shop." · 420 × 81 at 713, 101 (two lines), tail on the bottom edge 193 from the left, pointing down at the woman | "12 Lake View Road, near the post office." · 504 × 54 at 860, 473 (one line), tail on the top edge 333 from the left, pointing up at the friend |
| Screen G button | "Next" | "Next" | "Continue" (at 671, 812; triangle at 754, 816) |
| Top bar count after screen G | "1 of 3 done" | "2 of 3 done" | "3 of 3 done" |
| Launch cover on leaving | "Ask Again · Situation 2 of 3" / "At the market" | "Ask Again · Situation 3 of 3" / "On the phone" | "Ask Again" / "Wrap-up" |

Jumping to a situation from the screens menu starts it at screen A and shows the count as if the earlier situations were done ("0 of 3 done", "1 of 3 done", "2 of 3 done").

Phone portrait 390 × 844 (picture card 354 × 199 at 18, 80; Replay at 26, 88; Transcript at 320, 88, with the speaker at 320, 88 and Transcript at 268, 88 while listening and deciding):
- A: narrator 167 × 167 at 111, 115 inside the blurred picture. Listen bar pinned to the bottom, 225 × 43 at 83, 763, corner radius 99, padding 12 / 18, Outfit 14 / 20, bars 3 wide in a 21 × 18 box.
- B: listen bar 234 × 43 at 78, 763.
- C: question card docked at the bottom, 338 × 155 at 26, 659, corner radius 20, padding 14, gap 10: chip 26 with a 14 icon, "Your choice" and "1 of 3" Outfit 12 / 16, question Switzer 14 / 20, options 151 × 56, 8 apart, corner radius 12, lip y 3, icons 18, labels Outfit 14 / 20.
- D and E: narrator 119 × 119 at 135, 86 in the picture. Question card moved up to 26, 559. Sheet across the whole panel, 370 × 92 at 10, 742, corner radius 22 at the top, padding 14 / 16 / 18: badge 44 with a 26 icon, title Switzer 14 / 20, line Outfit 13 / 18 on two lines, "Practise it" 102 × 48, Outfit 14 / 20. Replay stays visible on the picture.
- F: the learner's line is a row under the picture, not a bubble over it: 282 × 40 at 82, 291, fill #ECE9FB, corner radius 16, padding 10 / 14, Outfit 14 / 20, left aligned, one line, no tail. Status 330 × 51 at 30, 641, corner radius 16, Outfit 13 / 18, two lines. "Hear my try" 97 × 40 at 146, 706, above the row of buttons. Mic 52 × 52 at 49, 758; Done 168 × 52 at 111, 758, Outfit 14 / 20, lip y 4.
- G: learner's line as in F; the reply is a second row under it, 282 × 61 at 26, 347, fill #FFFFFF, two lines, no tail. Next 168 × 52 at 111, 758.
Note: in the phone portrait "Hear my try" has almost no side padding (the triangle sits 4 from the pill's left edge), and the mic button's lip is about 1 px.

Phone landscape 844 × 390 (stage frame 576 × 324 at 134, 54; desktop at 41% with minimums):
- A: narrator 272 × 272 at 286, 111; listen bar 176 × 26 at 334, 343, Outfit 13 / 18, corner radius 9.
- C: speaker at 657, 62 and Transcript at 609, 62 (44 × 44). Question card 330 × 129 at 257, 239, corner radius 12, padding 10 / 12 / 12, gap 8: chip 26, labels 12 / 16, question Switzer 14 / 20, options 149 × 44, labels Outfit 13 / 18, icons 16. Replay at 143, 326.
- D and E: narrator 194 × 194 at 325, 64. Question card at 257, 202. Sheet 576 × 64 at 134, 314, corner radius 12 at the top, padding 10 / 12: badge 38, title Switzer 14 / 20, line Outfit 12 / 16, "Practise it" 89 × 44, Outfit 13 / 18.
- F: learner bubble 121 × 42 at 255, 148, Outfit 12 / 16, corner radius 9, tail 9. Status 301 × 21 at 272, 298, Outfit 12 / 16. Mic 44 × 44 at 304, 324; Done 128 × 44 at 358, 324, Outfit 14 / 20; "Hear my try" 103 × 40 at 496, 326.
- G: reply bubble 123 × 73 at 583, 119, four lines. In the bus it sits beside the conductor's face, over the door, with its tail on the left edge pointing at him (above his head it would cover his eyes at this size). Next 128 × 44 at 358, 324.
Note: in the phone landscape the feedback sheet covers the bottom edge of the two options and the Replay button, and the question card covers the narrator from the chest down.

#### Wrap-up (jump id `wrap`)

The narrator's room again. She sums up; the phrase is shown from the start.

- **Picture** (image) · the narrator's room
- **Narrator** (image, the narrator character) · 48, 154 · 732 × 732 · as on the introduction
- **Phrase bubble** (instance of `S3-1/Phrase bubble`) · 706, 261 · 476 × 137 · "Sorry, could you say that again?"
- **Continue** (instance of `Button/Primary`) · 629, 797 · 182 × 55 · "Continue" at 671, 812 · play triangle at 754, 816 · locked (fill #E3E6EB, lip #CFD3DA, #9AA0AB) while the narration plays (about 17 s), then black
- **Replay**, **Transcript**
- Top bar count: "3 of 3 done"

Note: the Continue button sits over the lower part of the narrator's jacket.

Phone portrait: as the introduction's portrait layout, with Continue 168 × 52 at 111, 758. Phone landscape: as the introduction's landscape layout, with Continue 128 × 44 at 358, 324.

#### Well done (reached from the wrap-up with Continue; no jump id of its own)

Confetti bursts from the card as it pops in. The stage is marked as done for the learning path.

- **Picture**, **Narrator**, **Phrase bubble** · as on the wrap-up
- **Done card** (instance of `S3-1/Done card`) · 526, 645 · 389 × 183
  - **Title** (text) · 623, 667 · 194 × 45 · "Well done!"
  - **Line** (text) · 568, 722 · "You practised asking again in three places."
  - **Learning path** (instance of `Button/Primary`) · 578, 757 · 149 × 44
  - **Play again** (instance of `Button/Ghost`) · 740, 757 · 122 × 44
- **Replay** · here it starts the whole activity again
- **Transcript**

Note: the card covers the narrator's right forearm and hand.

Phone portrait: done card docked at the bottom, 338 × 156 at 26, 654, corner radius 20, padding 18 / 16 / 20: title Switzer 14 / 20, line Outfit 14 / 20, buttons 48 high ("Learning path" 138 wide, "Play again" 113 wide), 10 apart, centred. Phone landscape: 277 × 115 at 284, 244, corner radius 12: title Switzer 14 / 20, line Outfit 13 / 18, buttons 96 × 44 and 76 × 44, Outfit 12 / 16.

#### Screens menu (opened with the round button at the top left)

- **Menu** (instance of `S3-1/Screens menu`) · 124, 68 · 210 × 219 · over the panel, 10 below the button
  - "Introduction" · 132, 76 · 194 × 39
  - "1. Bus" · 132, 117
  - "2. Market" · 132, 158
  - "3. Phone" · 132, 199
  - "Wrap-up" · 132, 240

The row for the screen the learner is on is black with white text (the wrap-up row also while "Well done!" shows). Choosing a row closes the menu, stops any sound or recording, and starts that screen from its first step with no launch cover. A tap anywhere else or the Escape key closes the menu. Phone portrait: the same list at 66, 68. Phone landscape: at 110, 54.

#### Transcript popup (opened with the Transcript button)

- **Transcript** (instance of `S3-1/Transcript`) · 412, 158 · 924 wide, as tall as its text, at most 46% of the frame's height (then it scrolls) · it stays open from screen to screen until the button or Escape closes it

What it shows on each screen:

| Screen | Paragraphs |
|---|---|
| Introduction | "**Narrator:** Every day, people give us information. Sometimes we miss information because they speak fast, sometimes it is noisy, sometimes we do not understand. When you do not catch it, guessing can take you to the wrong place. Asking takes just one line:" · "**Narrator:** “Sorry, could you say that again?” Let’s practise it until it comes easily." (132 high) |
| A, context | The narrator's context line, starting "**Narrator:**" |
| B and C | The context line, then the folded unclear line: "**Conductor (fast, engine noise):** hard to hear — show the words" (117 high when opened) / "**Shopkeeper (fast, crowd noise):** hard to hear — show the words" / "**Friend (line breaking up):** hard to hear — show the words" |
| D, E | "**Narrator:** Good instinct — asking beats guessing." or "**Narrator:** Guessing is risky. Let’s try asking instead." |
| F | The same feedback line; on the phone situation also "**Learner:** Sorry, could you say that again?" |
| G | "**Conductor:** Next stop Gandhi Chowk. Get down from the back door." / "**Shopkeeper:** Go past the temple, turn right, third shop." / "**Friend:** 12 Lake View Road, near the post office." |
| Wrap-up, Well done | "**Narrator:** Three places, three fast or unclear messages, and the same simple fix each time: “Sorry, could you say that again?” The more you use it, the more naturally it comes. Now let’s see if Ananya remembers this on her first day." |

Phone portrait: under the picture, 338 wide at 26, 291, corner radius 16, padding 12 / 14, Outfit 13 / 18, at most 42% of the height. Phone landscape: 380 wide at 295, 83, corner radius 7, text 12 / 16.

#### Missing-audio notice

Shown at the top left of the frame when a sound cannot be played as recorded.

- **Notice** (instance of `S3-1/Notice`) · 41, 106

| Case | Text | Button | Size |
|---|---|---|---|
| The recording is missing and the device's own voice reads the line instead | "Development fallback voice (recorded audio missing)." | "Skip audio" (99 × 40) | 356 × 87 |
| Nothing can be played | "Audio is not available on this device. Open the transcript, or continue." (two lines) | "Continue without audio" (184 × 40) | 364 × 104 |

The button moves on exactly as if the sound had ended. Phone portrait: under the picture, 338 × 101 at 26, 291, corner radius 14, text 12 / 16. Phone landscape: 150 × 93 at 143, 62, text 12 / 16.
Note: in the phone landscape the "Continue without audio" button (152 wide) is wider than the notice box (150) and sticks out 7 on the right.

### All the words

- Top bar: "Back" · "Ask Again" · "0 of 3 done" (0 to 3)
- Screens menu: "Introduction" · "1. Bus" · "2. Market" · "3. Phone" · "Wrap-up"
- Introduction: "Tap to listen" · "Start" · "Sorry, could you say that again?"
- Listen bar: "Listen to the situation…" · "Listen to the conductor…" · "Listen to the shopkeeper…" · "Listen to the friend…"
- Question card: "Your choice" · "1 of 3" / "2 of 3" / "3 of 3" · "Do you guess, or ask?" · "Ask again" · "Guess"
- Feedback: "That’s it!" · "Good instinct — asking beats guessing." · "Not quite" · "Guessing is risky. Let’s try asking instead." · "Practise it"
- Rehearsal: "Sorry, could you say that again?" · "Tap the mic and say it. No mic? Say it aloud, then tap Done." · "Allow the microphone to record…" · "Recording… tap to stop." · "Nice! Kept on this device only. Tap the mic to try again." · "The microphone is off. Say it out loud, then tap Done." · "No microphone here. Say it out loud, then tap Done." · "The microphone did not work. Say it out loud, then tap Done." · "Done" · "Hear my try"
- Replies: "Next stop Gandhi Chowk. Get down from the back door." · "Go past the temple, turn right, third shop." · "12 Lake View Road, near the post office." · "Next" · "Continue"
- Wrap-up: "Sorry, could you say that again?" · "Continue"
- Well done: "Well done!" · "You practised asking again in three places." · "Learning path" · "Play again"
- Notice: "Development fallback voice (recorded audio missing)." · "Skip audio" · "Audio is not available on this device. Open the transcript, or continue." · "Continue without audio"
- Transcript: the paragraphs in the table above; "hard to hear — show the words"
- Launch covers: "Stage 1" / "Ask Again" (arriving from the path) · "Ask Again · Situation 1 of 3" / "On the bus" · "Ask Again · Situation 2 of 3" / "At the market" · "Ask Again · Situation 3 of 3" / "On the phone" · "Ask Again" / "Wrap-up"

What is spoken (not shown unless the transcript is open): the narrator's two introduction paragraphs, the three context lines, the three unclear lines, the two feedback lines, the learner's line on the phone, the three clear replies and the wrap-up paragraph, all as written in the transcript table.

### Motion

| What | When | How long | Easing |
|---|---|---|---|
| Launch cover from the path: words drift up 28 and fade; the black slides up into the top bar | 0.35 s and 0.42 s after the page opens | 0.3 s; 0.6 s | Ease in; ease in-out |
| "Tap to listen", Start, "Hear my try", done card pop in from 60% and fade in | When they appear | 0.55 s | Overshoot |
| Phrase bubble and speech bubbles pop from 40%, growing from their tail | When they appear | 0.45 s | Overshoot |
| Ring pulses out of the Start disc (to 170%, fading) | From 1.6 s after Start unlocks, then every 3.5 s | 1.1 s | Ease out |
| Launch cover inside the stage: circle grows from the pressed button | 0.08 s after Start / Next / Continue | 0.55 s | Ease in |
| Cover words and dots rise 26 and fade in (0.07 s apart) | 0.45 s | 0.45 s | Ease out |
| The screen behind changes | 0.64 s | | |
| Current dot stretches from 28 to 40 wide | 0.75 s | 0.35 s | Ease out |
| Cover words rise 28 and fade out (0.04 s apart) | 1.12 s | 0.3 s | Ease in |
| The black slides up into the top bar; the new screen's sound starts after it | 1.18 s | 0.6 s | Ease in-out |
| Narrator rises 17 and fades in (context, feedback) | She appears | 0.45 s | Ease out |
| Picture blurs or sharpens, and grows to 106% or back | With the narrator | 0.7 s | Ease |
| Narrator sinks 20, shrinks to 97% and fades out | Context line ends | 0.65 s | Ease in |
| Unclear line starts | 0.9 s after the context line ends | | |
| Listen bar rises 12 and fades in | It appears | 0.35 s | Ease out |
| Sound bars grow from 15 to 36 and back, one after the other (0.15 s apart) | While a sound plays | 0.9 s loop | Ease in-out |
| Question card slides in from 36 to the right and fades in; then the options rise 12 and fade in (0.07 s apart) | Decision | 0.35 s; 0.35 s after 0.12 s | Ease out; overshoot |
| Chosen option pulses to 106% and back | On choosing | 0.3 s | Ease out |
| Confetti from the "Ask again" option (as on the learning path: 46 pieces, out 0.65 s, fall 0.9 s) | "Ask again" chosen | 1.55 s | Ease out, then ease in |
| "Guess" option shakes 7 left and right | "Guess" chosen | 0.45 s | Linear |
| Question card moves up 90 | Feedback sheet appears | 0.35 s | Smooth ease out |
| Feedback sheet slides up from below; its badge spins in from −40° and zero size; its button grows from 92% | Feedback | 0.45 s; 0.55 s after 0.18 s; 0.5 s after 0.2 s | Slight overshoot |
| Mic and status rise 12 and fade in | Rehearsal | 0.35 s | Ease out |
| Red ring pulses out of the mic (to 150%, fading) | While recording | 1.3 s loop | Ease out |
| Next / Continue settles from 92% with a spring | It unlocks | 0.6 s | Elastic |
| Confetti from the done card | "Well done!" appears | 1.55 s | |
| Screens menu, transcript, notice drop in from 6 above and fade in | They open | 0.2 s | Ease out |
| The active controls pulse to 106% and back | After 2 minutes with no tap on a screen that waits for the learner | 0.32 s | Ease out |
| Buttons change colour on hover; darken to 90% when pressed | Hover / press | 0.15 s; 0.1 s | Ease |

With reduced motion there are no covers and no entrances; between situations the frame is covered for an instant by the panel colour (#F3F4F6) instead of the cover, and what is left of the motion runs five times faster.

### How the screens connect

| From | What the learner does (or what ends) | To |
|---|---|---|
| Learning path | "Start" on Stage 1 | Introduction, through the launch cover ("Stage 1", "Ask Again") |
| Introduction, tap to listen | "Tap to listen" | Introduction, narration playing |
| Introduction, narration playing | The narration ends (or "Skip audio" / "Continue without audio") | Introduction, ready |
| Introduction, ready | Start | Bus, screen A, through the cover "On the bus" |
| Introduction | Back | Learning path |
| Screen A, context | The narrator's line ends | Screen B, listening |
| Screen B, listening | The unclear line ends | Screen C, decision |
| Screen C, decision | "Ask again" | Screen D, feedback for ask |
| Screen C, decision | "Guess" | Screen E, feedback for guess |
| Screen D or E | "Practise it" | Screen F, rehearsal |
| Screen F, rehearsal | Mic button | Recording; mic button again: recorded |
| Screen F, rehearsal | "Hear my try" | Plays the learner's own recording; stays on screen F |
| Screen F, rehearsal | "Done" | Screen G, clear response (Next locked) |
| Screen G | The clear reply ends | Screen G with Next unlocked, count one higher |
| Bus, screen G | "Next" | Market, screen A, through the cover "At the market" |
| Market, screen G | "Next" | Phone, screen A, through the cover "On the phone" |
| Phone, screen G | "Continue" | Wrap-up, through the cover "Wrap-up" |
| Wrap-up | The narration ends | Wrap-up with Continue unlocked |
| Wrap-up | "Continue" | Well done |
| Well done | "Learning path" | Learning path, with Stage 1 just finished |
| Well done | "Play again", or the Replay button | Introduction |
| Any screen | Screens menu, then a row | That screen from its first step |
| Bus (any screen) | Back | Introduction |
| Market, phone (any screen) | Back | The situation before, screen A |
| Wrap-up, Well done | Back | Phone, screen A |
| Any screen | "Ask Again" pill in the top bar | Learning path |
| Any screen | Replay | The same screen's sound again |
| Any screen | Transcript | The same screen with the transcript popup |

### Pictures and sounds used

| What it shows | File path in the repository | Size in pixels | Where it is used |
|---|---|---|---|
| The narrator's room (lilac wall, window light) | `segment-3/src/assets/art/bg-narrator.webp` | 1672 × 941 | Introduction, wrap-up, Well done |
| The narrator, full figure, in layers (body, three eye pictures, nine mouth pictures) | `segment-3/assets/narrator/` (`body.png`, `eyes_open.png`, `eyes_half.png`, `eyes_closed.png`, `mouth_A.png` … `mouth_H.png`, `mouth_X.png`) | 1254 × 1254 each | Introduction, wrap-up, Well done, every screen A, D and E |
| The bus scene | `segment-3/assets/bus-conductor/scene.png` | 1670 × 942 | Bus situation |
| The conductor's face, in the same layers | `segment-3/assets/bus-conductor/` | 150 × 140 each | Over the bus scene |
| The market scene | `segment-3/assets/market-shopkeeper/scene.png` | 1672 × 941 | Market situation |
| The face of the woman at the market, in layers | `segment-3/assets/market-shopkeeper/` | 110 × 110 each | Over the market scene |
| The three scenes with the learner puzzled | `segment-3/assets/bus-conductor/scene-puzzled.webp`, `segment-3/assets/market-shopkeeper/scene-puzzled.webp`, `segment-3/assets/phone-call/scene-puzzled.webp` | 1670 × 942, 1672 × 941, 1672 × 941 | Screens C to F of each situation |
| The phone scene (the friend's inset and the signal sign are part of the picture) | `segment-3/assets/phone-call/scene.png` | 1672 × 941 | Phone situation |
| The learner's face and the friend's face, in layers | `segment-3/assets/phone-call/learner/`, `segment-3/assets/phone-call/friend/` | 180 × 180 and 145 × 120 each | Over the phone scene |
| Narrator, introduction part 1 and part 2 | `segment-3/src/assets/audio/intro-1.mp3`, `intro-2.mp3` | 17.6 s, 6.6 s | Introduction |
| Narrator, context lines | `segment-3/src/assets/audio/bus-context.mp3`, `market-context.mp3`, `phone-context.mp3` | 5.6 s, 4.6 s, 6.1 s | Screen A |
| Unclear lines (fast, with noise) | `segment-3/src/assets/audio/bus-unclear.mp3`, `market-unclear.mp3`, `phone-unclear.mp3` | 2.8 s, 2.9 s, 2.8 s | Screen B, speaker button |
| Narrator, feedback lines | `segment-3/src/assets/audio/feedback-ask.mp3`, `feedback-guess.mp3` | 3.0 s, 3.4 s | Screens D and E |
| The learner's line on the phone | `segment-3/src/assets/audio/phone-ask-again.mp3` | 2.4 s | Phone, screen F |
| Clear replies | `segment-3/src/assets/audio/bus-clear.mp3`, `market-clear.mp3`, `phone-clear.mp3` | 3.2 s, 3.3 s, 2.7 s | Screen G |
| Narrator, wrap-up | `segment-3/src/assets/audio/wrap.mp3` | 17.0 s | Wrap-up |
| Mouth timing for each sound | `segment-3/src/assets/audio/<same name>.json` | — | Lip movement of whoever speaks |

## 10. Segment 3 · Stage 2 · The Senior's Directions

A short story with one decision. The learner watches Ananya ask a senior student the way to registration. He answers too fast; the learner chooses between guessing and asking again, practises saying "Sorry, could you say that again?", then hears the directions said clearly. Nothing is scored.

Page address: `segment-3/stage2.html`.

Top bar on this page: instance of `Shell/Top bar` with `Shell/Back button` ("Back", goes to the Segment 3 learning path), `Shell/Place pill` with a filled speech-bubble icon and the words "The Senior’s Directions" (also a link to the learning path), and one `Shell/Status pill` at the right whose word changes with the screen: "Story", "Part A", "Your choice", "Wrong way", "Asking", "Your turn", "Part B", "Up next". There is no `Shell/Top bar button`.

Everything below the top bar sits in `Shell/Panel` and `Shell/Stage frame`. On this page the stage frame has corner radius 22, fill #F7F8FA and clips its content. All positions below are in the 1440 × 900 frame.

### Colours and styles this stage adds

| Name | Value | Where it is used |
|---|---|---|
| Caption fill | #16181D at 80% | Caption strip |
| Caption text | #FFFFFF | Caption strip |
| Arrow disc | #1D1F25, lip #000000 | Gesture arrow, mic button, muted speaker button |
| Sign teal | #1F6F78 | "Library" label on the wrong-corridor picture |
| Time note fill | #FFFFFF at 92% | "10:00" pill |
| Progress track | #16181D at 12% | Thin bar on the bottom edge of the stage |
| Progress fill | #2FAE62 | The played part of that bar |
| Question icon disc | #F3D3F6, icon #8A4FB0 | Small round icon in the choice card header |
| Choice stroke | #E1E4EA (hover #C4C9D4) | Choice buttons |
| Right green | text and stroke #136C3E, fill #DCF6E6, soft edge #BFE5CC, button lip #0B4126 | Chosen "Ask again", green feedback sheet |
| Not-quite amber | text and stroke #A3610C, fill #FDF2DF, soft edge #F1CF9A, button lip #6E4108 | Chosen "Guess", amber feedback sheet |
| Recording red | #E2262D, lip #A3151B | Mic button while recording; also the map pin in the hand-off card |
| Disabled grey | fill #E3E6EB, content #9AA0AB, lip #CFD3DA | Mic button when it cannot be used |
| Hint text | #3D4250 | Mic hint pill, hand-off card body text |
| Map icon | paper #FDE8B0, lines #E2A53A, route #2FAE62, pin #E2262D | Hand-off card |
| Narrator backdrop | about #E9E0F8 (lilac), lighter and pinker (#F4EAF2) at the left | Picture behind the narrator; it is a picture, not a fill |
| Text style: Bubble title | Switzer 14 / 20, weight 400, #16181D, centred | Narrator's bubble |
| Text style: Phrase | Switzer 14 / 20, weight 400, #16181D, centred | Ananya's bubble |
| Text style: Caption | Outfit 13 / 18, weight 400, #FFFFFF, centred | Caption strip |
| Text style: Question | Switzer 13 / 18, weight 400, #16181D | Choice card question |
| Text style: Choice | Outfit 13 / 18, weight 400 | Choice buttons |
| Text style: Sheet title | Switzer 13 / 18, weight 400| Feedback sheet |
| Text style: Sheet body | Outfit 12 / 16, weight 400, #16181D | Feedback sheet |
| Text style: Hint | Outfit 12 / 16, weight 400, #3D4250 | Mic hint pill |
| Text style: Card title | Switzer 14 / 20, weight 400, #16181D | Hand-off card |

### Components this stage adds

Sizes are given for desktop first, then phone portrait, then phone landscape.

#### `S3-2/Scene picture`
The illustration that fills the stage. Image, fill mode "fill" (crops to cover), 1400 × 788 at 20, 87. Six pictures are used (see the pictures table): narrator backdrop, corridor (senior talking), senior pointing left, senior gesturing right, Ananya asking, wrong corridor. A change of picture is a cross-fade.
Phone portrait: 354 × 199 at 18, 80, corner radius 16, drop shadow x 0, y 1, blur 2, #101828 5% plus x 0, y 4, blur 10, spread −6, #101828 8%. Phone landscape: 576 × 324 at 134, 54.

#### `S3-2/Narrator figure`
The narrator character standing at the left of the narrator backdrop: a young woman with shoulder-length dark brown hair, sage-green blazer over a cream blouse, a gold watch, right hand raised palm-up, cut off at the waist by the bottom of the stage. She is the same layered character as the shared narrator (body, eyes and mouth pictures, each 1254 × 1254), but here she stands directly on the scene with no panel or ring around her. Box 732 × 732 at 62, 154 (her feet end 11 below the stage and are clipped). She blinks, breathes, moves her mouth with the words and makes small hand gestures while speaking.
Phone portrait: 185 × 185 at 29, 97 (inside the picture). Phone landscape: 301 × 301 at 151, 82.
Not measured: the tool cannot see inside the character; the description is from the screenshots.

#### `S3-2/Narrator bubble`
White speech bubble beside the narrator with the screen's headline.
- Frame 560 wide, height hugs (125 with two lines), auto layout centred, padding 24 top and bottom, 31 left and right, fill #FFFFFF, corner radius 28, drop shadow x 0, y 1, blur 2, #101828 6% plus x 0, y 8, blur 17, spread −10, #101828 30%.
- Tail: a 21 × 21 white square, corner radius 3, rotated 45°, centred on the left edge 50 below the bubble's top (it pokes out 10 to the left, towards the narrator).
- Text: Bubble title style, 498 wide, balanced line breaks.

| Size | Position and size | Text | Tail |
|---|---|---|---|
| Desktop | 692, 245 · 560 × 125 | Switzer 14 / 20 | 21 × 21 |
| Phone portrait | 26, 391 · 338 × 87, corner radius 16, padding 16 / 18, second shadow y 2, blur 4, spread −2 | Switzer 14 / 20| none |
| Phone landscape | 410, 119 · 230 × 51, corner radius 12, padding 10 / 13 | Switzer 13 / 18| 9 × 9 |

#### `S3-2/Speech bubble`
Ananya's line, shown above her head while she asks.
- Frame 336 × 103 at 916, 127, auto layout centred, padding 13 top and bottom, 20 left and right, fill #FFFFFF, corner radius 22, same two drop shadows as the narrator bubble.
- Tail: 21 × 21 white square, corner radius 3, rotated 45°, on the bottom edge 30 from the left, poking 10 below the bubble (towards Ananya).
- Text: Phrase style, 297 wide, two lines: "Sorry, could you / say that again?".

| Size | Position and size | Text | Tail |
|---|---|---|---|
| Desktop | 916, 127 · 336 × 103 | Switzer 14 / 20 | 21 × 21 |
| Phone portrait | 26, 291 · 338 × 87 (under the picture), corner radius 16, padding 16 / 18. Shown only on the practise screen; hidden in Part B, where the caption carries the words | Switzer 14 / 20| none |
| Phone landscape | 503, 114 · 138 × 42 (moved down to clear the round buttons), corner radius 9, padding 5 / 8 | Switzer 12 / 16| 9 × 9 |

#### `S3-2/Caption`
The spoken words, as a dark strip near the bottom of the stage. Format: "Speaker: words".
- Frame hugs its text up to half the stage width (700; longer lines wrap), horizontally centred, bottom edge 98 above the stage bottom (y 776). Padding 8 top and bottom, 18 left and right, fill #16181D 80%, corner radius 13. Height 39 for one line, 63 for two.
- Text: Caption style.

| Size | Values |
|---|---|
| Desktop | bottom at y 776; max width 700; Outfit 13 / 18 |
| Phone portrait | moves under the picture: top at y 291, max width 338, padding 10 / 14, corner radius 14, Outfit 14 / 20; 40 high for one line, 61 for two, 81 for three |
| Phone landscape | bottom at y 338, max width 288, padding 3 / 7, corner radius 5, Outfit 12 / 16; 23 high for one line, 39 for two |

Variants: shown · hidden (captions switched off, or no words at this moment). It is never shown on the choice, guess, ask, practise and hand-off screens.

#### `S3-2/Time note`
Small white pill at the top left of the lobby picture.
- 69 × 29 at 41, 106, padding 5 / 14, fill #FFFFFF 92%, corner radius 99, drop shadow x 0, y 1, blur 2, #101828 5% plus x 0, y 4, blur 10, spread −6, #101828 8%.
- Text "10:00", Outfit 12 / 16, weight 400, #16181D.
- Phone portrait: not shown (the clock in the picture shows the time). Phone landscape: 43 × 19 at 143, 62, padding 2 / 6, Outfit 12 / 16.

#### `S3-2/Gesture arrow`
A black disc with a white arrow that pops in above the senior when he gestures.
- Disc 76 × 76 at 587, 127, fill #1D1F25, drop shadow x 0, y 5, blur 0, #000000. Arrow glyph 46 × 46 centred, white, stroke 7 in a 48 box (about 7 px here), round caps and joins.
- Property Direction: Straight (arrow pointing up) · Left (a path that comes up from the bottom, turns and points left) · Right (the same, mirrored, pointing right).
- Phone portrait: 44 × 44 at 161, 90, glyph 26, lip y 1. Phone landscape: 31 × 31 at 367, 70, glyph 19, lip y 2.

#### `S3-2/Sign label`
The word on the blank sign in the wrong-corridor picture.
- Frame 244 × 88 at 206, 121, auto layout row, centred, gap 4. Back-chevron icon 27 × 27, #1F6F78. Text "Library", Outfit 14 / 20, weight 400, #1F6F78.
- Phone portrait: 62 × 22 at 65, 89, icon 7, text Outfit 7. Phone landscape: 100 × 36 at 211, 68, icon 11, text Outfit 12 / 16.
- Note: at phone portrait the word is 7 px high and hard to read.

#### `S3-2/Start button`
Big black pill shown only when the browser needs a tap before it will play sound.
- Frame 309 × 89, auto layout row, gap 18, padding 12 top, bottom and left, 42 right, fill #1D1F25, corner radius 99, drop shadow x 0, y 6, blur 0, #000000.
- Disc: 64 × 64 white circle with a black play triangle, 30 × 30, nudged 4 to the right.
- Text "Start listening", Outfit 14 / 20, weight 400, #FFFFFF.

| State | What changes |
|---|---|
| Default | as above |
| Hover | fill #2A2D35 |
| Pressed | whole button 10% darker; it does not move |
| Focus | 3 px outline #3557C5, 2 px away from the edge; the lip shadow is removed |

| Size | Values |
|---|---|
| Desktop | 565, 437 · 309 × 89, centred in the stage |
| Phone portrait | 107, 742 · 177 × 64, at the bottom centre; padding 8 / 30 / 8 / 8, gap 14, Outfit 14 / 20, lip y 2 |
| Phone landscape | 327, 189 · 189 × 54; disc 40, icon 18, gap 10, padding 7 / 22 / 7 / 7, Outfit 14 / 20, lip y 3 |

Note: at phone portrait the button is too narrow for its content. The words wrap onto two lines ("Start / listening") and the white disc is squeezed to an oval, 35 × 48.

#### `S3-2/Choice card`
White card at the bottom centre with the question and the two choices.
- Frame 560 × 177, auto layout column, gap 12, padding 16 top, 18 sides, 20 bottom, fill #FFFFFF, corner radius 28, drop shadow x 0, y 1, blur 2, #101828 6% plus x 0, y 17, blur 34, spread −17, #101828 35%.
- Header row (524 × 33, gap 10, centred vertically): a 33 × 33 circle, fill #F3D3F6, with a 19 × 19 question-mark icon, #8A4FB0; text "Ananya’s choice", Outfit 12 / 16, weight 400, #16181D.
- Question: "Do you guess, or ask again?", Question style, 524 × 29.
- Choices row: two equal columns, 255 wide each, gap 14, each an instance of `S3-2/Choice`.

| Size | Values |
|---|---|
| Desktop | 440, 674 · 560 × 177 (bottom 24 above the stage bottom). On the ask screen it is raised to 440, 584 |
| Phone portrait | 26, 671 · 338 × 143, corner radius 20, padding 14, gap 10; header circle 26 with 14 icon, header gap 2, label Outfit 12 / 16; question Switzer 14 / 20; choices 151 × 44, gap 8. Raised to 26, 579 on the ask screen |
| Phone landscape | 257, 239 · 330 × 129, corner radius 12, padding 10 / 12 / 12, gap 8; header circle 26, label Outfit 12 / 16; question Switzer 14 / 20; choices 149 × 44, gap 8. Raised to 257, 202 on the ask screen |

#### `S3-2/Choice`
One of the two answer buttons. Both look the same until one is chosen.
- Frame 255 × 55, auto layout row, centred, gap 10, padding 14 / 8, fill #FFFFFF, stroke 2 inside #E1E4EA, corner radius 16, drop shadow x 0, y 4, blur 0, #E1E4EA.
- Icon 21 × 21, #6A7080. "Guess" uses a shrugging-person icon (head, both arms raised in a shallow curve, body); "Ask again" uses a filled speech bubble.
- Text Outfit 13 / 18, weight 400, #16181D.

| State | Fill | Stroke | Lip (drop shadow y 4) | Text and icon |
|---|---|---|---|---|
| Default | #FFFFFF | #E1E4EA | #E1E4EA | #16181D, icon #6A7080 |
| Hover | #FFFFFF | #C4C9D4 | #C4C9D4 | same |
| Pressed | 10% darker | #C4C9D4 | #C4C9D4 | same |
| Focus | as default, plus 3 px outline #3557C5 offset 2, lip removed | | | |
| Wrong (Guess, for half a second after it is tapped) | #FDF2DF | #A3610C | #A3610C | #A3610C |
| Right (Ask again, on the ask screen) | #DCF6E6 | #136C3E | #136C3E | #136C3E |
| Disabled (the other choice on the ask screen) | looks like Default; cannot be tapped | | | |

Phone portrait: 151 × 44, corner radius 12, gap 8, lip y 3, icon 18, Outfit 14 / 20. Phone landscape: 149 × 44, corner radius 12, gap 4, icon 16, Outfit 13 / 18.

#### `S3-2/Feedback sheet`
A coloured sheet that slides up over the bottom of the stage after a choice.
- Frame 1400 × 95 at 20, 780 (stage width, flush with the stage bottom), padding 18 / 28, corner radius 28 on the top two corners only.
- Inner row 1120 wide, centred, gap 18, left padding 126 (this keeps the text clear of the replay and pause buttons, which stay on top of the sheet at the left).
- Badge: 59 × 59 white circle with a 34 × 34 icon, drop shadow x 0, y 4, blur 0.
- Text block: title (Sheet title style) over one line of body (Sheet body style). It fills the space between badge and button.
- Button: instance of `Button/Go`, 53 high, padding 8 / 28, Outfit 13 / 18 weight 400, #FFFFFF, lip y 4.

| Variant | Fill | Top edge and shadow | Badge icon and lip | Title | Body | Button |
|---|---|---|---|---|---|---|
| Ask (green) | #DCF6E6 | drop shadow x 0, y −1, blur 0, #BFE5CC plus x 0, y −18, blur 41, spread −21, #101828 40% | filled circle with a white tick, #136C3E; lip #BFE5CC | "Asking works." #136C3E | "Just like you practised." | "Practise it", 135 wide, fill #136C3E, lip #0B4126 |
| Guess (amber) | #FDF2DF | same, with #F1CF9A for the 1 px edge | filled circle with a white "i", #A3610C; lip #F1CF9A | "That didn’t work." #A3610C | "Try asking." | "Try again", 129 wide, fill #A3610C, lip #6E4108 |

| Size | Values |
|---|---|
| Desktop | 20, 780 · 1400 × 95; badge at 286, 798; text at 363, 803; button right edge at 1280 |
| Phone portrait | 10, 754 · 370 × 80 (it spreads 8 past the stage on both sides and the bottom, to the panel edges), top corners 22, padding 14 / 16 / 18, gap 12, no left padding; badge 44 with 26 icon, lip y 1; title Switzer 14 / 20; body Outfit 13 / 18; button 48 high, padding 8 / 16, Outfit 14 / 20, lip y 3 |
| Phone landscape | 134, 314 · 576 × 64, top corners 12, padding 10 / 12; inner row 461 wide with 52 left padding; badge 38 with 22 icon; title Switzer 14 / 20; body Outfit 12 / 16; button 44 high, Outfit 13 / 18 |

#### `S3-2/Mic button`
Round record button on the practise screen.
- 64 × 64 circle, fill #1D1F25, drop shadow x 0, y 5, blur 0, #000000. Icon 32 × 32, #FFFFFF.

| State | Fill | Lip | Icon | Extra |
|---|---|---|---|---|
| Idle (also after a take, and after "denied" or "did not work") | #1D1F25 | #000000 | microphone | |
| Recording | #E2262D | #A3151B | rounded square (stop) | a 64 × 64 ring, 4 px stroke #E2262D, grows to 1.5 times its size while fading out, again and again |
| Disabled (asking for permission, or no microphone on the device) | #E3E6EB | #CFD3DA | microphone, #9AA0AB | |
| Pressed | 10% darker | | | |
| Focus | 3 px outline #3557C5 offset 2 | | | |

Phone portrait: 52 × 52, icon 26, lip y 1. Phone landscape: 44 × 44, icon 22, lip y 2.

#### `S3-2/Mic hint`
One-line white pill above the mic and Done.
- Height 32, hugs its text, centred on the stage, bottom edge 14 above the Done button (y 751 to 783). Padding 7 / 17, fill #FFFFFF, corner radius 99, drop shadow x 0, y 1, blur 2, #101828 5% plus x 0, y 4, blur 10, spread −6, #101828 8%. Text: Hint style, one line.
- Phone portrait: up to 330 wide, wraps (two lines = 51 high), corner radius 16, padding 8 / 14, Outfit 13 / 18; its bottom edge is at y 692. Phone landscape: 21 high, padding 3 / 7, Outfit 12 / 16, at y 298.

#### `S3-2/Hand-off card`
The end card that sends the learner to Stage 3.
- Frame 784 × 232 at 328, 318, auto layout row, centred vertically, gap 31, padding 31 / 36, fill #FFFFFF, corner radius 28, drop shadow x 0, y 1, blur 2, #101828 6% plus x 0, y 17, blur 34, spread −17, #101828 30%.
- Map icon, 182 × 152: a folded paper map in three panels (fill #FDE8B0, outline and two fold lines #E2A53A, 3 px), a dotted green route (#2FAE62, round dots) wandering from bottom left to upper right, and a red map pin (#E2262D with a white dot) standing on the top right panel.
- Text column 498 wide: title "Directions Activity" (Card title style); 5 below it the body, Outfit 13 / 18, weight 400, #3D4250; 18 below that a row of two buttons, gap 13: instance of `Button/Primary` "Start the activity" (171 × 48) and instance of `Button/Ghost` with a circular-arrow replay icon and "Replay the story" (193 × 48). Button text Outfit 12 / 16, weight 400.

| Size | Values |
|---|---|
| Desktop | 328, 318 · 784 × 232 |
| Phone portrait | 26, 295 · 338 × 309, under the picture; column layout, left aligned, gap 12, padding 18, corner radius 20; map 84 × 70; title Switzer 14 / 20; body Outfit 14 / 20; the two buttons stack (154 × 48 and 169 × 48, gap 10), Outfit 14 / 20 |
| Phone landscape | 261, 137 · 323 × 120, corner radius 12, padding 13 / 15, gap 13; map 75 × 62; title Switzer 14 / 20; body Outfit 12 / 16; buttons 112 × 44 and 125 × 44, Outfit 12 / 16 |

Note: at phone landscape the two buttons are wider than the card. The text column runs to x 605 while the card ends at x 584, so "Replay the story" hangs 21 px outside the card's right edge, and the body text is 8 px.

#### `S3-2/Progress bar`
A 5 px strip along the bottom edge of the stage: track 1400 × 5 at 20, 870, fill #16181D 12%; a #2FAE62 bar grows from the left with the sound that is playing and empties when a new sound starts. Phone sizes: 3 px high (354 wide at 18, 823; 576 wide at 134, 375).

#### Shared parts used here

| Part | Where and how |
|---|---|
| `Button/Round icon` "Captions" | 1287, 106 · 51 × 51. Icon: a rounded rectangle outline with two short lines inside, 25 × 25, #1D2433. On = normal; off = the whole button at 55% opacity |
| `Button/Round icon` "Mute" | 1348, 106 · 51 × 51. Icon: speaker with two sound waves. Sound on = white button; muted = fill #1D1F25, icon #FFFFFF, lip #000000 (the icon does not change) |
| `Button/Round icon` "Replay this part" | 41, 803 · 51 × 51. Icon: circular arrow |
| `Button/Round icon` "Pause / Play" | 102, 803 · 51 × 51. Icon: two upright bars while playing; a play triangle while paused |
| `Button/Primary` "Done" | Practise screen. 629, 797 · 182 × 55, text "Done" Outfit 13 / 18 weight 400, then a 15 × 15 play triangle, gap 10, padding 10 / 31, lip y 5 |
| `Button/Ghost` small "Hear my try" | Practise screen after a take. 821, 804 · 135 × 40, play triangle 17 × 17 then text Outfit 12 / 16 weight 400, padding 5 / 15, lip y 4 #C9CDD5 |
| `Button/Ghost` "Replay Part B" and `Button/Primary` "Continue" | Closing screen, one row centred at the bottom, gap 14: 540, 797 · 192 × 55 (circular-arrow icon 18, then text) and 745, 797 · 155 × 55 (text, then play triangle 18). Outfit 13 / 18 weight 400, padding 10 / 28, lip y 4 |
| `Launch cover` | Between the parts of the story (see Motion). Kicker Outfit 12 / 16 weight 400 #A3A7B1, title Switzer 14 / 20 weight 400 #FFFFFF, both centred; no dots |

Round buttons at phone sizes: 44 × 44 with a 20 icon. Phone portrait: captions at 268, 88 and mute at 320, 88; replay at 26, 88 and pause at 78, 88, so all four sit on the top corners of the picture. Phone landscape: 609, 62 and 657, 62; 143, 326 and 191, 326.

### Screens

Layers that are on every screen, back to front (desktop):

- **Top bar** (instance of `Shell/Top bar`) · 0, 0 · 1440 × 72 · Back button at 28, 14 (86 × 44) · Place pill at 611, 16 (218 × 40), "The Senior’s Directions" · Status pill 30 high, right edge at x 1412, top at y 21
- **Panel** (instance of `Shell/Panel`) · 10, 72 · 1420 × 818
- **Stage** (instance of `Shell/Stage frame`) · 20, 87 · 1400 × 788 · corner radius 22 · clips content
  - **Scene picture** (instance of `S3-2/Scene picture`) · 20, 87 · 1400 × 788
  - **Captions button**, **Mute button** (instances of `Button/Round icon`) · 1287, 106 and 1348, 106 · 51 × 51 each · gap 10
  - **Replay button**, **Pause button** (instances of `Button/Round icon`) · 41, 803 and 102, 803 · 51 × 51 each · gap 10
  - **Progress bar** (instance of `S3-2/Progress bar`) · 20, 870 · 1400 × 5

Each screen below lists only what it adds to these.

#### Before it begins (no jump id; shown on opening the page when the browser has had no tap yet)
The story cannot make sound until the learner taps once, so it waits here. Tapping the button starts the narrator intro.

- **Scene picture** · narrator backdrop
- **Narrator** (instance of `S3-2/Narrator figure`) · 62, 154 · 732 × 732 · standing still
- **Start button** (instance of `S3-2/Start button`) · 565, 437 · 309 × 89 · "Start listening"

Status pill: "Story". No bubble, no caption, progress bar empty.
Note: the button sits over the narrator's right shoulder and covers part of her blazer.
Phone portrait 390 × 844: top bar 72 high, Back is a 44 × 44 circle with only the chevron, place pill at 86, 16, no status pill. Panel 370 × 762 at 10, 72. The stage has no fill or shadow; the picture (354 × 199, corner radius 16) is at the top with the four round buttons on its corners and the narrator (185 × 185) inside it. The rest of the panel is empty light grey. Start button at 107, 742 (177 × 64).
Phone landscape 844 × 390: top bar 48 high (Back 86 × 40 at 14, 4; place pill 218 × 36 at 313, 6; status pill at the right). Panel 832 × 336 at 6, 48, corner radius 18. Stage 576 × 324 at 134, 54: as desktop, scaled to 41%, except that buttons and small text keep their minimum sizes (given in the component tables). Start button at 327, 189.

#### Narrator intro (jump id `intro`)
The narrator sets the scene. Plays once, then moves on by itself.

- **Scene picture** · narrator backdrop
- **Narrator** (instance of `S3-2/Narrator figure`) · 62, 154 · 732 × 732 · speaking
- **Bubble** (instance of `S3-2/Narrator bubble`) · 692, 245 · 560 × 125 · "10:00 — Ananya needs to find registration." (breaks after "needs")
- **Caption** (instance of `S3-2/Caption`) · 370, 714 · 700 × 63 · two lines · "Narrator: Ananya asks a senior where she needs to go for registration and what time it starts."

Status pill: "Story".
Note: the caption lies across the narrator's hands and waist.
States: nothing to tap except the four round buttons. When the sound ends, 0.7 s later the launch cover plays ("Part A" / "Ananya asks the way") and Part A begins.
Phone portrait: picture with narrator on top; caption under it at 26, 291 (338 × 81, three lines); bubble under the caption at 26, 391 (338 × 87).
Phone landscape: as desktop, scaled 41%; bubble 230 × 51 at 410, 119; caption 288 × 39 at 278, 299.

#### Senior speaks fast (jump id `partA`)
The senior rattles off the directions over corridor noise. Captions show only fragments.

- **Scene picture** · corridor (senior talking); changes to "pointing left" and "gesturing right" as he speaks
- **Time note** (instance of `S3-2/Time note`) · 41, 106 · 69 × 29 · "10:00"
- **Gesture arrow** (instance of `S3-2/Gesture arrow`) · 587, 127 · 76 × 76 · hidden at first
- **Caption** (instance of `S3-2/Caption`) · centred, bottom at y 776 · one line, 39 high

Status pill: "Part A".

| Time into the sound | Picture | Arrow | Caption (size at desktop) |
|---|---|---|---|
| 0 s | corridor | none | none |
| 0.9 s | corridor | none | "Senior: Registration…" (203 × 39 at 618, 737) |
| 4.7 s | corridor | none | "Senior: Room…" |
| 5.7 s | corridor | Straight | "Senior: straight…" (170 × 39 at 635, 737) |
| 6.3 s | pointing left | Left | still "Senior: straight…" |
| 6.7 s | pointing left | Left | "Senior: left…" (134 × 39 at 653, 737) |
| 7.2 s | gesturing right | Right | still "Senior: left…" |
| 8.5 s (end) | gesturing right | Right | then, 0.6 s later, the choice screen |

Phone portrait: the arrow is 44 × 44 at 161, 90 inside the picture; caption under the picture at y 291; no time note.
Phone landscape: as desktop, scaled; arrow 31 × 31 at 367, 70; time note 43 × 19 at 143, 62; caption bottom at y 338.

#### The choice (jump id `decision`; not in the dev menu's list, it follows Part A by itself)
The story stops and waits. Nothing is timed here.

- **Scene picture** · corridor (senior talking)
- **Time note** · 41, 106 · "10:00"
- **Choice card** (instance of `S3-2/Choice card`) · 440, 674 · 560 × 177
  - **Header** · 458, 690 · 524 × 33 · icon circle 33 × 33 · "Ananya’s choice"
  - **Question** · 458, 735 · 524 × 29 · "Do you guess, or ask again?"
  - **Guess** (instance of `S3-2/Choice`, Default) · 458, 777 · 255 × 55 · "Guess"
  - **Ask again** (instance of `S3-2/Choice`, Default) · 727, 777 · 255 × 55 · "Ask again"

Status pill: "Your choice". No caption. The pause button does nothing here.
States: tapping "Guess" turns it to the Wrong state and shakes it; half a second later the guess screen opens. Tapping "Ask again" opens the ask screen at once.
Note: the card covers both characters from the knees down.
Phone portrait: card docked at the bottom, 26, 671 (338 × 143).
Phone landscape: card 330 × 129 at 257, 239.

#### Choice: guess (jump id `guess`)
Ananya has gone the wrong way. The screen goes back to the choice by itself.

- **Scene picture** · wrong corridor
- **Sign label** (instance of `S3-2/Sign label`) · 206, 121 · 244 × 88 · "Library"
- **Sheet** (instance of `S3-2/Feedback sheet`, Guess) · 20, 780 · 1400 × 95 · "That didn’t work." / "Try asking." / button "Try again" at 1151, 801 (129 × 53)

Status pill: "Wrong way". No caption (the narrator says the sheet's words aloud).
States: 2.2 s after the narrator's line ends the screen returns to the choice; "Try again" returns at once. Both choices are open again.
Note: when this screen is opened from the dev menu straight after the narrator intro, the narrator figure stays on top of the picture. In the real story the narrator is never on this screen.
Phone portrait: sheet 370 × 80 at 10, 754; sign label 62 × 22 at 65, 89.
Phone landscape: sheet 576 × 64 at 134, 314.

#### Choice: ask again (jump id `ask`)
The choice card stays, with "Ask again" marked, and the green sheet slides up under it. The story waits for the learner.

- **Scene picture** · corridor (senior talking)
- **Choice card** (instance of `S3-2/Choice card`) · 440, 584 · 560 × 177 (raised 90 so it clears the sheet)
  - **Guess** (Disabled) · 458, 686 · 255 × 55
  - **Ask again** (Right) · 727, 686 · 255 × 55
- **Sheet** (instance of `S3-2/Feedback sheet`, Ask) · 20, 780 · 1400 × 95 · "Asking works." / "Just like you practised." / button "Practise it" at 1145, 801 (135 × 53)

Status pill: "Asking". No time note, no caption.
States: "Practise it" plays the launch cover ("Part B" / "Ananya asks again") and opens the practise screen.
Phone portrait: card at 26, 579; sheet at 10, 754.
Phone landscape: card at 257, 202; sheet at 134, 314.
Note: at phone landscape the card's bottom edge (y 331) is below the sheet's top edge (y 314), so the sheet covers the lower part of the two choice buttons.

#### Practise asking (jump id `practise`)
Ananya says the phrase once, then it is the learner's turn. Recording is optional; "Done" is always open.

- **Scene picture** · Ananya asking
- **Bubble** (instance of `S3-2/Speech bubble`) · 916, 127 · 336 × 103 · "Sorry, could you say that again?"
- **Hint** (instance of `S3-2/Mic hint`) · centred, 32 high, y 751 · words depend on the mic state
- **Mic** (instance of `S3-2/Mic button`) · 555, 792 · 64 × 64
- **Done** (instance of `Button/Primary`) · 629, 797 · 182 × 55 · "Done" + play triangle
- **Hear my try** (instance of `Button/Ghost` small) · 821, 804 · 135 × 40 · only after a take

Status pill: "Your turn". No caption.

| Mic state | Mic button | Hint (width at desktop) | Hear my try |
|---|---|---|---|
| Idle | Idle | "Tap the mic and say it. No mic? Say it aloud, then tap Done." (405) | hidden |
| Asking for permission | Disabled | "Allow the microphone to record…" (243) | hidden |
| Recording | Recording | "Recording… tap to stop." (184) | hidden |
| Done (a take is kept) | Idle | "Nice! Kept on this device only. Tap the mic to try again." (375) | shown, pops in |
| Microphone refused | Idle | "The microphone is off. Say it out loud, then tap Done." (366) | hidden |
| No microphone | Disabled | "No microphone here. Say it out loud, then tap Done." (359) | hidden |
| Microphone failed | Idle | "The microphone did not work. Say it out loud, then tap Done." (415) | hidden |

Other states: recording stops by itself after 15 seconds. The replay button plays Ananya's line again and keeps the take. "Done" goes to the senior's clear reply and throws the take away.
Not measured: "asking for permission", "refused", "failed" and "no microphone" were reached by simulating the browser's answer, not on a real device.
Note: the mic and Done are not centred as a pair: Done is centred on the stage and the mic hangs to its left, so with "Hear my try" hidden the group looks pushed left.
Phone portrait: bubble under the picture at 26, 291 (338 × 87); mic 52 × 52 at 49, 758; Done 168 × 52 at 111, 758 (Outfit 14 / 20); hint above them, bottom at y 692 (330 × 51 when it wraps to two lines, 176 × 34 for the recording line); "Hear my try" 97 × 40 centred above Done at 146, 706.
Phone landscape: bubble 138 × 42 at 503, 114; hint at y 298 (21 high); mic 44 × 44 at 304, 324; Done 128 × 44 at 358, 324 (Outfit 14 / 20); "Hear my try" 103 × 40 at 496, 326.

#### Senior says it clearly (jump id `partB`)
Ananya asks; the senior repeats slowly with full captions. Straight after the practise screen her question is skipped and the screen starts at the senior's reply.

First part (only when Part B is replayed or opened by itself):
- **Scene picture** · Ananya asking
- **Bubble** (instance of `S3-2/Speech bubble`) · 916, 127 · 336 × 103 · "Sorry, could you say that again?"
- **Caption** · 545, 737 · 351 × 39 · "Ananya: Sorry, could you say that again?"

Second part:
- **Scene picture** · corridor, then pointing left, then gesturing right
- **Gesture arrow** · 587, 127 · 76 × 76
- **Caption** · centred, bottom at y 776

Status pill: "Part B". No time note.

| Time into the senior's sound | Picture | Arrow | Caption (size at desktop) |
|---|---|---|---|
| 0.1 s | corridor | none | "Senior: Registration is in Room 12." (295 × 39 at 572, 737) |
| 2.8 s | corridor | Straight | "Senior: Go straight," (187 × 39 at 626, 737) |
| 3.7 s | pointing left | Left | "Senior: then take the second left" (285 × 39 at 577, 737) |
| 5.0 s | gesturing right | Right | "Senior: and first right." (205 × 39 at 618, 737) |
| 6.5 s (end) | | | 1.1 s later the closing screen |

Phone portrait: the bubble is not shown; her words are only in the caption (297 × 40 at 46, 291). Arrow 44 × 44 at 161, 90.
Phone landscape: as desktop, scaled; bubble 138 × 42 at 503, 114; caption 231 × 23 at 307, 315.

#### Closing (jump id `closing`)
The narrator closes the story. The two buttons appear only after she finishes.

- **Scene picture** · narrator backdrop
- **Narrator** (instance of `S3-2/Narrator figure`) · 62, 154 · 732 × 732
- **Bubble** (instance of `S3-2/Narrator bubble`) · 692, 245 · 560 × 125 · "Ananya asked, and now she knows the way." (breaks after "now")
- **Caption** · 495, 737 · 449 × 39 · "Narrator: Ananya asked, and now she knows the way."
- **Dock** (frame, auto layout row, gap 14, centred) · 540, 797 · 361 × 55
  - **Replay Part B** (instance of `Button/Ghost`) · 540, 797 · 192 × 55
  - **Continue** (instance of `Button/Primary`) · 745, 797 · 155 × 55

Status pill: "Story".
States: while she speaks there is no dock. When the sound ends the dock rises in and "Continue" settles with a small spring. "Continue" marks the stage as done and opens the hand-off screen.
Phone portrait: caption at 26, 291 (338 × 61, two lines), bubble at 26, 391, dock at the bottom (58, 758 · 147 × 52 and 216, 758 · 116 × 52, gap 10, Outfit 14 / 20).
Phone landscape: dock 221 × 44 at 312, 324 (121 and 94 wide, gap 6, Outfit 13 / 18).
Note: at phone landscape the caption (278, 299 · 288 × 39) reaches down to y 338 and the dock starts at y 324, so the buttons cover the caption's second line.

#### Up next (jump id `next`; not in the dev menu's list, it follows "Continue")
The end card.

- **Scene picture** · narrator backdrop, no narrator
- **Card** (instance of `S3-2/Hand-off card`) · 328, 318 · 784 × 232
  - **Map icon** · 364, 358 · 182 × 152
  - **Title** · 577, 349 · 498 × 40 · "Directions Activity"
  - **Body** · 577, 394 · 498 × 59 · two lines · "Now, help Ananya follow the directions to reach Registration (Room 12)."
  - **Start the activity** (instance of `Button/Primary`) · 577, 471 · 171 × 48
  - **Replay the story** (instance of `Button/Ghost`) · 760, 471 · 193 × 48

Status pill: "Up next". No caption; the narrator reads the body text aloud.
States: "Start the activity" opens Stage 3. "Replay the story" goes back to the narrator intro.
Phone portrait: card under the picture at 26, 295 (338 × 309), buttons stacked.
Phone landscape: card 323 × 120 at 261, 137 (see the note in the component about its buttons).

#### Launch cover between the parts
Instance of `Launch cover`, full frame 1440 × 900, fill #000000. Kicker centred at y 383 (19 high), title centred at y 416 (82 high). Two versions: "Part A" / "Ananya asks the way" (after the intro) and "Part B" / "Ananya asks again" (after "Practise it"). With reduced motion the cover is skipped.

### All the words

Top bar: "Back" · "The Senior’s Directions" · status: "Story", "Part A", "Your choice", "Wrong way", "Asking", "Your turn", "Part B", "Up next".

Before it begins: "Start listening".

Narrator intro: bubble "10:00 — Ananya needs to find registration." · caption "Narrator: Ananya asks a senior where she needs to go for registration and what time it starts."

Launch cover: "Part A" / "Ananya asks the way".

Senior speaks fast: "10:00" · captions "Senior: Registration…", "Senior: Room…", "Senior: straight…", "Senior: left…".

The choice: "Ananya’s choice" · "Do you guess, or ask again?" · "Guess" · "Ask again".

Guess: sign "Library" · "That didn’t work." · "Try asking." · "Try again". (Spoken, not written: "That didn’t work. Try asking.")

Ask again: "Asking works." · "Just like you practised." · "Practise it". (Spoken: "Just like you practised. Asking works.")

Launch cover: "Part B" / "Ananya asks again".

Practise: bubble "Sorry, could you say that again?" · "Done" · "Hear my try" · hints: "Tap the mic and say it. No mic? Say it aloud, then tap Done." · "Allow the microphone to record…" · "Recording… tap to stop." · "Nice! Kept on this device only. Tap the mic to try again." · "The microphone is off. Say it out loud, then tap Done." · "No microphone here. Say it out loud, then tap Done." · "The microphone did not work. Say it out loud, then tap Done."

Senior says it clearly: bubble "Sorry, could you say that again?" · captions "Ananya: Sorry, could you say that again?", "Senior: Registration is in Room 12.", "Senior: Go straight,", "Senior: then take the second left", "Senior: and first right."

Closing: bubble "Ananya asked, and now she knows the way." · caption "Narrator: Ananya asked, and now she knows the way." · "Replay Part B" · "Continue".

Up next: "Directions Activity" · "Now, help Ananya follow the directions to reach Registration (Room 12)." · "Start the activity" · "Replay the story". (Spoken: "Now, help Ananya follow the directions to reach Registration, Room 12.")

Words inside the pictures (part of the art, not text layers): "Classrooms →", "Student Notices", "Music Club", "Literary Club", clock numbers.

### Motion

| What | When | How |
|---|---|---|
| Picture change | every change of scene picture | cross-fade, 0.5 s, ease out; 0.18 s for the senior's gestures |
| Narrator bubble, speech bubble | on showing | grows from 40% to 100% and fades in from its tail, 0.45 s, overshooting ease (back out, strong) |
| Gesture arrow, Start button, "Hear my try", hand-off card | on showing | grows from 60% to 100% and fades in, 0.55 s, back out |
| Choice card | on showing | slides in 36 px from the right and fades in, 0.35 s, ease out; its two buttons then rise 12 px and fade in, 0.35 s each, 0.07 s apart, starting 0.12 s later |
| Choice card on the ask screen | when the sheet comes | moves up 90 px, 0.35 s, ease out |
| Chosen choice | on tap | pulses to 106% and back, 0.15 s each way |
| "Guess" | on tap | also shakes left and right (7 px, fading), 0.45 s |
| Feedback sheet | on showing | slides up from below the stage, 0.45 s, slight overshoot; badge spins in from −40° and grows from 0, 0.55 s, after 0.18 s; button grows from 92%, 0.5 s, after 0.2 s |
| Mic hint, mic and Done group, closing dock | on showing | rise 12 px and fade in, 0.35 s, ease out |
| "Continue" | when it unlocks | springs from 92% to 100%, 0.6 s, elastic |
| Recording ring | while recording | grows to 150% and fades to nothing, 1.3 s, ease out, repeating |
| Progress bar | while a sound plays | width follows the sound; jumps back to empty on a new sound |
| Narrator | while on screen | breathing and blinking loop; mouth follows the words; hand gestures while speaking |
| Launch cover | intro → Part A, ask → practise | black circle grows from the centre of the stage (or from the "Practise it" button) to cover the screen, 0.55 s, ease in; kicker and title rise 26 px and fade in, 0.45 s; they leave upward at 1.1 s; the black then lifts into the top bar, 0.6 s; 1.8 s in all. The next scene's sound starts as the cover clears |
| Captions | when the words change | no animation; the strip changes size at once |
| Buttons | hover, press | colour change over 0.15 s; pressed is 10% darker; nothing moves |
| Reduced motion | whole stage | entrances and the launch cover are skipped, pictures swap without fading, waits between steps are cut to almost nothing, the recording ring stands still |

Waits built into the story: 0.7 s after the intro sound; 0.5 s before and 0.6 s after the fast directions; 0.5 s between tapping "Guess" and the guess screen; 2.2 s on the guess screen after the narrator's line; 0.55 s before Ananya's question; 0.5 s after it; 0.65 s before the senior's clear reply; 1.1 s after it. Pausing the story pauses these waits too.

### How the screens connect

| From | What the learner does (or what ends) | To |
|---|---|---|
| Learning path | opens Stage 2 | Before it begins (or Narrator intro, if sound is already allowed) |
| Before it begins | taps "Start listening" | Narrator intro |
| Narrator intro | sound ends | Launch cover "Part A", then Senior speaks fast |
| Senior speaks fast | sound ends | The choice |
| The choice | taps "Guess" | Choice: guess |
| The choice | taps "Ask again" | Choice: ask again |
| Choice: guess | taps "Try again", or waits about 4.5 s | The choice |
| Choice: ask again | taps "Practise it" | Launch cover "Part B", then Practise asking |
| Practise asking | taps the mic | same screen, recording; tap again to stop |
| Practise asking | taps "Hear my try" | same screen, plays the take |
| Practise asking | taps "Done" | Senior says it clearly (starting at the senior's reply) |
| Senior says it clearly | sound ends | Closing |
| Closing | taps "Replay Part B" | Senior says it clearly (starting at Ananya's question) |
| Closing | taps "Continue" | Up next |
| Up next | taps "Start the activity" | Segment 3 · Stage 3 · Find Room 12 |
| Up next | taps "Replay the story" | Narrator intro |
| Any screen | taps the replay button | intro → intro · Part A, the choice, guess, ask → Senior speaks fast · practise → same screen, Ananya's line again · Part B, closing → Senior says it clearly · up next → intro |
| Any screen but the choice | taps pause / play | same screen, sound and story held or resumed |
| Any screen | taps captions or mute | same screen, caption strip hidden or shown; sound off or on |
| Any screen | taps "Back" or the place pill | Segment 3 learning path |

### Pictures and sounds used

| What it shows | File path in the repository | Size in pixels | Where it is used |
|---|---|---|---|
| Narrator backdrop: plain lilac wall with a soft window-light pattern at the left | `segment-3/src/assets/art/bg-narrator.webp` | 1672 × 941 | Before it begins, intro, closing, up next |
| Lobby, senior (curly hair, teal shirt, clipboard) talking to Ananya (ponytail, mauve kurta, cream bag, lavender folder); teal wall clock at 10:00 high on the wall between them, "Classrooms" sign, noticeboard, bench, plant, corridors left and right | `segment-3/src/assets/art/stage2/talk.webp` | 1672 × 941 | Part A, the choice, ask, Part B |
| Same scene, senior pointing left with his left arm | `segment-3/src/assets/art/stage2/left.webp` | 1670 × 941 | Part A and Part B, "left" |
| Same scene, senior's arm stretched out to the right | `segment-3/src/assets/art/stage2/right.webp` | 1671 × 941 | Part A and Part B, "right" |
| Same scene, Ananya looking unsure, one finger raised, two question marks over her head, senior listening | `segment-3/src/assets/art/stage2/asks.webp` | 1671 × 941 | Practise, start of Part B |
| Ananya from behind, hand on her head, in front of closed library doors; blank sign at top left | `segment-3/src/assets/art/stage2/wrong-way.webp` | 1920 × 1080 | Guess |
| Narrator character layers: body, eyes (open, half, closed), nine mouth shapes | `segment-3/assets/narrator/` (`body.png`, `eyes_open.png`, `eyes_half.png`, `eyes_closed.png`, `mouth_A.png` … `mouth_H.png`, `mouth_X.png`) | 1254 × 1254 each | Before it begins, intro, closing |
| Narrator: intro line | `segment-3/src/assets/audio/stage2/intro.mp3` | 4.9 s | Intro |
| Senior, fast, with corridor noise and a bell | `segment-3/src/assets/audio/stage2/senior-fast.mp3` | 8.5 s | Part A |
| Narrator: "That didn’t work. Try asking." | `segment-3/src/assets/audio/stage2/guess.mp3` | 2.3 s | Guess |
| Narrator: "Just like you practised. Asking works." | `segment-3/src/assets/audio/stage2/ask.mp3` | 3.0 s | Ask again |
| Ananya: "Sorry, could you say that again?" | `segment-3/src/assets/audio/stage2/ananya-ask.mp3` | 2.2 s | Practise, Part B |
| Senior, slow and clear | `segment-3/src/assets/audio/stage2/senior-clear.mp3` | 6.5 s | Part B |
| Narrator: closing line | `segment-3/src/assets/audio/stage2/closing.mp3` | 3.0 s | Closing |
| Narrator: hand-off line | `segment-3/src/assets/audio/stage2/next.mp3` | 5.4 s | Up next |
| Mouth timings for the narrator's five lines, and gesture times for the senior's two | `segment-3/src/assets/audio/stage2/*.json` | data | Narrator lip movement; arrows and captions |
| Icons (drawn in code, 24 × 24 grid): back chevron, speech bubble, captions, speaker, circular arrow, pause, play, microphone, stop, tick disc, info disc, question mark, shrugging person; direction arrows on a 48 × 48 grid | `segment-3/src/ui/icons.js`, `segment-3/src/stage2/stage2.js` | vector | Buttons, sheet badges, choice card, gesture arrow |

## 11. Segment 3 · Stage 3 · Find Room 12

> **Replaced on 10 December 2026.** This section describes the earlier tap-an-arrow version. Stage 3 now runs a walking game in a 3D corridor with its own frame; see `segment-3/STAGE3-GAME.md`.

A listening game. The learner hears the Senior's directions once ("Go straight. Take the second left. Then take the first right. Look for Room 12."), then guides Ananya through a small school building seen from above, choosing an arrow at each of six junctions and finally one of three room doors. A wrong choice is explained and changes nothing; a right choice walks her on. Three stars are earned along the way, and the game ends with two pictures of the registration office.

Page address: `segment-3/stage3.html`.

Top bar on this page: instance of `Shell/Top bar` with `Shell/Back button` ("Back", goes to the Segment 3 learning path) and `Shell/Place pill` with the filled speech-bubble icon (`Icon/Chat`) and the words "Find Room 12" (also a link to the learning path). There is no `Shell/Status pill` and no `Shell/Top bar button` on this page.

Everything below the top bar sits in `Shell/Panel` and `Shell/Stage frame`. On this page the stage frame differs from the Segment 3 default: corner radius 16 (not 22), fill #F3E6D6, `Shadow/Frame`, and it clips its content at every size. At phone portrait it is not split into a picture and a control area: the game fills the whole 354 × 746 frame (fill #F3E6D6, corner radius 16, no shadow). All positions below are in the 1440 × 900 frame unless a line says otherwise.

The building is drawn by the page as a 3D scene (a fixed camera looking north, 60° above the ground, with no perspective). In Figma, build it as one flat illustration (`S3-3/Map`, below) and scale and move it for each screen. Everything the learner reads or taps is drawn over it.

### Colours and styles this stage adds

Map colours: the "set" value is the colour the page gives the part; the "on screen" value is what it looks like after the scene's lighting. Use the on-screen values in Figma.

| Name | Value | Where it is used |
|---|---|---|
| Map ground | set #F3E6D6, on screen #FFF3DC | The cream ground the building stands on; fills the whole stage behind the map |
| Floor tile, dark | set #93A0C6, on screen #9EA9CC | Checkerboard floor |
| Floor tile, light | set #A3AFD2, on screen #AFB9D8 | Checkerboard floor |
| Tile joint | on screen #EBE1CD | Thin light lines (about 1 to 2 px at the junction view) between tile columns |
| Wall face | set #FFF3E5, on screen #F5E3CC | The side of a wall that faces the camera (the band under every east–west wall) |
| Wall cap | set #D9A05B, on screen #E9A95E | The thick line along the top of every wall |
| Room door | set #E89A3C, on screen #DF8F34 | The three room doors |
| Door frame | set #B86F1E, on screen #C6751F (#B16719 in shade) | Frames of all doors |
| Room 12 door, found | set #2FAE62 with a glow, on screen #37C46C | Room 12's door after it is chosen |
| Side door and window frame | set #1F7F8C, on screen #1D767C to #228690 | Library, Canteen, Store Room and Washrooms doors; window frames |
| Window glass | set #BFE6F5 with a soft glow, on screen #C9F1FA | Window at the north end of the main corridor |
| Plant | leaves set #5FAE5A (on screen #5EA854 to #66B55A), pot #F2E3CF | Three plants |
| Learner purple | #8A4FB0 | Learner's ground ring, the dotted trail, the ring round her portrait, arrow stroke |
| Learner shadow | #20334A at 18% | Soft round shadow under the learner |
| Portrait backing | #F2DCC8 | Behind the portrait picture |
| Arrow fill, board fill | #FFFAF2 | Direction arrows and room boards |
| Arrow lip | #6D3B8E | Lip under the direction arrows |
| Arrow hover | #F3D3F6 | Direction arrow under the pointer |
| Sign teal | #1F7F8C | Landmark signs (fill), room boards (stroke) |
| Board lip | #155E68 | Lip under the room boards |
| Board hover | #D3EEFA | Room board under the pointer |
| Wrong red | stroke #D93636, lip and text #B42323, toast fill #FDECEC, toast edge #F3B8B8 | Wrong arrow or board; red toast |
| Right green | text, stroke and lip #136C3E, fill #DCF6E6, toast edge #BFE5CC | Right arrow or board; green toast (shared greens) |
| Star on | fill #E2A53A, outline #C98A1C | Earned stars |
| Star off | no fill, outline #B9BEC8 | Stars not yet earned |
| HUD white | #FFFFFF at 94% | Goal pill, stars pill |
| Toast edge (info) | 1 px outside stroke #E7E9EE | White toast |
| Transcript | fill #FDF2DF, 2 px inside stroke #F1CF9A | Transcript box |
| Start veil | #F3F4F6 at 72%, background blur 3 | Over the map before the game starts |
| Letterbox and cut | #000000 | Ending bars, black cut, behind the end pictures |
| Text style: Goal | Outfit 12 / 16, weight 400, #16181D; "Room 12" weight 500 | Goal pill |
| Text style: Toast | Outfit 13 / 18, weight 400, centred | Toast |
| Text style: Sign | Outfit 12 / 16, weight 400, #FFFFFF | Landmark signs |
| Text style: Board | Outfit 13 / 18, weight 400, #16181D, centred | Room boards |
| Text style: HUD button | Outfit 12 / 16, weight 400, #16181D | "Reset", "Ask again" |
| Text style: Transcript | Outfit 12 / 16, weight 400, #16181D, left aligned | Transcript |
| Text style: Start title | Switzer 14 / 20, weight 400, #16181D, centred | Start card |
| Text style: Start body | Outfit 12 / 16, weight 400, #3D4250, centred | Start card |
| Text style: End title | Switzer 14 / 20, weight 400, #16181D, centred | End card |
| Text style: Fallback | Outfit 12 / 16, weight 400, #3D4250, centred | No-3D message |

Text sizes at the phone sizes are in each component's table.

### Components this stage adds

Sizes are given for desktop first, then phone portrait, then phone landscape.

#### `S3-3/Map`
The building, seen from the south and above. It is one continuous drawing; every screen shows part of it at one of five framings (table at the end of this component).

How it is drawn:
- **Ground**: one flat fill, #FFF3DC, under and around everything.
- **Floor**: square tiles on a grid, in a checkerboard of #9EA9CC and #AFB9D8 (a tile is dark when its column number plus row number, in the grid below, is odd). Tiles are 97% of a grid square, so a thin light joint shows between columns.
- **Walls**: a low wall stands on every open edge of the floor. Seen from this camera, an east–west wall is a thick #E9A95E line (the cap) with a #F5E3CC band under it (the face turned to the camera); a north–south wall shows only as a thick #E9A95E line. The cap sits higher on the screen than the floor edge it stands on, by half the wall's height in grid units (see "wall rise" in the framing table). Walls on the far (north) side of a corridor therefore show their face inside the corridor, and walls on the near (south) side show their face outside it, on the ground.
- **Room doors** (three, on the north wall of the room alcove): a #C6751F frame, 1.9 tiles wide and 1.9 tiles tall, with a #DF8F34 door 1.5 tiles wide and 1.6 tiles tall in front of it. They stand up above the alcove's top wall like three orange boards.
- **Side doors** (four: at the far end of the Library, Canteen and Store Room branches and of the Classroom Wing): a #C6751F frame with a teal door inside it. On east and west end walls they are seen edge-on, as a short brown and teal sliver in the wall line (Library, Canteen, Washrooms); the Store Room door is on a south end wall and faces the camera, a teal rectangle in a brown frame.
- **Windows** (three): a teal frame 1.9 tiles wide, 0.9 tall, with light blue glass. The one at the north end of the main corridor faces the camera; the two at the ends of the start corridor are seen edge-on as teal slivers.
- **Plants** (three): a cream pot with a six-sided green cone on top, about 0.8 tiles wide and 1.4 tiles tall.

The plan, on a grid of 23 columns (0 at the west) by 25 rows (0 at the north). One tile is one grid square.

| Area | Columns | Rows | Tiles | At the overview framing (desktop) |
|---|---|---|---|---|
| Main corridor (runs north–south; ends in a dead end with the window) | 15–17 | 3–24 | 3 × 22 | 777, 265 · 76 × 481 |
| Start corridor (short east–west corridor at the south end; window at each end) | 11–21 | 22–24 | 11 × 3 | 676, 680 · 277 × 66 |
| Library branch (west off the main corridor; door at its west end) | 10–14 | 17–19 | 5 × 3 | 651, 571 · 126 × 65 |
| Canteen branch (east off the main corridor; door at its east end) | 18–22 | 12–14 | 5 × 3 | 852, 462 · 126 × 66 |
| Classroom Wing (west off the main corridor at its top; Washrooms door at its west end) | 0–14 | 7–9 | 15 × 3 | 399, 353 · 378 × 66 |
| Store Room branch (south off the wing; door at its south end) | 10–12 | 10–13 | 3 × 4 | 651, 418 · 76 × 87 |
| Room corridor (north off the wing) | 5–7 | 2–6 | 3 × 5 | 525, 238 · 76 × 115 |
| Room alcove (three doors on its north wall) | 2–10 | 0–2 | 9 × 3 | 449, 194 · 227 × 72 |

Other places on the plan (tile column, row; a ".5" is a half tile):

| What | Where |
|---|---|
| START (learner's first stand) | 16, 23 (centre of the start corridor) |
| Junction 1 (Library to the west) | 16, 18 |
| Junction 2 (Canteen to the east) | 16, 13 |
| Junction 3 (Classroom Wing to the west, main corridor runs on north) | 16, 8 |
| Junction 4 (Store Room to the south) | 11, 8 |
| Junction 5 (room corridor to the north) | 6, 8 |
| Room choice stand | 6, 1.75 |
| Room doors | Room 2 above column 3, Room 12 above column 6, Room 14 above column 9 |
| Windows | north end of the main corridor (above row 3, column 16); west end and east end of the start corridor |
| Plants | start corridor, against the south wall just east of START (17, 24); far west end of the wing against the north wall (0, 7); alcove's north-east corner, right of Room 14 (10, 0) |

The overview boxes above are the floor's outline; walls, doors and plants rise above them. At the overview framing the whole building spans about 398 to 979 across and 171 to 748 down.

Framings. Because the camera has no perspective, every framing is the overview drawing scaled up and moved; nothing else changes.

| Framing | Used on | Scale from overview | One tile on screen | Wall rise | Placement at desktop |
|---|---|---|---|---|---|
| Overview | Before it begins, the first 0.8 s after Start, the ending's pan | 1 | 25 × 22 | 13 | as the table above |
| Junction | Every junction, and while walking | 2.015 | 51 × 44 | 25 | the learner's floor point at 720, 524 |
| Rooms | Room choice | 2.66 | 67 × 58 | 34 | the learner's floor point at 720, 545 |
| End: tracking | First shot of the ending | 4.31 | 109 × 94 | 54 | the learner's floor point at 720, 549, just below Room 12's door |
| End: push-in | Last shot of the ending | 5.43 | 137 × 119 | 68 | centred just below Room 12's door |

Phone portrait: the framing keeps at least the width a 4:3 screen would show, so on the tall frame the building is drawn small and much more of it shows above and below: junction 36% of the desktop junction size (one tile 18 × 16), learner's floor point at 195, 468; rooms 36% (one tile 24 × 21); overview 36% (the building fills about the middle third of the frame, START's floor point at 229, 536). Phone landscape: the same framings as desktop, scaled to 41% (the frame is 576 × 324): learner's floor point at 422, 234 at junctions.

#### `S3-3/Learner marker`
Ananya: a round portrait that always stays upright, standing on a purple ring on the floor.
- **Shadow** (part of the map): ellipse 64 × 55 at the junction framing (it scales with the map), #20334A at 18%, centred on the learner's floor point.
- **Ring** (part of the map): ellipse 79 × 68 at the junction framing (39 × 34 at overview, 104 × 90 at rooms, 169 × 146 tracking, 212 × 184 push-in), stroke 8 #8A4FB0, no fill, centred on the floor point.
- **Portrait** (does not scale with the map): circle 76 × 76, placed so that its centre is 32 above the floor point (its bottom 6 below it, over the ring's upper half). Fill #F2DCC8, picture `ananya-face.png` in fill mode, cropped with the focus 45% across and 30% down (her face and shoulders), stroke 3 inside #FFFFFF, then a second 3 px stroke outside, #8A4FB0, and a drop shadow x 0, y 6, blur 12, spread −4, #101828 50%.
- **Trail** (part of the map): small filled circles #8A4FB0, 11 × 10 at the junction framing (6 × 5 at overview), one every 0.7 tile along the centre line of the route already walked (35 px apart across, 30 px apart up and down at the junction framing). A new game has none.

| State | What changes |
|---|---|
| Standing | as above |
| Walking | the portrait bobs up and down by 2.5 px about twice a second; new trail dots appear behind her |
| Leaving (ending) | the portrait fades to 0% and shrinks to 55% as she walks through Room 12's door |

Phone sizes: portrait 52 × 52 (picture 46), centre 22 above the floor point; ring and shadow scale with the map.
Note: the portrait picture is cut from a larger scene, so a piece of a clock face shows at its left edge and part of a teal sign (the letters "den") at its right edge.

#### `S3-3/Direction arrow`
A round button standing on the floor, on the branch it leads to, 2.7 grid units (3.4 tiles) from the learner.
- Frame 64 × 64, circle, fill #FFFAF2, stroke 3 inside #8A4FB0, drop shadow x 0, y 4, blur 0, #6D3B8E (the lip) plus drop shadow x 0, y 8, blur 14, spread −6, #101828 45%.
- Glyph 34 × 34, centred, #16181D: an arrow drawn as a straight shaft with an open chevron head, stroke 4, round caps and joins (on a 48 grid: shaft from 24, 38 to 24, 11; head from 13, 22 to 24, 11 to 35, 22; stroke 6).
- Property Direction: Up (0°), Left (glyph rotated −90°), Right (90°), Down (180°). The direction is on screen, not relative to Ananya: after she turns into the Classroom Wing, "Go straight" points left and "Turn left" points down.
- Placement at desktop junctions: Up 688, 343 · Left 516, 492 · Right 860, 492 · Down 688, 640 (centres 172 px to the side or 149 px above or below the learner's floor point).

| State | Fill | Stroke | Lip | Other |
|---|---|---|---|---|
| Default | #FFFAF2 | #8A4FB0 | #6D3B8E plus soft shadow | |
| Hover | #F3D3F6 | #8A4FB0 | same | 0.15 s colour change |
| Pressed | no change | | | |
| Focus | as default | | both shadows removed | focus ring, 3 px #3557C5, 2 px outside |
| Disabled (while a line plays or "Ask again" replays) | as default | | | whole button at 60% |
| Right (0.18 s after a right tap) | #DCF6E6 | #136C3E | #136C3E, no soft shadow | 100% opacity |
| Wrong (while the reason is spoken) | #FFFAF2 | #D93636 | #B42323, no soft shadow | 100% opacity, shakes |

Phone sizes: 48 × 48, glyph 24 × 24 (stroke about 3). Portrait: Up 171, 391 · Left 109, 444 · Right 233, 444 · Down 171, 498. Landscape: Up 398, 148 · Left 328, 209 · Right 469, 209 · Down 398, 271.

#### `S3-3/Room board`
A number board floating above each room door. The three are the room choice.
- Frame hugs its text, at least 115 wide and 48 high, auto layout centred, padding 6 / 12, fill #FFFAF2, stroke 3 inside #1F7F8C, corner radius 14, drop shadow x 0, y 4, blur 0, #155E68.
- Text: Board style, one line: "Room 2", "Room 12", "Room 14".
- Placed centred over its door, its middle at the height of the door's top.

| State | Fill | Stroke | Lip | Opacity |
|---|---|---|---|---|
| Default | #FFFAF2 | #1F7F8C | #155E68 | 100% |
| Hover | #D3EEFA | | | |
| Pressed | no change | | | |
| Focus | | | removed | focus ring |
| Disabled (while a line plays) | | | | 70% |
| Right (Room 12, 0.18 s after the tap) | #DCF6E6 | #136C3E | #136C3E | 70% |
| Wrong (Room 2 or Room 14, while the reason is spoken) | #FFFAF2 | #D93636 | #B42323 | 70%, shakes |

Note: unlike the arrows, the boards stay at 70% while they show Right or Wrong, because the page's disabled look wins over the marked look.

| Size | Values |
|---|---|
| Desktop | 115 × 48 each, at 461, 321 · 663, 321 · 864, 321; Outfit 13 / 18 |
| Phone portrait | 92 × 48 each, at 77, 380 · 149, 380 · 221, 380; Outfit 14 / 20 |
| Phone landscape | 92 × 48 each, at 293, 136 · 376, 136 · 459, 136; Outfit 14 / 20 |

Note: at both phone sizes the boards are wider than the space between the doors, so they overlap (by 20 px at portrait, 9 px at landscape); Room 12 covers the right end of Room 2 and Room 14 covers the right end of Room 12.

#### `S3-3/Landmark sign`
A teal name pill that appears over a side branch once Ananya has passed it. Not tappable.
- Frame hugs its text, auto layout centred, padding 4 / 12, fill #1F7F8C, corner radius 99. Text: Sign style, one line.
- Centred on a point a little above the floor at the branch end. The four signs and their widths at desktop (27 high): "Library" 74, "Canteen" 81, "Classroom Wing" 134, "Store Room" 103. Phone sizes: Outfit 12 / 16, 23 high; widths 65, 71, 114, 88.
- Where: "Library" at the Library door (tile 10.25, 18); "Canteen" at the Canteen door (21.75, 13); "Store Room" just above the Store Room door (11, 12.75); "Classroom Wing" north of the wing's north wall (12.75, 5.6). The Washrooms door never gets a sign.

Note: "Classroom Wing" floats on the cream ground beside the wing, outside every corridor, rather than over the wing itself.

#### `S3-3/Goal pill`
The goal, always at the top left of the stage.
- Frame hugs its text, padding 8 / 14, fill #FFFFFF 94%, corner radius 99, `Shadow/Frame`. Text: "Help Ananya reach " in Goal style, then "Room 12" in weight 500, one line.

| Size | Values |
|---|---|
| Desktop | 32, 99 · 231 × 36 (12 from the stage's top and left) |
| Phone portrait | 30, 92 · 188 × 30 · padding 7 / 12 · Outfit 13 / 18 |
| Phone landscape | 146, 66 · 205 × 34 · Outfit 13 / 18 |

#### `S3-3/Stars`
Three stars at the top right of the stage, earned on the way.
- Frame, auto layout horizontal, gap 4, padding 6 / 10, fill #FFFFFF 94%, corner radius 99, `Shadow/Frame`.
- Star 28 × 28: a five-pointed star with rounded joins, outline 1.9 px. Off: no fill, outline #B9BEC8. On: fill #E2A53A, outline #C98A1C.
- Property Count: 0 · 1 · 2 · 3 (stars fill from the left).

| Size | Values |
|---|---|
| Desktop | 1296, 99 · 112 × 40 · stars at 1306, 1338, 1370 |
| Phone portrait | 260, 92 · 100 × 36 · stars 24 × 24 |
| Phone landscape | 598, 66 · 100 × 36 · stars 24 × 24 |

#### `S3-3/Toast`
One line of feedback at the top centre of the stage. It never blocks anything and disappears by itself 3.6 s after it appears (or sooner, when the next one replaces it).
- Frame hugs its text up to 560 wide, auto layout centred, padding 10 / 18, corner radius 99, horizontally centred on the stage, top edge 12 below the stage's top (y 99). 41 high for one line. Text: Toast style.

| Variant | Fill | Edge and shadow | Text |
|---|---|---|---|
| Info (the opening line) | #FFFFFF | stroke 1 outside #E7E9EE; drop shadow x 0, y 8, blur 18, spread −10, #101828 45% | #16181D |
| Right | #DCF6E6 | stroke 2 inside #BFE5CC; same drop shadow | #136C3E |
| Wrong | #FDECEC | stroke 2 inside #F3B8B8; same drop shadow | #B42323 |

| Size | Values |
|---|---|
| Desktop | top at y 99; one line for every message (widths in the words table below) |
| Phone portrait | top at y 138 (58 below the stage's top, under the goal and stars); always 177 wide at 107; corner radius 16; Outfit 14 / 20; 58 high for two lines, 77 for three, 96 for four |
| Phone landscape | top at y 66; up to 288 wide; corner radius 99; Outfit 14 / 20; 39 high for one line, 58 for two |

Note: at the phone sizes the toast can only use half the stage's width (it starts at the centre line and is pulled back by half its own width), so at portrait every message wraps into a narrow 177 px column, two to four lines deep.
Note: at phone landscape the toast covers the right end of the goal pill (the goal ends at x 351; toasts start between x 278 and 319), hiding "Room 12".

#### `S3-3/Transcript`
Shown only when no sound can play on the device: the directions written out. It stays until "Reset".
- Frame hugs its text up to 620 wide (80% of the stage at most), padding 10 / 16, fill #FDF2DF, stroke 2 inside #F1CF9A, corner radius 14, horizontally centred, bottom edge 72 above the stage's bottom. Text: Transcript style, wraps.

| Size | Values |
|---|---|
| Desktop | 410, 747 · 620 × 56 (two lines) |
| Phone portrait | 107, 608 · 177 × 146 (seven lines) |
| Phone landscape | 278, 214 · 288 × 92 (four lines) |

Note: like the toast, at the phone sizes it can only use half the stage's width.

#### `S3-3/HUD button`
"Reset" (bottom left) and "Ask again" (bottom right). An instance of `Button/Ghost` with this page's sizes.
- Auto layout horizontal, gap 8, centred, padding 8 / 18, height 48, corner radius 99, fill #E9EBEF, drop shadow x 0, y 4, blur 0, #C9CDD5. Icon 19 × 19 then HUD button text.
- "Reset": `Icon/Retry` (circular arrow). "Ask again": `Icon/Speaker`.

| State | What changes |
|---|---|
| Default | as above |
| Hover | no change |
| Pressed | 90% brightness; nothing moves |
| Focus | focus ring |
| Disabled | fill #FFFFFF 96%, text and icon #9AA0AB, lip #CFD3DA |
| Out of the way (ending) | 0% opacity, not tappable |

When each is open: "Reset" is disabled only before the game starts and on the end screen. "Ask again" is open only when the game waits for a choice.
Note: the disabled look (near-white) is lighter than the enabled look (light grey), the reverse of the usual pattern; the page means both to be near-white, but the shared grey fill wins when the button is enabled.

| Size | Reset | Ask again | Text, icon, lip |
|---|---|---|---|
| Desktop | 32, 815 · 105 × 48 | 1271, 815 · 137 × 48 | Outfit 12 / 16, icon 19, gap 8, lip 4 |
| Phone portrait | 30, 766 · 92 × 48 | 241, 766 · 119 × 48 | Outfit 13 / 18, icon 17, gap 2, lip 3 |
| Phone landscape | 146, 318 · 96 × 48 | 573, 318 · 125 × 48 | Outfit 14 / 20, icon 17, gap 3, lip 3 |

All four sit 12 from the stage's corners.

#### `S3-3/Start card`
The first thing on the page: a veil over the map with a small card.
- **Veil**: the whole stage, fill #F3F4F6 at 72%, background blur 3, auto layout centring its child, padding 16.
- **Card**: auto layout vertical, gap 12, centred, padding 26 top, 28 sides, 28 bottom, max width 460, fill #FFFFFF, corner radius 28, drop shadow x 0, y 12, blur 30, spread −18, #101828 45%.
  - Title "Help Ananya find Room 12", Start title style.
  - Body "Listen to the Senior’s directions. Then choose the way at each turning.", Start body style.
  - **Start**: instance of `Button/Hero start`, 6 extra space above it. It has no pulsing ring on this page.

| Size | Card | Title | Body | Start |
|---|---|---|---|---|
| Desktop | 490, 352 · 460 × 258 | 524, 378 · 392 × 37, one line | 518, 427 · 404 × 48, two lines | 620, 493 · 200 × 89 |
| Phone portrait | 34, 334 · 322 × 239 | 62, 360 · 266 × 53, two lines, Switzer 14 / 20 | 62, 424 · 266 × 48 | 135, 490 · 120 × 54 (disc 40, icon 18, Outfit 14 / 20, padding 7 / 22 / 7 / 7, gap 10, lip 2) |
| Phone landscape | 192, 110 · 460 × 212 | 284, 136 · 277 × 26, one line, Switzer 14 / 20 | 220, 174 · 404 × 48 | 362, 240 · 120 × 54 (lip 3) |

Note: at phone portrait the title breaks as "Help Ananya find Room / 12", leaving "12" alone on the second line.

#### `S3-3/Letterbox`
Two black bars, #000000, the full stage width, one at the top and one at the bottom, each 9% of the stage height: 71 at desktop, 67 at phone portrait, 29 at phone landscape. They sit over the map but under the stars and the toast.

#### `S3-3/End card`
The card on the end pictures.
- Auto layout vertical, gap 8, centred, padding 16 top, 28 sides, 20 bottom, width hugs, fill #FFFFFF 96%, corner radius 24, drop shadow x 0, y 12, blur 30, spread −16, #101828 50%. Horizontally centred, bottom edge 16 above the stage's bottom.
  - **Stars**: auto layout horizontal, gap 6; three stars 34 × 34, all on.
  - **Title** "Registration Room Found!", End title style.
  - **Continue**: instance of `Button/Primary`, 149 × 52, padding 10 / 28, gap 8, text "Continue" Outfit 13 / 18 weight 400, then `Icon/Play` 14 × 14, lip 4 #000000. Hidden until the narrator finishes.

| Size | Card | Stars | Title | Continue |
|---|---|---|---|---|
| Desktop | 495, 676 · 450 × 183 (before Continue: 495, 736 · 450 × 123) | 663, 692 · 114 × 34 | 523, 734 · 394 × 45 | 645, 787 · 149 × 52 |
| Phone portrait | 40, 642 · 311 × 168 | 138, 658 | 68, 700 · 255 × 30, Switzer 14 / 20 | 120, 738 · 149 × 52 |
| Phone landscape | 267, 194 · 311 × 168 | 365, 210 | 295, 252 · 255 × 30, Switzer 14 / 20 | 347, 290 · 149 × 52 |

At the phone sizes the card is 60 shorter, and its top 60 lower, until Continue appears (the button and the gap above it are not there).

#### Shared parts used here

| Part | Where and how |
|---|---|
| `Shell/Top bar`, `Shell/Back button`, `Shell/Place pill` | Back 28, 14 · 86 × 44. Place pill 645, 16 · 150 × 40, icon at 661, 26, "Find Room 12" at 689, 27 (90 × 19) |
| `Shell/Panel` | 10, 72 · 1420 × 818, padding 10 |
| `Shell/Stage frame` | 20, 87 · 1400 × 788, corner radius 16, fill #F3E6D6 (see the top of this section) |
| `Button/Ghost` | "Reset", "Ask again" (see `S3-3/HUD button`) |
| `Button/Hero start` | "Start" on the start card |
| `Button/Primary` | "Continue" on the end card |
| `Launch cover` | When the stage is opened from the learning path: kicker "Stage 3", title "Find Room 12". It is already up when the page appears and lifts off into the top bar (see Motion) |

Note: with reduced motion switched on, opening this stage from the learning path leaves a plain black cover (no words) over the whole page, top bar included, and it never lifts, so the stage cannot be seen or used. The learning path asks for the cover even with reduced motion, and this page adds it but then skips the animation that would remove it. Opened any other way, or without reduced motion, the page is normal.

### Screens

Layers that are on every game screen, back to front (desktop):

- **Top bar** (instance of `Shell/Top bar`) · 0, 0 · 1440 × 72 · "Back" · "Find Room 12"
- **Panel** (instance of `Shell/Panel`) · 10, 72 · 1420 × 818
- **Stage** (instance of `Shell/Stage frame`) · 20, 87 · 1400 × 788 · corner radius 16 · fill #F3E6D6 · `Shadow/Frame` · clips content
  - **Map** (instance of `S3-3/Map`) · fills the stage · framing by screen
  - **Signs** (instances of `S3-3/Landmark sign`) · those already passed
  - **Learner** (instance of `S3-3/Learner marker`)
  - **Arrows** or **Room boards**
  - **Letterbox** (instance of `S3-3/Letterbox`) · bars 0 high except in the ending
  - **Goal** (instance of `S3-3/Goal pill`) · 32, 99 · 231 × 36 · "Help Ananya reach Room 12"
  - **Stars** (instance of `S3-3/Stars`) · 1296, 99 · 112 × 40
  - **Reset** (instance of `S3-3/HUD button`) · 32, 815 · 105 × 48 · "Reset"
  - **Ask again** (instance of `S3-3/HUD button`) · 1271, 815 · 137 × 48 · "Ask again"
  - **Transcript** (instance of `S3-3/Transcript`) · only when no sound can play
  - **Toast** (instance of `S3-3/Toast`) · when there is a message

Phone portrait 390 × 844, for every screen: top bar 72 high, Back a 44 × 44 circle with only the chevron at 12, 14, place pill 150 × 40 at 120, 16. Panel 370 × 762 at 10, 72, padding 8. Stage 354 × 746 at 18, 80 (fill #F3E6D6, corner radius 16, clips, no shadow): the map fills it; goal and stars at the top, Reset and Ask again at the bottom (sizes in the components).
Phone landscape 844 × 390, for every screen: top bar 48 high (Back 86 × 40 at 14, 4 with the word "Back"; place pill 150 × 36 at 347, 6). Panel 832 × 336 at 6, 48, corner radius 18, padding 6. Stage 576 × 324 at 134, 54, with `Shadow/Frame`: as desktop, scaled to 41%, except that the portrait, the arrows, the boards, the buttons, the pills and all text keep their minimum sizes (given in the components), so they look large against the map.

Each screen below lists only what it adds to these.

#### Before it begins (no jump id; shown every time the page opens)
The map waits at the overview framing behind a veil. The learner taps "Start", which also lets the browser play sound.

- **Map** · overview framing (the whole building, START at the bottom)
- **Learner** · portrait 777, 643 · 76 × 76 (standing at START)
- **Goal**, **Stars** (0), **Reset** (Disabled), **Ask again** (Disabled) · under the veil, blurred
- **Start card** (instance of `S3-3/Start card`) · veil 20, 87 · 1400 × 788 · card 490, 352 · 460 × 258
  - **Title** · 524, 378 · 392 × 37 · "Help Ananya find Room 12"
  - **Body** · 518, 427 · 404 × 48 · "Listen to the Senior’s directions. Then choose the way at each turning." (breaks before "each")
  - **Start** (instance of `Button/Hero start`) · 620, 493 · 200 × 89 · disc 632, 506 (64 × 64), icon 651, 523 (30 × 30) · "Start" at 714, 518

No arrows and no signs.
Note: the card covers most of the building; only its outline shows through the veil.
Phone portrait: card 322 × 239 at 34, 334 (title on two lines); learner portrait 52 × 52 at 203, 488.
Phone landscape: card 460 × 212 at 192, 110; Start 120 × 54 at 362, 240; learner at 435, 263.

#### Opening (no jump id; follows "Start")
The veil disappears at once. The map stays at the overview for 0.8 s, then the camera glides in to the junction framing on Ananya at START. The opening line appears as a white toast and is spoken; then the directions are spoken (not written). Then the arrows appear and the game waits.

- **Map** · overview, then junction framing on START
- **Learner** · portrait 777, 643, then 682, 454
- **Toast** (Info) · 465, 99 · 511 × 41 · "Follow the Senior’s directions and help Ananya reach Room 12."
- **Reset** · Default (it can restart the opening); **Ask again** · Disabled

States: the toast leaves after 3.6 s, before the directions start. While the directions play (5.6 s) the screen shows only the map, the learner, the goal and the stars. No arrows until both lines have finished.
Phone portrait: toast 177 × 96 at 107, 138 (four lines). Phone landscape: toast 288 × 58 at 278, 66 (two lines), over the end of the goal pill.

#### At a junction (jump ids `START`, `J1`, `J2`, `J3`, `J4`, `J5`)
One layout used six times. Ananya stands at a junction; two or three arrows show the ways she can go. The learner taps one (or presses the arrow keys: up = straight, left, right).

Desktop layer tree, `START`:
- **Map** · junction framing, learner's floor point at 720, 524
- **Learner** (instance of `S3-3/Learner marker`, Standing) · portrait 682, 454 · 76 × 76 · ring centred on 720, 524
- **Straight** (instance of `S3-3/Direction arrow`, Up) · 688, 343 · 64 × 64
- **Left** (instance of `S3-3/Direction arrow`, Left) · 516, 492 · 64 × 64
- **Right** (instance of `S3-3/Direction arrow`, Right) · 860, 492 · 64 × 64
- **Stars** · Count 0
- **Reset**, **Ask again** · Default

| Screen | Arrows (desktop position) | Signs shown (desktop position; ones off the frame not listed) | Stars | What the map shows |
|---|---|---|---|---|
| Start, `START` | Straight Up 688, 343 · Left 516, 492 · Right 860, 492 | none | 0 | Ananya in the middle of the short start corridor at the south end, a window sliver at each end of it, a plant just to her right; the main corridor runs up from her; the Library branch opens to the left higher up; the bottom of the Canteen branch at the top right and a corner of the Store Room door at the top left |
| Junction 1, `J1` | Straight Up 688, 343 · Left 516, 492 | none | 0 | the Library branch to her left, its door sliver at its far end (x 383); the start corridor below; the Canteen branch upper right; the Store Room door upper left |
| Junction 2, `J2` | Straight Up 688, 343 · Right 860, 492 | "Library" 391, 697 | 0 | the Canteen branch to her right (door sliver at x 1050); the Library branch lower left; the Store Room branch and door at the left; the Classroom Wing across the top |
| Junction 3 (turn left), `J3` | Straight Up 688, 343 · Left 516, 492 | "Canteen" 972, 697 | 0 | the north end of the main corridor above her, closed by the window; the Classroom Wing to her left; the room corridor and the three room doors at the top left; the Store Room door lower left |
| Junction 4, `J4` | Straight Left 516, 492 · Left Down 688, 640 | "Classroom Wing" 742, 372 · "Canteen" 1226, 697 | 1 | Ananya in the wing, heading west; the Store Room branch going down from her to its teal door; the room corridor and doors upper left; the wing's west end with a plant at the far left; the main corridor at the right with its window |
| Junction 5 (turn right), `J5` | Straight Left 516, 492 · Right Up 688, 343 | "Classroom Wing" 996, 372 · "Store Room" 923, 686 | 1 | the room corridor going up from her to the three doors; the wing's west end to her left (plant, Washrooms door sliver at x 383); the Store Room branch lower right; the main corridor at the far right |

Learner, arrows and the floor point are in the same place on every junction screen; the map moves under them.

States on these screens:
- **Waiting**: arrows Default; "Ask again" open.
- **Wrong turn**: the tapped arrow turns Wrong and shakes; the other arrows turn Disabled (60%); "Ask again" Disabled; a red toast gives the reason and the same words are spoken. When the line ends (about 2 to 3 s) everything returns to Waiting. Nothing else changes: no star, no movement. The toast stays until 3.6 s after it appeared. Desktop, wrong "Left" at `START`: toast 605, 99 · 230 × 41 "Not left. Go straight first."
- **Right turn**: the tapped arrow turns Right for 0.18 s (the others Disabled), then all arrows disappear, a green toast appears (for example 607, 99 · 225 × 41 "That’s right! Go straight.") and is spoken, and Ananya walks to the next junction. She walks along the centre line, leaving purple dots; the map scrolls after her, so she stays near 720, 524 (while walking she runs up to about 32 px ahead of that point, then the map catches up). A sign appears at once when she leaves the junction it names (Library on leaving J1, Canteen J2, Classroom Wing J3, Store Room J4). At `J3` she turns into the wing and walks on to Junction 4 without another tap; the first star turns on (and pops) as she enters the wing. The second star turns on as she reaches the room choice after `J5`. When she has arrived and the line has ended the arrows of the next junction appear. "Reset" stays open while she walks; "Ask again" is Disabled.
- **Ask again**: the directions are spoken again from the start (5.6 s). The arrows stay but are Disabled (60%), "Ask again" is Disabled, no toast. Then back to Waiting.
- **No sound on the device**: `S3-3/Transcript` at 410, 747 · 620 × 56, "Transcript (audio is not available on this device): Go straight. Take the second left. Then take the first right. Look for Room 12." It appears once the directions would have finished and stays on every later screen until "Reset". Toasts still appear.

Note: during the shake of a wrong arrow (0.45 s), the arrow jumps sideways to the left edge of the stage at its own height (about half of it cut off by the frame) and shakes there, then snaps back to its place. The page's shake and its own placing of the arrow fight over the same position. The same happens to a wrong room board.

Phone portrait: learner portrait 52 × 52 at 169, 420; arrows 48 × 48 at the positions in the component; the map at 36% of the desktop junction size, so much more of the building shows above and below her. Toasts 177 wide at 107, 138.
Note: at phone portrait the arrows overlap the portrait: "Straight" (171, 391 to 439) covers the top of her face (420 to 472), and Left and Right touch its sides.
Phone landscape: as desktop, scaled 41%; learner 52 × 52 at 396, 186; arrows 48 × 48. Toasts at y 66.
Note: at phone landscape `J4`, the "Classroom Wing" sign (402, 165 · 114 × 23) sits on top of the portrait's upper edge, and "Canteen" is partly under "Ask again".

#### Choose the room (jump id `ROOMS`)
After the right turn at Junction 5 the camera zooms in on the room alcove. Three boards float over the three doors; the learner taps one (or uses Tab and Enter).

- **Map** · rooms framing, learner's floor point at 720, 545
- **Learner** · portrait 682, 475 · 76 × 76 · under Room 12's door
- **Room 2** (instance of `S3-3/Room board`) · 461, 321 · 115 × 48 · "Room 2"
- **Room 12** (instance of `S3-3/Room board`) · 663, 321 · 115 × 48 · "Room 12"
- **Room 14** (instance of `S3-3/Room board`) · 864, 321 · 115 × 48 · "Room 14"
- **Sign** "Classroom Wing" · 1106, 712 · 134 × 27 (on the ground right of the room corridor)
- **Stars** · Count 2

What the map shows: the alcove across the middle (x 410 to 1030, y 370 to 560) with the three orange doors on its top wall, a plant right of Room 14, the room corridor running down from Ananya, the wing across the bottom of the frame (plant at its left), and the main corridor's window at the right edge.

States:
- **Wrong room** (Room 2 or Room 14): the board turns Wrong and shakes (see the note under the junctions), the others go Disabled (70%), a red toast and the spoken reason: "That’s Room 2. Look for Room 12." (575, 99 · 290 × 41) or "That’s Room 14. Look for Room 12." (572, 99 · 297 × 41). Then back to waiting. Nothing else changes.
- **Right room** (Room 12): the board turns Right for 0.18 s, then the ending starts.
- **Ask again**: as at the junctions; boards Disabled (70%).

Phone portrait: boards 92 × 48 at y 380 (overlapping, see the component); learner 52 × 52 at 169, 428; "Classroom Wing" sign at 301, 529 (cut off by the frame's right edge); "Store Room" at 271, 678.
Phone landscape: boards at y 136; learner at 396, 194.
Note: at phone landscape the "Classroom Wing" sign (551, 305) is partly under "Ask again".

#### The ending (no jump id of its own; `done` plays it from the room choice)
Three camera shots, then a cut to black. Nothing can be tapped except Back.

1. **Tracking shot** (1.7 s). The letterbox bars slide in; the goal, Reset and Ask again fade out; the boards disappear. A green toast "Excellent! You found Room 12." (589, 99 · 262 × 41) appears on the top letterbox bar and is spoken. The camera closes in on Ananya (end tracking framing) as she walks up to Room 12's door. When she arrives the door turns green (#37C46C) and the third star turns on. At the end of the shot: learner portrait 682, 479; her ring 169 × 146; the three doors 204 wide each across the top of the picture (Room 12's at 638 to 802, green).
2. **Pan** (2.6 s, then 0.45 s still). The toast disappears. The camera pulls back to the overview framing, showing the whole building with all four signs ("Library" 633, 573 · "Canteen" 919, 464 · "Classroom Wing" 665, 303 · "Store Room" 637, 459) and the dotted route she walked from START to Room 12. The portrait stays 76 × 76 and ends at 525, 154, at the top of the building.
3. **Push-in** (1.8 s). The camera moves in close on Room 12's door. 0.9 s in, Ananya walks up through the door while her portrait fades out and shrinks; 0.25 s later the whole stage fades to black (0.7 s).

Desktop layers added during the ending:
- **Letterbox** (instance of `S3-3/Letterbox`) · top bar 20, 87 · 1400 × 71 · bottom bar 20, 804 · 1400 × 71
- **Toast** (Right) · 589, 99 · 262 × 41 (shot 1 only)
- **Stars** · 1296, 99 · Count 2, then 3
- **Black** (rectangle) · 20, 87 · 1400 × 788 · #000000 · 0% to 100%

Note: when the ending is opened from the dev menu (`done`), the route was not walked, so the pan shows no dotted trail (only one dot). In play, the pan shows a purple dotted line along the whole route.
Phone portrait: bars 354 × 67; toast 177 × 58 at 107, 138 (it straddles the lower edge of the top letterbox bar); at the end of shot 1 the portrait is at 169, 429.
Phone landscape: bars 576 × 29; toast 238 × 39 at 303, 66; portrait at 396, 196.

#### Registration (end) (jump id `done`)
The registration office comes up out of the black. Ananya says her line over the first picture; the second picture fades in over it while the narrator speaks; then "Continue" appears.

- **End** (frame) · 20, 87 · 1400 × 788 · fill #000000 · clips
  - **Picture 1** (image, fill) · 20, 87 · 1400 × 788 · `registration-1-arrives.webp`
  - **Picture 2** (image, fill) · 20, 87 · 1400 × 788 · `registration-2-hands-over.webp` · 0% until Ananya's line ends, then 100%
  - **Card** (instance of `S3-3/End card`) · 495, 676 · 450 × 183
    - **Stars** · 663, 692 · 114 × 34
    - **Title** · 523, 734 · 394 × 45 · "Registration Room Found!"
    - **Continue** (instance of `Button/Primary`) · 645, 787 · 149 × 52 · "Continue" at 673, 802 · play icon at 752, 806

States: before the narrator finishes, the card has no Continue (495, 736 · 450 × 123). When Continue appears it takes the keyboard focus; in the dev-menu view (and after keyboard use) it shows the focus ring and loses its lip. "Continue" marks Stage 3 as done and opens the Segment 3 learning path. The game's own controls are hidden behind the pictures.
Note: the card covers the lower middle of the pictures, including Ananya's legs and the front of the desk.
Phone portrait: the pictures crop to the middle of the scene (Ananya at the doorway and the end of the desk); card 311 × 168 at 40, 642, title Switzer 14 / 20.
Phone landscape: card 311 × 168 at 267, 194, title Switzer 14 / 20.
Note: at phone landscape the card covers more than half of the picture's height, hiding both people from the shoulders down.

#### 3D not available (no jump id; shown when the device or browser cannot draw the map)
No map and no start card. Nothing can be done here except go Back.

- **Stage** fill #F3E6D6 shows (no map)
- **Goal**, **Stars** (0), **Reset** (Disabled), **Ask again** (Disabled) · as on every screen
- **Message** (text) · 20, 87 · 1400 × 788 · padding 140 · centred both ways · Fallback style · "This game needs 3D graphics, which this device or browser has turned off."

Note: the learner's portrait is never placed, so the bottom 7 px of it (a purple and white arc) shows at the stage's top left corner, partly under the goal pill.
Phone portrait: message padding 35, wraps to several lines in the middle of the frame. Phone landscape: padding 58.
Not measured: reached by switching off the browser's 3D drawing in the measuring tool, not on a real device without 3D.

### All the words

Top bar: "Back" · "Find Room 12".

Launch cover (when opened from the learning path): "Stage 3" / "Find Room 12".

Before it begins: "Help Ananya find Room 12" · "Listen to the Senior’s directions. Then choose the way at each turning." · "Start".

On every game screen: "Help Ananya reach Room 12" ("Room 12" heavier) · "Reset" · "Ask again".

Opening: toast "Follow the Senior’s directions and help Ananya reach Room 12." (also spoken). Spoken only, never written unless there is no sound: "Go straight. Take the second left. Then take the first right. Look for Room 12."

No sound on the device: "Transcript (audio is not available on this device): Go straight. Take the second left. Then take the first right. Look for Room 12."

Feedback (each is shown as a toast and spoken; width of the one-line toast at desktop, and at phone landscape):

| Where | Choice | Toast | Kind | Desktop width | Landscape |
|---|---|---|---|---|---|
| Start | Straight | "That’s right! Go straight." | Right | 225 | 205 |
| Start | Left | "Not left. Go straight first." | Wrong | 230 | 209 |
| Start | Right | "Not right. Go straight first." | Wrong | 240 | 219 |
| Junction 1 | Straight | "Good! Keep going straight." | Right | 242 | 220 |
| Junction 1 | Left | "This is the first left. Take the second left." | Wrong | 343 | 288, two lines |
| Junction 2 | Straight | "That’s right! Keep going straight." | Right | 289 | 262 |
| Junction 2 | Right | "This is a right turning. Look for the second left." | Wrong | 391 | 288, two lines |
| Junction 3 | Left | "Well done! Take the second left." | Right | 277 | 251 |
| Junction 3 | Straight | "This is the second left. Turn left here." | Wrong | 315 | 286 |
| Junction 4 | Straight | "Good! Keep going straight." | Right | 242 | 220 |
| Junction 4 | Left | "Not left. Look for the first right." | Wrong | 277 | 251 |
| Junction 5 | Right | "Great! Take the first right." | Right | 236 | 214 |
| Junction 5 | Straight | "This is the first right. Turn right here." | Wrong | 314 | 285 |
| Rooms | Room 12 | "Excellent! You found Room 12." | Right | 262 | 238 |
| Rooms | Room 2 | "That’s Room 2. Look for Room 12." | Wrong | 290 | 263 |
| Rooms | Room 14 | "That’s Room 14. Look for Room 12." | Wrong | 297 | 269 |

At phone portrait every toast is 177 wide: 58 high (two lines), except "This is a right turning. Look for the second left." (77, three lines) and the opening line (96, four lines).

Landmark signs: "Library" · "Canteen" · "Classroom Wing" · "Store Room".

Room boards: "Room 2" · "Room 12" · "Room 14".

End: "Registration Room Found!" · "Continue". Spoken only: "Here it is! Room 12." (Ananya, over the first picture) · "Well done! You listened carefully and followed the directions correctly." (narrator, over the second picture).

No 3D: "This game needs 3D graphics, which this device or browser has turned off."

Words inside the pictures (part of the art, not text layers): "REGISTRATION OFFICE" on a teal sign in both end pictures; in the portrait, clock numbers and the letters "den" of a sign.

### Motion

| What | When | How |
|---|---|---|
| Launch cover on arrival | Page opened from the learning path | Already covering the page; its words rise 28 and fade out (0.3 s, ease in, from 0.35 s; the title 0.04 s after the kicker); from 0.42 s the black lifts up into the top bar (0.6 s, ease in and out). About 1 s in all. With reduced motion it does not lift (see the note under "Shared parts used here") |
| Start veil | Tap "Start" | Disappears at once |
| Opening camera | After "Start" | Holds the overview 0.8 s, then follows Ananya in (springy ease that covers about 63% of the remaining distance every 0.17 s; settles in about 1 s) |
| Arrows, boards, signs, toasts, transcript, "Continue" | On showing or hiding | Appear and disappear at once, no animation |
| Arrow and board colours | Hover, Right, Wrong | 0.15 s ease (arrows only; boards change at once) |
| Wrong arrow or board | On tap | Shakes sideways: 0, −6, 6, −4, 4, −2, 0 px over 0.45 s, linear (see the note under the junction screens) |
| Right arrow or board | On tap | Holds the Right look for 0.18 s, then the walk starts |
| Walk | After a right choice | Ananya moves along the corridor centre line with a gentle start and stop; time = distance ÷ 3 + 0.25 s (1.6 s between neighbouring junctions; 0.9 s + 0.9 s through the wing turn; 1.9 s up to the rooms). Portrait bobs 2.5 px up and down about twice a second. A trail dot is laid every 0.7 tile. The camera follows with the same springy ease |
| Camera to the rooms | Arriving after Junction 5 | Zooms in from the junction to the rooms framing with the springy ease |
| Star | When earned | Pops to 150% and back, 0.16 s each way, ease out; the colour changes at once |
| Letterbox bars | Ending, shot 1 | Grow from 0 to 9% of the stage height, 0.6 s, custom bezier 0.2, 0.7, 0.2, 1 (fast start, soft stop) |
| Goal, Reset, Ask again | Ending, shot 1 | Fade to 0%, 0.3 s ease |
| Tracking shot | Ending | Camera to the end tracking framing over 1.7 s, ease in and out (cubic), while Ananya walks 0.9 tile north to the door in 1.7 s |
| Room 12 door | End of the tracking shot | Turns green at once |
| Pan | Ending, after the spoken line ends (and at least 0.5 s after she arrives) | Camera to the overview framing over 2.6 s, ease in and out (cubic); then 0.45 s still |
| Push-in | Ending | Camera to the end push-in framing over 1.8 s, ease in and out (cubic) |
| Ananya leaves | 0.9 s into the push-in | Walks 1 s north through the door; the portrait fades to 0% and shrinks to 55% over 0.7 s, ease |
| Black | 0.25 s after she starts to leave | Fades in over 0.7 s, ease; holds 0.4 s after the push-in ends |
| End pictures | After the black | The end frame fades in over 0.7 s, ease; the black behind it is removed 0.75 s later |
| Second picture | After Ananya's line (about 2 s) | Fades in over the first, 0.5 s, ease; the narrator starts 0.45 s later |
| "Continue" | After the narrator's line (about 5 s) | Appears at once, with keyboard focus |
| Buttons | Hover, press | Colour change 0.15 s; pressed is 90% brightness; nothing moves |
| Reduced motion | Whole stage | The camera jumps instead of gliding; walks take 45% of the time with no bob; no shake and no star pop; waits are cut to 0.06 s; in the ending there is no pan and no walk-in: after the tracking shot the screen goes straight to black; bars, black, portrait and pictures change without fading. The spoken lines still play in full |

Times the game waits on sound: the opening line 4.5 s, the directions 5.6 s; each feedback line 1.7 to 3.3 s (a wrong choice is locked for the length of its line, at least 0.3 s; after a right choice the next arrows wait for the line, the walk and 0.25 s); "Ask again" 5.6 s; the end lines 2.0 s and 5.0 s. From tapping Room 12 to "Continue" is about 16 s.

### How the screens connect

| From | What the learner does (or what ends) | To |
|---|---|---|
| Learning path, or Stage 2's "Start the activity" | opens Stage 3 | Before it begins (with the launch cover lifting when it came from the learning path; with reduced motion, from the learning path, a black screen that stays) |
| Before it begins | taps "Start" | Opening |
| Opening | the directions end | Start (`START`) |
| Start | taps Straight (or presses the up arrow key) | Junction 1 (`J1`), after the walk |
| Junction 1 | taps Straight | Junction 2 (`J2`) |
| Junction 2 | taps Straight | Junction 3 (`J3`) |
| Junction 3 | taps Left | Junction 4 (`J4`), through the wing; star 1 |
| Junction 4 | taps Straight | Junction 5 (`J5`) |
| Junction 5 | taps Right | Choose the room (`ROOMS`); star 2 |
| Any junction | taps a wrong arrow | same screen, Wrong turn state, then back to waiting |
| Choose the room | taps "Room 2" or "Room 14" | same screen, Wrong room state, then back to waiting |
| Choose the room | taps "Room 12" | The ending (tracking, pan, push-in, black); star 3 |
| The ending | ends | Registration (end) (`done`) |
| Registration (end) | taps "Continue" | Segment 3 learning path, with Stage 3 marked done |
| Any junction or the room choice | taps "Ask again" | same screen; the directions are spoken again |
| Opening, any junction, walking, the room choice | taps "Reset" | Opening (from START: no stars, no signs, no trail, sound restarted) |
| Any screen | taps "Back" or the place pill | Segment 3 learning path |
| Opening the page on a device without 3D | — | 3D not available |

### Pictures and sounds used

| What it shows | File path in the repository | Size in pixels | Where it is used |
|---|---|---|---|
| Ananya's face and shoulders (wavy brown hair in a low ponytail, mauve kurta, bag strap), looking up and to the right with a smile; a clock edge at the left and part of a teal sign at the right | `segment-3/src/assets/art/stage3/ananya-face.png` | 320 × 320 | Learner portrait |
| Registration office: Ananya walks in through an open orange door, smiling, holding a lavender folder; a staff member in a blue shirt with a lanyard smiles from behind an orange desk with a computer; "REGISTRATION OFFICE" sign, noticeboard, potted plant, windows with trees, lilac tiled floor | `segment-3/src/assets/art/stage3/registration-1-arrives.webp` | 1672 × 941 | End, first picture |
| The same room: Ananya hands her form across the desk to the staff member | `segment-3/src/assets/art/stage3/registration-2-hands-over.webp` | 1672 × 941 | End, second picture |
| The building (floor, walls, doors, windows, plants, ring, shadow, trail) | drawn by `segment-3/src/stage3/map.js` and `game.js` with `segment-3/lib/three.module.min.js` | drawn | `S3-3/Map` (no picture file) |
| Icons: back chevron, speech bubble, circular arrow, speaker, play | `segment-3/src/ui/icons.js` | vector, 24 grid | Top bar, Reset, Ask again, Start, Continue |
| Direction arrow glyph and star | `segment-3/src/stage3/ui.js` | vector, 48 and 24 grids | Direction arrows, stars |
| Spoken: "Follow the Senior’s directions and help Ananya reach Room 12." | `segment-3/src/assets/audio/stage3/intro.mp3` | 4.5 s | Opening |
| Spoken: "Go straight. Take the second left. Then take the first right. Look for Room 12." | `segment-3/src/assets/audio/stage3/directions.mp3` | 5.6 s | Opening, "Ask again" |
| Spoken feedback, right choices: `ok-start` 1.7 s · `ok-j1` 1.8 s · `ok-j2` 2.2 s · `ok-j3` 2.2 s · `ok-j4` 1.9 s · `ok-j5` 2.1 s · `ok-rooms` 2.4 s | `segment-3/src/assets/audio/stage3/ok-*.mp3` | as listed | The words of the Right toasts |
| Spoken feedback, wrong choices: `no-start-left` 2.2 s · `no-start-right` 2.0 s · `no-j1` 2.6 s · `no-j2` 3.3 s · `no-j3` 2.2 s · `no-j4` 2.4 s · `no-j5` 2.6 s · `no-room-2` 2.3 s · `no-room-14` 2.9 s | `segment-3/src/assets/audio/stage3/no-*.mp3` | as listed | The words of the Wrong toasts |
| Ananya: "Here it is! Room 12." | `segment-3/src/assets/audio/stage3/done-ananya.mp3` | 2.0 s | End, first picture |
| Narrator: "Well done! You listened carefully and followed the directions correctly." | `segment-3/src/assets/audio/stage3/done-narrator.mp3` | 5.0 s | End, second picture |

If a recording cannot play, the device's own voice reads the line (Indian English, a little slower than normal); if there is no voice either, the game goes on silently and the directions are shown as the transcript.
Not measured: which voice speaks the opening, the directions and the feedback lines (the recordings were not listened to); only the two end lines are named by their files.

## 12. Segment 7 · Stage 1 · Meet Meera

The learner watches a short picture story twice. Ananya leaves Room 2, asks a stranger the way to Room 12, asks her to speak slowly, says the directions back and gives her name. The first time (the guided round) the story stops three times and the learner says Ananya's line with two example sentences on screen. The second time (the independent round) it stops four times with no examples. The learner then listens back to the recordings, answers two questions and sees "Well done".

Page address: `segment-7/index.html`. Jump to a screen with `window.meetMeera.jump('<id>')`.

Top bar on this page: instance of `Shell/Top bar` with `Shell/Back button` ("Back", goes to the Segment 7 learning path), `Shell/Place pill` with a speech-bubble icon and "Meet Meera", and one `Shell/Status pill` at the right. There is no `Shell/Top bar button`. The status pill text follows the screen:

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

Text styles this stage adds:

| Name | Font | Size / line height | Weight | Other |
|---|---|---|---|---|
| S7-1/Title | Switzer | 14 / 20 | 400 |, #16181D, centred |
| S7-1/Card title | Switzer | 14 / 20 | 400 |, #16181D, centred |
| S7-1/Lead | Outfit | 14 / 20 | 400 | #3D4250, centred |
| S7-1/Note | Outfit | 13 / 18 | 400 | #6A7080, centred |
| S7-1/Prompt | Switzer | 14 / 20 | 400 |, #FFFFFF, centred |
| S7-1/Subtitle | Outfit | 14 / 20 | 400 (name 500) | #FFFFFF, name #C6F1D5, centred |
| S7-1/Hint line | Outfit | 14 / 20 | 400 | #16181D, centred |
| S7-1/Hint label | Outfit | 13 / 18 (not shown at phone landscape) | 400 | upper case, #8A4FB0 |
| S7-1/Mic status | Outfit | 13 / 18 | 400 | #FFFFFF, numbers fixed width |
| S7-1/Button label | Outfit | 14 / 20 | 400 | |
| S7-1/Question | Switzer | 14 / 20 | 400 |, #16181D, left |
| S7-1/Option text | Outfit | 14 / 20 | 400 (letter 500) | #16181D |
| S7-1/Option tag | Outfit | 13 / 18 | 400 | colour of the option state |
| S7-1/Feedback | Outfit | 13 / 18 | 400 | colour of the feedback kind, left |
| S7-1/Marker label | Outfit | 13 / 18 | 400 | centred |
| S7-1/Marker small | Outfit | 13 / 18 | 400 | #6A7080 |
| S7-1/Review line | Outfit | 13 / 18 | 400 (name 500) | #16181D, name #136C3E |

The font files are Outfit (variable) and Switzer (variable).

### Components this stage adds

Pill buttons here are instances of `Button/Primary` and `Button/Ghost`. Their measured size on this stage: desktop 59 high, at least 126 wide, side padding 37, label 14 / 20; big size at least 224 wide, side padding 43, label 14 / 20. Portrait and landscape: 44 high, at least 88 wide, side padding 21, label 12 / 16; big size 140 × 44, label 13 / 18 (portrait) or 17 (landscape). Hover and pressed: the whole button at 92% brightness, no movement. Disabled: fill #E3E6EB, lip #CFD3DA, label #9AA0AB.

#### `S7-1/Text button`
The second, quieter choice on the title card. No fill, no shadow, radius 99, same height and padding as a regular pill button. Label Outfit 14 / 20 (portrait and landscape 15), weight 400, #3D4250, underlined (underline 20% of the text size below the baseline).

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
The words of the line being spoken. Hugs its text up to 82% of the frame width (96% in portrait), then wraps. Fill #16181D at 90%. One text layer, style S7-1/Subtitle: the speaker's name in weight 500, #C6F1D5, followed by a colon, a space, then the line in #FFFFFF.

| Size | Radius | Padding (top/bottom, sides) | Bottom edge above the bottom of the picture |
|---|---|---|---|
| Desktop | 17 | 15, 32 | 34 |
| Portrait | 5 | 7, 14 | 6 |
| Landscape | 7 | 8, 17 | 14 |

#### `S7-1/Time warning`
A small amber pill in the top left corner of the picture. Fill #FDF2DF, radius 99, drop shadow x 0, y 3, blur 0, spread 0, #F1CF9A, text Outfit weight 400, #A3610C. Desktop: 144 × 39 at 20 from the frame's top and left, padding 7 and 18, text 13 / 18. Portrait and landscape: 95 × 25, 6 (portrait) or 8 (landscape) from the top and left, padding 5 and 12, text 12 / 16. Text: "1 minute left".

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
The top row of a question card. Horizontal, centred vertically, gap 11 (8 on phones). A lilac circle (#F3D3F6; desktop 40 × 40, phones 29 × 29) holding a question-mark icon (#8A4FB0; desktop 23, phones 16); the label "Check" (Outfit, weight 400, #16181D; desktop 18, phones 13); and at the far right the count "1 of 2" or "2 of 2" (Outfit, weight 400, #6A7080, same size).

#### `S7-1/Option`
An answer choice. Full width of the card, horizontal auto layout, centred vertically. Fill #FFFFFF, stroke 2 inside #E1E4EA, drop shadow x 0, y 3, blur 0, spread 0, #E1E4EA. Parts: a letter chip (circle, fill #EEF0F4, letter "A", "B" or "C" in weight 500), the answer text (fills the space), and in some states a tag at the right.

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
- **Waiting for the browser's permission question** (after "Start" is tapped): a line appears between the privacy note and the buttons, "Please allow the microphone if your browser asks." (Outfit 13 / 18, weight 400, #3557C5, centred, 560 × 27), both buttons are disabled, and the card grows to 644 × 488 at 398, 237.
- **This browser cannot record**: the privacy note becomes the microphone-off icon and "This browser cannot record here. You can still say it aloud." There is no "Start without microphone" button. Card 644 × 378 at 398, 292; "Start" at 608, 577.

Phone portrait 390 × 844: the picture is 350 × 197 at the top of the frame (20, 82) and the scrim covers the whole frame (350 × 742). Sound button 44 × 44 at 320, 88. Card 322 × 283 at 34, 311, radius 18, padding 19 and 24, gap 9. Title 14 / 20, lead 14 / 20 (two lines), note 13 / 18 with an 18 icon, "Start" 140 × 44 at 125, 482, text button 222 × 44 at 84, 531.

Phone landscape 844 × 390: picture fills the frame (138, 58 · 569 × 320). Sound button 44 × 44 at 654, 66. Card 300 × 251 at 272, 93, radius 18, padding 14 and 17, gap 6. Title 14 / 20, lead 14 / 20, note 13 / 18, "Start" 140 × 44 at 352, 238, text button 217 × 44 at 313, 286.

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

Phone portrait: picture 350 × 197 at 20, 82; the rest of the frame below it is empty (#F3F4F6). Subtitle bar inside the picture, 6 above its bottom edge; the longest line is 336 × 47 at 27, 226 (text 13 / 18, two lines). Time warning 95 × 25 at 26, 88.

Phone landscape: as desktop, scaled to the 569 × 320 frame, with the minimum sizes: subtitle text 14 / 20, the longest line 466 × 54 at 189, 310; time warning 95 × 25 at 146, 66; sound button 44 × 44 at 654, 66.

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

Phone portrait 390 × 844: the picture, prompt and bubble are in the top 350 × 197; the dock is the rest of the frame (20, 279 · 350 × 545, padding 18 and 14, gap 14, content centred vertically, no entry animation). Prompt 124 × 23 at 133, 86 (text 13 / 18). Bubble 59 × 29 at 190, 124. Ready: microphone 72 × 72 at 96, 453; "Continue" 107 × 44 at 187, 467; status 313 × 26 at 39, 539; hints 322 × 71 at 34, 579 (label 12 / 16, lines 14 / 20). Recording: "Skip" 88 × 44 at 52, 467; microphone at 159, 453; "Done" 88 × 44 at 250, 467; status 125 × 26 at 133, 539.

Phone landscape 844 × 390: everything is over the picture, as desktop. Prompt 172 × 36 at 336, 69 (text 14 / 20). Bubble 97 × 48 at 414, 125. Dock 421 × 133 at 212, 239, gap 4, bottom edge 6 above the frame's bottom. Ready: microphone 60 × 60 at 333, 239; "Continue" 105 × 44 at 406, 247; status 288 × 20 at 278, 303 (text 13 / 18); hints 421 × 45 at 212, 327 with no label, two lines of 13 / 18. Recording: "Skip" 88 × 44 at 290, 247; microphone at 392, 239; "Done" 88 × 44 at 466, 247; status 113 × 20 at 365, 303.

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

Phone portrait: card 322 × 174 at 34, 366; title 14 / 20; lead 14 / 20; "Start" 140 × 44 at 125, 477.
Phone landscape: card 300 × 155 at 272, 141; title 14 / 20; lead 14 / 20; "Start" 140 × 44 at 352, 238.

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

Phone portrait: card 322 × 379 at 34, 263 (hint: 322 × 408 at 34, 249; answer shown: 322 × 434 at 34, 236). Head 29 high; question 14 / 20 on two lines; options 274 × 44, gap 6; feedback place at least 40 high; "Continue" 107 × 44 centred.
Phone landscape: card 330 × 297 at 257, 69, which is the full height the frame allows. Question 14 / 20 on two lines; options 296 × 44, gap 4.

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

## 13. Segment 7 · Stage 2 · Ask Before You Guess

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

Status pill words and widths: "Story" (62) on the title and on "Three ways to ask"; "Chemist · 1 of 4" (121), "City bus · 2 of 4" (122), "Bank · 3 of 4" (103), "Railway enquiry · 4 of 4" (172) on every screen of that place, including its time-ran-out card; "Done" (62) on "Great!". There is no `Shell/Top bar button`. "Back" goes to the Segment 7 learning path.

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

Text styles this stage adds:

| Name | Font | Size / line height | Weight | Other |
|---|---|---|---|---|
| S7-2/Title | Switzer | 14 / 20 | 400 |, #16181D, centred |
| S7-2/Card title | Switzer | 14 / 20 | 400 |, #16181D, centred |
| S7-2/Lead | Outfit | 14 / 20 | 400 | #3D4250, centred (the narration on the title card is left-aligned) |
| S7-2/Step title | Switzer | 14 / 20 | 400 |, #16181D, centred ("Ask the person") |
| S7-2/Line | Outfit | 13 / 18 | 400 | #3D4250, left |
| S7-2/Tag | Outfit | 13 / 18 | 400 | upper case, colour of the tag |
| S7-2/Phrase | Outfit | 13 / 18 | 400 | #16181D, left |
| S7-2/Mic word | Outfit | 13 / 18 | 400 | #6A7080, left |
| S7-2/Recording status | Outfit | 13 / 18 | 400 | #FFFFFF, numbers fixed width |
| S7-2/Question | Switzer | 14 / 20 | 400 |, #16181D, left |
| S7-2/Number | Roboto Mono (the real page falls back to Courier; see the note below) | 14 / 20 | 400 | centred, colour of the card state |
| S7-2/Number tag | Outfit | 12 / 16 | 400 | colour of the card state |
| S7-2/Feedback | Outfit | 13 / 18 | 400 | colour of the feedback, left |
| S7-2/Feedback wide | Outfit | 13 / 18 | 400 | colour of the feedback, left |
| S7-2/Teach phrase | Outfit | 13 / 18 | 400 | #16181D, left |
| S7-2/Teach note | Outfit | 13 / 18 | 400 | #6A7080, left |
| S7-2/Caption | Outfit | 14 / 20 | 400 (name 500) | #FFFFFF, name #C6F1D5, centred |
| S7-2/Time note | Outfit | 13 / 18 | 400 | #A3610C |
| S7-2/Button label | Outfit | 14 / 20 | 400 | |

The font files are Outfit (variable) and Switzer (variable).

Note: the number cards ask for the font "Roboto Mono", which Stage 2's stylesheet never loads (the only copy of the font file is in `segment-3/src/assets/fonts/roboto-mono/`) and which was not installed on the measuring machine. The browser falls back to its default monospace font, and the numbers are seen in Courier Bold (slab serifs). In Figma use Roboto Mono Regular, the font the stylesheet asks for.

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

Pill buttons here are instances of `Button/Primary` and `Button/Ghost`. Their measured size on this stage: desktop 59 high, at least 126 wide, side padding 37, label 14 / 20, icon 33 with a gap of 12; big size at least 224 wide, side padding 43, label 14 / 20, icon 39, gap 14. Portrait: 44 high, at least 88 wide, side padding 21, label 12 / 16, icon 19; big 140 × 44, label 13 / 18, icon 22. Landscape: 44 high, at least 88 wide, side padding 21, label 12 / 16, icon 19; big 140 × 44, label 13 / 18, icon 21. Primary: fill #1D1F25, lip #000000, label #FFFFFF. Ghost: fill #E9EBEF, lip #C9CDD5, label #16181D. Hover and pressed: the whole button at 92% brightness, no movement. Disabled: fill #E3E6EB, lip #CFD3DA, label and icon #9AA0AB. Playing (only the "Slow" ghost button while the slow line replays): an outline 3 thick, 2 outside the edge, #2FAE62 at 50%.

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
| Desktop | 14 / 20 | 20 | 8, 14 | 14 | 54 × 54 | 28 | 26 |
| Phones | 75 (two lines) / 94 (three lines) | 14 | 8, 14 | 14 | 38 × 38 | 20 | 20 |

| State | What changes |
|---|---|
| Default | As above |
| Hover, pressed | 96% brightness |
| Playing | stroke #136C3E and lip #136C3E |

#### `S7-2/Caption bar`
The words of a counter person's line, shown only when the captions button is on (and, on a dev switch, when sound is turned off for the whole page). Hugs its text up to 70% of the frame width (96% in portrait), then wraps. Fill #16181D at 90%. One text layer, style S7-2/Caption: the speaker's name in weight 500, #C6F1D5, then a colon and a space, then the line in #FFFFFF.

| Size | Radius | Padding (top/bottom, sides) | Place |
|---|---|---|---|
| Desktop | 17 | 15, 32 | centred, top edge at y 188 (101 below the frame's top) |
| Portrait | 5 | 7, 14 | centred, inside the picture, bottom edge 6 above the picture's bottom |
| Landscape | 7 | 8, 17 | centred, top edge at y 99 |

Variant "no sound file": a second line under the words, "(no sound file: text shown instead)", at 72% of the text size, #FDE8B0. It appears only if a sound file is missing; with the files supplied it is never seen. Not measured: this variant cannot be reached with the supplied files; the description is from the stage's styles.

#### `S7-2/Time note`
A small amber pill in the top left corner of the picture. Fill #FDF2DF, radius 99, drop shadow x 0, y 3, blur 0, spread 0, #F1CF9A, style S7-2/Time note. Desktop 215 × 39 at 40, 107, padding 7 and 18. Portrait 143 × 25 at 26, 88; landscape 143 × 25 at 146, 66; padding 5 and 12. Text: "30 seconds left here".

#### The narrator on this stage
She is the Segment 3 narrator: a woman with shoulder-length dark wavy hair, a sage-green blazer over a white blouse and a small teal pin. Her mouth follows her own clips (the recap, "Good. You asked…", "Guessing is risky…", every right, hint and answer line, and "Great!…"). She does not speak or move her mouth for the counter staff's lines or for the three teaching phrases, which are in other voices. If her pictures cannot be loaded, her places are not shown and the cards stand alone with all four corners rounded.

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

Phone portrait 390 × 844: the picture is 350 × 197 at the top of the frame (20, 82); the scrim covers the whole frame (350 × 742), so the light area under the picture darkens towards the bottom. Corner buttons 44 × 44 at 268, 88 and 320, 88. The narrator is a round picture 105 × 105 at 143, 452; the card is 322 × 305 at 34, 505, radius 16 on all corners, padding 60 top (room for the narrator), 24 sides, 19 bottom, gap 9. Title 274 × 74 at 58, 565, 14 / 20, two lines ("Ask Before You" / "Guess"). Narration 274 × 86 at 58, 648, 14 / 20, four lines. "Listen" (and later "Start") 140 × 44 at 125, 747; play icon 22.

Phone landscape 844 × 390: the picture fills the frame (138, 58 · 569 × 320). Corner buttons 44 × 44 at 602, 66 and 654, 66. Narrator 85 × 202 at 214, 165; card 330 × 202 at 300, 165, radius 18 on the right corners, padding 14 and 17, gap 6. Title 296 × 29 at 317, 178, 14 / 20, one line. Narration 296 × 86 at 317, 214, 14 / 20, four lines. "Listen" / "Start" 140 × 44 at 395, 309.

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

Phone portrait: the scrim covers the whole frame. Card 322 × 388 at 34, 259, radius 18, padding 19 and 24, gap 9. Title 274 × 28 at 58, 278 (14 / 20). Rows 274 wide, gap 6: 274 × 75 at 58, 315; 274 × 75 at 58, 396; 274 × 94 at 58, 478; circle 38 × 38 (icon 20) at 17 from the row's left; text column 154 wide; phrase 14 / 20 on two or three lines; note 13 / 18; speaker icon 20. "Continue" 140 × 44 at 125, 584.

Phone landscape: card 330 × 297 at 257, 69, which is the full height the frame allows; radius 18, padding 14 and 17, gap 6. Title 296 × 25 at 274, 83 (14 / 20). Rows 296 wide, gap 5: at 274, 115 (75 high), 274, 194 (75), 274, 274 (94); text column 176 wide. "Continue" 140 × 44 at 352, 376.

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
| Number cards (the right one is marked) | 3, **5**, 7 | 12, **21**, 31 | **4**, 14, 40 | **3**, 4, 13 |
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

Phone portrait: lower card 326 × 94 at 32, 291 (ready) or 326 × 88 (playing), padding 16, row gap 13. Speaker 56 × 56 at 48, 310 (icon 30). Text column 225 wide at 117: tag 52 × 18 at 117, 309; line 14 / 20; "Listen carefully. You will hear it once." wraps to two lines (225 × 39 at 117, 330); "Listening…" is one line with bars 25 × 15. Caption bar (chemist) 336 × 64 at 27, 209, three lines, 13 / 18.
Phone landscape: lower card 489 × 70 at 177, 303, padding 7 and 12, row gap 9. Speaker 56 × 56 at 189, 310. Text column 400 wide at 254: tag 52 × 18 at 254, 319; line 400 × 20 at 254, 340, one line. Caption bar (chemist) 398 × 74 at 223, 99, three lines, 14 / 20.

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
- Ready: card 326 × 255 at 32, 291. Title 122 × 21 at 134, 307 (14 / 20). Row 263 × 64 at 64, 338, gap 11: "Skip" 88 × 44 at 64, 348; microphone 64 × 64 at 163, 338 (button 50); "Tap to ask" 88 × 18 at 238, 361 (14). Phrases 294 wide at 48, gap 4: 294 × 48 at 48, 416 (two lines), 294 × 29 at 48, 468, 294 × 29 at 48, 501; text 14 / 20, icon 19.
- Opening: row 294 × 64 at 48, 338: "Cancel" 88 × 44 at 48, 348; microphone at 147, 338; "Opening the microphone…" on two lines, 119 × 36 at 223, 352.
- Recording: card 326 × 292. Row 266 × 64 at 62, 338: "Cancel" 91 × 44 at 62, 348; microphone at 165, 338; "Done" 88 × 44 at 240, 348. Status pill 125 × 26 at 133, 412. Phrases from y 452.
- No microphone: card 326 × 265. Line 254 × 20 at 68, 338 (14 / 20, centred); row 212 × 44 at 89, 367: "Skip" 88 × 44, "I’ve asked" 113 × 44 at 188, 367. Phrases from y 425.

Phone landscape (controls and phrases side by side, gap 14):
- Ready: card 489 × 113 at 177, 260, padding 7 and 12. Controls 250 × 79 at 189, 277, gap 3: title 109 × 18 at 260, 277 (14 / 20); row 250 × 58 at 189, 298, gap 8: "Skip" 88 × 44 at 189, 305; microphone 58 × 58 at 285, 298 (button 45); "Tap to ask" 88 × 18 at 351, 318. Phrases 202 wide at 453, 267, gap 3: 202 × 37 (two lines), 202 × 37 (two lines), 202 × 20; text 13 / 18, icon 16.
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

Phone portrait: card 326 × 86 (asked; the text wraps to two lines, 239 × 39) or 326 × 67 (skipped; one line), feedback 294 wide at 48, 307, text 14 / 20, icon 19.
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
- Open: card 326 × 241 at 32, 291. Head 294 × 33 at 48, 307 (circle 33, question 14 / 20 at 90, 311). Numbers 294 × 56 at 48, 352, gap 8: three cards 93 × 56 at x 48, 149 and 249. Feedback place 294 × 40 at 48, 420. Buttons 294 × 44 at 48, 472, centred, gap 8: "Slow" 103 × 44 at 96, 472 (icon 19); "Next" 88 × 44 at 206, 472.
- Hint and answer shown: card 326 × 251; feedback 294 × 50 at 48, 420 (two lines, 13 / 18); buttons at y 482.
Phone landscape (two columns as desktop: 250 and 203, column gap 12, row gap 4):
- Open: card 489 × 108 at 177, 265. Head 250 × 33 at 189, 278 (question 14 / 20). Numbers 203 × 46 at 451, 272, gap 6: three cards 64 × 46 at x 451, 521 and 591. Feedback place 250 × 34 at 189, 327. Buttons 203 × 44 at 451, 322: "Slow" 101 × 44 at 460, "Next" 88 × 44 at 567.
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

Phone portrait: narrator round 105 × 105 at 143, 542; card 322 × 216 at 34, 594, padding 60 top, 24 sides, 19 bottom, gap 9; title 274 × 28 at 58, 655 (14 / 20); lead 274 × 43 at 58, 691, two lines; "Replay" 118 × 44 at 77, 747 (icon 19); "Continue" 107 × 44 at 206, 747. Dots 88 × 26 centred at y 89.
Phone landscape: narrator 85 × 155 at 229, 212; card 300 × 155 at 315, 212, radius 18 on the right, padding 14 and 17, gap 6; title 266 × 25 at 332, 226 (14 / 20); lead 266 × 43 at 332, 257, two lines; "Replay" 115 × 44 at 351, 309; "Continue" 105 × 44 at 474, 309.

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

Phone portrait: card 322 × 174 at 34, 366, radius 18, padding 19 and 24; title 14 / 20; lead 274 × 43, two lines; "Try again" 140 × 44 at 125, 477.
Phone landscape: card 300 × 155 at 272, 141; title 14 / 20; lead 266 × 43, two lines; "Try again" 140 × 44 at 352, 238.

#### Paused (no jump id)
Shown over any counter screen (not the title, "Three ways to ask", "Great!" or "Let’s try again") when the learner comes back after the page was hidden (another tab, a locked phone). Sound, the place's clock and the picture's motion wait. A recording in progress, or the microphone opening, is cancelled first, so the learner comes back to the ask step.

Desktop 1440 × 900:
- **Scrim** (frame) · 20, 87 · 1400 × 788 · #16181D at 70% · above everything in the frame, including the corner buttons and the time note · padding 28 · centres the card
  - **Card** (instance of `Card`) · 398, 383 · 644 × 195 · vertical, gap 15, padding 34 and 42
    - **Title** (text) · 440, 417 · 560 × 48 · S7-2/Card title · "Paused"
    - **Continue** (instance of `Button/Primary`, big) · 608, 486 · 224 × 59 · "Continue"

Phone portrait: the scrim covers the whole frame (350 × 742); card 322 × 122 at 34, 392; "Continue" 140 × 44 at 125, 451.
Phone landscape: card 300 × 105 at 272, 165; title 14 / 20; "Continue" 140 × 44 at 352, 213.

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

## 14. Segment 7 · Stage 3 · Speak in the Gap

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
- Name: Switzer, weight 400, line height 110%, #16181D.
- Role: Outfit, weight 400, #3D4250. Format "<role> · <how>".

| Variant | Used on | Portrait | Stroke | Name size | Role size | Layout |
|---|---|---|---|---|---|---|
| Stack, desktop | setup, permission, speaking, gap | 238 | 6 | 14 / 20 | 20 | vertical, centred, gap 13, role 5 under name |
| Side, desktop | review, self-check | 168 | 6 | 14 / 20 | 20 | vertical, centred, in the left column |
| Stack, phone portrait | setup, permission, speaking, gap | 161 | 4 | 13 / 18 | 13 | vertical, centred, gap 7 |
| Row, phone portrait | review, self-check | 64 | 4 | 13 / 18 | 13 | horizontal, portrait left, text left-aligned, gap 12, the group centred |
| Side, phone landscape | every call screen | 84 | 4 | 13 / 18 | 13 | vertical, centred, in the left column; "Receptionist · On the phone" wraps to two lines |

#### `S7-3/Note`
One line of small text above the Start call button. Outfit 13 / 18 (12 / 16 on phones), centred, max width 728 on desktop.

| Variant | Look | Words |
|---|---|---|
| Privacy (first call, before the microphone has been asked for) | microphone icon 28 (18 on phones) #0F6B66 at the left, gap 13; text #3D4250 weight 400 | "Your voice is recorded on this device only, so you can hear your own call. Nobody else can hear it." |
| Microphone allowed | text only, #3D4250 | "The microphone opens by itself when it is your turn." |
| No microphone | text only, #3D4250 | "No microphone. You can say your turns aloud." |
| Asking (permission) | `S7-3/Busy bars` #0F6B66 at the left; text #0F6B66 weight 400 | "Allow the microphone, so you can hear your call afterwards." |

#### `S7-3/Busy bars`
Four small vertical bars that bounce, meaning "sound is playing" or "waiting". Each bar 3 wide, corner radius 2, gap 2, bottom-aligned, full height 90% of the text size (13 beside 14 px text, 12 beside 13 px text); fill is the colour of the text beside it. Each bar scales between 35% and 100% of its height from the bottom.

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
Pill under the ring. Auto layout horizontal, centred; corner radius 99; text Outfit weight 400, #FFFFFF, tabular numbers. The dot is a circle #FF5A5A that blinks (100% and 25% opacity, each half a second); it is present only while recording.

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
- Title: Switzer weight 400, #16181D.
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
Instance of `Button/Ghost` at a smaller size, with a play triangle at the left: "Your call" and "The model" on the self-check. Desktop height 53, text 13 / 18, weight 400, icon 23, padding 30 left and right, gap 10; phones height 44, text 12 / 16, icon 15. Playing: fill #1D1F25, lip #000000, text and icon #FFFFFF, pause icon.

#### `S7-3/Tick row`
A checkbox line on the self-check. Auto layout horizontal, centre-aligned. The whole row is the tap target and reaches 17 (10 on phones) past the text column on both sides.

| Size | Row height | Box | Box radius | Gap | Text | Row radius |
|---|---|---|---|---|---|---|
| Desktop | 59 | 36 | 10 | 15 | Outfit 13 / 18, weight 400, #16181D | 15 |
| Phones | 44 (47 on landscape, where the text wraps to two lines) | 26 | 7 | 10 | 12 / 16 | 10 |

| State | Look |
|---|---|
| Not ticked | box: no fill, stroke 2 #1D1F25 (2.5 in the code) |
| Ticked | box: fill #1D1F25, white tick icon, scaled to 106% |
| Hover | row fill #F3F4F6 |
| Focus | box outline 3, #3557C5, 2 outside |

#### `S7-3/Step chip` and `S7-3/Place word tile` (teaching card)
- Step chip: teal disc (#0F6B66) with a white line icon, then a label in Switzer weight 400, #16181D. Desktop disc 56, icon 29, label 14 / 20, gap 13. Icons: "Ask again" a circular arrow; "Listen" an ear; "Say it back" a tick. Between chips, a right-arrow icon, #9AA0AB, 33.
- Place word tile: fill #E6F1E4, corner radius 20 (12 on phones), clipped. Picture on top, full width, ratio 440 : 394. Label under it, Switzer weight 400, #0C4A47, centred, padding 8 top, 13 bottom.

#### `S7-3/Caption`
The words being said, shown only when the captions button is on (or a sound file is missing). Bar under the call content: fill #16181D at 88%, corner radius 17 (12 on phones), padding 10, 25 (6, 15 on phones). Text Outfit 13 / 18 (12 / 16 on phones), #FFFFFF, centred: the speaker's role in weight 500 followed by a colon, then the line in weight 400. Max width 980 on desktop.

#### `S7-3/Time warning`
Pill at the top left of the frame, shown when 30 seconds of the call's 180 are left. Fill #FDF2DF, corner radius 99, drop shadow x 0, y 3, blur 0, #F1CF9A, padding 7, 18. Text "30 seconds left for this call", Outfit 13 / 18, weight 400, #A3610C. Desktop 274 × 39 at 40, 107.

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
        - **Title** (text) · 489, 361 · 728 × 74 · Switzer 14 / 20, weight 400, #16181D, centred · "Speak in the Gap"
        - **Narration** (text) · 489, 450 · 728 × 72 · Outfit 14 / 20, weight 400, #6A7080, centred, two lines · "A real conversation has turns. If you miss something, ask for it again. Listen, then say it back to check you understood."
        - **Listen** (instance of `Button/Primary`, big) · 741, 542 · 224 × 59 · play triangle icon 32, gap 14, "Listen" Outfit 14 / 20, weight 400, #FFFFFF

States on this screen:

| State | Narration text | Button |
|---|---|---|
| Ready | #6A7080 | "Listen" with play icon, enabled |
| Playing (after Listen; the narrator's mouth moves with the 8.6-second clip) | #3D4250, with `S7-3/Busy bars` (18 × 24) before the first word | "Start", no icon, disabled: fill #E3E6EB, lip #CFD3DA, text #9AA0AB, same 224 × 59 |
| Heard | #3D4250, no bars | "Start", enabled, focused |

Phone portrait 390 × 844: the sheet has 14 padding. The narrator becomes a round picture (head and shoulders) 105 × 105 at 143, 269 with a 3 px white stroke and drop shadow x 0, y 6, blur 18, spread −6, #0E1620 at 55%; it sits half over the card's top edge. Card 322 × 315 at 34, 321, corner radius 16 on all corners, padding 60 top, 24 sides, 19 bottom, gap 9. Title 14 / 20, two lines ("Speak in the" / "Gap"), 274 × 85 at 58, 382. Narration 14 / 20, four lines, at 58, 475. Button 140 × 44 at 125, 574, text 14 / 20, icon 19.

Phone landscape 844 × 390: narrator beside the card as on desktop, 85 × 182 at 214, 127, corner radius 16 on the left. Card 330 × 182 at 300, 127, corner radius 18 on the right, padding 14, 17, gap 6. Title 14 / 20, one line. Narration 14 / 20, three lines. Button 140 × 44 at 395, 252, text 14 / 20.

#### Take turns (jump id `teach`)
Shows the three steps of every call and the four place words the learner will hear. One button.

Desktop 1440 × 900 layer tree:
- **Stage frame** · 20, 87 · 1400 × 788
  - **Picture** (image) · as on the title screen
  - **Captions button**, **Sound button** · as on the title screen
  - **Sheet** (instance of `Sheet`) · fill #16181D at 42%
    - **Card** (instance of `Card`, wide) · 314, 210 · 812 × 542 · corner radius 28 · auto layout vertical, gap 18, padding 34, 42
      - **Title** (text) · 356, 244 · 728 × 48 · Switzer 14 / 20, weight 400, #16181D, centred · "Take turns"
      - **Steps** (frame) · 356, 310 · 728 × 56 · auto layout horizontal, gap 18, centred
        - **Step 1** (instance of `S7-3/Step chip`) · 383, 310 · 189 × 56 · circular-arrow icon · "Ask again"
        - **Arrow** (icon) · 591, 322 · 33 × 33 · right arrow, #9AA0AB
        - **Step 2** (instance of `S7-3/Step chip`) · 642, 310 · 144 × 56 · ear icon · "Listen"
        - **Arrow** (icon) · 805, 322 · 33 × 33
        - **Step 3** (instance of `S7-3/Step chip`) · 856, 310 · 201 × 56 · tick icon · "Say it back"
      - **Lead** (text) · 356, 384 · 728 × 28 · Outfit 13 / 18, weight 400, #3D4250, centred · "You will hear these place words:"
      - **Words** (frame) · 356, 431 · 728 × 205 · auto layout horizontal, gap 15, four equal tiles
        - **Tile 1** (instance of `S7-3/Place word tile`) · 356, 431 · 170 × 205 · picture 170 × 153 · label Switzer 13 / 18 · "just past"
        - **Tile 2** · 542, 431 · "behind"
        - **Tile 3** · 728, 431 · "in front of"
        - **Tile 4** · 914, 431 · "across from"
      - **Continue** (instance of `Button/Primary`, big) · 608, 659 · 224 × 59 · "Continue"

Tile pictures (flat drawings on pale green): "just past" a small orange temple on a dark green line whose arrow ends at a red dot just beyond it; "behind" a grey box with a teal ball half hidden behind it and a dark arrow pointing at the ball; "in front of" a teal ball in front of a grey box with an arrow pointing at the ball; "across from" two small shops facing each other across a road with a double-headed arrow between them.

States on this screen: none. Continue is enabled and focused from the start.

Phone portrait 390 × 844: card 322 × 555 at 34, 176, corner radius 18, padding 19, 24, gap 10. Title 14 / 20. Steps wrap to two rows (gap 8): "Ask again", arrow, "Listen", arrow on the first row; "Say it back" centred on the second; disc 32, icon 17, label 14 / 20, arrow 19. Lead 13 / 18. Words in two columns and two rows, tile 133 × 151 (picture 133 × 119, label 13 / 18), gap 8. Button 140 × 44 at 125, 667.

Phone landscape 844 × 390: card 330 × 297 at 257, 69, corner radius 18, padding 14, 17, gap 7. Title 14 / 20. Steps in one row; labels 14 / 20. Lead 13 / 18. Four tiles in one row, each 69 wide, picture 69 × 62, label 13 / 18. Button 140 × 44 at 352, 311.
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
      - **Name** (text) · 599, 496 · 243 × 39 · Switzer 14 / 20, weight 400, #16181D, centred · "City Clinic"
      - **Role** (text) · 599, 539 · 243 × 25 · Outfit 13 / 18, weight 400, #3D4250, centred · "Receptionist · On the phone"
    - **Setup** (frame) · 356, 592 · 728 × 142 · auto layout vertical, gap 22, centred
      - **Note** (instance of `S7-3/Note`, privacy) · 356, 592 · 728 × 60 · microphone icon 28 at 356, 608 · text two lines
      - **Start call** (instance of `Button/Primary`, big) · 589, 675 · 263 × 59 · telephone handset icon 32, gap 14 · "Start call"

Other states of this layout (desktop; the group is always centred in the frame, so positions move with the note's height):

| State | When | Portrait top-left | Name y | Role y | Note | Button |
|---|---|---|---|---|---|---|
| Privacy note | first call, microphone not yet asked for | 601, 245 | 496 | 539 | privacy, two lines, 728 × 60 at 356, 592 | "Start call" 263 × 59 at 589, 675 |
| Microphone allowed | later calls and retries | 601, 260 | 511 | 554 | "The microphone opens by itself when it is your turn." 504 × 30 at 468, 607 | "Start call" at 589, 660 |
| No microphone | refused, missing, or it failed during a gap | 601, 260 | 511 | 554 | "No microphone. You can say your turns aloud." 449 × 30 at 496, 607 | "Start call" at 589, 660 |
| Asking for the microphone | after the first Start call, while the browser's own prompt is open | 601, 260 | 511 | 554 | asking variant, 643 × 30 at 398, 607 | instance of `Button/Ghost` "Continue without the microphone" 484 × 59 at 478, 660, Outfit 14 / 20, weight 400, #16181D |

Per call:

| Jump id | Dots | Name | Role line | Portrait | Backdrop | Status pill |
|---|---|---|---|---|---|---|
| `clinic:setup` | current, to come, to come | "City Clinic" | "Receptionist · On the phone" | `portraits/clinic.webp`: a young woman with a dark ponytail, a headset with microphone, lilac shirt and a lanyard, sitting at a desk, pale green wall | `backgrounds/clinic.webp`: blurred clinic reception in pale greens and creams | "City Clinic" |
| `shop:setup` | done, current, to come | "The shop" | "Supervisor · At work" | `portraits/shop.webp`: a smiling man with short dark hair in a dark teal polo shirt with a "Supervisor" badge, shop shelves behind | `backgrounds/shop.webp`: blurred shop interior in creams and soft green | "The shop" |
| `neighbour:setup` | done, done, current | "Your neighbour" | "Neighbour · At her gate" | `portraits/neighbour.webp`: an older woman with grey hair in a bun and a red bindi, sage-green sari over a teal blouse, standing in front of a wooden door with a plant beside it | `backgrounds/neighbour.webp`: blurred house front in creams and soft greens | "Your neighbour" |

Phone portrait 390 × 844: one centred column, padding 64 top, 16 sides, 18 bottom. Caller (stack) at the top: portrait 161 at 115, 146; name at y 314; role at y 340. The rest of the frame (y 370 to 792) holds the setup group, centred: note 13 / 18, three lines, 318 wide at 36, 524, icon 18; "Start call" 151 × 44 at 119, 594, text 14 / 20, icon 19.

Phone landscape 844 × 390: two columns for every call screen. Left column 144 wide from x 155: caller (side) with portrait 84 at 185, 162, name at y 251, role (two lines) at y 276. Right column 373 wide from x 316: note 13 / 18, three lines, 296 wide at 355, 174; "Start call" 145 × 44 at 430, 240. Frame padding 44 top, 17 sides, 10 bottom; column gap 17.

Asking for the microphone on the phones: same layout, with the note in teal (two lines) and the ghost button in place of Start call. Phone portrait: note 318 × 38 at 36, 533 (busy bars 18 × 13); "Continue without the microphone" 278 × 44 at 56, 584, text 14 / 20. Phone landscape: note 296 × 38 at 355, 184; button 273 × 44 at 366, 231, text 14 / 20.

#### The other person speaks (reached from `<call>:setup` by Start call; also between and after the gaps)
Shown three times in each call: the opening line, the answer after gap 1, and the closing line after gap 2. Nothing to tap; it moves on when the clip ends. It has no jump id of its own: the dev menu counts the opening line under `<call>:setup`, the answer under `<call>:gap1` and the closing line under `<call>:gap2`. To open it, jump to `<call>:setup` and tap Start call.

Desktop 1440 × 900 layer tree (shop, captions off):
- **Stage frame**, **Backdrop**, **Call dots**, **Captions button**, **Sound button** · as on Start call
- **Call** (frame) · auto layout vertical, gap 28, centred
  - **Caller** (instance of `S7-3/Caller`, stack) · portrait 601, 228 · 238 × 238; name y 479; role y 523
  - **Speaking** (frame) · 510, 576 · 420 × 175 · auto layout vertical, gap 17, centred
    - **Waveform** (instance of `S7-3/Waveform`) · 510, 576 · 420 × 133
    - **State** (text) · 621, 725 · 198 × 25 · Outfit 13 / 18, weight 400, #3D4250, centred · "Supervisor is speaking"

With captions on, the whole group moves up 25 and a caption is added:
- **Caller** · portrait 601, 203; name y 454; role y 497
- **Speaking** · 510, 550
- **Caption** (instance of `S7-3/Caption`) · 303, 753 · 833 × 50 · "Supervisor:" in weight 500, then "Put the boxes behind the counter and the bags in front of the door."

Per call (state line, and the three lines the person says, which appear only in the caption):

| Call | State line | Opening | Answer after gap 1 | Closing after gap 2 |
|---|---|---|---|---|
| Clinic | "Receptionist is speaking" | "Hello, this is City Clinic. Your appointment is on Thursday at ten-thirty with Doctor Rao, room fourteen." | "Ten-thirty. Half past ten." | "That's right. Please come ten minutes early." |
| Shop | "Supervisor is speaking" | "Put the boxes behind the counter and the bags in front of the door." | "The boxes, behind the counter. The bags, in front of the door." | "Yes. Thank you." |
| Neighbour | "Neighbour is speaking" | "The medical shop is just past the temple, across from the bank." | "The temple. Just past the temple." | "That's it." |

States on this screen: the waveform moves with the voice. Captions button on or off. If the page is hidden while someone speaks, the Paused card appears (below).

Phone portrait 390 × 844: caller (stack) at the top as on Start call. Waveform 241 × 76 at 74, 505, state line 13 px at y 591. Caption pinned at the bottom of the frame, full width: 318 × 50 at 36, 756, two lines, text 13 / 18.

Phone landscape 844 × 390: two columns. Caller (side) on the left (portrait 84 at 185, 170). Waveform 200 × 64 at 403, 161, state line at y 232. Caption across the right column at the bottom: 373 × 50 at 316, 318.

#### The gap: the learner's turn (jump ids `clinic:gap1`, `clinic:gap2`, `shop:gap1`, `shop:gap2`, `neighbour:gap1`, `neighbour:gap2`)
The other person has stopped. The microphone opens by itself 0.2 seconds later and the learner speaks. The turn ends when the learner taps Done, or by itself after 8 seconds (5 on the green ring, 3 on the amber ring).

Desktop 1440 × 900 layer tree (clinic, gap 1, recording):
- **Stage frame**, **Backdrop**, **Call dots**, **Captions button**, **Sound button** · as on Start call
- **Call** (frame) · auto layout vertical, gap 28, centred
  - **Caller** (instance of `S7-3/Caller`, stack) · portrait 601, 166 · 238 × 238; name 599, 416; role 599, 460
  - **Gap** (frame) · 76, 513 · 1288 × 311 · auto layout vertical, gap 18, centred
    - **Prompt** (text) · 511, 513 · 419 × 48 · Switzer 14 / 20, weight 400, #16181D, centred · "Ask for the time again."
    - **Row** (frame) · 76, 579 · 1288 × 182 · three columns: empty, the ring (182), the Done button; gap 34; the ring is exactly on the frame's centre line
      - **Mic ring** (instance of `S7-3/Mic ring`, recording) · 629, 579 · 182 × 182 · disc 135 at 653, 603 · icon 77
      - **Done** (instance of `Button/Ghost`) · 845, 641 · 140 × 59 · "Done" Outfit 14 / 20, weight 400, #16181D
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

Phone portrait 390 × 844: caller (stack) at the top. Gap group centred in the rest: prompt 14 / 20 at y 443; ring 132 × 132 at 129, 487; Done moves under the ring, 88 × 44 at 151, 633 (text 14 / 20); status line 125 × 26 at 133, 693. Gaps 16 between prompt, row and status; 14 between ring and Done.

Phone landscape 844 × 390: two columns. Caller (side) on the left. Right column: prompt 14 / 20 at 393, 153; ring 96 × 96 at 455, 184; Done to the right of it, 88 × 44 at 564, 210; status line 113 × 20 at 446, 286. Gaps 6.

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
        - **Title** (text) · 585, 367 · Switzer 13 / 18, weight 400 · "Listen to your call"
        - **Turn lanes** · 585, 410 · 297 × 29 · pills 55 × 12 at x 585, 645, 706, 766, 826; upper lane y 410, lower lane y 426
      - **The model** (instance of `S7-3/Player`, not current, play disabled) · 925, 345 · 439 × 118
        - **Play** · 948, 366 · 76 × 76 · **Title** · 1044, 367 · "Hear the model" · **Turn lanes** · 1044, 410
    - **Turn line** (text) · 466, 482 · 898 × 69 · Outfit 13 / 18, #16181D, centred · empty until something plays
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

Turn line while playing (label in weight 500, text in weight 400):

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

Phone portrait 390 × 844: caller becomes a row at the top (portrait 64 at 79, 146, name and role to its right, left-aligned). Players stack: "Your call" 318 × 72 at 36, 375, "The model" 318 × 72 at 36, 457, gap 10. Turn line 14 / 20 at y 540 (42 high). Button 44 high, centred, at y 597 ("Continue" 130 wide).

Phone landscape 844 × 390: two columns. Caller (side) on the left. Right column: the two players side by side, 183 × 82 each, at 316, 138 and 507, 138, gap 8; "Listen to your call" wraps to two lines; turn line 14 / 20 at y 228; button 44 high at y 277.

#### Self-check (jump ids `clinic:check`, `shop:check`, `neighbour:check`)
The learner ticks what they did. Nothing is scored and Next is always open.

Desktop 1440 × 900 layer tree (clinic, nothing ticked):
- **Stage frame**, **Backdrop**, **Call dots**, **Captions button**, **Sound button** · as on Start call
- **Call** (frame) · two columns as on the review
  - **Caller** (instance of `S7-3/Caller`, side) · portrait 166, 379; name 128, 559; role 128, 603
  - **Check card** (frame) · 466, 252 · 898 × 475 · fill #FFFFFF · corner radius 28 · drop shadow x 0, y 3, blur 0, #DCCFB2 · auto layout vertical, gap 15, padding 27, 31
    - **Lead** (text) · 497, 278 · 837 × 35 · Switzer 14 / 20, weight 400, #16181D, left · "Listen to your call. Now listen to the model."
    - **Players** (frame) · 497, 329 · auto layout horizontal, gap 13
      - **Your call** (instance of `S7-3/Mini play button`) · 497, 329 · 179 × 53 · "Your call"
      - **The model** (instance of `S7-3/Mini play button`) · 688, 329 · 198 × 53 · "The model"
    - **Ticks** (frame) · 497, 397 · 837 × 183 · auto layout vertical, gap 4
      - **Tick 1** (instance of `S7-3/Tick row`) · row 479, 397 · 871 × 59 · box 497, 408 · text 548, 411 · "I said 'Sorry' or 'please'."
      - **Tick 2** · row y 460 · "I asked for what I missed."
      - **Tick 3** · row y 522 · "I said it back to check."
    - **Feedback** (text) · 497, 596 · 837 × 30 · Outfit 13 / 18, weight 400 · empty until a box is ticked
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
| A gap was measured as silent | an extra box between the feedback line and the buttons: 837 × 55, fill #FDF2DF, corner radius 15, padding 12, 20, text Outfit 13 / 18, weight 400, #A3610C: "That's OK. Listen to the model, then try this call again." The card grows to 898 × 546 at 466, 217; lead y 243, mini buttons y 294, feedback y 561, the box y 607, buttons y 677 |
| The retry has been used for this call | "Try this call again" is not there; Next stays at the right |
| Last call (`neighbour:check`) | the primary button reads "Finish", 147 × 59 at 1186, 642, and the retry button sits at 837, 642 |

The three calls share all the words on this screen.

Phone portrait 390 × 844: caller row at the top as on the review. Card 318 × 357 at 36, 330, corner radius 16, padding 16, gap 10. Lead 14 / 20, two lines. Mini buttons 44 high ("Your call" 115 wide, "The model" 128 wide). Tick rows 44 high, box 26, text 14 / 20. Feedback 13 / 18. The two buttons share the width equally, 137 × 44 each, at 52, 626 and 201, 626. With the "That's OK…" box the card is 318 × 439 at 36, 289.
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
      - **Title** (text) · 440, 387 · 560 × 48 · Switzer 14 / 20, weight 400, #16181D, centred · "Well done"
      - **Recap** (frame) · 440, 451 · 560 × 43 · auto layout horizontal, gap 18, centred · Switzer 14 / 20, weight 400, #16181D
        - "Ask" · 522, 451 — arrow icon 40, #9AA0AB · 597, 452 — "Listen" · 656, 451 — arrow · 764, 452 — "Check" · 823, 451
      - **Lead** (text) · 440, 509 · 560 × 36 · Outfit 14 / 20, weight 400, #3D4250, centred · "You practised three turns in every call."
      - **Actions** (frame) · 440, 566 · auto layout horizontal, gap 20, centred
        - **Replay** (instance of `Button/Ghost`) · 518, 566 · 199 × 59 · circular-arrow icon 28 then "Replay"
        - **Continue** (instance of `Button/Primary`) · 737, 566 · 186 × 59 · "Continue", focused

Phone portrait 390 × 844: card 322 × 220 at 34, 343, corner radius 18. Title 14 / 20; recap 18.5 with arrows 23; lead 14 / 20; buttons 44 high ("Replay" 114 wide, "Continue" 107 wide).

Phone landscape 844 × 390: card 300 × 214 at 272, 111, corner radius 18. Title 14 / 20; recap 17; lead 14 / 20, two lines; buttons 44 high.

#### Time ran out (no jump id; any call screen from the opening line to the self-check, after 180 seconds)
A card over the call's washed backdrop. The dots and the call content are hidden; the round buttons stay.

- **Sheet** (instance of `Sheet`) · fill #16181D at 42%
  - **Card** (instance of `Card`) · desktop 644 × 282 at 398, 340
    - **Title** (text) · 440, 373 · Switzer 14 / 20, weight 400, centred · "Let’s try this call again"
    - **Lead** (text) · 440, 437 · 560 × 72 · Outfit 14 / 20, #3D4250, centred, two lines · "Time ran out for this call. It starts again from the beginning."
    - **Try again** (instance of `Button/Primary`, big) · 608, 530 · 224 × 59 · "Try again"

Phone portrait: card 322 × 174 at 34, 366. Phone landscape: card 300 × 155 at 272, 141. Thirty seconds before this, the `S7-3/Time warning` pill appears at the top left of the frame.

The time warning pill on the phones is 182 × 25, text 13 / 18: at 31, 93 on phone portrait and at 146, 66 on phone landscape.
Note: on phone portrait the pill (x 31 to 213) is drawn on top of the dots pill (x 163 to 227) at the same height and covers most of it.

#### Paused (no jump id; when the page is hidden during a call)
A layer over everything in the frame, including the round buttons: fill #16181D at 70%. Card (instance of `Card`) · desktop 644 × 195 at 398, 383 · "Paused" (Switzer 14 / 20, weight 400, at 440, 417) · instance of `Button/Primary`, big, "Continue", 224 × 59 at 608, 486. Sound stops and any recording in progress is thrown away; after Continue an interrupted turn starts again with its full time.

Phone portrait: card 322 × 122 at 34, 392, title 14 / 20, button 140 × 44. Phone landscape: card 300 × 105 at 272, 165, title 14 / 20, button 140 × 44.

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

## 15. Segment 7 · Stage 4 · Words Around the Word

The learner reads five sentences, each with one unfamiliar word marked by a heavier weight, and chooses one of three meanings using the words around it. There are two tries; highlighting clue words is offered and never judged. The stage ends with a library of ten words, each with a picture and a sound, which can also be opened by itself from the learning path.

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

Four marks that must stay different: the target word is weight 500 only (no colour, no underline; the real page uses bold, which is a stronger mark); the learner's highlights are yellow behind dark text; the expected clues get a teal underline; a chosen meaning gets a tag with an icon and words on its card.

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
The sentence itself, as the main thing on the screen. Switzer weight 400, #16181D, left-aligned, wraps inside its block. Every word is its own tap target.

| Size | Type | Block |
|---|---|---|
| Desktop | 14 / 20 | up to 1036 wide; all five sentences take two lines (155 high) |
| Phone portrait | 14 / 20 | 318 wide; two or three lines |
| Phone landscape | 14 / 20 | up to 421 wide; two lines |

| Mark | Look |
|---|---|
| Target word | weight 500; nothing else |
| Learner's highlight | fill #FFE14D behind the word, corner radius 20% of the type size (10 on desktop), reaching 12% of the type size (6 on desktop) past the word on each side; text #16181D. The space between two highlighted neighbours is filled too, so a run reads as one bar |
| Expected clue (after a first wrong choice, and on every settled sentence) | underline #0F6B66, thickness 11% of the type size (6 on desktop), 20% of the type size below the baseline (10 on desktop), unbroken across the spaces inside one clue and not cut by descenders |
| Clue flash (first 0.9 s after a first wrong choice) | fill #0F6B66 at 22% behind each clue word that is not highlighted, holding for 0.4 s then fading out |
| Keyboard focus on a word | outline 3, #3557C5, 2 outside |

A word can carry a highlight and a clue underline at the same time. Highlighting stops once the sentence is settled; the marks already made stay.

Under the sentence, when clues are shown, the clue note: a small teal bar (32 × 4, corner radius 2; 21 × 3 on phone portrait, 18 × 2 on phone landscape), then "The underlined words are the clues." in Outfit weight 400, #0F6B66 (20.3 on desktop, 13 on phone portrait, 11 on phone landscape), 12 below the sentence on desktop.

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
- Key: circle, fill #1D1F25, letter in Switzer weight 400, #FFFFFF, centred vertically in the card.
- Label: Outfit weight 400, #16181D, left-aligned, up to two lines.
- Tag: small line under the label: icon then words, Outfit weight 400.

| Size | Card | Corner radius | Padding | Key | Key letter | Gap key to label | Label | Tag | Tag icon |
|---|---|---|---|---|---|---|---|---|---|
| Desktop | 407 × 118 (135 when a two-line label also has a tag; all three cards in the row take the same height) | 25 | 15, 21 | 46 | 24 | 15 | 14 / 20 | 13 / 18, 6 under the label | 22 |
| Phone portrait | 318 × 56 | 14 | 7, 14 | 26 | 14 | 12 | 14 / 20 | 12 / 16 | 13 |
| Phone landscape | 173 × 50 (58 with a tag) | 14 | 5, 10 | 22 | 11.5 | 6 | 13 / 18 | 12 / 16 | 10 |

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
One line of feedback under the meaning cards. Auto layout horizontal, top-aligned: icon, then text in Outfit weight 400. It always has an icon and words, never colour alone.

| Size | Padding | Corner radius | Gap | Text | Icon |
|---|---|---|---|---|---|
| Desktop | 16, 27 | 20 | 16 | 14 / 20 | 33 |
| Phone portrait | 8, 12 | 12 | 9 | 14 / 20 | 19 |
| Phone landscape | 5, 10 | 12 | 8 | 13 / 18 | 16 |

| Kind | When | Fill | Text and icon | Icon |
|---|---|---|---|---|
| Hint | after a first wrong choice | #FDF2DF | #A3610C | magnifying glass |
| Good | correct | #DCF6E6 | #136C3E | tick |
| Info | meaning given after a second wrong choice | #E9ECF1 | #16181D | letter "i" in a circle |

#### `S7-4/Word card`
One entry in the library. Card: fill #FFFFFF, drop shadow x 0, y 3, blur 0, #DCCFB2. Auto layout horizontal, centre-aligned: picture, text column (fills), sound button.

| Size | Card | Corner radius | Padding | Gap | Picture | Picture radius | Word | Example | Sound button |
|---|---|---|---|---|---|---|---|---|---|
| Desktop | 643 × 110 | 21 | 8 top/bottom/left, 17 right | 18 | 104 × 93 | 14 | Switzer 14 / 20, weight 400, #16181D | Outfit 13 / 18, #3D4250, 2 under the word | 62 |
| Phone portrait | 326 × 64 | 12 | 6, 12 right | 12 | 64 × 57 | 8 | 16 | 13 / 18, up to two lines | 44 |
| Phone landscape | 268 × 64 | 12 | 3, 7 right | 7 | 64 × 57 | 8 | 16 | 13 / 18, two lines | 44 |

Picture: fills its box (cover), ratio 440 : 394, with #E6F1E4 behind it. If a picture file is missing, the box shows "Picture to come" in 12 px #6A7080 on #EEF0F3 with a 2 px dashed #C3C8D1 stroke.

#### `S7-4/Example`
The worked example on the teaching card: a cream box (fill #F8F1E1, corner radius 25 on desktop, 14 on phones) holding the line "Please wait in the queue.", a curved arrow, and a picture of a queue.

- Line: Switzer weight 400, #16181D, one line. "wait" has a teal bar under it (#0F6B66, full width of the word, 4 high on desktop, corner radius 2, 4 below the text box). "queue" is weight 500.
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
        - **Title** (text) · 489, 266 · 728 × 48 · Switzer 14 / 20, weight 400, #16181D, centred · "Use the words around the word"
        - **Narration** (text) · 489, 332 · 728 × 72 · Outfit 14 / 20, weight 400, #3D4250, centred, two lines · "Don't know a word? Look at the words around it. They give you clues."
        - **Example** (instance of `S7-4/Example`) · 489, 420 · 728 × 149
          - **Line** (text) · 502, 472 · 383 × 46 · Switzer 14 / 20 · "Please wait in the queue." · "wait" at 613, 473 (66 wide) with the teal bar 66 × 4 under it at y 516 · "queue" at 776, 473, weight 400
          - **Arrow** (icon) · 905, 474 · 84 × 42 · #0F6B66
          - **Picture** (image) · 1008, 440 · 196 × 110 · people standing in a line, one behind another, in a bright bank hall with a counter on the right and a "Bank" sign
        - **Support** (text) · 489, 586 · 728 × 28 · Outfit 13 / 18, weight 400, #3D4250, centred · "Look for clues. Guess the meaning. Check if it makes sense."
        - **Actions** (frame) · 489, 637 · 728 × 59 · auto layout horizontal, gap 20, centred
          - **Listen** (instance of `Button/Ghost`) · 637, 637 · 189 × 59 · speaker icon 28 then "Listen", Outfit 14 / 20, weight 400, #16181D
          - **Continue** (instance of `Button/Primary`, big) · 845, 637 · 224 × 59 · "Continue", focused

States on this screen:

| State | What changes |
|---|---|
| Just opened (first 0.5 s) | the teal bar under "wait" and the arrow are not there yet |
| Idle | bar and arrow drawn |
| Narration playing (after Listen) | the ghost button turns dark (fill #1D1F25, lip #000000, text and icon #FFFFFF) and reads "Stop" with a rounded-square icon, 172 × 59 at 645, 637 (Continue moves to 837, 637); the narrator's mouth moves; the bar and arrow are hidden, and draw in again when the clip ends |
| No sound file | the ghost button reads "No sound" and is disabled |

Phone portrait 390 × 844: narrator round, 105 × 105 at 143, 165, half over the card. Card 322 × 524 at 34, 217, corner radius 16 on all corners, padding 60 top, 24 sides, 19 bottom, gap 10. Title 14 / 20, two lines. Narration 14 / 20, two lines. Example box 274 × 224 at 58, 395, vertical: line at y 409, arrow pointing down, picture 240 × 135 at 75, 470. Support 14, two lines. Buttons: "Listen" 109 × 44 at 65, 678 (text 14 / 20, icon 16), "Continue" 140 × 44 at 185, 678 (text 14 / 20).

Phone landscape 844 × 390: narrator beside the card, 85 × 256 at 183, 90. Card 392 × 256 at 269, 90, corner radius 18 on the right, padding 10, 17, gap 6. Title 14 / 20, one line. Narration 14 / 20, two lines. Example box 358 × 62 at 286, 180, horizontal. Support 14, two lines. Buttons 44 high: "Listen" 107 wide at 337, 292, "Continue" 140 wide at 452, 292.

#### Sentence: asking (jump ids `corridor:ask`, `queue:ask`, `landmark:ask`, `mild:ask`, `urgent:ask`)
A new sentence. Nothing is chosen, no clue is shown, all three cards are open. The learner may highlight words (tap one, or drag across several), hear the sentence, and choose a meaning.

Desktop 1440 × 900 layer tree (corridor):
- **Stage frame** · 20, 87 · 1400 × 788 · fill #F8F1E1
  - **Sentence dots** (instance of `S7-4/Sentence dots`) · 646, 110 · 149 × 34
  - **Narrator** (instance of `Narrator/Pop`) · 40, 107 · 119 × 119 · hidden until the sentence is played
  - **Question** (frame) · 20, 87 · 1400 × 788 · auto layout vertical, gap 20, padding 76 top, 70 left and right, 34 bottom; the sentence row takes the spare height
    - **Help row** (frame) · 90, 163 · 1260 × 44 · auto layout horizontal, gap 20, centred
      - **Prompt** (text) · 287, 170 · 652 × 29 · Outfit 13 / 18, weight 400, centred · "Highlight words that help you guess the meaning." in #3D4250, then " You can skip this." in #6A7080
      - **Clear highlights** (text button) · 959, 163 · 194 × 44 · no fill, Outfit 13 / 18, weight 400, #16181D, underlined · "Clear highlights" · shown only while at least one word is highlighted; its place is kept when it is not, so the prompt does not move
    - **Sentence row** (frame) · 90, 226 · 1260 × 333 · auto layout horizontal, gap 28, centred both ways
      - **Hear the sentence** (instance of `S7-4/Sound button`) · 149, 354 · 78 × 78
      - **Sentence** (instance of `S7-4/Sentence`) · 255, 315 · 1036 × 155 · line 1 "Walk down the corridor. Room 12 is the third" · line 2 "door on the left." · "corridor" weight 500
    - **Pick** (frame) · 90, 579 · 1260 × 158 · auto layout vertical, gap 13
      - **Ask** (text) · 90, 579 · 1260 × 28 · Outfit 13 / 18, weight 400, #3D4250, centred · "What does “corridor” mean?"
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

Phone portrait 390 × 844: one column, padding 52 top, 16 sides, 12 bottom, gap 9. Prompt 13 / 18 in two centred lines, 210 wide at 90, 134 (the row keeps 54 clear on each side for the narrator's picture); "Clear highlights" (14 px) goes on a line of its own under it, and the row is 78 high either way. Sound button 48 at 36, 221, above the sentence, left-aligned. Sentence 14 / 20 at 36, 277, 318 wide, three lines for corridor ("Walk down the corridor." / "Room 12 is the third door on" / "the left."). Ask line 14 px at y 391. Options stacked, 318 × 56 each, gap 8, at y 416, 480 and 544.

Phone landscape 844 × 390: as desktop in arrangement, with pixel minimums rather than a straight scale. Padding 40 top, 17 sides, 8 bottom, gap 5. Prompt 12 / 16, two lines, at 211, 104. Sound button 46 at 183, 182. Sentence 14 / 20 at 240, 179, 421 wide, two lines ("Walk down the corridor. Room 12 is the third door" / "on the left."). The ask line is not shown. Options three across, 173 × 50, gap 8, at y 269. Foot 46 high at y 324.

#### Sentence: first wrong (jump ids `corridor:hint`, `queue:hint`, `landmark:hint`, `mild:hint`, `urgent:hint`)
The learner chose a wrong meaning (the dev menu chooses B). The clue words are underlined and flash once, a hint appears, and after 0.9 seconds the two remaining cards open again for one more try. The learner's own highlights stay.

Desktop 1440 × 900 (corridor), what differs from "asking":
- **Sentence** · 255, 297 · 1036 × 155 · "Walk down" and "door" underlined in teal
- **Clue note** · 255, 464 · 1036 × 25 · teal bar 32 × 4 then "The underlined words are the clues."
- **Hear the sentence** · 149, 354 (unchanged)
- **Option B** (instance of `S7-4/Option`, not this one) · 517, 620 · 407 × 118 · label at 599, 640 · tag at 599, 692 · "Not this one"
- **Options A and C** · default; held for the first 0.9 s, then open
- **Feedback** (instance of `S7-4/Feedback`, hint) · 90, 765 · 1260 × 68 · magnifying-glass icon at 117, 783 · text at 166, 781 · "Look at 'walk down' and 'door'."

Phone portrait: clue note 13 / 18 px at y 386; ask line y 411; options at y 436, 500, 564; feedback 318 × 52 at 36, 629. Phone landscape: sentence at y 171, clue note 12 / 16 px at y 226; options unchanged at y 269; feedback 535 × 27 at 155, 334.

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

Phone portrait: options at y 436, 500, 564 (A with its tag fits in 56); feedback 318 × 57 at 36, 629; Continue under it, full width, 318 × 44 at 36, 694. Phone landscape: options 173 × 58 at y 261; feedback 429 × 27 at 155, 334; Continue 98 × 44 at 592, 325, text 13 / 18.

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
| Button when settled | "Continue to the word library" · 485 × 59 at 865, 770 (865, 760 on `urgent:shown`). Phone portrait 318 × 44; phone landscape 214 × 44, text 12 / 16 |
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
        - **Title** (text) · 171, 121 · Switzer 14 / 20, weight 400, #16181D, left · "Word library"
        - **Lead** (text) · 171, 172 · Outfit 13 / 18, weight 400, #3D4250 · "Ten words from this segment. Tap a speaker to hear the word and its sentence."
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

Reaching it from the learning path: in the dark header card of Segment 7's learning path, under the progress line, there is a pill link (desktop 143 × 44 at 848, 242): fill #2B2E36 (hover #353943), corner radius 99, drop shadow x 0, y 3, blur 0, #000000, padding 14 left, 16 right, gap 8; a white open-book icon 18 and "Word library" in Outfit 12 / 16, weight 400, #FFFFFF. It opens this screen alone.

Phone portrait 390 × 844: padding 14 top and bottom, 12 sides, gap 10. Header top-aligned: narrator 48 at 32, 92; title 14 / 20 at 96, 96; lead 13 / 18 px in four lines, 158 wide; "Finish" 88 × 44 at 270, 96. Cards in one column, 326 × 64, gap 8, from y 200; the list is 610 high and scrolls (ten cards need 712).

Phone landscape 844 × 390: padding 8, 12, gap 6. Header: narrator 48 at 150, 64; title 14 / 20 at 209, 76; no lead line; "Finish" 88 × 44 at 606, 66. Cards in two columns, 268 × 64, column gap 8, row gap 5, from y 116; the list is 254 high and scrolls (five rows need 340).

#### Well done (jump id `done`)
After "Finish" in the library. The card sits on the plain cream frame with no dimming.

Desktop 1440 × 900 layer tree:
- **Stage frame** · fill #F8F1E1
  - **Sheet** (instance of `Sheet`) · no fill
    - **Card** (instance of `Card`) · 398, 300 · 644 × 362 · corner radius 28 · drop shadow x 0, y 3, blur 0, #DCCFB2 · auto layout vertical, gap 15, padding 34, 42
      - **Title** (text) · 440, 333 · 560 × 48 · Switzer 14 / 20, weight 400, #16181D, centred · "Well done"
      - **Lead** (text) · 440, 397 · 560 × 72 · Outfit 14 / 20, #3D4250, centred, two lines · "Don’t know a word? Look for the clues around it."
      - **Actions** (frame) · 440, 490 · auto layout horizontal, gap 20, centred
        - **Word library** (instance of `Button/Ghost`) · 482, 490 · 270 × 59 · open-book icon 28 then "Word library"
        - **Continue** (instance of `Button/Primary`) · 772, 490 · 186 × 59 · "Continue", focused
      - **Play again** (text button) · 619, 570 · 202 × 59 · no fill, no shadow, Outfit 14 / 20, weight 400, #3D4250 · "Play again"

Phone portrait: card 322 × 231 at 34, 338, corner radius 18; title 14 / 20; lead 14 / 20, two lines; "Word library" 155 × 44 at 58, 449; "Continue" 107 × 44 at 225, 449; "Play again" 116 × 44 at 137, 505. Phone landscape: card 300 × 207 at 272, 114; "Word library" 152 × 44; "Continue" 105 × 44; "Play again" 114 × 44.

#### Let’s look at this sentence again (no jump id; after 90 seconds with no tap or key on an open sentence, or 8 minutes of active time in all)
A card over a dimmed frame. The sentence behind it is cleared (its marks and tries are gone; finished sentences are kept); the dots stay visible under the dimming.

- **Sheet** (instance of `Sheet`) · fill #16181D at 42%
  - **Card** (instance of `Card`) · desktop 644 × 331 at 398, 316 · drop shadow x 0, y 3, blur 0, #DCCFB2
    - **Title** (text) · 440, 349 · 560 × 97 · Switzer 14 / 20, weight 400, centred, two lines · "Let’s look at this sentence again"
    - **Lead** (text) · 440, 461 · 560 × 72 · Outfit 14 / 20, #3D4250, centred, two lines · "It has been a while. This sentence starts again; the ones you finished are kept."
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

## 16. Segment 7 · Stage 5 · Say It Another Way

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

Text styles this stage adds:

| Name | Font | Size / line height | Weight | Letter spacing | Colour |
|---|---|---|---|---|---|
| S7-5/Stage title | Switzer | 14 / 20 | 400 | 0 | #16181D |
| S7-5/Lead | Outfit | 14 / 20 | 400 | 0 | #3D4250 |
| S7-5/Checklist teach | Outfit | 14 / 20 | 400 | 0 | #16181D |
| S7-5/Checklist number | Switzer | same size as its row | 400 | 0 | as its row |
| S7-5/Situation | Switzer | 14 / 20 | 400 (quoted words 500) | 0 | #16181D |
| S7-5/Question mark | Switzer | 14 / 20 | 400 | 0 | #0F6B66 |
| S7-5/Person name | Switzer | 14 / 20 | 400 | 0 | #16181D |
| S7-5/Person place | Outfit | 13 / 18 | 400 | 0 | #3D4250 |
| S7-5/Bubble | Outfit | 14 / 20 | 400 | 0 | #16181D or #FFFFFF |
| S7-5/Reply | Outfit | 14 / 20 | 400 | 0 | #16181D |
| S7-5/Ask | Outfit | 13 / 18 | 400 | 0 | #3D4250 |
| S7-5/Feedback | Outfit | 14 / 20 | 400 | 0 | #16181D or #136C3E |
| S7-5/Chip | Outfit | 13 / 18 | 400 | 0 | #0F6B66 |
| S7-5/Driver line | Switzer | 14 / 20 | 400 | 0 | #16181D |
| S7-5/Panel prompt | Outfit | 13 / 18 | 400 | 0 | #16181D |
| S7-5/Panel title | Switzer | 14 / 20 | 400 | 0 | #16181D |
| S7-5/Panel lead | Outfit | 13 / 18 | 400 | 0 | #3D4250 |
| S7-5/Switch | Outfit | 13 / 18 | 400 | 0 | #FFFFFF or #4B4533 |
| S7-5/Recorder state | Outfit | 13 / 18 | 400 | 0 | #16181D |
| S7-5/Small print | Outfit | 13 / 18 | 400 | 0 | #6A7080 |
| S7-5/Field | Outfit | 14 / 20 | 400 | 0 | #16181D |
| S7-5/Note | Outfit | 13 / 18 | 400 | 0 | #16181D |
| S7-5/Label | Outfit | 13 / 18 | 400 | 0 | #3D4250 |
| S7-5/Checklist tick | Outfit | 13 / 18 | 400 | 0 | #16181D |
| S7-5/Checklist small | Outfit | 13 / 18 | 400 | 0 | #16181D or #6A7080 |
| S7-5/Model | Switzer | 14 / 20 | 400 | 0 | #FFFFFF |
| S7-5/End title | Switzer | 14 / 20 | 400 | 0 | #16181D |
| S7-5/Card title | Switzer | 14 / 20 | 400 | 0 | #16181D |
| S7-5/Time note | Outfit | 13 / 18 | 400 | 0 | #A3610C |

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
3. **Text**: the number in Switzer, weight 400 (in a space 1.1 × the font size wide), a space, then the words in Outfit.

| Variant | Icon circle / icon | Text | Other |
|---|---|---|---|
| Teach | 43 / 28 | 14 / 20, weight 400, #16181D | Row 43 high |
| Reminder | 34 / 23 | 13 / 18, weight 400, #16181D | Two columns of rows |
| Tick, not ticked | 43 / 28 | 13 / 18, weight 400, #16181D | Row at least 59 high, padding 4 top and bottom, 15 left and right, radius 15; the row is 15 wider than the list on each side, so its hover fill sticks out |
| Tick, ticked | same | same | Box fill #1D1F25, white tick |
| Tick, hover | same | same | Row fill #F1EAD8 |
| Tick, focus | same | same | Focus ring around the box only |
| Done, ticked | 34 / 23 | 13 / 18, weight 400, #16181D | Box fill #1D1F25, stroke #1D1F25, white tick; row 36 high |
| Done, not ticked | 34 / 23 | 13 / 18, #6A7080 | Box fill #FFFFFF, stroke 2 #B9BEC8, no tick |

Note: the tick box stroke is written as 2.5 in the code and is drawn 2 thick at 1×.

The five rows (number, icon, words): "1" speech bubble "Short, simple words" · "2" key "Say the key word clearly" · "3" map pin "Add a place or detail" · "4" pointing hand "Show or point" · "5" question mark "Check: “Is that clear?”".

#### `S7-5/Situation card`

The white card at the bottom of a situation screen.

- Frame: fill #FFFFFF, radius 31, drop shadow x 0, y 3, blur 0, #000000 at 25%. Auto layout horizontal, centred vertically, gap 34, padding 25 top, 31 right, 25 bottom, 36 left. Width hugs its content up to 1148.
- Text: S7-5/Situation. In the two conversations the quoted words are weight 500.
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

If a picture is missing the circle shows the fill #EEF0F3 with "Picture to come" in Outfit 12 / 16, #6A7080, centred. Not measured: this fallback was not rendered; the values are from the code.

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

`Button/Ghost` at a smaller size: 44 high, padding 21 left and right, icon 22, Outfit 13 / 18, weight 400, gap 9. While its sound plays: fill #1D1F25, text and icon #FFFFFF, shadow #000000, the icon becomes stop and the word becomes "Stop" (119 wide).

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

"Go on without a response". No fill, no shadow, 59 high, padding 8 left and right, Outfit 13 / 18, weight 400, #3D4250, underlined (underline 4 below the baseline). Hover: 8% darker. Disabled (microphone opening or recording): text #9AA0AB and a pill fill #E3E6EB appears behind it.

Note: the disabled look gives this text-only button a grey pill fill that it does not have when enabled.

#### `S7-5/Your response card`

Shows the learner's own answer on the self-check and model screens. Fill #FFFFFF, radius 20, drop shadow x 0, y 3, blur 0, #DCCFB2, padding 13 top and bottom, 17 left and right, 543 wide. First line "Your response" in S7-5/Label, then 5 below:

| Variant | Content | Height |
|---|---|---|
| Typed | The learner's words in S7-5/Panel prompt, line breaks kept; the text area is at most 160 high (nearly five lines), then it scrolls inside the card | 120 with two lines |
| Recorded | `S7-5/Small button` with play icon and "Play my recording" (248 × 44); while playing: "Stop" | 98 |
| None | "You went on without a response." in Outfit 13 / 18, #3D4250 | 80 |

#### `S7-5/Model card`

The model answer. 543 × 148, fill #1D1F25, radius 25, drop shadow x 0, y 3, blur 0, #000000, padding 17 top and bottom, 21 left and right, auto layout horizontal, centred vertically, gap 17. Left: the model sentence in S7-5/Model (three lines, 428 wide). Right: `S7-5/Sound button` (56).

#### `S7-5/Time note`

Pill at the top left of the stage frame, shown for the last 30 seconds of a part. 282 × 39 at 40, 107; fill #FDF2DF; radius 99; drop shadow x 0, y 3, blur 0, #F1CF9A; padding 7 top and bottom, 18 left and right; "30 seconds left for this part" in S7-5/Time note. Phone sizes: 187 × 25, Outfit 12 / 16, padding 5 and 12; at 31, 93 (portrait) and 146, 66 (landscape).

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
          - **Listen** (instance of `Button/Ghost`) · 637, 680 · 189 × 59 · speaker icon 28, gap 12, "Listen" · Outfit 14 / 20, weight 400
          - **Start** (instance of `Button/Primary`, big) · 845, 680 · 224 × 59 · "Start" · Outfit 14 / 20, weight 400

States on this screen:
- "Start" has the focus ring when the screen opens.
- Listen, playing (3.4 s, or until tapped again): the button becomes fill #1D1F25, text and icon #FFFFFF, shadow #000000, stop icon and the word "Stop" (172 wide; the pair of buttons stays centred, so Stop is at 645 and Start at 837). The narrator's mouth moves with the sound.
- Listen, no sound file: `Button/Ghost` disabled, fill #E3E6EB, text #9AA0AB, shadow #CFD3DA, speaker icon and the words "No sound" (228 wide).

Phone portrait 390 × 844: the narrator becomes a round picture sitting on the top edge of the card.
- Narrator: circle 105 × 105 at 143, 181, white stroke 3, drop shadow x 0, y 6, blur 18, spread −6, #0E1620 at 55%; head and shoulders. Its lower half overlaps the card.
- Card: 34, 234 · 322 × 491 · radius 16 on all corners · padding 60 top, 24 sides, 19 bottom · gap 9.
- Title 14 / 20, two lines ("Say It Another" / "Way"). Narrator line 14 / 20, two lines.
- Checklist box 274 × 210, radius 14, padding 10 and 14, gap 7. Icon circle 30, icon 19, row gap 10, text 14 / 20; row 2 wraps to two lines.
- Buttons at y 661: Listen 109 × 44 (Outfit 14 / 20, icon 16), Start 140 × 44 (Outfit 14 / 20), gap 11.

Phone landscape 844 × 390: as desktop, side by side, but tighter.
- Narrator panel 85 × 297 at 214, 69, radius 16 on the left corners. Card 330 × 297 at 300, 69, radius 18 on the right corners, padding 14 and 17, gap 6.
- Title 14 / 20, one line. Narrator line 14 / 20, two lines.
- Checklist box 296 × 144, radius 14, padding 6 and 12, gap 3; icon circle 24, icon 16; text 13 / 18.
- Buttons at y 323: Listen 107 × 44, Start 140 × 44, gap 8.
- Note: here the buttons end 1 below the card's bottom edge (buttons end at y 367, card at y 366), so the card has no bottom padding and the button lips hang over its edge.

#### Situation (jump ids `A:intro`, `B:intro`, `C:intro`)

Opens each part. The wide picture fills the stage frame; a white card at the bottom says what happened. The learner taps "Continue". The part's 180 seconds start when this screen appears.

Desktop 1440 × 900 (shown for `A:intro`):

- **Stage frame** · 20, 87 · 1400 × 788 · clips its content
  - **Picture** (image) · fills the frame · image fill, cropped to fill, centred · `scenes/delivery.webp` · it grows slowly to 102.5% from its centre and stays there (1435 × 807 at 3, 77)
  - **Part dots** (instance of `S7-5/Part dots`) · 671, 110 · 97 × 34 · first dot current, the other two to do
  - **Situation card** (instance of `S7-5/Situation card`) · 146, 704 · 1148 × 134 · bottom centred, 36 from the frame's bottom edge
    - **Text** · 182, 729 · 823 × 84, two lines · "You said: **“My house is near the market.”** The delivery person does not understand." (the quoted sentence with its quotation marks is weight 500)
    - **Continue** (instance of `Button/Primary`, big) · 1039, 742 · 224 × 59 · "Continue" · has the focus ring when the screen opens

| Screen | Jump id | Picture | Part dots | Card | Text | Extra |
|---|---|---|---|---|---|---|
| Delivery: situation | `A:intro` | `scenes/delivery.webp`: a busy market street; a delivery person in an orange polo shirt and blue cap, parcel under his arm, talks on his phone | current, to do, to do | 146, 704 · 1148 × 134 | "You said: **“My house is near the market.”** The delivery person does not understand." (two lines) | Status pill "Part A" |
| Shop: situation | `B:intro` | `scenes/shop.webp`: a mobile shop; the shopkeeper, a woman with short curly hair and a pink shirt, holds up a laptop charger and its cable | done, current, to do | 152, 729 · 1135 × 109 · text 189, 763 · 810 × 42 · button 1033, 754 | "You said: **“I want a charger.”** She brings a laptop charger." (one line) | Status pill "Part B" |
| Auto: situation | `C:intro` | `scenes/auto.webp`: a green and yellow auto-rickshaw at a market; the driver, grey hair and moustache, blue shirt, leans out and looks at the learner | done, done, current | 146, 704 · 1148 × 134 | "You want to go to Gandhi Hospital. The driver does not understand. Say it another way." (two lines, all weight 400) | Status pill "Part C" · **Question mark** (instance of `S7-5/Question mark`) at 874, 158 · 84 × 84 |

Note: the part dots pill lies over the picture and covers part of the person's head (the delivery person's cap, the shopkeeper's hair).
Note: on `C:intro` the question mark covers the top right of the driver's hair and forehead on desktop.

Phone portrait 390 × 844: the picture fills the 350 × 742 frame (only the middle strip of it is seen, so the person fills the screen). Part dots at 163, 95. The card becomes a column: 322 wide at x 34, 14 from the frame's bottom; padding 16; gap 12; radius 18; text 14 / 20 (three lines for A and C: card 162 high at y 648; two lines for B: card 137 high at y 673); "Continue" under the text, full width 290 × 44, Outfit 14 / 20. Question mark 48 × 48 at 234, 230, "?" 31.
Note: in portrait the question mark sits over the driver's shoulder, to the left of his chin, not above his head.

Phone landscape 844 × 390: as desktop, scaled to the 569 × 320 frame. Part dots at 390, 66. Card 466 wide at x 189, 8 from the frame's bottom; radius 16; padding 8 top, 10 right, 8 bottom, 14 left; gap 10; text 14 / 20 in a 292-wide column (two lines for A and B: card 60 high at y 310; three lines for C: card 75 high at y 295); "Continue" 140 × 44, Outfit 14 / 20. Question mark 44 × 44 at 485, 87, "?" 26.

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

Phone portrait 390 × 844: one column 322 wide at x 34; padding 54 top, 14 bottom; gap 10. Picture blur 12. Part dots at 163, 95. Portrait 96 × 96 at 147, 136 (white stroke 4, shadow y 3); name 14 / 20; place 12. Thread starts at y 281: bubble text 14 / 20, padding 7 and 12, radius 14 (small corner 4), a message may be 92% of the column; the delivery person's line wraps to two lines (bubble 242 × 56); sound button 44 × 44, icon 21. Question 13 / 18, at y 621. Reply cards 322 wide at the bottom of the frame: 48 high with one line, 54 with two; radius 14; padding 6 and 13; text 14 / 20; gap 7.

Phone landscape 844 × 390: two columns. Left column 121 wide at x 148, centred vertically: portrait 76 × 76 (stroke 4, shadow y 3), name 14 / 20 ("Delivery person" wraps onto two lines), place 12. Right column 416 wide at x 280: thread from y 98 (bubble text 13 / 18, padding 5 and 10, radius 14; sound button 44), then the three reply cards at the bottom, each 416 × 44, radius 14, padding 4 and 10, text 13 / 18, gap 5 (y 228, 277, 326). The question "What do you say now?" is not shown. Part dots at 390, 66. Blur 10.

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

Phone portrait 390 × 844: person block and thread as on the three-replies screen. The learner's bubble is right aligned (up to 293 wide; the long delivery reply takes three lines, 293 × 77); the prop chip goes under the learner's bubble, right aligned, 6 below it, 152 × 26, icon 18, text 12 / 16. The coach area is a column at the bottom, gap 10: message box 322 wide, radius 12, padding 10 and 16, icon 20, text 14 / 20 (64 high with two lines, 14 / 20 with one), then the button full width 322 × 44 (Outfit 14 / 20, icon 19).

Phone landscape 844 × 390: left column as on the three-replies screen with the new portrait. Right column: thread from y 98 (bubbles 13 / 18; the prop chip stays to the left of the learner's bubble, 152 × 26); coach area is one row at the bottom (y 325), gap 8: message box radius 12, padding 5 and 10, icon 16, text 13 / 18 (242 wide for coach, 338 for good; 45 high with two lines, 14 / 20 with one), button 44 high, Outfit 13 / 18: "Try another way" 166 wide with icon 15, "Next" 70 wide.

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
      - **Use my response** (instance of `Button/Primary`) · 840, 479 · 280 × 59 · "Use my response" · Outfit 14 / 20, weight 400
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
- Picture 350 × 208 at 20, 82 (the top 28% of the frame; almost the whole picture is seen). Part dots at 163, 95. Driver's bubble at 32, 134 · 173 × 41 · Switzer 14 / 20 · padding 7 and 12 · radius 14; sound button 44 × 44 at 212, 132.
- Note: here the bubble and its sound button lie over the driver; the sound button covers his face.
- Panel 350 × 534 at 20, 290 · padding 16 top and sides, 14 bottom · gap 12. Prompt 14 / 20 (two lines). Switch 318 × 52 (sides 153 × 44, Outfit 14 / 20, icon 17). Recorder 318 × 91, radius 14, padding 10, gap 11; mic 64 × 64, icon 33; state 14 / 20; privacy line 12. "Use my response" 161 × 44 (Outfit 14 / 20); "Go on without a response" 172 × 44 (Outfit 13 / 18) on the next line. Reminder at the bottom: one column of five rows, each 24 high, gap 4, icon circle 24, icon 16, text 13 / 18; title 12 / 16.
- Recorded: recorder 108 high; "Play" 78 × 44, "Re-record" 115 × 44, Outfit 13 / 18, icon 15. Recording: recorder 83 high, dot 9. Note: 318 × 53, radius 10, padding 8 and 13, text 13 / 18; with a note showing the panel scrolls.

Phone landscape 844 × 390: as desktop, scaled, side by side. Picture 319 × 320 at 138, 58. Part dots at 390, 66. Driver's bubble at 148, 103 · 161 × 35 · Switzer 14 / 20; sound button 44 at 313, 98. Panel 250 × 320 at 456, 58 · padding 38 top, 12 sides, 8 bottom · gap 7. Sizes of the parts as in portrait, but only 226 wide: prompt three lines; switch 226 × 52 (sides 107 × 44); recorder 226 × 120 (state text three lines); "Use my response" 158 × 44; reminder in two columns of 110. The content is about 560 high in a 320 panel, so the panel always scrolls here; at rest the learner sees the prompt, the switch, the recorder and the top of "Use my response".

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

Phone portrait: field 318 × 92 at 36, 422, radius 12, padding 8 and 10, text 14 / 20; actions at y 526 and 575; reminder as on the speak screen. Phone landscape: field 226 × 92 at 468, 223; the panel scrolls.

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

Phone portrait: panel as before (350 × 534 at 20, 290). Title 14 / 20; lead 13 / 18; response card 318 × 74 (radius 12, padding 7 and 10, label 12 / 16, text 14 / 20); tick rows 44 high, gap 4, box 26 (radius 7), icon circle 30, text 14 / 20; "See a model" 128 × 44 at y 699. Phone landscape: the same sizes 226 wide (lead wraps to two lines, three of the rows wrap); the panel scrolls; "See a model" 125 × 44.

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

Phone portrait: title 14 / 20; model card 318 × 86 at 36, 340 (radius 14, padding 10 and 12, text 14 / 20, three lines; sound button 44); response card 318 × 74; checklist rows 26 high, gap 4, box 26, icon circle 24, text 13 / 18; "Continue" 140 × 44 at y 681. Phone landscape: model card 226 × 102 (four lines); the rest as portrait, 226 wide; the panel scrolls.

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

Phone portrait: card 322 × 215 at 34, 346, radius 18, padding 19 and 24, gap 9; title 14 / 20; lead 14 / 20 (two lines); "Play again" 140 × 44, "Continue" 107 × 44, Outfit 14 / 20. Part dots at 163, 95. Phone landscape: card 300 × 189 at 272, 123, radius 18, padding 14 and 17; title 14 / 20; buttons 137 × 44 and 105 × 44.

#### Time ran out (no jump id; open any part with `?limit=2500` added to the address and wait)

Each part has 180 seconds from its situation screen. With 30 seconds left the `S7-5/Time note` appears at the top left and stays. At zero, sound and recording stop, that part's conversation, draft, recording and ticks are cleared, and this card is shown over whatever layout was on screen (the picture stays as it was; the content of the stage is removed).

Desktop 1440 × 900:

- **Sheet** (instance of `Sheet`) · 20, 87 · 1400 × 788 · fill #16181D at 42% (it also dims the part dots) · padding 28
  - **Card** (instance of `Card`) · 398, 340 · 644 × 282 · radius 28 · drop shadow x 0, y 3, blur 0, #DCCFB2 · padding 34 and 42 · gap 15
    - **Title** (text) · 440, 373 · 560 × 48 · S7-5/Card title, centred · "Let’s start this part again"
    - **Lead** (text) · 440, 437 · 560 × 72 · S7-5/Lead, centred · "Time ran out for this part. It starts again from its beginning; the parts you finished are kept."
    - **Try again** (instance of `Button/Primary`, big) · 608, 530 · 224 × 59 · "Try again" · has the focus ring

Phone portrait: card 322 × 196 at 34, 355, radius 18; title 14 / 20; lead 14 / 20 (three lines); button 140 × 44. Phone landscape: card 300 × 176 at 272, 130; title 14 / 20.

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

## 17. Segment 7 · Stage 6 · Join Your Ideas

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

When the learner arrives from the learning path, an instance of `Launch cover` is shown first with the small line "Stage 6" (Outfit 12 / 16, weight 400, #A3A7B1, at 694, 393) and the title "Join Your Ideas" (Switzer 14 / 20, weight 400, #FFFFFF, at 459, 426 · 521 × 82), gap 14, centred on #000000.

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
- Word row: horizontal auto layout, gap 14, centre aligned. Tag icon 35 × 35 in the tag colour, then the word in Switzer 14 / 20, weight 400, tag colour.
- Meaning: Outfit 13 / 18, weight 400, #16181D.
- Example: Outfit 13 / 18, weight 400, #3D4250.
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
| Sana | 756 × 95, fill #0B4F57, horizontal auto layout, gap 17, padding 15 top and bottom, 25 left and right, centre aligned. Avatar: circle 64 × 64, picture of Sana (fill, crop to cover), fill behind #F6E3BF, inside stroke 2, #FFFFFF at 90%. Then a text stack: "Sana" in Switzer 14 / 20, weight 400, #FFFFFF; under it "Voice message" in Outfit 13 / 18, weight 400, #FFFFFF at 80%. |
| Speaking | 756 × 101, fill #0B4F57, vertical auto layout, gap 11, padding 18 top and bottom, 25 left and right, centred. `S7-6/Progress dots`, then "Say the two ideas as one sentence." in Switzer 14 / 20, weight 400, #FFFFFF, centred. |

If Sana's picture cannot be loaded the avatar is the same circle with the letter "S" in #0B4F57, weight 400.

#### `S7-6/Voice player`

Sana's voice message as a chat bubble with a play button, a progress bar, a time and a play-again button.

Anatomy at desktop (504 × 84): fill #FFFFFF, corner radius 25, 25, 25, 4 (the bottom-left corner is 4), drop shadow x 0, y 3, blur 0, spread 0, #DDD7C8. Horizontal auto layout, gap 14, padding 11 top and bottom, 15 left and right, centre aligned. Left aligned in the phone body.

- Play button: circle 62 × 62, fill #1D1F25, drop shadow x 0, y 3, blur 0, #000000. Play icon 33 × 33, #FFFFFF.
- Progress bar: fills the space between (257 × 8), corner radius 99, fill #E4E0D4, clip content. Inside it a bar from the left, same height, corner radius 99, fill #0B4F57; its width is the share of the message that has played.
- Time: "0:00", Outfit 13 / 18, weight 400, #3D4250, numbers of equal width; the text box is at least 51 wide.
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
| Message | Sana's whole message as one text: Outfit 14 / 20, weight 400, #16181D |
| Pick | The same text, but every word is its own instance of `S7-6/Word` so it can be tapped; the layout and line breaks are the same as Message |
| One sentence | One sentence of the message in Switzer 14 / 20, weight 400, #16181D, with one word shown as `S7-6/Word`, state Focus |

#### `S7-6/Word`

| State | Look (desktop) |
|---|---|
| Default | Text only, Outfit 14 / 20, weight 400, #16181D. Its tap area is the word's width × 43 high, corner radius 6 |
| Chosen | Fill #E8E2D0 behind the word, corner radius 6, plus a 5 px bar in #1D1F25 along the inside of the bottom edge (inner shadow x 0, y -5, blur 0). When two neighbouring words are both chosen, the space between them gets the same fill and bar, so the pair reads as one mark |
| Answer (after the four words are settled) | No fill; the 5 px bar stays; weight 500 |
| Keyboard focus | Ring 3, #3557C5, 2 away |
| Focus, neutral (classify screen, not yet answered) | Switzer 14 / 20, weight 400, #16181D. Padding 2 top and bottom, 11 left and right, corner radius 11, inside stroke 2.5, #1D1F25, no fill. "but" is 78 × 49 |
| Focus, Add | Same box, fill #DFF1E6, text and stroke #25834D |
| Focus, Different | Same box, fill #FBE9D9, text and stroke #B75B16 |
| Focus, Reason | Same box, fill #DFEAF7, text and stroke #2464A8 |

A word is never given a tag colour before the learner has settled it. A chosen word has the same neutral mark whether it is a joining word or not.

#### `S7-6/Feedback line`

One line of feedback in the phone footer. Horizontal auto layout, gap 13, padding 13 top and bottom, 21 left and right, corner radius 17, items top aligned. Icon 30 × 30, then text in Outfit 13 / 18, weight 400. Fills the footer's width (706). One line of text makes it 58 high, two lines 90.

| Kind | Fill | Text and icon colour | Icon |
|---|---|---|---|
| Good | #DCF6E6 | #136C3E | Tick |
| Info and Hint | #E9ECF1 | #16181D | Info |

#### `S7-6/Phone footer`

Fill #FFFFFF, a 2 px line in #ECE6D6 along the top. Vertical auto layout, gap 11, padding 15 top, 25 left and right, 20 bottom. Holds an optional `S7-6/Feedback line` and a button row 59 high (horizontal, gap 17, centre aligned; space-between when it holds a count and a button, right aligned when it holds one button). Heights at desktop: 96 with only the button row, 165 with one line of feedback, 197 with two lines.

#### `S7-6/Found chip`

One of the four words listed above the sentence on the classify screen.

- Pill, 42 high, padding 0 top and bottom, 16 left and right, corner radius 99, fill #FFFFFF, drop shadow x 0, y 2, blur 0, #DDD7C8. Horizontal auto layout, gap 9, centre aligned. The word in Outfit 13 / 18, weight 400, #6A7080.

| State | What changes |
|---|---|
| Waiting | As above. Widths: "but" 73, "and" 77, "because" 118 |
| Current | Word in #16181D; the drop shadow is replaced by a ring: outside stroke 2.5, #1D1F25 |
| Settled | An instance of `S7-6/Tag label` is added after the word ("but" + Different is 185 wide) |

#### `S7-6/Tag label`

A tag shown as icon and word, with no background: horizontal auto layout, gap 6, tag icon at the text's height (20 × 20 on a chip), then the label in weight 500, both in the tag colour.

| Tag | Icon | Label | Colour |
|---|---|---|---|
| Add | Plus | "Add" | #25834D |
| Different | Two-way arrow | "Different" | #B75B16 |
| Reason | Question mark | "Reason" | #2464A8 |

Variant "Word" (used on the end card): the label is the joining word instead ("and", "but", "because"), in Switzer 14 / 20, weight 400, with a 32 × 32 icon and gap 10.

#### `S7-6/Tag button`

The three big answer buttons on the classify screen.

Anatomy at desktop (226 × 121): corner radius 22, fill = the tag colour, drop shadow x 0, y 3, blur 0, #000000 at 35%. Vertical auto layout, centred both ways, gap 4, padding 11. Tag icon 35 × 35, label in Outfit 14 / 20, weight 400, then a small note line in Outfit 13 / 18, weight 400 (empty at first, but its 22 px of height is kept). Icon, label and note are #FFFFFF.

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

One of the two ideas to join. Fill #FFFFFF, corner radius 22, drop shadow x 0, y 3, blur 0, #DDD7C8, padding 15 top and bottom, 21 left and right. Text in Switzer 14 / 20, weight 400, #16181D. 706 × 71 at desktop.

#### `S7-6/Mic button`

Circle 112 × 112, fill #1D1F25, drop shadow x 0, y 3, blur 0, #000000. Microphone icon 60 × 60, #FFFFFF.

| State | Look | Text beside it (Outfit 13 / 18, weight 400, #16181D) |
|---|---|---|
| Idle | As above | "Tap the microphone and say it." and under it, in Outfit 13 / 18, weight 400, #6A7080: "Your voice stays on this device. Nobody else can hear it." |
| Starting (the browser is asking for the microphone) | Fill #9AA0AB, drop shadow #7C828D, cannot be pressed | "Opening the microphone…" |
| Recording | Fill #C62F2F, drop shadow x 0, y 3, blur 0, #7D1B1B, icon = stop square 60 × 60. A ring in #C62F2F at 18% grows to 10 px round the button and shrinks again, 1.5 s, without end | A red dot 15 × 15 (#C62F2F), "Recording", then the time, counting up ("0:04") |
| Recorded | As Idle (it can be tapped to record again) | "Recorded." |
| Off (said aloud, or the model is showing) | Fill #9AA0AB, drop shadow #7C828D, cannot be pressed | "Said aloud." or "Recorded." |
| Hover | 6% darker | |
| Focus | Ring 3, #3557C5, 2 away | |

Not measured: the Starting state lasts only while the browser's permission prompt is open and could not be held for a measurement; its look is taken from the style rules.

#### `S7-6/Mic note`

Shown above the microphone row when recording is not possible. Fill #E9ECF1, corner radius 17, padding 12 top and bottom, 20 left and right. Text Outfit 13 / 18, weight 400, #16181D. 706 × 53 at desktop.

#### `S7-6/Small button`

`Button/Primary` and `Button/Ghost` in a smaller size used on the speaking cards: 44 high, padding 0 top and bottom, 24 left and right, text Outfit 13 / 18, weight 400, an optional 23 × 23 icon before the text with gap 10. No minimum width.

| State | What changes |
|---|---|
| Default | As `Button/Primary` or `Button/Ghost` |
| Playing (its sound is playing) | Fill #1D1F25, text and icon #FFFFFF, lip #000000, whichever kind it was |
| Hover, focus | As the shared buttons |

#### `S7-6/Model sentence`

The model answer, shown only after the learner asks for it. Fill #1D1F25, corner radius 22, drop shadow x 0, y 3, blur 0, #000000, padding 14 top and bottom, 20 left and right. Text Switzer 14 / 20, weight 400, #FFFFFF. 706 × 66 at desktop.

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
          - **Title** (text) · 405, 243 · 896 × 84 · Switzer 14 / 20, weight 400, #16181D, centred, two lines · "and, but, because. Three small words that join your ideas."
          - **Word cards** (frame) · 405, 343 · 896 × 250 · three equal columns of 288, gap 15
            - **Word card: and** (instance of `S7-6/Word card`, Tag = Add) · 405, 343 · 288 × 250 · icon at 423, 365 · "and" at 472, 360 · "Add one more thing" at 423, 413 · "I asked, and she helped me." at 423, 445 · sound button at 629, 529
            - **Word card: but** (instance of `S7-6/Word card`, Tag = Different) · 709, 343 · 288 × 250 · "but" · "Show a different or opposite idea" (two lines) · "I asked, but she spoke too fast." (two lines) · sound button at 933, 529
            - **Word card: because** (instance of `S7-6/Word card`, Tag = Reason) · 1013, 343 · 288 × 250 · "because" · "Give the reason" · "I asked again because I didn't understand." (two lines) · sound button at 1237, 529
          - **Note** (text) · 405, 610 · 896 × 28 · Outfit 13 / 18, weight 400, #3D4250, centred · "Joining two ideas can make your message clearer."
          - **Actions** (frame) · 405, 661 · 896 × 59 · horizontal auto layout, gap 20, centred
            - **Listen** (instance of `Button/Ghost`) · 637, 661 · 189 × 59 · speaker icon 28 × 28 then "Listen", Outfit 14 / 20, weight 400
            - **Start** (instance of `Button/Primary`, big size) · 845, 661 · 224 × 59 · "Start", Outfit 14 / 20, weight 400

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
- Title 58, 259 · 274 × 72, Switzer 14 / 20, three lines.
- The three word cards are stacked in one column, gap 8, each 274 wide: "and" 58, 341 · 88 high; "but" 58, 437 · 88 high; "because" 58, 533 · 105 high. Corner radius 14, padding 10 top and bottom, 12 left, 60 right. Word Switzer 14 / 20 with a 20 × 20 icon, gap 8; meaning Outfit 13 / 18; example 13 / 18. The sound button is 44 × 44 at the top right of each card (8 from the top, 5 from the right), icon 21 × 21.
- Note 58, 648 · 274 × 36, Outfit 13 / 18, two lines.
- Buttons 44 high: "Listen" 65, 697 · 109 × 44 (text 14 / 20, icon 16); "Start" 185, 697 · 140 × 44 (text 14 / 20), gap 11.

Phone landscape 844 × 390:

- Top bar 52 high: back button 14, 8 · 86 × 36; place pill 340, 10 · 163 × 32; status pill 768, 11 · 62 × 30. Panel 6, 52 · 832 × 332, corner radius 18. Stage frame 138, 58 · 569 × 320, corner radius 14 (desktop scaled to 41%).
- Same side-by-side layout as desktop. Narrator's tall place 180, 74 · 85 × 289, left corners radius 16. Card 266, 74 · 398 × 289, right corners radius 18, padding 14 top and bottom, 17 left and right, gap 7.
- Title 283, 87 · 364 × 46, Switzer 14 / 20, two lines.
- Word cards 117 × 131 each at x 283, 406, 530, y 140, gap 6, corner radius 14, padding 6 top, 8 left and right, 48 bottom. Word Switzer 14 / 20 with a 17 × 17 icon. The meaning line is not shown. Example Outfit 13 / 18. Sound button 44 × 44 at the bottom right, icon 21.
- Note 283, 278, Outfit 13 / 18, one line. "Listen" 337, 305 · 107 × 44 (text 14 / 20); "Start" 452, 305 · 140 × 44 (text 14 / 20).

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
      - **Instruction** (text) · 367, 576 · 706 × 30 · Outfit 13 / 18, weight 400, #3D4250 · "Find the 4 joining words in Sana’s message. What does each one do?"
    - **Footer** (instance of `S7-6/Phone footer`) · 342, 757 · 756 × 96
      - **Find the joining words** (instance of `Button/Primary`, big size) · 675, 774 · 398 × 59 · right aligned · "Find the joining words", Outfit 14 / 20, weight 400

The message wraps at desktop as: "Hi! I reached the bus stand at eight, but the bus was" / "late. I waited and waited. I took an auto because I" / "didn't want to be late. I reached on time, and I was" / "so happy!".

States on this screen: the play button has keyboard focus when the screen opens. The voice player moves through Idle, Playing, Paused and back to Idle as described in the component. If the message is still playing when the learner taps "Find the joining words", it carries on playing on the next screen.

Phone portrait 390 × 844: the phone fills the whole stage frame (20, 82 · 350 × 742), with no corner radius or lip of its own; the stage frame's 22 radius clips its corners. Header 350 × 60 (padding 10 top and bottom, 14 left and right; avatar 40 × 40; "Sana" Switzer 14 / 20; "Voice message" Outfit 12 / 16). Body 20, 142 · 350 × 612, padding 14, gap 12. Voice player 34, 156 · 290 × 57, corner radius 14 with 4 at the bottom left (buttons 44 × 44, icon 23, bar 126 × 6, time Outfit 13 / 18). Message bubble 34, 225 · 322 × 166, padding 9 top and bottom, 12 left and right, text Outfit 14 / 20, five lines. Instruction 34, 403 · 322 × 38, Outfit 13 / 18, two lines. Footer 20, 754 · 350 × 70, padding 10 top, 14 left and right, 14 bottom; button 127, 766 · 229 × 44, text 14 / 20.

Phone landscape 844 × 390: phone 142, 62 · 561 × 312, corner radius 12, with its lip. Header 561 × 40 (padding 4 top and bottom, 12 left and right; avatar 32 × 32; "Sana" Switzer 14 / 20; the "Voice message" line is not shown). Body 142, 102 · 561 × 214, padding 8 top and bottom, 12 left and right, gap 6. Voice player 154, 110 · 260 × 53 (buttons 44 × 44, bar 109 × 6, time 13). Message bubble 154, 169 · 537 × 85, corner radius 14 with 4 at the bottom left, text Outfit 14 / 20, three lines. Instruction 154, 260 · 537 × 19, Outfit 13 / 18. Footer 142, 316 · 561 × 58, padding 6 top and bottom, 12 left and right; button 471, 324 · 220 × 44, text 14 / 20.

#### Find the four words (jump id `highlight`)

Same phone, with the message now made of separate words. The learner chooses the four joining words by tapping a word (tap again to take it away), by dragging across words, or with the keyboard (arrow keys move, Space or Enter chooses). Then they tap "Check". The voice player still works.

Desktop 1440 × 900: as "Sana's voice message", with these differences.

- **Top bar** · status "Find 4 words"
- **Message** (instance of `S7-6/Message bubble`, Pick) · 367, 328 · 706 × 232 · 37 instances of `S7-6/Word` in the same places as the plain text. The four joining words sit at: "but" 838, 347 · 42 × 43; first "and" 557, 397 · 49 × 43; "because" 891, 397 · 105 × 43; second "and" 902, 447 · 49 × 43.
- **Footer** (instance of `S7-6/Phone footer`) · 342, 757 · 756 × 96 · the button row is space-between
  - **Count** (text) · 367, 789 · Outfit 13 / 18, weight 400, #3D4250, numbers of equal width · "0 of 4 chosen"
  - **Check** (instance of `Button/Primary`) · 922, 774 · 151 × 59 · "Check", Outfit 14 / 20, weight 400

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

Phone portrait 390 × 844: layout as "Sana's voice message" in portrait; words Outfit 14 / 20, a chosen word's bar is 3 px, corner radius 3. Footer row: count Outfit 13 / 18 at 34, 779; "Check" 268, 766 · 88 × 44, text 14 / 20. With feedback the footer is 20, 711 · 350 × 113; the feedback line is 34, 723 · 322 × 37, corner radius 10, padding 8 top and bottom, 14 left and right, icon 19 × 19, text Outfit 14 / 20.

Phone landscape 844 × 390: layout as "Sana's voice message" in landscape; words Outfit 14 / 20, bar 2 px. Count at 154, 337 (14); "Check" 602, 324 · 88 × 44. With feedback the footer is 142, 275 · 561 × 99 and the feedback line 154, 283 · 537 × 37.

Note: in landscape, when the feedback line is showing, the phone body is only 173 high and the instruction line (at y 260 to 279) runs 4 px under the footer; the body scrolls.

#### Four words found (jump id `found`)

Shown when the learner's check is right. The four joining words are marked as the answer (still with no tag colours) and "Continue" replaces "Check".

Desktop 1440 × 900: as "Find the four words", with these differences.

- The four joining words are in the Answer state (weight 500, bar underneath, no fill): "but" 838, 347 · 44 × 43; "and" 557, 397 · 51 × 43; "because" 892, 397 · 108 × 43; "and" 902, 447 · 51 × 43. No other word is marked and the words can no longer be tapped.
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
      - **Question** (text) · 367, 443 · 706 × 30 · Outfit 13 / 18, weight 400, #3D4250 · "What does “but” do here?"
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

Phone portrait 390 × 844: body 20, 142 · 350 wide, padding 14, gap 12. Chips 30 high, padding 10 left and right, text Outfit 13 / 18, gap 6; widths 47, 50, 76, 50 in one row at y 156; when tags are added the chips wrap onto a second row (first row y 156, second row y 192). Sentence bubble 34, 198 · 322 × 81, text Switzer 14 / 20, two lines; boxed word padding 1 top and bottom, 6 left and right, corner radius 6. Question 34, 291, Outfit 13 / 18. Tag buttons 34, 321 · three of 102 × 72, gap 8, corner radius 14, icon 21 × 21, label Outfit 14 / 20, note 12 / 16. Footer with a one-line feedback: 20, 711 · 350 × 113, "Continue" 216, 766 · 140 × 44 (text 14 / 20). The two-line hint makes the footer 20, 670 · 350 × 154 with a three-line feedback line 322 × 77.

Phone landscape 844 × 390: body 142, 102 · 561 wide, padding 8 top and bottom, 12 left and right, gap 6. Chips 30 high at y 110 (47, 50, 76, 50 wide). The sentence fits on one line and the bubble hugs it: 154, 146 · 377 × 37 for word 1, text Switzer 14 / 20; boxed word padding 1 top and bottom, 5 left and right, corner radius 5. Question 154, 189, Outfit 13 / 18. Tag buttons 154, 213 · three of 175 × 48, gap 6; here icon (21 × 21), label (16) and note (11) sit in one row, gap 6, instead of stacked. Footer with one-line feedback 142, 275 · 561 × 99, "Continue" 550, 324 · 140 × 44; with the two-line hint 142, 255 · 561 × 119.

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
          - **State line** (text) · 499, 426 · Outfit 13 / 18, weight 400, #16181D · "Tap the microphone and say it."
          - **Privacy line** (text) · 499, 461 · Outfit 13 / 18, weight 400, #6A7080 · "Your voice stays on this device. Nobody else can hear it."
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

Phone portrait 390 × 844: header 20, 82 · 350 × 59 (padding 10 top and bottom, 14 left and right; dots 10 × 10 with gap 7 at 165, 92; instruction Switzer 14 / 20 at 59, 108). Body 20, 141 · 350 × 683, padding 14, gap 12. Idea cards 322 × 41 at 34, 155 and 34, 203 (gap 7), corner radius 14, padding 9 top and bottom, 12 left and right, text Switzer 14 / 20. Record row 34, 257 · 322 × 72: microphone 72 × 72 with a 38 × 38 icon, gap 11; state line Outfit 14 / 20; privacy line Outfit 12 / 16, two lines. With the microphone note: note 34, 257 · 322 × 53 (text 13 / 18, corner radius 10, padding 8 top and bottom, 13 left and right), row at y 316, "Practise aloud" 117, 343 · 123 × 44. Recording: red dot 9 × 9, the ring grows to 7 px.

Phone landscape 844 × 390: header 142, 62 · 561 × 35, with the dots (10 × 10) and the instruction (Switzer 14 / 20) in one row, gap 12, centred (dots at 250, 75; instruction at 323, 68). Body 142, 97 · 561 × 277, padding 8 top and bottom, 12 left and right, gap 5. The two idea cards sit side by side: 154, 105 · 266 × 36 and 424, 105 · 266 × 36 (gap 5, padding 8 top and bottom, 10 left and right, text Switzer 14 / 20). Record row 154, 147 · 537 × 56: microphone 56 × 56 with a 30 × 30 icon, gap 8; state line 15; privacy line 12 on one line. With the note: note 154, 147 · 537 × 34, microphone at 154, 193, "Practise aloud" 218, 212 · 123 × 44.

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
    - **Question** (text) · 367, 659 · Outfit 13 / 18, weight 400, #16181D · "Did you use the same joining word?"
    - **Choices** (frame) · 367, 700 · 706 × 44 · horizontal auto layout, gap 11, wraps
      - **Mine is like the model** (instance of `S7-6/Small button`, Primary) · 367, 700 · 260 × 44 · has keyboard focus
      - **Try again** (instance of `S7-6/Small button`, Ghost, replay icon) · 639, 700 · 174 × 44
    - **Note** (text) · 367, 754 · 706 × 26 · Outfit 13 / 18, weight 400, #3D4250 · "Other correct answers are possible."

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

Phone portrait 390 × 844: the buttons in each row share the row's width equally (two buttons: 158 × 44 each, gap 6; one button: 322 × 44), text Outfit 13 / 18, icon 15. Listen row at 34, 341. Model 34, 392 · 322 × 60, corner radius 14, padding 8 top and bottom, 11 left and right, text Switzer 14 / 20, two lines. Question 34, 460, Outfit 14 / 20. Choices at 34, 484. Note 34, 534, Outfit 13 / 18 (two lines on card 2).

Phone landscape 844 × 390: listen row at 154, 209 ("Play mine" 115 × 44, "Hear a model" 139 × 44, gap 5, text 13 / 18). Model 154, 258 · 537 × 33, padding 6 top and bottom, 8 left and right, text Switzer 14 / 20, one line. Question 154, 297 (15). Choices at 154, 320: "Mine is like the model" 168 × 44, "Try again" 113 × 44. Note 154, 368 (13).

Note: in landscape this content ends at y 385 while the phone body ends at y 374, so the last line (the note) is cut off until the learner scrolls the body.

#### End (jump id `done`)

Shown after the fourth card (or after "Finish here" on the time-out card). The phone is gone; a card sits in the middle of the cream stage frame. The stage is marked done on the learning path as soon as this card appears.

Desktop 1440 × 900:

- **Top bar** · status "Done"
- **Stage frame** · fill #F8F1E1
  - **Sheet** (instance of `Sheet`) · 20, 87 · 1400 × 788 · no fill on this screen
    - **Card** (instance of `Card`) · 398, 311 · 644 × 341 · fill #FFFFFF · corner radius 28 · drop shadow x 0, y 3, blur 0, spread 0, #DCCFB2 · vertical auto layout, gap 15, padding 34 top and bottom, 42 left and right, centred
      - **Title** (text) · 440, 344 · 560 × 48 · Switzer 14 / 20, weight 400, #16181D, centred · "Well done"
      - **Three words** (frame) · 440, 408 · 560 × 43 · horizontal auto layout, gap 20, centred
        - **and** (instance of `S7-6/Tag label`, Word, Add) · 519, 408 · 99 × 43 · plus icon, "and", #25834D
        - **but** (instance of `S7-6/Tag label`, Word, Different) · 638, 408 · 91 × 43 · two-way arrow icon, "but", #B75B16
        - **because** (instance of `S7-6/Tag label`, Word, Reason) · 749, 408 · 172 × 43 · question mark icon, "because", #2464A8
      - **Line** (text) · 440, 466 · 560 × 72 · Outfit 14 / 20, weight 400, #3D4250, centred, two lines · "and, but, because: three small words that join your ideas."
      - **Actions** (frame) · 440, 559 · 560 × 59 · horizontal auto layout, gap 20, centred
        - **Play again** (instance of `Button/Ghost`) · 496, 559 · 244 × 59 · replay icon 28 × 28, "Play again"
        - **Continue** (instance of `Button/Primary`) · 759, 559 · 186 × 59 · "Continue" · has keyboard focus

Phone portrait 390 × 844: card 34, 349 · 322 × 208, corner radius 18, padding 19 top and bottom, 24 left and right. Title Switzer 14 / 20. Three words Switzer 14 / 20 with 19 × 19 icons, gap 11. Line Outfit 14 / 20. "Play again" 66, 494 · 140 × 44; "Continue" 217, 494 · 107 × 44; text 14 / 20.

Phone landscape 844 × 390: card 272, 125 · 300 × 186, corner radius 18, padding 14 top and bottom, 17 left and right. Title Switzer 14 / 20. Three words Switzer 14 / 20 with 18 × 18 icons. Line Outfit 14 / 20. "Play again" 297, 253 · 137 × 44; "Continue" 442, 253 · 105 × 44; text 14 / 20.

#### Time ran out (no jump id; two versions)

Shown when a task's active time is used up: 3 minutes for listening, finding and classifying, 5 minutes for the four speaking cards. No countdown is ever shown. The phone is emptied and hidden; a card sits on a darkened stage frame. For checking, the limits can be shortened by adding `?task1=1200` or `?task2=1200` to the page address.

Desktop 1440 × 900:

- **Top bar** · status pill empty
- **Stage frame** · fill #F8F1E1
  - **Sheet** (instance of `Sheet`) · 20, 87 · 1400 × 788 · fill #16181D at 42%
    - **Card** (instance of `Card`) · 398, 322 · 644 × 318 · fill #FFFFFF · corner radius 28 · drop shadow x 0, y 3, blur 0, spread 0, #DCCFB2 · vertical auto layout, gap 15, padding 34 top and bottom, 42 left and right
      - **Title** (text) · 440, 355 · 560 × 48 · Switzer 14 / 20, weight 400, #16181D, centred
      - **Line** (text) · 440, 419 · 560 × 108 · Outfit 14 / 20, weight 400, #3D4250, centred, three lines
      - **Actions** (frame) · 440, 548 · 560 × 59 · horizontal auto layout, gap 20, centred
        - **Go on** (instance of `Button/Ghost`)
        - **Start again** (instance of `Button/Primary`) · has keyboard focus

| Version | Title | Line | Ghost button | Primary button |
|---|---|---|---|---|
| Listening task | "Let’s start this task again" | "Time ran out for the listening task. It can start again, with your choices cleared. Or you can go on to speaking." | "Go on to speaking" · 456, 548 · 294 × 59 | "Start again" · 770, 548 · 214 × 59 |
| Speaking task | "Let’s start the speaking again" | "Time ran out for the speaking cards. They can start again from card 1, with your recordings cleared. Or you can finish here." | "Finish here" · 499, 548 · 208 × 59 | "Start again" · 727, 548 · 214 × 59 |

Phone portrait 390 × 844: card 34, 327 · 322 × 251, corner radius 18. Title Switzer 14 / 20. Line Outfit 14 / 20. The two buttons do not fit in one row and stack, centred, gap 11: "Go on to speaking" 110, 460 · 169 × 44 above "Start again" 133, 515 · 123 × 44.

Phone landscape 844 × 390: card 272, 93 · 300 × 250. Title Switzer 14 / 20. Line Outfit 14 / 20, four lines. Buttons stacked, gap 8: "Go on to speaking" 339, 233 · 166 × 44 above "Start again" 362, 285 · 121 × 44.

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

## 18. Segment 7 · Stage 7 · Write It Joined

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

When the learner arrives from the learning path, an instance of `Launch cover` is shown first with the small line "Stage 7" (Outfit 12 / 16, weight 400, #A3A7B1, at 695, 393 · 51 × 19) and the title "Write It Joined" (Switzer 14 / 20, weight 400, #FFFFFF, at 469, 426 · 502 × 82), gap 14, centred on #000000.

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
- Rule band: fill #E7F0EF, padding 10 top and bottom, 25 left and right; text Outfit 13 / 18, weight 400, #17454B: "Reply in one sentence. Join your ideas using the word shown." Desktop 812 × 47.
- Storage notice (only when the browser will not save progress): fill #E9ECF1, padding 7 top and bottom, 25 left and right; text Outfit 13 / 18, weight 400, #16181D: "This browser is not saving your progress. It will be lost if the page is reloaded." Desktop 314, 243 · 812 × 37; the thread then starts at y 280 and is 421 high.
- Thread: fill #F6F4EE, vertical auto layout, gap 11, padding 20 top and bottom, 25 left and right. Holds instances of `S7-7/Message`. It scrolls; the newest message is always brought into view at the bottom, and older ones slide up under the rule band.

#### `S7-7/Chat header`

812 × 87 at desktop, fill #0B4F57, horizontal auto layout, gap 17, padding 13 top and bottom, 25 left and right, centre aligned. Avatar: circle 62 × 62, picture of Sana (fill, crop to cover), fill behind #F6E3BF, inside stroke 2, #FFFFFF at 90%. Then "Sana" in Switzer 14 / 20, weight 400, #FFFFFF (73 × 41).

If Sana's picture cannot be loaded every avatar is the same circle with the letter "S" in #0B4F57, weight 400. Not measured: this fallback was not shown on screen; it is taken from the code.

#### `S7-7/Message`

One entry in the thread. Bubbles hug their text up to 86% of the thread's inner width (655 at desktop). Text is shown exactly as the learner typed it: spaces and line breaks are kept, capitals are not changed, and a very long word breaks anywhere.

| Variant | Anatomy at desktop |
|---|---|
| Sana | Horizontal auto layout, gap 11, bottom aligned, left aligned in the thread. Avatar: circle 42 × 42, picture of Sana, fill behind #F6E3BF, no stroke. Bubble: fill #ECEEF2, corner radius 24, 24, 24, 4 (bottom-left 4), padding 11 top and bottom, 18 left and right, text Outfit 14 / 20, weight 400, #16181D. One line makes the bubble 57 high; the avatar's bottom lines up with the bubble's bottom |
| Learner | No avatar, right aligned in the thread. Bubble: fill #D6F0DD, corner radius 24, 24, 4, 24 (bottom-right 4), drop shadow x 0, y 2, blur 0, spread 0, #A9D8B6, same padding and text as Sana's |
| Skipped | A centred pill: fill #E9ECF1, corner radius 99, padding 5 top and bottom, 18 left and right, text Outfit 13 / 18, weight 400, #3D4250: "You skipped this one." 203 × 34 at desktop |

Bubble widths at desktop (all 57 high): "Hi! Can you come to the market today?" 480 · "I want to come, but I am busy till 5." 425 · "Oh OK!" 121 · "OK! What do you need to buy?" 383 · "I need a notebook and a pen." 366 · "Nice!" 94 · "Why do you need them?" 311 · "I need them because my classes start tomorrow." 585 · "Good luck!" 158 · "How was your first day?" 309 · "I got lost, but Meera helped me." 395 · "So happy for you!" 236.

#### `S7-7/Word chip`

Black pill with the word to use. Fill #1D1F25, corner radius 99, Switzer weight 400, #FFFFFF, never wraps.

| Size | Look (desktop) | Widths |
|---|---|---|
| Composer | 41 high, padding 6 top and bottom, 20 left and right, text 13 / 18 | "use: but" 123 · "use: and" 128 · "use: because" 179 · "use: and / but" 180 |
| Small (compare screen) | 32 high, padding 4 top and bottom, 16 left and right, text 13 / 18 | 96 · 100 · 140 · 140 |

#### `S7-7/Check`

One of the three live checks above the text box: "Joining word used", "Capital letter", "End punctuation". Horizontal auto layout, gap 6, centre aligned. Icon 26 × 26, then the words in Outfit 13 / 18.

| State | Look |
|---|---|
| Not yet | Ring icon in #5D6472 (no fill); words weight 400, #5D6472. Widths 181, 140, 168 |
| Met | Icon: circle 26 × 26, fill #1B6B3C, with a white tick 19 × 19 inside (3 in from each side); words weight 500, #1B6B3C. Widths 187, 146, 173 |

"Joining word used" is met when the reply holds the asked word as a whole word, in any case ("butter" does not count). "Capital letter" is met when the reply starts with a capital. "End punctuation" is met when it ends with ".", "?" or "!". They update on every key and on paste. The three checks always start as Not yet at a new turn.

#### `S7-7/Text box`

Where the learner types. Fill #FFFFFF, inside stroke 2, #1D1F25, corner radius 22, padding 14 top and bottom, 23 left and right. Text Outfit 14 / 20, weight 400, #16181D. Desktop 693 × 63 with one line; it grows with the text to at most 120 high and then scrolls inside. Enter sends; Shift + Enter makes a new line. The box is never focused for the learner when a turn opens; once they are in it, the cursor stays there between turns.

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

Plain text under the checks, no fill: Outfit 13 / 18, weight 400, #3D4250. Shown only after the learner has typed something, and only for what is missing: "Start with a capital letter." and/or "End with a full stop." (both on one line when both are missing). It never stops Send. Desktop 773 × 25.

#### `S7-7/Help line`

Shown at the top of the composer after a Send without the joining word. Fill #E9ECF1, corner radius 17, horizontal auto layout, gap 11, padding 11 top and bottom, 20 left and right, items top aligned. Info icon 28 × 28, #16181D; text Outfit 13 / 18, weight 400, #16181D. Fills the composer's width (773 × 53 at desktop).

| Kind | Text |
|---|---|
| Not sent | "Not sent yet. Have another look at your reply." |
| Hint (from the learner's next edit) | "Use 'but' to join your two ideas." (the word changes with the turn; turn 4: "Use 'and' or 'but' to join your two ideas.") |

#### `S7-7/Example box`

Shown at the top of the composer after the second Send without the joining word, in place of the help line. Fill #E9ECF1, corner radius 17, vertical auto layout, gap 8, padding 16 top and bottom, 20 left and right. Desktop 773 × 158.

- Line 1 (Outfit 13 / 18, #16181D): "An example:" in weight 500, a space, then the example reply in weight 400, with its joining word as `S7-7/Joining word mark`.
- Line 2: the reason, Outfit 13 / 18, weight 400, #3D4250 (for example "“but” shows a different idea.").
- Button row, 7 below line 2, horizontal auto layout, gap 11, wraps: "Use example and continue" (instance of `S7-7/Small button`, Primary, 309 × 44) and "Skip" (instance of `S7-7/Small button`, Ghost, 91 × 44).

#### `S7-7/Joining word mark`

The joining word inside an example or a reply, made heavier and underlined (a mark, not a grade): text weight 500 in the surrounding size, no fill, padding 0 top and bottom, 4 left and right, corner radius 6, and a bar in #1D1F25 along the inside of the bottom edge (inner shadow x 0, y -4, blur 0; 4 px at desktop, 2 px on phones). "but" in the example box is 42 × 28; in a compare box 46 × 31.

#### `S7-7/Small button`

`Button/Primary` and `Button/Ghost` in a smaller size: 44 high, padding 0 top and bottom, 24 left and right, no minimum width, text Outfit 13 / 18, weight 400. Primary: fill #1D1F25, text #FFFFFF, lip #000000. Ghost: fill #E9EBEF, text #16181D, lip #C9CDD5. Hover: brightness 92%. Focus: ring 3, #3557C5, 2 away.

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

- Ask: Sana's question in Outfit 13 / 18, weight 400, #16181D, then a `S7-7/Word chip`, Small, after it (wraps to its own line when there is no room), gap 11.
- Two columns, "You wrote" and "Example", each: a label in Outfit 13 / 18, weight 400, #3D4250, then 4 below it a `S7-7/Reply box`.

| Layout | Where | Look |
|---|---|---|
| Wide | Desktop and phone landscape | A grid of two columns: Ask (339 wide at desktop, top aligned, no avatar) and the answers (904 wide), gap 22 across and 8 down, centred vertically. The answers are two equal columns (444 each), gap 17 |
| Stacked | Phone portrait | One column: Ask (with Sana's avatar 30 × 30 first), then "You wrote", then "Example", gap 8 |

#### `S7-7/Reply box`

Corner radius 20, padding 12 top and bottom, 21 left and right, text Outfit 13 / 18, weight 400, #16181D, with the joining word(s) as `S7-7/Joining word mark`. Spaces and capitals are shown exactly as typed.

| Variant | Fill | Text |
|---|---|---|
| Yours | #D6F0DD | The learner's reply, unchanged |
| Not answered (no reply sent, or skipped) | #F3F4F6 | "Not answered" in #5D6472, no mark |
| Example | #ECEEF2 | The example reply |

`S7-7/Flag` "Example used": a pill after the "You wrote" label, 11 to its right: fill #E9ECF1, corner radius 99, padding 2 top and bottom, 11 left and right, Outfit 13 / 18, weight 400, #16181D. 130 × 27 at desktop. Shown when the learner sent the example.

#### `S7-7/End card`

The white bar over the bottom of the Room 12 picture. Fill #FFFFFF, corner radius 31, drop shadow x 0, y 3, blur 0, spread 0, #000000 at 25%. Horizontal auto layout, gap 28, padding 22 top and bottom, 28 right, 34 left, centre aligned. Desktop 1176 × 131, centred, 34 above the bottom of the stage frame.

- Text stack (fills the width): "Ananya and Meera found Room 12. Next, they have to fill in a form." in Outfit 13 / 18, weight 400, #3D4250; under it (6 below) "Next: Filling the Form" in Switzer 14 / 20, weight 400, #16181D.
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
- Header 20, 82 · 350 × 56, padding 8 top and bottom, 14 left and right, gap 10; avatar 40 × 40 at 34, 90; "Sana" Switzer 14 / 20 at 84, 98.
- Rule 20, 138 · 350 × 50, padding 8 top and bottom, 14 left and right, Outfit 13 / 18, two lines ("Reply in one sentence. Join your ideas using the word" / "shown.").
- Thread 20, 188 · 350 × 491, padding 12, gap 8. Sana's avatar 30 × 30, gap 6. Bubbles: corner radius 14 (4 at the tail corner), padding 6 top and bottom, 10 left and right, text Outfit 14 / 20. Question 1 bubble 68, 200 · 244 × 56, two lines ("Hi! Can you come to the market" / "today?"); a one-line bubble is 34 high. The learner's bubbles end 12 from the right edge (e.g. "I want to come, but I am busy till 5." 97, 264 · 261 × 34).
- Composer 20, 678 · 350 × 146, padding 10 top, 12 left and right, 12 bottom, gap 8. The chip sits on its own line (32, 690 · 77 × 26, Switzer 13 / 18, padding 4 top and bottom, 13 left and right); the checks wrap under it in two rows: "Joining word used" 32, 721 · 115 × 16 and "Capital letter" 157, 721 · 89 × 16, then "End punctuation" 32, 740 · 106 × 16 (icons 16 × 16, text Outfit 12 / 16). Write row 32, 764: text box 32, 768 · 271 × 44 (corner radius 14, padding 9 top and bottom, 14 left and right, text Outfit 14 / 20), Send 310, 764 · 48 × 48 (icon 25 × 25), gap 7.
- Advice line: Outfit 13 / 18 at 32, 740 · 326 × 16; composer 20, 654 · 350 × 170.
- All three met with "I want to come, but I am busy till 5.": the text wraps, the text box grows to 32, 751 · 271 × 61 (two lines); composer 20, 665 · 350 × 159.
- Help line 32, 631 · 326 × 52, corner radius 10, padding 7 top and bottom, 13 left and right, gap 7, icon 18 × 18, text Outfit 13 / 18 ("Not sent yet. Have another look at your reply." on two lines); composer 20, 619 · 350 × 205.
- Example box 32, 567 · 326 × 115, corner radius 10, padding 10 top and bottom, 13 left and right, gap 5, text Outfit 13 / 18 (the example fits on one line); buttons 44 high, text 13 / 18, padding 15 left and right, gap 6: "Use example and continue" 45, 629 · 199 × 44, "Skip" 250, 629 · 59 × 44. Composer 20, 555 · 350 × 269; thread 367 high.
- "You skipped this one." pill 128, 264 · 134 × 22, padding 4 top and bottom, 12 left and right, Outfit 12 / 16.
- Storage notice 20, 188 · 350 × 38, padding 4 top and bottom, 14 left and right, Outfit 12 / 16, two lines; thread 20, 226 · 350 × 453.

Phone landscape 844 × 390:

- Top bar 52 high: back button 14, 8 · 86 × 36 with "Back"; place pill 342, 10 · 160 × 32; status pill right edge at 830, y 11, 30 high ("Reply 1 of 4" 99 wide, "Reply 4 of 4" 102, "All sent" 75, "Compare" 87, "Next" 58). Panel 6, 52 · 832 × 332, corner radius 18. Stage frame 138, 58 · 569 × 320, corner radius 14.
- Chat phone 142, 62 · 561 × 312, corner radius 12, with its lip.
- Header 142, 62 · 561 × 36, padding 3 top and bottom, 12 left and right; avatar 30 × 30; "Sana" Switzer 14 / 20.
- Rule 142, 98 · 561 × 22, padding 3 top and bottom, 12 left and right, Outfit 12 / 16, one line.
- Thread 142, 120 · 561 × 163, padding 6 top and bottom, 12 left and right, gap 5. Bubbles 28 high, padding 4 top and bottom, 10 left and right, text Outfit 14 / 20, corner radius 14 (4 at the tail); Sana's avatar 30 × 30. Question 1 bubble 188, 127 · 277 × 28.
- Composer 142, 283 · 561 × 91, padding 5 top, 10 left and right, 6 bottom, gap 4. Guide row in one line at 152, 290: chip 77 × 26 (Switzer 13 / 18), checks from 235, 295 (16 high, text 12 / 16, gap 7). Write row 152, 320: text box 152, 324 · 488 × 44 (one line even with the full model reply), Send 644, 320 · 48 × 48.
- Advice line Outfit 13 / 18 at 152, 300; composer 142, 263 · 561 × 111.
- Help line 152, 253 · 541 × 33 (one line); composer 142, 246 · 561 × 128.
- Example box 152, 171 · 541 × 115; buttons at 164, 232: 199 × 44 and 59 × 44, gap 5. Composer 142, 164 · 561 × 210.
- Storage notice 142, 120 · 561 × 21, Outfit 12 / 16, one line; thread 142, 140 · 561 × 143.

Note: in landscape, with the example box showing, the thread is only 44 high (142, 120 · 561 × 44) and shows nothing but Sana's latest question.

Not measured: the "Typing, with the joining word", "Long reply", "Example used" and "Sent" states at phone sizes, and the "You skipped this one." pill in landscape; they use the same parts at the sizes given above (the skipped pill is Outfit 12 / 16 at both phone sizes by the style rules).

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
  - **Compare** (instance of `Button/Primary`, big size) · 608, 768 · 224 × 59 · "Compare", Outfit 14 / 20, weight 400 · has keyboard focus when it appears

Phone portrait 390 × 844: thread 20, 188 · 350 × 559; composer 20, 746 · 350 × 78; "Compare" 125, 763 · 140 × 44 (text 14 / 20).

Phone landscape 844 × 390: thread 142, 120 · 561 × 191; composer 142, 310 · 561 × 64; "Compare" 352, 321 · 140 × 44 (text 14 / 20).

#### Compare (jump id `compare`)

Opens when the learner taps "Compare" (or "Compare completed replies" on the time-out card). The chat is gone; the four questions are listed on the cream stage frame with the learner's reply beside the example. Nothing is judged. The title takes focus (no ring is drawn).

Desktop 1440 × 900:

- **Top bar** · status "Compare"
- **Stage frame** · 20, 87 · 1400 × 788 · fill #F8F1E1
  - **Compare** (frame) · 20, 87 · 1400 × 788 · vertical auto layout, gap 17, padding 31 top and bottom, 48 left and right · scrolls if its content is taller
    - **Head** (frame) · 68, 118 · 1305 × 83
      - **Title** (text) · 68, 118 · 1305 × 45 · Switzer 14 / 20, weight 400, #16181D · "Compare your replies"
      - **Line** (text) · 68, 170 · 1305 × 31 · Outfit 13 / 18, weight 400, #3D4250 · "Your replies don't have to match. Check: did you use the joining word to join two ideas?"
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
- Title 32, 98 · 326 × 26, Switzer 14 / 20. Line 32, 128 · 326 × 38, Outfit 13 / 18, two lines.
- Pairs Stacked, gap 7, each 326 wide, corner radius 14, padding 12, gap 8: pair 1 32, 178 · 206 high; pair 2 32, 390 · 206; pair 3 32, 603 · 217; pair 4 32, 827 · 177. Ask row: avatar 30 × 30, question Outfit 13 / 18, weight 400, chip (Switzer 12 / 16, 22 high, widths 66, 69, 96, 96) on the next line, or beside the question when it fits (pairs 3 and 4). Labels Outfit 12 / 16; boxes 302 wide, corner radius 12, padding 8 top and bottom, 13 left and right, text Outfit 14 / 20 (one line 35 high, two lines 14 / 20). "Example used" flag 89 × 17.
- "Continue" fills the width: 32, 1016 · 326 × 44 (text 14 / 20), at the end of the scroll.

Phone landscape 844 × 390:

- Compare frame 138, 58 · 569 × 320, padding 8 top and bottom, 12 left and right, gap 8; it scrolls.
- Title 150, 66 · 545 × 24, Switzer 14 / 20. Line 150, 94 · 545 × 19, Outfit 13 / 18, one line.
- Pairs Wide, gap 5, each 545 wide, corner radius 14, padding 6 top and bottom, 8 left and right; ask column 142 wide (question Outfit 13 / 18, two lines, chip below it, Switzer 12 / 16), answer columns 186 each, gap 7, column gap 9. Boxes text Outfit 14 / 20, two lines (56 high; 76 for pair 3). Pairs at y 121, 211, 301, 411; heights 85, 85, 105, 85.
- "Continue" 554, 504 · 140 × 44 (text 14 / 20).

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
| No picture | The Room 12 picture is missing | The picture is replaced by a fill of #DFE7D6 with a centred label "Room 12" (fill #0B4F57, corner radius 8, padding 0.3 × the text size top and bottom and 1 × the text size left and right, Switzer weight 400, #FFFFFF) |

Not measured: the "No picture" state could not be produced without changing files; its look is taken from the style rules (label text size: 4% of the stage frame's width, at least 24).

Phone portrait 390 × 844:

- The picture takes the top 46% of the stage frame: 20, 82 · 350 × 341, cropped to the left part (the door, the two friends, the "Room 12" sign and three of the queue).
- Narrator/Pop 31, 93 · 68 × 68, stroke 3.
- The end card becomes the whole lower part of the frame: 20, 423 · 350 × 401, fill #FFFFFF, no corner radius (the frame's 22 radius rounds its bottom corners), no drop shadow; vertical auto layout, gap 16, padding 20 top and bottom, 16 left and right. Line 36, 443 · 318 × 41, Outfit 14 / 20, two lines ("Ananya and Meera found Room 12. Next, they" / "have to fill in a form."). "Next: Filling the Form" 36, 487 · 318 × 27, Switzer 14 / 20. Buttons row 36, 760 · 318 × 44, space-between: sound button 36, 760 · 44 × 44 (icon 22); "Continue" 88, 760 · 266 × 44 (fills the rest, text 14 / 20).

Note: in portrait the text block stretches to fill the card (318 × 301), so the words sit at the top of the white area and the buttons at its bottom, with about 245 px of empty white between them.

Phone landscape 844 × 390:

- Picture fills the stage frame 138, 58 · 569 × 320 (as desktop, scaled to 41%).
- Narrator/Pop 146, 66 · 56 × 56, stroke 3.
- End card 183, 296 · 478 × 74, corner radius 16, padding 8 top and bottom, 12 left and right, gap 10, 8 above the frame's bottom. Line 195, 304 · 254 × 35, Outfit 13 / 18, two lines; "Next: Filling the Form" 195, 342 · 254 × 20, Switzer 14 / 20. Sound button 459, 311 · 44 × 44; "Continue" 509, 311 · 140 × 44 (text 14 / 20), gap 6.

#### Time ran out (no jump id)

Shown when 10 minutes of active time have passed in the chat (time does not run while the page is hidden). No countdown is ever shown and nothing is lost: the chat stays behind the card, dimmed. Running out of time while comparing changes nothing, and the end screen is not timed. For checking, the limit can be shortened by adding `?limit=1200` to the page address.

Desktop 1440 × 900:

- **Top bar** · status unchanged ("Reply 1 of 4" in the measured case)
- **Stage frame** · the chat as it was, behind:
  - **Sheet** (instance of `Sheet`) · 20, 87 · 1400 × 788 · fill #16181D at 42% · padding 28, content centred
    - **Card** (instance of `Card`) · 398, 301 · 644 × 361 · fill #FFFFFF · corner radius 28 · drop shadow x 0, y 3, blur 0, spread 0, #DCCFB2 · vertical auto layout, gap 15, padding 34 top and bottom, 42 left and right
      - **Title** (text) · 440, 334 · 560 × 48 · Switzer 14 / 20, weight 400, #16181D, centred · "You have been here a while"
      - **Line** (text) · 440, 398 · 560 × 72 · Outfit 14 / 20, weight 400, #3D4250, centred, two lines · "Nothing is lost. You can carry on writing, or compare the replies you have sent."
      - **Actions** (frame) · 440, 491 · 560 × 137 · horizontal auto layout, wraps, gap 20, centred
        - **Compare completed replies** (instance of `Button/Ghost`) · 514, 491 · 413 × 59 · text Outfit 14 / 20, weight 400
        - **Resume** (instance of `Button/Primary`) · 635, 569 · 171 × 59 · has keyboard focus

Note: the two buttons do not fit side by side in the card at any size, so "Resume" always wraps onto a second row under "Compare completed replies".

Phone portrait 390 × 844: sheet over the stage frame, padding 14. Card 34, 313 · 322 × 279, corner radius 18, padding 19 top and bottom, 24 left and right, gap 9. Title 58, 333 · 274 × 56, Switzer 14 / 20, two lines. Line 58, 397 · 274 × 65, Outfit 14 / 20, three lines. "Compare completed replies" 76, 474 · 237 × 44 above "Resume" 146, 529 · 98 × 44 (text 14 / 20), gap 11.

Phone landscape 844 × 390: card 272, 91 · 300 × 253, corner radius 18, padding 14 top and bottom, 17 left and right. Title 289, 105 · 266 × 51, Switzer 14 / 20, two lines. Line 289, 162, Outfit 14 / 20, three lines. "Compare completed replies" 306, 235 · 233 × 44 above "Resume" 374, 287 · 96 × 44 (text 14 / 20), gap 8.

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

## 19. Every screen, and how the pages connect

### 19.1 Between pages

| From | What the learner does | To |
|---|---|---|
| Home | Chooses Segment 3 or Segment 7 and presses Start | The launch cover, then that segment's learning path |
| Learning path | Presses "Segments" (Back) or the place pill in the top bar | Home |
| Learning path | Chooses the next stage or a finished stage and presses its button | The launch cover, then that stage |
| Home, first visit | Waits five seconds without touching anything | Segment 3's learning path, through the launch cover |
| Learning path (Segment 7) | Presses "Word library" | Segment 7 Stage 4, opened on the word library alone, with a "Back to the path" button |
| Any stage | Presses "Back" in the top bar | That segment's learning path. In Segment 3 Stage 1 "Back" goes one screen back first, and reaches the learning path from the introduction |
| Any stage | Finishes it and presses the last button | That segment's learning path, with the finished stage shown as just done (confetti, then the next stop is chosen) |

The exact buttons and words at the end of each stage are in that stage's "How the screens connect" table.

### 19.2 Screen list

Every screen, in the order it is met, with its jump id. Each one needs a frame at the three sizes. States of a screen (locked, recording, right, not quite and so on) are listed in the stage's own section.

| Page | Screens (jump id) |
|---|---|
| Home | Segments orbit |
| Segment 3 · Learning path | Learning path |
| Segment 3 · Stage 1 · Ask Again | Introduction (`intro`) · 1 Bus conductor (`0`) · 2 Market (`1`) · 3 Phone call (`2`) · Wrap-up (`wrap`) · Well done |
| Segment 3 · Stage 2 · The Senior's Directions | Narrator intro (`intro`) · Senior speaks fast (`partA`) · Choice: guess (`guess`) · Choice: ask again (`ask`) · Practise asking (`practise`) · Senior says it clearly (`partB`) · Closing (`closing`) |
| Segment 3 · Stage 3 · Find Room 12 | Start (`START`) · Junction 1 (`J1`) · Junction 2 (`J2`) · Junction 3, turn left (`J3`) · Junction 4 (`J4`) · Junction 5, turn right (`J5`) · Choose the room (`ROOMS`) · Registration, end (`done`) |
| Segment 7 · Learning path | Learning path |
| Segment 7 · Stage 1 · Meet Meera | Title (`intro`) · Guided: story starts (`g-start`) · Guided: stop 1, ask the way (`g-stop1`) · Guided: stop 2, too fast (`g-stop2`) · Guided: stop 3, say it back (`g-stop3`) · Now you are Ananya (`g-end`) · Independent: story starts (`i-start`) · Independent: stop 1 (`i-stop1`) · stop 2 (`i-stop2`) · stop 3 (`i-stop3`) · stop 4, your name (`i-stop4`) · Listen to your run (`review`) · Question 1 (`check1`) · Question 2 (`check2`) · Well done (`done`) |
| Segment 7 · Stage 2 · Ask Before You Guess | Title and recap (`intro`) · Three ways to ask (`teach`) · for each of Chemist (`chemist`), City bus (`bus`), Bank (`bank`), Railway (`railway`): fast (`<place>:fast`), ask (`<place>:ask`), slow (`<place>:slow`), question (`<place>:check`) · Great! (`done`) |
| Segment 7 · Stage 3 · Speak in the Gap | Title (`intro`) · Take turns (`teach`) · for each of Clinic (`clinic`), Shop (`shop`), Neighbour (`neighbour`): start call (`<call>:setup`), gap 1 (`<call>:gap1`), gap 2 (`<call>:gap2`), review (`<call>:review`), self-check (`<call>:check`) · Well done (`done`) |
| Segment 7 · Stage 4 · Words Around the Word | Teaching card (`teach`) · for each of Corridor (`corridor`), Queue (`queue`), Landmark (`landmark`), Mild (`mild`), Urgent (`urgent`): sentence (`<word>:ask`), first wrong (`<word>:hint`), correct (`<word>:done`), meaning given (`<word>:shown`) · Word library (`library`) · Well done (`done`) |
| Segment 7 · Stage 5 · Say It Another Way | Checklist (`teach`) · for each of Delivery (`A`) and Shop (`B`): situation (`<id>:intro`), three replies (`<id>:choose`), reply a, annoyed (`<id>:a`), reply c, confused (`<id>:c`), reply b, success (`<id>:b`) · Auto: situation (`C:intro`) · Auto: speak (`C:speak`) · Auto: type (`C:type`) · Auto: self-check (`C:check`) · Auto: model (`C:model`) · End (`done`) |
| Segment 7 · Stage 6 · Join Your Ideas | Three words (`teach`) · Sana's voice message (`listen`) · Find the four words (`highlight`) · Four words found (`found`) · Classify: first word (`classify`) · Classify: third word (`classify:3`) · Speaking cards 1 to 4 (`card:1` … `card:4`) · each card's model and self-check (`card:1:model` … `card:4:model`) · End (`done`) |
| Segment 7 · Stage 7 · Write It Joined | Reply 1, but (`turn:1`) · Reply 2, and (`turn:2`) · Reply 3, because (`turn:3`) · Reply 4, and / but (`turn:4`) · All four sent (`sent`) · Compare (`compare`) · Room 12 end card (`end`) |

## 20. Checklist

Foundations

- [ ] Every colour in section 4 is a variable, and no layer has a typed hex value.
- [ ] Every text layer uses a text style. Outfit and Switzer are the only families, with Roboto Mono for numbers on the home page and in Segment 7 Stage 2.
- [ ] All text is 12, 13 or 14 px in regular weight, with letter spacing 0. Nothing is bold; Medium (500) appears only on a marked word inside a text.
- [ ] Lips are drop shadows with blur 0, saved as effect styles.

Components

- [ ] Every shared component in section 5 exists with all the variants in its table.
- [ ] Buttons have default, hover, pressed, focus and disabled. Hover and pressed only darken the button: nothing moves and the lip stays.
- [ ] `Path/Stage button` has done, next, locked, coming soon, finish and finish complete, each with chosen, hover, pressed and focus.
- [ ] The narrator exists in her three places, and the pop place has a speaking and a silent state.
- [ ] Each stage's own components are under its prefix.

Screens

- [ ] Every screen in 19.2 has a frame at 1440 × 900, 390 × 844 and 844 × 390.
- [ ] Every state named in a stage section has a frame or a variant.
- [ ] All words match the stage's "All the words" list, letter for letter.
- [ ] Every picture is the real file from the repository.
- [ ] The top bar on each page shows the words given for that page.
- [ ] Nothing is marked wrong in red; "not quite" is amber.

Prototype

- [ ] Home opens each learning path, and each path opens each stage.
- [ ] Each stage follows its "How the screens connect" table and returns to its path.
- [ ] Locked stages on the path cannot be opened.

Before sharing

- [ ] Every line in this file starting "Note:" has been decided: carried over as it is, or fixed.
- [ ] Every line starting "Not measured:" has been checked on the real screen.

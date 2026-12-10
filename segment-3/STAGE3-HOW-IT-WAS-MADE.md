# How "Find Room 12" was made, and how to make another game like it

> **Moved into Segment 3 on 10 December 2026.** The game now runs as Segment 3's Stage 3, and the folder paths below are from its own folder at the time. In Segment 3 they are: `assets/generated/` → `assets-source/stage3-map-game/`, `references/theme.png` → `references/stage3/theme.png`, `docs/superpowers/` → `docs/stage3/`; `src/`, `lib/` and `tests/` are unchanged. It is now served from the repository root on port 5173, its tests use Playwright, and it plays the recorded voices that Segment 3 already had. See [STAGE3-GAME.md](STAGE3-GAME.md).

This file records the process behind this game: the tools, plugins and models used, what Claude did, what ChatGPT did, and a step-by-step recipe for building a similar game.

It was written on 9 December 2026 from the project's own files and the build session. The game was built over two days, 8 and 9 December 2026.

## 1. In short

A person wrote a detailed design file and supplied one theme picture. Claude wrote all the game code and tests. ChatGPT drew all the pictures. Claude asked ChatGPT for most of those pictures through a plugin, so the person did not have to move files between the two.

| Who | What they did |
|---|---|
| The person | Wrote the design file (STAGE3.md), supplied the theme picture, installed the sprite plugin, answered four questions at the start, and gave feedback after each version |
| Claude | Planned the build, wrote the game (about 3,200 lines of JavaScript, CSS and tests), ran it in a browser, tested it, and requested the artwork |
| ChatGPT | Drew Ananya's sprites, the two ending pictures and the corridor props when Claude asked. In a separate session it also drew Ananya's door-opening frames and wired them into the game |

## 2. Tools, plugins and models

### Models

| Model | Where it ran | Used for |
|---|---|---|
| Claude Fable 5.2 (`claude-fable-5-2`) | Claude Code, inside VS Code | All planning, code, testing and documents in the main build |
| GPT-6.1 Terra (`gpt-6.1-terra`, medium effort) | Codex command-line tool 0.174.0, called by the sprite plugin | Running ChatGPT's built-in picture tool for every picture Claude requested. The generation reports in `assets/generated/` record this model |
| ChatGPT's built-in picture tool (`image_gen`) | Inside Codex | Drawing the pictures. The reports do not name the picture model itself |
| A Codex session (model not recorded in the project) | Codex, on the same folder | The door-opening frames and the code that plays them. Codex's default model on this Mac is set to `gpt-6-astra`; the project files do not confirm that this session used it |

### Plugins and skills

| Plugin or skill | Version | Used by | What it did here |
|---|---|---|---|
| sprite-gen | 4.4.0 | Claude | Sent picture requests to ChatGPT, removed backgrounds, cut sprite rows into frames, built the sprite sheet, and cut the prop sheets into separate pictures |
| Superpowers | 7.0.2 | Claude | Its brainstorming skill was loaded at the start. Claude used it to ask the opening questions, and skipped its written design step because STAGE3.md was already a full design |
| Superpowers (inferred) | not recorded | ChatGPT | The ChatGPT session left a design note and a plan under `docs/superpowers/`, which is this plugin's convention |

Several other plugins were installed but not used for this game (for example Figma and the UI review skill).

### Libraries inside the game

| Library | Version | Used for |
|---|---|---|
| three.js | r187 | The 3D corridor, the camera, Ananya's sprite |
| GSAP | 3.15.1 | Timed motion: camera glides, the door swing, button pops, fades |
| Outfit and Switzer | variable fonts | All text |
| Browser speech voice | built in | Reading the narrator's, the Senior's and Ananya's lines |
| Web Audio | built in | Footsteps and the door sound, made in the browser with no sound files |

### Tools used while building

| Tool | Used for |
|---|---|
| Claude Code (VS Code extension) | The workspace where Claude read, wrote and ran everything |
| Codex command-line tool | The link to ChatGPT, signed in with the person's ChatGPT account |
| Google Chrome driven by puppeteer-core | Playing the game automatically, taking screenshots, running the tests |
| Python's built-in web server | Serving the game locally on port 5273 |
| npm and esbuild | Fetching three.js and GSAP, and packing three.js into one file |
| Pillow (Python imaging) | Converting pictures to WebP and making contact sheets for review |

## 3. What Claude did

1. **Read the design.** STAGE3.md described the route, every spoken line, the layout, the colours and the timings.
2. **Asked four questions before building**, because the answers changed what would be built:
   - how Ananya should be playable (the person chose free walking over tapping arrows)
   - which service should draw the art (GPT)
   - how her walking should be made (GPT image rows)
   - what to do if GPT became unavailable (stop and ask)
3. **Requested the artwork through sprite-gen**, in this order:
   - one base picture of Ananya, drawn from the theme picture
   - three standing rows: front, side and back
   - three walking rows, each drawn from its matching standing picture
   - two ending pictures of the registration office
   - later, two prop sheets: doors, window, notice board, clock, certificate, bench, plant, lockers, trophy cabinet, water cooler, bin
4. **Wrote the game** while the pictures were being drawn:

   | File | What it holds |
   |---|---|
   | `src/stage3/game.js` | The route, the words, the rules, the flow |
   | `src/stage3/map.js` | The building: floor plan, walls, ceiling, doors, windows, furniture |
   | `src/stage3/camera.js` | The third-person camera |
   | `src/stage3/player.js` | Ananya's sprite |
   | `src/stage3/input.js` | Keyboard, on-screen buttons and drag steering |
   | `src/stage3/audio.js`, `sfx.js` | Voices, footsteps and the door sound |
   | `src/stage3/ui.js`, `src/styles/stage3.css` | Everything on screen that is not 3D |

5. **Checked its own work.** It wrote an acceptance test that plays the whole route with every wrong turn, and looked at screenshots at desktop, phone portrait and phone landscape sizes after each change. The test grew from 106 checks to 139.
6. **Changed the game after each round of feedback** (section 5).
7. **Wrote the documents**: `README.md`, the art QA notes, and this file.

## 4. What ChatGPT did

### Pictures requested by Claude

Claude wrote each request; sprite-gen sent it to ChatGPT with the theme picture attached as the style reference. That made 11 pictures:

| Pictures | Count | Where the results are |
|---|---|---|
| Ananya's base picture | 1 | `assets/generated/images/` |
| Standing rows (front, side, back) | 3 | `assets/generated/sprites/ananya/raw/` |
| Walking rows (front, side, back) | 3 | `assets/generated/sprites/ananya/raw/` |
| Ending pictures | 2 | `assets/generated/images/` |
| Prop sheets (wall items, floor items) | 2 | `assets/generated/props/` |

ChatGPT only drew. Removing backgrounds, cutting frames apart and lining up Ananya's feet was done by sprite-gen, not by a model, so those steps give the same result every time.

### The door-opening session

A separate ChatGPT (Codex) session worked directly in this folder on 9 December 2026. From what it left behind, it:

- drew a six-frame strip of Ananya, seen from behind, reaching for a door handle and pushing (`assets/generated/sprites/ananya/raw/door/open.png`, request saved in `prompts/door-open.txt`)
- wrote a script that resizes those frames to match her other sprites (`pack-door.mjs`)
- added the code that plays the strip in time with the door swing (`player.js` and `game.js`)
- wrote a test for it (`tests/e2e/door-action-spec.mjs`)
- left a short design note and plan in `docs/superpowers/`

Claude then checked that work: both test files pass, and the hand lines up with the door handle in screenshots.

## 5. The process, step by step

This is the order that worked. Use it as the recipe for the next game.

### Step 1. Write the design first

Before any tool is opened, write one file that says:

- what the learner does and what they should learn
- every word on screen and every spoken line
- the route or the rules, including what happens on a wrong choice
- the layout at desktop and phone sizes
- colours, fonts and sizes
- timings for anything that moves

STAGE3.md did all of this. Because of it, Claude needed only four questions before starting.

### Step 2. Supply one theme picture

One finished illustration in the intended style is enough. Every later picture was drawn from it, which is why the character, the doors and the furniture all match.

### Step 3. Set up the tools

- Claude Code, with the sprite-gen skill installed
- The Codex command-line tool, signed in to a ChatGPT account that can make pictures
- Google Chrome, for testing

### Step 4. Ask for the game, and answer the questions

The first request was one sentence: use the design file and the game skill, build it with three.js and GSAP, this picture is the theme, the female character is playable.

Answer the questions that come back. They are the decisions that are expensive to change later.

### Step 5. Let the art and the code be made together

Claude starts the picture requests, then writes code while ChatGPT draws. The character is made in a fixed order so she stays the same person in every frame:

1. one base picture
2. one standing picture per direction, drawn from the base
3. each walking row, drawn from its own direction's standing picture

### Step 6. Test before looking

Claude plays the game in a browser by script and reports what passed. Reload the page and play it yourself only after that.

### Step 7. Give feedback one change at a time

This game took seven rounds after the first version:

| Round | What was asked | What changed |
|---|---|---|
| 1 | Third-person camera | The camera moved behind Ananya; steering became walk, turn left, turn right, turn round |
| 2 | A proper college corridor; icons to guide the player | Full-height walls, ceiling and lights; four icon buttons with a captioned guide |
| 3 | The door should open | Room 12's door swings open on a hinge before she walks through |
| 4 | Door and footstep sounds; a proper corridor again | Both sounds; doors, windows and furniture redrawn as illustrated pictures |
| 5 | Do not show the building from above | The camera now stays inside the corridor everywhere; the last corridor was widened so all three doors are visible from inside |
| 6 | Use the new door-opening pictures | Already wired in by the ChatGPT session; Claude verified it |
| 7 | Write this file | This file |

## 6. What to do differently next time

- **Decide the camera in the design file.** The camera changed three times (from above, then behind and above, then inside the corridor). Each change also changed the steering, the building and the tests.
- **Say what "proper" means.** "A proper corridor" was asked for twice. Naming the missing things (lockers, windows, wider corridors) would have reached the result in one round.
- **Use one session at a time on the folder.** Two tools edited the same files on the same day. It worked, but neither knew what the other had changed until it looked.
- **Record the model in each session.** The model behind the door-opening session is not written down anywhere in the project.

## 7. What is still not done

| Item | Status |
|---|---|
| Recorded voices | Not made. The game uses the device's speech voice. STAGE3.md expects recorded clips |
| Sound effects | Made in the browser and measured for loudness, but nobody has listened to them and approved them |
| Real phones | Phone sizes were checked in desktop Chrome only. Touch steering was tested with a mouse |
| Walk animations | Judged by eye, not with the sprite plugin's motion checker |
| Senior's directions | Still the wording proposed in STAGE3.md, which says it needs confirming with the curriculum owner |

## 8. Checklist for the next game

- [ ] Design file written, including the camera and the controls
- [ ] One theme picture chosen
- [ ] Claude Code, sprite-gen and Codex set up and signed in
- [ ] Opening questions answered
- [ ] Character made in order: base, standing pictures, walking rows
- [ ] Acceptance test passing
- [ ] Played by a person on a real phone
- [ ] Voices and sounds listened to and approved
- [ ] Models and plugin versions written down

# Ananya sprite run: QA notes (8 December 2026)

Provider: GPT (codex) for the base and every row. Motion method: GPT image rows. Chroma key: green (auto; her kurta is magenta-purple).

| State | Frames | References attached | Verdict |
|---|---|---|---|
| base | 1 | `references/theme.png` (the theme picture) + one-figure layout guide | pass |
| down_idle | 4 | base + `layout-guides/down/idle.png` | pass |
| side_idle | 4 | base + `layout-guides/side/idle.png` | pass (faces right) |
| up_idle | 4 | base + `layout-guides/up/idle.png` | pass |
| down_walk | 6 | `anchors/down-anchor-x8.png` + `layout-guides/down/walk.png` | best-effort: feet alternate and it reads as a walk at game size |
| side_walk | 6 | `anchors/side-anchor-x8.png` + `layout-guides/side/walk.png` | best-effort: frame 5 repeats the contact pose of frame 0 |
| up_walk | 6 | `anchors/up-anchor-x8.png` + `layout-guides/up/walk.png` | best-effort: feet alternate and it reads as a walk at game size |

Automated extraction, atlas and inspect reports: no errors, no warnings. The walks were judged by eye on the composed sheet and in the running game, not with `inspect-motion`.

Left-facing frames are not generated: the game mirrors the side rows (recorded in the request as `mirror left=side`). Her ponytail and bag therefore swap sides when she faces left.

## Door action (9 December 2026)

Generated with built-in image_gen using the existing rear idle strip as the identity reference. Source: `raw/door/open.png`; exact prompt: `prompts/door-open.txt`. Six frames depict neutral, reach, contact, push, release, neutral. `pack-door.mjs` aligns the frames to the existing 192×352 cells, head line 33 and foot line 319; output is `src/assets/art/stage3/ananya-door.webp`.

Inspected the transparent strip and `previews/door-in-game.png`. Outfit, ponytail, bag and body proportions match the reference. The gesture is stylized sprite motion, not a skeletal hand constraint on the handle; it is authored for the rear-facing ending camera.

Validation: `npm test`: 139 passed, 0 failed. `node tests/e2e/door-action-spec.mjs`: reach before swing, push during swing, return to walking, keyboard Reset cancellation, reduced motion, and missing-image fallback passed. The focused test captures the short reach state atomically; it disables cache when testing a failed image request. Syntax checks passed for player.js and game.js.

Content audit: game character animation, reviewed 9 December 2026. Government/political sensitivity: clear; factual claims: clear (none); cultural/regional sensitivity: clear; inclusivity: clear; brand voice: clear. Overall: clear. The artwork contains no text or political imagery and preserves the established character representation.

The game does not read this folder. It reads the exported copy in `src/assets/art/stage3/` (`ananya-sheet.webp` + `ananya.json`). In `ananya.json` the play order is set by hand: the side walk plays frames 0 to 4, and the idles hold frame 0 with a blink (front) or a slow two-pose breath (side, back).

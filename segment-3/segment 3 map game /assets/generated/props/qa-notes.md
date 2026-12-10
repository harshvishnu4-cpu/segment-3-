# Corridor props: QA notes (9 December 2026)

Provider: GPT (codex). Two sheets, each six objects on a magenta key, drawn flat and front-on from `references/theme.png`. Cut apart with `sprite-gen slice-sheet` (`--chroma-key magenta --grid 3x2 --fit contain`), then cropped to their edges and exported to `src/assets/art/stage3/props/`.

| Sheet | Objects | Verdict |
|---|---|---|
| `wall-sheet.png` | door, door-teal, window, notice-board, clock, certificate | pass: clean edges; the lilac "Literary Club" card survived the magenta key |
| `floor-sheet.png` | bench, plant, lockers, trophies, cooler, bin | pass: clean edges |

The bench picture is exported but not used: the game keeps its built bench, which reads better from the side.

# Assets: Meet Meera

**Status: no production artwork, video or voice has been supplied yet.** The stage is fully playable as a functional animatic that uses placeholder drawings and timed subtitles. Nothing below is final art.

## How supplied files are picked up

1. Put each file in the folder and under the name shown below.
2. Run `node tools/refresh-assets.mjs` in this folder. It rewrites `src/asset-list.js`.
3. Reload the page.

The player only requests files that are in that list, so a missing file never causes a broken request: the fallback is used instead. Any listed extension works (`mp3 m4a ogg wav`, `webp png jpg svg`, `mp4 webm`).

## What is in the folder now

| Path | What it is | Status |
|---|---|---|
| `assets/fonts/outfit-latin-wght-normal.woff2` | Outfit variable font (SIL Open Font Licence, `OFL.txt`) | Present |
| everything else | see below | **Missing** |

## What is needed

### Voice (highest priority)

Without these, lines are shown as subtitles for a time based on their length. There is **no voiceover and no lip sync** at present; the mouth movement on the placeholder figures is a simple open and close.

| File | Line | Status |
|---|---|---|
| `assets/audio/ananya/a1` | Excuse me, how do I get to Room 12? | Missing |
| `assets/audio/ananya/a2` | Sorry, could you speak slowly, please? | Missing |
| `assets/audio/ananya/a3` | Just past Reception, next to Accounts. Thank you! | Missing |
| `assets/audio/ananya/a4` | I'm Ananya. This is my first day too! | Missing |
| `assets/audio/meera/m1-fast` | Room twelve's just past Reception next to Accounts but the queue's long so go now. (fast) | Missing |
| `assets/audio/meera/m2-slow` | Room 12 is just past Reception. It's next to Accounts. (slow, pause between sentences) | Missing |
| `assets/audio/meera/m3` | That's right. I'm going there too, because I'm new. I'm Meera. | Missing |
| `assets/audio/meera/m4` | Come, let's go together. | Missing |
| `assets/audio/ui/ambience` | Quiet corridor ambience, loops (optional) | Missing |
| `assets/audio/ui/complete` | Short completion cue (optional) | Missing |

When a voice file exists, the scene lasts as long as the recording; no timings need editing.

### Layered artwork

| File | Requirement | Status |
|---|---|---|
| `assets/backgrounds/corridor` | One wide corridor plate, **3200 x 1080**, side-on. Room 2 door centred near x = 1300, a Reception sign near x = 2000, the Accounts door near x = 2870, floor line at y = 760. Replaces the placeholder corridor. | Missing |
| `assets/characters/ananya/<pose>` | Transparent full body, **300 x 560**, facing right, feet at the bottom centre. Poses: `idle` (required), `walk`, `look`, `wave`, `confused`, `polite`, `vague`, `point`, `nod`, `smile`. A missing pose falls back to `idle`. | Missing |
| `assets/characters/meera/<pose>` | Same sizes and pose names. Green kurta, long braid, cloth shoulder bag, notebook. | Missing |

Characters are flipped by the player when they face left, so supply each pose facing right only.

Not yet supported for supplied images: walk-cycle sprite sheets, separate mouth frames and a rear view for the final walk. If you supply these, tell me and I will add them to the player.

### Video (alternative to layers)

| File | Requirement | Status |
|---|---|---|
| `assets/video/S01` ... `S13` (not S03, S06, S09) | One full-frame 16:9 clip per scene, cut at the learner stops, each carrying its own voice. | Missing |

A scene with a video uses it in place of the layered scene. In the independent round the Ananya scenes (S04, S07, S10, S12) are played muted, which also mutes any ambience inside those clips; supply muted-Ananya variants if that matters. **Video playback has not been tested, because no video exists yet.**

## Placeholder art in use (development fallback)

Drawn in code in `src/art.js`:

- A corridor with Room 1, Room 2 and Accounts doors, teal windows, a notice board, a hanging Reception sign and two plants.
- Ananya: purple kurta, blue jeans, off-white shoes, cream crossbody bag, clear folder, hair tied back.
- Meera: green kurta, long braid, cloth shoulder bag, notebook.

These follow the written description only. They are **not** the approved character designs and do not match the original corridor illustration, which has not been supplied. Limits of the placeholder: side view only (the final walk is a side-on tracking shot, not a rear view), and the legs are a simple swing rather than a drawn walk cycle.

# Assets: Meet Meera

**Status: six scene pictures are supplied; no voice or video yet.** The stage is fully playable as an image-based animatic with timed subtitles.

## How supplied files are picked up

1. Put each file in the folder and under the name shown below.
2. Run `node tools/refresh-assets.mjs` in this folder. It rewrites `src/asset-list.js`.
3. Reload the page.

The player only requests files that are in that list, so a missing file never causes a broken request: the fallback is used instead. Any listed extension works (`mp3 m4a ogg wav`, `webp png jpg svg`, `mp4 webm`).

## The narrator

Stages 2 to 7 show the narrator from Segment 3. Her files stay in Segment 3 and are used from there:

| File | What it is |
|---|---|
| `../segment-3/assets/narrator/body.png`, `eyes_*.png` (3), `mouth_*.png` (9) | The thirteen layers of the character, 1254 x 1254 each. Replace the full set together (see `../segment-3/NARRATOR.md`). |
| `../segment-3/src/assets/art/bg-narrator.webp` | The room behind her. |
| `stage-N/src/mouth-cues.js` | Her mouth shapes for each of her clips in that stage (18, 1, 16, 1, 4 and 1 clips in Stages 2 to 7). Written by `tools/make-mouth-cues.mjs` from the sound files; made again whenever one of her clips changes. |

Her voice clips are listed in each stage's own `ASSETS.md`. They are ElevenLabs prototypes in the voice Segment 3's narrator uses (Samayra). Stage 1 has no narrator lines.

Still needed for a finished result: mouth cues timed to the words (Rhubarb Lip Sync, as Segment 3 has), which need a machine that can run it.

## What is in the folder now

| Path | What it is | Status |
|---|---|---|
| `assets/fonts/outfit-latin-wght-normal.woff2` | Outfit variable font (SIL Open Font Licence, `OFL.txt`) | Present |
| `assets/scenes/*.webp` | Six full-frame scene pictures, 1672 x 941 (see "Scene pictures") | Present |
| everything else | see below | **Missing** |

## Scene pictures

Full-frame 16:9 pictures in `assets/scenes/`, taken from the project's Drive folder. A scene uses them when every picture it names is there; otherwise it falls back to the drawn corridor. Which scene shows which picture, and where each face is, is set in `src/content.js` (`STILLS` and each scene's `still`).

| File | Drive file | Shows | Used in |
|---|---|---|---|
| `out-1`, `out-2` | image (14), image (15) | Ananya steps out of Room 2 into the corridor | S01, intro screen |
| `meets` | image (16) | Meera walks up; Ananya looks at her | S02, and whenever Meera speaks or Ananya listens |
| `waves` | image (17) | Ananya raises her hand | Ananya's lines and the "ask" stops |
| `together` | image (18) | The two walk together; "Meera" tag is in the picture | S13 |
| `room-12` | image (13) | They arrive at Room 12, queue at the desk | End of S13, end screens |

To replace one, save the new picture under the same name and run `node tools/refresh-assets.mjs`.

Things to know about these pictures:

- They are flat, so characters do not move or lip-sync. The only motion is the change of picture and a slow camera lean.
- There is no separate picture for Meera speaking fast, Meera pointing, or Ananya confused, so those scenes reuse `meets` and `waves`.
- A door numbered **12** is visible right beside Ananya in `out-1`, `out-2`, `meets`, `waves` and `together`, while the story has her asking the way to Room 12. That needs an art decision.

### In the Drive folder, not used yet

These look like art for later stages; no stage uses them until its brief arrives.

Stage 3 now uses image (4), the neighbour at her gate; image (5), the clinic receptionist; image (6), the shop supervisor; and four pictures cropped from image (19), the Vocabulary card. See `stage-3/ASSETS.md`.

Stage 4 uses image (7), the bank queue, on its teaching card, and all ten pictures of image (19) in its word library. See `stage-4/ASSETS.md`.

Stage 5 uses image (8), the delivery person; image (9), the shopkeeper; image (10), the auto driver; and the six face portraits, images (21) to (26). See `stage-5/ASSETS.md`.

Stages 6 and 7 use Sana's picture, cropped from image (11); Stage 7 also uses image (13), the Room 12 picture, for its end card. See `stage-6/ASSETS.md` and `stage-7/ASSETS.md`.

| Drive file | Shows |
|---|---|
| image (11) | Chat with Sana ("Yes, but I can only go after 5.") |
| image (12) | "and / but / because" card |
| image (20) | Checklist card (short simple words, key word, place or detail, show or point, check) |

`image.png`, `image (1)` and `image (2)` are the bus, bank and chemist pictures already in Stage 2.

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

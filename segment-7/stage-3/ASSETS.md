# Assets: Stage 3, Speak in the Gap

After adding, renaming or removing any file below, run this inside `segment-7`:

```bash
node tools/refresh-assets.mjs stage-3
```

The stage only requests files that are in that list, so a missing file never causes a broken request.

## Pictures

All cropped from pictures in the project's Drive folder. `webp`, `png` or `jpg`.

| File | Purpose | Source | Status |
|---|---|---|---|
| `assets/portraits/clinic.webp` | Clinic receptionist with headset, 560 x 560, shown in a circle | Drive, image (5) | **Supplied** (cropped) |
| `assets/portraits/shop.webp` | Shop supervisor, teal shirt, clipboard | Drive, image (6) | **Supplied** (cropped) |
| `assets/portraits/neighbour.webp` | Elderly neighbour at her gate | Drive, image (4) | **Supplied** (cropped) |
| `assets/backgrounds/{clinic,shop,neighbour}.webp` | The same three pictures, blurred and small (640 x 360), used as a quiet backdrop | Drive, images (5), (6), (4) | **Made from the supplied pictures** |
| `assets/teach/{just-past,behind,in-front-of,across-from}.webp` | The four place-word pictures on the teaching card | Drive, image (19), the Vocabulary card | **Supplied** (cropped, labels left out) |
| title and completion screens | Ananya and Meera walking together | Stage 1's `assets/scenes/together.webp` (Drive, image (18)) | **Supplied**; read from Stage 1's folder, not copied |

The three portraits were cropped from full scenes, so the framing is mine: head and shoulders, centred. If you want a different crop, or purpose-drawn round portraits, save them under the same names. The clipboard in the supervisor's picture is mostly below the crop; only its clip shows.

Not supplied, and not faked: layered portraits (eyes, head) for a blink or small head movement. The portraits are still pictures.

## Sound

All in `assets/audio/`. **Every clip is a PROTOTYPE made with ElevenLabs text-to-speech** by `tools/make-audio.mjs`. They are synthetic stand-ins, not production voiceover. Replace a clip by saving a recording under the same name (`mp3`, `m4a`, `ogg` or `wav`), then run `node stage-3/tools/make-audio.mjs --levels` so the waveform matches the new sound.

Each utterance is its own recording. Openings are at a natural pace, clarifications deliberately slower. All clips are levelled to the same loudness.

| File | Words | Voice |
|---|---|---|
| `intro` | A real conversation has turns. If you miss something, ask for it again. Listen, then say it back to check you understood. | Narrator (Samayra) |
| `A_open` | Hello, this is City Clinic. Your appointment is on Thursday at ten-thirty with Doctor Rao, room fourteen. | Receptionist (Anya) |
| `A_reply` | Ten-thirty. Half past ten. | Receptionist |
| `A_close` | That's right. Please come ten minutes early. | Receptionist |
| `A_model1` | Sorry, what time, please? | Model learner (Saavi) |
| `A_model2` | Thursday at ten-thirty, room fourteen. Thank you. | Model learner |
| `B_open` | Put the boxes behind the counter and the bags in front of the door. | Supervisor (Krishna Prakash) |
| `B_reply` | The boxes, behind the counter. The bags, in front of the door. | Supervisor |
| `B_close` | Yes. Thank you. | Supervisor |
| `B_model1` | Could you speak slowly, please? | Model learner |
| `B_model2` | The boxes behind the counter, the bags in front of the door. | Model learner |
| `C_open` | The medical shop is just past the temple, across from the bank. | Neighbour (Aakancha) |
| `C_reply` | The temple. Just past the temple. | Neighbour |
| `C_close` | That's it. | Neighbour |
| `C_model1` | Sorry, past the what? | Model learner |
| `C_model2` | Just past the temple, across from the bank. Thank you. | Model learner |

16 clips, about 0.8 MB. The neighbour's voice is a middle-aged voice; the account has no elderly Indian woman's voice. Not supplied and not made: transition sounds.

The stage itself never contacts a speech service: the clips are files in this folder. If a sound file is missing or will not play, its words are shown on screen for a time based on their length, with the note "(no sound file: text shown instead)". That is not equivalent to the listening task.

Licensing: the clips were generated on the project's ElevenLabs account; check that account's plan terms before publishing them.

## Icons

Microphone, speaker, captions, play, pause, tick, retry, ear, phone and arrow are drawn inline in `src/ui.js`. The waveform, countdown ring and progress dots are HTML, SVG and CSS.

## Fonts

Outfit and Switzer are loaded from `segment-7/assets/fonts/` (licences alongside them).

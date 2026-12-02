# Assets: Stage 6, Join Your Ideas

After adding, renaming or removing any file below, run this inside `segment-7`:

```bash
node tools/refresh-assets.mjs stage-6
```

The stage only requests files that are in that list. Without Sana's picture her initial is shown; without a sound file its button is switched off and the words are still on screen.

## Pictures

| File | Used for | Source | Status |
|---|---|---|---|
| `assets/images/sana.webp` | Sana's picture in the message header | Cropped from Drive, image (11), the chat with Sana | **Supplied** (a 172-pixel crop, saved at 256 x 256) |

Sana was not redrawn. The crop is small because her picture is small in the source; a larger original, saved under the same name, would be sharper.

The Drive folder also has an "and / but / because" card (image (12)) with a plus, a two-way arrow and "Why?". It is not used as a picture: its colours are pastel, and the brief gives exact colours (green `#25834D`, orange `#B75B16`, blue `#2464A8`) that are built here with the same three ideas as drawn icons.

## Sound

All in `assets/audio/`. **Every clip is a PROTOTYPE made with ElevenLabs text-to-speech** by `tools/make-audio.mjs`. They are synthetic stand-ins, not production voiceover. Replace a clip by saving a recording under the same name (`mp3`, `m4a`, `ogg` or `wav`).

| File | Words | Voice |
|---|---|---|
| `teach-intro` | and, but, because. Three small words that join your ideas. | Narrator (Samayra) |
| `teach-and` | I asked, and she helped me. | Narrator |
| `teach-but` | I asked, but she spoke too fast. | Narrator |
| `teach-because` | I asked again because I didn't understand. | Narrator |
| `sana-voice` | Hi! I reached the bus stand at eight, but the bus was late. I waited and waited. I took an auto because I didn't want to be late. I reached on time, and I was so happy! | Sana (Anya) |
| `model-01` | The shop is open, but the owner is not there. | Model learner (Saavi) |
| `model-02` | I missed the bus because I woke up late. | Model learner |
| `model-03` | I have a pen and a notebook. | Model learner |
| `model-04` | I called her, but she didn't answer. | Model learner |

9 clips, about 0.5 MB. The three example clips are an extra: the brief makes replay audio on the teaching cards optional. The two sentences on each speaking card are not voiced.

The stage itself never contacts a speech service. Licensing: the clips were generated on the project's ElevenLabs account; check that account's plan terms before publishing them.

## Icons

Plus, two-way arrow, question mark, microphone, play, pause, stop, replay, speaker, tick and information are drawn inline in `src/ui.js`.

## Fonts

Outfit and Switzer are loaded from `segment-7/assets/fonts/` (licences alongside them).

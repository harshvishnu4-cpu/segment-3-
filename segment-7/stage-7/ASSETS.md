# Assets: Stage 7, Write It Joined

After adding, renaming or removing any file below, run this inside `segment-7`:

```bash
node tools/refresh-assets.mjs stage-7
```

The stage only requests files that are in that list. Without Sana's picture her initial is shown; without the end picture a plain "Room 12" sign is shown; without the narration clip the words are still on the card.

## Pictures

| File | Used for | Source | Status |
|---|---|---|---|
| `assets/images/sana.webp` | Sana's picture in the header and beside her messages | Cropped from Drive, image (11), the chat with Sana | **Supplied** (a 172-pixel crop, saved at 256 x 256) |
| `assets/images/room-12-end.webp` | The end card: Ananya and Meera at the Room 12 door, a queue and a desk with forms inside | Drive, image (13) | **Supplied** (1672 x 941). The same picture as Stage 1's `assets/scenes/room-12.webp`. |

Neither character was redrawn. Sana's crop is small because her picture is small in the source.

The Drive chat picture (image (11)) also shows a finished chat screen ("Yes, but I can only go after 5."). It was used as a reference for the look: teal header, grey and green bubbles. It is not used as a picture, because the chat here is live.

## Sound

| File | Words | Voice | Status |
|---|---|---|---|
| `assets/audio/room-12-narration` | Ananya and Meera found Room 12. Next, they have to fill in a form. | Narrator (Samayra) | **PROTOTYPE** made with ElevenLabs text-to-speech by `tools/make-audio.mjs`; not production voiceover |

One clip. Sana's messages are text only; the brief asks for no other audio.

The stage itself never contacts a speech service. Licensing: the clip was generated on the project's ElevenLabs account; check that account's plan terms before publishing it.

## Icons

Send, tick, ring, information, speaker and stop are drawn inline in `src/ui.js`.

## Fonts

Outfit and Switzer are loaded from `segment-7/assets/fonts/` (licences alongside them).

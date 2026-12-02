# Assets: Stage 2, Ask Before You Guess

After adding, renaming or removing any file below, run this inside `segment-7`:

```bash
node tools/refresh-assets.mjs stage-2
```

The stage only requests files that are in that list, so a missing file falls back to a prototype and never causes a broken request.

## Pictures

All in `stage-2/assets/backgrounds/`, 16:9, with no captions, buttons, dots or answer cards baked in. `webp`, `png` or `jpg`.

| File | Purpose | Status |
|---|---|---|
| `bus.webp` | City bus: conductor with ticket machine | **Supplied** (1672 x 941) |
| `bank.webp` | Bank: clerk with slip, counter marked 4 | **Supplied** (1672 x 941) |
| `chemist.webp` | Chemist: pharmacist across a glass counter, generic medicine strip | **Supplied** (1672 x 941) |
| `railway.webp` | Railway enquiry window, "Train times" board behind, clerk behind glass | **Supplied** (1672 x 941), from the Drive folder. The board no longer names a platform. It lists 10:15, 11:40 and 12:25; the spoken time is four-forty. |
| `corridor.webp` | Opening and closing recap: Ananya and Meera walking together | **Supplied** (1672 x 941), Drive file image (18), the same picture as Stage 1's `together`. |

To replace a prototype, drop the picture in with the name above and refresh the list. No code change is needed.

**The supplied pictures are single flat images, so the characters do not move or lip-sync.** The only motion on them is a slow push-in on arrival and a slight sway on the bus. The gestures in the brief (lifting the strip, tilting the ticket machine, pointing to the bridge) need layered character art: body, head, arm and mouth as separate transparent images per person. Layered sprites are not supported by the renderer yet; send them and I will add it.

The prototype drawings (`src/scene-renderer.js`) do have simple motion: breathing, blinking, a prop that lifts while speaking, and a mouth that moves only while that person's own audio plays. They follow the written brief only and are not approved art. No medicine names or real brands appear.

## Sound

All in `stage-2/assets/audio/`. **Every clip is a PROTOTYPE made with ElevenLabs text-to-speech** by `stage-2/tools/make-audio.mjs`. They are synthetic stand-ins, not production voiceover. Replace a clip by saving a recording under the same name (`mp3`, `m4a`, `ogg` or `wav`).

Fast and slow versions are separate recordings, not one clip stretched: the fast take is generated at 1.2x and tightened a further 12%, the slow take at 0.8x with a pause at each full stop. All clips are levelled to the same loudness.

| File | Words | Voice |
|---|---|---|
| `intro/narrator` | Meera spoke too fast, and Ananya asked her to slow down. People at counters often speak fast too. Don't guess. Ask, and they will say it again. | Narrator (Samayra) |
| `teaching/again` | Sorry, could you say that again, please? | Learner example (Saavi) |
| `teaching/slowly` | Could you speak slowly, please? | Learner example |
| `teaching/detail` | Sorry, how many days? | Learner example |
| `feedback/asked` | Good. You asked, and now you will hear it slowly. | Narrator |
| `feedback/skipped` | Guessing is risky. Try asking. | Narrator |
| `feedback/complete` | Great! You practised asking instead of guessing. | Narrator |
| `chemist/fast`, `chemist/slow` | The two chemist lines from the brief | Krishna Prakash |
| `bus/fast`, `bus/slow` | The two conductor lines | Kumar |
| `bank/fast`, `bank/slow` | The two bank lines | Anika |
| `railway/fast`, `railway/slow` | The two enquiry lines | Dev Shah |
| `<place>/correct` | "Yes, five days." and so on | Narrator |
| `<place>/explain` | The final explanation for that place | Narrator |
| `chemist/wrong`, `bank/wrong` | The one wrong-answer line each of these has | Narrator |
| `bus/wrong-12`, `bus/wrong-31`, `railway/wrong-4`, `railway/wrong-13` | The specific wrong-answer lines | Narrator |

29 clips, about 1.2 MB. Not supplied and not made: ambience.

Licensing: the clips were generated on the project's ElevenLabs account; check that account's plan terms before publishing them. If a sound file is missing or will not play, the words are shown on screen for a time based on their length, with the note "(no sound file: text shown instead)". That is not equivalent to the listening task.

## Icons

Again (circular arrow), Slowly (tortoise), One detail (magnifier), microphone and speaker are drawn inline in `src/ui.js` rather than kept as separate SVG files.

## Fonts

Outfit and Switzer are loaded from `segment-7/assets/fonts/` (licences alongside them).

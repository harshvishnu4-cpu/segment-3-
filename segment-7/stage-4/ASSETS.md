# Assets: Stage 4, Words Around the Word

After adding, renaming or removing any file below, run this inside `segment-7`:

```bash
node tools/refresh-assets.mjs stage-4
```

The stage only requests files that are in that list. A missing picture is shown as a plain dashed box labelled "Picture to come"; a missing sound turns its speaker button off. Neither stops the stage.

## Pictures

All in `assets/images/`, cropped from pictures in the project's Drive folder. `webp`, `png`, `jpg` or `svg`.

| File | Used for | Source | Status |
|---|---|---|---|
| `teach-queue.webp` | Teaching card: people standing in a line | Drive, image (7), the bank queue | **Supplied** (scaled to 640 x 360) |
| `excuse-me.webp` | Library: raised hand | Drive, image (19), the Vocabulary card | **Supplied** (cropped) |
| `repeat.webp` | Library: circular arrow | same | **Supplied** (cropped) |
| `slowly.webp` | Library: tortoise | same | **Supplied** (cropped) |
| `corridor.webp` | Library: long passage with doors | same | **Supplied** (cropped) |
| `queue.webp` | Library: bank queue | same | **Supplied** (cropped) |
| `landmark.webp` | Library: temple with map pin | same | **Supplied** (cropped) |
| `just-past.webp` | Library: arrow going just past a temple | same | **Supplied** (cropped) |
| `behind.webp` | Library: "behind" | same | **Supplied, but not what the brief describes** |
| `in-front-of.webp` | Library: "in front of" | same | **Supplied, but not what the brief describes** |
| `across-from.webp` | Library: two shops facing each other across a road | same | **Supplied** (cropped) |

The ten library pictures are each 440 x 394, cut from one card, with the card's printed labels left out.

**Two pictures do not match the brief.** It asks for boxes behind a shop counter and bags in front of a door, to go with "Put the boxes behind the counter." and "Put the bags in front of the door." The Vocabulary card in Drive shows a ball behind a box and a ball in front of a box. I used what was supplied. They show the two positions clearly, but not the scenes in the sentences. To change them, save new pictures as `behind` and `in-front-of`.

The corridor picture on the card shows a door numbered 12, as in Stage 1's art.

No picture is shown on the five question screens. The brief makes setting art optional there and says it must not give the meaning away.

## Sound

All in `assets/audio/`. **Every clip is a PROTOTYPE made with ElevenLabs text-to-speech** by `tools/make-audio.mjs`, in one narrator voice (Samayra, the narrator of Segment 3 and Stages 2 and 3). They are synthetic stand-ins, not production voiceover. Replace a clip by saving a recording under the same name (`mp3`, `m4a`, `ogg` or `wav`).

| File | Words |
|---|---|
| `intro` | Don't know a word? Look at the words around it. They give you clues. |
| `questions/corridor` | Walk down the corridor. Room 12 is the third door on the left. |
| `questions/queue` | There is a long queue at the bank. Please wait for your turn. |
| `questions/landmark` | The temple is a good landmark. Everyone in the area knows it. |
| `questions/mild` | The doctor said the pain is mild, so you do not need to worry. |
| `questions/urgent` | This letter is urgent. Please give it to the manager today. |
| `vocab/excuse-me` | Excuse me. Excuse me, where is Room 12? |
| `vocab/repeat` | Repeat. Could you repeat that, please? |
| `vocab/slowly` | Slowly. Please speak slowly. |
| `vocab/corridor` | Corridor. Walk down the corridor. |
| `vocab/queue` | Queue. Please wait in the queue. |
| `vocab/landmark` | Landmark. The temple is a good landmark. |
| `vocab/just-past` | Just past. The shop is just past the temple. |
| `vocab/behind` | Behind. Put the boxes behind the counter. |
| `vocab/in-front-of` | In front of. Put the bags in front of the door. |
| `vocab/across-from` | Across from. The medical shop is across from the bank. |

16 clips, about 0.8 MB. Each sentence clip reads the sentence and nothing else. Each library clip reads the word, pauses, then reads its sentence. Feedback is not narrated; the brief does not ask for it.

The stage itself never contacts a speech service, and there is no browser speech-synthesis fallback: if a clip is missing or the browser refuses to play it, the words are already on screen.

Licensing: the clips were generated on the project's ElevenLabs account; check that account's plan terms before publishing them.

## Icons

Speaker, stop, tick, retry, magnifier, information and book are drawn inline in `src/ui.js`. The arrow on the teaching card, the progress dots and the highlight marks are SVG and CSS.

## Fonts

Outfit and Switzer are loaded from `segment-7/assets/fonts/` (licences alongside them).

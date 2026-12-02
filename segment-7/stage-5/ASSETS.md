# Assets: Stage 5, Say It Another Way

After adding, renaming or removing any file below, run this inside `segment-7`:

```bash
node tools/refresh-assets.mjs stage-5
```

The stage only requests files that are in that list. A missing picture shows as a plain grey box labelled "Picture to come"; a missing sound leaves its line on screen as text for a reading time. Neither stops the stage.

## Pictures

All from the project's Drive folder. `webp`, `png` or `jpg`.

| File | Used for | Source | Status |
|---|---|---|---|
| `assets/scenes/delivery.webp` | Part A situation, and blurred behind the chat | Drive, image (8): delivery person at the market, on the phone | **Supplied** (1672 x 941) |
| `assets/scenes/shop.webp` | Part B situation, and blurred behind the chat | Drive, image (9): shopkeeper with short curly hair holding a laptop charger and cable | **Supplied** |
| `assets/scenes/auto.webp` | Part C, throughout | Drive, image (10): auto-rickshaw, driver leaning out | **Supplied** |
| `assets/portraits/delivery-annoyed.webp` | Reply a | Drive, image (21) | **Supplied** (cropped to 480 x 480) |
| `assets/portraits/delivery-confused.webp` | Reply c | Drive, image (22) | **Supplied** (cropped) |
| `assets/portraits/delivery-happy.webp` | Reply b | Drive, image (26) | **Supplied** (cropped) |
| `assets/portraits/shop-happy.webp` | Reply b | Drive, image (23) | **Supplied** (cropped) |
| `assets/portraits/shop-confused.webp` | Reply c | Drive, image (24) | **Supplied** (cropped) |
| `assets/portraits/shop-annoyed.webp` | Reply a | Drive, image (25) | **Supplied** (cropped) |
| `assets/portraits/delivery-neutral.webp` | Start of the Part A chat | Cropped from image (8) | **Made from the supplied scene** |
| `assets/portraits/shop-neutral.webp` | Start of the Part B chat | Cropped from image (9) | **Made from the supplied scene** |

Which Drive face is which expression was my reading of the six portraits: the frown is "annoyed", raised brows with an open mouth is "confused", the smile is "happy". Say if any should be swapped; it is one line each in `src/content.js`.

No characters were redrawn. The shopkeeper's short curly hair is as supplied in every picture.

The two neutral faces are crops of the wide scenes, so they are framed differently from the six expression portraits and have the scene behind them instead of the plain green. Purpose-made neutral portraits, saved as `delivery-neutral` and `shop-neutral`, would fix that.

Not supplied, and not faked:

- **A phone prop and a Type-C charger.** The good reply in Part B shows a small drawn phone icon with the words "You show your phone".
- **The five checklist icons as separate files.** The Drive folder has a finished "Checklist" card (image (20)) with the icons printed into coloured rows; they could not be lifted cleanly, so the five icons (speech bubble, key, map pin, pointing hand, question mark) are drawn inline in `src/ui.js` in the same dark teal.
- **Layered faces** for a blink or gesture.

The model's place details ("the big hospital", "near the bus stand") are exercise content from the brief, not real directions.

## Sound

All in `assets/audio/`. **Every clip is a PROTOTYPE made with ElevenLabs text-to-speech** by `tools/make-audio.mjs`. The brief asks for human recordings; these are stand-ins. Replace a clip by saving a recording under the same name (`mp3`, `m4a`, `ogg` or `wav`).

| File | Words | Voice |
|---|---|---|
| `narrator_intro` | Sometimes people don't understand you. Say it another way. | Narrator (Samayra) |
| `delivery_open` | Madam, I'm near the market. Where is your house? | Delivery person (Dev Shah) |
| `delivery_a` | I am at the market only! Which market? | Delivery person |
| `delivery_b` | OK, I can see the temple. Blue gate. I'm coming. | Delivery person |
| `delivery_c` | Sorry, I don't know this area. | Delivery person |
| `shop_open` | This one? | Shopkeeper (Anika) |
| `shop_a` | Charger only, no? This is a charger. | Shopkeeper |
| `shop_b` | Ah, Type-C. Here. | Shopkeeper |
| `shop_c` | Which phone? | Shopkeeper |
| `auto_open` | Kahan? Where? | Auto driver (Kumar) |
| `auto_model` | Gandhi Hospital. The big hospital. Near the bus stand. Is that clear? | Model learner (Saavi) |

11 clips, about 0.3 MB. The learner's reply cards are not voiced (the brief does not ask for it), and feedback is not narrated.

The stage itself never contacts a speech service, and there is no browser speech-synthesis fallback.

Licensing: the clips were generated on the project's ElevenLabs account; check that account's plan terms before publishing them.

## Icons

All inline SVG in `src/ui.js`: the five checklist icons, microphone, stop, play, speaker, tick, retry, information and phone.

## Fonts

Outfit and Switzer are loaded from `segment-7/assets/fonts/` (licences alongside them).

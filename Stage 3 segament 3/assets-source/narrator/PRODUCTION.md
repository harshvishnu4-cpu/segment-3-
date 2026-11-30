# Illustrated narrator asset production

Source: `/Users/harshvishnu/Downloads/image (4).png`.
Method: built-in image_gen editing, followed by deterministic sprite cropping,
registration and feathered eye-patch packaging in `scripts/pack-narrator-illustration.mjs`.
The original reference is unchanged. Runtime layers are in `public/assets/narrator/`.
The earlier geometric demo is archived here in `geometric-demo/`.

## Prompt set

1. Edit the exact supplied woman: preserve face, hair, green blazer, white blouse,
   hands, watch, earrings and illustration detail. Remove the lavender background
   to transparency. Remove only the mouth and replace its small region with
   matching facial skin. Keep open eyes unchanged. Tight square canvas; no text.
2. Create one transparent 3×3 mouth atlas matching her coral lips, teeth, tongue,
   dark outline and slight upward viewer-right angle. Equal cells in A, B, C / D,
   E, F / G, H, X order. A=pressed closed, B=teeth slightly parted, C=EH/AE,
   D=AA, E=rounded O, F=puckered OO, G=upper teeth on lower lip, H=tongue up,
   X=closed relaxed smile. No face, skin, labels or borders.
3. Edit the generated base: close both eyes in a natural blink. Keep exact canvas,
   facial registration, eyebrow positions, nose, skin shading, hair, clothes,
   body, hands and transparency; leave the mouth blank.
4. Edit the same base: lower both upper eyelids halfway across the irises for the
   mid-blink frame. Preserve all other pixels' placement and the blank mouth.

Generated outputs were inspected individually and as `expression-review.png`.
Mouth regions are cropped and registered against a stable upper-mouth anchor;
eyelid crops leave all non-eye facial pixels on the original base.

## Sound alignment

[Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync), v1.14.0,
built natively for Apple Silicon in temporary storage. Input was each decoded
MP3 plus its exact dialogue; recognizer pocketSphinx, extended shapes GHX.
Only the resulting JSON is needed at runtime. See `scripts/make-narrator-cues.mjs`.

The voice is still the bundled synthetic Samantha voice. A human recording can
replace each MP3; regenerate its cue JSON from that same recording.

## Mouth registration

Mouth layers are placed by three constants in `scripts/pack-narrator-illustration.mjs`:
`MOUTH_CX` (716, the nose-to-chin line), `MOUTH_TOP` (411, upper-lip anchor) and
`MOUTH_TILT` (-7 degrees, added to the ~3.5 degrees already in the atlas so the mouth
follows the ~10 degree head tilt). They were measured against the reference portrait.
Re-run `node scripts/pack-narrator-illustration.mjs` after changing them.

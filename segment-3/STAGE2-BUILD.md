# BUILD.md — The Senior's Directions

> **Changed on 17 December 2026: Segment 5's later look.** Segment 5's live site had changed since 16 December; its new parts are applied, with no change to the words: the "say it" screens (Stage 1's practice, Stage 2's practice) are Segment 5's speaking question (one wide picture with the answer bar on its bottom edge: the phrase, the recording time and a big round mic that shows a moving sound wave while it records; under it the row with what to do, Optional, Hear my try and Done); the caption under a picture card is small and grey; Listen stays white while a line plays; the learning path's chosen stage has its title and description across the panel with the numbers and Start beside the picture, and Start as wide as the numbers; the dev menu's tab is Segment 5's round list button at the bottom left, with the sound button above it. See `shared/lesson/README.md`, section 8.

> **Changed on 17 December 2026: scene videos.** The talking scenes are now videos from the Drive folder https://drive.google.com/drive/folders/1OtL7x-maXCc9Px14boK2PrsPwwHRT05g (each clip is one character saying one line, in its own voice). Stage 1, bus and market: after the narrator sets the scene, the learner in the scene asks ("Which is the next station?", "Excuse me, where is the chemist shop?", shown in the learner's speech bubble); then the reply comes fast in the noise (the same video sped up, with the bus's engine or the market's crowd mixed in); after the learner asks again it comes clearly. Stage 2: the Senior's fast and clear directions, and Ananya's "Sorry, could you say that again?" (her video shows the two of them, so the split screen no longer comes). The videos are lined up with the scene pictures, show while the line plays and fade back to the picture. The phone scene is unchanged: in its two videos the speakers are the other way round from the story. See ASSETS.md, "Scene videos".

> **Changed on 16 December 2026: Segment 5's look.** Segment 3 now looks like Segment 5 (segment-5-reading.vercel.app), as asked: the lesson kit's `look: 'seg5'` (`shared/lesson/README.md`, section 8). The question bar is back under the header; the question and practice screens are a picture card on the left and an answer card on the right; feedback is a sheet across the bottom with Swiftee; the sound button and the previous / next part buttons are in the bottom corners; the opening has the narrator big on the left beside the scene, her words one sentence at a time; what the narrator says over a scene is in a caption with each word marked as she says it; the learning path has no card on the right, a divider, and Swiftee on the chosen stage. Where Segment 5 and the review of the same day differed, the user chose Segment 5: this replaces the review's "options at the bottom" and "only the narrator on screen". The review's other fixes stay.

> **Changed on 16 December 2026: review fixes.**
> - Learning path wording: Stage 1 "A simple phrase to use when you miss what someone says.", Stage 2 "Ananya asks for directions to registration.", Stage 3 "Listen to the directions and guide Ananya to Room 12."
> - Openings (all three stages): only the narrator is on screen, on her own background. Her words appear as she says them (word times in `src/data/word-times.js`, made by `scripts/make-word-times.mjs`). When she has finished, the picture turns into the stage's scene and zooms in.
> - Stage 1's opening is four clips (`intro-1` to `intro-4`) with pauses: the first part has a short pause after each sentence; "Asking takes just one line:" comes on its own; the phrase comes in a dialogue box; then "Let us practise until it comes easily." The narrator's situation introductions and feedback also show her alone on her background.
> - Question and practice screens (Stages 1 and 2): the characters keep the whole scene and the question card is docked at its bottom (this replaced grid G1). On upright phones the card is under the picture; on phones held sideways it is beside it.
> - Stage 1: Pause/Resume carries on from where the voice stopped. Back goes to the previous screen in Stages 1 and 2; only the opening's Back leaves for the learning path.
> - Stage 1 voices: the bus and market learners now say "Sorry, could you say that again?" themselves (`bus-ask-again`, `market-ask-again`), before the learner's turn and before the clear reply. The market woman now has a woman's voice (ElevenLabs "Surabhi"; it was a man's).
> - Stage 2: Part A says "Registration starts at 10 o'clock" once. The Senior's words are in a speech bubble. Ananya looks puzzled from the end of Part A. Her question is shown on a split screen (the Senior and Ananya side by side). The closing line is shown once. The end is a "Well done!" screen with "Next: Find Room 12" (behind the launch cover), the learning path, or the story again.
> - Stage 3: after the Senior's directions, the narrator explains how to walk Ananya (`controls.mp3`).

> **Changed on 14 December 2026: the formats layout.** Segment 3 now uses the lesson kit's formats layout (`shared/lesson/README.md`, section 7), built to the "Segment 6 · Layout Formats" spec: 1280 × 720 screens, the stage icon in the header, 38 px round buttons, a larger half-ring timer, no instruction strip (the words are the first line of the question card, or of Stage 3's navy board line), feedback as a toast at the top of the screen, navy pill buttons on a dark lip, and grid G1 (question card left, scene card right) on the question and practice screens of Stages 1 and 2. Stage 3 uses grid G3: board line, task line and the game across the whole width with the walking buttons floating in its bottom-right corner. The opening scene puts the picture across the top with the narrator standing on it. Where this file says instruction panel, feedback bar, the scene card on the left or the moves card on the right, read the formats layout instead.

## 1. Claude implementation brief
Build a polished, responsive, interactive HTML listening lesson from this specification. Deliver a working experience, not a storyboard viewer or a website with navigation tabs. Use HTML, CSS and JavaScript (vanilla preferred). Make the scene feel like an animated story with embedded learner interaction. Implement the complete flow, audio, replay, feedback and branching. Do not stop at a design proposal.

**Learning objective:** Understand spoken directions and recognize that asking politely for repetition is safer than guessing when instructions are unclear.

**Audience:** English-language learners; use simple, respectful language and young-adult characters, not a childish game treatment.

**Context:** Listening P2, segment 3 (new segment 2 in the supplied mapping). Same morning, inside the institute main lobby just past the gate, at 10:00. Ananya needs to find registration in Room 12. This story sequence occupies approximately 3 minutes of the larger 10 ± 2 minute segment, excluding optional replay and retries. Do not force the full segment duration onto this story.

## 2. Reference assets and visual continuity
Place the supplied files beside the HTML in an `assets/` directory (rename them as below or update the paths):

| Local path | Purpose |
|---|---|
| `assets/lobby-reference.png` | Original illustration supplied by the user; primary visual authority |
| `assets/storyboard-reference.png` | Generated storyboard; composition and sequence reference only |

Original attachment names: `image(20261130-090758).png` and `a_clean_colorful_storyboard_comic_style_infograph.png`. The images are provided separately from this Markdown file. Do not use the storyboard collage as the live UI. Do not display multiple panels simultaneously.

Maintain the exact visual identity from the original image:
- Senior: curly dark brown hair, teal button-down shirt, dark trousers, brown shoes, clipboard, wristwatch.
- Ananya: brown hair tied back, mauve/pink kurta, blue jeans, cream sneakers, tan crossbody bag, lavender folder.
- Lobby: warm cream walls, wooden trim, blue-grey tiled floor, teal window frames, classroom sign, noticeboard, bench, plants, corridor entrances and wall clock showing 10:00.
- Art style: warm, clean 2D illustrated animation with soft shading and expressive faces. Do not substitute emoji, unrelated stock art, or redesigned characters.
- Primary camera: medium two-shot, Senior on left and Ananya on right. Static camera during dialogue; use subtle crop transitions only between distinct scenes. Preserve positions and scale across Parts A and B.
- Narrator: a person facing the learner against a simple background, with natural gestures. The generated storyboard uses the Senior's likeness as narrator; this is a provisional visual choice, not a story requirement. Prefer a separate narrator if a matching asset is available; otherwise use the storyboard's presenter treatment without implying a new character relationship.

### Asset preparation and fallback
The supplied lobby illustration is flattened. It does not contain separate character layers, rigged limbs, mouth shapes or a clean background. For authentic animation, prepare a clean lobby plate, isolated character PNGs/SVGs, alternate arm/hand poses, facial expressions and mouth frames, plus a wrong-corridor plate and narrator poses. Use consistent artwork. If these are not available, implement a working image-based animatic with crops, gentle camera movement, gesture arrows and timed captions. Never pretend a whole-image transform is actual limb animation. Keep gesture arrows clearly supplementary. Do not draw crude replacement characters or cover faces with labels. Do not depend on nonexistent video files.

## 3. Visual and interaction system
> **As built (shared lesson layout, `shared/lesson/README.md`).** The story sits inside the lesson frame used by every stage: a header with back, five progress dots (Senior speaks, choose, practise, Senior again, closing), the title, Hint, Pause, Listen and a 6:00 stage timer; an instruction panel (only on the choice and practice screens); and a feedback bar ("That's it!" / "Not quite" / "Here it is"). The 16:9 story frame fills the body; on the choice and practice screens the body splits into two white cards, the scene on the left and the choices or the mic on the right. Navy buttons with soft shadows, blue for focus, amber for "not quite", green for right. The notes marked "As built" below say where the build differs from this brief.

- Full-screen 16:9 stage, designed at 1920 × 1080; scale proportionally to viewport using a contained stage. On small screens preserve readable captions and touch targets rather than cropping key gestures. Keep UI minimal and immersive.
- Palette: teal `#087C8B`, deep teal `#075B69`, warm cream `#FFF3E5`, pink `#D94C86`, dark navy `#20334A`, white. These are implementation suggestions sampled conceptually from the reference, not a mandated brand palette.
- Rounded buttons, simple icons, clear visual hierarchy, readable sans-serif typography. Decision buttons have equal prominence; do not reveal the correct choice by styling alone.
- Subtitles: bottom safe area, high contrast dark translucent background, maximum two lines where possible; synchronize to speech. Never show full Part A directions as subtitles.
- Playback controls: play/pause, replay, mute/unmute and optional captions control. Keep essential interaction instructions visible regardless of captions setting. Disable story controls where they would break a decision state. No persistent website navbar, score, lives, leaderboard, timer countdown or unrelated gamification.
  - *As built:* Pause is the header's Pause (a pop-up with Resume, Start again and Back to the learning path; it also stops the timer, the voice, any recording and every wait). Replay is the header's Listen: it plays the current line again (on the choice, the fast directions; on Part B, from Ananya's question). Captions can be switched off with the button in the picture. There is no mute button: the device volume does that, and a second loudspeaker beside Listen would be confusing. Like every stage in the segment, the header has a stage timer: 6:00 (1.5 × the 4 minutes on the learning path), from the start of Part A to the closing; at 0 the story starts again. There is still no score, lives or leaderboard.
- During narration/animation hide choice buttons. At a decision, freeze the scene and show the question and two controls. Use keyboard-accessible native buttons and clear focus indicators.

## 4. Screen-by-screen specification

### S01 — Narrator intro (~30 seconds including scene setup)
**Visual:** Presenter faces learner, simple background, natural open-hand gesture. Display a small 10:00 lobby/clock cue if useful.

**Audio (exact):** “It’s obvious that guessing might not be a wrong approach, but it is always better to reconfirm to be sure. Ananya asks a senior where she needs to go for registration and what time it starts.” *(First sentence added on 21 December 2026.)*

**On-screen:** “10:00 — Ananya needs to find registration.”

*As built (10 December 2026):* S01 is the shared opening scene: the narrator stands on the left, the corridor picture is on the right in a white frame, and her spoken line is under it with the word being said marked. The “10:00 —” line is no longer shown here; the 10:00 chip is on the picture in Part A. When she finishes, the picture zooms into Part A (there is no “Part A” launch cover any more).

**Behavior:** Auto-play once after audio is enabled. Auto-advance to S02 when narration and its short visual beat end. Do not require a Continue button here. Do not add extra teaching dialogue to fill the estimated duration.

### S02 — Story Part A: fast directions (~1 minute including choice)
**Visual:** Medium two-shot in the original lobby. Clock at 10:00. Senior speaks quickly; Ananya listens, then looks uncertain. Add brief, quiet hallway ambience and a school bell, without making speech entirely inaudible. Use short, held gesture poses:
1. Senior says registration starts at ten; clock cue if needed.
2. Extend one arm straight ahead for “Go straight”.
3. Hold up two fingers and point left for “second left”.
4. Indicate one and point right for “first right”.

**Audio (exact supplied lines, in order):**
- Senior: “Registration starts at 10 o'clock.”
- Senior: “Registration starts at 10 o'clock. It's in Room 12. Go straight, then take the second left and first right.”

The first sentence is repeated in the source; preserve it rather than silently rewriting it.

**Captions:** Fragmentary only, timed to the noisy delivery: “Registration…” → “Room…” → “straight…” → “left…” (do not reveal the room number or the full route). No route map or complete written directions in Part A.

**Behavior:** Auto-play once, then freeze on Ananya looking unsure and enter S03. Do not auto-select an answer.

### S03 — Decision: guess or ask again?
**Visual:** Same frozen lobby two-shot. Place a compact bottom overlay without covering faces, gestures or clock.
*As built:* the scene is in a left card and the two choices in a right card, with the prompt in the instruction panel above them, so nothing covers the picture.

**Prompt:** “Do you guess, or ask again?”

**Buttons:** `Guess` (shrug/question icon) and `Ask again` (speech/question icon). Both remain equally readable and selectable. Do not use a countdown.

**Behavior:**
- Guess → S04A.
- Ask again → S04B.
- Ungraded. No penalties, points or negative sound.

### S04A — Guess branch: wrong corridor (~5–10 seconds)
**Visual:** Short cutaway of Ananya walking down a wrong corridor, pausing and looking uncertain. The storyboard suggests a library sign; use it only as a visual example of an incorrect destination, not as a new story fact. Do not show the correct route.

**Feedback:** “That didn't work. Try asking.” The expanded source feedback may be shown as “Guessing is risky. Let's try ask again instead.” Use the short line as the primary feedback; do not show both at once.

**Behavior:** Return to S03 after the brief beat. Keep both choices available. A `Try again` button may allow an earlier return, but the branch must never strand the learner. No limit on retries. Do not replay Part A automatically.
*As built:* no Try again button. The feedback bar says "Not quite — That didn't work. Try asking." and the Hint button appears ("Ask again" lights up and the bar shows "Guessing is risky. Let's try ask again instead."). The story returns to S03 by itself once the line has ended and the words have had time to be read. A second guess says "Here it is" and gives "Ask again" a dashed green edge.

### S04B — Ask again branch (~2 seconds)
**Visual:** Same lobby scene with calm positive feedback overlay.

**Feedback:** “Just like you practised. Asking works.”

**Behavior:** Auto-advance to S05 after the feedback is readable. No score or graded state.
*As built:* "That's it!" in the feedback bar. The story then goes to a practice screen (not in this brief): Ananya says the phrase, then the learner says it with the optional mic. Done goes on at once; a finished recording goes on by itself after a few seconds. Then S06 (Ananya's question is not said a second time).

### S05 — Story Part B: Ananya asks for repetition
**Visual:** Same two-shot and lobby, same moment. Ananya tilts her head, cups a hand near her ear, looks at the Senior and politely asks. Senior pauses and listens. A subtle crop is acceptable in fallback mode; avoid an abrupt change of angle or character identity.

**Audio and full subtitle:** Ananya: “Sorry, could you say that again?”

**Behavior:** Continue automatically into S06 as part of the same Part B playback. Do not insert another Guess/Ask again choice; the source repeats this UI wording in Part B but specifies feedback at the earlier decision, so the choice is consolidated at S03.

### S06 — Story Part B: clear directions
**Visual:** Same two-shot. Senior repeats the instructions slowly, with clear gestures. Ananya listens attentively and nods at the end. Show the three gestures in order, holding each for a beat: straight, two fingers and left, one finger and right. Optional simple direction arrows near the hand can reinforce the gesture. Do not obscure the hand or show an unrelated map.

**Audio (exact):** Senior: “Registration is in Room 12. Go straight, then take the second left and first right.”

**Captions:** Full, synchronized phrases:
- “Registration is in Room 12.”
- “Go straight,”
- “then take the second left”
- “and first right.”

**Behavior:** Auto-advance to S07. S05 and S06 together constitute Part B (approximately 1.5 minutes including the closing beat and learner processing time). Replay Part B always restarts S05, not an individual mid-point. Natural speech duration takes priority over artificial silence.

### S07 — Narrator closing
**Visual:** Return to the same narrator treatment used in S01; direct eye contact, simple natural gesture.

**Audio / subtitle (exact):** “Ananya asked again and confirmed the directions in her own words. Now she knows where to go. Can you help her reach the registration room by following the directions?” *(21 December 2026; it was “Ananya asked, and now she knows the way.”)*

**Behavior:** Once the narrator finishes, show an enabled Continue button that opens the Directions Activity. Allow Part B replay. Do not auto-advance beyond the closing line before the learner clicks Continue.
*As built:* Continue and Replay Part B are the only buttons inside the story; the stage timer stops here.

### S08 — Directions Activity handoff
**Visual:** Simple transition showing “Directions Activity” and a restrained route/location icon.

**Optional transition copy from storyboard:** “Now, help Ananya follow the directions to reach Registration (Room 12).”

**Behavior:** If a host activity URL or callback is configured, Continue from S07 invokes it exactly once. Otherwise S08 is a completed handoff screen with a clearly labeled replay option. Do not invent or build an unsupplied graded directions exercise. The next activity's mechanics and assessment are outside this brief.

## 5. State machine

```text
BOOT -> S01 -> S02 -> S03
                       | Guess -> S04A -> S03
                       | Ask again -> S04B -> S05 -> S06 -> S07
                                                    S07 Continue -> S08 / host activity
Part A replay -> S02 -> S03
Part B replay -> S05 -> S06 -> S07
```

*As built* (scene ids in `src/stage2/stage2.js`, also the dev menu's): `intro` (S01) → `partA` (S02) → `decision` (S03) → `guess` (S04A) → `decision`, or `ask` (S04B) → `practise` → `partB` (S06) → `closing` (S07) → `next` (S08). Listen restarts the current part; "Start again" (pause pop-up) and "Time is up" restart at `intro`.

Implement explicit state transitions; avoid overlapping timers and audio. Maintain `sceneId`, `playbackStatus`, `muted`, `captionsEnabled`, `guessAttempts`, `completed` and a per-playback cancellation token or AbortController. `guessAttempts` is internal only; never display it as a grade. On transition/replay, cancel previous timeout callbacks, audio, speech, and CSS/JS animation sequences before starting new ones. Debounce decision clicks. At S03, pause all timed progression. Ensure S04A can return automatically or by button exactly once. Completion is set only after Continue at S07.

## 6. Audio, animation and timing implementation
Use a data-driven cue list with fields such as `speaker`, `text`, `caption`, `pose`, `duration`, `rate` and `sfx`. Drive captions and visuals from the same cue runner. Prefer recorded audio when supplied; otherwise use `window.speechSynthesis` with available English voices, selecting distinct voices where possible. No paid API or secret required. Use fast rate ~1.15–1.25 for Part A and slow rate ~0.8–0.9 for Part B as initial tuning values; actual speech rates depend on browser voices. Keep sound effects quieter than dialogue. No microphone input is required.

Browser autoplay may be blocked. On first load, display a simple `Start listening` control if audio needs a user gesture; then run S01 automatically. *As built:* kept; it is the only start button in the story. If speech synthesis is unavailable or fails, provide a timed visual/caption fallback, clearly indicate audio is unavailable, and allow the learner to continue; Part A still uses fragmentary captions. Speech synthesis is not guaranteed to sound natural or match a particular accent. Provide mute, play/pause and replay. Handle end/error events and use a watchdog to avoid stuck scenes. Pausing must also pause cue advancement. When exact speech resume is unavailable, restart the current cue rather than silently skipping words. Do not let the scene advance while a decision is visible.

Estimated timing is guidance, not fixed audio length. Do not stretch single-sentence narration to 30 seconds with dead air. Include natural brief holds for comprehension. For actual layered assets, animate mouth shapes, blink, subtle breathing, head tilt, hand poses, nods and walking. Use reduced-motion preferences to reduce nonessential movement while still showing the meaning of each gesture.

## 7. Engineering and output
Deliver `index.html`, `styles.css`, `app.js`, and an optional `assets/` folder containing the supplied/derived assets. A single self-contained HTML is also acceptable if assets are embedded or referenced correctly. Use relative paths, no build step, no mandatory network dependencies. Add comments for asset replacement, cue timings and host integration. Suggested optional configuration: `window.lessonConfig = { nextActivityUrl: null, onComplete: null }`. If both exist, prefer callback and do not navigate twice. No backend, authentication, data collection or external analytics required.

Use semantic HTML, keyboard navigation, ARIA live feedback, visible focus and minimum 44px touch targets. Avoid rapid flashing. Make desktop and mobile layouts usable. Handle missing assets with a readable fallback and clear developer console warning, not a blank screen. Do not expose file paths or implementation diagnostics in the main learner UI.

## 8. Acceptance checklist
- [ ] Original characters, wardrobe, lobby, 10:00 clock and style remain recognizable.
- [ ] Only one scene is presented at a time; no storyboard grid in the actual experience.
- [ ] Intro auto-advances and Part A plays the supplied fast dialogue with incomplete captions.
- [ ] Straight, second left and first right are communicated in correct order; actual gestures if layered assets exist, arrows/animatic otherwise.
- [ ] Part A ends at an ungraded Guess/Ask again decision with no automatic selection.
- [ ] Guess returns to decision without penalty, even after repeated retries.
- [ ] Ask again displays positive feedback and plays Ananya's exact question.
- [ ] Part B uses slower speech and full subtitles, retaining Room 12 and all route steps.
- [ ] Part B replay begins at Ananya's question, never halfway through the directions.
- [ ] Narrator closing plays; Continue opens the configured next activity or handoff.
- [ ] Playback and replay do not overlap audio or skip states.
- [ ] Autoplay restrictions, missing audio/assets, keyboard navigation and responsive scaling are handled.
- [ ] No fabricated lesson content, score system, or extra mandatory steps.

## 9. Instructions to Claude when delivering the build
Implement the project now. Inspect any attached images before deciding asset treatment. If only the flattened reference images are supplied, deliver the functional animatic fallback first and explicitly identify which individual visual assets are needed for production-quality character animation. Do not claim that the flattened picture contains independently animatable limbs. Include concise run instructions and a short test report stating which acceptance items were actually verified. Preserve source dialogue and branch behavior. Make reasonable visual decisions without adding new pedagogical content.

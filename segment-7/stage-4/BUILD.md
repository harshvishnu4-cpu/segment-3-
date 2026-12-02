# Stage 4 — Words Around the Word
## BUILD.md | Claude Code implementation specification

**Segment:** 7 | **Stage:** 4 | **Duration:** 8 ± 2 minutes | **Format:** Interactive HTML + audio teaching pop-up | **Assessment:** Ungraded

## 1. Objective and scope

Teach learners to infer unfamiliar vocabulary from surrounding words, choose a meaning, and check whether it fits the sentence. Highlighting is exploratory, not graded. Continue the existing Stage 1–3 visual system and navigation without altering their behavior.

Source clarification: the brief describes four everyday locations but explicitly provides five sentences. Implement all five, including the urgent-letter scenario. The vocabulary library contains exactly the ten specified entries; mild and urgent remain practice words, not additional library entries. This is a proposed implementation specification, not a claim that the game or assets already exist.

## 2. Visual and interaction design

- Full-screen 16:9 game canvas, responsive to smaller screens; no conventional website chrome, unnecessary stage labels, or dashboard panels.
- Retain the warm Indian comic illustration style established in earlier stages: cream backgrounds, teal/navy controls, restrained purple accents, clean dark-brown outlines and warm daylight. Use sparse, purposeful artwork.
- Teaching example: small illustration of people standing in line. Challenges: prioritize the sentence and meaning choices; do not show a picture that reveals the meaning before the answer. Optional neutral setting art must be low contrast and non-informative.
- Top: five progress dots; center: readable sentence with target word in bold; speaker control beside the sentence; below: three meaning cards. Bottom: concise feedback and Continue after resolution.
- Yellow highlighting must remain visually distinct from bold target words, expected clue underlines, and selected answer cards. Use dark text on yellow; communicate correct/incorrect with text and icons as well as color.
- Suggested desktop typography: 36–44 px sentence, 22–26 px choices; scale responsively. Minimum touch targets 44 CSS px. Allow wrapping without clipping or horizontal scrolling.
- Motion: 180–250 ms screen fades, gentle speaker pulse while playing, short clue glow after an incorrect choice, subtle card selection transition. No constant bouncing, confetti, or distracting camera movement. Honor reduced-motion preferences.

## 3. Screen-by-screen storyboard

These are logical states, not separate HTML pages. Reuse the challenge component. Feedback states retain the sentence and choices in place.

| Screen | Visual / interaction | Transition |
|---|---|---|
| 01 | Teaching pop-up: title, example sentence, underline on wait, arrow to small queue illustration. Narrator audio. | Continue to first sentence. |
| 02 | Corridor sentence; optional clue highlighting; speaker and three meanings. | Select meaning. |
| 03 | Corridor feedback; clue glow on first error, resolution on correct or second error. | Retry or Continue. |
| 04 | Bank queue sentence; same interaction layout. | Select meaning. |
| 05 | Queue feedback. | Retry or Continue. |
| 06 | Neighbourhood landmark sentence. | Select meaning. |
| 07 | Landmark feedback. | Retry or Continue. |
| 08 | Clinic mild sentence. | Select meaning. |
| 09 | Mild feedback. | Retry or Continue. |
| 10 | Urgent letter sentence. | Select meaning. |
| 11 | Urgent feedback; fifth dot completes. | Continue to library. |
| 12 | Illustrated vocabulary library, all ten entries accessible. | Listen to entries or Finish. |
| 13 | Completion: concise reminder to look for clues; return to segment menu or next stage using existing navigation. | Save completion flag; keep vocabulary library available. |

Screen 13 and completion copy are proposed navigation additions. No extra assessment is introduced.

## 4. Teaching pop-up

Title: **Use the words around the word**

Narrator (exact): “Don't know a word? Look at the words around it. They give you clues.”

Example: “Please <u>wait</u> in the **queue**.”

Show an arrow from the softly underlined clue to a small illustration of people standing in a line. Suggested supporting copy: “Look for clues. Guess the meaning. Check if it makes sense.” Animate the underline and arrow gently after narration. Provide Continue even if audio is unavailable. No microphone or recording is needed in this stage.

## 5. Challenge content and feedback (authoritative curriculum copy)

Bold the target only. Expected clues below are proposed token spans inferred from the supplied feedback. Accept any learner highlight; never score or reject it. Keep answer ordering as provided unless curriculum owners request randomization.

### 1 — Corridor
- Sentence: “Walk down the **corridor**. Room 12 is the third door on the left.”
- Expected clues: `Walk down`, `door`.
- A: a long passage inside a building (correct)
- B: a big garden
- C: a staircase
- Correct: “Yes. 'Walk down' and 'door' tell you it is inside a building.”
- First wrong: “Look at 'walk down' and 'door'.”
- Second wrong: reveal A with the correct explanation above.
- Neutral visual (optional): building exterior, not a corridor illustration before resolution.

### 2 — Queue
- Sentence: “There is a long **queue** at the bank. Please wait for your turn.”
- Expected clue: `wait for your turn`.
- A: a line of people waiting (correct)
- B: a kind of form
- C: a closed door
- Correct: “Yes. 'Wait for your turn' is the clue.”
- First wrong: “What do people do at a bank when it is busy? Look at 'wait'.”
- Second wrong: reveal A with the correct explanation above.
- Neutral visual (optional): bank exterior without a visible line.

### 3 — Landmark
- Sentence: “The temple is a good **landmark**. Everyone in the area knows it.”
- Expected clue: `Everyone in the area knows it`.
- A: a place that helps you find your way (correct)
- B: a map
- C: a bus stop
- Correct: “Yes. 'Everyone knows it', so it helps people find a place.”
- First wrong: “Look at 'everyone in the area knows it'.”
- Second wrong: reveal A with the correct explanation above.
- Neutral visual (optional): neighbourhood streetscape without directional overlays.

### 4 — Mild
- Sentence: “The doctor said the pain is **mild**, so you do not need to worry.”
- Expected clue: `you do not need to worry`.
- A: not strong (correct)
- B: very bad
- C: new
- Correct: “Yes. 'You do not need to worry' means it is not strong.”
- First wrong: “Would the doctor say 'don't worry' if the pain was very bad?”
- Second wrong: reveal A with the correct explanation above.
- Neutral visual (optional): clinic exterior. This sentence is vocabulary practice, not medical advice.

### 5 — Urgent
- Sentence: “This letter is **urgent**. Please give it to the manager today.”
- Expected clue: `today`.
- A: must be done quickly (correct)
- B: very long
- C: not important
- Correct: “Yes. 'Today' tells you it can't wait.”
- First wrong: “Look at 'today'. When must the manager get it?”
- Second wrong: reveal A with the correct explanation above.
- Neutral visual (optional): letter on a desk without a deadline badge.

For a second incorrect choice, precede the correct explanation with neutral copy such as “The meaning is: [correct meaning].” Avoid marking a learner correct when the answer was revealed. No score, stars, or leaderboard.

## 6. Highlighting engine

Implement custom token highlighting rather than relying on native text selection. Tokenize each sentence into stable word IDs, preserving exact punctuation, whitespace, capitalization, and line wrapping. Mark target and expected-clue ranges in data, not by fragile DOM text matching. Use `pointerdown`, `pointermove`, `pointerup`, `pointercancel` and hit testing (e.g. elementFromPoint) to support touch, mouse and pen. Pointer capture must not prevent hit testing across tokens. Apply a contiguous range between start and current token, including wrapped lines. Use touch-action restrictions only on the sentence interaction region; preserve page scrolling elsewhere. Clear transient selection on cancel; provide Clear highlights. A tap or keyboard activation toggles a token; offer keyboard navigation using focusable tokens or a roving tabindex. Never require dragging to proceed.

- On initial challenge: no expected-clue styling, no answer preselected. Prompt: “Highlight words that help you guess the meaning.” Mark this action optional.
- Learner highlights are yellow; any words can be highlighted, even the target. No error or score for highlights.
- On first wrong meaning selection: reveal expected clues with gentle glow and accessible text feedback. Retain learner highlights and allow one retry.
- On correct selection or second wrong selection: show expected clues and final explanation, lock answer cards and enable Continue.
- Do not reveal clues simply because a learner highlighted something. Do not disable meaning cards when no highlighting occurred.
- Persist completed sentence IDs only; reset transient selections on restart.

## 7. Audio behavior

Use locally bundled recordings, with consistent warm, clear English narration. Sentence audio reads the exact full sentence, including the target, without extra explanation. Play on explicit speaker tap, once per activation; do not autoplay challenge sentences or loop. The brief says each sentence is read once on tap but does not explicitly prohibit replay; allow intentional replay as a proposed accessibility default, configurable if a stricter one-play policy is needed. Vocabulary audio reads the word followed by its example sentence. Provide one active audio stream at a time, playing/idle states, interruption on navigation, and graceful handling of blocked autoplay or missing files. No external TTS APIs or network dependencies. Optional browser speech synthesis is a development fallback only, dependent on available voices; document that it may not be offline. Text remains usable if audio fails. Do not require headphones, mic permission, or recording.

## 8. Vocabulary library (exact ten entries)

Show a clean two-column layout or paginated cards on narrow screens. Each card contains a small image, word, example and speaker button. Maintain original order; all entries accessible from segment menu after or independently of completion, subject to existing menu availability. Do not mark the library as a quiz. Suggested pagination: two pages of five on desktop if all ten cannot fit legibly; mobile scroll is acceptable.

| Word | Required illustration | Exact example sentence | Asset key |
|---|---|---|---|
| excuse me | Raised hand | Excuse me, where is Room 12? | excuse-me |
| repeat | Circular arrow | Could you repeat that, please? | repeat |
| slowly | Tortoise | Please speak slowly. | slowly |
| corridor | Long passage with doors | Walk down the corridor. | corridor |
| queue | Small bank-queue picture | Please wait in the queue. | queue |
| landmark | Temple with map pin | The temple is a good landmark. | landmark |
| just past | Arrow going a little past a temple | The shop is just past the temple. | just-past |
| behind | Boxes behind a shop counter | Put the boxes behind the counter. | behind |
| in front of | Bags in front of a door | Put the bags in front of the door. | in-front-of |
| across from | Two shops facing each other across a road | The medical shop is across from the bank. | across-from |

Illustrate spatial relations unambiguously; use simple side or isometric views and restrained arrows where specified. Reuse Stage 1 corridor and Stage 3 spatial assets where they match. Avoid revealing vocabulary illustrations during active challenges.

## 9. State machine and timeout

```
TEACHING -> QUESTION[i] -> FIRST_WRONG[i] -> QUESTION_RETRY[i]
                       -> RESOLVED[i] (correct)
QUESTION_RETRY[i]      -> RESOLVED[i] (correct or second wrong)
RESOLVED[i]            -> QUESTION[i+1] or VOCAB_LIBRARY
VOCAB_LIBRARY          -> COMPLETE -> SEGMENT_MENU / NEXT_STAGE
SEGMENT_MENU           -> VOCAB_LIBRARY -> SEGMENT_MENU
```

Use a single source of truth: `screen`, `questionIndex`, `attemptCount`, `selectedOption`, `highlightedTokenIds`, `showExpectedClues`, `resolved`, `completedIds`, `audioStatus`, `deadline`, `entryOrigin`. Five dots indicate completed questions and current question, not correctness. Guard duplicate taps, transition races and stale audio callbacks. Reset attempts only on entering a new sentence or restarting the current sentence. The brief requires a lapse to restart the current sentence and states an eight-minute stage maximum, but does not specify a sentence lapse threshold or how repeated restarts affect the global maximum. Proposed configurable policy: 8 minutes active challenge-stage budget, 90 seconds inactivity per sentence; on lapse or budget expiry restart only the active sentence, stop audio, clear highlights and attempts, preserve completed questions, and begin a fresh timing window when the learner resumes. No forced advancement or answer reveal on timeout. This can extend wall-clock time beyond eight minutes; document the conflict and expose timer policy for curriculum approval. Pause timers while narration is playing or the page is hidden; library browsing is untimed. Do not display an intrusive countdown during reading.

## 10. Implementation architecture

Inspect the existing project first and reuse its components, stack and routing. For a plain HTML/CSS/JS project, suggested modules:

```
stage4/
  index.html                 # only if existing routing needs a standalone entry
  stage4.css                 # scoped styles and responsive layout
  stage4.js                  # mount/unmount and controller
  content.js                 # five question records, ten vocabulary entries
  highlight.js               # token range logic and accessibility
  audio.js                   # single audio controller (reuse shared if available)
  assets/
    images/                  # local WebP/PNG/SVG
    audio/                   # local MP3 or OGG
```

Question data contract: `{ id, sentence, targetSpan, clueSpans, options:[{id,label}], correctId, correctFeedback, wrongFeedback, audioSrc }`. Use explicit stable IDs, not DOM order. Vocabulary contract: `{id, word, example, imageSrc, alt, audioSrc}`. Use a scoped CSS root such as `.stage4`; clean up listeners, timers and audio when leaving. Avoid new dependencies unless already used in project. Save only completion and navigation metadata locally via the project's existing storage conventions. No backend, personal data or speech scoring.

## 11. Asset manifest

Required production assets (not supplied by this document):
- Teaching queue illustration and ten vocabulary illustrations (queue image may be reused), transparent or cream-compatible backgrounds.
- Narrator clip `intro.mp3`; five exact sentence clips `corridor.mp3`, `queue.mp3`, `landmark.mp3`, `mild.mp3`, `urgent.mp3` under `audio/questions/`.
- Ten word + example clips under `audio/vocab/` named by asset key above.
- Optional feedback narration is not required by the source; if added use exact feedback copy and allow muting.
- Shared speaker, check, retry and navigation icons from previous stages; use local SVG fallback if missing.

Provide locally rendered simple SVG placeholders where artwork is unavailable, labeled in ASSETS.md, not visually misleading final art. Keep text functional with missing audio and do not claim placeholder assets are production-ready.

## 12. Acceptance tests

- All five exact sentences, options and feedback strings match the brief; all ten exact library examples present.
- Teaching popup displays queue example and narrator control; Continue always works.
- Drag across multiple tokens and wrapped lines with mouse and touch; tap and keyboard highlighting work; cancel and clear behave correctly.
- Answer without highlighting; highlight unrelated words without penalty; expected clues hidden until first wrong or resolution.
- First wrong shows appropriate hint and permits retry; second wrong reveals correct meaning with reason; correct on either attempt resolves; no third attempt or scoring.
- Continue moves exactly one sentence forward; progress dots reflect completion; double taps do not skip questions.
- Audio plays exact sentence on tap, never overlaps, stops on navigation; missing files or denied playback do not block progress.
- Timeout restarts current sentence only and preserves earlier completion; verify configured timer and visibility behavior.
- Library accessible from menu; every card has appropriate picture, example and audio; leaving library returns to correct origin.
- Test 16:9 desktop, tablet, portrait phone, keyboard-only, reduced motion and no network. No clipped choices or unusable controls.
- Existing stages continue working; no global CSS leakage or dangling event listeners.

## 13. Optimized Claude Code prompt (copy from here)

Act as a senior frontend game developer, accessible interaction engineer and educational UX designer. Read `stage 4.md` fully, then inspect the existing project, previous stages, shared components, reference images and local assets. Implement Stage 4 — Words Around the Word as a complete, playable experience, not a static mockup.

Follow the supplied curriculum content verbatim. Implement all five sentence challenges, optional drag/tap/keyboard clue highlighting, three meaning choices, two-attempt contextual feedback, expected-clue reveal and all ten illustrated vocabulary cards with audio. Use one reusable question component and a data-driven state machine. Keep the full-screen, minimal Indian comic visual language of Stages 1–3. Never reveal meaning through challenge art before resolution. Preserve existing stage navigation and functionality. No microphone, scoring, backend or mandatory highlighting.

Implement robust single-stream audio, responsive touch interactions, accessible focus and feedback, scoped styling, progress dots, configurable lapse handling and library access from the segment menu. Use local assets and functional fallbacks; document missing production assets instead of inventing file availability. Preserve the exact content and do not add unrequested assessments. Keep the timing assumptions explicitly configurable and documented.

First inspect, then implement directly in the repository. Run available automated checks and interaction tests, fix failures, and report actual test results and limitations. Update README.md with launch instructions and ASSETS.md with missing artwork/audio, reusing existing documentation where possible. Do not stop after proposing a plan. Treat this file as the authoritative Stage 4 specification; flag conflicts with existing code or curriculum rather than silently changing behavior.

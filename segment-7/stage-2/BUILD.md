# Stage 2 — Ask Before You Guess
## BUILD.md | Claude Code implementation specification

> **Updated for the shared lesson layout (December 2026).** The layout, buttons and timers now follow `shared/lesson/README.md`, the same in every Segment 3 and Segment 7 stage. Where this brief says otherwise, the notes marked **Now:** win. In short: a header with the back button, four dots (one per place), the title, Hint, Pause, Listen and a 15-minute stage timer; an instruction panel above the screens the learner acts on; a feedback bar at the bottom for every right, wrong and answer message; no Continue or Next buttons (each screen moves on when its line ends or its words have had time to be read); and one stage timer in place of the 150-second clock per place. Dialogue, options, feedback wording and the core loop are unchanged.

## 1. Objective and scope
Build a complete, playable, audio-led interactive HTML learning experience for Stage 2, Segment 7. Target duration: 10 ± 2 minutes; maximum active time per practice scene: 150 seconds. Reinforce polite clarification (S-P2) and listening, carrying out and saying back instructions (L-P2). The learner plays the customer, not Ananya. Stage 1 characters may appear in the recap only.

Core loop: **Hear fast → Ask politely → Hear slowly → Select the detail → Feedback → Next location.** Asking, not guessing, unlocks clarity. No speech recognition, pronunciation grading, or backend recording transfer.

## 2. Visual direction
Use the supplied Stage 1 college corridor image and Stage 2 storyboard as art references. Preserve the warm Indian comic illustration style, dark-brown outlines, soft cel shading, cream walls, muted teal/navy accents, natural expressions and simple environments. Full-screen 16:9 stage, responsive letterboxing when necessary; no website navigation or persistent stage/screen headings. Show the game title only on the opening screen. Four small progress dots represent the four locations. Keep one task visible at a time.

**Now:** the lesson header (back button, the four dots, the stage title, Hint, Pause, Listen, timer) is on every screen. A playing scene keeps its 16:9 picture; the Ask and question screens show the place in a card on the left and the controls in a card on the right.

**Storyboard correction:** Some generated panels show Ananya from behind at the counters. Replace her with a first-person customer viewpoint; do not introduce a named learner avatar. The storyboard is a visual guide, not an authoritative source for dialogue or mechanics.

### Locations and assets
| Location | Composition | Character and props | Animation |
|---|---|---|---|
| Chemist | Eye-level view across glass counter, minimal shelves | Friendly pharmacist, generic medicine strip | Lift strip, blink, small explanatory gesture |
| City bus | Eye-level view inside bus, window and yellow handrails | Conductor with ticket machine | Ticket machine tilt, gentle bus sway, subtle window parallax |
| Bank | Eye-level view across desk, counter marked 4 | Clerk holding paper slip | Lift slip, indicate back of paper, gesture toward counter |
| Railway | Eye-level enquiry window, platform board behind | Enquiry clerk behind glass | Lean forward, open palm, point toward bridge |

Use fictional generic products and signage. The chemist dialogue is a scripted language exercise, not real medication guidance. Avoid drug names, dosage recommendations outside the supplied dialogue, or actual branded packaging. Background signs may naturally contain answers (as requested for bank); do not highlight them before the answer check. Avoid clutter and additional tappable props.

## 3. Screen-by-screen storyboard
All screens reuse location artwork rather than requiring a new illustration per state. Fast, ask, slow and check are four distinct states per location.

| # | Screen | Visual / camera / motion | UI and transition |
|---|---|---|---|
| 01 | Opening recap | Ananya and Meera in familiar corridor; medium two-shot; gentle fade in | Title: Ask Before You Guess; narrator recap; Start after narration |
| 02 | Teaching card | Three large speech bubbles; staggered appearance | Again (circular arrow), Slowly (tortoise), One detail (magnifier); Continue |
| 03 | Chemist: fast | First-person counter view; pharmacist lifts medicine strip | Speaker with Fast label; listen once; auto reveal Ask state on audio end |
| 04 | Chemist: ask | Same framing; pharmacist waits, friendly expression | Ask the person; mic; three contextual phrase bubbles; Skip |
| 05 | Chemist: slow | Same framing; slower gestures synchronized with audio | Positive asking feedback or skip feedback; tortoise speaker; replay enabled; Continue |
| 06 | Chemist: check | Scene remains visible behind compact question panel | How many days? 3 / 5 / 7; answer feedback; Next |
| 07 | Bus: fast | First-person aisle view; conductor holds ticket machine | One-time fast speaker; auto reveal Ask |
| 08 | Bus: ask | Conductor listens; subtle idle motion | Ask, mic, three phrases including Which bus?, Skip |
| 09 | Bus: slow | Conductor points toward next stop; gentle bus movement | Tortoise speaker, replay, Continue |
| 10 | Bus: check | Same bus background, quiet idle state | Which bus? 12 / 21 / 31; feedback; Next |
| 11 | Bank: fast | Clerk lifts paper slip; counter 4 visible naturally | One-time fast audio; auto reveal Ask |
| 12 | Bank: ask | Clerk waits with slip | Ask, mic, three phrases including Which counter?, Skip |
| 13 | Bank: slow | Clerk gestures at slip and counter | Tortoise speaker, replay, Continue |
| 14 | Bank: check | Same background with compact overlay | Which counter? 4 / 14 / 40; feedback; Next |
| 15 | Railway: fast | Clerk behind enquiry glass; board in background | One-time fast audio; auto reveal Ask |
| 16 | Railway: ask | Clerk listens | Ask, mic, three phrases including Which platform?, Skip |
| 17 | Railway: slow | Clerk points toward bridge | Tortoise speaker, replay, Continue |
| 18 | Railway: check | Same background with compact overlay | Which platform? 3 / 4 / 13; feedback; Next |
| 19 | Completion | Optional recap with Ananya and Meera; all four dots filled | Great! You practised asking instead of guessing. Continue; emit completion event |

**Now:** 01 has Start first (sound needs a tap); the narration plays and the teaching card follows by itself. 02 plays its three phrases in turn and moves on (the bubbles can still be tapped to hear one again). The fast screen has no speaker button; the fast line starts by itself. Continue (05, 09, 13, 17) and Next (06, 10, 14, 18) are gone: the question comes when the slow line ends, and the next place comes once the answer feedback has been heard and read. Answer feedback is in the feedback bar, not in the question panel. 19 keeps Continue and Play again as the stage's ways out.

Do not show green correct answers by default as in storyboard mockups. Correct styling appears only after a correct choice or final explanation. Keep subtitle area, microphone and question panel mutually exclusive where possible.

## 4. Narration and teaching card
Narrator (verbatim): “Meera spoke too fast, and Ananya asked her to slow down. People at counters often speak fast too. Don't guess. Ask, and they will say it again.”

Teaching card:
- Circular arrow — “Sorry, could you say that again, please?” (you missed everything).
- Tortoise — “Could you speak slowly, please?” (it was too fast).
- Magnifier — “Sorry, how many days? / which bus? / which counter?” (you missed one detail).

Each bubble can optionally play its example audio. Use locally bundled audio. On each Ask screen, render the first two full phrases and a context-specific third phrase: “Sorry, how many days?”, “Sorry, which bus?”, “Sorry, which counter?”, or “Sorry, which platform?”. These are speaking scaffolds, not answer choices, and do not automatically submit a response.

## 5. Authoritative scene content
Use the following dialogue verbatim. Slow versions are separately authored recordings, not time-stretched fast files. Preserve omissions in the slow script intentionally.

### A — Chemist
- Fast: “Take one after breakfast and one after dinner, for five days, and come back if the fever doesn't go.”
- Slow: “One after breakfast. One after dinner. For five days.”
- Question: How many days?
- Options: 3, 5, 7. Correct: 5.
- Correct feedback: “Yes, five days.”
- Wrong (3 or 7): “Listen to the slow version again. Count the days.”
- Final explanation (authored): The chemist said “for five days”, so the answer is 5.

### B — City bus
- Fast: “This bus doesn't go to the station, get down at the next stop and take twenty-one from the other side.”
- Slow: “Get down at the next stop. Take bus twenty-one.”
- Question: Which bus?
- Options: 12, 21, 31. Correct: 21.
- Correct feedback: “Yes, bus 21.”
- Wrong 12: “Not 12. The numbers are swapped. Listen again.”
- Wrong 31: “Listen for 'twenty-one'.”
- Final explanation (authored): Twenty-one means 21, not 12 or 31.

### C — Bank
- Fast: “Fill this slip, sign at the back, and stand in line at counter four.”
- Slow: “Fill the slip. Sign at the back. Go to counter four.”
- Question: Which counter?
- Options: 4, 14, 40. Correct: 4.
- Correct feedback: “Yes, counter four.”
- Wrong 14 or 40: “Four, not fourteen or forty. Listen to the end of the number.”
- Final explanation (authored): The clerk said counter four, so choose 4.

### D — Railway enquiry
- Fast: “Train's on platform three at four-forty, take the bridge.”
- Slow: “Platform three. Four-forty. Take the bridge.”
- Question: Which platform?
- Options: 3, 4, 13. Correct: 3.
- Correct feedback: “Yes, platform three.”
- Wrong 4: “Four-forty is the time. Which platform?”
- Wrong 13: “Three, not thirteen. Listen again.”
- Final explanation (authored): Three is the platform number; four-forty is the time.

### Shared feedback
After asking: “Good. You asked, and now you will hear it slowly.”
After Skip: “Guessing is risky. Try asking.” The slow version still unlocks.

## 6. Interaction contract
### Fast audio
Start after learner gesture to comply with browser autoplay rules. The initial speaker may be tapped once to start playback if autoplay is unavailable. During playback disable duplicate triggers. On completion remove fast replay controls and reveal Ask. Never offer fast replay inside the same scene attempt. A timeout restart is a new scene attempt and may play fast again. Keep a visible listening indicator. Do not display the complete fast transcript by default, since reading it would bypass the listening challenge; provide an explicit accessibility transcript mode if required by the deployment.

### Ask and microphone
Tap Ask to request microphone permission and begin local recording. Show a clear recording state, countdown ring and Done button. Allow early completion. Proposed default recording cap: 8 seconds (configurable; Stage 2 does not specify a recording cap). Use a simple waveform or pulsing ring without interpreting audio content. Keep the three phrase scaffolds visible during asking; the no-hint-first-try rule applies to answer checks, not these scaffolds. Do not transcribe, grade or judge recordings. Completion of a recording attempt unlocks slow audio; do not require keyword detection or volume thresholds. Stop microphone tracks immediately afterward.

Skip remains accessible before recording. Cancel stops recording and returns to Ask; it does not count as an asking completion. If permission is denied, recording is unsupported, or device access fails, show “You can say it aloud without recording.” Provide “I've asked” and Skip controls. The former permits self-reported practice and unlocks the same slow version without claiming a recording exists.

### Slow audio
After asking or skipping, play the corresponding feedback, then the slow instruction. Replace the Fast speaker with a tortoise-labelled Slow speaker. Allow replay without a limit within scene time. Reveal Continue after first slow playback ends. Prevent overlapping audio. **Now:** no Continue; the question comes by itself after the first slow playback, where "Hear it slowly" and Listen in the header replay it. Keep slow replay available on the answer screen, including after a wrong answer. Do not autoplay the question over the instruction.

### Check and retries
Initial question: three equally styled number cards, no corrective hint, no preselected answer. First wrong selection: show specific wrong feedback, enable retry, allow slow replay, do not reveal correct styling. Second wrong selection: reveal correct option and final explanation, then enable Next. Correct selection: show correct feedback and enable Next. Lock duplicate taps during feedback. Every learner can move forward after at most two incorrect selections; no punitive score, lives, or failure screen. Next is the sole advance control. Update progress dots only once per completed location, including completed-with-explanation.

**Now:** first wrong shows "Not quite" and that number's feedback in the feedback bar, and the Hint button appears in the header; Hint puts a hint for the place in the bar (it points at the number to listen for without giving it), plays the slow version again and marks the slow speaker. Second wrong shows "Here it is" with the answer and the explanation; the answer card has a dashed green edge. There is no Next: the next place comes once the feedback line has ended and its words have had time to be read.

## 7. State machine and timers
Use one source of truth for navigation, audio and recording. Suggested states:

```text
INTRO -> TEACH -> FAST_READY -> FAST_PLAYING -> ASK_READY
ASK_READY -> MIC_PERMISSION -> RECORDING -> ASK_FEEDBACK
ASK_READY -> SKIP_FEEDBACK
MIC_PERMISSION -> MIC_FALLBACK -> ASK_FEEDBACK or SKIP_FEEDBACK
ASK_FEEDBACK / SKIP_FEEDBACK -> SLOW_PLAYING -> SLOW_READY
SLOW_READY -> CHECK_READY
CHECK_READY -> WRONG_HINT -> CHECK_READY
CHECK_READY -> CORRECT_FEEDBACK or FINAL_EXPLANATION -> NEXT_READY
NEXT_READY -> FAST_READY (next scene) or COMPLETE
ANY_ACTIVE_SCENE_STATE -> TIMEOUT -> FAST_READY (same scene)
```

Store `sceneIndex`, `phase`, `attemptId`, `wrongCount`, `completedScenes`, `fastPlayed`, `slowUnlocked`, `deadline`, `micStatus` and `recordingRefs`. Keep question data immutable. Every async callback checks its attempt ID to prevent stale callbacks after reset. Use a monotonic clock for the 150-second active-scene limit. On lapse: stop audio/recording, invalidate callbacks, clear temporary UI and wrong count, restart only the current scene, preserve prior completed dots. Explain restart briefly before re-entering the scene.

**Now:** the 150-second clock per place, its "30 seconds left" note and its restart card are replaced by the lesson kit's stage timer in the header: 15 minutes (1.5 × the "about 10 minutes" on the learning path), one constant (`TIMING.stageLimitS` in `src/scenes.js`), `?limit=<seconds>` for testing. It starts when the first place appears, stops at the end card, holds while paused, while the page is hidden and while the microphone prompt is open, and at 0 shows "Time is up" with "Start again", which restarts the whole stage (places done and recordings are cleared). The Pause button (and a hidden page) stops the sound, cancels a recording and holds every wait. The state machine keeps `TIMEOUT` / `RESTART_SCENE` for its unit tests, but the stage no longer sends them. A repeated lapse can exceed ten minutes overall: the brief says both restart on lapse and ten-minute stage maximum, which cannot be strictly guaranteed together. Implement ten minutes as nominal four-scene budget, not a forced stage-wide failure. Intro/teaching time and retries may exceed that budget. Proposed default: pause active timer while tab is hidden or permission prompt is pending; resume on return. Clean up all timers and media on navigation/unmount.

## 8. Animation and camera
Use layered 2D backgrounds, character body/head/arm assets and optional mouth sprites. Keep fixed first-person camera per scene, with a gentle 2–3% push-in on entry, 250–400 ms crossfade between locations, subtle breathing/blinking and simple gesture keyframes. Use a stable framing across fast/ask/slow/check; do not cut to a different angle during reading or recording. Fast speech uses brisk natural gestures; slow speech uses deliberate pauses. During recording the NPC listens quietly. Bus parallax must be subtle and paused under reduced-motion settings. No lip movement while learner recording or when audio is paused. Prefer authored mouth cues; if absent use amplitude-driven animation for NPC audio only, never learner recordings. Respect `prefers-reduced-motion`.

## 9. Technical architecture
Build with vanilla HTML/CSS/JS ES modules unless the existing Stage 1 project already uses a framework; in that case reuse its stack and shared audio/UI components. Inspect repository before modifying files. Do not overwrite Stage 1. Mount Stage 2 as a separate route/module or a standalone entry point if no existing app is found. No external CDN, analytics or remote API required.

```text
stage-2/
  index.html
  styles.css
  src/
    main.js
    scenes.js
    state-machine.js
    audio-manager.js
    recorder.js
    scene-renderer.js
    animation.js
    timer.js
    accessibility.js
  assets/
    backgrounds/{chemist,bus,bank,railway,corridor}.webp
    characters/{chemist,conductor,bank-clerk,enquiry-clerk,ananya,meera}/
    audio/{intro,teaching,chemist,bus,bank,railway,feedback}/
    icons/{again,slow,detail,mic,speaker}.svg
  README.md
  ASSETS.md
```

Suggested scene schema:
```js
{ id: 'chemist', background: 'assets/backgrounds/chemist.webp',
  fast: { text: '...', src: 'assets/audio/chemist/fast.mp3' },
  slow: { text: '...', src: 'assets/audio/chemist/slow.mp3' },
  detailPhrase: 'Sorry, how many days?',
  question: 'How many days?', options: [3,5,7], correct: 5,
  correctFeedback: 'Yes, five days.', wrongFeedback: {3:'...',7:'...'},
  explanation: '...' }
```

Data-drive all four scenes; no four duplicated controllers. Use semantic buttons, focus management, accessible names, visible focus, 44px minimum touch targets, keyboard controls, live region for feedback and timer announcements at meaningful intervals only. Use a local server (e.g. `python3 -m http.server 8000`) or existing dev script; microphone needs secure context (HTTPS or localhost).

## 10. Audio, privacy and missing assets
Use a single audio manager to preload upcoming clips and serialize narrator, instruction and feedback. Handle missing/failed audio with a clearly labelled local text or device speech fallback, acknowledging the listening challenge is not fully equivalent without audio. Browser speech synthesis may use remote voices; do not rely on it for offline operation. Prefer bundled recordings; only use an available local voice as optional prototype fallback. Use distinct fast and slow files with the same speaker and intelligible Indian English; fast should be natural, not distorted. Suggested recording format: MediaRecorder supported MIME type detected at runtime (WebM/Opus, MP4 or browser-supported alternative).

Store rehearsal blobs in local IndexedDB with session IDs and no personal identifiers, or keep in memory if storage is unavailable. Never upload, transcribe, score, or log recording content. Release object URLs, stop tracks, and provide a way to clear recordings; proposed retention policy: delete on explicit session reset or completion unless the deployment requires local retention. Stage 2 does not require recording playback, so do not add a mandatory review screen. If any artwork or audio is absent, build functional local SVG/CSS placeholders, clearly mark them as prototype assets in ASSETS.md, and list required production replacements. Do not pretend a static image is an animated character or that fallback audio is production VO.

## 11. Asset handoff
- Original corridor reference and Stage 2 storyboard composite: use as visual references, not as a full-screen gameplay image or source of baked-in UI.
- Four clean environment plates (16:9), four NPC sprite sets (idle/listening/speaking/pointing), optional recap characters, five reusable vector icons.
- Eight core audio clips (four fast, four slow), intro narrator, teaching phrase examples, shared feedback and individual check feedback; optional ambience mixed below speech.
- Keep art assets free of baked-in captions, mic buttons, progress dots and answer cards. Render UI as HTML for readability and responsiveness.
- ASSETS.md must list each expected file, purpose, status, replacement instructions and any licensing constraints.

## 12. Acceptance tests
- All 19 logical screens accessible in intended order; four locations use identical interaction pattern.
- Fast plays once per attempt and cannot be replayed; slow locked until Ask completion or Skip.
- Ask recording, early Done, automatic cap, denied permission, unsupported microphone, Cancel, and Skip each work without dead ends.
- Correct answers exactly 5, 21, 4, 3; all distractors produce the specified feedback.
- First wrong gives a hint without highlighting the answer; second wrong reveals answer and reason; Next always becomes available.
- Timeout restarts only active scene, resets its wrong count and fast lock; previous progress remains; stale media callbacks cannot advance scenes.
- Double taps do not duplicate recording, playback or navigation; no overlapping audio; no active microphone after recording or navigation.
- No network requests containing learner recordings; no speech scoring; local storage errors handled.
- Keyboard/touch operation, 16:9 desktop/tablet and narrow viewport letterboxing; reduced motion; readable text and focus.
- Stage 1 remains unchanged; Stage 2 completion can return control to the parent learning experience.
- Test all four normal paths, wrong-twice paths, skip paths, timeout during audio/recording, and missing assets. Report tests actually run and remaining blockers.

## 13. Optimized prompt for Claude Code
Copy the following into Claude Code with this file and the supplied reference images in the project folder.

> Act as a senior frontend game developer, interactive learning designer, and 2D animation engineer. Read `stage 2 build.md` completely. Inspect the current project, Stage 1 implementation (if present), reference images, storyboard, and existing assets before coding. Treat this specification as authoritative for behavior and dialogue; treat storyboard images only as visual references.
>
> Implement Stage 2 — Ask Before You Guess — as a complete playable, full-screen interactive HTML experience, not a mockup or a planning response. Preserve the warm Indian comic style and shared visual language of Stage 1. The player is a first-person customer, not Ananya. Use one reusable scene renderer and data-driven state machine for all four locations. Build the intro, teaching card, four fast/ask/slow/check sequences, and completion state.
>
> Implement one-time fast audio, local microphone rehearsal, contextual phrase scaffolds, Skip, unlocked slow replay, exact answer options and feedback, two-attempt remediation, four progress dots, 150-second scene timeout, and accessible microphone fallback. Do not score speech, upload recordings, expose fast replay, or show correct answers before feedback. Maintain stable camera framing with restrained character animations and location transitions. Reuse existing local assets where suitable; implement honest functional fallbacks where assets are missing.
>
> Work in this order: inspect repository and asset inventory; implement content and state machine; implement audio/recording/timer services; build reusable visual screens and animation; connect completion to the parent experience without breaking Stage 1; run the acceptance tests; fix defects; document launch and production asset replacements in README.md and ASSETS.md. Make reasonable implementation defaults explicit. Do not stop at static screens. Do not claim unrun tests passed. Deliver working source code and report actual verification results and remaining blockers.

## 14. Decisions requiring curriculum/product confirmation
- The brief provides no mic time cap; eight seconds is a configurable implementation default inherited from the prior stage pattern.
- The three phrase bubbles remain available during asking; remedial hints are withheld until the first wrong answer.
- Stage duration is nominal because mandatory scene restarts conflict with a strict aggregate ten-minute cap.
- Completion copy, final explanations, recording retention, explicit accessibility transcript mode and motion timing are proposed implementation details, not verbatim curriculum text.
- L-P2 includes carrying out and saying back instructions, but the supplied Stage 2 mechanics specify asking and selecting a detail, not a separate execution or repeat-back task. Preserve the supplied loop; do not introduce extra mandatory tasks without approval.

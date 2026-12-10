# BUILD.md — Meet Meera

> **Changed since this brief (December 2026).** Stage 1 now uses the shared lesson layout (`../shared/lesson/README.md`), so a few controls below no longer exist as written: the S14 Start button, the S15 Play / Stop / Continue controls and the Continue after each check are gone (those screens move on by themselves); a stop without a recording moves on after the same eight seconds or on Done; the 7-minute budget is the header timer at 1.5 x 7 minutes (10:30); answer feedback is in the bar at the bottom; and leaving the page opens the Pause pop-up, which throws a recording in progress away instead of keeping it. The rest of the brief stands. Details: README.md.

## 1. Claude Code mission

Act as a senior frontend game developer, interactive learning designer and 2D animation engineer. Build a production-ready, full-screen interactive HTML learning experience called **Meet Meera**. Implement the entire flow, not just a mockup. Read this document before coding. Inspect the existing repository and available assets first; preserve its conventions where practical. Do not invent missing artwork, audio or assessment requirements silently. Use clearly identified development fallbacks and document missing assets.

The experience continues Ananya's first day at college. She leaves Room 2, asks a stranger how to reach Room 12, asks her to speak slowly, repeats the directions to confirm, introduces herself, and discovers that the stranger, Meera, is also new. They walk together. Learners rehearse the conversation twice and answer two comprehension questions.

## 2. Learning objectives and constraints

- S-P2: Ask politely for an instruction to be repeated or spoken more slowly.
- L-P2: Say back what was asked/heard to confirm understanding.
- S-P1 (reinforced): Introduce yourself with name and one extra detail.
- Media: 2D animated video or equivalent timed 2D scene playback, audio and interactive HTML.
- Target session: 7 minutes (brief also states 7 ± 2 minutes; enforce the explicit 7-minute maximum for this implementation).
- No speech recognition, transcription, scoring, pronunciation grading or backend recording uploads.
- Recordings are private rehearsal, stored on the device only.
- One interaction at a time; never show the next question or correct answer prematurely.

## 3. Visual direction

Use the supplied original corridor illustration as the visual source of truth; generated storyboard sheets are composition references only, not final UI screenshots or character identity references. Some generated panels swap the girls or speech bubble ownership: correct those errors in implementation.

- Ananya: the girl on the right in the original image; purple kurta, blue jeans, off-white sneakers, cream crossbody bag, clear folder held to chest, dark tied-back hair. Preserve face, proportions, clothes and palette.
- Meera: new female character, approximately 18, green kurta, long braid, cloth shoulder bag, notebook. Use approved character sheet if available; otherwise this description is the design specification. Do not reuse the male character from the original image.
- Environment: Indian college corridor outside Room 2, warm cream walls, orange wooden doors, teal window frames and signs, blue-grey tiled floor, warm daylight, simple notices and sparse plants.
- Art: warm 2D comic illustration, clean dark outlines, soft shading. No glossy 3D, unrelated art styles or excessive decorative elements.
- Landscape design reference: 16:9, logical canvas 1920 × 1080. Scale proportionally using contain; use neutral letterboxing when necessary, not cropping characters or UI. Full-screen game presentation, no webpage chrome. Provide a portrait-safe alternative layout for essential controls.
- UI: teal/navy prompt pill, cream hint strip, circular microphone with progress ring, readable subtitle bar, calm feedback. These are suggested UI colors, not mandatory exact sampled colors.
- Keep prompt at top, characters in middle, mic near lower center, hints below mic, subtitles near bottom. Avoid overlapping faces, signs or each other. Hide subtitles of the upcoming learner line while recording.
- Title only on opening screen. Do not expose technical labels such as Run 1, Scene 7 or debug markers to learners.

## 4. Screen-by-screen storyboard and interaction

Screen IDs are implementation identifiers, not visible labels. Approximate scene durations below are animation targets, adjustable to match actual voice recordings; interactive pauses are excluded from the ~60-second base video.

| ID | Visual / camera | Audio and animation | Interaction / transition |
|---|---|---|---|
| S00 | Wide corridor, Ananya outside Room 2, title Meet Meera | Gentle ambient corridor sound; subtle idle motion | Start button; request microphone permission following a user gesture, with fallback if denied |
| S01 | Wide shot of Room 2, slow camera push-in | Ananya steps out, looks left and right | Auto advance after ~4 s |
| S02 | Medium side two-shot; Meera approaches from left, Ananya on right | Meera walks in, slows to stop; Ananya gives small wave | Auto advance after ~4 s |
| S03 | Freeze the two-shot; empty bubble points to Ananya | Pause all scene motion and dialogue | Stop 1: Ask her the way. Mic, countdown and two hint phrases in guided round |
| S04 | Same framing, Ananya gestures politely | Ananya model: “Excuse me, how do I get to Room 12?” | Auto advance after voice ends; in independent round substitute learner speech segment |
| S05 | Medium close-up of Meera with vague gesture | Meera rapidly: “Room twelve's just past Reception next to Accounts but the queue's long so go now.” Ananya looks confused | Auto advance after voice ends |
| S06 | Freeze on Ananya, empty bubble, puzzled but calm expression | Pause video and dialogue | Stop 2: Too fast! Ask her. Mic and guided hints |
| S07 | Medium close-up of Ananya | Ananya model: “Sorry, could you speak slowly, please?” | Continue automatically; muted in independent round |
| S08 | Meera points clearly down corridor; subtle pan toward Reception sign | Meera slowly: “Room 12 is just past Reception. It's next to Accounts.” Pause naturally between sentences | Auto advance after line |
| S09 | Freeze on Ananya, expression shifts to understanding | Pause video and dialogue | Stop 3: Say it back. Mic and guided hints |
| S10 | Two-shot, Ananya nods | Ananya model: “Just past Reception, next to Accounts. Thank you!” | Continue automatically; muted in independent round |
| S11 | Meera smiles, turns slightly toward Ananya | Meera: “That's right. I'm going there too, because I'm new. I'm Meera.” | Auto advance; name not revealed earlier |
| S12 | Medium shot of Ananya, friendly expression | Guided round: Ananya says “I'm Ananya. This is my first day too!” | Independent round only: freeze before line, Stop 4: Tell her your name. No hints; model voice muted |
| S13 | Two-shot becomes rear tracking shot as both walk away | Meera: “Come, let's go together.” Both walk down corridor; Meera name tag fades in | Finish guided round or independent round as appropriate |
| S14 | Freeze end frame, simple centered overlay | Optional soft transition cue | Guided completion: “Now you are Ananya” + Start button, then replay from S01 with independent rules |
| S15 | End frame, playback controls and four simple rehearsal markers | Learner's local recorded lines play in conversation order with Meera's lines | Listen to your run. Did you ask, ask again, say it back and give your name? Play / Stop / Continue; listening optional |
| S16 | End frame dimmed slightly, one question card | Optional question VO, no competing dialogue | Check 1, three tap choices, retry feedback |
| S17 | Same layout, new single question | Optional question VO | Check 2, three tap choices, retry feedback |
| S18 | Both girls walking together, calm success state | Short completion cue | Continue to next segment; optional Replay from beginning |

## 5. Dialogue, guided hints and independent prompts

Use these exact model lines. Guided hints are reading supports, not selectable answers. Both hints must model valid language (do not include incomplete directions).

| Stop | Guided prompt | Guided hint 1 | Guided hint 2 | Independent prompt |
|---|---|---|---|---|
| 1 | Ask her the way. | Excuse me, where is Room 12? | Excuse me, how do I get to Room 12? | Ask the way. |
| 2 | Too fast! Ask her. | Sorry, could you speak slowly, please? | Could you say that again, more slowly, please? | Ask her to slow down. |
| 3 | Say it back. | Just past Reception, next to Accounts. Thank you! | So, Room 12 is past Reception, next to Accounts. Is that right? | Say it back. |
| 4 | Not interactive in guided round | — | — | Tell her your name. |

### Guided round

Three stops (S03, S06, S09). Show the empty Ananya speech bubble, prompt, mic and hint strip together. Record up to eight seconds per stop. After recording or skip, remove overlay and resume with Ananya's recorded model line. Never evaluate the learner's speech. S12 plays normally. End at S14.

### Independent round

Replay identical story from S01. Four stops, adding S12 before Ananya's introduction. Hide hint strip entirely. Suppress Ananya's model voice and line subtitles at all four model slots; do not accidentally mute Meera or ambient audio for the rest of the scene. The recorded learner response takes the place of the model in the review sequence; do not automatically play it back immediately after recording. The learner may leave a silent slot or skip without penalty. End at S15, then S16 and S17.

## 6. Microphone UX and timing

The source brief contains both a 5-second ring and an 8-second maximum. Implementation decision: display a five-second primary ring; if the learner has not finished, allow three additional seconds and visibly indicate the remaining time. Never imply recording has stopped while the microphone is still active.

1. On Start, explain local-only recording in one short sentence and request audio permission via navigator.mediaDevices.getUserMedia({audio:true}). Use HTTPS or localhost; handle unsupported browsers and permission denial.
2. At a stop, freeze scene timeline, cancel/pause dialogue and duck ambient audio. Show prompt and blank bubble. Start recording automatically only if permission is already available and the user has opted in; otherwise offer a mic button. Keep a visible recording indicator.
3. Capture using MediaRecorder, selecting supported MIME type via isTypeSupported; do not assume WebM is universal. Countdown uses a monotonic clock. Provide Done and Skip controls, with a hard eight-second capture cap.
4. Stop exactly once, await final dataavailable/stop events, assemble Blob, associate with run and stop IDs. Release microphone tracks when no longer needed; never leave mic active during dialogue or navigation. Reacquire on later stops if needed.
5. Resume once only. No score, error or success sound based on speech. No audio level threshold used for grading. If no mic, show “You can still say it aloud” and Continue.
6. Review independent recordings in order, optionally interleaving original Meera dialogue and scene visuals; do not overlap clips. Missing recordings are skipped gracefully. Provide Stop and Continue. Use local object URLs and revoke them on cleanup.
7. Store clips in memory for current session; optional IndexedDB if local persistence is required by host. No backend API, analytics payload, remote speech service, external storage or upload. Delete session clips on replay/reset or exit; if persistence is introduced, add explicit deletion controls.

## 7. Animation and camera implementation

Prefer actual segmented animated video when assets exist. Otherwise implement a deterministic scene timeline with layered artwork and CSS/Web Animations or an existing game engine. Keep the same state/event interface for both media modes.

- Use a locked 2D camera with wide, medium two-shot, close-up, pointing insert and rear tracking compositions. No mouse camera controls, arbitrary 3D orbit or shaking.
- Ease camera cuts/pushes over 300–600 ms, camera move on a separate transform layer. For the final walk, track both girls with a smooth horizontal or depth pan; do not slide static feet across the floor if walk sprites exist.
- Walk loops: 6–8 frames if sprite sheets are supplied, approximately 8–12 fps; align foot contacts and ground plane. Use small idle breathing/blinks; gestures start and finish with stable poses.
- Lip sync: use supplied mouth frames or authored video; simple audio envelope mouth poses only if supported by assets. Never animate the non-speaking character's mouth as dialogue.
- At pauses, freeze character and camera timeline precisely; only mic ring and UI may animate. Resume from exact same pose/time without jump cuts or duplicated dialogue.
- Use short overlay fade (150–220 ms). Respect prefers-reduced-motion by eliminating nonessential camera travel and UI motion.
- If using video, prefer segments split at stop boundaries or a manifest of verified timestamps; use ended/timeupdate/requestVideoFrameCallback where available, with a single pause guard. Do not hardcode speculative timestamps into a final video.
- Background music optional, very low volume; mute/duck while recording. Subtitles mirror spoken model dialogue in normal playback, including Meera's fast line, but do not reveal upcoming learner responses in independent mode.

## 8. Comprehension checks

Only after independent round/review. Show one question at a time. No answer highlighted initially. First attempt has no hint; after first wrong answer, show targeted hint and allow retry; after second wrong answer, reveal the correct answer and reason, then allow Continue. Correct answer also enables Continue. No blocking progression.

### Check 1

What did Ananya do when Meera spoke too fast?

- A. She guessed.
- B. She asked her to speak slowly. (correct)
- C. She walked away.

Correct: “Yes. She didn't guess. She asked.”

Wrong A: “Ananya didn't guess. Listen to what she said after Meera spoke fast.”

Wrong C: “She stayed and asked again.”

Reveal reason: Ananya politely asked Meera to speak slowly instead of guessing.

### Check 2

Why is Meera going to Room 12?

- A. She works there.
- B. She is new too. (correct)
- C. She is lost.

Correct: “Yes. Meera is new too. Ananya has a friend now.”

Wrong A: “Listen to Meera's last line again: 'because I'm new'.”

Wrong C: “Meera knows the way. Listen for 'because'.”

Reveal reason: Meera is also a new student and is going to Room 12.

## 9. State architecture

Use a single source of truth; no scattered setTimeout chains controlling progression. Suggested states:

```text
INTRO → GUIDED_PLAY ↔ GUIDED_STOP → GUIDED_END
      → INDEPENDENT_PLAY ↔ INDEPENDENT_STOP → REVIEW
      → CHECK_1 → CHECK_2 → COMPLETE
```

Suggested session model:

```js
{
  phase: 'INTRO', run: 'guided', sceneId: 'S00',
  timelineTime: 0, activeStop: null,
  visitedStops: new Set(), recordingStatus: 'idle',
  permission: 'unknown', clips: new Map(),
  attempts: { check1: 0, check2: 0 },
  elapsedMs: 0, muted: false
}
```

- Separate content manifest from playback, recording and UI. Use stable stop IDs and explicit events: START, SCENE_END, STOP_REACHED, RECORD_DONE, SKIP, RUN_END, ANSWER, CONTINUE, REPLAY, TIME_LIMIT.
- Every transition cancels obsolete timers, event listeners and audio callbacks. Guard against double taps, stale recording promises and duplicate stop events.
- Keep a 7-minute stage budget from Start, including learner interaction. Reserve final-check time by allowing skips and optional review; do not automatically answer checks. On timeout show a simple restart prompt, reset the entire stage to the beginning and clear clips. The brief's “lapse” is not precisely defined; treat it as explicit timeout, not every brief tab switch. Pause media and end active recording when page hidden; resume via user action and retain elapsed stage budget.
- Replay always returns to S00 and clears attempts, visited stops, timers, recordings and media playback positions. No hidden partial replay except review playback.
- A host integration callback for completion may be provided, but must not include audio or speech data. Do not fabricate a host SDK.

## 10. Project structure (adapt to existing repository)

```text
index.html
src/
  main.js
  content.js             # dialogue, scenes, stops, questions, hints
  state-machine.js
  scene-player.js        # video or layered animation adapter
  recorder.js            # permission, capture, cleanup
  review-player.js
  ui.js
  styles.css
assets/
  backgrounds/
  characters/ananya/
  characters/meera/
  video/
  audio/ananya/
  audio/meera/
  audio/ui/
  fonts/
ASSETS.md
README.md
BUILD.md
```

Use vanilla HTML/CSS/JS modules by default unless an existing stack is already established. No CDN dependencies; bundle assets locally. Run through a local HTTP server rather than file:// for modules and microphone behavior. No remote API keys. Keep manifest paths relative and case-correct. Preload initial scene and first voice lines, lazy-load later media, and handle missing/failed assets without blank screens.

## 11. Asset checklist

| Asset | Requirement |
|---|---|
| Corridor backgrounds | Original visual style; Room 2 wide, conversation framing, Reception sign/Accounts direction, rear walking corridor |
| Ananya | Transparent full-body idle, look left/right, wave, confused, speak, nod, smile, walk front/side/back, optional mouth frames |
| Meera | Green kurta, long braid, notebook and cloth bag; idle, approach, fast talk/vague point, clear point, smile, walk rear/side, optional mouth frames |
| Video alternative | Same scenes as above, segmented at four learner stops, separate speaker audio tracks or muted Ananya variants |
| Voice | Four Ananya model lines and four Meera lines exactly as specified; fast and slow Meera delivery clearly distinguishable |
| UI | Mic icon, progress ring, speech bubble, hint strip, subtitle panel, audio controls, question options, feedback |
| Audio | Optional ambience and subtle UI feedback; no background speech during capture |

Do not use a storyboard collage as a scene background or crop its embedded text/UI into production art. If only still art exists, deliver a functional animatic using available layers and clearly document limitations. If no VO exists, use visible subtitles and timed development playback; do not claim actual VO or lip sync is complete. Do not generate new character assets without maintaining identity. ASSETS.md must report exact paths, availability and missing production assets.

## 12. Accessibility and responsive behavior

- Keyboard-operable controls, visible focus, semantic buttons and radio-like answer choices.
- Touch targets at least 44 CSS px, readable text and adequate contrast. No color-only feedback.
- Accessible status announcements for recording start/end and check feedback; avoid announcing every countdown tick.
- Captions available throughout model playback. Silent/permission-denied path remains fully completable.
- Use viewport-safe positioning, avoid clipping at 1280×720, 1920×1080 and mobile landscape; support browser zoom and reduced motion.
- Do not auto-play audio before user gesture. Prevent simultaneous dialogue, review audio and recording.

## 13. Definition of done / verification

- [ ] Ananya remains purple throughout, Meera green; correct speaker/bubble ownership and exact dialogue.
- [ ] Guided round pauses exactly three times and plays all four Ananya model lines.
- [ ] Independent round pauses exactly four times, shows no hints and plays no Ananya model audio or answer subtitles.
- [ ] Mic ring transitions correctly from five to eight seconds; Done and Skip work; recording ends on time.
- [ ] No microphone tracks remain active on exit, replay, hidden page or completed recording.
- [ ] Local review plays clips in sequence; denied permission, missing clip, empty clip and unsupported MediaRecorder do not block completion.
- [ ] Both questions have exact choices, correct feedback, first-wrong hint, second-wrong reveal, and Continue.
- [ ] Replay clears state and restarts; timeout works; rapid clicks cannot double-advance.
- [ ] Media failures have a graceful fallback; no console errors or broken asset requests for supplied assets.
- [ ] Full-screen layout has no overlap, cropping or overflow; keyboard and reduced-motion behavior verified.
- [ ] Inspect network activity: no audio uploads, remote services or speech evaluation.
- [ ] Test full flow with real microphone if available; separately test permission denied and no-mic cases. Report tests actually performed vs unverified.

## 14. Delivery instructions for Claude Code

1. Inspect repository, reference images and asset inventory. Identify gaps briefly, then implement without waiting for approval on reversible defaults.
2. Build the content manifest and state machine first, then scene player, recording/review adapter, UI and animation.
3. Implement the full guided and independent sequence, checks, replay, timeout and fallback paths. Avoid placeholder buttons with no behavior.
4. Run available lint/build/tests and browser smoke tests; use a fake recorder adapter for deterministic automated tests, never claim fake tests validate real microphone hardware.
5. Fix observed issues. Provide README with launch command, supported browsers, architecture, test results, known limitations and missing asset list. Keep BUILD.md and ASSETS.md current.
6. Final result must be playable, not just a plan or screen designs. If production artwork/video/voice is unavailable, provide the functional animatic and clearly disclose the limitation.

## 15. Copy-paste Claude Code execution prompt

> Read BUILD.md in full and inspect the attached original college-corridor reference, storyboard sheets and all assets in this repository. Act as a senior interactive HTML game developer and 2D animation engineer. Implement Meet Meera end-to-end as a polished, full-screen, responsive, offline-asset learning experience. Treat the original illustration and exact dialogue in BUILD.md as authoritative; storyboard panels are visual references only. Keep Ananya in purple and Meera in green. Implement deterministic scene playback with cinematic but subtle camera tracking, three guided mic pauses with reading hints, four independent mic pauses without hints or Ananya model audio, device-only recording and review, two comprehension checks with retry feedback, replay and the seven-minute limit. Use a data-driven state machine and a media adapter supporting supplied video or layered animatic fallback. Prioritize a complete functional flow over decorative complexity. Do not add speech scoring, backend recording uploads, external APIs or unnecessary libraries. Inspect available assets before selecting the implementation approach. Do not fabricate completed voiceover or animation if assets are missing. Implement now, run tests, fix defects, and document exact launch steps, asset gaps and verification results in README.md and ASSETS.md. Do not stop at a proposal.

# Stage 3 — Speak in the Gap
## BUILD.md | Claude Code implementation specification

Target: Audio + Interactive HTML, 10 ± 2 minutes. Build as the third stage of the existing experience, preserving Stage 1 and Stage 2 navigation, visual tokens and progress integration.

> **Changed for the shared lesson layout (December 2026).** The stage now uses the lesson kit in `shared/lesson/` like every other stage. Where this brief differs, these points win (details in `README.md`):
> - **Layout:** a header (back, three dots, title, Hint, Pause, Listen, stage timer), an instruction panel and a feedback bar. Every call screen is two white cards: the call (place, portrait, name, captions) on the left, what happens now (waveform, microphone and ring, players, self-check) on the right. The title, teaching and end cards stay over a picture.
> - **Buttons:** no Next, Continue, Start call or Finish inside the stage. Start on the title card (sound needs a tap), Done in a gap, the players, the self-check answers, the one retry, captions, and the end card's Play again and Continue remain. Every other screen moves on by itself when its sound ends or its words have been read.
> - **Self-check:** the three statements are answered "Yes" or "Not yet". The feedback rules and wording are unchanged and show in the feedback bar; the next call comes once the feedback has been read.
> - **Timers:** the 180-second call budget, its warning and the timeout card are replaced by one stage timer: 15 minutes (1.5 × the learning path's 10), from the first call to the end card; at 0 the whole stage starts again. The 5 + 3 second ring in each gap is unchanged.
> - **Hint:** on a retry, a gap missed the time before (silent, or answered "Not yet") offers its model line in the feedback bar.

## 1. Learning goals
- S-P2: Ask politely for an instruction to be repeated.
- L-P2: Hear one instruction, carry it out, and say back what was asked. This stage specifically rehearses verbal confirmation; do not add a separate scored placement game.
- Place words: just past, behind, in front of, across from.
- Conversation pattern: ask for what you missed → listen to clarification → say it back to check.
- The learner speaks as themselves, not as Ananya. All speech is rehearsal, not assessment.

## 2. Visual and interaction direction
Use the Stage 1 corridor illustration and Stage 2 storyboard as art references: warm Indian comic illustration, clean dark outlines, soft cel shading, warm cream surfaces, teal/blue accents, limited clutter. Use the generated Stage 3 storyboard as a visual guide, not as a flattened interactive image or the authoritative flow. It compresses some exchanges; implement all states below.

Full-screen 16:9 design, responsive to landscape tablets and desktop; portrait uses a centered safe layout without clipping. No website header, sidebar, stage number or screen number in the learner-facing conversation. Title only on introduction. Three progress dots: completed filled, current ring, future muted. One focus at a time. *(Now: the shared lesson header carries the stage title, the three dots (done green, current a long bar), Hint, Pause, Listen and the stage timer; still no stage or screen numbers.)*

Call-style interface shared across all three scenarios, including the two simulated face-to-face exchanges. Circular portrait centered near top, name/role below, sound waveform in center while the other person speaks. During gaps replace waveform with large microphone, circular countdown and small prompt. *(Now: the portrait and name sit in the left card; the waveform, then the microphone and countdown, in the right card; the prompt is in the instruction panel.)* No visible model-answer text before learner attempts. Use optional synchronized captions for speaker audio, with the same accessibility setting across calls; do not display answer hints in gaps. Keep backgrounds simple and subdued. Avoid realistic phone OS controls or a fake incoming call requiring an extra tap.

Portrait assets: A friendly Indian clinic receptionist wearing headset; B Indian shop supervisor in teal uniform shirt holding clipboard; C elderly Indian neighbour at gate. Use consistent portrait scale, lighting and outline weight. No full-body Ananya during calls. Intro/wrap may use Ananya and Meera from earlier stages if assets exist.

## 3. Complete screen-by-screen storyboard
These are logical UI states, not separate pages. Keep each call mounted and transition smoothly. Use 2 intro states, 8 states per exchange and 1 completion state (27 total). The optional retry loops back to the same call rather than adding another screen.

| Screen | State | Visual and interaction |
|---|---|---|
| 01 | Stage intro | Title Speak in the Gap. Narration: explain that conversations have turns. Start button. Optional earlier-stage characters. *(Now: Start plays the narration; the teaching card follows by itself.)* |
| 02 | Turn-taking teaching card | Three icons in sequence: Ask again → Listen → Say it back. Small visual examples for just past, behind, in front of, across from; Continue. Proposed introductory card, not a scored task. *(Now: no Continue; it moves on once read.)* |
| 03 | A: Clinic setup | Circular receptionist portrait, City Clinic; Start call. *(Now, for all three setups: no Start call; the call starts by itself once the setup has been read.)* |
| 04 | A: Opening | Waveform animates; play A.open once. |
| 05 | A: Gap 1 | Wave stops; auto-open mic, prompt Ask for the time again. |
| 06 | A: Clarification | Mic disappears; waveform resumes; play A.reply. |
| 07 | A: Gap 2 | Auto-open mic, prompt Say it back. |
| 08 | A: Confirmation | Play A.close; transition to review. |
| 09 | A: Review | Listen to your call, then Hear the model; playback sequence includes both gaps. *(Now, for all three reviews: both play by themselves, one after the other.)* |
| 10 | A: Self-check | Three checkboxes; supportive feedback; optional Try this call again once; Next. *(Now, for all three self-checks: three "Yes / Not yet" lines; no Next or Finish; the next call comes once the feedback has been read.)* |
| 11 | B: Shop setup | Supervisor portrait, clipboard, teal shirt; Start call. |
| 12 | B: Opening | Waveform; play B.open. |
| 13 | B: Gap 1 | Auto-open mic; Ask them to speak slowly. |
| 14 | B: Clarification | Waveform; play B.reply. |
| 15 | B: Gap 2 | Auto-open mic; Say it back. |
| 16 | B: Confirmation | Play B.close. |
| 17 | B: Review | Listen to your call, then Hear the model. |
| 18 | B: Self-check | Three checkboxes, feedback, optional one retry, Next. |
| 19 | C: Neighbour setup | Elderly neighbour portrait, gate and greenery; Start call. |
| 20 | C: Opening | Waveform; play C.open. |
| 21 | C: Gap 1 | Auto-open mic; Ask for the place you missed. |
| 22 | C: Clarification | Waveform; play C.reply. |
| 23 | C: Gap 2 | Auto-open mic; Say it back. |
| 24 | C: Confirmation | Play C.close. |
| 25 | C: Review | Listen to your call, then Hear the model. |
| 26 | C: Self-check | Three checkboxes, feedback, optional one retry, Finish. |
| 27 | Completion | Three filled dots; recap Ask → Listen → Check; Continue to host-defined next stage. No numeric score. |

## 4. Exact curriculum dialogue and model lines
Record separate clips for each utterance. Opening lines natural conversational pace; clarification deliberately clear, with pauses. Do not invent extra medical, workplace or travel facts.

### A — Clinic receptionist (phone)
- A.open: “Hello, this is City Clinic. Your appointment is on Thursday at ten-thirty with Doctor Rao, room fourteen.”
- Gap 1 prompt: “Ask for the time again.”
- A.reply: “Ten-thirty. Half past ten.”
- Gap 2 prompt: “Say it back.”
- A.close: “That's right. Please come ten minutes early.”
- A.model1: “Sorry, what time, please?”
- A.model2: “Thursday at ten-thirty, room fourteen. Thank you.”

### B — Shop supervisor
- B.open: “Put the boxes behind the counter and the bags in front of the door.”
- Gap 1 prompt: “Ask them to speak slowly.”
- B.reply: “The boxes, behind the counter. The bags, in front of the door.”
- Gap 2 prompt: “Say it back.”
- B.close: “Yes. Thank you.”
- B.model1: “Could you speak slowly, please?”
- B.model2: “The boxes behind the counter, the bags in front of the door.”

### C — Neighbour
- C.open: “The medical shop is just past the temple, across from the bank.”
- Gap 1 prompt: “Ask for the place you missed.”
- C.reply: “The temple. Just past the temple.”
- Gap 2 prompt: “Say it back.”
- C.close: “That's it.”
- C.model1: “Sorry, past the what?”
- C.model2: “Just past the temple, across from the bank. Thank you.”

Proposed intro narration: “A real conversation has turns. If you miss something, ask for it again. Listen, then say it back to check you understood.” Model voice is a separate learner-role voice, heard only in review. Confirmation lines are scripted, not recognition-based; the app must not imply it verified the learner's speech.

## 5. Runtime flow and state machine
```
INTRO → TEACH → SETUP
SETUP → OPENING → GAP_1 → REPLY → GAP_2 → CONFIRMATION
→ REVIEW_OWN → REVIEW_MODEL → SELF_CHECK
SELF_CHECK → SETUP (one optional retry) | NEXT_CALL | COMPLETE
TIMEOUT → SETUP (same call only)
```
Use a single data-driven call component and a reducer or explicit finite state machine. Data includes id, title, portrait, open, reply, close, two prompts, two model clips. State includes callIndex, attemptId, retryUsedByCall, completedCalls, phase, phaseStart, deadline, recordingStatus, gapClips, observedSilence, selfCheck, audioStatus, micStatus. All async callbacks carry attemptId and phase token. Cancel stale callbacks on exit. Never duplicate timers or audio. Prevent rapid double taps. Use actual audio ended events, not fixed guessed audio durations.

### Gap timing
- After speaker audio ends, wait a short visual transition (~200 ms), then start recording automatically if permission is available.
- Show 5-second ring starting when recording is ready. At 5 seconds switch to subtle 3-second grace indicator; hard stop at 8 seconds. No forced speech or correctness gating.
- Automatically continue on recording stop or timeout, including silence. No simultaneous speaker audio and mic recording. If permission pending, do not wait indefinitely; continue with nonrecording rehearsal fallback.
- Use monotonic deadlines and recompute remaining time on visibility changes; do not decrement counters based solely on setInterval. Stop mic and cancel audio on timeout or stage exit.
- Request permission through Start call user gesture, then auto-open mic at each gap. Explain recording purpose before requesting. Avoid repeated permission prompts. *(Now: there is no Start call button; permission is asked when the first call starts by itself, right after the setup screen has explained the recording.)*

### Call budget
Each call has a 180-second active attempt deadline. On lapse, stop audio/recorder, discard partial attempt and restart current call only; preserve completed calls. A voluntary retry is offered once per call; timeout resets are separate. Proposed handling: deadline runs from Start call through review/self-check, including background time after start; waiting at setup is excluded. Optional retries and lapses may extend total wall-clock duration beyond 10 minutes. Do not silently skip calls to enforce an invented global hard deadline. Target typical pacing: intro ~30s, each call ~2–3 min, wrap ~10s.

*(Replaced, December 2026: there is no per-call budget, warning or timeout card. The shared stage timer in the header allows 15 minutes (1.5 × the learning path's 10, `TIMING.stageLimitS` in `src/calls.js`, `?limit=<seconds>` for testing). It starts with the first call, stops while paused or hidden, and stops at the end card. At 0 the kit's "Time is up" pop-up stops sound and recording and its Start again restarts the whole stage from the title. The voluntary retry is unchanged.)*

## 6. Recording and playback engineering
Use navigator.mediaDevices.getUserMedia and MediaRecorder; negotiate MIME via isTypeSupported (e.g. webm/opus or mp4 where supported). Keep blobs in memory by default; no server, upload, analytics payload, transcription, speech recognition, or scoring. Revoke object URLs and stop media tracks on disposal. Prefer HTTPS or localhost; file:// microphone access may fail. Do not promise persistent recordings across reloads. Optional device persistence only if explicitly required by host, with clear deletion policy.

For each gap store blob, duration, status (recorded / silent / unavailable / error) and attempt ID. Silence is only a conservative local amplitude observation using Web Audio if available; use no semantic inference. If uncertain, do not classify as silent. A recording containing noise is not proof the learner spoke. Do not display a score. Handle recorder errors, permission denied, absent hardware, unsupported MIME, audio decode failure, and blocked autoplay. Allow practice to continue with visible neutral status and model playback even if own audio is unavailable.

Own-call playback queue: open → gap1 recording (or timed silent gap with neutral marker) → reply → gap2 recording (or timed silent gap) → close. Model queue: open → model1 → reply → model2 → close. The own-call and model controls must not play simultaneously. On new playback stop previous queue. Offer own-call first then model; enable self-check after review opportunity, with accessible fallback if audio fails. No forced replay loop. Retry clears current attempt clips and checkboxes; preserve completed calls and one-retry limit. Revoke replaced clip URLs. Final stage completion releases all recording resources.

## 7. Self-check and feedback (not scored)
After every exchange show: “Listen to your call. Now listen to the model.”

Checkboxes (unchecked initially):
- I said 'Sorry' or 'please'.
- I asked for what I missed.
- I said it back to check.

Feedback rules:
- All three ticked: “Well done. You asked, listened and checked.”
- If third not ticked: “Saying it back is the last step. It shows you understood.”
- If silence confidently observed in either gap: “That's OK. Listen to the model, then try this call again.” Show this as a separate supportive message; if retry already used, omit the retry button and allow Next.
- For other partial selections, use neutral encouragement (proposed: “Keep practising these three steps.”).
- Never disable Next because checkboxes are unchecked. No correctness marks, stars, score, or backend speech results. One optional retry only.
- *(Now: each statement is answered "Yes" or "Not yet" instead of ticked, since there is no Next button; "Not yet" counts as not ticked for the rules above. Feedback shows in the lesson's feedback bar: all three as praise, the others as a plain note, the silence message as a plain note when the self-check opens.)*

## 8. Animation and UI choreography
- Portrait entrance: 200–300 ms fade + scale 0.97→1; no aggressive bounce.
- Speaker phase: waveform driven by audio analyser when possible; fallback decorative animation only while playback actually runs. Optional portrait blink and subtle head motion if layered assets exist. Do not require lip-sync for static circular portraits.
- Gap phase: waveform fades out, prompt slides in 8 px, mic pulses gently; ring progresses continuously over 5 s, then grace indication. Prompt remains readable throughout.
- Reply/confirmation: return to same portrait and waveform without camera cuts. No panning during speech. Camera movement limited to mild setup transitions; keep UI fixed.
- Review: clear own-call/model playback states, play/pause controls, optional sequential turn indicator. Self-check ticks animate lightly; progress updates only when leaving a completed call.
- Reduced-motion setting: disable pulse, transforms and decorative animation; timer remains visible.
- No background music over dialogue. Optional subtle transition sounds, disabled when recording.

## 9. Component and file architecture
Inspect existing repository before changes. Adapt paths instead of replacing app architecture. Suggested structure:
```
stages/stage3/
  index.html          # standalone entry only if host has none
  stage3.css
  stage3.js           # controller/state machine
  calls.js            # exact dialogue and clip manifest
  audio.js            # playback queue + cancellation
  recorder.js         # permissions, recording, local blobs
  timer.js            # deadline logic
  assets/
    portraits/{clinic,shop,neighbour}.webp
    audio/{intro,A_open,A_reply,A_close,A_model1,A_model2,...}.mp3
  README.md
  ASSETS.md
```
Use existing framework if present; otherwise vanilla HTML/CSS/JS ES modules. No remote CDN or external fonts. Provide stage mount/unmount hooks and a completion event consistent with existing host, not an invented route. Keep asset paths configurable. Use SVG icons/CSS for microphone, waveform, timer, progress dots. Never use the full storyboard as UI. Extract/crop usable clean art only with permission and adequate resolution; otherwise use local illustrative placeholders and document replacement needs. Do not claim actual generated portraits or audio are included in this Markdown.

If production audio is missing, provide a clearly marked development fallback using available local speech synthesis or manual placeholder controls; speech synthesis may be unavailable/offline-inconsistent, so document that production requires bundled recorded clips. Avoid external TTS requests. Use a local dev server. No backend required for stage content or recordings.

## 10. Accessibility and QA acceptance criteria
- All 3 calls execute opening, gap1, reply, gap2, confirmation in order; every utterance and prompt matches source.
- 6 automatic recording gaps in a normal run; 5s visible primary timer + 3s grace; automatic continuation by 8s when recording starts normally.
- Own playback includes the learner's two clips in the right positions; model only after call, not during gaps.
- No upload or recognition network requests; test browser network panel. No recorded data in console logs.
- Denied mic, silence, unavailable APIs, audio failures and background tab changes do not deadlock.
- Timeout resets only active call; completed dots remain; one voluntary retry per call; no stacked event handlers.
- Self-check feedback matches rules; all selections optional; completion possible without recording.
- Keyboard-operable controls, visible focus, accessible labels/status, readable contrast, optional captions, no reliance solely on color; countdown announcements not every frame.
- Test desktop Chrome, Safari and mobile/tablet browsers supported by host, including autoplay and recorder differences. Test 16:9 and smaller screens; no clipped controls.
- Stage 1 and 2 remain functional. Validate all asset requests and report missing files. Do not claim tests passed unless actually executed.

## 11. Optimized Claude Code prompt (copy below)

Act as a senior frontend game developer, audio interaction engineer and learning experience designer. Read `stage 3 build.md` completely. Inspect the existing project, Stage 1 and 2 implementations, and available storyboard/reference assets before making changes. Treat the curriculum dialogue and runtime requirements in this file as authoritative; the visual storyboard is illustrative and may compress states.

Implement Stage 3 “Speak in the Gap” as a complete playable full-screen experience integrated with the existing app. Preserve the earlier stages and their navigation. Use the existing art system, warm Indian comic portraits, minimal call UI and three progress dots. Build a reusable data-driven call component for clinic, shop and neighbour; implement all 27 logical screen states, exact prompts and dialogue, automatic two-gap recording per call, 5-second ring plus 3-second grace, local-only audio blobs, own-call reconstruction, model playback, non-scored self-check, one optional retry and per-call timeout. Never score, transcribe or upload speech. Keep confirmation lines scripted and do not imply speech was verified.

Prioritize functional state transitions, audio/microphone lifecycle and accessibility over decorative animation. Use actual playback completion events, cancel stale work, enforce timers, clean media tracks and URLs, and handle permission and playback failures gracefully. Use local assets and no CDN; if assets are missing, implement an explicitly documented playable fallback without pretending it is production audio/art. Do not stop at a plan or static mockup. Implement, run locally, test normal and failure paths, fix issues and provide README.md and ASSETS.md with launch commands, asset manifest, limitations and actual test results. Reuse existing architecture rather than creating a parallel app. Do not alter stages 1 and 2 except for the minimum necessary integration.

## 12. Source and decisions
Source: user-provided Stage 3 curriculum row and earlier visual references. Curriculum references Ellii Functional English and Teach-This role-plays are retained as inspiration only; no external content was copied or independently verified. Intro teaching card, setup screens, exact component layout, fallback handling and 27-state decomposition are implementation proposals. The generated visual overview is not a complete state inventory. No production audio or portrait files are delivered by this Markdown itself.

# Stage 5 — Say It Another Way
## BUILD.md | Claude Code implementation specification

**Segment:** 7 | **Stage:** 5 | **Duration:** 9 ± 2 minutes | **Mode:** Interactive HTML + Audio

> **Built with the shared lesson layout (December 2026).** The stage now uses `shared/lesson/` (see its README): the lesson header (Back, one dot per part, title, Hint, Pause, Listen, one stage timer), the instruction panel, two white cards in the body (the conversation or the auto-rickshaw on the left, the replies or the response on the right) and the feedback bar. Screens move on by themselves: there is no Continue, Next or Try another way inside the stage. Wrong replies follow the shared two-try rule (Not quite with Hint, then Here it is). The per-part 180-second timers are replaced by one stage timer of 810 seconds (1.5 × 9 minutes) that restarts the whole stage at 0. The curriculum copy below is unchanged; where this brief names a button or timer that no longer exists, the change is noted in place and described in full in `README.md`.

## 1. Goal and scope

Build a complete playable, full-screen learning experience in which the learner discovers that repeating the same words more loudly is not the same as clarifying. The learner chooses better replies in two branching conversations, then rehearses an original response to an auto-rickshaw driver by speaking or typing. The activity is ungraded; no speech recognition, transcription, automated evaluation, or backend submission is permitted.

Learning outcomes:
- S-P2 (extended): When the other person does not understand you, say it another way.
- Use the five-point rephrase checklist, with speaking or typing options.
- Reinforce place words from Segment 7, particularly `just past` and useful landmarks/details.

Integrate this stage into the existing Stages 1–4 project. Inspect the existing navigation, design tokens, assets, audio engine and completion contract first; reuse rather than replace them. Do not modify earlier stage behavior. The curriculum text below is authoritative; additional implementation defaults are explicitly identified in section 12.

## 2. Visual direction

Use the existing warm Indian comic illustration style: clean dark outlines, warm cream surfaces, muted teal/navy controls, natural Indian everyday environments, expressive adult characters and subtle shading. Match the existing artwork exactly wherever supplied. Do not redraw or change the characters' clothing, hairstyle, identity or palette unnecessarily.

- Full-screen cinematic 16:9 design canvas; responsive fit on smaller screens, no browser-page aesthetic. Allow vertical scrolling within the chat or checklist only when necessary.
- One main action per view. Keep safe margins, large readable type, minimal decorative elements and clear touch targets (at least 44 CSS px).
- The stage title is in the lesson header. The header's three progress dots stand for Parts A, B and C; completed dots persist across part transitions.
- Establish each situation with a wide scene illustration before switching to a simple chat or response interface.
- Chat view: two cards. Left: circular portrait centered at top, conversation thread beneath. Right: the three stacked reply cards and the five points. The learner's selected reply moves into a right-aligned bubble; character reply enters from the left. No options remain active while dialogue is playing.
- No red failure overlays, score counters, stars or leaderboard. Use neutral coaching feedback and a distinct positive confirmation.
- Use existing artwork for delivery person, shopkeeper and auto-rickshaw. Actual artwork files have not been supplied in this brief; inspect the project and do not assume they exist at a particular path.

## 3. Teaching checklist (exact display copy)

Narrator: “Sometimes people don't understand you. Say it another way.”

| Icon | Display text | Teaching intent |
|---|---|---|
| Speech bubble | 1 Short, simple words | Use short, simple words. |
| Key | 2 Say the key word clearly | Emphasize the important word. |
| Map pin | 3 Add a place or detail | Add a landmark, place word or identifying detail. |
| Pointing finger | 4 Show or point | Show the item or point if you can. |
| Question mark | 5 Check: “Is that clear?” | Confirm understanding. |

Display all five rows with simple consistent icons. Narration plays after user interaction; provide an audio replay control. Start enables progression to Part A. In Part C, use the same checklist as an editable self-reflection list, not a required scoring rubric. In Part C the learner may not be able to show or point, so never require all boxes.

## 4. Screen-by-screen storyboard

The curriculum defines four principal screens (checklist, A, B, C). The following 18 logical states expand those screens into implementation-ready interactions; branch variants share components rather than requiring distinct HTML pages.

| State | Visual / camera | Interaction and audio | Transition |
|---|---|---|---|
| 01 Teaching | Checklist card, five icons, uncluttered, narrator beside it | Start; the narrator speaks | A intro, by itself |
| 02 A situation | Wide market scene, delivery person on phone | Situation card: You said: “My house is near the market.” The delivery person does not understand. | Chat opens by itself once read |
| 03 A question | Circular neutral portrait, chat bubbles | Play delivery person's opening; show 3 reply choices | Select one |
| 04 A selected reply | Same chat, selected card animates into learner bubble | Disable choices; play selected branch reply; switch expression | Branch result |
| 05 A wrong branch | Annoyed for a / confused for c | Not quite: exact branch-specific feedback in the bar; Hint | The other two replies stay open; a second wrong reply shows b (Here it is) |
| 06 A success | Happy portrait | That's it: positive feedback in the bar | Mark A complete; B intro, by itself |
| 07 B situation | Wide mobile shop, shopkeeper holding laptop charger | Situation: You said: “I want a charger.” She brings a laptop charger. | Chat opens by itself once read |
| 08 B question | Circular portrait, initial chat bubble, optional laptop charger thumbnail | Play “This one?”; three reply choices | Select one |
| 09 B selected reply | Selected card becomes learner bubble | Play branch audio; for b, show learner's phone via small illustration or gesture | Branch result |
| 10 B wrong branch | Annoyed for a / confused for c | Not quite: exact branch-specific feedback in the bar; Hint | The other two replies stay open; a second wrong reply shows b (Here it is) |
| 11 B success | Happy portrait; optional Type-C charger reveal if artwork exists | That's it: positive feedback in the bar | Mark B complete; C intro, by itself |
| 12 C situation | Wide auto-rickshaw scene, driver leaning out, question-mark bubble | Display prompt; driver says “Kahan? Where?” | Reveal input mode |
| 13 C response mode | Same scene, Speak / Type segmented control | Learner chooses input mode; checklist panel visible but not yet submitted | Speak or Type |
| 14 C Speak | Mic button, recording indicator, Done | Record original response; Done keeps it | Self-check, by itself |
| 15 C Type | Accessible text area and Send | Learner types original response; preserve draft when switching mode | Send: self-check |
| 16 C self-check | Five checklist rows with tick boxes, learner response preview (with local playback) | Learner independently ticks items used; no evaluation or required number | Done: model |
| 17 C model | Same driver art; model text and audio, checklist comparison | Hear/read exact model (Listen replays it); optionally replay own audio; no correctness marking | End card, by itself |
| 18 Completion | Minimal closing card, 3 completed progress indicators | Suggested closing copy: “Say it another way.” | Existing segment navigation |

### Animation and camera behavior

Use CSS transforms/opacity and existing animation utilities. Keep illustrated backgrounds static or use a gentle 2–3% push-in over 1.2 seconds on situation intros. Do not invent parallax layers from flattened art. Optional character blink or gesture only if separated sprites exist. Transition to chat with a 250 ms crossfade; portrait remains anchored in place. Move selected reply into chat in 250–350 ms using FLIP or a visually equivalent transform; then reveal NPC reply in 180–250 ms. Swap portraits with a short crossfade, never distort facial features. Scroll new bubbles into view without covering controls. Use a gentle pulse while mic is recording; stop animation immediately on stop. Respect prefers-reduced-motion with instant or short opacity transitions. All timing values here are design defaults, not curriculum mandates.

## 5. Part A — Delivery person (phone)

**Situation:** You said: “My house is near the market.” The delivery person does not understand.

**Character opening audio:** “Madam, I'm near the market. Where is your house?”

**Question:** What do you say now?

| Choice | Learner reply (exact) | NPC response (exact) | Expression | Feedback (exact) | Next action |
|---|---|---|---|---|---|
| a | Near the market, I told you! | I am at the market only! Which market? | Annoyed | Saying it louder doesn't help. Add a place or a detail. | Try another way |
| b | The vegetable market. My house is just past the temple. Blue gate. Is that clear? | OK, I can see the temple. Blue gate. I'm coming. | Happy | Yes. You used a landmark, a detail and a check. | Next |
| c | It's there only, you know. | Sorry, I don't know this area. | Confused | 'There' and 'you know' don't tell him anything. Use a landmark. | Try another way |

Correct path: b. Do not reveal the correct option before the learner selects. Wrong choices do not affect a score. *As built (shared two-try rule):* after a first wrong reply the other two stay open and Hint lights up checklist point 3; choosing again replaces the abandoned branch in the chat. After a second wrong reply, b is shown (Here it is, dashed green) and played in the chat, and the stage moves on. The stage timer keeps running.

## 6. Part B — Mobile shop

**Situation:** You said: “I want a charger.” She brings a laptop charger.

**Character opening audio:** “This one?”

The shopkeeper has short curly hair matching the provided scene illustration. The laptop charger should be recognizable as different from the phone charger. Do not replace it with a phone charger in the opening frame.

**Question:** What do you say now?

| Choice | Learner reply (exact) | NPC response (exact) | Expression | Feedback (exact) | Next action |
|---|---|---|---|---|---|
| a | Charger, charger! | Charger only, no? This is a charger. | Annoyed | Repeating the same word doesn't help. Say what kind of charger. | Try another way |
| b | A phone charger. For this phone. Type-C. | Ah, Type-C. Here. | Happy | Yes. Short words, the key word 'phone', and you showed it. | Next |
| c | No, not that. | Which phone? | Confused | Now say what you do want. | Try another way |

Correct path: b. The learner shows the phone as part of this choice: display a small phone illustration or a supplied gesture asset beside their chat bubble. Do not add a separate mandatory tap that the curriculum does not request. Retry behavior is identical to Part A.

## 7. Part C — Your turn: Auto-rickshaw driver

**Prompt:** You want to go to Gandhi Hospital. The driver does not understand. Say it another way.

**Driver audio:** “Kahan? Where?”

**Model (only after attempt and self-check):** “Gandhi Hospital. The big hospital. Near the bus stand. Is that clear?”

### Speak mode

- User taps microphone to request permission and start recording. Do not activate the mic automatically on entry.
- Use `getUserMedia({audio:true})` and `MediaRecorder`, with supported MIME type detection. Require a secure context (HTTPS or localhost).
- Provide clear recording state, elapsed time, Stop, Play and Re-record. Suggested configurable recording cap: 30 seconds; no countdown pressure required by curriculum.
- Allow the learner to use the recorded response without transcription or analysis. A recording's presence is not proof of language correctness or even speech.
- If permission is denied, unsupported, or recording fails, show a calm message and offer Type. Never trap the learner.
- Stop and release media tracks on completion, cancellation, part timeout, navigation away or component disposal. Guard stale permission promises with a session token.

### Type mode

- Multiline accessible text area with neutral placeholder: “Say it another way…” (suggested UI copy).
- Do not autocorrect the response, check keywords, grade grammar or compare with the model. Preserve original text, including punctuation.
- Retain the typed draft if switching modes. Recording and typing are alternatives; submitting one mode must not merge the other into the submitted response.
- Use an explicit action (as built: Send). If empty, offer a gentle prompt and an optional continue-to-model route rather than marking wrong (as built: a note in the bar; Send again with nothing goes on to the model).

### Self-check and model

After submission, show the same five checklist items with independent tick boxes. The learner ticks what they used. All combinations, including zero ticks, are valid. Do not infer ticks from recorded or typed content. Done (as built) reveals and plays the exact model. Display their typed text as plain text or provide local audio playback of their recording, and let them compare with the checklist. Model location details are fictional exercise content, not verified real-world directions.

## 8. Audio specification

Use locally bundled human-recorded audio where available. Keep NPC audio, narrator, model and optional UI sounds on one coordinated playback controller. Avoid simultaneous speech. Show subtitles matching dialogue and a replay button after playback. The curriculum does not require audio for learner reply cards; optionally provide an accessibility read-aloud action without submitting the choice. Do not record learner audio in A or B.

| Logical asset ID | Content |
|---|---|
| narrator_intro | Exact narrator line in section 3 |
| delivery_open | Part A opening |
| delivery_a / delivery_b / delivery_c | Exact NPC branch lines in section 5 |
| shop_open | Part B opening |
| shop_a / shop_b / shop_c | Exact NPC branch lines in section 6 |
| auto_open | Kahan? Where? |
| auto_model | Exact model in section 7 |

Use natural Indian English voices; mild annoyance/confusion, not mocking or aggressive. Optional feedback VO must use exact supplied text. Audio failure must not block progress: display exact subtitles and a continuation action. If recordings are missing, local browser speech synthesis may be a development fallback only if suitable offline voices exist; otherwise use text with a clearly documented missing audio asset. Do not claim a fully voiced production build without files.

## 9. Engineering architecture

Prefer existing stack and shared modules. If none exist, use vanilla HTML/CSS/ES modules. Suggested module layout (adapt to actual repository):

```text
src/stages/stage5/
  index.js           # mount/unmount, integration, state machine
  content.js         # exact checklist, dialogue, feedback, branch data
  stage5.css         # scoped styles
  views.js           # teaching, situation, chat, response, checklist
  audio.js           # shared audio adapter / playback queue
  recorder.js        # recording lifecycle and MIME handling
  storage.js         # local draft/recording and completion adapters
assets/stage5/
  scenes/
  portraits/
  icons/
  audio/
```

Represent choices as structured objects with `id`, `learnerText`, `npcText`, `portrait`, `feedback`, `next`, and `audioId`. Use text nodes rather than HTML interpolation for learner input. Keep `correctChoiceId` internal to content data, not visually exposed. Render using a single reusable branching chat component for A/B and a single checklist component for teaching/self-check.

### State machine

```text
TEACHING -> A_INTRO -> A_CHOICE -> A_REPLY -> A_RESULT
A_RESULT(wrong) -> A_CHOICE
A_RESULT(success) -> B_INTRO -> B_CHOICE -> B_REPLY -> B_RESULT
B_RESULT(wrong) -> B_CHOICE
B_RESULT(success) -> C_INTRO -> C_INPUT
C_INPUT <-> C_RECORDING / C_TYPING
C_INPUT(submit) -> C_CHECKLIST -> C_MODEL -> COMPLETE
PART_TIMEOUT -> reset only current part to its INTRO
```

State includes `part`, `view`, `selectedChoice`, `attemptCount`, `portrait`, `chatMessages`, `completedParts`, `partStartedAt`, `inputMode`, `typedDraft`, `recordingId`, `submittedResponse`, `checkedItems`, `audioStatus`, and `sessionId`. Do not persist volatile media objects in JSON. Centralize transitions; avoid duplicate timeouts, audio events and double-click transitions. Ignore callbacks from earlier sessions after reset or unmount.

### Timer and navigation

- *As built (shared lesson rules):* one stage timer in the header, 810 seconds (1.5 × the nine-minute target), kept in `TIMING.stageLimitS`. It starts at Part A's reply screen (the teaching card and Part A's opening are outside it), stops while paused or with the page hidden, and stops at the end card. At 0, "Time is up" and Start again restart the whole stage from the teaching card; nothing of the learner's is kept. This replaces the per-part 180-second budgets and part-only restarts.
- Pause stops the timer, all sound and every wait; a recording in progress is discarded and the microphone released. Do not keep recording in a hidden tab (hiding the page pauses).
- A and B follow the shared two-try rule (see section 5). Provide explicit navigation only through the lesson header and the end card; completion callback fires once when the end card appears after the C model.

### Local data and privacy

Recordings and typed responses remain on device only. Prefer in-memory session state and local Blob storage via IndexedDB if persistence is required; do not base64-encode audio into localStorage. Use the host project's existing local persistence/retention policy if available; otherwise keep responses session-local and delete superseded recordings or abandoned drafts. Revoke object URLs and close media tracks. No remote logging of learner text/audio, no analytics payload containing these responses, no transcription or scoring, no network calls for media processing. Do not claim cloud sync. Document any local persistence and deletion behavior in README.

## 10. Asset manifest

| Asset | Status from brief | Implementation notes |
|---|---|---|
| Delivery person at market on phone | Already made | Locate in existing project; wide scene |
| Shopkeeper holding laptop charger | Already made | Preserve short curly hair and charger |
| Auto-rickshaw with driver leaning out | Already made | Preserve scene composition |
| Delivery happy / annoyed / confused portraits | To make | Three matching face crops, same scale and angle |
| Shopkeeper happy / annoyed / confused portraits | Adapt existing | Match short curly hair and scene identity |
| Five checklist icons | To make | Speech bubble, key, pin, pointing finger, question mark |
| Neutral chat portraits | Not specified | Crop supplied scene art or use a suitable existing neutral portrait |
| Phone prop and Type-C charger prop | Optional | Use supplied art if available; simple inline icon fallback |
| Voiceover files | Not supplied in brief | Manifest above; use exact script |

Prefer transparent PNG/WebP portraits, SVG icons, optimized WebP scene backgrounds, and locally playable audio formats. Keep faces consistent across all expression variants. Do not fetch stock artwork or generate mismatched imagery automatically. Missing images should use clearly identifiable local development placeholders; record missing items in ASSETS.md and allow later asset replacement without logic changes.

## 11. Acceptance criteria / QA

- All 18 logical states reachable; A and B each exercise all three branches with exact reply, portrait and feedback mapping.
- Wrong choice: Not quite and Hint, the other replies stay open; a second wrong choice shows b; correct choice moves on by itself; options cannot be double-submitted.
- A and B do not record microphone input. B correct branch visibly shows a phone.
- C driver audio plays; Speak/Type can be switched, recording can be stopped (Done) and played back, permission denial offers typing, typed draft preserved on mode switch.
- Model hidden before response/self-check; all checklist combinations accepted; no automated grade or speech/text analysis.
- As built: the stage timer restarts the whole stage at 0; a retry does not reset it. Test time-up during recording, NPC audio, and model playback, and Pause during each.
- Previously completed parts and earlier stages remain intact. Repeated mounting/unmounting creates no duplicate listeners or audio overlap.
- Keyboard focus, Enter/Space controls, visible focus, accessible labels, reduced motion, contrast and responsive touch targets work.
- No learner data leaves device; inspect network traffic and cleanup behavior. Test unsupported recording APIs and missing assets/audio.
- Test desktop and mobile portrait/landscape; ensure long reply b is fully readable and not clipped.
- Verify stage completion callback fires exactly once. Run existing tests/build; add automated tests where the project supports them and record any manual checks not performed.

## 12. Explicit implementation decisions / unresolved dependencies

- Four curriculum screens are expanded into 18 logical states for implementation clarity, not extra mandatory lessons.
- Three progress indicators, neutral starting portraits, animation timings, 30-second recording cap and completion copy are proposed UI defaults, not exact curriculum requirements. (The introduction Continue buttons were removed with the shared lesson layout: situations move on by themselves.)
- The brief specifies no two-attempt answer reveal for this stage; the shared lesson layout now applies one to every stage (first wrong: Not quite and Hint; second wrong: Here it is with b).
- A/B exact feedback is displayed after NPC response. C model is after self-check, never a scored answer.
- A blank-response model route is a proposed accessibility fallback; do not present it as a curriculum rule.
- Actual source art, audio, existing repository architecture and navigation interface need inspection. No claim is made that those files were verified or that the experience has already been implemented.

## 13. Optimized Claude Code prompt

Copy the following into Claude Code with this Markdown and reference assets in the project folder:

> Act as a senior frontend game developer, interactive learning designer, 2D animation engineer and audio interaction engineer. Read `stage 5.md` completely. Inspect the existing repository, Stage 1–4 implementations, shared design tokens, navigation, illustrations, portraits and audio before making changes. Treat this Markdown as the authoritative Stage 5 curriculum and interaction specification.
>
> Implement Stage 5 — Say It Another Way as a complete playable full-screen HTML experience. Reuse the existing framework, components and style system; preserve earlier stage functionality. Build a data-driven branching conversation engine for Parts A and B, with exact learner choices, NPC responses, portrait changes, feedback and retry behavior. Build Part C with accessible Speak/Type modes, device-only recording and draft storage, self-check and exact model playback. Use the five checklist icons and preserve all supplied character artwork and styling. Match the warm Indian comic illustration style. Keep the experience uncluttered, with one primary action at a time.
>
> Implement coordinated audio, animation, part-local 180-second timers, cleanup on navigation, input permission/error handling, keyboard and touch accessibility, and reduced-motion support. Never upload, transcribe, grade or automatically evaluate learner responses. Never introduce scoring. Do not change the curriculum dialogue or invent mandatory tasks. Use configurable defaults for implementation decisions documented in section 12.
>
> Locate and reuse existing scene illustrations and portraits. Where assets are missing, implement clearly documented functional local fallbacks rather than blocking the experience. Do not invent external dependencies or claim missing production artwork/VO is complete. Keep content and asset mappings separate from view logic.
>
> Deliver working code, not just a plan or a static prototype. Run the existing build and tests, test every branch and timeout, fix discovered regressions, and update README.md and ASSETS.md with launch steps, actual asset paths, missing assets, local data retention and verification results. If any check cannot be performed, explicitly report it. Provide a concise final implementation summary listing changed files, test results and remaining blockers.

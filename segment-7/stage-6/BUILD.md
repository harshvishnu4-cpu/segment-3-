# Stage 06 — Join Your Ideas: and, but, because

> **Changed by the shared lesson layout (December 2026).** The stage now uses the lesson kit in `shared/lesson/` (see its README and this stage's README). Where this brief says otherwise, the kit wins:
> - **Layout:** the kit's header (back, progress dots, title, Hint, Pause, Listen, timer), instruction panel and feedback bar; question screens are two white cards (visual left, answers right). The meaning tags are white option cards with a small coloured icon, not coloured blocks.
> - **No Next or Continue inside the stage.** Start stays on the teaching card; Sana's message plays after it and the words become choosable when it ends; settled checks and answers move on after `readTime`; after a recording, **Done** brings the model by itself and the card moves on once it has been heard. "Hear a model", "Mine is like the model" and "Go on" are gone; Play mine and one Try again stay. "Practise aloud" is now Done after saying it aloud.
> - **Wrong tries:** first wrong is "Not quite" and the Hint button (the hint and the place to look come from it); second wrong is "Here it is" with the answer.
> - **Time:** one stage timer of 12 minutes (1.5 × the 8 minutes on the learning path), shown in the header, replaces the Task 1 (3 min) and Task 2 (5 min) limits below. At 0 the whole stage starts again; there is no "restart this task / continue" card. Pause stops the timer, the sound and any recording (discarded).

## Developer brief
Build a standalone, mobile-first interactive HTML learning activity for Segment 7. Duration: 8 ± 2 minutes. This is a listening, word-discovery and speaking experience, not a writing exercise. Learning objectives: G-P3, G-T1 reinforcement; rephrase ideas using basic conjunctions. Ungraded.

## 1. Experience and visual direction
- Use the existing course character art for Sana and the established visual theme. Do not redesign her. Use a clean, immersive full-screen interface with a phone voice-message simulation, then dedicated speaking cards.
- Show one interaction at a time. No browser-like navigation, scores, lives, leaderboard or unnecessary decoration.
- Use green `#25834D` with plus icon for **and / Add**, orange `#B75B16` with two-way arrow for **but / Different**, blue `#2464A8` with question icon for **because / Reason**. Use labels and icons as well as colour; ensure contrast.
- Suggested transitions: 180–250 ms fade/slide; respect reduced motion. Never animate text while learners are reading.

## 2. Screen flow

```mermaid
flowchart TD
 A[Teaching popup] --> B[Sana voice message]
 B --> C[Highlight four words]
 C --> D[Classify each word]
 D --> E[Speaking card 1]
 E --> F[Speaking card 2]
 F --> G[Speaking card 3]
 G --> H[Speaking card 4]
 H --> I[Complete stage 6]
```

### Screen 1 — Teaching popup
Narrator: “and, but, because. Three small words that join your ideas.”

| Word | Meaning | Example |
|---|---|---|
| and | Add one more thing | I asked, and she helped me. |
| but | Show a different or opposite idea | I asked, but she spoke too fast. |
| because | Give the reason | I asked again because I didn't understand. |

Show three compact coloured cards with icons, examples and optional replay audio. Explain that joining ideas can make a message clearer. CTA: **Start**. Keep popup dismissible through the CTA; no forced audio wait. Start Task 1 timer when the voice-message screen opens.

### Screen 2 — Listen to Sana
Phone-style header: Sana's existing avatar and name. Voice message bubble with play/pause, replay and playback progress. Display the transcript below it. Audio must be user-initiated and must not overlap narration or model clips.

**Sana VO / exact transcript:** “Hi! I reached the bus stand at eight, but the bus was late. I waited and waited. I took an auto because I didn't want to be late. I reached on time, and I was so happy!”

Instruction: **Find the 4 joining words in Sana's message. What does each one do?**

### Screen 3 — Highlight words
- Render transcript as individually addressable word tokens, preserving punctuation and spaces. Use pointer events for touch swipe highlighting; also support tap/click and keyboard selection. Do not use native browser text selection as the sole mechanism.
- Initially all tokens look neutral; do not pre-colour the target words. A selected token gains a neutral underline/highlight. Tap again to deselect. Show selected count and a Check button; prevent selecting more than four at once, with a neutral prompt to deselect first.
- Correct occurrences, in order: `but` after eight; `and` in waited and waited; `because` after auto; `and` after time. Both and occurrences need separate IDs. Do not use substring matching.
- On a correct check: “Yes, 4 joining words.” Proceed to classification. First incorrect submission: neutral retry, no hint. Second incorrect submission: show answer and reason, then allow progression. After the first wrong submission display a hint for the next try (e.g. “There is one more. Look in the last sentence.” only if the final and is missing; otherwise point to the relevant sentence).
- Preserve correctly selected tokens on retry. Never trap the learner.

### Screen 4 — Classify the four words
Focus one highlighted occurrence at a time, displaying its sentence and three tappable meaning tags: Add, Different, Reason. Keep the word neutral until classification so colour does not reveal the answer. After resolution apply the matching colour tag to the word. Progress through all four.

| Occurrence | Correct tag | Feedback |
|---|---|---|
| but | Different | Different: she was there, but the bus was late. |
| and (waited) | Add | Add: one more thing — she kept waiting. |
| because | Reason | Reason: why did she take an auto? |
| and (happy) | Add | Add: one more thing. |

First wrong answer: neutral retry; reveal hint for the next attempt: “Ask: is it one more thing, a different idea, or a reason?” Second wrong: reveal correct tag and explanation. Continue always available after resolution. Task 1 maximum: 3 min across listening, highlighting and tagging; on expiry restart Task 1, clearing its selections and attempts only, with a restart explanation. Do not auto-loop; offer explicit restart and an ungraded continue option to avoid trapping the learner.

## 3. Task 2 — Speaking (four independent screens)
Instruction: **Say the two ideas as one sentence.** Show four progress dots (current, completed, pending). One card per screen, two short sentences, a large microphone button and recording status. No answer word chip before first attempt.

| Card | Sentence A | Sentence B | Model audio / text |
|---|---|---|---|
| 1 | The shop is open. | The owner is not there. | The shop is open, but the owner is not there. |
| 2 | I missed the bus. | I woke up late. | I missed the bus because I woke up late. |
| 3 | I have a pen. | I have a notebook. | I have a pen and a notebook. |
| 4 | I called her. | She didn't answer. | I called her, but she didn't answer. |

For each card:
1. Read the two ideas; optionally play prompt audio.
2. Tap mic to request permission and start recording. Show elapsed duration, stop button and recording indicator; suggested clip cap 30 seconds. Stop on cap or user action.
3. Enable **Play mine** and **Hear a model**. Model plays only when requested; display model sentence after it is requested.
4. Ask “Did you use the same joining word?” with **Mine is like the model** and **Try again** (one retry). Explain that other correct answers are possible; for card 2, “I woke up late, so I missed the bus” is also fine. No speech recognition or scoring.
5. Retry replaces prior clip; after retry, allow continuation regardless of self-assessment. Advance dot and screen. If permission is denied or recording unavailable, provide **Practise aloud** followed by model and self-check; do not block progress.

Task 2 timer: 5 min for all four cards including comparison. On lapse, restart Task 2 only (clear current run's recordings and progress, retain Task 1 completion), with explicit restart and a continue option to avoid trapping learners. Pause timers while the tab is hidden or permission dialog is pending; use elapsed active time. No visible countdown required.

## 4. Development architecture
Suggested directory (standalone, no Stage 7 dependency):
```
stage-06/
  index.html
  styles.css
  app.js
  content.js
  audio.js
  recorder.js
  assets/images/sana.webp
  assets/audio/teach-intro.mp3
  assets/audio/sana-voice.mp3
  assets/audio/model-01.mp3 ... model-04.mp3
```
Use vanilla HTML/CSS/JS, CSS custom properties, no external runtime/CDN required. Run from localhost or HTTPS for microphone permission. Use actual supplied local audio, not fabricated asset paths assumed to exist. If audio assets are missing, render transcript and model text, provide a clear audio-unavailable state.

State machine: `teach → listen → highlight → classify → speak → review → complete`. State fields: `task1Elapsed`, `task2Elapsed`, `selectedTokenIds`, `highlightAttempts`, `tagIndex`, `tagAttemptsById`, `tagResults`, `cardIndex`, `retryUsed`, `recordingState`, `completedCards`. Keep timers/audio/recorder effects separate from rendering. Lock double transitions and clean up event listeners, streams and object URLs. Use a single audio controller. Persist non-sensitive progress in stage-specific local storage if desired; use IndexedDB for recorded blobs only if persistence is required. Otherwise keep clips in memory. Never transmit clips or transcripts, no analytics payload containing learner content. Delete clips when restarting/completing unless explicit local retention is required. No backend or grading.

Completion: simple positive acknowledgement and **Continue** invoking host callback `onStageComplete({stage:6, completed:true})` if available; otherwise show local completion. Do not show the Room 12 story end card here.

## 5. QA / acceptance
- Exactly four occurrence IDs including both instances of and; punctuation does not affect selection.
- Swipe, tap and keyboard selection work; page scroll remains usable.
- Feedback sequence, classification order and timer reset behaviour work independently.
- Record/stop/play/retry works; denial, missing API, missing audio and interrupted recording have non-blocking fallbacks.
- No speech scoring, network upload, or microphone active after leaving a card.
- Four speaking dots reflect state, not scores; final completion fires once.
- Layout supports small phones, landscape and desktop; accessible buttons, visible focus and live status messages.

## 6. Implementation assumptions
The supplied brief does not include the actual avatar/audio files, host integration contract or exact timer-lapse UI. The asset paths, active-time policy, restart/continue choice, clip cap and visual hex colours above are proposed implementation defaults. Use the existing course design system and host contract where available. The 8-minute total is the combined task budgets; teaching is brief and fits the ±2 minute allowance.

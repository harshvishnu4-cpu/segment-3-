# Flow — states and transitions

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

The flow is a pure state machine in `src/core/stateMachine.js`.
`transition(state, event)` returns a new state for a valid event and the same
object for anything else, so early, repeated or rapid input is simply ignored.

## State

| Field | Meaning |
| --- | --- |
| `phase` | one of the ten phases below |
| `situation` | 0 bus, 1 market, 2 phone |
| `choice` | `'ask'` or `'guess'` for the current situation |
| `completed` | situations completed = filled dots (0–3) |
| `introReady` | Start unlocked |
| `clearDone` | clear reply finished for the current situation |
| `wrapReady` | wrap Continue unlocked |
| `completionEmitted` | host event already fired (survives Play again) |

## Phases

```
intro ──START──▶ context ──CONTEXT_DONE──▶ listening ──LISTEN_DONE──▶ decision
                    ▲                                                    │ CHOOSE(ask | guess)
                    │                                                    ▼
                    │                                                 feedback
                    │                                                    │ FEEDBACK_DONE (by itself)
                    │                                                    ▼
                    │                                                 rehearsal
                    │                                                    │ REHEARSAL_DONE (Done, or by itself after a recording)
                    │                                                    ▼
                    │  situation < 3                                clearResponse ── CLEAR_DONE fills the dot
                    └────TRANSITION_DONE──── transition ◀──NEXT──────────┘ (by itself)
                                                 │ after situation 3
                                                 ▼
                                               wrap ──WRAP_CONTINUE (by itself)──▶ complete ──RESTART──▶ intro
```

The screen is the shared lesson layout (header with the dots, Hint, Pause,
Listen and the timer; instruction panel; feedback bar). “Moves on by itself”
means 1.2 s after the line ends (`TIMING.afterLineMs`), or, when nothing can
play, once the words have had time to be read (`readTime`). Every such wait
holds while the stage is paused.

| Phase | On screen | Audio | Leaves when |
| --- | --- | --- | --- |
| `intro` | The opening scene (shared lesson kit): the narrator big on the left, the bus picture in a white frame on the right, her words under it with the word being said marked; 3 grey dots, no instruction. If the browser needs a gesture first, Start is under the picture. | `intro-1`, `intro-2` | narration ends → `INTRO_NARRATION_DONE`; she slides away and the bus picture zooms into the stage → `START` by itself (no Start button after her, no launch cover) |
| `context` | Scene, narrator over the blurred scene, caption “Listen to the situation…”. No instruction. | `<id>-context` | audio ends → `CONTEXT_DONE` |
| `listening` | Same scene, caption “Listen to the conductor…”. No instruction. | `<id>-unclear` | audio ends → `LISTEN_DONE` |
| `decision` | Question screen (Communication design 266:1866, from 22 December 2026): the question bar (“Do you guess, or ask?”) across the column, the whole scene big in the middle under it, and the answer card over the picture's foot (“Tap to select an option.”, then options A “Ask again.” and B “Guess.” side by side). The stage timer starts here. Listen replays the unclear line. | none (waits) | `CHOOSE` |
| `feedback` | Same two cards with the choice marked; “That’s it!” (green badge) or “Not quite” (amber badge) in the toast at the top; the narrator says it. After a guess the Hint button appears. | `feedback-ask` or `feedback-guess` | moves on by itself → `FEEDBACK_DONE` |
| `rehearsal` | Grid G1 again: the question card says “Say it: “Sorry, could you say that again?”” and holds the mic, its status line, “Hear my try” (after a recording) and Done; the scene card shows the phrase bubble. Reply still hidden. | `phone-ask-again` on the phone, else none | Done → `REHEARSAL_DONE`, or by itself 4 s after a recording (1.2 s after “Hear my try”); the recording is discarded |
| `clearResponse` | Reply bubble revealed. No instruction, no button. | `<id>-clear` | audio ends → `CLEAR_DONE` (dot fills); moves on by itself → `NEXT` (launch cover) |
| `transition` | Short fade (near-instant with reduced motion). | none | timer → `TRANSITION_DONE` → next `context`, or `wrap` after situation 3 |
| `wrap` | Narrator, phrase, 3 green dots. The stage timer stops. | `wrap` | narration ends → `WRAP_NARRATION_DONE`; moves on by itself → `WRAP_CONTINUE` |
| `complete` | “Well done!” card with “Learning path” and “Play again”. `activityComplete` fired once. | none | Play again → `RESTART` (event is not fired again) |

## Both branches

Ask again and Guess differ in the feedback line and colour, and Guess counts as
the wrong try: “Not quite” in amber (never red, never a cross) and the Hint
button. Both then go to the same rehearsal, and neither changes progress.

## Guards worth knowing

- `START` needs `introReady`; `CHOOSE` only works in `decision`; `NEXT` needs
  `clearDone`; `WRAP_CONTINUE` needs `wrapReady`. The controller sends `NEXT` and
  `WRAP_CONTINUE` itself once the line has ended.
- `CLEAR_DONE` is accepted once per situation, so replaying the clear reply
  cannot add progress.
- `completionEmitted` is carried through `RESTART`, so the host event fires
  once per page load.

## Listen, Hint, Pause, missing audio

- **Listen** (header) plays the current screen's line again; on the question it
  plays the unclear line. A screen waiting to move on waits again after it. It is
  greyed out while recording, during the fade and on the last card.
- **Hint** (header, after a guess). On the feedback: the unclear line plays again,
  “Ask again” glows, and the hint is in the bar (“Hint …”); the screen then moves
  on to the practice. While practising: the phrase bubble glows and the bar says
  what to say.
- **Pause** (header, or leaving the tab) stops the sound, any recording, the
  timer and every wait. Resume plays the interrupted line from its start.
- If a clip has no recorded file, the development fallback voice plays and a
  labelled notice offers **Skip audio**. If nothing can play at all, a notice says
  so and the words stay up long enough to read; the flow never waits for a button.

## Timer

The kit's stage timer in the header: 15 minutes (`TIMING.stageLimitS`, 1.5 × the
10 minutes on the learning path; `?limit=<seconds>` for testing). It starts at the
first `decision` and stops at `wrap`. At 0, “Time is up” → “Start again” restarts
the whole stage (`GOTO intro`); “Start again” in the Pause pop-up does the same.
The old inactivity nudge is gone (the `IdleTimer` module stays for its unit tests).

## Dev hooks

The screens menu is gone. `window.askAgain.jump(id)` (ids `intro`, `0`, `1`, `2`,
`wrap`) sends `GOTO` with the target, which works from any phase: it stops audio
and recording and restarts that screen from its first step. Jumping to situation
N shows the earlier dots as done so the progress matches the screen; jumping to
the wrap-up shows all three. `window.askAgain.screen()` says where the stage is,
in the same ids. `completionEmitted` is preserved, so the host event still fires
at most once per page load.

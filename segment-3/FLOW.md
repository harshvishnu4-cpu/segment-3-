# Flow — states and transitions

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
                    │                                                    │ FEEDBACK_DONE
                    │                                                    ▼
                    │                                                 rehearsal
                    │                                                    │ REHEARSAL_DONE (Done)
                    │                                                    ▼
                    │  situation < 3                                clearResponse ── CLEAR_DONE fills the dot
                    └────TRANSITION_DONE──── transition ◀──NEXT──────────┘ (Next / Continue)
                                                 │ after situation 3
                                                 ▼
                                               wrap ──WRAP_CONTINUE──▶ complete ──RESTART──▶ intro
```

| Phase | On screen | Audio | Leaves when |
| --- | --- | --- | --- |
| `intro` | Narrator, 3 empty dots, Start locked. Phrase bubble appears when `intro-2` starts. If the browser needs a gesture first, a “Tap to listen” button is shown. | `intro-1`, `intro-2` | narration ends → `INTRO_NARRATION_DONE` unlocks Start; Start → `START` |
| `context` | Scene and characters, “Listen to the situation…”. Choices and reply hidden. | `<id>-context` | audio ends → `CONTEXT_DONE` |
| `listening` | Same scene, “Listen to the conductor…”. Choices and reply hidden. Speaker button visible but disabled. | `<id>-unclear` | audio ends → `LISTEN_DONE` |
| `decision` | “Do you guess, or ask?” and two equal buttons. Speaker replays the unclear line. | none (waits) | `CHOOSE` |
| `feedback` | Feedback pill for the chosen branch. | `feedback-ask` or `feedback-guess` | audio ends → `FEEDBACK_DONE` |
| `rehearsal` | Phrase bubble, mic button, status line, Done. Reply still hidden. | none (waits) | Done → `REHEARSAL_DONE` (recording is stopped and discarded) |
| `clearResponse` | Reply bubble revealed, Next locked. | `<id>-clear` | audio ends → `CLEAR_DONE` (dot fills, Next unlocks); Next/Continue → `NEXT` |
| `transition` | Short fade (near-instant with reduced motion). | none | timer → `TRANSITION_DONE` → next `context`, or `wrap` after situation 3 |
| `wrap` | Narrator, phrase, 3 filled dots, Continue locked. | `wrap` | narration ends → `WRAP_NARRATION_DONE`; Continue → `WRAP_CONTINUE` |
| `complete` | “Well done!” message. `activityComplete` fired once. | none | Replay button → `RESTART` (event is not fired again) |

## Both branches

Ask again and Guess differ only in the feedback line and pill colour. Both go
to the same rehearsal, and neither changes progress. The Guess pill is a
neutral lavender with an info icon, never a cross or red.

## Guards worth knowing

- `START` needs `introReady`; `CHOOSE` only works in `decision`; `NEXT` needs
  `clearDone`; `WRAP_CONTINUE` needs `wrapReady`.
- `CLEAR_DONE` is accepted once per situation, so replaying the clear reply
  cannot add progress.
- `completionEmitted` is carried through `RESTART`, so the host event fires
  once per page load.

## Replay, speaker, missing audio

- **Replay** (bottom left) restarts the audio of the current phase. Any new
  playback stops the previous one first. In `complete` it becomes Play again.
- **Speaker** (top right, decision only) replays just the unclear line.
- If a clip has no recorded file, the development fallback voice plays and a
  labelled notice offers **Skip audio**. If nothing can play at all, the notice
  offers **Continue without audio**. Either way the flow is never blocked.

## Inactivity

After 120 s without input on an actionable prompt (Start unlocked, decision,
rehearsal, Next unlocked, wrap Continue unlocked) the prompt is re-presented:
the controls pulse, and on intro and decision the prompt audio plays again.
Audio repeats at most twice per prompt; later timeouts only pulse. The timer
does not run during playback, recording, permission prompts or hidden tabs,
and nothing is ever marked wrong.

## Screens menu

The menu button (top left) lists Introduction, the three situations and Wrap-up.
Choosing one sends `GOTO` with the target, which works from any phase: it stops
audio and recording and restarts that screen from its first step. Jumping to
situation N shows the earlier dots as filled so the progress matches the screen;
jumping to Wrap-up shows all three. `completionEmitted` is preserved, so the
host event still fires at most once per page load.

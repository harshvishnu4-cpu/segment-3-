# Stage 3: Speak in the Gap (Segment 7)

Three short calls: a clinic receptionist on the phone, a shop supervisor, and a neighbour at her gate. In each one the other person speaks, leaves a gap, answers, leaves a second gap, and confirms. The learner speaks in the two gaps: first to ask for what they missed, then to say it back. Afterwards they hear their own call, hear a model, and answer three lines about themselves ("Yes" or "Not yet"). Nothing is scored.

The brief is `BUILD.md`. Asset status is in `ASSETS.md`.

**Current state:** fully playable. The three portraits and the place-word pictures come from the project's Drive folder. All voices are prototype text-to-speech clips, not production voiceover.

## Run it

Plain HTML, CSS and JavaScript. No build step, nothing loaded from the internet.

```bash
# in the repository root
python3 -m http.server 5173
```

Open <http://localhost:5173/segment-7/stage-3/>, or go through the learning path at <http://localhost:5173/segment-7/path.html>. The microphone needs `localhost` or HTTPS; from a `file://` page it will not open.

## How it is built

| File | Job |
|---|---|
| `src/calls.js` | Every word: the three calls as data, prompts, model lines, self-check text and feedback rules, and `TIMING` (the stage limit and the short beats). |
| `src/state-machine.js` | The single source of truth: `transition(session, event)`. Pure. |
| `src/main.js` | The controller. One frame loop; starts audio and recording when the session changes, and moves each screen on by itself when its sound or wait ends. |
| `src/audio.js` | One sound at a time, and a queue for playing a call back. A missing or blocked file becomes a timed text fallback (`readTime`). |
| `src/recorder.js` | Microphone permission, one recording per gap, clips in memory, the local loudness check. |
| `src/timer.js` | The stopwatch for a speaking turn (the 5 + 3 second ring), read from a monotonic clock. |
| `src/ui.js`, `styles.css` | The screen inside the lesson layout: the title, teaching and end cards over a picture, and the two cards of a call. |
| `src/levels.js` | Loudness of each bundled clip, for the waveform. Written by `tools/make-audio.mjs`. |
| `../../shared/lesson/` | The lesson kit every stage shares: header (back, three dots, title, Hint, Pause, Listen, timer), instruction panel, feedback bar, the Pause and "Time is up" pop-ups. |
| `../src/styles.css`, `../src/cover.js`, `../src/stages.js`, `../src/assets.js` | Shared with the other Segment 7 stages: buttons and cards, launch cover, learning-path progress, Stage 1's picture for the title screen. |

One controller and one screen play all three calls; nothing is duplicated per call.

Order of states:

```
INTRO (Start, then the narration) -> TEACH -> SETUP
SETUP (-> PERMISSION, first call only) -> OPENING -> GAP_1 -> REPLY -> GAP_2 -> CONFIRMATION
      -> REVIEW_OWN -> REVIEW_MODEL -> SELF_CHECK
SELF_CHECK -> SETUP (one optional retry) | next call | COMPLETE
RESTART (time is up, or "Start again" in the pause pop-up) -> INTRO
```

Every asynchronous step (a clip ending, the microphone opening, a recording closing, a playback queue finishing, a wait to move on) carries the attempt it belongs to. After a retry, restart or jump the attempt number changes, so a late callback is ignored.

### The screen (shared lesson layout)

The stage uses the lesson kit in `shared/lesson/` (see its README): navy frame, a header with three dots (one per call: done green, this call the long bar), the stage title, Hint, Pause, Listen and the stage timer, an instruction panel, and a feedback bar at the bottom.

- **Title, teaching card, end card:** a card over Stage 1's picture of Meera and Ananya. The narrator stands beside the title card.
- **Every call screen** is two white cards. Left, the call: the place (blurred), the round portrait, name and role, the captions button and, when on, the speaker's words. Right, what happens now: "The call starts in a moment" with the privacy line, the waveform while the other person speaks, the microphone with its ring and Done in your turn, the two players in the review, and the three self-check lines. The left card stays put for the whole call; only the right one changes. Under the portrait on the self-check are "Your call" and "The model" (hear either again) and "Try this call again" (once per call).
- **Instruction panel:** the prompt in each gap ("Ask for the time again."), "Listen to your call." and "Now listen to the model." in the review, the self-check question, and the microphone request. It is hidden while the call plays and on the title, teaching and end cards.
- **Feedback bar:** the self-check feedback, the silence message, the Hint, and on a retry a note that Hint is there.
- **No Next or Continue buttons.** The only buttons are Start on the title card (sound needs a tap), "Go on without the microphone" while the browser asks, Done in a turn, the players, the self-check answers, the one retry, captions, and the end card's Play again and Continue.

### A gap

1. The speaker's clip ends (its real `ended` event), the waveform leaves, and 200 ms later the microphone opens by itself.
2. When recording is ready, a blue ring fills over 5 seconds. Then a thin amber ring fills over 3 more ("A little more time"). At 8 seconds the gap ends by itself. This per-turn ring (`src/timer.js`) is part of the speaking task and is separate from the stage timer in the header.
3. **Done** ends the gap sooner. The brief does not ask for this button; without it a learner who has finished speaking would wait out the rest of the 8 seconds every time. After Done the call goes on by itself.
4. The recording is closed and the microphone released before the next clip plays, so the speaker and the microphone are never on together. Listen is greyed out in a turn for the same reason (and because hearing the line again is what the learner is meant to ask for).
5. If the microphone will not open within 2.5 seconds, or there is none, the same ring runs with "Say it aloud" and nothing is recorded.
6. **Hint** (on a retry only): a turn that was missed on the try before (measured silent, or answered "Not yet" in the self-check: the first two lines are about gap 1, the third about gap 2) shows Hint in the header. It makes the microphone glow and puts "You could say: “…”" with that turn's model line in the feedback bar. A first try never shows a model line before the learner has spoken, as the brief asks.

### Decisions where the brief left a choice

- **Layout:** the shared lesson layout (above), as in every other stage. The header has no stage or screen numbers; the dots show the three calls.
- **Moving on by itself:** the title card's narration plays after Start and the teaching card follows when it ends (1.2 s later); the teaching card and each call's setup screen stay up for `readTime` of their words (the kit's 2.6 to 9 seconds), then the call starts by itself. A line with no sound file, or one the browser will not play, is held for `readTime` of its words.
- **Permission** is asked for once, when the first call starts, after the setup screen has explained why. It no longer waits for a "Start call" tap (Chrome does not need one; Safari is untested). "Go on without the microphone" is offered while the browser's prompt is open. If the prompt is answered after that, the stage stays in rehearsal mode until it is reloaded.
- **Review:** plays by itself: your call first, then the model, each after a short beat, and the self-check comes when the model ends. The player whose turn it is can be paused and played on; the other one is greyed out. On the self-check both can be heard again (a second tap stops one); starting one stops the other, and the self-check waits for it to finish before moving on.
- **Your call, played back:** a recorded gap plays your clip. A gap measured as silent shows "A quiet gap"; a gap with no recording shows "No recording here". Both are short timed markers.
- **Model lines are shown as text while they play** in the review, since that is after the attempt. Speaker lines are shown only with captions on (the button at the top right of the call card), or when a sound file is missing.
- **Silence:** while a gap records, the loudness of the input is watched locally. A gap is called silent only when that measurement is available and its loudest moment is very low. Noise, a failed measurement, or no microphone is never called silence, and nothing here judges what was said. The silence message ("That's OK. Listen to the model, then try this call again.") shows in the feedback bar when the self-check opens.
- **Self-check:** the brief's three checkboxes became three lines, each answered "Yes" or "Not yet", because there is no Next button to say "I have finished ticking". Once all three have an answer, the brief's feedback shows in the bar (all three "Yes": "Well done. You asked, listened and checked." as praise; otherwise the plain note "Saying it back is the last step…" or "Keep practising these three steps.") and the next call comes once it has been read (`readTime`). An answer can be changed until then; the wait starts again. "Not yet" is always a fine answer: nothing is scored, and the brief's rules are unchanged.
- **Time limit:** the stage timer in the header, 15 minutes (1.5 times the learning path's 10). It starts with the first call (after the title and the teaching card), stops while paused or hidden, and stops at the end card. At 0 the kit's "Time is up" pop-up offers Start again, which starts the whole stage again from the title (nothing from the run is kept; the stage saves no partial progress). This replaces the brief's 180 seconds per call, its "30 seconds left" note and its "Let's try this call again" card.
- **Pause** (the header button, or the page being hidden): all sound stops and a turn being recorded is thrown away. Resume plays the interrupted line again from its start, starts an interrupted turn again with its full time, and lets a review player carry on. Waits to move on hold while paused.
- **Listen** plays the current line again: the narration, the other person's line (the call then goes on when it ends), or the review player from its start. It is greyed out where there is nothing to replay.
- **Sound off:** the old mute button is gone; Pause stops all sound, and the device's volume does the rest.
- **Waveform:** follows the measured loudness of each bundled clip (`src/levels.js`), read at the clip's own playback time. A clip with no measurement gets a plain pattern while it plays.
- **Completion:** marks Stage 3 done on the learning path, fires `activityComplete` once with `{ activity: 'speak-in-the-gap', calls: 3 }`, and Continue returns to the path (or `window.lessonConfig.nextActivityUrl`). No audio or speech data is included. `window.stage3.unmount()` releases the frame loop, sound, microphone and listeners for a host that swaps stages without leaving the page; leaving the page does the same.

Development switches, not shown to learners: `?silent=1` (ignore sound files), `?speed=8` (shorten gaps and soundless lines), `?limit=20` (stage timer in seconds), `?read=300` (how long a screen or feedback line stays before moving on, in ms), `?fakeMic=1` (stand-in recorder), `?fakeMic=silent` (stand-in recorder that hears nothing). `window.stage3.getState()` also reports `timeLeftS`, `timerRunning`, `paused` and `hintShown`.

## The narrator

The narrator is the lip-synced character from Segment 3. In this stage she is beside the title card (a round picture on its top edge on a portrait screen). The callers and the model replies are other voices, so she is not on the call screens.

She follows the stage's own sound: `src/audio.js` says which clip is loaded (`media()`), and `src/mouth-cues.js` holds her mouth shapes for the clips that are hers. How it works, what happens if she cannot be loaded, and how to remake the mouth shapes after changing a clip are in [the segment README](../README.md#the-narrator-stages-2-to-7). Tested by `node tests/guide.mjs` in `segment-7`.

## Tests

```bash
cd segment-7
node --test stage-3/tests/state-machine.test.js   # 14 tests
node stage-3/tests/browser.mjs                    # server on port 5173, Google Chrome, playwright-core
BASE=http://localhost:5183/segment-7/stage-3 node stage-3/tests/browser.mjs   # a server on another port
```

### Results (9 December 2026, the shared lesson layout)

- State machine, self-check feedback rules, the Hint's missed turns, exact wording, timing and the gap stopwatch: **14 of 14 pass**.
- Browser: **231 of 231 pass**, in desktop Chrome with its built-in fake microphone.
  - All three calls in order, each starting by itself after its setup: opening, gap 1, reply, gap 2, confirmation, your call, the model, self-check. Exact prompts in the instruction panel, none while the call plays; the header's three dots follow the calls.
  - Six gaps recorded in a normal run, each started without a tap. One gap left to run: grace begins at about 5 seconds, the gap ends at about 8.
  - The microphone is closed whenever a speaker plays; sound never overlaps; a double tap on Done or Try this call again acts once. No Next, Continue, Start call or Finish button anywhere in the stage.
  - The review plays by itself: open, your clip, reply, your clip, close, then open, model 1, reply, model 2, close, then the self-check. No model line during a call, and no model text in a gap, with captions on or off.
  - Self-check: Yes / Not yet; nothing said until every line has an answer; all feedback cases in the feedback bar (praise, or a plain note); the next call comes by itself; no score, stars or marks.
  - Silence: the supportive message in the bar, the retry offered once; on the retry Hint shows in both missed turns with that turn's model line; the next call has no Hint and its own retry.
  - Stage timer: not running on the title or teaching card, starts with the first call, stops at the end card. Time up while recording: the kit's pop-up, sound and microphone off, nothing kept, a late recording moves nothing on; Start again restarts from the title with a full timer.
  - Pause while recording (the turn starts over with its full time; the timer stands still) and while the other person speaks (the line is heard again from its start); Listen replays the line; a hidden page opens the Pause pop-up.
  - Microphone refused, prompt left unanswered, and a microphone that will not open at a gap: the stage still finishes, with nothing claimed as recorded.
  - No request leaves the site, GET only, nothing written to the console, no missing files.
  - Layout at 1440 x 900, 1280 x 720, 1920 x 1080, 1024 x 768, 844 x 390 and 390 x 844: every control on screen, nothing cut off inside a card, touch targets at least 44 px, the two cards fill the body, no solid lip under any button or card.
  - Whole stage by keyboard with reduced motion on; every dev-menu jump id lands on its screen.
- Server note: with Python 3.9's `python3 -m http.server`, a busy machine sometimes refused files (`ERR_SOCKET_NOT_CONNECTED`, a short listen queue); the passing run used the same static serving with a longer queue.

### Not verified

- **A real microphone and a real voice.** The fake device proves the code path only. In particular the silence check has not been tried with a person speaking quietly, a noisy room, or a phone's automatic gain.
- **Listening to the clips.** They were generated and their lengths checked; nobody has listened for pronunciation, pace, or whether the clarifications are clearly slower.
- **Safari, Firefox and real phones or tablets.** Recorder formats and autoplay rules differ there; the code picks a supported format, but it has only run in Chrome. The microphone request and the review now start without a tap of their own (only the title card's Start is a tap); Safari may be stricter about that.
- **Screen readers.**
- **A `file://` page.**

## Known limitations

- Voices are synthetic prototypes.
- Portraits are flat pictures: no blink, head movement or lip-sync.
- No transition sounds.
- The brief's ten-minute length is nominal; the stage timer allows 15 minutes, and a learner who runs out starts the stage again from the title.

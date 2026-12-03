# Stage 3: Speak in the Gap (Segment 7)

Three short calls: a clinic receptionist on the phone, a shop supervisor, and a neighbour at her gate. In each one the other person speaks, leaves a gap, answers, leaves a second gap, and confirms. The learner speaks in the two gaps: first to ask for what they missed, then to say it back. Afterwards they hear their own call, hear a model, and tick three boxes for themselves. Nothing is scored.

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
| `src/calls.js` | Every word: the three calls as data, prompts, model lines, self-check text, limits. |
| `src/state-machine.js` | The single source of truth: `transition(session, event)`. Pure. |
| `src/main.js` | The controller. One clock (`tick`); starts audio and recording when the session changes. |
| `src/audio.js` | One sound at a time, and a queue for playing a call back. A missing file becomes a timed text fallback. |
| `src/recorder.js` | Microphone permission, one recording per gap, clips in memory, the local loudness check. |
| `src/timer.js` | Deadlines and stopwatches read from a monotonic clock. |
| `src/ui.js`, `styles.css` | The one call screen, the cards, the controls. |
| `src/levels.js` | Loudness of each bundled clip, for the waveform. Written by `tools/make-audio.mjs`. |
| `../src/styles.css`, `../src/cover.js`, `../src/stages.js`, `../src/assets.js` | Shared with Stages 1 and 2: shell and design system, launch cover, learning-path progress, Stage 1's picture for the title screen. |

One controller and one screen play all three calls; nothing is duplicated per call. Stages 1 and 2 were not changed, apart from the stage list (`../src/stages.js`) and the dev menu gaining Stage 3.

Order of states, as in the brief:

```
INTRO -> TEACH -> SETUP
SETUP (-> PERMISSION, first call only) -> OPENING -> GAP_1 -> REPLY -> GAP_2 -> CONFIRMATION
      -> REVIEW_OWN -> REVIEW_MODEL -> SELF_CHECK
SELF_CHECK -> SETUP (one optional retry) | next call | COMPLETE
TIMEOUT -> SETUP (same call only)
```

Every asynchronous step (a clip ending, the microphone opening, a recording closing, a playback queue finishing) carries the attempt it belongs to. After a retry, timeout or jump the attempt number changes, so a late callback is ignored.

### A gap

1. The speaker's clip ends (its real `ended` event), the waveform leaves, and 200 ms later the microphone opens by itself.
2. When recording is ready, a green ring fills over 5 seconds. Then a thin amber ring fills over 3 more ("A little more time"). At 8 seconds the gap ends by itself.
3. **Done** ends the gap sooner. The brief does not ask for this button; without it a learner who has finished speaking would wait out the rest of the 8 seconds every time.
4. The recording is closed and the microphone released before the next clip plays, so the speaker and the microphone are never on together.
5. If the microphone will not open within 2.5 seconds, or there is none, the same ring runs with "Say it aloud" and nothing is recorded.

### Decisions where the brief left a choice

- **Shell:** the Segment 3 top bar and panel are kept, as in Stages 1 and 2. The brief asks for no header; the top bar shows the stage name and the name of the call, with no stage or screen numbers.
- **Permission** is asked for once, on the first Start call, after a line explaining why. "Continue without the microphone" is offered while the browser's prompt is open. If the prompt is answered after that, the stage stays in rehearsal mode until it is reloaded.
- **Review:** your call first, then the model. Hearing a player to the end moves on by itself; Next and Continue are always open, so a sound that fails cannot block the stage. Both players stay available on the self-check screen. Starting one stops the other.
- **Your call, played back:** a recorded gap plays your clip. A gap measured as silent shows "A quiet gap"; a gap with no recording shows "No recording here". Both are short timed markers.
- **Model lines are shown as text while they play** in the review, since that is after the attempt. Speaker lines are shown only with captions on (the button at the top right), or when a sound file is missing.
- **Silence:** while a gap records, the loudness of the input is watched locally. A gap is called silent only when that measurement is available and its loudest moment is very low. Noise, a failed measurement, or no microphone is never called silence, and nothing here judges what was said.
- **Self-check feedback** appears once at least one box is ticked. With none ticked there is no comment, and Next is open either way.
- **Time limit:** 180 seconds per attempt, from the opening line to Next, including time with the page in the background. Waiting on the setup screen and at the permission prompt does not count. A "30 seconds left" note appears.
- **Page hidden:** sound stops and any recording is thrown away. On return the learner taps Continue; an interrupted turn starts again with its full time.
- **Waveform:** follows the measured loudness of each bundled clip (`src/levels.js`), read at the clip's own playback time. A clip with no measurement gets a plain pattern while it plays.
- **Completion:** marks Stage 3 done on the learning path, fires `activityComplete` once with `{ activity: 'speak-in-the-gap', calls: 3 }`, and Continue returns to the path (or `window.lessonConfig.nextActivityUrl`). No audio or speech data is included. There is no mount/unmount API: like Stages 1 and 2 this is a page, and leaving it releases the microphone, clips and object URLs.

Development switches, not shown to learners: `?silent=1` (ignore sound files), `?speed=8` (shorten gaps and text-only waits), `?limit=6000` (call time limit in ms), `?fakeMic=1` (stand-in recorder), `?fakeMic=silent` (stand-in recorder that hears nothing).

## The narrator

The narrator is the lip-synced character from Segment 3. In this stage she is beside the title card. The callers and the model replies are other voices, so she is not on the call screens.

She follows the stage's own sound: `src/audio.js` says which clip is loaded (`media()`), and `src/mouth-cues.js` holds her mouth shapes for the clips that are hers. How it works, what happens if she cannot be loaded, and how to remake the mouth shapes after changing a clip are in [the segment README](../README.md#the-narrator-stages-2-to-7). Tested by `node tests/guide.mjs` in `segment-7`.

## Tests

```bash
cd segment-7
node --test stage-3/tests/state-machine.test.js   # 13 tests
node stage-3/tests/browser.mjs                    # server on port 5173, Google Chrome, playwright-core
```

### Results (2 December 2026)

- State machine, feedback rules, exact wording and deadlines: **13 of 13 pass**.
- Browser: **160 of 160 pass**, in desktop Chrome with its built-in fake microphone.
  - All three calls in order: opening, gap 1, reply, gap 2, confirmation, your call, the model, self-check. Exact prompts and self-check wording.
  - Six gaps recorded in a normal run, each started without a tap. One gap left to run: grace begins at about 5 seconds, the gap ends at about 8.
  - The microphone is closed whenever a speaker plays; sound never overlaps; a double tap on Start call, Done, Next, Retry or Try again acts once.
  - Your call plays open, your clip, reply, your clip, close. The model plays open, model 1, reply, model 2, close. No model line during a call, and no model text in a gap, with captions on or off.
  - Self-check: all four feedback cases; Next open with nothing ticked; no score, stars or marks.
  - Silence: the supportive message, the retry offered once, the message without the button after the retry.
  - Time limit: only the active call restarts, finished calls stay, the retry is not used up; the limit during recording releases the microphone; a recording that ends late moves nothing on; the limit still counts with the page hidden.
  - Page hidden while recording: the microphone closes, the turn starts over on return.
  - Microphone refused, prompt left unanswered, and a microphone that will not open at a gap: the stage still finishes, with nothing claimed as recorded.
  - No request leaves the site, GET only, nothing written to the console, no missing files.
  - Layout at 1280 x 720, 1920 x 1080, 1024 x 768, 844 x 390 and 390 x 844: every control on screen, touch targets at least 44 px.
  - Whole stage by keyboard with reduced motion on.
- Stage 1 and Stage 2 tests were re-run afterwards and still pass (127 and 176).

### Not verified

- **A real microphone and a real voice.** The fake device proves the code path only. In particular the silence check has not been tried with a person speaking quietly, a noisy room, or a phone's automatic gain.
- **Listening to the clips.** They were generated and their lengths checked; nobody has listened for pronunciation, pace, or whether the clarifications are clearly slower.
- **Safari, Firefox and real phones or tablets.** Recorder formats and autoplay rules differ there; the code picks a supported format, but it has only run in Chrome.
- **Screen readers.**
- **A `file://` page.**

## Known limitations

- Voices are synthetic prototypes.
- Portraits are flat pictures: no blink, head movement or lip-sync.
- No transition sounds.
- The brief's ten-minute length is nominal: retries and timeouts can take a learner past it, as the brief itself notes.

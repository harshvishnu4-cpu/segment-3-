# Stage 5: Say It Another Way (Segment 7)

The learner finds out that saying the same words again, louder, is not the same as making yourself clear. In two short conversations (a delivery person on the phone, a shopkeeper at a mobile shop) they choose a better reply. Then an auto-rickshaw driver does not understand them, and they say where they want to go in their own words, by speaking or typing, tick what they used on a five-point checklist, and compare with a model. Nothing is scored.

The brief is `BUILD.md`. Asset status is in `ASSETS.md`.

**Current state:** fully playable. The three scenes and six expression portraits come from the project's Drive folder. All voices are prototype text-to-speech clips, not the human recordings the brief asks for.

## Run it

Plain HTML, CSS and JavaScript. No build step, nothing loaded from the internet.

```bash
# in the repository root
python3 -m http.server 5173
```

Open <http://localhost:5173/segment-7/stage-5/>, or go through the learning path at <http://localhost:5173/segment-7/path.html>. The microphone needs `localhost` or HTTPS.

## How it is built

| File | Job |
|---|---|
| `src/content.js` | Every word: the checklist, both conversations as data (each reply with its answer, expression, feedback and next step), Part C's prompt and model, and the proposed limits. |
| `src/state-machine.js` | The single source of truth: `transition(session, event)`. Pure. |
| `src/main.js` | The controller: sound, recording, the part clock, cleanup. |
| `src/audio.js` | One sound at a time, for bundled clips and the learner's own recording. |
| `src/ui.js`, `styles.css` | One checklist, one branching chat, one response panel. All styles are under `.s5`. |
| `../src/recorder.js` | Shared: the plain local recorder Stage 1 uses (permission, MIME choice, clips in memory). |
| `../stage-3/src/timer.js` | Shared: deadlines and stopwatches on a monotonic clock. |
| `../src/styles.css`, `../src/cover.js`, `../src/stages.js` | Shared: shell and design system, launch cover, learning-path progress. |

Parts A and B are one chat screen fed by data; the teaching card, the reminder in Part C, the self-check and the comparison beside the model are one checklist. Stages 1 to 4 were not changed. Outside this folder, Stage 5 was added to the stage list (`../src/stages.js`) and the dev menu.

The 18 states of the brief are states of one page:

```
TEACHING -> A: INTRO -> OPENING -> CHOICE -> REPLY -> RESULT
RESULT (reply a or c) -> CHOICE          RESULT (reply b) -> B: the same -> C
C: INTRO -> OPENING -> INPUT (Speak or Type) -> CHECKLIST -> MODEL -> COMPLETE
TIMEOUT -> the INTRO of the part in hand, and only that part
```

Every asynchronous step (a clip ending, the microphone answering, a recording closing) carries the session id it belongs to. After a timeout, restart or jump the id changes, so a late callback is ignored.

### Decisions where the brief left a choice

- **Shell:** the Segment 3 top bar and panel are kept, as in Stages 1 to 4. The brief asks for no browser-page look; the top bar shows the stage name and "Part A". The title itself appears only on the opening card.
- **Replies are locked while a line plays.** The three cards appear when the opening line ends, and leave when one is chosen. The chosen card travels into the chat as the learner's bubble (about 0.3 seconds); the answer comes in about 0.4 seconds later, with the face changing to annoyed, confused or happy.
- **Feedback comes after the answer**, with "Try another way" or "Next". Coaching is grey-blue with an information icon; success is green with a tick. Nothing is red, and there is no score.
- **Retry:** unlimited. It goes back to the first line with all three replies open, the same reply included. The good reply is never chosen for the learner or marked beforehand.
- **Part B, reply b:** a small phone and the words "You show your phone" sit beside the learner's bubble. There is no extra tap.
- **Neutral faces** at the start of each chat are cropped from the scene pictures (the delivery person on his phone, the shopkeeper holding the charger).
- **Part C layout:** the auto-rickshaw picture keeps the left of the screen with the driver's "Kahan? Where?"; the response panel is on the right (under the picture on a phone).
- **Speak:** nothing happens until the microphone button is tapped. Then: recording with elapsed time, Stop, Play, Re-record, Use my response. A recording stops by itself at 30 seconds; no countdown is shown.
- **Type:** a plain text box. No spellcheck, autocorrect, keyword check or comparison with the model. The text is kept exactly as typed and shown back as plain text.
- **Speak and Type are alternatives.** Switching keeps both the draft and the recording; "Use my response" submits only the one on screen.
- **Nothing to submit:** a grey note ("Nothing here yet…") and "Go on without a response", which goes straight to the model. This route is my addition, as the brief proposes.
- **Self-check:** five tick boxes, none needed, none ticked for the learner. The model appears only after it, with the learner's own text or recording and their ticks beside it. No marking of either.
- **Completion:** fires `activityComplete` once with `{ activity: 'say-it-another-way', parts: 3 }` after Continue on the model screen, marks Stage 5 done on the learning path, and Continue returns to the path (or `window.lessonConfig.nextActivityUrl`). `window.stage5.unmount()` releases listeners, clocks, sound, the microphone and the recording.

### Time

- Each part has 180 seconds, starting when its situation appears. Wrong replies, switching modes and replays do not reset it. The teaching card is not timed.
- The limit is read from a monotonic clock, so time with the page in the background counts. A "30 seconds left" note appears.
- When it runs out: sound and recording stop, that part's chat, draft, recording and ticks are cleared, and a card offers "Try again", which goes to that part's situation. Finished parts stay finished.
- A chat part stops being timed once its good reply has been given. Part C is timed until Continue on the model screen.
- Restarts can take a learner past nine minutes in total; nothing forces an exit.

### What happens to what the learner says or types

- The recording and the typed text are held **in this page's memory only**. Nothing is written to `localStorage`, `sessionStorage` or IndexedDB, nothing is uploaded, and no request with a body is ever made.
- Nothing is transcribed, recognised, analysed or scored. The stage does not look at the content of either.
- The recording is deleted, and its object URL released, when the learner re-records, when Part C times out or restarts, when the stage is finished, and when the page is left. The typed draft is dropped at the same moments.
- The microphone is released when a recording stops, and also on timeout, when the page is hidden, and on leaving.
- A reload therefore starts the stage from the beginning. Only "Stage 5 is done" is saved, in the learning path's existing `segment7.progress`.

Development switches, not shown to learners: `?silent=1` (ignore sound files), `?speed=8` (shorten waits for lines without sound), `?limit=6000` (part limit, ms), `?cap=3000` (recording cap, ms), `?fakeMic=1` (stand-in recorder).

## The narrator

The narrator is the lip-synced character from Segment 3. In this stage she is beside the checklist card. The delivery person, the shopkeeper, the driver and the model answer are other voices, so she is not in the three parts.

She follows the stage's own sound: `src/audio.js` says which clip is loaded (`media()`), and `src/mouth-cues.js` holds her mouth shapes for the clips that are hers. How it works, what happens if she cannot be loaded, and how to remake the mouth shapes after changing a clip are in [the segment README](../README.md#the-narrator-stages-2-to-7). Tested by `node tests/guide.mjs` in `segment-7`.

## Tests

```bash
cd segment-7
node --test stage-5/tests/state-machine.test.js   # 12 tests
node stage-5/tests/browser.mjs                    # server on port 5173, Google Chrome, playwright-core
```

### Results (2 December 2026)

- State machine and exact wording: **12 of 12 pass**. This includes all 32 combinations of ticks.
- Browser: **177 of 177 pass**, in desktop Chrome with its built-in fake microphone.
  - Teaching card: exact narrator line and five rows; nothing plays before a tap.
  - Parts A and B, all three replies each: exact reply, exact answer and its clip, the right face (file checked), exact feedback after the answer; replies locked while a line plays; nothing marks the good reply beforehand; a double tap acts once.
  - Wrong replies: "Try another way", no Next, branch cleared, face reset, all three replies open again, the clock not reset. Good reply: Next, clock off, part marked done.
  - A and B never touch the microphone. Part B's good reply shows the phone.
  - Part C: driver's line plays; the microphone is not opened until its button is tapped; the model is not in the page before the attempt or during the self-check; record, stop, play, re-record; the typed draft survives switching modes; only the mode on screen is submitted.
  - Typed text with HTML in it is shown as plain text. An empty response gets the gentle note; going on without a response reaches the model. Zero ticks is accepted.
  - Microphone refused, recording unsupported, and an answer from the microphone that arrives after a timeout.
  - Timeouts during a line, in B with A finished, while recording with a draft, during the model, and with the page hidden; a won part is not restarted.
  - Page hidden while recording (stops, calm note, record again works) and while a line plays (it is played again on return).
  - Sound files missing, and playback refused by the browser.
  - Completion reported exactly once, also after "Play again"; nothing of the learner's in browser storage; no request leaves the site or carries a body; nothing written to the console.
  - Layout at 1280 x 720, 1920 x 1080, 1024 x 768, 844 x 390 and 390 x 844; the long reply b fully readable at each; touch targets at least 44 px.
  - Whole stage by keyboard with reduced motion on.
- Stage 1 to 4 tests were re-run afterwards and still pass (127, 176, 160 and 187).

One real bug was found by these tests and fixed: hiding the page while a line was playing could leave the chat waiting for ever.

### Not verified

- **A real microphone and a real voice**, and playback of a real recording on a phone.
- **Listening to the clips.** Nobody has checked pronunciation ("Kahan" in particular), pace, or that the annoyed and confused lines sound mild rather than rude.
- **Safari, Firefox and real phones or tablets.** Recording formats differ there; the code picks a supported one, but it has only run in Chrome.
- **Screen readers.**
- **Typing on a phone's on-screen keyboard**, which changes the available height.

## Known limitations

- Voices are synthetic prototypes, not human recordings.
- The neutral faces come from different pictures than the expression faces, so the background behind the head changes when the expression does.
- Faces are still pictures: no blink or gesture.
- On a short landscape phone the Part C panel scrolls.

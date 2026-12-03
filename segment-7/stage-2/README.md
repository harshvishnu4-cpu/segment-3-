# Stage 2: Ask Before You Guess (Segment 7)

The learner is a customer at four counters: a chemist, a city bus, a bank and a railway enquiry window. At each one the loop is the same: hear it fast, ask politely, hear it slowly, pick the detail, get feedback, move on.

The brief is `BUILD.md`. Asset status is in `ASSETS.md`.

**Current state:** fully playable. All five pictures are supplied (chemist, bus, bank, railway and the recap corridor). All voices are prototype text-to-speech clips, not production voiceover.

## Run it

Plain HTML, CSS and JavaScript. No build step, nothing loaded from the internet.

```bash
# in the repository root
python3 -m http.server 5173
```

Open <http://localhost:5173/segment-7/stage-2/>, or go through the learning path at <http://localhost:5173/segment-7/path.html>. The microphone needs `localhost` or HTTPS.

## How it is built

| File | Job |
|---|---|
| `src/scenes.js` | Every word, option and feedback line, and the four places as data. |
| `src/state-machine.js` | The single source of truth: `transition(session, event)`. Pure. |
| `src/main.js` | The controller. One frame loop; starts audio, recording and drawing when the session changes. |
| `src/audio-manager.js` | One voice at a time; a missing file becomes a timed text fallback. |
| `src/scene-renderer.js` | Draws a place: supplied picture, or a prototype drawing. Cross-fade between places. |
| `src/ui.js`, `styles.css` | Controls and cards. |
| `../src/recorder.js`, `../src/styles.css`, `../src/cover.js`, `../src/stages.js` | Shared with Stage 1: recorder, shell and design system, launch cover, learning-path progress. |

One controller and one renderer play all four places; nothing is duplicated per place. Stage 1 was not changed except that the shared asset-listing tool now accepts a folder name.

Every asynchronous step (a clip ending, the microphone opening, a recording closing) carries the attempt number it belongs to. After a timeout or reset the attempt number changes, so a late callback is ignored.

### Decisions where the brief left a choice

- **Shell:** the Segment 3 top bar and panel are kept, as you asked for Stage 1. The brief asks for no persistent headings; the top bar shows the stage name and "Chemist · 1 of 4".
- **Fast audio** starts by itself about a second after a place appears (the learner has already tapped Continue or Next). A speaker button is there in case the browser blocks it.
- **The words of the fast and slow lines are not shown.** The text button at the top right shows them on request (the accessibility transcript mode the brief mentions). Feedback and narration are always shown as text.
- **Recording limit:** 8 seconds, set in `scenes.js`.
- **Recordings** are kept in memory only and deleted as soon as a place is finished. There is no playback, upload, transcription or scoring.
- **Scene time limit:** 150 seconds per place. It waits while the browser's microphone prompt is open and while the page is hidden. A "30 seconds left here" note appears. A place that has been answered cannot time out.
- **Page hidden:** audio pauses and any recording is cancelled; the learner taps Continue to resume.
- **After the second wrong answer** the feedback reads "The answer is N." followed by the brief's explanation.
- **Completion:** marks Stage 2 done on the learning path, fires `activityComplete` once with `{ activity, places }`, and Continue returns to the path (or `window.lessonConfig.nextActivityUrl`).

Development switches, not shown to learners: `?silent=1` (ignore sound files), `?speed=8` (shorten text-only waits), `?limit=6000` (scene time limit in ms), `?fakeMic=1` (silent stand-in recorder).

## The narrator

The narrator is the lip-synced character from Segment 3. In this stage she is beside the title card and the end card, and in the top-left corner of the picture while she speaks a feedback line ("Good. You asked…", "Yes, five days." and so on). She is still while the four counter staff speak and while the three example phrases play, which are in the learner's voice.

She follows the stage's own sound: `src/audio-manager.js` says which clip is loaded (`media()`), and `src/mouth-cues.js` holds her mouth shapes for the clips that are hers. How it works, what happens if she cannot be loaded, and how to remake the mouth shapes after changing a clip are in [the segment README](../README.md#the-narrator-stages-2-to-7). Tested by `node tests/guide.mjs` in `segment-7`.

## Tests

```bash
cd segment-7
node --test stage-2/tests/state-machine.test.js   # 12 tests
node stage-2/tests/browser.mjs                    # server on port 5173, Google Chrome, playwright-core
```

### Results (2 December 2026)

- State machine: **12 of 12 pass**.
- Browser: **176 of 176 pass**, in desktop Chrome with its built-in fake microphone.
  - All four places in order with the same pattern; intro, teaching card and completion.
  - Fast plays once and has no replay; slow is locked until Ask or Skip; slow replays on the slow and question screens.
  - Recording with early Done, the automatic 8-second stop, Cancel, Skip, microphone refused ("I've asked"), and a hidden page.
  - Correct answers 5, 21, 4, 3 with exact feedback; every distractor's exact hint; first wrong reveals nothing; second wrong reveals answer and reason; Next always opens.
  - Timeout during real audio and during recording: only that place restarts, earlier dots stay, a clip that ends after the timeout advances nothing.
  - Real sound files: never more than one playing, the fast clip played exactly once.
  - Double taps on Ask, Done, an answer and Next do nothing extra.
  - No request leaves the site, GET only, no console errors, microphone closed afterwards.
  - Layout at 1280 x 720, 1920 x 1080, 1024 x 768, 844 x 390 and 390 x 844; touch targets at least 44 px.
  - Whole stage by keyboard with reduced motion on.
- Stage 1's tests were re-run afterwards and still pass (9 and 127).

### Not verified

- **A real microphone.** The fake device proves the code path only.
- **Listening to the clips.** I generated them and checked their lengths, but nobody has listened for pronunciation, pace or whether fast is fair and slow is clear.
- **Safari, Firefox and real phones or tablets.**
- **Screen readers.**
- **Unsupported `MediaRecorder`** (an old browser). It takes the same fallback as a refused microphone, which is tested, but the unsupported case itself was not run.
- **A missing or broken sound file in a real browser session**, beyond the `?silent=1` switch.

## Known limitations

- Supplied pictures are flat, so those characters do not gesture or lip-sync.
- Voices are synthetic prototypes.
- No ambience.
- The brief's ten-minute stage length is nominal: a place that restarts on timeout can push the total past it, as the brief itself notes.

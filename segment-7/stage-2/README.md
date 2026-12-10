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
| `src/scenes.js` | Every word, option, feedback line and hint, the four places as data, and the timing (`TIMING`, including the stage timer). |
| `src/state-machine.js` | The single source of truth: `transition(session, event)`. Pure. |
| `src/main.js` | The controller. One frame loop; starts audio, recording and drawing when the session changes. |
| `src/audio-manager.js` | One voice at a time; a missing file becomes a timed text fallback. |
| `src/scene-renderer.js` | Draws a place: supplied picture, or a prototype drawing. Cross-fade between places. |
| `src/ui.js`, `styles.css` | The stage's part of the screen: the picture, the ask and answer cards, the title, teaching and end cards. |
| `../../shared/lesson/` | The shared lesson layout (`createLesson`): header with progress dots, Hint, Pause, Listen and the stage timer; the instruction panel; the feedback bar; the Pause and "Time is up" pop-ups. |
| `../src/recorder.js`, `../src/styles.css`, `../src/cover.js`, `../src/stages.js` | Shared with the other Segment 7 stages: recorder, shell and design system, launch cover, learning-path progress. |

One controller and one renderer play all four places; nothing is duplicated per place. Stage 1 was not changed except that the shared asset-listing tool now accepts a folder name.

Every asynchronous step (a clip ending, the microphone opening, a recording closing) carries the attempt number it belongs to. After a restart the attempt number changes, so a late callback is ignored.

### The screen (shared lesson layout)

- **Header:** back to the learning path, one dot per place (chemist, bus, bank, railway), the title, then Hint (only after a first wrong answer), Pause, Listen and the stage timer.
- **Instruction panel:** only on the screens the learner acts on: "Ask the pharmacist to say it again. Tap the microphone and speak.", "Ask now. Tap Done when you have finished.", "How many days? Choose the number you heard." It is hidden while a scene plays.
- **Body:** three layouts. The title, the three ways to ask and the end card sit over the corridor in its 16:9 frame. A playing line (fast, slow, the narrator's feedback) keeps the place in its 16:9 frame with a small Fast / Slow label. The Ask and question screens put the place in a card on the left and the controls in a card on the right (the phrases and microphone; or the three numbers and "Hear it slowly"). On a portrait phone the picture sits on top and the card underneath.
- **Feedback bar:** every right, wrong and answer message: "Good. You asked, and now you will hear it slowly.", "Guessing is risky. Try asking.", "That's it! Five days.", "Not quite …", "Hint …", "Here it is: The answer is 5. …". Nothing is written inside the cards.

### How it moves on (no Continue or Next)

- **Start** on the title card is the one button that moves the stage on; it is there because sound needs a tap. The narration plays, then the three ways to ask play in turn, then the first place comes.
- In a place, the fast line starts by itself about a second after the place appears. When it ends the Ask screen comes. After asking (or Skip), the narrator's feedback plays, then the slow line, then the question comes by itself.
- After the answer, the next place comes once the narrator's line has ended and the words in the bar have had time to be read (`readTime` in the lesson kit, 2.6 to 9 seconds). A slow replay that is still playing is let finish first.
- Without sound (no file, or the browser will not play it) each line is held for `readTime` of its words, and a speaker's words are shown over the picture.
- The buttons left are the learner's own choices: the microphone, Skip, Cancel, Done, "I've asked", the three numbers, "Hear it slowly", the transcript button, the three phrases on the teaching card, and the end card's "Play again" and "Continue".

### Wrong answers

- First wrong: "Not quite" with that number's reason (the brief's wording); the Hint button appears in the header.
- Hint: the place's hint goes in the bar ("Listen for the number just after “Take bus”."), the slow line plays again and the slow speaker is marked. The hints point at the number to listen for without giving it (a test checks this). If Hint is tapped while the "not quite" line is still playing, the slow line follows it.
- Second wrong: "Here it is" with "The answer is N." and the brief's explanation; the answer card has a dashed green edge.
- Listen in the header plays the current line again: the narration, the three phrases, the slow version (once it is unlocked), or the end line. It is off while the fast line can't be repeated.

### Decisions where the brief left a choice

- **Shell:** the shared lesson layout (above), the same in every Segment 3 and Segment 7 stage. The brief asks for no persistent headings; the header shows the stage title and four dots, and no "Chemist · 1 of 4".
- **Fast audio** starts by itself about a second after a place appears (the learner has already tapped Start). If the browser blocks it, the words are shown instead and the stage goes on.
- **The words of the fast and slow lines are not shown.** The transcript button at the top right of the picture shows them on request (the accessibility transcript mode the brief mentions). Feedback and narration are always shown as text. The old sound on/off button over the picture is gone; Listen in the header replays a line.
- **Recording limit:** 8 seconds, set in `scenes.js`.
- **Recordings** are kept in memory only and deleted as soon as a place is finished. There is no playback, upload, transcription or scoring.
- **Stage timer:** 15 minutes, in the header: 1.5 times the "about 10 minutes" on the learning path, kept in `TIMING.stageLimitS` in `scenes.js`; `?limit=20` (seconds) overrides it for testing. It starts when the first place appears (not during the title and the three ways to ask), stops at the end card, waits while paused, while the page is hidden and while the browser's microphone prompt is open, and turns amber in the last 30 seconds. At 0 the "Time is up" pop-up offers "Start again", which starts the whole stage again from the title (places done are cleared; recordings are thrown away). This replaces the brief's 150-second clock per place, its "30 seconds left here" note and its restart-this-place card; the state machine still has `TIMEOUT` and `RESTART_SCENE` (unit-tested), but the stage no longer sends them.
- **Pause** (header button, or the page hidden): the sound stops where it is, any recording is cancelled, the timer and every wait to move on hold. The pop-up offers Resume, Start again (the whole stage) and the way back to the learning path; Escape resumes.
- **After the second wrong answer** the feedback reads "The answer is N." followed by the brief's explanation.
- **Completion:** marks Stage 2 done on the learning path, fires `activityComplete` once with `{ activity, places }`, and Continue returns to the path (or `window.lessonConfig.nextActivityUrl`). "Play again" starts the whole stage again.

Development switches, not shown to learners: `?silent=1` (ignore sound files), `?speed=8` (shorten every wait that is not a sound), `?read=300` (how long words stay without sound, ms), `?limit=20` (stage timer in seconds), `?fakeMic=1` (silent stand-in recorder).

For the dev menu and tests, `window.stage2` has `jump(id)` (`intro`, `teach`, `chemist:fast` … `railway:check`, `done`), `screen()` and `getState()` (which includes `timeLeftS`, `timerRunning`, `paused` and `hintShown`), and `unmount()`.

## The narrator

The narrator is the lip-synced character from Segment 3. In this stage she is beside the title card and the end card, and in the top-left corner of the picture while she speaks a feedback line ("Good. You asked…", "Yes, five days." and so on). She is still while the four counter staff speak and while the three example phrases play, which are in the learner's voice.

She follows the stage's own sound: `src/audio-manager.js` says which clip is loaded (`media()`), and `src/mouth-cues.js` holds her mouth shapes for the clips that are hers. How it works, what happens if she cannot be loaded, and how to remake the mouth shapes after changing a clip are in [the segment README](../README.md#the-narrator-stages-2-to-7). Tested by `node tests/guide.mjs` in `segment-7`.

## Tests

```bash
cd segment-7
node --test stage-2/tests/state-machine.test.js   # 13 tests
# with the repository root served (python3 -m http.server 5173, or BASE=... for another port):
node stage-2/tests/browser.mjs                    # Google Chrome, playwright-core
BASE=http://localhost:5182/segment-7/stage-2 SHOTS=/tmp/s2 node stage-2/tests/browser.mjs   # another port, with screenshots
```

`python3 -m http.server` keeps a backlog of only five connections and now and then resets one when Chrome opens many at once; the browser test loads the page again when that happens.

### Results (9 December 2026, the shared lesson layout)

- State machine and content: **13 of 13 pass** (the state machine is unchanged; a new test checks that no hint gives its answer away and that the stage timer is 15 minutes).
- Browser: **258 of 258 pass** (two full runs), in desktop Chrome with its built-in fake microphone.
  - The whole stage after one tap on Start: the narration, the three ways to ask, each place's fast line, the slow line, the question and the next place all come by themselves; no Continue or Next anywhere.
  - Header: four dots (current and done), the title, Listen (off while the fast line can't be repeated; replays the narration and the slow version), Hint only after a first wrong answer, the timer.
  - Instruction panel only on the Ask and question screens, with the exact words; hidden while a scene plays.
  - Feedback bar: asking, skipping, "That's it!" (without "Yes"), "Not quite" with every distractor's exact reason, Hint (the place's hint, the slow line again, the slow speaker marked; also when tapped while the "not quite" line plays), "Here it is" with the answer and reason; answer card dashed green and labelled.
  - Recording with early Done, the automatic 8-second stop, Cancel, Skip, microphone refused ("I've asked"), double taps.
  - Pause: holds the slow line, the move on and the timer; Resume, Escape, and a hidden page (which also cancels a recording). "Start again" in the pause pop-up clears the places done.
  - Stage timer (`?limit=6`): waits through the opening, runs from the first place, "Time is up" closes the microphone and drops the clip, nothing moves on behind it, "Start again" restarts the whole stage with a fresh timer. "Play again" on the end card does the same.
  - Real sound files: the three teaching phrases play in turn, the fast clip exactly once, Listen replays the slow clip, never more than one sound at a time.
  - No request leaves the site, GET only, no console errors, microphone closed afterwards.
  - Layout at 1440 x 900, 1280 x 720, 1920 x 1080, 844 x 390 and 390 x 844: every card on screen with nothing cut off or scrolling, the stage's own buttons at least 44 px. (The lesson kit's header buttons are 40 px on phones; that is the kit's size.)
  - Every dev menu id opens its screen; `getState()` has `timeLeftS`, `timerRunning`, `paused`, `hintShown`.
  - Whole stage by keyboard with reduced motion on.
- The narrator (checked separately with the new controls): beside the title and end cards, in the picture's corner only while she speaks a feedback line, still while the counter staff speak, one piece with the card at all five sizes. `segment-7/tests/guide.mjs` still drives Stage 2 with the old buttons (`[data-act="listen"]` on the title card, `[data-act="play-fast"]`) and needs updating there.

### Not verified

- **A real microphone.** The fake device proves the code path only.
- **Listening to the clips.** I generated them and checked their lengths, but nobody has listened for pronunciation, pace or whether fast is fair and slow is clear.
- **Safari, Firefox and real phones or tablets** (the new layout was checked at five window sizes in desktop Chrome only).
- **Screen readers.**
- **Unsupported `MediaRecorder`** (an old browser). It takes the same fallback as a refused microphone, which is tested, but the unsupported case itself was not run.
- **A missing or broken sound file in a real browser session**, beyond the `?silent=1` switch.

## Known limitations

- Supplied pictures are flat, so those characters do not gesture or lip-sync.
- Voices are synthetic prototypes.
- No ambience.
- The brief's ten-minute stage length is nominal. The stage timer allows 15 minutes; when it runs out the whole stage starts again from the title (the brief's own rule was to restart only the place, with no stage-wide limit).

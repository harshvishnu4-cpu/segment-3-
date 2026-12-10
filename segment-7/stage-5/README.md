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

## The screen

The stage uses the shared lesson layout (`../../shared/lesson/`, see its README): the navy frame and light panel, a header with Back, three progress dots (one per part: delivery, shop, auto driver), the title, Hint, Pause, Listen and the timer; the instruction panel; the stage's own body; and the feedback bar.

| Screen | Instruction panel | Body | Feedback bar |
|---|---|---|---|
| Checklist (opening) | none | the checklist card with the narrator beside it; Start | none |
| Situation (A, B, C) | none | the 16:9 scene with the situation in a white card | none |
| The other person's first line | none | two cards (below), the replies locked | none |
| Replies (A, B) | "What do you say now?" | left card: portrait, name, the chat; right card: the three replies and the five points | Not quite / That's it! / Here it is |
| Speak or type (C) | the prompt | left card: the auto-rickshaw and "Kahan? Where?"; right card: Speak / Type and the five points | a gentle note if Send has nothing |
| Self-check (C) | "What did you use? Tick what you used. Any number is fine." | right card: your response, five tick boxes, Done | none |
| Model (C) | "Listen to one way to say it. Compare it with yours." | right card: the model, your response, your ticks | none |
| End card | none | "Say it another way.", Play again, Continue | none |

## How it is built

| File | Job |
|---|---|
| `src/content.js` | Every word: the checklist, both conversations as data (each reply with its answer, expression, feedback and next step; each part's hint and why its good reply works), Part C's prompt and model, and `TIMING` (the stage limit and the other waits). |
| `src/state-machine.js` | The single source of truth: `transition(session, event)`. Pure. |
| `src/main.js` | The controller: sound, recording, the waits that move the stage on, the lesson header's Pause, Listen, Hint and timer, cleanup. |
| `src/audio.js` | One sound at a time, for bundled clips and the learner's own recording. |
| `src/ui.js`, `styles.css` | `createLesson()` from the lesson kit, then one checklist, one branching chat (two cards), one response panel (two cards). All styles are under `.s5`. |
| `../../shared/lesson/` | Shared: the lesson layout, header, feedback bar, pop-ups and timer. |
| `../src/recorder.js` | Shared: the plain local recorder Stage 1 uses (permission, MIME choice, clips in memory). |
| `../stage-3/src/timer.js` | Shared: a stopwatch on a monotonic clock (the recording's elapsed time). |
| `../src/styles.css`, `../src/cover.js`, `../src/stages.js` | Shared: shell and design system, launch cover, learning-path progress. |

Parts A and B are one chat screen fed by data; the teaching card, the five points beside the replies and in Part C, the self-check and the comparison beside the model are one checklist. Stages 1 to 4 were not changed. Outside this folder, Stage 5 was added to the stage list (`../src/stages.js`) and the dev menu.

The states of the brief are states of one page:

```
TEACHING -> A: INTRO -> OPENING -> CHOICE -> REPLY -> RESULT
RESULT, first wrong reply: the other two replies stay open -> REPLY -> RESULT
RESULT, good reply, or a second wrong one (the good reply is shown) -> B: the same -> C
C: INTRO -> OPENING -> INPUT (Speak or Type) -> CHECKLIST -> MODEL -> COMPLETE
RESTART (time is up, or Start again) -> TEACHING, nothing kept
```

Nothing inside the stage says Next or Continue: `main.js` moves on by itself once a line has been heard (or, with no sound, once its words have had `readTime()` to be read) and once feedback has had `readTime()` in the bar. Every asynchronous step (a clip ending, the microphone answering, a recording closing, a wait) carries the session id it belongs to. After a restart or jump the id changes, so a late callback is ignored. Waits use the kit's `lesson.after()`, so they hold while the lesson is paused.

### Decisions where the brief left a choice

- **Layout:** the shared lesson layout (above). The header's dots replace the stage's own three indicators and its status chip.
- **The opening:** the checklist card keeps one Start button (sound needs a tap). Start plays the narrator's line; when it ends, Part A's situation comes by itself.
- **Situations:** the wide scene and the situation stay for the time it takes to read them, then the other person speaks. There is no Continue.
- **Replies are locked while a line plays.** They are visible in the right card, but open only when the line ends. The chosen card travels into the chat as the learner's bubble (about 0.3 seconds); the answer comes in about 0.4 seconds later, with the face changing to annoyed, confused or happy.
- **Feedback comes after the answer, in the bar.** Good reply: green "That's it!" with the reason (without "Yes."), and the next part comes once it has been read. First wrong reply: amber "Not quite" with that reply's reason; the reply stays amber and closed, the other two stay open, and Hint appears in the header. Hint lights up one point of the five beside the replies (A: point 3, add a place or detail; B: point 2, say the key word clearly) and puts the hint in the bar. Second wrong reply: "Here it is" with the good reply and why it works; the good reply is marked with a dashed green edge, plays out in the chat (marked "A better reply", with the other person's happy answer), and then the next part comes. Nothing is red, and there is no score.
- **This replaces the brief's unlimited "Try another way".** The shared lesson rules (two tries, then the answer is shown) apply to every stage. The good reply is still never chosen for the learner or marked before they choose.
- **Part B, reply b:** a small phone and the words "You show your phone" sit beside the learner's bubble. There is no extra tap.
- **Neutral faces** at the start of each chat are cropped from the scene pictures (the delivery person on his phone, the shopkeeper holding the charger).
- **Part C layout:** the auto-rickshaw picture with the driver's "Kahan? Where?" in the left card; the response in the right card (under the picture on a phone).
- **Speak:** nothing happens until the microphone button is tapped. Then: recording with elapsed time and a Done button. After Done the recording is kept and the self-check comes by itself, where the learner can play it. A recording stops by itself at 30 seconds; no countdown is shown. Re-recording is no longer offered (there is no "Use my response" step to come back from).
- **Type:** a plain text box and Send. No spellcheck, autocorrect, keyword check or comparison with the model. The text is kept exactly as typed and shown back as plain text.
- **Speak and Type are alternatives.** Switching keeps both the draft and the recording; only the one on screen is used.
- **Nothing to submit:** Send with an empty box puts a gentle note in the bar ("Nothing here yet. Try a few words, or tap Send again to see a model."); Send again with nothing goes on to the model, which says "You went on without a response." This replaces the old "Go on without a response" link.
- **Self-check:** five tick boxes, none needed, none ticked for the learner, and Done (the learner's own answer, not a Next). The model appears only after it, with the learner's own text or recording and their ticks beside it. No marking of either. The model plays once; Listen plays it again. Once nothing is sounding and the model has had time to be read, the end card comes by itself (playing your own recording holds it back).
- **Completion:** fires `activityComplete` once with `{ activity: 'say-it-another-way', parts: 3 }` when the end card appears, marks Stage 5 done on the learning path. The end card keeps its ways out: Play again, and Continue, which returns to the path (or `window.lessonConfig.nextActivityUrl`). `window.stage5.unmount()` releases listeners, the timer, sound, the microphone and the recording.

### Time, Pause, Listen

- One timer for the whole stage, in the header: 810 seconds, 1.5 times the learning path's 9 minutes (`TIMING.stageLimitS` in `src/content.js`). It starts at Part A's reply screen (the checklist card and Part A's opening are not timed), stops while paused or with the page hidden, turns amber in the last 30 seconds, and stops at the end card. `?limit=20` sets it in seconds for testing.
- At 0 the kit shows "Time is up" with Start again: sound stops, a recording in progress is thrown away and the microphone released, and the whole stage starts again from the checklist card with nothing kept (no partial progress is saved anyway).
- Pause (or hiding the page) stops the timer, all sound and every wait to move on; a recording in progress is thrown away and the microphone released, with a calm note to record again. Resume plays again the line the story was waiting on. "Start again" in the pause pop-up restarts the stage as above.
- Listen plays the current line again: the narrator's line, the other person's opening line on the reply screen, their last answer after a reply, the driver's line while speaking or typing, the model. It is greyed out on the situations, on the self-check, while the story's own line is playing, and when there is no sound.
- The old per-part 180-second clocks, the "30 seconds left" note and the timeout card are gone.

### What happens to what the learner says or types

- The recording and the typed text are held **in this page's memory only**. Nothing is written to `localStorage`, `sessionStorage` or IndexedDB, nothing is uploaded, and no request with a body is ever made.
- Nothing is transcribed, recognised, analysed or scored. The stage does not look at the content of either.
- The recording is deleted, and its object URL released, when the stage restarts (time is up, Start again, Play again), when the stage is finished, and when the page is left. The typed draft is dropped at the same moments.
- The microphone is released when a recording stops, and also when the lesson is paused, when time is up, when the page is hidden, and on leaving.
- A reload therefore starts the stage from the beginning. Only "Stage 5 is done" is saved, in the learning path's existing `segment7.progress`.

- The recording and its object URL are also deleted when the lesson is paused or time is up mid-recording, and on Start again.

Development switches, not shown to learners: `?silent=1` (ignore sound files), `?limit=20` (stage timer, seconds), `?read=300` (how long feedback and lines without sound stay, ms), `?cap=3000` (recording cap, ms), `?fakeMic=1` (stand-in recorder). `window.stage5.jump(id)` (ids: `teach`, `A:intro`, `A:choose`, `A:a`, `A:c`, `A:b`, `A:shown`, the same for `B`, `C:intro`, `C:speak`, `C:type`, `C:check`, `C:model`, `done`), `screen()` and `getState()` (which includes `timeLeftS`, `timerRunning`, `paused` and `hintShown`) are for the dev menu and the tests.

## The narrator

The narrator is the lip-synced character from Segment 3. In this stage she is beside the checklist card, and speaks her line after Start. The delivery person, the shopkeeper, the driver and the model answer are other voices, so she is not in the three parts.

She follows the stage's own sound: `src/audio.js` says which clip is loaded (`media()`), and `src/mouth-cues.js` holds her mouth shapes for the clips that are hers. How it works, what happens if she cannot be loaded, and how to remake the mouth shapes after changing a clip are in [the segment README](../README.md#the-narrator-stages-2-to-7). Tested by `node tests/guide.mjs` in `segment-7`.

## Tests

```bash
cd segment-7
node --test stage-5/tests/state-machine.test.js   # 13 tests
node stage-5/tests/browser.mjs                    # a server on port 5173 (or BASE=http://localhost:5184/segment-7/stage-5), Google Chrome, playwright-core
```

`SHOTS=<folder>` saves screenshots of every main screen and of each layout.

### Results (9 December 2026, after the move to the shared lesson layout)

- State machine and exact wording: **13 of 13 pass**. This includes all 32 combinations of ticks, the two-try ladder, and the 810-second limit.
- Browser: **292 of 292 pass**, in desktop Chrome with its built-in fake microphone.
  - Checklist card: exact narrator line and five rows; nothing plays before a tap; Start is the only button; Start plays the narrator, then Part A comes by itself; the timer waits.
  - Situations come by themselves on the 16:9 picture with no instruction; the opening line plays by itself with the replies locked; the timer starts at the first reply screen.
  - Parts A and B, all three replies each (with real sound): exact reply, exact answer and its clip, the right face (file checked); "What do you say now?" in the instruction panel; nothing marks the good reply beforehand.
  - First wrong reply: "Not quite" and the exact reason in the amber bar, that reply amber and closed, the other two open, Hint in the header; Hint lights the checklist point and puts the hint in the bar. Second wrong reply: "Here it is" with the good reply, a dashed green edge, the good reply and the happy answer played in the chat, then the next part by itself. Good reply: "That's it!" without "Yes.", then the next part by itself.
  - Part C: driver's line; the prompt as the instruction; the microphone not opened until tapped; the model not in the page before the attempt or during the self-check; record, Done, then the self-check by itself; play your recording; the typed draft survives switching modes; only the mode on screen is used; the model plays, then the end card comes by itself.
  - Typed text with HTML in it is shown as plain text. Send with nothing: a gentle note in the bar, then the model. Zero ticks is accepted.
  - Microphone refused, recording unsupported, and an answer from the microphone that arrives after time is up.
  - Header: the timer (?limit), Pause pop-up (Resume, Start again, Back), Escape resumes, Time is up and Start again, hiding the page pauses; Pause during a line stops it and Resume plays it again; Listen replays the line; time up while recording (microphone released, nothing kept) and while the model plays (nothing finishes behind the pop-up); Pause while recording.
  - Sound files missing, and playback refused by the browser: the stage still runs on by itself.
  - Completion reported exactly once, also after "Play again" (which resets the timer); nothing of the learner's in browser storage; no request leaves the site or carries a body; nothing written to the console.
  - Layout at 1440 x 900, 1280 x 720, 1920 x 1080, 1024 x 768, 844 x 390 and 390 x 844, eleven screens each: every control reachable, nothing cut off, touch targets at least 44 px, no solid "lip" shadows, no Next or Continue inside the stage; the long reply b fully readable and the reply screen filling the body.
  - Whole stage by keyboard with reduced motion on.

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
- On a short landscape phone the Part C panel scrolls, and the five points beside the replies appear only after Hint.
- Re-recording after Done is not offered (Done moves on by itself).

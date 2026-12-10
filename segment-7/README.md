# Meet Meera (Segment 7)

An interactive learning stage. Ananya leaves Room 2, asks a stranger the way to Room 12, asks her to speak slowly, says the directions back, and introduces herself. The learner watches once with hints, plays Ananya once without them, listens back, and answers two questions.

The brief is `BUILD.md`. Asset status is in `ASSETS.md`.

**Current state:** the whole flow is playable as an image-based animatic. Six supplied full-frame pictures (from the project's Drive folder) show the corridor scenes; each scene changes picture and leans the camera towards whoever is speaking. No voice has been supplied, so lines are timed subtitles, and the pictures are flat, so nobody gestures or lip-syncs.

## Run it

Plain HTML, CSS and JavaScript. No build step, no dependencies, nothing loaded from the internet.

```bash
cd "segment-7"
python3 -m http.server 5177
```

Open <http://localhost:5177>. It must be served over `localhost` or HTTPS: opening `index.html` from the file system will not work, and the microphone needs a secure page.

After adding or renaming assets: `node tools/refresh-assets.mjs`.

## Supported browsers

Current Chrome, Edge, Safari and Firefox on desktop and mobile. Recording needs `MediaRecorder`; where it is missing or the microphone is refused, the learner sees "You can still say it aloud" and can finish everything.

## How it is built

| File | Job |
|---|---|
| `src/content.js` | All words, the four stops, the two checks and the scene timeline. The only place content lives. |
| `src/state-machine.js` | The single source of truth. A pure function: `transition(session, event)`. No timers, DOM or audio. |
| `src/main.js` | The controller. One frame loop; sends events, then tells the other parts what to do. |
| `src/scene-player.js` | Plays a scene on a clock it is handed, so it can freeze and resume at the same pose. Four media modes behind one interface: supplied video, supplied full-frame pictures, supplied layers, placeholder drawings. |
| `src/recorder.js` | Microphone permission, capture and cleanup. Clips stay in memory. |
| `src/review-player.js` | Plays the learner's clips in order with Meera's replies. |
| `src/ui.js` | Builds the screen with the shared lesson kit (`../shared/lesson/lesson.js`: header with progress dots, Hint, Pause, Listen and the timer; instruction panel; feedback bar) and fills its body: the 16:9 scene with the bubble, subtitles, microphone dock and cards, and for the two questions a picture card and an answers card. |
| `src/stage1.css` | Stage 1's own layout rules, loaded only by `index.html` after `src/styles.css` (which all Segment 7 stages share) and all under `body.s1`. |
| `src/art.js` | Placeholder corridor and figures. |
| `src/assets.js`, `src/asset-list.js` | Which supplied files exist (list written by `tools/refresh-assets.mjs`). |

Phases: `INTRO → GUIDED_PLAY ↔ GUIDED_STOP → GUIDED_END → INDEPENDENT_PLAY ↔ INDEPENDENT_STOP → REVIEW → CHECK_1 → CHECK_2 → COMPLETE`. (`TIMEOUT` and `MUTE` are still in the state machine and its tests, but the page no longer uses them: the header timer and Pause do that job.)
Events: `START, SCENE_END, STOP_REACHED, RECORD_DONE, SKIP, RUN_END, ANSWER, CONTINUE, REPLAY, TIME_LIMIT` (and internal `PERMISSION, RECORD_STATUS`). `CONTINUE` is no longer a button: the controller sends it when a screen's wait is over. An event that is late, repeated or out of order returns the same session, so a double tap cannot advance twice.

### The screen (shared lesson layout)

| Part | What Stage 1 does with it |
|---|---|
| Header | Back to the learning path; five progress dots, one per part: guided run, your turn (it opens with "Now you are Ananya"), listening back, question 1, question 2; the title; Hint, Pause, Listen and the timer. No "Question 1 of 2" or "Check 1 of 2" chips. |
| Instruction panel | What to say at a stop ("Ask her the way.") and the question on the question screens. Empty while the story plays; during the two runs its space is kept, so the picture is the same size at every stop. |
| Body | The 16:9 scene with its speech bubble, subtitles and microphone dock. The two questions put the scene away: the scene picture of that moment in a card on the left, the three answers in a card on the right (stacked on a portrait phone). On a phone held sideways the microphone dock and the subtitles sit beside the picture instead of over it. |
| Feedback bar | Every answer message: "That's it!" (without the brief's leading "Yes."), "Not quite" with the targeted hint, "Hint", and "Here it is" with the answer. Nothing is written inside the answer card. |

### Decisions where the brief left a choice

- **Recording time:** a five-second ring, then three more seconds on an amber ring with "Still recording · N more seconds". Hard stop at eight seconds. With no recording (no microphone, or "Start without microphone") the same eight-second ring, in blue, is the time to say it aloud; the stop moves on when it is full, or on Done.
- **Starting the microphone:** Start asks for permission. If allowed, recording begins by itself at each stop. "Start without microphone" skips the request; each stop then offers a microphone button.
- **Skip** throws that recording away. **Done** keeps it (without a recording, Done just ends the stop). Neither is ever "Continue": the story carries on by itself.
- **No Continue or Next buttons inside the stage.** "Now you are Ananya" stays for as long as it takes to read and the second round starts by itself; "Listen to your run" plays by itself and the questions come when it ends; after a right answer or the answer shown, the next screen comes once the feedback has had time to be read (`readTime` in the kit, 2.6 to 9 seconds). The title screen keeps Start and "Start without microphone" (the microphone and sound need a tap), and the end card keeps Replay and Continue.
- **Wrong answers:** first wrong: "Not quite" with the targeted hint from the brief, and Hint appears in the header. Hint shows the picture of the moment that answers the question with the line said there, its key words marked ("speak slowly", "because I'm new"), and puts a pointer in the feedback bar. Second wrong: "Here it is" with the answer and the reason; the answer has a dashed green edge.
- **Listen** plays the last line said in the story again (the voice file if there is one, otherwise the subtitle for as long as it takes to read). The story holds still meanwhile; at a stop a recording in progress is dropped and starts again afterwards. On a question it plays a recording of the question (`assets/audio/ui/check1`, `check2`), and is greyed out until one is supplied. Greyed out before anything has been said, and on the title, "Now you are Ananya", listening back and end screens.
- **Sound on and off:** the old mute button on the scene is gone; Pause stops every sound.
- **Independent round:** Ananya's four lines are replaced by a short silent beat; nothing is played back until the review screen.
- **Meera's name** appears in subtitles only after she has said it.
- **Time limit:** the header timer, 10:30 (1.5 times the 7 minutes on the learning path; `TIMING.stageLimitS` in `src/content.js`). It starts when the story starts after the title screen, stops while paused or the page is hidden, turns amber in the last 30 seconds and stops at the end card. At 0 the learner sees "Time is up" with "Start again": recordings are deleted and the stage goes back to the title screen. Replay resets it.
- **Pause** (the header button, or leaving the tab): the story, every sound, the review playback and the timer stop; a recording in progress is thrown away and the microphone closed. Resume carries on (a stop that records by itself starts recording again); "Start again" restarts the stage.
- **Presentation:** the shared lesson layout of both segments (`shared/lesson/README.md`): navy frame, light panel, header, instruction panel, white cards, feedback bar; navy buttons with soft shadows (no solid lip), blue for focus and what is playing, amber for "not quite", green for right. The brief asked for a full-screen stage with no page chrome; this was changed on request so both segments look like one product.

### Privacy

Clips are held in this page's memory only. They are deleted on replay, when time is up, on "Start again" and when the page is closed. A recording interrupted by Pause or Listen is never kept. There is no upload, speech recognition, scoring or storage. The completion event carries only `{ activity, attempts }`.

### Host page

```js
window.lessonConfig = { onComplete(detail) {}, nextActivityUrl: './next.html' };
window.addEventListener('activityComplete', (e) => {}); // fired once
```

With no `nextActivityUrl`, Continue on the end card goes back to the learning path. `lessonConfig.backUrl` changes where Back goes.

Development switches, not shown to learners: `?speed=6` (faster scenes), `?limit=20` (stage timer in seconds), `?read=300` (how long a screen waits before moving on by itself, in ms), `?fakeMic=1` (silent stand-in recorder). `window.meetMeera` has `jump(id)`, `screen()` and `getState()` for the dev menu and the tests; `getState()` includes `timeLeftS`, `timerRunning`, `paused` and `hintShown`.

## The narrator (Stages 2 to 7)

The narrator of Segment 7 is the narrator of Segment 3: the same voice (it already was) and now the same lip-synced character. Nothing is copied. Each stage loads `../segment-3/narrator.js` and the thirteen pictures in `../segment-3/assets/narrator/`, and she stands in front of Segment 3's own backdrop (`../segment-3/src/assets/art/bg-narrator.webp`).

| File | Job |
|---|---|
| `src/guide.js` | Loads her, puts her in whichever marked place is on screen, and makes her follow the stage's sound. Used by every stage that has narration. |
| `src/styles.css` (last section) | The three kinds of place and how they change on a phone. |
| `stage-N/src/mouth-cues.js` | Her mouth shapes for each clip she speaks in that stage. Written by `tools/make-mouth-cues.mjs`. |
| `tools/make-mouth-cues.mjs` | Works the mouth shapes out from the sound files. Lists which clips are hers. |
| `../segment-3/narrator.js` | The character. It gained `follow(media, mouthCues)` (lip-sync to a sound the page is playing) and a `gestures` option. |

How it works: the stages play their clips exactly as before, through their own audio module, so "one sound at a time", pause, mute and every timing rule are untouched. Each audio module only gained `media()`, which says which clip is loaded. Every frame `guide.js` asks for it; when the clip has an entry in `mouth-cues.js` it is hers, and she moves her mouth to it. For any other voice (a caller, a shopkeeper, Sana, the model answers, the learner's own recording) she is still.

Where she stands is marked in a stage's markup with `data-guide`:

| Place | Looks like | Used on |
|---|---|---|
| `tall` (wrap the card in `withGuide(...)`) | A panel joined to the left of the card, head to waist. In portrait, a round picture on the card's top edge. | Stage 2 intro and end card; Stage 3 intro; the teaching cards of Stages 4, 5 and 6 |
| `pop` | A round picture in the top-left corner, seen only while she is speaking. | Stage 2 feedback lines over the counters; Stage 4 sentences; Stage 7's Room 12 end card |
| `badge` | A round picture that stays. | Stage 4's word library, beside the heading |

- **Stage 1 has no narrator lines** (only Ananya and Meera speak, as subtitles), so she does not appear there and her files are not loaded.
- **If her script or pictures cannot be loaded**, the marked places stay hidden and every card is exactly where it was before; the narration still plays.
- **Her pictures are fetched two at a time** after the stage has started, so they do not hold up the stage's own pictures and sounds. About 1.9 MB the first time; the browser keeps them for the other stages.
- **Mouth shapes come from the sound, not the words.** Segment 3 times its cues with Rhubarb Lip Sync, which could not be run here (it is an Intel program and this Mac has no Rosetta). `tools/make-mouth-cues.mjs` reads loudness, hiss and how low the sound is instead. Her mouth opens and closes in step with the voice, but it does not know that an "m" should close the lips.
- **After replacing or adding a narrator clip**, run `node tools/make-mouth-cues.mjs` (or with `stage-4` to do one stage). A clip that is not listed at the top of that tool has no cues, and she stays still for it.

## Tests

```bash
node tests/guide.mjs                      # the narrator in every stage; server running, Google Chrome
node --test tests/state-machine.test.js   # 12 tests, no browser
node tests/browser.mjs                    # needs the server running, Google Chrome and playwright-core
```

`tests/browser.mjs` finds `playwright-core` in this folder or in `../segment-3/node_modules`. It expects this folder served at `http://localhost:5177`; with the repository root served instead, run `BASE=http://localhost:5181/segment-7 node tests/browser.mjs` (and `ROOT=http://localhost:5181 node tests/guide.mjs`). The stock `python3 -m http.server` of Python 3.9 has a listen queue of 5 and now and then resets one of Chrome's parallel module requests (`ERR_CONNECTION_RESET`), so a test can stop while opening the page; a server with a longer queue (a `ThreadingHTTPServer` subclass with `request_queue_size = 128`) does not.

### Stage 1 in the lesson layout (9 December 2026)

- State machine and content: **12 of 12 pass** (the 9 below, plus the timer constant against the learning path's minutes, the feedback-bar wording, and the hint data).
- Browser: **248 of 248 pass**, in Chrome with its built-in fake microphone. Covered, besides everything listed below: the header (title, five dots, Back, timer at 10:30 waiting on the title screen and starting with the story, stopping at the end card, resetting on Replay); the instruction panel (empty during the story, the exact prompt at each stop, the question on the question screens); no Continue, Play or Next button anywhere; "Now you are Ananya", the review and each answered question moving on by themselves; the two question cards; "Not quite", Hint (bar, picture, marked words), "Here it is" (dashed green answer) and "That's it!" in the bar with nothing in the card; Pause (button, hidden page, Escape, "Start again"), with the recording thrown away and restarted on Resume; Listen at a stop and during the story; "Time is up" and "Start again" with `?limit=5`; a stop with no recording moving on after eight seconds; layout at 1440 x 900, 1280 x 720, 1920 x 1080, 844 x 390, 667 x 375 and 390 x 844 (no overlap, nothing over Ananya's face, the picture the same size in the story and at a stop, the question cards and feedback bar on screen); the whole stage by keyboard with reduced motion.
- `tests/guide.mjs`, Stage 1 part: **3 of 3 pass** (no narrator files, lesson layout, no script errors). The other stages' parts were not run to the end here: Stage 2 was being changed at the same time and its first check stopped the run.

### Results (2 December 2026, before the lesson layout)

- State machine: **9 of 9 pass**.
- Browser: **127 of 127 pass**, in Chrome with its built-in fake microphone. Covered:
  - Guided round stops exactly three times (S03, S06, S09), exact prompts, two hints each, all four Ananya lines subtitled.
  - Independent round stops exactly four times, no hints, no Ananya subtitle, Meera's four lines still play.
  - Five-second ring, extra time shown from five seconds, automatic stop at eight; microphone released after every stop, on skip, on timeout and when the page is hidden.
  - Review plays and stops; missing clips are skipped.
  - Both checks: exact wording, first-wrong hint, second-wrong reveal, Continue rules.
  - Completion reported once; replay clears everything; time limit restarts.
  - Microphone refused, and "Start without microphone": both complete.
  - No request leaves localhost, GET only, no console errors.
  - Layout at 1280 x 720, 1920 x 1080, 844 x 390, 667 x 375 and 390 x 844 (portrait): no overlap, nothing off screen, nothing over Ananya's face, touch targets at least 44 px.
  - Whole stage finished by keyboard with reduced motion on.

### The narrator (3 December 2026)

`node tests/guide.mjs`: **113 of 113 pass**, in desktop Chrome. Covered:

- In Stages 2 to 7 she is in the right place on each narration screen, speaks the right clip, and her mouth changes shape while it plays and closes when it ends or is stopped.
- She is still, and out of sight where she only pops in, while another voice plays (the chemist, Sana's voice message).
- Never more than one sound at once; she starts no sound of her own.
- Stage 1 never asks for her files.
- She and her card fit the screen as one piece, with the main button in view, at 1280 x 720, 1920 x 1080, 1024 x 768, 844 x 390 and 390 x 844; in Stage 4 she is clear of the instruction, the dots and the speaker button at all five.
- Reduced motion: she still lip-syncs.
- With her pictures or her script blocked: no empty place is shown, the card is in the middle as before, narration plays and the stage carries on.

All seven stage suites were run again afterwards and pass (127, 176, 160, 187, 177, 121, 89), as do Segment 3's unit tests (10), its narrator test and its Stage 2 and Stage 3 checks (35 and 61).

Not verified for the narrator: **nobody has watched her speak**. The tests prove her mouth moves in time with the sound and I looked at still frames; whether the lip sync looks natural needs a person to watch it. Not run in Safari or Firefox or on a real phone.

### Not verified

- **A real microphone.** The fake device proves the code path, not hardware, levels or how a recording sounds.
- **Safari, Firefox and real phones.** Only desktop Chrome was run.
- **Supplied video, artwork and voice.** None exists yet, so those code paths are untested.
- **Screen readers.** Roles, labels and live announcements are in place but were not checked with VoiceOver or TalkBack.
- **Sound.** There are no audio files yet, so mute, ambience ducking and voice timing are untested.

## Known limitations

- The corridor scenes are six flat pictures. Several scenes share one picture (there is no separate art for Meera speaking fast, pointing, or Ananya looking confused), and a door numbered 12 is visible beside Ananya while she asks the way to Room 12.
- No voiceover or lip sync. Lines are timed subtitles.
- The final walk is a side-on tracking shot. A rear view needs supplied art or video.
- The title screen shows the empty corridor; Ananya steps out of Room 2 when the story starts.
- Supplied character images support one still per pose. Sprite-sheet walk cycles and mouth frames are not built yet.

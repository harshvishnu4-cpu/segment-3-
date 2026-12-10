# Stage 6: Join Your Ideas (Segment 7)

and, but, because. The learner listens to a voice message from Sana, finds the four joining words in it, says what each one does (Add, Different, Reason), and then says two ideas as one sentence on four speaking cards. It is a listening and speaking stage, not a writing one. Nothing is scored.

The brief is `BUILD.md`. Asset status is in `ASSETS.md`.

**Current state:** fully playable. Sana's picture comes from the project's Drive folder. All voices are prototype text-to-speech clips, not production voiceover.

## Run it

Plain HTML, CSS and JavaScript. No build step, nothing loaded from the internet.

```bash
# in the repository root
python3 -m http.server 5173
```

Open <http://localhost:5173/segment-7/stage-6/>, or go through the learning path at <http://localhost:5173/segment-7/path.html>. The microphone needs `localhost` or HTTPS.

## How it is built

| File | Job |
|---|---|
| `src/content.js` | Every word: the three joining words, Sana's message, the four occurrences (each with its own word number), the four cards, and the timing (the stage timer's one constant). |
| `src/state-machine.js` | The single source of truth: `transition(session, event)`. Pure. |
| `src/main.js` | The controller: sound, recording, the lesson kit's hooks (Pause, Listen, Hint, the stage timer), moving on by itself, cleanup. |
| `src/audio.js` | One sound at a time, with pause and progress for the voice message. |
| `src/ui.js`, `styles.css` | The screens inside the shared lesson layout. All styles are under `.s6`. |
| `../../shared/lesson/` | Shared: the lesson kit (header with dots, Hint, Pause, Listen and timer; instruction panel; feedback bar; pop-ups). |
| `../stage-4/src/highlight.js` | Shared: the word-by-word highlighter (tap, drag, keyboard). |
| `../src/recorder.js` | Shared: the plain local recorder Stage 1 uses. |
| `../src/styles.css`, `../src/cover.js`, `../src/stages.js` | Shared: shell and design system, launch cover, learning-path progress. |

Stage 6 does not depend on Stage 7. Outside this folder, Stage 6 was added to the stage list (`../src/stages.js`) and the dev menu.

```
teach -> listen -> highlight -> classify (four words) -> speak (four cards) -> complete
The stage timer (lesson kit) runs from Sana's message to the end card; at 0 the whole stage starts again.
```

### The screen (the shared lesson layout)

The stage uses the lesson kit in `shared/lesson/` (rules in its README), like Stage 4:

- **Header:** back to the learning path, nine progress dots (finding the words, the four words to classify, the four speaking cards), the title, then Hint (only after a first wrong try), Pause, Listen and the timer.
- **Instruction panel:** "Find the 4 joining words in Sana's message. What does each one do?", "What does “but” do here?", "Say the two ideas as one sentence." It is hidden on the teaching card, while Sana's message plays, and at the end. There are no status chips such as "Word 2 of 4".
- **Body:** question screens are two white cards: the visual on the left (Sana's voice message and transcript; the sentence a word comes from; the two ideas) and the answers on the right (the four words found and Check; three option cards; the microphone). The teaching card and the end card sit on their own.
- **Feedback bar:** every right, wrong and answer message, with the kit's first words: "That's it!", "Not quite", "Hint", "Here it is". The self-check under a model and the microphone notes are neutral lines in the same bar.

### How it behaves

- **No Next or Continue inside the stage.** The one Start is on the teaching card (the first screen, so Sana's message can play after a tap). After that every screen moves on by itself: Sana's message ends, then the words can be chosen; a settled check or answer stays for `readTime(text)` (2.6 to 9 seconds), then the next one comes; a model ends, then the next card comes. Without sound (missing, or blocked by the browser) the words stay for `readTime` instead. The end card keeps its ways out: Play again and Continue.
- **Teaching card:** the narrator's line plays by itself if the browser allows; the three example speakers stay. Start never waits for the sound.
- **Sana's message** plays by itself after Start, with her own play/pause, play again and progress bar. Listen in the header plays it again (on the finding and classifying screens too).
- **The four words** are separate word numbers in the data (the two "and"s are words 15 and 32), checked by a unit test. Selection is by tap, drag or keyboard (arrows move, Space or Enter chooses). A chosen word gets one neutral mark and appears in the four slots on the right; nothing is coloured before it is classified. A fifth word is refused with "You can choose 4 words. Tap one to take it away first." in the bar. Check is the learner's answer, not a Next.
- **Wrong tries (finding):**
  - First wrong check: "Not quite: You have 3 of the 4, and they stay chosen. Have another look." The right words are kept, the wrong ones dropped, and Hint appears. Hint marks the sentence where a word is missing and puts the brief's hint ("There is one more. Look in the last sentence.") in the bar.
  - Second wrong check: "Here it is", the four words with one line of reason, shown with dashed green slots.
- **Classifying:** three white option cards (Add, Different, Reason), each with a small icon in its colour and a short line ("One more thing", "A different idea", "The reason"); blue on hover and focus, amber when tried and wrong, green when right, a dashed green edge when the answer is shown. First wrong: "Not quite: Look at the two ideas it joins, and try again." and Hint, which marks the joining word and underlines the two ideas it joins, with "Ask: is it one more thing, a different idea, or a reason?" in the bar. Second wrong: "Here it is" with the brief's explanation. Once settled the word takes its colour and label.
- **Speaking cards:**
  - Nothing is recorded until the microphone is tapped. Then: the recording light, elapsed time, **Done**, and a quiet stop at 30 seconds.
  - After Done the model follows by itself: it plays, its sentence appears under the two ideas (the joining word marked), and the bar asks "Did you use the same joining word? Other correct answers are possible." (card 2 adds the "so" answer). Once the model has been heard the next card comes.
  - While it waits: **Play mine** (the card waits for the clip to end) and **Try again** (once; the clip is replaced and the model hidden).
  - If recording is refused or not possible: a calm note in the bar, and **Done** to say it aloud; then the same model and self-check.
- **Completion:** "Well done", no score, and no Room 12 card (that belongs to Stage 7). It calls `onStageComplete({ stage: 6, completed: true })` once if the host provides it (`window.onStageComplete` or `window.lessonConfig.onStageComplete`), fires the `activityComplete` event the other stages use, and marks Stage 6 done on the learning path.

### Time, Pause and Listen

- **One stage timer** in the header: 12 minutes (1.5 times the 8 minutes on the learning path; `TIMING.stageLimitS` in `src/content.js`). It starts when Sana's message opens and stops at the end card. It stands still while the stage is paused, the page is hidden, or the browser is asking about the microphone, and turns amber in the last 30 seconds.
- **At 0:** "Time is up" and "Start again", which starts the whole stage again from the teaching card (choices, answers and clips cleared). Nothing else is saved, so nothing carries over. The old per-task limits and their "Start again / Go on" cards are gone.
- **Pause** (or leaving the tab) stops the sound and any recording in progress (the recording is discarded, with a note) and holds every wait to move on. Resume plays an interrupted line (Sana's message, a model, the narrator) again from the start. "Start again" in the pop-up restarts the stage.
- **Listen** plays the current line again: the narrator on the teaching card, Sana's message while finding and classifying, the model once it has been shown. It is greyed out when there is nothing to play.

### What happens to what the learner says

Clips are held in this page's memory only. They are never uploaded, recognised or scored, and no request with a body is ever made. A clip is deleted when the card is retried or finished, when the stage starts again, at the end of the stage, and when the page is left; a recording in progress is discarded on Pause. The microphone is released as soon as a recording stops, and also if the page is hidden. Nothing is saved in the browser except "Stage 6 is done" in the learning path's existing `segment7.progress`.

Development switches, not shown to learners: `?silent=1` (ignore sound files), `?limit=20` (stage timer in seconds), `?read=300` (how long feedback stays, ms), `?cap=3000` (clip cap, ms), `?fakeMic=1` (stand-in recorder). The dev menu's jumps (`teach`, `listen`, `highlight`, `found`, `classify`, `classify:3`, `card:1` to `card:4`, `card:N:model`, `done`) land on a screen and stay there; `window.stage6.getState()` also reports `timeLeftS`, `timerRunning`, `paused` and `hintShown`.

## The narrator

The narrator is the lip-synced character from Segment 3. In this stage she is beside the three-words card, for the opening line (played on arrival if the browser allows) and the three example sentences. Sana's voice message and the model sentences are other voices.

She follows the stage's own sound: `src/audio.js` says which clip is loaded (`media()`), and `src/mouth-cues.js` holds her mouth shapes for the clips that are hers. How it works, what happens if she cannot be loaded, and how to remake the mouth shapes after changing a clip are in [the segment README](../README.md#the-narrator-stages-2-to-7). Tested by `node tests/guide.mjs` in `segment-7`.

## Tests

```bash
cd segment-7
node --test stage-6/tests/logic.test.js    # 15 tests
node stage-6/tests/browser.mjs             # server on port 5173 (or BASE=http://localhost:PORT/segment-7/stage-6), Google Chrome, playwright-core
```

### Results (9 December 2026, the shared lesson layout)

- Logic and exact wording: **15 of 15 pass**.
- Browser: **148 of 148 pass** in desktop Chrome with its built-in fake microphone.
  - The lesson layout: header, nine dots, timer, no old top bar; no Next or Continue inside the stage.
  - Teaching card: exact line, three cards, the three colours with their icons and words; the narrator on arrival; Start.
  - Voice message: plays after Start, pause and carry on, progress; the words become choosable once it ends (or after `readTime` without sound).
  - Finding: 37 separate words, nothing pre-marked, the two "and"s distinct; tap, drag and keyboard; the fifth-word note; "Not quite", Hint (the sentence marked), "That's it!" and "Here it is"; moving on by itself.
  - Classifying: all four in order with their exact feedback; white option cards, blue on hover; "Not quite", Hint (the word and its two ideas marked), "Here it is" with a dashed green answer; the word takes its colour and label.
  - Speaking: all four cards; record, Done, the model by itself; Play mine holding the card; one Try again replacing the clip; clips deleted and the microphone off after each card.
  - Pause (sound stops, timer and waits held, Resume replays the line), Pause while recording (discarded), a hidden page pausing, "Start again" in the pop-up, `?limit=` and "Time is up" restarting the stage.
  - Microphone refused (whole stage finished by saying it aloud), and no sound files.
  - Completion reported once; no request leaves the site or carries a body; nothing written to the console.
  - Layout at seven sizes including 1440 x 900, 844 x 390 and a 360 x 640 phone: everything reachable, nothing scrolls the page, targets at least 44 px, no solid "lip" shadows.
  - Whole stage by keyboard with reduced motion on.

### Not verified

- **A real microphone and a real voice**, and hearing a real recording back on a phone.
- **Listening to the clips.** Nobody has checked pronunciation or pace, or that Sana's message sounds natural.
- **Real fingers on a real phone** for the swipe across words; it was driven by a mouse in Chrome.
- **Safari, Firefox and screen readers.**

## Known limitations

- Voices are synthetic prototypes.
- Sana's picture is a small crop from a larger Drive picture, so it is soft at large sizes; it is only shown small.

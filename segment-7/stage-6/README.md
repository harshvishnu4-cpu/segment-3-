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
| `src/content.js` | Every word: the three joining words, Sana's message, the four occurrences (each with its own word number), the four cards, and the proposed limits. |
| `src/state-machine.js` | The single source of truth: `transition(session, event)`. Pure. |
| `src/main.js` | The controller: sound, recording, the two task clocks, cleanup. |
| `src/audio.js` | One sound at a time, with pause and progress for the voice message. |
| `src/ui.js`, `styles.css` | The phone-shaped column and its screens. All styles are under `.s6`. |
| `../stage-4/src/highlight.js` | Shared: the word-by-word highlighter (tap, drag, keyboard). |
| `../src/recorder.js` | Shared: the plain local recorder Stage 1 uses. |
| `../src/styles.css`, `../src/cover.js`, `../src/stages.js` | Shared: shell and design system, launch cover, learning-path progress. |

Stage 6 does not depend on Stage 7. Outside this folder, Stage 6 was added to the stage list (`../src/stages.js`) and the dev menu.

```
teach -> listen -> highlight -> classify (four words) -> speak (four cards) -> complete
Task 1 = listen + highlight + classify.   Task 2 = the four speaking cards.
lapse: time ran out for one task. That task can start again, or the learner can go on.
```

### Decisions where the brief left a choice

- **Shell:** the Segment 3 top bar and panel are kept, as in the other stages. The brief asks for no browser-like navigation; the top bar shows the stage name and where the learner is ("Word 2 of 4", "Card 3 of 4").
- **Listening and finding are two steps of one screen.** The voice message stays playable while the learner looks for the words. "Find the joining words" is open at once; listening is not forced.
- **The four words** are separate word numbers in the data (the two "and"s are words 15 and 32), checked by a unit test. Selection is by tap, drag or keyboard (arrows move, Space or Enter chooses). A chosen word gets one neutral mark; nothing is coloured before it is classified.
- **A fifth word** is refused with "You can choose 4 words. Tap one to take it away first."
- **Checking the four words:**
  - First wrong check: "Not yet. Have another look." The right words are kept and the wrong ones dropped. The hint (for example "There is one more. Look in the last sentence.") appears when the learner next changes the selection, so the feedback itself carries no hint.
  - Second wrong check: the four words are shown with one line of reason, and Continue opens.
- **Classifying:** a first wrong tag closes that tag and shows "Not this one. Try again." with the brief's hint, since the next tap is the next attempt. A second wrong tag shows the right one as "The answer" with its explanation. Continue is open once a word is settled.
- **Speaking cards:**
  - Nothing is recorded until the microphone is tapped. Then: elapsed time, Stop, and a quiet stop at 30 seconds.
  - "Play mine" and "Hear a model" appear after an attempt. The model plays, and its sentence is shown, only when asked for.
  - "Did you use the same joining word?" then offers "Mine is like the model" and "Try again" (once). After the retry the second button is "Go on", so the learner continues whatever they think.
  - If recording is refused or not possible: a calm note and "Practise aloud", then the model and the same self-check.
- **Dots** on the speaking cards show done, current and still to come. They say nothing about how a card went.
- **Completion:** "Well done", no score, and no Room 12 card (that belongs to Stage 7). It calls `onStageComplete({ stage: 6, completed: true })` once if the host provides it (`window.onStageComplete` or `window.lessonConfig.onStageComplete`), fires the `activityComplete` event the other stages use, and marks Stage 6 done on the learning path.

### Time

- Task 1 has 3 minutes and Task 2 has 5, both in **active time**: neither runs while the page is hidden, and Task 2 also waits while the browser is asking about the microphone. No countdown is shown.
- Task 1's time starts when Sana's message opens. The teaching card is not timed.
- When a task's time runs out, a card explains it and offers two buttons. Task 1: "Start again" (its choices and attempts cleared) or "Go on to speaking". Task 2: "Start again" from card 1 (recordings cleared, Task 1 kept) or "Finish here". It never restarts by itself.

### What happens to what the learner says

Clips are held in this page's memory only. They are never uploaded, recognised or scored, and no request with a body is ever made. A clip is deleted when the card is retried or finished, when Task 2 restarts, at the end of the stage, and when the page is left. The microphone is released as soon as a recording stops, and also if the page is hidden. Nothing is saved in the browser except "Stage 6 is done" in the learning path's existing `segment7.progress`.

Development switches, not shown to learners: `?silent=1` (ignore sound files), `?task1=6000`, `?task2=6000`, `?cap=3000` (limits in ms), `?fakeMic=1` (stand-in recorder).

## The narrator

The narrator is the lip-synced character from Segment 3. In this stage she is beside the three-words card, for the opening line and the three example sentences. Sana's voice message and the model sentences are other voices.

She follows the stage's own sound: `src/audio.js` says which clip is loaded (`media()`), and `src/mouth-cues.js` holds her mouth shapes for the clips that are hers. How it works, what happens if she cannot be loaded, and how to remake the mouth shapes after changing a clip are in [the segment README](../README.md#the-narrator-stages-2-to-7). Tested by `node tests/guide.mjs` in `segment-7`.

## Tests

```bash
cd segment-7
node --test stage-6/tests/logic.test.js    # 15 tests
node stage-6/tests/browser.mjs             # server on port 5173, Google Chrome, playwright-core
```

### Results (2 December 2026)

- Logic and exact wording: **15 of 15 pass**.
- Browser: **121 of 121 pass**, in desktop Chrome with its built-in fake microphone.
  - Teaching card: exact line, three cards, the three colours with their icons and words; nothing plays by itself.
  - Voice message: play, pause, carry on, play again, progress; exact transcript and instruction.
  - Finding: 37 separate words, nothing pre-marked, the two "and"s distinct; tap, drag and keyboard; the fifth-word note; first and second wrong checks; the hint arriving with the next try.
  - Classifying: all four in order with their exact feedback; first and second wrong tags; the word takes its colour and label only once settled.
  - Speaking: all four cards; record, stop, play mine; model only on request; the self-check; one retry replacing the clip; clips deleted and the microphone off after each card.
  - Both time limits, the two ways on from each, and that the clock stops while the page is hidden.
  - Microphone refused (whole stage finished by practising aloud), page hidden while recording, and no sound files.
  - Completion reported once; no request leaves the site or carries a body; nothing written to the console.
  - Layout at six sizes including a 360 x 640 phone; touch targets at least 44 px.
  - Whole stage by keyboard with reduced motion on.

### Not verified

- **A real microphone and a real voice**, and hearing a real recording back on a phone.
- **Listening to the clips.** Nobody has checked pronunciation or pace, or that Sana's message sounds natural.
- **Real fingers on a real phone** for the swipe across words; it was driven by a mouse in Chrome.
- **Safari, Firefox and screen readers.**

## Known limitations

- Voices are synthetic prototypes.
- Sana's picture is a small crop from a larger Drive picture, so it is soft at large sizes; it is only shown small.

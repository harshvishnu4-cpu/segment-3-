# Stage 4: Words Around the Word (Segment 7)

Five sentences, each with one unfamiliar word in bold. The learner looks at the words around it, chooses one of three meanings, and gets two tries. Highlighting clue words is offered and never judged. At the end there is a ten-word library with pictures and sound, which stays open from the learning path.

The brief is `BUILD.md`. Asset status is in `ASSETS.md`.

**Current state:** fully playable. The pictures are cropped from the project's Drive folder. All voices are prototype text-to-speech clips, not production voiceover. No microphone is used.

## Run it

Plain HTML, CSS and JavaScript. No build step, nothing loaded from the internet.

```bash
# in the repository root
python3 -m http.server 5173
```

Open <http://localhost:5173/segment-7/stage-4/>, or go through the learning path at <http://localhost:5173/segment-7/path.html>. The library alone: <http://localhost:5173/segment-7/stage-4/?view=library> (the "Word library" button on the learning path).

## How it is built

| File | Job |
|---|---|
| `src/content.js` | Every word: five question records, ten library entries, the teaching card, and the timer policy. |
| `src/state-machine.js` | The single source of truth: `transition(session, event)`. Pure. |
| `src/highlight.js` | Splitting a sentence into numbered words; range logic; pointer and keyboard highlighting. |
| `src/main.js` | The controller: one frame loop, the two time limits, sound on request, saved progress. |
| `src/audio.js` | One sound at a time; a missing or refused clip is reported, never waited for. |
| `src/ui.js`, `styles.css` | The one question screen, the teaching card, the library. All styles are under `.s4`. |
| `../src/styles.css`, `../src/cover.js`, `../src/stages.js` | Shared with Stages 1 to 3: shell and design system, launch cover, learning-path progress. |

One question screen plays all five sentences from data. Stages 1 to 3 were not changed. Outside this folder, three things were added: Stage 4 in the stage list (`../src/stages.js`), a "Word library" button on Segment 7's learning path (`../path.html`, with one new class in the shared `path.css`), and Stage 4 in the dev menu.

The 13 screens of the brief are states of one page:

```
TEACHING -> QUESTION[i]: ask -> firstWrong -> retry -> resolved      (i = corridor, queue, landmark, mild, urgent)
                         ask -> resolved (correct first time)
resolved -> QUESTION[i+1], or LIBRARY after the fifth -> COMPLETE
LAPSE (time ran out) -> the same sentence, fresh
LIBRARY opened from the learning path or the completion screen returns to where it was opened from
```

### Highlighting

- Each sentence is split into numbered words; spaces and punctuation are kept exactly. The target word and the expected clues are number ranges in the data, checked by a unit test against the words they cover.
- **Drag** across words with mouse, finger or pen: everything from the first word to the current one is marked, across wrapped lines. A drag that starts on a marked word unmarks the run. **Tap** toggles one word. **Keyboard:** the sentence is one tab stop; arrow keys, Home and End move between words; Space or Enter toggles.
- The word under the pointer is found by hit testing, with listeners on the window rather than pointer capture. Scrolling is held only inside the sentence.
- A cancelled drag leaves the marks as they were. "Clear highlights" removes them all.
- Any word may be marked, including the target. Marks are never scored, never needed, and never reveal the clues.
- Four marks that must not be confused: the target is bold only; the learner's marks are yellow behind dark text; the expected clues get a teal underline; a chosen meaning gets a tag with an icon and words.

### Decisions where the brief left a choice

- **Shell:** the Segment 3 top bar and panel are kept, as in Stages 1 to 3. The brief asks for no website chrome; the top bar shows the stage name and "Sentence 2 of 5".
- **No setting pictures on the question screens.** The brief makes them optional and warns against revealing the meaning; the sentence and the three cards are the screen.
- **After a first wrong choice** the cards are held for 0.9 seconds while the clues glow, then the other two open again. The wrong card stays closed and reads "Not this one".
- **After a second wrong choice** the feedback is "The meaning is: …" followed by the brief's explanation without its opening "Yes.". The right card reads "The meaning", with a dashed edge, not "Correct".
- **A line above the cards**, "What does “corridor” mean?", is mine; the brief gives only the three meanings.
- **Sound** plays only on a tap, once. A second tap plays it again (the brief's proposed default); a tap while it is playing stops it. `intro`, sentences and library words share one channel, and leaving a screen stops it. A sentence that is playing carries on if a meaning is chosen.
- **The narration is not started automatically** on the teaching card: browsers refuse sound before a tap. "Listen" plays it; the underline and arrow draw in when the card opens, and again after the narration.
- **Library:** two columns of five on wide screens, so all ten show at once at 1280 x 720; one column that scrolls on phones.
- **Saved on the device:** only the ids of finished sentences (`segment7.stage4`), so a reload carries on at the first unfinished sentence. Marks, attempts and choices are not kept. The ids are cleared when the stage is finished, and the stage is then marked done on the learning path.
- **Completion:** fires `activityComplete` once with `{ activity: 'words-around-the-word', sentences: 5 }`; Continue returns to the path (or `window.lessonConfig.nextActivityUrl`). `window.stage4.unmount()` releases listeners, the frame loop and sound for a host that swaps the stage out.

### Timer policy (needs curriculum approval)

The brief asks that a lapse restarts the current sentence and gives an eight-minute maximum, but no per-sentence threshold. What is built, all in `TIMING` in `src/content.js`:

| Setting | Value | Meaning |
|---|---|---|
| `idleMs` | 90 seconds | No tap or key on an unfinished sentence for this long restarts that sentence. |
| `budgetMs` | 8 minutes | Total active time on unfinished sentences. When it runs out, the sentence in hand restarts. |
| `hintLockMs` | 0.9 seconds | The pause after a first wrong choice. |

- A lapse stops sound, clears that sentence's marks and attempts, keeps finished sentences, and shows a card with "Try again". Nothing is skipped and no answer is given.
- "Try again" starts a fresh idle window. After a budget lapse the budget also starts afresh.
- Both limits stop while a clip is playing and while the page is hidden. A sentence that is already settled, the teaching card and the library are not timed. No countdown is shown.
- **The conflict:** because a lapse restarts rather than moves on, a learner can take longer than eight minutes by the clock. The brief notes this too. If a hard stop is wanted, that is a curriculum decision.

Development switches, not shown to learners: `?silent=1` (ignore sound files), `?idle=3000`, `?budget=20000`, `?hint=200` (the three timings, in ms).

## The narrator

The narrator is the lip-synced character from Segment 3. In this stage she is beside the teaching card, in the top-left corner while she reads a sentence, and beside the heading of the word library. Every clip in this stage is hers.

She follows the stage's own sound: `src/audio.js` says which clip is loaded (`media()`), and `src/mouth-cues.js` holds her mouth shapes for the clips that are hers. How it works, what happens if she cannot be loaded, and how to remake the mouth shapes after changing a clip are in [the segment README](../README.md#the-narrator-stages-2-to-7). Tested by `node tests/guide.mjs` in `segment-7`.

## Tests

```bash
cd segment-7
node --test stage-4/tests/logic.test.js    # 16 tests
node stage-4/tests/browser.mjs             # server on port 5173, Google Chrome, playwright-core
```

### Results (2 December 2026)

- Logic (exact wording, spans, tokenizing, ranges, state machine): **16 of 16 pass**.
- Browser: **187 of 187 pass**, in desktop Chrome.
  - All five sentences, meanings and feedback strings word for word; the ten library entries in order.
  - Teaching card: title, narration text, example, picture, Listen, and Continue open from the start.
  - Each sentence starts with no clue shown, no card chosen and all cards open. Answering with no highlighting works; unrelated highlights and highlighting the target bring no comment and reveal nothing.
  - First wrong: exact hint, clues underlined, own highlights kept, one more try. Second wrong: meaning given with its reason, not marked correct, no third try. Correct on either try settles it.
  - Continue moves on exactly one sentence, also on a double tap; the dots show finished sentences and the one in hand.
  - Highlighting: mouse drag forwards, backwards and across wrapped lines; drag to remove; tap; touch drag and tap (sent through Chrome's touch input); a cancelled drag; Clear; arrow keys, Home, End, Space and Enter.
  - Sound: nothing plays by itself; each speaker plays its own clip once; replay; stop; never more than one at a time; stops on Continue, on leaving the library and when the page is hidden.
  - Sound files missing, and playback refused by the browser: every screen still works.
  - Time: idle lapse restarts only the sentence in hand and keeps finished ones; activity keeps it alive; a settled sentence does not lapse; the limits wait during sound and while hidden; the budget lapse.
  - Library from the learning path: opens alone, "Back to the path" returns there, the stage is not marked done. From the completion screen: Back returns to it without completing twice.
  - Reload: carries on at the first unfinished sentence; only ids are stored.
  - No request leaves the site, GET only, nothing written to the console, the microphone is never asked for, all styles are under `.s4`.
  - Layout at 1280 x 720, 1920 x 1080, 1024 x 768, 844 x 390 and 390 x 844: everything on screen, no text cut off, touch targets at least 44 px. Desktop type sizes are inside the brief's ranges.
  - Whole stage by keyboard with reduced motion on.
- Stage 1, 2 and 3 tests were re-run afterwards and still pass (127, 176 and 160).

### Not verified

- **Listening to the clips.** They were generated and their lengths checked; nobody has listened for pronunciation or pace.
- **Real fingers on real phones and tablets, and a pen.** Touch was simulated through Chrome.
- **Safari and Firefox.**
- **Screen readers.** Words are buttons with a pressed state and feedback is announced, but this has not been listened to.
- **With the network off.** Every request stays on the site and the stage loads nothing from the internet, but it was served from a local server throughout; Segment 7 has no offline cache of its own.

## Known limitations

- Voices are synthetic prototypes.
- The teaching card teaches "queue" with a picture of a queue, and sentence 2 then asks what "queue" means. That is the brief's own content.
- The library pictures for "behind" and "in front of" show a ball and a box, not the boxes behind a counter and bags in front of a door that the brief describes. See `ASSETS.md`.

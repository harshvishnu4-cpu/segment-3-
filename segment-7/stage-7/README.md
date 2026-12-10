# Stage 7: Write It Joined (Segment 7)

A written chat with Sana. She asks four questions; each time the learner replies in one sentence, joining two ideas with the word shown (but, and, because, and / but). Then they compare their four replies with examples, and the Room 12 end card leads on to "Filling the Form". No microphone, no speech, nothing scored.

The brief is `BUILD.md`. Asset status is in `ASSETS.md`.

**Current state:** fully playable. Sana's picture and the Room 12 picture come from the project's Drive folder. The one narration clip is a prototype.

## Run it

Plain HTML, CSS and JavaScript. No build step, nothing loaded from the internet.

```bash
# in the repository root
python3 -m http.server 5173
```

Open <http://localhost:5173/segment-7/stage-7/>, or go through the learning path at <http://localhost:5173/segment-7/path.html>.

## How it is built

| File | Job |
|---|---|
| `src/content.js` | Every word: the four turns (question, word, example, acknowledgement), hints, checks, the end card, and the timing (the stage timer's one constant). |
| `src/validation.js` | The only checks on what is written: the brief's `validateReply`, and a helper that marks joining words without changing the text. |
| `src/state-machine.js` | The single source of truth: `transition(session, event)`, the message list rebuilt from content and replies, and `restore` for a saved session. Pure. |
| `src/storage.js` | Saving on this device, with a fallback to memory. |
| `src/main.js` | The controller: saving, the lesson kit's hooks (Pause, Listen, Hint, the stage timer), Sana's reply delay, moving on by itself, completion. |
| `src/ui.js`, `styles.css` | The chat, the comparison and the end card inside the shared lesson layout. All styles are under `.s7`. |
| `../../shared/lesson/` | Shared: the lesson kit (header with dots, Hint, Pause, Listen and timer; instruction panel; feedback bar; pop-ups). |
| `src/audio.js` | The end card's narration. |
| `../src/styles.css`, `../src/cover.js`, `../src/stages.js` | Shared: shell and design system, launch cover, learning-path progress. |

Stage 7 does not depend on Stage 6's state or recorder. Outside this folder, Stage 7 was added to the stage list (`../src/stages.js`) and the dev menu.

```
chat (four turns in one conversation) -> compare -> end card -> complete
The stage timer (lesson kit) runs in the chat and the comparison; at 0 the whole stage starts again.
```

### The screen (the shared lesson layout)

The stage uses the lesson kit in `shared/lesson/` (rules in its README), like Stage 4:

- **Header:** back to the learning path, four progress dots (one per reply), the title, then Hint (only after a Send without the word), Pause, Listen (the end card's narration) and the timer.
- **Instruction panel:** "Reply in one sentence. Join your ideas using the word shown." in the chat; the brief's comparison line on the comparison; none on the end card. No "Reply 2 of 4" chip.
- **Body:** the chat is two white cards: the conversation with Sana on the left, the reply box on the right (the word to use, the text box, three live checks, Send). On a narrow screen the reply box sits under the conversation, with Send beside the text box; with the phone keyboard open the chat's own header makes way for the messages.
- **Feedback bar:** "Not quite", "Hint", "Here it is" and "That's it!" (see below). The capital-letter and full-stop advice stays under the checks, because it is advice, not a right or wrong.

### How the chat behaves

- **One conversation that grows.** Sana's messages are grey on the left with her picture; the learner's are green on the right. Messages are added, never redrawn, and the newest stays in view.
- **The text box is not focused for the learner**, so the phone keyboard does not open by itself. Once they are typing it stays put between turns: the box is built once and only made read-only for the moment Sana is answering.
- **Above and under the box:** the word to use ("use: but") and three live checks with icons and text: Joining word used, Capital letter, End punctuation. They update on typing and on paste.
- **Only the joining word decides whether Send works.** It is matched as a whole English word in any case, so "butter" does not count as "but". Capital letter and end punctuation (`.`, `?` or `!`) are advice: "Start with a capital letter." and "End with a full stop." appear once the learner has typed, and never block Send.
- **Send looks off but can still be pressed** when the word is missing (`aria-disabled`, not `disabled`), so it can say why. Send is the learner's answer, not a Next.
  - First time: "Not quite: Not sent yet. Have another look at your reply." Nothing is added to the chat, and the Hint button appears. Hint marks the word to use and its check, and puts "Use 'but' to join your two ideas." in the bar.
  - Second time: "Here it is" with the example and a short reason, and **Use the example** under the box. The learner can still write their own.
- **Use the example** puts the example in the box; the learner sends it. It is noted as "Example used". **Skip is no longer offered** (the lesson kit has no moving-on buttons, and Use the example already means nobody is stuck); the logic still reads a skipped turn from a conversation saved before this change.
- **A sent reply appears exactly as typed** (spaces, case and all), the bar says "That's it! You used “but” to join your ideas." (not for an example reply), then Sana's acknowledgement after about half a second, then the next question. Send is locked for that moment; five quick taps add one reply. With reduced motion there is no delay.
- **Enter sends; Shift+Enter makes a new line.**
- After the fourth reply the reply box says "All four replies sent." and the comparison **comes by itself** once Sana's last answer has had time to be read. There is no Compare button.

### Compare and the end card

- Each question with its word, the learner's reply and the example, side by side on wide screens and stacked on narrow ones. Joining words are bold and underlined in both; the stored text is not changed.
- The pairs are gone through **one at a time**: the one in hand has a blue edge, the ones still to come are faded, and each stays for `readTime` of its text. After the fourth, the Room 12 card comes by itself. Pause holds it.
- "Not answered" and "Example used" are labels. There are no crosses, points or right/wrong words.
- The Room 12 card: the picture, the narrator's line as text (and as sound if the file is there; Listen in the header plays it again), "Next: Filling the Form", and **Continue**, the end card's way out.
- **Continue** calls `onStageComplete({ stage: 7, completed: true, next: 'filling-the-form' })` once if the host provides it (`window.onStageComplete` or `window.lessonConfig.onStageComplete`), fires the `activityComplete` event the other stages use, marks Stage 7 done, and returns to the learning path (or `window.lessonConfig.nextActivityUrl`). The form activity itself is not part of this stage.

### Time and Pause

- **One stage timer** in the header: 15 minutes (1.5 times the 10 minutes on the learning path; `TIMING.stageLimitS` in `src/content.js`). The chat is the first screen, so it starts at once; it runs through the comparison and stops at the end card. It stands still while the stage is paused or the page is hidden, and turns amber in the last 30 seconds.
- **At 0:** "Time is up" and "Start again", which starts the whole stage again from the first question. **The saved replies and draft are removed from the device too** (otherwise a reload would bring the old conversation back into a fresh run). The old "You have been here a while" card with Resume and "Compare completed replies" is gone.
- **A reload carries on with the time that was left** (it is saved with the replies). The kit can only reset its timer to a number of seconds, so after a reload the ring counts down from that point rather than showing the time already used; the minutes shown are right.
- **Pause** (or leaving the tab) stops the narration, holds Sana's answer delay and the comparison, and saves the draft. Escape or Resume carries on; "Start again" restarts the stage as above.

### What happens to what the learner writes

- It is saved **on this device only**, in `localStorage` under `segment7.stage7.v1`: the four replies, the current draft, the turn, attempt counts, the assisted note, and the time left. It is saved after every send, a moment after each edit, and on Pause.
- A reload rebuilds the same conversation in the same order, with no doubled messages, and puts the draft back.
- It is never sent anywhere: no request with a body is ever made, and the completion event carries none of the text.
- The saved copy is **removed when the stage is finished** (Continue on the end card) and **when the stage starts again** (time up, or Start again in the pause pop-up).
- If the browser will not store it, the chat works from memory and says once that progress will not survive a reload.
- What the learner typed is always put on screen as text, never as HTML.

Development switches, not shown to learners: `?limit=20` (stage timer in seconds), `?read=300` (how long feedback and each compared pair stay, ms), `?fast=1` (no reply delay), `?silent=1` (ignore the sound file). The dev menu's jumps (`turn:1` to `turn:4`, `sent`, `compare`, `end`) land on a screen and stay there; `window.stage7.getState()` also reports `timeLeftS`, `timerRunning`, `paused` and `hintShown`.

## The narrator

The narrator is the lip-synced character from Segment 3. In this stage she is in the top-left corner of the Room 12 picture while she speaks the closing line (played by itself on arrival, and again with Listen).

She follows the stage's own sound: `src/audio.js` says which clip is loaded (`media()`), and `src/mouth-cues.js` holds her mouth shapes for the clips that are hers. How it works, what happens if she cannot be loaded, and how to remake the mouth shapes after changing a clip are in [the segment README](../README.md#the-narrator-stages-2-to-7). Tested by `node tests/guide.mjs` in `segment-7`.

## Tests

```bash
cd segment-7
node --test stage-7/tests/logic.test.js    # 11 tests
node stage-7/tests/browser.mjs             # server on port 5173 (or BASE=http://localhost:PORT/segment-7/stage-7), Google Chrome, playwright-core
```

### Results (9 December 2026, the shared lesson layout)

- Logic, validation and exact wording: **11 of 11 pass**.
- Browser: **107 of 107 pass** in desktop Chrome.
  - The lesson layout: header, four dots, the timer running from the start, no old top bar; no Next, Compare or Skip button.
  - The four questions, words, examples and acknowledgements in order; the instruction and the three checks.
  - Whole-word matching ("butter", "candy", "BUT"), turn 4 taking either word, paste, and `?` as end punctuation; advice that does not block.
  - Send without the word: "Not quite", Hint (the word and its check marked), "Here it is" with the example; "Use the example" and sending it; "That's it!" after a sent reply.
  - Replies shown exactly as typed; five quick taps add one; text that looks like markup is shown as text and does not run.
  - Compare coming by itself, one pair at a time: exact original text, all examples, joining words marked, the label, no scoring words.
  - End card coming by itself after the comparison; narration plays; the timer stopped; Continue the only button; the callback fires exactly once; saved replies removed.
  - Reload: same messages, same turn, draft back, box not focused, the time left carried on.
  - Pause (the timer and Sana's answer held, Escape resumes), a hidden page pausing, "Start again" and "Time is up" restarting the stage with the saved replies removed, Pause and Resume on the end card's narration.
  - Storage blocked: the notice, and the chat still works.
  - No request leaves the site or carries a body; the microphone is never asked for; nothing written to the console.
  - Layout at eight sizes, including 1440 x 900, 844 x 390, 360 x 640 and a 390 x 480 window standing in for a phone with its keyboard open; the newest message stays in view; targets at least 44 px; no solid "lip" shadows.
  - The chat, comparison and end card by keyboard with reduced motion on.

### Not verified

- **A real phone keyboard.** The layout was checked in a short window, which is not the same as a real on-screen keyboard, autocorrect, or dictation.
- **Listening to the narration clip.**
- **Safari, Firefox and screen readers.**

## Known limitations

- The Room 12 picture shows a door labelled "Room 12" and the two friends arriving; it is the same picture Stage 1 ends on.
- The joining-word check cannot tell whether the word really joins two ideas ("and" on its own passes). The comparison is where the learner looks at that, as the brief says.
- The narration is a synthetic prototype.

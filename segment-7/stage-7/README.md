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
| `src/content.js` | Every word: the four turns (question, word, example, acknowledgement), hints, checks, the end card, and the proposed limits. |
| `src/validation.js` | The only checks on what is written: the brief's `validateReply`, and a helper that marks joining words without changing the text. |
| `src/state-machine.js` | The single source of truth: `transition(session, event)`, the message list rebuilt from content and replies, and `restore` for a saved session. Pure. |
| `src/storage.js` | Saving on this device, with a fallback to memory. |
| `src/main.js` | The controller: saving, active time, Sana's reply delay, completion. |
| `src/ui.js`, `styles.css` | The chat, the comparison and the end card. All styles are under `.s7`. |
| `src/audio.js` | The end card's narration. |
| `../src/styles.css`, `../src/cover.js`, `../src/stages.js` | Shared: shell and design system, launch cover, learning-path progress. |

Stage 7 does not depend on Stage 6's state or recorder. Outside this folder, Stage 7 was added to the stage list (`../src/stages.js`) and the dev menu.

```
chat (four turns in one conversation) -> compare -> end card -> complete
lapse: time is up; nothing is lost. Resume the chat, or compare what was sent.
```

### How the chat behaves

- **One conversation that grows.** Sana's messages are grey on the left with her picture; the learner's are green on the right. Messages are added, never redrawn, and the newest stays in view.
- **The text box is not focused for the learner**, so the phone keyboard does not open by itself. Once they are typing it stays put between turns: the box is built once and only made read-only for the moment Sana is answering.
- **Above the box:** the word to use ("use: but") and three live checks with icons and text: Joining word used, Capital letter, End punctuation. They update on typing and on paste.
- **Only the joining word decides whether Send works.** It is matched as a whole English word in any case, so "butter" does not count as "but". Capital letter and end punctuation (`.`, `?` or `!`) are advice: "Start with a capital letter." and "End with a full stop." appear once the learner has typed, and never block Send.
- **Send looks off but can still be pressed** when the word is missing (`aria-disabled`, not `disabled`), so it can say why:
  - First time: "Not sent yet. Have another look at your reply." Nothing is added to the chat. The hint ("Use 'but' to join your two ideas.") appears with the learner's next edit, so the feedback itself carries no hint.
  - Second time: the example and a short reason, with **Use example and continue** and **Skip**. The learner can still write their own.
- **Use example** puts the example in the box; the learner sends it. It is noted as "Example used". **Skip** leaves a small "You skipped this one." in the chat, and Sana does not acknowledge it.
- **A sent reply appears exactly as typed** (spaces, case and all), then Sana's acknowledgement after about half a second, then the next question. Send is locked for that moment; five quick taps add one reply. With reduced motion there is no delay.
- **Enter sends; Shift+Enter makes a new line.**
- After the fourth turn the text box gives way to **Compare**, with the chat still visible.

### Compare and the end card

- Each question with its word, the learner's reply and the example, side by side on wide screens and stacked on narrow ones. Joining words are bold and underlined in both; the stored text is not changed.
- "Not answered" and "Example used" are labels. There are no crosses, points or right/wrong words.
- The Room 12 card comes only after the comparison: the picture, the narrator's line as text (and as sound if the file is there, with a replay button), "Next: Filling the Form", and Continue.
- **Continue** calls `onStageComplete({ stage: 7, completed: true, next: 'filling-the-form' })` once if the host provides it (`window.onStageComplete` or `window.lessonConfig.onStageComplete`), fires the `activityComplete` event the other stages use, marks Stage 7 done, and returns to the learning path (or `window.lessonConfig.nextActivityUrl`). The form activity itself is not part of this stage.

### Time

- Ten minutes of **active time** for the chat and the comparison; it does not run while the page is hidden. No countdown is shown. The end card is not timed.
- When it runs out during the chat: a neutral notice with **Resume** (same turn, draft kept, a fresh stretch of time) and **Compare completed replies** (unsent turns read "Not answered"). Nothing is erased.
- While comparing, running out of time changes nothing.

### What happens to what the learner writes

- It is saved **on this device only**, in `localStorage` under `segment7.stage7.v1`: the four replies, the current draft, the turn, attempt counts, the assisted and skipped notes, and the time used. It is saved after every send and skip, and a moment after each edit.
- A reload rebuilds the same conversation in the same order, with no doubled messages, and puts the draft back.
- It is never sent anywhere: no request with a body is ever made, and the completion event carries none of the text.
- The saved copy is **removed when the stage is finished** (Continue on the end card). That is my choice: the brief asks that a lapse must not clear it, and gives no rule for after completion.
- If the browser will not store it, the chat works from memory and says once that progress will not survive a reload.
- What the learner typed is always put on screen as text, never as HTML.

Development switches, not shown to learners: `?limit=6000` (time limit in ms), `?fast=1` (no reply delay), `?silent=1` (ignore the sound file).

## The narrator

The narrator is the lip-synced character from Segment 3. In this stage she is in the top-left corner of the Room 12 picture while she speaks the closing line.

She follows the stage's own sound: `src/audio.js` says which clip is loaded (`media()`), and `src/mouth-cues.js` holds her mouth shapes for the clips that are hers. How it works, what happens if she cannot be loaded, and how to remake the mouth shapes after changing a clip are in [the segment README](../README.md#the-narrator-stages-2-to-7). Tested by `node tests/guide.mjs` in `segment-7`.

## Tests

```bash
cd segment-7
node --test stage-7/tests/logic.test.js    # 11 tests
node stage-7/tests/browser.mjs             # server on port 5173, Google Chrome, playwright-core
```

### Results (2 December 2026)

- Logic, validation and exact wording: **11 of 11 pass**.
- Browser: **89 of 89 pass**, in desktop Chrome.
  - The four questions, words, examples and acknowledgements in order; the instruction and the three checks.
  - Whole-word matching ("butter", "candy", "BUT"), turn 4 taking either word, paste, and `?` as end punctuation; advice that does not block.
  - Send without the word: nothing sent, the neutral line, the hint on the next edit, the example on the second try; the example route and the skip route.
  - Replies shown exactly as typed; five quick taps add one; text that looks like markup is shown as text and does not run.
  - Compare: exact original text, all examples, joining words marked, the two labels, no scoring words.
  - End card only after the comparison; narration plays; the callback fires exactly once with the right details; saved replies removed.
  - Reload: same messages, same turn, draft back, box not focused.
  - Time: notice, Resume, hidden-page pause, Compare completed replies, staying put while comparing.
  - Storage blocked: the notice, and the chat still works.
  - No request leaves the site or carries a body; the microphone is never asked for; nothing written to the console.
  - Layout at seven sizes, including 360 x 640 and a 390 x 480 window standing in for a phone with its keyboard open; the newest message stays in view when the text box grows.
  - The chat, comparison and end card by keyboard with reduced motion on.

### Not verified

- **A real phone keyboard.** The layout was checked in a short window, which is not the same as a real on-screen keyboard, autocorrect, or dictation.
- **Listening to the narration clip.**
- **Safari, Firefox and screen readers.**

## Known limitations

- The Room 12 picture shows a door labelled "Room 12" and the two friends arriving; it is the same picture Stage 1 ends on.
- The joining-word check cannot tell whether the word really joins two ideas ("and" on its own passes). The comparison is where the learner looks at that, as the brief says.
- The narration is a synthetic prototype.

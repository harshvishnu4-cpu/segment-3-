# Stage 07 — Write It Joined

> **Changed by the shared lesson layout (December 2026).** The stage now uses the lesson kit in `shared/lesson/` (see its README and this stage's README). Where this brief says otherwise, the kit wins:
> - **Layout:** the kit's header (back, four progress dots, title, Hint, Pause, Listen, timer), instruction panel and feedback bar. The chat is two white cards: the conversation on the left, the reply box (word chip, text box, three checks, Send) on the right; on a narrow screen the reply box sits under the conversation.
> - **No Next or Continue inside the stage.** After reply 4 the comparison comes by itself (no Compare button); the pairs are gone through one at a time and the Room 12 end card follows by itself. The end card keeps Continue. Typing and Send stay (the learner's answer).
> - **Wrong tries:** the first Send without the word is "Not quite" and the Hint button (the hint comes from it, not from the next edit); the second is "Here it is" with the example and reason, and "Use the example" (the learner still sends it). **Skip is not offered.**
> - **Time:** one stage timer of 15 minutes (1.5 × the 10 minutes on the learning path) in the header replaces the 10-minute lapse notice with Resume / Compare completed replies. At 0 the whole stage starts again, and the saved replies and draft are removed. A reload carries on with the time left.

## Developer brief
Build a standalone mobile-first interactive HTML writing activity for Segment 7, distinct from Stage 6. Duration: 10 ± 2 minutes. Learning objective G-P3: join ideas with and, but and because in writing. Ungraded. The learner chats with Sana about going to the market and their first day, compares their own four replies with examples, then sees the Room 12 story transition. No microphone, highlighting exercise, speech recognition or required audio input.

## 1. Experience and visual direction
- Full-screen messaging-app simulation, not a sequence of worksheet cards. Keep previous messages in one scrollable conversation; the conversation grows naturally.
- Sana's messages appear left in grey bubbles with her existing small profile picture; learner messages right in green bubbles. Use a simple header with avatar and name, subtle timestamps only if useful (not required).
- Use the existing course art style and characters, minimal clutter. Keep composer anchored above the mobile keyboard using responsive layout and safe-area padding; ensure focused inputs remain visible.
- Above composer, show a compact joining-word chip. Beside or above the input, show three live check indicators with text: Joining word used, Capital letter, End punctuation. Do not use colour alone.
- Suggested bubble entry 180 ms, brief 350–600 ms reply delay (skip on reduced motion); no fake typing delays that impede progress.

## 2. Flow
```mermaid
flowchart TD
 A[Chat with Sana] --> B[Write reply 1]
 B --> C[Write reply 2]
 C --> D[Write reply 3]
 D --> E[Write reply 4]
 E --> F[Compare your replies]
 F --> G[Room 12 story end card]
 G --> H[Continue to filling the form]
```

### Screen 1 — Open chat
Show Sana's header, short instruction: **Reply in one sentence. Join your ideas using the word shown.** The first message arrives automatically. Focus the text input only on learner action, to avoid opening the keyboard unexpectedly. Start the 10-minute stage timer on entry. No separate teaching popup; this is application practice.

### Screen 2 — Chat interaction (four turns in the same screen)

| Turn | Sana asks | Chip | Model reply (hidden until comparison) | Sana acknowledgement |
|---|---|---|---|---|
| 1 | Hi! Can you come to the market today? | use: but | I want to come, but I am busy till 5. | Oh OK! |
| 2 | OK! What do you need to buy? | use: and | I need a notebook and a pen. | Nice! |
| 3 | Why do you need them? | use: because | I need them because my classes start tomorrow. | Good luck! |
| 4 | How was your first day? | use: and / but | I got lost, but Meera helped me. | So happy for you! |

For each turn:
1. Append Sana's question. Scroll to latest message without stealing keyboard focus. Show requested joining-word chip. Reset composer and turn-specific attempts.
2. Learner types one sentence using a normal text input/textarea and native keyboard. Preserve their exact text. The instruction asks for one sentence but do not add a sentence-count or spelling gate.
3. Update the three checklist circles live on input, including paste. Show gentle notes for missing capital or punctuation after interaction: “Start with a capital letter.” / “End with a full stop.” Accept `.`, `?`, `!` as specified.
4. Send is visually disabled when the required joining word is absent. To meet the required feedback on attempted disabled Send, use an accessible button with `aria-disabled=true` and guarded click/keyboard handler rather than native `disabled` (or an equivalent separate feedback control). Do not append a message on an invalid send.
5. On first invalid Send attempt: neutral feedback, no hint. Then show a targeted hint for the next attempt: “Use 'but' to join your two ideas.” (substitute current target). For turn 4 use “Use 'and' or 'but' to join your two ideas.” On the second invalid attempt show the model sentence and a short reason, and offer an explicit **Use example and continue** or **Skip** action so no learner is trapped. If using the example, populate the input and let the learner send it; mark as assisted locally. Never silently write it on their behalf.
6. When joining-word condition passes, Send activates even if capital or punctuation is missing. Preserve checklist feedback; do not block or grade. Append the learner bubble exactly as typed, then Sana's acknowledgement, then next question. Do not insert the model response automatically.
7. After reply 4, replace the composer with **Compare**. Keep the chat visible until Compare is tapped.

### Validation specification
Use English whole-word token matching (case-insensitive), not substring checks. Capitalization and ending punctuation are advisory only. No semantic correctness, spelling, grammar analysis or backend scoring. Trim for checking, not for altering stored text.

```js
const allowed = [['but'], ['and'], ['because'], ['and', 'but']];
function validateReply(raw, turnIndex) {
  const value = raw.trim();
  const tokens = value.toLowerCase().match(/[a-z]+/g) || [];
  return {
    joiningWord: allowed[turnIndex].some(word => tokens.includes(word)),
    capital: /^[A-Z]/.test(value),
    punctuation: /[.?!]$/.test(value),
  };
}
```
Examples: `butter` fails but; `candy` fails and; `BUT` passes but; turn 4 accepts either and or but (both present is not a reason to block). This lightweight check cannot determine whether a word truly joins two ideas; comparison and learner reflection address that limitation.

### Screen 3 — Compare replies
Show all four learner replies beside their corresponding models, in stacked pairs on narrow screens. Preserve original question context and highlight joining words in each reply without changing the stored text. If skipped, label “Not answered”; if assisted, label “Example used.” Do not use red crosses, points, or correct/incorrect labels. Show:

“Your replies don't have to match. Check: did you use the joining word to join two ideas?”

Optional local self-reflection checkboxes are not required and must not block Continue. CTA: **Continue**.

### Screen 4 — Story end card
Transition from chat UI to full-screen course illustration. Show Ananya and Meera at the Room 12 door, a small queue visible inside and a desk with forms. Use the existing character designs and college corridor art direction; maintain consistent room signage and character appearance. Keep composition clean, with title and CTA outside important character faces.

Narrator: “Ananya and Meera found Room 12. Next, they have to fill in a form.”

Text: **Next: Filling the Form**. CTA: **Continue**. Audio optional replay if supplied; text always available. Continue invokes `onStageComplete({stage:7, completed:true, next:'filling-the-form'})` if host integration exists, otherwise local completion. Do not implement the next form activity in this stage.

## 3. Timer and persistence
- 10-minute active-time maximum for chat and comparison (approximately 2 minutes per reply plus comparison). On lapse, preserve replies already sent; persist current turn and draft locally. Present a neutral time-lapse notice and **Resume** from first unsent turn, or **Compare completed replies** to move on without losing work. If already comparing, remain there. Do not erase completed work or force restart from turn 1.
- Pause active timer when tab is hidden; avoid punitive visible countdown.
- Store replies, draft, attempt counts, assisted/skipped flags, turn index and elapsed time under `segment7.stage7.v1` in localStorage. If storage unavailable, use memory and show a brief notice that progress will not survive reload. Never send typed text to backend, external logging, AI, or analytics. Provide a local reset only if explicitly requested or host policy requires it; do not clear sent replies on normal lapse.

## 4. Development architecture
Suggested independent directory:
```
stage-07/
  index.html
  styles.css
  app.js
  content.js
  validation.js
  storage.js
  assets/images/sana.webp
  assets/images/room-12-end.webp
  assets/audio/room-12-narration.mp3
```
Vanilla HTML/CSS/JS; offline assets; no CDN/runtime dependency. No dependency on Stage 6 state or recorder. Native input, no custom keyboard needed. Use `textContent` or safe DOM construction for all learner strings to prevent markup injection. Use a single message array with stable IDs and roles, and a state machine `chat → compare → end → complete`. Suggested state: `turnIndex`, `messages`, `replies`, `draft`, `attemptsByTurn`, `elapsed`, `phase`, `assistedFlags`, `skippedFlags`. Persist after every send, skip or draft edit (debounced). On reload reconstruct messages from content and saved replies without duplicate acknowledgements. Lock Send during transition; completion callback fires once. Use accessible labels, visible focus, polite live regions for new messages and checklist changes, and reduced-motion support.

Asset files are expected from the course team, not included in this spec. If avatar missing, show initials; if end-card art missing, show text and simple Room 12 sign placeholder; missing narration must not block progression.

## 5. QA / acceptance
- Four exact prompts, requested words, model replies and acknowledgement messages appear in the correct order.
- Send cannot submit without a whole-word target; attempted disabled Send provides accessible feedback. Capital/punctuation checks remain advisory and accept . ? !.
- First wrong try, next-attempt hint, second-wrong reveal and assisted/skip pathways are tested.
- Chat remains readable with native keyboard open; previous messages remain in order; rapid taps do not duplicate replies.
- Compare shows exact original learner text and all models; no scores or spelling correction.
- Timer lapse and reload preserve completed replies and restore position; no network transmission of learner writing.
- Room 12 end card appears only after comparison; next-stage callback works or local completion is displayed.

## 6. Implementation assumptions
The supplied context does not include assets, a host API contract, or an exact lapse/skip UI. Proposed defaults: continuous chat instead of four separate pages, accessible guarded Send, optional assisted/skip escape after two wrong attempts, active-time timer with resume/compare, and localStorage persistence. Replace with established course conventions where they exist without changing the learning objectives or privacy restrictions. The brief calls the third check “full stop” but accepts question and exclamation marks; this spec labels it “End punctuation” to match the actual validation.

# ASK AGAIN — Visual storyboard and implementation brief

**Scope:** Interactive HTML activity only; no subsequent Ananya story. Target duration 10 ± 2 minutes. Eight supplied visual references, with intermediate UI states rendered dynamically. Preserve the generated 16:9 cartoon visual style, palette and layout. The learner practises one repair phrase in three everyday situations. No scoring or penalty.

## Shared interaction contract

Intro → Listen → Choose → Feedback → Rehearse → Clear reply → Next (repeat for three situations) → Wrap → Completion.

For each situation: play context narration, then unclear audio; keep choices hidden until audio ends. Do not reveal the reply text during initial listening (optional accessibility transcript may be explicitly opened). Show two equally prominent choices. Ask again plays that situation's praise (bus “Well done!”, market “Good choice!”, phone “Great job!”); Guess plays its nudge (bus “It is better to ask again.”, market “Ask again to be sure.”, phone “It is better to confirm than to guess.”) (script of 22 December 2026). Both lead to the same rehearsal. Display “Sorry, could you say that again?” with a mic button. Record only locally with permission, allow stop and Done, and provide a no-mic path. Do not score or submit recordings. Only after rehearsal play the clear reply and reveal its bubble; fill the corresponding dot after clear audio ends. Next becomes enabled. Keep the same environment and characters throughout each situation. At 120 seconds of inactivity on an actionable prompt, re-present it without penalty; pause during media, recording and hidden tabs; do not loop audio automatically forever.

## Visual storyboard

### 01 — Introduction

![Introduction](references/01-intro.png)

- **Visual:** Narrator faces learner; three empty dots; Start and replay.
- **Audio / VO:** Every day, people give us information. Sometimes we miss information because they speak fast, sometimes it is noisy, sometimes we do not understand. When you do not catch it, guessing can take you to the wrong place. Asking takes just one line: “Sorry, could you say that again?” Let’s practise it until it comes easily.
- **Interaction:** Reveal phrase on cue; unlock Start when narration ends.
- **Next:** Bus listening state.

### 02 — Bus — listen and choose

![Bus — listen and choose](references/02-bus-choice.png)

- **Visual:** Crowded bus, conductor near door, speaker button, two choice buttons.
- **Audio / VO:** You’re in a crowded bus. You ask the conductor, “Which is the next station?” Conductor (fast, engine noise): “Next stop Gandhi Chowk, get down from the back door!”
- **Interaction:** Initially hide question and choices; after audio ends reveal “Do you guess, or ask?” and Ask again / Guess. Keep all dots empty.
- **Next:** Branch feedback, then rehearsal.

### 03 — Bus — rehearse and clear reply

![Bus — rehearse and clear reply](references/03-bus-response.png)

- **Visual:** Learner speech bubble, microphone, conductor bubble, feedback, Next.
- **Audio / VO:** Clear conductor: “Next stop Gandhi Chowk. Get down from the back door.”
- **Interaction:** First show phrase and mic only; after Done reveal conductor reply and play clear audio. Fill dot 1 at audio end. Enable Next.
- **Next:** Market listening state.

### 04 — Market — listen and choose

![Market — listen and choose](references/04-market-choice.png)

- **Visual:** Shopkeeper serving a customer, market lane, speaker, two choice buttons.
- **Audio / VO:** You’re in a busy market looking for a chemist. You ask a shopkeeper. Shopkeeper (fast, crowd noise): “Go past the temple, turn right, third shop.”
- **Interaction:** Reveal choices after audio; one dot filled. Do not show direction hints in the illustration overlay.
- **Next:** Branch feedback, then rehearsal.

### 05 — Market — rehearse and clear reply

![Market — rehearse and clear reply](references/05-market-response.png)

- **Visual:** Learner and shopkeeper, phrase and mic, clear reply bubble, feedback, Next.
- **Audio / VO:** Clear shopkeeper: “Go past the temple, turn right, third shop.”
- **Interaction:** Show rehearsal before reply; fill dot 2 after clear audio. Enable Next.
- **Next:** Phone listening state.

### 06 — Phone — listen and choose

![Phone — listen and choose](references/06-phone-choice.png)

- **Visual:** Learner holding phone, friend inset, weak-signal icon, speaker and choices.
- **Audio / VO:** Your friend has invited you home and is telling you her address on the phone. The line keeps breaking. Friend (with dropouts): “12 Lake View Road, near the post office.”
- **Interaction:** Hide address until clear reply. Reveal choices after unclear audio. Keep first two dots filled.
- **Next:** Branch feedback, then rehearsal.

### 07 — Phone — rehearse and clear reply

![Phone — rehearse and clear reply](references/07-phone-response.png)

- **Visual:** Phrase and mic, friend inset, address bubble, feedback, Continue.
- **Audio / VO:** Clear friend: “12 Lake View Road, near the post office.”
- **Interaction:** Reveal address after rehearsal; fill third dot after audio. Continue opens wrap, not the external story.
- **Next:** Wrap.

### 08 — Wrap — completion

![Wrap — completion](references/08-wrap.png)

- **Visual:** Narrator, prominent phrase, three filled dots, Continue and replay.
- **Audio / VO:** Three places, three fast or unclear messages, and the same simple fix each time: “Sorry, could you say that again?” The more you use it, the more naturally it comes. Now let’s see if Ananya remembers this on her first day.
- **Interaction:** Unlock Continue after narration; dispatch completion event once.
- **Next:** End of this module.

## Reference corrections and assumptions

The images are visual references, not production-ready layers. Correct inconsistent dot colors/counts using a single progress component. Keep the conductor uniform and learner backpack consistent within a situation. Remove duplicate learner/narrator from bus choice composition. Use a female phone friend as specified in the brief (reference shows a boy). The phone address is a fictional placeholder taken from the generated image because source dialogue was missing. The Guess feedback and listening-only / rehearsal-only states are not separately illustrated; build them using the same layout. The images combine rehearsal and response for illustration, but never reveal both prematurely in the actual activity. Keep the original cartoon style rather than changing to the previous proposed graphic-novel style.

## Acceptance criteria

All six choice branches work; replay never overlaps; microphone denied or absent does not block completion; progress advances exactly once per completed situation; no negative marking; keyboard and touch controls work; missing media is clearly handled; no external story is built.

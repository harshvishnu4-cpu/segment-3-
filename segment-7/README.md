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
| `src/ui.js`, `src/styles.css` | Prompt, bubble, microphone ring, hints, subtitles, cards. |
| `src/art.js` | Placeholder corridor and figures. |
| `src/assets.js`, `src/asset-list.js` | Which supplied files exist (list written by `tools/refresh-assets.mjs`). |

Phases: `INTRO → GUIDED_PLAY ↔ GUIDED_STOP → GUIDED_END → INDEPENDENT_PLAY ↔ INDEPENDENT_STOP → REVIEW → CHECK_1 → CHECK_2 → COMPLETE`, plus `TIMEOUT`.
Events: `START, SCENE_END, STOP_REACHED, RECORD_DONE, SKIP, RUN_END, ANSWER, CONTINUE, REPLAY, TIME_LIMIT` (and internal `PERMISSION, RECORD_STATUS, MUTE`). An event that is late, repeated or out of order returns the same session, so a double tap cannot advance twice.

### Decisions where the brief left a choice

- **Recording time:** a five-second ring, then three more seconds on an amber ring with "Still recording · N more seconds". Hard stop at eight seconds.
- **Starting the microphone:** Start asks for permission. If allowed, recording begins by itself at each stop. "Start without microphone" skips the request; each stop then offers a microphone button.
- **Skip** throws that recording away. **Done** keeps it.
- **Independent round:** Ananya's four lines are replaced by a short silent beat; nothing is played back until the review screen.
- **Meera's name** appears in subtitles only after she has said it.
- **Time limit:** seven minutes from Start, stopped once the stage is complete. A "1 minute left" note appears near the end. When time runs out the learner sees "Time is up", recordings are deleted and the stage restarts.
- **Page hidden:** playback pauses, an active recording is ended and kept, and the learner taps Continue to resume. The time limit does not run while paused.
- **Presentation:** the same shell and design system as Segment 3 (black top bar with Back, light rounded panel, pill buttons on a solid lip, option cards). The brief asked for a full-screen stage with no page chrome; this was changed on request so both segments look like one product.

### Privacy

Clips are held in this page's memory only. They are deleted on replay, on timeout and when the page is closed. There is no upload, speech recognition, scoring or storage. The completion event carries only `{ activity, attempts }`.

### Host page

```js
window.lessonConfig = { onComplete(detail) {}, nextActivityUrl: './next.html' };
window.addEventListener('activityComplete', (e) => {}); // fired once
```

With no `nextActivityUrl`, Continue on the last screen shows "That is the end of this part."

Development switches, not shown to learners: `?speed=6` (faster scenes), `?budget=20000` (shorter time limit, in ms), `?fakeMic=1` (silent stand-in recorder).

## Tests

```bash
node --test tests/state-machine.test.js   # 9 tests, no browser
node tests/browser.mjs                    # needs the server running, Google Chrome and playwright-core
```

`tests/browser.mjs` finds `playwright-core` in this folder or in `../segment-3/node_modules`.

### Results (2 December 2026)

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

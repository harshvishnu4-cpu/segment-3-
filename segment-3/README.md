# Ask Again — interactive activity

> **Changed on 22 December 2026 (late): the header's blue label says "Teaching".** It said "Learn". All three stages, while the narrator or the story is on (the green one still says "Practise"). One word in `shared/lesson/lesson.js` (`MODES.learn.word`); the mode's name in code is still `learn`. The longer word fits the header at ten window sizes from 360 × 640 to 2560 × 1440 (no overlap with the title, the progress bar or the buttons).

> **Changed on 22 December 2026 (late): a pass over the interface.** No words, colours or fonts changed. (1) **Feedback panel:** its label ("Not quite", "That’s it!", "Hint") now stands on its own small line over the words, in the colour of its kind (amber-brown `#7a4a00`, green, blue). On one line it read as part of the sentence ("Not quite Not right. Go straight first."). (2) **Listen again** in the header has its own icon, a speaker with a turning arrow. It had the same speaker as the sound on / off button in the bottom-left corner. Pause and Listen again also have a tooltip now. (3) **Phones (up to 520 px wide):** the Hint button is Swiftee alone in a round button (two frames of the sprite sheet showed in a squeezed box), and it has the name "Hint" for screen readers; the stage's title, which was cut to "Ask A…" beside the timer, sits small on the line under the header, at the right of the Learn / Practise label; the corner buttons step over the feedback panel by the panel's own height, so a three-line Hint no longer covers them. (4) **A phone on its side:** the feedback panel sits between the corner buttons, which stay where they are (lifted, previous / next covered the second choice). (5) **Windows near 800 × 600:** the panel keeps 134 px free on each side (it was 110), so a long Hint no longer touches the previous-screen button. Looked at and left as they are: the cream band under the floor in Stage 3 (the building's floor ends there by design) and the full-screen button's place on the learning path (Segment 5's). Files: `shared/lesson/lesson.css`, `shared/lesson/lesson.js`.

> **Changed on 22 December 2026 (night): Stage 3 without its line of help and without the two ending pictures.** (1) The grey line under the task bar, "Hold an arrow, or an arrow key, to walk Ananya that way." (on touch screens "Hold an arrow to walk Ananya that way."), is removed with its element; the game moves up into its space. The narrator's spoken line about the arrows and the screen reader's message are unchanged. (2) After Ananya walks into Room 12 the game no longer cuts to the two pictures of the registration desk. The corridor stays on screen (Room 12's door open, Ananya at the desk), she says "Here it is! Room 12.", the narrator says her closing line, and "Segment 3 complete!" comes up over the dimmed corridor. On a phone, where the moves card under the game goes at that moment, the change of size happens behind a short dip to black. The four picture files (`registration-1-arrives.webp`, `registration-2-hands-over.webp` and their `-glow` copies in `src/assets/art/stage3/`) are deleted. Code: `src/stage3/ui.js` (`showEnd`), `src/stage3/game.js` (`showEnding`), `src/styles/stage3.css`.

> **Changed on 22 December 2026 (night): the feedback panel is narrower.** All three stages, the panel that comes up after an answer ("That’s it!", "Not quite", "Here it is") and the Hint. It had 80 px either side of its words and 36 px above and below, so a short line such as "Well done!" sat in a wide, tall slab. Now it has 40 px at the sides (84 px on the left, where Swiftee stands) and 22 px above and below, corners 22 px, and a softer glow. A long line no longer runs in one strip across the screen: the panel stops at 640 px (times the big-screen zoom), the words turn onto a second line, balanced, and the panel closes round them (`fitFeedback()` in `shared/lesson/lesson.js` gives the words' box their own width; it runs again when the window changes size). At a 1440 × 900 window "Not quite It is better to ask again." is 527 px wide and 78 px high. Phones are unchanged (the panel runs across the foot). No words changed. Styles: `shared/lesson/lesson.css` ("The feedback panel").

> **Changed on 22 December 2026 (night): the say-it screen's mic bar is quieter, and its buttons are tidier.** Stages 1 and 2, the say-it and recording screens. The white bar on the picture's foot was 92 % of the picture's width and 107 px high, with a 108 px mic standing out of it and heavy 28 px words; it drew the eye off the scene. Now (sizes at a 1440 × 900 window; they follow the window, `--cd`): the bar is two thirds of the picture (480 px at least) and 72 px high; the mic is a 56 px navy circle inside the bar's end (44 px at least), with no white ring; the placeholder "Tap the mic and say it." is 20 px, medium weight, grey `#6a7080` (4.9 : 1 on white), and the learner's own words are 20 px semibold. The row under the picture (Optional, Hear my try, Done) no longer touches the picture: the picture ends 12 px above it. "Optional" is darker (`#5f6675`) and 15 px; "Hear my try" is a white pill with a grey edge, so it reads as a button; Done is at least 112 px wide; the buttons' words are 18 px. On phones the mic also sits inside the bar (44 px). No words changed. Styles: `shared/lesson/lesson.css` ("the speaking question", and "say it: the answer bar" in the big-screen block).

> **Changed on 22 December 2026 (night): the question screens take the Communication design again (266:1866).** This replaces the left and right layout in the next note. Stages 1 and 2, the guess-or-ask question (and the same screen while the feedback shows), on a window larger than 760 × 560: the question bar runs across the column, the whole picture stands big in the middle under it (16:9), and the white answer card lies over the picture's foot with "Tap to select an option." (Stage 2: "Ananya’s choice. Tap to select an option.") on top and A and B side by side. The picture darkens towards its foot so the card stands clear. At a 1440 × 900 window the picture is 1110 × 624 px. When the feedback panel or the Hint would cover an option, the card moves up (`lesson.js` keeps the panel's height in `--lk-fb-h`). The situation's name under the picture ("On the bus", "In the corridor at 10:00") is hidden on this layout, as the design has none; phones still show it. Layout only: colours, fonts and words are the site's own, and no words changed. Unchanged: the screen where the scene is watched (289:2894 has a question over it; the site has no words for that moment), the say-it and recording screens, and small windows (a phone on its side keeps picture left, choices right; an upright phone keeps picture, then choices). Styles: `shared/lesson/lesson.css` ("The question screen", in "The Communication design's screens").

> **Changed on 22 December 2026, replaced the same night (see the note above): the question screens are left and right again.** Stages 1 and 2, the guess-or-ask question (and the same screen while the feedback shows): back to the layout from before the Communication design. The question bar runs across the top; under it the picture stands on the left (the whole scene, 16:9, corners 24 px) with the situation's name under it ("On the bus", "In the corridor at 10:00"), and the white answer card stands on the right, as tall as the picture, with "Tap to select an option." (Stage 2: "Ananya’s choice. Tap to select an option.") on top and A and B one under the other, sharing its height. The picture is 1.2 times the card's width, as before; at a 1440 × 900 window the picture is 682 × 384 px, the card 569 px wide, 22 px between them, and the question bar spans both (sizes follow the window, `--cd`). The card no longer floats over the picture's foot, so it no longer moves up when the feedback or the Hint shows: the feedback panel floats in the space under the row. Unchanged: the header, the colours, the feedback panel, the say-it and recording screens, and phones (a phone on its side already had the picture on the left and the choices on the right; an upright phone has the picture, then the choices under it). Styles: `shared/lesson/lesson.css` ("The say-it screen (226:2222) … The question screen", in "The Communication design's screens"); the older left / right rules in `src/styles/stage1.css` and `stage2.css` still serve phones.

> **Changed on 22 December 2026 (evening): one line for every guess.** After a guess the narrator now says "It is better to ask again." in all three situations (the market had "Ask again to be sure.", the phone call "It is better to confirm than to guess."). After "Ask again." she still says "Well done!" (bus), "Good choice!" (market), "Great job!" (phone). The market's and the phone's guess clips are the bus line's ElevenLabs recording, cues and word times, copied; no new recording was made.
>
> **Changed on 22 December 2026 (evening): the mic bar says only "Tap the mic and say it."** The second half of the line, "No mic? Say it out loud, then tap Done." (Stage 2: "Say it aloud, then tap Done."), is removed from the mic bar on both say-it screens. Where the browser has no microphone at all, the bar still says "No microphone here. Say it out loud, then tap Done." (a different line, for that case only).
>
> **Changed on 22 December 2026 (later still): a colour for each phrase, and a new clip for the conductor's reply.** The four ways to ask again, shown either side of the narrator in Stage 1's opening, are each their own colour: blue, green, amber and purple (pale pills with dark words of the same colour; they were all blue). On the bus, the conductor's reply ("Next stop Gandhi Chowk. Get down from the back door.") is a new clip from Drive (`hf_20261222_061135_55b06e53-….mp4`): the hard-to-catch version (`bus-unclear.mp4`: 1.2 × speed, engine noise) and the clear one (`bus-clear.mp4`) are made from it, lined up and colour-matched to the scene as before, and the bus scene picture and its "puzzled" picture are frames of it. The learner's question clip and every word are unchanged. See ASSETS.md, "Scene videos".
>
> **Changed on 22 December 2026 (later): full stops on the two options, and the testing menu in the top-left corner.** The answer options read "Ask again." and "Guess." (Stage 1 and Stage 2; they had no full stop). Stage 3's "Ask again" button, which repeats the directions, is unchanged. The testing menu (`../dev/dev-menu.js`, the only file of the `dev` folder) is now a small yellow hamburger button in the very top-left corner of every page, clear of each page's back button (it was a round button at the bottom left). Its list of every screen marks the one you are on, and closes when a screen is chosen, on a click or tap anywhere outside it, and on Escape. With the button gone from the bottom left, the sound button is back in its own corner while testing, as learners see it (`html.lk-has-jump` and its three rules are gone from `lesson.css` and `path.css`). The menu shows on localhost always and on the hosted site only after `?dev=1`. To remove it: delete the `dev` folder and the one line marked `DEV MENU` in each of the five pages. Checked at 1440 × 900, 844 × 390 and 390 × 844 on all five pages: 111 checks.
>
> **Changed on 22 December 2026: Stage 1's feedback, one pair of lines for each situation.** After the learner chooses, the narrator says (and the feedback panel shows) a line of that situation's own. Bus: "Well done!" for Ask again, "It is better to ask again." for Guess. Market: "Good choice!" and "Ask again to be sure." Phone: "Great job!" and "It is better to confirm than to guess." (Before: "Good instinct — asking beats guessing." and "Guessing is risky. Let’s try asking instead." on all three.) The six lines are new ElevenLabs recordings in the narrator's voice (`feedback-ask-bus.mp3` … `feedback-guess-phone.mp3`, with cue files and word times); the two old recordings are removed. The panel's headings ("That’s it!", "Not quite"), the Hint and Stage 2's feedback are unchanged. Words: `FEEDBACK` in `src/data/content.js`.

> **Changed on 22 December 2026: the ways to ask again are chips, either side of her.** Stage 1's opening, where she says the four phrases: each phrase is a chip in the style of the header's Learn label (a pill, light blue `#e6edff`, dark blue bold words `#2a4597`). Two are on her left and two on her right, beside her face: the first and third phrases on the left, the second and fourth on the right. Each pops in as she starts to say its phrase, and the ones not yet said keep their places, so nothing moves. They are behind her, so her hands pass in front of them when she gestures. On an upright phone there is no room beside her, so they sit one under another above her head. (Earlier the same day they were sticky notes, then postage stamps; both were too big.) The words are unchanged. Styles: `shared/lesson/lesson.css` (".lk-open__bubble.is-list", Segment 5's look); `bubble()` in `shared/lesson/lesson.js` leaves a line's entrance to the look when the look animates it.

> **Changed on 22 December 2026: the narrator is the one in the Drive video, and her lips follow every line.** In all three stages, wherever she appears, the drawn narrator (layered pictures) is replaced by the narrator filmed in the Drive folder "seg 3" (take 2, `video 2.mp4`: shorter wavy hair, a nose stud, the sage blazer, jeans). The video is filmed on a green screen; `narrator-video.js` takes the green out as it draws her (WebGL) and shows her still (mouth shut, arms down) when she is quiet. **Her voice is the ElevenLabs recordings throughout** (the four lines that used the video's own sound for a few hours, the bus, market and phone situations and the wrap-up, have their ElevenLabs recordings, cues and word times back; `assets-source/audio/pre-video/` is gone). The take was filmed to an older script, so the mouth in it says other words. **Her lips are therefore drawn on:** as she talks, her lips in each frame are replaced by one of nine mouths cut from the same take, one for each mouth shape of the line's cue file (the ElevenLabs recording's own timing; the same cue files the drawn narrator uses), turned and sized to her face in that frame. A mouth is her lips and the plain skin round them only, its edge always inside skin, so her jaw, chin and neck are the frame's own (the first cut ran from mouth to chin and showed a second jaw line over hers: fixed the same day). So her lips follow the words heard and shown, whichever line it is; her eyes, head and hands are the take's. Stage 3's opening has a cue file now (`src/assets/audio/stage3/intro.json`, `scripts/make-cues-from-word-times.mjs`). **She does not freeze between lines:** after a line her video runs on for up to 2.5 seconds with her mouth closed, and a line that starts in that time carries on from the same moment of the video (no jump to another gesture); after a longer quiet, on Pause, or when a line is stopped, she is her still. **A mouth is never drawn on the wrong video:** her files are checked with the server each time (a browser's own cache could otherwise keep an older take's video beside the newer mouths, and a mouth then lands crooked beside her own: seen on 22 December after a plain reload), `mouths.json` names the video it was made for by size, and on any other video the mouths are left off. Each frame goes to the picture in its own callback, so the face position used for a mouth is that very frame's (measured: 99 of 99 frames). **No green on her fingers:** where her hands move fast the take blurs her skin into the green screen, and 23 of the 900 frames showed a yellow-green smear on her fingers; `narrator-video.js` now takes that green back out as it draws her (her blazer, skin and watch are untouched). Her picture is the video's shape (4:5, was square) at the same height as before. Where the video cannot play (the page opened from a file, no WebGL) and with `?narrator=drawn` in the address, the drawn narrator is used as before. The lesson's sound button leaves a picture-only video marked `data-lk-silent` muted. The offline copy is 28.4 MB. Made by `scripts/make-narrator-video.mjs` (see ASSETS.md, "The narrator's video"); checked by `tests/e2e/narrator-video.mjs`.

> **Fixed on 22 December 2026: pictures shown cut off.** Stages 1 and 2, question, feedback and say-it screens: the picture box was wider than the scene (16:9), so the scene filled its width and lost its foot (44 px at a 1440 × 900 window, about 125 px at 1280 × 720). The picture is now the biggest 16:9 box that fits under the question bar, so the whole scene shows, and the question bar takes its width (1195 px at 1440 × 900; `lesson.js` sets `--lk-picw`). The answer card still floats over the picture's foot, as in the design. Phones: held sideways, the say-it screen showed only the top third of the scene (the picture had a strip of the window's height); the whole picture now stands on the left and the mic bar and Done in a column to its right, as the question screen already did. Held upright, its picture box was 1116:600 and cut 9 px; it is 16:9 now. Stage 3's two ending pictures were cut top and bottom (about a sixth each, `object-fit: cover`); they now show whole, the space at their sides filled with the same picture blurred (`src/assets/art/stage3/registration-*-glow.webp`). Also: on Stage 2 the progress bar in the header ran into the long title's "Practise" label; it now narrows to stay 24 px clear of the title side and the buttons. And while the narrator spoke (Stage 1's situations, the openings and closings), a strip of the scene showed under the header (8 px at 1440 × 900, 21 px at 2560 × 1440): her layer started where the old, taller header ended. It now starts at the header's foot (`--lk-bar-foot`, measured by `lesson.js`), so on a computer screen she is a little bigger (at 1440 × 900 her head is about 25 px higher; her feet and her words are where they were). Checked at 10 window sizes from 390 × 844 to 2560 × 1440; the tests now check that the scene is whole (`tests/e2e/narrator-context.mjs`, `stage2-spec.mjs`, `stage3-spec.mjs`).

> **Changed on 22 December 2026: the Communication design's screens (question, say it, recording).** Stages 1 and 2 take the layout of the Communication design's three screens (Figma "Communication-design" 226:2161, 226:2222, 226:2282), with the lesson's own colours and words. Sizes below are at a 1440 × 900 window; they follow the window (`--cd`, 1 px at 1440 × 900), in place of the big-screen zoom these parts used before. The header runs across the frame 20 px in: Back, the title (19 px), the Learn / Practise label as one word (24 px; "Listen and watch" and "Your turn" after it are no longer shown on a computer screen; small screens and phones keep the word with its icon, as before), the progress as one bar in the middle of the header (600 px wide, 12 px high, one piece per part; narrower when a long title, such as Stage 2's, or the buttons would touch it), the buttons on the right. The content is up to 1273 px wide (73.5 px in from each side). The question bar is as wide as the picture under it and 67 px high, its words 28 px semibold. Question screens: the picture (corners 24 px) is the biggest 16:9 box that fits under the bar, so the whole scene shows (see the next note), and the two choices sit side by side (340 × 80 px each) in a white card floating over the picture's foot; the card lifts above the feedback panel or the Hint when one shows. Say-it screens: the mic bar is a long pill across the picture's foot (92% of its width, 107 px high, its words 28.5 px bold) with the mic, 108 px round, at its right end; "Optional" and the buttons are in the row under the picture, level with the corner buttons. Kept from before (the design differs): "Tap to select an option." (design: "Choose one"), the A / B letters on the choices (design: icons), the navy mic (design: a coloured gradient), the mic bar's own notes (design: "Your audio..."), the full-screen button. Styles: `shared/lesson/lesson.css` ("The Communication design's screens", at its end).

> **Changed on 22 December 2026: the pop-ups (Figma "Pop-up card").** Every pop-up now takes the design's card: white, corners 42 px, padding 48 / 60 / 54 px, Swiftee 200 px on top in a pose for each, the title in Outfit ExtraBold 48 px (#0e1a40), one line under it in Outfit Medium 27 px (#3d4250), then the buttons (sizes as at a 1440 × 900 window; they shrink with smaller windows). Paused (Swiftee paused): "Take a break. Your place is kept." (it was "Take your time. The timer has stopped."), buttons as before. Time is up (Swiftee thinking): "Let’s try this one again." (it was "Let’s start this stage again from the beginning."), Start again as before. Stage 1's end (Swiftee proud): "Stage 1 complete!" (it was "Well done!") with "You practised asking again in three places.", which was hidden before and now shows. Stage 2's end (Swiftee proud): "Stage 2 complete!" (it was "Well done!"), its line and three buttons as before. Stage 3's end (Swiftee excited): "Segment 3 complete!" with "Ananya found Room 12. You can ask again when you miss something, then follow the directions in order." and Continue; it was "Registration Room Found!" with three stars, shown over the ending pictures from the start; the pop-up now comes when Continue does, with the picture dimmed behind it. The four poses are the design's own pictures (`shared/lesson/swiftee/popup-*.webp`; the PNGs from Figma are in `assets-source/swiftee-popups/`). Styles: `shared/lesson/lesson.css` (".lk-pop"); the pop-up is built by `modal()` and `popPose()` in `shared/lesson/lesson.js`.

> **Changed on 22 December 2026: the feedback panel (Communication design).** The feedback ("That’s it!", "Not quite", "Here it is") in all three stages takes the layout of the Communication design's feedback panel; the words are the lesson's own. It is no longer a strip across the bottom of the frame: it is a card floating in the middle near the foot, as wide as its words (padding 36 × 80 px, corners 24 px, a soft grey glow), pale green (#dcffde) when right and pale amber (#fcebbd) when not quite, the words in navy (#111b40, 24 px, semibold). Swiftee reading sits on its left edge, half over it, on both colours (before: on "Not quite" only; the tick badge on "That’s it!" is gone). Swiftee is the lesson's own animated reading Swiftee, the same drawing as the design's. The Hint stays white with its bulb. The corner buttons no longer move up when the panel shows (it stays clear of them); on a phone the panel runs across the foot and they step over it as before. Styles: `shared/lesson/lesson.css` ("The feedback panel").

> **Changed on 22 December 2026: the narrator stands where she does on the first screen, everywhere.** On Stage 1's first screen she stands alone in the middle, her words in the see-through caption at her feet. She now does the same on every screen where she speaks: Stage 1's three situations (before, she stood on the left with the situation's picture on the right), Stage 1's wrap-up, Stage 2's opening (the same left/right layout before) and Stage 2's closing (before, inside the story frame, cut off at its bottom edge). Stage 3's opening already matched. When she has told a situation (or Stage 2's opening) she goes, the picture comes in small in the middle and grows into the scene. At Stage 2's closing, Replay Part B and Continue sit under her words. Every one of these screens now uses the same opening scene from `shared/lesson/lesson.js` (`hold: true`), so her size and place are the same by construction; `op.actions(node)` is new and puts a page's buttons under her words.

> **Changed on 21 December 2026: Stage 3's opening and ending lines.** The narrator now opens Stage 3 with "Once again, listen carefully to the senior’s directions and follow them to help Ananya reach Room 12." (it was "Follow the Senior’s directions and help Ananya reach Room 12.") and ends it, after Ananya reaches Room 12, with "Well done! You listened carefully, understood the instructions and followed the directions in the correct order." (it was "Well done! You listened carefully and followed the directions correctly."). Both were recorded again with the same voice, with new word times. `scripts/make-stage3-audio.mjs` now takes line ids (`--force intro done-narrator` records only those two).

> **Changed on 21 December 2026: two new narrator lines in Stage 2.** Its opening now starts "It’s obvious that guessing might not be a wrong approach, but it is always better to reconfirm to be sure." before "Ananya asks a senior where she needs to go for registration and what time it starts." Its closing, just before Stage 3, is now "Ananya asked again and confirmed the directions in her own words. Now she knows where to go. Can you help her reach the registration room by following the directions?" (it was "Ananya asked, and now she knows the way."). Script wording tidied: "it obvious" → "It’s obvious", "re confirm" → "reconfirm". Both lines were recorded again with the same voice, with new word times and lip-sync built from ElevenLabs' letter timings (no Rhubarb on this Mac; the helper is `scripts/lib/letter-cues.mjs`, shared with Stage 1's script). `scripts/make-stage2-audio.mjs` now takes line ids (`--force intro closing` records only those two) and no longer deletes the narrator's lip-sync when Rhubarb is missing. The "Well done!" card after the closing (shown when no next activity is set) still says "Now, help Ananya follow the directions to reach Registration, Room 12."

> **Changed on 21 December 2026: what to do is in the mic bar.** On the say-it screens (Stage 1's practice, Stage 2's practice) the line "Tap the mic and say it. No mic? Say it out loud, then tap Done." was under the picture; it is now the mic bar's grey placeholder (Stage 2: "…Say it aloud, then tap Done.", under its "Say it like Ananya" label). The mic's other notes are in the bar too ("Allow the microphone to record…", "Listening…", "The microphone is off. Say it out loud, then tap Done." and so on); while and after the learner speaks, the bar shows their words. Nothing is written under the picture any more: only "Optional" and the buttons. On a narrow screen the placeholder takes two lines (Stage 2's label is hidden there to make room).

> **Changed on 21 December 2026: Stage 1's new opening.** The narrator's opening now follows the new script, in four parts: "In our everyday lives, we often face situations where we struggle to understand what others are saying." / "You can politely ask someone to repeat what they said using simple phrases:" / the four phrases / "Let us practise using this phrase in different situations." One fix to the script's words: "using a simple phrases" became "using simple phrases". The four phrases ("Sorry, could you say that again?", "Pardon?", "Could you please repeat that?", "Sorry, I didn't catch that.") are `ASK_PHRASES` in `src/data/content.js`; they appear in the dialogue box beside her head one under another, each as she starts to say it (the box grows a line at a time), with the second part's words staying in the caption under her; the box goes for the last part, as before. The opening was recorded again as one take with the same voice (a short pause after each phrase), with new word times. Her lip-sync for these four clips is built from ElevenLabs' letter timings: Rhubarb's Mac release runs on Intel Macs only and would not start on this one, so `scripts/make-narrator-audio.mjs` now writes each opening part's letter timings (shifted for the pauses it adds) and uses them when Rhubarb is missing. `op.bubble(lines, n)` (`shared/lesson/lesson.js`) shows a list in the box. The rest of Stage 1 (the situations, the say-it screens) still uses "Sorry, could you say that again?".

> **Changed on 21 December 2026: the mic bar shows what the learner says.** On the say-it screens (Stage 1's practice, Stage 2's practice) "Sorry, could you say that again?" was on screen three times (the instruction, a speech bubble and the mic bar). Now: the mic bar is empty until the learner records (Stage 2 keeps its small "Say it like Ananya" label); while the mic records, what the learner says is written into the bar as they speak (the newest words in grey until they settle; a long line keeps its newest words in view), and it stays after they stop. Grey notes: "Listening…" before the first words, "No words caught. Try again, a little closer." if nothing was caught, and, without speech recognition (Firefox), "Recording…" and "Recorded.". In Stage 1 the learner in the scene no longer says the line on the say-it screen (it was a spoken model before the learner's turn) and has no bubble there; the line is in the instruction, and Hint now makes the mic glow. In Stage 2 Ananya still asks in her video before the learner's turn, and her bubble stays on the say-it screen, because its instruction ("Say Ananya's question out loud.") does not have the line. The words come from the browser's own speech recognition (`src/core/micManager.js`, English as spoken in India): Chrome and Edge send the sound to Google's service and Safari to Apple's, so the words are not worked out on the device; the recording itself still stays on the device and is never sent. For that reason the line after a recording no longer says "Kept on this device only": Stage 1 says "Nice! Tap the mic to try again.", Stage 2 "Nice! The Senior answers next." The bar's text is filled by `showSaid()` in `shared/lesson/lesson.js`.

> **Changed on 21 December 2026: Ananya goes into Room 12.** At the end of Stage 3 she opened the door and only stepped into the doorway, where she shrank and faded away: behind the door was just a picture. Room 12 is now a real small office behind the wall (the wall has a doorway; inside: floor, walls, a ceiling light, the registration desk with a computer and papers, a plant, the "Registration Office" sign). After the door swings open she walks through and up to the desk, the camera easing after her, and then the screen fades to the end pictures. Her ring under her fades as she goes; the half-seen walking buttons are hidden for the ending, and the header's Learn / Practise label is put away while it plays. See STAGE3-GAME.md; `tests/e2e/stage3-spec.mjs` checks that she ends inside, at the desk.

> **Changed on 21 December 2026: Learn or Practise, and the narrator's lips at the start.** Learners could not tell whether a part was to listen to or their turn: the header now has a label after the title, blue "Learn | Listen and watch" while the narrator or the story is told, green "Practise | Your turn" when it is the learner's turn (on phones the word only, in a row just under the header). Stage 1: Learn for her opening, her telling of each situation and her wrap-up; Practise from the scene to the question, the speaking practice and the clear reply. Stage 2: Learn for the opening, Part A, Part B and the closing; Practise for the choice and the speaking practice. Stage 3: Learn for the opening; Practise for the game. The label is `lesson.setMode()` (`shared/lesson/README.md`). Bug: arriving from the learning path (no Start needed), Stage 1's 16-second opening began before the narrator's pictures were ready, so it played as plain sound and her mouth stayed shut throughout; it now waits for them (a tenth of a second) and her lips move with her voice. Stage 3's Start likewise opens only once she is ready. `tests/e2e/narrator-activity.mjs` checks both.

> **Changed on 21 December 2026: bug fixes and polish.** Bugs: Stage 2's practise no longer shows an empty white answer card while Ananya's question plays on the whole picture; Stage 3's ending picture on an upright screen (phone) no longer has black bands above and below (the space is filled with the picture's own sky and floor colours); Stage 3's help line ("Hold an arrow…") is hidden while Ananya cannot be moved (walking in, the ending). Polish, keeping Segment 5's layout: each stage on the learning path has a round picture from its own story (`src/assets/art/path/stage1.webp`, `stage2.webp`, `stage3.webp`: the bus, the Senior and Ananya in the corridor, Ananya at Room 12's door) in place of the tilted line icon; the stage time reads "Practise · 10 min" (the "± 2" spread is gone); Stage 1's wrap-up and Stage 2's closing show the narrator on the plain page, not in the violet room. The home page's orbit is as `design.md` (6.1, 7.4) specifies and is unchanged. No other words changed.

> **Changed on 18 December 2026: Forward and Back.** Stage 3's up and down arrow buttons are called Forward and Back (Forward walks Ananya up the map, into the picture; Back toward the camera). The first Hint says "Go straight first. Hold Forward." and the Hint for the first right says "… so her right is forward. Press Forward there."

> **Changed on 18 December 2026: Stage 3's camera never turns.** It sat behind Ananya and swung round every time she turned, with Walk, Turn left, Turn round and Turn right buttons; many learners did not know what to press. Now the camera always looks up the map (from behind and just above her, sliding along to keep her in view), and the buttons are arrows: Up, Left, Down, Right. Holding one walks her that way on the screen; a quick tap turns her to face it; the arrow keys, W A S D and dragging on the map do the same. While she walks along a corridor that runs left to right, the walls and furniture between the camera and her are cut away (the floor stays). New words: the narrator's how-to line ("Now guide Ananya. Press and hold an arrow to walk her that way. On a keyboard, use the arrow keys.", recorded again with the same voice, with its word times), the help line under the game, the first Hint ("Go straight first. Hold Up.") and the Hint for the first right ("… Ananya is walking left, so her right is up. Press Up there."), which lights Up. On an upright phone the arrows are in the order Left, Up, Down, Right, and the sound button no longer covers Left while a message shows. See STAGE3-GAME.md, "How to play".

> **Changed on 18 December 2026: Stage 2 uses Stage 1's narrator layouts.** Its opening is told as Stage 1's situations: the narrator on the left, the corridor on the right, her words under it in the see-through box; then the picture grows into Part A. The closing is as Stage 1's end (the narrator in the middle, her caption at the foot), and the "Well done!" card is in the middle of the screen, bigger, with no violet scene behind it (as Stage 1's).

> **Changed on 18 December 2026: situations told beside their picture; see-through subtitles.** Stage 1: after her opening (alone in the middle) the narrator moves to the left and the bus picture comes in on the right; she tells each situation there, her words under the picture, then the picture grows into the stage and the dialogue begins (the market and the phone likewise). Every subtitle (the narrator's words, the captions over the scenes, Stage 2's caption line) is in a frosted, see-through box.

> **Changed on 17 December 2026: review, round 3.** Narration: in every stage the narrator speaks alone in the middle of the screen, her words in a white caption at the foot and the phrase box beside her head; the scene is not on screen with her. When she has told a situation (Stage 1) or finished the opening (Stages 2, 3) she goes, the picture comes in small in the middle, then grows into the stage. Stage 1: no phrase box during "Let us practise until it comes easily."; after the learner's turn, "Sorry, could you say that again?" is shown on the whole scene with the learner puzzled for a moment before the clear reply; the launch cover ("Situation 2 of 3 · At the market") between the examples; the market's second speaker is a stranger (narrator: "You are in a busy market looking for a chemist. You ask a stranger for directions.", recorded again with its lip sync and word times); at the end the narrator stands in the middle; the "Well done" screen has Swiftee and the words only. Stage 2: captions at the foot in the white caption, with no "Senior:" label, and never repeating a speech box; Ananya's question plays on the whole picture before the learner's turn. Not changed: the stranger's own words are those in the market video ("Go past the temple, turn right, third shop."); the review's "It is the third shop." needs a new video clip.

> **Changed on 17 December 2026: narrator-first openings in Stages 2 and 3.** As in Stage 1, the opening of Stage 2 and of Stage 3 shows only the narrator while she speaks (her words on the right where the picture will be); when she has finished, the corridor picture comes into its place beside her, then grows into the stage. No words changed.

> **Changed on 17 December 2026: the narrator tells each situation on screen.** Stage 1: before each situation (bus, market, phone) the narrator tells it herself, big on the left with her lips moving to her voice, the situation's picture on the right and her words under it; when she has finished, the picture grows into the middle and the dialogue begins (before, her voice played over the scene once it had already grown). After her opening, the bus picture comes in beside her for this. The learner in the scene says "Sorry, could you say that again?" once, before the learner's turn (it was said again before the clear reply). Stage 2: the Senior's and Ananya's speech boxes are the same box as Stage 1's (Outfit 600 at 1.5% of the picture, as wide as the words). No words changed.

> **Changed on 17 December 2026: Stage 1's opening, narrator first.** In Stage 1's opening the narrator now sets the scene alone (as in the earlier narrator-only opening): her words are on the right where the picture will be. When she has finished, the bus picture comes into that place, she goes, and it grows into the bus scene as before. No words changed.

> **Changed on 17 December 2026: Segment 5's margins on every screen size.** Segment 3 matched Segment 5 only at 1280 × 720; on other windows it kept a 1020 px column, so its margins were wider than Segment 5's on bigger screens (200 px a side at 1440 against 120) and narrower on smaller ones (20 against 96 at 1024). It now follows Segment 5's rules: 120 px side margins (9.375% of the width on narrower windows), and on big screens the header, question bar, cards, feedback sheet and learning path grow with the window (Segment 5's `--uz`, 1.13 at 1440 × 900). Story pictures reach into the margins as Segment 5's do, and the opening's picture, words and narrator are placed in Segment 5's frame. No words changed. See `shared/lesson/README.md`, section 8, "Every window size".

> **Changed on 17 December 2026: Segment 5's later look.** Segment 5's live site had changed since 16 December; its new parts are applied, with no change to the words: the "say it" screens (Stage 1's practice, Stage 2's practice) are Segment 5's speaking question (one wide picture with the answer bar on its bottom edge: the phrase, the recording time and a big round mic that shows a moving sound wave while it records; under it the row with what to do, Optional, Hear my try and Done); the caption under a picture card is small and grey; Listen stays white while a line plays; the learning path's chosen stage has its title and description across the panel with the numbers and Start beside the picture, and Start as wide as the numbers; the dev menu's tab is Segment 5's round list button at the bottom left, with the sound button above it. See `shared/lesson/README.md`, section 8.

> **Changed on 17 December 2026: scene videos.** The talking scenes are now videos from the Drive folder https://drive.google.com/drive/folders/1OtL7x-maXCc9Px14boK2PrsPwwHRT05g (each clip is one character saying one line, in its own voice). Stage 1, bus and market: after the narrator sets the scene, the learner in the scene asks ("Which is the next station?", "Excuse me, where is the chemist shop?", shown in the learner's speech bubble); then the reply comes fast in the noise (the same video sped up, with the bus's engine or the market's crowd mixed in); after the learner asks again it comes clearly. Stage 2: the Senior's fast and clear directions, and Ananya's "Sorry, could you say that again?" (her video shows the two of them, so the split screen no longer comes). The videos are lined up with the scene pictures, show while the line plays and fade back to the picture. The phone scene is unchanged: in its two videos the speakers are the other way round from the story. See ASSETS.md, "Scene videos".

> **Changed on 16 December 2026: Segment 5's look.** Segment 3 now looks like Segment 5 (segment-5-reading.vercel.app), as asked: the lesson kit's `look: 'seg5'` (`shared/lesson/README.md`, section 8). The question bar is back under the header; the question and practice screens are a picture card on the left and an answer card on the right; feedback is a sheet across the bottom with Swiftee; the sound button and the previous / next part buttons are in the bottom corners; the opening has the narrator big on the left beside the scene, her words one sentence at a time; what the narrator says over a scene is in a caption with each word marked as she says it; the learning path has no card on the right, a divider, and Swiftee on the chosen stage. Where Segment 5 and the review of the same day differed, the user chose Segment 5: this replaces the review's "options at the bottom" and "only the narrator on screen". The review's other fixes stay.

> **Changed on 16 December 2026: review fixes.**
> - Learning path wording: Stage 1 "A simple phrase to use when you miss what someone says.", Stage 2 "Ananya asks for directions to registration.", Stage 3 "Listen to the directions and guide Ananya to Room 12."
> - Openings (all three stages): only the narrator is on screen, on her own background. Her words appear as she says them (word times in `src/data/word-times.js`, made by `scripts/make-word-times.mjs`). When she has finished, the picture turns into the stage's scene and zooms in.
> - Stage 1's opening is four clips (`intro-1` to `intro-4`) with pauses: the first part has a short pause after each sentence; "Asking takes just one line:" comes on its own; the phrase comes in a dialogue box; then "Let us practise until it comes easily." The narrator's situation introductions and feedback also show her alone on her background.
> - Question and practice screens (Stages 1 and 2): the characters keep the whole scene and the question card is docked at its bottom (this replaced grid G1). On upright phones the card is under the picture; on phones held sideways it is beside it.
> - Stage 1: Pause/Resume carries on from where the voice stopped. Back goes to the previous screen in Stages 1 and 2; only the opening's Back leaves for the learning path.
> - Stage 1 voices: the bus and market learners now say "Sorry, could you say that again?" themselves (`bus-ask-again`, `market-ask-again`), before the learner's turn and before the clear reply. The market woman now has a woman's voice (ElevenLabs "Surabhi"; it was a man's).
> - Stage 2: Part A says "Registration starts at 10 o'clock" once. The Senior's words are in a speech bubble. Ananya looks puzzled from the end of Part A. Her question is shown on a split screen (the Senior and Ananya side by side). The closing line is shown once. The end is a "Well done!" screen with "Next: Find Room 12" (behind the launch cover), the learning path, or the story again.
> - Stage 3: after the Senior's directions, the narrator explains how to walk Ananya (`controls.mp3`).

> **Changed on 14 December 2026: the formats layout.** Segment 3 now uses the lesson kit's formats layout (`shared/lesson/README.md`, section 7), built to the "Segment 6 · Layout Formats" spec: 1280 × 720 screens, the stage icon in the header, 38 px round buttons, a larger half-ring timer, no instruction strip (the words are the first line of the question card, or of Stage 3's navy board line), feedback as a toast at the top of the screen, navy pill buttons on a dark lip, and grid G1 (question card left, scene card right) on the question and practice screens of Stages 1 and 2. Stage 3 uses grid G3: board line, task line and the game across the whole width with the walking buttons floating in its bottom-right corner. The opening scene puts the picture across the top with the narrator standing on it. Where this file says instruction panel, feedback bar, the scene card on the left or the moves card on the right, read the formats layout instead.

> **Folder layout changed.** The orbit page (`segments.html`) is no longer in this folder. It is now the home page at the repository root (`../index.html`, with its script in `../home/`). Serve the repository root and open `/`; mentions of `segments.html` below are out of date.


A playable 16:9 HTML activity in which the learner practises one repair phrase,
**“Sorry, could you say that again?”**, in three everyday situations (bus,
market, phone). No scoring, no penalties, nothing leaves the device.

Plain HTML, CSS and JavaScript modules. No framework, no build step, no CDN, no backend.

> **Status of media:** this build runs end to end. The illustrations are
> **AI-generated stand-ins** in the reference style (not the artist's original
> layers) and there is **no recorded audio**; missing audio is covered by a
> labelled development fallback voice. See [ASSETS.md](ASSETS.md)
> for exactly what must be supplied before release.

## Run

There is no build step and nothing to install. The pages are plain HTML, CSS and
JavaScript and load the files in this folder as they are. They only need to be
served over http (opening a file by double-click does not work, because
browsers block JavaScript modules and audio on `file://` pages).

```bash
# from the repository root: the stages load the shared lesson layout from ../shared/lesson/
python3 -m http.server 5173      # then open http://localhost:5173/segment-3/path.html
```

Any static server or host works the same way (Vercel, Netlify, GitHub Pages, an
LMS file area): upload the repository (this folder and `shared/`) and open the home page.

## What is where

```
segments.html  path.html  index.html  stage2.html  stage3.html   the pages
src/           JavaScript modules, styles (src/styles) and media (src/assets)
lib/           three.js and GSAP, as local files (no CDN)
assets/ audio/ narrator.js   the lip-synced characters and their recordings
sw.js          offline cache (generated)
tools/         one helper script (below)
```

## After adding or removing media

Pictures and audio are found by filename from a generated list. After adding,
removing or renaming a picture or an audio file, refresh the lists:

```bash
node tools/refresh-file-lists.mjs
```

It rewrites `src/core/manifest.js` (the media list) and `sw.js` (the offline
cache's file list). Editing HTML, CSS or JavaScript needs nothing: just reload.
It is also worth running before a release, so the offline cache picks up the
latest files.

## Offline

Every page registers `sw.js`, which caches the whole site on the first visit.
Online, pages always come from the network and refresh the cache; offline, the
cached copy is used. It is switched off on `localhost` so edits show at once;
add `?sw=on` to an address to test it locally.

## Test

```bash
npm install                 # only for the tests (installs Playwright)
npm test                    # unit tests
npm run test:stage2         # needs the server above running, and Google Chrome
npm run test:stage3
node tests/e2e/narrator-activity.mjs   # Stage 1: layout, Pause, timer, dev hooks, offline
node tests/e2e/narrator-context.mjs    # Stage 1 from start to finish
node tests/e2e/narrator.mjs            # the narrator rig on its demo page
```

The Stage 1 tests open `http://localhost:5173/segment-3/`; set `BASE_URL` to use
another server, e.g. `BASE_URL=http://localhost:5186/segment-3/ node tests/e2e/narrator-context.mjs`.

## Host integration

When the wrap-up narration has played (the stage then ends by itself on the
"Well done!" card) the activity fires, exactly once per page load:

```js
window.addEventListener('activityComplete', (e) => {
  // e.detail = { activityId: 'ask-again', completed: true, situationsCompleted: 3 }
});
```

Optional configuration, set before the script loads:

```html
<script>
  window.__askAgainConfig = {
    autoplay: true,      // host already has a user gesture: no Start in the opening scene
    tts: true,           // false disables the development fallback voice
    sw: true,            // false disables the offline service worker
    audio: {},           // { clipId: url } overrides, ids as in ASSETS.md
  };
</script>
```

Call `window.askAgain.destroy()` when the host removes the activity. It stops
audio and recording, discards the local recording and removes listeners.
`window.askAgain.jump(id)` and `window.askAgain.screen()` are for the dev menu and
the tests (ids `intro`, `0`, `1`, `2` for the situations, `wrap`).

Development URL switches: `?tts=off` (no fallback voice), `?limit=20` (the stage
timer in seconds), `?sw=off` (no service worker), `?sw=on` (service worker on localhost).

## Design system

The interface and motion follow [design.md](design.md), updated to the shared
lesson layout ([../shared/lesson/README.md](../shared/lesson/README.md)): navy
frame, white cards, navy buttons with soft shadows (no solid lip), launch cover,
GSAP entrances and confetti. The rules live in `src/styles/design.css` and
`src/ui/motion.js`; Stage 1's own rules for the lesson layout are in
`src/styles/stage1.css`. GSAP, three.js and the fonts are local files in `lib/`
and `src/assets/fonts/`, so nothing loads from a CDN.

## Stage 1: Ask Again (layout and behaviour)

`index.html`, `src/ui/activity.js`. The screen is the shared lesson layout
(`createLesson` in `../shared/lesson/lesson.js`):

- **Opening scene**: the narrator stands big on the left; the bus picture (the
  first situation) sits on the right in a white frame with her words under it,
  the word she is saying lightly marked. Start is there only when the browser
  needs a tap for sound. When she has said both intro lines she slides away and
  the bus picture zooms into the stage, where the bus situation begins (there is
  no Start after her intro any more).
- **Header**: back to the learning path, one dot per situation (bus, market,
  phone), the title "Ask Again", then Hint (only after a guess), Pause, Listen and
  the stage timer.
- **Instruction panel**: the question ("Do you guess, or ask?") on the question
  screen and "Say it: “Sorry, could you say that again?”" while practising;
  nothing while a scene plays (a small caption in the scene says who is speaking).
- **Body**: the 16:9 scene. On the question screen the scene moves into a white
  card on the left and the two choices ("Ask again.", "Guess.") into a white card
  on the right. Portrait phones stack the two cards; phones held sideways keep
  the picture on the left and put the words and controls beside it.
- **Feedback bar**: "That’s it!" (green) or "Not quite" (amber) with the
  narrator's line, which she also says.
- **Guess = the wrong try**: "Not quite" and the Hint button. Hint replays the
  line that was hard to catch, makes the "Ask again" choice glow and puts the hint
  in the bar; while practising it points at the line to say. Either way the stage
  then goes on to the practice, as before.
- **No Next or Continue**: every screen moves on by itself 1.2 s after its line
  (or, without sound, once it has had time to be read). Buttons inside the stage:
  Start in the opening scene (only when the browser needs a tap for sound); the
  mic, "Hear my try" and Done
  while practising (after a recording the stage also moves on by itself, 4 s
  later); "Learning path" and "Play again" on the last card.
- **Timer**: 15 minutes (1.5 × the 10 minutes on the learning path,
  `TIMING.stageLimitS` in `src/data/content.js`; `?limit=<seconds>` for testing).
  It starts at the first question, stops at the wrap-up, and "Time is up" starts
  the stage again. Pause (and leaving the tab) stops it, the sound, any recording
  and every wait; Resume plays the interrupted line again.
- **Listen** plays the current line again (on the question screen, the speaker's
  unclear line). The transcript button stays in the corner of the scene.

## Segments

`segments.html` is the first screen (design.md 6.1): ten planets on five orbits,
drawn with three.js. Segment 3 is open and leads to the learning path; the others
show "Coming soon". The segment list and the open one are at the top of
`src/segments/segments.js`.

Order of screens: `segments.html` → `path.html` → `index.html` (Stage 1, Ask Again)
or `stage2.html` (Stage 2, The Senior's Directions).

The learning path (`path.html`) lists the three stages on the left and shows
the chosen one in a large card on the right: name, what it is about, two facts,
Start and its picture. What it shows for each stage (kind, minutes, fact,
picture) and the heading are in `src/path/stages.js`; the layout is described in
`../shared/lesson/README.md`, section 5.

## Stage 2: The Senior's Directions

A short listening story with one decision, built to [STAGE2-BUILD.md](STAGE2-BUILD.md).
Page: `stage2.html`. Code: `src/stage2/` and `src/styles/stage2.css`. Words:
`src/stage2/content.js`. Pictures: `src/assets/art/stage2/`. Voices and cue times:
`src/assets/audio/stage2/`.

Flow: opening scene (the narrator on the left, the corridor picture on the right
with her words under it; the picture then zooms into Part A) → Part A (fast
directions, fragment captions) → Guess / Ask
again → practice (Ananya says the phrase, the learner says it) → Part B (clear
directions with full captions) → narrator closing → Continue. Guess shows a
wrong corridor and returns to the choice by itself.

Layout: the shared lesson kit ([shared/lesson/README.md](../shared/lesson/README.md)).
The header has the back button, five progress dots (Senior speaks, choose,
practise, Senior again, closing; the narrator's opening comes before the first),
the title, Hint, Pause, Listen and the timer. The 16:9 story frame fills the
body; on the choice and the practice screens the body splits into two cards
(the scene on the left, the choices or the mic on the right) under an
instruction panel. Choice feedback is in the kit's feedback bar: "Not quite"
for a guess (Hint then appears: "Ask again" lights up), "Here it is" on a
second guess, "That's it!" for Ask again. There are no Next or Continue buttons
inside the story: each part moves on when its line ends and its words have had
time to be read (`readTime`). Kept: Start in the opening scene when the
browser needs a tap for sound, the mic with "Hear my try" and Done (a finished recording also
moves on by itself), and the closing's Continue and Replay Part B. Listen plays
the current line again (on the choice, the fast directions; on Part B, from
Ananya's question). Captions can be switched off in the picture.

Timer: 6:00 (1.5 × the 4 minutes on the learning path, `TIMING.stageLimitS` in
`src/stage2/content.js`). It starts when Part A begins and stops at the closing;
Pause stops it with the sound and every wait. At 0, or with "Start again" in the
pause pop-up, the story starts again. `?limit=20` sets it in seconds for testing;
`?read=300` shortens how long feedback stays.

The practice step is a change from STAGE2-BUILD.md, which sends Ask again
straight into Part B. It uses the same controls as Stage 1: the microphone is
optional, the recording stays on the device and is discarded when the story
moves on, and nothing is scored. While it records, the browser's speech
recognition writes what the learner says into the mic bar.

Host integration (optional), set before the page's script loads:

```html
<script>window.lessonConfig = { nextActivityUrl: null, onComplete: null };</script>
```

Continue at the closing calls `onComplete` once if it is set, otherwise opens
`nextActivityUrl`, otherwise shows the handoff screen.

Regenerate voices: `RHUBARB=/path/to/rhubarb node scripts/make-stage2-audio.mjs`.
Check against the spec: `node tests/e2e/stage2-spec.mjs [base-url] [screenshot-folder]`
(server running at the repository root; the base defaults to
`http://localhost:5173/segment-3`).

This is an image-based animatic: the supplied pictures are flat, so gestures are
shown by switching between whole pictures, with arrows as a supplement. For real
character animation these separate assets are still needed: a clean lobby with no
people; the senior and Ananya as separate layers; the senior's arm poses (straight
ahead, two fingers left, one finger right); Ananya uncertain, asking and nodding;
mouth shapes for both; a wrong-corridor scene in the same style.

## Stage 3: Help Ananya Find Room 12

A listening game in a 3D school corridor, in `stage3.html`, `src/stage3/` and
`src/styles/stage3.css`. The learner hears the Senior's directions, then walks
Ananya to Room 12 with the arrow keys, four on-screen buttons, or by dragging on
the map. The camera never turns: it looks up the map, and each arrow walks her the
way it points on the screen.

- How the game works, how to play, its files and how it differs from the design
  it was built from: [STAGE3-GAME.md](STAGE3-GAME.md).
- How it was made (the tools, Claude and ChatGPT, the rounds of feedback):
  [STAGE3-HOW-IT-WAS-MADE.md](STAGE3-HOW-IT-WAS-MADE.md).
- The design it was built from (route, every word, colours, signs, ending):
  [STAGE3.md](STAGE3.md). That file still describes the earlier tap-an-arrow
  version, which this game replaced on 10 December 2026.

It uses the shared lesson layout like the other stages (`shared/lesson/`):

- **Opening scene**: the narrator on the left, the corridor (a still of the game
  as it begins) in a white frame on the right, her line under it, and Start.
  She speaks, slides away, and the picture zooms into the game card. Then the
  Senior gives the directions.
- **Header**: Back, seven progress dots (the six turnings and the doors), the
  title, Hint, Pause, Listen and the timer.
- **Instruction panel**: "Listen to the Senior's directions.", then "Walk Ananya
  to Room 12. Follow the Senior's directions.", then "Which door is Room 12?
  Walk Ananya up to it." at the doors.
- **Body**: the game in a white card on the left; on the right a card with the
  four walking buttons (laid out like the arrow keys) and Ask again. On an
  upright phone the moves card is one row under the game.
- **Feedback bar**: "That's it!" for a right turning, "Not quite" and the reason
  for a wrong one, "Here it is" from the second wrong try on the same turning
  (then the walking button to press lights up). Hint appears after a wrong try:
  it puts a hint in the bar and lights up the button to press (at the doors,
  Room 12's board).
- **Pause** stops her, the voices, the camera and the timer; its "Start again"
  is the old Reset. **Listen** plays the narrator's latest line again; **Ask
  again** plays the Senior's directions.
- **Timer**: 4:30 (1.5 × the 3 minutes on the learning path, `LIMIT_S` in
  `src/stage3/game.js`; `?limit=<seconds>` for testing). It starts when the
  learner takes over and stops when Room 12 is chosen. At 0, "Time is up" starts
  the game again from the directions.
- **End**: the two ending pictures and the end card take the whole width.

In Segment 3: Back goes to the learning path; Continue on the end card marks the
stage done (`markDone` in `src/path/stages.js`), fires the `window` event
`game:complete` once and goes to the learning path. Set
`window.lessonConfig = { onComplete, nextActivityUrl, exitUrl }` to change that.
Arriving from the learning path, its launch cover lifts away.

Voices: the 20 recorded clips in `src/assets/audio/stage3/`, listed in
`clips.json` there. A line with no clip is read by the device's own voice.
Footsteps and the door sound are made in the browser (`src/stage3/sfx.js`).
Regenerate the voices: `node scripts/make-stage3-audio.mjs`, then check that
`clips.json` still lists every file.

Source art (the generated sprite rows, prop sheets and full-size ending
pictures; not needed to run the game): `assets-source/stage3-map-game/`. The
theme picture the art was drawn from: `references/stage3/theme.png`.

Tests (server running at the repository root): `npm run test:stage3` runs
`tests/e2e/stage3-spec.mjs` (the opening scene, the whole route with every
wrong turning, Hint and "Here it is", "Start again", Pause, the timer and "Time
is up", Ask again, the walking buttons, drag, reduced motion, phone sizes,
"No 3D", and the Segment 3 links: voices, launch cover, Back, Continue) and
`tests/e2e/door-action-spec.mjs` (Ananya opening Room 12's door). Page options:
`?nosound`, `?reduced`, `?no3d`; in the console, `stage3.jump('J4')` jumps to a
stop (`START`, `J1` to `J5`, `ROOMS`, `done`).

## Learning path

`path.html` is the hub for moving between stages (design.md 6.2): a winding map
with one round button per stage. `src/path/path-core.js` and `src/styles/path.css`
are written so another segment's path page can use them too. To add a stage, edit `src/path/stages.js`.

Stages are done in order. A finished stage is green with a tick and can be opened
again; the first one not finished is black with a "Start" flag; the ones after it
are locked: a grey disc with a star, no number and no Start button, and a card
that says which stage to finish first. The last stop is a cup, grey until every
stage is done and then gold. Finishing a stage (saved in the browser's local
storage) unlocks the next one. A stage's own address still opens it directly, and
the DEV menu still jumps anywhere. To let a segment's stages be done in any order,
add `export const IN_ORDER = false;` to its `stages.js`.

## Documents

- [STORYBOARD.md](STORYBOARD.md) — the brief this implements
- [FLOW.md](FLOW.md) — states and transitions
- [BUILD.md](BUILD.md) — architecture and testing
- [ASSETS.md](ASSETS.md) — required art and audio, and what is still missing

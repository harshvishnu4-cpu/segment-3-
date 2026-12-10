# Door Animation Implementation Plan

**Goal:** Animate Ananya reaching and pushing Room 12's door.
**Architecture:** A separate rear-view action texture, loaded optionally by the player, takes precedence over idle/walk during the ending. The existing cancellable ending flow controls timing.
**Tech Stack:** JavaScript, Three.js, GSAP, generated transparent sprites, Puppeteer.
**Spec:** ../specs/2026-12-09-door-animation-design.md

## Constraints and review focus
Preserve character identity and foot alignment. The action must not loop, survive Reset, block reduced motion, or prevent the game loading if its image fails. Check that hand motion precedes the swing and walking resumes afterward.

## Tasks
- [x] Generate and inspect six matching rear-view reach/push frames; save source and prompt in assets/generated/sprites/ananya/ and runtime strip in src/assets/art/stage3/.
- [x] Add a focused browser test that checks reach before swing, push during swing, reset cancellation, and reduced motion; run it to establish failure.
- [x] Add optional action loading, playDoorAction()/clearAction(), and non-looping frame playback in src/stage3/player.js. Expose action through the existing state hook.
- [x] Synchronize the ending in src/stage3/game.js and clear the action in clearGame().
- [x] Run the focused test and npm test; inspect a screenshot of the push in game. Document any limitations.

## Execution
Proceed in this session under the user's authorization. No git metadata exists in this workspace; no commits or worktree are applicable.

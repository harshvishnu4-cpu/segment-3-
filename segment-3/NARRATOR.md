# Layered narrator

> Since 22 December 2026 the stages show the narrator filmed in the Drive video
> (`narrator-video.js`, `window.createNarrator`; see ASSETS.md, "The narrator's video").
> Her lips there follow the same cue files as this narrator's (a mouth for each cue is drawn on her face).
> This layered narrator is used where that video cannot play, and with `?narrator=drawn`.

Open `narrator-demo.html` directly in a browser. Everything is local, including the
MP3, PNGs and script. Or serve this folder with `python3 -m http.server 4180`
and visit `http://localhost:4180/narrator-demo.html`. No build or framework is
needed. The existing project's build also copies this demo into `dist`.

## Embed

```html
<div id="guide" style="max-width:420px"></div>
<button id="start" disabled>Play line</button>
<script src="./narrator.js"></script>
<script>
  const narrator = new Narrator('#guide', { assetBase: './assets/narrator/' });
  const button = document.querySelector('#start');
  narrator.ready.then(() => { button.disabled = false; });
  button.onclick = () => {
    // Call directly in the user gesture, without awaiting a fetch first.
    narrator.speak('./audio/line_01.mp3', './audio/line_01.json')
      .catch(error => {
        if (error.name !== 'AbortError') console.error(error);
      });
  };
  narrator.addEventListener('speakstart', () => console.log('Started'));
  narrator.addEventListener('speakend', event => console.log(event.detail.reason));
</script>
```

The script injects component CSS once. All character logic, CSS, and optional demo
wiring are in `narrator.js`. The demo page contains only layout styles and markup.
Use relative URLs for portable subfolder and disk deployments; `/assets/narrator/`
is also accepted when deploying at a server root.

## Contract

- `ready`: Promise for all 13 aligned PNG layers to load and decode. Enable the
  play control only after it resolves. Missing or differently sized layers reject it.
- `speak(audioUrl, cuesUrl)`: resolves at natural audio completion. Replacing or
  stopping a line rejects its Promise with `AbortError`; audio failures reject
  with an error. Each call owns its fetch and listeners, preventing stale completion.
- `stop()`: cancels the line, resets audio time and mouth, and leaves idle animation on.
- `setIdle()`: same cancellation/reset behavior as `stop()`.
- `speakstart`: emitted once when a line first actually plays.
- `speakend`: emitted once for a started line, with `detail.reason` of `ended`,
  `stopped`, or `error`. A cancelled request that never played emits neither event.
- `audio`: exposed HTMLAudioElement. Pausing immediately rests the mouth and keeps
  the Promise pending; resuming continues that line. Call `stop()` to cancel it.
- `destroy()`: cancel playback, remove DOM/listeners, stop RAF, and close Web Audio.
- `follow(media, mouthCues)`: lip-sync to a sound the page itself is playing.
  `media` is that sound's audio element and `mouthCues` a cue list as in a cue
  file (`[{ start, end, value }]`). The narrator never starts, pauses or stops
  the sound: her mouth follows `media.currentTime` and rests while it is paused
  or over. `follow(null)`, `stop()` or `speak()` lets go of it. Throws on a
  malformed cue list.
- Option `gestures: true`: the head and arm gestures are fitted to the guide's
  own artwork and were only switched on when `assetBase` was exactly
  `./assets/narrator/`. A page that shows the same artwork from another folder
  passes this to have them too.

Mouth changes follow `audio.currentTime` in RAF. Timed poses blend for up to 42ms,
with a shorter blend on brief cues. Volume fallback retains a two-frame hold.
Stop, pause, and completion reset immediately. Cue gaps
use X. Binary search supports seeking. Fetch failure, malformed JSON, or absent
cues uses smoothed RMS volume (X/B/C/D). A stalled JSON request aborts after 4s,
checked in RAF. Audio and Web Audio are activated synchronously on a user tap.
Without Web Audio support, cue animation still works; missing cues leave X.

The entire aligned stack breathes together so eyes and mouth remain registered.
The supplied full-body layer has no separately movable head, so the eased 0–1.6px bob
moves the aligned stack together. Reduced motion disables breathing and bobbing
while retaining lip sync and subtle blinking. No `setTimeout` drives animation.

## Replace demo media

`assets/narrator/` now contains a rig adapted from the user's supplied illustrated
woman using the built-in image-generation tool. The character base retains open
eyes and has a blank mouth region. Registered mouth sprites add the expression;
small feathered eyelid patches provide half/closed blinks without swapping the body.
The open-eye layer is transparent because open eyes are already on the base.
All 13 PNGs share the same 1254×1254 canvas. Replace the full set together.

The MP3 uses the Mac's offline Samantha voice. The intro, wrap, and sample JSON
tracks were generated from the decoded MP3s with Rhubarb Lip Sync 1.14.0 and the
exact dialogue text. They are audio-derived cues, replacing the earlier hand-timed
sample. `scripts/make-narrator-cues.mjs` regenerates these when audio changes.
Source artwork and registration metadata are preserved in `assets-source/narrator/`.

The demo embeds an identical JSON copy in `<script id="sample-cues">` because
browsers block `fetch()` for local `file://` JSON. When replacing demo audio/cues,
update that copy too, or remove it when serving over localhost. Embedders can pass
`{ cues: { 'exact/url.json': { mouthCues: [...] } } }` to support direct disk use.
Over local HTTP, `speak()` fetches Rhubarb JSON normally without internet access.
Serve remote deployments from the same origin; cross-origin media needs explicit
CORS support to work with Web Audio. This standalone component does not install
a service worker or promise offline reloads of a previously visited remote URL.

## Verification

With the local server above running, run `node tests/e2e/narrator.mjs` from the
project root. It uses the existing Playwright dependency and installed Chrome.
Tests cover successful audio completion, events, minimum mouth hold, pause,
cancellation, absent JSON fallback, real JSON fetch, audio errors, reduced motion,
mobile overflow, and direct-file playback with networking disabled.

## Integration in Ask Again

The main activity now mounts this component on intro, wrap, and completion scenes.
Narrator clips use the same audio channel as the activity; replay, stop, hidden-tab
pause, and destruction share that lifecycle. Dialogue and learner recordings keep
using the existing player. Offline Samantha recordings of the exact intro/wrap
text are in `public/audio/intro-1.mp3`, `intro-2.mp3`, and `wrap.mp3`. These use paired Rhubarb JSON
tracks by default. Missing cues fall back to volume analysis. Browser speech fallback cannot be analysed by Web Audio, so
it leaves the mouth resting when local audio is unavailable.

A host can set `window.__askAgainConfig` before startup with:

```js
{
  narratorAssets: './assets/narrator/',
  narratorCues: { 'intro-1': './audio/intro-1.json' },
  audio: { 'intro-1': './audio/production-intro-1.mp3' },
  demoNarration: false // disable bundled synthetic voice defaults
}
```

Production recordings in `src/assets/audio` override demo defaults automatically.
The build's service worker now caches and versions public narrator media as well
as bundled activity assets. Run `node tests/e2e/narrator-activity.mjs` to check
integration with actual voice playback and an offline reload.

Idle blinks use open → half → closed → half → open over 150ms, recurring at random
2.5–5s intervals. During speech, a due blink prefers a rest cue (delayed no more
than 800ms). Bobbing eases over 100ms to avoid snapping on phoneme changes.

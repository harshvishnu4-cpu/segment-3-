// The narrator from Segment 3, shown in Segment 7's stages. It is the same
// lip-synced character (segment-3/narrator.js and its artwork, used where they
// are, not copied), and here she follows the stage's own sound: the stage goes
// on playing its clips exactly as before, and she moves her mouth to the clip
// when it is one of hers.
//
// A stage marks where she may stand with data-guide:
//   <div class="guide" data-guide="tall"></div>   beside a card (use withGuide)
//   <div class="guide" data-guide="pop"></div>    a round picture that is only
//                                                 seen while she is speaking
//   <div class="guide" data-guide="badge"></div>  a round picture that stays
// She stands in whichever marked place is on screen, a tall or badge place
// before a pop one. If her script or artwork cannot be loaded the places stay
// hidden and the stage is as it was without her.

const SCRIPT = new URL('../../segment-3/narrator.js', import.meta.url).href;
const ART = new URL('../../segment-3/assets/narrator/', import.meta.url).href;

/** Wraps a card so the narrator stands beside it (above it on a narrow screen). */
export const withGuide = (cardHtml) => `<div class="guided"><div class="guide" data-guide="tall"></div>${cardHtml}</div>`;

// Her artwork is thirteen pictures. They are fetched two at a time, after the
// stage's own first pictures and sounds have been asked for, so she never holds
// the stage up; the character then finds them already in the browser's cache.
const LAYERS = ['body', 'eyes_open', 'eyes_half', 'eyes_closed', ...'XABCDEFGH'].map((n) => (n.length === 1 ? `mouth_${n}` : n));
let ready = null;
function load() {
  ready ||= new Promise((resolve, reject) => {
    const queue = LAYERS.map((name) => `${ART}${name}.png`);
    let busy = 0;
    const next = () => {
      if (!queue.length && !busy) return window.Narrator ? resolve() : reject(new Error('The narrator script did not load'));
      while (busy < 2 && queue.length) {
        const img = new Image();
        busy++;
        img.onload = img.onerror = () => {
          busy--;
          next();
        };
        img.src = queue.shift();
      }
    };
    const el = document.createElement('script');
    el.src = SCRIPT;
    el.onload = el.onerror = next;
    if (window.Narrator) next();
    else document.head.append(el);
  });
  return ready;
}

/**
 * root   the stage's element; the marked places are looked for inside it
 * media  () => { src, el } for the sound that is loaded now, or null
 * mouth  the stage's MOUTH table (src -> start, shape, start, shape, ...)
 */
export function createGuide({ root, media, mouth = {} }) {
  const park = document.createElement('div'); // where she waits when no place is on screen
  const tracks = new Map();
  let rig = null;
  let place = null;
  let heard = null; // the { src, el } she is following
  let raf = 0;
  let gone = false;

  function trackOf(src) {
    if (!tracks.has(src)) {
      const flat = mouth[src];
      const cues = [];
      if (flat) for (let i = 0; i + 3 < flat.length; i += 2) cues.push({ start: flat[i], end: flat[i + 2], value: flat[i + 1] });
      tracks.set(src, cues.length ? cues : null);
    }
    return tracks.get(src);
  }

  function stand() {
    if (!rig) return;
    let next = null;
    for (const el of root.querySelectorAll('[data-guide]')) {
      if (!el.getClientRects().length) continue;
      if (!next || el.dataset.guide !== 'pop' || next.dataset.guide === 'pop') next = el;
    }
    if (next === place && rig.element.parentNode === (place || park)) return;
    place?.removeAttribute('data-speaking');
    place = next;
    place?.setAttribute('aria-hidden', 'true'); // her words are on the card as text; the picture adds nothing for a screen reader
    (place || park).append(rig.element);
  }

  function frame() {
    if (gone) return;
    raf = requestAnimationFrame(frame);
    stand();
    const now = media();
    const cues = now?.el ? trackOf(now.src) : null;
    if ((cues ? now.el : null) !== (heard ? heard.el : null) || (cues && now.src !== heard.src)) {
      heard = cues ? { src: now.src, el: now.el } : null;
      try {
        rig.follow(heard ? heard.el : null, cues);
      } catch {
        tracks.set(now.src, null); // cues that cannot be used: she stays still for this clip
        heard = null;
      }
    }
    const speaking = !!heard && !heard.el.paused && !heard.el.ended;
    if (place && place.hasAttribute('data-speaking') !== speaking) place.toggleAttribute('data-speaking', speaking);
  }

  // A stage may rebuild a card in one go. Standing again straight after the
  // change, before the browser paints, means she never blinks out for a frame.
  const watch = new MutationObserver((changes) => {
    if (rig && changes.some((c) => !rig.element.contains(c.target))) stand();
  });

  load()
    .then(() => {
      if (gone) return null;
      const made = new window.Narrator(park, { assetBase: ART, gestures: true, label: 'Narrator' });
      return made.ready.then(
        () => made,
        (err) => {
          made.destroy();
          throw err;
        },
      );
    })
    .then((made) => {
      if (!made) return;
      if (gone) return made.destroy();
      rig = made;
      root.classList.add('has-guide');
      watch.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
      frame();
    })
    .catch(() => {
      /* no narrator picture: the stage carries on without her */
    });

  return {
    /** For tests and the dev menu: where she is and what her mouth is doing. */
    state: () => ({ ready: !!rig, place: place ? place.dataset.guide : null, speaking: !!place?.hasAttribute('data-speaking'), mouth: rig ? rig.element.dataset.mouth : null, clip: heard ? heard.src : null }),
    destroy() {
      gone = true;
      cancelAnimationFrame(raf);
      watch.disconnect();
      root.classList.remove('has-guide');
      rig?.destroy();
      rig = null;
    },
  };
}

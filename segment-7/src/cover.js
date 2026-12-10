// The second half of the launch cover (the same motion as Segment 3). The home
// page fills the screen with black and the segment's name, then opens this
// page; here the cover is already up, the words drift away and it lifts into
// the top bar. A plain script, so it runs before the first paint.
(function () {
  var KEY = 'segment7.cover';
  var cover = document.getElementById('cover');
  var raw = null;
  try {
    raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY); // once only: a reload shows no cover
  } catch (e) {
    /* storage blocked: no cover */
  }
  if (!raw || !cover || !cover.animate) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    return;
  }
  var kicker = cover.querySelector('.cover__kicker');
  var title = cover.querySelector('.cover__title');
  kicker.textContent = data.kicker || '';
  title.textContent = data.title || '';
  cover.hidden = false;

  function lift() {
    var bar = document.querySelector('.topbar');
    var barHeight = bar && bar.offsetHeight ? bar.offsetHeight : 10; // the lesson layout has no top bar: lift to the frame's top edge
    var words = { transform: ['translateY(0)', 'translateY(-28px)'], opacity: [1, 0] };
    kicker.animate(words, { duration: 300, delay: 350, easing: 'cubic-bezier(0.55, 0.085, 0.68, 0.53)', fill: 'forwards' });
    title.animate(words, { duration: 300, delay: 390, easing: 'cubic-bezier(0.55, 0.085, 0.68, 0.53)', fill: 'forwards' });
    var up = cover.animate(
      { clipPath: ['inset(0px 0px 0px 0px)', 'inset(0px 0px ' + (window.innerHeight - barHeight) + 'px 0px)'] },
      { duration: 600, delay: 420, easing: 'cubic-bezier(0.645, 0.045, 0.355, 1)', fill: 'forwards' },
    );
    up.onfinish = up.oncancel = function () {
      cover.hidden = true;
    };
  }
  // wait until the page behind the cover has been drawn
  window.addEventListener('load', function () {
    requestAnimationFrame(function () {
      requestAnimationFrame(lift);
    });
  });
})();

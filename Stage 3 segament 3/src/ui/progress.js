// The one progress component: three dots, filled = situation completed.
export function createProgress(labels) {
  const el = document.createElement('ol');
  el.className = 'progress';
  el.setAttribute('role', 'img');
  const dots = labels.map(() => {
    const li = document.createElement('li');
    li.className = 'progress__dot';
    li.setAttribute('aria-hidden', 'true');
    el.append(li);
    return li;
  });
  let shown = -1;
  let shownCurrent = -2;

  function update(completed, current = -1) {
    if (completed === shown && current === shownCurrent) return;
    shownCurrent = current;
    dots.forEach((dot, i) => {
      const filled = i < completed;
      dot.classList.toggle('is-current', i === current && !filled);
      dot.classList.toggle('is-filled', filled);
      dot.classList.toggle('is-new', filled && i === completed - 1 && shown !== -1 && completed > shown);
    });
    shown = completed;
    el.setAttribute('aria-label', `${completed} of ${labels.length} situations completed`);
  }

  update(0);
  return { el, update };
}

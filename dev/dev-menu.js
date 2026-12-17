/* =========================================================
   DEV MENU: for building and testing only.
   A round list button at the bottom left (as Segment 5's "Jump to" button;
   the lesson pages then put their sound button above it) opens a list of
   every screen in every segment and stage. Pick one to jump straight to it; Prev / Next (or the
   [ and ] keys) step through them in order.

   Where it shows:
     - always on localhost
     - on the hosted site only after opening any page with ?dev=1
       (remembered on that device; ?dev=0 turns it off again)

   To add a stage: add a group to GROUPS below, and give the stage's page a
   way to jump (see ADAPTERS). To remove the menu altogether: delete this
   folder and the one "dev-menu.js" script line in each page.

   How a jump works:
     - same page: the page's own jump function is called
     - another page: the target is kept in sessionStorage, the page is opened,
       and the jump happens there once the stage has started
   ========================================================= */
(() => {
  'use strict';
  const here = document.currentScript;
  const ROOT = new URL('../', here.src).href; // the site root, wherever this page lives

  // ---------- on or off ----------
  const q = new URLSearchParams(location.search).get('dev');
  try {
    if (q === '1') localStorage.setItem('dev.menu', '1');
    if (q === '0') localStorage.removeItem('dev.menu');
  } catch {
    /* storage blocked */
  }
  const local = ['localhost', '127.0.0.1', ''].includes(location.hostname);
  let allowed = local;
  try {
    allowed = allowed || localStorage.getItem('dev.menu') === '1';
  } catch {
    /* storage blocked */
  }
  if (!allowed || q === '0') return;

  // ---------- every screen, in order ----------
  // page: path from the site root.  key: which adapter knows how to jump there.
  const ALL_GROUPS = [
    { title: 'Home', page: '', items: [['', 'Segments (orbit)']] },
    { title: 'Segment 3', page: 'segment-3/path.html', items: [['', 'Learning path']] },
    {
      title: 'Segment 3 · Stage 1 · Ask Again',
      page: 'segment-3/index.html',
      key: 's3-1',
      items: [['intro', 'Introduction'], ['0', '1 · Bus conductor'], ['1', '2 · Market'], ['2', '3 · Phone call'], ['wrap', 'Wrap-up']],
    },
    {
      title: 'Segment 3 · Stage 2 · The Senior’s Directions',
      page: 'segment-3/stage2.html',
      key: 's3-2',
      items: [['intro', 'Narrator intro'], ['partA', 'Senior speaks fast'], ['guess', 'Choice: guess'], ['ask', 'Choice: ask again'], ['practise', 'Practise asking'], ['partB', 'Senior says it clearly'], ['closing', 'Closing']],
    },
    {
      title: 'Segment 3 · Stage 3 · Find Room 12',
      page: 'segment-3/stage3.html',
      key: 's3-3',
      items: [['START', 'Start'], ['J1', 'Junction 1'], ['J2', 'Junction 2'], ['J3', 'Junction 3 (turn left)'], ['J4', 'Junction 4'], ['J5', 'Junction 5 (turn right)'], ['ROOMS', 'Choose the room'], ['done', 'Registration (end)']],
    },
  ];
  const GROUPS = ALL_GROUPS;


  // ---------- how each stage jumps, and says where it is ----------
  const ADAPTERS = {
    's3-1': { ready: () => !!window.askAgain?.jump, go: (id) => window.askAgain.jump(id), at: () => window.askAgain?.screen?.() },
    's3-2': { ready: () => !!window.stage2?.isReady?.(), go: (id) => window.stage2.go(id), at: () => window.stage2?.getScene?.() },
    // The walking map game: where she is comes from how many turnings she has got right.
    's3-3': {
      ready: () => !!window.stage3?.jump,
      go: (id) => window.stage3.jump(id),
      at: () => {
        const s = window.stage3?.getState?.();
        if (!s) return undefined;
        return s.phase === 'complete' ? 'done' : ['START', 'J1', 'J2', 'J3', 'J4', 'J5', 'ROOMS'][s.step];
      },
    },
  };

  const norm = (path) => path.replace(/index\.html$/, '').replace(/\/+$/, '/');
  const HERE = norm(location.pathname);
  const pageOf = (g) => norm(new URL(g.page, ROOT).pathname);
  const FLAT = GROUPS.flatMap((g) => g.items.map(([id, label]) => ({ g, id, label })));
  const hereGroup = () => GROUPS.find((g) => pageOf(g) === HERE);
  function current() {
    const g = hereGroup();
    if (!g) return -1;
    const at = g.key ? ADAPTERS[g.key].at() : '';
    const i = FLAT.findIndex((x) => x.g === g && x.id === String(at ?? ''));
    return i >= 0 ? i : FLAT.findIndex((x) => x.g === g);
  }

  // ---------- jumping ----------
  function jumpHere(g, id, tries = 0) {
    const a = ADAPTERS[g.key];
    if (!a) return;
    if (!a.ready()) {
      if (tries < 100) setTimeout(() => jumpHere(g, id, tries + 1), 100); // the stage is still starting
      return;
    }
    a.go(id);
    setTimeout(paint, 60);
  }
  function go(i) {
    const item = FLAT[i];
    if (!item) return;
    const { g, id } = item;
    if (pageOf(g) === HERE && g.key) return jumpHere(g, id);
    try {
      if (g.key) sessionStorage.setItem('dev.jump', JSON.stringify({ key: g.key, id }));
      else sessionStorage.removeItem('dev.jump');
      // a launch cover left over from the real flow must not play on arrival
      sessionStorage.removeItem('segment3.cover');
    } catch {
      /* storage blocked: the page still opens, at its first screen */
    }
    location.href = new URL(g.page, ROOT).href;
  }

  // ---------- the menu ----------
  const css = document.createElement('style');
  css.textContent = `
    .devm, .devm * { box-sizing: border-box; }
    .devm { position: fixed; left: 0; bottom: 0; z-index: 2000; font: 600 13px/1.3 system-ui, -apple-system, 'Segoe UI', sans-serif; color: #16181d; }
    .devm__tab { position: fixed; left: 18px; bottom: 18px; width: 46px; height: 46px; padding: 0; display: grid; place-items: center; border: 0; border-radius: 50%; background: #fff; color: #0e1a40; box-shadow: 0 1px 2px rgba(16,24,40,.06), 0 6px 16px -4px rgba(16,24,40,.22); cursor: pointer; transition: translate .2s ease, transform .15s, box-shadow .15s; }
    .devm__tab:hover { transform: translateY(-2px); box-shadow: 0 1px 2px rgba(16,24,40,.06), 0 10px 22px -6px rgba(16,24,40,.28); }
    .devm__tab svg { width: 22px; height: 22px; pointer-events: none; }
    html:has(.lk--seg5.lk--toast) .devm__tab { translate: 0 -76px; } /* over the feedback sheet, with the sound button */
    html.lk-uz:has(.lk--seg5.lk--toast) .devm__tab { translate: 0 calc(-10px - max(66px, 26.73px * var(--uz) + 32px)); } /* big screens: the sheet is taller */
    @media (max-width: 760px), (max-height: 560px) {
      .devm__tab { left: 12px; bottom: 12px; width: 40px; height: 40px; }
      html:has(.lk--seg5.lk--toast) .devm__tab { translate: 0 -62px; }
    }
    .devm__panel { position: fixed; left: 18px; bottom: 76px; width: min(320px, calc(100vw - 20px)); max-height: min(78vh, 720px); display: flex; flex-direction: column; border-radius: 16px; background: #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.08), 0 18px 44px -12px rgba(0,0,0,.55); overflow: hidden; }
    .devm__panel[hidden] { display: none; }
    .devm__bar { display: flex; align-items: center; gap: 6px; padding: 8px; background: #16181d; color: #fff; }
    .devm__bar b { flex: 1; min-width: 0; padding: 0 4px; font-size: 12px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .devm__step { height: 30px; padding: 0 10px; border: 0; border-radius: 8px; background: #2f333c; color: #fff; font: inherit; cursor: pointer; }
    .devm__step:disabled { opacity: .35; cursor: default; }
    .devm__list { overflow: auto; padding: 4px 6px 8px; overscroll-behavior: contain; }
    .devm__group { margin: 10px 6px 4px; color: #6a7080; font-size: 11px; font-weight: 700; }
    .devm__item { display: block; width: 100%; padding: 7px 10px; border: 0; border-radius: 8px; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
    .devm__item:hover { background: #f1f3f6; }
    .devm__item[aria-current] { background: #16181d; color: #fff; }
    .devm__foot { display: flex; gap: 6px; padding: 8px; border-top: 1px solid #e7e9ee; }
    .devm__foot button { flex: 1; height: 30px; border: 0; border-radius: 8px; background: #f1f3f6; color: #3d4250; font: inherit; cursor: pointer; }
    .devm :focus-visible { outline: 2px solid #3557c5; outline-offset: 2px; }
    @media print { .devm { display: none; } }`;
  document.head.append(css);

  const root = document.createElement('div');
  root.className = 'devm';
  root.innerHTML = `
    <div class="devm__panel" id="devm-panel" hidden>
      <div class="devm__bar">
        <button type="button" class="devm__step" data-step="-1" title="Previous screen  [">◀ Prev</button>
        <b></b>
        <button type="button" class="devm__step" data-step="1" title="Next screen  ]">Next ▶</button>
      </div>
      <div class="devm__list">${GROUPS.map(
        (g) => `<p class="devm__group">${g.title}</p>${g.items.map(([id, label]) => `<button type="button" class="devm__item" data-i="${FLAT.findIndex((x) => x.g === g && x.id === id)}">${label}</button>`).join('')}`,
      ).join('')}</div>
      <div class="devm__foot">
        <button type="button" data-do="reset" title="Forget which stages are done, in every segment">Reset progress</button>
        <button type="button" data-do="hide" title="Hide this menu until the page is reloaded">Hide menu</button>
      </div>
    </div>
    <button type="button" class="devm__tab" aria-expanded="false" aria-controls="devm-panel" aria-label="Jump to a screen" title="Dev menu: jump to any screen (key: \`)"><svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="5" cy="7" r="1.4"/><circle cx="5" cy="12" r="1.4"/><circle cx="5" cy="17" r="1.4"/></g><path d="M9.5 7H20M9.5 12H20M9.5 17H20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>`;
  const panel = root.querySelector('.devm__panel');
  const tab = root.querySelector('.devm__tab');
  const title = root.querySelector('.devm__bar b');

  function paint() {
    const i = current();
    root.querySelectorAll('.devm__item').forEach((b) => (Number(b.dataset.i) === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    title.textContent = i >= 0 ? FLAT[i].label : 'This page';
    root.querySelector('[data-step="-1"]').disabled = i <= 0;
    root.querySelector('[data-step="1"]').disabled = i < 0 || i >= FLAT.length - 1;
  }
  function setOpen(open) {
    panel.hidden = !open;
    tab.setAttribute('aria-expanded', String(open));
    try {
      sessionStorage.setItem('dev.open', open ? '1' : '0');
    } catch {
      /* ignore */
    }
    if (open) {
      paint();
      root.querySelector('.devm__item[aria-current]')?.scrollIntoView({ block: 'center' });
    }
  }
  const step = (d) => {
    const i = current();
    if (i >= 0) go(i + d);
  };

  tab.addEventListener('click', () => setOpen(panel.hidden));
  root.addEventListener('click', (e) => {
    const item = e.target.closest('.devm__item');
    if (item) return go(Number(item.dataset.i));
    const s = e.target.closest('[data-step]');
    if (s) return step(Number(s.dataset.step));
    const act = e.target.closest('[data-do]')?.dataset.do;
    if (act === 'hide') {
      root.remove();
      document.documentElement.classList.remove('lk-has-jump');
    }
    if (act === 'reset') {
      try {
        Object.keys(localStorage).filter((k) => /^segment\d+\.(progress|done)$/.test(k)).forEach((k) => localStorage.removeItem(k));
      } catch {
        /* ignore */
      }
      location.reload();
    }
  });
  // stop the page underneath reacting to taps and keys meant for the menu
  ['pointerdown', 'keydown'].forEach((type) => root.addEventListener(type, (e) => e.stopPropagation()));
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === '`') setOpen(panel.hidden);
      else if (e.key === '[') step(-1);
      else if (e.key === ']') step(1);
      else return;
      e.preventDefault();
    },
    true,
  );

  function start() {
    document.body.append(root);
    document.documentElement.classList.add('lk-has-jump'); // the lesson kit moves its sound button above this one
    let open = false;
    let pending = null;
    try {
      open = sessionStorage.getItem('dev.open') === '1';
      pending = JSON.parse(sessionStorage.getItem('dev.jump'));
      sessionStorage.removeItem('dev.jump');
    } catch {
      /* ignore */
    }
    const g = hereGroup();
    if (pending && g && g.key === pending.key) jumpHere(g, pending.id);
    setOpen(open);
    setInterval(() => !panel.hidden && paint(), 700); // follow the learner as the stage moves on
  }
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();

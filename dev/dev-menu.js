/* =========================================================
   DEV MENU: for building and testing only.
   A "DEV" tab at the bottom left opens a list of every screen in every
   segment and stage. Pick one to jump straight to it; Prev / Next (or the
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

  // Segment 7 is hidden from the home page; its screens stay out of this menu too.
  // To list them again, set SHOW_SEGMENT_7 to true (and in home/registry.js).
  const SHOW_SEGMENT_7 = false;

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
    { title: 'Segment 7', page: 'segment-7/path.html', items: [['', 'Learning path']] },
    {
      title: 'Segment 7 · Stage 1 · Meet Meera',
      page: 'segment-7/index.html',
      key: 's7-1',
      items: [
        ['intro', 'Title'],
        ['g-start', 'Guided: story starts'],
        ['g-stop1', 'Guided: stop 1, ask the way'],
        ['g-stop2', 'Guided: stop 2, too fast'],
        ['g-stop3', 'Guided: stop 3, say it back'],
        ['g-end', 'Now you are Ananya'],
        ['i-start', 'Independent: story starts'],
        ['i-stop1', 'Independent: stop 1'],
        ['i-stop2', 'Independent: stop 2'],
        ['i-stop3', 'Independent: stop 3'],
        ['i-stop4', 'Independent: stop 4, your name'],
        ['review', 'Listen to your run'],
        ['check1', 'Question 1'],
        ['check2', 'Question 2'],
        ['done', 'Well done'],
      ],
    },
    {
      title: 'Segment 7 · Stage 2 · Ask Before You Guess',
      page: 'segment-7/stage-2/index.html',
      key: 's7-2',
      items: [
        ['intro', 'Title and recap'],
        ['teach', 'Three ways to ask'],
        ...[['chemist', 'Chemist'], ['bus', 'City bus'], ['bank', 'Bank'], ['railway', 'Railway']].flatMap(([id, name]) => [
          [`${id}:fast`, `${name}: fast`],
          [`${id}:ask`, `${name}: ask`],
          [`${id}:slow`, `${name}: slow`],
          [`${id}:check`, `${name}: question`],
        ]),
        ['done', 'Great! (end)'],
      ],
    },
    {
      title: 'Segment 7 · Stage 3 · Speak in the Gap',
      page: 'segment-7/stage-3/index.html',
      key: 's7-3',
      items: [
        ['intro', 'Title'],
        ['teach', 'Take turns'],
        ...[['clinic', 'Clinic'], ['shop', 'Shop'], ['neighbour', 'Neighbour']].flatMap(([id, name]) => [
          [`${id}:setup`, `${name}: start call`],
          [`${id}:gap1`, `${name}: gap 1`],
          [`${id}:gap2`, `${name}: gap 2`],
          [`${id}:review`, `${name}: review`],
          [`${id}:check`, `${name}: self-check`],
        ]),
        ['done', 'Well done (end)'],
      ],
    },
    {
      title: 'Segment 7 · Stage 4 · Words Around the Word',
      page: 'segment-7/stage-4/index.html',
      key: 's7-4',
      items: [
        ['teach', 'Teaching card'],
        ...[['corridor', 'Corridor'], ['queue', 'Queue'], ['landmark', 'Landmark'], ['mild', 'Mild'], ['urgent', 'Urgent']].flatMap(([id, name]) => [
          [`${id}:ask`, `${name}: sentence`],
          [`${id}:hint`, `${name}: first wrong`],
          [`${id}:done`, `${name}: correct`],
          [`${id}:shown`, `${name}: meaning given`],
        ]),
        ['library', 'Word library'],
        ['done', 'Well done (end)'],
      ],
    },
    {
      title: 'Segment 7 · Stage 5 · Say It Another Way',
      page: 'segment-7/stage-5/index.html',
      key: 's7-5',
      items: [
        ['teach', 'Checklist'],
        ...[['A', 'Delivery'], ['B', 'Shop']].flatMap(([id, name]) => [
          [`${id}:intro`, `${name}: situation`],
          [`${id}:choose`, `${name}: three replies`],
          [`${id}:a`, `${name}: reply a (annoyed)`],
          [`${id}:c`, `${name}: reply c (confused)`],
          [`${id}:b`, `${name}: reply b (success)`],
        ]),
        ['C:intro', 'Auto: situation'],
        ['C:speak', 'Auto: speak'],
        ['C:type', 'Auto: type'],
        ['C:check', 'Auto: self-check'],
        ['C:model', 'Auto: model'],
        ['done', 'End'],
      ],
    },
    {
      title: 'Segment 7 · Stage 6 · Join Your Ideas',
      page: 'segment-7/stage-6/index.html',
      key: 's7-6',
      items: [
        ['teach', 'Three words'],
        ['listen', 'Sana’s voice message'],
        ['highlight', 'Find the four words'],
        ['found', 'Four words found'],
        ['classify', 'Classify: first word'],
        ['classify:3', 'Classify: third word'],
        ...[1, 2, 3, 4].flatMap((n) => [[`card:${n}`, `Speaking card ${n}`], [`card:${n}:model`, `Card ${n}: model and self-check`]]),
        ['done', 'End'],
      ],
    },
    {
      title: 'Segment 7 · Stage 7 · Write It Joined',
      page: 'segment-7/stage-7/index.html',
      key: 's7-7',
      items: [['turn:1', 'Reply 1 (but)'], ['turn:2', 'Reply 2 (and)'], ['turn:3', 'Reply 3 (because)'], ['turn:4', 'Reply 4 (and / but)'], ['sent', 'All four sent'], ['compare', 'Compare'], ['end', 'Room 12 end card']],
    },
  ];
  const GROUPS = ALL_GROUPS.filter((g) => SHOW_SEGMENT_7 || !g.page.startsWith('segment-7/'));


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
    's7-1': { ready: () => !!window.meetMeera?.jump, go: (id) => window.meetMeera.jump(id), at: () => window.meetMeera?.screen?.() },
    's7-2': { ready: () => !!window.stage2?.jump, go: (id) => window.stage2.jump(id), at: () => window.stage2?.screen?.() },
    's7-3': { ready: () => !!window.stage3?.jump, go: (id) => window.stage3.jump(id), at: () => window.stage3?.screen?.() },
    's7-4': { ready: () => !!window.stage4?.jump, go: (id) => window.stage4.jump(id), at: () => window.stage4?.screen?.() },
    's7-5': { ready: () => !!window.stage5?.jump, go: (id) => window.stage5.jump(id), at: () => window.stage5?.screen?.() },
    's7-6': { ready: () => !!window.stage6?.jump, go: (id) => window.stage6.jump(id), at: () => window.stage6?.screen?.() },
    's7-7': { ready: () => !!window.stage7?.jump, go: (id) => window.stage7.jump(id), at: () => window.stage7?.screen?.() },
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
      ['segment3.cover', 'segment7.cover'].forEach((k) => sessionStorage.removeItem(k));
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
    .devm__tab { position: fixed; left: 10px; bottom: 10px; height: 30px; padding: 0 12px; border: 0; border-radius: 99px; background: #ffd84d; color: #3d2f00; font: 800 12px/1 system-ui, sans-serif; letter-spacing: .08em; box-shadow: 0 2px 0 #b8930a, 0 6px 14px -6px rgba(0,0,0,.6); cursor: pointer; }
    .devm__panel { position: fixed; left: 10px; bottom: 48px; width: min(320px, calc(100vw - 20px)); max-height: min(78vh, 720px); display: flex; flex-direction: column; border-radius: 16px; background: #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.08), 0 18px 44px -12px rgba(0,0,0,.55); overflow: hidden; }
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
    <button type="button" class="devm__tab" aria-expanded="false" aria-controls="devm-panel" title="Dev menu: jump to any screen (key: \`)">DEV</button>`;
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
    if (act === 'hide') root.remove();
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

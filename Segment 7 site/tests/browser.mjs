// Browser smoke test for Meet Meera. Needs the site served on localhost and
// playwright-core + Google Chrome:
//   python3 -m http.server 5177        (in this folder)
//   node tests/browser.mjs
// Chrome's built-in fake microphone is used, so MediaRecorder really runs, but
// this does NOT prove anything about real microphone hardware.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright-core'));
} catch {
  ({ chromium } = require('../../Segment 3 site/node_modules/playwright-core'));
}

const BASE = process.env.BASE || 'http://localhost:5177';
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

let passed = 0;
const failures = [];
function check(name, ok, detail = '') {
  if (ok) passed++;
  else failures.push(`${name}${detail ? ` (${detail})` : ''}`);
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${name}${ok || !detail ? '' : ` -> ${detail}`}`);
}

const state = (page) => page.evaluate(() => window.meetMeera.getState());
const waitPhase = (page, phases, timeout = 30000) =>
  page.waitForFunction((p) => p.includes(window.meetMeera.getState().phase), [].concat(phases), { timeout });
const shot = (page, name) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png` }) : null);

async function open(browser, { query = 'speed=8', viewport = { width: 1280, height: 720 }, mic = true } = {}) {
  const context = await browser.newContext({ viewport, permissions: mic ? ['microphone'] : [] });
  const page = await context.newPage();
  const log = { errors: [], requests: [] };
  page.on('console', (m) => m.type() === 'error' && log.errors.push(m.text()));
  page.on('pageerror', (e) => log.errors.push(String(e)));
  page.on('requestfailed', (r) => log.errors.push(`failed request ${r.url()}`));
  page.on('response', (r) => r.status() >= 400 && log.errors.push(`${r.status()} ${r.url()}`));
  page.on('request', (r) => log.requests.push({ url: r.url(), method: r.method() }));
  await page.goto(`${BASE}/index.html?${query}`);
  await page.waitForFunction(() => window.meetMeera);
  return { context, page, log };
}

/** Plays one round. Returns what was seen at each stop and every subtitle shown. */
async function playRound(page, endPhase, { act = 'done', shots = '' } = {}) {
  const stops = [];
  const subtitles = new Set();
  for (;;) {
    await page.waitForFunction(
      (end) => {
        const s = window.meetMeera.getState();
        const sub = document.querySelector('.subs');
        if (sub && !sub.hidden) (window.__subs ||= new Set()).add(sub.textContent);
        return s.phase === end || s.phase.endsWith('_STOP');
      },
      endPhase,
      { timeout: 30000, polling: 50 },
    );
    const s = await state(page);
    if (s.phase === endPhase) break;
    // wait until the stop is ready for the learner
    await page.waitForFunction(() => {
      const m = document.querySelector('.mic');
      return m && ['rec', 'off', 'idle'].includes(m.dataset.state);
    });
    const seen = await page.evaluate(() => ({
      prompt: document.querySelector('.prompt').textContent,
      hints: [...document.querySelectorAll('.hints p')].map((p) => p.textContent),
      mode: document.querySelector('.mic').dataset.state,
      status: document.querySelector('.mic-status').textContent,
      subsHidden: document.querySelector('.subs').hidden,
      bubble: !document.querySelector('.bubble').hidden,
      frozen: document.querySelector('.world').classList.contains('is-frozen'),
    }));
    stops.push({ stop: s.activeStop, sceneId: s.sceneId, ...seen });
    if (shots) await shot(page, `${shots}-${s.activeStop}`);
    await page.waitForTimeout(250);
    const button = seen.mode === 'rec' && act === 'skip' ? 'skip' : 'done';
    // a double tap must not advance twice
    await page.evaluate((b) => {
      const el = document.querySelector(`[data-act="${b}"]`);
      el.click();
      el.click();
    }, button);
    await page.waitForFunction(() => !window.meetMeera.getState().phase.endsWith('_STOP'), null, { timeout: 10000 });
    const after = await state(page);
    if (after.micActive) stops[stops.length - 1].micLeftOpen = true;
  }
  for (const t of await page.evaluate(() => [...(window.__subs || [])])) subtitles.add(t);
  await page.evaluate(() => (window.__subs = new Set()));
  return { stops, subtitles: [...subtitles] };
}

const boxesOverlap = (a, b) => a && b && a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'],
});

try {
  // ------------------------------------------------------------------ full flow with recording
  console.log('\nFull flow, recording at every stop');
  {
    const { context, page, log } = await open(browser);
    await shot(page, '01-intro');
    check('opens on the title screen', (await state(page)).phase === 'INTRO');
    check('title is shown', (await page.textContent('.title')) === 'Meet Meera');
    check('local-only recording is explained before Start', /this device only/.test(await page.textContent('.card')));
    await page.click('[data-act="start"]');
    await waitPhase(page, 'GUIDED_PLAY');
    check('permission granted', (await state(page)).permission === 'granted');

    const guided = await playRound(page, 'GUIDED_END', { shots: '02-guided' });
    check('guided round pauses exactly three times', guided.stops.length === 3, guided.stops.map((s) => s.stop).join());
    check('guided stops are S03, S06, S09', guided.stops.map((s) => s.sceneId).join() === 'S03,S06,S09');
    check('guided prompts are exact', guided.stops.map((s) => s.prompt).join('|') === 'Ask her the way.|Too fast! Ask her.|Say it back.');
    check('each guided stop shows two hints', guided.stops.every((s) => s.hints.length === 2));
    check('scene is frozen at every stop', guided.stops.every((s) => s.frozen));
    check('subtitles are hidden while recording', guided.stops.every((s) => s.subsHidden));
    check('empty speech bubble is shown', guided.stops.every((s) => s.bubble));
    check('recording starts by itself once allowed', guided.stops.every((s) => s.mode === 'rec'));
    check('microphone is released after each stop', guided.stops.every((s) => !s.micLeftOpen));
    for (const line of ['Excuse me, how do I get to Room 12?', 'Sorry, could you speak slowly, please?', 'Just past Reception, next to Accounts. Thank you!', "I'm Ananya. This is my first day too!"]) {
      check(`guided plays Ananya's line: ${line}`, guided.subtitles.some((t) => t.includes(line)));
    }
    check("Meera's fast line is subtitled", guided.subtitles.some((t) => t.includes("Room twelve's just past Reception")));
    check("Meera's name is not shown before she says it", !guided.subtitles.some((t) => t.startsWith('Meera') && !t.includes("let's go together")));
    await shot(page, '03-guided-end');
    check('"Now you are Ananya" is shown', (await page.textContent('.card__title')) === 'Now you are Ananya');

    await page.click('[data-act="continue"]');
    const indep = await playRound(page, 'REVIEW', { shots: '04-independent' });
    check('independent round pauses exactly four times', indep.stops.length === 4, indep.stops.map((s) => s.stop).join());
    check('fourth stop is in S12', indep.stops[3]?.sceneId === 'S12');
    check('independent prompts are exact', indep.stops.map((s) => s.prompt).join('|') === 'Ask the way.|Ask her to slow down.|Say it back.|Tell her your name.');
    check('independent round shows no hints', indep.stops.every((s) => s.hints.length === 0));
    check('independent round shows no Ananya subtitle', !indep.subtitles.some((t) => t.startsWith('Ananya')), indep.subtitles.join(' / '));
    check("Meera's four lines still play", ["Room twelve's", 'Room 12 is just past', "That's right", "let's go together"].every((p) => indep.subtitles.some((t) => t.includes(p))));
    check('microphone is released after each independent stop', indep.stops.every((s) => !s.micLeftOpen));

    let s = await state(page);
    check('four independent clips are kept on the device', (await page.locator('.marker:not(.is-empty)').count()) === 4, `clips=${s.clips}`);
    await shot(page, '05-review');
    await page.click('[data-act="review-play"]');
    await page.waitForSelector('.marker.is-on', { timeout: 5000 });
    check('review plays a clip and marks which one', true);
    await page.click('[data-act="review-stop"]');
    check('review can be stopped', (await page.locator('[data-act="review-play"]').count()) === 1);
    await page.click('[data-act="continue"]');
    await waitPhase(page, 'CHECK_1');

    // check 1: wrong, hint, wrong, reveal
    await shot(page, '06-check1');
    check('question 1 is exact', (await page.textContent('.question')) === 'What did Ananya do when Meera spoke too fast?');
    check('no answer is highlighted at first', (await page.locator('.opt.is-right, .opt.is-answer, .opt.is-wrong').count()) === 0);
    check('Continue is disabled before answering', await page.isDisabled('[data-act="continue"]'));
    await page.click('.opt[data-value="A"]');
    check('first wrong answer gives the targeted hint', (await page.textContent('.feedback')).includes("Ananya didn't guess. Listen to what she said after Meera spoke fast."));
    check('still cannot continue after one wrong answer', await page.isDisabled('[data-act="continue"]'));
    await page.click('.opt[data-value="C"]');
    const reveal = await page.textContent('.feedback');
    check('second wrong answer reveals the answer and reason', reveal.includes('She asked her to speak slowly.') && reveal.includes('instead of guessing'));
    check('revealed answer is marked with a label, not colour alone', (await page.textContent('.opt.is-answer .opt__tag')).includes('Answer'));
    await shot(page, '07-check1-reveal');
    await page.click('[data-act="continue"]');
    await waitPhase(page, 'CHECK_2');

    check('question 2 is exact', (await page.textContent('.question')) === 'Why is Meera going to Room 12?');
    await page.click('.opt[data-value="C"]');
    check('check 2 wrong C hint', (await page.textContent('.feedback')).includes("Meera knows the way. Listen for 'because'."));
    await page.click('.opt[data-value="B"]');
    check('check 2 correct feedback', (await page.textContent('.feedback')).includes('Yes. Meera is new too. Ananya has a friend now.'));
    await shot(page, '08-check2-correct');
    await page.evaluate(() => {
      window.__completes = 0;
      window.addEventListener('activityComplete', (e) => {
        window.__completes++;
        window.__detail = e.detail;
      });
    });
    await page.evaluate(() => {
      const b = document.querySelector('[data-act="continue"]');
      b.click();
      b.click();
    });
    await waitPhase(page, 'COMPLETE');
    await shot(page, '09-complete');
    const done = await page.evaluate(() => ({ n: window.__completes, d: window.__detail }));
    check('completion is reported once', done.n === 1);
    check('completion carries no audio', JSON.stringify(Object.keys(done.d)) === '["activity","attempts"]');
    s = await state(page);
    check('microphone is off at the end', !s.micActive);

    await page.click('[data-act="replay"]');
    s = await state(page);
    check('replay returns to the title screen', s.phase === 'INTRO' && s.sceneId === 'S00');
    check('replay clears recordings and attempts', s.clips === 0 && s.attempts.check1 === 0 && s.visitedStops.length === 0);

    const foreign = log.requests.filter((r) => !r.url.startsWith(BASE) && !r.url.startsWith('blob:') && !r.url.startsWith('data:'));
    check('no request leaves localhost', foreign.length === 0, foreign.map((r) => r.url).join());
    check('nothing is uploaded (GET only)', log.requests.every((r) => r.method === 'GET'));
    check('no console errors or broken requests', log.errors.length === 0, log.errors.join(' | '));
    await context.close();
  }

  // ------------------------------------------------------------------ five-second ring, eight-second cap
  console.log('\nRecording ring and eight-second cap');
  {
    const { context, page } = await open(browser, { query: 'speed=12' });
    await page.click('[data-act="start"]');
    await waitPhase(page, 'GUIDED_STOP');
    await page.waitForFunction(() => document.querySelector('.mic')?.dataset.state === 'rec');
    const t0 = Date.now();
    await page.waitForTimeout(2500);
    const early = await page.textContent('.mic-status');
    check('first five seconds count down', /Recording · [1-5]/.test(early), early);
    check('microphone is open while recording', (await state(page)).micActive);
    await page.waitForFunction(() => /more second/.test(document.querySelector('.mic-status')?.textContent || ''), null, { timeout: 5000 });
    const extraAt = Date.now() - t0;
    check('after five seconds the extra time is shown', extraAt > 4300 && extraAt < 6200, `${extraAt} ms`);
    check('still marked as recording in the extra time', (await page.evaluate(() => document.querySelector('.mic').dataset.state)) === 'rec');
    await shot(page, '10-extra-time');
    await waitPhase(page, 'GUIDED_PLAY', 6000);
    const total = Date.now() - t0;
    check('recording ends by itself at eight seconds', total > 7300 && total < 9300, `${total} ms`);
    const s = await state(page);
    check('the clip is kept and the microphone released', s.clips === 1 && !s.micActive);
    // page hidden: recording ends, everything pauses, the learner resumes by hand
    await waitPhase(page, 'GUIDED_STOP');
    await page.waitForFunction(() => document.querySelector('.mic')?.dataset.state === 'rec');
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForFunction(() => window.meetMeera.getState().paused && !window.meetMeera.getState().micActive, null, { timeout: 5000 });
    check('hiding the page ends the recording and pauses', (await page.locator('.pause').count()) === 1);
    await page.evaluate(() => Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }));
    const before = (await state(page)).sceneId;
    await page.waitForTimeout(700);
    check('nothing moves while paused', (await state(page)).sceneId === before);
    await page.click('[data-act="resume"]');
    check('Continue resumes', !(await state(page)).paused);
    await context.close();
  }

  // ------------------------------------------------------------------ permission denied
  console.log('\nMicrophone refused');
  {
    const plain = await chromium.launch({ channel: 'chrome' }); // no fake device: getUserMedia is refused
    const { context, page, log } = await open(plain, { mic: false });
    await page.click('[data-act="start"]');
    await waitPhase(page, ['GUIDED_PLAY', 'GUIDED_STOP']);
    const guided = await playRound(page, 'GUIDED_END', { shots: '11-denied' });
    check('refused microphone: still three guided stops', guided.stops.length === 3);
    check('refused microphone: "You can still say it aloud"', guided.stops.every((s) => s.status.includes('You can still say it aloud')), guided.stops[0]?.status);
    await page.click('[data-act="continue"]');
    const indep = await playRound(page, 'REVIEW');
    check('refused microphone: four independent stops', indep.stops.length === 4);
    check('refused microphone: review shows no clips', (await page.locator('.marker.is-empty').count()) === 4);
    await page.click('[data-act="review-play"]'); // plays Meera's lines only
    await page.click('[data-act="continue"]');
    await waitPhase(page, 'CHECK_1');
    await page.click('.opt[data-value="B"]');
    check('check 1 correct feedback', (await page.textContent('.feedback')).includes("Yes. She didn't guess. She asked."));
    await page.click('[data-act="continue"]');
    await page.click('.opt[data-value="A"]');
    check('check 2 wrong A hint', (await page.textContent('.feedback')).includes("Listen to Meera's last line again: 'because I'm new'."));
    await page.click('.opt[data-value="B"]');
    await page.click('[data-act="continue"]');
    await waitPhase(page, 'COMPLETE');
    check('refused microphone: the stage can be completed', true);
    check('refused microphone: no console errors', log.errors.length === 0, log.errors.join(' | '));
    await context.close();
    await plain.close();
  }

  // ------------------------------------------------------------------ start without microphone, then skip
  console.log('\nStart without microphone / skip');
  {
    const { context, page } = await open(browser);
    await page.click('[data-act="start-nomic"]');
    await waitPhase(page, 'GUIDED_STOP');
    await page.waitForFunction(() => document.querySelector('.mic')?.dataset.state === 'idle');
    check('without opting in, a microphone button is offered', !(await page.isDisabled('[data-act="mic"]')));
    check('microphone stays closed until asked', !(await state(page)).micActive);
    await page.click('[data-act="mic"]');
    await page.waitForFunction(() => document.querySelector('.mic')?.dataset.state === 'rec');
    await page.click('[data-act="skip"]');
    await waitPhase(page, 'GUIDED_PLAY');
    const s = await state(page);
    check('Skip throws the recording away and releases the microphone', s.clips === 0 && !s.micActive);
    await context.close();
  }

  // ------------------------------------------------------------------ time limit
  console.log('\nTime limit');
  {
    const { context, page } = await open(browser, { query: 'speed=2&budget=4000' });
    await page.click('[data-act="start"]');
    await waitPhase(page, 'TIMEOUT', 15000);
    await shot(page, '12-timeout');
    let s = await state(page);
    check('time limit shows the restart prompt', (await page.textContent('.card__title')) === 'Time is up');
    check('time limit clears clips and closes the microphone', s.clips === 0 && !s.micActive);
    await page.click('[data-act="replay"]');
    s = await state(page);
    check('restart goes back to the beginning', s.phase === 'INTRO' && s.elapsedMs === 0);
    await context.close();
  }

  // ------------------------------------------------------------------ layout at several sizes
  console.log('\nLayout');
  for (const [name, viewport] of [
    ['1280x720', { width: 1280, height: 720 }],
    ['1920x1080', { width: 1920, height: 1080 }],
    ['phone-landscape-844x390', { width: 844, height: 390 }],
    ['phone-landscape-667x375', { width: 667, height: 375 }],
    ['phone-portrait-390x844', { width: 390, height: 844 }],
  ]) {
    const { context, page } = await open(browser, { viewport, query: 'speed=10' });
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth && document.documentElement.scrollHeight <= window.innerHeight);
    check(`${name}: title screen fits`, await fits());
    await page.click('[data-act="start"]');
    for (let i = 0; i < 2; i++) {
      await waitPhase(page, 'GUIDED_STOP');
      await page.waitForFunction(() => document.querySelector('.mic')?.dataset.state === 'rec');
      await page.waitForTimeout(300);
      const b = {};
      for (const sel of ['.prompt', '.bubble', '.mic-row', '.hints', '.mic-status', '.hud .hud-btn', '.hud-back']) b[sel] = await page.locator(sel).boundingBox();
      const face = await page.locator('.fig--ananya .f-head').boundingBox();
      const pairs = [['.prompt', '.bubble'], ['.prompt', '.mic-row'], ['.bubble', '.mic-row'], ['.bubble', '.hints'], ['.mic-row', '.hints'], ['.prompt', '.hud .hud-btn'], ['.prompt', '.hud-back'], ['.mic-status', '.hints'], ['.mic-status', '.mic-row']];
      const clash = pairs.filter(([x, y]) => boxesOverlap(b[x], b[y])).map((p) => p.join(' x '));
      check(`${name}: stop ${i + 1} controls do not overlap`, clash.length === 0, clash.join(', '));
      const faceHit = ['.prompt', '.bubble', '.mic-row', '.hints', '.mic-status'].filter((sel) => boxesOverlap(b[sel], face));
      check(`${name}: stop ${i + 1} nothing covers Ananya's face`, faceHit.length === 0, faceHit.join(', '));
      const inside = Object.entries(b).filter(([, r]) => !r || r.x < -1 || r.y < -1 || r.x + r.width > viewport.width + 1 || r.y + r.height > viewport.height + 1).map(([k]) => k);
      check(`${name}: stop ${i + 1} everything is on screen`, inside.length === 0, inside.join(', '));
      const small = await page.evaluate(() => [...document.querySelectorAll('.dock button:not([hidden]), .hud-btn')].filter((el) => el.offsetWidth < 44 || el.offsetHeight < 44).map((el) => el.dataset.act));
      check(`${name}: stop ${i + 1} touch targets are at least 44px`, small.length === 0, small.join(', '));
      await shot(page, `layout-${name}-stop${i + 1}`);
      await page.click('[data-act="done"]');
    }
    check(`${name}: no page overflow`, await fits());
    await context.close();
  }

  // ------------------------------------------------------------------ keyboard and reduced motion
  console.log('\nKeyboard and reduced motion');
  {
    const { context, page } = await open(browser, { query: 'speed=10&fakeMic=1' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    check('Start has keyboard focus on load', (await page.evaluate(() => document.activeElement?.dataset.act)) === 'start');
    await page.keyboard.press('Enter');
    for (let i = 0; i < 3; i++) {
      await waitPhase(page, 'GUIDED_STOP');
      await page.waitForFunction(() => document.querySelector('.mic')?.dataset.state === 'rec');
      if (i === 0) check('Done has keyboard focus at a stop', (await page.evaluate(() => document.activeElement?.dataset.act)) === 'done');
      await page.keyboard.press('Enter');
      await waitPhase(page, ['GUIDED_PLAY', 'GUIDED_END']);
    }
    await waitPhase(page, 'GUIDED_END');
    await page.keyboard.press('Enter');
    for (let i = 0; i < 4; i++) {
      await waitPhase(page, 'INDEPENDENT_STOP');
      await page.waitForFunction(() => document.querySelector('.mic')?.dataset.state === 'rec');
      await page.keyboard.press('Enter');
      await waitPhase(page, ['INDEPENDENT_PLAY', 'REVIEW']);
    }
    await waitPhase(page, 'REVIEW');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await waitPhase(page, 'CHECK_1');
    check('first answer choice has focus', (await page.evaluate(() => document.activeElement?.dataset.value)) === 'A');
    await page.keyboard.press('ArrowDown');
    check('arrow keys move between choices', (await page.evaluate(() => document.activeElement?.dataset.value)) === 'B');
    await page.keyboard.press('Enter');
    check('Continue takes focus after a correct answer', (await page.evaluate(() => document.activeElement?.dataset.act)) === 'continue');
    await page.keyboard.press('Enter');
    await waitPhase(page, 'CHECK_2');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await waitPhase(page, 'COMPLETE');
    check('whole stage can be finished with the keyboard, reduced motion on', true);
    await context.close();
  }
} finally {
  await browser.close();
}

console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  failures.forEach((f) => console.log(' - ' + f));
  process.exit(1);
}

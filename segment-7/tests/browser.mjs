// Browser test for Meet Meera (Stage 1) in the shared lesson layout. Needs the
// site served on localhost and playwright-core + Google Chrome:
//   python3 -m http.server 5177        (in segment-7)
//   node tests/browser.mjs
// or, serving the repository root instead:
//   BASE=http://localhost:5181/segment-7 node tests/browser.mjs
// Chrome's built-in fake microphone is used, so MediaRecorder really runs, but
// this does NOT prove anything about real microphone hardware.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright-core'));
} catch {
  ({ chromium } = require('../../segment-3/node_modules/playwright-core'));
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
const text = (page, sel) => page.evaluate((s) => document.querySelector(s)?.textContent ?? null, sel);
const bar = (page) => page.evaluate(() => ({ kind: document.querySelector('.lk-fb').dataset.kind || '', title: document.querySelector('.lk-fb__text b')?.textContent || '', text: document.querySelector('.lk-fb__text').textContent }));
const instruction = (page) => page.evaluate(() => (document.querySelector('.lk-instr').hidden ? null : document.querySelector('.lk-instr p').textContent));
const jump = (page, id) => page.evaluate((i) => window.meetMeera.jump(i), id);
const stopReady = (page, modes = ['rec', 'off', 'idle']) =>
  page.waitForFunction((m) => {
    const s = window.meetMeera.getState();
    return s.phase.endsWith('_STOP') && m.includes(document.querySelector('.mic')?.dataset.state);
  }, modes, { timeout: 30000 });

async function open(browser, { query = 'speed=8&read=1500', viewport = { width: 1280, height: 720 }, mic = true } = {}) {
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

/** Plays one round. Returns what was seen at each stop, every subtitle and what the instruction panel said while the story played. */
async function playRound(page, endPhase, { act = 'done', shots = '' } = {}) {
  const stops = [];
  for (;;) {
    await page.waitForFunction(
      (end) => {
        const s = window.meetMeera.getState();
        const sub = document.querySelector('.subs');
        if (sub && !sub.hidden) (window.__subs ||= new Set()).add(sub.textContent);
        if (s.phase.endsWith('_PLAY')) (window.__instr ||= new Set()).add(document.querySelector('.lk-instr').hidden ? '' : document.querySelector('.lk-instr p').textContent);
        if (s.phase === 'GUIDED_END') {
          const sheet = document.querySelector('.sheet');
          window.__guidedEnd = { title: sheet.querySelector('.card__title')?.textContent, buttons: sheet.querySelectorAll('button').length };
        }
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
      prompt: document.querySelector('.lk-instr').hidden ? null : document.querySelector('.lk-instr p').textContent,
      oldPrompt: !!document.querySelector('.prompt'),
      hints: [...document.querySelectorAll('.hints p')].map((p) => p.textContent),
      mode: document.querySelector('.mic').dataset.state,
      status: document.querySelector('.mic-status').textContent,
      buttons: [...document.querySelectorAll('.dock button:not([hidden])')].map((b) => b.textContent.trim()).filter(Boolean),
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
  const seen = await page.evaluate(() => {
    const r = { subtitles: [...(window.__subs || [])], instr: [...(window.__instr || [])], guidedEnd: window.__guidedEnd || null };
    window.__subs = new Set();
    window.__instr = new Set();
    return r;
  });
  return { stops, ...seen };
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
    let s = await state(page);
    check('opens on the title screen', s.phase === 'INTRO');
    check('title card is shown', (await text(page, '.title')) === 'Meet Meera');
    check('header carries the stage title', (await text(page, '.lk-title')) === 'Meet Meera');
    check('header has one dot per part (5)', (await page.locator('.lk-dots li').count()) === 5);
    check('Back goes to the learning path', (await page.getAttribute('.lk-back', 'href')) === './path.html');
    check('no old top bar or status chips', (await page.locator('.topbar, .tb-status, .qhead, .timewarn, .hud').count()) === 0);
    check('local-only recording is explained before Start', /this device only/.test(await text(page, '.card')));
    check('timer shows 10:30 (1.5 x 7 minutes) and waits on the title screen', s.timeLeftS === 630 && !s.timerRunning, JSON.stringify(s));
    check('nothing to listen to on the title screen', !s.listen);
    await page.click('[data-act="start"]');
    await waitPhase(page, 'GUIDED_PLAY');
    s = await state(page);
    check('permission granted', s.permission === 'granted');
    check('timer starts with the story', s.timerRunning);
    check('first dot is current', await page.evaluate(() => document.querySelectorAll('.lk-dots li')[0].classList.contains('is-current')));

    const guided = await playRound(page, 'GUIDED_END', { shots: '02-guided' });
    check('guided round pauses exactly three times', guided.stops.length === 3, guided.stops.map((x) => x.stop).join());
    check('guided stops are S03, S06, S09', guided.stops.map((x) => x.sceneId).join() === 'S03,S06,S09');
    check('guided prompts are in the instruction panel, exact', guided.stops.map((x) => x.prompt).join('|') === 'Ask her the way.|Too fast! Ask her.|Say it back.', guided.stops.map((x) => x.prompt).join('|'));
    check('no prompt pill over the scene', guided.stops.every((x) => !x.oldPrompt));
    check('instruction panel is empty while the story plays', guided.instr.every((t) => t === ''), guided.instr.join('|'));
    check('each guided stop shows two hints', guided.stops.every((x) => x.hints.length === 2));
    check('scene is frozen at every stop', guided.stops.every((x) => x.frozen));
    check('subtitles are hidden while recording', guided.stops.every((x) => x.subsHidden));
    check('empty speech bubble is shown', guided.stops.every((x) => x.bubble));
    check('recording starts by itself once allowed', guided.stops.every((x) => x.mode === 'rec'));
    check('a stop offers Skip and Done, never Continue', guided.stops.every((x) => x.buttons.join() === 'Skip,Done'), guided.stops.map((x) => x.buttons.join()).join(' / '));
    check('microphone is released after each stop', guided.stops.every((x) => !x.micLeftOpen));
    for (const line of ['Excuse me, how do I get to Room 12?', 'Sorry, could you speak slowly, please?', 'Just past Reception, next to Accounts. Thank you!', "I'm Ananya. This is my first day too!"]) {
      check(`guided plays Ananya's line: ${line}`, guided.subtitles.some((t) => t.includes(line)));
    }
    check("Meera's fast line is subtitled", guided.subtitles.some((t) => t.includes("Room twelve's just past Reception")));
    check("Meera's name is not shown before she says it", !guided.subtitles.some((t) => t.startsWith('Meera') && !t.includes("let's go together")));
    await shot(page, '03-guided-end');
    const ge = guided.guidedEnd || (await page.evaluate(() => ({ title: document.querySelector('.sheet .card__title')?.textContent, buttons: document.querySelectorAll('.sheet button').length })));
    check('"Now you are Ananya" is shown', ge.title === 'Now you are Ananya', JSON.stringify(ge));
    check('"Now you are Ananya" has no button', ge.buttons === 0);
    await waitPhase(page, ['INDEPENDENT_PLAY', 'INDEPENDENT_STOP'], 10000);
    check('the second round starts by itself', true);
    check('second dot is current', await page.evaluate(() => document.querySelectorAll('.lk-dots li')[1].classList.contains('is-current') && document.querySelectorAll('.lk-dots li')[0].classList.contains('is-done')));

    const indep = await playRound(page, 'REVIEW', { shots: '04-independent' });
    check('independent round pauses exactly four times', indep.stops.length === 4, indep.stops.map((x) => x.stop).join());
    check('fourth stop is in S12', indep.stops[3]?.sceneId === 'S12');
    check('independent prompts are exact', indep.stops.map((x) => x.prompt).join('|') === 'Ask the way.|Ask her to slow down.|Say it back.|Tell her your name.');
    check('independent round shows no hints', indep.stops.every((x) => x.hints.length === 0));
    check('independent round shows no Ananya subtitle', !indep.subtitles.some((t) => t.startsWith('Ananya')), indep.subtitles.join(' / '));
    check("Meera's four lines still play", ["Room twelve's", 'Room 12 is just past', "That's right", "let's go together"].every((p) => indep.subtitles.some((t) => t.includes(p))));
    check('microphone is released after each independent stop', indep.stops.every((x) => !x.micLeftOpen));

    s = await state(page);
    check('four independent clips are kept on the device', (await page.locator('.marker:not(.is-empty)').count()) === 4, `clips=${s.clips}`);
    await shot(page, '05-review');
    check('"Listen to your run" has no buttons', (await page.locator('.sheet button').count()) === 0);
    await page.waitForSelector('.marker.is-on', { timeout: 5000 });
    check('review plays by itself and marks which clip', true);
    await waitPhase(page, 'CHECK_1', 30000);
    check('the questions come by themselves when the playback ends', true);

    // check 1: wrong, hint, wrong, answer shown
    await shot(page, '06-check1');
    check('question 1 is in the instruction panel, exact', (await instruction(page)) === 'What did Ananya do when Meera spoke too fast?');
    check('picture card on the left, answers card on the right', await page.evaluate(() => {
      const [a, b] = [...document.querySelectorAll('.s1-check > .lk-card')].map((el) => el.getBoundingClientRect());
      return !!(a && b && a.right <= b.left && document.querySelector('.s1-visual .s1-pic__img') && document.querySelectorAll('.s1-pick .opt').length === 3);
    }));
    check('the scene frame is put away for the questions', await page.locator('.lk-body > .frame').isHidden());
    check('no answer is highlighted at first', (await page.locator('.opt.is-right, .opt.is-answer, .opt.is-wrong').count()) === 0);
    check('no Continue or Next button anywhere', (await page.locator('[data-act="continue"], [data-act="review-play"]').count()) === 0);
    check('feedback bar is empty before answering', (await bar(page)).kind === '');
    check('no Hint before a wrong answer', !(await state(page)).hintShown);
    check('nothing to listen to (no recording of the question)', !(await state(page)).listen);
    await page.click('.opt[data-value="A"]');
    let fb = await bar(page);
    check('first wrong answer: "Not quite" in the bar with the targeted hint', fb.kind === 'fix' && fb.title === 'Not quite' && fb.text.includes("Ananya didn't guess. Listen to what she said after Meera spoke fast."), JSON.stringify(fb));
    check('no feedback inside the card', (await page.locator('.s1-check .feedback, .feedback-slot').count()) === 0);
    check('the wrong answer is marked "Not quite"', (await text(page, '.opt.is-wrong .opt__tag'))?.includes('Not quite'));
    check('Hint appears after a first wrong answer', (await state(page)).hintShown);
    await page.waitForTimeout(1900);
    check('a first wrong answer does not move on', (await state(page)).phase === 'CHECK_1');
    await page.click('.lk-hint');
    fb = await bar(page);
    check('Hint puts the hint in the bar', fb.kind === 'fix' && fb.title === 'Hint' && fb.text.includes('This is what Ananya said after Meera spoke fast.'), JSON.stringify(fb));
    check('Hint points at the key line: her words, "speak slowly" marked', (await text(page, '.s1-caption'))?.includes('Sorry, could you speak slowly, please?') && (await text(page, '.s1-caption mark')) === 'speak slowly');
    check('Hint shows the picture of that moment', (await page.getAttribute('.s1-pic__img', 'src'))?.includes('waves'));
    await shot(page, '06b-check1-hint');
    await page.click('.opt[data-value="C"]');
    fb = await bar(page);
    check('second wrong answer: "Here it is" with the answer and reason', fb.kind === 'fix' && fb.title === 'Here it is' && fb.text.includes('She asked her to speak slowly.') && fb.text.includes('instead of guessing'), JSON.stringify(fb));
    check('the answer shown is marked with a label, not colour alone', (await text(page, '.opt.is-answer .opt__tag'))?.includes('Answer'));
    check('the answer shown has a dashed green edge', await page.evaluate(() => getComputedStyle(document.querySelector('.opt.is-answer')).borderStyle === 'dashed'));
    check('Hint goes once the answer is shown', !(await state(page)).hintShown);
    await shot(page, '07-check1-shown');
    await waitPhase(page, 'CHECK_2', 10000);
    check('question 2 comes by itself', true);

    check('question 2 is exact', (await instruction(page)) === 'Why is Meera going to Room 12?');
    check('the bar is cleared for the new question', (await bar(page)).kind === '');
    await page.click('.opt[data-value="C"]');
    check('check 2 wrong C hint', (await bar(page)).text.includes("Meera knows the way. Listen for 'because'."));
    await page.evaluate(() => {
      window.__completes = 0;
      window.addEventListener('activityComplete', (e) => {
        window.__completes++;
        window.__detail = e.detail;
      });
      const b = document.querySelector('.opt[data-value="B"]');
      b.click();
      b.click(); // a double tap does nothing more
    });
    fb = await bar(page);
    check('right answer: "That\'s it!" without a leading "Yes."', fb.kind === 'good' && fb.title === 'That’s it!' && fb.text.endsWith('Meera is new too. Ananya has a friend now.') && !/Yes\./.test(fb.text), JSON.stringify(fb));
    check('the right answer is marked "Correct"', (await text(page, '.opt.is-right .opt__tag'))?.includes('Correct'));
    await shot(page, '08-check2-correct');
    await waitPhase(page, 'COMPLETE', 10000);
    await shot(page, '09-complete');
    const done = await page.evaluate(() => ({ n: window.__completes, d: window.__detail }));
    check('completion is reported once', done.n === 1);
    check('completion carries no audio', JSON.stringify(Object.keys(done.d)) === '["activity","attempts"]');
    s = await state(page);
    check('microphone is off at the end', !s.micActive);
    check('timer stops at the end card', !s.timerRunning);
    check('all five dots are done', (await page.locator('.lk-dots li.is-done').count()) === 5);
    check('end card keeps its ways out: Replay and Continue', (await page.locator('.sheet [data-act="replay"], .sheet [data-act="next"]').count()) === 2);

    await page.click('[data-act="replay"]');
    s = await state(page);
    check('replay returns to the title screen', s.phase === 'INTRO' && s.sceneId === 'S00');
    check('replay clears recordings and attempts', s.clips === 0 && s.attempts.check1 === 0 && s.visitedStops.length === 0);
    check('replay resets the timer', s.timeLeftS === 630 && !s.timerRunning);

    const foreign = log.requests.filter((r) => !r.url.startsWith(new URL(BASE).origin) && !r.url.startsWith('blob:') && !r.url.startsWith('data:'));
    check('no request leaves localhost', foreign.length === 0, foreign.map((r) => r.url).join());
    check('nothing is uploaded (GET only)', log.requests.every((r) => r.method === 'GET'));
    check('no console errors or broken requests', log.errors.length === 0, log.errors.join(' | '));
    await context.close();
  }

  // ------------------------------------------------------------------ five-second ring, eight-second cap, pause
  console.log('\nRecording ring, eight-second cap, Pause');
  {
    const { context, page } = await open(browser, { query: 'speed=12' });
    await page.click('[data-act="start"]');
    await stopReady(page, ['rec']);
    const t0 = Date.now();
    await page.waitForTimeout(2500);
    const early = await text(page, '.mic-status');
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
    let s = await state(page);
    check('the clip is kept and the microphone released', s.clips === 1 && !s.micActive);

    // page hidden: the lesson pauses, the recording in progress is thrown away
    await stopReady(page, ['rec']);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForFunction(() => window.meetMeera.getState().paused && !window.meetMeera.getState().micActive, null, { timeout: 5000 });
    s = await state(page);
    check('hiding the page pauses: the Pause pop-up', (await text(page, '.lk-modal__title')) === 'Paused');
    check('pausing throws the recording away and closes the microphone', s.clips === 1 && !s.micActive && s.stopMode === 'idle', JSON.stringify(s));
    await page.evaluate(() => Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }));
    const before = await state(page);
    await page.waitForTimeout(1200);
    const later = await state(page);
    check('nothing moves while paused, the timer included', later.sceneId === before.sceneId && later.phase === before.phase && later.timeLeftS === before.timeLeftS, `${before.timeLeftS} -> ${later.timeLeftS}`);
    await page.click('.lk-modal .lk-btn'); // Resume
    s = await state(page);
    check('Resume carries on', !s.paused && s.timerRunning);
    await page.waitForFunction(() => window.meetMeera.getState().stopMode === 'rec', null, { timeout: 5000 });
    check('after Resume the recording starts again by itself', true);

    // the Pause button during the story
    await page.click('[data-act="done"]');
    await waitPhase(page, 'GUIDED_PLAY');
    await page.click('.lk-pause');
    const p0 = await state(page);
    await page.waitForTimeout(800);
    const p1 = await state(page);
    check('Pause holds the story', p0.paused && p1.sceneId === p0.sceneId && p1.phase === p0.phase);
    await page.keyboard.press('Escape');
    check('Escape resumes', !(await state(page)).paused);
    await page.click('.lk-pause');
    await page.click('.lk-modal button:has-text("Start again")');
    s = await state(page);
    check('"Start again" in the pop-up restarts the stage', s.phase === 'INTRO' && s.clips === 0 && !s.paused && !s.timerRunning && s.timeLeftS === 630, JSON.stringify(s));
    await context.close();
  }

  // ------------------------------------------------------------------ Listen
  console.log('\nListen');
  {
    const { context, page, log } = await open(browser, { query: 'speed=8&fakeMic=1' });
    await page.click('[data-act="start"]');
    await stopReady(page, ['rec']);
    check('at stop 1 nothing has been said yet: Listen is off', !(await state(page)).listen);
    await jump(page, 'g-stop2');
    await stopReady(page, ['rec']);
    check("at stop 2 Listen can play Meera's fast line again", (await state(page)).listen);
    await page.click('.lk-listen');
    let s = await state(page);
    check('Listen drops the recording and shows the line again', s.replaying && !s.micActive && s.stopMode === 'idle' && (await text(page, '.subs'))?.includes("Room twelve's just past Reception"), JSON.stringify(s));
    check('Listen is lit while it plays', await page.evaluate(() => document.querySelector('.lk-listen').classList.contains('is-on')));
    await page.waitForFunction(() => !window.meetMeera.getState().replaying, null, { timeout: 8000 });
    await page.waitForFunction(() => window.meetMeera.getState().stopMode === 'rec', null, { timeout: 5000 });
    check('when the line is over, recording starts again by itself', (await page.evaluate(() => document.querySelector('.subs').hidden)));
    await page.click('[data-act="done"]');
    await waitPhase(page, 'GUIDED_PLAY');
    await page.waitForFunction(() => window.meetMeera.getState().listen);
    await page.click('.lk-listen');
    s = await state(page);
    check('Listen during the story holds the scene', s.replaying && (await page.evaluate(() => document.querySelector('.world').classList.contains('is-frozen'))));
    await page.click('.lk-listen');
    check('a second tap stops it and the story carries on', !(await state(page)).replaying && !(await page.evaluate(() => document.querySelector('.world').classList.contains('is-frozen'))));
    check('no console errors', log.errors.length === 0, log.errors.join(' | '));
    await context.close();
  }

  // ------------------------------------------------------------------ permission denied
  console.log('\nMicrophone refused');
  {
    const plain = await chromium.launch({ channel: 'chrome' }); // no fake device: getUserMedia is refused
    const { context, page, log } = await open(plain, { mic: false, query: 'speed=8&read=600' });
    await page.click('[data-act="start"]');
    await waitPhase(page, ['GUIDED_PLAY', 'GUIDED_STOP']);
    const guided = await playRound(page, 'GUIDED_END', { shots: '11-denied' });
    check('refused microphone: still three guided stops', guided.stops.length === 3);
    check('refused microphone: "You can still say it aloud"', guided.stops.every((x) => x.status.includes('You can still say it aloud')), guided.stops[0]?.status);
    check('refused microphone: Done ends the stop (no Continue)', guided.stops.every((x) => x.buttons.join() === 'Done'), guided.stops.map((x) => x.buttons.join()).join(' / '));
    await waitPhase(page, ['INDEPENDENT_PLAY', 'INDEPENDENT_STOP']);
    const indep = await playRound(page, 'REVIEW');
    check('refused microphone: four independent stops', indep.stops.length === 4);
    check('refused microphone: review shows no clips', (await page.locator('.marker.is-empty').count()) === 4);
    await waitPhase(page, 'CHECK_1', 30000);
    check("refused microphone: the review plays Meera's lines and moves on", true);
    await page.click('.opt[data-value="B"]');
    const fb = await bar(page);
    check('check 1 correct feedback', fb.kind === 'good' && fb.text.endsWith("She didn't guess. She asked."), JSON.stringify(fb));
    await waitPhase(page, 'CHECK_2', 10000);
    await page.click('.opt[data-value="A"]');
    check('check 2 wrong A hint', (await bar(page)).text.includes("Listen to Meera's last line again: 'because I'm new'."));
    await page.click('.lk-hint');
    check("check 2 Hint marks Meera's \"because I'm new\"", (await text(page, '.s1-caption mark')) === "because I'm new");
    await page.click('.opt[data-value="B"]');
    await waitPhase(page, 'COMPLETE', 10000);
    check('refused microphone: the stage can be completed', true);
    check('refused microphone: no console errors', log.errors.length === 0, log.errors.join(' | '));
    await context.close();
    await plain.close();
  }

  // ------------------------------------------------------------------ start without microphone, skip, moving on without a recording
  console.log('\nStart without microphone / skip');
  {
    const { context, page } = await open(browser);
    await page.click('[data-act="start-nomic"]');
    await stopReady(page, ['idle']);
    check('without opting in, a microphone button is offered', !(await page.isDisabled('[data-act="mic"]')));
    check('microphone stays closed until asked', !(await state(page)).micActive);
    const t0 = Date.now();
    await waitPhase(page, 'GUIDED_PLAY', 12000);
    const waited = Date.now() - t0;
    check('a stop with no recording moves on by itself after eight seconds', waited > 7000 && waited < 10000, `${waited} ms`);
    await stopReady(page, ['idle']);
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
    const { context, page } = await open(browser, { query: 'speed=2&limit=5' });
    let s = await state(page);
    check('?limit sets the timer (seconds)', s.timeLeftS === 5);
    await page.waitForTimeout(1500);
    check('the timer does not run on the title screen', (await state(page)).timeLeftS === 5);
    await page.click('[data-act="start"]');
    await page.waitForFunction(() => document.querySelector('.lk-modal__title')?.textContent === 'Time is up', null, { timeout: 15000 });
    await shot(page, '12-timeout');
    s = await state(page);
    check('time limit shows "Time is up"', true);
    check('time limit closes the microphone', !s.micActive);
    check('the stage holds still behind the pop-up', await page.evaluate(() => new Promise((r) => { const a = window.meetMeera.getState(); setTimeout(() => { const b = window.meetMeera.getState(); r(a.sceneId === b.sceneId && a.phase === b.phase); }, 800); })));
    await page.click('.lk-modal .lk-btn');
    s = await state(page);
    check('"Start again" goes back to the beginning and clears clips', s.phase === 'INTRO' && s.clips === 0 && s.timeLeftS === 5 && !s.timerRunning, JSON.stringify(s));
    check('the title screen is shown again', (await text(page, '.title')) === 'Meet Meera');
    await context.close();
  }

  // ------------------------------------------------------------------ layout at several sizes
  console.log('\nLayout');
  for (const [name, viewport] of [
    ['1440x900', { width: 1440, height: 900 }],
    ['1280x720', { width: 1280, height: 720 }],
    ['1920x1080', { width: 1920, height: 1080 }],
    ['phone-landscape-844x390', { width: 844, height: 390 }],
    ['phone-landscape-667x375', { width: 667, height: 375 }],
    ['phone-portrait-390x844', { width: 390, height: 844 }],
  ]) {
    const { context, page } = await open(browser, { viewport, query: 'speed=10&read=60000' });
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth && document.documentElement.scrollHeight <= window.innerHeight);
    const onScreen = (r) => r && r.x >= -1 && r.y >= -1 && r.x + r.width <= viewport.width + 1 && r.y + r.height <= viewport.height + 1;
    check(`${name}: title screen fits`, await fits());
    check(`${name}: Start is on screen`, onScreen(await page.locator('[data-act="start"]').boundingBox()));
    await page.click('[data-act="start"]');
    await waitPhase(page, 'GUIDED_PLAY');
    const storyStage = await page.locator('.stage').boundingBox();
    for (let i = 0; i < 2; i++) {
      await stopReady(page, ['rec']);
      await page.waitForTimeout(300);
      const b = {};
      for (const sel of ['.lk-instr', '.bubble', '.mic-row', '.hints', '.mic-status']) b[sel] = await page.locator(sel).boundingBox();
      const stage = await page.locator('.stage').boundingBox();
      const head = (await state(page)).head;
      // her face: a box around the head point, a little more than a head wide
      const face = { x: stage.x + (head.x - 0.035 * head.zoom) * stage.width, y: stage.y + (head.y - 0.08 * head.zoom) * stage.height, width: 0.07 * head.zoom * stage.width, height: 0.16 * head.zoom * stage.height };
      const pairs = [['.bubble', '.mic-row'], ['.bubble', '.hints'], ['.mic-row', '.hints'], ['.mic-status', '.hints'], ['.mic-status', '.mic-row'], ['.lk-instr', '.mic-row'], ['.lk-instr', '.bubble']];
      const clash = pairs.filter(([x, y]) => boxesOverlap(b[x], b[y])).map((p) => p.join(' x '));
      check(`${name}: stop ${i + 1} controls do not overlap`, clash.length === 0, clash.join(', '));
      const faceHit = ['.bubble', '.mic-row', '.hints', '.mic-status'].filter((sel) => boxesOverlap(b[sel], face));
      check(`${name}: stop ${i + 1} nothing covers Ananya's face`, faceHit.length === 0, faceHit.join(', '));
      const off = Object.entries(b).filter(([, r]) => !onScreen(r)).map(([k]) => k);
      check(`${name}: stop ${i + 1} everything is on screen`, off.length === 0, off.join(', '));
      check(`${name}: stop ${i + 1} the picture keeps its size from the story`, Math.abs(stage.width - storyStage.width) < 1 && Math.abs(stage.height - storyStage.height) < 1, `${storyStage.width}x${storyStage.height} -> ${stage.width}x${stage.height}`);
      const small = await page.evaluate(() => [...document.querySelectorAll('.dock button:not([hidden])')].filter((el) => el.offsetWidth < 44 || el.offsetHeight < 44).map((el) => el.dataset.act));
      check(`${name}: stop ${i + 1} touch targets in the dock are at least 44px`, small.length === 0, small.join(', '));
      // the header is the lesson kit's: 44px, 40px on small screens
      const smallHead = await page.evaluate(() => [...document.querySelectorAll('.lk-bar button:not([hidden]), .lk-back')].filter((el) => el.offsetWidth < 40 || el.offsetHeight < 40).map((el) => el.className));
      check(`${name}: stop ${i + 1} header buttons are at least 40px`, smallHead.length === 0, smallHead.join(', '));
      await shot(page, `layout-${name}-stop${i + 1}`);
      await page.click('[data-act="done"]');
    }
    check(`${name}: no page overflow during the story`, await fits());
    await jump(page, 'check1');
    await page.waitForTimeout(200);
    const opts = await page.locator('.s1-check .opt').evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map((r) => ({ x: r.x, y: r.y, width: r.width, height: r.height })));
    check(`${name}: question: three answers on screen, each at least 44px high`, opts.length === 3 && opts.every((r) => onScreen(r) && r.height >= 44), JSON.stringify(opts.map((r) => [Math.round(r.y), Math.round(r.height)])));
    const pic = await page.locator('.s1-pic').boundingBox();
    check(`${name}: question: the picture is on screen`, onScreen(pic) && pic.height > 80, JSON.stringify(pic));
    check(`${name}: question: no page overflow`, await fits());
    await page.click('.opt[data-value="A"]');
    const fbBox = await page.locator('.lk-fb').boundingBox();
    check(`${name}: question: the feedback bar is on screen`, onScreen(fbBox));
    await shot(page, `layout-${name}-check1`);
    await context.close();
  }

  // ------------------------------------------------------------------ keyboard and reduced motion
  console.log('\nKeyboard and reduced motion');
  {
    const { context, page } = await open(browser, { query: 'speed=10&fakeMic=1&read=800' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    check('Start has keyboard focus on load', (await page.evaluate(() => document.activeElement?.dataset.act)) === 'start');
    await page.keyboard.press('Enter');
    for (let i = 0; i < 3; i++) {
      await stopReady(page, ['rec']);
      if (i === 0) check('Done has keyboard focus at a stop', (await page.evaluate(() => document.activeElement?.dataset.act)) === 'done');
      await page.keyboard.press('Enter');
      await waitPhase(page, ['GUIDED_PLAY', 'GUIDED_END']);
    }
    for (let i = 0; i < 4; i++) {
      await stopReady(page, ['rec']);
      await page.keyboard.press('Enter');
      await waitPhase(page, ['INDEPENDENT_PLAY', 'REVIEW']);
    }
    await waitPhase(page, 'CHECK_1', 30000);
    check('first answer choice has focus', (await page.evaluate(() => document.activeElement?.dataset.value)) === 'A');
    await page.keyboard.press('ArrowDown');
    check('arrow keys move between choices', (await page.evaluate(() => document.activeElement?.dataset.value)) === 'B');
    await page.keyboard.press('Enter');
    check('focus stays on the chosen answer', (await page.evaluate(() => document.activeElement?.dataset.value)) === 'B');
    await waitPhase(page, 'CHECK_2', 10000);
    check('the next question takes focus by itself', (await page.evaluate(() => document.activeElement?.dataset.value)) === 'A');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await waitPhase(page, 'COMPLETE', 10000);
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

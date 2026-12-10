// Browser acceptance test for Stage 3. Serve the repository root, then:
//   node segment-7/stage-3/tests/browser.mjs
//   BASE=http://localhost:5183/segment-7/stage-3 node segment-7/stage-3/tests/browser.mjs   (another port)
// Needs Google Chrome and playwright-core. Chrome's fake microphone is used,
// so MediaRecorder really runs, but this proves nothing about real hardware.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright-core'));
} catch {
  ({ chromium } = require('../../../segment-3/node_modules/playwright-core'));
}
const BASE = process.env.BASE || 'http://localhost:5173/segment-7/stage-3';
const ORIGIN = new URL(BASE).origin;
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

let passed = 0;
const failures = [];
function check(name, ok, detail = '') {
  if (ok) passed++;
  else failures.push(`${name}${detail ? ` (${detail})` : ''}`);
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${name}${ok || !detail ? '' : ` -> ${detail}`}`);
}
const FAKE = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'];
const st = (p) => p.evaluate(() => window.stage3.getState());
const phase = (p, v, timeout = 40000) => p.waitForFunction((x) => [].concat(x).includes(window.stage3.getState().phase), v, { timeout });
const live = (p, timeout = 15000) => p.waitForFunction(() => window.stage3.getState().gapStage === 'live', null, { timeout });
const shot = (p, n) => (SHOTS ? p.screenshot({ path: `${SHOTS}/${n}.png` }) : null);
const text = (p, sel) => p.textContent(sel);
const twice = (p, sel) => p.evaluate((s) => { const el = document.querySelector(s); el.click(); el.click(); }, sel);
const started = (p) => p.evaluate(() => window.__audio.started.slice());
const hide = (p, on) => p.evaluate((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, on);
// the lesson kit's parts: instruction panel, feedback bar, progress dots, pop-up
const instr = (p) => p.evaluate(() => { const el = document.querySelector('.lk-instr'); return el.hidden ? null : el.querySelector('p').textContent; });
const fb = (p) => p.evaluate(() => { const bar = document.querySelector('.lk-fb'); const t = bar.querySelector('.lk-fb__text'); const b = t.querySelector('b'); return { kind: bar.dataset.kind || '', title: b ? b.textContent : '', text: b ? t.textContent.slice(b.textContent.length) : t.textContent }; });
const dots = (p) => p.evaluate(() => [...document.querySelectorAll('.lk-dots li')].map((li) => li.className).join(','));
const modalTitle = (p) => p.evaluate(() => { const m = document.querySelector('.lk-modal'); return m.hidden ? null : m.querySelector('.lk-modal__title')?.textContent; });
const answer = (p, i, yes) => p.click(`[data-act="answer"][data-value="${i}:${yes ? 'yes' : 'no'}"]`);
const answerAll = async (p, vals = [true, true, true]) => { for (const [i, v] of vals.entries()) await answer(p, i, v); };
const stageButtons = (p) => p.evaluate(() => [...document.querySelectorAll('.lk-body button')].filter((b) => b.offsetParent).map((b) => b.textContent.trim()));
const NEXTISH = /^(Next|Continue|Finish|Start call|Try again)$/;

async function open(browser, { query = 'silent=1&speed=8&fakeMic=1&read=300', viewport = { width: 1280, height: 800 }, mic = true, init = null } = {}) {
  const context = await browser.newContext({ viewport, permissions: mic ? ['microphone'] : [] });
  // count how many sounds play at once, and in what order
  await context.addInitScript(() => {
    window.__audio = { now: 0, max: 0, started: [] };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!this.__seen) {
        this.__seen = true;
        this.addEventListener('playing', () => {
          window.__audio.now++;
          window.__audio.max = Math.max(window.__audio.max, window.__audio.now);
          window.__audio.started.push(this.src.startsWith('blob:') ? 'mine' : this.src.split('/assets/audio/')[1]);
        });
        const off = () => { if (window.__audio.now > 0) window.__audio.now--; };
        this.addEventListener('pause', off);
        this.addEventListener('ended', off);
      }
      return play.call(this);
    };
    window.__done = 0;
    window.addEventListener('activityComplete', () => window.__done++);
  });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const log = { errors: [], console: [], requests: [] };
  page.on('console', (m) => { log.console.push(m.text()); if (m.type() === 'error') log.errors.push(m.text()); });
  page.on('pageerror', (e) => log.errors.push(String(e)));
  page.on('response', (r) => r.status() >= 400 && log.errors.push(`${r.status()} ${r.url()}`));
  page.on('request', (r) => log.requests.push({ url: r.url(), method: r.method() }));
  await page.goto(`${BASE}/index.html?${query}`);
  await page.waitForFunction(() => window.stage3);
  return { context, page, log };
}
/** Start, then the narration and the teaching card pass by themselves. */
async function toFirstCall(page) {
  await page.click('[data-act="start"]');
  await phase(page, 'SETUP', 60000);
}

const CALLS = [
  { id: 'clinic', key: 'A', title: 'City Clinic', role: 'Receptionist', prompts: ['Ask for the time again.', 'Say it back.'], open: 'Hello, this is City Clinic. Your appointment is on Thursday at ten-thirty with Doctor Rao, room fourteen.', models: ['Sorry, what time, please?', 'Thursday at ten-thirty, room fourteen. Thank you.'] },
  { id: 'shop', key: 'B', title: 'The shop', role: 'Supervisor', prompts: ['Ask them to speak slowly.', 'Say it back.'], open: 'Put the boxes behind the counter and the bags in front of the door.', models: ['Could you speak slowly, please?', 'The boxes behind the counter, the bags in front of the door.'] },
  { id: 'neighbour', key: 'C', title: 'Your neighbour', role: 'Neighbour', prompts: ['Ask for the place you missed.', 'Say it back.'], open: 'The medical shop is just past the temple, across from the bank.', models: ['Sorry, past the what?', 'Just past the temple, across from the bank. Thank you.'] },
];
const CHECKS = "I said 'Sorry' or 'please'.|I asked for what I missed.|I said it back to check.";
const ASK_CHECK = 'What did you do in this call? Nothing is scored.';

const browser = await chromium.launch({ channel: 'chrome', args: FAKE });
try {
  // ---------------------------------------------------------------- normal path with real sound, all three calls
  console.log('\nNormal path: real sound files, Chrome’s fake microphone');
  {
    const { context, page, log } = await open(browser, { query: 'read=2500' });
    check('opens on the title card, with the stage title in the header', (await text(page, '.title')) === 'Speak in the Gap' && (await text(page, '.lk-title')) === 'Speak in the Gap');
    check('the first screen has one Start button and no instruction panel', (await stageButtons(page)).join('|') === 'Start' && (await instr(page)) === null, (await stageButtons(page)).join('|'));
    let s = await st(page);
    check('three dots, none current yet; the timer is not running', (await dots(page)) === ',,' && !s.timerRunning && s.timeLeftS === 900, `${await dots(page)} ${s.timeLeftS}`);
    check('Listen is greyed out before anything has played; no Hint', (await page.isDisabled('.lk-listen')) && !s.hintShown);
    await shot(page, 's3-01-intro');
    await page.click('[data-act="start"]');
    await page.waitForFunction(() => window.__audio.started.includes('intro.mp3'), null, { timeout: 8000 });
    check('Start plays the narration; Listen is offered while it plays', (await st(page)).intro === 'playing' && (await page.isEnabled('.lk-listen')));
    await phase(page, 'TEACH', 40000);
    check('the teaching card comes by itself when the narration ends', true);
    check('teaching card: Ask again, Listen, Say it back', (await page.locator('.s3-teach .s3-steps b').allTextContents()).join('|') === 'Ask again|Listen|Say it back');
    check('teaching card: the four place words', (await page.locator('.s3-words b').allTextContents()).join('|') === 'just past|behind|in front of|across from');
    check('teaching card: the four pictures loaded', await page.evaluate(async () => { const imgs = [...document.querySelectorAll('.s3-words img')]; await Promise.all(imgs.map((i) => i.decode().catch(() => {}))); return imgs.length === 4 && imgs.every((i) => i.naturalWidth > 0); }));
    check('teaching card: no Continue button, and the timer still waits', (await stageButtons(page)).length === 0 && !(await st(page)).timerRunning, (await stageButtons(page)).join('|'));
    await shot(page, 's3-02-teach');

    let recordedGaps = 0;
    for (const [n, c] of CALLS.entries()) {
      await phase(page, 'SETUP', 30000);
      await page.waitForTimeout(300);
      s = await st(page);
      check(`${c.id}: setup shows the portrait and "${c.title}" on the left card`, s.call === c.id && (await text(page, '.s3-visual .s3-name')) === c.title && (await page.evaluate(() => document.querySelector('.s3-portrait img').naturalWidth > 0)));
      check(`${c.id}: dots show ${n} done and this call current`, (await dots(page)) === CALLS.map((_, i) => (i < n ? 'is-done' : i === n ? 'is-current' : '')).join(','), await dots(page));
      check(`${c.id}: the stage timer is running`, s.timerRunning && s.timeLeftS <= 900);
      check(`${c.id}: no Start call button: the call starts by itself`, !(await stageButtons(page)).some((t) => NEXTISH.test(t)), (await stageButtons(page)).join('|'));
      if (n === 0) check('the recording is explained before the microphone is asked for', (await text(page, '.s3-note')).includes('recorded on this device only'));
      await shot(page, `s3-${c.id}-1-setup`);
      const before = (await started(page)).length;
      await phase(page, 'OPENING', 15000);
      await page.waitForTimeout(700);
      s = await st(page);
      check(`${c.id}: the opening plays with a waveform, the microphone closed, and no instruction while the call plays`, s.audioPlaying && !s.micActive && (await page.locator('.s3-wave').isVisible()) && (await instr(page)) === null);
      check(`${c.id}: the speaker's words are not shown unless captions are on`, await page.locator('.s3-caption').isHidden());
      check(`${c.id}: the waveform moves with the sound`, await page.evaluate(async () => { const seen = new Set(); for (let i = 0; i < 12; i++) { seen.add(document.querySelector('.s3-wave i:nth-child(15)').style.transform); await new Promise((r) => setTimeout(r, 90)); } return seen.size > 3; }));
      if (n === 0) {
        check('Listen is offered while the other person speaks', await page.isEnabled('.lk-listen'));
        await shot(page, 's3-clinic-2-opening');
      }

      // gap 1
      await phase(page, 'GAP_1', 30000);
      check(`${c.id}: gap 1: the instruction panel holds the prompt`, (await instr(page)) === c.prompts[0], await instr(page));
      check(`${c.id}: no model answer and no Hint in a first try`, !(await page.evaluate((m) => m.some((x) => document.body.innerText.includes(x)), c.models)) && !(await st(page)).hintShown);
      check(`${c.id}: Listen is greyed out in your turn (nothing plays over the microphone)`, await page.isDisabled('.lk-listen'));
      await live(page);
      const t0 = Date.now();
      s = await st(page);
      check(`${c.id}: gap 1 records by itself, with no sound playing`, s.gapRecording && s.micActive && !s.audioPlaying);
      if (n === 0) {
        // this one gap is left to run its whole time
        await page.waitForTimeout(1500);
        check('ring: "Recording" with the seconds left', /^Recording · [1-5]$/.test(await text(page, '.s3-micline span')), await text(page, '.s3-micline span'));
        await shot(page, 's3-clinic-3-gap');
        await page.waitForFunction(() => /A little more time/.test(document.querySelector('.s3-micline span')?.textContent || ''), null, { timeout: 8000 });
        const at = Date.now() - t0;
        check('grace: starts after about 5 seconds', at > 4300 && at < 6200, `${at} ms`);
        check('grace: the second ring is drawing', await page.evaluate(() => document.querySelector('.s3-mic').classList.contains('is-grace')));
        await shot(page, 's3-clinic-3b-grace');
        await phase(page, 'REPLY', 8000);
        const total = Date.now() - t0;
        check('the gap ends by itself at about 8 seconds', total > 7400 && total < 9300, `${total} ms`);
      } else {
        await page.waitForTimeout(1600); // long enough to catch one of the fake microphone's beeps
        await page.click('[data-act="gap-done"]');
        await phase(page, 'REPLY');
      }
      s = await st(page);
      check(`${c.id}: the microphone is released when the reply plays`, !s.micActive && s.gaps[0] === 'recorded');

      // gap 2
      await phase(page, 'GAP_2', 30000);
      check(`${c.id}: gap 2: the instruction panel holds the prompt`, (await instr(page)) === c.prompts[1]);
      await live(page);
      await page.waitForTimeout(1600);
      await twice(page, '[data-act="gap-done"]'); // a double tap ends it once
      await phase(page, 'CONFIRMATION');
      await phase(page, 'REVIEW_OWN', 30000);
      s = await st(page);
      recordedGaps += s.gaps.filter((g) => g === 'recorded').length;
      check(`${c.id}: both gaps were recorded and kept in memory`, s.gaps.join() === 'recorded,recorded' && s.clips === 2 && !s.micActive);
      const during = (await started(page)).slice(before);
      check(`${c.id}: the call played open, reply, close, and no model line`, during.join() === [`${c.key}_open.mp3`, `${c.key}_reply.mp3`, `${c.key}_close.mp3`].join(), during.join());

      // review: it plays by itself and moves on when it ends
      const a = (await started(page)).length;
      check(`${c.id}: review: "${'Listen to your call.'}" in the instruction panel; the model waits`, (await instr(page)) === 'Listen to your call.' && (await page.isDisabled('[data-act="play-model"]')));
      await page.waitForFunction(() => window.stage3.getState().playing === 'own', null, { timeout: 5000 });
      check(`${c.id}: your call plays by itself; no Next or Continue button`, !(await stageButtons(page)).some((t) => NEXTISH.test(t)));
      if (n === 0) {
        await page.waitForFunction(() => window.stage3.getState().turn === 1, null, { timeout: 20000 });
        check('your call: the second turn is your own recording', (await text(page, '.s3-turnline')).trim() === 'You');
        await shot(page, 's3-clinic-4-review');
      }
      await phase(page, 'REVIEW_MODEL', 60000);
      check(`${c.id}: the model comes by itself when your call ends`, (await instr(page)) === 'Now listen to the model.');
      if (n === 0) {
        await page.waitForFunction(() => window.stage3.getState().playing === 'model' && window.stage3.getState().turn === 1, null, { timeout: 20000 });
        check('the model line is shown as text while it plays', (await text(page, '.s3-turnline')).includes(c.models[0]));
        await shot(page, 's3-clinic-5-model');
      }
      await phase(page, 'SELF_CHECK', 60000);
      const review = (await started(page)).slice(a);
      const k = c.key;
      check(`${c.id}: your call played open, your gap 1, reply, your gap 2, close; then the model played open, model 1, reply, model 2, close`, review.join() === [`${k}_open.mp3`, 'mine', `${k}_reply.mp3`, 'mine', `${k}_close.mp3`, `${k}_open.mp3`, `${k}_model1.mp3`, `${k}_reply.mp3`, `${k}_model2.mp3`, `${k}_close.mp3`].join(), review.join());

      // self-check
      await page.waitForTimeout(250);
      check(`${c.id}: self-check: the instruction, three lines, nothing chosen, nothing in the feedback bar`, (await instr(page)) === ASK_CHECK && (await page.locator('.s3-answer__text').allTextContents()).join('|') === CHECKS && (await page.locator('[data-act="answer"][aria-pressed="true"]').count()) === 0 && (await fb(page)).kind === '');
      if (n === 0) {
        check('one retry is offered, under the portrait', (await page.locator('.s3-visual [data-act="retry"]').count()) === 1);
        // the two small players never sound together
        await page.click('.s3-mini[data-act="play-own"]');
        await page.waitForTimeout(700);
        await page.click('.s3-mini[data-act="play-model"]');
        await page.waitForTimeout(700);
        s = await st(page);
        check('starting the model stops your call', s.playing === 'model' && (await page.evaluate(() => window.__audio.now)) <= 1);
        await page.click('.s3-mini[data-act="play-model"]');
        check('a second tap stops it', (await st(page)).playing === null);
        await answer(page, 0, true);
        await answer(page, 1, true);
        check('nothing is said until every line has an answer', (await fb(page)).kind === '' && (await st(page)).phase === 'SELF_CHECK');
        await answer(page, 2, false);
        let f = await fb(page);
        check('third line "Not yet": "Saying it back is the last step. It shows you understood." as a plain note', f.kind === 'info' && f.text === 'Saying it back is the last step. It shows you understood.', JSON.stringify(f));
        await answer(page, 2, true);
        f = await fb(page);
        check('all three "Yes": "Well done. You asked, listened and checked." as praise', f.kind === 'good' && f.title === 'Well done.' && f.text === 'You asked, listened and checked.', JSON.stringify(f));
        await page.waitForTimeout(300); // the colour change is a 0.15 s transition
        check('a chosen answer shows as selected (blue), never as right or wrong', (await page.locator('.s3-opt.is-on').count()) === 3 && (await page.evaluate(() => getComputedStyle(document.querySelector('.s3-opt.is-on')).backgroundColor)) === 'rgb(53, 87, 197)');
        await shot(page, 's3-clinic-6-check');
        await answer(page, 0, false);
        f = await fb(page);
        check('another mix: "Keep practising these three steps."', f.kind === 'info' && f.text === 'Keep practising these three steps.');
        check('no score, stars or marks anywhere', !(await page.evaluate(() => /score(?!d)|\bstars?\b|\d+\s*\/\s*\d+|%/.test(document.querySelector('.lk-body').innerText))));
      } else await answerAll(page);
      if (n < 2) {
        await phase(page, 'SETUP', 15000);
        s = await st(page);
        check(`${c.id}: the next call comes by itself once the feedback has been read, and the recordings are released`, s.callIndex === n + 1 && s.completedCalls.length === n + 1 && s.clips === 0 && (await fb(page)).kind === '');
      }
    }
    await phase(page, 'COMPLETE', 15000);
    await page.waitForTimeout(400);
    const end = await st(page);
    check('six gaps were recorded in a normal run', recordedGaps === 6, String(recordedGaps));
    check('end card: three done dots in the header, the recap, and no score', (await dots(page)) === 'is-done,is-done,is-done' && (await page.locator('.s3-steps--recap b').allTextContents()).join('|') === 'Ask|Listen|Check' && !/score|\d+\s*\/\s*\d+|%/.test(await text(page, '.card')));
    check('end card: the timer has stopped', !end.timerRunning);
    check('completion is reported once and saved on the learning path', (await page.evaluate(() => window.__done)) === 1 && (await page.evaluate(() => JSON.parse(localStorage.getItem('segment7.progress')).stage3)) === 'done');
    check('nothing is left open: microphone off, no clips', !end.micActive && end.clips === 0);
    check('the microphone permission was asked for once (no second prompt screen)', end.micStatus === 'granted');
    check('sound never overlapped', (await page.evaluate(() => window.__audio.max)) <= 1, String(await page.evaluate(() => window.__audio.max)));
    const foreign = log.requests.filter((r) => !r.url.startsWith(ORIGIN) && !r.url.startsWith('blob:') && !r.url.startsWith('data:'));
    check('no request left the site (nothing uploaded or recognised)', foreign.length === 0, foreign.map((r) => r.url).join(' '));
    check('every request was a plain GET', log.requests.every((r) => r.method === 'GET'));
    check('nothing was written to the console', log.console.length === 0, log.console.slice(0, 3).join(' | '));
    check('no errors or missing files', log.errors.length === 0, log.errors.join(' | '));
    await shot(page, 's3-27-complete');
    await page.click('[data-act="exit"]');
    await page.waitForURL(/path\.html/, { timeout: 8000 });
    check('Continue returns to the learning path', true);
    await context.close();
  }

  // ---------------------------------------------------------------- silence, the one retry, and the Hint
  console.log('\nSilence, the one retry and the Hint');
  {
    const { context, page } = await open(browser, { query: 'silent=1&speed=8&fakeMic=silent&read=400' });
    await toFirstCall(page);
    await phase(page, 'REVIEW_OWN', 30000); // the call starts by itself, and both gaps run out by themselves
    let s = await st(page);
    check('a gap measured as silent is noted, without ending the call', s.gaps.join() === 'silent,silent' && s.observedSilence);
    await page.waitForFunction(() => window.stage3.getState().turn === 1, null, { timeout: 15000 });
    check('your call shows a neutral marker where the gap was quiet', (await text(page, '.s3-turnline')).includes('A quiet gap'));
    await phase(page, 'SELF_CHECK', 30000);
    let f = await fb(page);
    check('silence: "That\'s OK. Listen to the model, then try this call again." in the bar, as a plain note', f.kind === 'info' && f.title === "That's OK." && f.text === 'Listen to the model, then try this call again.', JSON.stringify(f));
    check('silence: the retry is offered', (await page.locator('[data-act="retry"]').count()) === 1);
    await shot(page, 's3-silence');
    await answer(page, 1, false);
    const before = (await st(page)).attemptId;
    await twice(page, '[data-act="retry"]');
    await phase(page, 'SETUP');
    s = await st(page);
    check('retry: the same call starts again with a clean attempt', s.callIndex === 0 && s.attemptId === before + 1 && s.gaps.join() === ',' && s.selfCheck.join() === ',,' && s.clips === 0 && s.completedCalls.length === 0);
    check('retry: the turns missed last time will offer the Hint, and the setup says so', s.hintGaps.join() === 'true,true' && (await fb(page)).text === 'This time, Hint shows what you could say in your turn.');
    await phase(page, 'GAP_1', 20000);
    check('retry: Hint is in the header in a turn missed last time', (await st(page)).hintShown && (await page.locator('.lk-hint').isVisible()));
    await page.click('.lk-hint');
    f = await fb(page);
    check('Hint puts the model line for this turn in the bar', f.kind === 'fix' && f.title === 'Hint' && f.text === 'You could say: “Sorry, what time, please?”', JSON.stringify(f));
    await shot(page, 's3-hint');
    await phase(page, 'GAP_2', 20000);
    check('the Hint for gap 2 is its own model line', (await st(page)).hintShown && (await page.click('.lk-hint').then(() => fb(page))).text.includes('Thursday at ten-thirty, room fourteen. Thank you.'));
    await phase(page, 'SELF_CHECK', 30000);
    check('after the retry: the message stays, the retry button is gone', (await fb(page)).kind === 'info' && (await page.locator('[data-act="retry"]').count()) === 0);
    await answerAll(page);
    await phase(page, 'SETUP', 15000);
    check('after the retry the stage still moves on by itself', (await st(page)).callIndex === 1);
    await phase(page, 'GAP_1', 20000);
    check('the next call starts with no Hint', !(await st(page)).hintShown);
    await phase(page, 'SELF_CHECK', 30000);
    check('the next call has its own retry', (await page.locator('[data-act="retry"]').count()) === 1);
    await context.close();
  }

  // ---------------------------------------------------------------- stage timer: time is up
  console.log('\nStage timer (the lesson kit): 15 minutes, shortened here with ?limit');
  {
    const { context, page, log } = await open(browser, { query: 'silent=1&fakeMic=1&read=300&limit=11' });
    await page.click('[data-act="start"]');
    await phase(page, 'TEACH', 30000);
    let s = await st(page);
    check('the timer does not run on the title or the teaching card', !s.timerRunning && s.timeLeftS === 11, `${s.timerRunning} ${s.timeLeftS}`);
    await phase(page, 'SETUP');
    check('the timer starts with the first call', (await st(page)).timerRunning);
    await phase(page, 'GAP_1', 20000);
    await live(page);
    check('recording is running when the time runs out', (await st(page)).micActive);
    await page.waitForFunction(() => !document.querySelector('.lk-modal').hidden, null, { timeout: 15000 });
    await page.waitForTimeout(300);
    s = await st(page);
    check('time is up: the kit\'s pop-up says so', (await modalTitle(page)) === 'Time is up');
    check('time is up: sound stopped, microphone off, the turn thrown away', !s.audioPlaying && !s.micActive && s.gapStage === 'idle' && s.clips === 0);
    await shot(page, 's3-timeup');
    await page.waitForTimeout(2500);
    check('a recording that ends after time is up moves nothing on', (await st(page)).phase === 'GAP_1');
    await page.click('.lk-modal .lk-btn');
    await phase(page, 'INTRO');
    s = await st(page);
    check('Start again: the whole stage starts from the title, the narration plays by itself', s.callIndex === 0 && s.completedCalls.length === 0 && s.clips === 0 && s.intro === 'playing' && (await modalTitle(page)) === null);
    check('Start again: the timer is full and waits for the first call', !s.timerRunning && s.timeLeftS === 11);
    await phase(page, 'TEACH', 30000);
    check('after Start again the stage runs on as before', true);
    check('time is up: no errors', log.errors.length === 0, log.errors.join(' | '));
    await context.close();
  }

  // ---------------------------------------------------------------- pause, listen, hidden page
  console.log('\nPause, Listen and a hidden page');
  {
    const { context, page } = await open(browser, { query: 'silent=1&fakeMic=1&read=300' });
    await page.evaluate(() => window.stage3.jump('teach')); // the timer starts when the first call does
    await phase(page, 'GAP_1', 20000);
    await live(page);
    await page.waitForTimeout(1200);
    await page.click('.lk-pause');
    await page.waitForTimeout(300);
    let s = await st(page);
    check('Pause while recording: the pop-up opens, the microphone closes, the turn is thrown away', s.paused && (await modalTitle(page)) === 'Paused' && !s.micActive && s.gapStage === 'idle' && s.phase === 'GAP_1' && s.clips === 0);
    const left = s.timeLeftS;
    await page.waitForTimeout(1600);
    s = await st(page);
    check('paused: the timer stands still and the call does not move on', s.timeLeftS === left && s.phase === 'GAP_1', `${left} -> ${s.timeLeftS}`);
    await page.click('.lk-modal .lk-btn'); // Resume
    await live(page);
    s = await st(page);
    check('Resume: the same turn starts over with its full time', s.phase === 'GAP_1' && s.gapRecording && s.gapElapsedMs < 1000 && !s.paused);
    await page.click('[data-act="gap-done"]');
    await phase(page, 'REPLY');
    check('the call carries on after the pause', true);
    await context.close();
  }
  {
    const { context, page } = await open(browser, { query: 'fakeMic=1&read=300' });
    await page.evaluate(() => window.stage3.jump('clinic:setup'));
    await phase(page, 'OPENING', 10000);
    const count = () => page.evaluate(() => window.__audio.started.filter((x) => x === 'A_open.mp3').length);
    await page.waitForFunction(() => window.__audio.started.includes('A_open.mp3'), null, { timeout: 8000 });
    await page.waitForTimeout(800);
    const n0 = await count();
    await page.click('.lk-pause');
    await page.waitForTimeout(900);
    check('Pause while the other person speaks: the sound stops and the call waits', (await page.evaluate(() => window.__audio.now)) === 0 && (await st(page)).phase === 'OPENING');
    await page.click('.lk-modal .lk-btn');
    await page.waitForFunction((n) => window.__audio.started.filter((x) => x === 'A_open.mp3').length > n, n0, { timeout: 8000 });
    check('Resume: the line is heard again from its start', true);
    await page.waitForTimeout(600);
    const n1 = await count();
    await page.click('.lk-listen');
    await page.waitForFunction((n) => window.__audio.started.filter((x) => x === 'A_open.mp3').length > n, n1, { timeout: 8000 }).then(() => true, () => false).then((ok) => check('Listen plays the line again from its start', ok));
    await phase(page, 'GAP_1', 20000);
    check('the call goes on to your turn when the line ends', (await page.evaluate(() => window.__audio.max)) <= 1);
    await context.close();
  }
  {
    const { context, page } = await open(browser, { query: 'silent=1&fakeMic=1&read=300' });
    await page.evaluate(() => window.stage3.jump('clinic:gap1'));
    await live(page);
    await page.waitForTimeout(1200);
    await hide(page, true);
    await page.waitForTimeout(300);
    let s = await st(page);
    check('hidden while recording: the Pause pop-up opens, the microphone closes and the turn is not counted', s.paused && !s.micActive && s.gapStage === 'idle' && s.phase === 'GAP_1');
    await page.waitForTimeout(1500);
    check('hidden: the call does not move on by itself', (await st(page)).phase === 'GAP_1');
    await hide(page, false);
    await page.click('.lk-modal .lk-btn');
    await live(page);
    s = await st(page);
    check('back again: the same turn starts over with its full time', s.phase === 'GAP_1' && s.gapRecording && s.gapElapsedMs < 1000);
    await context.close();
  }

  // ---------------------------------------------------------------- captions
  console.log('\nCaptions');
  {
    const { context, page } = await open(browser, { query: 'fakeMic=1&read=1500' });
    await page.evaluate(() => window.stage3.jump('clinic:setup'));
    await page.waitForTimeout(300);
    await page.click('[data-act="cc"]');
    check('the captions button is on the call card, and shows when it is on', (await page.getAttribute('.s3-visual [data-act="cc"]', 'aria-pressed')) === 'true');
    await phase(page, 'OPENING', 10000);
    await page.waitForTimeout(400);
    check('captions on: the speaker’s words are shown with who is speaking', (await text(page, '.s3-caption')) === `Receptionist ${CALLS[0].open}`, await text(page, '.s3-caption'));
    await phase(page, 'GAP_1', 20000);
    check('captions on: the gap still shows no words to say', (await page.locator('.s3-caption').isHidden()) && !(await page.evaluate((m) => m.some((x) => document.body.innerText.includes(x)), CALLS[0].models)));
    await context.close();
  }

  // ---------------------------------------------------------------- microphone refused, pending, or failing
  console.log('\nMicrophone refused');
  {
    const plain = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
    const { page, log } = await open(plain, { query: 'silent=1&speed=8&read=300', mic: false });
    await toFirstCall(page);
    await phase(page, 'GAP_1', 30000);
    await live(page);
    let s = await st(page);
    check('refused: the call goes on, and the gap is a rehearsal without recording', s.micStatus === 'unavailable' && !s.gapRecording && !s.micActive);
    check('refused: the ring still counts, with "Say it aloud"', /^Say it aloud · \d$/.test(await text(page, '.s3-micline span')), await text(page, '.s3-micline span'));
    await shot(page, 's3-refused-gap');
    await phase(page, 'REVIEW_OWN', 30000);
    s = await st(page);
    check('refused: both gaps end by themselves and nothing is claimed as recorded', s.gaps.join() === 'unavailable,unavailable' && s.clips === 0 && !s.observedSilence);
    await page.waitForFunction(() => window.stage3.getState().turn === 1, null, { timeout: 20000 });
    check('refused: your call shows "No recording here" in your turns', (await text(page, '.s3-turnline')).includes('No recording here'));
    await phase(page, 'REVIEW_MODEL', 60000);
    await page.waitForFunction(() => window.stage3.getState().playing === 'model', null, { timeout: 5000 }).then(() => true, () => false).then((ok) => check('refused: the model still plays by itself', ok));
    await phase(page, 'SELF_CHECK', 60000);
    check('refused: no silence message (not recording is not silence)', (await fb(page)).kind === '');
    await answerAll(page);
    await phase(page, 'SETUP', 15000);
    check('refused: the second call says there is no microphone and does not ask again', (await text(page, '.s3-note')).includes('No microphone'));
    for (let k = 1; k < 3; k++) {
      await page.waitForFunction((i) => { const x = window.stage3.getState(); return x.phase === 'SELF_CHECK' && x.callIndex === i; }, k, { timeout: 60000 });
      await answerAll(page, [false, false, false]);
      await page.waitForTimeout(150);
      if (k === 1) check('three "Not yet": "Saying it back is the last step." (the third line is not done)', (await fb(page)).text === 'Saying it back is the last step. It shows you understood.');
    }
    await phase(page, 'COMPLETE', 15000);
    check('refused: the stage can be finished without any recording', (await page.evaluate(() => window.__done)) === 1);
    check('refused: no console errors', log.errors.length === 0, log.errors.join(' | '));
    await plain.close();
  }
  {
    // the permission prompt is never answered
    const { context, page } = await open(browser, { query: 'silent=1&speed=8&read=300', init: () => { navigator.mediaDevices.getUserMedia = () => new Promise(() => {}); } });
    await toFirstCall(page);
    await phase(page, 'PERMISSION', 10000);
    await page.waitForTimeout(600);
    check('prompt left open: the call waits, says why, and offers to go on without the microphone', (await st(page)).phase === 'PERMISSION' && (await page.locator('[data-act="no-mic"]').isVisible()) && (await instr(page)) === 'Allow the microphone, so you can hear your call afterwards.');
    await shot(page, 's3-permission');
    await page.click('[data-act="no-mic"]');
    await phase(page, 'REVIEW_OWN', 30000);
    check('going on without it: the whole call runs as a rehearsal', (await st(page)).gaps.join() === 'unavailable,unavailable');
    await context.close();
  }
  {
    // permission is given, then the microphone will not open at a gap
    const { context, page } = await open(browser, { query: 'silent=1&speed=8&read=300', init: () => { const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); let n = 0; navigator.mediaDevices.getUserMedia = (c) => (n++ === 0 ? real(c) : new Promise(() => {})); } });
    await toFirstCall(page);
    await phase(page, 'GAP_1', 30000);
    const t0 = Date.now();
    await live(page);
    const waited = Date.now() - t0;
    check('a microphone that will not open is not waited for (about 2.5 s), then the turn goes on aloud', waited < 4000 && !(await st(page)).gapRecording, `${waited} ms`);
    await phase(page, 'REVIEW_OWN', 30000);
    check('the call finishes; the failed gaps are marked as errors, not as silence', (await st(page)).gaps[0] === 'error' && !(await st(page)).observedSilence);
    await context.close();
  }

  // ---------------------------------------------------------------- layout
  console.log('\nLayout');
  for (const [name, viewport] of [['1440x900', { width: 1440, height: 900 }], ['1280x720', { width: 1280, height: 720 }], ['1920x1080', { width: 1920, height: 1080 }], ['tablet-1024x768', { width: 1024, height: 768 }], ['phone-landscape-844x390', { width: 844, height: 390 }], ['phone-portrait-390x844', { width: 390, height: 844 }]]) {
    const { context, page } = await open(browser, { viewport, query: 'silent=1&fakeMic=silent&read=60000' });
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight);
    const inside = async (sels) => {
      for (const sel of sels) {
        const r = await page.locator(sel).first().boundingBox();
        if (!r || r.x < -1 || r.y < -1 || r.x + r.width > viewport.width + 1 || r.y + r.height > viewport.height + 1) return sel;
      }
      return '';
    };
    // every visible button in the stage and the header is at least 44 px; nothing in a card is cut off
    const small = () => page.evaluate(() => [...document.querySelectorAll('.lk-body button, .lk-bar button, .lk-bar a')].filter((el) => el.offsetParent && (el.offsetWidth < 43.5 || el.offsetHeight < 43.5)).map((el) => el.dataset.act || el.className));
    const clipped = () => page.evaluate(() => [...document.querySelectorAll('.s3-call:not([hidden]) .lk-card, .sheet:not([hidden]) .card')].filter((el) => el.scrollHeight > el.clientHeight + 1).map((el) => el.className));
    // the two cards fill the body: from its top to its bottom
    const fill = () => page.evaluate(() => {
      const body = document.querySelector('.lk-body').getBoundingClientRect();
      const cards = [...document.querySelectorAll('.s3-call .lk-card')].map((c) => c.getBoundingClientRect());
      const top = Math.min(...cards.map((r) => r.top));
      const bottom = Math.max(...cards.map((r) => r.bottom));
      return cards.length === 2 && Math.abs(top - body.top) < 2 && Math.abs(bottom - body.bottom) < 2;
    });
    // no solid "lip" under anything: a shadow with no blur that only moves down
    const lips = () => page.evaluate(() => [...document.querySelectorAll('#app *')].filter((el) => /\) 0px [1-9]\d*(\.\d+)?px 0px/.test(getComputedStyle(el).boxShadow)).map((el) => el.className || el.tagName));
    check(`${name}: opening fits`, (await fits()) && !(await inside(['.card', '[data-act="start"]'])) && !(await clipped()).length);
    for (const [id, sels] of [
      ['teach', ['.card', '.s3-words li:last-child b']],
      ['clinic:setup', ['.s3-portrait', '.s3-name', '.s3-note', '[data-act="cc"]']],
      ['shop:gap1', ['.s3-portrait', '.lk-instr', '.s3-mic', '[data-act="gap-done"]', '.s3-micline']],
      ['neighbour:review', ['.s3-portrait', '[data-act="play-own"]', '[data-act="play-model"]', '.s3-turnline']],
      ['neighbour:check', ['.s3-portrait', '[data-act="answer"][data-value="0:yes"]', '[data-act="answer"][data-value="2:no"]', '[data-act="retry"]', '.s3-mini[data-act="play-model"]']],
      ['done', ['.card', '[data-act="exit"]', '[data-act="replay"]']],
    ]) {
      await page.evaluate((x) => window.stage3.jump(x), id);
      await page.waitForTimeout(id.endsWith('gap1') ? 900 : 450);
      const out = await inside(sels);
      const tiny = await small();
      const cut = await clipped();
      check(`${name}: ${id} is all on screen, nothing cut off, touch targets of 44px or more`, (await fits()) && !out && !tiny.length && !cut.length, [out, tiny.join(), cut.join()].filter(Boolean).join(' / '));
      if (id.includes(':')) check(`${name}: ${id}: the two cards fill the body`, await fill());
      await shot(page, `s3-layout-${name}-${id.replace(':', '-')}`);
    }
    const lip = await lips();
    check(`${name}: no solid lip under any button or card`, lip.length === 0, lip.slice(0, 4).join());
    await context.close();
  }

  // ---------------------------------------------------------------- keyboard, reduced motion
  console.log('\nKeyboard and reduced motion');
  {
    const { context, page } = await open(browser, { query: 'silent=1&speed=8&fakeMic=1&read=400' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const focused = () => page.evaluate(() => { const a = document.activeElement; return a?.dataset.act ? (a.dataset.value ? `${a.dataset.act}:${a.dataset.value}` : a.dataset.act) : a?.tagName; });
    check('Start has focus on load', (await focused()) === 'start');
    await page.keyboard.press('Enter');
    let ok = true;
    for (const c of CALLS) {
      await phase(page, 'SETUP', 40000);
      for (const g of ['GAP_1', 'GAP_2']) {
        await phase(page, g, 30000);
        await live(page);
        if (c.id === 'clinic' && g === 'GAP_1') {
          check('Done has focus when the turn opens', (await focused()) === 'gap-done');
          check('reduced motion: the ring still shows the time', /· \d$/.test(await text(page, '.s3-micline span')));
        }
        await page.keyboard.press('Enter');
      }
      await phase(page, 'SELF_CHECK', 60000);
      if (c.id === 'clinic') check('the first answer has focus on the self-check', (await focused()) === 'answer:0:yes');
      ok = ok && (await focused()) === 'answer:0:yes';
      await page.keyboard.press('Space'); // line 1: Yes
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      ok = ok && (await focused()) === 'answer:1:yes';
      await page.keyboard.press('Enter'); // line 2: Yes
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      ok = ok && (await focused()) === 'answer:2:yes';
      await page.keyboard.press('Enter'); // line 3: Yes
      if (c.id === 'clinic') check('Space and Enter choose an answer, and focus stays on it', (await st(page)).selfCheck.join() === 'true,true,true' && (await focused()) === 'answer:2:yes');
    }
    await phase(page, 'COMPLETE', 20000);
    check('whole stage finished by keyboard with reduced motion on', ok);
    check('the end card focuses Continue', (await focused()) === 'exit');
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

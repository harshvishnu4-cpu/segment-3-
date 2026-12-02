// Browser acceptance test for Stage 3. Serve the repository root, then:
//   node segment-7/stage-3/tests/browser.mjs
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

async function open(browser, { query = 'silent=1&speed=8&fakeMic=1', viewport = { width: 1280, height: 800 }, mic = true, init = null } = {}) {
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
async function toFirstCall(page) {
  await page.click('[data-act="listen"]');
  await page.waitForSelector('[data-act="start"]:not([disabled])', { timeout: 30000 });
  await page.click('[data-act="start"]');
  await phase(page, 'TEACH');
  await page.click('[data-act="continue"]');
  await phase(page, 'SETUP');
}
/** From a call's setup screen to its self-check, ending each gap with Done and skipping the two players. */
async function quickCall(page, { done = true } = {}) {
  await page.click('[data-act="start-call"]');
  for (const g of ['GAP_1', 'GAP_2']) {
    await phase(page, g);
    await live(page);
    if (done) await page.click('[data-act="gap-done"]');
  }
  await phase(page, 'REVIEW_OWN');
  await page.click('[data-act="review-next"]');
  await phase(page, 'REVIEW_MODEL');
  await page.click('[data-act="review-next"]');
  await phase(page, 'SELF_CHECK');
}

const CALLS = [
  { id: 'clinic', key: 'A', title: 'City Clinic', prompts: ['Ask for the time again.', 'Say it back.'], open: 'Hello, this is City Clinic. Your appointment is on Thursday at ten-thirty with Doctor Rao, room fourteen.', models: ['Sorry, what time, please?', 'Thursday at ten-thirty, room fourteen. Thank you.'] },
  { id: 'shop', key: 'B', title: 'The shop', prompts: ['Ask them to speak slowly.', 'Say it back.'], open: 'Put the boxes behind the counter and the bags in front of the door.', models: ['Could you speak slowly, please?', 'The boxes behind the counter, the bags in front of the door.'] },
  { id: 'neighbour', key: 'C', title: 'Your neighbour', prompts: ['Ask for the place you missed.', 'Say it back.'], open: 'The medical shop is just past the temple, across from the bank.', models: ['Sorry, past the what?', 'Just past the temple, across from the bank. Thank you.'] },
];

const browser = await chromium.launch({ channel: 'chrome', args: FAKE });
try {
  // ---------------------------------------------------------------- normal path with real sound, all three calls
  console.log('\nNormal path: real sound files, Chrome’s fake microphone');
  {
    const { context, page, log } = await open(browser, { query: '' });
    check('opens on the title', (await text(page, '.title')) === 'Speak in the Gap');
    check('Start is not offered before the narration', (await page.locator('[data-act="start"]').count()) === 0);
    check('no progress dots on the opening screen', await page.locator('.s3-dots').first().isHidden());
    await shot(page, 's3-01-intro');
    await page.click('[data-act="listen"]');
    check('Start is disabled while the narration plays', await page.isDisabled('[data-act="start"]'));
    await page.waitForSelector('[data-act="start"]:not([disabled])', { timeout: 30000 });
    await page.click('[data-act="start"]');
    await phase(page, 'TEACH');
    check('teaching card: Ask again, Listen, Say it back', (await page.locator('.s3-teach .s3-steps b').allTextContents()).join('|') === 'Ask again|Listen|Say it back');
    check('teaching card: the four place words', (await page.locator('.s3-words b').allTextContents()).join('|') === 'just past|behind|in front of|across from');
    check('teaching card: the four pictures loaded', await page.evaluate(async () => { const imgs = [...document.querySelectorAll('.s3-words img')]; await Promise.all(imgs.map((i) => i.decode().catch(() => {}))); return imgs.length === 4 && imgs.every((i) => i.naturalWidth > 0); }));
    await shot(page, 's3-02-teach');
    await page.click('[data-act="continue"]');

    let recordedGaps = 0;
    for (const [n, c] of CALLS.entries()) {
      await phase(page, 'SETUP');
      await page.waitForTimeout(350);
      let s = await st(page);
      check(`${c.id}: setup shows the portrait and "${c.title}"`, s.call === c.id && (await text(page, '.s3-name')) === c.title && (await page.evaluate(() => document.querySelector('.s3-portrait img').naturalWidth > 0)));
      const dots = await page.locator('.s3-dots').first().locator('li').evaluateAll((els) => els.map((e) => e.className).join(','));
      check(`${c.id}: dots show ${n} done, this call as the ring`, dots === CALLS.map((_, i) => (i < n ? 'is-done' : i === n ? 'is-current' : '')).join(','), dots);
      check(`${c.id}: the clock is not running at setup`, s.remainingMs === null);
      if (n === 0) check('the recording is explained before the microphone is asked for', (await text(page, '.s3-note')).includes('recorded on this device only'));
      await shot(page, `s3-${c.id}-1-setup`);
      const before = (await started(page)).length;
      await twice(page, '[data-act="start-call"]');
      await phase(page, 'OPENING');
      await page.waitForTimeout(700);
      s = await st(page);
      check(`${c.id}: opening plays with a waveform, microphone closed`, s.audioPlaying && !s.micActive && (await page.locator('.s3-wave').isVisible()));
      check(`${c.id}: the speaker's words are not shown unless captions are on`, await page.locator('.s3-caption').isHidden());
      check(`${c.id}: the waveform moves with the sound`, await page.evaluate(async () => { const seen = new Set(); for (let i = 0; i < 12; i++) { seen.add(document.querySelector('.s3-wave i:nth-child(15)').style.transform); await new Promise((r) => setTimeout(r, 90)); } return seen.size > 3; }));
      if (n === 0) await shot(page, 's3-clinic-2-opening');

      // gap 1
      await phase(page, 'GAP_1');
      check(`${c.id}: gap 1 prompt`, (await text(page, '.s3-prompt')) === c.prompts[0]);
      check(`${c.id}: no model answer is shown in the gap`, !(await page.evaluate((m) => m.some((x) => document.body.innerText.includes(x)), c.models)));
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
      await phase(page, 'GAP_2');
      check(`${c.id}: gap 2 prompt`, (await text(page, '.s3-prompt')) === c.prompts[1]);
      await live(page);
      await page.waitForTimeout(1600);
      await twice(page, '[data-act="gap-done"]'); // a double tap ends it once
      await phase(page, 'CONFIRMATION');
      await phase(page, 'REVIEW_OWN');
      s = await st(page);
      recordedGaps += s.gaps.filter((g) => g === 'recorded').length;
      check(`${c.id}: both gaps were recorded and kept in memory`, s.gaps.join() === 'recorded,recorded' && s.clips === 2 && !s.micActive);
      const during = (await started(page)).slice(before);
      check(`${c.id}: the call played open, reply, close, and no model line`, during.join() === [`${c.key}_open.mp3`, `${c.key}_reply.mp3`, `${c.key}_close.mp3`].join(), during.join());

      // review
      check(`${c.id}: review offers your call first; the model waits`, (await page.isEnabled('[data-act="play-own"]')) && (await page.isDisabled('[data-act="play-model"]')));
      if (n === 0) {
        await shot(page, 's3-clinic-4-review');
        const a = (await started(page)).length;
        await page.click('[data-act="play-own"]');
        await page.waitForFunction(() => window.stage3.getState().turn === 1, null, { timeout: 20000 });
        check('your call: the second turn is your own recording', (await text(page, '.s3-turnline')).trim() === 'You');
        await phase(page, 'REVIEW_MODEL', 60000);
        const own = (await started(page)).slice(a);
        check('your call plays open, your gap 1, reply, your gap 2, close', own.join() === 'A_open.mp3,mine,A_reply.mp3,mine,A_close.mp3', own.join());
        const b = (await started(page)).length;
        await page.click('[data-act="play-model"]');
        await page.waitForFunction(() => window.stage3.getState().turn === 1, null, { timeout: 20000 });
        check('the model line is shown as text while it plays', (await text(page, '.s3-turnline')).includes(c.models[0]));
        await shot(page, 's3-clinic-5-model');
        await phase(page, 'SELF_CHECK', 60000);
        const model = (await started(page)).slice(b);
        check('the model plays open, model 1, reply, model 2, close', model.join() === 'A_open.mp3,A_model1.mp3,A_reply.mp3,A_model2.mp3,A_close.mp3', model.join());
      } else {
        await page.click('[data-act="review-next"]');
        await phase(page, 'REVIEW_MODEL');
        await page.click('[data-act="review-next"]');
        await phase(page, 'SELF_CHECK');
      }

      // self-check
      await page.waitForTimeout(250);
      check(`${c.id}: self-check shows the instruction and three unticked boxes`, (await text(page, '.s3-check__lead')) === 'Listen to your call. Now listen to the model.' && (await page.locator('[data-tick]:checked').count()) === 0 && (await page.locator('.s3-tick__text').allTextContents()).join('|') === "I said 'Sorry' or 'please'.|I asked for what I missed.|I said it back to check.");
      check(`${c.id}: Next is open with nothing ticked`, await page.isEnabled('[data-act="next"]'));
      if (n === 0) {
        check('no feedback before anything is ticked, and no silence message', (await text(page, '.s3-fb')) === '' && (await page.locator('.s3-quiet').isHidden()));
        await page.click('.s3-tick >> nth=0');
        await page.click('.s3-tick >> nth=1');
        check('third box not ticked: "Saying it back is the last step. It shows you understood."', (await text(page, '.s3-fb')) === 'Saying it back is the last step. It shows you understood.');
        await page.click('.s3-tick >> nth=2');
        check('all three ticked: "Well done. You asked, listened and checked."', (await text(page, '.s3-fb')) === 'Well done. You asked, listened and checked.');
        await shot(page, 's3-clinic-6-check');
        await page.click('.s3-tick >> nth=0');
        check('another part ticked: "Keep practising these three steps."', (await text(page, '.s3-fb')) === 'Keep practising these three steps.');
        check('one retry is offered', (await page.locator('[data-act="retry"]').count()) === 1);
        // the two small players never sound together
        await page.click('.s3-mini[data-act="play-own"]');
        await page.waitForTimeout(700);
        await page.click('.s3-mini[data-act="play-model"]');
        await page.waitForTimeout(700);
        s = await st(page);
        check('starting the model stops your call', s.playing === 'model' && (await page.evaluate(() => window.__audio.now)) <= 1);
        check('no score, stars or marks anywhere', !(await page.evaluate(() => /score|\bstars?\b|\d+\s*\/\s*\d+|%/.test(document.querySelector('.s3-call').innerText))));
      }
      check(`${c.id}: the last button reads ${n === 2 ? 'Finish' : 'Next'}`, (await text(page, '[data-act="next"]')).trim() === (n === 2 ? 'Finish' : 'Next'));
      await twice(page, '[data-act="next"]');
      if (n < 2) {
        await phase(page, 'SETUP');
        s = await st(page);
        check(`${c.id}: Next moves on one call, and its recordings are released`, s.callIndex === n + 1 && s.completedCalls.length === n + 1 && s.clips === 0);
      }
    }
    await phase(page, 'COMPLETE');
    await page.waitForTimeout(400);
    const end = await st(page);
    check('six gaps were recorded in a normal run', recordedGaps === 6, String(recordedGaps));
    check('completion: three filled dots, the recap, and no score', (await page.locator('.s3-dots--card li.is-done').count()) === 3 && (await page.locator('.s3-steps--recap b').allTextContents()).join('|') === 'Ask|Listen|Check' && !/score|\d+\s*\/\s*\d+|%/.test(await text(page, '.card')));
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

  // ---------------------------------------------------------------- silence, and the one retry
  console.log('\nSilence and the one retry');
  {
    const { context, page } = await open(browser, { query: 'silent=1&speed=8&fakeMic=silent' });
    await toFirstCall(page);
    await page.click('[data-act="start-call"]');
    await phase(page, 'REVIEW_OWN'); // both gaps run out by themselves
    let s = await st(page);
    check('a gap measured as silent is noted, without ending the call', s.gaps.join() === 'silent,silent' && s.observedSilence);
    await page.click('[data-act="play-own"]');
    await page.waitForFunction(() => window.stage3.getState().turn === 1, null, { timeout: 15000 });
    check('your call shows a neutral marker where the gap was quiet', (await text(page, '.s3-turnline')).includes('A quiet gap'));
    await phase(page, 'REVIEW_MODEL');
    await page.click('[data-act="review-next"]');
    await phase(page, 'SELF_CHECK');
    check('silence message: "That\'s OK. Listen to the model, then try this call again."', (await page.locator('.s3-quiet').isVisible()) && (await text(page, '.s3-quiet')) === "That's OK. Listen to the model, then try this call again.");
    check('silence: the retry is offered, and Next is still open', (await page.locator('[data-act="retry"]').count()) === 1 && (await page.isEnabled('[data-act="next"]')));
    await shot(page, 's3-silence');
    await page.click('.s3-tick >> nth=1');
    const before = s.attemptId;
    await twice(page, '[data-act="retry"]');
    await phase(page, 'SETUP');
    s = await st(page);
    check('retry: the same call starts again with a clean attempt', s.callIndex === 0 && s.attemptId === before + 1 && s.gaps.join() === ',' && s.selfCheck.join() === 'false,false,false' && s.clips === 0 && s.completedCalls.length === 0);
    await quickCall(page, { done: false });
    check('after the retry: the message stays, the retry button is gone, Next is open', (await page.locator('.s3-quiet').isVisible()) && (await page.locator('[data-act="retry"]').count()) === 0 && (await page.isEnabled('[data-act="next"]')));
    await page.click('[data-act="next"]');
    await phase(page, 'SETUP');
    await quickCall(page);
    check('the next call has its own retry', (await page.locator('[data-act="retry"]').count()) === 1);
    await context.close();
  }

  // ---------------------------------------------------------------- time limit
  console.log('\nTime limit: 180 seconds a call (shortened here)');
  {
    const { context, page, log } = await open(browser, { query: 'silent=1&speed=8&fakeMic=1&limit=9000' });
    await toFirstCall(page);
    await quickCall(page);
    await page.click('[data-act="next"]');
    await phase(page, 'SETUP');
    await page.waitForTimeout(1200);
    check('waiting at setup does not use up the time', (await st(page)).phase === 'SETUP' && (await st(page)).remainingMs === null);
    await page.click('[data-act="start-call"]');
    await phase(page, 'REVIEW_OWN');
    const stale = (await st(page)).attemptId;
    await phase(page, 'TIMEOUT', 15000);
    await page.waitForTimeout(300);
    let s = await st(page);
    check('timeout: only this call restarts; the finished call stays', s.callIndex === 1 && s.completedCalls.join() === 'clinic' && s.attemptId === stale + 1);
    check('timeout: sound stopped, microphone off, partial attempt discarded', !s.audioPlaying && !s.micActive && s.clips === 0);
    check('timeout: the card says what happened', (await text(page, '.card')).includes('Time ran out for this call.'));
    await shot(page, 's3-timeout');
    await twice(page, '[data-act="restart"]');
    await phase(page, 'SETUP');
    s = await st(page);
    check('Try again goes to this call’s start, and the retry is not used up', s.callIndex === 1 && Object.keys(s.retryUsed).length === 0);
    await quickCall(page);
    check('after a timeout the voluntary retry is still offered', (await page.locator('[data-act="retry"]').count()) === 1);
    check('timeout: no errors', log.errors.length === 0, log.errors.join(' | '));
    await context.close();
  }
  {
    // the limit arrives while the microphone is recording, with real sound
    const { context, page } = await open(browser, { query: 'limit=7000' });
    await toFirstCall(page);
    await page.evaluate(() => window.stage3.jump('shop:gap1'));
    await live(page);
    check('recording is running when the limit comes', (await st(page)).micActive);
    await phase(page, 'TIMEOUT', 12000);
    await page.waitForTimeout(400);
    const s = await st(page);
    check('timeout while recording: the microphone is released and nothing is kept', !s.micActive && s.clips === 0 && s.gapStage === 'idle');
    await page.waitForTimeout(2500);
    check('a recording that ends after the timeout moves nothing on', (await st(page)).phase === 'TIMEOUT');
    await context.close();
  }

  // ---------------------------------------------------------------- hidden page
  console.log('\nPage hidden');
  {
    const { context, page } = await open(browser, { query: 'silent=1&fakeMic=1' });
    await toFirstCall(page);
    await page.evaluate(() => window.stage3.jump('clinic:gap1'));
    await live(page);
    await page.waitForTimeout(1200);
    await hide(page, true);
    await page.waitForTimeout(300);
    let s = await st(page);
    check('hidden while recording: the microphone closes and the turn is not counted', !s.micActive && s.gapStage === 'idle' && s.phase === 'GAP_1' && s.paused);
    await page.waitForTimeout(1500);
    check('hidden: the call does not move on by itself', (await st(page)).phase === 'GAP_1');
    await hide(page, false);
    await page.click('[data-act="resume"]');
    await live(page);
    s = await st(page);
    check('back again: the same turn starts over with its full time', s.phase === 'GAP_1' && s.gapRecording && s.gapElapsedMs < 1000);
    await page.click('[data-act="gap-done"]');
    await phase(page, 'REPLY');
    check('the call carries on after the interruption', true);
    await context.close();
  }
  {
    const { context, page } = await open(browser, { query: 'silent=1&fakeMic=1&limit=3000' });
    await toFirstCall(page);
    await page.click('[data-act="start-call"]');
    await phase(page, 'OPENING');
    await hide(page, true);
    await phase(page, 'TIMEOUT', 8000);
    check('the limit still counts while the page is hidden (no deadlock on return)', true);
    await hide(page, false);
    await page.click('[data-act="restart"]');
    await phase(page, 'SETUP');
    check('back from a timeout in the background: the call can be started again', (await st(page)).paused === false);
    await context.close();
  }

  // ---------------------------------------------------------------- captions
  console.log('\nCaptions');
  {
    const { context, page } = await open(browser, { query: 'fakeMic=1' });
    await toFirstCall(page);
    await page.click('[data-act="cc"]');
    await page.click('[data-act="start-call"]');
    await phase(page, 'OPENING');
    await page.waitForTimeout(400);
    check('captions on: the speaker’s words are shown with who is speaking', (await text(page, '.s3-caption')) === `Receptionist ${CALLS[0].open}`, await text(page, '.s3-caption'));
    await phase(page, 'GAP_1');
    check('captions on: the gap still shows no words to say', (await page.locator('.s3-caption').isHidden()) && !(await page.evaluate((m) => m.some((x) => document.body.innerText.includes(x)), CALLS[0].models)));
    await context.close();
  }

  // ---------------------------------------------------------------- microphone refused, pending, or failing
  console.log('\nMicrophone refused');
  {
    const plain = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
    const { context, page, log } = await open(plain, { query: 'speed=8', mic: false });
    await toFirstCall(page);
    await page.click('[data-act="start-call"]');
    await phase(page, 'GAP_1', 30000);
    await live(page);
    let s = await st(page);
    check('refused: the call goes on, and the gap is a rehearsal without recording', s.micStatus === 'unavailable' && !s.gapRecording && !s.micActive);
    check('refused: the ring still counts, with "Say it aloud"', /^Say it aloud · \d$/.test(await text(page, '.s3-micline span')), await text(page, '.s3-micline span'));
    await shot(page, 's3-refused-gap');
    await phase(page, 'REVIEW_OWN', 30000);
    s = await st(page);
    check('refused: both gaps end by themselves and nothing is claimed as recorded', s.gaps.join() === 'unavailable,unavailable' && s.clips === 0 && !s.observedSilence);
    await page.click('[data-act="play-own"]');
    await page.waitForFunction(() => window.stage3.getState().turn === 1, null, { timeout: 20000 });
    check('refused: your call shows "No recording here" in your turns', (await text(page, '.s3-turnline')).includes('No recording here'));
    await phase(page, 'REVIEW_MODEL', 60000);
    check('refused: the model can still be heard', await page.isEnabled('[data-act="play-model"]'));
    await page.click('[data-act="review-next"]');
    await phase(page, 'SELF_CHECK');
    check('refused: no silence message (not recording is not silence)', await page.locator('.s3-quiet').isHidden());
    await page.click('[data-act="next"]');
    await phase(page, 'SETUP');
    check('refused: the second call says there is no microphone and does not ask again', (await text(page, '.s3-note')).includes('No microphone'));
    await quickCall(page, { done: false });
    await page.click('[data-act="next"]');
    await phase(page, 'SETUP');
    await quickCall(page, { done: false });
    await page.click('[data-act="next"]');
    await phase(page, 'COMPLETE');
    check('refused: the stage can be finished without any recording', (await page.evaluate(() => window.__done)) === 1);
    check('refused: no console errors', log.errors.length === 0, log.errors.join(' | '));
    await plain.close();
  }
  {
    // the permission prompt is never answered
    const { context, page } = await open(browser, { query: 'silent=1&speed=8', init: () => { navigator.mediaDevices.getUserMedia = () => new Promise(() => {}); } });
    await toFirstCall(page);
    await page.click('[data-act="start-call"]');
    await phase(page, 'PERMISSION');
    await page.waitForTimeout(600);
    check('prompt left open: the call waits, with a way to go on without the microphone', (await st(page)).phase === 'PERMISSION' && (await page.locator('[data-act="no-mic"]').isVisible()));
    await shot(page, 's3-permission');
    await page.click('[data-act="no-mic"]');
    await phase(page, 'REVIEW_OWN', 30000);
    check('going on without it: the whole call runs as a rehearsal', (await st(page)).gaps.join() === 'unavailable,unavailable');
    await context.close();
  }
  {
    // permission is given, then the microphone will not open at a gap
    const { context, page } = await open(browser, { query: 'silent=1&speed=8', init: () => { const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); let n = 0; navigator.mediaDevices.getUserMedia = (c) => (n++ === 0 ? real(c) : new Promise(() => {})); } });
    await toFirstCall(page);
    await page.click('[data-act="start-call"]');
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
  for (const [name, viewport] of [['1280x720', { width: 1280, height: 720 }], ['1920x1080', { width: 1920, height: 1080 }], ['tablet-1024x768', { width: 1024, height: 768 }], ['phone-landscape-844x390', { width: 844, height: 390 }], ['phone-portrait-390x844', { width: 390, height: 844 }]]) {
    const { context, page } = await open(browser, { viewport, query: 'silent=1&fakeMic=silent' });
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight);
    const inside = async (sels) => {
      for (const sel of sels) {
        const r = await page.locator(sel).first().boundingBox();
        if (!r || r.x < -1 || r.y < -1 || r.x + r.width > viewport.width + 1 || r.y + r.height > viewport.height + 1) return sel;
      }
      return '';
    };
    const small = () => page.evaluate(() => [...document.querySelectorAll('.s3-call button, .s3-tick, .sheet button, .hud-btn')].filter((el) => el.offsetParent && (el.offsetWidth < 43.5 || el.offsetHeight < 43.5)).map((el) => el.dataset.act || el.className));
    check(`${name}: opening fits`, (await fits()) && !(await inside(['.card'])));
    for (const [id, sels] of [
      ['teach', ['.card', '[data-act="continue"]']],
      ['clinic:setup', ['.s3-portrait', '.s3-name', '[data-act="start-call"]']],
      ['shop:gap1', ['.s3-portrait', '.s3-prompt', '.s3-mic', '[data-act="gap-done"]', '.s3-micline']],
      ['neighbour:review', ['.s3-portrait', '[data-act="play-own"]', '[data-act="play-model"]', '[data-act="review-next"]']],
      ['neighbour:check', ['.s3-portrait', '.s3-tick >> nth=0', '.s3-tick >> nth=2', '[data-act="retry"]', '[data-act="next"]']],
    ]) {
      await page.evaluate((x) => window.stage3.jump(x), id);
      await page.waitForTimeout(id.endsWith('gap1') ? 900 : 450);
      const out = await inside(sels);
      const tiny = await small();
      check(`${name}: ${id} is all on screen, with touch targets of 44px or more`, (await fits()) && !out && tiny.length === 0, out || tiny.join());
      await shot(page, `s3-layout-${name}-${id.replace(':', '-')}`);
    }
    await context.close();
  }

  // ---------------------------------------------------------------- keyboard, reduced motion
  console.log('\nKeyboard and reduced motion');
  {
    const { context, page } = await open(browser, { query: 'silent=1&speed=8&fakeMic=1' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const focused = () => page.evaluate(() => document.activeElement?.dataset.act || (document.activeElement?.dataset.tick != null ? `tick${document.activeElement.dataset.tick}` : document.activeElement?.tagName));
    const tabTo = async (want) => {
      for (let i = 0; i < 30; i++) {
        if ((await focused()) === want) return true;
        await page.keyboard.press('Tab');
      }
      return false;
    };
    check('Listen has focus on load', (await focused()) === 'listen');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.activeElement?.dataset.act === 'start' && !document.activeElement.disabled, null, { timeout: 30000 });
    await page.keyboard.press('Enter');
    await phase(page, 'TEACH');
    await page.keyboard.press('Enter');
    let ok = true;
    for (const c of CALLS) {
      await phase(page, 'SETUP');
      ok = ok && (await focused()) === 'start-call';
      await page.keyboard.press('Enter');
      for (const g of ['GAP_1', 'GAP_2']) {
        await phase(page, g);
        await live(page);
        if (c.id === 'clinic' && g === 'GAP_1') {
          check('Done has focus when the turn opens', (await focused()) === 'gap-done');
          check('reduced motion: the ring still shows the time', /· \d$/.test(await text(page, '.s3-micline span')));
        }
        await page.keyboard.press('Enter');
      }
      await phase(page, 'REVIEW_OWN');
      ok = ok && (await tabTo('review-next'));
      await page.keyboard.press('Enter');
      await phase(page, 'REVIEW_MODEL');
      ok = ok && (await tabTo('review-next'));
      await page.keyboard.press('Enter');
      await phase(page, 'SELF_CHECK');
      ok = ok && (await tabTo('tick0'));
      await page.keyboard.press('Space');
      if (c.id === 'clinic') check('Space ticks a box, and focus stays on it', (await st(page)).selfCheck[0] === true && (await focused()) === 'tick0');
      ok = ok && (await tabTo('next'));
      await page.keyboard.press('Enter');
    }
    await phase(page, 'COMPLETE');
    check('whole stage finished by keyboard with reduced motion on', ok);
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

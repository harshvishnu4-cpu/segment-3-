// Browser acceptance test for Stage 2. Serve the repository root, then:
//   node segment-7/stage-2/tests/browser.mjs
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
const BASE = process.env.BASE || 'http://localhost:5173/segment-7/stage-2';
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
const st = (p) => p.evaluate(() => window.stage2.getState());
const phase = (p, v, timeout = 30000) => p.waitForFunction((x) => [].concat(x).includes(window.stage2.getState().phase), v, { timeout });
const shot = (p, n) => (SHOTS ? p.screenshot({ path: `${SHOTS}/${n}.png` }) : null);
const text = (p, sel) => p.textContent(sel);
const twice = (p, sel) => p.evaluate((s) => { const el = document.querySelector(s); el.click(); el.click(); }, sel);

async function open(browser, { query = 'silent=1&speed=8', viewport = { width: 1280, height: 800 }, mic = true } = {}) {
  const context = await browser.newContext({ viewport, permissions: mic ? ['microphone'] : [] });
  // count how many sounds play at once
  await context.addInitScript(() => {
    window.__audio = { now: 0, max: 0, started: [] };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!this.__seen) {
        this.__seen = true;
        this.addEventListener('playing', () => { window.__audio.now++; window.__audio.max = Math.max(window.__audio.max, window.__audio.now); window.__audio.started.push(this.src.split('/assets/audio/')[1]); });
        const off = () => { if (window.__audio.now > 0) window.__audio.now--; };
        this.addEventListener('pause', off);
        this.addEventListener('ended', () => {});
      }
      return play.call(this);
    };
  });
  const page = await context.newPage();
  const log = { errors: [], requests: [] };
  page.on('console', (m) => m.type() === 'error' && log.errors.push(m.text()));
  page.on('pageerror', (e) => log.errors.push(String(e)));
  page.on('response', (r) => r.status() >= 400 && log.errors.push(`${r.status()} ${r.url()}`));
  page.on('request', (r) => log.requests.push({ url: r.url(), method: r.method() }));
  await page.goto(`${BASE}/index.html?${query}`);
  await page.waitForFunction(() => window.stage2);
  return { context, page, log };
}
async function toFirstPlace(page) {
  await page.click('[data-act="listen"]');
  await page.waitForSelector('[data-act="start"]:not([disabled])', { timeout: 30000 });
  await page.click('[data-act="start"]');
  await phase(page, 'TEACH');
  await page.click('[data-act="continue"]');
}
/** From the start of a place to its question. how: 'record' | 'skip' | 'said'. */
async function toCheck(page, how = 'record') {
  await phase(page, 'ASK_READY');
  if (how === 'skip') await page.click('[data-act="skip"]');
  else {
    await page.click('[data-act="ask"]');
    if (how === 'said') {
      await phase(page, 'MIC_FALLBACK');
      await page.click('[data-act="self-asked"]');
    } else {
      await phase(page, 'RECORDING');
      await page.waitForTimeout(300);
      await page.click('[data-act="done"]');
    }
  }
  await phase(page, 'SLOW_READY');
  await page.click('[data-act="continue"]');
  await phase(page, 'CHECK_READY');
}

const PLACES = [
  { id: 'chemist', q: 'How many days?', opts: ['3', '5', '7'], right: '5', ok: 'Yes, five days.', wrong: { 3: 'Listen to the slow version again. Count the days.', 7: 'Listen to the slow version again. Count the days.' }, why: 'The chemist said “for five days”, so the answer is 5.', phrase: 'Sorry, how many days?' },
  { id: 'bus', q: 'Which bus?', opts: ['12', '21', '31'], right: '21', ok: 'Yes, bus 21.', wrong: { 12: 'Not 12. The numbers are swapped. Listen again.', 31: "Listen for 'twenty-one'." }, why: 'Twenty-one means 21, not 12 or 31.', phrase: 'Sorry, which bus?' },
  { id: 'bank', q: 'Which counter?', opts: ['4', '14', '40'], right: '4', ok: 'Yes, counter four.', wrong: { 14: 'Four, not fourteen or forty. Listen to the end of the number.', 40: 'Four, not fourteen or forty. Listen to the end of the number.' }, why: 'The clerk said counter four, so choose 4.', phrase: 'Sorry, which counter?' },
  { id: 'railway', q: 'Which platform?', opts: ['3', '4', '13'], right: '3', ok: 'Yes, platform three.', wrong: { 4: 'Four-forty is the time. Which platform?', 13: 'Three, not thirteen. Listen again.' }, why: 'Three is the platform number; four-forty is the time.', phrase: 'Sorry, which platform?' },
];

const browser = await chromium.launch({ channel: 'chrome', args: FAKE });
try {
  // ---------------------------------------------------------------- normal path, all four places
  console.log('\nNormal path: record, answer correctly');
  {
    const { context, page, log } = await open(browser);
    check('opens on the title', (await text(page, '.title')) === 'Ask Before You Guess');
    check('Start is not offered before the narration', (await page.locator('[data-act="start"]').count()) === 0);
    check('no dots on the opening screen', await page.locator('.s2-dots').isHidden());
    await shot(page, 's2-01-intro');
    await page.click('[data-act="listen"]');
    check('Start is disabled while the narration plays', await page.isDisabled('[data-act="start"]'));
    await page.waitForSelector('[data-act="start"]:not([disabled])');
    await page.click('[data-act="start"]');
    await phase(page, 'TEACH');
    const teach = await page.locator('.s2-teach__text b').allTextContents();
    check('teaching card shows the three ways to ask', teach.join('|') === 'Sorry, could you say that again, please?|Could you speak slowly, please?|Sorry, how many days? / which bus? / which counter?', teach.join('|'));
    await page.waitForTimeout(700);
    await shot(page, 's2-02-teach');
    await page.click('[data-act="continue"]');

    for (const [i, pl] of PLACES.entries()) {
      await phase(page, ['FAST_READY', 'FAST_PLAYING']);
      let s = await st(page);
      check(`${pl.id}: is place ${i + 1}`, s.scene === pl.id && s.sceneIndex === i);
      check(`${pl.id}: slow is locked at first`, !s.slowUnlocked && (await page.locator('[data-act="replay-slow"], [data-act="continue"]').count()) === 0);
      check(`${pl.id}: the fast words are not shown`, await page.locator('.subs').isHidden());
      await phase(page, 'ASK_READY');
      check(`${pl.id}: fast cannot be replayed`, (await page.locator('[data-act="play-fast"]').count()) === 0 && (await st(page)).fastPlayed);
      const phr = await page.locator('.s2-phrases span').allTextContents();
      check(`${pl.id}: three phrases, the third fits the place`, phr.length === 3 && phr[0] === 'Sorry, could you say that again, please?' && phr[1] === 'Could you speak slowly, please?' && phr[2] === pl.phrase, phr.join('|'));
      check(`${pl.id}: Skip is offered before recording`, (await page.locator('[data-act="skip"]').count()) === 1);
      if (i === 0) await shot(page, 's2-04-ask');
      await twice(page, '[data-act="ask"]');
      await phase(page, 'RECORDING');
      check(`${pl.id}: microphone is open while recording`, (await st(page)).micActive);
      check(`${pl.id}: phrases stay on screen while recording`, (await page.locator('.s2-phrases li').count()) === 3);
      if (i === 0) { await page.waitForTimeout(900); await shot(page, 's2-05-recording'); }
      await twice(page, '[data-act="done"]');
      await phase(page, ['ASK_FEEDBACK', 'SLOW_PLAYING', 'SLOW_READY']);
      await page.waitForFunction(() => !window.stage2.getState().micActive, null, { timeout: 5000 });
      check(`${pl.id}: microphone is released after Done`, true);
      await phase(page, 'SLOW_READY');
      check(`${pl.id}: slow can be replayed`, (await page.locator('[data-act="replay-slow"]').count()) === 1);
      if (i === 0) await shot(page, 's2-06-slow');
      await page.click('[data-act="replay-slow"]');
      await page.click('[data-act="continue"]');
      await phase(page, 'CHECK_READY');
      check(`${pl.id}: question is exact`, (await text(page, '.question')) === pl.q);
      check(`${pl.id}: options are exact`, (await page.locator('.s2-num b').allTextContents()).join() === pl.opts.join());
      check(`${pl.id}: nothing is marked before answering`, (await page.locator('.s2-num.is-right, .s2-num.is-answer, .s2-num.is-wrong').count()) === 0 && (await page.locator('.feedback').count()) === 0);
      check(`${pl.id}: Next is disabled before answering`, await page.isDisabled('[data-act="next"]'));
      check(`${pl.id}: slow replay stays on the question screen`, await page.isEnabled('[data-act="replay-slow"]'));
      if (i === 0) await shot(page, 's2-07-check');
      await twice(page, `.s2-num[data-value="${pl.right}"]`);
      await phase(page, 'NEXT_READY');
      check(`${pl.id}: correct feedback is exact`, (await text(page, '.feedback span')) === pl.ok);
      check(`${pl.id}: the right card is labelled, not only coloured`, (await text(page, '.s2-num.is-right small')).includes('Correct'));
      s = await st(page);
      check(`${pl.id}: one dot filled for it`, s.completedScenes.length === i + 1 && (await page.locator('.s2-dots .is-done').count()) === i + 1);
      check(`${pl.id}: the rehearsal clip is not kept`, s.clips === 0);
      if (i === 1) await shot(page, 's2-11-bus-correct');
      if (i === 3) {
        await page.evaluate(() => { window.__done = 0; window.addEventListener('activityComplete', () => window.__done++); });
      }
      await twice(page, '[data-act="next"]');
    }
    await phase(page, 'COMPLETE');
    await shot(page, 's2-19-complete');
    const done = await page.evaluate(() => ({ n: window.__done, saved: JSON.parse(localStorage.getItem('segment7.progress') || '{}') }));
    check('completion is reported once', done.n === 1);
    check('the learning path is told Stage 2 is done', done.saved.stage2 === 'done');
    check('completion words are shown', (await text(page, '.card')).includes('You practised asking instead of guessing.'));
    check('all four dots are filled', (await page.locator('.s2-dots .is-done').count()) === 4);
    check('double taps never skipped a place', (await st(page)).attemptId === 5);
    check('microphone is off at the end', !(await st(page)).micActive);
    await page.click('[data-act="exit"]');
    await page.waitForURL(/segment-7\/path\.html/);
    check('Continue returns to the learning path', true);
    const foreign = log.requests.filter((r) => !r.url.startsWith(ORIGIN) && !r.url.startsWith('blob:') && !r.url.startsWith('data:'));
    check('no request leaves this site', foreign.length === 0, foreign.map((r) => r.url).join());
    check('nothing is uploaded (GET only)', log.requests.every((r) => r.method === 'GET'));
    check('no console errors or missing files', log.errors.length === 0, log.errors.join(' | '));
    await context.close();
  }

  // ---------------------------------------------------------------- wrong twice, every distractor
  console.log('\nWrong answers: hint, then explanation');
  {
    const { context, page } = await open(browser);
    await toFirstPlace(page);
    for (const pl of PLACES) {
      await toCheck(page, 'skip');
      const [w1, w2] = pl.opts.filter((o) => o !== pl.right);
      await twice(page, `.s2-num[data-value="${w1}"]`);
      check(`${pl.id}: answers are locked while feedback plays`, await page.isDisabled(`.s2-num[data-value="${pl.right}"]`) || (await st(page)).phase === 'CHECK_READY');
      await phase(page, 'CHECK_READY');
      check(`${pl.id}: wrong ${w1} gives its hint`, (await text(page, '.feedback span')) === pl.wrong[w1], await text(page, '.feedback span'));
      check(`${pl.id}: the first wrong answer does not reveal the right one`, (await page.locator('.s2-num.is-answer, .s2-num.is-right').count()) === 0 && (await st(page)).wrongCount === 1);
      check(`${pl.id}: Next is still closed, slow replay is open`, (await page.isDisabled('[data-act="next"]')) && (await page.isEnabled('[data-act="replay-slow"]')));
      if (pl.id === 'bus') await shot(page, 's2-wrong-hint');
      await page.click(`.s2-num[data-value="${w2}"]`);
      await phase(page, 'NEXT_READY');
      const fb = await text(page, '.feedback span');
      check(`${pl.id}: second wrong reveals the answer and reason`, fb === `The answer is ${pl.right}. ${pl.why}`, fb);
      check(`${pl.id}: the answer card is labelled`, (await text(page, '.s2-num.is-answer small')).includes('Answer'));
      if (pl.id === 'railway') await shot(page, 's2-explained');
      await page.click('[data-act="next"]');
    }
    await phase(page, 'COMPLETE');
    check('wrong twice everywhere still reaches the end', (await st(page)).completedScenes.length === 4);
    await page.click('[data-act="replay"]');
    const s = await st(page);
    check('Replay starts the stage again', s.phase === 'INTRO' && s.completedScenes.length === 0);
    await context.close();
  }

  // ---------------------------------------------------------------- skip, cancel, cap, hidden page
  console.log('\nSkip, Cancel, the eight-second cap');
  {
    const { context, page } = await open(browser);
    await toFirstPlace(page);
    await phase(page, 'ASK_READY');
    await page.click('[data-act="skip"]');
    await phase(page, 'SKIP_FEEDBACK');
    check('Skip feedback is exact', (await text(page, '.feedback span')) === 'Guessing is risky. Try asking.');
    await phase(page, 'SLOW_READY');
    check('Skip still unlocks the slow version', (await st(page)).slowUnlocked);
    await page.click('[data-act="continue"]');
    await page.click('.s2-num[data-value="5"]');
    await phase(page, 'NEXT_READY');
    await page.click('[data-act="next"]');

    await phase(page, 'ASK_READY');
    await page.click('[data-act="ask"]');
    await phase(page, 'RECORDING');
    await page.click('[data-act="cancel"]');
    await phase(page, 'ASK_READY');
    let s = await st(page);
    check('Cancel returns to Ask, counts as nothing, closes the microphone', !s.slowUnlocked && !s.micActive && s.asked === null);
    await page.click('[data-act="ask"]');
    await phase(page, 'RECORDING');
    const t0 = Date.now();
    await page.waitForTimeout(2000);
    check('the recording counts down', /Recording · [5-7]/.test(await text(page, '.mic-status')), await text(page, '.mic-status'));
    await phase(page, ['ASK_FEEDBACK', 'SLOW_PLAYING', 'SLOW_READY'], 9000);
    const took = Date.now() - t0;
    check('recording stops by itself at eight seconds', took > 7300 && took < 9500, `${took} ms`);
    check('asking feedback is exact', (await st(page)).asked === 'recorded');
    await phase(page, 'SLOW_READY');
    check('microphone released after the cap', !(await st(page)).micActive);
    await page.click('[data-act="continue"]');
    await page.click('.s2-num[data-value="21"]');
    await phase(page, 'NEXT_READY');
    await page.click('[data-act="next"]');

    // hidden page while recording
    await phase(page, 'ASK_READY');
    await page.click('[data-act="ask"]');
    await phase(page, 'RECORDING');
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForFunction(() => { const x = window.stage2.getState(); return x.paused && !x.micActive && x.phase === 'ASK_READY'; }, null, { timeout: 5000 });
    check('hiding the page stops the recording and pauses', (await page.locator('.pause').count()) === 1);
    const left = (await st(page)).remainingMs;
    await page.waitForTimeout(800);
    check('the scene clock waits while paused', (await st(page)).remainingMs === left);
    await page.evaluate(() => Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }));
    await page.click('[data-act="resume"]');
    check('Continue resumes', !(await st(page)).paused);
    await context.close();
  }

  // ---------------------------------------------------------------- real sound: one voice at a time
  console.log('\nReal sound files');
  {
    const { context, page, log } = await open(browser, { query: '' });
    await page.click('[data-act="listen"]');
    await page.waitForFunction(() => window.__audio.started.includes('intro/narrator.mp3'), null, { timeout: 8000 });
    check('the narration is a real sound file', true);
    await page.waitForSelector('[data-act="start"]:not([disabled])', { timeout: 30000 });
    await page.click('[data-act="start"]');
    await page.click('[data-value="again"]');
    await page.click('[data-value="slowly"]');
    await page.waitForFunction(() => window.__audio.started.includes('teaching/slowly.mp3'), null, { timeout: 8000 });
    check('teaching bubbles play their example', true);
    await page.click('[data-act="continue"]');
    await phase(page, 'FAST_PLAYING', 10000);
    check('the fast words stay hidden when there is sound', await page.locator('.subs').isHidden());
    await shot(page, 's2-03-fast');
    await page.click('[data-act="cc"]');
    check('the text button shows the words on request', (await text(page, '.subs')).includes('Take one after breakfast'));
    await page.click('[data-act="cc"]');
    await phase(page, 'ASK_READY', 15000);
    await page.click('[data-act="ask"]');
    await phase(page, 'RECORDING');
    await page.click('[data-act="done"]');
    await phase(page, 'ASK_FEEDBACK');
    check('asking feedback is exact', (await text(page, '.feedback span')) === 'Good. You asked, and now you will hear it slowly.');
    await phase(page, 'SLOW_READY', 20000);
    await page.click('[data-act="replay-slow"]');
    await page.click('[data-act="replay-slow"]');
    await page.waitForTimeout(600);
    await page.click('[data-act="continue"]');
    await page.click('.s2-num[data-value="3"]');
    await phase(page, 'CHECK_READY', 15000);
    await page.click('.s2-num[data-value="5"]');
    await phase(page, 'NEXT_READY', 15000);
    const a = await page.evaluate(() => window.__audio);
    check('fast and slow are separate recordings', a.started.includes('chemist/fast.mp3') && a.started.includes('chemist/slow.mp3'));
    check('the fast clip played exactly once', a.started.filter((x) => x === 'chemist/fast.mp3').length === 1);
    check('never more than one sound at a time', a.max === 1, `max ${a.max}`);
    check('no console errors with real sound', log.errors.length === 0, log.errors.join(' | '));
    await context.close();
  }

  // ---------------------------------------------------------------- time limit
  console.log('\nTime limit for one place');
  {
    const { context, page } = await open(browser, { query: 'limit=7000' }); // real sound, so the limit lands mid-clip
    await toFirstPlace(page);
    await phase(page, 'FAST_PLAYING', 10000);
    await phase(page, 'TIMEOUT', 15000);
    await shot(page, 's2-timeout');
    let s = await st(page);
    check('time runs out during the audio: restart prompt', (await text(page, '.lead')).includes('Time ran out for this place'));
    const before = s.attemptId;
    await page.waitForTimeout(6000); // the old clip would have ended by now
    s = await st(page);
    check('a clip that ends after the timeout advances nothing', s.phase === 'TIMEOUT' && s.attemptId === before && !s.audioPlaying);
    await page.click('[data-act="restart"]');
    await phase(page, 'FAST_PLAYING', 10000);
    s = await st(page);
    check('the same place restarts and fast plays again', s.scene === 'chemist' && s.fastPlayed && s.wrongCount === 0);
    await context.close();
  }
  {
    const { context, page } = await open(browser, { query: 'silent=1&speed=8&limit=5000' });
    await toFirstPlace(page);
    await toCheck(page, 'skip');
    await page.click('.s2-num[data-value="5"]');
    await phase(page, 'NEXT_READY');
    await page.waitForTimeout(5500);
    check('a finished place does not time out', (await st(page)).phase === 'NEXT_READY');
    await page.click('[data-act="next"]');
    await phase(page, 'ASK_READY');
    await page.click('[data-act="ask"]');
    await phase(page, 'RECORDING');
    await phase(page, 'TIMEOUT', 9000);
    await page.waitForFunction(() => !window.stage2.getState().micActive, null, { timeout: 4000 });
    let s = await st(page);
    check('time runs out while recording: microphone closed, clip dropped', !s.micActive && s.clips === 0);
    check('the earlier place stays done', s.completedScenes.join() === 'chemist' && (await page.locator('.s2-dots .is-done').count()) === 1);
    await page.click('[data-act="restart"]');
    await phase(page, ['FAST_READY', 'FAST_PLAYING', 'ASK_READY']);
    s = await st(page);
    check('only the bus restarts', s.scene === 'bus' && s.wrongCount === 0 && !s.slowUnlocked);
    await context.close();
  }

  // ---------------------------------------------------------------- microphone refused
  console.log('\nMicrophone refused');
  {
    const plain = await chromium.launch({ channel: 'chrome' });
    const { context, page, log } = await open(plain, { mic: false });
    await toFirstPlace(page);
    await phase(page, 'ASK_READY');
    await page.click('[data-act="ask"]');
    await phase(page, 'MIC_FALLBACK');
    await shot(page, 's2-mic-fallback');
    check('refused: "You can say it aloud without recording."', (await text(page, '.s2-card')).includes('You can say it aloud without recording.'));
    check('refused: "I’ve asked" and Skip are offered', (await page.locator('[data-act="self-asked"]').count()) === 1 && (await page.locator('[data-act="skip"]').count()) === 1);
    await page.click('[data-act="self-asked"]');
    await phase(page, 'SLOW_READY');
    const s = await st(page);
    check('refused: saying it aloud unlocks slow, with no recording claimed', s.slowUnlocked && s.asked === 'said' && s.clips === 0);
    await page.click('[data-act="continue"]');
    await page.click('.s2-num[data-value="5"]');
    await phase(page, 'NEXT_READY');
    await page.click('[data-act="next"]');
    for (const pl of PLACES.slice(1)) {
      await toCheck(page, 'said');
      await page.click(`.s2-num[data-value="${pl.right}"]`);
      await phase(page, 'NEXT_READY');
      await page.click('[data-act="next"]');
    }
    await phase(page, 'COMPLETE');
    check('refused: the stage can be finished', true);
    check('refused: no console errors', log.errors.length === 0, log.errors.join(' | '));
    await context.close();
    await plain.close();
  }

  // ---------------------------------------------------------------- layout
  console.log('\nLayout');
  for (const [name, viewport] of [['1280x720', { width: 1280, height: 720 }], ['1920x1080', { width: 1920, height: 1080 }], ['tablet-1024x768', { width: 1024, height: 768 }], ['phone-landscape-844x390', { width: 844, height: 390 }], ['phone-portrait-390x844', { width: 390, height: 844 }]]) {
    const { context, page } = await open(browser, { viewport });
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight);
    const inside = async (sel) => {
      const r = await page.locator(sel).first().boundingBox();
      return r && r.x >= -1 && r.y >= -1 && r.x + r.width <= viewport.width + 1 && r.y + r.height <= viewport.height + 1;
    };
    const small = () => page.evaluate(() => [...document.querySelectorAll('.dock button, .sheet button, .hud-btn')].filter((el) => el.offsetParent && (el.offsetWidth < 44 || el.offsetHeight < 44)).map((el) => el.dataset.act));
    check(`${name}: opening fits`, (await fits()) && (await inside('.card')));
    await toFirstPlace(page);
    await phase(page, 'ASK_READY');
    await page.waitForTimeout(250);
    check(`${name}: Ask screen is on screen`, (await fits()) && (await inside('.s2-card')));
    let tiny = await small();
    check(`${name}: Ask touch targets are at least 44px`, tiny.length === 0, tiny.join());
    await shot(page, `s2-layout-${name}-ask`);
    await page.click('[data-act="skip"]');
    await phase(page, 'SLOW_READY');
    await page.click('[data-act="continue"]');
    await page.click('.s2-num[data-value="3"]');
    await phase(page, 'CHECK_READY');
    await page.waitForTimeout(250);
    check(`${name}: question screen is on screen`, (await fits()) && (await inside('.s2-card')));
    tiny = await small();
    check(`${name}: question touch targets are at least 44px`, tiny.length === 0, tiny.join());
    await shot(page, `s2-layout-${name}-check`);
    await context.close();
  }

  // ---------------------------------------------------------------- keyboard, reduced motion
  console.log('\nKeyboard and reduced motion');
  {
    const { context, page } = await open(browser, { query: 'silent=1&speed=8&fakeMic=1' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const focused = () => page.evaluate(() => document.activeElement?.dataset.act || document.activeElement?.className);
    check('Listen has focus on load', (await focused()) === 'listen');
    await page.keyboard.press('Enter');
    await page.waitForSelector('[data-act="start"]:not([disabled])');
    await page.waitForFunction(() => document.activeElement?.dataset.act === 'start');
    await page.keyboard.press('Enter');
    await phase(page, 'TEACH');
    await page.keyboard.press('Enter');
    for (const pl of PLACES) {
      await phase(page, 'ASK_READY');
      if (pl.id === 'chemist') check('the microphone has focus on the Ask screen', (await focused()) === 'ask');
      await page.keyboard.press('Enter');
      await phase(page, 'RECORDING');
      await page.keyboard.press('Enter'); // Done
      await phase(page, 'SLOW_READY');
      await page.keyboard.press('Enter'); // Continue
      await phase(page, 'CHECK_READY');
      const i = pl.opts.indexOf(pl.right);
      for (let k = 0; k < i; k++) await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
      await phase(page, 'NEXT_READY');
      await page.waitForFunction(() => document.activeElement?.dataset.act === 'next');
      await page.keyboard.press('Enter');
    }
    await phase(page, 'COMPLETE');
    check('whole stage finished by keyboard with reduced motion on', true);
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

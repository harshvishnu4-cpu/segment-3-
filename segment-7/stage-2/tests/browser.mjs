// Browser acceptance test for Stage 2. Serve the repository root, then:
//   node segment-7/stage-2/tests/browser.mjs
//   BASE=http://localhost:5182/segment-7/stage-2 SHOTS=/some/folder node segment-7/stage-2/tests/browser.mjs
// Needs Google Chrome and playwright-core. Chrome's fake microphone is used,
// so MediaRecorder really runs, but this proves nothing about real hardware.
//
// The stage uses the shared lesson layout (shared/lesson): the header holds the
// dots, Hint, Pause, Listen and the stage timer; the instruction panel and the
// feedback bar are the kit's; screens move on by themselves (no Continue/Next).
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
const shot = (p, n) => (SHOTS ? p.screenshot({ path: `${SHOTS}/${n}.png` }) : null);
const text = (p, sel) => p.textContent(sel);
const count = (p, sel) => p.locator(sel).count();
const twice = (p, sel) => p.evaluate((s) => { const el = document.querySelector(s); el.click(); el.click(); }, sel);
const focused = (p) => p.evaluate(() => document.activeElement?.dataset.act || document.activeElement?.className || '');

/** Everything a check needs, read in one go (so a screen that moves on by itself cannot change halfway). */
function snapInPage() {
  window.__snap = () => {
    const st = window.stage2?.getState();
    if (!st) return null;
    const q = (s) => document.querySelector(s);
    const title = q('.lk-fb__text b')?.textContent || '';
    const instr = q('.lk-instr');
    return {
      ...st,
      fbKind: q('.lk-fb')?.dataset.kind || null,
      fbTitle: title,
      fbText: (q('.lk-fb__text')?.textContent || '').slice(title.length),
      instr: instr && !instr.hidden ? instr.textContent.trim() : null,
      hintBtn: !!q('.lk-hint') && !q('.lk-hint').hidden,
      listenOn: !!q('.lk-listen') && !q('.lk-listen').disabled,
      dots: [...document.querySelectorAll('.lk-dots li')].map((li) => li.className || '-').join(','),
      layout: q('.s2')?.dataset.layout,
      nums: [...document.querySelectorAll('.s2-num')].map((b) => ({ v: b.dataset.value, cls: b.className.replace('s2-num', '').trim(), tag: b.querySelector('small').textContent, off: b.disabled })),
      slowOn: !!q('.s2-slow') && !q('.s2-slow').disabled,
      hinted: !!q('.s2-slow.is-hinted'),
      modal: q('.lk-modal') && !q('.lk-modal').hidden ? q('.lk-modal__title')?.textContent : null,
    };
  };
}
const snap = (p) => p.evaluate(() => window.__snap());
/** Waits until the phase is one of these (and the extra test passes), and returns the snapshot taken at that moment. */
async function until(p, phases, { timeout = 20000, where = null } = {}) {
  const h = await p.waitForFunction(
    ([ph, w]) => {
      const s = window.__snap();
      if (!s || ![].concat(ph).includes(s.phase)) return '';
      if (w && !new Function('s', `return (${w})`)(s)) return '';
      return JSON.stringify(s);
    },
    [phases, where],
    { timeout },
  );
  return JSON.parse(await h.jsonValue());
}

async function open(browser, { query = 'silent=1&speed=8', viewport = { width: 1440, height: 900 }, mic = true } = {}) {
  const context = await browser.newContext({ viewport, permissions: mic ? ['microphone'] : [] });
  // count how many sounds play at once, and completion events
  await context.addInitScript(() => {
    window.__audio = { now: 0, max: 0, started: [] };
    window.__done = 0;
    window.addEventListener('activityComplete', () => window.__done++);
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!this.__seen) {
        this.__seen = true;
        this.addEventListener('playing', () => { window.__audio.now++; window.__audio.max = Math.max(window.__audio.max, window.__audio.now); window.__audio.started.push(this.src.split('/assets/audio/')[1]); });
        this.addEventListener('pause', () => { if (window.__audio.now > 0) window.__audio.now--; });
      }
      return play.call(this);
    };
  });
  await context.addInitScript(snapInPage);
  const page = await context.newPage();
  const log = { errors: [], requests: [] };
  page.on('console', (m) => m.type() === 'error' && log.errors.push(m.text()));
  page.on('pageerror', (e) => log.errors.push(String(e)));
  page.on('response', (r) => r.status() >= 400 && log.errors.push(`${r.status()} ${r.url()}`));
  page.on('request', (r) => log.requests.push({ url: r.url(), method: r.method() }));
  // python3 -m http.server keeps a backlog of five connections; under a burst of
  // module and audio requests it can reset one. Such a load is tried once more.
  for (let tries = 1; ; tries++) {
    await page.goto(`${BASE}/index.html?${query}`);
    try {
      await page.waitForFunction(() => !!window.stage2 && !!window.__snap, null, { timeout: 15000 });
      break;
    } catch {
      const reset = log.errors.some((e) => /ERR_CONNECTION_RESET|ERR_SOCKET_NOT_CONNECTED|ERR_EMPTY_RESPONSE/.test(e));
      if (!reset || tries >= 3) throw new Error(`the stage did not start (${query}): ${log.errors.join(' | ') || 'no error logged'}`);
      console.log(`  (the server reset a connection; loading the page again)`);
      log.errors.length = 0;
      log.requests.length = 0;
    }
  }
  return { context, page, log };
}
/** From the title card to the first Ask screen: one tap on Start, the rest comes by itself. */
async function toFirstAsk(page) {
  await page.click('[data-act="start"]');
  return until(page, 'ASK_READY', { timeout: 30000 });
}
/** From an Ask screen to the question. how: 'record' | 'skip' | 'said'. */
async function toCheck(page, how = 'record') {
  await until(page, 'ASK_READY');
  if (how === 'skip') await page.click('[data-act="skip"]');
  else {
    await page.click('[data-act="ask"]');
    if (how === 'said') {
      await until(page, 'MIC_FALLBACK');
      await page.click('[data-act="self-asked"]');
    } else {
      await until(page, 'RECORDING');
      await page.waitForTimeout(300);
      await page.click('[data-act="done"]');
    }
  }
  return until(page, 'CHECK_READY'); // by itself, after the slow line
}
const modalButton = (p, label) => p.click(`.lk-modal .lk-btn:text-is("${label}")`);

const PLACES = [
  { id: 'chemist', who: 'pharmacist', q: 'How many days?', opts: ['3', '5', '7'], right: '5', ok: 'Five days.', wrong: { 3: 'Listen to the slow version again. Count the days.', 7: 'Listen to the slow version again. Count the days.' }, why: 'The chemist said “for five days”, so the answer is 5.', phrase: 'Sorry, how many days?', hint: 'Listen to the end of the slow line: “For … days.” Count the days.', secret: /five|\b5\b/i },
  { id: 'bus', who: 'conductor', q: 'Which bus?', opts: ['12', '21', '31'], right: '21', ok: 'Bus 21.', wrong: { 12: 'Not 12. The numbers are swapped. Listen again.', 31: "Listen for 'twenty-one'." }, why: 'Twenty-one means 21, not 12 or 31.', phrase: 'Sorry, which bus?', hint: 'Listen for the number just after “Take bus”.', secret: /twenty-one|\b21\b/i },
  { id: 'bank', who: 'clerk', q: 'Which counter?', opts: ['4', '14', '40'], right: '4', ok: 'Counter four.', wrong: { 14: 'Four, not fourteen or forty. Listen to the end of the number.', 40: 'Four, not fourteen or forty. Listen to the end of the number.' }, why: 'The clerk said counter four, so choose 4.', phrase: 'Sorry, which counter?', hint: 'Listen for the number just after “Go to counter”.', secret: /\bfour\b|\b4\b/i },
  { id: 'railway', who: 'enquiry clerk', q: 'Which platform?', opts: ['3', '4', '13'], right: '3', ok: 'Platform three.', wrong: { 4: 'Four-forty is the time. Which platform?', 13: 'Three, not thirteen. Listen again.' }, why: 'Three is the platform number; four-forty is the time.', phrase: 'Sorry, which platform?', hint: 'Listen for the number just after “Platform”. The other number is a time.', secret: /\bthree\b|\b3\b/i },
];
const dotsAt = (i, done) => [0, 1, 2, 3].map((k) => (k === i ? 'is-current' : k < done ? 'is-done' : '-')).join(',');

const browser = await chromium.launch({ channel: 'chrome', args: FAKE });
try {
  // ---------------------------------------------------------------- normal path, all four places
  console.log('\nNormal path: record, answer correctly; every screen moves on by itself');
  {
    const { context, page, log } = await open(browser);
    let s = await snap(page);
    check('opens on the title card, with the title in the header', (await text(page, '.s2 .title')) === 'Ask Before You Guess' && (await text(page, '.lk-title')) === 'Ask Before You Guess');
    check('one Start button (sound needs a tap), and it has the focus', (await count(page, '[data-act="start"]')) === 1 && (await focused(page)) === 'start');
    check('no instruction, no feedback and Listen off before Start', s.instr === null && !s.fbKind && !s.listenOn);
    check('four dots in the header, none started', s.dots === '-,-,-,-');
    check('the stage timer waits during the opening (15:00)', !s.timerRunning && s.timeLeftS === 900, JSON.stringify([s.timerRunning, s.timeLeftS]));
    check('the old top bar, status chip, in-picture dots and speaker are gone', (await count(page, '.topbar, .tb-status, .s2-dots, [data-act="mute"], .timewarn')) === 0);
    await shot(page, 's2-01-intro');
    await page.click('[data-act="start"]');
    s = await snap(page);
    check('Start goes; the narration plays and Listen can replay it', s.intro === 'playing' && s.listenOn && (await page.locator('[data-act="start"]').isHidden()));
    s = await until(page, 'TEACH', { timeout: 30000 });
    const teach = await page.locator('.s2-teach__text b').allTextContents();
    check('the narration moves on by itself to the three ways to ask', teach.join('|') === 'Sorry, could you say that again, please?|Could you speak slowly, please?|Sorry, how many days? / which bus? / which counter?', teach.join('|'));
    check('no Continue or Next button anywhere', (await count(page, '[data-act="continue"], [data-act="next"]')) === 0);
    check('the timer still waits on the teaching card', !s.timerRunning);
    await page.waitForTimeout(150);
    await shot(page, 's2-02-teach');

    for (const [i, pl] of PLACES.entries()) {
      s = await until(page, ['FAST_READY', 'FAST_PLAYING']);
      check(`${pl.id}: comes by itself as place ${i + 1}`, s.scene === pl.id && s.sceneIndex === i);
      check(`${pl.id}: dots show the places done and this one`, s.dots === dotsAt(i, i), s.dots);
      check(`${pl.id}: the scene plays in its 16:9 frame, no instruction`, s.layout === 'scene' && s.instr === null);
      check(`${pl.id}: slow is locked at first`, !s.slowUnlocked && !s.listenOn);
      if (i === 0) {
        s = await until(page, ['FAST_READY', 'FAST_PLAYING', 'ASK_READY'], { where: 's.timerRunning' });
        check('the stage timer starts with the first place', s.timerRunning);
      }
      s = await until(page, 'ASK_READY');
      check(`${pl.id}: fast cannot be replayed`, s.fastPlayed && !s.listenOn && (await count(page, '[data-act="play-fast"]')) === 0);
      check(`${pl.id}: instruction says what to do`, s.instr === `Ask the ${pl.who} to say it again. Tap the microphone and speak.`, s.instr);
      check(`${pl.id}: picture left, ask controls right`, s.layout === 'cols' && (await page.locator('.s2-panel').isVisible()) && (await page.locator('.s2-visual').isVisible()));
      const phr = await page.locator('.s2-phrases li span:last-child').allTextContents();
      check(`${pl.id}: three phrases, the third fits the place`, phr.length === 3 && phr[0] === 'Sorry, could you say that again, please?' && phr[1] === 'Could you speak slowly, please?' && phr[2] === pl.phrase, phr.join('|'));
      check(`${pl.id}: Skip is offered before recording`, (await count(page, '[data-act="skip"]')) === 1);
      if (i === 0) {
        check('the microphone has the focus on the Ask screen', (await focused(page)) === 'ask');
        await shot(page, 's2-04-ask');
      }
      await twice(page, '[data-act="ask"]');
      s = await until(page, 'RECORDING');
      check(`${pl.id}: microphone is open while recording`, s.micActive);
      check(`${pl.id}: phrases stay; the instruction changes`, (await count(page, '.s2-phrases li')) === 3 && s.instr === 'Ask now. Tap Done when you have finished.', s.instr);
      if (i === 0) { await page.waitForTimeout(900); await shot(page, 's2-05-recording'); }
      await twice(page, '[data-act="done"]');
      s = await until(page, ['ASK_FEEDBACK', 'SLOW_PLAYING', 'SLOW_READY']);
      check(`${pl.id}: asking feedback in the bar`, s.fbKind === 'good' && s.fbTitle === 'Good.' && s.fbText === 'You asked, and now you will hear it slowly.', `${s.fbKind}|${s.fbTitle}|${s.fbText}`);
      await page.waitForFunction(() => !window.stage2.getState().micActive, null, { timeout: 5000 });
      check(`${pl.id}: microphone is released after Done`, true);
      s = await until(page, 'CHECK_READY');
      check(`${pl.id}: the question comes by itself after the slow line`, s.slowUnlocked && s.asked === 'recorded');
      check(`${pl.id}: instruction holds the question`, s.instr === `${pl.q} Choose the number you heard.`, s.instr);
      check(`${pl.id}: options are exact`, s.nums.map((n) => n.v).join() === pl.opts.join());
      check(`${pl.id}: nothing marked, the bar empty, no Hint`, s.nums.every((n) => !n.cls && !n.tag) && !s.fbKind && !s.hintBtn);
      check(`${pl.id}: slow replay is on the question screen (and in Listen)`, s.slowOn && s.listenOn);
      if (i === 0) await shot(page, 's2-07-check');
      await twice(page, `.s2-num[data-value="${pl.right}"]`);
      s = await until(page, ['CORRECT_FEEDBACK', 'NEXT_READY']);
      check(`${pl.id}: correct feedback in the bar, without "Yes"`, s.fbKind === 'good' && s.fbTitle === 'That’s it!' && s.fbText === pl.ok, `${s.fbTitle}|${s.fbText}`);
      const right = s.nums.find((n) => n.v === pl.right);
      check(`${pl.id}: the right card is labelled, not only coloured`, right.cls === 'is-right' && right.tag.includes('Correct'));
      check(`${pl.id}: one more dot filled`, s.completedScenes.length === i + 1 && s.dots === dotsAt(i, i + 1), s.dots);
      if (i === 1) await shot(page, 's2-11-bus-correct');
      s = await until(page, i < 3 ? ['FAST_READY', 'FAST_PLAYING', 'ASK_READY'] : 'COMPLETE');
      check(`${pl.id}: the next screen comes by itself; the rehearsal clip is not kept`, s.clips === 0);
    }
    const s2 = await snap(page);
    await shot(page, 's2-19-complete');
    const done = await page.evaluate(() => ({ n: window.__done, saved: JSON.parse(localStorage.getItem('segment7.progress') || '{}') }));
    check('completion is reported once', done.n === 1);
    check('the learning path is told Stage 2 is done', done.saved.stage2 === 'done');
    check('completion words are shown', (await text(page, '.s2 .card')).includes('You practised asking instead of guessing.'));
    check('all four dots are filled', s2.dots === 'is-done,is-done,is-done,is-done', s2.dots);
    check('double taps never skipped a place', s2.attemptId === 5);
    check('the timer stops at the end card', !s2.timerRunning && s2.timeLeftS < 900 && s2.timeLeftS > 0);
    check('microphone is off at the end', !s2.micActive);
    check('the end card keeps its ways out', (await count(page, '[data-act="exit"]')) === 1 && (await count(page, '[data-act="replay"]')) === 1);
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
  console.log('\nWrong answers: "Not quite" and Hint, then "Here it is"');
  {
    const { context, page } = await open(browser);
    await toFirstAsk(page);
    for (const pl of PLACES) {
      let s = await toCheck(page, 'skip');
      const [w1, w2] = pl.opts.filter((o) => o !== pl.right);
      await twice(page, `.s2-num[data-value="${w1}"]`);
      if (pl.id === 'bus') await page.click('.lk-hint'); // Hint while the "not quite" line is still playing
      s = await until(page, ['WRONG_HINT', 'CHECK_READY'], { where: 's.wrongCount === 1' });
      check(`${pl.id}: one wrong answer counted, even on a double tap`, s.wrongCount === 1 && s.nums.filter((n) => n.cls === 'is-wrong').length === 1);
      check(`${pl.id}: the first wrong does not reveal the right one`, !s.nums.some((n) => n.cls === 'is-right' || n.cls === 'is-answer') && !s.result);
      check(`${pl.id}: Hint appears after the first wrong answer`, s.hintBtn);
      if (pl.id !== 'bus') {
        check(`${pl.id}: wrong ${w1}: "Not quite" and its reason in the bar`, s.fbKind === 'fix' && s.fbTitle === 'Not quite' && s.fbText === pl.wrong[w1], `${s.fbTitle}|${s.fbText}`);
        s = await until(page, 'CHECK_READY');
        check(`${pl.id}: answers open again, slow replay open`, s.slowOn && s.nums.filter((n) => !n.off).length === 2);
        await page.click('.lk-hint');
      }
      s = await until(page, 'CHECK_READY', { where: 's.slowBusy' });
      check(`${pl.id}: Hint puts the hint in the bar`, s.fbKind === 'fix' && s.fbTitle === 'Hint' && s.fbText === pl.hint, `${s.fbTitle}|${s.fbText}`);
      check(`${pl.id}: Hint plays the slow line again and marks the slow speaker`, s.slowBusy && s.hinted);
      check(`${pl.id}: the hint does not give the answer away`, !pl.secret.test(pl.hint));
      if (pl.id === 'bus') await shot(page, 's2-09-hint');
      await page.click(`.s2-num[data-value="${w2}"]`);
      s = await until(page, ['FINAL_EXPLANATION', 'NEXT_READY']);
      check(`${pl.id}: second wrong: "Here it is", the answer and the reason`, s.fbKind === 'fix' && s.fbTitle === 'Here it is' && s.fbText === `The answer is ${pl.right}. ${pl.why}`, `${s.fbTitle}|${s.fbText}`);
      const ans = s.nums.find((n) => n.v === pl.right);
      check(`${pl.id}: the answer card is dashed green and labelled`, ans.cls === 'is-answer' && ans.tag.includes('Answer'));
      check(`${pl.id}: Hint goes once the answer is shown`, !s.hintBtn && !s.hinted);
      if (pl.id === 'railway') await shot(page, 's2-10-shown');
    }
    let s = await until(page, 'COMPLETE');
    check('wrong twice everywhere still reaches the end', s.completedScenes.length === 4);
    await page.click('[data-act="replay"]');
    s = await snap(page);
    check('Play again starts the whole stage again, narration first', s.phase === 'INTRO' && s.intro === 'playing' && s.completedScenes.length === 0 && s.dots === '-,-,-,-');
    check('Play again resets the timer', !s.timerRunning && s.timeLeftS === 900);
    await context.close();
  }

  // ---------------------------------------------------------------- skip, cancel, cap, pause, hidden page
  console.log('\nSkip, Cancel, the eight-second cap, Pause and a hidden page');
  {
    const { context, page } = await open(browser, { query: 'silent=1&speed=2' });
    await toFirstAsk(page);
    await page.click('[data-act="skip"]');
    let s = await until(page, ['SKIP_FEEDBACK', 'SLOW_PLAYING']);
    check('Skip feedback in the bar', s.fbKind === 'fix' && s.fbTitle === 'Guessing is risky.' && s.fbText === 'Try asking.', `${s.fbTitle}|${s.fbText}`);
    s = await until(page, 'SLOW_PLAYING');
    check('Skip still unlocks the slow version', s.slowUnlocked && s.asked === 'skipped');
    // Pause holds everything that would move on
    await page.click('.lk-pause');
    s = await snap(page);
    check('Pause opens the pop-up and stops the timer', s.paused && s.modal === 'Paused');
    const held = s.timeLeftS;
    const heldPhase = s.phase;
    await page.waitForTimeout(3000);
    s = await snap(page);
    check('while paused, the slow line and the move on wait', s.phase === heldPhase && s.timeLeftS === held, `${s.phase} ${s.timeLeftS}`);
    check('the pause pop-up offers Resume, Start again and the way back', (await page.locator('.lk-modal .lk-btn').allTextContents()).join('|') === 'Resume|Start again|Back to the learning path');
    await modalButton(page, 'Resume');
    s = await until(page, 'CHECK_READY');
    check('after Resume the question comes as before', !s.paused);
    await page.click('.lk-pause');
    await page.keyboard.press('Escape');
    check('Escape resumes', !(await snap(page)).paused);
    await page.click('.s2-num[data-value="5"]');

    await until(page, 'ASK_READY');
    await page.click('[data-act="ask"]');
    await until(page, 'RECORDING');
    await page.click('[data-act="cancel"]');
    s = await until(page, 'ASK_READY');
    check('Cancel returns to Ask, counts as nothing, closes the microphone', !s.slowUnlocked && !s.micActive && s.asked === null);
    await page.click('[data-act="ask"]');
    await until(page, 'RECORDING');
    const t0 = Date.now();
    await page.waitForTimeout(2000);
    check('the recording counts down', /Recording · [5-7]/.test(await text(page, '.s2-panel .mic-status')), await text(page, '.s2-panel .mic-status'));
    s = await until(page, ['ASK_FEEDBACK', 'SLOW_PLAYING', 'SLOW_READY', 'CHECK_READY'], { timeout: 9500 });
    const took = Date.now() - t0;
    check('recording stops by itself at eight seconds', took > 7300 && took < 9500, `${took} ms`);
    check('the capped recording counts as asking', s.asked === 'recorded');
    s = await until(page, 'CHECK_READY');
    check('microphone released after the cap', !s.micActive);
    await page.click('.s2-num[data-value="21"]');

    // hidden page while recording
    await until(page, 'ASK_READY');
    await page.click('[data-act="ask"]');
    await until(page, 'RECORDING');
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
    s = await until(page, 'ASK_READY', { where: 's.paused && !s.micActive', timeout: 5000 });
    check('hiding the page stops the recording and opens Pause', s.modal === 'Paused');
    const left = s.timeLeftS;
    await page.waitForTimeout(1300);
    check('the stage timer waits while paused', (await snap(page)).timeLeftS === left);
    await page.evaluate(() => Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }));
    await modalButton(page, 'Resume');
    await page.waitForTimeout(1300);
    s = await snap(page);
    check('Resume carries on, and the timer runs again', !s.paused && s.timerRunning && s.timeLeftS < left, `${s.timeLeftS} vs ${left}`);
    await context.close();
  }

  // ---------------------------------------------------------------- real sound: one voice at a time
  console.log('\nReal sound files');
  {
    const { context, page, log } = await open(browser, { query: '' });
    await page.click('[data-act="start"]');
    await page.waitForFunction(() => window.__audio.started.includes('intro/narrator.mp3'), null, { timeout: 8000 });
    check('the narration is a real sound file', true);
    await until(page, 'TEACH', { timeout: 30000 });
    await page.waitForFunction(() => window.__audio.started.includes('teaching/detail.mp3'), null, { timeout: 20000 });
    const order = (await page.evaluate(() => window.__audio.started)).filter((x) => x.startsWith('teaching/'));
    check('the three ways to ask play in turn by themselves', order.join() === 'teaching/again.mp3,teaching/slowly.mp3,teaching/detail.mp3', order.join());
    await until(page, 'FAST_PLAYING', { timeout: 20000 });
    check('the fast words stay hidden when there is sound', await page.locator('.subs').isHidden());
    await shot(page, 's2-03-fast');
    await page.click('[data-act="cc"]');
    check('the transcript button shows the words on request', (await text(page, '.subs')).includes('Take one after breakfast'));
    await page.click('[data-act="cc"]');
    await until(page, 'ASK_READY', { timeout: 15000 });
    await page.click('[data-act="ask"]');
    await until(page, 'RECORDING');
    await page.click('[data-act="done"]');
    let s = await until(page, 'ASK_FEEDBACK');
    check('asking feedback in the bar', s.fbTitle === 'Good.' && s.fbText === 'You asked, and now you will hear it slowly.');
    await shot(page, 's2-06-asked');
    await until(page, 'CHECK_READY', { timeout: 20000 });
    await page.click('.lk-listen');
    await page.waitForFunction(() => window.__audio.started.filter((x) => x === 'chemist/slow.mp3').length === 2, null, { timeout: 8000 });
    check('Listen in the header plays the slow version again', true);
    await page.click('.s2-num[data-value="3"]');
    await until(page, 'CHECK_READY', { where: 's.wrongCount === 1', timeout: 15000 });
    await page.click('.s2-num[data-value="5"]');
    await until(page, ['NEXT_READY', 'FAST_READY', 'FAST_PLAYING'], { where: "s.completedScenes.length === 1", timeout: 15000 });
    const a = await page.evaluate(() => window.__audio);
    check('fast and slow are separate recordings', a.started.includes('chemist/fast.mp3') && a.started.includes('chemist/slow.mp3'));
    check('the fast clip played exactly once', a.started.filter((x) => x === 'chemist/fast.mp3').length === 1);
    check('the narrator said the wrong-answer and right-answer lines', a.started.includes('chemist/wrong.mp3') && a.started.includes('chemist/correct.mp3'));
    check('never more than one sound at a time', a.max === 1, `max ${a.max}`);
    check('no console errors with real sound', log.errors.length === 0, log.errors.join(' | '));
    await context.close();
  }

  // ---------------------------------------------------------------- the stage timer
  console.log('\nThe stage timer (?limit=6 seconds)');
  {
    const { context, page } = await open(browser, { query: 'silent=1&speed=8&limit=6' });
    let s = await snap(page);
    check('?limit sets the timer', s.timeLeftS === 6 && !s.timerRunning);
    await page.click('[data-act="start"]');
    s = await until(page, 'TEACH', { timeout: 30000 });
    check('the timer waits through the opening', !s.timerRunning && s.timeLeftS === 6);
    s = await until(page, 'ASK_READY');
    check('it runs from the first place', s.timerRunning && s.timeLeftS <= 6);
    await page.click('[data-act="ask"]');
    await until(page, 'RECORDING');
    await page.waitForSelector('.lk-modal:not([hidden]) .lk-modal__title:text-is("Time is up")', { timeout: 10000 });
    await page.waitForFunction(() => !window.stage2.getState().micActive, null, { timeout: 4000 });
    s = await snap(page);
    check('time up while recording: microphone closed, clip dropped', !s.micActive && s.clips === 0);
    await shot(page, 's2-timeup');
    const before = s.attemptId;
    await page.waitForTimeout(1500);
    s = await snap(page);
    check('nothing moves on behind the "Time is up" pop-up', s.attemptId === before && s.phase === 'ASK_READY' && !s.audioPlaying);
    await modalButton(page, 'Start again');
    s = await snap(page);
    check('"Start again" restarts the whole stage', s.phase === 'INTRO' && s.intro === 'playing' && s.sceneIndex === 0 && !s.fastPlayed && s.completedScenes.length === 0);
    check('… with a fresh timer, waiting for the first place', s.timeLeftS === 6 && !s.timerRunning && !s.modal);
    await context.close();
  }
  {
    const { context, page } = await open(browser, { query: 'silent=1&speed=8&limit=120' });
    await toFirstAsk(page);
    await toCheck(page, 'skip');
    await page.click('.s2-num[data-value="5"]');
    let s = await until(page, 'ASK_READY', { where: 's.sceneIndex === 1' });
    check('the first place is done', s.completedScenes.join() === 'chemist');
    await page.click('.lk-pause');
    await modalButton(page, 'Start again');
    s = await snap(page);
    check('"Start again" in the pause pop-up clears the places done', s.phase === 'INTRO' && s.completedScenes.length === 0 && s.dots === '-,-,-,-' && s.timeLeftS === 120 && !s.paused);
    await context.close();
  }

  // ---------------------------------------------------------------- microphone refused
  console.log('\nMicrophone refused');
  {
    const plain = await chromium.launch({ channel: 'chrome' });
    const { context, page, log } = await open(plain, { mic: false });
    await toFirstAsk(page);
    await page.click('[data-act="ask"]');
    let s = await until(page, 'MIC_FALLBACK');
    await shot(page, 's2-mic-fallback');
    check('refused: "You can say it aloud without recording."', (await text(page, '.s2-panel')).includes('You can say it aloud without recording.'));
    check('refused: the instruction says what to do', s.instr === 'Say it aloud, then tap “I’ve asked”.', s.instr);
    check('refused: "I’ve asked" and Skip are offered', (await count(page, '[data-act="self-asked"]')) === 1 && (await count(page, '[data-act="skip"]')) === 1);
    await page.click('[data-act="self-asked"]');
    s = await until(page, 'CHECK_READY');
    check('refused: saying it aloud unlocks slow, with no recording claimed', s.slowUnlocked && s.asked === 'said' && s.clips === 0);
    await page.click('.s2-num[data-value="5"]');
    for (const pl of PLACES.slice(1)) {
      await toCheck(page, 'said');
      await page.click(`.s2-num[data-value="${pl.right}"]`);
    }
    await until(page, 'COMPLETE');
    check('refused: the stage can be finished', true);
    check('refused: no console errors', log.errors.length === 0, log.errors.join(' | '));
    await context.close();
    await plain.close();
  }

  // ---------------------------------------------------------------- layout
  console.log('\nLayout');
  for (const [name, viewport] of [['1440x900', { width: 1440, height: 900 }], ['1280x720', { width: 1280, height: 720 }], ['1920x1080', { width: 1920, height: 1080 }], ['phone-landscape-844x390', { width: 844, height: 390 }], ['phone-portrait-390x844', { width: 390, height: 844 }]]) {
    const { context, page } = await open(browser, { query: 'silent=1&fakeMic=1', viewport });
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight);
    const inside = async (sel) => {
      const r = await page.locator(sel).first().boundingBox();
      return !!r && r.x >= -1 && r.y >= -1 && r.x + r.width <= viewport.width + 1 && r.y + r.height <= viewport.height + 1;
    };
    const noScroll = (sel) => page.evaluate((s) => [...document.querySelectorAll(s)].every((el) => !el.offsetParent || el.scrollHeight <= el.clientHeight + 1), sel);
    // the stage's own buttons (the kit's header buttons are the kit's: 40 px on phones)
    const small = () => page.evaluate(() => [...document.querySelectorAll('.s2 button')].filter((el) => el.offsetParent && (el.offsetWidth < 44 || el.offsetHeight < 44)).map((el) => el.dataset.act || el.className));
    const jump = async (id, phase) => {
      await page.evaluate((x) => window.stage2.jump(x), id);
      await until(page, phase);
      await page.waitForTimeout(300);
    };
    check(`${name}: opening fits, card on screen`, (await fits()) && (await inside('.s2 .card')) && (await noScroll('.s2 .card')));
    let tiny = await small();
    check(`${name}: opening touch targets are at least 44px`, tiny.length === 0, tiny.join());
    await shot(page, `s2-layout-${name}-intro`);
    await jump('teach', 'TEACH');
    check(`${name}: teaching card fits without scrolling`, (await fits()) && (await inside('.s2 .card')) && (await noScroll('.s2 .card')));
    await jump('chemist:ask', 'ASK_READY');
    check(`${name}: Ask screen: both cards on screen, nothing cut off`, (await fits()) && (await inside('.s2-visual')) && (await inside('.s2-panel')) && (await noScroll('.s2-panel')));
    tiny = await small();
    check(`${name}: Ask touch targets are at least 44px`, tiny.length === 0, tiny.join());
    await shot(page, `s2-layout-${name}-ask`);
    await page.click('[data-act="ask"]');
    await until(page, 'RECORDING');
    check(`${name}: recording controls fit`, (await inside('[data-act="done"]')) && (await noScroll('.s2-panel')));
    await jump('chemist:check', 'CHECK_READY');
    check(`${name}: question screen: both cards on screen, nothing cut off`, (await fits()) && (await inside('.s2-visual')) && (await inside('.s2-panel')) && (await noScroll('.s2-panel')));
    tiny = await small();
    check(`${name}: question touch targets are at least 44px`, tiny.length === 0, tiny.join());
    await page.click('.s2-num[data-value="3"]');
    await until(page, ['WRONG_HINT', 'CHECK_READY'], { where: 's.wrongCount === 1' });
    check(`${name}: the feedback bar and Hint are on screen`, (await inside('.lk-fb')) && (await inside('.lk-hint')) && (await noScroll('.lk-fb')));
    await shot(page, `s2-layout-${name}-check`);
    await jump('bus:fast', 'FAST_READY');
    check(`${name}: a playing scene and its label are on screen`, (await fits()) && (await inside('.s2-frame')) && (await inside('.s2-pill')));
    await shot(page, `s2-layout-${name}-fast`);
    await jump('done', 'COMPLETE');
    check(`${name}: end card fits`, (await fits()) && (await inside('.s2 .card')) && (await noScroll('.s2 .card')));
    await context.close();
  }

  // ---------------------------------------------------------------- dev menu and state for tests
  console.log('\nDev menu jumps');
  {
    const { context, page } = await open(browser, { query: 'silent=1' });
    const ids = ['intro', 'teach', ...PLACES.flatMap((p) => ['fast', 'ask', 'slow', 'check'].map((part) => `${p.id}:${part}`)), 'done'];
    const wrong = [];
    for (const id of ids) {
      const at = await page.evaluate((x) => { window.stage2.jump(x); return window.stage2.screen(); }, id);
      if (at !== id) wrong.push(`${id} -> ${at}`);
    }
    check('every dev menu id opens its screen', wrong.length === 0, wrong.join(', '));
    const s = await page.evaluate(() => window.stage2.getState());
    check('getState has timeLeftS, timerRunning, paused, hintShown', typeof s.timeLeftS === 'number' && typeof s.timerRunning === 'boolean' && typeof s.paused === 'boolean' && typeof s.hintShown === 'boolean');
    await page.evaluate(() => window.stage2.jump('bus:check'));
    await page.click('.s2-num[data-value="12"]');
    check('getState().hintShown follows the Hint button', (await until(page, ['WRONG_HINT', 'CHECK_READY'], { where: 's.wrongCount === 1' })).hintShown);
    await context.close();
  }

  // ---------------------------------------------------------------- keyboard, reduced motion
  console.log('\nKeyboard and reduced motion');
  {
    const { context, page } = await open(browser, { query: 'silent=1&speed=8&fakeMic=1' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    check('Start has the focus on load', (await focused(page)) === 'start');
    await page.keyboard.press('Enter');
    for (const pl of PLACES) {
      await until(page, 'ASK_READY', { timeout: 30000 });
      await page.waitForFunction(() => document.activeElement?.dataset.act === 'ask');
      await page.keyboard.press('Enter');
      await until(page, 'RECORDING');
      await page.waitForFunction(() => document.activeElement?.dataset.act === 'done');
      await page.keyboard.press('Enter'); // Done
      await until(page, 'CHECK_READY');
      await page.waitForFunction(() => document.activeElement?.dataset.act === 'answer');
      const i = pl.opts.indexOf(pl.right);
      for (let k = 0; k < i; k++) await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
    }
    await until(page, 'COMPLETE');
    await page.waitForFunction(() => document.activeElement?.dataset.act === 'exit');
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

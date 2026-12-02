// Browser acceptance test for Stage 6. Serve the repository root, then:
//   node segment-7/stage-6/tests/browser.mjs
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
const BASE = process.env.BASE || 'http://localhost:5173/segment-7/stage-6';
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
const st = (p) => p.evaluate(() => window.stage6.getState());
const until = (p, fn, arg, timeout = 20000) => p.waitForFunction(fn, arg, { timeout });
const phase = (p, v) => until(p, (x) => window.stage6.getState().phase === x, v);
const shot = (p, n) => (SHOTS ? p.screenshot({ path: `${SHOTS}/${n}.png` }) : null);
const text = (p, sel) => p.textContent(sel);
const twice = (p, sel) => p.evaluate((s) => { const el = document.querySelector(s); el.click(); el.click(); }, sel);
const started = (p) => p.evaluate(() => window.__audio.started.slice());
const heard = (p, n) => p.waitForFunction((k) => window.__audio.started.length > k, n, { timeout: 8000 }).catch(() => {});
const word = (p, i) => p.locator(`.s6-msg--pick [data-word="${i}"]`);
const hide = (p, on) => p.evaluate((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, on);
const T = [8, 15, 21, 32];

async function open(browser, { query = 'silent=1&fakeMic=1', viewport = { width: 1280, height: 800 }, mic = true, init = null } = {}) {
  const context = await browser.newContext({ viewport, permissions: mic ? ['microphone'] : [] });
  await context.addInitScript(() => {
    window.__audio = { now: 0, max: 0, started: [] };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!this.__seen) {
        this.__seen = true;
        this.addEventListener('playing', () => { window.__audio.now++; window.__audio.max = Math.max(window.__audio.max, window.__audio.now); window.__audio.started.push(this.src.startsWith('blob:') ? 'mine' : this.src.split('/assets/audio/')[1]); });
        const off = () => { if (window.__audio.now > 0) window.__audio.now--; };
        this.addEventListener('pause', off);
        this.addEventListener('ended', off);
      }
      return play.call(this);
    };
    window.__done = [];
    window.onStageComplete = (d) => window.__done.push(JSON.stringify(d));
    window.__mic = 0;
    if (navigator.mediaDevices?.getUserMedia) { const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = (...a) => { window.__mic++; return g(...a); }; }
  });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const log = { errors: [], console: [], requests: [] };
  page.on('console', (m) => { log.console.push(m.text()); if (m.type() === 'error') log.errors.push(m.text()); });
  page.on('pageerror', (e) => log.errors.push(String(e)));
  page.on('response', (r) => r.status() >= 400 && log.errors.push(`${r.status()} ${r.url()}`));
  page.on('request', (r) => log.requests.push({ url: r.url(), method: r.method(), body: r.postData() }));
  await page.goto(`${BASE}/index.html${query ? `?${query}` : ''}`);
  await page.waitForFunction(() => typeof window.stage6 === 'object');
  return { context, page, log };
}
const pick = async (page, ids) => { for (const i of ids) await word(page, i).click(); };
const toHighlight = async (page) => { await page.click('[data-act="start"]'); await phase(page, 'listen'); await page.click('[data-act="to-highlight"]'); await phase(page, 'highlight'); };
const toClassify = async (page) => { await toHighlight(page); await pick(page, T); await page.click('[data-act="check"]'); await page.click('[data-act="to-classify"]'); await phase(page, 'classify'); };
const toSpeak = async (page) => { await toClassify(page); for (const t of ['different', 'add', 'reason', 'add']) { await page.click(`.s6-tagbtn[data-value="${t}"]`); await page.click('[data-act="next-tag"]'); } await phase(page, 'speak'); };
/** One speaking card with a real (fake-device) recording. */
async function record(page, ms = 700) {
  await page.click('[data-act="rec-start"]');
  await until(page, () => window.stage6.getState().recordingState === 'recording');
  await page.waitForTimeout(ms);
  await page.click('[data-act="rec-stop"]');
  await until(page, () => window.stage6.getState().recordingState === 'recorded');
}

const CARDS = [
  ['The shop is open.', 'The owner is not there.', 'The shop is open, but the owner is not there.'],
  ['I missed the bus.', 'I woke up late.', 'I missed the bus because I woke up late.'],
  ['I have a pen.', 'I have a notebook.', 'I have a pen and a notebook.'],
  ['I called her.', 'She didn’t answer.', 'I called her, but she didn’t answer.'],
];
const SANA = "Hi! I reached the bus stand at eight, but the bus was late. I waited and waited. I took an auto because I didn't want to be late. I reached on time, and I was so happy!";

const browser = await chromium.launch({ channel: 'chrome', args: FAKE });
try {
  // ---------------------------------------------------------------- the whole stage, with real sound
  console.log('\nThe whole stage: real sound files, Chrome’s fake microphone');
  {
    const { context, page, log } = await open(browser, { query: '' });
    check('teaching: the narrator’s exact line', (await text(page, '.s6-teach__title')) === 'and, but, because. Three small words that join your ideas.');
    check('teaching: three cards with word, meaning and example', (await page.locator('.s6-three__card').evaluateAll((els) => els.map((e) => [e.querySelector('b').textContent, e.querySelector('.s6-three__mean').textContent, e.querySelector('.s6-three__ex').textContent].join('|')).join(';'))) === "and|Add one more thing|I asked, and she helped me.;but|Show a different or opposite idea|I asked, but she spoke too fast.;because|Give the reason|I asked again because I didn't understand.");
    check('teaching: green plus, orange arrow, blue question mark (colour, word and icon together)', (await page.locator('.s6-three__word').evaluateAll((els) => els.map((e) => getComputedStyle(e).color + (e.querySelector('svg') ? '+icon' : '')).join(';'))) === 'rgb(37, 131, 77)+icon;rgb(183, 91, 22)+icon;rgb(36, 100, 168)+icon');
    check('teaching: nothing plays by itself and Start is open at once', (await started(page)).length === 0 && (await page.isEnabled('[data-act="start"]')) && (await st(page)).task1Elapsed === 0);
    await shot(page, 's6-01-teach');
    await page.click('.s6-three__say[data-value="different"]');
    await heard(page, 0);
    check('teaching: an example can be heard', (await started(page)).join() === 'teach-but.mp3');
    await page.click('[data-act="start"]');
    await phase(page, 'listen');
    await page.waitForTimeout(400);
    check('Start stops the sound, opens Sana’s message, and Task 1’s time begins', (await st(page)).playing === null && (await text(page, '.s6-head__name')) === 'Sana' && (await page.evaluate(() => document.querySelector('.s6-avatar').naturalWidth > 0)) && (await st(page)).task1Elapsed > 0);
    check('listen: the exact transcript and instruction; nothing plays until asked', (await text(page, '.s6-msg')) === SANA && (await text(page, '.s6-ask')) === 'Find the 4 joining words in Sana’s message. What does each one do?' && (await started(page)).length === 1);
    await shot(page, 's6-02-listen');
    await page.click('[data-act="voice"]');
    await heard(page, 1);
    await page.waitForTimeout(1200);
    let s = await st(page);
    check('listen: play starts her voice and the bar moves', (await started(page))[1] === 'sana-voice.mp3' && s.playing === 'sana' && !s.paused && (await page.evaluate(() => parseFloat(document.querySelector('.s6-voice__bar i').style.width))) > 2);
    await page.click('[data-act="voice"]');
    await until(page, () => window.__audio.now === 0, null, 3000).catch(() => {});
    check('listen: the same button pauses', (await st(page)).paused === true && (await page.evaluate(() => window.__audio.now)) === 0);
    await page.click('[data-act="voice"]');
    check('…and carries on', (await st(page)).paused === false);
    await page.click('[data-act="voice-again"]');
    await heard(page, 2);
    check('listen: play again starts from the beginning', (await page.evaluate(() => parseFloat(document.querySelector('.s6-voice__bar i').style.width))) < 30);
    await page.click('[data-act="to-highlight"]');
    await phase(page, 'highlight');

    // find the four words
    check('highlight: every word is its own element; nothing is pre-marked', (await page.locator('.s6-msg--pick [data-word]').count()) === 37 && (await page.locator('.s6-msg--pick .is-hi, .s6-msg--pick .is-answer, .s6-msg--pick [data-tag]').count()) === 0 && (await page.evaluate(() => new Set([...document.querySelectorAll('.s6-msg--pick [data-word]')].map((w) => getComputedStyle(w).color + getComputedStyle(w).fontWeight + getComputedStyle(w).backgroundColor)).size)) === 1);
    check('highlight: the two “and”s are separate words', (await word(page, 15).textContent()) === 'and' && (await word(page, 32).textContent()) === 'and' && (await word(page, 8).textContent()) === 'but' && (await word(page, 21).textContent()) === 'because');
    await word(page, 8).click();
    check('a tap chooses a word and the count says so', (await st(page)).selectedTokenIds.join() === '8' && (await text(page, '.s6-count')) === '1 of 4 chosen');
    await word(page, 8).click();
    check('a second tap takes it away', (await st(page)).selectedTokenIds.length === 0);
    const a = await word(page, 14).boundingBox();
    const b = await word(page, 16).boundingBox();
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
    await page.mouse.up();
    check('a drag across words chooses the run', (await st(page)).selectedTokenIds.join() === '14,15,16');
    await word(page, 3).click();
    await word(page, 30).click();
    check('no fifth word: a neutral note asks to take one away first', (await st(page)).selectedTokenIds.length === 4 && (await text(page, '.s6-fb')) === 'You can choose 4 words. Tap one to take it away first.');
    await word(page, 14).click();
    await word(page, 16).click();
    await word(page, 3).click();
    await word(page, 8).focus();
    await page.keyboard.press('Space');
    for (let i = 0; i < 13; i++) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    check('keyboard: arrows move, Space or Enter chooses', (await st(page)).selectedTokenIds.join() === '8,15,21');
    await word(page, 3).click(); // "the": not a joining word; the last "and" is still missing
    await page.click('[data-act="check"]');
    s = await st(page);
    check('first wrong check: neutral, no hint yet, and the right words are kept', (await text(page, '.s6-fb')) === 'Not yet. Have another look.' && s.selectedTokenIds.join() === '8,15,21' && s.highlightAttempts === 1 && !s.hintVisible);
    await shot(page, 's6-03-retry');
    await word(page, 30).click();
    check('the hint comes with the next try: “There is one more. Look in the last sentence.”', (await text(page, '.s6-fb')) === 'There is one more. Look in the last sentence.');
    await word(page, 30).click();
    await word(page, 32).click();
    await page.click('[data-act="check"]');
    check('all four: “Yes, 4 joining words.”', (await text(page, '.s6-fb')) === 'Yes, 4 joining words.' && (await st(page)).highlightResult === 'correct' && (await page.locator('.s6-msg--pick .is-answer').count()) === 4);
    await twice(page, '[data-act="to-classify"]');
    await phase(page, 'classify');

    // classify
    const ROWS = [['but', 'different', 'Different: she was there, but the bus was late.', 'I reached the bus stand at eight, but the bus was late.'], ['and', 'add', 'Add: one more thing — she kept waiting.', 'I waited and waited.'], ['because', 'reason', 'Reason: why did she take an auto?', "I took an auto because I didn't want to be late."], ['and', 'add', 'Add: one more thing.', 'I reached on time, and I was so happy!']];
    for (const [i, [w, tag, fb, sentence]] of ROWS.entries()) {
      await until(page, (k) => window.stage6.getState().tagIndex === k, i);
      await page.waitForTimeout(150);
      check(`classify ${i + 1}: its sentence, the word in focus and still neutral, three labelled tags`, (await text(page, '.s6-msg--one')) === sentence && (await text(page, '.s6-word.is-focus')) === w && (await page.locator('.s6-word.is-focus[data-tag]').count()) === 0 && (await page.locator('.s6-tagbtn span').allTextContents()).join() === 'Add,Different,Reason' && (await page.locator('.s6-tagbtn svg').count()) === 3);
      if (i === 0) {
        await page.click('.s6-tagbtn[data-value="add"]');
        check('first wrong tag: neutral retry with the hint, and that tag closes', (await text(page, '.s6-fb')) === 'Not this one. Try again. Ask: is it one more thing, a different idea, or a reason?' && (await page.isDisabled('.s6-tagbtn[data-value="add"]')) && (await page.locator('[data-act="next-tag"]').isHidden()));
        await shot(page, 's6-04-classify');
      }
      if (i === 1) {
        await page.click('.s6-tagbtn[data-value="reason"]');
        await page.click('.s6-tagbtn[data-value="different"]');
        check('second wrong tag: the right tag is shown as “The answer”, with its explanation', (await st(page)).tagResults['and-waited'] === 'revealed' && (await text(page, '.s6-tagbtn[data-value="add"] small')) === 'The answer' && (await text(page, '.s6-fb')) === fb);
      } else await page.click(`.s6-tagbtn[data-value="${tag}"]`);
      check(`classify ${i + 1}: exact feedback; the word takes its tag’s colour and label`, (await text(page, '.s6-fb')) === fb && (await page.locator(`.s6-word.is-focus[data-tag="${tag}"]`).count()) === 1 && (await text(page, `.s6-found li:nth-child(${i + 1}) .s6-tag`)) === { add: 'Add', different: 'Different', reason: 'Reason' }[tag]);
      await twice(page, '[data-act="next-tag"]');
    }
    await phase(page, 'speak');
    s = await st(page);
    check('four words classified: Task 1 is done and the speaking cards begin', s.task1Done && s.cardIndex === 0 && s.task2Elapsed < 1500);

    // speaking cards
    for (const [n, [ideaA, ideaB, model]] of CARDS.entries()) {
      await until(page, (k) => window.stage6.getState().cardIndex === k, n);
      await page.waitForTimeout(200);
      check(`card ${n + 1}: the instruction and the two ideas`, (await text(page, '.s6-head__task')) === 'Say the two ideas as one sentence.' && (await page.locator('.s6-idea').allTextContents()).join('|') === `${ideaA}|${ideaB}`);
      check(`card ${n + 1}: no model and no joining word shown before an attempt; the microphone is not open`, !(await page.evaluate((m) => document.body.innerText.includes(m), model)) && (await page.locator('[data-act="model"]').count()) === 0 && !(await st(page)).micActive);
      const dots = await page.locator('.s6-dots li').evaluateAll((els) => els.map((e) => e.className).join(','));
      check(`card ${n + 1}: four dots: ${n} done, this one in hand`, dots === [0, 1, 2, 3].map((i) => (i < n ? 'is-done' : i === n ? 'is-current' : '')).join(','), dots);
      await page.click('[data-act="rec-start"]');
      await until(page, () => window.stage6.getState().recordingState === 'recording');
      await page.waitForTimeout(1200);
      if (n === 0) {
        check('recording: indicator, elapsed time and a stop button', (await st(page)).micActive && (await text(page, '.s6-rec__state')).includes('Recording') && /0:0[1-2]/.test(await text(page, '.s6-rec__time')) && (await page.locator('[data-act="rec-stop"]').count()) === 1);
        await shot(page, 's6-05-recording');
      }
      await twice(page, '[data-act="rec-stop"]');
      await until(page, () => window.stage6.getState().recordingState === 'recorded');
      s = await st(page);
      check(`card ${n + 1}: stop keeps one clip, releases the microphone, and offers Play mine and Hear a model`, s.clips === 1 && !s.micActive && (await page.isEnabled('[data-act="play-mine"]')) && (await page.isEnabled('[data-act="model"]')) && (await page.locator('.s6-model').count()) === 0);
      let before = (await started(page)).length;
      await page.click('[data-act="play-mine"]');
      await heard(page, before);
      before = (await started(page)).length;
      await page.click('[data-act="model"]');
      await heard(page, before);
      check(`card ${n + 1}: the model plays only when asked, and its sentence appears then`, (await started(page)).slice(before).join() === `model-0${n + 1}.mp3` && (await text(page, '.s6-model')) === model);
      check(`card ${n + 1}: the self-check question`, (await text(page, '.s6-self__q')) === 'Did you use the same joining word?' && (await text(page, '[data-act="card-done"]')) === 'Mine is like the model' && (await text(page, '.s6-self__note')).startsWith('Other correct answers are possible.'));
      if (n === 1) check('card 2 says the “so” answer is fine too', (await text(page, '.s6-self__note')).includes('“I woke up late, so I missed the bus” is also fine.'));
      if (n === 0) {
        await shot(page, 's6-06-model');
        await page.click('[data-act="try-again"]');
        s = await st(page);
        check('Try again: the earlier clip is gone and the card is ready to record again', s.recordingState === 'idle' && s.clips === 0 && s.retryUsed && (await page.locator('.s6-model').count()) === 0);
        await record(page);
        await page.click('[data-act="model"]');
        check('after the one retry there is no second “Try again”; the learner goes on whatever they think', (await page.locator('[data-act="try-again"]').count()) === 0 && (await page.locator('[data-act="card-done"]').count()) === 2 && (await text(page, '[data-act="card-done"][data-value="go"]')) === 'Go on');
      }
      await twice(page, '[data-act="card-done"]');
      if (n < 3) {
        await until(page, (k) => window.stage6.getState().cardIndex === k, n + 1);
        s = await st(page);
        check(`card ${n + 1}: moves on one card; the clip is deleted and the microphone is off`, s.completedCards.length === n + 1 && s.clips === 0 && !s.micActive);
      }
    }
    await phase(page, 'complete');
    await page.waitForTimeout(300);
    s = await st(page);
    check('completion: a simple acknowledgement, with no score and no Room 12 card', (await text(page, '.card__title')) === 'Well done' && !(await page.evaluate(() => /score|\d+\s*\/\s*\d+|%|Room 12/i.test(document.querySelector('.sheet').innerText))));
    check('completion fires once: onStageComplete({stage:6, completed:true}); saved on the learning path', (await page.evaluate(() => window.__done.join())) === '{"stage":6,"completed":true}' && (await page.evaluate(() => JSON.parse(localStorage.getItem('segment7.progress')).stage6)) === 'done');
    check('nothing left open: no clips, microphone off', s.clips === 0 && !s.micActive);
    check('sound never overlapped', (await page.evaluate(() => window.__audio.max)) <= 1);
    const foreign = log.requests.filter((r) => !r.url.startsWith(ORIGIN) && !r.url.startsWith('blob:') && !r.url.startsWith('data:'));
    check('no request left the site, none carried a body, all were GET', foreign.length === 0 && log.requests.every((r) => r.method === 'GET' && !r.body));
    check('nothing written to the console; no errors or missing files', log.console.length === 0 && log.errors.length === 0, [...log.console, ...log.errors].slice(0, 3).join(' | '));
    await shot(page, 's6-09-complete');
    await page.click('[data-act="replay"]');
    await phase(page, 'teach');
    await page.evaluate(() => window.stage6.jump('done'));
    check('playing again does not report completion twice', (await page.evaluate(() => window.__done.length)) === 1);
    await context.close();
  }

  // ---------------------------------------------------------------- two wrong checks
  console.log('\nFinding the words: two wrong checks');
  {
    const { context, page } = await open(browser);
    await toHighlight(page);
    await pick(page, [15, 21, 32]);
    await page.click('[data-act="check"]');
    await word(page, 2).click();
    check('a different missing word points at its own sentence', (await text(page, '.s6-fb')) === 'Look in the sentence about the bus stand.');
    await page.click('[data-act="check"]');
    const s = await st(page);
    check('second wrong check: the four words are shown with the reason, and the learner can go on', s.highlightResult === 'revealed' && s.selectedTokenIds.join() === T.join() && (await text(page, '.s6-fb')) === 'The four joining words are: but, and, because, and. Each one joins two ideas.' && (await page.locator('[data-act="to-classify"]').isVisible()));
    await word(page, 2).click();
    check('once settled the words can no longer be changed', (await st(page)).selectedTokenIds.join() === T.join());
    await context.close();
  }

  // ---------------------------------------------------------------- time
  console.log('\nTime limits: active time, one task at a time');
  {
    const { context, page } = await open(browser, { query: 'silent=1&fakeMic=1&task1=2500' });
    await toHighlight(page);
    await pick(page, [8, 3]);
    await page.click('[data-act="check"]');
    await phase(page, 'lapse');
    let s = await st(page);
    check('Task 1 lapse: its choices and attempts are cleared, with an explanation and two ways on', s.lapseOf === 1 && s.selectedTokenIds.length === 0 && s.highlightAttempts === 0 && (await text(page, '.card')).includes('Time ran out for the listening task.') && (await page.locator('[data-act="restart-task"]').count()) === 1 && (await page.locator('[data-act="continue-anyway"]').count()) === 1);
    await shot(page, 's6-lapse');
    await page.waitForTimeout(3000);
    check('it does not restart by itself', (await st(page)).phase === 'lapse');
    await page.click('[data-act="restart-task"]');
    await phase(page, 'listen');
    check('Start again: back to Sana’s message with a fresh clock', (await st(page)).task1Elapsed < 1000);
    await hide(page, true);
    const e1 = (await st(page)).task1Elapsed;
    await page.waitForTimeout(3200);
    check('the limit does not run while the page is hidden', (await st(page)).phase === 'listen' && (await st(page)).task1Elapsed - e1 < 400);
    await hide(page, false);
    await phase(page, 'lapse');
    await page.click('[data-act="continue-anyway"]');
    await phase(page, 'speak');
    check('“Go on to speaking” moves on without Task 1 (ungraded: never held back)', (await st(page)).cardIndex === 0);
    await context.close();
  }
  {
    const { context, page } = await open(browser, { query: 'silent=1&fakeMic=1&task2=3500' });
    await toSpeak(page);
    await record(page, 400);
    await phase(page, 'lapse');
    let s = await st(page);
    check('Task 2 lapse: recordings and card progress cleared, Task 1 kept, microphone off', s.lapseOf === 2 && s.clips === 0 && s.cardIndex === 0 && s.completedCards.length === 0 && s.task1Done && !s.micActive);
    await page.click('[data-act="restart-task"]');
    await phase(page, 'speak');
    check('Start again: card 1, without going back through Task 1', (await st(page)).cardIndex === 0 && (await text(page, '.s6-idea >> nth=0')) === CARDS[0][0]);
    await phase(page, 'lapse');
    await page.click('[data-act="continue-anyway"]');
    await phase(page, 'complete');
    check('“Finish here” ends the stage rather than trapping the learner', (await page.evaluate(() => window.__done.length)) === 1);
    await context.close();
  }

  // ---------------------------------------------------------------- microphone refused, hidden, missing sound
  console.log('\nMicrophone refused or interrupted; sound missing');
  {
    const plain = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
    const { page, log } = await open(plain, { query: 'silent=1', mic: false });
    await toSpeak(page);
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage6.getState().micNote !== null, null, 10000);
    check('refused: a calm note and “Practise aloud”', (await text(page, '.s6-note')) === 'The microphone is off for this page. Say it aloud instead.' && (await text(page, '[data-act="aloud"]')) === 'Practise aloud');
    await shot(page, 's6-refused');
    await page.click('[data-act="aloud"]');
    await page.click('[data-act="model"]');
    check('refused: the model text is shown even with no sound file, and the self-check follows', (await text(page, '.s6-model')) === CARDS[0][2] && (await page.locator('[data-act="card-done"]').count()) === 1 && (await page.locator('[data-act="play-mine"]').count()) === 0);
    for (let i = 0; i < 4; i++) {
      if (i) { await page.click('[data-act="rec-start"]'); await until(page, () => window.stage6.getState().micNote !== null); await page.click('[data-act="aloud"]'); await page.click('[data-act="model"]'); }
      await page.click('[data-act="card-done"]');
    }
    await phase(page, 'complete');
    check('refused: the whole stage can be finished without recording, with no errors', (await page.evaluate(() => window.__done.length)) === 1 && log.errors.length === 0, log.errors.join(' | '));
    await plain.close();
  }
  {
    const { context, page } = await open(browser, { query: 'silent=1' });
    await toSpeak(page);
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage6.getState().recordingState === 'recording');
    await hide(page, true);
    await page.waitForTimeout(400);
    const s = await st(page);
    check('page hidden while recording: it stops, nothing is kept, the microphone is released', !s.micActive && s.clips === 0 && s.recordingState === 'idle' && s.micNote === 'hidden');
    await hide(page, false);
    await record(page, 400);
    check('recording works again afterwards', (await st(page)).clips === 1);
    await page.click('[data-act="card-done"]').catch(() => {});
    await page.evaluate(() => window.stage6.unmount());
    await page.waitForTimeout(300);
    check('leaving releases the clip, the microphone and the sound', (await st(page)).clips === 0 && !(await st(page)).micActive);
    await context.close();
  }
  {
    const { context, page } = await open(browser, { query: 'silent=1&fakeMic=1' });
    check('no sound files: the teaching card says so and Start works', (await text(page, '[data-act="narrate"]')).trim() === 'No sound' && (await page.locator('.s6-three__say:disabled').count()) === 3);
    await page.click('[data-act="start"]');
    await phase(page, 'listen');
    check('no sound files: the voice message is marked “No sound” and the transcript is there', (await text(page, '.s6-voice__time')) === 'No sound' && (await page.isDisabled('[data-act="voice"]')) && (await text(page, '.s6-msg')) === SANA);
    await context.close();
  }

  // ---------------------------------------------------------------- layout; keyboard and reduced motion
  console.log('\nLayout');
  for (const [name, viewport] of [['1280x720', { width: 1280, height: 720 }], ['1920x1080', { width: 1920, height: 1080 }], ['tablet-1024x768', { width: 1024, height: 768 }], ['phone-landscape-844x390', { width: 844, height: 390 }], ['small-phone-360x640', { width: 360, height: 640 }], ['phone-portrait-390x844', { width: 390, height: 844 }]]) {
    const { context, page } = await open(browser, { viewport });
    const reach = async (sels) => {
      for (const sel of sels) {
        const loc = page.locator(sel).first();
        await loc.scrollIntoViewIfNeeded().catch(() => {});
        const r = await loc.boundingBox();
        if (!r || r.x < -1 || r.y < -1 || r.x + r.width > viewport.width + 1 || r.y + r.height > viewport.height + 1) return sel;
      }
      return '';
    };
    for (const [id, sels] of [['teach', ['.card', '[data-act="start"]']], ['highlight', ['.s6-msg--pick', '[data-act="check"]']], ['classify', ['.s6-msg--one', '.s6-tagbtn >> nth=0', '.s6-tagbtn >> nth=2']], ['card:2', ['.s6-idea >> nth=1', '.s6-mic']], ['card:2:model', ['.s6-model', '[data-act="card-done"]', '[data-act="try-again"]']]]) {
      await page.evaluate((x) => window.stage6.jump(x), id);
      await page.waitForTimeout(400);
      const out = await reach(sels);
      const tiny = await page.evaluate(() => [...document.querySelectorAll('.frame button')].filter((el) => el.offsetParent && !el.hidden && (el.offsetWidth < 43.5 || el.offsetHeight < 43.5)).map((el) => el.dataset.act || el.className));
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight);
      check(`${name}: ${id}: every control can be reached, the page itself does not scroll, targets of 44px or more`, !out && tiny.length === 0 && !sideways, out || tiny.join());
      await shot(page, `s6-layout-${name}-${id.replace(/:/g, '-')}`);
    }
    await context.close();
  }
  console.log('\nKeyboard and reduced motion');
  {
    const { context, page } = await open(browser);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const focused = () => page.evaluate(() => { const a = document.activeElement; return a?.dataset.act ? `${a.dataset.act}${a.dataset.value ? `:${a.dataset.value}` : ''}` : a?.dataset.word != null ? `word${a.dataset.word}` : a?.tagName; });
    const tabTo = async (want) => { for (let i = 0; i < 40; i++) { if ((await focused()) === want) return true; await page.keyboard.press('Tab'); } return false; };
    let ok = (await focused()) === 'start';
    await page.keyboard.press('Enter');
    await phase(page, 'listen');
    ok = ok && (await tabTo('to-highlight'));
    await page.keyboard.press('Enter');
    await phase(page, 'highlight');
    ok = ok && (await tabTo('word0'));
    let at = 0;
    for (const t of T) { for (; at < t; at++) await page.keyboard.press('ArrowRight'); await page.keyboard.press('Space'); }
    check('keyboard: the four words can be chosen without a pointer, with a visible focus ring', (await st(page)).selectedTokenIds.join() === T.join() && (await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== 'none')));
    ok = ok && (await tabTo('check'));
    await page.keyboard.press('Enter');
    await until(page, () => document.activeElement?.dataset.act === 'to-classify');
    await page.keyboard.press('Enter');
    for (const t of ['different', 'add', 'reason', 'add']) { ok = ok && (await tabTo(`tag:${t}`)); await page.keyboard.press('Enter'); await until(page, () => document.activeElement?.dataset.act === 'next-tag'); await page.keyboard.press('Enter'); }
    await phase(page, 'speak');
    for (let n = 0; n < 4; n++) {
      await until(page, (k) => window.stage6.getState().cardIndex === k, n);
      ok = ok && (await tabTo('rec-start'));
      await page.keyboard.press('Enter');
      await until(page, () => window.stage6.getState().recordingState === 'recording');
      ok = ok && (await tabTo('rec-stop'));
      await page.keyboard.press('Enter');
      await until(page, () => document.activeElement?.dataset.act === 'model');
      await page.keyboard.press('Enter');
      await until(page, () => document.activeElement?.dataset.act === 'card-done');
      await page.keyboard.press('Enter');
    }
    await phase(page, 'complete');
    check('whole stage finished by keyboard with reduced motion on', ok && (await focused()) === 'exit');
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

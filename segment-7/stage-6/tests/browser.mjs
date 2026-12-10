// Browser acceptance test for Stage 6. Serve the repository root, then:
//   node segment-7/stage-6/tests/browser.mjs
//   BASE=http://localhost:5185/segment-7/stage-6 node segment-7/stage-6/tests/browser.mjs   (another port)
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
const until = (p, fn, arg, timeout = 25000) => p.waitForFunction(fn, arg, { timeout });
const phase = (p, v) => until(p, (x) => window.stage6.getState().phase === x, v);
const shot = (p, n) => (SHOTS ? p.screenshot({ path: `${SHOTS}/${n}.png` }) : null);
const text = (p, sel) => p.textContent(sel);
const started = (p) => p.evaluate(() => window.__audio.started.slice());
const heard = (p, n) => p.waitForFunction((k) => window.__audio.started.length > k, n, { timeout: 8000 }).catch(() => {});
const word = (p, i) => p.locator(`.s6-msg--pick [data-word="${i}"]`);
const hide = (p, on) => p.evaluate((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, on);
/** The lesson kit's feedback bar: its kind, its first words and the rest. */
const bar = (p) => p.evaluate(() => { const fb = document.querySelector('.lk-fb'); const b = fb.querySelector('.lk-fb__text b'); const all = fb.querySelector('.lk-fb__text').textContent; return { kind: fb.dataset.kind || '', title: b ? b.textContent : '', text: b ? all.slice(b.textContent.length) : all }; });
const instr = (p) => p.evaluate(() => { const el = document.querySelector('.lk-instr'); return el.hidden ? null : el.textContent.trim(); });
const hintOn = (p) => p.evaluate(() => !document.querySelector('.lk-hint').hidden);
const dots = (p) => p.locator('.lk-dots li').evaluateAll((els) => els.map((e) => (e.classList.contains('is-current') ? 'C' : e.classList.contains('is-done') ? 'D' : '-')).join(''));
const nextButtons = (p) => p.evaluate(() => [...document.querySelectorAll('.lk-body button')].filter((b) => b.offsetParent && /continue|next|go on/i.test(b.textContent)).map((b) => b.textContent.trim()));
const T = [8, 15, 21, 32];

async function open(browser, { query = 'silent=1&fakeMic=1&read=600', viewport = { width: 1280, height: 800 }, mic = true, init = null } = {}) {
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
const toHighlight = async (page) => { await page.click('[data-act="start"]'); await phase(page, 'highlight'); };
const toClassify = async (page) => { await toHighlight(page); await pick(page, T); await page.click('[data-act="check"]'); await phase(page, 'classify'); };
const toSpeak = async (page) => {
  await toClassify(page);
  for (const [i, t] of ['different', 'add', 'reason', 'add'].entries()) { await until(page, (k) => window.stage6.getState().tagIndex === k, i); await page.click(`.s6-opt[data-value="${t}"]`); }
  await phase(page, 'speak');
};
/** One speaking card with a real (fake-device) recording, ended with Done. */
async function record(page, ms = 700) {
  await page.click('[data-act="rec-start"]');
  await until(page, () => window.stage6.getState().recordingState === 'recording');
  await page.waitForTimeout(ms);
  await page.click('[data-act="rec-stop"]');
  await until(page, () => window.stage6.getState().modelShown);
}

const CARDS = [
  ['The shop is open.', 'The owner is not there.', 'The shop is open, but the owner is not there.'],
  ['I missed the bus.', 'I woke up late.', 'I missed the bus because I woke up late.'],
  ['I have a pen.', 'I have a notebook.', 'I have a pen and a notebook.'],
  ['I called her.', 'She didn’t answer.', 'I called her, but she didn’t answer.'],
];
const SANA = "Hi! I reached the bus stand at eight, but the bus was late. I waited and waited. I took an auto because I didn't want to be late. I reached on time, and I was so happy!";
const CHECK_LINE = 'Did you use the same joining word? Other correct answers are possible.';

const browser = await chromium.launch({ channel: 'chrome', args: FAKE });
try {
  // ---------------------------------------------------------------- the whole stage, with real sound
  console.log('\nThe whole stage: real sound files, Chrome’s fake microphone');
  {
    const { context, page, log } = await open(browser, { query: 'read=1500' });
    check('the lesson layout: header with the title, back link, nine dots, Pause, Listen and the timer; no old top bar', (await text(page, '.lk-title')) === 'Join Your Ideas' && (await page.getAttribute('.lk-back', 'href')) === '../path.html' && (await page.locator('.lk-dots li').count()) === 9 && (await page.locator('.topbar, .tb-status').count()) === 0 && (await text(page, '.lk-timer__text')) === '12:00');
    check('teaching: the narrator’s exact line', (await text(page, '.s6-teach__title')) === 'and, but, because. Three small words that join your ideas.');
    check('teaching: three cards with word, meaning and example', (await page.locator('.s6-three__card').evaluateAll((els) => els.map((e) => [e.querySelector('b').textContent, e.querySelector('.s6-three__mean').textContent, e.querySelector('.s6-three__ex').textContent].join('|')).join(';'))) === "and|Add one more thing|I asked, and she helped me.;but|Show a different or opposite idea|I asked, but she spoke too fast.;because|Give the reason|I asked again because I didn't understand.");
    check('teaching: green plus, orange arrow, blue question mark (colour, word and icon together)', (await page.locator('.s6-three__word').evaluateAll((els) => els.map((e) => getComputedStyle(e).color + (e.querySelector('svg') ? '+icon' : '')).join(';'))) === 'rgb(37, 131, 77)+icon;rgb(183, 91, 22)+icon;rgb(36, 100, 168)+icon');
    await heard(page, 0);
    let s = await st(page);
    check('teaching: the narrator speaks by herself; Start is open at once and the timer has not started', (await started(page))[0] === 'teach-intro.mp3' && (await page.isEnabled('[data-act="start"]')) && !s.timerRunning && s.timeLeftS === 720 && (await instr(page)) === null);
    await shot(page, 's6-01-teach');
    await page.click('.s6-three__say[data-value="different"]');
    await heard(page, 1);
    check('teaching: an example can be heard (it stops the narrator: one sound at a time)', (await started(page)).at(-1) === 'teach-but.mp3');
    await page.click('[data-act="start"]');
    await phase(page, 'listen');
    await heard(page, 2);
    s = await st(page);
    check('Start: Sana’s message plays by itself, the timer starts, and the first dot is current', s.playing === 'sana' && (await started(page)).at(-1) === 'sana-voice.mp3' && s.timerRunning && (await dots(page)) === 'C--------');
    check('listen: no instruction while her message plays; the transcript is shown; the words cannot be chosen yet', (await instr(page)) === null && (await text(page, '.s6-msg')) === SANA && (await text(page, '.s6-count')) === 'Listen to Sana first.' && (await page.isDisabled('[data-act="check"]')));
    await page.waitForTimeout(1200);
    check('listen: the bar moves', (await page.evaluate(() => parseFloat(document.querySelector('.s6-voice__bar i').style.width))) > 2);
    await shot(page, 's6-02-listen');
    await page.click('[data-act="voice"]');
    await until(page, () => window.__audio.now === 0, null, 3000).catch(() => {});
    check('listen: her own play button pauses the message, and it does not move on', (await st(page)).voicePaused === true && (await st(page)).phase === 'listen');
    await page.click('[data-act="voice"]');
    check('…and carries on', (await st(page)).voicePaused === false);
    check('there is no Next or Continue button on the screen', (await nextButtons(page)).length === 0);
    await phase(page, 'highlight');
    check('once her message has ended, the words can be chosen by themselves, with the instruction', (await instr(page)) === 'Find the 4 joining words in Sana’s message. What does each one do?' && (await text(page, '.s6-count')) === '0 of 4 chosen');

    // find the four words
    check('highlight: every word is its own element; nothing is pre-marked', (await page.locator('.s6-msg--pick [data-word]').count()) === 37 && (await page.locator('.s6-msg--pick .is-hi, .s6-msg--pick .is-answer, .s6-msg--pick [data-tag]').count()) === 0 && (await page.evaluate(() => new Set([...document.querySelectorAll('.s6-msg--pick [data-word]')].map((w) => getComputedStyle(w).color + getComputedStyle(w).fontWeight + getComputedStyle(w).backgroundColor)).size)) === 1);
    check('highlight: the two “and”s are separate words', (await word(page, 15).textContent()) === 'and' && (await word(page, 32).textContent()) === 'and' && (await word(page, 8).textContent()) === 'but' && (await word(page, 21).textContent()) === 'because');
    await word(page, 8).click();
    check('a tap chooses a word: it appears in the first slot and the count says so', (await st(page)).selectedTokenIds.join() === '8' && (await text(page, '.s6-count')) === '1 of 4 chosen' && (await text(page, '.s6-slots li:nth-child(1)')) === 'but');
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
    let f = await bar(page);
    check('no fifth word: a neutral note in the bar asks to take one away first', (await st(page)).selectedTokenIds.length === 4 && f.kind === 'info' && f.text === 'You can choose 4 words. Tap one to take it away first.');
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
    f = await bar(page);
    check('first wrong check: “Not quite”, no hint in it, and the right words are kept', f.kind === 'fix' && f.title === 'Not quite' && f.text === 'You have 3 of the 4, and they stay chosen. Have another look.' && s.selectedTokenIds.join() === '8,15,21' && s.highlightAttempts === 1 && !s.hintVisible);
    check('…and the Hint button appears in the header', (await hintOn(page)) && s.hintShown);
    await shot(page, 's6-03-not-quite');
    await page.click('.lk-hint');
    f = await bar(page);
    check('Hint: the bar says where to look, and that sentence is marked', f.title === 'Hint' && f.text === 'There is one more. Look in the last sentence.' && (await page.locator('.s6-msg--pick [data-word].is-zone').count()) === 9 && (await word(page, 32).evaluate((el) => el.classList.contains('is-zone'))));
    await shot(page, 's6-04-hint');
    await word(page, 32).click();
    await page.click('[data-act="check"]');
    f = await bar(page);
    check('all four: “That’s it! 4 joining words.” (the brief’s “Yes” is the bar’s own first words)', f.kind === 'good' && f.title === 'That’s it!' && f.text === '4 joining words.' && (await st(page)).highlightResult === 'correct' && (await page.locator('.s6-msg--pick .is-answer').count()) === 4 && !(await hintOn(page)));
    check('…the four slots show the words, ticked', (await page.locator('.s6-slots li[data-kind="good"]').allTextContents()).join() === 'but,and,because,and');
    await phase(page, 'classify');
    check('classifying comes by itself once the feedback has been read', (await dots(page)) === 'DC-------');

    // classify
    const ROWS = [['but', 'different', 'Different: she was there, but the bus was late.', 'I reached the bus stand at eight, but the bus was late.'], ['and', 'add', 'Add: one more thing — she kept waiting.', 'I waited and waited.'], ['because', 'reason', 'Reason: why did she take an auto?', "I took an auto because I didn't want to be late."], ['and', 'add', 'Add: one more thing.', 'I reached on time, and I was so happy!']];
    for (const [i, [w, tag, fb, sentence]] of ROWS.entries()) {
      await until(page, (k) => window.stage6.getState().tagIndex === k, i);
      await page.waitForTimeout(150);
      check(`classify ${i + 1}: the question, its sentence, the word in focus and still neutral, three answers with icons`, (await instr(page)) === `What does “${w}” do here?` && (await text(page, '.s6-msg--one')) === sentence && (await text(page, '.s6-word.is-focus')) === w && (await page.locator('.s6-word.is-focus[data-tag]').count()) === 0 && (await page.locator('.s6-opt b').allTextContents()).join() === 'Add,Different,Reason' && (await page.locator('.s6-opt__icon svg').count()) === 3);
      if (i === 0) {
        await page.mouse.move(2, 2); // not hovering one
        await page.waitForTimeout(250);
        const look = await page.locator('.s6-opt').evaluateAll((els) => els.map((e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e).borderTopWidth, getComputedStyle(e).borderRadius, getComputedStyle(e).boxShadow].join(' ')));
        check('the answers are white option cards with a soft edge, not coloured blocks', look.every((x) => x.startsWith('rgb(255, 255, 255) 2px 14px') && !/0px [1-9]px 0px/.test(x)), look.join(' | '));
        const hover = await page.locator('.s6-opt >> nth=1').hover().then(() => page.waitForTimeout(250)).then(() => page.evaluate(() => getComputedStyle(document.querySelectorAll('.s6-opt')[1]).borderTopColor));
        check('…blue on hover', hover === 'rgb(53, 87, 197)', hover);
        await page.click('.s6-opt[data-value="add"]');
        f = await bar(page);
        check('first wrong answer: “Not quite”, that answer closes and turns amber, and Hint appears', f.title === 'Not quite' && f.text === 'Look at the two ideas it joins, and try again.' && (await page.isDisabled('.s6-opt[data-value="add"]')) && (await page.locator('.s6-opt.is-wrong').count()) === 1 && (await hintOn(page)));
        await page.click('.lk-hint');
        f = await bar(page);
        check('Hint: the brief’s question in the bar; the joining word and the two ideas it joins are marked', f.title === 'Hint' && f.text === 'Ask: is it one more thing, a different idea, or a reason?' && (await page.locator('.s6-msg--one.is-hint').count()) === 1 && (await page.locator('.s6-msg--one .is-idea1').count()) > 0 && (await page.locator('.s6-msg--one .is-idea2').count()) > 0);
        await shot(page, 's6-05-classify-hint');
      }
      if (i === 1) {
        await page.click('.s6-opt[data-value="reason"]');
        await page.click('.s6-opt[data-value="different"]');
        f = await bar(page);
        check('second wrong answer: “Here it is”, the right answer shown with a dashed green edge, and why', (await st(page)).tagResults['and-waited'] === 'revealed' && f.title === 'Here it is' && f.text === fb && (await page.locator('.s6-opt.is-answer[data-value="add"]').count()) === 1 && (await page.evaluate(() => getComputedStyle(document.querySelector('.s6-opt.is-answer')).borderTopStyle)) === 'dashed');
        await shot(page, 's6-06-classify-shown');
      } else {
        await page.click(`.s6-opt[data-value="${tag}"]`);
        f = await bar(page);
        check(`classify ${i + 1}: “That’s it!” with the exact feedback`, f.kind === 'good' && f.title === 'That’s it!' && f.text === fb);
      }
      check(`classify ${i + 1}: the word takes its tag’s colour and label`, (await page.locator(`.s6-word.is-focus[data-tag="${tag}"]`).count()) === 1 && (await text(page, `.s6-found li:nth-child(${i + 1}) .s6-tag`)) === { add: 'Add', different: 'Different', reason: 'Reason' }[tag] && (await nextButtons(page)).length === 0);
    }
    await phase(page, 'speak');
    s = await st(page);
    check('four words classified: the speaking cards come by themselves', s.task1Done && s.cardIndex === 0 && (await dots(page)) === 'DDDDDC---');

    // speaking cards
    for (const [n, [ideaA, ideaB, model]] of CARDS.entries()) {
      await until(page, (k) => window.stage6.getState().cardIndex === k, n);
      await page.waitForTimeout(200);
      check(`card ${n + 1}: the instruction and the two ideas`, (await instr(page)) === 'Say the two ideas as one sentence.' && (await page.locator('.s6-idea').allTextContents()).join('|') === `${ideaA}|${ideaB}`);
      check(`card ${n + 1}: no model shown before an attempt; the microphone is not open; Listen has nothing to play`, (await page.locator('.s6-model').isHidden()) && !(await st(page)).micActive && (await page.isDisabled('.lk-listen')));
      check(`card ${n + 1}: the dots: ${5 + n} done, this one in hand`, (await dots(page)) === 'D'.repeat(5 + n) + 'C' + '-'.repeat(3 - n));
      await page.click('[data-act="rec-start"]');
      await until(page, () => window.stage6.getState().recordingState === 'recording');
      await page.waitForTimeout(1200);
      if (n === 0) {
        check('recording: the light, the time and Done', (await st(page)).micActive && (await text(page, '.s6-rec__state')).includes('Recording') && /0:0[1-2]/.test(await text(page, '.s6-rec__time')) && (await text(page, '[data-act="rec-stop"]')).trim() === 'Done');
        await shot(page, 's6-07-recording');
      }
      const before = (await started(page)).length;
      await page.evaluate(() => { const d = document.querySelector('[data-act="rec-stop"]'); d.click(); d.click(); });
      await until(page, () => window.stage6.getState().modelShown);
      await heard(page, before);
      s = await st(page);
      f = await bar(page);
      check(`card ${n + 1}: Done keeps one clip and releases the microphone; the model follows by itself, heard and shown`, s.clips === 1 && !s.micActive && (await started(page)).slice(before).join() === `model-0${n + 1}.mp3` && (await text(page, '.s6-model__text')) === model && (await page.locator('.s6-model .s6-join-word').count()) === 1);
      check(`card ${n + 1}: the self-check in the bar; nothing is marked right or wrong`, f.kind === 'info' && f.text.startsWith(CHECK_LINE) && (await nextButtons(page)).length === 0);
      if (n === 1) check('card 2 says the “so” answer is fine too', f.text.includes('“I woke up late, so I missed the bus” is also fine.'));
      if (n === 0) {
        await shot(page, 's6-08-model');
        await page.click('[data-act="try-again"]');
        s = await st(page);
        check('Try again: the earlier clip is gone and the card is ready to record again', s.recordingState === 'idle' && s.clips === 0 && s.retryUsed && (await page.locator('.s6-model').isHidden()));
        await record(page);
        check('after the one retry there is no second “Try again”', (await page.locator('[data-act="try-again"]').count()) === 0 && (await page.locator('[data-act="play-mine"]').count()) === 1);
      }
      if (n === 2) {
        await until(page, () => window.stage6.getState().playing === null);
        const k = (await started(page)).length;
        await page.click('[data-act="play-mine"]');
        await heard(page, k);
        check('Play mine plays the learner’s own clip, and the card waits for it', (await started(page)).at(-1) === 'mine' && (await st(page)).cardIndex === 2);
      }
      if (n < 3) {
        await until(page, (k) => window.stage6.getState().cardIndex === k, n + 1);
        s = await st(page);
        check(`card ${n + 1}: moves on by itself once the model has been heard; the clip is deleted and the microphone is off`, s.completedCards.length === n + 1 && s.clips === 0 && !s.micActive);
      }
    }
    await phase(page, 'complete');
    await page.waitForTimeout(300);
    s = await st(page);
    check('completion: a simple acknowledgement with its ways out, no score and no Room 12 card', (await text(page, '.card__title')) === 'Well done' && (await page.locator('[data-act="exit"]').count()) === 1 && (await page.locator('[data-act="replay"]').count()) === 1 && !(await page.evaluate(() => /score|\d+\s*\/\s*\d+|%|Room 12/i.test(document.querySelector('.sheet').innerText))));
    check('the timer stopped at the end card; all nine dots done', !s.timerRunning && (await dots(page)) === 'DDDDDDDDD');
    check('completion fires once: onStageComplete({stage:6, completed:true}); saved on the learning path', (await page.evaluate(() => window.__done.join())) === '{"stage":6,"completed":true}' && (await page.evaluate(() => JSON.parse(localStorage.getItem('segment7.progress')).stage6)) === 'done');
    check('nothing left open: no clips, microphone off', s.clips === 0 && !s.micActive);
    check('sound never overlapped', (await page.evaluate(() => window.__audio.max)) <= 1);
    const foreign = log.requests.filter((r) => !r.url.startsWith(ORIGIN) && !r.url.startsWith('blob:') && !r.url.startsWith('data:'));
    check('no request left the site, none carried a body, all were GET', foreign.length === 0 && log.requests.every((r) => r.method === 'GET' && !r.body));
    check('nothing written to the console; no errors or missing files', log.console.length === 0 && log.errors.length === 0, [...log.console, ...log.errors].slice(0, 3).join(' | '));
    await shot(page, 's6-09-complete');
    await page.click('[data-act="replay"]');
    await phase(page, 'teach');
    check('Play again: the teaching card, with a full timer', (await st(page)).timeLeftS === 720 && !(await st(page)).timerRunning);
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
    await page.click('.lk-hint');
    check('a different missing word points at its own sentence', (await bar(page)).text === 'Look in the sentence about the bus stand.' && (await word(page, 8).evaluate((el) => el.classList.contains('is-zone'))));
    await word(page, 2).click();
    await page.click('[data-act="check"]');
    const s = await st(page);
    const f = await bar(page);
    check('second wrong check: “Here it is”, the four words with the reason, shown dashed', s.highlightResult === 'revealed' && s.selectedTokenIds.join() === T.join() && f.title === 'Here it is' && f.text === 'The four joining words are: but, and, because, and. Each one joins two ideas.' && (await page.locator('.s6-slots li[data-kind="shown"]').count()) === 4 && !(await hintOn(page)));
    await word(page, 2).click().catch(() => {});
    check('once settled the words can no longer be changed', (await st(page)).selectedTokenIds.join() === T.join());
    await phase(page, 'classify');
    check('…and the stage moves on to classifying by itself', (await st(page)).tagIndex === 0);
    await context.close();
  }

  // ---------------------------------------------------------------- pause, listen, timer
  console.log('\nPause, Listen and the stage timer');
  {
    const { context, page } = await open(browser, { query: 'fakeMic=1&read=600' });
    await page.click('[data-act="start"]');
    await phase(page, 'listen');
    await until(page, () => window.stage6.getState().playing === 'sana');
    await page.waitForTimeout(1500);
    const t0 = (await st(page)).timeLeftS;
    await page.click('.lk-pause');
    let s = await st(page);
    check('Pause: the pop-up opens, Sana’s message stops', s.paused && s.playing === null && (await text(page, '.lk-modal__title')) === 'Paused' && (await page.locator('.lk-modal .lk-btn').allTextContents()).join('|') === 'Resume|Start again|Back to the learning path');
    await page.waitForTimeout(2200);
    check('…the timer stands still and nothing moves on', (await st(page)).timeLeftS === (await st(page)).timeLeftS && Math.abs((await st(page)).timeLeftS - t0) <= 1 && (await st(page)).phase === 'listen');
    await shot(page, 's6-10-paused');
    const k = (await started(page)).length;
    await page.click('.lk-modal .lk-btn >> text=Resume');
    await heard(page, k);
    check('Resume: her message plays again from the start', (await st(page)).playing === 'sana' && !(await st(page)).paused && (await page.evaluate(() => parseFloat(document.querySelector('.s6-voice__bar i').style.width) || 0)) < 20);
    await page.evaluate(() => window.stage6.jump('highlight'));
    await page.waitForTimeout(200);
    await page.click('.lk-listen');
    await until(page, () => window.stage6.getState().playing === 'sana');
    check('Listen in the header plays Sana’s message again', (await st(page)).playing === 'sana');
    await page.evaluate(() => window.stage6.jump('classify'));
    await page.click('.s6-opt[data-value="different"]');
    await page.click('.lk-pause');
    await page.waitForTimeout(1500);
    check('a wait to move on is held while paused', (await st(page)).tagIndex === 0);
    await page.click('.lk-modal .lk-btn >> text=Resume');
    await until(page, () => window.stage6.getState().tagIndex === 1);
    check('…and runs on after Resume', (await st(page)).tagIndex === 1);
    await page.evaluate(() => window.stage6.jump('card:1'));
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage6.getState().recordingState === 'recording');
    await page.click('.lk-pause');
    await page.waitForTimeout(300);
    s = await st(page);
    const f = await bar(page);
    check('Pause while recording: the recording is discarded and the microphone released', s.recordingState === 'idle' && s.clips === 0 && !s.micActive && s.micNote === 'paused' && f.text === 'Recording stopped because the stage was paused. Record again when you are ready.');
    await page.click('.lk-modal .lk-btn >> text=Start again');
    await phase(page, 'teach');
    s = await st(page);
    check('“Start again” in the pop-up: the whole stage starts again from the teaching card', s.cardIndex === 0 && s.completedCards.length === 0 && !s.paused && s.timeLeftS === 720 && !s.timerRunning);
    await context.close();
  }
  {
    const { context, page } = await open(browser, { query: 'silent=1&fakeMic=1&read=400&limit=5' });
    check('?limit=5 sets the stage timer', (await text(page, '.lk-timer__text')) === '0:05');
    await toHighlight(page);
    await pick(page, [8, 15]);
    await until(page, () => !document.querySelector('.lk-modal').hidden);
    check('time is up: “Time is up” with “Start again”', (await text(page, '.lk-modal__title')) === 'Time is up' && (await page.locator('.lk-modal .lk-btn').allTextContents()).join() === 'Start again');
    await shot(page, 's6-11-time-up');
    await page.click('.lk-modal .lk-btn');
    await phase(page, 'teach');
    const s = await st(page);
    check('Start again: the whole stage starts afresh (choices cleared, a full timer)', s.selectedTokenIds.length === 0 && s.highlightAttempts === 0 && s.timeLeftS === 5 && !s.timerRunning && !(await hintOn(page)) && (await bar(page)).kind === '');
    await context.close();
  }
  {
    const { context, page } = await open(browser);
    await toSpeak(page);
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage6.getState().recordingState === 'recording');
    await hide(page, true);
    await page.waitForTimeout(400);
    const s = await st(page);
    check('page hidden while recording: the stage pauses, nothing is kept, the microphone is released', s.paused && !s.micActive && s.clips === 0 && s.recordingState === 'idle' && s.micNote === 'hidden');
    await hide(page, false);
    await page.click('.lk-modal .lk-btn >> text=Resume');
    await record(page, 400);
    check('recording works again afterwards', (await st(page)).clips === 1);
    await page.evaluate(() => window.stage6.unmount());
    await page.waitForTimeout(300);
    check('leaving releases the clip, the microphone and the sound', (await st(page)).clips === 0 && !(await st(page)).micActive);
    await context.close();
  }

  // ---------------------------------------------------------------- microphone refused, missing sound
  console.log('\nMicrophone refused; sound missing');
  {
    const plain = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
    const { page, log } = await open(plain, { query: 'silent=1&read=400', mic: false });
    await toSpeak(page);
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage6.getState().micNote !== null, null, 10000);
    const f = await bar(page);
    check('refused: a calm note in the bar, and “Done” for saying it aloud', f.kind === 'info' && f.text === 'The microphone is off for this page. Say it aloud instead.' && (await text(page, '[data-act="aloud"]')).trim() === 'Done' && (await text(page, '.s6-rec__state')) === 'Say it aloud, then choose Done.');
    await shot(page, 's6-12-refused');
    await page.click('[data-act="aloud"]');
    check('refused: the model text is shown even with no sound file, and no “Play mine”', (await text(page, '.s6-model__text')) === CARDS[0][2] && (await page.locator('[data-act="play-mine"]').count()) === 0);
    for (let i = 1; i < 4; i++) {
      await until(page, (k) => window.stage6.getState().cardIndex === k, i);
      await page.click('[data-act="rec-start"]');
      await until(page, () => window.stage6.getState().micNote !== null);
      await page.click('[data-act="aloud"]');
    }
    await phase(page, 'complete');
    check('refused: the whole stage can be finished without recording, with no errors', (await page.evaluate(() => window.__done.length)) === 1 && log.errors.length === 0, log.errors.join(' | '));
    await plain.close();
  }
  {
    const { context, page } = await open(browser, { query: 'silent=1&fakeMic=1&read=1500' });
    check('no sound files: the examples and Listen are greyed out, and Start works', (await page.locator('.s6-three__say:disabled').count()) === 3 && (await page.isDisabled('.lk-listen')));
    await page.click('[data-act="start"]');
    await phase(page, 'listen');
    check('no sound files: the voice message is marked “No sound” and the transcript is there', (await text(page, '.s6-voice__time')) === 'No sound' && (await page.isDisabled('[data-act="voice"]')) && (await text(page, '.s6-msg')) === SANA);
    await phase(page, 'highlight');
    check('…and the words become choosable once there has been time to read it', (await instr(page)) !== null);
    await context.close();
  }

  // ---------------------------------------------------------------- layout; keyboard and reduced motion
  console.log('\nLayout');
  for (const [name, viewport] of [['1440x900', { width: 1440, height: 900 }], ['1280x720', { width: 1280, height: 720 }], ['1920x1080', { width: 1920, height: 1080 }], ['tablet-1024x768', { width: 1024, height: 768 }], ['phone-landscape-844x390', { width: 844, height: 390 }], ['small-phone-360x640', { width: 360, height: 640 }], ['phone-portrait-390x844', { width: 390, height: 844 }]]) {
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
    for (const [id, sels] of [['teach', ['.card', '[data-act="start"]']], ['highlight', ['.s6-msg--pick', '[data-act="check"]']], ['classify', ['.s6-msg--one', '.s6-opt >> nth=0', '.s6-opt >> nth=2']], ['card:2', ['.s6-idea >> nth=1', '.s6-mic']], ['card:2:model', ['.s6-model__text', '[data-act="try-again"]']], ['done', ['[data-act="exit"]']]]) {
      await page.evaluate((x) => window.stage6.jump(x), id);
      await page.waitForTimeout(400);
      const out = await reach(sels);
      const tiny = await page.evaluate(() => [...document.querySelectorAll('.lk-body button, .lk-body a')].filter((el) => el.offsetParent && !el.hidden && (el.offsetWidth < 43.5 || el.offsetHeight < 43.5)).map((el) => el.dataset.act || el.className));
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight);
      const lips = await page.evaluate(() => [...document.querySelectorAll('.lk-body *')].filter((el) => el.offsetParent && /rgba?\([^)]*\) 0px [1-9]\d*px 0px 0px/.test(getComputedStyle(el).boxShadow)).map((el) => el.className));
      check(`${name}: ${id}: every control can be reached, the page itself does not scroll, targets of 44px or more, no solid lips`, !out && tiny.length === 0 && !sideways && lips.length === 0, out || tiny.join() || lips.slice(0, 3).join());
      await shot(page, `s6-layout-${name}-${id.replace(/:/g, '-')}`);
    }
    await context.close();
  }
  console.log('\nKeyboard and reduced motion');
  {
    const { context, page } = await open(browser, { query: 'silent=1&fakeMic=1&read=500' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const focused = () => page.evaluate(() => { const a = document.activeElement; return a?.dataset.act ? `${a.dataset.act}${a.dataset.value ? `:${a.dataset.value}` : ''}` : a?.dataset.word != null ? `word${a.dataset.word}` : a?.tagName; });
    const tabTo = async (want) => { for (let i = 0; i < 40; i++) { if ((await focused()) === want) return true; await page.keyboard.press('Tab'); } return false; };
    let ok = (await focused()) === 'start';
    await page.keyboard.press('Enter');
    await phase(page, 'highlight');
    ok = ok && (await tabTo('word0'));
    let at = 0;
    for (const t of T) { for (; at < t; at++) await page.keyboard.press('ArrowRight'); await page.keyboard.press('Space'); }
    check('keyboard: the four words can be chosen without a pointer, with a visible focus ring', (await st(page)).selectedTokenIds.join() === T.join() && (await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== 'none')));
    ok = ok && (await tabTo('check'));
    await page.keyboard.press('Enter');
    for (const [i, t] of ['different', 'add', 'reason', 'add'].entries()) {
      await until(page, (k) => window.stage6.getState().phase === 'classify' && window.stage6.getState().tagIndex === k && document.activeElement?.classList.contains('s6-opt'), i);
      ok = ok && (await tabTo(`tag:${t}`));
      await page.keyboard.press('Enter');
    }
    await phase(page, 'speak');
    for (let n = 0; n < 4; n++) {
      await until(page, (k) => window.stage6.getState().cardIndex === k && document.activeElement?.dataset.act === 'rec-start', n);
      await page.keyboard.press('Enter');
      await until(page, () => document.activeElement?.dataset.act === 'rec-stop');
      await page.keyboard.press('Enter');
      await until(page, () => window.stage6.getState().modelShown);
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

// Browser acceptance test for Stage 4. Serve the repository root, then:
//   node segment-7/stage-4/tests/browser.mjs
// Needs Google Chrome and playwright-core.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright-core'));
} catch {
  ({ chromium } = require('../../../segment-3/node_modules/playwright-core'));
}
const BASE = process.env.BASE || 'http://localhost:5173/segment-7/stage-4';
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
const st = (p) => p.evaluate(() => window.stage4.getState());
const until = (p, fn, arg, timeout = 15000) => p.waitForFunction(fn, arg, { timeout });
const step = (p, v) => until(p, (x) => [].concat(x).includes(window.stage4.getState().step), v);
const screen = (p, v) => until(p, (x) => window.stage4.getState().screen === x, v);
const shot = (p, n) => (SHOTS ? p.screenshot({ path: `${SHOTS}/${n}.png` }) : null);
const text = (p, sel) => p.textContent(sel);
const twice = (p, sel) => p.evaluate((s) => { const el = document.querySelector(s); el.click(); el.click(); }, sel);
const started = (p) => p.evaluate(() => window.__audio.started.slice());
/** Waits until more sounds have started than `n` (the 'playing' event comes a moment after the tap). */
const heard = (p, n) => p.waitForFunction((k) => window.__audio.started.length > k, n, { timeout: 8000 }).catch(() => {});
const word = (p, i) => p.locator(`[data-word="${i}"]`);
const lit = (p) => p.evaluate(() => [...document.querySelectorAll('.s4-word.is-hi')].map((w) => Number(w.dataset.word)));
const underlined = (p) => p.evaluate(() => [...document.querySelectorAll('.s4-word')].filter((w) => getComputedStyle(w).textDecorationLine.includes('underline')).map((w) => w.textContent).join(' '));
const hide = (p, on) => p.evaluate((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, on);
async function drag(page, from, to) {
  const a = await word(page, from).boundingBox();
  const b = await word(page, to).boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2 + a.height / 2, { steps: 4 });
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
  await page.mouse.up();
}

async function open(browser, { query = 'silent=1&hint=150&read=300', viewport = { width: 1280, height: 800 }, init = null, touch = false, keep = false, path = 'index.html' } = {}) {
  const context = await browser.newContext({ viewport, hasTouch: touch });
  await context.addInitScript(() => {
    window.__audio = { now: 0, max: 0, started: [] };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!this.__seen) {
        this.__seen = true;
        this.addEventListener('playing', () => { window.__audio.now++; window.__audio.max = Math.max(window.__audio.max, window.__audio.now); window.__audio.started.push(this.src.split('/assets/audio/')[1]); });
        const off = () => { if (window.__audio.now > 0) window.__audio.now--; };
        this.addEventListener('pause', off);
        this.addEventListener('ended', off);
      }
      return play.call(this);
    };
    window.__done = 0;
    window.addEventListener('activityComplete', () => window.__done++);
    window.__mic = 0;
    if (navigator.mediaDevices) { const g = navigator.mediaDevices.getUserMedia?.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = (...a) => { window.__mic++; return g(...a); }; }
  });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const log = { errors: [], console: [], requests: [] };
  page.on('console', (m) => { log.console.push(m.text()); if (m.type() === 'error') log.errors.push(m.text()); });
  page.on('pageerror', (e) => log.errors.push(String(e)));
  page.on('response', (r) => r.status() >= 400 && log.errors.push(`${r.status()} ${r.url()}`));
  page.on('request', (r) => log.requests.push({ url: r.url(), method: r.method() }));
  await page.goto(`${BASE}/${path}${query ? `?${query}` : ''}`);
  await page.waitForFunction(() => window.stage4);
  if (!keep) {
    await page.evaluate(() => { localStorage.removeItem('segment7.stage4'); localStorage.removeItem('segment7.progress'); });
    await page.reload();
    await page.waitForFunction(() => window.stage4);
  }
  return { context, page, log };
}
// the teaching card moves on by itself once the narration ends (or after a short read without sound)
const toFirst = async (page) => { await screen(page, 'QUESTION'); };
const bar = (p) => p.textContent('.lk-fb__text');
const dotsOf = (p) => p.locator('.lk-dots li').evaluateAll((els) => els.map((e) => e.className).join(','));
const pick = (page, id) => page.click(`.s4-opt[data-value="${id}"]`);

const Q = [
  { id: 'corridor', word: 'corridor', sentence: 'Walk down the corridor. Room 12 is the third door on the left.', opts: ['a long passage inside a building', 'a big garden', 'a staircase'], ok: "Yes. 'Walk down' and 'door' tell you it is inside a building.", hint: "Look at 'walk down' and 'door'.", clues: 'Walk down door', given: "The meaning is: a long passage inside a building. 'Walk down' and 'door' tell you it is inside a building." },
  { id: 'queue', word: 'queue', sentence: 'There is a long queue at the bank. Please wait for your turn.', opts: ['a line of people waiting', 'a kind of form', 'a closed door'], ok: "Yes. 'Wait for your turn' is the clue.", hint: "What do people do at a bank when it is busy? Look at 'wait'.", clues: 'wait for your turn', given: "The meaning is: a line of people waiting. 'Wait for your turn' is the clue." },
  { id: 'landmark', word: 'landmark', sentence: 'The temple is a good landmark. Everyone in the area knows it.', opts: ['a place that helps you find your way', 'a map', 'a bus stop'], ok: "Yes. 'Everyone knows it', so it helps people find a place.", hint: "Look at 'everyone in the area knows it'.", clues: 'Everyone in the area knows it', given: "The meaning is: a place that helps you find your way. 'Everyone knows it', so it helps people find a place." },
  { id: 'mild', word: 'mild', sentence: 'The doctor said the pain is mild, so you do not need to worry.', opts: ['not strong', 'very bad', 'new'], ok: "Yes. 'You do not need to worry' means it is not strong.", hint: "Would the doctor say 'don't worry' if the pain was very bad?", clues: 'you do not need to worry', given: "The meaning is: not strong. 'You do not need to worry' means it is not strong." },
  { id: 'urgent', word: 'urgent', sentence: 'This letter is urgent. Please give it to the manager today.', opts: ['must be done quickly', 'very long', 'not important'], ok: "Yes. 'Today' tells you it can't wait.", hint: "Look at 'today'. When must the manager get it?", clues: 'today', given: "The meaning is: must be done quickly. 'Today' tells you it can't wait." },
];
const LIB = [
  ['excuse-me', 'excuse me', 'Excuse me, where is Room 12?'], ['repeat', 'repeat', 'Could you repeat that, please?'], ['slowly', 'slowly', 'Please speak slowly.'], ['corridor', 'corridor', 'Walk down the corridor.'], ['queue', 'queue', 'Please wait in the queue.'],
  ['landmark', 'landmark', 'The temple is a good landmark.'], ['just-past', 'just past', 'The shop is just past the temple.'], ['behind', 'behind', 'Put the boxes behind the counter.'], ['in-front-of', 'in front of', 'Put the bags in front of the door.'], ['across-from', 'across from', 'The medical shop is across from the bank.'],
];

const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  // ---------------------------------------------------------------- the whole stage, with real sound
  console.log('\nThe whole stage, with the real sound files');
  {
    const { context, page, log } = await open(browser, { query: 'hint=400&read=900' });
    check('teaching card: title', (await text(page, '.s4-teach__title')) === 'Use the words around the word');
    check('teaching card: the narrator’s words', (await text(page, '.s4-teach__say')) === "Don't know a word? Look at the words around it. They give you clues.");
    check('teaching card: the example, with “wait” as the clue and “queue” in bold', (await text(page, '.s4-example__line')) === 'Please wait in the queue.' && (await text(page, '.s4-example__clue')) === 'wait' && (await text(page, '.s4-example__line b')) === 'queue');
    check('teaching card: the queue picture loaded', await page.evaluate(async () => { const i = document.querySelector('.s4-example__img'); await i.decode().catch(() => {}); return i.naturalWidth > 0; }));
    check('teaching card: no buttons on it (it moves on by itself)', (await page.locator('.sheet button').count()) === 0);
    await heard(page, 0);
    check('teaching card: the narration plays by itself', (await started(page)).join() === 'intro.mp3');
    check('teaching card: the timer waits for the opening to end', !(await st(page)).timerRunning && (await st(page)).timeLeftS === 720);
    await page.waitForTimeout(1500);
    check('teaching card: the underline and arrow are drawn', await page.evaluate(() => document.querySelector('.s4-example').classList.contains('is-shown') && getComputedStyle(document.querySelector('.s4-example__arrow')).opacity === '1'));
    await shot(page, 's4-01-teach');
    await screen(page, 'QUESTION');
    await until(page, () => window.__audio.now === 0, null, 3000).catch(() => {});
    check('after the narration the first sentence comes by itself, and the timer starts', (await st(page)).playing === null && (await st(page)).timerRunning);

    for (const [n, q] of Q.entries()) {
      await until(page, (i) => window.stage4.getState().questionIndex === i && window.stage4.getState().step === 'ask', n);
      await page.waitForTimeout(250);
      let s = await st(page);
      check(`${q.id}: the exact sentence`, (await text(page, '.s4-sentence')) === q.sentence, await text(page, '.s4-sentence'));
      check(`${q.id}: only the target word is bold`, await page.evaluate((w) => { const b = [...document.querySelectorAll('.s4-word')].filter((x) => Number(getComputedStyle(x).fontWeight) >= 700); return b.length === 1 && b[0].textContent === w; }, q.word));
      check(`${q.id}: the three meanings, in the brief's order`, (await page.locator('.s4-opt__label').allTextContents()).join('|') === q.opts.join('|'));
      check(`${q.id}: starts clean: no clue shown, no card chosen, no highlight, no feedback, no Hint`, (await underlined(page)) === '' && (await page.locator('.s4-opt[aria-pressed="true"], .s4-opt.is-wrong').count()) === 0 && (await lit(page)).length === 0 && (await bar(page)) === '' && (await page.locator('.lk-hint').isHidden()));
      check(`${q.id}: all three cards are open without any highlighting`, (await page.locator('.s4-opt:not(:disabled)').count()) === 3);
      const dots = await dotsOf(page);
      check(`${q.id}: header dots show ${n} done and this sentence as the long bar`, dots === Q.map((_, i) => (i < n ? 'is-done' : i === n ? 'is-current' : '')).join(','), dots);
      check(`${q.id}: the instruction panel asks the question`, (await text(page, '.lk-instr p')) === `What does “${q.word}” mean? Highlight words that help you guess the meaning.`);
      if (n === 0) {
        check('the sentence card says highlighting is optional', (await text(page, '.s4-prompt')) === 'You can skip this.');
        check('visual on the left, answers on the right', await page.evaluate(() => document.querySelector('.s4-visual').getBoundingClientRect().right <= document.querySelector('.s4-pick').getBoundingClientRect().left));
        await shot(page, 's4-02-sentence');
      }
      // sound: only on a tap, the exact clip, once
      const before = (await started(page)).length;
      check(`${q.id}: the sentence is not read out by itself`, s.audioStatus === 'idle');
      await page.click('[data-act="speak"]');
      await until(page, (id) => window.stage4.getState().playing === `q:${id}`, q.id);
      await heard(page, before);
      check(`${q.id}: the speaker plays this sentence's clip`, (await started(page)).slice(before).join() === `questions/${q.id}.mp3`);
      if (n === 0) {
        await until(page, () => window.stage4.getState().playing === null, null, 12000);
        check('the clip plays once and stops (no loop)', (await started(page)).slice(before).length === 1);
        await page.click('[data-act="speak"]');
        await until(page, () => window.stage4.getState().playing === 'q:corridor');
        await heard(page, before + 1);
        check('a second tap plays it again (replay is allowed)', (await started(page)).slice(before).length === 2);
        await page.click('[data-act="speak"]');
        check('a tap while it plays stops it', (await st(page)).playing === null);
      }

      if (n === 0 || n === 3 || n === 4) {
        // answered correctly straight away, with no highlighting
        await pick(page, 'A');
        await step(page, 'resolved');
        s = await st(page);
        check(`${q.id}: correct: "That’s it!" and the reason in the green bar, a tick, and "Correct" on the card`, (await bar(page)) === `That’s it!${q.ok.replace(/^Yes\.\s*/, '')}` && s.resolved === 'correct' && (await text(page, '.s4-opt.is-right .s4-opt__tag')) === 'Correct' && (await page.getAttribute('.lk-fb', 'data-kind')) === 'good' && (await page.locator('.lk-fb__icon svg').count()) === 1, await bar(page));
      } else if (n === 1) {
        // unrelated highlights, then one wrong choice, then the right one
        await drag(page, 0, 2);
        await word(page, 4).click(); // the target itself
        check('highlighting unrelated words and the target: accepted, no comment, no clues given away', (await st(page)).highlightedTokenIds.join() === '0,1,2,4' && (await bar(page)) === '' && (await underlined(page)) === '');
        await pick(page, 'B');
        await step(page, 'firstWrong');
        check('first wrong: "Not quite" and the exact hint in the amber bar', (await bar(page)) === `Not quite${q.hint}` && (await page.getAttribute('.lk-fb', 'data-kind')) === 'fix', await bar(page));
        check('first wrong: the Hint button appears in the header', (await page.locator('.lk-hint').isVisible()) && (await st(page)).hintShown);
        check('first wrong: the expected clues are underlined', (await underlined(page)) === q.clues, await underlined(page));
        check('first wrong: the learner’s own highlights are kept', (await lit(page)).join() === '0,1,2,4');
        check('first wrong: the cards are held for a moment (no double choice)', (await page.locator('.s4-opt:not(:disabled)').count()) === 0);
        await shot(page, 's4-03-first-wrong');
        await step(page, 'retry');
        check('then one more try: the wrong card is closed and marked in words, the other two are open', (await page.isDisabled('.s4-opt[data-value="B"]')) && (await text(page, '.s4-opt[data-value="B"] .s4-opt__tag')) === 'Not this one' && (await page.locator('.s4-opt:not(:disabled)').count()) === 2);
        await page.click('.lk-hint');
        check('Hint: the hint is read in the bar and the clue words glow again', (await bar(page)) === `Hint${q.hint}` && (await page.evaluate(() => document.querySelector('.s4-sentence').classList.contains('is-glow'))));
        await pick(page, 'A');
        await step(page, 'resolved');
        check('correct on the second try: the exact feedback, and Hint goes away', (await bar(page)) === `That’s it!${q.ok.replace(/^Yes\.\s*/, '')}` && (await st(page)).resolved === 'correct' && (await page.locator('.lk-hint').isHidden()));
      } else {
        // two wrong choices: the meaning is given
        await pick(page, 'C');
        await step(page, 'retry');
        await pick(page, 'B');
        await step(page, 'resolved');
        s = await st(page);
        check('second wrong: "Here it is", the meaning and its reason', (await bar(page)) === `Here it is${q.given}`, await bar(page));
        check('second wrong: the right card says "The meaning", not "Correct"', s.resolved === 'revealed' && (await text(page, '.s4-opt[data-value="A"] .s4-opt__tag')) === 'The meaning' && (await page.locator('.s4-opt.is-right').count()) === 0);
        check('second wrong: no third try', (await page.locator('.s4-opt:not(:disabled)').count()) === 0 && s.attemptCount === 2);
        await shot(page, 's4-07-meaning-given');
      }
      check(`${q.id}: once settled, the clues are shown and the cards are locked`, (await underlined(page)) === q.clues && (await page.locator('.s4-opt:not(:disabled)').count()) === 0);
      await drag(page, 0, 1);
      check(`${q.id}: a settled sentence can no longer be highlighted`, (await st(page)).highlightedTokenIds.join() === (n === 1 ? '0,1,2,4' : ''));
      check(`${q.id}: no score, stars or marks`, !(await page.evaluate(() => /score|\bstars?\b|\d+\s*\/\s*\d+|%/i.test(document.querySelector('.s4-main').innerText))));
      check(`${q.id}: no Continue button`, (await page.locator('.s4-main button.btn').count()) === 0);
      if (n === 4) check('the fifth sentence counts as done before leaving it', (await st(page)).completedIds.length === 5);
      if (n < 4) {
        await until(page, (i) => window.stage4.getState().questionIndex === i, n + 1);
        check(`${q.id}: the next sentence comes by itself, exactly one on`, (await st(page)).questionIndex === n + 1 && (await st(page)).completedIds.length === n + 1);
      }
    }

    // library
    await screen(page, 'LIBRARY');
    await page.waitForTimeout(300);
    check('library: ten cards, the exact words and sentences, in order', (await page.locator('.s4-card').evaluateAll((els) => els.map((e) => `${e.querySelector('b').textContent}|${e.querySelector('.s4-card__text span').textContent}`).join(';'))) === LIB.map(([, w, e]) => `${w}|${e}`).join(';'));
    check('library: every card has its picture', await page.evaluate(async () => { const imgs = [...document.querySelectorAll('.s4-card__img')]; await Promise.all(imgs.map((i) => i.decode?.().catch(() => {}))); return imgs.length === 10 && imgs.every((i) => i.naturalWidth > 0 && i.alt.length > 3); }));
    check('library: it is not a quiz (nothing to answer)', (await page.locator('.s4-lib input, .s4-lib .s4-opt').count()) === 0);
    await shot(page, 's4-12-library');
    const a = (await started(page)).length;
    for (const [k, [id]] of LIB.entries()) {
      await page.click(`.s4-card__say[data-value="${id}"]`);
      await until(page, (x) => window.stage4.getState().playing === `v:${x}`, id);
      await heard(page, a + k);
    }
    check('library: each speaker plays its own word clip', (await started(page)).slice(a).join() === LIB.map(([id]) => `vocab/${id}.mp3`).join());
    check('library: starting one stops the one before', (await page.evaluate(() => window.__audio.max)) <= 1);
    await page.click('[data-act="leave-library"]');
    await screen(page, 'COMPLETE');
    check('leaving the library stops the sound', (await st(page)).playing === null);
    check('completion: the reminder to look for clues', (await text(page, '.card .lead')) === 'Don’t know a word? Look for the clues around it.');
    check('completion is reported once and saved on the learning path', (await page.evaluate(() => window.__done)) === 1 && (await page.evaluate(() => JSON.parse(localStorage.getItem('segment7.progress')).stage4)) === 'done');
    check('only finished sentence ids were stored, and they are cleared at the end', (await page.evaluate(() => localStorage.getItem('segment7.stage4'))) === null);
    await shot(page, 's4-13-complete');
    await page.click('[data-act="open-library"]');
    await screen(page, 'LIBRARY');
    check('the library stays available from the completion screen', (await text(page, '[data-act="leave-library"]')) === 'Back' && (await page.locator('.s4-card').count()) === 10);
    await page.click('[data-act="leave-library"]');
    await screen(page, 'COMPLETE');
    check('…and Back returns to the completion screen, without completing twice', (await page.evaluate(() => window.__done)) === 1);
    check('sound never overlapped', (await page.evaluate(() => window.__audio.max)) <= 1);
    check('the microphone was never asked for', (await page.evaluate(() => window.__mic)) === 0);
    const foreign = log.requests.filter((r) => !r.url.startsWith(ORIGIN) && !r.url.startsWith('blob:') && !r.url.startsWith('data:'));
    check('no request left the site', foreign.length === 0, foreign.map((r) => r.url).join(' '));
    check('every request was a plain GET', log.requests.every((r) => r.method === 'GET'));
    check('nothing was written to the console; no errors or missing files', log.console.length === 0 && log.errors.length === 0, [...log.console, ...log.errors].slice(0, 3).join(' | '));
    await page.click('[data-act="exit"]');
    await page.waitForURL(/path\.html/, { timeout: 8000 });
    check('Continue returns to the learning path', true);
    await context.close();
  }

  // ---------------------------------------------------------------- highlighting
  console.log('\nHighlighting: mouse, touch, keyboard');
  {
    const { context, page } = await open(browser);
    await toFirst(page);
    await drag(page, 0, 1);
    check('mouse: dragging across two words highlights both', (await st(page)).highlightedTokenIds.join() === '0,1' && (await lit(page)).join() === '0,1');
    await drag(page, 12, 8);
    check('mouse: dragging backwards highlights the whole run', (await st(page)).highlightedTokenIds.join() === '0,1,8,9,10,11,12');
    await drag(page, 10, 12);
    check('mouse: a drag that starts on a highlighted word removes that run', (await st(page)).highlightedTokenIds.join() === '0,1,8,9');
    await word(page, 3).click();
    check('a tap highlights one word, the target included', (await st(page)).highlightedTokenIds.join() === '0,1,3,8,9');
    await word(page, 3).click();
    check('a second tap removes it', (await st(page)).highlightedTokenIds.join() === '0,1,8,9');
    check('yellow behind dark text, different from the bold target', await page.evaluate(() => { const h = getComputedStyle(document.querySelector('.s4-word.is-hi')); const t = getComputedStyle(document.querySelector('.s4-word.is-target')); return h.backgroundColor === 'rgb(255, 224, 138)' && h.color === 'rgb(14, 26, 64)' && t.backgroundColor === 'rgba(0, 0, 0, 0)'; }));
    check('the gap between two highlighted words is filled, so a phrase reads as one mark', await page.evaluate(() => document.querySelector('[data-gap="0"]').classList.contains('is-hi') && !document.querySelector('[data-gap="1"]').classList.contains('is-hi')));
    check('Clear highlights is offered once something is highlighted', await page.locator('[data-act="clear"]').isVisible());
    await page.click('[data-act="clear"]');
    check('Clear highlights removes them all and hides itself', (await st(page)).highlightedTokenIds.length === 0 && (await lit(page)).length === 0 && (await page.locator('[data-act="clear"]').isHidden()));

    // a drag that is cancelled leaves things as they were
    await word(page, 5).click();
    const res = await page.evaluate(() => {
      const mid = (i) => { const r = document.querySelector(`[data-word="${i}"]`).getBoundingClientRect(); return { clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }; };
      const opt = (i) => ({ bubbles: true, cancelable: true, pointerId: 41, pointerType: 'touch', button: 0, isPrimary: true, ...mid(i) });
      document.querySelector('[data-word="8"]').dispatchEvent(new PointerEvent('pointerdown', opt(8)));
      window.dispatchEvent(new PointerEvent('pointermove', opt(11)));
      const during = [...document.querySelectorAll('.s4-word.is-hi')].map((w) => Number(w.dataset.word)).join();
      window.dispatchEvent(new PointerEvent('pointercancel', opt(11)));
      return { during, after: [...document.querySelectorAll('.s4-word.is-hi')].map((w) => Number(w.dataset.word)).join() };
    });
    check('a cancelled drag shows while it lasts, then leaves the highlights as they were', res.during === '5,8,9,10,11' && res.after === '5' && (await st(page)).highlightedTokenIds.join() === '5', JSON.stringify(res));
    await page.click('[data-act="clear"]');

    // keyboard
    await word(page, 0).focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    check('keyboard: arrows move word by word, Space or Enter highlights', (await st(page)).highlightedTokenIds.join() === '0,2' && (await page.evaluate(() => document.activeElement.dataset.word)) === '2');
    await page.keyboard.press('End');
    await page.keyboard.press('Space');
    await page.keyboard.press('Home');
    await page.keyboard.press('Space');
    check('keyboard: Home and End jump to the ends; Space on a highlighted word removes it', (await st(page)).highlightedTokenIds.join() === '2,12');
    check('keyboard: the sentence is one tab stop', (await page.locator('.s4-word[tabindex="0"]').count()) === 1);
    check('keyboard: a focused word shows a focus ring', await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== 'none'));
    check('each word says whether it is highlighted (aria-pressed)', (await word(page, 2).getAttribute('aria-pressed')) === 'true' && (await word(page, 3).getAttribute('aria-pressed')) === 'false');
    await context.close();
  }
  {
    // wrapped lines, and touch
    const { context, page } = await open(browser, { viewport: { width: 390, height: 844 }, touch: true });
    await toFirst(page);
    const a = await word(page, 2).boundingBox();
    const b = await word(page, 9).boundingBox();
    check('on a phone the sentence wraps onto more than one line', b.y > a.y + a.height);
    await drag(page, 2, 9);
    check('mouse: a drag from one line to a later line highlights everything between', (await st(page)).highlightedTokenIds.join() === '2,3,4,5,6,7,8,9');
    await page.click('[data-act="clear"]');
    const cdp = await context.newCDPSession(page);
    const pt = (r) => ({ x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) });
    const c = await word(page, 10).boundingBox();
    const scrollBefore = await page.evaluate(() => [scrollX, scrollY, document.querySelector('.s4-q').scrollTop].join());
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt(a)] });
    for (const r of [await word(page, 4).boundingBox(), await word(page, 7).boundingBox(), c]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pt(r)] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(200);
    check('touch: a finger dragged across lines highlights the run', (await st(page)).highlightedTokenIds.join() === '2,3,4,5,6,7,8,9,10', (await st(page)).highlightedTokenIds.join());
    check('touch: the page did not scroll while dragging in the sentence', (await page.evaluate(() => [scrollX, scrollY, document.querySelector('.s4-q').scrollTop].join())) === scrollBefore);
    const again = await word(page, 10).boundingBox();
    check('the sentence does not move when highlights appear', Math.abs(again.y - c.y) < 1 && Math.abs(again.x - c.x) < 1);
    await page.touchscreen.tap(again.x + again.width / 2, again.y + again.height / 2);
    await page.waitForTimeout(150);
    check('touch: a tap toggles one word', (await st(page)).highlightedTokenIds.join() === '2,3,4,5,6,7,8,9');
    check('scrolling is only held inside the sentence', await page.evaluate(() => getComputedStyle(document.querySelector('.s4-sentence')).touchAction === 'none' && getComputedStyle(document.querySelector('.s4-opts')).touchAction === 'auto'));
    await context.close();
  }

  // ---------------------------------------------------------------- time: the header timer, Pause
  console.log('\nTime: the header timer, Pause, Start again');
  {
    const { context, page } = await open(browser, { query: 'silent=1&hint=150&read=300&limit=4' });
    check('the timer shows the stage limit while the opening runs', (await text(page, '.lk-timer__text')) === '0:04' && !(await st(page)).timerRunning);
    await toFirst(page);
    await pick(page, 'A');
    await until(page, () => window.stage4.getState().questionIndex === 1);
    await drag(page, 0, 1);
    check('the timer runs during the sentences', (await st(page)).timerRunning && (await st(page)).timeLeftS <= 4);
    await page.click('.lk-pause');
    const held = (await st(page)).timeLeftS;
    await page.waitForTimeout(1500);
    check('Pause: a pop-up with Resume, Start again and Back to the learning path', (await text(page, '.lk-modal__title')) === 'Paused' && (await page.locator('.lk-modal .lk-btn').allTextContents()).join('|') === 'Resume|Start again|Back to the learning path');
    check('Pause stops the timer', (await st(page)).paused && (await st(page)).timeLeftS === held);
    await page.keyboard.press('Escape');
    check('Escape resumes', !(await st(page)).paused && (await page.locator('.lk-modal').isHidden()));
    await page.waitForSelector('.lk-modal__title:has-text("Time is up")', { timeout: 8000 });
    check('at 0: "Time is up"', true);
    await shot(page, 's4-timeup');
    await page.click('.lk-modal .lk-btn');
    await screen(page, 'TEACHING');
    const s = await st(page);
    check('Start again: the stage starts again from the teaching card, nothing kept', s.completedIds.length === 0 && s.timeLeftS === 4 && !s.timerRunning && (await page.evaluate(() => localStorage.getItem('segment7.stage4'))) === null);
    await toFirst(page);
    await hide(page, true);
    check('hiding the page opens the pause pop-up', (await st(page)).paused && (await text(page, '.lk-modal__title')) === 'Paused');
    await hide(page, false);
    await page.click('.lk-modal .lk-btn:has-text("Start again")');
    await screen(page, 'TEACHING');
    check('Start again from the pause pop-up restarts the stage', (await st(page)).completedIds.length === 0 && !(await st(page)).paused);
    await context.close();
  }
  {
    const { context, page } = await open(browser, { query: 'hint=150&read=300' });
    await toFirst(page);
    await page.click('.lk-listen');
    await until(page, () => window.stage4.getState().playing === 'q:corridor');
    check('Listen in the header plays the sentence', true);
    await page.click('.lk-pause');
    check('Pause stops the sound', (await st(page)).playing === null);
    await page.click('.lk-modal .lk-btn:has-text("Resume")');
    await pick(page, 'A');
    await step(page, 'resolved');
    await page.click('.lk-pause');
    await page.waitForTimeout(900);
    check('while paused the screen does not move on', (await st(page)).questionIndex === 0);
    await page.click('.lk-modal .lk-btn:has-text("Resume")');
    await until(page, () => window.stage4.getState().questionIndex === 1, null, 4000);
    check('after Resume it moves on', true);
    await context.close();
  }

  // ---------------------------------------------------------------- no sound, blocked sound
  console.log('\nSound missing or blocked');
  {
    const { context, page, log } = await open(browser, { query: 'silent=1&hint=100' });
    check('no sound files: Listen in the header is greyed out on the teaching card', await page.isDisabled('.lk-listen'));
    await toFirst(page);
    check('no sound files: the teaching card still moved on; the speaker is off and the sentence is readable', (await page.isDisabled('[data-act="speak"]')) && (await page.isDisabled('.lk-listen')) && (await text(page, '.s4-sentence')) === Q[0].sentence);
    for (let i = 0; i < 5; i++) { await until(page, (k) => window.stage4.getState().questionIndex === k && window.stage4.getState().step === 'ask', i); await pick(page, 'A'); await step(page, 'resolved'); }
    await screen(page, 'LIBRARY');
    check('no sound files: the library still shows every word and sentence', (await page.locator('.s4-card').count()) === 10 && (await page.locator('.s4-card__say:disabled').count()) === 10);
    await page.click('[data-act="leave-library"]');
    await screen(page, 'COMPLETE');
    check('no sound files: the stage can be finished, with no errors', (await page.evaluate(() => window.__done)) === 1 && log.errors.length === 0, log.errors.join(' | '));
    await context.close();
  }
  {
    const { context, page, log } = await open(browser, { query: 'hint=100&read=300', init: () => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('blocked', 'NotAllowedError')); } });
    await toFirst(page);
    check('playback refused by the browser: the teaching card still moves on by itself', (await st(page)).playing === null);
    await page.click('[data-act="speak"]');
    await page.waitForTimeout(300);
    await pick(page, 'A');
    await step(page, 'resolved');
    check('playback refused: the sentence can still be answered, with no errors', (await st(page)).resolved === 'correct' && log.errors.length === 0, log.errors.join(' | '));
    await context.close();
  }

  // ---------------------------------------------------------------- library from the learning path; saved progress
  console.log('\nLibrary from the learning path; saved progress');
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${ORIGIN}/segment-7/path.html`);
    await page.evaluate(() => { localStorage.removeItem('segment7.progress'); localStorage.removeItem('segment7.stage4'); });
    await page.reload();
    await page.waitForSelector('.path__extra');
    check('the learning path has a "Word library" link, before Stage 4 is done', (await text(page, '.path__extra')).trim() === 'Word library');
    await shot(page, 's4-path-link');
    await page.click('.path__extra');
    await page.waitForFunction(() => window.stage4);
    await page.waitForTimeout(400);
    let s = await st(page);
    check('it opens the library alone: ten cards, no sentences first', s.screen === 'LIBRARY' && s.entryOrigin === 'menu' && (await page.locator('.s4-card').count()) === 10);
    check('its button reads "Back to the path"', (await text(page, '[data-act="leave-library"]')) === 'Back to the path');
    await page.click('.s4-card__say[data-value="queue"]');
    await until(page, () => window.stage4.getState().playing === 'v:queue');
    await page.click('[data-act="leave-library"]');
    await page.waitForURL(/path\.html/, { timeout: 8000 });
    check('leaving goes back to the learning path, and the stage is not marked done', (await page.evaluate(() => JSON.parse(localStorage.getItem('segment7.progress') || '{}').stage4)) === undefined);
    check('library from the path: no errors', errors.length === 0, errors.join(' | '));
    await context.close();
  }
  {
    const { context, page } = await open(browser);
    await toFirst(page);
    for (let i = 0; i < 2; i++) { await until(page, (k) => window.stage4.getState().questionIndex === k && window.stage4.getState().step === 'ask', i); await drag(page, 0, 1); await pick(page, 'A'); await step(page, 'resolved'); }
    await until(page, () => window.stage4.getState().questionIndex === 2);
    await drag(page, 0, 1);
    check('only finished sentence ids are stored on the device', (await page.evaluate(() => localStorage.getItem('segment7.stage4'))) === '{"completedIds":["corridor","queue"]}');
    await page.reload();
    await page.waitForFunction(() => window.stage4);
    await toFirst(page);
    const s = await st(page);
    check('after a reload the stage carries on at the first unfinished sentence, with nothing else remembered', s.questionIndex === 2 && s.completedIds.join() === 'corridor,queue' && s.highlightedTokenIds.length === 0 && (await page.locator('.lk-dots li.is-done').count()) === 2);
    await context.close();
  }

  // ---------------------------------------------------------------- leaving cleanly
  console.log('\nLeaving cleanly');
  {
    const { context, page, log } = await open(browser, { query: 'hint=100&read=300' });
    await toFirst(page);
    await page.click('[data-act="speak"]');
    await until(page, () => window.stage4.getState().playing === 'q:corridor');
    await page.evaluate(() => window.stage4.unmount());
    const a = (await st(page)).timeLeftS;
    await page.waitForTimeout(1300);
    const b = (await st(page)).timeLeftS;
    await word(page, 0).click().catch(() => {});
    check('unmount stops the sound, the clock and the sentence’s listeners', (await page.evaluate(() => window.__audio.now)) === 0 && a === b && (await lit(page)).length === 0 && log.errors.length === 0);
    check('the stage’s styles are all under .s4 (nothing leaks to other pages)', await page.evaluate(async () => { const css = await (await fetch('./styles.css')).text(); const body = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@import[^;]+;/, '').replace(/@font-face\s*{[^}]*}/g, '').replace(/@keyframes\s+[\w-]+\s*{(?:[^{}]*{[^}]*})*\s*}/g, ''); const sels = [...body.matchAll(/(^|})\s*([^@{}][^{}]*){/g)].map((m) => m[2].trim()); const bad = sels.flatMap((s) => s.split(',')).map((s) => s.trim()).filter((s) => s && !s.startsWith('@') && !/^\.s4\b|^\.s4-/.test(s) && !/^(from|to|\d+%)$/.test(s)); return bad.length === 0 ? true : bad.join(' ; '); }) === true);
    await context.close();
  }

  // ---------------------------------------------------------------- layout
  console.log('\nLayout');
  for (const [name, viewport] of [['1280x720', { width: 1280, height: 720 }], ['1920x1080', { width: 1920, height: 1080 }], ['tablet-1024x768', { width: 1024, height: 768 }], ['phone-landscape-844x390', { width: 844, height: 390 }], ['phone-portrait-390x844', { width: 390, height: 844 }]]) {
    const { context, page } = await open(browser, { viewport, query: 'hint=100&read=60000' });
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight);
    const inside = async (sels) => {
      for (const sel of sels) {
        const r = await page.locator(sel).first().boundingBox();
        if (!r || r.x < -1 || r.y < -1 || r.x + r.width > viewport.width + 1 || r.y + r.height > viewport.height + 1) return sel;
      }
      return '';
    };
    const small = () => page.evaluate(() => [...document.querySelectorAll('.s4-main button, .sheet button')].filter((el) => el.offsetParent && !el.hidden && (el.offsetWidth < 43.5 || el.offsetHeight < 43.5)).map((el) => el.dataset.act));
    const clipped = () => page.evaluate(() => [...document.querySelectorAll('.s4-opt__label, .s4-sentence, .lk-fb__text, .lk-instr p, .s4-card__text')].filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 1).length);
    for (const [id, sels] of [
      ['teach', ['.card', '.lk-bar', '.lk-timer']],
      ['landmark:ask', ['.lk-instr', '.s4-sentence', '.s4-speak', '.s4-opt >> nth=0', '.s4-opt >> nth=2']],
      ['landmark:hint', ['.s4-sentence', '.s4-opt >> nth=2', '.lk-fb', '.lk-hint']],
      ['mild:shown', ['.s4-sentence', '.s4-opt >> nth=2', '.lk-fb']],
      ['library', ['.s4-lib__title', '[data-act="leave-library"]', '.s4-card >> nth=0']],
    ]) {
      await page.evaluate((x) => window.stage4.jump(x), id);
      await page.waitForTimeout(450);
      const out = await inside(sels);
      const tiny = await small();
      const cut = await clipped();
      check(`${name}: ${id} is on screen, nothing cut off or scrolling sideways, targets of 44px or more`, (await fits()) && !out && tiny.length === 0 && cut === 0, out || tiny.join() || `${cut} clipped`);
      if (name.startsWith('1280') && id === 'landmark:ask') {
        const px = await page.evaluate(() => [parseFloat(getComputedStyle(document.querySelector('.s4-sentence')).fontSize), parseFloat(getComputedStyle(document.querySelector('.s4-opt')).fontSize)]);
        check('desktop type: sentence 30 to 44 px, choices 20 to 26 px', px[0] >= 30 && px[0] <= 44 && px[1] >= 20 && px[1] <= 26, px.join(' / '));
      }
      await shot(page, `s4-layout-${name}-${id.replace(':', '-')}`);
    }
    await context.close();
  }

  // ---------------------------------------------------------------- keyboard, reduced motion
  console.log('\nKeyboard and reduced motion');
  {
    const { context, page } = await open(browser, { query: 'silent=1&hint=100&read=1500' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const focused = () => page.evaluate(() => { const a = document.activeElement; return a?.dataset.act ? `${a.dataset.act}${a.dataset.value || ''}` : a?.dataset.word != null ? `word${a.dataset.word}` : a?.tagName; });
    const tabTo = async (want) => {
      for (let i = 0; i < 30; i++) {
        if ((await focused()) === want) return true;
        await page.keyboard.press('Tab');
      }
      return false;
    };
    check('reduced motion: the underline and arrow are simply there', await page.evaluate(async () => { await new Promise((r) => setTimeout(r, 700)); return getComputedStyle(document.querySelector('.s4-example__arrow')).opacity === '1'; }));
    let ok = true;
    await screen(page, 'QUESTION');
    for (let i = 0; i < 5; i++) {
      await until(page, (k) => window.stage4.getState().questionIndex === k && window.stage4.getState().step === 'ask', i);
      if (i === 0) {
        ok = ok && (await tabTo('word0'));
        await page.keyboard.press('Space');
        check('keyboard only: a word can be highlighted', (await st(page)).highlightedTokenIds.join() === '0');
        ok = ok && (await tabTo('selectB'));
        await page.keyboard.press('Enter');
        await step(page, 'retry');
        check('reduced motion: the clues are still underlined after a wrong choice', (await underlined(page)) === Q[0].clues);
      }
      ok = ok && (await tabTo('selectA'));
      await page.keyboard.press('Enter');
      await step(page, 'resolved');
    }
    await screen(page, 'LIBRARY');
    ok = ok && (await focused()) === 'leave-library';
    await page.keyboard.press('Enter');
    await screen(page, 'COMPLETE');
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

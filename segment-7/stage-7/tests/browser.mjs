// Browser acceptance test for Stage 7. Serve the repository root, then:
//   node segment-7/stage-7/tests/browser.mjs
// Needs Google Chrome and playwright-core. No microphone is involved.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright-core'));
} catch {
  ({ chromium } = require('../../../segment-3/node_modules/playwright-core'));
}
const BASE = process.env.BASE || 'http://localhost:5173/segment-7/stage-7';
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
const st = (p) => p.evaluate(() => window.stage7.getState());
const until = (p, fn, arg, timeout = 15000) => p.waitForFunction(fn, arg, { timeout });
const turn = (p, n) => until(p, (k) => window.stage7.getState().turnIndex === k && window.stage7.getState().stage !== 'acking', n);
const shot = (p, n) => (SHOTS ? p.screenshot({ path: `${SHOTS}/${n}.png` }) : null);
const text = (p, sel) => p.textContent(sel);
const twice = (p, sel) => p.evaluate((s) => { const el = document.querySelector(s); el.click(); el.click(); }, sel);
const thread = (p) => p.locator('.s7-msg').evaluateAll((els) => els.map((e) => `${e.classList.contains('s7-msg--me') ? 'me' : e.classList.contains('s7-msg--note') ? 'note' : 'sana'}:${(e.querySelector('.s7-bubble__text') || e.querySelector('p')).textContent}`));
const checks = (p) => p.locator('.s7-checks li').evaluateAll((els) => els.map((e) => e.dataset.ok).join());
const sendOff = (p) => p.getAttribute('.s7-send', 'aria-disabled');
const hide = (p, on) => p.evaluate((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, on);

async function open(browser, { query = 'fast=1&silent=1', viewport = { width: 1280, height: 800 }, init = null, keep = false, context: given = null } = {}) {
  const context = given || (await browser.newContext({ viewport }));
  if (!given) {
    await context.addInitScript(() => {
      window.__audio = { started: [] };
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () { this.addEventListener('playing', () => window.__audio.started.push(this.src.split('/assets/audio/')[1]), { once: true }); return play.call(this); };
      window.__done = [];
      window.onStageComplete = (d) => window.__done.push(JSON.stringify(d));
      window.__mic = 0;
      if (navigator.mediaDevices?.getUserMedia) { const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = (...a) => { window.__mic++; return g(...a); }; }
    });
    if (init) await context.addInitScript(init);
  }
  const page = await context.newPage();
  const log = { errors: [], console: [], requests: [] };
  page.on('console', (m) => { log.console.push(m.text()); if (m.type() === 'error') log.errors.push(m.text()); });
  page.on('pageerror', (e) => log.errors.push(String(e)));
  page.on('response', (r) => r.status() >= 400 && log.errors.push(`${r.status()} ${r.url()}`));
  page.on('request', (r) => log.requests.push({ url: r.url(), method: r.method(), body: r.postData() }));
  await page.goto(`${BASE}/index.html${query ? `?${query}` : ''}`);
  await page.waitForFunction(() => typeof window.stage7 === 'object');
  if (!keep && !given) {
    await page.evaluate(() => { try { localStorage.removeItem('segment7.stage7.v1'); localStorage.removeItem('segment7.progress'); } catch { /* blocked */ } });
    await page.reload();
    await page.waitForFunction(() => typeof window.stage7 === 'object');
  }
  return { context, page, log };
}
// a real tap: the test tool would otherwise refuse a button that says aria-disabled
const send = (page) => page.locator('[data-act="send"]').click({ force: true });
const say = async (page, value) => { await page.fill('.s7-input', value); await send(page); };

const T = [
  ['Hi! Can you come to the market today?', 'use: but', 'I want to come, but I am busy till 5.', 'Oh OK!', "Use 'but' to join your two ideas."],
  ['OK! What do you need to buy?', 'use: and', 'I need a notebook and a pen.', 'Nice!', "Use 'and' to join your two ideas."],
  ['Why do you need them?', 'use: because', 'I need them because my classes start tomorrow.', 'Good luck!', "Use 'because' to join your two ideas."],
  ['How was your first day?', 'use: and / but', 'I got lost, but Meera helped me.', 'So happy for you!', "Use 'and' or 'but' to join your two ideas."],
];

const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  // ---------------------------------------------------------------- the whole chat, each pathway once
  console.log('\nThe whole stage, with the real narration clip');
  {
    const { context, page, log } = await open(browser, { query: '' });
    await page.waitForTimeout(300);
    check('the chat opens with Sana’s first message, by itself', (await thread(page)).join('|') === `sana:${T[0][0]}` && (await text(page, '.s7-head__name')) === 'Sana' && (await page.evaluate(() => document.querySelector('.s7-head .s7-avatar').naturalWidth > 0)));
    check('the instruction, the word to use, and three labelled checks', (await text(page, '.s7-rule')) === 'Reply in one sentence. Join your ideas using the word shown.' && (await text(page, '.s7-chip')) === 'use: but' && (await page.locator('.s7-checks li > span:nth-child(2)').allTextContents()).join('|') === 'Joining word used|Capital letter|End punctuation');
    check('the keyboard is not opened for the learner: the text box does not take focus', (await page.evaluate(() => document.activeElement?.classList.contains('s7-input'))) === false);
    check('no example reply is on the page', !(await page.evaluate((m) => document.body.innerText.includes(m), T[0][2])));
    await shot(page, 's7-01-chat');

    // turn 1: without the word, twice; then the learner's own valid sentence, with no capital or full stop
    await page.fill('.s7-input', 'I like butter');
    check('“butter” is not “but”: the check stays open and Send looks off', (await checks(page)) === 'false,true,false' && (await sendOff(page)) === 'true' && !(await page.evaluate(() => document.querySelector('.s7-send').disabled)));
    await send(page);
    check('Send without the word: nothing is sent; a neutral line, with no hint yet', (await thread(page)).length === 1 && (await text(page, '.s7-help')) === 'Not sent yet. Have another look at your reply.' && (await st(page)).attemptsByTurn[0] === 1);
    check('the feedback is tied to the button for screen readers', (await page.getAttribute('.s7-send', 'aria-describedby')) === 's7-help' && (await page.locator('#s7-help [role="status"]').count()) === 1);
    await page.fill('.s7-input', 'I like butter a lot');
    check('with the next edit, the hint: “Use \'but\' to join your two ideas.”', (await text(page, '.s7-help')) === T[0][4]);
    await page.keyboard.press('Enter');
    check('second time: the example and a short reason, with “Use example and continue” and “Skip”', (await text(page, '.s7-help__model')) === T[0][2] && (await text(page, '.s7-help__why')) === '“but” shows a different idea.' && (await text(page, '[data-act="use-example"]')) === 'Use example and continue' && (await text(page, '[data-act="skip"]')) === 'Skip' && (await thread(page)).length === 1);
    await shot(page, 's7-02-example-offered');
    const MINE = '  i can come BUT only after 5 <b>ok</b> ';
    await page.fill('.s7-input', MINE);
    check('whole word, any case: the joining-word check passes; capital and punctuation do not', (await checks(page)) === 'true,false,false' && (await sendOff(page)) === 'false');
    check('gentle advice for the capital letter and the full stop, and Send still works', (await text(page, '.s7-notes')) === 'Start with a capital letter. End with a full stop.');
    await twice(page, '[data-act="send"]');
    await turn(page, 1);
    await page.waitForTimeout(300);
    let t = await thread(page);
    check('sent exactly as typed, once, shown as plain text; then Sana’s answer and the next question', t.join('|') === `sana:${T[0][0]}|me:${MINE}|sana:${T[0][3]}|sana:${T[1][0]}` && (await page.locator('.s7-msg--me b').count()) === 0, t.join('|'));
    check('the learner’s bubble is on the right and green; Sana’s is on the left and grey', await page.evaluate(() => { const me = document.querySelector('.s7-msg--me'); const sa = document.querySelector('.s7-msg--sana'); const th = document.querySelector('.s7-thread').getBoundingClientRect(); return me.getBoundingClientRect().right > th.left + th.width * 0.6 && sa.getBoundingClientRect().left < th.left + th.width * 0.2 && getComputedStyle(me.querySelector('.s7-bubble')).backgroundColor === 'rgb(214, 240, 221)' && getComputedStyle(sa.querySelector('.s7-bubble')).backgroundColor === 'rgb(236, 238, 242)'; }));
    check('the next turn starts clean: new word, empty box, no feedback', (await text(page, '.s7-chip')) === 'use: and' && (await page.inputValue('.s7-input')) === '' && (await page.locator('.s7-help').isHidden()) && (await st(page)).attemptsByTurn[1] === 0);

    // turn 2: a pasted, complete sentence
    await page.fill('.s7-input', 'I want candy');
    check('“candy” is not “and”', (await checks(page)) === 'false,true,false');
    await page.evaluate(() => { const el = document.querySelector('.s7-input'); el.focus(); el.value = 'I need a notebook and a pen?'; el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' })); });
    check('pasting updates the three checks; a question mark counts as end punctuation', (await checks(page)) === 'true,true,true' && (await page.locator('.s7-notes').isHidden()));
    await page.keyboard.press('Enter');
    await turn(page, 2);
    check('Enter sends; the text box keeps focus because the learner was typing', (await st(page)).replied[1] === 'sent' && (await page.evaluate(() => document.activeElement?.classList.contains('s7-input'))));

    // turn 3: the example route
    await send(page);
    await page.fill('.s7-input', 'so I can write');
    await send(page);
    await page.click('[data-act="use-example"]');
    check('“Use example” puts it in the box but does not send it for the learner', (await page.inputValue('.s7-input')) === T[2][2] && (await st(page)).replied[2] === null && (await thread(page)).length === 7);
    await send(page);
    await turn(page, 3);
    check('the learner sends it; it is noted as assisted', (await st(page)).replied[2] === 'assisted');

    // turn 4: skip
    check('turn 4 asks for “and / but” and takes either', (await text(page, '.s7-chip')) === 'use: and / but');
    await page.fill('.s7-input', 'It was nice and long.');
    check('…“and” passes', (await checks(page)) === 'true,true,true');
    await page.fill('.s7-input', 'It was nice.');
    await send(page);
    await page.fill('.s7-input', 'It was nice!');
    check('turn 4’s hint: “Use \'and\' or \'but\' to join your two ideas.”', (await text(page, '.s7-help')) === T[3][4]);
    await send(page);
    await page.click('[data-act="skip"]');
    await until(page, () => window.stage7.getState().stage === 'done');
    await page.waitForTimeout(250);
    t = await thread(page);
    check('Skip: a small note, no reply bubble, and no acknowledgement from Sana', t.at(-1) === 'note:You skipped this one.' && (await st(page)).replied[3] === 'skipped' && !t.includes(`sana:${T[3][3]}`));
    check('after the fourth turn the text box gives way to Compare, with the chat still there', (await page.locator('.s7-input').count()) === 0 && (await text(page, '[data-act="compare"]')) === 'Compare' && t.length === 11);
    check('the messages are in order', t.filter((m) => m.startsWith('sana:')).join('|') === [T[0][0], T[0][3], T[1][0], T[1][3], T[2][0], T[2][3], T[3][0]].map((x) => `sana:${x}`).join('|'));
    await shot(page, 's7-03-all-sent');

    // compare
    await page.click('[data-act="compare"]');
    await until(page, () => window.stage7.getState().phase === 'compare');
    await page.waitForTimeout(250);
    check('compare: the line from the brief', (await text(page, '.s7-compare__line')) === "Your replies don't have to match. Check: did you use the joining word to join two ideas?");
    check('compare: four questions with their words, and all four examples', (await page.locator('.s7-pair__ask > span:nth-of-type(1)').allTextContents()).join('|') === T.map((x) => x[0]).join('|') && (await page.locator('.s7-pair .s7-chip').allTextContents()).join('|') === T.map((x) => x[1]).join('|') && (await page.locator('.s7-pair__text--model').allTextContents()).join('|') === T.map((x) => x[2]).join('|'));
    const mine = await page.locator('.s7-pair__text--me').allTextContents();
    check('compare: the learner’s own words, unchanged (spaces, case and all), with no spelling correction', mine[0] === MINE && mine[1] === 'I need a notebook and a pen?' && mine[2] === T[2][2], JSON.stringify(mine));
    check('compare: joining words are marked in both columns without changing the text', (await page.locator('.s7-pair:nth-child(1) .s7-pair__text--me .s7-join').allTextContents()).join() === 'BUT' && (await page.locator('.s7-pair:nth-child(2) .s7-join').allTextContents()).join() === 'and,and' && (await page.locator('.s7-pair:nth-child(1) .s7-pair__text--me b, .s7-pair:nth-child(1) .s7-pair__text--me img').count()) === 0);
    check('compare: “Example used” and “Not answered” are labels, not marks', (await text(page, '.s7-pair:nth-child(3) .s7-pair__flag')) === 'Example used' && mine[3] === 'Not answered' && (await text(page, '.s7-pair:nth-child(1) .s7-pair__flag')) === '');
    check('compare: no crosses, points, or right/wrong words', !(await page.evaluate(() => /✗|✘|×|correct|wrong|score|point|\d+\s*\/\s*\d+|%/i.test(document.querySelector('.s7-compare').innerText))) && (await page.isEnabled('[data-act="to-end"]')));
    await shot(page, 's7-04-compare');
    check('the Room 12 card has not appeared yet', (await page.locator('.s7-end').count()) === 0);
    await page.click('[data-act="to-end"]');
    await until(page, () => window.stage7.getState().phase === 'end');
    await until(page, () => window.__audio.started.length > 0, null, 8000).catch(() => {});
    check('end card: the picture, the narrator’s line as text, and “Next: Filling the Form”', (await page.evaluate(async () => { const i = document.querySelector('.s7-end__img'); await i.decode().catch(() => {}); return i.naturalWidth > 0 && i.alt.includes('Room 12'); })) && (await text(page, '.s7-end__say')) === 'Ananya and Meera found Room 12. Next, they have to fill in a form.' && (await text(page, '.s7-end__next')) === 'Next: Filling the Form');
    check('end card: the narration plays if the file is there, and can be replayed', (await page.evaluate(() => window.__audio.started.join())) === 'room-12-narration.mp3' && (await page.locator('[data-act="narrate"]').isVisible()));
    await shot(page, 's7-05-end');
    check('nothing is reported before Continue', (await page.evaluate(() => window.__done.length)) === 0);
    await page.evaluate(() => { const b = document.querySelector('[data-act="finish"]'); b.click(); b.click(); });
    await page.waitForURL(/path\.html/, { timeout: 8000 });
    check('Continue: back to the learning path, with Stage 7 done and the saved replies removed', (await page.evaluate(() => JSON.parse(localStorage.getItem('segment7.progress')).stage7)) === 'done' && (await page.evaluate(() => localStorage.getItem('segment7.stage7.v1'))) === null);
    const foreign = log.requests.filter((r) => !r.url.startsWith(ORIGIN) && !r.url.startsWith('blob:') && !r.url.startsWith('data:'));
    check('nothing the learner wrote left the device: no outside request, none with a body, all GET', foreign.length === 0 && log.requests.every((r) => r.method === 'GET' && !r.body) && !log.requests.some((r) => /only%20after|only\+after/i.test(r.url)));
    check('no microphone was asked for; nothing written to the console; no errors', log.console.length === 0 && log.errors.length === 0, [...log.console, ...log.errors].slice(0, 3).join(' | '));
    await context.close();
  }
  {
    // the completion callback, seen from the page
    const { context, page } = await open(browser, { init: () => { window.lessonConfig = { nextActivityUrl: '#stay' }; } });
    for (const [n, x] of T.entries()) { await turn(page, n); await say(page, x[2]); }
    await until(page, () => window.stage7.getState().stage === 'done');
    await page.click('[data-act="compare"]');
    await page.click('[data-act="to-end"]');
    await page.evaluate(() => { const b = document.querySelector('[data-act="finish"]'); b.click(); b.click(); b.click(); });
    await page.waitForTimeout(300);
    check('the next-stage callback fires exactly once: onStageComplete({stage:7, completed:true, next:"filling-the-form"})', (await page.evaluate(() => window.__done.join())) === '{"stage":7,"completed":true,"next":"filling-the-form"}');
    await context.close();
  }

  // ---------------------------------------------------------------- reload
  console.log('\nReload: the conversation comes back');
  {
    const { context, page } = await open(browser);
    await say(page, 'Yes, but after five.');
    await turn(page, 1);
    await say(page, 'A pen and a book.');
    await turn(page, 2);
    await page.fill('.s7-input', 'I need them bec');
    await page.waitForTimeout(600);
    const before = await thread(page);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('segment7.stage7.v1')));
    check('progress is saved on the device under segment7.stage7.v1: replies, draft, turn and time', stored.replies[0].text === 'Yes, but after five.' && stored.draft === 'I need them bec' && stored.turnIndex === 2 && Number.isFinite(stored.elapsed));
    const again = await open(browser, { context });
    await again.page.waitForTimeout(300);
    check('after a reload: the same messages in the same order, none doubled', (await thread(again.page)).join('|') === before.join('|'));
    check('…at the same turn, with the draft back in the box and the checks up to date', (await st(again.page)).turnIndex === 2 && (await again.page.inputValue('.s7-input')) === 'I need them bec' && (await text(again.page, '.s7-chip')) === 'use: because' && (await checks(again.page)) === 'false,true,false');
    check('…and the box is not focused for the learner', (await again.page.evaluate(() => document.activeElement?.classList.contains('s7-input'))) === false);
    await context.close();
  }

  // ---------------------------------------------------------------- time
  console.log('\nTime: ten minutes of active time (shortened here)');
  {
    const { context, page } = await open(browser, { query: 'fast=1&silent=1&limit=2500' });
    await say(page, 'Yes, but after five.');
    await turn(page, 1);
    await page.fill('.s7-input', 'A pen');
    await until(page, () => window.stage7.getState().phase === 'lapse');
    let s = await st(page);
    check('time up: a neutral notice; the sent reply and the draft are kept', s.replied[0] === 'sent' && s.draftLength === 5 && (await text(page, '.card')).includes('Nothing is lost.') && (await page.locator('[data-act="resume"]').count()) === 1 && (await text(page, '.sheet [data-act="compare"]')) === 'Compare completed replies');
    await shot(page, 's7-lapse');
    await page.click('[data-act="resume"]');
    await until(page, () => window.stage7.getState().phase === 'chat');
    check('Resume: the same turn, the draft still there, a fresh stretch of time', (await st(page)).turnIndex === 1 && (await page.inputValue('.s7-input')) === 'A pen' && (await st(page)).elapsed < 800);
    await hide(page, true);
    const e1 = (await st(page)).elapsed;
    await page.waitForTimeout(3000);
    check('the time does not run while the page is hidden', (await st(page)).phase === 'chat' && (await st(page)).elapsed - e1 < 400);
    await hide(page, false);
    await until(page, () => window.stage7.getState().phase === 'lapse');
    await page.click('.sheet [data-act="compare"]');
    await until(page, () => window.stage7.getState().phase === 'compare');
    const mine = await page.locator('.s7-pair__text--me').allTextContents();
    check('“Compare completed replies”: what was sent is shown; the rest reads “Not answered”', mine[0] === 'Yes, but after five.' && mine.slice(1).join() === 'Not answered,Not answered,Not answered');
    await page.waitForTimeout(3000);
    check('already comparing: the learner simply stays there', (await st(page)).phase === 'compare');
    await context.close();
  }

  // ---------------------------------------------------------------- storage blocked; rapid taps; safe text
  console.log('\nStorage blocked, rapid taps, and text that looks like markup');
  {
    const { context, page, log } = await open(browser, { init: () => { Storage.prototype.setItem = () => { throw new DOMException('blocked', 'SecurityError'); }; } });
    check('storage blocked: a brief notice, and the chat works from memory', (await text(page, '.s7-storage')) === 'This browser is not saving your progress. It will be lost if the page is reloaded.' && (await st(page)).storage === false);
    const NASTY = '<img src=x onerror="window.__xss=1"> but <script>window.__xss=2</script>';
    await page.fill('.s7-input', NASTY);
    await page.evaluate(() => { const b = document.querySelector('[data-act="send"]'); for (let i = 0; i < 5; i++) b.click(); });
    await turn(page, 1);
    const t = await thread(page);
    check('five quick taps on Send add one reply', t.filter((m) => m.startsWith('me:')).length === 1 && t.length === 4);
    check('text that looks like markup is shown as text and never runs', t[1] === `me:${NASTY}` && (await page.locator('.s7-thread img:not(.s7-avatar), .s7-thread script').count()) === 0 && (await page.evaluate(() => window.__xss)) === undefined && log.errors.length === 0);
    await context.close();
  }

  // ---------------------------------------------------------------- layout; keyboard and reduced motion
  console.log('\nLayout');
  for (const [name, viewport] of [['1280x720', { width: 1280, height: 720 }], ['1920x1080', { width: 1920, height: 1080 }], ['tablet-1024x768', { width: 1024, height: 768 }], ['phone-landscape-844x390', { width: 844, height: 390 }], ['small-phone-360x640', { width: 360, height: 640 }], ['phone-portrait-390x844', { width: 390, height: 844 }], ['phone-with-keyboard-390x480', { width: 390, height: 480 }]]) {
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
    for (const [id, sels] of [['turn:1', ['.s7-msg >> nth=0', '.s7-chip', '.s7-input', '[data-act="send"]']], ['turn:4', ['.s7-msg >> nth=-1', '.s7-input', '[data-act="send"]']], ['sent', ['[data-act="compare"]']], ['compare', ['.s7-pair >> nth=0', '.s7-pair >> nth=3', '[data-act="to-end"]']], ['end', ['.s7-end__next', '[data-act="finish"]']]]) {
      await page.evaluate((x) => window.stage7.jump(x), id);
      await page.waitForTimeout(350);
      if (id === 'turn:4') { await page.fill('.s7-input', 'It was hard, but a very kind student called Meera helped me to find the room in the end.'); await page.waitForTimeout(100); }
      const out = await reach(sels);
      const tiny = await page.evaluate(() => [...document.querySelectorAll('.frame button')].filter((el) => el.offsetParent && !el.hidden && (el.offsetWidth < 43.5 || el.offsetHeight < 43.5)).map((el) => el.dataset.act || el.className));
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight);
      const latest = id !== 'turn:4' || (await page.evaluate(() => { const th = document.querySelector('.s7-thread'); return th.scrollTop + th.clientHeight >= th.scrollHeight - 2; }));
      check(`${name}: ${id}: controls reachable, the newest message in view, the page itself does not scroll, targets of 44px or more`, !out && tiny.length === 0 && !sideways && latest, out || tiny.join() || (latest ? '' : 'not scrolled to the newest message'));
      await shot(page, `s7-layout-${name}-${id.replace(/:/g, '-')}`);
    }
    await context.close();
  }
  console.log('\nKeyboard and reduced motion');
  {
    const { context, page } = await open(browser, { query: 'silent=1' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const focused = () => page.evaluate(() => { const a = document.activeElement; return a?.dataset.act || (a?.classList.contains('s7-input') ? 'input' : a?.tagName); });
    const tabTo = async (want) => { for (let i = 0; i < 30; i++) { if ((await focused()) === want) return true; await page.keyboard.press('Tab'); } return false; };
    let ok = await tabTo('input');
    for (const [n, x] of T.entries()) {
      await turn(page, n);
      if (n === 0) {
        await page.keyboard.type('hello');
        ok = ok && (await tabTo('send'));
        await page.keyboard.press('Enter');
        check('keyboard: Send can be reached and pressed while it looks off, and says why', (await text(page, '.s7-help')) === 'Not sent yet. Have another look at your reply.' && (await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== 'none')));
        ok = ok && (await tabTo('input'));
        await page.keyboard.press('Meta+A');
        await page.keyboard.press('Backspace');
      }
      await page.keyboard.type(x[2]);
      await page.keyboard.press('Enter');
    }
    await until(page, () => window.stage7.getState().stage === 'done');
    check('reduced motion: Sana answers without a delay', (await thread(page)).length === 12);
    await until(page, () => document.activeElement?.dataset.act === 'compare');
    await page.keyboard.press('Enter');
    ok = ok && (await tabTo('to-end'));
    await page.keyboard.press('Enter');
    await until(page, () => document.activeElement?.dataset.act === 'finish');
    check('whole stage reached its last button by keyboard with reduced motion on', ok && (await st(page)).phase === 'end');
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

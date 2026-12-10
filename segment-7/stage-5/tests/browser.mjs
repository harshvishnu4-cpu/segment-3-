// Browser acceptance test for Stage 5. Serve the repository root, then:
//   node segment-7/stage-5/tests/browser.mjs
//   BASE=http://localhost:5184/segment-7/stage-5 SHOTS=/tmp/s5 node segment-7/stage-5/tests/browser.mjs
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
const BASE = process.env.BASE || 'http://localhost:5173/segment-7/stage-5';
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
const st = (p) => p.evaluate(() => window.stage5.getState());
const until = (p, fn, arg, timeout = 20000) => p.waitForFunction(fn, arg, { timeout });
const view = (p, v, timeout = 20000) => until(p, (x) => [].concat(x).includes(window.stage5.getState().view), v, timeout);
const partAt = (p, i, timeout = 20000) => until(p, (k) => window.stage5.getState().partIndex === k, i, timeout);
const shot = (p, n) => (SHOTS ? p.screenshot({ path: `${SHOTS}/${n}.png` }) : null);
const text = (p, sel) => p.textContent(sel);
const twice = (p, sel) => p.evaluate((s) => { const el = document.querySelector(s); el.click(); el.click(); }, sel);
const started = (p) => p.evaluate(() => window.__audio.started.slice());
const heard = (p, n) => p.waitForFunction((k) => window.__audio.started.length > k, n, { timeout: 8000 }).catch(() => {});
const thread = (p) => p.locator('.s5-msg').evaluateAll((els) => els.map((e) => `${e.classList.contains('s5-msg--me') ? 'me' : 'npc'}:${e.querySelector('.s5-bubble__text').textContent}`));
const mood = (p) => p.evaluate(() => document.querySelector('.s5-portrait').dataset.mood);
const face = (p) => p.evaluate(() => document.querySelector('.s5-portrait img.is-on').src.split('/').pop());
const hide = (p, on) => p.evaluate((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, on);
const pick = (p, id) => p.click(`.s5-reply[data-value="${id}"]`);
const bar = (p) => p.textContent('.lk-fb__text');
const barKind = (p) => p.getAttribute('.lk-fb', 'data-kind');
const instr = (p) => p.evaluate(() => { const i = document.querySelector('.lk-instr'); return i.hidden ? null : i.textContent.trim(); });
const dotsOf = (p) => p.locator('.lk-dots li').evaluateAll((els) => els.map((e) => e.className).join(','));
const replyState = (p) => p.locator('.s5-reply').evaluateAll((els) => els.map((e) => `${e.dataset.value}:${['is-wrong', 'is-right', 'is-shown', 'is-chosen'].filter((c) => e.classList.contains(c)).join('+') || '-'}${e.disabled ? '/off' : ''}`).join(' '));
const modal = (p) => p.evaluate(() => { const m = document.querySelector('.lk-modal'); return m.hidden ? null : m.querySelector('.lk-modal__title').textContent; });

async function open(browser, { query = 'silent=1&read=300&fakeMic=1', viewport = { width: 1280, height: 800 }, mic = true, init = null } = {}) {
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
    window.__done = 0;
    window.addEventListener('activityComplete', (e) => { window.__done++; window.__detail = JSON.stringify(e.detail); });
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
  // a plain development server can stall a module request now and then: one reload, then give up
  await page.waitForFunction(() => window.stage5, null, { timeout: 12000 }).catch(async () => {
    await page.reload();
    await page.waitForFunction(() => window.stage5);
  });
  await page.evaluate(() => localStorage.removeItem('segment7.progress'));
  return { context, page, log };
}
/** Plays one chat part through with the good reply; the next part comes by itself. */
async function winPart(page) {
  const i = (await st(page)).partIndex;
  await view(page, 'CHOICE');
  await pick(page, 'b');
  await partAt(page, i + 1);
}
const toC = async (page) => { await page.click('[data-act="start"]'); await winPart(page); await winPart(page); await view(page, 'INTRO'); };
const toInput = async (page) => { await toC(page); await view(page, 'INPUT'); };

const PARTS = [
  { id: 'A', key: 'delivery', who: 'Delivery person', situation: 'You said: “My house is near the market.” The delivery person does not understand.', open: "Madam, I'm near the market. Where is your house?", hint: 'Point 3: add a place or detail. Which reply gives a landmark?', hintItem: 2, shown: '“The vegetable market. My house is just past the temple. Blue gate. Is that clear?” It has a landmark, a detail and a check.', choices: {
    a: ['Near the market, I told you!', 'I am at the market only! Which market?', 'annoyed', "Saying it louder doesn't help. Add a place or a detail."],
    b: ['The vegetable market. My house is just past the temple. Blue gate. Is that clear?', "OK, I can see the temple. Blue gate. I'm coming.", 'happy', 'Yes. You used a landmark, a detail and a check.'],
    c: ["It's there only, you know.", "Sorry, I don't know this area.", 'confused', "'There' and 'you know' don't tell him anything. Use a landmark."] } },
  { id: 'B', key: 'shop', who: 'Shopkeeper', situation: 'You said: “I want a charger.” She brings a laptop charger.', open: 'This one?', hint: 'Point 2: say the key word clearly. Which reply says what kind of charger?', hintItem: 1, shown: "“A phone charger. For this phone. Type-C.” Short words, the key word 'phone', and you show your phone.", choices: {
    a: ['Charger, charger!', 'Charger only, no? This is a charger.', 'annoyed', "Repeating the same word doesn't help. Say what kind of charger."],
    b: ['A phone charger. For this phone. Type-C.', 'Ah, Type-C. Here.', 'happy', "Yes. Short words, the key word 'phone', and you showed it."],
    c: ['No, not that.', 'Which phone?', 'confused', 'Now say what you do want.'] } },
];
const QUESTION = 'What do you say now?';
const PROMPT = 'You want to go to Gandhi Hospital. The driver does not understand. Say it another way.';
const MODEL = 'Gandhi Hospital. The big hospital. Near the bus stand. Is that clear?';
const CHECK_INSTR = 'What did you use? Tick what you used. Any number is fine.';
const MODEL_INSTR = 'Listen to one way to say it. Compare it with yours.';
const EMPTY = 'Nothing here yet. Try a few words, or tap Send again to see a model.';
const LIST = '1 Short, simple words|2 Say the key word clearly|3 Add a place or detail|4 Show or point|5 Check: “Is that clear?”';
const good = (f) => `That’s it!${f.replace(/^Yes\.\s*/, '')}`;

/** Checks the reply that was just chosen: the bubble, the exact answer and its clip, and the face. */
async function replyPlays(page, P, id, before) {
  const [mine, reply, face0] = P.choices[id];
  await view(page, 'REPLY');
  check(`${P.id}/${id}: the reply becomes the learner's bubble on the right; the replies are locked, this one marked`, (await thread(page)).slice(0, 2).join('|') === `npc:${P.open}|me:${mine}` && (await page.locator('.s5-reply:not(:disabled)').count()) === 0 && (await page.locator(`.s5-reply[data-value="${id}"].is-chosen`).count()) === 1 && (await page.evaluate(() => { const m = document.querySelector('.s5-msg--me').getBoundingClientRect(); const t = document.querySelector('.s5-thread').getBoundingClientRect(); return m.right > t.left + t.width * 0.6; })));
  await heard(page, before);
  check(`${P.id}/${id}: the exact answer plays, with the ${face0} face`, (await started(page)).slice(before).join() === `${P.key}_${id}.mp3` && (await thread(page))[2] === `npc:${reply}` && (await mood(page)) === face0 && (await face(page)) === `${P.key}-${face0}.webp`, `${(await started(page)).slice(before)} ${await mood(page)}`);
  check(`${P.id}/${id}: the microphone is not used`, !(await st(page)).micActive && (await page.evaluate(() => window.__mic)) === 0);
}

const browser = await chromium.launch({ channel: 'chrome', args: FAKE });
try {
  // ---------------------------------------------------------------- the whole stage, with real sound
  console.log('\nThe whole stage: real sound files, Chrome’s fake microphone');
  {
    const { context, page, log } = await open(browser, { query: 'read=1500' });
    check('teaching: the title, the narrator’s exact line and the five checklist rows, numbered, each with an icon', (await text(page, '.s5-title')) === 'Say It Another Way' && (await text(page, '.s5-teach__say')) === "Sometimes people don't understand you. Say it another way." && (await page.locator('.s5-teach .s5-list__text').allTextContents()).join('|') === LIST && (await page.locator('.s5-teach .s5-list__icon svg').count()) === 5);
    let s = await st(page);
    check('teaching: the lesson header: back, three dots (none yet), the title, Pause, Listen, the timer at 13:30 and waiting', (await page.locator('.lk-dots li').count()) === 3 && (await dotsOf(page)) === ',,' && (await text(page, '.lk-title')) === 'Say It Another Way' && (await text(page, '.lk-timer__text')) === '13:30' && !s.timerRunning && s.timeLeftS === 810 && (await page.getAttribute('.lk-back', 'href')) === '../path.html');
    check('teaching: no instruction panel, nothing in the bar, no Hint, nothing played before a tap', (await instr(page)) === null && (await bar(page)) === '' && (await page.locator('.lk-hint').isHidden()) && (await started(page)).length === 0);
    check('teaching: Start is the one button in the stage', (await page.locator('.lk-body button').allTextContents()).map((t) => t.trim()).join('|') === 'Start');
    await shot(page, 's5-01-teaching');
    await page.click('.lk-listen');
    await heard(page, 0);
    check('teaching: Listen in the header plays the narration', (await started(page)).join() === 'narrator_intro.mp3');
    await page.click('[data-act="start"]');
    await until(page, () => window.__audio.started.length > 1, null, 8000);
    check('Start: the narrator speaks the line again, and Start steps aside', (await started(page)).join() === 'narrator_intro.mp3,narrator_intro.mp3' && (await st(page)).teachStarted && !(await page.isVisible('[data-act="start"]')));
    check('…and Listen waits while she speaks', await page.isDisabled('.lk-listen'));

    for (const [n, P] of PARTS.entries()) {
      await view(page, 'INTRO');
      await page.waitForTimeout(300);
      s = await st(page);
      check(`${P.id}: the situation comes by itself, exactly, on the wide 16:9 picture, with no chat yet`, (await text(page, '.s5-sit__text')) === P.situation && (await page.evaluate(() => { const i = document.querySelector('.s5-scene img.is-on'); const f = document.querySelector('.s5.frame').getBoundingClientRect(); return i.naturalWidth > 0 && Math.abs(f.width / f.height - 16 / 9) < 0.02; })) && (await page.locator('.s5-chat').count()) === 0, await text(page, '.s5-sit__text'));
      check(`${P.id}: a scene: no instruction, nothing to tap, nothing playing`, (await instr(page)) === null && (await page.locator('.lk-body button').count()) === 0 && s.playing === null);
      check(`${P.id}: the dots show ${n} done and this part in hand`, (await dotsOf(page)) === ['A', 'B', 'C'].map((_, i) => (i < n ? 'is-done' : i === n ? 'is-current' : '')).join(','), await dotsOf(page));
      if (n === 0) {
        check('A: the timer has not started yet (it starts at the first reply screen)', !s.timerRunning && s.timeLeftS === 810);
        await shot(page, 's5-02-situation');
      }
      let before = (await started(page)).length;
      await view(page, 'OPENING');
      await heard(page, before);
      check(`${P.id}: the opening line plays by itself and is shown; the replies are there but locked`, (await started(page)).slice(before).join() === `${P.key}_open.mp3` && (await thread(page)).join('|') === `npc:${P.open}` && (await page.locator('.s5-reply').count()) === 3 && (await page.locator('.s5-reply:not(:disabled)').count()) === 0 && (await instr(page)) === null);
      check(`${P.id}: the conversation card on the left, the replies card on the right, with a neutral face`, (await mood(page)) === 'neutral' && (await page.evaluate(() => { const l = document.querySelector('.s5-talk').getBoundingClientRect(); const r = document.querySelector('.s5-pick').getBoundingClientRect(); return l.right <= r.left && document.querySelector('.s5-talk').classList.contains('lk-card') && document.querySelector('.s5-pick').classList.contains('lk-card'); })));
      await view(page, 'CHOICE');
      s = await st(page);
      check(`${P.id}: "What do you say now?" in the instruction panel, and the three exact replies`, (await instr(page)) === QUESTION && (await page.locator('.s5-reply .s5-reply__text').allTextContents()).join('|') === Object.values(P.choices).map((c) => c[0]).join('|') && (await page.locator('.s5-reply:not(:disabled)').count()) === 3);
      check(`${P.id}: nothing marks the good reply before choosing`, await page.evaluate(() => { const b = [...document.querySelectorAll('.s5-reply')]; return new Set(b.map((x) => x.className)).size === 1 && b.every((x) => Object.keys(x.dataset).sort().join() === 'act,value' && !x.getAttribute('aria-describedby')); }));
      check(`${P.id}: the timer is running`, s.timerRunning && s.timeLeftS <= 810);
      check(`${P.id}: Listen plays the line again from the header`, !(await page.isDisabled('.lk-listen')));
      if (n === 0) await shot(page, 's5-03-question');

      const [first, second] = n === 0 ? ['a', 'c'] : ['c', 'b'];
      // first wrong
      before = (await started(page)).length;
      await pick(page, first);
      if (n === 0) check('the chosen card travels into the chat (a transform animation is running)', await page.evaluate(() => document.querySelector('.s5-msg--me .s5-bubble').getAnimations().length > 0));
      await replyPlays(page, P, first, before);
      await view(page, 'RESULT');
      await page.waitForTimeout(250);
      check(`${P.id}/${first}: "Not quite" and the exact reason in the amber bar, after the answer`, (await bar(page)) === `Not quite${P.choices[first][3]}` && (await barKind(page)) === 'fix', await bar(page));
      check(`${P.id}/${first}: Hint appears in the header`, (await page.locator('.lk-hint').isVisible()) && (await st(page)).hintShown);
      check(`${P.id}/${first}: that reply is amber and closed; the other two are open; no Next or Try again`, (await replyState(page)) === ['a', 'b', 'c'].map((x) => (x === first ? `${x}:is-wrong/off` : `${x}:-`)).join(' ') && (await page.locator('.lk-body button', { hasText: /next|continue|try/i }).count()) === 0, await replyState(page));
      check(`${P.id}/${first}: nothing red, and no score`, await page.evaluate(() => { const c = getComputedStyle(document.querySelector('.lk-fb')); const [r, g, b] = c.backgroundColor.match(/\d+/g).map(Number); return !(r > 180 && g < 120 && b < 120) && !/score|\bstars?\b|\d+\s*\/\s*\d+|%|incorrect/i.test(document.querySelector('.lk-body').innerText); }));
      if (n === 0) await shot(page, 's5-04-not-quite');
      await page.click('.lk-hint');
      check(`${P.id}: Hint lights up checklist point ${P.hintItem + 1} and puts the hint in the bar`, (await bar(page)) === `Hint${P.hint}` && (await page.locator(`.s5-remind [data-item="${P.hintItem}"].is-hint`).count()) === 1, await bar(page));
      if (n === 0) await shot(page, 's5-05-hint');
      // second try
      before = (await started(page)).length;
      await pick(page, second);
      await replyPlays(page, P, second, before);
      check(`${P.id}/${second}: the abandoned branch is gone from the chat; the bar and Hint clear while the answer plays`, (await thread(page)).length === 3 && (await bar(page)) === '' && (await page.locator('.lk-hint').isHidden()));
      if (n === 0) {
        // second wrong: the good reply is shown
        await view(page, 'RESULT');
        before = (await started(page)).length;
        await page.waitForTimeout(200);
        check('A/c, a second wrong reply: "Here it is" with the good reply and why it works', (await bar(page)) === `Here it is${P.shown}` && (await barKind(page)) === 'fix' && (await page.locator('.lk-hint').isHidden()), await bar(page));
        check('A: the good reply is marked with a dashed green edge; the two tried are amber; nothing is open', (await replyState(page)) === 'a:is-wrong/off b:is-shown/off c:is-wrong/off' && (await page.evaluate(() => getComputedStyle(document.querySelector('.s5-reply.is-shown')).borderTopStyle)) === 'dashed', await replyState(page));
        await heard(page, before);
        check('A: the good reply plays out in the chat (marked as shown) and he answers, happy', (await thread(page)).join('|') === `npc:${P.open}|me:${P.choices.b[0]}|npc:${P.choices.b[1]}` && (await page.locator('.s5-msg--shown .s5-msg__label').textContent()) === 'A better reply' && (await mood(page)) === 'happy' && (await started(page)).slice(before).join() === 'delivery_b.mp3', (await started(page)).slice(before).join());
        await shot(page, 's5-06-shown');
      } else {
        await view(page, 'RESULT');
        await page.waitForTimeout(150);
        s = await st(page);
        check('B/b: "That’s it!" and the reason (without "Yes.") in the green bar; the reply is green', (await bar(page)) === good(P.choices.b[3]) && (await barKind(page)) === 'good' && (await replyState(page)) === 'a:-/off b:is-right/off c:is-wrong/off' && s.resolved === 'correct', `${await bar(page)} ${await replyState(page)}`);
        check('B/b: the learner is shown holding out their phone', (await page.locator('.s5-msg--me .s5-prop').isVisible()) && (await text(page, '.s5-prop')).includes('You show your phone') && (await page.locator('.s5-prop svg').count()) === 1);
        await shot(page, 's5-07-shop-success');
      }
      await partAt(page, n + 1);
      check(`${P.id}: the next part comes by itself; this one is marked done`, (await st(page)).completedParts.join() === ['A', 'B'].slice(0, n + 1).join() && (await bar(page)) === '');
    }

    // ---------- Part C ----------
    await view(page, 'INTRO');
    await page.waitForTimeout(300);
    check('C: the prompt, exactly, on the wide auto-rickshaw picture with a question-mark bubble', (await text(page, '.s5-sit__text')) === PROMPT && (await page.locator('.s5-qmark').isVisible()));
    await shot(page, 's5-08-auto');
    let before = (await started(page)).length;
    await view(page, 'OPENING');
    await heard(page, before);
    check('C: the driver says “Kahan? Where?” over the picture (left card)', (await started(page)).slice(before).join() === 'auto_open.mp3' && (await text(page, '.s5-said .s5-bubble__text')) === 'Kahan? Where?' && (await page.locator('.s5-view.lk-card .s5-view__img').count()) === 1);
    await view(page, 'INPUT');
    await page.waitForTimeout(300);
    s = await st(page);
    check('C: the prompt is the instruction; Speak and Type are offered; the microphone has not been opened or asked for', (await instr(page)) === PROMPT && (await page.locator('[name="s5-mode"]').count()) === 2 && s.inputMode === 'speak' && !s.micActive && (await page.evaluate(() => window.__mic)) === 0);
    check('C: the model is nowhere on the page before the attempt', !(await page.evaluate((m) => document.body.innerHTML.includes(m) || document.body.innerHTML.includes('big hospital'), MODEL)));
    check('C: the five points are there as a reminder, with nothing to tick yet', (await page.locator('.s5-remind .s5-list__text').count()) === 5 && (await page.locator('[data-tick]').count()) === 0);
    await shot(page, 's5-09-speak');

    // Type, then back to Speak: the draft is kept
    await page.check('[name="s5-mode"][value="type"]', { force: true });
    await page.waitForSelector('.s5-text');
    check('C/type: an empty text box with the neutral placeholder, and Send', (await page.getAttribute('.s5-text', 'placeholder')) === 'Say it another way…' && (await page.inputValue('.s5-text')) === '' && (await text(page, '[data-act="submit"]')).trim() === 'Send');
    const DRAFT = 'Gandhi hospital!!  big one -- near bus stand??';
    await page.fill('.s5-text', DRAFT);
    await shot(page, 's5-10-type');
    await page.check('[name="s5-mode"][value="speak"]', { force: true });
    await page.waitForSelector('.s5-mic');
    await page.check('[name="s5-mode"][value="type"]', { force: true });
    check('C: the typed draft survives switching modes, exactly as typed', (await page.inputValue('.s5-text')) === DRAFT);
    await page.check('[name="s5-mode"][value="speak"]', { force: true });

    // Speak
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage5.getState().recording === 'recording');
    await page.waitForTimeout(1300);
    s = await st(page);
    check('C/speak: tapping the microphone records; state and elapsed time are shown, with Done', s.micActive && (await text(page, '.s5-rec__state')).includes('Recording') && /0:0[1-2]/.test(await text(page, '.s5-rec__time')) && (await text(page, '[data-act="rec-stop"]')).trim() === 'Done', await text(page, '.s5-rec__state'));
    check('C/speak: the modes wait while recording', await page.isDisabled('[name="s5-mode"][value="type"]'));
    await shot(page, 's5-11-recording');
    await twice(page, '[data-act="rec-stop"]');
    await until(page, () => window.stage5.getState().recording === 'recorded');
    s = await st(page);
    check('C/speak: Done keeps one recording on the device and releases the microphone', s.clips === 1 && !s.micActive);
    await view(page, 'CHECKLIST', 5000);
    await page.waitForTimeout(250);
    s = await st(page);
    check('C: after Done the self-check comes by itself, with the recording only (the typed draft is not mixed in)', s.submitted === 'audio' && (await page.locator('.s5-mine__text').count()) === 0 && (await page.locator('.s5-mine [data-act="play-mine"]').count()) === 1);
    check('C/self-check: the instruction, and five tick boxes with the checklist text, none ticked for the learner', (await instr(page)) === CHECK_INSTR && (await page.locator('[data-tick]').count()) === 5 && (await page.locator('[data-tick]:checked').count()) === 0 && (await page.locator('.s5-list--tick .s5-list__text').allTextContents()).join('|') === LIST);
    check('C/self-check: the model is still not on the page', !(await page.evaluate(() => document.body.innerHTML.includes('big hospital'))));
    before = (await started(page)).length;
    await page.click('[data-act="play-mine"]');
    await heard(page, before);
    check('C/self-check: the learner can play their own recording', (await started(page)).slice(before).join() === 'mine' || (await st(page)).playing === 'mine');
    await page.click('.s5-list--tick .s5-row >> nth=1');
    await page.click('.s5-list--tick .s5-row >> nth=4');
    await shot(page, 's5-12-self-check');
    before = (await started(page)).length;
    await page.click('[data-act="show-model"]');
    await view(page, 'MODEL');
    await heard(page, before);
    await page.waitForTimeout(250);
    s = await st(page);
    check('C/model: the exact model is shown and played, with its instruction', (await text(page, '.s5-model__text')) === MODEL && (await started(page)).slice(before).join() === 'auto_model.mp3' && (await instr(page)) === MODEL_INSTR);
    check('C/model: the learner’s ticks are shown beside it, unchanged, with no marking', s.checkedItems.join() === 'false,true,false,false,true' && (await page.locator('.s5-list--done .is-ticked').count()) === 2 && (await bar(page)) === '' && !(await page.evaluate(() => /correct|score|well done|\d+\s*\/\s*\d+|%/i.test(document.querySelector('.s5-panel').innerText))));
    check('C/model: no Continue: the stage moves on by itself', (await page.locator('.lk-body button', { hasText: /continue|next/i }).count()) === 0);
    await shot(page, 's5-13-model');
    before = (await started(page)).length;
    await page.click('.s5-mine [data-act="play-mine"]');
    await heard(page, before);
    check('C/model: your own recording can be played, and it stops the model (one sound at a time)', (await page.evaluate(() => window.__audio.now)) <= 1 && (await page.evaluate(() => window.__audio.max)) <= 1);
    await view(page, 'COMPLETE', 30000);
    await page.waitForTimeout(300);
    s = await st(page);
    check('completion: the closing line, three green dots, the timer stopped, nothing in the bar', (await text(page, '.s5-done__title')) === 'Say it another way.' && (await dotsOf(page)) === 'is-done,is-done,is-done' && !s.timerRunning && (await bar(page)) === '' && (await instr(page)) === null);
    check('completion is reported exactly once, saved on the learning path, and carries no response', (await page.evaluate(() => window.__done)) === 1 && (await page.evaluate(() => window.__detail)) === '{"activity":"say-it-another-way","parts":3}' && (await page.evaluate(() => JSON.parse(localStorage.getItem('segment7.progress')).stage5)) === 'done');
    check('completion: the recording and the draft are gone, the microphone is off', s.clips === 0 && s.draftLength === 0 && !s.micActive);
    check('nothing the learner typed or said was stored in the browser', await page.evaluate((d) => !JSON.stringify({ ...localStorage, ...sessionStorage }).includes(d.slice(0, 10)), DRAFT));
    check('sound never overlapped', (await page.evaluate(() => window.__audio.max)) <= 1);
    const foreign = log.requests.filter((r) => !r.url.startsWith(ORIGIN) && !r.url.startsWith('blob:') && !r.url.startsWith('data:'));
    check('no request left the site, none carried a body, and all were GET', foreign.length === 0 && log.requests.every((r) => r.method === 'GET' && !r.body), foreign.map((r) => r.url).join(' '));
    check('nothing was written to the console; no errors or missing files', log.console.length === 0 && log.errors.length === 0, [...log.console, ...log.errors].slice(0, 3).join(' | '));
    await shot(page, 's5-14-complete');
    await page.click('[data-act="exit"]');
    await page.waitForURL(/path\.html/, { timeout: 8000 });
    check('Continue on the end card returns to the learning path', true);
    await context.close();
  }

  // ---------------------------------------------------------------- the other branches, with real sound
  console.log('\nThe other replies: right first time in A; a then c in B');
  {
    const { context, page } = await open(browser, { query: 'read=600' });
    await page.evaluate(() => window.stage5.jump('A:choose'));
    await view(page, 'CHOICE');
    let before = (await started(page)).length;
    await pick(page, 'b');
    await replyPlays(page, PARTS[0], 'b', before);
    await view(page, 'RESULT');
    check('A/b, right first time: "That’s it!" and the exact reason', (await bar(page)) === good(PARTS[0].choices.b[3]) && (await page.locator('.lk-hint').isHidden()));
    await page.evaluate(() => window.stage5.jump('B:choose'));
    await view(page, 'CHOICE');
    before = (await started(page)).length;
    await pick(page, 'a');
    await replyPlays(page, PARTS[1], 'a', before);
    await view(page, 'RESULT');
    check('B/a: "Not quite" and the exact reason', (await bar(page)) === `Not quite${PARTS[1].choices.a[3]}`);
    before = (await started(page)).length;
    await pick(page, 'c');
    await replyPlays(page, PARTS[1], 'c', before);
    await view(page, 'RESULT');
    await page.waitForTimeout(150);
    check('B, two wrong replies: "Here it is" with the good reply, and the phone is shown', (await bar(page)) === `Here it is${PARTS[1].shown}` && (await page.locator('.s5-msg--shown .s5-prop').count()) === 1);
    await partAt(page, 2, 15000);
    check('B: after the good reply is shown, Part C comes by itself, B counted as done', (await st(page)).completedParts.join() === 'A,B');
    await context.close();
  }

  // ---------------------------------------------------------------- typing; empty; nothing typed is treated as markup
  console.log('\nTyping, an empty response, and safety of typed text');
  {
    const { context, page, log } = await open(browser);
    await toInput(page);
    await page.check('[name="s5-mode"][value="type"]', { force: true });
    await page.waitForSelector('.s5-text');
    await page.click('[data-act="submit"]');
    check('nothing typed yet: a gentle note in the bar (not "Not quite"), and the learner stays', (await bar(page)) === EMPTY && (await barKind(page)) === 'info' && (await st(page)).view === 'INPUT');
    await page.fill('.s5-text', '   ');
    check('typing clears the note', (await bar(page)) === '');
    await page.click('[data-act="submit"]');
    check('only spaces typed: the same gentle note', (await bar(page)) === EMPTY && (await st(page)).view === 'INPUT');
    const NASTY = '<img src=x onerror="window.__xss=1"> & "Gandhi" <b>Hospital</b>\nsecond line';
    await page.fill('.s5-text', NASTY);
    await page.click('[data-act="submit"]');
    await view(page, 'CHECKLIST');
    await page.waitForTimeout(200);
    check('the response is shown exactly as typed, as plain text', (await text(page, '.s5-mine__text')) === NASTY && (await page.locator('.s5-mine img, .s5-mine b').count()) === 0 && (await page.evaluate(() => window.__xss)) === undefined);
    check('typing was submitted alone: no recording, no microphone', (await st(page)).submitted === 'text' && (await st(page)).clips === 0 && (await page.evaluate(() => window.__mic)) === 0);
    await page.click('[data-act="show-model"]'); // no boxes ticked
    await view(page, 'MODEL');
    check('zero ticks is accepted', (await st(page)).checkedItems.every((x) => !x) && (await text(page, '.s5-model__text')) === MODEL && (await text(page, '.s5-mine__text')) === NASTY);
    check('no automated judgement of the text', log.requests.every((r) => r.method === 'GET') && !(await page.evaluate(() => /correct|score|good job|\d+\s*%/i.test(document.querySelector('.s5-panel').innerText))));
    await context.close();
  }
  {
    const { context, page } = await open(browser);
    await toInput(page);
    await page.check('[name="s5-mode"][value="type"]', { force: true });
    await page.waitForSelector('.s5-text');
    await twice(page, '[data-act="submit"]');
    await view(page, 'MODEL');
    check('Send with nothing, twice: on to the model, which says so plainly', (await text(page, '.s5-mine__none')) === 'You went on without a response.' && (await st(page)).submitted === 'none');
    await view(page, 'COMPLETE');
    check('the stage can be finished without speaking or typing, and the end card comes by itself', (await page.evaluate(() => window.__done)) === 1);
    await page.click('[data-act="replay"]');
    await view(page, 'TEACHING');
    check('Play again: the checklist card, the whole time again, nothing in the bar', (await st(page)).timeLeftS === 810 && !(await st(page)).timerRunning && (await bar(page)) === '' && (await dotsOf(page)) === ',,');
    await toInput(page);
    await page.check('[name="s5-mode"][value="type"]', { force: true });
    await page.waitForSelector('.s5-text');
    await twice(page, '[data-act="submit"]');
    await view(page, 'COMPLETE');
    check('playing again does not report completion a second time', (await page.evaluate(() => window.__done)) === 1);
    await context.close();
  }

  // ---------------------------------------------------------------- microphone refused or missing
  console.log('\nMicrophone refused, unsupported or late');
  {
    const plain = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
    const { page, log } = await open(plain, { query: 'silent=1&read=300', mic: false });
    await toInput(page);
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage5.getState().micNote !== null, null, 10000);
    check('refused: a calm message that offers typing', (await text(page, '.s5-note')) === 'The microphone is off for this page. You can type your response instead.' && (await st(page)).recording === 'none' && !(await st(page)).micActive);
    await shot(page, 's5-mic-refused');
    await page.check('[name="s5-mode"][value="type"]', { force: true });
    await page.waitForSelector('.s5-text');
    await page.fill('.s5-text', 'Gandhi Hospital, near the bus stand.');
    await page.click('[data-act="submit"]');
    await view(page, 'CHECKLIST');
    check('refused: the learner is not trapped; typing carries on', log.errors.length === 0, log.errors.join(' | '));
    await plain.close();
  }
  {
    const { context, page } = await open(browser, { query: 'silent=1&read=300', init: () => { delete window.MediaRecorder; } });
    await toInput(page);
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage5.getState().micNote !== null);
    check('recording not supported: says so, and offers typing', (await text(page, '.s5-note')) === 'This browser cannot record here. You can type your response instead.');
    await context.close();
  }
  {
    // the microphone's answer arrives after time is up
    const { context, page } = await open(browser, { query: 'silent=1&read=300&limit=2', init: () => { const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = (c) => new Promise((res, rej) => setTimeout(() => real(c).then(res, rej), 3500)); } });
    await page.evaluate(() => window.stage5.jump('C:speak'));
    await view(page, 'INPUT');
    await page.click('[data-act="rec-start"]');
    await until(page, () => !document.querySelector('.lk-modal').hidden, null, 8000);
    await page.waitForTimeout(2500);
    const s = await st(page);
    check('a late answer from the microphone, after time is up, is ignored and the microphone is not left open', (await modal(page)) === 'Time is up' && !s.micActive && s.recording === 'none' && s.clips === 0);
    await context.close();
  }

  // ---------------------------------------------------------------- the header: timer, Pause, Start again, Listen
  console.log('\nThe lesson header: timer, Pause, Start again, Listen');
  {
    const { context, page } = await open(browser, { query: 'silent=1&read=300&fakeMic=1&limit=6' });
    check('the timer shows the stage limit (?limit=6) and waits on the checklist card', (await text(page, '.lk-timer__text')) === '0:06' && !(await st(page)).timerRunning);
    await page.click('[data-act="start"]');
    await view(page, 'INTRO');
    check('…and through the opening of Part A', !(await st(page)).timerRunning);
    await view(page, 'CHOICE');
    await page.waitForTimeout(300);
    check('the timer runs from the first reply screen', (await st(page)).timerRunning && (await st(page)).timeLeftS <= 6);
    await pick(page, 'a');
    await view(page, 'RESULT');
    await page.click('.lk-pause');
    await page.waitForTimeout(400);
    const held = (await st(page)).timeLeftS;
    check('Pause: a pop-up with Resume, Start again and Back to the learning path', (await modal(page)) === 'Paused' && (await page.locator('.lk-modal .lk-btn').allTextContents()).join('|') === 'Resume|Start again|Back to the learning path');
    await page.waitForTimeout(1200);
    check('Pause stops the timer', (await st(page)).paused && (await st(page)).timeLeftS === held);
    await page.keyboard.press('Escape');
    check('Escape resumes', !(await st(page)).paused && (await modal(page)) === null);
    await until(page, () => !document.querySelector('.lk-modal').hidden, null, 9000);
    check('at 0: "Time is up"', (await modal(page)) === 'Time is up' && (await page.locator('.lk-modal .lk-btn').allTextContents()).join('|') === 'Start again');
    await shot(page, 's5-time-up');
    await page.click('.lk-modal .lk-btn');
    await view(page, 'TEACHING');
    let s = await st(page);
    check('Start again: the whole stage starts again from the checklist card, nothing kept', s.completedParts.length === 0 && s.tried.length === 0 && s.timeLeftS === 6 && !s.timerRunning && !s.teachStarted && (await bar(page)) === '' && (await page.locator('.lk-hint').isHidden()));
    await hide(page, true);
    check('hiding the page opens the pause pop-up', (await st(page)).paused && (await modal(page)) === 'Paused');
    await hide(page, false);
    await page.click('.lk-modal .lk-btn:has-text("Start again")');
    await page.waitForTimeout(200);
    check('Start again from the pause pop-up restarts the stage', (await st(page)).view === 'TEACHING' && !(await st(page)).paused);
    await context.close();
  }
  {
    // with real sound: Pause during the other person's line, and Listen
    const { context, page } = await open(browser, { query: 'read=600' });
    await page.evaluate(() => window.stage5.jump('A:intro'));
    await until(page, () => window.stage5.getState().playing === 'line:delivery_open', null, 10000);
    check('Listen waits while the story’s own line plays', await page.isDisabled('.lk-listen'));
    await page.click('.lk-pause');
    await page.waitForTimeout(300);
    check('Pause during a line: the sound stops', (await st(page)).playing === null && (await page.evaluate(() => window.__audio.now)) === 0);
    await page.waitForTimeout(3500);
    check('while paused the screen does not move on', (await st(page)).view === 'OPENING');
    await page.click('.lk-modal .lk-btn:has-text("Resume")');
    await view(page, 'CHOICE', 12000);
    check('Resume: the line is played again, then the replies open (no stall, no skip)', (await started(page)).filter((x) => x === 'delivery_open.mp3').length === 2);
    const before = (await started(page)).length;
    await page.click('.lk-listen');
    await heard(page, before);
    check('Listen on the reply screen plays the line again', (await started(page)).slice(before).join() === 'delivery_open.mp3' && (await st(page)).view === 'CHOICE');
    await context.close();
  }
  {
    // time is up while recording, with something typed
    const { context, page } = await open(browser, { query: 'silent=1&read=300&limit=3' });
    await page.evaluate(() => window.stage5.jump('C:type'));
    await view(page, 'INPUT');
    await page.fill('.s5-text', 'something typed');
    await page.check('[name="s5-mode"][value="speak"]', { force: true });
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage5.getState().recording === 'recording');
    check('recording is running when the limit comes', (await st(page)).micActive);
    await until(page, () => !document.querySelector('.lk-modal').hidden, null, 8000);
    await page.waitForTimeout(400);
    let s = await st(page);
    check('time is up while recording: the microphone is released and the recording thrown away', !s.micActive && s.clips === 0 && s.recording === 'none' && (await modal(page)) === 'Time is up');
    await page.click('.lk-modal .lk-btn');
    await view(page, 'TEACHING');
    s = await st(page);
    check('after Start again the draft and the recording are gone', s.draftLength === 0 && s.clips === 0 && s.submitted === null);
    await context.close();
  }
  {
    // time is up while the model plays, with real sound: the stage is not finished behind the pop-up
    const { context, page } = await open(browser, { query: 'limit=2' });
    await page.evaluate(() => window.stage5.jump('C:check'));
    await view(page, 'CHECKLIST');
    await page.click('[data-act="show-model"]');
    await view(page, 'MODEL');
    await until(page, () => window.stage5.getState().playing === 'model', null, 5000);
    await until(page, () => !document.querySelector('.lk-modal').hidden, null, 8000);
    await page.waitForTimeout(300);
    check('time is up while the model plays: it stops', (await st(page)).playing === null && (await page.evaluate(() => window.__audio.now)) === 0 && (await modal(page)) === 'Time is up');
    await page.waitForTimeout(9500);
    check('…and nothing moves on behind the pop-up (the stage is not marked finished)', (await st(page)).view === 'MODEL' && (await page.evaluate(() => window.__done)) === 0);
    await context.close();
  }
  {
    // Pause while recording
    const { context, page } = await open(browser, { query: 'silent=1&read=300' });
    await page.evaluate(() => window.stage5.jump('C:speak'));
    await view(page, 'INPUT');
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage5.getState().recording === 'recording');
    await page.click('.lk-pause');
    await page.waitForTimeout(400);
    let s = await st(page);
    check('Pause while recording: the recording is discarded and the microphone released', !s.micActive && s.recording === 'none' && s.clips === 0 && s.micNote === 'paused');
    await page.click('.lk-modal .lk-btn:has-text("Resume")');
    check('Resume: a calm note offers to record again', (await text(page, '.s5-note')) === 'Recording stopped because the lesson was paused. Record again when you are ready.');
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage5.getState().recording === 'recording');
    check('recording works again afterwards', (await st(page)).micActive);
    await hide(page, true);
    await page.waitForTimeout(400);
    s = await st(page);
    check('hiding the page while recording: it stops, the microphone is released, nothing is kept', !s.micActive && s.recording === 'none' && s.clips === 0 && s.paused);
    await hide(page, false);
    await context.close();
  }

  // ---------------------------------------------------------------- sound missing or blocked
  console.log('\nSound missing or blocked');
  {
    const { context, page, log } = await open(browser, { query: 'silent=1&read=300' });
    check('no sound files: Listen in the header is greyed out; Start still works', (await page.isDisabled('.lk-listen')));
    await page.click('[data-act="start"]');
    await view(page, 'INTRO', 8000);
    await view(page, 'CHOICE', 8000);
    check('no sound files: the line is shown as text and the chat carries on by itself', (await thread(page)).join() === `npc:${PARTS[0].open}` && (await page.isDisabled('.lk-listen')));
    await pick(page, 'c');
    await view(page, 'RESULT', 8000);
    check('no sound files: answer and feedback are shown', (await thread(page))[2] === `npc:${PARTS[0].choices.c[1]}` && (await bar(page)) === `Not quite${PARTS[0].choices.c[3]}` && log.errors.length === 0);
    await context.close();
  }
  {
    const { context, page, log } = await open(browser, { query: 'read=300', init: () => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('blocked', 'NotAllowedError')); } });
    await page.click('[data-act="start"]');
    await winPart(page);
    await view(page, 'INTRO');
    check('playback refused by the browser: the stage still runs through a part by itself', (await st(page)).completedParts.join() === 'A' && log.errors.length === 0, log.errors.join(' | '));
    await context.close();
  }

  // ---------------------------------------------------------------- leaving cleanly
  console.log('\nLeaving cleanly');
  {
    const { context, page, log } = await open(browser, { query: 'silent=1&read=300' });
    await toInput(page);
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage5.getState().recording === 'recording');
    await page.evaluate(() => window.stage5.unmount());
    await page.waitForTimeout(500);
    const s = await st(page);
    check('unmount releases the microphone, the recording, the sound and the timer', !s.micActive && s.clips === 0 && s.playing === null && !s.timerRunning && log.errors.length === 0);
    check('the stage’s styles are all under .s5', await page.evaluate(async () => { const css = await (await fetch('./styles.css')).text(); const body = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@import[^;]+;/, '').replace(/@font-face\s*{[^}]*}/g, '').replace(/@keyframes\s+[\w-]+\s*{(?:[^{}]*{[^}]*})*\s*}/g, ''); const sels = [...body.matchAll(/(^|})\s*([^@{}][^{}]*){/g)].map((m) => m[2].trim()); const bad = sels.filter((x) => !x.startsWith('@')).flatMap((x) => x.split(/,(?![^(]*\))/)).map((x) => x.trim()).filter((x) => x && !x.startsWith('@') && !/^\.s5\b|^\.s5-/.test(x) && !/^(from|to|\d+%)$/.test(x)); return bad.length === 0 ? true : bad.join(' ; '); }) === true);
    await context.close();
  }

  // ---------------------------------------------------------------- layout
  console.log('\nLayout');
  for (const [name, viewport] of [['1440x900', { width: 1440, height: 900 }], ['1280x720', { width: 1280, height: 720 }], ['1920x1080', { width: 1920, height: 1080 }], ['tablet-1024x768', { width: 1024, height: 768 }], ['phone-landscape-844x390', { width: 844, height: 390 }], ['phone-portrait-390x844', { width: 390, height: 844 }]]) {
    const { context, page } = await open(browser, { viewport, query: 'silent=1&read=60000&fakeMic=1' });
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight);
    const reach = async (sels) => {
      for (const sel of sels) {
        const loc = page.locator(sel).first();
        await loc.scrollIntoViewIfNeeded().catch(() => {});
        const r = await loc.boundingBox();
        if (!r || r.x < -1 || r.y < -1 || r.x + r.width > viewport.width + 1 || r.y + r.height > viewport.height + 1) return sel;
      }
      return '';
    };
    const small = () => page.evaluate(() => [...document.querySelectorAll('.lk-body button, .lk-body label.s5-row, .s5-seg__opt span')].filter((el) => el.offsetParent && !el.hidden && getComputedStyle(el).visibility !== 'hidden' && (el.offsetWidth < 43.5 || el.offsetHeight < 43.5)).map((el) => el.dataset.act || el.className));
    const clipped = () => page.evaluate(() => [...document.querySelectorAll('.s5-reply__text, .s5-bubble, .lk-fb__text, .lk-instr p, .s5-sit__text, .s5-list__text, .s5-model__text')].filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 1).length);
    // a solid "lip": a shadow straight down with no blur, that is not inset
    const lips = () => page.evaluate(() => [...document.querySelectorAll('.lk-body *')].filter((el) => { const v = getComputedStyle(el).boxShadow; return v !== 'none' && v.split(/,(?![^(]*\))/).some((s) => { const m = s.trim().match(/^(?:rgba?\([^)]*\)\s+)?(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/); return m && !/inset/.test(s) && Number(m[2]) > 0 && Number(m[3]) === 0; }); }).map((el) => el.className.baseVal ?? el.className));
    const nexts = () => page.evaluate(() => [...document.querySelectorAll('.lk-body button')].filter((b) => b.offsetParent && /^(next|continue|try another way|go on)/i.test(b.textContent.trim())).length);
    for (const [id, sels] of [
      ['teach', ['.card', '[data-act="start"]', '.lk-bar', '.lk-timer']],
      ['A:intro', ['.s5-sit']],
      ['A:choose', ['.lk-instr', '.s5-portrait', '.s5-reply >> nth=0', '.s5-reply >> nth=1', '.s5-reply >> nth=2']],
      ['A:a', ['.s5-reply >> nth=1', '.lk-fb', '.lk-hint']],
      ['A:shown', ['.s5-msg--shown', '.s5-reply.is-shown', '.lk-fb']],
      ['B:b', ['.s5-msg >> nth=1', '.lk-fb']],
      ['C:speak', ['.s5-said', '.s5-seg', '.s5-mic']],
      ['C:type', ['.s5-text', '[data-act="submit"]']],
      ['C:check', ['[data-tick="0"] + .s5-box', '[data-tick="4"] + .s5-box', '[data-act="show-model"]']],
      ['C:model', ['.s5-model', '.s5-mine']],
      ['done', ['[data-act="replay"]', '[data-act="exit"]']],
    ]) {
      await page.evaluate((x) => window.stage5.jump(x), id);
      await page.waitForTimeout(id === 'A:shown' || id.endsWith(':b') ? 900 : 450);
      const out = await reach(sels);
      const tiny = await small();
      const cut = await clipped();
      check(`${name}: ${id}: every control can be reached, nothing cut off, targets of 44px or more`, (await fits()) && !out && tiny.length === 0 && cut === 0, out || tiny.join() || `${cut} clipped`);
      const lip = await lips();
      check(`${name}: ${id}: no solid lips, and no Next or Continue inside the stage`, lip.length === 0 && (id === 'done' || (await nexts()) === 0), lip.slice(0, 3).join(' | '));
      if (id === 'A:choose') {
        const whole = await page.evaluate(() => { const b = document.querySelector('.s5-reply[data-value="b"]'); const r = b.getBoundingClientRect(); const f = document.querySelector('.lk-body').getBoundingClientRect(); return b.scrollHeight <= b.clientHeight + 1 && r.top >= f.top - 1 && r.bottom <= f.bottom + 1 && b.textContent.endsWith('Is that clear?'); });
        check(`${name}: the long reply b is fully readable`, whole);
        const cards = await page.evaluate(() => { const b = document.querySelector('.lk-body').getBoundingClientRect(); const c = document.querySelector('.s5-chat').getBoundingClientRect(); return Math.abs(b.height - c.height) < 2 && c.width >= b.width - 2 * parseFloat(getComputedStyle(document.querySelector('.lk-body')).paddingLeft) - 2; });
        check(`${name}: the reply screen fills the body`, cards);
      }
      await shot(page, `s5-layout-${name}-${id.replace(':', '-')}`);
    }
    await context.close();
  }

  // ---------------------------------------------------------------- keyboard, reduced motion
  console.log('\nKeyboard and reduced motion');
  {
    const { context, page } = await open(browser, { query: 'silent=1&read=300&fakeMic=1' });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const focused = () => page.evaluate(() => { const a = document.activeElement; return a?.dataset.act ? `${a.dataset.act}${a.dataset.value || ''}` : a?.dataset.tick != null ? `tick${a.dataset.tick}` : a?.name === 's5-mode' ? `mode-${a.value}` : a?.classList.contains('s5-text') ? 'text' : a?.tagName; });
    const tabTo = async (want) => {
      for (let i = 0; i < 40; i++) {
        if ((await focused()) === want) return true;
        await page.keyboard.press('Tab');
      }
      return false;
    };
    let ok = (await focused()) === 'start';
    await page.keyboard.press('Enter');
    for (let n = 0; n < 2; n++) {
      await view(page, 'CHOICE');
      await until(page, () => document.activeElement?.dataset.act === 'select', null, 5000).catch(() => {});
      if (n === 0) {
        check('the first reply has focus when the replies open, with a visible focus ring', (await focused()) === 'selecta' && (await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== 'none')));
        await page.keyboard.press('Space'); // reply a
        await view(page, 'RESULT');
        check('reduced motion: the reply is in the chat without travelling', await page.evaluate(() => document.querySelector('.s5-msg--me .s5-bubble').getAnimations().length === 0));
        await until(page, () => document.activeElement?.dataset.act === 'select', null, 5000).catch(() => {});
        check('after a first wrong reply, focus is on the first open reply', (await focused()) === 'selectb', await focused());
        await page.keyboard.press('Enter');
      } else {
        ok = ok && (await tabTo('selectb'));
        await page.keyboard.press('Enter');
      }
      await partAt(page, n + 1);
    }
    await view(page, 'INPUT');
    ok = ok && (await tabTo('mode-speak'));
    await page.keyboard.press('ArrowRight'); // Type
    await page.waitForSelector('.s5-text');
    check('keyboard: arrow keys switch Speak and Type, and the text box takes focus', (await st(page)).inputMode === 'type' && (await focused()) === 'text');
    await page.keyboard.type('Gandhi Hospital. Near the bus stand.');
    ok = ok && (await tabTo('submit'));
    await page.keyboard.press('Enter');
    await view(page, 'CHECKLIST');
    ok = ok && (await focused()) === 'tick0';
    await page.keyboard.press('Space');
    check('keyboard: Space ticks a box and focus stays on it', (await st(page)).checkedItems[0] === true && (await focused()) === 'tick0');
    ok = ok && (await tabTo('show-model'));
    await page.keyboard.press('Enter');
    await view(page, 'MODEL');
    await view(page, 'COMPLETE');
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

// Browser acceptance test for Stage 5. Serve the repository root, then:
//   node segment-7/stage-5/tests/browser.mjs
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

async function open(browser, { query = 'silent=1&speed=8&fakeMic=1', viewport = { width: 1280, height: 800 }, mic = true, init = null } = {}) {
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
  await page.waitForFunction(() => window.stage5);
  return { context, page, log };
}
/** Plays one chat part through with the good reply. */
async function winPart(page) {
  await view(page, 'INTRO');
  await page.click('[data-act="continue"]');
  await view(page, 'CHOICE');
  await pick(page, 'b');
  await view(page, 'RESULT');
  await page.click('[data-act="next"]');
}
const toC = async (page) => { await page.click('[data-act="start"]'); await winPart(page); await winPart(page); await view(page, 'INTRO'); };
const toInput = async (page) => { await toC(page); await page.click('[data-act="continue"]'); await view(page, 'INPUT'); };

const PARTS = [
  { id: 'A', key: 'delivery', who: 'Delivery person', situation: 'You said: “My house is near the market.” The delivery person does not understand.', open: "Madam, I'm near the market. Where is your house?", choices: {
    a: ['Near the market, I told you!', 'I am at the market only! Which market?', 'annoyed', "Saying it louder doesn't help. Add a place or a detail."],
    b: ['The vegetable market. My house is just past the temple. Blue gate. Is that clear?', "OK, I can see the temple. Blue gate. I'm coming.", 'happy', 'Yes. You used a landmark, a detail and a check.'],
    c: ["It's there only, you know.", "Sorry, I don't know this area.", 'confused', "'There' and 'you know' don't tell him anything. Use a landmark."] } },
  { id: 'B', key: 'shop', who: 'Shopkeeper', situation: 'You said: “I want a charger.” She brings a laptop charger.', open: 'This one?', choices: {
    a: ['Charger, charger!', 'Charger only, no? This is a charger.', 'annoyed', "Repeating the same word doesn't help. Say what kind of charger."],
    b: ['A phone charger. For this phone. Type-C.', 'Ah, Type-C. Here.', 'happy', "Yes. Short words, the key word 'phone', and you showed it."],
    c: ['No, not that.', 'Which phone?', 'confused', 'Now say what you do want.'] } },
];
const PROMPT = 'You want to go to Gandhi Hospital. The driver does not understand. Say it another way.';
const MODEL = 'Gandhi Hospital. The big hospital. Near the bus stand. Is that clear?';

const browser = await chromium.launch({ channel: 'chrome', args: FAKE });
try {
  // ---------------------------------------------------------------- the whole stage, with real sound
  console.log('\nThe whole stage: real sound files, Chrome’s fake microphone');
  {
    const { context, page, log } = await open(browser, { query: '' });
    check('teaching: the title, on this screen only', (await text(page, '.s5-title')) === 'Say It Another Way');
    check('teaching: the narrator’s exact line', (await text(page, '.s5-teach__say')) === "Sometimes people don't understand you. Say it another way.");
    check('teaching: the five checklist rows, exact and numbered, each with an icon', (await page.locator('.s5-teach .s5-list__text').allTextContents()).join('|') === '1 Short, simple words|2 Say the key word clearly|3 Add a place or detail|4 Show or point|5 Check: “Is that clear?”' && (await page.locator('.s5-teach .s5-list__icon svg').count()) === 5);
    check('teaching: nothing plays before a tap; no progress indicators yet', (await started(page)).length === 0 && (await page.locator('.s5-dots').first().isHidden()));
    await shot(page, 's5-01-teaching');
    await page.click('[data-act="narrate"]');
    await heard(page, 0);
    check('teaching: Listen plays the narration, and can be used again', (await started(page)).join() === 'narrator_intro.mp3');
    await page.click('[data-act="start"]');

    for (const [n, P] of PARTS.entries()) {
      await view(page, 'INTRO');
      await page.waitForTimeout(400);
      let s = await st(page);
      check(`${P.id}: the situation, exactly`, (await text(page, '.s5-sit__text')) === P.situation, await text(page, '.s5-sit__text'));
      check(`${P.id}: the wide picture is shown, with no chat yet`, (await page.evaluate(() => { const i = document.querySelector('.s5-scene img.is-on'); return i.naturalWidth > 0 && getComputedStyle(i).filter === 'none'; })) && (await page.locator('.s5-chat').count()) === 0);
      check(`${P.id}: the starting sound is stopped and the 3-minute clock has started`, s.playing === null && s.remainingMs > 175000 && s.remainingMs <= 180000, String(s.remainingMs));
      const dots = await page.locator('.s5-dots').first().locator('li').evaluateAll((els) => els.map((e) => e.className).join(','));
      check(`${P.id}: indicators show ${n} done and this part in hand`, dots === ['A', 'B', 'C'].map((_, i) => (i < n ? 'is-done' : i === n ? 'is-current' : '')).join(','), dots);
      if (n === 0) await shot(page, 's5-02-situation');
      let before = (await started(page)).length;
      await twice(page, '[data-act="continue"]');
      await view(page, 'OPENING');
      await heard(page, before);
      check(`${P.id}: the opening line plays and is shown; no replies while it plays`, (await started(page)).slice(before).join() === `${P.key}_open.mp3` && (await thread(page)).join('|') === `npc:${P.open}` && (await page.locator('.s5-reply').count()) === 0);
      check(`${P.id}: the chat keeps the place, out of focus, with a neutral portrait`, (await mood(page)) === 'neutral' && (await page.evaluate(() => getComputedStyle(document.querySelector('.s5-scene img.is-on')).filter.includes('blur'))));
      await view(page, 'CHOICE');
      check(`${P.id}: "What do you say now?" and the three exact replies`, (await text(page, '.s5-q')) === 'What do you say now?' && (await page.locator('.s5-reply').allTextContents()).join('|') === Object.values(P.choices).map((c) => c[0]).join('|'));
      check(`${P.id}: nothing marks the good reply before choosing`, await page.evaluate(() => { const b = [...document.querySelectorAll('.s5-reply')]; return new Set(b.map((x) => x.className)).size === 1 && b.every((x) => Object.keys(x.dataset).sort().join() === 'act,value' && !x.getAttribute('aria-describedby')); }));
      if (n === 0) await shot(page, 's5-03-question');

      for (const id of ['a', 'c', 'b']) {
        const [mine, reply, face0, feedback] = P.choices[id];
        const left = (await st(page)).remainingMs;
        before = (await started(page)).length;
        await pick(page, id);
        await view(page, 'REPLY');
        if (n === 0 && id === 'a') check('the chosen card travels into the chat (a transform animation is running)', await page.evaluate(() => document.querySelector('.s5-msg--me .s5-bubble').getAnimations().length > 0));
        check(`${P.id}/${id}: the reply becomes the learner's bubble on the right, and the cards are gone`, (await thread(page)).slice(0, 2).join('|') === `npc:${P.open}|me:${mine}` && (await page.locator('.s5-reply').count()) === 0 && (await page.evaluate(() => { const m = document.querySelector('.s5-msg--me').getBoundingClientRect(); const t = document.querySelector('.s5-thread').getBoundingClientRect(); return m.right > t.left + t.width * 0.6; })));
        await heard(page, before);
        s = await st(page);
        check(`${P.id}/${id}: the exact answer plays, with the ${face0} face`, (await started(page)).slice(before).join() === `${P.key}_${id}.mp3` && (await thread(page))[2] === `npc:${reply}` && (await mood(page)) === face0 && (await face(page)) === `${P.key}-${face0}.webp`, `${(await started(page)).slice(before)} ${await mood(page)}`);
        check(`${P.id}/${id}: the microphone is not used`, !s.micActive && (await page.evaluate(() => window.__mic)) === 0);
        await view(page, 'RESULT');
        await page.waitForTimeout(250);
        check(`${P.id}/${id}: the exact feedback, after the answer`, (await text(page, '.s5-fb')) === feedback, await text(page, '.s5-fb'));
        if (n === 0 && id === 'a') await shot(page, 's5-05-wrong');
        if (id === 'b') {
          check(`${P.id}/b: positive confirmation and Next; a won part's clock is off`, (await page.locator('.s5-result--good').count()) === 1 && (await page.locator('[data-act="next"]').count()) === 1 && (await page.locator('[data-act="retry"]').count()) === 0 && (await st(page)).remainingMs === null);
          if (n === 1) {
            check('B/b: the learner is shown holding out their phone', (await page.locator('.s5-msg--me .s5-prop').isVisible()) && (await text(page, '.s5-prop')).includes('You show your phone') && (await page.locator('.s5-prop svg').count()) === 1);
            await shot(page, 's5-11-shop-success');
          } else await shot(page, 's5-06-success');
        } else {
          check(`${P.id}/${id}: neutral coaching, "Try another way", and no Next`, (await page.locator('.s5-result--coach').count()) === 1 && (await text(page, '[data-act="retry"]')).trim() === 'Try another way' && (await page.locator('[data-act="next"]').count()) === 0);
          check(`${P.id}/${id}: nothing red, and no score`, await page.evaluate(() => { const c = getComputedStyle(document.querySelector('.s5-fb')); const [r, g, b] = c.backgroundColor.match(/\d+/g).map(Number); return !(r > 180 && g < 120 && b < 120) && !/score|\bstars?\b|\d+\s*\/\s*\d+|%|wrong|incorrect/i.test(document.querySelector('.s5-main').innerText); }));
          await twice(page, '[data-act="retry"]');
          await view(page, 'CHOICE');
          s = await st(page);
          check(`${P.id}/${id}: back to the first line: branch cleared, face reset, all three replies open, none chosen for you`, (await thread(page)).join('|') === `npc:${P.open}` && (await mood(page)) === 'neutral' && (await page.locator('.s5-reply:not(:disabled)').count()) === 3 && s.selectedChoice === null);
          check(`${P.id}/${id}: trying again does not reset the clock`, s.remainingMs < left && s.remainingMs > 0, `${left} -> ${s.remainingMs}`);
        }
      }
      await twice(page, '[data-act="next"]');
      await until(page, (i) => window.stage5.getState().partIndex === i, n + 1);
      check(`${P.id}: Next moves on exactly one part and marks this one done`, (await st(page)).completedParts.join() === ['A', 'B'].slice(0, n + 1).join());
    }

    // ---------- Part C ----------
    await view(page, 'INTRO');
    await page.waitForTimeout(400);
    check('C: the prompt, exactly, on the wide auto-rickshaw picture with a question-mark bubble', (await text(page, '.s5-sit__text')) === PROMPT && (await page.locator('.s5-qmark').isVisible()));
    await shot(page, 's5-12-auto');
    let before = (await started(page)).length;
    await page.click('[data-act="continue"]');
    await view(page, 'OPENING');
    await heard(page, before);
    check('C: the driver says “Kahan? Where?”', (await started(page)).slice(before).join() === 'auto_open.mp3' && (await text(page, '.s5-said .s5-bubble__text')) === 'Kahan? Where?');
    await view(page, 'INPUT');
    await page.waitForTimeout(300);
    let s = await st(page);
    check('C: Speak and Type are offered; the microphone has not been opened or asked for', (await page.locator('[name="s5-mode"]').count()) === 2 && s.inputMode === 'speak' && !s.micActive && (await page.evaluate(() => window.__mic)) === 0);
    check('C: the model is nowhere on the page before the attempt', !(await page.evaluate((m) => document.body.innerHTML.includes(m) || document.body.innerHTML.includes('big hospital'), MODEL)));
    check('C: the five points are there as a reminder, with nothing to tick yet', (await page.locator('.s5-remind .s5-list__text').count()) === 5 && (await page.locator('[data-tick]').count()) === 0);
    await shot(page, 's5-13-speak');

    // Type, then back to Speak: the draft is kept
    await page.check('[name="s5-mode"][value="type"]', { force: true });
    await page.waitForSelector('.s5-text');
    check('C/type: an empty text box with the neutral placeholder', (await page.getAttribute('.s5-text', 'placeholder')) === 'Say it another way…' && (await page.inputValue('.s5-text')) === '');
    const DRAFT = 'Gandhi hospital!!  big one -- near bus stand??';
    await page.fill('.s5-text', DRAFT);
    await shot(page, 's5-15-type');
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
    check('C/speak: tapping the microphone records; state and elapsed time are shown', s.micActive && (await text(page, '.s5-rec__state')).includes('Recording') && /0:0[1-2]/.test(await text(page, '.s5-rec__time')), await text(page, '.s5-rec__state'));
    check('C/speak: modes and "Use my response" wait while recording', (await page.isDisabled('[name="s5-mode"][value="type"]')) && (await page.isDisabled('[data-act="submit"]')));
    await shot(page, 's5-14-recording');
    await twice(page, '[data-act="rec-stop"]');
    await until(page, () => window.stage5.getState().recording === 'recorded');
    s = await st(page);
    check('C/speak: Stop keeps one recording on the device and releases the microphone', s.clips === 1 && !s.micActive);
    before = (await started(page)).length;
    await page.click('[data-act="play-mine"]');
    await heard(page, before);
    check('C/speak: Play plays the learner’s own recording', (await started(page)).slice(before).join() === 'mine' || (await st(page)).playing === 'mine');
    await page.click('[data-act="rec-start"] >> nth=-1'); // Re-record
    await until(page, () => window.stage5.getState().recording === 'recording');
    check('C/speak: Re-record starts again and the earlier take is deleted', (await st(page)).clips === 0 && (await st(page)).playing === null);
    await page.waitForTimeout(900);
    await page.click('[data-act="rec-stop"]');
    await until(page, () => window.stage5.getState().recording === 'recorded');
    await twice(page, '[data-act="submit"]');
    await view(page, 'CHECKLIST');
    await page.waitForTimeout(250);
    s = await st(page);
    check('C: "Use my response" submits the recording only; the typed draft is not mixed in', s.submitted === 'audio' && (await page.locator('.s5-mine__text').count()) === 0 && (await page.locator('.s5-mine [data-act="play-mine"]').count()) === 1);
    check('C/self-check: five tick boxes with the checklist text, none ticked, none ticked for the learner', (await page.locator('[data-tick]').count()) === 5 && (await page.locator('[data-tick]:checked').count()) === 0 && (await page.locator('.s5-list--tick .s5-list__text').allTextContents()).join('|') === '1 Short, simple words|2 Say the key word clearly|3 Add a place or detail|4 Show or point|5 Check: “Is that clear?”');
    check('C/self-check: the model is still not on the page', !(await page.evaluate(() => document.body.innerHTML.includes('big hospital'))));
    await page.click('.s5-list--tick .s5-row >> nth=1');
    await page.click('.s5-list--tick .s5-row >> nth=4');
    await shot(page, 's5-16-self-check');
    before = (await started(page)).length;
    await page.click('[data-act="show-model"]');
    await view(page, 'MODEL');
    await heard(page, before);
    await page.waitForTimeout(250);
    s = await st(page);
    check('C/model: the exact model is shown and played', (await text(page, '.s5-model__text')) === MODEL && (await started(page)).slice(before).join() === 'auto_model.mp3');
    check('C/model: the learner’s ticks are shown beside it, unchanged, with no marking', s.checkedItems.join() === 'false,true,false,false,true' && (await page.locator('.s5-list--done .is-ticked').count()) === 2 && !(await page.evaluate(() => /correct|score|well done|\d+\s*\/\s*\d+|%/i.test(document.querySelector('.s5-panel').innerText))));
    check('C/model: the clock still covers this part', s.remainingMs > 0);
    await shot(page, 's5-17-model');
    before = (await started(page)).length;
    await page.click('.s5-mine [data-act="play-mine"]');
    await heard(page, before);
    check('C/model: your own recording can be played, and it stops the model (one sound at a time)', (await page.evaluate(() => window.__audio.now)) <= 1 && (await page.evaluate(() => window.__audio.max)) <= 1);
    await twice(page, '[data-act="next"]');
    await view(page, 'COMPLETE');
    await page.waitForTimeout(300);
    s = await st(page);
    check('completion: the closing line and three filled indicators', (await text(page, '.s5-done__title')) === 'Say it another way.' && (await page.locator('.s5-dots--card li.is-done').count()) === 3);
    check('completion is reported exactly once, saved on the learning path, and carries no response', (await page.evaluate(() => window.__done)) === 1 && (await page.evaluate(() => window.__detail)) === '{"activity":"say-it-another-way","parts":3}' && (await page.evaluate(() => JSON.parse(localStorage.getItem('segment7.progress')).stage5)) === 'done');
    check('completion: the recording and the draft are gone, the microphone is off', s.clips === 0 && s.draftLength === 0 && !s.micActive);
    check('nothing the learner typed or said was stored in the browser', await page.evaluate((d) => !JSON.stringify({ ...localStorage, ...sessionStorage }).includes(d.slice(0, 10)), DRAFT));
    check('sound never overlapped', (await page.evaluate(() => window.__audio.max)) <= 1);
    const foreign = log.requests.filter((r) => !r.url.startsWith(ORIGIN) && !r.url.startsWith('blob:') && !r.url.startsWith('data:'));
    check('no request left the site, none carried a body, and all were GET', foreign.length === 0 && log.requests.every((r) => r.method === 'GET' && !r.body), foreign.map((r) => r.url).join(' '));
    check('nothing was written to the console; no errors or missing files', log.console.length === 0 && log.errors.length === 0, [...log.console, ...log.errors].slice(0, 3).join(' | '));
    await shot(page, 's5-18-complete');
    await page.click('[data-act="exit"]');
    await page.waitForURL(/path\.html/, { timeout: 8000 });
    check('Continue returns to the learning path', true);
    await context.close();
  }

  // ---------------------------------------------------------------- typing; empty; nothing typed is treated as markup
  console.log('\nTyping, an empty response, and safety of typed text');
  {
    const { context, page, log } = await open(browser);
    await toInput(page);
    await page.click('[data-act="submit"]');
    check('nothing recorded yet: a gentle note, not an error, and the learner stays', (await text(page, '.s5-note')) === 'Nothing here yet. Try a few words, or go on to see a model.' && (await st(page)).view === 'INPUT');
    await page.check('[name="s5-mode"][value="type"]', { force: true });
    await page.waitForSelector('.s5-text');
    await page.fill('.s5-text', '   ');
    await page.click('[data-act="submit"]');
    check('only spaces typed: the same gentle note', (await text(page, '.s5-note')) === 'Nothing here yet. Try a few words, or go on to see a model.');
    const NASTY = '<img src=x onerror="window.__xss=1"> & "Gandhi" <b>Hospital</b>\nsecond line';
    await page.fill('.s5-text', NASTY);
    check('typing clears the note', (await page.locator('.s5-note').count()) === 0);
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
    await page.click('[data-act="skip-response"]');
    await view(page, 'MODEL');
    check('going on without a response reaches the model, and says so plainly', (await text(page, '.s5-mine__none')) === 'You went on without a response.' && (await st(page)).submitted === 'none');
    await page.click('[data-act="next"]');
    await view(page, 'COMPLETE');
    check('the stage can be finished without speaking or typing', (await page.evaluate(() => window.__done)) === 1);
    await page.click('[data-act="replay"]');
    await view(page, 'TEACHING');
    await toInput(page);
    await page.click('[data-act="skip-response"]');
    await view(page, 'MODEL');
    await page.click('[data-act="next"]');
    await view(page, 'COMPLETE');
    check('playing again does not report completion a second time', (await page.evaluate(() => window.__done)) === 1);
    await context.close();
  }

  // ---------------------------------------------------------------- microphone refused or missing
  console.log('\nMicrophone refused, unsupported or failing');
  {
    const plain = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
    const { page, log } = await open(plain, { query: 'silent=1&speed=8', mic: false });
    await toInput(page);
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage5.getState().micNote !== null, null, 10000);
    check('refused: a calm message that offers typing', (await text(page, '.s5-note--calm')) === 'The microphone is off for this page. You can type your response instead.' && (await st(page)).recording === 'none' && !(await st(page)).micActive);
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
    const { context, page } = await open(browser, { query: 'silent=1&speed=8', init: () => { delete window.MediaRecorder; } });
    await toInput(page);
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage5.getState().micNote !== null);
    check('recording not supported: says so, and offers typing', (await text(page, '.s5-note--calm')) === 'This browser cannot record here. You can type your response instead.');
    await context.close();
  }
  {
    // the microphone's answer arrives after the part has timed out
    const { context, page } = await open(browser, { query: 'silent=1&speed=8&limit=2500', init: () => { const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = (c) => new Promise((res, rej) => setTimeout(() => real(c).then(res, rej), 3500)); } });
    await page.evaluate(() => window.stage5.jump('C:speak'));
    await view(page, 'INPUT');
    await page.click('[data-act="rec-start"]');
    await view(page, 'TIMEOUT', 8000);
    await page.waitForTimeout(2500);
    const s = await st(page);
    check('a late answer from the microphone, after a timeout, is ignored and the microphone is not left open', s.view === 'TIMEOUT' && !s.micActive && s.recording === 'none' && s.clips === 0);
    await context.close();
  }

  // ---------------------------------------------------------------- the three-minute limit
  console.log('\nTime limit: 180 seconds a part (shortened here)');
  {
    // during the other person's line, with real sound
    const { context, page } = await open(browser, { query: 'limit=1600' });
    await page.click('[data-act="start"]');
    await view(page, 'INTRO');
    await page.click('[data-act="continue"]');
    await view(page, 'OPENING');
    await view(page, 'TIMEOUT', 6000);
    await page.waitForTimeout(300);
    let s = await st(page);
    check('timeout while a line plays: the sound stops and the part restarts', s.playing === null && (await page.evaluate(() => window.__audio.now)) === 0 && s.partIndex === 0);
    check('timeout: a short notice says what happened', (await text(page, '.card')).includes('Time ran out for this part.'));
    await shot(page, 's5-timeout');
    await page.waitForTimeout(3000);
    check('a line that would have ended after the timeout moves nothing on', (await st(page)).view === 'TIMEOUT');
    await twice(page, '[data-act="restart"]');
    await view(page, 'INTRO');
    s = await st(page);
    check('Try again goes to this part’s situation with a fresh clock', s.partIndex === 0 && s.remainingMs > 1000 && s.completedParts.length === 0);
    await context.close();
  }
  {
    const { context, page } = await open(browser, { query: 'silent=1&speed=8&fakeMic=1&limit=3500' });
    await page.click('[data-act="start"]');
    await winPart(page); // A, quickly
    await view(page, 'INTRO');
    await page.click('[data-act="continue"]');
    await view(page, 'CHOICE');
    await pick(page, 'a');
    await view(page, 'RESULT');
    await view(page, 'TIMEOUT', 8000);
    let s = await st(page);
    check('timeout in B: only B restarts; A stays done', s.partIndex === 1 && s.completedParts.join() === 'A');
    await page.click('[data-act="restart"]');
    await view(page, 'INTRO');
    check('B starts again from its situation, with its branch cleared', (await text(page, '.s5-sit__text')) === PARTS[1].situation && (await st(page)).chatMessages.length === 0 && (await st(page)).attemptCount === 0);
    await page.click('[data-act="continue"]');
    await view(page, 'CHOICE');
    await pick(page, 'b');
    await view(page, 'RESULT');
    await page.waitForTimeout(4200);
    check('a part that has been won is never restarted by the clock', (await st(page)).view === 'RESULT' && (await st(page)).remainingMs === null);
    await context.close();
  }
  {
    // while recording, and with something typed
    const { context, page } = await open(browser, { query: 'silent=1&speed=8&limit=4000' });
    await page.evaluate(() => window.stage5.jump('C:type'));
    await view(page, 'INPUT');
    await page.fill('.s5-text', 'something typed');
    await page.check('[name="s5-mode"][value="speak"]', { force: true });
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage5.getState().recording === 'recording');
    check('recording is running when the limit comes', (await st(page)).micActive);
    await view(page, 'TIMEOUT', 8000);
    await page.waitForTimeout(600);
    let s = await st(page);
    check('timeout while recording: microphone released, recording and draft cleared', !s.micActive && s.clips === 0 && s.draftLength === 0 && s.recording === 'none');
    await page.click('[data-act="restart"]');
    await view(page, 'INTRO');
    await page.click('[data-act="continue"]');
    await view(page, 'INPUT');
    await page.check('[name="s5-mode"][value="type"]', { force: true });
    await page.waitForSelector('.s5-text');
    check('after the restart the text box is empty and earlier parts are still done', (await page.inputValue('.s5-text')) === '' && (await st(page)).completedParts.join() === 'A,B');
    await context.close();
  }
  {
    // while the model is playing, with real sound
    const { context, page } = await open(browser, { query: 'limit=2500' });
    await page.click('[data-act="start"]');
    await page.evaluate(() => window.stage5.jump('C:model'));
    await view(page, 'MODEL');
    await until(page, () => window.stage5.getState().playing === 'model', null, 5000);
    await view(page, 'TIMEOUT', 6000);
    await page.waitForTimeout(300);
    check('timeout while the model plays: it stops, and Part C restarts', (await st(page)).playing === null && (await page.evaluate(() => window.__audio.now)) === 0 && (await st(page)).partIndex === 2);
    await context.close();
  }
  {
    const { context, page } = await open(browser, { query: 'silent=1&speed=8&limit=2500' });
    await page.click('[data-act="start"]');
    await view(page, 'INTRO');
    await hide(page, true);
    await view(page, 'TIMEOUT', 8000);
    check('the limit still counts while the page is hidden (reconciled from the clock)', true);
    await hide(page, false);
    await context.close();
  }

  // ---------------------------------------------------------------- hidden page
  console.log('\nPage hidden');
  {
    const { context, page } = await open(browser, { query: 'silent=1&speed=8' });
    await toInput(page);
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage5.getState().recording === 'recording');
    await hide(page, true);
    await page.waitForTimeout(400);
    let s = await st(page);
    check('hidden while recording: recording stops, the microphone is released, nothing is kept', !s.micActive && s.recording === 'none' && s.clips === 0 && s.micNote === 'hidden');
    await hide(page, false);
    check('back again: a calm note offers to record again', (await text(page, '.s5-note--calm')) === 'Recording stopped because the page was hidden. Record again when you are ready.');
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage5.getState().recording === 'recording');
    check('recording works again afterwards', (await st(page)).micActive);
    await context.close();
  }
  {
    const { context, page } = await open(browser, { query: '' });
    await page.click('[data-act="start"]');
    await view(page, 'INTRO');
    await page.click('[data-act="continue"]');
    await until(page, () => window.stage5.getState().playing === 'line:delivery_open');
    await heard(page, 0);
    await hide(page, true);
    await page.waitForTimeout(600);
    check('hidden while a line plays: the sound stops and the chat waits', (await st(page)).playing === null && (await st(page)).view === 'OPENING');
    await page.waitForTimeout(3200);
    check('…for as long as the page is hidden', (await st(page)).view === 'OPENING');
    await hide(page, false);
    await view(page, 'CHOICE', 12000);
    check('back again: the line is played again and the replies appear (no stall, no skip)', (await started(page)).filter((x) => x === 'delivery_open.mp3').length === 2);
    await context.close();
  }

  // ---------------------------------------------------------------- sound missing or blocked
  console.log('\nSound missing or blocked');
  {
    const { context, page, log } = await open(browser, { query: 'silent=1&speed=8' });
    check('no sound files: Listen says so; Start still works', (await page.isDisabled('[data-act="narrate"]')) && (await text(page, '[data-act="narrate"]')).trim() === 'No sound');
    await page.click('[data-act="start"]');
    await view(page, 'INTRO');
    await page.click('[data-act="continue"]');
    await view(page, 'CHOICE', 8000);
    check('no sound files: the line is shown as text and the chat carries on', (await thread(page)).join() === `npc:${PARTS[0].open}` && (await page.locator('.s5-again:visible').count()) === 0);
    await pick(page, 'c');
    await view(page, 'RESULT', 8000);
    check('no sound files: answer and feedback are shown', (await thread(page))[2] === `npc:${PARTS[0].choices.c[1]}` && (await text(page, '.s5-fb')) === PARTS[0].choices.c[3] && log.errors.length === 0);
    await context.close();
  }
  {
    const { context, page, log } = await open(browser, { query: 'speed=8', init: () => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('blocked', 'NotAllowedError')); } });
    await page.click('[data-act="narrate"]');
    await page.click('[data-act="start"]');
    await winPart(page);
    await view(page, 'INTRO');
    check('playback refused by the browser: the conversation still runs to the end of a part', (await st(page)).completedParts.join() === 'A' && log.errors.length === 0, log.errors.join(' | '));
    await context.close();
  }

  // ---------------------------------------------------------------- leaving cleanly
  console.log('\nLeaving cleanly');
  {
    const { context, page, log } = await open(browser, { query: 'silent=1&speed=8' });
    await toInput(page);
    await page.click('[data-act="rec-start"]');
    await until(page, () => window.stage5.getState().recording === 'recording');
    await page.evaluate(() => window.stage5.unmount());
    await page.waitForTimeout(500);
    const s = await st(page);
    check('unmount releases the microphone, the recording, the sound and the clock', !s.micActive && s.clips === 0 && s.playing === null && s.remainingMs === null && log.errors.length === 0);
    check('the stage’s styles are all under .s5', await page.evaluate(async () => { const css = await (await fetch('./styles.css')).text(); const body = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@import[^;]+;/, '').replace(/@font-face\s*{[^}]*}/g, '').replace(/@keyframes\s+[\w-]+\s*{(?:[^{}]*{[^}]*})*\s*}/g, ''); const sels = [...body.matchAll(/(^|})\s*([^@{}][^{}]*){/g)].map((m) => m[2].trim()); const bad = sels.flatMap((x) => x.split(',')).map((x) => x.trim()).filter((x) => x && !x.startsWith('@') && !/^\.s5\b|^\.s5-/.test(x) && !/^(from|to|\d+%)$/.test(x)); return bad.length === 0 ? true : bad.join(' ; '); }) === true);
    await context.close();
  }

  // ---------------------------------------------------------------- layout
  console.log('\nLayout');
  for (const [name, viewport] of [['1280x720', { width: 1280, height: 720 }], ['1920x1080', { width: 1920, height: 1080 }], ['tablet-1024x768', { width: 1024, height: 768 }], ['phone-landscape-844x390', { width: 844, height: 390 }], ['phone-portrait-390x844', { width: 390, height: 844 }]]) {
    const { context, page } = await open(browser, { viewport });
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
    const small = () => page.evaluate(() => [...document.querySelectorAll('.s5-main button, .s5-main label.s5-row, .s5-seg__opt span, .sheet button')].filter((el) => el.offsetParent && !el.hidden && (el.offsetWidth < 43.5 || el.offsetHeight < 43.5)).map((el) => el.dataset.act || el.className));
    const clipped = () => page.evaluate(() => [...document.querySelectorAll('.s5-reply, .s5-bubble, .s5-fb span, .s5-sit__text, .s5-list__text, .s5-model__text')].filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 1).length);
    for (const [id, sels] of [
      ['teach', ['.card', '[data-act="start"]']],
      ['A:intro', ['.s5-sit', '[data-act="continue"]']],
      ['A:choose', ['.s5-portrait', '.s5-reply >> nth=0', '.s5-reply >> nth=1', '.s5-reply >> nth=2']],
      ['B:b', ['.s5-msg >> nth=1', '.s5-fb', '[data-act="next"]']],
      ['C:speak', ['.s5-seg', '.s5-mic', '[data-act="submit"]', '[data-act="skip-response"]']],
      ['C:check', ['[data-tick="0"] + .s5-box', '[data-tick="4"] + .s5-box', '[data-act="show-model"]']],
      ['C:model', ['.s5-model', '[data-act="next"]']],
    ]) {
      await page.evaluate((x) => window.stage5.jump(x), id);
      await page.waitForTimeout(id.endsWith(':b') ? 900 : 500);
      const out = await reach(sels);
      const tiny = await small();
      const cut = await clipped();
      check(`${name}: ${id}: every control can be reached, nothing cut off, targets of 44px or more`, (await fits()) && !out && tiny.length === 0 && cut === 0, out || tiny.join() || `${cut} clipped`);
      if (id === 'A:choose') {
        const whole = await page.evaluate(() => { const b = document.querySelector('.s5-reply[data-value="b"]'); const r = b.getBoundingClientRect(); const f = document.querySelector('.frame').getBoundingClientRect(); return b.scrollHeight <= b.clientHeight + 1 && r.top >= f.top && r.bottom <= f.bottom + 1 && b.textContent.endsWith('Is that clear?'); });
        check(`${name}: the long reply b is fully readable`, whole);
      }
      await shot(page, `s5-layout-${name}-${id.replace(':', '-')}`);
    }
    await context.close();
  }

  // ---------------------------------------------------------------- keyboard, reduced motion
  console.log('\nKeyboard and reduced motion');
  {
    const { context, page } = await open(browser);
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
      await view(page, 'INTRO');
      ok = ok && (await focused()) === 'continue';
      await page.keyboard.press('Enter');
      await view(page, 'CHOICE');
      if (n === 0) {
        check('the first reply has focus when the replies appear, with a visible focus ring', (await focused()) === 'selecta' && (await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== 'none')));
        await page.keyboard.press('Space'); // reply a
        await view(page, 'RESULT');
        check('reduced motion: the reply is in the chat without travelling', await page.evaluate(() => document.querySelector('.s5-msg--me .s5-bubble').getAnimations().length === 0));
        ok = ok && (await focused()) === 'retry';
        await page.keyboard.press('Enter');
        await view(page, 'CHOICE');
      }
      ok = ok && (await tabTo('selectb'));
      await page.keyboard.press('Enter');
      await view(page, 'RESULT');
      await until(page, () => document.activeElement?.dataset.act === 'next');
      await page.keyboard.press('Enter');
    }
    await view(page, 'INTRO');
    await page.keyboard.press('Enter');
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
    ok = ok && (await focused()) === 'next';
    await page.keyboard.press('Enter');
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

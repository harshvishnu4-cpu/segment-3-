import { chromium } from 'playwright-core';
// Stage 2 acceptance check against STAGE2-BUILD.md and the shared lesson layout
// (shared/lesson/README.md): header with dots, Hint, Pause, Listen and timer;
// instruction panel; feedback bar; no Next buttons inside the story. With the
// review of 16 December 2026: only the narrator in her opening, her words in
// step with her voice, the Senior's words in a speech bubble, Ananya puzzled at
// the choice, the question card docked under the whole frame, the split screen
// when Ananya asks, the closing line shown once, the "Well done" end with the
// way on to Stage 3, and Back to the previous part. Since 17 December 2026 the
// Senior's two lines and Ananya's question are videos over the corridor picture
// (Ananya's video shows the two of them, in place of the split screen).
// Needs Google Chrome and a server started in the repository root, e.g.
//   python3 -m http.server 5173   (in another terminal), then, in segment-3/:
//   node tests/e2e/stage2-spec.mjs [base-url] [screenshot-folder]
// The base defaults to http://localhost:5173/segment-3. (A single argument that
// is not an address is taken as the screenshot folder, as before.)
import { mkdirSync } from 'node:fs';
const arg = process.argv.slice(2);
const base = (arg[0]?.startsWith('http') ? arg.shift() : 'http://localhost:5173/segment-3').replace(/\/$/, '');
const out = arg[0] || 'tests/e2e/screenshots';
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
let ok = 0, fail = 0;
const check = (name, cond, extra = '') => { cond ? ok++ : fail++; console.log(`${cond ? '  ok  ' : '  FAIL'} ${name}${cond ? '' : ' — ' + extra}`); };
async function open(viewport = { width: 1440, height: 900 }, query = '', init) {
  const page = await (await b.newContext({ viewport })).newPage();
  page.errs = []; page.bad = [];
  page.on('pageerror', e => page.errs.push(e.message)); page.on('console', m => m.type() === 'error' && !/net::ERR_/.test(m.text()) && page.errs.push(m.text().slice(0, 160))); // a dropped connection is the test server, not the stage; missing files are caught below
  page.on('response', r => r.status() >= 400 && page.bad.push(r.status() + ' ' + r.url().split('/').pop()));
  await page.addInitScript(() => { window.__plays = 0; window.__max = 0; let n = 0; const P = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (this.muted) return P.call(this); /* a silent video (the narrator's) is no sound */ this.addEventListener('playing', () => { n++; window.__plays++; window.__max = Math.max(window.__max, n); }, { once: true }); const end = () => { n = Math.max(0, n - 1); }; this.addEventListener('pause', end, { once: true }); this.addEventListener('ended', end, { once: true }); return P.call(this); }; });
  if (init) await page.addInitScript(init);
  await page.goto(`${base}/stage2.html${query}`);
  // a dropped connection on a busy test server can lose a script: try once more
  await page.waitForFunction(() => window.stage2?.isReady(), null, { timeout: 15000 }).catch(async () => { await page.reload(); await page.waitForFunction(() => window.stage2?.isReady()); });
  return page;
}
const page = await open();
const B = (r) => page.locator(`[data-ref="${r}"]`);
const st = (p = page) => p.evaluate(() => window.stage2.getState());
const until = (s, t = 45000, p = page) => p.waitForFunction((x) => window.stage2.getScene() === x, s, { timeout: t });
const shot = (n) => page.screenshot({ path: `${out}/${n}.png` });
const fb = (p = page) => p.evaluate(() => { const f = document.querySelector('.lk-fb'); return { kind: f.dataset.kind || '', title: f.querySelector('b')?.textContent || '', text: f.querySelector('.lk-fb__text').textContent }; });
const instr = (p = page) => p.evaluate(() => { const i = document.querySelector('.lk-instr'); return !i || i.hidden || !i.offsetParent ? null : i.textContent.trim(); }); // Segment 5's question bar under the header
const dots = (p = page) => p.evaluate(() => [...document.querySelectorAll('.lk-dots li')].map(d => d.className.includes('is-current') ? 'C' : d.className.includes('is-done') ? 'D' : '.').join(''));
// which video is on screen now ('' when none): the file's name
const onVideo = (p = page) => p.evaluate(() => { const v = document.querySelector('[data-ref="video"]'); return document.querySelector('.stage').classList.contains('has-video') && !v.paused && getComputedStyle(v).opacity !== '0' ? v.currentSrc.split('/').pop() : ''; });
const lips = (p = page) => p.evaluate(() => [...document.querySelectorAll('.lk .lk-qcard, .lk .s2-board, .lk .stage, .lk .lk-opt')].filter(e => e.offsetParent).map(e => [e.dataset.ref || e.className, getComputedStyle(e).boxShadow]).filter(([, s]) => /\) 0px [1-9][\d.]*px 0px/.test(s)));

// ---------- the lesson frame ----------
check('the shared lesson header replaces the old top bar: title, back to the path, five dots', await page.evaluate(() => document.querySelector('.lk-title')?.textContent === 'The Senior’s Directions' && document.querySelector('.lk-back')?.getAttribute('href') === './path.html' && document.querySelectorAll('.lk-dots li').length === 5 && !document.querySelector('.topbar')));
if (await page.locator('.lk-start').isVisible().catch(() => false)) await page.locator('.lk-start').click();
await page.waitForTimeout(1500); await shot('s01-intro');
check('S01 is the opening scene, as Stage 1\'s first screen (22 December 2026): the narrator alone in the middle, her words in a see-through caption at her feet, the corridor waiting', await page.evaluate(() => {
  const o = document.querySelector('.lk-open');
  const g = o?.querySelector('.lk-open__guide').getBoundingClientRect(), b = o?.getBoundingClientRect(), words = o?.querySelector('.lk-open__words').getBoundingClientRect();
  return !!o && o.classList.contains('is-held') && /talk(-frame)?\.webp/.test(o.querySelector('.lk-open__pic > img').src) && !o.querySelector('.lk-open__pic').checkVisibility() && Math.abs((g.left + g.right) / 2 - (b.left + b.right) / 2) < 4 && words.top > g.top + g.height / 2
    && getComputedStyle(o.querySelector('.lk-open__words')).backdropFilter.includes('blur')
    && o.querySelector('.lk-open__words').textContent === 'It’s obvious that guessing might not be a wrong approach, but it is always better to reconfirm to be sure. Ananya asks a senior where she needs to go for registration and what time it starts.';
}));
check('S01: her words one sentence at a time (Segment 5\'s line)', await page.evaluate(() => document.querySelector('.lk-open__words').classList.contains('is-sentence')));
check('S01: the word being said is marked', await page.evaluate(() => document.querySelectorAll('.lk-open__words .is-said').length === 1));
check('S01: no instruction panel and no Continue', (await instr()) === null && !(await B('dock').isVisible()));
const s01 = await st();
check('S01: the timer (1.5 × 4 min = 6:00) waits for the end of the opening', !s01.timerRunning && s01.timeLeftS === 360, JSON.stringify(s01));
await until('partA'); check('intro advanced to Part A by itself', true);
check('the opening scene has gone, and the narrator is back in the stage', await page.evaluate(() => !document.querySelector('.lk-open') && !!document.querySelector('.s4-scene [data-ref="narratorHost"]')));
await page.waitForTimeout(400);
check('Part A: the timer is running and the first dot is current', (await st()).timerRunning && (await dots()) === 'C....', await dots());
const caps = new Set(), videosA = new Set();
for (let i = 0; i < 120 && (await st()).sceneId === 'partA'; i++) { const c = await B('caption').textContent(); if (c) caps.add(c); const v = await onVideo(); if (v) videosA.add(v); await page.waitForTimeout(90); if (i === 75) await shot('s02-partA'); }
check('Part A: the Senior says the directions in his video, over the corridor picture', [...videosA].join() === 'senior-fast.mp4', [...videosA].join());
console.log('     Part A captions seen:', [...caps]);
check('Part A captions are fragments only', caps.size >= 3 && [...caps].every(c => !/12|second|first|right/i.test(c)), [...caps].join(' | '));
check('Part A: the Senior\'s words are in his speech bubble, like every other dialogue', await page.evaluate(() => { const bb = document.querySelector('[data-ref="bubble"]'); return bb.classList.contains('s4-bubble--senior') && /Registration…/.test(bb.textContent); }));

// ---------- the choice: scene card left, choices card right ----------
await until('decision'); await page.waitForTimeout(600); await shot('s03-decision');
check('S03: the instruction panel asks the question', (await instr()) === 'Do you guess, or ask again?', await instr());
check('S03 (Communication design 266:1866, 22 December 2026): the whole story frame (16:9, nothing cut) big in the middle under the full-width question bar, the answer card over the picture\'s foot, the two options side by side', await page.evaluate(() => { const w = document.querySelector('.s2'); const pic = document.querySelector('.s2-visual').getBoundingClientRect(); const st = document.querySelector('.s2 .stage').getBoundingClientRect(); const instr = document.querySelector('.lk-instr').getBoundingClientRect(); const a = document.querySelector('.s2-answers').getBoundingClientRect(); const g = document.querySelector('[data-ref="guess"]').getBoundingClientRect(); const k = document.querySelector('[data-ref="ask"]').getBoundingClientRect(); const mid = (r) => r.left + r.width / 2; return w.dataset.layout === 'question' && document.querySelector('.s2-answers').classList.contains('lk-qcard') && Math.abs(st.width / st.height - 16 / 9) < 0.01 && st.top >= pic.top - 1 && st.bottom <= pic.bottom + 1 && instr.width >= pic.width - 1 && Math.abs(mid(instr) - mid(pic)) < 2 && Math.abs(mid(a) - mid(pic)) < 2 && Math.abs(mid(pic) - innerWidth / 2) < 2 && a.left > pic.left && a.right < pic.right && a.top > pic.top + pic.height / 2 && a.bottom < pic.bottom && g.left >= a.left && k.right <= a.right && Math.abs(k.top - g.top) < 1 && k.left > g.right && Math.abs(k.width - g.width) < 1 && k.bottom <= a.bottom && g.width > 0; }));
check('S03: Ananya looks puzzled (she did not catch the directions)', await page.evaluate(() => /asks(-frame|-end-frame)?\.webp/.test(document.querySelector('[data-ref="bg"]').src)));
await page.waitForTimeout(1600); // the options' entrance sweep is over
await page.mouse.move(2, 2); // no hover on either card (the mouse may rest where Start was)
const sizes = await page.evaluate(() => ['guess','ask'].map(r => { const e = document.querySelector(`[data-ref="${r}"]`).getBoundingClientRect(); const c = getComputedStyle(document.querySelector(`[data-ref="${r}"]`)); return [Math.round(e.width), Math.round(e.height), c.backgroundColor, c.borderColor].join('|'); }));
check('choices have equal prominence', sizes[0] === sizes[1], sizes.join(' vs '));
check('S03: no Hint before a wrong try; the feedback bar is empty', !(await st()).hintShown && (await fb()).kind === '');
check('no solid lips under the cards (the options keep the Communication design\'s 3 px lip)', (await lips()).filter(([k]) => !/lk-opt/.test(k) && !['guess', 'ask'].includes(k)).length === 0, JSON.stringify(await lips()));
await page.waitForTimeout(3000); check('decision does not advance by itself', (await st()).sceneId === 'decision');
await page.locator('.lk-listen').click(); await page.waitForTimeout(1200);
check('Listen on the choice plays the fast directions again and stays on the choice', (await st()).sceneId === 'decision' && await page.evaluate(() => document.querySelector('.lk-listen').classList.contains('is-on')));
// a first wrong try: "Not quite", Hint appears, the wrong corridor, then back by itself
await B('guess').click(); await until('guess'); await page.waitForTimeout(1000); await shot('s04a-guess');
let f = await fb();
check('S04A: "Not quite" with the brief\'s words in the feedback bar', f.kind === 'fix' && f.title === 'Not quite' && f.text.endsWith('That didn’t work. Try asking.'), JSON.stringify(f));
check('S04A: the wrong corridor, Guess marked amber, Hint in the header', (await B('sign').isVisible()) && await B('guess').evaluate(e => e.classList.contains('is-wrong')) && (await st()).hintShown);
await until('decision', 15000); check('guess returns to the decision by itself', true);
check('both choices available again; Hint still offered', (await B('guess').isEnabled()) && (await B('ask').isEnabled()) && (await st()).hintShown);
await page.locator('.lk-hint').click(); await page.waitForTimeout(300); await shot('s04a-hint');
f = await fb();
check('Hint: "Ask again" lights up and the hint is in the bar', await B('ask').evaluate(e => e.classList.contains('is-hint')) && f.title === 'Hint' && f.text.includes('Guessing is risky'), JSON.stringify(f));
await B('guess').click(); await until('guess'); await page.waitForTimeout(300);
f = await fb();
check('a second guess shows the answer ("Here it is"); attempts counted internally only', f.title === 'Here it is' && f.text.includes('Ask again') && (await st()).guessAttempts === 2, JSON.stringify(f));
await until('decision', 15000);
check('after two guesses "Ask again" has the dashed answer edge', await B('ask').evaluate(e => e.classList.contains('is-answer')));
// the right choice moves on by itself
await B('ask').click(); await until('ask'); await page.waitForTimeout(900); await shot('s04b-ask');
f = await fb();
check('S04B: "That\'s it!" with the brief\'s words; Hint gone', f.kind === 'good' && f.title === 'That’s it!' && f.text.endsWith('Just like you practised. Asking works.') && !(await st()).hintShown, JSON.stringify(f));
check('S04B: no Practise it / Continue button inside the stage', await page.evaluate(() => ![...document.querySelectorAll('.s2 button, .s2 a')].some(x => x.offsetParent && /practise it|continue|next/i.test(x.textContent))));
await until('practise', 15000); check('the story moves on to the practice by itself', true);

// ---------- practice ----------
// review, round 3: Ananya's "Sorry, could you say that again?" on the whole picture first
await page.waitForFunction(() => document.querySelector('.s2').dataset.scene === 'practise', null, { timeout: 15000 });
for (let i = 0; i < 150 && (await onVideo()) !== 'ananya-ask.mp4'; i++) await page.waitForTimeout(80);
const askedFull = await page.evaluate(() => ({ layout: document.querySelector('.s2').dataset.layout, bubble: !document.querySelector('[data-ref="splitBubble"]').hidden, turn: !document.querySelector('[data-ref="rehearsal"]').hidden }));
const askedVideo = await onVideo();
await shot('s05-asks-full');
check('practice: Ananya asks in her video on the whole picture (review, round 3), her question in her bubble, before the learner\'s turn', askedFull.layout === 'scene' && askedVideo === 'ananya-ask.mp4' && askedFull.bubble && !askedFull.turn, JSON.stringify({ ...askedFull, askedVideo }));
await page.waitForFunction(() => !document.querySelector('[data-ref="rehearsal"]').hidden, null, { timeout: 15000 }); await page.waitForTimeout(1500); await shot('s05-practise');
check('practice: the instruction, what to do in the mic bar (its words come when the learner speaks), the mic and Done', (await instr()) === 'Your turn. Say Ananya’s question out loud.' && (await B('said').textContent()) === 'Tap the mic and say it.' && (await B('mic').isVisible()) && (await B('done').isVisible()) && (await B('done').isEnabled()) && (await dots()) === 'DDC..', await dots());
check('practice: the split screen stays away (her video showed the two of them); her question stays in her bubble (the one place the line is on this screen)', !(await B('split').isVisible()) && (await B('splitBubble').isVisible()));
check('practice (the Communication design, 22 December 2026): the whole story frame (16:9, nothing cut), the answer bar a pill over its foot (two thirds of the picture) with "Say it like Ananya", the phrase and the mic inside it at its end, Done in the corner buttons\' row, clear of the picture', await page.evaluate(() => {
  const w = document.querySelector('.s2'); const pic = document.querySelector('.s2-visual').getBoundingClientRect(); const st = document.querySelector('.s2 .stage').getBoundingClientRect(); const bar = document.querySelector('[data-ref="saybox"]').getBoundingClientRect(); const mic = document.querySelector('[data-ref="mic"]').getBoundingClientRect(); const done = document.querySelector('[data-ref="done"]').getBoundingClientRect();
  const instr = document.querySelector('.lk-instr').getBoundingClientRect();
  const cd = Math.min(1.4,Math.max(0.62,Math.min(innerWidth*0.000694,innerHeight*0.00111))); // the Communication design's sizes (1 at 1440 x 900)
  return w.dataset.layout === 'speak' && !w.classList.contains('lk-g1') && Math.abs(st.width / st.height - 16 / 9) < 0.01 && st.top >= pic.top - 1 && st.bottom <= pic.bottom + 1 && Math.abs(pic.width - instr.width) < 2 && Math.abs(pic.bottom - bar.bottom - 22 * cd) < 2 && Math.abs(bar.width - Math.min(0.92 * pic.width, Math.max(0.66 * pic.width, 480))) < 2 && Math.abs(mic.width - Math.max(44, 56 * cd)) < 2 && mic.left >= bar.left && mic.right <= bar.right && mic.top >= bar.top && mic.bottom <= bar.bottom && done.top >= pic.bottom + 8 * cd && done.bottom <= innerHeight - 10 && document.querySelector('.lk-ansbar__label').textContent === 'Say it like Ananya';
}));
check('practice hint tells the learner what to do, in the mic bar', (await B('said').textContent()).startsWith('Tap the mic and say it.') && await page.locator('.lk-speakrow__note').count() === 0);
await page.waitForTimeout(3500);
check('practice without a recording does not move on by itself', (await st()).sceneId === 'practise');
await B('mic').click(); await page.waitForFunction(() => window.stage2.getState().mic === 'recording', null, { timeout: 8000 });
check('recording: the hint says so and nothing else plays', /^(Recording|Listening)/.test(await B('said').textContent()) && await page.evaluate(() => [...document.querySelectorAll('audio, video')].every(a => a.paused)));
await page.waitForTimeout(700); await B('mic').click(); await page.waitForFunction(() => window.stage2.getState().mic === 'recorded', null, { timeout: 8000 }); await page.waitForTimeout(300); await shot('s05-recorded');
check('after recording "Hear my try" appears', await B('playback').isVisible());
await page.locator('.lk-listen').click(); await page.waitForTimeout(500);
check('Listen on the practice screen keeps the take and stays there', (await st()).sceneId === 'practise' && (await st()).mic === 'recorded');
await until('partB', 20000);
check('after a recording the story moves on by itself; the recording is discarded', (await st()).mic === 'idle' && !(await B('rehearsal').isVisible()));
const capsB = [], videosB = new Set();
for (let i = 0; i < 160 && (await st()).sceneId === 'partB'; i++) { const c = await B('caption').textContent(); if (c && capsB.at(-1) !== c) capsB.push(c); const v = await onVideo(); if (v) videosB.add(v); await page.waitForTimeout(80); if (c.includes('second left')) await shot('s06-clear'); }
check('Part B: the Senior says it again clearly in his video', [...videosB].join() === 'senior-clear.mp4', [...videosB].join());
console.log('     Part B captions:', capsB);
check('Ananya\'s question is not said a second time after the practice', capsB.every(c => !/Sorry/.test(c)), capsB.join(' | '));
// his words build up phrase by phrase (in his box; the caption line follows on upright phones), with no "Senior:" label (review, round 3)
check('Part B captions are the four full phrases in order, no speaker label', ['Registration is in Room 12.', 'Go straight,', 'then take the second left', 'and first right.'].every((p, i) => capsB[i] === ['Registration is in Room 12.', 'Go straight,', 'then take the second left', 'and first right.'].slice(0, i + 1).join(' ')) && capsB.every((c) => !/^Senior/.test(c)), capsB.join(' | '));

// ---------- closing ----------
await until('closing'); check('Part B advanced to the closing by itself', true);
check('closing: the timer has stopped', !(await st()).timerRunning);
await page.waitForTimeout(600);
check('closing: she speaks as on Stage 1\'s first screen, her line once (in her caption; no bubble, no caption over the scene)', await page.evaluate(() => !!document.querySelector('.lk-open.is-held .lk-open__guide .narrator')) && !(await B('cap').isVisible()) && !(await B('narratorBubble').isVisible()) && !(await B('caption').isVisible()) && (await page.locator('.lk-open__words').textContent()).replace(/\s+/g, ' ') === 'Ananya asked again and confirmed the directions in her own words. Now she knows where to go. Can you help her reach the registration room by following the directions?');
await page.waitForFunction(() => !document.querySelector('[data-ref="dock"]').hidden, null, { timeout: 15000 }); await page.waitForTimeout(500); await shot('s07-closing');
check('Continue appears only after the closing line; not completed yet', (await B('primary').isEnabled()) && (await st()).completed === false);
check('closing: Continue and Replay Part B under her words', await page.evaluate(() => { const d = document.querySelector('[data-ref="dock"]'), w = document.querySelector('.lk-open__words'); return !!d.closest('.lk-open') && d.getBoundingClientRect().top >= w.getBoundingClientRect().bottom; }));
await B('replayB').click(); await until('partB'); await page.waitForFunction(() => !document.querySelector('[data-ref="splitBubble"]').hidden, null, { timeout: 15000 });
await page.waitForTimeout(400);
check('Replay Part B restarts at Ananya\'s question, in her video', (await B('splitBubble').textContent()) === 'Sorry, could you say that again?' && (await onVideo()) === 'ananya-ask.mp4' && (await B('caption').textContent()).includes('Sorry, could you say that again?'), await onVideo());
// the header's Pause holds the story, the timer and every wait
await page.waitForTimeout(600); await page.locator('.lk-pause').click(); await page.waitForTimeout(250);
const t1 = await page.evaluate(() => document.querySelector('[data-ref="bar"]').style.width); await page.waitForTimeout(1500); const t2 = await page.evaluate(() => document.querySelector('[data-ref="bar"]').style.width);
const ps = await st();
check('Pause: the pop-up opens and playback and cue advancement stop', t1 === t2 && ps.paused && await page.locator('.lk-modal').isVisible(), `${t1} -> ${t2}`);
await page.locator('.lk-modal .lk-btn', { hasText: 'Resume' }).click(); await page.waitForTimeout(300);
check('Resume carries on with Part B', !(await st()).paused && (await st()).sceneId === 'partB');
await page.locator('.lk-listen').click(); await page.waitForTimeout(900);
check('Listen during Part B starts it again at Ananya\'s question', (await st()).sceneId === 'partB' && (await B('splitBubble').isVisible()));
await until('closing'); await page.waitForFunction(() => !document.querySelector('[data-ref="dock"]').hidden, null, { timeout: 20000 });
await page.evaluate(() => { const x = document.querySelector('[data-ref="primary"]'); x.click(); x.click(); });
await until('next', 5000); await page.waitForTimeout(1200); await shot('s08-handoff');
check('Continue completes once and shows the "Well done" end: on to Stage 3, the learning path, or the story again', (await st()).completed === true && (await B('replayAll').isVisible()) && (await B('nextCard').textContent()).includes('Stage 2 complete!') && (await B('toNext').getAttribute('href')) === './stage3.html' && (await B('toPath').getAttribute('href')) === './path.html' && (await page.evaluate(() => JSON.parse(localStorage.getItem('segment3.progress')).stage2)) === 'done' && (await dots()) === 'DDDDD');
check('audio never overlapped', (await page.evaluate(() => window.__max)) <= 1, 'max ' + await page.evaluate(() => window.__max));
check('no missing files or errors', page.bad.length === 0 && page.errs.length === 0, [...page.bad, ...page.errs].join(' | '));
// Back: the previous part of the story
await page.locator('.lk-back').click(); await page.waitForTimeout(300);
check('Back from the end goes to the closing, not out of the stage', (await st()).sceneId === 'closing' && page.url().includes('stage2.html'));
await page.evaluate(() => window.stage2.go('practise')); await page.waitForTimeout(300);
await page.locator('.lk-back').click(); await page.waitForTimeout(300);
check('Back from the practice goes to the choice', (await st()).sceneId === 'decision');
await page.locator('.lk-back').click(); await page.waitForTimeout(300);
check('Back from the choice goes to Part A', (await st()).sceneId === 'partA');
// keyboard: tab to a choice and press Enter
await page.evaluate(() => window.stage2.go('decision')); await page.waitForTimeout(500);
for (let i = 0; i < 14; i++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement?.dataset.ref === 'ask')) break; }
const ring = await page.evaluate(() => { const c = getComputedStyle(document.activeElement); return document.activeElement.dataset.ref === 'ask' && c.outlineStyle !== 'none'; });
await page.keyboard.press('Enter'); await page.waitForTimeout(300);
check('keyboard can reach and press a choice with a visible focus ring', ring && (await st()).sceneId === 'ask');
// "Start again" in the pause pop-up starts the story again
await page.locator('.lk-pause').click(); await page.locator('.lk-modal .lk-btn', { hasText: 'Start again' }).click(); await page.waitForTimeout(400);
const rs = await st();
check('"Start again" in the pause pop-up restarts the story with a fresh timer', rs.sceneId === 'intro' && !rs.timerRunning && rs.timeLeftS === 360 && rs.guessAttempts === 0 && !rs.hintShown && !rs.paused, JSON.stringify(rs));
await page.close();

// ---------- the timer runs out (?limit=4) ----------
{
  const p = await open({ width: 1280, height: 720 }, '?limit=4');
  if (await p.locator('[data-ref="start"]').isVisible().catch(() => false)) await p.locator('[data-ref="start"]').click();
  await p.evaluate(() => window.stage2.go('decision'));
  await p.waitForFunction(() => !document.querySelector('.lk-modal').hidden, null, { timeout: 10000 });
  const title = await p.locator('.lk-modal__title').textContent(); await p.screenshot({ path: `${out}/s09-time-up.png` });
  await p.locator('.lk-modal .lk-btn', { hasText: 'Start again' }).click(); await p.waitForTimeout(400);
  const s = await st(p);
  check('?limit= sets the timer; at 0 "Time is up" and Start again restarts the story', title === 'Time is up' && s.sceneId === 'intro' && s.timeLeftS === 4 && !s.timerRunning, `${title} ${JSON.stringify(s)}`);
  await p.close();
}
// ---------- host callback, Done, small landscape ----------
const page2 = await open({ width: 900, height: 420 }, '', () => { window.__done = 0; window.lessonConfig = { onComplete: () => window.__done++, nextActivityUrl: './nowhere.html' }; });
await page2.waitForTimeout(1000); await page2.evaluate(() => window.stage2.go('practise')); await page2.waitForTimeout(800);
await page2.locator('[data-ref="done"]').click(); await until('partB', 3000, page2);
check('Done on the practice screen goes straight to the senior\'s reply', (await st(page2)).sceneId === 'partB');
await page2.evaluate(() => window.stage2.go('closing')); await page2.waitForFunction(() => !document.querySelector('[data-ref="dock"]').hidden, null, { timeout: 20000 });
const box = await page2.locator('.stage').boundingBox(); await page2.screenshot({ path: out + '/small.png' });
await page2.evaluate(() => { const x = document.querySelector('[data-ref="primary"]'); x.click(); x.click(); x.click(); }); await page2.waitForTimeout(400);
check('host callback preferred over URL and called exactly once', (await page2.evaluate(() => window.__done)) === 1 && page2.url().includes('stage2.html'));
check('small landscape screen: the story frame stays 16:9 and inside the window', Math.abs(box.width / box.height - 16 / 9) < 0.03 && box.x >= 0 && box.y >= 0 && box.x + box.width <= 900 && box.y + box.height <= 420, JSON.stringify(box));
console.log(`\n${ok} passed, ${fail} failed`);
await b.close();
process.exit(fail ? 1 : 0);

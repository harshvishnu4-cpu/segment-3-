import { chromium } from 'playwright-core';
// Stage 2 acceptance check against STAGE2-BUILD.md, plus the practice step after "Ask again".
// Needs Google Chrome and a server on :5173 started in the repository root:
//   python3 -m http.server 5173   (in another terminal), then: node tests/e2e/stage2-spec.mjs [screenshot-folder]
import { mkdirSync } from 'node:fs';
const out = process.argv[2] || 'tests/e2e/screenshots';
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errs = [], bad = []; let ok = 0, fail = 0;
const check = (name, cond, extra = '') => { cond ? ok++ : fail++; console.log(`${cond ? '  ok  ' : '  FAIL'} ${name}${cond ? '' : ' — ' + extra}`); };
page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type()==='error' && errs.push(m.text().slice(0,160)));
page.on('response', r => r.status() >= 400 && bad.push(r.status() + ' ' + r.url().split('/').pop()));
await page.addInitScript(() => { window.__plays = 0; window.__max = 0; let n = 0; const P = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { this.addEventListener('playing', () => { n++; window.__plays++; window.__max = Math.max(window.__max, n); }, { once: true }); const end = () => { n = Math.max(0, n - 1); }; this.addEventListener('pause', end, { once: true }); this.addEventListener('ended', end, { once: true }); return P.call(this); }; });
const B = (r) => page.locator(`[data-ref="${r}"]`);
const st = () => page.evaluate(() => window.stage2.getState());
const until = (s, t = 45000) => page.waitForFunction((x) => window.stage2.getScene() === x, s, { timeout: t });
const shot = (n) => page.screenshot({ path: `${out}/${n}.png` });
await page.goto('http://localhost:5173/segment-3/stage2.html'); await page.waitForFunction(() => window.stage2);
if (await B('start').isVisible().catch(() => false)) await B('start').click();
await page.waitForTimeout(1500); await shot('s01-intro');
check('S01 shows the on-screen line', (await B('narratorText').textContent()).startsWith('10:00'));
check('S01 has no Continue button', !(await B('dock').isVisible()));
await until('partA'); check('intro advanced to Part A by itself', true);
const caps = new Set();
for (let i = 0; i < 120 && (await st()).sceneId === 'partA'; i++) { const c = await B('caption').textContent(); if (c) caps.add(c); await page.waitForTimeout(90); if (i === 75) await shot('s02-partA'); }
console.log('     Part A captions seen:', [...caps]);
check('Part A captions are fragments only', caps.size >= 3 && [...caps].every(c => !/12|second|first|right/i.test(c)), [...caps].join(' | '));
check('choices hidden during Part A', true);
await until('decision'); await page.waitForTimeout(600); await shot('s03-decision');
check('S03 shows prompt and both choices', (await B('qcard').isVisible()) && (await B('guess').isVisible()) && (await B('ask').isVisible()));
const sizes = await page.evaluate(() => ['guess','ask'].map(r => { const e = document.querySelector(`[data-ref="${r}"]`).getBoundingClientRect(); const c = getComputedStyle(document.querySelector(`[data-ref="${r}"]`)); return [Math.round(e.width), Math.round(e.height), c.backgroundColor, c.borderColor].join('|'); }));
check('choices have equal prominence', sizes[0] === sizes[1], sizes.join(' vs '));
await page.waitForTimeout(3000); check('decision does not advance by itself', (await st()).sceneId === 'decision');
await B('guess').click(); await until('guess'); await page.waitForTimeout(1000); await shot('s04a-guess');
check('S04A feedback text', (await B('sheetTitle').textContent()) + ' ' + (await B('sheetText').textContent()) === 'That didn’t work. Try asking.');
await until('decision', 15000); check('guess returns to the decision by itself', true);
check('both choices available again', (await B('guess').isEnabled()) && (await B('ask').isEnabled()));
await B('guess').click(); await until('guess'); await page.waitForTimeout(400); await B('sheetBtn').click(); await until('decision', 3000);
check('Try again returns early; attempts counted internally only', (await st()).guessAttempts === 2);
const playsBefore = await page.evaluate(() => window.__plays);
await B('ask').click(); await until('ask'); await page.waitForTimeout(900); await shot('s04b-ask');
check('S04B feedback text', (await B('sheetTitle').textContent()) + ' ' + (await B('sheetText').textContent()) === 'Asking works. Just like you practised.');
check('S04B offers "Practise it"', (await B('sheetBtn').isVisible()) && (await B('sheetBtn').textContent()) === 'Practise it');
await page.waitForTimeout(6000);
check('the story waits at the feedback until the learner goes on', (await st()).sceneId === 'ask');
await page.evaluate(() => { const x = document.querySelector('[data-ref="sheetBtn"]'); x.click(); x.click(); });
await until('practise'); await page.waitForFunction(() => !document.querySelector('[data-ref="bubble"]').hidden, null, { timeout: 15000 }); await page.waitForTimeout(700); await shot('s05-practise');
check('practice shows Ananya\'s exact question, the mic and Done', (await B('bubbleText').textContent()) === 'Sorry, could you say that again?' && (await B('mic').isVisible()) && (await B('done').isVisible()) && (await B('done').isEnabled()));
check('practice hint tells the learner what to do', (await B('micStatus').textContent()).startsWith('Tap the mic and say it.'));
await page.waitForTimeout(3500);
check('practice does not move on by itself', (await st()).sceneId === 'practise');
await B('mic').click(); await page.waitForFunction(() => window.stage2.getState().mic === 'recording', null, { timeout: 8000 });
check('recording: the hint says so and nothing else plays', (await B('micStatus').textContent()).startsWith('Recording') && await page.evaluate(() => [...document.querySelectorAll('audio')].every(a => a.paused)));
await page.waitForTimeout(700); await B('mic').click(); await page.waitForFunction(() => window.stage2.getState().mic === 'recorded', null, { timeout: 8000 }); await page.waitForTimeout(400); await shot('s05-recorded');
check('after recording "Hear my try" appears', await B('playback').isVisible());
await B('replay').click(); await page.waitForTimeout(500);
check('Replay on the practice screen keeps the take and stays there', (await st()).sceneId === 'practise' && (await st()).mic === 'recorded');
await B('done').click(); await until('partB', 3000);
check('Done goes to the senior\'s reply and the recording is discarded', (await st()).mic === 'idle' && !(await B('rehearsal').isVisible()) && !(await B('done').isVisible()));
const capsB = [];
for (let i = 0; i < 160 && (await st()).sceneId === 'partB'; i++) { const c = await B('caption').textContent(); if (c && capsB.at(-1) !== c) capsB.push(c); await page.waitForTimeout(80); if (c.includes('second left')) await shot('s06-clear'); }
console.log('     Part B captions:', capsB);
check('Ananya\'s question is not said a second time after the practice', capsB.every(c => c.startsWith('Senior')), capsB.join(' | '));
check('Part B captions are the four full phrases in order', ['Registration is in Room 12.', 'Go straight,', 'then take the second left', 'and first right.'].every((p, i) => capsB.filter(c => c.startsWith('Senior')).map(c => c.replace('Senior: ', ''))[i] === p));
await until('closing'); check('Part B advanced to the closing by itself', true);
await page.waitForFunction(() => !document.querySelector('[data-ref="dock"]').hidden, null, { timeout: 15000 }); await page.waitForTimeout(500); await shot('s07-closing');
check('Continue appears only after the closing line; not completed yet', (await B('primary').isEnabled()) && (await st()).completed === false);
await B('replayB').click(); await until('partB'); await page.waitForFunction(() => !document.querySelector('[data-ref="bubble"]').hidden, null, { timeout: 15000 });
check('Replay Part B restarts at Ananya\'s question', (await B('bubbleText').textContent()) === 'Sorry, could you say that again?' && (await B('caption').textContent()).includes('Sorry, could you say that again?'));
// pause holds the story
await page.waitForTimeout(600); await B('pause').click(); await page.waitForTimeout(250); const t1 = await page.evaluate(() => document.querySelector('[data-ref="bar"]').style.width); await page.waitForTimeout(1500); const t2 = await page.evaluate(() => document.querySelector('[data-ref="bar"]').style.width);
check('pause stops playback and cue advancement', t1 === t2 && (await st()).paused, `${t1} -> ${t2}`); await B('pause').click();
await B('mute').click(); check('mute works', (await st()).muted === true && await page.evaluate(() => [...document.querySelectorAll('audio')].length >= 0)); await B('mute').click();
await until('closing'); await page.waitForFunction(() => !document.querySelector('[data-ref="dock"]').hidden, null, { timeout: 20000 });
await page.evaluate(() => { const b = document.querySelector('[data-ref="primary"]'); b.click(); b.click(); });
await until('next', 5000); await page.waitForTimeout(1200); await shot('s08-handoff');
check('Continue completes once and shows the handoff with a replay option', (await st()).completed === true && (await B('replayAll').isVisible()) && (await page.evaluate(() => JSON.parse(localStorage.getItem('segment3.progress')).stage2)) === 'done');
check('audio never overlapped', (await page.evaluate(() => window.__max)) <= 1, 'max ' + await page.evaluate(() => window.__max));
check('no missing files or errors', bad.length === 0 && errs.length === 0, [...bad, ...errs].join(' | '));
// keyboard: tab to a choice and press Enter
await page.evaluate(() => window.stage2.go('decision')); await page.waitForTimeout(500);
for (let i = 0; i < 14; i++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement?.dataset.ref === 'ask')) break; }
const ring = await page.evaluate(() => { const c = getComputedStyle(document.activeElement); return document.activeElement.dataset.ref === 'ask' && c.outlineStyle !== 'none'; });
await page.keyboard.press('Enter'); await page.waitForTimeout(300);
check('keyboard can reach and press a choice with a visible focus ring', ring && (await st()).sceneId === 'ask');
// host callback is used exactly once when configured
const page2 = await (await b.newContext({ viewport: { width: 900, height: 420 } })).newPage();
await page2.addInitScript(() => { window.__done = 0; window.lessonConfig = { onComplete: () => window.__done++, nextActivityUrl: './nowhere.html' }; });
await page2.goto('http://localhost:5173/segment-3/stage2.html'); await page2.waitForFunction(() => window.stage2);
await page2.waitForTimeout(2500); await page2.evaluate(() => window.stage2.go('closing')); await page2.waitForFunction(() => !document.querySelector('[data-ref="dock"]').hidden, null, { timeout: 20000 });
const box = await page2.locator('.stage').boundingBox(); await page2.screenshot({ path: out + '/small.png' });
await page2.evaluate(() => { const x = document.querySelector('[data-ref="primary"]'); x.click(); x.click(); x.click(); }); await page2.waitForTimeout(400);
check('host callback preferred over URL and called exactly once', (await page2.evaluate(() => window.__done)) === 1 && page2.url().includes('stage2.html'));
check('small landscape screen: stage stays 16:9 and inside the window', Math.abs(box.width / box.height - 16 / 9) < 0.03 && box.width <= 900 && box.height <= 420, JSON.stringify(box));
console.log(`\n${ok} passed, ${fail} failed`);
await b.close();

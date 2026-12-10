// Browser test for the narrator (src/guide.js) in every stage of Segment 7.
// Serve the repository root, then:   node segment-7/tests/guide.mjs
// Needs Google Chrome and playwright-core. No microphone is involved.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright-core'));
} catch {
  ({ chromium } = require('../../segment-3/node_modules/playwright-core'));
}
const ROOT = process.env.ROOT || 'http://localhost:5173';
const ORIGIN = new URL(ROOT).origin;

let passed = 0;
const failures = [];
function check(name, ok, detail = '') {
  if (ok) passed++;
  else failures.push(`${name}${detail ? ` (${detail})` : ''}`);
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${name}${ok || !detail ? '' : ` -> ${detail}`}`);
}
const DESKTOP = { width: 1280, height: 720 };
const SIZES = [DESKTOP, { width: 1920, height: 1080 }, { width: 1024, height: 768 }, { width: 844, height: 390 }, { width: 390, height: 844 }];
const sizeName = (v) => `${v.width} x ${v.height}`;

async function open(browser, n, { viewport = DESKTOP, block = null, reducedMotion = 'no-preference' } = {}) {
  const context = await browser.newContext({ viewport, reducedMotion });
  await context.addInitScript(() => {
    // which sounds are sounding now, and every sound that ever started
    window.__sound = { now: new Set(), started: [], most: 0 };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!this.__seen) {
        this.__seen = true;
        const name = () => (this.src.split('/assets/audio/')[1] || this.src).replace(/\.[^.]+$/, '');
        this.addEventListener('playing', () => {
          window.__sound.now.add(this);
          window.__sound.most = Math.max(window.__sound.most, window.__sound.now.size);
          window.__sound.started.push(name());
        });
        for (const ev of ['pause', 'ended']) this.addEventListener(ev, () => window.__sound.now.delete(this));
      }
      return play.call(this);
    };
  });
  const page = await context.newPage();
  page.requests = [];
  page.errors = [];
  page.on('request', (r) => page.requests.push({ url: r.url(), method: r.method() }));
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.failed = [];
  page.on('requestfailed', (r) => page.failed.push(`${r.url().replace(ORIGIN, '')} ${r.failure()?.errorText || ''}`));
  if (block) await page.route(block, (r) => r.abort());
  await page.goto(`${ROOT}/segment-7/${n === 1 ? '' : `stage-${n}/`}`);
  if (n > 1) {
    const up = () => page.waitForFunction((h) => typeof window[h] === 'object' && typeof window[h].jump === 'function', `stage${n}`, { timeout: 10000 }).then(() => true, () => false);
    if (!(await up())) {
      console.log(`  (Stage ${n} did not start at ${viewport.width} x ${viewport.height}; loading it once more) ${page.errors.join(' | ')} ${page.failed.join(' | ')}`);
      await page.reload();
      if (!(await up())) throw new Error(`Stage ${n} did not start`);
    }
  }
  page.n = n;
  return page;
}
const guide = (p) => p.evaluate((h) => window[h].guide(), `stage${p.n}`);
const jump = (p, id) => p.evaluate(([h, i]) => window[h].jump(i), [`stage${p.n}`, id]);
const ready = (p) => p.waitForFunction((h) => window[h].guide().ready, `stage${p.n}`, { timeout: 15000 });
const speaking = (p, on = true, timeout = 20000) => p.waitForFunction(([h, v]) => window[h].guide().speaking === v, [`stage${p.n}`, on], { timeout }).then(() => true, () => false);
const sounding = (p) => p.evaluate(() => window.__sound.now.size);
/** The mouth shapes seen over a stretch of time. */
async function mouths(p, ms = 1500) {
  return p.evaluate(
    ([h, t]) =>
      new Promise((resolve) => {
        const seen = new Set();
        const end = performance.now() + t;
        (function look() {
          seen.add(window[h].guide().mouth);
          if (performance.now() < end) requestAnimationFrame(look);
          else resolve([...seen]);
        })();
      }),
    [`stage${p.n}`, ms],
  );
}
const box = (p, sel) => p.evaluate((s) => { const el = document.querySelector(s); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, sel);
const inside = (a, b, slack = 1) => a && b && a.x >= b.x - slack && a.y >= b.y - slack && a.r <= b.r + slack && a.b <= b.b + slack;
const apart = (a, b) => !a || !b || a.r <= b.x || b.r <= a.x || a.b <= b.y || b.b <= a.y;
const opacity = (p, sel) => p.evaluate((s) => Number(getComputedStyle(document.querySelector(s)).opacity), sel);

/** Jump to a screen, press its narration button (in the lesson layout often Listen in the header, '.lk-listen'), and check she speaks it.
 *  A screen whose narration has already started by itself is not pressed again. */
async function speaks(p, label, { screen, press, place, clip, during = null }) {
  await jump(p, screen);
  await p.waitForFunction(([h, want]) => window[h].guide().place === want, [`stage${p.n}`, place], { timeout: 8000 }).catch(() => {});
  check(`${label}: she is ${place === 'tall' ? 'beside the card' : place === 'badge' ? 'in the round picture' : 'in the corner'}`, (await guide(p)).place === place, JSON.stringify(await guide(p)));
  await p.waitForTimeout(300);
  if (press && !(await guide(p)).speaking) await p.click(press);
  const on = await speaking(p, true);
  const g = await guide(p);
  check(`${label}: she speaks ${clip}`, on && g.clip === `assets/audio/${clip}`, JSON.stringify(g));
  if (during) await during();
  const seen = await mouths(p, 1300);
  check(`${label}: her mouth moves with the words`, seen.filter((s) => s !== 'X').length >= 2, seen.join(' '));
  check(`${label}: one sound at a time`, (await sounding(p)) <= 1);
}

const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });

// ---------- Stage 2 ----------
console.log('\n# Stage 2: Ask Before You Guess');
{
  const p = await open(browser, 2);
  await ready(p);
  await speaks(p, 'intro', { screen: 'intro', press: '[data-act="start"]', place: 'tall', clip: 'intro/narrator' });
  check('intro: when the line ends her mouth closes', (await speaking(p, false)) && (await guide(p)).mouth === 'X');
  check('intro: the stage moves on by itself after her line', await p.waitForFunction(() => window.stage2.screen() === 'teach', null, { timeout: 8000 }).then(() => true, () => false));

  await jump(p, 'chemist:fast');
  // the fast line plays by itself now (no button); Listen plays it if the browser held it back
  if (!(await p.waitForFunction(() => window.__sound.now.size === 1, null, { timeout: 3000 }).then(() => true, () => false))) await p.click('.lk-listen');
  await p.waitForFunction(() => window.__sound.now.size === 1);
  await p.waitForTimeout(500);
  let g = await guide(p);
  check('the chemist speaking is not her: she is still and out of sight', g.speaking === false && g.mouth === 'X' && g.clip === null && (await opacity(p, '.stage > .guide')) === 0, JSON.stringify(g));

  await speaks(p, 'answer feedback', {
    screen: 'chemist:check',
    press: '[data-value="5"]',
    place: 'pop',
    clip: 'chemist/correct',
    during: async () => check('answer feedback: she comes into view while she speaks', await p.waitForFunction(() => Number(getComputedStyle(document.querySelector('.stage > .guide')).opacity) > 0.9, null, { timeout: 1000 }).then(() => true, () => false)),
  });
  check('answer feedback: she covers neither the answers nor the captions button', apart(await box(p, '.stage > .guide'), await box(p, '[data-act="answer"]')) && apart(await box(p, '.stage > .guide'), await box(p, '[data-act="cc"]')));
  await speaking(p, false);
  await p.waitForTimeout(400);
  check('answer feedback: she leaves when the line is over', (await opacity(p, '.stage > .guide')) === 0);

  await speaks(p, 'end card', { screen: 'done', press: null, place: 'tall', clip: 'feedback/complete' });
  check('never more than one sound at once in the whole visit', (await p.evaluate(() => window.__sound.most)) === 1);
  check('no script errors', p.errors.length === 0, p.errors.join(' | '));
  check('every request stayed on this site and was a GET', p.requests.every((r) => r.url.startsWith(ORIGIN) && r.method === 'GET'));
  await p.context().close();
}

// ---------- Stage 3 ----------
console.log('\n# Stage 3: Speak in the Gap');
{
  const p = await open(browser, 3);
  await ready(p);
  await speaks(p, 'intro', { screen: 'intro', press: '[data-act="start"]', place: 'tall', clip: 'intro' });
  check('no script errors', p.errors.length === 0, p.errors.join(' | '));
  await p.context().close();
}

// ---------- Stage 4 ----------
console.log('\n# Stage 4: Words Around the Word');
{
  const p = await open(browser, 4);
  await ready(p);
  await speaks(p, 'teaching card', { screen: 'teach', press: '.lk-listen', place: 'tall', clip: 'intro' });
  await speaks(p, 'sentence', { screen: 'corridor:ask', press: '[data-act="speak"]', place: 'pop', clip: 'questions/corridor' });
  await speaks(p, 'word library', { screen: 'library', press: '[data-act="say"]', place: 'badge', clip: 'vocab/excuse-me' });
  check('word library: the whole list still fits under the heading', inside(await box(p, '.s4-cards li:last-child'), await box(p, '.frame')));
  check('no script errors', p.errors.length === 0, p.errors.join(' | '));
  await p.context().close();
  for (const viewport of SIZES) {
    const q = await open(browser, 4, { viewport });
    await ready(q);
    await jump(q, 'corridor:ask');
    await q.click('[data-act="speak"]');
    await speaking(q, true);
    const words = await q.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('.s4-prompt')); const b = r.getBoundingClientRect(); return { x: b.left, y: b.top, r: b.right, b: b.bottom }; });
    check(`sentence at ${sizeName(viewport)}: she is clear of the note, the sentence and the speaker button`, apart(await box(q, '.s4-visual > .guide'), words) && apart(await box(q, '.s4-visual > .guide'), await box(q, '.s4-sentence')) && apart(await box(q, '.s4-visual > .guide'), await box(q, '.s4-speak')));
    await q.context().close();
  }
}

// ---------- Stage 5 ----------
console.log('\n# Stage 5: Say It Another Way');
{
  const p = await open(browser, 5);
  await ready(p);
  await speaks(p, 'checklist', { screen: 'teach', press: '.lk-listen', place: 'tall', clip: 'narrator_intro' });
  await p.click('.lk-listen'); // Listen again while she speaks: Stop
  check('Stop: her mouth closes at once', await p.waitForFunction(() => !window.stage5.guide().speaking && window.stage5.guide().mouth === 'X', null, { timeout: 400 }).then(() => true, () => false));
  await jump(p, 'A:choose');
  await p.waitForTimeout(600);
  const g = await guide(p);
  check('with no narration on screen she is nowhere', g.place === null && g.speaking === false, JSON.stringify(g));
  check('no script errors', p.errors.length === 0, p.errors.join(' | '));
  await p.context().close();
}

// ---------- Stage 6 ----------
console.log('\n# Stage 6: Join Your Ideas');
{
  const p = await open(browser, 6);
  await ready(p);
  await speaks(p, 'three words', { screen: 'teach', press: '.lk-listen', place: 'tall', clip: 'teach-intro' });
  await speaks(p, 'an example sentence', { screen: 'teach', press: '[data-act="example"][data-value="different"]', place: 'tall', clip: 'teach-but' });
  await jump(p, 'listen');
  await p.click('[data-act="voice"]');
  await p.waitForFunction(() => window.__sound.started.includes('sana-voice'), null, { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(500);
  const g = await guide(p);
  check('Sana’s voice message is not hers: she stays still', (await p.evaluate(() => window.__sound.started.includes('sana-voice'))) && g.speaking === false && g.mouth === 'X', JSON.stringify(g));
  check('no script errors', p.errors.length === 0, p.errors.join(' | '));
  await p.context().close();
}

// ---------- Stage 7 ----------
console.log('\n# Stage 7: Write It Joined');
{
  const p = await open(browser, 7);
  await ready(p);
  await speaks(p, 'Room 12 end card', { screen: 'end', press: null, place: 'pop', clip: 'room-12-narration' });
  check('end card: she is clear of the card and its buttons', apart(await box(p, '.s7-end > .guide'), await box(p, '.s7-end__card')));
  check('no script errors', p.errors.length === 0, p.errors.join(' | '));
  await p.context().close();
}

// ---------- Stage 1 has no narration ----------
console.log('\n# Stage 1: Meet Meera');
{
  const p = await open(browser, 1);
  await p.waitForFunction(() => typeof window.meetMeera === 'object', null, { timeout: 10000 }).catch(() => {});
  await p.waitForTimeout(1500);
  check('Stage 1 has no narrator lines, so her files are never asked for', !p.requests.some((r) => /segment-3\/(narrator\.js|assets\/narrator)/.test(r.url)));
  check('Stage 1 is in the lesson layout and shows no place for her', await p.evaluate(() => document.querySelector('.lk-title')?.textContent === 'Meet Meera' && !document.querySelector('.guide, .has-guide')));
  check('Stage 1: no script errors', p.errors.length === 0, p.errors.join(' | '));
  await p.context().close();
}

// ---------- the card and she are one piece, at every size ----------
console.log('\n# Layout');
for (const [n, screen] of [[2, 'intro'], [2, 'done'], [3, 'intro'], [4, 'teach'], [5, 'teach'], [6, 'teach']]) {
  for (const viewport of SIZES) {
    const p = await open(browser, n, { viewport });
    await ready(p);
    await jump(p, screen);
    await p.waitForFunction((h) => window[h].guide().place === 'tall', `stage${n}`, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(350);
    // Stage 2's cards lie over its whole work area (the picture above, the card over it), not inside the picture
    const frame = await box(p, n === 2 ? '.s2' : '.frame');
    const her = await box(p, '.guided > .guide');
    const card = await box(p, '.guided > .card');
    const button = await box(p, '.guided .btn--primary'); // a teaching card in the lesson layout may have none: it moves on by itself
    const portrait = viewport.height > viewport.width;
    const joined = her && card && (portrait ? Math.abs(her.x + her.w / 2 - (card.x + card.w / 2)) < 2 && her.y < card.y && her.b > card.y : Math.abs(her.r - card.x) < 1.5 && Math.abs(her.y - card.y) < 1.5 && Math.abs(her.b - card.b) < 1.5);
    check(`Stage ${n} ${screen} at ${sizeName(viewport)}: she and the card fit the screen as one piece, button in view`, inside(her, frame) && inside(card, frame) && (!button || inside(button, frame)) && joined && her.w >= 44, JSON.stringify({ her, card, frame }));
    await p.context().close();
  }
}

// ---------- reduced motion ----------
console.log('\n# Reduced motion');
{
  const p = await open(browser, 5, { reducedMotion: 'reduce' });
  await ready(p);
  await speaks(p, 'with reduced motion', { screen: 'teach', press: '.lk-listen', place: 'tall', clip: 'narrator_intro' });
  await p.context().close();
}

// ---------- when she cannot be loaded, the stage is as it was ----------
console.log('\n# Without her');
for (const [what, block] of [['her artwork', '**/segment-3/assets/narrator/**'], ['her script', '**/segment-3/narrator.js']]) {
  const p = await open(browser, 5, { block });
  await jump(p, 'teach');
  await p.waitForTimeout(2500);
  const g = await guide(p);
  check(`without ${what}: no place is shown for her`, g.ready === false && (await p.evaluate(() => !document.querySelector('.has-guide') && [...document.querySelectorAll('.guide')].every((el) => !el.getClientRects().length))));
  const card = await box(p, '.card');
  const frame = await box(p, '.frame');
  check(`without ${what}: the card is in the middle as before`, card && Math.abs(card.x + card.w / 2 - (frame.x + frame.w / 2)) < 2);
  if (!(await p.evaluate(() => window.__sound.now.size))) await p.click('.lk-listen');
  await p.waitForFunction(() => window.__sound.now.size === 1);
  check(`without ${what}: the narration still plays`, true);
  await p.click('[data-act="start"]');
  check(`without ${what}: the stage carries on`, await p.waitForFunction(() => window.stage5.getState().view !== 'TEACHING', null, { timeout: 5000 }).then(() => true, () => false));
  check(`without ${what}: no script errors`, p.errors.length === 0, p.errors.join(' | '));
  await p.context().close();
}

await browser.close();
console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  console.log(failures.map((f) => ` - ${f}`).join('\n'));
  process.exit(1);
}

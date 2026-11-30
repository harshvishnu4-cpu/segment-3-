// End-to-end checks against the production build (vite preview), driven with
// playwright-core and the locally installed Google Chrome.
//   npm run build && npm run test:e2e
// Screenshots are written to tests/e2e/screenshots (or $SHOT_DIR).
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../..');
const SHOTS = process.env.SHOT_DIR || join(here, 'screenshots');
mkdirSync(SHOTS, { recursive: true });
const PORT = 4173;
const BASE = `http://localhost:${PORT}/`;

const results = [];
let failures = 0;
function check(name, ok, detail = '') {
  if (!ok) failures += 1;
  console.log(`${ok ? '  ok  ' : '  FAIL'} ${name}${!ok && detail ? ` — ${detail}` : ''}`);
}
async function section(name, fn) {
  if (process.env.ONLY && !name.toLowerCase().includes(process.env.ONLY.toLowerCase())) return;
  console.log(`\n# ${name}`);
  const before = failures;
  try {
    await fn();
  } catch (err) {
    failures += 1;
    console.log(`  FAIL (threw) ${err.message.split('\n')[0]}`);
    if (process.env.DEBUG) console.log(err.stack);
  }
  results.push([name, failures === before]);
}

// ---- page instrumentation (runs before the app) ----
function initScript({ withAudio }) {
  // Tiny silent WAVs stand in for recorded audio so the "file" path is tested.
  const wav = (seconds) => {
    const rate = 8000;
    const n = Math.floor(rate * seconds);
    const b = new Uint8Array(44 + n);
    const v = new DataView(b.buffer);
    const s = (o, str) => [...str].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
    s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate, true);
    v.setUint16(32, 1, true); v.setUint16(34, 8, true); s(36, 'data'); v.setUint32(40, n, true);
    b.fill(128, 44);
    let bin = '';
    b.forEach((x) => (bin += String.fromCharCode(x)));
    return `data:audio/wav;base64,${btoa(bin)}`;
  };
  if (withAudio) {
    const ids = ['intro-1', 'intro-2', 'bus-context', 'bus-unclear', 'bus-clear', 'market-context', 'market-unclear', 'market-clear', 'phone-context', 'phone-unclear', 'phone-clear', 'feedback-ask', 'feedback-guess', 'wrap'];
    const audio = {};
    for (const id of ids) audio[id] = wav(id.endsWith('unclear') || id.endsWith('clear') ? 0.9 : 0.4);
    window.__askAgainConfig = { audio };
  }
  if (!withAudio) window.__askAgainConfig = { demoNarration: false };
  // Track concurrent playback and completion events.
  window.__t = { playing: 0, maxPlaying: 0, plays: 0, completeEvents: [], revoked: 0, created: 0 };
  const NativeAudio = window.Audio;
  window.Audio = function TrackedAudio(...args) {
    const el = new NativeAudio(...args);
    let on = false;
    const set = (v) => {
      if (v === on) return;
      on = v;
      window.__t.playing += v ? 1 : -1;
      if (v) window.__t.plays += 1;
      window.__t.maxPlaying = Math.max(window.__t.maxPlaying, window.__t.playing);
    };
    el.addEventListener('playing', () => set(true));
    ['pause', 'ended', 'error', 'emptied'].forEach((t) => el.addEventListener(t, () => set(false)));
    return el;
  };
  window.addEventListener('activityComplete', (e) => window.__t.completeEvents.push(e.detail));
  const create = URL.createObjectURL.bind(URL);
  const revoke = URL.revokeObjectURL.bind(URL);
  URL.createObjectURL = (o) => { window.__t.created += 1; return create(o); };
  URL.revokeObjectURL = (u) => { window.__t.revoked += 1; return revoke(u); };
}

const phase = (page) => page.evaluate(() => window.askAgain.getState().phase);
const st = (page) => page.evaluate(() => window.askAgain.getState());
const waitPhase = (page, ph, timeout = 8000) =>
  page.waitForFunction((p) => window.askAgain.getState().phase === p, ph, { timeout });
const vis = (page, ref) => page.locator(`[data-ref="${ref}"]`).isVisible();
const btn = (page, ref) => page.locator(`[data-ref="${ref}"]`);
const filledDots = (page) => page.locator('.progress__dot.is-filled').count();

// Nothing visible may poke outside the 16:9 stage, and no text may overflow.
async function clipping(page) {
  return page.evaluate(() => {
    const stage = document.querySelector('.stage').getBoundingClientRect();
    const bad = [];
    const sel = '.bubble, .pill-btn, .round-btn, .chip-btn, .question, .feedback, .listen-chip, .rehearsal, .rehearsal__status, .notice, .done-card, .progress, .transcript';
    for (const el of document.querySelectorAll(sel)) {
      if (el.closest('[hidden]') || el.hidden) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0) continue;
      const name = el.dataset.ref || el.className;
      if (r.left < stage.left - 1 || r.right > stage.right + 1 || r.top < stage.top - 1 || r.bottom > stage.bottom + 1) bad.push(`${name} outside stage`);
      if (el.classList.contains('bubble')) {
        // the tail is a pseudo-element; measure the text itself
        const t = el.querySelector('p').getBoundingClientRect();
        if (t.left < r.left || t.right > r.right || t.top < r.top || t.bottom > r.bottom) bad.push(`${name} text overflows`);
      } else if (!el.classList.contains('transcript') && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2)) bad.push(`${name} text overflows`);
    }
    return bad;
  });
}
// Interactive controls must not sit on top of each other.
async function overlaps(page) {
  return page.evaluate(() => {
    const els = [...document.querySelectorAll('.stage button, .bubble, .question, .feedback, .listen-chip, .rehearsal__status, .done-card')].filter(
      (el) => !el.closest('[hidden]') && !el.hidden && el.getBoundingClientRect().width > 0 && !el.closest('.transcript'),
    );
    const bad = [];
    for (let i = 0; i < els.length; i += 1) {
      for (let j = i + 1; j < els.length; j += 1) {
        if (els[i].contains(els[j]) || els[j].contains(els[i])) continue;
        const a = els[i].getBoundingClientRect();
        const b = els[j].getBoundingClientRect();
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (w > 2 && h > 2) bad.push(`${els[i].dataset.ref || els[i].className} x ${els[j].dataset.ref || els[j].className}`);
      }
    }
    return bad;
  });
}
async function layout(page, label, shot) {
  const c = await clipping(page);
  const o = await overlaps(page);
  check(`layout ${label}: no clipping / overlap`, c.length + o.length === 0, [...c, ...o].join('; '));
  if (shot) await page.screenshot({ path: join(SHOTS, `${shot}.png`) });
}

// Drives one situation. `advance` handles audio that cannot play by itself.
async function playSituation(page, index, choice, opts = {}) {
  const { tag = '', manual = false, record = false } = opts;
  const id = ['bus', 'market', 'phone'][index];
  const nudge = async (target) => {
    if (!manual) return waitPhase(page, target);
    // manual path: press the missing-media button until the phase arrives
    for (let i = 0; i < 40 && (await phase(page)) !== target; i += 1) {
      if (await vis(page, 'skip')) await btn(page, 'skip').click().catch(() => {});
      await page.waitForTimeout(120);
    }
    return waitPhase(page, target, 2000);
  };

  if (!manual) {
    // listening: choices and the reply text must be hidden while audio plays
    await page.waitForFunction(() => ['context', 'listening'].includes(window.askAgain.getState().phase));
    check(`${id}: choices hidden while listening`, !(await vis(page, 'choices')) && !(await vis(page, 'question')));
    check(`${id}: reply text hidden while listening`, !(await vis(page, 'replyBubble')));
    check(`${id}: transcript closed by default`, !(await vis(page, 'transcript')));
    if (tag) await layout(page, `${id} listening ${tag}`, `${tag}-${id}-1-listening`);
  }
  await nudge('decision');
  check(`${id}: choices shown after audio`, (await vis(page, 'ask')) && (await vis(page, 'guess')));
  check(`${id}: dots = ${index} at decision`, (await filledDots(page)) === index);
  const sizes = await page.evaluate(() => ['ask', 'guess'].map((r) => {
    const el = document.querySelector(`[data-ref="${r}"]`);
    const b = el.getBoundingClientRect();
    const c = getComputedStyle(el);
    return [Math.round(b.width), Math.round(b.height), c.backgroundImage, c.fontSize, c.color].join('|');
  }));
  check(`${id}: both choices visually equal`, sizes[0] === sizes[1], sizes.join(' vs '));
  if (tag) await layout(page, `${id} decision ${tag}`, `${tag}-${id}-2-decision`);

  await btn(page, choice).click();
  const s1 = await st(page);
  check(`${id}: ${choice} branch entered`, s1.choice === choice && ['feedback', 'rehearsal'].includes(s1.phase));
  const fb = await btn(page, 'feedbackText').textContent();
  check(`${id}: ${choice} feedback text`, choice === 'ask' ? fb.startsWith('Good instinct') : fb.startsWith('Guessing is risky'));
  await nudge('rehearsal');
  check(`${id}: phrase + mic shown, reply still hidden`, (await vis(page, 'learnerBubble')) && (await vis(page, 'mic')) && !(await vis(page, 'replyBubble')));
  check(`${id}: no progress from choosing`, (await filledDots(page)) === index);
  if (tag) await layout(page, `${id} rehearsal ${tag}`, `${tag}-${id}-3-rehearsal-${choice}`);

  if (record) await record(page, id);

  await btn(page, 'primary').click(); // Done
  check(`${id}: clear reply revealed after Done`, (await phase(page)) === 'clearResponse' && (await vis(page, 'replyBubble')));
  if (!manual) {
    check(`${id}: Next locked during clear audio`, await btn(page, 'primary').isDisabled());
    check(`${id}: dot not filled before clear audio ends`, (await filledDots(page)) === index);
  }
  for (let i = 0; i < 40 && !(await st(page)).clearDone; i += 1) {
    if (manual && (await vis(page, 'skip'))) await btn(page, 'skip').click().catch(() => {});
    await page.waitForTimeout(120);
  }
  check(`${id}: dot ${index + 1} filled after clear audio`, (await filledDots(page)) === index + 1);
  const label = (await btn(page, 'primaryText').textContent()).trim();
  check(`${id}: button is ${index === 2 ? 'Continue' : 'Next'} and enabled`, label === (index === 2 ? 'Continue' : 'Next') && (await btn(page, 'primary').isEnabled()));
  if (tag) await layout(page, `${id} clear ${tag}`, `${tag}-${id}-4-clear`);
}

async function startIntro(page, { manual = false, tag = '' } = {}) {
  check('intro: Start locked, phrase hidden, 3 empty dots', (await btn(page, 'primary').isDisabled()) && !(await vis(page, 'narratorBubble')) && (await filledDots(page)) === 0);
  check('intro: waits for a tap (autoplay rules)', await vis(page, 'gate'));
  if (tag) await layout(page, `intro gate ${tag}`, `${tag}-intro-0-gate`);
  await btn(page, 'gate').click();
  for (let i = 0; i < 60 && !(await st(page)).introReady; i += 1) {
    if (manual && (await vis(page, 'skip'))) await btn(page, 'skip').click().catch(() => {});
    await page.waitForTimeout(100);
  }
  check('intro: phrase revealed and Start unlocked after narration', (await vis(page, 'narratorBubble')) && (await btn(page, 'primary').isEnabled()));
  if (tag) await layout(page, `intro ready ${tag}`, `${tag}-intro-1-ready`);
}

async function finishWrap(page, { manual = false, tag = '' } = {}) {
  await waitPhase(page, 'wrap');
  for (let i = 0; i < 60 && !(await st(page)).wrapReady; i += 1) {
    if (manual && (await vis(page, 'skip'))) await btn(page, 'skip').click().catch(() => {});
    await page.waitForTimeout(100);
  }
  check('wrap: three dots filled, phrase shown, Continue unlocked', (await filledDots(page)) === 3 && (await vis(page, 'narratorBubble')) && (await btn(page, 'primary').isEnabled()));
  if (tag) await layout(page, `wrap ${tag}`, `${tag}-wrap`);
  await btn(page, 'primary').dblclick({ delay: 10 }).catch(() => {});
  await waitPhase(page, 'complete');
  if (tag) await layout(page, `complete ${tag}`, `${tag}-complete`);
}

// ---------------------------------------------------------------------------
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { cwd: root, stdio: 'pipe' });
await new Promise((resolve, reject) => {
  const t = setTimeout(() => reject(new Error('preview server did not start')), 15000);
  server.stdout.on('data', (d) => {
    if (String(d).includes(String(PORT))) {
      clearTimeout(t);
      resolve();
    }
  });
  server.on('exit', () => reject(new Error('preview server exited')));
});

const launch = (extra = []) =>
  chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', ...extra] });
const browser = await launch(['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream']);

async function open(b, { withAudio = true, query = '?sw=off', viewport = { width: 1280, height: 720 }, permissions } = {}) {
  const context = await b.newContext({ viewport, permissions, serviceWorkers: query.includes('sw=off') ? 'block' : 'allow' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.addInitScript(initScript, { withAudio });
  await page.goto(BASE + query);
  await page.waitForFunction(() => window.askAgain);
  return { context, page, errors };
}

try {
  await section('Full flow, recorded-audio path, branches ask/guess/ask, then replay guess/ask/guess (1280x720)', async () => {
    const { context, page, errors } = await open(browser, { permissions: ['microphone'] });
    await startIntro(page, { tag: 'desktop' });
    await btn(page, 'primary').click();
    const first = ['ask', 'guess', 'ask'];
    for (let i = 0; i < 3; i += 1) {
      await playSituation(page, i, first[i], { tag: 'desktop' });
      await btn(page, 'primary').dblclick({ delay: 10 }).catch(() => {}); // rapid double click on Next
      if (i < 2) {
        await waitPhase(page, 'context').catch(() => {});
        check(`double-click Next advanced exactly one situation`, (await st(page)).situation === i + 1);
      }
    }
    await finishWrap(page, { tag: 'desktop' });
    let t = await page.evaluate(() => window.__t);
    check('activityComplete dispatched exactly once with the right detail', t.completeEvents.length === 1 && JSON.stringify(t.completeEvents[0]) === JSON.stringify({ activityId: 'ask-again', completed: true, situationsCompleted: 3 }), JSON.stringify(t.completeEvents));
    // play again with the opposite branches
    await btn(page, 'replay').click();
    await waitPhase(page, 'intro');
    check('restart: dots reset', (await filledDots(page)) === 0);
    for (let i = 0; i < 60 && !(await st(page)).introReady; i += 1) await page.waitForTimeout(100);
    await btn(page, 'primary').click();
    const second = ['guess', 'ask', 'guess'];
    for (let i = 0; i < 3; i += 1) {
      await playSituation(page, i, second[i]);
      await btn(page, 'primary').click();
    }
    await finishWrap(page);
    t = await page.evaluate(() => window.__t);
    check('second completion does not dispatch the event again', t.completeEvents.length === 1);
    check('audio never overlapped', t.maxPlaying <= 1, `max concurrent ${t.maxPlaying}`);
    check('no console/page errors', errors.length === 0, errors.join(' | '));
    await context.close();
  });

  await section('Rapid clicks and replay', async () => {
    const { context, page } = await open(browser);
    await btn(page, 'gate').click();
    // hammer replay during the intro narration
    for (let i = 0; i < 6; i += 1) await btn(page, 'replay').click({ delay: 5 });
    await page.waitForFunction(() => window.askAgain.getState().introReady, null, { timeout: 8000 });
    check('replay spam during intro: still one audio at a time', (await page.evaluate(() => window.__t.maxPlaying)) <= 1);
    // rapid Start clicks
    await page.evaluate(() => { const b = document.querySelector('[data-ref="primary"]'); b.click(); b.click(); b.click(); });
    check('triple Start click enters bus once', (await st(page)).situation === 0 && (await phase(page)) === 'context');
    // early clicks on hidden choices do nothing
    await page.evaluate(() => document.querySelector('[data-ref="ask"]').click());
    check('click on hidden choice during listening ignored', ['context', 'listening'].includes(await phase(page)));
    await waitPhase(page, 'decision');
    // speaker + replay spam at the decision
    for (let i = 0; i < 4; i += 1) { await btn(page, 'speaker').click({ delay: 5 }); await btn(page, 'replay').click({ delay: 5 }); }
    check('speaker/replay spam: choices stay visible, phase unchanged', (await phase(page)) === 'decision' && (await vis(page, 'choices')));
    // both choices in the same tick
    await page.evaluate(() => { document.querySelector('[data-ref="guess"]').click(); document.querySelector('[data-ref="ask"]').click(); });
    check('simultaneous choices: only the first counts', (await st(page)).choice === 'guess');
    await waitPhase(page, 'rehearsal');
    await page.evaluate(() => { const b = document.querySelector('[data-ref="primary"]'); b.click(); b.click(); });
    check('double Done does not skip the clear reply', (await phase(page)) === 'clearResponse');
    for (let i = 0; i < 5; i += 1) await btn(page, 'replay').click({ delay: 5 });
    await page.waitForFunction(() => window.askAgain.getState().clearDone, null, { timeout: 8000 });
    for (let i = 0; i < 3; i += 1) await btn(page, 'replay').click({ delay: 5 });
    await page.waitForTimeout(1500);
    const s = await st(page);
    check('replaying the clear reply never adds progress', s.completed === 1 && (await filledDots(page)) === 1);
    check('audio never overlapped', (await page.evaluate(() => window.__t.maxPlaying)) <= 1);
    await context.close();
  });

  await section('Missing media: no audio files and no fallback voice (manual path)', async () => {
    const { context, page, errors } = await open(browser, { withAudio: false, query: '?sw=off&tts=off' });
    await btn(page, 'gate').click();
    await page.waitForSelector('[data-ref="notice"]:not([hidden])');
    check('notice explains audio is unavailable', (await btn(page, 'noticeText').textContent()).includes('not available'));
    await layout(page, 'missing media intro', 'missing-intro');
    // transcript is optional and the unclear line stays collapsed
    await btn(page, 'skip').click();
    await btn(page, 'primary').click();
    await btn(page, 'transcriptBtn').click();
    check('transcript opens on request', await vis(page, 'transcript'));
    for (let i = 0; i < 20 && (await phase(page)) !== 'listening'; i += 1) { await btn(page, 'skip').click().catch(() => {}); await page.waitForTimeout(100); }
    const detailsOpen = await page.evaluate(() => document.querySelector('.transcript details')?.open);
    check('unclear words stay hidden in transcript until opened', detailsOpen === false);
    await layout(page, 'transcript open', 'missing-transcript');
    await page.keyboard.press('Escape');
    check('Escape closes transcript', !(await vis(page, 'transcript')));
    for (let i = 0; i < 3; i += 1) {
      await playSituation(page, i, i === 1 ? 'guess' : 'ask', { manual: true });
      await btn(page, 'primary').click();
    }
    await finishWrap(page, { manual: true });
    check('completes without any audio', (await page.evaluate(() => window.__t.completeEvents.length)) === 1);
    check('no console/page errors', errors.length === 0, errors.join(' | '));
    await context.close();
  });

  await section('Development fallback voice path (browser speech; headless may have no voice)', async () => {
    const { context, page } = await open(browser, { withAudio: false });
    await btn(page, 'gate').click();
    await page.waitForSelector('[data-ref="notice"]:not([hidden])', { timeout: 6000 });
    const text = await btn(page, 'noticeText').textContent();
    console.log(`     notice: "${text}"`);
    check('fallback is labelled and offers a manual way forward', /fallback voice|not available/.test(text) && (await vis(page, 'skip')));
    for (let i = 0; i < 40 && !(await st(page)).introReady; i += 1) { if (await vis(page, 'skip')) await btn(page, 'skip').click().catch(() => {}); await page.waitForTimeout(150); }
    check('Start unlocks via skip/continue', (await st(page)).introReady);
    await context.close();
  });

  await section('Microphone granted (fake device): record, stop, playback, discard', async () => {
    const { context, page } = await open(browser, { permissions: ['microphone'] });
    await startIntro(page);
    await btn(page, 'primary').click();
    await playSituation(page, 0, 'ask', {
      record: async (p) => {
        await btn(p, 'mic').click();
        await p.waitForFunction(() => window.askAgain._debug.mic.status === 'recording', null, { timeout: 5000 });
        check('recording state shown; replay disabled while recording', (await btn(p, 'micStatus').textContent()).startsWith('Recording') && (await btn(p, 'replay').isDisabled()));
        await layout(p, 'recording', 'mic-recording');
        await p.waitForTimeout(500);
        await btn(p, 'mic').click({ force: true }); // pulsing button never counts as "stable"

        await p.waitForFunction(() => window.askAgain._debug.mic.status === 'recorded', null, { timeout: 5000 });
        check('recorded: local object URL exists, mic stream released', await p.evaluate(() => Boolean(window.askAgain._debug.mic.url) && window.askAgain._debug.mic.stream === null));
        check('playback button offered', await vis(p, 'playback'));
        await layout(p, 'recorded', 'mic-recorded');
        await btn(p, 'playback').click();
        await p.waitForTimeout(300);
        // start a second take and leave with Done while still recording
        await btn(p, 'mic').click();
        await p.waitForFunction(() => window.askAgain._debug.mic.status === 'recording', null, { timeout: 5000 });
      },
    });
    const m = await page.evaluate(() => ({ url: window.askAgain._debug.mic.url, stream: window.askAgain._debug.mic.stream, status: window.askAgain._debug.mic.status, t: window.__t }));
    check('Done while recording: recording stopped and discarded', m.url === null && m.stream === null && m.status === 'idle');
    check('every object URL created was revoked', m.t.created >= 1 && m.t.created === m.t.revoked, `created ${m.t.created}, revoked ${m.t.revoked}`);
    check('audio never overlapped', m.t.maxPlaying <= 1);
    await context.close();
  });

  await section('Microphone denied does not block completion', async () => {
    const denied = await launch(['--use-fake-device-for-media-stream', '--deny-permission-prompts']);
    const { context, page } = await open(denied, { permissions: [] });
    await startIntro(page);
    await btn(page, 'primary').click();
    await playSituation(page, 0, 'guess', {
      record: async (p) => {
        await btn(p, 'mic').click();
        await p.waitForFunction(() => !['idle', 'requesting'].includes(window.askAgain._debug.mic.status), null, { timeout: 8000 });
        const status = await p.evaluate(() => window.askAgain._debug.mic.status);
        const text = await btn(p, 'micStatus').textContent();
        console.log(`     mic status: ${status} — "${text}"`);
        check('denial is explained with a say-it-aloud path', ['denied', 'error'].includes(status) && text.includes('Say it out loud'));
        await layout(p, 'mic denied', 'mic-denied');
      },
    });
    check('situation completed after denial', (await st(page)).completed === 1);
    await context.close();
    await denied.close();
  });

  await section('Inactivity timeout (limit shortened to 2 s via ?idle=2)', async () => {
    const { context, page } = await open(browser, { query: '?sw=off&idle=2' });
    await btn(page, 'gate').click();
    await page.waitForFunction(() => window.askAgain.getState().introReady);
    await btn(page, 'primary').click();
    await waitPhase(page, 'decision');
    const before = await page.evaluate(() => window.__t.plays);
    await page.waitForFunction(() => document.querySelector('.stage').classList.contains('is-nudging'), null, { timeout: 6000 });
    await page.waitForTimeout(400);
    const s = await st(page);
    check('prompt re-presented, still at decision, no penalty', s.phase === 'decision' && s.completed === 0 && (await vis(page, 'choices')));
    check('unclear audio replayed once on timeout', (await page.evaluate(() => window.__t.plays)) === before + 1);
    // let it run: audio must not loop forever (max 2 automatic repeats)
    await page.waitForTimeout(13000);
    const plays = (await page.evaluate(() => window.__t.plays)) - before;
    check('automatic audio repeats are capped at 2', plays === 2, `plays ${plays}`);
    check('still usable afterwards', (await phase(page)) === 'decision');
    await btn(page, 'ask').click({ force: true }); // the nudge animation repeats every 2 s here
    check('choice works after timeout', (await st(page)).choice === 'ask');
    await context.close();
  });

  for (const [name, viewport] of [['small-landscape', { width: 568, height: 320 }], ['tablet-4x3', { width: 1024, height: 768 }], ['wide', { width: 1920, height: 800 }]]) {
    await section(`Responsive layout ${viewport.width}x${viewport.height}`, async () => {
      const { context, page } = await open(browser, { viewport });
      const box = await page.locator('.stage').boundingBox();
      check('stage is 16:9 and fits the viewport', Math.abs(box.width / box.height - 16 / 9) < 0.02 && box.width <= viewport.width + 1 && box.height <= viewport.height + 1, JSON.stringify(box));
      check('no page scrollbars', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth && document.documentElement.scrollHeight <= window.innerHeight));
      await startIntro(page, { tag: name });
      await btn(page, 'primary').click();
      const picks = ['guess', 'ask', 'guess'];
      for (let i = 0; i < 3; i += 1) {
        await playSituation(page, i, picks[i], { tag: name });
        await btn(page, 'primary').click();
      }
      await finishWrap(page, { tag: name });
      await context.close();
    });
  }

  await section('Keyboard only', async () => {
    const { context, page } = await open(browser);
    const press = async (ref) => {
      for (let i = 0; i < 12; i += 1) {
        if (await page.evaluate((x) => document.activeElement?.dataset.ref === x, ref)) break;
        await page.keyboard.press('Tab');
      }
      const focused = await page.evaluate(() => document.activeElement?.dataset.ref);
      if (focused !== ref) throw new Error(`could not tab to ${ref} (on ${focused})`);
      const ring = await page.evaluate(() => { const c = getComputedStyle(document.activeElement); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2; });
      check(`focus ring visible on ${ref}`, ring);
      await page.keyboard.press('Enter');
    };
    await press('gate');
    await page.waitForFunction(() => window.askAgain.getState().introReady);
    await press('primary');
    await waitPhase(page, 'decision');
    await press('guess');
    await waitPhase(page, 'rehearsal');
    check('focus not lost when choices disappear', await page.evaluate(() => document.activeElement !== document.body));
    await press('primary');
    await page.waitForFunction(() => window.askAgain.getState().clearDone);
    await press('primary');
    await waitPhase(page, 'context');
    check('keyboard completed situation 1', (await st(page)).completed === 1);
    await context.close();
  });

  await section('Reduced motion', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
    const page = await context.newPage();
    await page.addInitScript(initScript, { withAudio: true });
    await page.goto(`${BASE}?sw=off`);
    await page.waitForFunction(() => window.askAgain);
    await btn(page, 'gate').click();
    await page.waitForFunction(() => window.askAgain.getState().introReady);
    const anim = await page.evaluate(() => [...document.querySelectorAll('.stage *')].filter((el) => { const c = getComputedStyle(el); return c.animationName !== 'none' || parseFloat(c.transitionDuration) > 0; }).length);
    check('no animations or transitions run', anim === 0, `${anim} animated elements`);
    await btn(page, 'primary').click();
    await waitPhase(page, 'decision');
    check('flow still works', await vis(page, 'choices'));
    await context.close();
  });

  await section('Offline after first load (versioned service worker)', async () => {
    const { context, page } = await open(browser, { query: '' });
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 8000 });
    const caches = await page.evaluate(() => caches.keys());
    check('one versioned cache exists', caches.length === 1 && /^ask-again-[0-9a-f]{10}$/.test(caches[0]), caches.join(','));
    await context.setOffline(true);
    await page.reload();
    await page.waitForFunction(() => window.askAgain, null, { timeout: 8000 });
    const imgs = await page.evaluate(async () => {
      const list = [...document.querySelectorAll('.scene img')];
      await Promise.all(list.map((i) => i.decode().catch(() => {})));
      return list.map((i) => i.naturalWidth > 0);
    });
    check('offline reload renders the activity with its art', imgs.length >= 2 && imgs.every(Boolean));
    await btn(page, 'gate').click();
    await page.waitForFunction(() => window.askAgain.getState().introReady);
    await btn(page, 'primary').click();
    await waitPhase(page, 'decision');
    const bg = await page.evaluate(async () => { const i = document.querySelector('.scene__bg'); await i.decode().catch(() => {}); return i.naturalWidth > 0; });
    check('offline: next scene art loads from cache', bg);
    await page.screenshot({ path: join(SHOTS, 'offline-bus.png') });
    await context.close();
  });
} finally {
  await browser.close();
  server.kill();
}

console.log('\n==== summary ====');
for (const [name, ok] of results) console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed');
process.exit(failures ? 1 : 0);

import { chromium } from 'playwright-core';
// The narrator rig on its demo page. Needs Google Chrome and a static server in the
// repository root (python3 -m http.server 5173); BASE_URL (or DEMO_URL) overrides
// the address of this folder (default http://localhost:5173/segment-3/).
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless:true });
try {
 const page = await browser.newPage();
 await page.goto(new URL('narrator-demo.html', process.env.DEMO_URL || process.env.BASE_URL || 'http://localhost:5173/segment-3/').href);
 await page.waitForFunction(() => window.narrator?.ready);
 await page.evaluate(() => narrator.ready);
 assert.equal(await page.locator('.narrator-mouth').count(), 9);
 await page.evaluate(() => {
  window.events=[]; window.shapes=[];
  narrator.addEventListener('speakstart', e => events.push(e.type));
  narrator.addEventListener('speakend', e => events.push(e.detail.reason));
  const watch=()=>{shapes.push({shape:narrator.element.dataset.mouth, blended:narrator.mouthStack.classList.contains('is-blending')});requestAnimationFrame(watch)};watch();
 });
 await page.click('#play');
 await page.waitForFunction(() => events.includes('ended'));
 assert.deepEqual(await page.evaluate(() => events), ['speakstart','ended']);
 assert.equal(await page.evaluate(() => narrator.element.dataset.mouth), 'X');
 assert.ok((await page.evaluate(() => [...new Set(shapes.map(s=>s.shape))])).length > 3);
 assert.ok(await page.evaluate(() => shapes.some(frame => frame.blended)));
 assert.deepEqual(await page.locator('.narrator-mouth').evaluateAll(images => images
  .filter(img => getComputedStyle(img).visibility === 'visible').map(img => img.getAttribute('src').split('/').at(-1))),
  ['mouth_X.png']);
 await page.click('#play');
 await page.waitForFunction(() => !narrator.audio.paused);
 await page.evaluate(() => narrator.audio.pause());
 assert.equal(await page.evaluate(() => narrator.element.dataset.mouth), 'X');
 await page.evaluate(() => narrator.stop());
 const cancelled=await page.evaluate(async()=>{
  const p=narrator.speak('./audio/line_01.mp3','./audio/line_01.json'); narrator.stop();
  try {await p;return false} catch(e){return e.name==='AbortError'}
 });
 assert.ok(cancelled);
 await page.evaluate(() => {window.fallback=narrator.speak('./audio/line_01.mp3','./audio/missing.json');fallback.catch(()=>{});});
 await page.waitForFunction(() => narrator.mode==='analyser');
 await page.evaluate(() => narrator.stop());
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await page.locator('.narrator-breathe').evaluate(e=>getComputedStyle(e).animationName),'none');
 await page.setViewportSize({width:375,height:812});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.screenshot({path:'tests/e2e/screenshots/narrator-mobile.png'});
 // Real JSON fetch, independent of the file:// demo's embedded copy.
 await page.evaluate(()=>{narrator.cueRegistry={}; window.fetched=narrator.speak('./audio/line_01.mp3','./audio/line_01.json');fetched.catch(()=>{});});
 await page.waitForFunction(()=>narrator.mode==='cues');
 await page.evaluate(()=>narrator.stop());
 const failed=await page.evaluate(async()=>{
  try {await narrator.speak('./audio/not-found.mp3');return false;} catch(e){return e.name!=='AbortError';}
 });
 assert.ok(failed);
 // Open the demo from disk with networking disabled: no server or CDN required.
 await page.context().setOffline(true);
 await page.goto(pathToFileURL(resolve('narrator-demo.html')).href);
 await page.evaluate(()=>narrator.ready);
 await page.click('#play');
 await page.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Finished'));
 assert.equal(await page.evaluate(()=>narrator.mode),'idle');
 console.log('PASS: preload, playback/events, cue changes, pause, cancellation, analyser fallback, reduced motion, mobile layout, JSON fetch, audio failure, direct-file offline playback');
} finally {await browser.close()}

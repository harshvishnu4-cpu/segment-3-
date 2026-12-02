import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { CLIPS } from '../../src/data/content.js';
// Use real dialogue and feedback. Short fixtures keep intro and wrap quick.
const n=1600,b=Buffer.alloc(44+n,128);b.write('RIFF',0);b.writeUInt32LE(36+n,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(8000,28);b.writeUInt16LE(1,32);b.writeUInt16LE(8,34);b.write('data',36);b.writeUInt32LE(n,40);
const wav='data:audio/wav;base64,'+b.toString('base64');
const audio=Object.fromEntries(Object.keys(CLIPS).filter(id=>['intro-1','intro-2','wrap'].includes(id)).map(id=>[id,wav]));
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--port','4183','--strictPort','--bypass-lock'],{stdio:'pipe'});
await new Promise((resolve,reject)=>{server.stdout.on('data',resolve);server.on('error',reject);server.on('exit',code=>reject(new Error(`Preview exited ${code}`)));});
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try {
 const context=await browser.newContext({viewport:{width:1280,height:720}});
 await context.addInitScript(audio=>window.__askAgainConfig={audio,tts:false},audio);
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const phase=p=>page.waitForFunction(p=>askAgain.getState().phase===p,p);
 const click=ref=>page.locator(`[data-ref="${ref}"]`).click();
 await page.goto('http://localhost:4183/');
 await page.evaluate(() => Promise.all([askAgain._debug.narrator.ready, askAgain._debug.conductor.ready, askAgain._debug.shopkeeper.ready, askAgain._debug.friend.ready, askAgain._debug.learner.ready]));
 await page.evaluate(() => {
  window.blendedSpeakers = new Set();
  const rigs = ['narrator', 'conductor', 'shopkeeper', 'learner', 'friend'];
  const sample = () => {
   for (const name of rigs) {
    const { mouthStack, mouths, element } = askAgain._debug[name];
    const opacity = Number(mouths[element.dataset.mouth].style.opacity);
    if (mouthStack.classList.contains('is-blending') && opacity > 0 && opacity < 1) {
     blendedSpeakers.add(name);
    }
   }
   requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
 });
 await click('gate');await page.waitForFunction(()=>askAgain.getState().introReady);await click('primary');
 for(const [i,id] of ['bus','market','phone'].entries()) {
  await phase('context');
  await page.waitForFunction(()=>askAgain._debug.narrator.mode==='cues' && askAgain._debug.narrator.element.dataset.mouth!=='X');
  assert.equal(await page.locator('.actor--context').count(),1);
  assert.equal(await page.evaluate(()=>askAgain._debug.ui.currentClip),`${id}-context`);
  const character = { bus: 'conductor', market: 'shopkeeper', phone: 'friend' }[id];
  const actorSelector = { bus: '.bus-conductor', market: '.market-shopkeeper', phone: '.phone-friend' }[id] || '.actor--learner';
  assert.ok(await page.locator(actorSelector).isVisible());
  if(id==='market') {
   await page.emulateMedia({reducedMotion:'reduce'});
   assert.equal(await page.locator('.actor--context').evaluate(e=>getComputedStyle(e).animationName),'none');
   await page.emulateMedia({reducedMotion:'no-preference'});
  }
  await page.evaluate(()=>askAgain._debug.audio.setHidden(true));
  await page.screenshot({path:`tests/e2e/screenshots/context-${id}.png`});
  await page.setViewportSize({width:568,height:320});
  assert.ok(await page.locator('.actor--context').evaluate(e=>{
   const r=e.getBoundingClientRect(),s=document.querySelector('.stage').getBoundingClientRect();
   // The scene intentionally crops the bottom of the guide's torso.
   return r.left>=s.left&&r.right<=s.right&&r.top>=s.top&&r.bottom<=s.bottom+s.height*.06;
  }));
  await page.screenshot({path:`tests/e2e/screenshots/context-${id}-small.png`});
  await page.setViewportSize({width:1280,height:720});
  await page.evaluate(()=>askAgain._debug.audio.setHidden(false));
  if (character) {
   await phase('listening');
   await page.waitForFunction(name => {
    const actor = askAgain._debug[name];
    const waitingLearner = name !== 'friend' || askAgain._debug.learner.element.dataset.mouth === 'X';
    return waitingLearner && askAgain._debug.audio.el === actor.audio && actor.mode === 'cues' && actor.element.dataset.mouth !== 'X';
   }, character);
   await page.locator('.actor--context').waitFor({state:'detached'});
   await page.screenshot({path:`tests/e2e/screenshots/${id}-${character}-speaking.png`});
  }
  await phase('decision');await page.locator('.actor--context').waitFor({state:'detached'});
  await click('replay');
  await page.waitForSelector('.actor--context');
  assert.equal(await page.evaluate(()=>askAgain.getState().phase),'decision');
  // A choice during context replay must cancel the guide and keep flow usable.
  await click('ask');
  await page.waitForFunction(() => {
   const guide = askAgain._debug.narrator;
   return guide.mode === 'cues' && guide.element.dataset.mouth !== 'X'
     && !!guide.element.closest('.actor--feedback');
  });
  await phase('rehearsal');
  assert.equal(await page.locator('.actor--context').count(),0);
  if (id === 'phone') {
   await page.waitForFunction(() => {
    const { learner, friend, audio } = askAgain._debug;
    return audio.el === learner.audio && learner.mode === 'cues'
      && learner.element.dataset.mouth !== 'X' && friend.element.dataset.mouth === 'X';
   });
   assert.ok(await page.locator('[data-ref="mic"]').isVisible());
   const face = await page.locator('.phone-learner').boundingBox();
   const bubble = await page.locator('[data-ref="learnerBubble"]').boundingBox();
   assert.ok(bubble.x > face.x + face.width, 'practice bubble leaves the learner’s face visible');
   await page.screenshot({path:'tests/e2e/screenshots/phone-learner-speaking.png'});
   await page.waitForFunction(() => {
    const { learner } = askAgain._debug;
    return learner.mode === 'idle' && learner.element.dataset.mouth === 'X';
   });
   await page.screenshot({path:'tests/e2e/screenshots/phone-learner-resting.png'});
  }
  await click('primary');
  if (character) {
   await page.waitForFunction(name => askAgain._debug[name].mode === 'cues', character);
  }
  await page.waitForFunction(()=>askAgain.getState().clearDone);
  if (character) {
   assert.equal(await page.locator(`${actorSelector} .narrator`).getAttribute('data-mouth'), 'X');
   await page.waitForFunction(name => askAgain._debug[name].element.dataset.eyes === 'closed', character);
  }
  await click('primary');
 }
 assert.deepEqual(await page.evaluate(() => [...blendedSpeakers].sort()),
  ['conductor', 'friend', 'learner', 'narrator', 'shopkeeper']);
 await phase('wrap');assert.equal(await page.locator('.actor--narrator').count(),1);
 assert.equal(await page.locator('.actor--context').count(),0);
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 await context.setOffline(true);await page.reload();
 await click('gate');await page.waitForFunction(()=>askAgain.getState().introReady);await click('primary');
 await page.waitForFunction(()=>askAgain._debug.narrator.mode==='cues' && askAgain._debug.narrator.element.dataset.mouth!=='X');
 assert.equal(await page.locator('.actor--context').count(),1);
 assert.deepEqual(errors,[]);
 console.log('PASS: all three narrated contexts, cue lip sync, character hand-off, replay cancellation, small layouts, reduced motion, wrap reset, offline context playback');
} finally {await browser.close();server.kill();}

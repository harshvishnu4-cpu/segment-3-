import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--port','4181','--strictPort','--bypass-lock'],{stdio:'pipe'});
await new Promise((resolve,reject)=>{server.stdout.on('data',()=>resolve());server.on('error',reject);server.on('exit',code=>reject(new Error(`Server exited ${code}`)));});
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{
 const context=await browser.newContext({viewport:{width:1280,height:720}});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:4181/');
 await page.evaluate(()=>askAgain._debug.narrator.ready);
 assert.equal(await page.locator('.actor--narrator .narrator-mouth').count(),9);
 await page.evaluate(()=>{
  window.idleEyes=[];const n=askAgain._debug.narrator;
  const watch=()=>{idleEyes.push(n.element.dataset.eyes);if(!n.destroyed)requestAnimationFrame(watch)};watch();
 });
 await page.waitForFunction(()=>idleEyes.includes('closed'));
 assert.equal(await page.evaluate(()=>askAgain._debug.narrator.element.dataset.mouth),'X');
 assert.ok(await page.evaluate(()=>idleEyes.includes('half')));
 await page.click('[data-ref="gate"]');
 await page.waitForFunction(()=>askAgain._debug.narrator.element.dataset.mouth!=='X');
 assert.ok(await page.evaluate(()=>askAgain._debug.audio.el===askAgain._debug.narrator.audio));
 await page.waitForFunction(()=>askAgain._debug.narrator.mode==='cues');
 assert.ok(await page.evaluate(()=>askAgain._debug.narrator.session.cues.length>20));
 const matchRate=await page.evaluate(()=>new Promise(resolve=>{
  let matches=0,total=0;const n=askAgain._debug.narrator,start=performance.now();
  const sample=()=>{
   const time=n.audio.currentTime,expected=n._cueAt(time,n.session.cues);
   // Ignore the deliberate 33ms minimum hold after a cue transition.
   const cue=n.session.cues.find(c=>c.start<=time && c.end>time);
   if(cue && time-cue.start>.05){total++;if(expected===n.element.dataset.mouth)matches++;}
   if(performance.now()-start>2200)resolve(total?matches/total:0);else requestAnimationFrame(sample);
  };sample();
 }));
 assert.ok(matchRate>.9, `Audio-clock cue match rate: ${matchRate}`);
 await page.screenshot({path:'tests/e2e/screenshots/narrator-integrated.png'});
 await page.evaluate(()=>askAgain._debug.audio.setHidden(true));
 assert.equal(await page.evaluate(()=>askAgain._debug.narrator.element.dataset.mouth),'X');
 await page.evaluate(()=>askAgain._debug.audio.setHidden(false));
 await page.waitForFunction(()=>!askAgain._debug.narrator.audio.paused);
 await page.evaluate(()=>navigator.serviceWorker.ready);
 await page.reload();
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 await context.setOffline(true);await page.reload();
 await page.evaluate(()=>askAgain._debug.narrator.ready);
 await page.click('[data-ref="gate"]');
 await page.waitForFunction(()=>askAgain._debug.narrator.element.dataset.mouth!=='X');
 await page.evaluate(()=>askAgain.destroy());
 assert.ok(await page.evaluate(()=>askAgain._debug.narrator.destroyed && askAgain._debug.narrator.audio.paused));
 assert.deepEqual(errors,[]);
 console.log('PASS: illustrated layers, idle blink sequence, Rhubarb audio-clock lip sync, one audio channel, pause/resume, offline reload/audio, destruction, no page errors');
}finally{await browser.close();server.kill();}

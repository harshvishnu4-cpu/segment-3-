import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
// Stage 1 (Ask Again): the narrator in the shared lesson layout (Segment 5's
// look), Pause, the stage timer, the dev hooks and offline playback.
// Her drawn version (narrator.js, ?narrator=drawn: the one a browser gets when
// the filmed narrator cannot play); the filmed one: tests/e2e/narrator-video.mjs.
// Needs Google Chrome and a static server in the repository root:
//   python3 -m http.server 5173   (in another terminal), then: node tests/e2e/narrator-activity.mjs
// BASE_URL overrides the address of this folder (default http://localhost:5173/segment-3/).
const BASE = process.env.BASE_URL || 'http://localhost:5173/segment-3/';
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{
 const context=await browser.newContext({viewport:{width:1280,height:720}});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(new URL('index.html?sw=on&narrator=drawn', BASE).href);
 await page.evaluate(()=>askAgain._debug.narrator.ready);
 assert.equal(await page.locator('.actor--narrator .narrator-mouth').count(),9);

 // The shared lesson layout replaces the old top bar, panel head and bottom sheet.
 assert.equal(await page.locator('.lk-title').textContent(),'Ask Again');
 assert.equal(await page.locator('.lk-back').getAttribute('href'),'./path.html');
 assert.equal(await page.locator('.lk-dots li').count(),3);
 assert.equal(await page.locator('.topbar, .panel__head, .sheet, [data-goto], [data-ref="replay"], [data-ref="speaker"]').count(),0);
 assert.ok(await page.evaluate(()=>document.querySelector('#app').classList.contains('lk--seg5')),'Segment 5\'s look');
 assert.ok(await page.locator('.lk-mute').isVisible(),'the sound button, bottom left');
 assert.ok(await page.locator('.lk-fs').isVisible(),'the full-screen button');
 assert.equal(await page.locator('.lk-prev').isDisabled(),true,'no previous part on the opening');
 assert.ok(await page.locator('.lk-body .s1 .stage').isVisible());
 assert.equal(await page.locator('.s1 [data-lk-instr]').isVisible(),false,'no question while the narrator speaks');
 assert.equal(await page.evaluate(()=>askAgain._debug.lesson.timer.running),false,'the timer waits for the first question');
 // The opening scene (Segment 5's): the narrator alone in the middle while she
 // speaks (the bus picture waits until she has finished), her words in a caption
 // under her one sentence at a time; Start.
 assert.ok(await page.locator('.lk-open .lk-open__guide .actor--narrator').isVisible(),'the narrator stands in the opening scene');
 assert.match(await page.locator('.lk-open__pic > img').getAttribute('src'),/bus-conductor\/scene(-frame)?\.(png|webp)$/,'the bus waits in the scene');
 assert.equal(await page.locator('.lk-open__pic').isVisible(),false,'only the narrator while she speaks');
 assert.ok(await page.evaluate(()=>{const n=document.querySelector('.lk-open__guide').getBoundingClientRect(),w=document.querySelector('.lk-open__words').getBoundingClientRect();const mid=(n.left+n.right)/2;return w.left<mid&&mid<w.right&&w.top>n.top+n.height/2;}),'her words in a caption under her');
 assert.ok((await page.locator('.lk-open__words').textContent()).startsWith('In our everyday lives, we often face situations'));
 assert.ok(await page.evaluate(()=>document.querySelector('.lk-open__words').classList.contains('is-sentence')));
 assert.equal(await page.evaluate(()=>[...document.querySelectorAll('.lk-open__words .lk-w')].filter(w=>getComputedStyle(w).display!=='none').map(w=>w.textContent).join(' ')),'In our everyday lives, we often face situations where we struggle to understand what others are saying.','one sentence at a time');
 assert.equal(await page.evaluate(()=>[...document.querySelectorAll('[data-ref="gate"],[data-ref="start"]')].filter(e=>!e.hidden).length),0,'no Tap to listen or Start inside the stage');

 await page.evaluate(()=>{
  window.idleEyes=[];const n=askAgain._debug.narrator;
  const watch=()=>{idleEyes.push(n.element.dataset.eyes);if(!n.destroyed)requestAnimationFrame(watch)};watch();
 });
 await page.waitForFunction(()=>idleEyes.includes('closed'));
 assert.equal(await page.evaluate(()=>askAgain._debug.narrator.element.dataset.mouth),'X');
 assert.ok(await page.evaluate(()=>idleEyes.includes('half')));
 await page.click('.lk-start');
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

 // Her words follow her voice: the word being said is marked, and the mark moves on
 // (the opening's first part is one sentence since the script of 21 December 2026).
 await page.waitForFunction(()=>document.querySelectorAll('.lk-open__words .lk-w.is-said').length===1);
 const saidAt=()=>page.evaluate(()=>[...document.querySelectorAll('.lk-open__words .lk-w')].findIndex(w=>w.classList.contains('is-said')));
 const firstSaid=await saidAt();
 await page.waitForFunction((i)=>[...document.querySelectorAll('.lk-open__words .lk-w')].findIndex(w=>w.classList.contains('is-said'))>i,firstSaid,{timeout:5000});
 assert.ok(await saidAt()>firstSaid,'the marked word moves on with her voice');

 // Pause (header): the sound stops where it is and the pop-up opens; Resume
 // carries on from there (the line does not start again).
 assert.ok(await page.locator('.lk-listen').isEnabled());
 await page.click('.lk-pause');
 assert.ok(await page.locator('.lk-modal').isVisible());
 await page.waitForFunction(()=>askAgain._debug.narrator.audio.paused && askAgain._debug.narrator.element.dataset.mouth==='X');
 const pausedAt=await page.evaluate(()=>askAgain._debug.narrator.audio.currentTime);
 await page.waitForTimeout(400);
 assert.equal(await page.evaluate(()=>askAgain._debug.narrator.audio.paused),true,'nothing plays while paused');
 assert.ok(Math.abs(await page.evaluate(()=>askAgain._debug.narrator.audio.currentTime)-pausedAt)<0.05,'the voice stands still while paused');
 await page.click('.lk-modal button:has-text("Resume")');
 assert.equal(await page.locator('.lk-modal').isVisible(),false);
 await page.waitForFunction(()=>askAgain._debug.ui.currentClip==='intro-1' && !askAgain._debug.narrator.audio.paused);
 assert.ok(await page.evaluate(()=>askAgain._debug.narrator.audio.currentTime)>=pausedAt-0.05,'Resume carries on where it stopped');

 // Dev hooks for the dev menu: jump(id) and screen(), ids intro, 0, 1, 2, wrap.
 assert.equal(await page.evaluate(()=>askAgain.screen()),'intro');
 assert.equal(await page.evaluate(()=>askAgain.jump(1)),true);
 assert.equal(await page.evaluate(()=>askAgain.screen()),'1');
 assert.equal(await page.evaluate(()=>askAgain.getState().phase),'context');
 assert.equal(await page.evaluate(()=>askAgain.jump('nowhere')),false);
 // Back: the previous screen (the start of this situation, then the one before,
 // then the opening); only on the opening does it leave for the learning path.
 assert.equal(await page.locator('.lk-back').getAttribute('aria-label'),'Back');
 await page.click('.lk-back');
 assert.equal(await page.evaluate(()=>askAgain.screen()),'0','Back from a situation’s first screen: the situation before');
 await page.click('.lk-back');
 assert.equal(await page.evaluate(()=>askAgain.screen()),'intro','Back from the first situation: the opening');
 assert.match(page.url(),/index\.html/,'still in the stage');
 await page.evaluate(()=>askAgain.jump('intro'));
 assert.equal(await page.evaluate(()=>askAgain.screen()),'intro');

 await page.evaluate(()=>navigator.serviceWorker.ready);
 await page.reload();
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 await context.setOffline(true);await page.reload();
 await page.evaluate(()=>askAgain._debug.narrator.ready);
 await page.click('.lk-start');
 await page.waitForFunction(()=>askAgain._debug.narrator.element.dataset.mouth!=='X');
 await page.evaluate(()=>askAgain.destroy());
 assert.ok(await page.evaluate(()=>askAgain._debug.narrator.destroyed && askAgain._debug.narrator.audio.paused));
 await context.setOffline(false);

 // The stage timer: ?limit=<seconds> (dev). It starts at the first question; at 0
 // "Time is up" restarts the whole stage.
 const timed=await (await browser.newContext({viewport:{width:1280,height:720}})).newPage();
 timed.on('pageerror',e=>errors.push(e.message));
 await timed.goto(new URL('index.html?limit=3&narrator=drawn', BASE).href);
 await timed.waitForFunction(()=>window.askAgain);
 await timed.evaluate(()=>askAgain._debug.narrator.ready);
 await timed.click('.lk-start'); // the tap sound needs
 assert.equal(await timed.locator('.lk-timer__text').textContent(),'0:03');
 await timed.evaluate(()=>askAgain.jump(0));
 await timed.waitForFunction(()=>askAgain.getState().phase==='decision',null,{timeout:45000});
 assert.ok(await timed.evaluate(()=>askAgain._debug.lesson.timer.running));
 await timed.locator('.lk-modal h2:has-text("Time is up")').waitFor({timeout:8000});
 await timed.click('.lk-modal button:has-text("Start again")');
 await timed.waitForFunction(()=>askAgain.getState().phase==='intro' && !askAgain._debug.lesson.timer.running);
 assert.equal(await timed.locator('.lk-timer__text').textContent(),'0:03');
 await timed.waitForFunction(()=>askAgain._debug.ui.currentClip==='intro-1');

 // Arriving from the learning path (its Start was the tap, so no Start here): her
 // opening waits for her pictures and her lips move with it (21 December 2026:
 // it played before them, as plain sound, her mouth shut for all 16 seconds).
 // The header says "Teaching" (mode learn) while she tells, "Practise" at the question.
 const arrive=await (await browser.newContext({viewport:{width:1280,height:720}})).newPage();
 arrive.on('pageerror',e=>errors.push(e.message));
 await arrive.goto(new URL('path.html?dev=0', BASE).href,{waitUntil:'networkidle'});
 await arrive.getByRole('button',{name:/^start/i}).first().click();
 await arrive.waitForURL(/index\.html/);
 await arrive.waitForFunction(()=>window.askAgain?._debug.ui.currentClip==='intro-1' && askAgain._debug.ui.playing);
 // (here the filmed narrator, as a learner gets her: she talks in her video while the opening plays)
 const shapes=await arrive.evaluate(()=>new Promise(done=>{const seen=new Set();const n=document.querySelector('.narrator');const v=askAgain._debug.narrator.video,from=v?.currentTime;const t=setInterval(()=>seen.add(n.dataset.mouth),30);setTimeout(()=>{clearInterval(t);done({filmed:!!v,moved:v?Math.abs(v.currentTime-from):0,seen:[...seen]});},3000);}));
 assert.ok(shapes.filmed?shapes.seen.includes('talk')&&shapes.moved>1.5:shapes.seen.length>=3,`she talks while the opening plays (${JSON.stringify(shapes)})`);
 assert.equal(await arrive.evaluate(()=>document.querySelector('.lk-mode').dataset.mode),'learn');
 await arrive.evaluate(()=>askAgain.jump(0));
 await arrive.waitForFunction(()=>askAgain.getState().phase==='decision',null,{timeout:45000});
 assert.equal(await arrive.evaluate(()=>document.querySelector('.lk-mode').dataset.mode),'practise');
 assert.match(await arrive.locator('.lk-mode').textContent(),/Practise.*Your turn/);

 assert.deepEqual(errors,[]);
 console.log('PASS: Segment 5’s look, opening with the narrator beside the bus, her words marked as she says them, illustrated layers, idle blink sequence, audio-clock lip sync, one audio channel, hidden-tab pause, Pause/Resume carries on, Back to the previous screen, dev hooks, offline reload/audio, destruction, stage timer and Time is up, lip sync when arriving from the learning path, the Learn / Practise label, no page errors');
}finally{await browser.close();}

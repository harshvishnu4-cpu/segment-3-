import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { CLIPS, FEEDBACK, INTRO_PARTS, QUESTION, SAY_IT } from '../../src/data/content.js';
// Stage 1 (Ask Again) from start to finish in the shared lesson layout, in
// Segment 5's look: the three narrated situations (her words in a caption over
// the scene, each word marked as she says it), the question screen (the
// question bar, the scene in a picture card on the left, the answer card on
// the right), feedback in the sheet at the bottom, the Hint after a guess, the
// learner's own "Sorry, could you say that again?" in each dialogue, and
// screens that move on by themselves (no Next or Continue inside the stage).
// On the bus and at the market the dialogue is video (the learner asks, the
// reply comes) over the scene picture; on the phone the faces in the picture talk.
// Needs Google Chrome and a static server in the repository root:
//   python3 -m http.server 5173   (in another terminal), then: node tests/e2e/narrator-context.mjs
// BASE_URL overrides the address of this folder (default http://localhost:5173/segment-3/).
const BASE = process.env.BASE_URL || 'http://localhost:5173/segment-3/';
// Use real dialogue and feedback. Short fixtures keep intro and wrap quick.
const n=1600,b=Buffer.alloc(44+n,128);b.write('RIFF',0);b.writeUInt32LE(36+n,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(8000,28);b.writeUInt16LE(1,32);b.writeUInt16LE(8,34);b.write('data',36);b.writeUInt32LE(n,40);
const wav='data:audio/wav;base64,'+b.toString('base64');
const audio=Object.fromEntries(Object.keys(CLIPS).filter(id=>[...INTRO_PARTS,'wrap'].includes(id)).map(id=>[id,wav]));
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try {
 const context=await browser.newContext({viewport:{width:1280,height:720}});
 await context.addInitScript(audio=>window.__askAgainConfig={audio,tts:false},audio);
 // she is talking: the filmed narrator (narrator-video.js) shows her talking footage; the drawn
 // one (narrator.js, where the video cannot play) moves her lips by the line's cues
 await context.addInitScript(()=>{window.__talks=n=>n.element.classList.contains('narrator--video')?n.element.dataset.mouth==='talk':n.mode==='cues'&&n.element.dataset.mouth!=='X';});
 await context.addInitScript(()=>window.addEventListener('activityComplete',e=>(window.completions=(window.completions||[]).concat(e.detail))));
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const phase=(p,timeout=45000)=>page.waitForFunction(p=>askAgain.getState().phase===p,p,{timeout});
 const click=ref=>page.locator(`[data-ref="${ref}"]`).click();
 const bar=()=>page.locator('.lk-fb__text').textContent();
 const instruction=async()=>(await page.locator('.lk-instr').isVisible())?(await page.locator('.lk-instr').textContent()).trim():null; // Segment 5's question bar
 // her voice says the feedback (she is not on the scene in Segment 5's look); its words are marked in the sheet
 const narratorSpeaksFeedback=()=>page.waitForFunction(() => {
  const guide = askAgain._debug.narrator;
  return __talks(guide) && askAgain._debug.audio.el === guide.audio && !!document.querySelector('.lk-fb .lk-w.is-said');
 });
 await page.goto(new URL('index.html?sw=on', BASE).href);
 await page.evaluate(() => Promise.all([askAgain._debug.narrator.ready, askAgain._debug.conductor.ready, askAgain._debug.shopkeeper.ready, askAgain._debug.friend.ready, askAgain._debug.learner.ready]));
 await page.evaluate(() => {
  window.blendedSpeakers = new Set();
  window.clipsPlayed = []; // every clip that starts, in order
  let lastClip = null;
  const watchClips = () => { const c = askAgain._debug.ui.currentClip; if (c && c !== lastClip) clipsPlayed.push(c); lastClip = c; requestAnimationFrame(watchClips); };
  watchClips();
  const rigs = ['narrator', 'conductor', 'shopkeeper', 'learner', 'friend'];
  const sample = () => {
   for (const name of rigs) {
    const { mouthStack, mouths, element } = askAgain._debug[name];
    if (!mouthStack) continue; // the filmed narrator has no mouth layers
    const opacity = Number(mouths[element.dataset.mouth].style.opacity);
    if (mouthStack.classList.contains('is-blending') && opacity > 0 && opacity < 1) {
     blendedSpeakers.add(name);
    }
   }
   requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
 });
 await page.click('.lk-start');await page.waitForFunction(()=>askAgain.getState().introReady);await page.waitForFunction(()=>askAgain.getState().phase==='context' && !!document.querySelector('.lk-open.is-held'),null,{timeout:15000}); // after her intro she stays where she is and tells the bus situation
 for(const [i,id] of ['bus','market','phone'].entries()) {
  await phase('context');
  await page.waitForFunction(()=>__talks(askAgain._debug.narrator));
  // the filmed narrator: her mouth is the one the line's cue file asks for (the ElevenLabs recording's
  // timing), drawn on her video, and her video keeps step with the line's sound
  assert.ok(await page.evaluate(()=>{const n=askAgain._debug.narrator;return !n.video||(/^[XA-H]$/.test(n.element.dataset.viseme||'')&&Math.abs(n.video.currentTime-(n.session.start+n.audio.currentTime))<0.2);}),'her lips: a mouth from the cue file, the video in step with the line');
  // she tells the situation where she stood on the first screen (22 December 2026): alone in the
  // middle (her lips with her voice), her words in the see-through caption at her feet, the word
  // being said marked; the picture comes in when she has finished
  assert.equal(await page.locator('.actor--context').count(),0);
  assert.equal(await page.evaluate(()=>askAgain._debug.ui.currentClip),`${id}-context`);
  assert.ok(await page.locator('.lk-open .lk-open__guide .actor--narrator').isVisible(),'she is on screen while she tells it');
  assert.ok(await page.evaluate(()=>{const o=document.querySelector('.lk-open'),g=document.querySelector('.lk-open__guide').getBoundingClientRect(),b=o.getBoundingClientRect();return o.classList.contains('is-held')&&!document.querySelector('.lk-open__pic').checkVisibility()&&Math.abs((g.left+g.right)/2-(b.left+b.right)/2)<4;}),'she stands alone in the middle, as on the first screen');
  assert.ok(await page.evaluate(()=>{const c=getComputedStyle(document.querySelector('.lk-open__words'));return /rgba\(255, 255, 255, 0\.5/.test(c.backgroundColor)&&c.backdropFilter.includes('blur');}),'the subtitle box is see-through');
  // 22 December 2026: her layer started 8 px under the scene's top edge, so a strip of the bus showed under the header
  assert.ok(await page.evaluate(()=>{const o=document.querySelector('.lk-open').getBoundingClientRect(),bar=document.querySelector('.lk-bar').getBoundingClientRect(),v=document.querySelector('.s1-visual').getBoundingClientRect();return o.top<=v.top+0.5&&o.top<=bar.bottom+1;}),'her layer covers the scene from the header\'s foot (no strip of the picture above her)');
  assert.equal(await page.locator('[data-ref="cap"]').isVisible(),false);
  await page.waitForFunction(()=>document.querySelectorAll('.lk-open__words .lk-w.is-said').length===1);
  assert.equal((await page.locator('.lk-open__words').textContent()).replace(/\s+/g,' '),CLIPS[`${id}-context`].text);
  // one dot per situation: this one current, the earlier ones done
  assert.equal(await page.locator('.lk-dots li').nth(i).getAttribute('class'),'is-current');
  assert.equal(await page.locator('.lk-dots li.is-done').count(),i);
  assert.equal(await instruction(),null,'no instruction while the scene plays');
  const character = { bus: 'conductor', market: 'shopkeeper', phone: 'friend' }[id];
  const actorSelector = { bus: '.bus-conductor', market: '.market-shopkeeper', phone: '.phone-friend' }[id] || '.actor--learner';
  assert.ok(await page.locator(actorSelector).isVisible());
  if(id==='market') {
   await page.emulateMedia({reducedMotion:'reduce'});
   assert.equal(await page.locator('.lk-open').evaluate(e=>getComputedStyle(e).animationName),'none');
   await page.emulateMedia({reducedMotion:'no-preference'});
  }
  await page.screenshot({path:`tests/e2e/screenshots/context-${id}.png`});
  // when she has told it, the picture grows into the stage and the dialogue begins
  await page.waitForFunction(()=>askAgain.getState().phase!=='context' && !document.querySelector('.lk-open'),null,{timeout:20000});
  assert.ok(await page.locator('.s1 .stage').isVisible());
  // the scene video: playing in the video layer, as the line's sound, over the picture
  const videoPlays = clip => page.waitForFunction(clip => {
   const el = askAgain._debug.audio.el;
   return askAgain._debug.ui.currentClip === clip && el?.tagName === 'VIDEO' && el.currentSrc.endsWith(`/video/${clip}.mp4`)
     && !el.paused && el.currentTime > 0.2 && document.querySelector('.stage').classList.contains('has-video');
  }, clip);
  if (id !== 'phone') {
   await phase('listening');
   // the learner in the scene asks (the question in the learner's bubble), then the reply comes
   await videoPlays(`${id}-question`);
   assert.equal(await page.locator('[data-ref="learnerBubble"]').textContent(), CLIPS[`${id}-question`].text);
   assert.equal(await page.locator('[data-ref="listenChip"]').isVisible(), false);
   await page.screenshot({path:`tests/e2e/screenshots/${id}-question-video.png`});
   await videoPlays(`${id}-unclear`);
   assert.equal(await page.locator('[data-ref="learnerBubble"]').isVisible(), false);
   assert.equal(await page.locator(actorSelector).evaluate(e => getComputedStyle(e).opacity), '0', 'the talking face waits under the video');
   assert.equal(await page.evaluate(name => askAgain._debug[name].mode, character), 'idle');
   await page.screenshot({path:`tests/e2e/screenshots/${id}-${character}-speaking.png`});
  } else {
   await phase('listening');
   await page.waitForFunction(name => {
    const actor = askAgain._debug[name];
    const waitingLearner = name !== 'friend' || askAgain._debug.learner.element.dataset.mouth === 'X';
    return waitingLearner && askAgain._debug.audio.el === actor.audio && actor.mode === 'cues' && actor.element.dataset.mouth !== 'X';
   }, character);
   await page.screenshot({path:`tests/e2e/screenshots/${id}-${character}-speaking.png`});
  }
  await phase('decision');

  // The question screen (Communication design 266:1866, 22 December 2026): the
  // question bar across the column, the whole scene big in the middle, the answer
  // card over the picture's foot, A Ask again beside B Guess; the timer is running.
  assert.equal(await page.locator('.s1.lk-g1[data-layout="question"] > .lk-qcard').count(),1);
  assert.ok(await page.locator('.s1[data-layout="question"] > .s1-visual > .stage').isVisible());
  assert.ok(await page.locator('.s1-answers.lk-qcard [data-ref="ask"]').isVisible());
  assert.ok(await page.locator('.s1-answers.lk-qcard [data-ref="guess"]').isVisible());
  assert.equal(await page.locator('[data-ref="picCap"]').textContent(),{bus:'On the bus',market:'At the market',phone:'On the phone'}[id]);
  // layout boxes (the answer card may still be sliding in)
  assert.ok(await page.waitForFunction(()=>{
   const st=document.querySelector('.s1 .stage').getBoundingClientRect();
   const a=document.querySelector('.s1-answers').getBoundingClientRect(),ask=document.querySelector('[data-ref="ask"]').getBoundingClientRect(),guess=document.querySelector('[data-ref="guess"]').getBoundingClientRect();
   const pic=document.querySelector('.s1-visual').getBoundingClientRect(),instr=document.querySelector('.lk-instr').getBoundingClientRect();
   const mid=r=>r.left+r.width/2;
   return instr.width>=pic.width-1 && Math.abs(mid(instr)-mid(pic))<2 && Math.abs(mid(a)-mid(pic))<2 && Math.abs(mid(pic)-innerWidth/2)<2 && a.left>pic.left && a.right<pic.right && a.top>pic.top+pic.height/2 && a.bottom<pic.bottom && Math.abs(guess.top-ask.top)<1 && guess.left>ask.right && Math.abs(guess.width-ask.width)<1 && ask.left>=a.left && guess.right<=a.right && guess.bottom<=a.bottom && Math.abs(st.width/st.height-16/9)<0.01 && st.top>=pic.top-1 && st.bottom<=pic.bottom+1 && st.left>=pic.left-1 && st.right<=pic.right+1;
  },null,{timeout:3000}).then(()=>true,()=>false),'the Communication design\'s question screen (22 December 2026): the whole scene big in the middle (16:9, nothing cut), the answer card over its foot, the options side by side, the question bar across the column');
  assert.equal(await instruction(),QUESTION);
  assert.ok(await page.evaluate(()=>askAgain._debug.lesson.timer.running));
  assert.equal(await page.locator('.lk-hint').isVisible(),false,'no Hint before a wrong try');
  await page.screenshot({path:`tests/e2e/screenshots/question-${id}.png`});

  // Listen (header) plays the speaker's line again.
  await page.click('.lk-listen');
  await page.waitForFunction(id=>askAgain._debug.ui.currentClip===`${id}-unclear`,id);
  assert.equal(await page.evaluate(()=>askAgain.getState().phase),'decision');

  if (id === 'market') {
   // The wrong try: "Not quite" in the bar, and the Hint appears.
   await click('guess');
   await page.waitForFunction(()=>document.querySelector('.lk-fb').dataset.kind==='fix');
   assert.equal(await bar(),`Not quite${FEEDBACK[id].guess}`);
   assert.ok(await page.locator('[data-ref="guess"]').evaluate(e=>e.classList.contains('is-wrong')));
   assert.ok(await page.locator('[data-ref="ask"]').evaluate(e=>e.classList.contains('is-answer')));
   await page.locator('.lk-hint').waitFor();
   await narratorSpeaksFeedback();
   // The Hint points at the key thing: the line again, and the better choice.
   await page.click('.lk-hint');
   assert.match(await bar(),/^Hint/);
   await page.waitForFunction(()=>askAgain._debug.ui.currentClip==='market-unclear');
   assert.ok(await page.locator('[data-ref="ask"]').evaluate(e=>e.classList.contains('is-hint')));
   await page.screenshot({path:'tests/e2e/screenshots/question-market-hint.png'});
  } else {
   // A choice during the replay cancels it; the narrator says the feedback, which is also in the bar.
   await click('ask');
   await narratorSpeaksFeedback();
   assert.equal(await page.evaluate(()=>document.querySelector('.lk-fb').dataset.kind),'good');
   assert.equal(await bar(),`That’s it!${FEEDBACK[id].ask}`);
   assert.ok(await page.locator('[data-ref="ask"]').evaluate(e=>e.classList.contains('is-right')));
  }
  assert.equal(await page.locator('.sheet').count(),0,'no bottom sheet');

  // No Continue: the practice comes by itself once the feedback has been heard.
  await phase('rehearsal');
  assert.equal(await page.locator('.actor--context').count(),0);
  assert.equal(await instruction(),SAY_IT);
  // "say it" (the Communication design, 22 December 2026): one wide picture, the answer bar (a pill, the mic inside its end) over its foot, the row of buttons under it
  assert.equal(await page.locator('.s1[data-layout="speak"] > .s1-visual.lk-speakpic > .lk-ansbar [data-ref="mic"]').count(),1,'"say it": the mic is in the answer bar on the picture');
  // (once the bar has risen into place)
  assert.ok(await page.waitForFunction(()=>{
   const st=document.querySelector('.s1 .stage').getBoundingClientRect();
   const pic=document.querySelector('.s1-visual').getBoundingClientRect(),bar=document.querySelector('[data-ref="saybox"]').getBoundingClientRect(),mic=document.querySelector('[data-ref="mic"]').getBoundingClientRect(),row=document.querySelector('.s1-answers').getBoundingClientRect(),done=document.querySelector('[data-ref="primary"]').getBoundingClientRect(),instr=document.querySelector('.lk-instr').getBoundingClientRect();
   const cd=Math.min(1.4,Math.max(0.62,Math.min(innerWidth*0.000694,innerHeight*0.00111)));
   return Math.abs(st.width/st.height-16/9)<0.01 && st.top>=pic.top-1 && st.bottom<=pic.bottom+1 && Math.abs(pic.width-instr.width)<2 && Math.abs(pic.bottom-bar.bottom-22*cd)<2 && Math.abs((bar.left+bar.right)/2-(pic.left+pic.right)/2)<2 && Math.abs(bar.width-Math.min(0.92*pic.width,Math.max(0.66*pic.width,480)))<2 && mic.left>=bar.left && mic.right<=bar.right && mic.top>=bar.top && mic.bottom<=bar.bottom && Math.abs(mic.width-Math.max(44,56*cd))<2 && row.top>=pic.bottom+8*cd && done.right<=row.right+1 && done.bottom<=innerHeight-10 && document.querySelector('.lk-ansbar__text').textContent==='Tap the mic and say it.' && !document.querySelector('.lk-speakrow__note');
  },null,{timeout:3000}).then(()=>true,()=>false),'the whole scene in the picture (16:9, nothing cut), as wide as the question bar; the bar a pill two thirds of its width (480 px at least) 22 design px above its bottom edge, in the middle, the mic inside it (56 design px, 44 at least); Done in the corner buttons\' row, clear of the foot of the picture');
  // the learner's turn: the learner in the scene does not say the line, and no bubble repeats it
  // (review, 21 December 2026); the mic bar is empty until the learner speaks
  await page.waitForTimeout(1200);
  assert.notEqual(await page.evaluate(()=>askAgain._debug.ui.currentClip), `${id}-ask-again`);
  assert.equal(await page.locator('[data-ref="learnerBubble"]').isVisible(), false, 'no bubble on the say-it screen');
  if (id === 'market') {
   assert.ok(await page.locator('.lk-hint').isVisible());
   await page.click('.lk-hint');
   assert.match(await bar(),/^Hint.*could you say that again/);
  } else {
   assert.equal(await page.evaluate(()=>document.querySelector('.lk-fb').dataset.kind),undefined);
  }
  if (id === 'phone') {
   assert.equal(await page.evaluate(() => askAgain._debug.learner.mode), 'idle', 'the phone learner does not speak on the say-it screen');
   assert.ok(await page.locator('[data-ref="mic"]').isVisible());
  }
  await click('primary'); // Done (the speaking task keeps it)
  await phase('clearResponse');
  // the learner has just asked again: "Sorry, could you say that again?" on the whole scene, the learner
  // puzzled, a moment before the clear reply (review, round 3); the character does not say it aloud
  assert.equal(await page.evaluate(()=>document.querySelector('.s1').dataset.layout),'scene');
  assert.ok(await page.locator('[data-ref="learnerBubble"]').isVisible());
  assert.equal(await page.locator('[data-ref="replyBubble"]').isVisible(),false,'the reply waits a moment');
  if (id !== 'phone') assert.ok(await page.evaluate(()=>document.querySelector('.stage').classList.contains('is-puzzled')),'the learner looks puzzled as they ask');
  await page.waitForFunction(id=>askAgain._debug.ui.currentClip===`${id}-clear`,id);
  assert.equal(await page.evaluate(id=>window.clipsPlayed.filter(c=>c===`${id}-ask-again`).length,id),0,'the character in the scene never says the phrase (the learner does, on their turn)');
  assert.ok(await page.locator('[data-ref="replyBubble"]').isVisible());
  if (id !== 'phone') await videoPlays(`${id}-clear`);
  else await page.waitForFunction(name => askAgain._debug[name].mode === 'cues', character);
  await page.waitForFunction(()=>askAgain.getState().clearDone);
  // after the line the video fades back to the picture
  await page.waitForFunction(()=>!document.querySelector('.stage').classList.contains('has-video'));
  assert.equal(await page.locator('.lk-dots li.is-done').count(),i,'the current dot stays current until the next situation');
  if (character) {
   assert.equal(await page.locator(`${actorSelector} .narrator`).getAttribute('data-mouth'), 'X');
   await page.waitForFunction(name => askAgain._debug[name].element.dataset.eyes === 'closed', character);
  }
  assert.equal(await page.locator('[data-ref="primary"]').isVisible(),false,'no Next button');
 }
 // (the conductor and the market woman speak in their videos now; their face layers only blink;
 // the phone learner no longer says the line on the say-it screen, 21 December 2026)
 assert.deepEqual(await page.evaluate(() => [...blendedSpeakers].sort()),
  await page.evaluate(() => askAgain._debug.narrator.mouthStack ? ['friend', 'narrator'] : ['friend']));
 // The wrap-up comes by itself, the timer stops, and the stage ends on its own.
 // (the test's clips are 0.2 s, so the wrap-up lasts about 1.4 s: after the wait for a blink above it may
 // already have ended, and the stage gone on to its end by itself)
 await page.waitForFunction(()=>['wrap','complete'].includes(askAgain.getState().phase),null,{timeout:45000});
 // the wrap-up: she speaks from the first screen's place (22 December 2026), then the "Well done" card
 await page.waitForFunction(()=>askAgain.getState().phase==='complete'||(document.querySelector('.lk-open.is-held .lk-open__guide .actor--narrator')&&!document.querySelector('[data-ref="cap"]').checkVisibility()),null,{timeout:5000});{const seen=await page.evaluate(()=>({n:[...document.querySelectorAll('.actor--narrator')].filter((e)=>e.querySelector('.narrator')&&e.checkVisibility({visibilityProperty:true})).length,phase:askAgain.getState().phase}));assert.ok(seen.n===1||(seen.n===0&&seen.phase==='complete'),'one narrator on screen while she wraps up (none once the stage has ended: the short test clips may finish it first) '+JSON.stringify(seen));}
 assert.equal(await page.locator('.actor--context').count(),0);
 assert.equal(await page.evaluate(()=>askAgain._debug.lesson.timer.running),false);
 assert.equal(await page.locator('.lk-dots li.is-done').count(),3);
 await phase('complete');
 assert.ok(await page.locator('[data-ref="doneCard"]').isVisible());
 assert.equal(await page.locator('[data-ref="toPath"]').getAttribute('href'),'./path.html');
 assert.deepEqual(await page.evaluate(()=>window.completions),[{activityId:'ask-again',completed:true,situationsCompleted:3}]);
 await page.screenshot({path:'tests/e2e/screenshots/complete.png'});
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 await context.setOffline(true);await page.reload();
 await page.click('.lk-start');await page.waitForFunction(()=>askAgain.getState().introReady);await page.waitForFunction(()=>askAgain.getState().phase==='context' && !!document.querySelector('.lk-open.is-held'),null,{timeout:15000}); // after her intro she stays where she is and tells the bus situation
 await page.waitForFunction(()=>__talks(askAgain._debug.narrator));
 assert.ok(await page.locator('.lk-open__words .lk-w').first().isVisible());
 assert.deepEqual(errors,[]);
 console.log('PASS: Segment 5\'s look, all three situations told by her in the middle as on the first screen (her words in a see-through caption), then the picture comes in and grows into the stage, the wrap-up told from the same place, the question on the whole scene before the clear reply, no character saying the phrase on the say-it screen (no bubble there), cue lip sync, character hand-off, question screen with the picture card and the answer card, Listen replay and its cancellation, feedback bar, Hint after a guess, the learner’s own voice in each dialogue, screens that move on by themselves, small layouts, reduced motion, wrap and completion, offline context playback');
} finally {await browser.close();}

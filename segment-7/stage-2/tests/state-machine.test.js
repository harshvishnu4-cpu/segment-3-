// node --test stage-2/tests/state-machine.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { P, initialSession, transition, canReplaySlow, isTimed } from '../src/state-machine.js';
import { SCENES, TIMING, COPY, scaffolds } from '../src/scenes.js';

const go = (s, ...events) => events.reduce((acc, e) => transition(acc, typeof e === 'string' ? { type: e } : e), s);
const toScene = () => go(initialSession(), 'LISTEN', 'NARRATION_END', 'START', 'CONTINUE');
const toAsk = (s = toScene()) => go(s, 'PLAY_FAST', 'FAST_END');
const toCheck = (s = toAsk()) => go(s, 'ASK', 'MIC_GRANTED', 'RECORD_DONE', 'FEEDBACK_END', 'SLOW_END', 'CONTINUE');
const answer = (choice) => ({ type: 'ANSWER', choice });

test('opening: Start only after the narration', () => {
  let s = initialSession();
  assert.equal(go(s, 'START'), s);
  s = go(s, 'LISTEN');
  assert.equal(go(s, 'START'), s, 'not while it plays');
  s = go(s, 'NARRATION_END', 'START');
  assert.equal(s.phase, P.TEACH);
  s = go(s, 'CONTINUE');
  assert.equal(s.phase, P.FAST_READY);
  assert.equal(s.sceneIndex, 0);
});

test('fast plays once and cannot be replayed in the same attempt', () => {
  let s = go(toScene(), 'PLAY_FAST');
  assert.equal(s.phase, P.FAST_PLAYING);
  assert.equal(go(s, 'PLAY_FAST'), s, 'double tap');
  s = go(s, 'FAST_END');
  assert.equal(s.phase, P.ASK_READY);
  assert.equal(go(s, 'PLAY_FAST'), s, 'no replay after it ends');
  assert.equal(go(s, 'FAST_END'), s);
});

test('slow is locked until the learner asks or skips', () => {
  const s = toAsk();
  assert.equal(s.slowUnlocked, false);
  assert.equal(canReplaySlow(s), false);
  assert.equal(go(s, 'SLOW_END'), s);
  assert.equal(go(s, 'CONTINUE'), s);
  assert.equal(go(s, answer(5)), s, 'cannot answer before hearing it slowly');
});

test('ask by recording, by saying it aloud, and by skipping all unlock the slow version', () => {
  const rec = go(toAsk(), 'ASK', 'MIC_GRANTED', 'RECORD_DONE');
  assert.equal(rec.phase, P.ASK_FEEDBACK);
  assert.equal(rec.asked, 'recorded');
  const said = go(toAsk(), 'ASK', 'MIC_FAILED', 'SELF_ASKED');
  assert.equal(said.phase, P.ASK_FEEDBACK);
  assert.equal(said.asked, 'said');
  assert.equal(said.micStatus, 'unavailable');
  const skip = go(toAsk(), 'SKIP');
  assert.equal(skip.phase, P.SKIP_FEEDBACK);
  const skip2 = go(toAsk(), 'ASK', 'MIC_FAILED', 'SKIP');
  assert.equal(skip2.phase, P.SKIP_FEEDBACK);
  for (const s of [rec, said, skip, skip2]) {
    assert.equal(s.slowUnlocked, true);
    assert.equal(go(s, 'FEEDBACK_END').phase, P.SLOW_PLAYING);
  }
});

test('Cancel returns to Ask and does not count as asking', () => {
  const s = go(toAsk(), 'ASK', 'MIC_GRANTED', 'CANCEL');
  assert.equal(s.phase, P.ASK_READY);
  assert.equal(s.asked, null);
  assert.equal(s.slowUnlocked, false);
  assert.equal(go(toAsk(), 'ASK', 'CANCEL').phase, P.ASK_READY, 'cancel while the browser is asking');
});

test('check: correct first time', () => {
  let s = toCheck();
  assert.equal(s.phase, P.CHECK_READY);
  assert.equal(go(s, 'NEXT'), s, 'Next is not available yet');
  s = go(s, answer(5));
  assert.equal(s.phase, P.CORRECT_FEEDBACK);
  assert.deepEqual(s.completedScenes, ['chemist']);
  assert.equal(go(s, answer(3)), s, 'locked during feedback');
  s = go(s, 'FEEDBACK_END');
  assert.equal(s.phase, P.NEXT_READY);
  s = go(s, 'NEXT');
  assert.equal(s.sceneIndex, 1);
  assert.equal(s.phase, P.FAST_READY);
  assert.equal(s.fastPlayed, false);
});

test('check: one wrong gives a hint, a second wrong explains, and Next always opens', () => {
  let s = go(toCheck(), answer(3));
  assert.equal(s.phase, P.WRONG_HINT);
  assert.equal(s.result, null, 'the answer is not revealed');
  assert.equal(go(s, answer(5)), s, 'locked while the hint plays');
  s = go(s, 'FEEDBACK_END');
  assert.equal(s.phase, P.CHECK_READY);
  assert.equal(canReplaySlow(s), true, 'slow can be replayed after a wrong answer');
  assert.equal(go(s, answer(3)), s, 'the same wrong answer again');
  s = go(s, answer(7));
  assert.equal(s.phase, P.FINAL_EXPLANATION);
  assert.equal(s.result, 'explained');
  assert.deepEqual(s.completedScenes, ['chemist'], 'counted once, with the explanation');
  s = go(s, 'FEEDBACK_END', 'NEXT');
  assert.equal(s.sceneIndex, 1);
  assert.equal(s.wrongCount, 0);
});

test('timeout restarts only this place and keeps earlier dots', () => {
  let s = go(toCheck(), answer(5), 'FEEDBACK_END', 'NEXT'); // now on the bus
  s = go(s, 'PLAY_FAST', 'FAST_END', 'SKIP', 'FEEDBACK_END', 'SLOW_END', 'CONTINUE', answer(12), 'FEEDBACK_END');
  assert.equal(s.wrongCount, 1);
  const before = s.attemptId;
  s = go(s, 'TIMEOUT');
  assert.equal(s.phase, P.TIMEOUT);
  assert.equal(s.attemptId, before + 1);
  s = go(s, 'RESTART_SCENE');
  assert.equal(s.phase, P.FAST_READY);
  assert.equal(s.sceneIndex, 1);
  assert.equal(s.wrongCount, 0);
  assert.equal(s.fastPlayed, false, 'fast may play again in a new attempt');
  assert.equal(s.slowUnlocked, false);
  assert.deepEqual(s.completedScenes, ['chemist']);
});

test('a finished place cannot time out, and nothing times out before the first place', () => {
  const done = go(toCheck(), answer(5));
  assert.equal(isTimed(done), false);
  assert.equal(go(done, 'TIMEOUT'), done);
  const intro = initialSession();
  assert.equal(go(intro, 'TIMEOUT'), intro);
});

test('a callback from an earlier attempt is ignored', () => {
  let s = go(toScene(), 'PLAY_FAST');
  const old = s.attemptId;
  s = go(s, 'TIMEOUT', 'RESTART_SCENE', 'PLAY_FAST');
  const stale = transition(s, { type: 'FAST_END', attemptId: old });
  assert.equal(stale, s, 'the old clip ending does nothing');
  assert.equal(transition(s, { type: 'FAST_END', attemptId: s.attemptId }).phase, P.ASK_READY);
});

test('all four places, then complete; replay starts over', () => {
  let s = toScene();
  for (const sc of SCENES) {
    assert.equal(SCENES[s.sceneIndex].id, sc.id);
    s = go(toCheck(toAsk(s)), answer(sc.correct), 'FEEDBACK_END', 'NEXT');
  }
  assert.equal(s.phase, P.COMPLETE);
  assert.deepEqual(s.completedScenes, ['chemist', 'bus', 'bank', 'railway']);
  s = go(s, 'REPLAY');
  assert.equal(s.phase, P.INTRO);
  assert.deepEqual(s.completedScenes, []);
});

test('content matches the brief', () => {
  assert.deepEqual(SCENES.map((s) => s.correct), [5, 21, 4, 3]);
  assert.deepEqual(SCENES.map((s) => s.options), [[3, 5, 7], [12, 21, 31], [4, 14, 40], [3, 4, 13]]);
  assert.equal(SCENES[0].fast.text, "Take one after breakfast and one after dinner, for five days, and come back if the fever doesn't go.");
  assert.equal(SCENES[0].slow.text, 'One after breakfast. One after dinner. For five days.');
  assert.equal(SCENES[1].fast.text, "This bus doesn't go to the station, get down at the next stop and take twenty-one from the other side.");
  assert.equal(SCENES[1].slow.text, 'Get down at the next stop. Take bus twenty-one.');
  assert.equal(SCENES[2].fast.text, 'Fill this slip, sign at the back, and stand in line at counter four.');
  assert.equal(SCENES[2].slow.text, 'Fill the slip. Sign at the back. Go to counter four.');
  assert.equal(SCENES[3].fast.text, "Train's on platform three at four-forty, take the bridge.");
  assert.equal(SCENES[3].slow.text, 'Platform three. Four-forty. Take the bridge.');
  assert.equal(SCENES[1].wrongFeedback[12].text, 'Not 12. The numbers are swapped. Listen again.');
  assert.equal(SCENES[1].wrongFeedback[31].text, "Listen for 'twenty-one'.");
  assert.equal(SCENES[3].wrongFeedback[4].text, 'Four-forty is the time. Which platform?');
  assert.equal(SCENES[3].wrongFeedback[13].text, 'Three, not thirteen. Listen again.');
  assert.deepEqual(SCENES.map((s) => scaffolds(s)[2]), ['Sorry, how many days?', 'Sorry, which bus?', 'Sorry, which counter?', 'Sorry, which platform?']);
  for (const s of SCENES) for (const o of s.options) if (o !== s.correct) assert.ok(s.wrongFeedback[o], `${s.id} ${o}`);
});

test('each place has a hint that does not give the answer away; the stage timer is 1.5 x 10 minutes', () => {
  const answer = { chemist: /five|\b5\b/i, bus: /twenty-one|\b21\b/i, bank: /\bfour\b|\b4\b/i, railway: /\bthree\b|\b3\b/i };
  for (const s of SCENES) {
    assert.ok(s.hint && s.hint.length > 10, `${s.id} has a hint`);
    assert.doesNotMatch(s.hint, answer[s.id], `${s.id} hint gives the answer`);
  }
  assert.equal(TIMING.stageLimitS, 15 * 60);
  for (const s of SCENES) assert.match(COPY.check(s), new RegExp(`^${s.question.replace('?', '\\?')} `));
});

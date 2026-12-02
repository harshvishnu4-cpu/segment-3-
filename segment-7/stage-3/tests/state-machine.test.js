// node --test stage-3/tests/state-machine.test.js   (inside segment-7)
import test from 'node:test';
import assert from 'node:assert/strict';
import { P, initialSession, transition, isTimed, retryOffered } from '../src/state-machine.js';
import { CALLS, checkFeedback, FEEDBACK } from '../src/calls.js';
import { createDeadline, createStopwatch } from '../src/timer.js';

const run = (s, ...events) => events.reduce((acc, e) => transition(acc, typeof e === 'string' ? { type: e } : e), s);
const toSetup = () => run(initialSession(), 'LISTEN', 'NARRATION_END', 'START', 'CONTINUE');
const gap = (status = 'recorded') => ({ type: 'GAP_END', status });
const oneCall = (s, g1 = 'recorded', g2 = 'recorded') => run(s, 'START_CALL', { type: 'MIC_RESULT', granted: true }, 'SPEAKER_END', gap(g1), 'SPEAKER_END', gap(g2), 'SPEAKER_END', 'OWN_DONE', 'MODEL_DONE');

test('opening: narration must finish before Start, then the teaching card, then the first call', () => {
  let s = initialSession();
  assert.equal(transition(s, { type: 'START' }), s);
  s = run(s, 'LISTEN');
  assert.equal(s.intro, 'playing');
  assert.equal(transition(s, { type: 'START' }), s);
  s = run(s, 'NARRATION_END', 'START');
  assert.equal(s.phase, P.TEACH);
  s = run(s, 'CONTINUE');
  assert.equal(s.phase, P.SETUP);
  assert.equal(s.callIndex, 0);
});

test('a call runs opening, gap 1, reply, gap 2, confirmation, your call, the model, self-check, in that order', () => {
  let s = toSetup();
  const seen = [s.phase];
  for (const e of ['START_CALL', { type: 'MIC_RESULT', granted: true }, 'SPEAKER_END', gap(), 'SPEAKER_END', gap(), 'SPEAKER_END', 'OWN_DONE', 'MODEL_DONE']) {
    s = run(s, e);
    seen.push(s.phase);
  }
  assert.deepEqual(seen, [P.SETUP, P.PERMISSION, P.OPENING, P.GAP_1, P.REPLY, P.GAP_2, P.CONFIRMATION, P.REVIEW_OWN, P.REVIEW_MODEL, P.SELF_CHECK]);
  assert.deepEqual(s.gaps, ['recorded', 'recorded']);
});

test('permission is asked once: later calls go straight from Start call to the opening', () => {
  let s = run(oneCall(toSetup()), 'NEXT');
  assert.equal(s.phase, P.SETUP);
  assert.equal(s.callIndex, 1);
  s = run(s, 'START_CALL');
  assert.equal(s.phase, P.OPENING);
  // without a microphone the same is true
  let t = run(toSetup(), 'START_CALL', { type: 'MIC_RESULT', granted: false });
  assert.equal(t.micStatus, 'unavailable');
  t = run(t, 'SPEAKER_END', gap('unavailable'), 'SPEAKER_END', gap('unavailable'), 'SPEAKER_END', 'OWN_DONE', 'MODEL_DONE', 'NEXT', 'START_CALL');
  assert.equal(t.phase, P.OPENING);
});

test('events out of order, repeated, or from an old attempt change nothing', () => {
  const s = run(toSetup(), 'START_CALL', { type: 'MIC_RESULT', granted: true });
  assert.equal(s.phase, P.OPENING);
  for (const e of ['GAP_END', 'OWN_DONE', 'MODEL_DONE', 'NEXT', 'RETRY', 'START_CALL', 'CONTINUE', 'RESTART_CALL']) assert.equal(transition(s, { type: e }), s, e);
  assert.equal(transition(s, { type: 'SPEAKER_END', attemptId: s.attemptId - 1 }), s);
  const g = run(s, 'SPEAKER_END');
  const once = transition(g, gap());
  assert.equal(once.phase, P.REPLY);
  assert.equal(transition(once, gap()), once); // a second "gap ended" does not skip the reply
});

test('a silent gap is remembered; other statuses are not treated as silence', () => {
  let s = oneCall(toSetup(), 'silent', 'recorded');
  assert.equal(s.observedSilence, true);
  s = oneCall(toSetup(), 'unavailable', 'error');
  assert.equal(s.observedSilence, false);
  s = run(toSetup(), 'START_CALL', { type: 'MIC_RESULT', granted: true }, 'SPEAKER_END', { type: 'GAP_END', status: 'nonsense' });
  assert.deepEqual(s.gaps, ['error', null]);
});

test('self-check: boxes toggle, nothing is needed for Next, and Next marks the call done', () => {
  let s = oneCall(toSetup());
  assert.deepEqual(s.selfCheck, [false, false, false]);
  assert.deepEqual(s.completedCalls, []);
  s = run(s, { type: 'TICK', index: 2 }, { type: 'TICK', index: 0 }, { type: 'TICK', index: 0 });
  assert.deepEqual(s.selfCheck, [false, false, true]);
  assert.equal(transition(s, { type: 'TICK', index: 7 }), s);
  const n = run(oneCall(toSetup()), 'NEXT'); // no boxes ticked
  assert.deepEqual(n.completedCalls, ['clinic']);
  assert.deepEqual(n.selfCheck, [false, false, false]);
});

test('one voluntary retry per call: it restarts that call, clears the attempt, and is not offered again', () => {
  let s = run(oneCall(toSetup(), 'silent'), { type: 'TICK', index: 1 });
  assert.equal(retryOffered(s), true);
  const before = s.attemptId;
  s = run(s, 'RETRY');
  assert.equal(s.phase, P.SETUP);
  assert.equal(s.callIndex, 0);
  assert.equal(s.attemptId, before + 1);
  assert.deepEqual([s.gaps, s.selfCheck, s.observedSilence], [[null, null], [false, false, false], false]);
  assert.deepEqual(s.completedCalls, []);
  s = oneCall(s);
  assert.equal(retryOffered(s), false);
  assert.equal(transition(s, { type: 'RETRY' }), s);
  // the next call has its own retry
  s = oneCall(run(s, 'NEXT'));
  assert.equal(s.callIndex, 1);
  assert.equal(retryOffered(s), true);
});

test('timeout restarts only the active call, keeps finished calls, and does not use up the retry', () => {
  let s = run(oneCall(toSetup()), 'NEXT', 'START_CALL', 'SPEAKER_END'); // in gap 1 of call 2
  assert.equal(s.phase, P.GAP_1);
  const stale = s.attemptId;
  s = run(s, 'TIMEOUT');
  assert.equal(s.phase, P.TIMEOUT);
  assert.deepEqual(s.completedCalls, ['clinic']);
  assert.equal(transition(s, { type: 'GAP_END', status: 'recorded', attemptId: stale }), s); // a late recording
  assert.equal(transition(s, { type: 'SPEAKER_END', attemptId: stale }), s); // a late clip
  s = run(s, 'RESTART_CALL');
  assert.equal(s.phase, P.SETUP);
  assert.equal(s.callIndex, 1);
  assert.deepEqual(s.retryUsed, {});
  assert.equal(retryOffered(oneCall(s)), true);
});

test('the clock runs only from the opening to the self-check', () => {
  const s = toSetup();
  assert.equal(isTimed(s), false);
  assert.equal(transition(s, { type: 'TIMEOUT' }), s); // waiting at setup cannot time out
  const p = run(s, 'START_CALL');
  assert.equal(isTimed(p), false); // nor can the permission prompt
  assert.equal(isTimed(run(p, { type: 'MIC_RESULT', granted: true })), true);
  assert.equal(isTimed(oneCall(s)), true);
});

test('all three calls finish the stage; Replay starts again and keeps what is known about the microphone', () => {
  let s = toSetup();
  for (let i = 0; i < CALLS.length; i++) {
    s = oneCall(s);
    s = run(s, 'NEXT');
  }
  assert.equal(s.phase, P.COMPLETE);
  assert.deepEqual(s.completedCalls, CALLS.map((c) => c.id));
  assert.equal(transition(s, { type: 'TIMEOUT' }), s);
  s = run(s, 'REPLAY');
  assert.equal(s.phase, P.INTRO);
  assert.equal(s.micStatus, 'granted');
  assert.deepEqual(s.completedCalls, []);
});

test('feedback under the checkboxes follows the brief', () => {
  assert.equal(checkFeedback([false, false, false]), null);
  assert.equal(checkFeedback([true, true, true]), FEEDBACK.all);
  assert.equal(checkFeedback([true, true, false]), FEEDBACK.noCheck);
  assert.equal(checkFeedback([true, false, false]), FEEDBACK.noCheck);
  assert.equal(checkFeedback([false, false, true]), FEEDBACK.partial);
  assert.equal(checkFeedback([true, false, true]), FEEDBACK.partial);
});

test('dialogue, prompts and model lines are the brief’s exact words', () => {
  const [a, b, c] = CALLS;
  assert.equal(a.open.text, 'Hello, this is City Clinic. Your appointment is on Thursday at ten-thirty with Doctor Rao, room fourteen.');
  assert.deepEqual(a.prompts, ['Ask for the time again.', 'Say it back.']);
  assert.equal(a.reply.text, 'Ten-thirty. Half past ten.');
  assert.equal(a.close.text, "That's right. Please come ten minutes early.");
  assert.deepEqual(a.models.map((m) => m.text), ['Sorry, what time, please?', 'Thursday at ten-thirty, room fourteen. Thank you.']);
  assert.equal(b.open.text, 'Put the boxes behind the counter and the bags in front of the door.');
  assert.deepEqual(b.prompts, ['Ask them to speak slowly.', 'Say it back.']);
  assert.equal(b.reply.text, 'The boxes, behind the counter. The bags, in front of the door.');
  assert.equal(b.close.text, 'Yes. Thank you.');
  assert.deepEqual(b.models.map((m) => m.text), ['Could you speak slowly, please?', 'The boxes behind the counter, the bags in front of the door.']);
  assert.equal(c.open.text, 'The medical shop is just past the temple, across from the bank.');
  assert.deepEqual(c.prompts, ['Ask for the place you missed.', 'Say it back.']);
  assert.equal(c.reply.text, 'The temple. Just past the temple.');
  assert.equal(c.close.text, "That's it.");
  assert.deepEqual(c.models.map((m) => m.text), ['Sorry, past the what?', 'Just past the temple, across from the bank. Thank you.']);
});

test('deadlines and stopwatches read a monotonic clock, not a tick count', () => {
  let t = 1000;
  const d = createDeadline(180000, () => t);
  assert.equal(d.remaining(), Infinity);
  assert.equal(d.passed(), false);
  d.arm();
  t += 60000;
  assert.equal(d.remaining(), 120000);
  t += 500000; // a long time in a background tab, with no ticks at all
  assert.equal(d.remaining(), 0);
  assert.equal(d.passed(), true);
  d.disarm();
  assert.equal(d.passed(), false);
  const w = createStopwatch(() => t);
  w.start();
  t += 5200;
  assert.equal(w.elapsed(), 5200);
  w.stop();
  assert.equal(w.elapsed(), 0);
});

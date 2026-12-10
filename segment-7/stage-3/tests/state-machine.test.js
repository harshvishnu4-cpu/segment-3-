// node --test stage-3/tests/state-machine.test.js   (inside segment-7)
import test from 'node:test';
import assert from 'node:assert/strict';
import { P, initialSession, transition, retryOffered, allAnswered, missedGaps, turnIndex } from '../src/state-machine.js';
import { CALLS, TIMING, checkFeedback, selfCheckFeedback, splitLine, FEEDBACK, REVIEW_LINE, fallbackMs } from '../src/calls.js';
import { createStopwatch } from '../src/timer.js';
import { readTime } from '../../../shared/lesson/lesson.js';

const run = (s, ...events) => events.reduce((acc, e) => transition(acc, typeof e === 'string' ? { type: e } : e), s);
const toSetup = () => run(initialSession(), 'LISTEN', 'NARRATION_END', 'CONTINUE');
const gap = (status = 'recorded') => ({ type: 'GAP_END', status });
const oneCall = (s, g1 = 'recorded', g2 = 'recorded') => run(s, 'START_CALL', { type: 'MIC_RESULT', granted: true }, 'SPEAKER_END', gap(g1), 'SPEAKER_END', gap(g2), 'SPEAKER_END', 'OWN_DONE', 'MODEL_DONE');
const answer = (index, value) => ({ type: 'ANSWER', index, value });
const answerAll = (s, a = [true, true, true]) => run(s, ...a.map((v, i) => answer(i, v)));

test('opening: Start plays the narration, its end brings the teaching card, which brings the first call', () => {
  let s = initialSession();
  assert.equal(s.intro, 'ready');
  assert.equal(transition(s, { type: 'NARRATION_END' }), s); // nothing has played yet
  assert.equal(transition(s, { type: 'CONTINUE' }), s);
  s = run(s, 'LISTEN');
  assert.equal(s.intro, 'playing');
  assert.equal(transition(s, { type: 'LISTEN' }), s); // a second tap does nothing
  s = run(s, 'NARRATION_END');
  assert.equal(s.phase, P.TEACH);
  s = run(s, 'CONTINUE');
  assert.equal(s.phase, P.SETUP);
  assert.equal(s.callIndex, 0);
});

test('a call runs opening, gap 1, reply, gap 2, confirmation, your call, the model, self-check, in that order', () => {
  let s = toSetup();
  const seen = [s.phase];
  const turns = [];
  for (const e of ['START_CALL', { type: 'MIC_RESULT', granted: true }, 'SPEAKER_END', gap(), 'SPEAKER_END', gap(), 'SPEAKER_END', 'OWN_DONE', 'MODEL_DONE']) {
    s = run(s, e);
    seen.push(s.phase);
    turns.push(turnIndex(s));
  }
  assert.deepEqual(seen, [P.SETUP, P.PERMISSION, P.OPENING, P.GAP_1, P.REPLY, P.GAP_2, P.CONFIRMATION, P.REVIEW_OWN, P.REVIEW_MODEL, P.SELF_CHECK]);
  assert.deepEqual(turns, [-1, 0, 1, 2, 3, 4, -1, -1, -1]);
  assert.deepEqual(s.gaps, ['recorded', 'recorded']);
  assert.deepEqual(s.selfCheck, [null, null, null]);
});

test('permission is asked once: later calls go straight from the setup to the opening', () => {
  let s = run(answerAll(oneCall(toSetup())), 'NEXT');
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
  for (const e of ['GAP_END', 'OWN_DONE', 'MODEL_DONE', 'NEXT', 'RETRY', 'START_CALL', 'CONTINUE', 'LISTEN', 'NARRATION_END', 'REPLAY']) assert.equal(transition(s, { type: e }), s, e);
  assert.equal(transition(s, answer(0, true)), s); // no answers outside the self-check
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

test('self-check: each line is answered Yes or Not yet, can be changed, and the call is marked done when it moves on', () => {
  let s = oneCall(toSetup());
  assert.equal(allAnswered(s), false);
  s = run(s, answer(2, true), answer(0, false), answer(0, true));
  assert.deepEqual(s.selfCheck, [true, null, true]);
  assert.equal(allAnswered(s), false);
  assert.equal(transition(s, answer(7, true)), s);
  assert.equal(transition(s, answer(1, 'yes')), s); // only true or false
  assert.equal(transition(s, answer(0, true)), s); // the same answer again changes nothing
  s = run(s, answer(1, false));
  assert.equal(allAnswered(s), true);
  assert.deepEqual(s.completedCalls, []);
  const n = run(s, 'NEXT');
  assert.deepEqual(n.completedCalls, ['clinic']);
  assert.deepEqual(n.selfCheck, [null, null, null]);
});

test('one voluntary retry per call: it restarts that call, clears the attempt, and offers the Hint where a turn was missed', () => {
  let s = run(oneCall(toSetup(), 'silent', 'recorded'), answer(0, true), answer(1, true), answer(2, true));
  assert.equal(retryOffered(s), true);
  assert.deepEqual(missedGaps(s), [true, false]); // gap 1 was silent
  const before = s.attemptId;
  s = run(s, 'RETRY');
  assert.equal(s.phase, P.SETUP);
  assert.equal(s.callIndex, 0);
  assert.equal(s.attemptId, before + 1);
  assert.deepEqual([s.gaps, s.selfCheck, s.observedSilence], [[null, null], [null, null, null], false]);
  assert.deepEqual(s.hintGaps, [true, false]);
  assert.deepEqual(s.completedCalls, []);
  s = oneCall(s);
  assert.deepEqual(s.hintGaps, [true, false]); // kept for the whole retried attempt
  assert.equal(retryOffered(s), false);
  assert.equal(transition(s, { type: 'RETRY' }), s);
  // the next call has its own retry, and no Hint to begin with
  s = oneCall(run(s, 'NEXT'));
  assert.equal(s.callIndex, 1);
  assert.equal(retryOffered(s), true);
  assert.deepEqual(s.hintGaps, [false, false]);
});

test('a turn the learner says they missed ("Not yet") offers the Hint on the retry, even with no microphone', () => {
  const base = oneCall(toSetup(), 'unavailable', 'unavailable');
  assert.deepEqual(missedGaps(answerAll(base, [true, false, true])), [true, false]); // asked for what I missed: gap 1
  assert.deepEqual(missedGaps(answerAll(base, [false, true, true])), [true, false]); // Sorry or please: gap 1
  assert.deepEqual(missedGaps(answerAll(base, [true, true, false])), [false, true]); // said it back: gap 2
  assert.deepEqual(missedGaps(answerAll(base)), [false, false]);
  assert.deepEqual(run(answerAll(base, [true, true, false]), 'RETRY').hintGaps, [false, true]);
});

test('time is up (or Start again): the whole stage starts from the title; what is known about the microphone is kept', () => {
  let s = run(answerAll(oneCall(toSetup())), 'NEXT', 'START_CALL', 'SPEAKER_END'); // in gap 1 of call 2
  assert.equal(s.phase, P.GAP_1);
  const stale = s.attemptId;
  s = run(s, 'RESTART');
  assert.equal(s.phase, P.INTRO);
  assert.equal(s.intro, 'ready');
  assert.equal(s.callIndex, 0);
  assert.deepEqual(s.completedCalls, []);
  assert.deepEqual(s.retryUsed, {});
  assert.equal(s.micStatus, 'granted');
  assert.ok(s.attemptId > stale);
  assert.equal(transition(s, { type: 'GAP_END', status: 'recorded', attemptId: stale }), s); // a late recording
  assert.equal(transition(s, { type: 'SPEAKER_END', attemptId: stale }), s); // a late clip
});

test('all three calls finish the stage; Play again starts again and keeps what is known about the microphone', () => {
  let s = toSetup();
  for (let i = 0; i < CALLS.length; i++) s = run(answerAll(oneCall(s)), 'NEXT');
  assert.equal(s.phase, P.COMPLETE);
  assert.deepEqual(s.completedCalls, CALLS.map((c) => c.id));
  const end = s.attemptId;
  s = run(s, 'REPLAY');
  assert.equal(s.phase, P.INTRO);
  assert.equal(s.micStatus, 'granted');
  assert.deepEqual(s.completedCalls, []);
  assert.ok(s.attemptId > end);
});

test('self-check feedback follows the brief, once every line is answered', () => {
  assert.equal(checkFeedback([null, null, null]), null);
  assert.equal(checkFeedback([true, true, null]), null); // nothing until every line has an answer
  assert.equal(checkFeedback([true, true, true]), FEEDBACK.all);
  assert.equal(checkFeedback([true, true, false]), FEEDBACK.noCheck);
  assert.equal(checkFeedback([true, false, false]), FEEDBACK.noCheck);
  assert.equal(checkFeedback([false, false, false]), FEEDBACK.noCheck);
  assert.equal(checkFeedback([false, false, true]), FEEDBACK.partial);
  assert.equal(checkFeedback([true, false, true]), FEEDBACK.partial);
  // in the feedback bar: all three is praise ('good'), anything else a plain note ('info'); never right or wrong
  assert.deepEqual(selfCheckFeedback([true, true, true]), { kind: 'good', title: 'Well done.', text: 'You asked, listened and checked.' });
  assert.deepEqual(selfCheckFeedback([true, false, true]), { kind: 'info', title: '', text: FEEDBACK.partial });
  assert.equal(selfCheckFeedback([true, null, true]), null);
  assert.deepEqual(splitLine(FEEDBACK.silence), { title: "That's OK.", text: 'Listen to the model, then try this call again.' });
});

test('dialogue, prompts, model lines and the review line are the brief’s exact words', () => {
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
  assert.equal(REVIEW_LINE, 'Listen to your call. Now listen to the model.');
});

test('timing: the stage limit is 1.5 times the learning path’s 10 minutes; a line without sound waits readTime', () => {
  assert.equal(TIMING.stageLimitS, 900);
  assert.equal(fallbackMs(CALLS[0].open.text), readTime(CALLS[0].open.text));
  assert.equal(fallbackMs("That's it."), 2600); // the shortest wait
});

test('the gap stopwatch reads a monotonic clock, not a tick count', () => {
  let t = 1000;
  const w = createStopwatch(() => t);
  assert.equal(w.running(), false);
  assert.equal(w.elapsed(), 0);
  w.start();
  t += 5200;
  assert.equal(w.elapsed(), 5200);
  t += 60000; // a long time with no frames at all
  assert.equal(w.elapsed(), 65200);
  w.stop();
  assert.equal(w.elapsed(), 0);
});

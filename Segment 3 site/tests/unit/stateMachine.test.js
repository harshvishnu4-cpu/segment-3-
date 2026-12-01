import test from 'node:test';
import assert from 'node:assert/strict';
import { PHASES as P, initialState, transition, isActionable } from '../../src/core/stateMachine.js';

const run = (state, ...events) => events.reduce((s, e) => transition(s, typeof e === 'string' ? { type: e } : e), state);
const situation = (choice) => [
  'CONTEXT_DONE',
  'LISTEN_DONE',
  { type: 'CHOOSE', choice },
  'FEEDBACK_DONE',
  'REHEARSAL_DONE',
  'CLEAR_DONE',
  'NEXT',
  'TRANSITION_DONE',
];

test('happy path visits every phase and ends complete', () => {
  let s = initialState();
  assert.equal(s.phase, P.INTRO);
  s = run(s, 'INTRO_NARRATION_DONE', 'START');
  assert.equal(s.phase, P.CONTEXT);
  s = run(s, ...situation('ask'));
  assert.deepEqual([s.phase, s.situation, s.completed], [P.CONTEXT, 1, 1]);
  s = run(s, ...situation('guess'));
  assert.deepEqual([s.phase, s.situation, s.completed], [P.CONTEXT, 2, 2]);
  s = run(s, ...situation('ask'));
  assert.deepEqual([s.phase, s.completed], [P.WRAP, 3]);
  s = run(s, 'WRAP_NARRATION_DONE', 'WRAP_CONTINUE');
  assert.equal(s.phase, P.COMPLETE);
  assert.equal(s.completionEmitted, true);
});

test('all six choice branches lead to the same rehearsal', () => {
  for (let i = 0; i < 3; i += 1) {
    for (const choice of ['ask', 'guess']) {
      let s = run(initialState(), 'INTRO_NARRATION_DONE', 'START');
      for (let k = 0; k < i; k += 1) s = run(s, ...situation('ask'));
      s = run(s, 'CONTEXT_DONE', 'LISTEN_DONE', { type: 'CHOOSE', choice });
      assert.deepEqual([s.phase, s.choice, s.situation], [P.FEEDBACK, choice, i]);
      s = run(s, 'FEEDBACK_DONE');
      assert.equal(s.phase, P.REHEARSAL);
      assert.equal(s.completed, i, 'no progress change from choosing (no scoring)');
    }
  }
});

test('Start is locked until the intro narration is done', () => {
  const s = initialState();
  assert.equal(transition(s, { type: 'START' }), s);
});

test('choices are not accepted before the unclear audio ends', () => {
  let s = run(initialState(), 'INTRO_NARRATION_DONE', 'START');
  assert.equal(transition(s, { type: 'CHOOSE', choice: 'ask' }), s);
  s = run(s, 'CONTEXT_DONE');
  assert.equal(transition(s, { type: 'CHOOSE', choice: 'ask' }), s);
});

test('rapid or repeated events are ignored (same object returned)', () => {
  let s = run(initialState(), 'INTRO_NARRATION_DONE', 'START', 'CONTEXT_DONE', 'LISTEN_DONE', { type: 'CHOOSE', choice: 'ask' });
  assert.equal(transition(s, { type: 'CHOOSE', choice: 'guess' }), s, 'second choice ignored');
  s = run(s, 'FEEDBACK_DONE', 'REHEARSAL_DONE');
  assert.equal(transition(s, { type: 'NEXT' }), s, 'Next locked until clear audio ends');
  s = run(s, 'CLEAR_DONE');
  assert.equal(s.completed, 1);
  assert.equal(transition(s, { type: 'CLEAR_DONE' }), s, 'replaying the clear reply cannot add progress');
  s = run(s, 'NEXT');
  assert.equal(transition(s, { type: 'NEXT' }), s);
  assert.equal(transition(s, { type: 'bogus' }), s);
  assert.equal(transition(s, { type: 'CHOOSE', choice: 'nope' }), s);
});

test('wrap Continue is locked until narration ends; completion flag survives restart', () => {
  let s = run(initialState(), 'INTRO_NARRATION_DONE', 'START', ...situation('ask'), ...situation('ask'), ...situation('guess'));
  assert.equal(s.phase, P.WRAP);
  assert.equal(transition(s, { type: 'WRAP_CONTINUE' }), s);
  s = run(s, 'WRAP_NARRATION_DONE', 'WRAP_CONTINUE');
  assert.equal(transition(s, { type: 'WRAP_CONTINUE' }), s);
  const again = run(s, 'RESTART');
  assert.deepEqual([again.phase, again.completed, again.completionEmitted], [P.INTRO, 0, true]);
  assert.equal(transition(initialState(), { type: 'RESTART' }).phase, P.INTRO);
});

test('isActionable marks only the prompts that wait for the learner', () => {
  let s = initialState();
  assert.equal(isActionable(s), false);
  s = run(s, 'INTRO_NARRATION_DONE');
  assert.equal(isActionable(s), true);
  s = run(s, 'START');
  assert.equal(isActionable(s), false);
  s = run(s, 'CONTEXT_DONE', 'LISTEN_DONE');
  assert.equal(isActionable(s), true);
  s = run(s, { type: 'CHOOSE', choice: 'guess' });
  assert.equal(isActionable(s), false);
  s = run(s, 'FEEDBACK_DONE');
  assert.equal(isActionable(s), true);
  s = run(s, 'REHEARSAL_DONE');
  assert.equal(isActionable(s), false);
  s = run(s, 'CLEAR_DONE');
  assert.equal(isActionable(s), true);
});

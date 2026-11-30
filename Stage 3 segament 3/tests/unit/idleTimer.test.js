import test from 'node:test';
import assert from 'node:assert/strict';
import { IdleTimer } from '../../src/core/idleTimer.js';

function setup() {
  let t = 0;
  let hidden = false;
  const fired = [];
  const timer = new IdleTimer({ limitMs: 120000, now: () => t, isHidden: () => hidden, onIdle: (count, key) => fired.push([count, key]) });
  const advance = (ms) => {
    t += ms;
    timer.tick();
  };
  return { timer, fired, advance, setHidden: (h) => (hidden = h) };
}

test('fires after 120 s on an active prompt and counts re-presentations', () => {
  const { timer, fired, advance } = setup();
  timer.setActive(true, 'decision:0');
  advance(119000);
  assert.equal(fired.length, 0);
  advance(1000);
  assert.deepEqual(fired, [[1, 'decision:0']]);
  advance(120000);
  assert.deepEqual(fired.at(-1), [2, 'decision:0']);
});

test('does not count while inactive (media / recording) or hidden', () => {
  const { timer, fired, advance, setHidden } = setup();
  timer.setActive(true, 'k');
  advance(100000);
  timer.setActive(false, 'k'); // audio playing
  advance(500000);
  timer.setActive(true, 'k');
  advance(10000);
  assert.equal(fired.length, 0);
  setHidden(true);
  advance(500000);
  setHidden(false);
  assert.equal(fired.length, 0);
  advance(10000);
  assert.equal(fired.length, 1);
});

test('interaction resets the countdown; a new prompt resets the count', () => {
  const { timer, fired, advance } = setup();
  timer.setActive(true, 'a');
  advance(110000);
  timer.activity();
  advance(110000);
  assert.equal(fired.length, 0);
  advance(10000);
  assert.deepEqual(fired, [[1, 'a']]);
  timer.setActive(true, 'b');
  advance(120000);
  assert.deepEqual(fired.at(-1), [1, 'b']);
});

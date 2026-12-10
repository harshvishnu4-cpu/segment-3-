import test from 'node:test';
import assert from 'node:assert/strict';
import { TIMING } from '../../src/data/content.js';
import { STAGES } from '../../src/path/stages.js';

test('the Stage 1 timer is 1.5 times the minutes on the learning path', () => {
  const stage = STAGES.find((s) => s.id === 'stage1');
  const minutes = Number(stage.contents.match(/(\d+)\s*minutes/)[1]);
  assert.equal(TIMING.stageLimitS, minutes * 60 * 1.5);
});

test('screens move on after a short pause, and a recording leaves time to hear it', () => {
  assert.ok(TIMING.afterLineMs >= 800 && TIMING.afterLineMs <= 2000);
  assert.ok(TIMING.afterRecordingMs > TIMING.afterLineMs);
});

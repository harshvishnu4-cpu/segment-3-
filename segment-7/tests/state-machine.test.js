// node --test tests/state-machine.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PHASE, initialSession, transition, pendingStop, lineSuppressed, sceneById } from '../src/state-machine.js';
import { SCENES, LINES, STOPS, CHECKS, TIMING, checkFeedback } from '../src/content.js';
import { STAGES } from '../src/stages.js';

const send = (s, type, extra = {}) => transition(s, { type, ...extra });

/** Plays one whole run, answering every stop. Returns the session and what happened. */
function playRun(s, { record = true } = {}) {
  const stops = [];
  const modelLines = [];
  let guard = 0;
  while ((s.phase === PHASE.GUIDED_PLAY || s.phase === PHASE.INDEPENDENT_PLAY) && guard++ < 100) {
    const scene = sceneById(s.sceneId);
    const stop = pendingStop(s, scene);
    if (stop) {
      s = send(s, 'STOP_REACHED', { stop });
      stops.push(stop);
      s = send(s, record ? 'RECORD_DONE' : 'SKIP', { stop, hasClip: record });
      if (scene.kind === 'stop') continue;
    }
    if (scene.line && LINES[scene.line].speaker === 'ananya' && !lineSuppressed(s, scene)) modelLines.push(scene.line);
    s = send(s, 'SCENE_END', { sceneId: scene.id });
  }
  return { s, stops, modelLines };
}

test('guided round stops three times and plays all four Ananya lines', () => {
  let s = send(initialSession(), 'START', { permission: 'granted', micOptIn: true });
  assert.equal(s.phase, PHASE.GUIDED_PLAY);
  assert.equal(s.sceneId, 'S01');
  const r = playRun(s);
  assert.deepEqual(r.stops, ['stop1', 'stop2', 'stop3']);
  assert.deepEqual(r.modelLines, ['a1', 'a2', 'a3', 'a4']);
  assert.equal(r.s.phase, PHASE.GUIDED_END);
});

test('independent round stops four times and plays no Ananya line', () => {
  let s = playRun(send(initialSession(), 'START')).s;
  s = send(s, 'START');
  assert.equal(s.phase, PHASE.INDEPENDENT_PLAY);
  assert.equal(s.visitedStops.size, 0);
  const r = playRun(s);
  assert.deepEqual(r.stops, ['stop1', 'stop2', 'stop3', 'stop4']);
  assert.deepEqual(r.modelLines, []);
  assert.equal(r.s.phase, PHASE.REVIEW);
  assert.deepEqual([...r.s.clips].filter((k) => k.startsWith('independent:')).length, 4);
});

test('a skipped stop leaves no clip and does not block', () => {
  let s = playRun(send(initialSession(), 'START')).s;
  const r = playRun(send(s, 'START'), { record: false });
  assert.equal(r.s.phase, PHASE.REVIEW);
  assert.equal([...r.s.clips].filter((k) => k.startsWith('independent:')).length, 0);
});

test('late, repeated and out-of-order events change nothing', () => {
  let s = send(initialSession(), 'START');
  assert.equal(send(s, 'START'), s, 'second Start');
  assert.equal(send(s, 'SCENE_END', { sceneId: 'S05' }), s, 'end of another scene');
  assert.equal(send(s, 'RECORD_DONE', { stop: 'stop1' }), s, 'recording outside a stop');
  assert.equal(send(s, 'ANSWER', { choice: 'B' }), s, 'answer outside a check');
  assert.equal(send(s, 'CONTINUE'), s, 'continue while playing');
  s = send(send(s, 'SCENE_END', { sceneId: 'S01' }), 'SCENE_END', { sceneId: 'S02' });
  assert.equal(s.sceneId, 'S03');
  assert.equal(send(s, 'SCENE_END', { sceneId: 'S03' }), s, 'a stop scene cannot be skipped past');
  assert.equal(send(s, 'STOP_REACHED', { stop: 'stop2' }), s, 'wrong stop');
  s = send(s, 'STOP_REACHED', { stop: 'stop1' });
  assert.equal(s.phase, PHASE.GUIDED_STOP);
  assert.equal(send(s, 'STOP_REACHED', { stop: 'stop1' }), s, 'duplicate stop');
  assert.equal(send(s, 'SKIP', { stop: 'stop3' }), s, 'skip for another stop');
  const after = send(s, 'RECORD_DONE', { stop: 'stop1', hasClip: true });
  assert.equal(after.sceneId, 'S04');
  assert.equal(send(after, 'RECORD_DONE', { stop: 'stop1', hasClip: true }), after, 'double Done');
});

test('stop 4 freezes before the line and then the same scene carries on', () => {
  let s = playRun(send(initialSession(), 'START')).s;
  s = send(s, 'START');
  while (s.sceneId !== 'S12') {
    const scene = sceneById(s.sceneId);
    const stop = pendingStop(s, scene);
    if (stop) {
      s = send(send(s, 'STOP_REACHED', { stop }), 'SKIP', { stop });
      if (scene.kind === 'stop') continue;
    }
    s = send(s, 'SCENE_END', { sceneId: s.sceneId });
  }
  assert.equal(pendingStop(s), 'stop4');
  s = send(s, 'STOP_REACHED', { stop: 'stop4' });
  assert.equal(s.phase, PHASE.INDEPENDENT_STOP);
  s = send(s, 'RECORD_DONE', { stop: 'stop4', hasClip: true });
  assert.equal(s.phase, PHASE.INDEPENDENT_PLAY);
  assert.equal(s.sceneId, 'S12');
  assert.equal(pendingStop(s), null);
});

function toChecks() {
  let s = playRun(send(initialSession(), 'START')).s;
  s = playRun(send(s, 'START')).s;
  return send(s, 'CONTINUE');
}

test('check: right first time', () => {
  let s = toChecks();
  assert.equal(s.phase, PHASE.CHECK_1);
  assert.equal(send(s, 'CONTINUE'), s, 'cannot continue before answering');
  s = send(s, 'ANSWER', { choice: 'B' });
  assert.equal(s.checks.check1.status, 'correct');
  s = send(s, 'CONTINUE');
  assert.equal(s.phase, PHASE.CHECK_2);
});

test('check: one wrong gives a hint, two wrong reveals the answer', () => {
  let s = toChecks();
  s = send(s, 'ANSWER', { choice: 'A' });
  assert.equal(s.checks.check1.status, 'hint');
  assert.equal(s.checks.check1.lastWrong, 'A');
  assert.equal(send(s, 'ANSWER', { choice: 'A' }), s, 'same wrong answer again');
  assert.equal(send(s, 'CONTINUE'), s, 'still cannot continue');
  s = send(s, 'ANSWER', { choice: 'C' });
  assert.equal(s.checks.check1.status, 'revealed');
  assert.equal(s.attempts.check1, 2);
  assert.equal(send(s, 'ANSWER', { choice: 'B' }), s, 'no answering after the reveal');
  s = send(send(s, 'CONTINUE'), 'ANSWER', { choice: 'C' });
  s = send(s, 'ANSWER', { choice: 'B' });
  assert.equal(s.checks.check2.status, 'correct');
  s = send(s, 'CONTINUE');
  assert.equal(s.phase, PHASE.COMPLETE);
});

test('time limit and replay', () => {
  const intro = initialSession();
  assert.equal(send(intro, 'TIME_LIMIT'), intro, 'no time limit before Start');
  let s = send(intro, 'START', { permission: 'granted', micOptIn: true });
  s = send(send(s, 'SCENE_END', { sceneId: 'S01' }), 'SCENE_END', { sceneId: 'S02' });
  s = send(send(s, 'STOP_REACHED', { stop: 'stop1' }), 'RECORD_DONE', { stop: 'stop1', hasClip: true });
  s = send(s, 'TIME_LIMIT');
  assert.equal(s.phase, PHASE.TIMEOUT);
  assert.equal(s.clips.size, 0);
  assert.equal(send(s, 'CONTINUE'), s);
  s = send(s, 'REPLAY');
  assert.equal(s.phase, PHASE.INTRO);
  assert.equal(s.sceneId, 'S00');
  assert.equal(s.visitedStops.size, 0);
  assert.deepEqual(s.attempts, { check1: 0, check2: 0 });
  assert.equal(s.permission, 'granted');
});

test('content matches the brief', () => {
  assert.equal(LINES.a1.text, 'Excuse me, how do I get to Room 12?');
  assert.equal(LINES.a2.text, 'Sorry, could you speak slowly, please?');
  assert.equal(LINES.a3.text, 'Just past Reception, next to Accounts. Thank you!');
  assert.equal(LINES.a4.text, "I'm Ananya. This is my first day too!");
  assert.equal(LINES.m1.text, "Room twelve's just past Reception next to Accounts but the queue's long so go now.");
  assert.equal(LINES.m2.text, "Room 12 is just past Reception. It's next to Accounts.");
  assert.equal(LINES.m3.text, "That's right. I'm going there too, because I'm new. I'm Meera.");
  assert.equal(LINES.m4.text, "Come, let's go together.");
  assert.deepEqual(SCENES.map((s) => s.id), ['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10', 'S11', 'S12', 'S13']);
  assert.equal(STOPS.stop4.hints.length, 0);
  for (const k of ['stop1', 'stop2', 'stop3']) assert.equal(STOPS[k].hints.length, 2);
  assert.equal(CHECKS.check1.correct, 'B');
  assert.equal(CHECKS.check2.correct, 'B');
});

test('the stage timer is 1.5 times the minutes on the learning path', () => {
  const minutes = Number(STAGES.find((st) => st.id === 'stage1').contents.match(/about (\d+) minutes/)[1]);
  assert.equal(minutes, 7);
  assert.equal(TIMING.stageLimitS, 1.5 * minutes * 60);
  assert.equal(TIMING.stageLimitS, 630);
});

test('check feedback for the bar: right without "Yes.", a targeted "not quite", then the answer', () => {
  let s = toChecks();
  assert.equal(checkFeedback('check1', s.checks.check1), null, 'nothing before answering');
  s = send(s, 'ANSWER', { choice: 'A' });
  assert.deepEqual(checkFeedback('check1', s.checks.check1), { kind: 'fix', text: "Ananya didn't guess. Listen to what she said after Meera spoke fast. Try again." });
  s = send(s, 'ANSWER', { choice: 'C' });
  const shown = checkFeedback('check1', s.checks.check1);
  assert.equal(shown.kind, 'shown');
  assert.equal(shown.text, 'The answer is B: She asked her to speak slowly. Ananya politely asked Meera to speak slowly instead of guessing.');
  s = send(send(s, 'CONTINUE'), 'ANSWER', { choice: 'B' });
  assert.deepEqual(checkFeedback('check2', s.checks.check2), { kind: 'good', text: 'Meera is new too. Ananya has a friend now.' });
});

test('each check has a picture and a hint that marks words from its line', () => {
  for (const [key, def] of Object.entries(CHECKS)) {
    assert.ok(def.picture.still && def.picture.alt, `${key} picture`);
    assert.ok(def.hint.still && def.hint.alt && def.hint.text, `${key} hint`);
    assert.ok(LINES[def.hint.line].text.includes(def.hint.mark), `${key}: "${def.hint.mark}" is in line ${def.hint.line}`);
  }
});

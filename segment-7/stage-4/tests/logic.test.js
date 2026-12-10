// node --test stage-4/tests/logic.test.js   (inside segment-7)
import test from 'node:test';
import assert from 'node:assert/strict';
import { S, STEP, initialSession, transition, isOpen, canChoose } from '../src/state-machine.js';
import { QUESTIONS, VOCAB, TEACH, TIMING, revealedFeedback } from '../src/content.js';
import { tokenize, wordsOf, range, applyRange, toggle, inSpans } from '../src/highlight.js';

const run = (s, ...events) => events.reduce((acc, e) => transition(acc, typeof e === 'string' ? { type: e } : e), s);
const pick = (optionId) => ({ type: 'SELECT', optionId });
const first = () => run(initialSession(), 'CONTINUE');

test('curriculum copy: five sentences, meanings and feedback, word for word', () => {
  const want = [
    ['corridor', 'Walk down the corridor. Room 12 is the third door on the left.', ['a long passage inside a building', 'a big garden', 'a staircase'], "Yes. 'Walk down' and 'door' tell you it is inside a building.", "Look at 'walk down' and 'door'."],
    ['queue', 'There is a long queue at the bank. Please wait for your turn.', ['a line of people waiting', 'a kind of form', 'a closed door'], "Yes. 'Wait for your turn' is the clue.", "What do people do at a bank when it is busy? Look at 'wait'."],
    ['landmark', 'The temple is a good landmark. Everyone in the area knows it.', ['a place that helps you find your way', 'a map', 'a bus stop'], "Yes. 'Everyone knows it', so it helps people find a place.", "Look at 'everyone in the area knows it'."],
    ['mild', 'The doctor said the pain is mild, so you do not need to worry.', ['not strong', 'very bad', 'new'], "Yes. 'You do not need to worry' means it is not strong.", "Would the doctor say 'don't worry' if the pain was very bad?"],
    ['urgent', 'This letter is urgent. Please give it to the manager today.', ['must be done quickly', 'very long', 'not important'], "Yes. 'Today' tells you it can't wait.", "Look at 'today'. When must the manager get it?"],
  ];
  assert.equal(QUESTIONS.length, 5);
  want.forEach(([id, sentence, options, ok, hint], i) => {
    const q = QUESTIONS[i];
    assert.deepEqual([q.id, q.sentence, q.options.map((o) => o.label), q.correctFeedback, q.wrongFeedback], [id, sentence, options, ok, hint]);
    assert.deepEqual(q.options.map((o) => o.id), ['A', 'B', 'C']); // order as given
    assert.equal(q.correctId, 'A');
  });
  assert.equal(TEACH.title, 'Use the words around the word');
  assert.equal(TEACH.narration.text, "Don't know a word? Look at the words around it. They give you clues.");
  assert.equal(Object.values(TEACH.example).join(''), 'Please wait in the queue.');
});

test('the ten library entries, in order, with their exact sentences', () => {
  assert.deepEqual(
    VOCAB.map((v) => [v.id, v.word, v.example]),
    [
      ['excuse-me', 'excuse me', 'Excuse me, where is Room 12?'],
      ['repeat', 'repeat', 'Could you repeat that, please?'],
      ['slowly', 'slowly', 'Please speak slowly.'],
      ['corridor', 'corridor', 'Walk down the corridor.'],
      ['queue', 'queue', 'Please wait in the queue.'],
      ['landmark', 'landmark', 'The temple is a good landmark.'],
      ['just-past', 'just past', 'The shop is just past the temple.'],
      ['behind', 'behind', 'Put the boxes behind the counter.'],
      ['in-front-of', 'in front of', 'Put the bags in front of the door.'],
      ['across-from', 'across from', 'The medical shop is across from the bank.'],
    ],
  );
  assert.ok(!VOCAB.some((v) => v.id === 'mild' || v.id === 'urgent')); // practice words only
});

test('target and clue spans cover exactly the words they are meant to', () => {
  const words = (q, [a, b]) => wordsOf(q.sentence).slice(a, b + 1).join(' ');
  const spans = Object.fromEntries(QUESTIONS.map((q) => [q.id, [words(q, q.targetSpan), q.clueSpans.map((sp) => words(q, sp))]]));
  assert.deepEqual(spans, {
    corridor: ['corridor', ['Walk down', 'door']],
    queue: ['queue', ['wait for your turn']],
    landmark: ['landmark', ['Everyone in the area knows it']],
    mild: ['mild', ['you do not need to worry']],
    urgent: ['urgent', ['today']],
  });
  for (const q of QUESTIONS) assert.equal(words(q, q.targetSpan), q.target);
});

test('tokenizing keeps every character: punctuation, spaces and capitals', () => {
  for (const q of QUESTIONS) assert.equal(tokenize(q.sentence).map((p) => p.text).join(''), q.sentence);
  const parts = tokenize('Walk down the corridor. Room 12 is here.');
  assert.deepEqual(parts.filter((p) => p.word != null).map((p) => p.text), ['Walk', 'down', 'the', 'corridor', 'Room', '12', 'is', 'here']);
  assert.deepEqual(parts.filter((p) => p.word == null).map((p) => p.text), [' ', ' ', ' ', '. ', ' ', ' ', ' ', '.']);
  assert.deepEqual(wordsOf("Don't worry, it’s mild."), ["Don't", 'worry', 'it’s', 'mild']);
});

test('highlight ranges: forwards, backwards, adding, removing, toggling', () => {
  assert.deepEqual(range(2, 5), [2, 3, 4, 5]);
  assert.deepEqual(range(5, 2), [2, 3, 4, 5]);
  assert.deepEqual(applyRange([], 9, 12, true), [9, 10, 11, 12]);
  assert.deepEqual(applyRange([1, 9, 10, 11, 12], 12, 10, false), [1, 9]);
  assert.deepEqual(applyRange([3], 1, 4, true), [1, 2, 3, 4]);
  assert.deepEqual(toggle([1, 2], 2), [1]);
  assert.deepEqual(toggle([1], 0), [0, 1]);
  assert.equal(inSpans(9, [[0, 1], [9, 9]]), true);
  assert.equal(inSpans(2, [[0, 1], [9, 9]]), false);
});

test('a sentence starts with nothing chosen, nothing highlighted and no clues shown', () => {
  const s = first();
  assert.deepEqual([s.screen, s.questionIndex, s.step, s.attemptCount, s.selectedOption, s.highlightedTokenIds, s.showExpectedClues, s.resolved], [S.QUESTION, 0, STEP.ASK, 0, null, [], false, null]);
});

test('highlighting is free: any words, no clues revealed, nothing blocked, and an answer needs none', () => {
  let s = run(first(), { type: 'HIGHLIGHT', ids: [3, 12, 12, 7] }); // the target and unrelated words
  assert.deepEqual(s.highlightedTokenIds, [3, 7, 12]);
  assert.equal(s.showExpectedClues, false);
  assert.equal(canChoose(s), true);
  s = run(s, 'CLEAR_HIGHLIGHTS');
  assert.deepEqual(s.highlightedTokenIds, []);
  assert.equal(transition(s, { type: 'CLEAR_HIGHLIGHTS' }), s);
  const direct = run(first(), pick('A')); // answered with no highlighting at all
  assert.equal(direct.resolved, 'correct');
});

test('correct first time: resolved, clues shown, sentence counted as done', () => {
  const s = run(first(), pick('A'));
  assert.deepEqual([s.step, s.resolved, s.showExpectedClues, s.attemptCount, s.completedIds], [STEP.RESOLVED, 'correct', true, 0, ['corridor']]);
  assert.equal(transition(s, pick('B')), s); // cards are locked
});

test('first wrong: the clues appear, highlights are kept, and one more try is allowed after the hint', () => {
  let s = run(first(), { type: 'HIGHLIGHT', ids: [5] }, pick('B'));
  assert.deepEqual([s.step, s.attemptCount, s.showExpectedClues, s.resolved, s.highlightedTokenIds, s.completedIds], [STEP.FIRST_WRONG, 1, true, null, [5], []]);
  assert.equal(transition(s, pick('A')), s); // held while the clues glow
  s = run(s, 'HINT_SHOWN');
  assert.equal(s.step, STEP.RETRY);
  assert.equal(transition(s, pick('B')), s); // the same wrong card cannot be chosen again
  const right = run(s, pick('A'));
  assert.deepEqual([right.step, right.resolved, right.attemptCount], [STEP.RESOLVED, 'correct', 1]);
});

test('second wrong: the meaning is revealed, not marked correct, and there is no third try', () => {
  const s = run(first(), pick('B'), 'HINT_SHOWN', pick('C'));
  assert.deepEqual([s.step, s.resolved, s.attemptCount, s.completedIds], [STEP.RESOLVED, 'revealed', 2, ['corridor']]);
  assert.equal(transition(s, pick('A')), s);
  assert.equal(revealedFeedback(QUESTIONS[0]), "The meaning is: a long passage inside a building. 'Walk down' and 'door' tell you it is inside a building.");
  for (const q of QUESTIONS) assert.ok(!/^Yes/.test(revealedFeedback(q)));
});

test('Continue moves on exactly one sentence, and a repeat or stale tap does nothing', () => {
  const s = run(first(), pick('A'));
  const n = run(s, 'NEXT');
  assert.deepEqual([n.questionIndex, n.step, n.attemptCount, n.highlightedTokenIds, n.completedIds], [1, STEP.ASK, 0, [], ['corridor']]);
  assert.equal(transition(n, { type: 'NEXT' }), n); // not resolved yet
  assert.equal(transition(n, { type: 'NEXT', attemptId: s.attemptId }), n); // a second tap from the screen before
  assert.equal(transition(first(), { type: 'NEXT' }).questionIndex, 0);
});

test('five sentences lead to the library, then completion; the library reopens from there and returns', () => {
  let s = first();
  for (let i = 0; i < 5; i++) {
    assert.equal(s.questionIndex, i);
    s = run(s, pick('A'), 'NEXT');
  }
  assert.deepEqual([s.screen, s.entryOrigin, s.completedIds.length], [S.LIBRARY, 'stage', 5]);
  s = run(s, 'LEAVE_LIBRARY');
  assert.equal(s.screen, S.COMPLETE);
  s = run(s, 'OPEN_LIBRARY');
  assert.deepEqual([s.screen, s.entryOrigin], [S.LIBRARY, 'complete']);
  s = run(s, 'LEAVE_LIBRARY');
  assert.equal(s.screen, S.COMPLETE);
  assert.equal(run(s, 'REPLAY').screen, S.TEACHING);
});

test('opened from the learning path, the stage is only the library', () => {
  const s = initialSession({ entry: 'menu' });
  assert.deepEqual([s.screen, s.entryOrigin], [S.LIBRARY, 'menu']);
  assert.equal(transition(s, { type: 'LEAVE_LIBRARY' }), s); // the page goes back to the path; nothing is completed
  assert.equal(transition(s, { type: 'CONTINUE' }), s);
});

test('a lapse restarts only the sentence in hand, keeps finished ones, and cannot touch a finished sentence', () => {
  let s = run(first(), pick('A'), 'NEXT', { type: 'HIGHLIGHT', ids: [1, 2] }, pick('B'));
  const stale = s.attemptId;
  assert.equal(isOpen(s), true);
  s = run(s, 'LAPSE');
  assert.deepEqual([s.screen, s.questionIndex, s.completedIds, s.attemptCount, s.highlightedTokenIds, s.showExpectedClues], [S.LAPSE, 1, ['corridor'], 0, [], false]);
  assert.equal(transition(s, { type: 'HINT_SHOWN', attemptId: stale }), s); // a late timer from before
  s = run(s, 'RESUME');
  assert.deepEqual([s.screen, s.questionIndex, s.step], [S.QUESTION, 1, STEP.ASK]);
  const done = run(s, pick('A'));
  assert.equal(transition(done, { type: 'LAPSE' }), done); // nothing to restart once resolved
  const teaching = initialSession();
  assert.equal(transition(teaching, { type: 'LAPSE' }), teaching); // the teaching card is not timed
});

test('finished sentences saved on the device are picked up; unknown ids are ignored', () => {
  let s = initialSession({ completedIds: ['corridor', 'queue', 'nonsense'] });
  assert.deepEqual(s.completedIds, ['corridor', 'queue']);
  s = run(s, 'CONTINUE');
  assert.equal(s.questionIndex, 2);
  const all = run(initialSession({ completedIds: QUESTIONS.map((q) => q.id) }), 'CONTINUE');
  assert.deepEqual([all.questionIndex, all.completedIds], [0, []]);
});

test('the timer policy is in one place: 1.5 times the 8 minutes on the learning path', () => {
  assert.equal(TIMING.stageLimitS, 720);
});

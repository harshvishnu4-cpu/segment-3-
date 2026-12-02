// node --test stage-6/tests/logic.test.js   (inside segment-7)
import test from 'node:test';
import assert from 'node:assert/strict';
import { P, initialSession, transition, target, tagDone, inTask1, inTask2 } from '../src/state-machine.js';
import { NARRATION, TAGS, SANA, INSTRUCTION, TARGETS, TARGET_TOKENS, CARDS, SORT, FIND, TIMING, SPEAK_INSTRUCTION, SPEAK } from '../src/content.js';
import { wordsOf, tokenize } from '../../stage-4/src/highlight.js';

const run = (s, ...events) => events.reduce((acc, e) => transition(acc, typeof e === 'string' ? { type: e } : e), s);
const sel = (...ids) => ({ type: 'SELECT_TOKENS', ids });
const tag = (t) => ({ type: 'TAG', tag: t });
const toHighlight = () => run(initialSession(), 'START', 'TO_HIGHLIGHT');
const toClassify = () => run(toHighlight(), sel(...TARGET_TOKENS), 'CHECK', 'TO_CLASSIFY');
const toSpeak = () => run(toClassify(), tag('different'), 'NEXT_TAG', tag('add'), 'NEXT_TAG', tag('reason'), 'NEXT_TAG', tag('add'), 'NEXT_TAG');
const cardDone = (s) => run(s, 'REC_START', 'REC_READY', { type: 'REC_DONE', ok: true }, 'SHOW_MODEL', 'CARD_DONE');

test('curriculum copy, word for word', () => {
  assert.equal(NARRATION.text, 'and, but, because. Three small words that join your ideas.');
  assert.deepEqual(Object.values(TAGS).map((t) => [t.word, t.label, t.meaning, t.example.text]), [
    ['and', 'Add', 'Add one more thing', 'I asked, and she helped me.'],
    ['but', 'Different', 'Show a different or opposite idea', 'I asked, but she spoke too fast.'],
    ['because', 'Reason', 'Give the reason', "I asked again because I didn't understand."],
  ]);
  assert.equal(SANA.voice.text, "Hi! I reached the bus stand at eight, but the bus was late. I waited and waited. I took an auto because I didn't want to be late. I reached on time, and I was so happy!");
  assert.equal(INSTRUCTION, 'Find the 4 joining words in Sana’s message. What does each one do?');
  assert.equal(FIND.right, 'Yes, 4 joining words.');
  assert.equal(SORT.hint, 'Ask: is it one more thing, a different idea, or a reason?');
  assert.deepEqual(TARGETS.map((t) => [t.word, t.tag, t.feedback]), [
    ['but', 'different', 'Different: she was there, but the bus was late.'],
    ['and', 'add', 'Add: one more thing — she kept waiting.'],
    ['because', 'reason', 'Reason: why did she take an auto?'],
    ['and', 'add', 'Add: one more thing.'],
  ]);
  assert.equal(SPEAK_INSTRUCTION, 'Say the two ideas as one sentence.');
  assert.deepEqual(CARDS.map((c) => [c.a, c.b, c.model.text]), [
    ['The shop is open.', 'The owner is not there.', 'The shop is open, but the owner is not there.'],
    ['I missed the bus.', 'I woke up late.', 'I missed the bus because I woke up late.'],
    ['I have a pen.', 'I have a notebook.', 'I have a pen and a notebook.'],
    ['I called her.', 'She didn’t answer.', 'I called her, but she didn’t answer.'],
  ]);
  assert.ok(CARDS[1].also.includes('I woke up late, so I missed the bus'));
  assert.deepEqual([SPEAK.check, SPEAK.like, SPEAK.again], ['Did you use the same joining word?', 'Mine is like the model', 'Try again']);
  assert.deepEqual([TIMING.task1Ms, TIMING.task2Ms, TIMING.clipCapMs], [180000, 300000, 30000]);
});

test('exactly four occurrences, each its own word number; the two "and"s are different', () => {
  const words = wordsOf(SANA.voice.text);
  assert.equal(tokenize(SANA.voice.text).map((p) => p.text).join(''), SANA.voice.text); // punctuation and spaces are kept
  assert.deepEqual(TARGETS.map((t) => words[t.token]), ['but', 'and', 'because', 'and']);
  assert.deepEqual(TARGET_TOKENS, [8, 15, 21, 32]);
  assert.equal(new Set(TARGETS.map((t) => t.id)).size, 4);
  assert.deepEqual([words[7], words[14], words[16], words[20], words[31]], ['eight', 'waited', 'waited', 'auto', 'time']); // where each one sits
  assert.equal(words.filter((w) => w === 'and').length, 2);
  // the sentence shown for each occurrence
  assert.deepEqual(TARGETS.map((t) => words.slice(t.sentence[0], t.sentence[1] + 1).join(' ')), ['I reached the bus stand at eight but the bus was late', 'I waited and waited', "I took an auto because I didn't want to be late", 'I reached on time and I was so happy']);
});

test('choosing words: tap again to take away, never more than four', () => {
  let s = run(toHighlight(), sel(8), sel(8, 15), sel(15));
  assert.deepEqual(s.selectedTokenIds, [15]);
  s = run(s, sel(1, 2, 3, 15));
  const five = run(s, sel(1, 2, 3, 15, 8));
  assert.deepEqual([five.selectedTokenIds, five.limitNote], [[1, 2, 3, 15], true]);
  assert.equal(run(five, sel(1, 2, 3)).limitNote, false);
});

test('all four right: "Yes", and on to classifying', () => {
  const s = run(toHighlight(), sel(...TARGET_TOKENS), 'CHECK');
  assert.deepEqual([s.highlightResult, s.highlightAttempts], ['correct', 0]);
  assert.equal(transition(s, sel(1)), s); // settled
  assert.equal(run(s, 'TO_CLASSIFY').phase, P.CLASSIFY);
  assert.equal(transition(toHighlight(), { type: 'TO_CLASSIFY' }).phase, P.HIGHLIGHT); // not before
});

test('first wrong check: right words kept, wrong ones dropped, and a hint that shows with the next try', () => {
  let s = run(toHighlight(), sel(8, 15, 21, 3), 'CHECK'); // the last "and" is missing, "the" is wrong
  assert.deepEqual([s.selectedTokenIds, s.highlightAttempts, s.highlightResult, s.highlightHint, s.hintVisible], [[8, 15, 21], 1, null, 'and-happy', false]);
  s = run(s, sel(8, 15, 21, 30));
  assert.equal(s.hintVisible, true);
  // a different word missing points at its own sentence
  const other = run(toHighlight(), sel(15, 21, 32), 'CHECK');
  assert.equal(other.highlightHint, 'but');
  assert.equal(TARGETS.find((t) => t.id === 'and-happy').hint, 'There is one more. Look in the last sentence.');
});

test('second wrong check: the answer is shown and the learner can go on', () => {
  const s = run(toHighlight(), sel(1), 'CHECK', sel(2), 'CHECK');
  assert.deepEqual([s.highlightResult, s.selectedTokenIds, s.highlightAttempts], ['revealed', [8, 15, 21, 32], 2]);
  assert.equal(run(s, 'TO_CLASSIFY').phase, P.CLASSIFY);
});

test('classifying: in order, the right tag settles it', () => {
  let s = toClassify();
  assert.deepEqual([target(s).id, tagDone(s)], ['but', false]);
  assert.equal(transition(s, { type: 'NEXT_TAG' }), s);
  s = run(s, tag('different'));
  assert.deepEqual([tagDone(s), s.tagResults.but], [true, 'correct']);
  s = run(s, 'NEXT_TAG');
  assert.equal(target(s).id, 'and-waited');
});

test('classifying: one wrong tag is closed and can be retried; a second wrong one reveals the answer', () => {
  let s = run(toClassify(), tag('add'));
  assert.deepEqual([tagDone(s), s.tagTried, s.tagAttemptsById.but], [false, ['add'], 1]);
  assert.equal(transition(s, tag('add')), s);
  const right = run(s, tag('different'));
  assert.equal(right.tagResults.but, 'correct');
  const shown = run(s, tag('reason'));
  assert.deepEqual([shown.tagResults.but, tagDone(shown)], ['revealed', true]);
  assert.equal(run(shown, 'NEXT_TAG').tagIndex, 1); // Continue is always open once settled
  assert.deepEqual(run(shown, 'NEXT_TAG').tagTried, []);
});

test('four words classified -> speaking, with Task 1 marked done', () => {
  const s = toSpeak();
  assert.deepEqual([s.phase, s.task1Done, s.cardIndex, s.recordingState, s.modelShown], [P.SPEAK, true, 0, 'idle', false]);
});

test('a speaking card: record, then the model only when asked, then the self-check', () => {
  let s = toSpeak();
  assert.equal(transition(s, { type: 'SHOW_MODEL' }), s); // no model before an attempt
  assert.equal(transition(s, { type: 'CARD_DONE' }), s);
  s = run(s, 'REC_START', 'REC_READY');
  assert.equal(s.recordingState, 'recording');
  s = run(s, { type: 'REC_DONE', ok: true });
  assert.equal(s.modelShown, false);
  assert.equal(transition(s, { type: 'CARD_DONE' }), s); // the self-check comes with the model
  s = run(s, 'SHOW_MODEL');
  assert.equal(s.modelShown, true);
  const next = run(s, 'CARD_DONE');
  assert.deepEqual([next.cardIndex, next.completedCards, next.recordingState, next.retryUsed], [1, [1], 'idle', false]);
});

test('one retry per card; after it the learner goes on whatever they think of their answer', () => {
  let s = run(toSpeak(), 'REC_START', 'REC_READY', { type: 'REC_DONE', ok: true }, 'SHOW_MODEL', 'TRY_AGAIN');
  assert.deepEqual([s.recordingState, s.modelShown, s.retryUsed, s.cardIndex], ['idle', false, true, 0]);
  s = run(s, 'REC_START', 'REC_READY', { type: 'REC_DONE', ok: true }, 'SHOW_MODEL');
  assert.equal(transition(s, { type: 'TRY_AGAIN' }), s);
  assert.equal(run(s, 'CARD_DONE').cardIndex, 1);
});

test('no microphone: practise aloud, then the model and self-check; nothing blocks', () => {
  for (const reason of ['denied', 'unsupported', 'failed', 'hidden']) {
    let s = run(toSpeak(), 'REC_START', { type: 'REC_FAIL', reason });
    assert.deepEqual([s.recordingState, s.micNote], ['idle', reason]);
    s = run(s, 'ALOUD', 'SHOW_MODEL', 'CARD_DONE');
    assert.equal(s.cardIndex, 1);
  }
  const fresh = toSpeak();
  assert.equal(transition(fresh, { type: 'ALOUD' }), fresh); // offered only when recording is not possible
});

test('four cards finish the stage', () => {
  let s = toSpeak();
  for (let i = 0; i < 4; i++) s = cardDone(s);
  assert.deepEqual([s.phase, s.completedCards], [P.COMPLETE, [1, 2, 3, 4]]);
  assert.equal(run(s, 'REPLAY').phase, P.TEACH);
});

test('Task 1 lapse: only Task 1 is cleared; it can restart, or the learner can go on to speaking', () => {
  let s = run(toClassify(), tag('add'));
  assert.equal(inTask1(s), true);
  const stale = s.attemptId;
  s = run(s, { type: 'LAPSE', task: 1 });
  assert.deepEqual([s.phase, s.lapseOf, s.selectedTokenIds, s.highlightAttempts, s.tagAttemptsById, s.task1Done], [P.LAPSE, 1, [], 0, {}, false]);
  assert.equal(transition(s, { ...tag('different'), attemptId: stale }), s);
  assert.equal(run(s, 'RESTART_TASK').phase, P.LISTEN);
  assert.equal(run(s, 'CONTINUE_ANYWAY').phase, P.SPEAK);
  assert.equal(transition(toSpeak(), { type: 'LAPSE', task: 1 }).phase, P.SPEAK); // Task 1's clock cannot touch Task 2
});

test('Task 2 lapse: the cards restart from 1 with Task 1 still done; or the learner can finish', () => {
  let s = run(cardDone(cardDone(toSpeak())), 'REC_START', 'REC_READY');
  assert.equal(inTask2(s), true);
  s = run(s, { type: 'LAPSE', task: 2 });
  assert.deepEqual([s.phase, s.lapseOf, s.cardIndex, s.completedCards, s.recordingState, s.task1Done], [P.LAPSE, 2, 0, [], 'idle', true]);
  const again = run(s, 'RESTART_TASK');
  assert.deepEqual([again.phase, again.cardIndex, again.task1Done], [P.SPEAK, 0, true]);
  assert.equal(run(s, 'CONTINUE_ANYWAY').phase, P.COMPLETE);
  assert.equal(transition(toClassify(), { type: 'LAPSE', task: 2 }).phase, P.CLASSIFY);
});

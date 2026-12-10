// node --test stage-6/tests/logic.test.js   (inside segment-7)
import test from 'node:test';
import assert from 'node:assert/strict';
import { P, initialSession, transition, target, tagDone } from '../src/state-machine.js';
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
  assert.deepEqual([SPEAK.check, SPEAK.again, SPEAK.done], ['Did you use the same joining word?', 'Try again', 'Done']);
  assert.deepEqual([TIMING.stageLimitS, TIMING.clipCapMs], [720, 30000]); // 1.5 x the 8 minutes on the learning path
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

test('first wrong check: right words kept, wrong ones dropped; the hint waits for the Hint button', () => {
  let s = run(toHighlight(), sel(8, 15, 21, 3), 'CHECK'); // the last "and" is missing, "the" is wrong
  assert.deepEqual([s.selectedTokenIds, s.highlightAttempts, s.highlightResult, s.highlightHint, s.highlightKept, s.hintVisible], [[8, 15, 21], 1, null, 'and-happy', 3, false]);
  assert.equal(FIND.retry(3), 'You have 3 of the 4, and they stay chosen. Have another look.');
  assert.equal(FIND.retry(0), 'None of those join two ideas. Have another look.');
  s = run(s, sel(8, 15, 21, 30));
  assert.equal(s.hintVisible, false); // changing the words does not open it
  s = run(s, 'SHOW_HINT');
  assert.equal(s.hintVisible, true);
  assert.equal(transition(s, { type: 'SHOW_HINT' }), s);
  assert.equal(transition(toHighlight(), { type: 'SHOW_HINT' }).hintVisible, false); // not before a wrong check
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
  assert.deepEqual([tagDone(s), s.tagTried, s.tagAttemptsById.but, s.tagHint], [false, ['add'], 1, false]);
  assert.equal(transition(s, tag('add')), s);
  assert.equal(transition(toClassify(), { type: 'SHOW_HINT' }).tagHint, false); // no hint before a wrong try
  s = run(s, 'SHOW_HINT');
  assert.equal(s.tagHint, true);
  const right = run(s, tag('different'));
  assert.equal(right.tagResults.but, 'correct');
  const shown = run(s, tag('reason'));
  assert.deepEqual([shown.tagResults.but, tagDone(shown)], ['revealed', true]);
  assert.equal(transition(shown, { type: 'SHOW_HINT' }), shown); // the answer is out: no hint
  assert.equal(run(shown, 'NEXT_TAG').tagIndex, 1); // the next word comes once settled (main.js sends NEXT_TAG after the feedback)
  assert.deepEqual([run(shown, 'NEXT_TAG').tagTried, run(shown, 'NEXT_TAG').tagHint], [[], false]);
});

test('four words classified -> speaking, with Task 1 marked done', () => {
  const s = toSpeak();
  assert.deepEqual([s.phase, s.task1Done, s.cardIndex, s.recordingState, s.modelShown], [P.SPEAK, true, 0, 'idle', false]);
});

test('a speaking card: record, then the model (main.js asks for it straight after), then the card can finish', () => {
  let s = toSpeak();
  assert.equal(transition(s, { type: 'SHOW_MODEL' }), s); // no model before an attempt
  assert.equal(transition(s, { type: 'CARD_DONE' }), s);
  s = run(s, 'REC_START', 'REC_READY');
  assert.equal(s.recordingState, 'recording');
  s = run(s, { type: 'REC_DONE', ok: true });
  assert.equal(s.modelShown, false);
  assert.equal(transition(s, { type: 'CARD_DONE' }), s); // not before the model
  s = run(s, 'SHOW_MODEL');
  assert.equal(s.modelShown, true);
  const next = run(s, 'CARD_DONE');
  assert.deepEqual([next.cardIndex, next.completedCards, next.recordingState, next.retryUsed], [1, [1], 'idle', false]);
});

test('one retry per card; after it the card moves on whatever the learner thinks of their answer', () => {
  let s = run(toSpeak(), 'REC_START', 'REC_READY', { type: 'REC_DONE', ok: true }, 'SHOW_MODEL', 'TRY_AGAIN');
  assert.deepEqual([s.recordingState, s.modelShown, s.retryUsed, s.cardIndex], ['idle', false, true, 0]);
  s = run(s, 'REC_START', 'REC_READY', { type: 'REC_DONE', ok: true }, 'SHOW_MODEL');
  assert.equal(transition(s, { type: 'TRY_AGAIN' }), s);
  assert.equal(run(s, 'CARD_DONE').cardIndex, 1);
});

test('no microphone, or a recording cut short: say it aloud and choose Done, then the model; nothing blocks', () => {
  for (const reason of ['denied', 'unsupported', 'failed', 'hidden', 'paused']) {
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

test('a recording stopped by Pause is discarded and the card is ready again', () => {
  let s = run(toSpeak(), 'REC_START', 'REC_READY', { type: 'REC_FAIL', reason: 'paused' });
  assert.deepEqual([s.recordingState, s.micNote, s.modelShown], ['idle', 'paused', false]);
  s = run(s, 'REC_START', 'REC_READY', { type: 'REC_DONE', ok: true });
  assert.deepEqual([s.recordingState, s.micNote], ['recorded', null]);
});

test('a late event from an earlier card or run changes nothing', () => {
  const s = cardDone(toSpeak());
  const stale = s.attemptId - 1;
  assert.equal(transition(s, { type: 'CARD_DONE', attemptId: stale }), s);
  assert.equal(transition(s, { type: 'REC_START', attemptId: stale }), s);
  const fresh = initialSession();
  assert.equal(transition(fresh, { type: 'TO_HIGHLIGHT' }), fresh); // not before Start
});

// node --test stage-7/tests/logic.test.js   (inside segment-7)
import test from 'node:test';
import assert from 'node:assert/strict';
import { P, initialSession, transition, messagesOf, restore } from '../src/state-machine.js';
import { TURNS, INSTRUCTION, chipText, hintText, CHECKS, NOTES, COPY, END, TIMING, STORE_KEY } from '../src/content.js';
import { validateReply, segments } from '../src/validation.js';

const run = (s, ...events) => events.reduce((acc, e) => transition(acc, typeof e === 'string' ? { type: e } : e), s);
const type = (text) => ({ type: 'DRAFT', text });
const reply = (s, text) => run(s, type(text), 'SEND', 'ADVANCE');
const allFour = () => TURNS.reduce((s, t) => reply(s, t.model), initialSession());

test('curriculum copy, word for word, in order', () => {
  assert.equal(INSTRUCTION, 'Reply in one sentence. Join your ideas using the word shown.');
  assert.deepEqual(TURNS.map((t, i) => [t.ask, chipText(i), t.model, t.ack]), [
    ['Hi! Can you come to the market today?', 'use: but', 'I want to come, but I am busy till 5.', 'Oh OK!'],
    ['OK! What do you need to buy?', 'use: and', 'I need a notebook and a pen.', 'Nice!'],
    ['Why do you need them?', 'use: because', 'I need them because my classes start tomorrow.', 'Good luck!'],
    ['How was your first day?', 'use: and / but', 'I got lost, but Meera helped me.', 'So happy for you!'],
  ]);
  assert.deepEqual([0, 1, 2, 3].map(hintText), ["Use 'but' to join your two ideas.", "Use 'and' to join your two ideas.", "Use 'because' to join your two ideas.", "Use 'and' or 'but' to join your two ideas."]);
  assert.deepEqual(CHECKS.map((c) => c.label), ['Joining word used', 'Capital letter', 'End punctuation']);
  assert.deepEqual([NOTES.capital, NOTES.punctuation], ['Start with a capital letter.', 'End with a full stop.']);
  assert.equal(COPY.compareLine, "Your replies don't have to match. Check: did you use the joining word to join two ideas?");
  assert.equal(END.narration.text, 'Ananya and Meera found Room 12. Next, they have to fill in a form.');
  assert.equal(END.next, 'Next: Filling the Form');
  assert.deepEqual([TIMING.stageLimitS, STORE_KEY], [900, 'segment7.stage7.v1']); // 1.5 x the 10 minutes on the learning path
});

test('validation: whole words only, any case; capital and punctuation are advice', () => {
  assert.equal(validateReply('I like butter', 0).joiningWord, false); // "butter" is not "but"
  assert.equal(validateReply('I want candy', 1).joiningWord, false); // "candy" is not "and"
  assert.equal(validateReply('BUT I am busy', 0).joiningWord, true);
  assert.equal(validateReply('ok,but no', 0).joiningWord, true);
  assert.equal(validateReply('pens and books', 3).joiningWord, true); // turn 4 takes either
  assert.equal(validateReply('lost but helped', 3).joiningWord, true);
  assert.equal(validateReply('lost and tired but happy', 3).joiningWord, true); // both is fine
  assert.equal(validateReply('because', 1).joiningWord, false); // the word asked for, not just any joining word
  assert.deepEqual(validateReply('  i want to come, but i am busy  ', 0), { joiningWord: true, capital: false, punctuation: false });
  for (const end of ['.', '?', '!']) assert.equal(validateReply(`I can, but later${end}`, 0).punctuation, true);
  assert.deepEqual(validateReply('', 0), { joiningWord: false, capital: false, punctuation: false });
  for (const [i, t] of TURNS.entries()) assert.deepEqual(validateReply(t.model, i), { joiningWord: true, capital: true, punctuation: true });
});

test('marking joining words never changes the text', () => {
  const text = 'But i am BUSY,but  butter & and?';
  const parts = segments(text, ['but']);
  assert.equal(parts.map((p) => p.text).join(''), text);
  assert.deepEqual(parts.filter((p) => p.join).map((p) => p.text), ['But', 'but']);
  assert.deepEqual(segments('x and y but z', ['and', 'but']).filter((p) => p.join).map((p) => p.text), ['and', 'but']);
  assert.deepEqual(segments('', ['and']), []);
});

test('the chat opens with the first question and nothing else', () => {
  const s = initialSession();
  assert.deepEqual(messagesOf(s), [{ id: 'ask-0', from: 'sana', text: 'Hi! Can you come to the market today?' }]);
  assert.deepEqual([s.phase, s.turnIndex, s.stage, s.draft], [P.CHAT, 0, 'asking', '']);
});

test('a reply with the word is sent exactly as typed, even without a capital or full stop', () => {
  const raw = '  i can come but  only after 5 ';
  let s = run(initialSession(), type(raw), 'SEND');
  assert.deepEqual([s.stage, s.replies[0], s.draft], ['acking', { text: raw, assisted: false, skipped: false }, '']);
  assert.equal(transition(s, { type: 'SEND' }), s); // a second tap while Sana answers adds nothing
  assert.equal(transition(s, type('x')), s);
  assert.deepEqual(messagesOf(s).map((m) => m.id), ['ask-0', 'me-0']); // her answer has not come yet; no example is inserted
  s = run(s, 'ADVANCE');
  assert.deepEqual(messagesOf(s).map((m) => [m.from, m.text]), [['sana', TURNS[0].ask], ['me', raw], ['sana', 'Oh OK!'], ['sana', TURNS[1].ask]]);
  assert.deepEqual([s.turnIndex, s.stage, s.attemptsByTurn[1]], [1, 'asking', 0]);
});

test('Send without the word: neutral first, the hint only from the Hint button, the example on the second try', () => {
  let s = run(initialSession(), type('I am busy today.'), 'SEND');
  assert.deepEqual([s.feedback, s.attemptsByTurn[0], s.replies[0], s.stage], ['neutral', 1, null, 'asking']); // nothing is appended
  s = run(s, type('I am busy today'));
  assert.equal(s.feedback, 'neutral'); // typing does not open the hint
  assert.equal(transition(initialSession(), { type: 'SHOW_HINT' }).feedback, null); // no hint before a wrong try
  s = run(s, 'SHOW_HINT');
  assert.equal(s.feedback, 'hint');
  s = run(s, 'SEND');
  assert.deepEqual([s.feedback, s.attemptsByTurn[0]], ['reveal', 2]);
  assert.equal(transition(s, { type: 'SHOW_HINT' }), s); // the example is out: no hint
  assert.equal(transition(initialSession(), { type: 'USE_EXAMPLE' }).draft, ''); // not offered earlier
  const right = run(s, type('I want to, but I am busy.'), 'SEND');
  assert.deepEqual([right.stage, right.replies[0].assisted], ['acking', false]); // still free to write their own
});

test('"Use example" fills the box, the learner sends it, and it is marked as assisted', () => {
  let s = run(initialSession(), 'SEND', type('no'), 'SEND', 'USE_EXAMPLE');
  assert.deepEqual([s.draft, s.exampleUsed, s.replies[0], s.stage], [TURNS[0].model, true, null, 'asking']); // not sent for them
  s = run(s, 'SEND', 'ADVANCE');
  assert.deepEqual(s.replies[0], { text: TURNS[0].model, assisted: true, skipped: false });
  assert.equal(s.exampleUsed, false); // the next turn starts clean
});

test('Skip (no longer on screen; kept for saved conversations) moves on without a reply and without an acknowledgement', () => {
  let s = run(initialSession(), 'SEND', type('no'), 'SEND', 'SKIP');
  assert.deepEqual([s.stage, s.replies[0]], ['acking', { text: '', assisted: false, skipped: true }]);
  s = run(s, 'ADVANCE');
  assert.deepEqual(messagesOf(s).map((m) => m.id), ['ask-0', 'skip-0', 'ask-1']);
  assert.equal(transition(initialSession(), { type: 'SKIP' }).replies[0], null); // only after the second try
});

test('after the fourth reply the comparison, then the end card (main.js moves on by itself)', () => {
  let s = allFour();
  assert.deepEqual([s.turnIndex, s.stage, s.phase], [4, 'done', P.CHAT]);
  assert.equal(messagesOf(s).length, 12); // four questions, four replies, four acknowledgements
  assert.equal(messagesOf(s).at(-1).text, 'So happy for you!');
  assert.equal(transition(s, { type: 'SEND' }), s);
  assert.equal(transition(initialSession(), { type: 'COMPARE' }).phase, P.CHAT); // not before the chat is over
  s = run(s, 'COMPARE');
  assert.equal(s.phase, P.COMPARE);
  assert.equal(transition(s, { type: 'FINISH' }), s); // the end card comes only after the comparison
  s = run(s, 'TO_END', 'FINISH');
  assert.equal(s.phase, P.COMPLETE);
});

test('there is no lapse any more: time is the lesson kit\'s, and an old saved lapse comes back as the chat', () => {
  const s = run(reply(initialSession(), 'Yes but late.'), type('half a thought'));
  assert.equal(transition(s, { type: 'LAPSE' }), s);
  assert.equal(transition(s, { type: 'RESUME' }), s);
  const back = restore({ ...JSON.parse(JSON.stringify(s)), phase: 'lapse' });
  assert.deepEqual([back.phase, back.turnIndex, back.draft], [P.CHAT, 1, 'half a thought']);
  assert.equal(transition(s, { type: 'COMPARE' }), s); // the comparison needs all four
  assert.deepEqual(restore({ ...JSON.parse(JSON.stringify(s)), phase: 'compare' }), initialSession());
});

test('reload: the conversation is rebuilt from what was saved, with no doubled messages', () => {
  const s = run(reply(reply(initialSession(), 'Yes, but late.'), 'A pen and a book.'), type('I need them bec'));
  const saved = JSON.parse(JSON.stringify(s));
  const back = restore(saved);
  assert.deepEqual(messagesOf(back), messagesOf(s));
  assert.deepEqual([back.turnIndex, back.draft, back.replies[0].text], [2, 'I need them bec', 'Yes, but late.']);
  assert.equal(new Set(messagesOf(back).map((m) => m.id)).size, messagesOf(back).length);
  // saved while Sana was answering: her answer and the next question are there once
  const mid = restore(JSON.parse(JSON.stringify(run(initialSession(), type('ok but no'), 'SEND'))));
  assert.deepEqual(messagesOf(mid).map((m) => m.id), ['ask-0', 'me-0', 'ack-0', 'ask-1']);
  assert.equal(restore(JSON.parse(JSON.stringify(run(allFour(), 'COMPARE')))).phase, P.COMPARE);
  for (const junk of [null, 'x', {}, { replies: [1] }, { phase: 'complete', replies: [null, null, null, null] }]) assert.deepEqual(restore(junk), initialSession());
});

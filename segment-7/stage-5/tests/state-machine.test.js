// node --test stage-5/tests/state-machine.test.js   (inside segment-7)
import test from 'node:test';
import assert from 'node:assert/strict';
import { V, initialSession, transition, isSuccess, choiceOf, canChoose } from '../src/state-machine.js';
import { PARTS, CHECKLIST, NARRATION, QUESTION, TIMING, situationText, successFeedback, revealedFeedback } from '../src/content.js';

const run = (s, ...events) => events.reduce((acc, e) => transition(acc, typeof e === 'string' ? { type: e } : e), s);
const pick = (choiceId) => ({ type: 'SELECT', choiceId });
const toChoice = () => run(initialSession(), 'START', 'CONTINUE', 'OPENING_END');
const partDone = (s) => run(s, 'CONTINUE', 'OPENING_END', pick('b'), 'REPLY_END', 'NEXT');
const toInput = () => run(partDone(partDone(run(initialSession(), 'START'))), 'CONTINUE', 'OPENING_END');

test('curriculum copy: the narrator, the checklist and both conversations, word for word', () => {
  assert.equal(NARRATION.text, "Sometimes people don't understand you. Say it another way.");
  assert.deepEqual(CHECKLIST.map((c, i) => `${i + 1} ${c.text}`), ['1 Short, simple words', '2 Say the key word clearly', '3 Add a place or detail', '4 Show or point', '5 Check: “Is that clear?”']);
  assert.equal(QUESTION, 'What do you say now?');
  const [a, b, c] = PARTS;
  assert.equal(situationText(a), 'You said: “My house is near the market.” The delivery person does not understand.');
  assert.equal(a.opening.text, "Madam, I'm near the market. Where is your house?");
  assert.deepEqual(a.choices.map((x) => [x.id, x.learnerText, x.npcText, x.portrait, x.feedback, x.next]), [
    ['a', 'Near the market, I told you!', 'I am at the market only! Which market?', 'annoyed', "Saying it louder doesn't help. Add a place or a detail.", 'retry'],
    ['b', 'The vegetable market. My house is just past the temple. Blue gate. Is that clear?', "OK, I can see the temple. Blue gate. I'm coming.", 'happy', 'Yes. You used a landmark, a detail and a check.', 'next'],
    ['c', "It's there only, you know.", "Sorry, I don't know this area.", 'confused', "'There' and 'you know' don't tell him anything. Use a landmark.", 'retry'],
  ]);
  assert.equal(situationText(b), 'You said: “I want a charger.” She brings a laptop charger.');
  assert.equal(b.opening.text, 'This one?');
  assert.deepEqual(b.choices.map((x) => [x.id, x.learnerText, x.npcText, x.portrait, x.feedback, x.next]), [
    ['a', 'Charger, charger!', 'Charger only, no? This is a charger.', 'annoyed', "Repeating the same word doesn't help. Say what kind of charger.", 'retry'],
    ['b', 'A phone charger. For this phone. Type-C.', 'Ah, Type-C. Here.', 'happy', "Yes. Short words, the key word 'phone', and you showed it.", 'next'],
    ['c', 'No, not that.', 'Which phone?', 'confused', 'Now say what you do want.', 'retry'],
  ]);
  assert.equal(b.choices[1].showsPhone, true);
  assert.equal(c.prompt, 'You want to go to Gandhi Hospital. The driver does not understand. Say it another way.');
  assert.equal(c.opening.text, 'Kahan? Where?');
  assert.equal(c.model.text, 'Gandhi Hospital. The big hospital. Near the bus stand. Is that clear?');
  assert.deepEqual([a, b].flatMap((p) => p.choices.map((x) => x.audioId)), ['delivery_a', 'delivery_b', 'delivery_c', 'shop_a', 'shop_b', 'shop_c']);
});

test('the bar: "Yes." is dropped from the good reply; a shown reply carries its words and why', () => {
  assert.equal(successFeedback(PARTS[0].choices[1]), 'You used a landmark, a detail and a check.');
  assert.equal(successFeedback(PARTS[1].choices[1]), "Short words, the key word 'phone', and you showed it.");
  assert.equal(revealedFeedback(PARTS[0]), '“The vegetable market. My house is just past the temple. Blue gate. Is that clear?” It has a landmark, a detail and a check.');
  assert.equal(revealedFeedback(PARTS[1]), "“A phone charger. For this phone. Type-C.” Short words, the key word 'phone', and you show your phone.");
  // each hint points at one checklist point, and names it
  assert.deepEqual(PARTS.slice(0, 2).map((p) => [p.hint.item, p.hint.text.startsWith(`Point ${p.hint.item + 1}:`)]), [[2, true], [1, true]]);
});

test('the stage timer is 1.5 times the learning path’s 9 minutes, in one place', () => {
  assert.equal(TIMING.stageLimitS, 810);
  assert.equal(TIMING.recordCapMs, 30000);
});

test('a chat part: situation, the opening line, three replies; replies are locked while a line plays', () => {
  let s = run(initialSession(), 'START');
  assert.deepEqual([s.view, s.partIndex, s.portrait, s.chatMessages], [V.INTRO, 0, 'neutral', []]);
  assert.equal(transition(s, pick('b')), s);
  s = run(s, 'CONTINUE');
  assert.equal(s.view, V.OPENING);
  assert.deepEqual(s.chatMessages.map((m) => [m.from, m.text]), [['npc', "Madam, I'm near the market. Where is your house?"]]);
  assert.equal(transition(s, pick('b')), s); // the opening line is still playing
  s = run(s, 'OPENING_END');
  assert.deepEqual([s.view, canChoose(s)], [V.CHOICE, true]);
});

test('a first wrong reply: its answer and face, "not quite", and the other two replies stay open', () => {
  for (const [partIndex, start] of [[0, toChoice()], [1, run(partDone(run(initialSession(), 'START')), 'CONTINUE', 'OPENING_END')]]) {
    for (const id of ['a', 'c']) {
      const c = PARTS[partIndex].choices.find((x) => x.id === id);
      let s = run(start, pick(id));
      assert.deepEqual([s.view, s.selectedChoice, s.portrait, s.tried, s.attemptCount], [V.REPLY, id, c.portrait, [id], 1]);
      assert.deepEqual(s.chatMessages.map((m) => [m.from, m.text]).slice(1), [['me', c.learnerText], ['npc', c.npcText]]);
      assert.equal(transition(s, pick('b')), s); // no second reply while the answer plays
      s = run(s, 'REPLY_END');
      assert.deepEqual([s.view, s.resolved, isSuccess(s), choiceOf(s).feedback, canChoose(s)], [V.RESULT, null, false, c.feedback, true]);
      assert.equal(transition(s, { type: 'NEXT' }), s); // a first wrong reply never moves on
      assert.equal(transition(s, pick(id)), s); // the same wrong reply cannot be chosen again
      const other = id === 'a' ? 'c' : 'a';
      const again = run(s, pick(other));
      assert.deepEqual([again.view, again.tried, again.chatMessages.length, again.chatMessages[1].text], [V.REPLY, [id, other], 3, PARTS[partIndex].choices.find((x) => x.id === other).learnerText]); // the abandoned branch is cleared
      assert.equal(run(s, pick('b'), 'REPLY_END').resolved, 'correct');
    }
  }
});

test('the good reply finishes the part; NEXT then moves exactly one part', () => {
  let s = run(toChoice(), pick('b'), 'REPLY_END');
  assert.deepEqual([isSuccess(s), s.resolved, s.portrait, s.completedParts, canChoose(s)], [true, 'correct', 'happy', [], false]);
  assert.equal(transition(s, pick('a')), s);
  const before = s.sessionId;
  s = run(s, 'NEXT');
  assert.deepEqual([s.view, s.partIndex, s.completedParts, s.sessionId, s.attemptCount, s.tried], [V.INTRO, 1, ['A'], before + 1, 0, []]);
  assert.equal(transition(s, { type: 'NEXT', sessionId: before }), s); // a late wait from the screen before
  assert.equal(transition(s, { type: 'NEXT' }), s);
});

test('a second wrong reply: the good reply is shown in the chat with the happy answer, then the part moves on', () => {
  for (const order of [['a', 'c'], ['c', 'a']]) {
    let s = run(toChoice(), pick(order[0]), 'REPLY_END', pick(order[1]));
    assert.deepEqual([s.view, s.attemptCount], [V.REPLY, 2]);
    s = run(s, 'REPLY_END');
    assert.deepEqual([s.view, s.resolved, s.portrait, canChoose(s)], [V.RESULT, 'revealed', 'happy', false]);
    assert.deepEqual(s.chatMessages.map((m) => [m.from, m.text, !!m.shown]).slice(1), [['me', PARTS[0].choices[1].learnerText, true], ['npc', PARTS[0].choices[1].npcText, false]]);
    assert.equal(transition(s, pick('b')), s); // nothing more to choose
    s = run(s, 'NEXT');
    assert.deepEqual([s.view, s.partIndex, s.completedParts], [V.INTRO, 1, ['A']]);
  }
});

test('part C: the microphone is not opened on entry; Speak and Type keep their own work', () => {
  let s = toInput();
  assert.deepEqual([s.view, s.partIndex, s.inputMode, s.recording, s.completedParts], [V.INPUT, 2, 'speak', 'none', ['A', 'B']]);
  s = run(s, { type: 'SET_MODE', mode: 'type' }, { type: 'DRAFT', text: 'Gandhi Hospital, please.  Big one!' });
  s = run(s, { type: 'SET_MODE', mode: 'speak' }, 'REC_START', 'REC_READY');
  assert.equal(s.recording, 'recording');
  assert.equal(transition(s, { type: 'SET_MODE', mode: 'type' }), s); // not while recording
  assert.equal(transition(s, { type: 'SUBMIT' }), s);
  s = run(s, { type: 'REC_DONE', ok: true }, { type: 'SET_MODE', mode: 'type' });
  assert.deepEqual([s.typedDraft, s.recording], ['Gandhi Hospital, please.  Big one!', 'recorded']); // both kept across the switch
  const typed = run(s, 'SUBMIT');
  assert.deepEqual(typed.submittedResponse, { kind: 'text', text: 'Gandhi Hospital, please.  Big one!' }); // exactly as typed; the recording is not mixed in
  const spoken = run(s, { type: 'SET_MODE', mode: 'speak' }, 'SUBMIT');
  assert.deepEqual(spoken.submittedResponse, { kind: 'audio' });
  assert.equal(spoken.view, V.CHECKLIST);
});

test('an empty response is never wrong: a gentle note, and sending nothing again goes on to the model', () => {
  let s = run(toInput(), { type: 'SET_MODE', mode: 'type' }, 'SUBMIT');
  assert.deepEqual([s.view, s.emptyNotice], [V.INPUT, true]);
  const typed = run(s, { type: 'DRAFT', text: 'Hospital' });
  assert.equal(typed.emptyNotice, false); // typing clears the note
  assert.equal(run(typed, 'SUBMIT').view, V.CHECKLIST);
  s = run(s, { type: 'DRAFT', text: '   ' }, 'SUBMIT');
  assert.deepEqual([s.view, s.emptyNotice], [V.INPUT, true]); // only spaces: the same note
  s = run(s, 'SUBMIT');
  assert.deepEqual([s.view, s.submittedResponse], [V.MODEL, { kind: 'none' }]);
  assert.equal(run(toInput(), 'SKIP_RESPONSE').view, V.MODEL);
});

test('a refused, failed or interrupted microphone leaves the learner free to type or record again', () => {
  for (const reason of ['denied', 'unsupported', 'failed', 'hidden', 'paused']) {
    const s = run(toInput(), 'REC_START', { type: 'REC_FAIL', reason });
    assert.deepEqual([s.view, s.recording, s.micNote], [V.INPUT, 'none', reason]);
    assert.equal(run(s, { type: 'SET_MODE', mode: 'type' }).inputMode, 'type');
    assert.equal(run(s, 'REC_START').micNote, null);
  }
  const lost = run(toInput(), 'REC_START', 'REC_READY', { type: 'REC_DONE', ok: false });
  assert.deepEqual([lost.recording, lost.micNote], ['none', 'failed']);
  const again = run(toInput(), 'REC_START', 'REC_READY', { type: 'REC_DONE', ok: true }, 'REC_DISCARD');
  assert.equal(again.recording, 'none');
});

test('self-check: every combination is accepted, none is needed, and the model comes only after it', () => {
  const base = run(toInput(), { type: 'SET_MODE', mode: 'type' }, { type: 'DRAFT', text: 'Hospital' }, 'SUBMIT');
  assert.equal(base.view, V.CHECKLIST);
  for (let mask = 0; mask < 32; mask++) {
    let s = base;
    for (let i = 0; i < 5; i++) if (mask & (1 << i)) s = run(s, { type: 'TICK', index: i });
    assert.deepEqual(s.checkedItems, [0, 1, 2, 3, 4].map((i) => !!(mask & (1 << i))));
    s = run(s, 'SHOW_MODEL');
    assert.equal(s.view, V.MODEL);
    assert.equal(run(s, 'NEXT').view, V.COMPLETE);
  }
  const s = run(base, { type: 'TICK', index: 1 }, { type: 'TICK', index: 1 }, { type: 'TICK', index: 9 });
  assert.deepEqual(s.checkedItems, [false, false, false, false, false]);
  const input = toInput();
  assert.equal(transition(input, { type: 'SHOW_MODEL' }), input); // the model cannot be reached without going through the response step
});

test('finishing: all three parts are marked, once; Play again starts afresh with a new session id', () => {
  let s = run(toInput(), 'SKIP_RESPONSE', 'NEXT');
  assert.deepEqual([s.view, s.completedParts, s.typedDraft, s.submittedResponse], [V.COMPLETE, ['A', 'B', 'C'], '', null]);
  assert.equal(transition(s, { type: 'NEXT' }), s);
  const again = run(s, 'REPLAY');
  assert.deepEqual([again.view, again.completedParts, again.sessionId > s.sessionId], [V.TEACHING, [], true]);
});

test('time is up, or Start again: the whole stage starts again and nothing is kept', () => {
  let s = run(toInput(), { type: 'SET_MODE', mode: 'type' }, { type: 'DRAFT', text: 'abc' }, 'SUBMIT', { type: 'TICK', index: 0 });
  const stale = s.sessionId;
  s = run(s, 'RESTART');
  assert.deepEqual([s.view, s.partIndex, s.completedParts, s.typedDraft, s.submittedResponse, s.checkedItems.some(Boolean), s.sessionId > stale], [V.TEACHING, 0, [], '', null, false, true]);
  assert.equal(transition(s, { type: 'SHOW_MODEL', sessionId: stale }), s);
  assert.equal(transition(s, { type: 'REC_READY', sessionId: stale }), s); // a late permission answer
  // in the middle of a reply
  const a = run(toChoice(), pick('a'), 'RESTART');
  assert.deepEqual([a.view, a.chatMessages, a.attemptCount, a.tried], [V.TEACHING, [], 0, []]);
});

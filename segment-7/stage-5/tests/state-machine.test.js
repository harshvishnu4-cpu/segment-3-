// node --test stage-5/tests/state-machine.test.js   (inside segment-7)
import test from 'node:test';
import assert from 'node:assert/strict';
import { V, initialSession, transition, isTimed, isSuccess, choiceOf } from '../src/state-machine.js';
import { PARTS, CHECKLIST, NARRATION, QUESTION, situationText, PART_LIMIT_MS, RECORD_CAP_MS } from '../src/content.js';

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
  assert.deepEqual([PART_LIMIT_MS, RECORD_CAP_MS], [180000, 30000]);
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
  assert.equal(s.view, V.CHOICE);
});

test('each wrong reply: its own answer, expression and feedback, then back to the first line with every reply open', () => {
  for (const [partIndex, start] of [[0, toChoice()], [1, run(partDone(run(initialSession(), 'START')), 'CONTINUE', 'OPENING_END')]]) {
    for (const id of ['a', 'c']) {
      const c = PARTS[partIndex].choices.find((x) => x.id === id);
      let s = run(start, pick(id));
      assert.deepEqual([s.view, s.selectedChoice, s.portrait], [V.REPLY, id, c.portrait]);
      assert.deepEqual(s.chatMessages.map((m) => [m.from, m.text]).slice(1), [['me', c.learnerText], ['npc', c.npcText]]);
      assert.equal(transition(s, pick('b')), s); // no second reply while the answer plays
      s = run(s, 'REPLY_END');
      assert.deepEqual([s.view, isSuccess(s), choiceOf(s).feedback], [V.RESULT, false, c.feedback]);
      assert.equal(transition(s, { type: 'NEXT' }), s); // a wrong reply never opens Next
      s = run(s, 'RETRY');
      assert.deepEqual([s.view, s.selectedChoice, s.portrait, s.chatMessages.length, s.attemptCount, s.partIndex], [V.CHOICE, null, 'neutral', 1, 1, partIndex]);
      assert.equal(run(s, pick(id)).view, V.REPLY); // the same reply may be tried again: nothing is taken away
    }
  }
});

test('the good reply finishes the part; only then does Next move on, and it moves exactly one part', () => {
  let s = run(toChoice(), pick('b'), 'REPLY_END');
  assert.deepEqual([isSuccess(s), s.portrait, s.completedParts], [true, 'happy', []]);
  assert.equal(transition(s, { type: 'RETRY' }), s);
  const before = s.sessionId;
  s = run(s, 'NEXT');
  assert.deepEqual([s.view, s.partIndex, s.completedParts, s.sessionId, s.attemptCount], [V.INTRO, 1, ['A'], before + 1, 0]);
  assert.equal(transition(s, { type: 'NEXT', sessionId: before }), s); // a second tap from the screen before
  assert.equal(transition(s, { type: 'NEXT' }), s);
});

test('retries are unlimited and never choose for the learner', () => {
  let s = toChoice();
  for (let i = 0; i < 6; i++) s = run(s, pick(i % 2 ? 'a' : 'c'), 'REPLY_END', 'RETRY');
  assert.deepEqual([s.view, s.attemptCount, s.selectedChoice], [V.CHOICE, 6, null]);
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

test('an empty response is never wrong: a gentle note, and a way on to the model', () => {
  let s = run(toInput(), 'SUBMIT');
  assert.deepEqual([s.view, s.emptyNotice], [V.INPUT, true]);
  s = run(s, { type: 'SET_MODE', mode: 'type' }, { type: 'DRAFT', text: '   ' }, 'SUBMIT');
  assert.deepEqual([s.view, s.emptyNotice], [V.INPUT, true]);
  s = run(s, 'SKIP_RESPONSE');
  assert.deepEqual([s.view, s.submittedResponse], [V.MODEL, { kind: 'none' }]);
});

test('a refused or failed microphone leaves the learner free to type or record again', () => {
  for (const reason of ['denied', 'unsupported', 'failed', 'hidden']) {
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

test('finishing: all three parts are marked, once', () => {
  let s = run(toInput(), 'SKIP_RESPONSE', 'NEXT');
  assert.deepEqual([s.view, s.completedParts, s.typedDraft, s.submittedResponse], [V.COMPLETE, ['A', 'B', 'C'], '', null]);
  assert.equal(transition(s, { type: 'NEXT' }), s);
  assert.equal(run(s, 'REPLAY').view, V.TEACHING);
});

test('timeout: only the part in hand restarts, and what was typed, recorded or ticked in it is cleared', () => {
  let s = run(toInput(), { type: 'SET_MODE', mode: 'type' }, { type: 'DRAFT', text: 'abc' }, 'SUBMIT', { type: 'TICK', index: 0 });
  const stale = s.sessionId;
  s = run(s, 'TIMEOUT');
  assert.deepEqual([s.view, s.partIndex, s.completedParts, s.typedDraft, s.submittedResponse, s.checkedItems.some(Boolean), s.sessionId], [V.TIMEOUT, 2, ['A', 'B'], '', null, false, stale + 1]);
  assert.equal(transition(s, { type: 'SHOW_MODEL', sessionId: stale }), s);
  assert.equal(transition(s, { type: 'REC_READY', sessionId: stale }), s); // a late permission answer
  s = run(s, 'RESTART_PART');
  assert.deepEqual([s.view, s.partIndex, s.completedParts], [V.INTRO, 2, ['A', 'B']]);
  // part A, in the middle of an answer
  let a = run(toChoice(), pick('a'));
  a = run(a, 'TIMEOUT', 'RESTART_PART');
  assert.deepEqual([a.view, a.partIndex, a.chatMessages, a.attemptCount], [V.INTRO, 0, [], 0]);
});

test('the clock: runs from the situation, through wrong replies, and stops once a part is won', () => {
  assert.equal(isTimed(initialSession()), false); // the teaching card is outside the limit
  const intro = run(initialSession(), 'START');
  assert.equal(isTimed(intro), true);
  const wrong = run(toChoice(), pick('a'), 'REPLY_END');
  assert.equal(isTimed(wrong), true);
  assert.equal(isTimed(run(wrong, 'RETRY')), true);
  const won = run(toChoice(), pick('b'), 'REPLY_END');
  assert.equal(isTimed(won), false);
  assert.equal(transition(won, { type: 'TIMEOUT' }), won); // a finished part is never restarted
  const model = run(toInput(), 'SKIP_RESPONSE');
  assert.equal(isTimed(model), true); // part C is timed until Continue
  const done = run(model, 'NEXT');
  assert.equal(transition(done, { type: 'TIMEOUT' }), done);
});

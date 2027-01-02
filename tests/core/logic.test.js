import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectLocale } from '../../src/core/locale.js';
import { DEFAULT_SETTINGS, resetSettings, sanitizeSettings } from '../../src/core/settings.js';
import { eligibleQuestions, resultDuration } from '../../src/core/game/rules.js';
import { parseRoute } from '../../src/core/routes.js';
import { mapKey } from '../../src/core/keymap.js';
import { moveHighlight } from '../../src/core/highlight.js';
import { evaluate } from '../../src/core/requirements.js';
import { parseQuiz } from '../../src/core/content/quiz.js';
import { scoreRound } from '../../src/core/scoring.js';
import { createMatch } from '../../src/core/game/engine.js';
import { createQuestionHistoryStore, createRecentQuizStore } from '../../src/platform/storage.js';
import { filterQuizzes } from '../../src/core/content/catalog.js';

const available = ['en', 'hu'];

test('catalog search ignores case and accents and combines category/content-language filters (SCR-013, SCR-014)', () => {
  const quizzes = [
    { title: 'Vármegyék', description: 'Magyarország székhelyei', categoryId: 'geography', language: 'hu' },
    { title: 'Science', description: 'Everyday facts', categoryId: 'science', language: 'en' },
  ];
  assert.deepEqual(filterQuizzes(quizzes, { query: '  VARMEGYE\u0301K ' }), [quizzes[0]]);
  assert.deepEqual(filterQuizzes(quizzes, { query: 'szekhelyei' }), [quizzes[0]]);
  assert.deepEqual(filterQuizzes(quizzes, { query: 'facts', category: 'science', language: 'en' }), [quizzes[1]]);
  assert.deepEqual(filterQuizzes(quizzes, { category: 'geography', language: 'en' }), []);
  assert.deepEqual(filterQuizzes(quizzes), quizzes);
});

test('recent quiz identities survive a new store, are bounded and report unavailable storage (SCR-017)', () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const store = createRecentQuizStore(storage);
  const ids = Array.from({ length: 10 }, (_, index) => `quiz-${index}`);
  assert.equal(store.save(ids), true);
  assert.deepEqual(createRecentQuizStore(storage).load(), ids.slice(0, 8));
  const blocked = createRecentQuizStore({ getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } });
  assert.deepEqual(blocked.load(), []);
  assert.equal(blocked.save(ids), false);
});

test('language: explicit choice, then first translated preference, then English', () => {
  assert.equal(selectLocale(null, ['hu-HU', 'en'], available), 'hu');
  assert.equal(selectLocale(null, ['de-DE', 'HU'], available), 'hu');
  assert.equal(selectLocale(null, ['de-DE', 'fr'], available), 'en');
  assert.equal(selectLocale(null, [], available), 'en');
  assert.equal(selectLocale('en', ['hu-HU'], available), 'en');
  assert.equal(selectLocale('xx', ['hu'], available), 'hu');
});

test('settings: invalid stored values are dropped and reset keeps the language', () => {
  const defaults = sanitizeSettings(null, available);
  assert.deepEqual(defaults, DEFAULT_SETTINGS);
  assert.deepEqual(sanitizeSettings({ theme: 'neon', language: 'de', extra: 1, rounds: 0, questionTime: 7, answers: 3, pauses: 11 }, available), defaults);
  // The fast limit never exceeds the question time, and names are cut to 16 characters.
  const { fastLimit, name1 } = sanitizeSettings({ questionTime: 5, fastLimit: 20, name1: 'x'.repeat(30) }, available);
  assert.deepEqual([fastLimit, name1.length], [5, 16]);
  assert.deepEqual(resetSettings({ theme: 'dark', language: 'en', rounds: 20 }), { ...DEFAULT_SETTINGS, language: 'en' });
});

test('routes: unknown hashes go to Play', () => {
  assert.equal(parseRoute('#/studio'), 'studio');
  assert.equal(parseRoute('#/lab?x=1'), 'lab');
  assert.equal(parseRoute(''), 'play');
  assert.equal(parseRoute('#/constructor'), 'play');
});

test('keys: each player has own keys and left Shift differs from right', () => {
  assert.deepEqual(mapKey('KeyW'), { player: 1, action: 'up' });
  assert.deepEqual(mapKey('NumpadEnter'), { player: 2, action: 'commit' });
  assert.equal(mapKey('ShiftRight'), null);
  assert.equal(mapKey('toString'), null);
});

test('requirements: the suggested fix matches what can work on the device', () => {
  const phone = { width: 390, height: 750, coarse: true, apis: {} };
  assert.equal(evaluate({ minWidth: 390 }, phone).ok, true);
  assert.equal(evaluate({ minWidth: 700 }, phone).missing[0].fix, 'rotate');
  assert.equal(evaluate({ minWidth: 800 }, phone).missing[0].fix, 'device');
  assert.equal(evaluate({ minWidth: 800 }, { ...phone, coarse: false }).missing[0].fix, 'enlarge');
  assert.deepEqual(evaluate({ apis: ['serviceWorker'] }, phone).missing, [{ kind: 'api', need: 'serviceWorker', fix: 'browser' }]);
});

test('highlight: four answers form a diamond, reachable in one key from any state (INP-010)', () => {
  for (const current of [null, 0, 1, 2, 3]) {
    assert.deepEqual(['up', 'left', 'right', 'down'].map((key) => moveHighlight(4, current, key)), [0, 1, 2, 3]);
  }
});

test('highlight: a grid is entered from the opposite side, wraps, and never lands on a missing cell (INP-012, 013)', () => {
  const enter = (count) => ['up', 'down', 'left', 'right'].map((key) => moveHighlight(count, null, key));
  assert.deepEqual(enter(6), [5, 0, 1, 0]);
  assert.deepEqual(enter(5), [4, 0, 1, 0]);
  assert.equal(moveHighlight(6, 0, 'up'), 4);
  assert.equal(moveHighlight(6, 5, 'down'), 1);
  assert.equal(moveHighlight(6, 2, 'left'), 3);
  assert.equal(moveHighlight(5, 3, 'down'), 4);
  assert.equal(moveHighlight(5, 1, 'up'), 4);
  assert.equal(moveHighlight(5, 4, 'left'), 2);
  assert.equal(moveHighlight(5, 4, 'right'), 3);
});

test('quiz parser: validates the Markdown model and answer ids (CNT-010–018)', () => {
  const markdown = `# Sample
format: fiftyfifty/1
id: sample
language: en
category: general

---

## Q001
difficulty: 1

Which number is 2?

- [ ] 1
- [x] 2
- [ ] 3
- [ ] 4

> Two follows one.
`;
  const parsed = parseQuiz(markdown);
  assert.equal(parsed.findings.some((finding) => finding.severity === 'error'), false);
  assert.equal(parsed.quiz.questions[0].correctAnswerId, 'Q001-2');
  assert.equal(parsed.quiz.questions[0].answers.length, 4);

  const bad = parseQuiz(markdown.replace('- [x] 2', '- [ ] 2'));
  assert.equal(bad.findings.some((finding) => finding.reason === 'Exactly one answer must be marked'), true);
});

test('scoring: any lead wins First; equal times, fast and deadline boundaries (GAME-040–043)', () => {
  const question = { correctAnswerId: 'yes' };
  const equal = scoreRound(question, {
    1: { answerId: 'yes', responseMs: 1000 },
    2: { answerId: 'yes', responseMs: 1000 },
  }, 3000);
  assert.equal(equal[1].first, false);
  assert.equal(equal[2].first, false);

  const closest = scoreRound(question, {
    1: { answerId: 'yes', responseMs: 1001 },
    2: { answerId: 'yes', responseMs: 1000 },
  }, 3000);
  assert.equal(closest[1].first, false);
  assert.equal(closest[2].first, true);

  const fastAtDeadline = scoreRound(question, {
    1: { answerId: 'yes', responseMs: 3000 },
    2: { answerId: 'no', responseMs: 15000 },
  }, 3000);
  assert.equal(fastAtDeadline[1].fast, true);
  assert.equal(fastAtDeadline[1].points, 3);
});

test('quiz parser validates image paths and alt text and parses image answers with text (CNT-014, 015, 021, 022)', () => {
  const markdown = `# Shapes
format: fiftyfifty/1
id: shapes
language: en
category: science

---

## Q1
difficulty: 1

Which shape?

![A blue shape](images/shape.svg)

- [x] ![Three straight sides](images/triangle.svg) Triangle
- [ ] Circle
- [ ] Square
- [ ] Oval`;
  const parsed = parseQuiz(markdown);
  assert.equal(parsed.findings.some(({ severity }) => severity === 'error'), false);
  assert.deepEqual(parsed.quiz.questions[0].answers[0].content, {
    image: 'images/triangle.svg', alt: 'Three straight sides', text: 'Triangle',
  });
  for (const safe of ['images/zászló.svg', 'images/flag%20blue.svg', 'images/%C3%A1r.svg']) {
    const valid = parseQuiz(markdown.replace('images/shape.svg', safe));
    assert.equal(valid.findings.some(({ severity }) => severity === 'error'), false, safe);
  }
  for (const unsafe of [
    '../shape.svg', 'images/../shape.svg', '/shape.svg', 'https://example.com/shape.svg',
    'images/%2e%2e/a.svg', 'images/%252e%252e/a.svg', 'images/%2fsecret.svg',
    'images/%5csecret.svg', 'images/shape.svg?x=1', 'images/shape.svg#x', 'images/%ZZ.svg',
  ]) {
    const invalid = parseQuiz(markdown.replace('images/shape.svg', unsafe));
    assert.ok(invalid.findings.some(({ severity }) => severity === 'error'), unsafe);
  }
  const noAlt = parseQuiz(markdown.replace('A blue shape', ''));
  assert.ok(noAlt.findings.some(({ reason }) => reason === 'Image alt text is required'));
});

test('match pause hold: a pause drops the unresolved round and resumes on a new round', () => {
  const quiz = {
    questions: [
      { id: '1', answers: [{ id: '1-1' }], correctAnswerId: '1-1' },
      { id: '2', answers: [{ id: '2-1' }], correctAnswerId: '2-1' },
    ],
  };
  const match = createMatch({ quiz, setup: 'sideKeyboard', rounds: 2, random: () => 0 });
  match.dispatch({ type: 'ready', player: 1 });
  match.dispatch({ type: 'ready', player: 2 });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  assert.equal(match.get().screen, 'question');

  match.dispatch({ type: 'pause' });
  assert.equal(match.get().screen, 'pause');
  assert.equal(match.get().pausesLeft, 2);

  match.dispatch({ type: 'ready', player: 1 });
  match.dispatch({ type: 'ready', player: 2 });
  assert.equal(match.get().screen, 'countdown');
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  assert.equal(match.get().screen, 'question');
  assert.equal(match.get().round, 2);
  assert.equal(match.get().question.id, '1');
});

test('timeout: an unanswered player is not marked as having answered correctly', () => {
  const quiz = {
    questions: [{ id: '1', answers: [{ id: '1-1' }, { id: '1-2' }, { id: '1-3' }, { id: '1-4' }], correctAnswerId: '1-1' }],
  };
  const match = createMatch({ quiz, setup: 'sideKeyboard', rounds: 1, random: () => 0 });
  match.dispatch({ type: 'ready', player: 1 });
  match.dispatch({ type: 'ready', player: 2 });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  assert.equal(match.get().screen, 'result');
  assert.equal(match.get().players[1].choice, null);
  assert.equal(match.get().players[2].choice, null);
  assert.equal(match.get().players[1].points, 0);
  assert.equal(match.get().players[2].points, 0);
});

test('a rematch resets scores and readiness while keeping the quiz and settings (GAME-081)', () => {
  const quiz = {
    questions: ['Q1', 'Q2'].map((id) => ({
      id, answers: [{ id: 'right' }, { id: 'wrong' }], correctAnswerId: 'right',
    })),
  };
  let rematch = false;
  const match = createMatch({ quiz, setup: 'sideKeyboard', rounds: 1, random: () => rematch ? 0 : 0.9 });
  match.dispatch({ type: 'rematch' });
  assert.equal(match.get().screen, 'ready');
  match.dispatch({ type: 'ready', player: 1 });
  match.dispatch({ type: 'ready', player: 2 });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  match.dispatch({ type: 'commit', player: 1, answerId: 'right', shownAt: 0, at: 1000 });
  match.dispatch({ type: 'commit', player: 2, answerId: 'wrong', shownAt: 0, at: 1200 });
  assert.deepEqual(match.get().scores, { 1: 3, 2: 0 });
  match.dispatch({ type: 'continue', player: 1 });
  match.dispatch({ type: 'continue', player: 2 });
  assert.equal(match.get().screen, 'final');
  const finalStage = match.get().stage;
  rematch = true;
  match.dispatch({ type: 'rematch' });
  assert.equal(match.get().screen, 'ready');
  assert.equal(match.get().stage, finalStage + 1);
  assert.equal(match.get().setup, 'sideKeyboard');
  assert.equal(match.get().question.id, 'Q2');
  assert.equal(match.get().rounds, 1);
  assert.deepEqual(match.get().scores, { 1: 0, 2: 0 });
  assert.equal(match.get().pausesLeft, 3);
  assert.equal(match.get().players[1].ready, false);
  assert.equal(match.get().players[2].ready, false);
});

test('answer selection and player orders remain fixed through a round (GAME-012–014)', () => {
  const question = {
    id: 'Q1', correctAnswerId: 'correct',
    answers: ['correct', 'a', 'b', 'c', 'd', 'e'].map((id) => ({ id })),
  };
  let calls = 0;
  const match = createMatch({ quiz: { questions: [question] }, setup: 'sideKeyboard', random: () => (++calls % 2 ? 0 : 0.99) });
  match.dispatch({ type: 'ready', player: 1 });
  match.dispatch({ type: 'ready', player: 2 });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  const { question: selected, answerOrder } = match.get();
  assert.equal(selected.answers.length, 4);
  const ids = selected.answers.map(({ id }) => id).sort();
  assert.ok(ids.includes('correct'));
  assert.deepEqual([...answerOrder[1]].sort(), ids);
  assert.deepEqual([...answerOrder[2]].sort(), ids);
  assert.notDeepEqual(answerOrder[1], answerOrder[2]);
  match.dispatch({ type: 'move', player: 1, direction: 'up' });
  assert.deepEqual(match.get().answerOrder, answerOrder);
  match.dispatch({ type: 'commit', player: 1, answerId: 'correct', shownAt: 0, at: 1000 });
  match.dispatch({ type: 'commit', player: 2, answerId: 'correct', shownAt: 0, at: 1100 });
  assert.deepEqual(match.get().answerOrder, answerOrder);
  assert.equal(match.get().players[1].points, 3);
  assert.equal(match.get().players[2].points, 2);
});

test('answer selection includes every answer when the configured limit allows it (GAME-013)', () => {
  const question = {
    id: 'Q1', correctAnswerId: 'correct',
    answers: ['correct', 'a', 'b', 'c', 'd'].map((id) => ({ id })),
  };
  const match = createMatch({ quiz: { questions: [question] }, setup: 'sideKeyboard', answersShown: 6, random: () => 0 });
  match.dispatch({ type: 'ready', player: 1 });
  match.dispatch({ type: 'ready', player: 2 });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  assert.deepEqual(match.get().question.answers.map(({ id }) => id).sort(), ['a', 'b', 'c', 'correct', 'd']);
});

test('a later round draws fresh answer orders from the next question (GAME-010, GAME-012–014)', () => {
  const questions = ['Q1', 'Q2'].map((id) => ({
    id, correctAnswerId: `${id}-correct`,
    answers: ['correct', 'a', 'b', 'c', 'd', 'e'].map((answer) => ({ id: `${id}-${answer}` })),
  }));
  let draws = 0;
  const match = createMatch({ quiz: { questions }, setup: 'sideKeyboard', rounds: 2, random: () => (++draws % 2 ? 0 : 0.99) });
  match.dispatch({ type: 'ready', player: 1 });
  match.dispatch({ type: 'ready', player: 2 });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  const firstQuestion = match.get().question.id;
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  const beforeNext = draws;
  match.dispatch({ type: 'continue', player: 1 });
  match.dispatch({ type: 'continue', player: 2 });
  const { question, answerOrder } = match.get();
  assert.notEqual(question.id, firstQuestion);
  assert.ok(draws > beforeNext);
  assert.equal(question.answers.length, 4);
  assert.ok(question.answers.some(({ id }) => id === question.correctAnswerId));
  assert.deepEqual([...answerOrder[1]].sort(), [...answerOrder[2]].sort());
  assert.ok(answerOrder[1].every((id) => id.startsWith(`${question.id}-`)));
});

test('round results retain the actual scoring breakdown for slow correct answers', () => {
  const quiz = {
    questions: [{ id: 'Q1', answers: [{ id: 'right' }], correctAnswerId: 'right' }],
  };
  const match = createMatch({ quiz, setup: 'sideKeyboard', rounds: 1 });
  match.dispatch({ type: 'ready', player: 1 });
  match.dispatch({ type: 'ready', player: 2 });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  match.dispatch({ type: 'commit', player: 1, answerId: 'right', shownAt: 0, at: 4000 });
  match.dispatch({ type: 'commit', player: 2, answerId: 'right', shownAt: 0, at: 4100 });
  for (const player of [1, 2]) {
    const result = match.get().players[player];
    assert.equal(result.points, player === 1 ? 2 : 1);
    assert.equal(result.correct, true);
    assert.equal(result.fast, false);
    assert.equal(result.first, player === 1);
  }
});

test('a slow first correct answer records First rather than Fast', () => {
  const quiz = { questions: [{ id: 'Q1', answers: [{ id: 'right' }], correctAnswerId: 'right' }] };
  const match = createMatch({ quiz, setup: 'sideKeyboard', rounds: 1 });
  match.dispatch({ type: 'ready', player: 1 });
  match.dispatch({ type: 'ready', player: 2 });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  match.dispatch({ type: 'commit', player: 1, answerId: 'right', shownAt: 0, at: 4000 });
  match.dispatch({ type: 'commit', player: 2, answerId: 'right', shownAt: 0, at: 5000 });
  assert.equal(match.get().players[1].points, 2);
  assert.equal(match.get().players[1].fast, false);
  assert.equal(match.get().players[1].first, true);
});

test('difficulty limits the questions, and automatic result time follows the explanation (GAME-005, GAME-053)', () => {
  const questions = [{ difficulty: 1 }, { difficulty: 2 }, { difficulty: 2 }];
  assert.equal(eligibleQuestions(questions, 'mixed').length, 3);
  assert.equal(eligibleQuestions(questions, 2).length, 2);
  assert.equal(eligibleQuestions(questions, 3).length, 0);
  assert.equal(resultDuration('auto', 'x'.repeat(60)), 4000);
  assert.equal(resultDuration('auto', 'x'.repeat(100)), 6000);
  assert.equal(resultDuration('auto', 'x'.repeat(500)), 10000);
  assert.equal(resultDuration(5, 'x'.repeat(500)), 5000);
});

test('sudden death: first correct answer wins after co-timed input settles (GAME-090–096)', () => {
  const quiz = {
    questions: [
      { id: 'Q1', answers: [{ id: 'right' }, { id: 'wrong' }], correctAnswerId: 'right' },
      { id: 'Q2', answers: [{ id: 'right2' }, { id: 'wrong2' }], correctAnswerId: 'right2' },
    ],
  };
  const match = createMatch({ quiz, setup: 'sideKeyboard', rounds: 1, random: () => 0 });
  match.dispatch({ type: 'ready', player: 1 });
  match.dispatch({ type: 'ready', player: 2 });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  match.dispatch({ type: 'commit', player: 1, answerId: 'wrong', shownAt: 0, at: 100 });
  match.dispatch({ type: 'commit', player: 2, answerId: 'wrong', shownAt: 0, at: 100 });
  match.dispatch({ type: 'continue', player: 1 });
  match.dispatch({ type: 'continue', player: 2 });
  assert.equal(match.get().screen, 'suddenReady');
  assert.equal(match.get().inSuddenDeath, true);

  match.dispatch({ type: 'ready', player: 1 });
  match.dispatch({ type: 'ready', player: 2 });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  match.dispatch({ type: 'commit', player: 1, answerId: match.get().question.correctAnswerId, shownAt: 0, at: 100 });
  match.dispatch({ type: 'settleSudden', stage: match.get().stage });
  assert.equal(match.get().screen, 'final');
  assert.equal(match.get().suddenWinner, 1);
});

test('interruptions void unresolved rounds and keep resolved rounds (GAME-070–072)', () => {
  const quiz = {
    questions: [
      { id: 'Q1', answers: [{ id: 'a' }, { id: 'b' }], correctAnswerId: 'a' },
      { id: 'Q2', answers: [{ id: 'c' }, { id: 'd' }], correctAnswerId: 'c' },
    ],
  };
  const match = createMatch({ quiz, setup: 'sideKeyboard', rounds: 2, random: () => 0 });
  match.dispatch({ type: 'ready', player: 1 });
  match.dispatch({ type: 'ready', player: 2 });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  const interruptedQuestion = match.get().question.id;
  match.dispatch({ type: 'interrupt' });
  assert.equal(match.get().screen, 'interrupted');
  assert.equal(match.get().interrupted, true);
  match.dispatch({ type: 'ready', player: 1 });
  match.dispatch({ type: 'ready', player: 2 });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  assert.equal(match.get().screen, 'question');
  assert.notEqual(match.get().question.id, interruptedQuestion);

  match.dispatch({ type: 'commit', player: 1, answerId: match.get().question.correctAnswerId, shownAt: 0, at: 100 });
  match.dispatch({ type: 'commit', player: 2, answerId: match.get().question.correctAnswerId, shownAt: 0, at: 100 });
  assert.equal(match.get().screen, 'result');
  match.dispatch({ type: 'interrupt' });
  assert.equal(match.get().screen, 'result');
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  assert.equal(match.get().screen, 'question');
  assert.equal(match.get().round, 2);
  assert.equal(match.get().question.id, interruptedQuestion);
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  assert.equal(match.get().screen, 'result');
  assert.equal(match.get().history.length, 2);
});

const edgeQuiz = { questions: ['Q1', 'Q2', 'Q3'].map((id) => ({
  id, answers: [{ id: 'right' }, { id: 'wrong' }], correctAnswerId: 'right',
})) };

function readyMatch(match) {
  match.dispatch({ type: 'ready', player: 1 });
  match.dispatch({ type: 'ready', player: 2 });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
}

function suddenMatch() {
  const match = createMatch({ quiz: edgeQuiz, setup: 'sideKeyboard', rounds: 1, random: () => 0.9 });
  readyMatch(match);
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  readyMatch(match);
  return match;
}

test('sudden death: equal timestamps repeat, any lead wins, and stale settlement is ignored (AC-20)', () => {
  for (const delay of [0, 1]) {
    const match = suddenMatch();
    const stage = match.get().stage;
    const questionId = match.get().question.id;
    match.dispatch({ type: 'commit', player: 1, answerId: 'right', shownAt: 0, at: 100 });
    match.dispatch({ type: 'commit', player: 2, answerId: 'right', shownAt: 0, at: 100 + delay });
    assert.equal(match.get().screen, delay ? 'final' : 'suddenReady');
    if (delay) assert.equal(match.get().suddenWinner, 1);
    else {
      assert.equal(match.get().question.id, questionId);
      assert.equal(match.get().suddenAttempts, 1);
    }
    const state = match.get();
    match.dispatch({ type: 'settleSudden', stage });
    assert.equal(match.get(), state);
  }
  for (const at of [15000, 15001]) {
    const match = suddenMatch();
    match.dispatch({ type: 'commit', player: 1, answerId: 'right', shownAt: 0, at });
    match.dispatch({ type: 'settleSudden', stage: match.get().stage });
    assert.equal(match.get().screen, at === 15000 ? 'final' : 'suddenReady');
  }
});

test('sudden death: pause waits for the attempt, voids cost no attempt, reuse is oldest first, third undecided ties (GAME-091–097)', () => {
  const match = suddenMatch();
  const first = match.get().question.id;
  match.dispatch({ type: 'pause' });
  assert.equal(match.get().screen, 'sudden');
  assert.equal(match.get().pausesLeft, 3);
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  assert.equal(match.get().screen, 'pause');
  assert.equal(match.get().pausesLeft, 2);
  assert.equal(match.get().suddenAttempts, 1);
  readyMatch(match);
  const second = match.get().question.id;
  assert.notEqual(first, second);
  match.dispatch({ type: 'interrupt' });
  assert.equal(match.get().suddenAttempts, 1);
  readyMatch(match);
  assert.equal(match.get().question.id, 'Q1');
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  assert.equal(match.get().question.id, first);
  readyMatch(match);
  match.dispatch({ type: 'pause' });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  assert.equal(match.get().screen, 'tie');
  assert.equal(match.get().suddenAttempts, 3);
  assert.equal(match.get().pausePending, false);
  assert.equal(match.get().pausesLeft, 2);
  const winner = suddenMatch();
  winner.dispatch({ type: 'pause' });
  winner.dispatch({ type: 'commit', player: 1, answerId: 'right', shownAt: 0, at: 100 });
  winner.dispatch({ type: 'settleSudden', stage: winner.get().stage });
  assert.equal(winner.get().screen, 'final');
  assert.equal(winner.get().pausePending, false);
  assert.equal(winner.get().pausesLeft, 3);
});

test('last-round pause is unavailable; leaving waits for resolution and cancellation preserves scoring (GAME-060, AC-16)', () => {
  const match = createMatch({ quiz: edgeQuiz, setup: 'sideKeyboard', rounds: 1 });
  readyMatch(match);
  match.dispatch({ type: 'pause' });
  assert.equal(match.get().screen, 'question');
  assert.equal(match.get().pausesLeft, 3);
  match.dispatch({ type: 'commit', player: 1, answerId: 'right', shownAt: 0, at: 100 });
  match.dispatch({ type: 'requestLeave' });
  assert.equal(match.get().screen, 'question');
  match.dispatch({ type: 'commit', player: 2, answerId: 'wrong', shownAt: 0, at: 200 });
  assert.equal(match.get().screen, 'result');
  const scores = match.get().scores;
  const stage = match.get().stage;
  match.dispatch({ type: 'elapsed', stage });
  assert.equal(match.get().stage, stage);
  match.dispatch({ type: 'cancelLeave' });
  assert.deepEqual(match.get().scores, scores);
  assert.equal(match.get().history.length, 1);
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  assert.equal(match.get().screen, 'final');
});

test('recent questions persist independently by quiz and prefer unseen questions in new matches and rematches (GAME-011)', () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const store = createQuestionHistoryStore(storage);
  assert.equal(store.save('fixture', ['Q1', 'Q2']), true);
  const recentQuestionIds = createQuestionHistoryStore(storage).load('fixture');
  assert.deepEqual(recentQuestionIds, ['Q1', 'Q2']);
  assert.deepEqual(store.load('other'), []);
  const match = createMatch({ quiz: edgeQuiz, setup: 'sideKeyboard', rounds: 1, recentQuestionIds, random: () => 0.9 });
  readyMatch(match);
  assert.equal(match.get().question.id, 'Q3');
  match.dispatch({ type: 'commit', player: 1, answerId: 'right', shownAt: 0, at: 100 });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  match.dispatch({ type: 'rematch' });
  readyMatch(match);
  assert.equal(match.get().question.id, 'Q1');
  assert.equal(createQuestionHistoryStore({ setItem() { throw new Error('blocked'); } }).save('fixture', []), false);
});

test('parser rejects discarded structure and normalized duplicates, and reports content limits (CNT-040–045)', () => {
  const source = `# Fixture
format: fiftyfifty/1
id: fixture
language: en
category: science

---

## Q1
difficulty: 1

Question?

- [x] Right
- [ ] Wrong one
- [ ] Wrong two
- [ ] Wrong three

> Explanation`;
  assert.equal(parseQuiz(`\n\n${source}`).findings.some(({ severity }) => severity === 'error'), false);
  for (const invalid of [
    source.replace('# Fixture', 'Fixture'),
    `${source}\nDiscarded prose`,
    `${source}\n- [ ] Another`,
    source.replace('Wrong one', ' RIGHT '),
    source.replace('Right', 'café').replace('Wrong one', 'cafe\u0301'),
  ]) assert.equal(parseQuiz(invalid).findings.some(({ severity }) => severity === 'error'), true);
  const verbose = source.replace('language: en', 'language: en\nextra: value')
    .replace('Wrong one', 'a'.repeat(51)).replace('Explanation', 'b'.repeat(301));
  const reasons = parseQuiz(verbose).findings.map(({ reason }) => reason);
  assert.ok(reasons.includes('Unknown metadata: extra'));
  assert.ok(reasons.includes('Answer is over 50 characters'));
  assert.ok(reasons.includes('Explanation is over 300 characters'));
  const limitPrefix = source.replace('Explanation', '');
  const atLimit = limitPrefix + 'a'.repeat(1_000_000 - new TextEncoder().encode(limitPrefix).length);
  assert.equal(parseQuiz(atLimit).findings.some(({ severity }) => severity === 'error'), false);
  assert.ok(parseQuiz(`${atLimit}a`).findings.some(({ reason }) => reason === 'Markdown exceeds 1 MB'));
  assert.ok(parseQuiz(source.replace('Explanation', 'é'.repeat(500_000))).findings.some(({ reason }) => reason === 'Markdown exceeds 1 MB'));
  const [header, question] = source.split('\n---\n');
  assert.equal(parseQuiz(header + Array.from({ length: 1000 }, (_, index) => `\n---\n${question.replace('Q1', `Q${index}`)}`).join(''))
    .findings.some(({ severity }) => severity === 'error'), false);
  assert.ok(parseQuiz(header + Array.from({ length: 1001 }, (_, index) => `\n---\n${question.replace('Q1', `Q${index}`)}`).join(''))
    .findings.some(({ reason }) => reason === 'Quiz exceeds 1000 questions'));
});

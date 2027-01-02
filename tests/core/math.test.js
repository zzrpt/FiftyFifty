import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createI18n } from '../../src/i18n/index.js';
import en from '../../src/i18n/en.js';
import hu from '../../src/i18n/hu.js';
import { CONVERSIONS, DEFAULT_MATH, createMathQuiz, convertUnits, evaluateExpression, mathProblem, roundExact, sanitizeMathSettings } from '../../src/core/math/math.js';
import { createMatch } from '../../src/core/game/engine.js';

function generated(patch = {}, locale = 'en', rounds = 100, seed = 7) {
  let state = seed;
  const random = () => ((state = (state * 1664525 + 1013904223) >>> 0) / 4294967296);
  return createMathQuiz({ settings: { ...DEFAULT_MATH, ...patch }, rounds, answers: 6, locale,
    t: createI18n({ en, hu }, locale).t, random });
}

test('exact rounding and required conversion factors, including absolute zero (MATH-013, 022, 023)', () => {
  assert.equal(roundExact(125n, 100n, 1), '1.3');
  assert.equal(roundExact(-125n, 100n, 1), '-1.3');
  assert.equal(roundExact(-1n, 1000n, 2), '0.00');
  for (const [from, to, expected] of [['in', 'cm', '2.5400'], ['ft', 'm', '0.3048'], ['mi', 'm', '1609.3440'],
    ['gal', 'L', '3.7854'], ['lb', 'g', '453.5924'], ['oz', 'g', '28.3495']]) {
    assert.equal(convertUnits('1', from, to, 4), expected);
  }
  assert.equal(convertUnits('0', 'C', 'K'), '273.15');
  assert.equal(convertUnits('32', 'F', 'C'), '0.00');
  assert.equal(convertUnits('-273.15', 'C', 'K'), '0.00');
  assert.throws(() => convertUnits('-273.16', 'C', 'K'), /absolute zero/);
  assert.throws(() => convertUnits('1', 'm', 'g'), /Invalid conversion/);
  const kelvin = generated({ operations: [], conversions: ['temperature'], directions: ['K:C'], difficulty: 1 }, 'en', 10);
  assert.ok(kelvin.questions.every((question) => question.answers.every((answer) => Number(answer.value) >= -273.15)));
});

test('default and level-three pools are exact, unique, reproducible and share the existing match engine (MATH-010–013, 031, 034)', () => {
  for (const patch of [{}, { difficulty: 3 }, { difficulty: 3, operations: ['divide'] }]) {
    const quiz = generated(patch);
    assert.equal(quiz.questions.length, 103);
    assert.equal(new Set(quiz.questions.map((question) => question.math.key)).size, 103);
    const checkTree = (tree) => {
      const result = evaluateExpression(tree);
      assert.equal(result.d, 1n);
      assert.ok(result.n >= 0n);
      if (tree.op) { checkTree(tree.left); checkTree(tree.right); }
    };
    for (const question of quiz.questions) {
      checkTree(question.math.tree);
      assert.equal(question.answers.filter((answer) => answer.correct).length, 1);
      assert.equal(new Set(question.answers.map((answer) => answer.content.text)).size, 6);
      if (patch.operations) {
        assert.equal(question.math.tree.op, 'divide');
        assert.equal(question.math.tree.left.op, 'divide');
      }
    }
  }
  const quiz = generated();
  assert.deepEqual(quiz, generated());
  const match = createMatch({ quiz, setup: 'sideKeyboard', rounds: 1, answersShown: 4 });
  match.dispatch({ type: 'ready', player: 1 });
  match.dispatch({ type: 'ready', player: 2 });
  match.dispatch({ type: 'elapsed', stage: match.get().stage });
  assert.equal(match.get().screen, 'question');
  assert.equal(match.get().question.answers.length, 4);
});

test('precedence, decimal operand rendering and HU numbers/operators preserve the exact expression (AC-45, AC-47)', () => {
  const tree = { op: 'multiply', left: { op: 'add', left: { value: '18' }, right: { value: '7' } }, right: { value: '4' } };
  assert.deepEqual(evaluateExpression(tree), { n: 100n, d: 1n });
  const quiz = generated({ decimal: true, precision: 1, operations: ['divide'] }, 'hu');
  assert.ok(quiz.questions.some((question) => /,\d{2}/.test(question.prompt.text)));
  for (const question of quiz.questions) {
    assert.ok(question.prompt.text.includes(' : '));
    assert.ok(!question.prompt.text.includes('÷'));
    const [left, right] = question.prompt.text.split(' : ').map((value) => value.replace(',', '.'));
    const shown = evaluateExpression({ op: 'divide', left: { value: left }, right: { value: right } });
    assert.equal(`${shown.n}/${shown.d}`, question.math.exact);
  }
  assert.ok(generated({ operations: ['multiply'] }, 'hu').questions.every((question) => question.prompt.text.includes(' · ')));
});

test('only C→K, category overrides, bounded source exhaustion and disabled settings (AC-46, MATH-003–006, 020–025)', () => {
  const quiz = generated({ operations: [], conversions: ['temperature'], directions: ['C:K'], levels: { temperature: 1 } }, 'hu');
  assert.equal(quiz.questions.length, 20);
  for (const question of quiz.questions) {
    assert.equal(question.difficulty, 1);
    assert.equal(question.math.from, 'C');
    assert.equal(question.math.to, 'K');
    assert.equal(question.answers[0].value, convertUnits(question.math.source, 'C', 'K'));
    assert.ok(question.answers.every((answer) => answer.content.text.endsWith(' K') && answer.content.text.includes(',')));
  }
  assert.equal(generated({ operations: ['add'], minimum: 1, maximum: 1 }).questions.length, 1);
  assert.equal(mathProblem(sanitizeMathSettings({ operations: [], conversions: [] })), 'math.noSources');
  assert.equal(mathProblem(sanitizeMathSettings({ conversions: ['length'], directions: [] })), 'math.noDirections');
  assert.equal(mathProblem({ ...DEFAULT_MATH, minimum: 20, maximum: 10 }), 'math.invalidRange');
  assert.deepEqual(sanitizeMathSettings({ operations: ['add', 'bad', 'add'], directions: ['C:K', 'C:g'], precision: 8 }).operations, ['add']);
  assert.equal(sanitizeMathSettings({ precision: 8 }).precision, 2);
  const mixed = generated({ conversions: Object.keys(CONVERSIONS) });
  const arithmetic = mixed.questions.filter((question) => question.math.kind === 'arithmetic').length;
  assert.ok(arithmetic >= 35 && arithmetic <= 68, `equal source sampling: ${arithmetic}/103`);
});

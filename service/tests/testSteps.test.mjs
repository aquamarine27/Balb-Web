import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answerValue, submission, testSteps } from '../src/hooks/testSteps.ts';

const slider = { type: 'frequency', mode: 'continuous', min_label: 'Never', max_label: 'Always' };
const choices = {
  type: 'profundity',
  mode: 'discrete',
  options: [-1, -0.67, -0.33, 0, 0.33, 0.67, 1].map((value, i) => ({ raw_value: i + 1, value, label: String(i + 1) })),
};
const questions = [{ id: 92, position: 1 }, { id: 16, position: 2, response_scale: slider }];
const shuffled = { schema_version: 2, version: 3, questions, response_scale: choices, order_seed: '00000000deadbeef' };

test('v1 keeps neutral defaults and does not send a seed', () => {
  const legacy = { version: 2, questions: [questions[0]] };
  assert.deepEqual(submission(legacy, {}), { test_version: 2, answers: [{ question_id: 92, value: 0 }] });
});

test('missing discrete values are distinct from an explicit neutral choice', () => {
  assert.equal(answerValue(questions[0], choices, {}), undefined);
  assert.throws(() => submission(shuffled, {}));
  assert.throws(() => submission(shuffled, { 92: 0.66 }));
  assert.equal(submission(shuffled, { 92: 0 }).answers[0].value, 0);
});

test('mixed scales preserve server values, question ids and the attempt seed', () => {
  const answers = { 92: -0.67, 16: 0.01 };
  assert.deepEqual(submission(shuffled, answers), {
    test_version: 3,
    order_seed: shuffled.order_seed,
    answers: [{ question_id: 92, value: -0.67 }, { question_id: 16, value: 0.01 }],
  });
  assert.equal(answerValue({ ...questions[0], response_scale: choices }, slider, {}), undefined);
});

test('cards follow presented positions and update when a previous choice changes', () => {
  const cards = [
    { key: 'intro', placement: 'before_test', text: 'Start' },
    { key: 'neutral', placement: 'after_question', text: 'Note', after_position: 1, when: { question: 1, min: 0, max: 0 } },
    { key: 'block', placement: 'after_block', text: 'End', after_position: 2, when: { question: 1, min: 0.67 } },
    { key: 'result', placement: 'after_result', text: 'After' },
  ];
  const steps = (answers) => testSteps(questions, cards, answers, choices).map((s) => s.card?.key ?? s.current);
  assert.deepEqual(steps({}), [0, 'intro', 1, 2]);
  assert.deepEqual(steps({ 92: 0 }), [0, 'intro', 1, 'neutral', 2]);
  assert.deepEqual(steps({ 92: 0.67 }), [0, 'intro', 1, 2, 'block']);
});

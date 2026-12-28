import type { ApiEducationCard, ApiTest, ResponseScale } from '../types';

interface TestStep {
  current: number;
  card?: ApiEducationCard;
}

type Question = ApiTest['questions'][number];

// Answer rounding (testSteps)
const ROUNDING_FACTOR = 100;

export function answerValue(question: Question, scale: ResponseScale | undefined, answers: Record<number, number>) {
  const value = answers[question.id];
  const effectiveScale = question.response_scale ?? scale;

  if (effectiveScale?.mode === 'discrete') {
    return effectiveScale.options.some((option) => option.value === value) ? value : undefined;
  }
  return value ?? 0;
}

export function submission(test: ApiTest, answers: Record<number, number>) {
  return {
    test_version: test.version,
    ...(test.order_seed && { order_seed: test.order_seed }),
    answers: test.questions.map((question) => {
      const value = answerValue(question, test.response_scale, answers);
      if (value === undefined) throw new Error('Missing answer');
      return { question_id: question.id, value };
    }),
  };
}

// Practice at zero (testSteps)
export function testSteps(
  questions: ApiTest['questions'],
  cards: ApiEducationCard[] | undefined,
  answers: Record<number, number>,
  scale?: ResponseScale,
) {
  const byPosition = new Map(questions.map((question) => [question.position, question]));
  const groups = new Map<number, ApiEducationCard[]>();
  const seen = new Set<string>();

  for (const card of cards ?? []) {
    if (seen.has(card.key) || !card.text?.trim()) continue;
    seen.add(card.key);
    if (!['before_test', 'after_question', 'after_block'].includes(card.placement)) continue;
    const position = card.placement === 'before_test' ? 0 : card.after_position;
    if (position === undefined || (card.placement !== 'before_test' && !byPosition.has(position))) continue;

    if (card.when) {
      const { question: questionPosition, min = -1, max = 1 } = card.when;
      const question = byPosition.get(questionPosition);
      if (!question || questionPosition > position) continue;
      const value = answerValue(question, scale, answers);
      if (value === undefined) continue;
      const rounded = Math.sign(value) * Math.round(Math.abs(value) * ROUNDING_FACTOR) / ROUNDING_FACTOR;
      if (rounded < min || rounded > max) continue;
    }

    const group = groups.get(position) ?? [];
    group.push(card);
    groups.set(position, group);
  }

  const steps: TestStep[] = [];
  for (let current = 0; current <= questions.length; current++) {
    steps.push({ current });
    const position = current === 0 ? 0 : questions[current - 1].position;
    for (const card of groups.get(position) ?? []) steps.push({ current, card });
  }

  return steps;
}

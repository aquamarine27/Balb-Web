import type { ApiTest, ApiEducationCard, ResponseScale } from '../types';

interface TestStep {
  current: number;
  card?: ApiEducationCard;
}

type Question = ApiTest['questions'][number];

export function answerValue(q: Question, scale: ResponseScale | undefined, answers: Record<number, number>) {
  const value = answers[q.id];
  const effective = q.response_scale ?? scale;
  if (effective?.mode === 'discrete') {
    return effective.options.some((option) => option.value === value) ? value : undefined;
  }
  return value ?? 0;
}

export function submission(test: ApiTest, answers: Record<number, number>) {
  return {
    test_version: test.version,
    ...(test.order_seed && { order_seed: test.order_seed }),
    answers: test.questions.map((q) => {
      const value = answerValue(q, test.response_scale, answers);
      if (value === undefined) throw new Error('Missing answer');
      return { question_id: q.id, value };
    }),
  };
}

// Step zero is the practice screen. Cards share the preceding question's progress.
export function testSteps(questions: ApiTest['questions'], cards: ApiEducationCard[] | undefined, answers: Record<number, number>, scale?: ResponseScale) {
  const byPosition = new Map(questions.map((q) => [q.position, q]));
  const groups = new Map<number, ApiEducationCard[]>();
  const seen = new Set<string>();

  for (const card of cards ?? []) {
    if (seen.has(card.key) || !card.text?.trim()) continue;
    seen.add(card.key);
    if (!['before_test', 'after_question', 'after_block'].includes(card.placement)) continue;
    const position = card.placement === 'before_test' ? 0 : card.after_position;
    if (position === undefined || (card.placement !== 'before_test' && !byPosition.has(position))) continue;
    if (card.when) {
      const { question, min = -1, max = 1 } = card.when;
      const q = byPosition.get(question);
      if (!q || question > position) continue;
      const value = answerValue(q, scale, answers);
      if (value === undefined) continue;
      const rounded = Math.sign(value) * Math.round(Math.abs(value) * 100) / 100;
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

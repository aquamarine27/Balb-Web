import type { ApiTest, ApiEducationCard } from '../types';

interface TestStep {
  current: number;
  card?: ApiEducationCard;
}

// Step zero is the slider demo. Cards share the preceding question's progress.
export function testSteps(questions: ApiTest['questions'], cards: ApiEducationCard[] | undefined, answers: Record<number, number>) {
  const byPosition = new Map(questions.map((q) => [q.position, q.id]));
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
      const id = byPosition.get(question);
      if (id === undefined || question > position) continue;
      // Advancing without moving the slider submits a neutral answer.
      const value = answers[id] ?? 0;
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

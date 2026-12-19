import { SLIDER_DEMO } from '../../constants';

// плавный разгон и торможение
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const { stops, delay, hold, moveBase, movePerUnit } = SLIDER_DEMO;
const moves = stops.map((to, i) => {
  const from = stops.at(i - 1)!;
  return { from, to, ms: moveBase + Math.abs(to - from) * movePerUnit };
});
const LOOP = moves.reduce((sum, m) => sum + m.ms + hold, 0);

const START = stops.at(-1)!;

export function demoValue(ms: number, from = START) {
  const lead = from === START ? 0 : moveBase + Math.abs(START - from) * movePerUnit;
  if (ms < lead) return from + (START - from) * ease(ms / lead);
  let t = Math.max(0, ms - lead - delay) % LOOP;
  for (const m of moves) {
    if (t < m.ms) return m.from + (m.to - m.from) * ease(t / m.ms);
    t -= m.ms;
    if (t < hold) return m.to;
    t -= hold;
  }
  return stops.at(-1)!;
}

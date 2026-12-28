import { SLIDER_DEMO } from '../../constants';

const { stops, delay, hold, moveBase, movePerUnit } = SLIDER_DEMO;

// Demo sequence
const moves = stops.map((to, i) => {
  const from = stops.at(i - 1)!;
  return { from, to, ms: moveBase + Math.abs(to - from) * movePerUnit };
});
const LOOP_MS = moves.reduce((sum, move) => sum + move.ms + hold, 0);

const START_VALUE = stops.at(-1)!;

// Cubic easing (Demo)
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export function demoValue(ms: number, from = START_VALUE) {
  const leadMs = from === START_VALUE ? 0 : moveBase + Math.abs(START_VALUE - from) * movePerUnit;
  if (ms < leadMs) return from + (START_VALUE - from) * ease(ms / leadMs);

  let t = Math.max(0, ms - leadMs - delay) % LOOP_MS;
  for (const move of moves) {
    if (t < move.ms) return move.from + (move.to - move.from) * ease(t / move.ms);
    t -= move.ms;
    if (t < hold) return move.to;
    t -= hold;
  }
  return START_VALUE;
}

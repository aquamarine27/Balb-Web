export type Seed = '404' | 'OFF' | '451';

// Motion preference (ErrorScreen)
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

// Animation timing (ms)
const HOLD_DURATION = 1_600;
const STEP_INTERVAL = 140;
const FRAME_INTERVAL = 32;

// Simulation limits (ErrorScreen)
const HISTORY_SIZE = 13;
const MAX_GENERATIONS = 400;

// Dot sizing (px)
const BASE_SPACING = 14;
const DOT_RADIUS = 1.9;

// Glyphs (3×5)
const GLYPHS: Record<string, number[]> = {
  '0': [7, 5, 5, 5, 7],
  '1': [2, 6, 2, 2, 7],
  '4': [5, 5, 7, 1, 1],
  '5': [7, 4, 7, 1, 7],
  O: [7, 5, 5, 5, 7],
  F: [7, 4, 6, 4, 4],
};

const GLIDER = [
  [0, -1],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
];

// Toroidal grid (iOS)
function createSimulation(seed: Seed, cols: number, rows: number) {
  const size = cols * rows;
  const history = Array.from({ length: HISTORY_SIZE }, () => new Uint8Array(size));
  const index = (x: number, y: number) => ((y + rows) % rows) * cols + ((x + cols) % cols);

  let generation = 0;
  let current = 0;
  let recent = 0;
  let due = 0;

  function reset(now: number) {
    generation = recent = current = 0;
    due = now + HOLD_DURATION;
    const cells = history[current];
    cells.fill(0);

    const scale = cols >= 24 && rows >= 12 ? 2 : 1;
    const left = Math.floor((cols - 11 * scale) / 2);
    const top = Math.floor((rows - 5 * scale) / 2);

    for (let y = 0; y < 5 * scale; y++) {
      for (let x = 0; x < 11 * scale; x++) {
        const col = Math.floor(x / scale);
        const line = GLYPHS[seed[Math.floor(col / 4)]][Math.floor(y / scale)];
        if (line & (4 >> (col % 4))) cells[(top + y) * cols + left + x] = 1;
      }
    }
  }

  function advance(now: number) {
    const cells = history[current];
    const next = history[(current + 1) % history.length];
    let alive = 0;

    for (let i = 0; i < size; i++) {
      const x = i % cols;
      const y = Math.floor(i / cols);
      let neighbours = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx || dy) neighbours += cells[index(x + dx, y + dy)];
        }
      }
      next[i] = Number(neighbours === 3 || (cells[i] && neighbours === 2));
      alive += next[i];
    }

    if (!alive || ++generation > MAX_GENERATIONS) return reset(now);
    for (let k = 0; k <= recent; k++) {
      const previous = history[(current - k + history.length) % history.length];
      if (next.every((cell, i) => cell === previous[i])) return reset(now);
    }

    recent = Math.min(recent + 1, history.length - 2);
    current = (current + 1) % history.length;
    due = now + STEP_INTERVAL;
  }

  function spawn(x: number, y: number) {
    const sx = Math.random() < 0.5 ? 1 : -1;
    const sy = Math.random() < 0.5 ? 1 : -1;
    for (const [dx, dy] of GLIDER) history[current][index(x + sx * dx, y + sy * dy)] = 1;
    recent = 0;
    due = performance.now() + STEP_INTERVAL;
  }

  reset(performance.now());

  return {
    spawn,
    step(now: number) {
      if (now >= due) advance(now);
      return history[current];
    },
  };
}

export function mountLife(canvas: HTMLCanvasElement, seed: Seed) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const motionPreference = window.matchMedia(REDUCED_MOTION_QUERY);
  let frame = 0;
  let previous = 0;
  let startX = 0;
  let startY = 0;
  let spacing = BASE_SPACING;
  let cols = 0;
  let life: ReturnType<typeof createSimulation>;
  let glow: Float32Array;
  let idle: Path2D;

  function paint(now: number, isStatic = false) {
    if (!ctx || !life) return;
    const cells = life.step(now);
    const follow = isStatic ? 1 : Math.min((now - previous) * 0.012, 0.4);
    previous = now;
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    ctx.fillStyle = 'rgba(173,173,173,.6)';
    ctx.fill(idle);
    ctx.fillStyle = '#8a5aca';
    for (let i = 0; i < cells.length; i++) {
      glow[i] += (cells[i] - glow[i]) * follow;
      if (glow[i] < 0.02) continue;
      ctx.globalAlpha = glow[i];
      ctx.beginPath();
      ctx.arc(
        startX + (i % cols) * spacing,
        startY + Math.floor(i / cols) * spacing,
        ((DOT_RADIUS + 2.6 * glow[i]) * spacing) / BASE_SPACING,
        0,
        2 * Math.PI,
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function animate(now: number) {
    if (now - previous >= FRAME_INTERVAL) paint(now);
    frame = requestAnimationFrame(animate);
  }

  function resume() {
    cancelAnimationFrame(frame);
    if (document.hidden || !life) return;
    previous = performance.now();
    if (!motionPreference.matches) frame = requestAnimationFrame(animate);
  }

  function configure() {
    if (!ctx) return;
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;

    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    spacing = Math.min(BASE_SPACING, width / 25, height / 16);
    cols = Math.floor(width / spacing);
    const rows = Math.floor(height / spacing);
    startX = (width - (cols - 1) * spacing) / 2;
    startY = (height - (rows - 1) * spacing) / 2;

    life = createSimulation(seed, cols, rows);
    glow = new Float32Array(cols * rows);
    idle = new Path2D();
    for (let i = 0; i < glow.length; i++) {
      const x = startX + (i % cols) * spacing;
      const y = startY + Math.floor(i / cols) * spacing;
      const r = (DOT_RADIUS * spacing) / BASE_SPACING;
      idle.moveTo(x + r, y);
      idle.arc(x, y, r, 0, 2 * Math.PI);
    }
    paint(performance.now(), true);
    resume();
  }

  function handleLaunch(event: MouseEvent) {
    if (!life || motionPreference.matches) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.detail ? event.clientX - rect.left : rect.width / 2;
    const y = event.detail ? event.clientY - rect.top : rect.height / 2;
    life.spawn(Math.round((x - startX) / spacing), Math.round((y - startY) / spacing));
  }

  const observer = new ResizeObserver(configure);
  observer.observe(canvas);

  const button = canvas.parentElement;
  button?.addEventListener('click', handleLaunch);
  motionPreference.addEventListener('change', configure);
  document.addEventListener('visibilitychange', resume);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    button?.removeEventListener('click', handleLaunch);
    motionPreference.removeEventListener('change', configure);
    document.removeEventListener('visibilitychange', resume);
  };
}

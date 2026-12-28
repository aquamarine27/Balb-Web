export interface Dot {
  x: number;
  y: number;
  edge: number;
  ox: number;
  oy: number;
  p: number;
  vx: number;
  vy: number;
  vp: number;
}

// Dot geometry
const COL_GAP = 17;
const ROWS = 2;
const WAIST = 0.385;
const CURVE = 3.3;
const DOT_RADIUS = 2.2;
const TAU = Math.PI * 2;

// Knob interaction
const MARGIN = 8;
const TUG = 0.1;
const HUG = 0.5;
const STIFFNESS = 0.065;
const DAMPING = 0.8;

export function buildDots(width: number, height: number): Dot[] {
  const dots: Dot[] = [];
  const inner = width - DOT_RADIUS * 2;
  const cols = Math.max(1, Math.round(inner / COL_GAP));
  const cy = height / 2;
  const maxGap = (height / 2 - DOT_RADIUS * 3) / ROWS;

  for (let c = 0; c <= cols; c++) {
    const x = DOT_RADIUS + (c / cols) * inner;
    const t = Math.abs(c / cols - 0.5) * 2;
    const gap = maxGap * (WAIST + (1 - WAIST) * t ** CURVE);
    for (let r = -ROWS; r <= ROWS; r++) {
      dots.push({ x, y: cy + r * gap, edge: ROWS * gap, ox: 0, oy: 0, p: 0, vx: 0, vy: 0, vp: 0 });
    }
  }
  return dots;
}

export function spring(value: number, velocity: number, target: number, stiffness: number, damping: number, frameDelta: number) {
  const nextVelocity = (velocity + (target - value) * stiffness * frameDelta) * damping ** frameDelta;
  return [value + nextVelocity * frameDelta, nextVelocity] as const;
}

export function drawDots(
  ctx: CanvasRenderingContext2D,
  dots: Dot[],
  knobX: number,
  knobY: number,
  radius: number,
  color: string,
  accent: string,
  frameDelta: number,
) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  let isMoving = false;
  const reach = radius * 1.7;
  const clearance = radius + MARGIN;
  const litDots: Dot[] = [];

  ctx.fillStyle = color;
  ctx.beginPath();
  for (const dot of dots) {
    const dx = knobX - dot.x;
    const pull = Math.exp(-((dx / reach) ** 2));
    const spread = clearance / dot.edge;
    const bend = spread > 1 ? spread - 1 : (spread - 1) * HUG;
    const targetX = dx * pull * TUG;
    const targetY = (dot.y - knobY) * bend * pull;
    [dot.ox, dot.vx] = spring(dot.ox, dot.vx, targetX, STIFFNESS, DAMPING, frameDelta);
    [dot.oy, dot.vy] = spring(dot.oy, dot.vy, targetY, STIFFNESS, DAMPING, frameDelta);
    [dot.p, dot.vp] = spring(dot.p, dot.vp, pull, STIFFNESS, DAMPING, frameDelta);

    if (Math.abs(dot.vx) + Math.abs(dot.vy) > 0.01 || Math.abs(dot.vp) > 0.001 || Math.abs(pull - dot.p) > 0.005) {
      isMoving = true;
    }


    if (dot.p > 0.02) litDots.push(dot);
    else {
      const x = dot.x + dot.ox;
      const y = dot.y + dot.oy;
      ctx.moveTo(x + DOT_RADIUS, y);
      ctx.arc(x, y, DOT_RADIUS, 0, TAU);
    }
  }
  ctx.fill();

  for (const dot of litDots) {
    const glow = dot.p;
    const x = dot.x + dot.ox;
    const y = dot.y + dot.oy;
    const r = DOT_RADIUS + glow * 0.7;

    if (glow > 0.05) {
      ctx.globalAlpha = glow * 0.1;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(x, y, r + 1.6 * glow, 0, TAU);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();

    ctx.globalAlpha = glow * 0.5;
    ctx.fillStyle = accent;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return isMoving;
}

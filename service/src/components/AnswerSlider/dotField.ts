// геометрия и отрисовка поля точек под ползунком

export interface Dot {
  x: number
  y: number
  edge: number
  ox: number
  oy: number
  p: number
  vx: number
  vy: number
  vp: number
}

const COL_GAP = 17 // шаг между столбцами, px
const ROWS = 2 // линий выше и ниже центральной, всего 5
const WAIST = 0.385 // разлёт линий в центре, доля от краёв
const CURVE = 3.3 // крутизна расхождения к краям
const R = 2.2 // радиус точки, px
const MARGIN = 8 // воздух между кругом с ореолом и крайними линиями, px
const TUG = 0.1 // насколько точки тянутся к кругу по горизонтали
const STIFF = 0.065 // жёсткость пружины
const DAMP = 0.8 // затухание: меньше — сильнее перелёт
const HUG = 0.5 // у краёв линии сходятся к кругу, доля от возможного

export function buildDots(width: number, height: number): Dot[] {
  const dots: Dot[] = []
  const inner = width - R * 2
  const cols = Math.max(1, Math.round(inner / COL_GAP))
  const cy = height / 2
  const maxGap = (height / 2 - R * 3) / ROWS

  for (let c = 0; c <= cols; c++) {
    const x = R + (c / cols) * inner
    const t = Math.abs(c / cols - 0.5) * 2
    const gap = maxGap * (WAIST + (1 - WAIST) * t ** CURVE)
    for (let r = -ROWS; r <= ROWS; r++) {
      dots.push({ x, y: cy + r * gap, edge: ROWS * gap, ox: 0, oy: 0, p: 0, vx: 0, vy: 0, vp: 0 })
    }
  }
  return dots
}

export function spring(value: number, velocity: number, target: number, stiff: number, damp: number, f: number) {
  const v = (velocity + (target - value) * stiff * f) * damp ** f
  return [value + v * f, v] as const
}

const TAU = Math.PI * 2

export function drawDots(
  ctx: CanvasRenderingContext2D,
  dots: Dot[],
  knobX: number,
  knobY: number,
  radius: number,
  color: string,
  accent: string,
  f: number,
) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  let moving = false
  const reach = radius * 1.7
  const need = radius + MARGIN
  const lit: Dot[] = []

  ctx.fillStyle = color
  ctx.beginPath()
  for (const dot of dots) {
    const dx = knobX - dot.x
    const pull = Math.exp(-((dx / reach) ** 2))
    const spread = need / dot.edge
    const bend = spread > 1 ? spread - 1 : (spread - 1) * HUG
    const tx = dx * pull * TUG
    const ty = (dot.y - knobY) * bend * pull
    ;[dot.ox, dot.vx] = spring(dot.ox, dot.vx, tx, STIFF, DAMP, f)
    ;[dot.oy, dot.vy] = spring(dot.oy, dot.vy, ty, STIFF, DAMP, f)
    ;[dot.p, dot.vp] = spring(dot.p, dot.vp, pull, STIFF, DAMP, f)
    if (Math.abs(dot.vx) + Math.abs(dot.vy) > 0.01 || Math.abs(dot.vp) > 0.001 || Math.abs(pull - dot.p) > 0.005) {
      moving = true
    }

    if (dot.p > 0.02) lit.push(dot)
    else {
      const x = dot.x + dot.ox
      const y = dot.y + dot.oy
      ctx.moveTo(x + R, y)
      ctx.arc(x, y, R, 0, TAU)
    }
  }
  ctx.fill()

  for (const dot of lit) {
    const glow = dot.p
    const x = dot.x + dot.ox
    const y = dot.y + dot.oy
    const r = R + glow * 1.6

    if (glow > 0.05) {
      ctx.globalAlpha = glow * 0.22
      ctx.fillStyle = accent
      ctx.beginPath()
      ctx.arc(x, y, r + 3.5 * glow, 0, TAU)
      ctx.fill()
    }

    ctx.globalAlpha = 1
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, r, 0, TAU)
    ctx.fill()

    ctx.globalAlpha = Math.min(1, glow * 1.15)
    ctx.fillStyle = accent
    ctx.fill()
  }
  ctx.globalAlpha = 1
  return moving
}

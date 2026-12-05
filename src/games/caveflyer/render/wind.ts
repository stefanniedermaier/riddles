/**
 * Wind currents of every biome. Every current is a tinted band across the corridor (densest in
 * the middle, where it pushes hardest) with rows of chevrons pointing the way it blows – they
 * drift that way, and stand still with reduced motion. On top: air (grotto, cavern) and gusts
 * (forest): streaks drifting up or down; water curtains (waterfalls): falling water with
 * streaks and foam; spray: droplets rising from the pools; heat (ember depths): wavy shimmer
 * rising; cold draughts (ice cave): snowflakes drifting.
 */
import { corridorAt, unit, windCellsAround, windIn, type Wind } from '../logic/cave'
import { TAU, type Frame } from './common'

export function drawWind(f: Frame): void {
  const { view } = f
  for (const cell of windCellsAround(f.left + f.visible / 2, f.visible / 2 + 16)) {
    const wind = windIn(view.seed, cell, view.speed, view.world)
    if (!wind || wind.x > f.left + f.visible || wind.x + wind.length < f.left) continue
    f.ctx.save()
    if (wind.kind === 'water') {
      drawCurtain(f, wind, cell)
    } else {
      const style = STYLE[wind.kind]
      const color = wind.strength < 0 ? style.up : style.down
      drawBand(f, wind, color, style.band)
      drawStreaks(f, wind, cell)
      drawChevrons(f, wind, color)
    }
    f.ctx.restore()
  }
}

/** Colours (r, g, b) up and down, the number of streaks and the band's strongest opacity. */
const STYLE: Record<Exclude<Wind['kind'], 'water'>, { up: string; down: string; count: number; band: number }> = {
  air: { up: '190, 235, 255', down: '200, 210, 255', count: 34, band: 0.14 },
  gust: { up: '200, 255, 215', down: '190, 230, 205', count: 30, band: 0.14 },
  spray: { up: '220, 255, 250', down: '220, 255, 250', count: 38, band: 0.13 },
  heat: { up: '255, 170, 90', down: '255, 170, 90', count: 28, band: 0.16 },
  draught: { up: '235, 248, 255', down: '235, 248, 255', count: 34, band: 0.13 },
}

/** The corridor's outline over the current (top edge left to right, bottom edge back). */
function bandPath(f: Frame, wind: Wind): Path2D {
  const { view } = f
  const path = new Path2D()
  const bottom: { x: number; y: number }[] = []
  for (let wx = wind.x; wx <= wind.x + wind.length + 1e-6; wx += 0.25) {
    const c = corridorAt(view.seed, wx, view.speed, view.world)
    if (bottom.length === 0) path.moveTo(f.toX(wx), f.toY(c.top))
    else path.lineTo(f.toX(wx), f.toY(c.top))
    bottom.push({ x: f.toX(wx), y: f.toY(c.bottom) })
  }
  for (let i = bottom.length - 1; i >= 0; i--) path.lineTo(bottom[i]!.x, bottom[i]!.y)
  path.closePath()
  return path
}

/** The current's band: tinted across the corridor, densest in the middle. */
function drawBand(f: Frame, wind: Wind, color: string, peak: number): void {
  const { ctx } = f
  const x0 = f.toX(wind.x)
  const x1 = f.toX(wind.x + wind.length)
  const g = ctx.createLinearGradient(x0, 0, x1, 0)
  g.addColorStop(0, `rgba(${color}, 0)`)
  g.addColorStop(0.3, `rgba(${color}, ${peak * 0.7})`)
  g.addColorStop(0.5, `rgba(${color}, ${peak})`)
  g.addColorStop(0.7, `rgba(${color}, ${peak * 0.7})`)
  g.addColorStop(1, `rgba(${color}, 0)`)
  ctx.fillStyle = g
  ctx.fill(bandPath(f, wind))
}

/**
 * Rows of chevrons pointing the way the current blows, in its middle part; they drift that way
 * (faster in a stronger current) and stand still with reduced motion.
 */
function drawChevrons(f: Frame, wind: Wind, color: string): void {
  const { ctx, u, view } = f
  const dir = Math.sign(wind.strength)
  const strength = Math.min(1, Math.abs(wind.strength) / 6)
  const spacing = 1.3
  const s = 0.2 * u
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = Math.max(1.5, 0.06 * u)
  ctx.strokeStyle = `rgb(${color})`
  const rows = Math.max(2, Math.round(wind.length / 3.2))
  for (let k = 0; k < rows; k++) {
    const t = (k + 0.5) / rows
    const wx = wind.x + wind.length * (0.15 + 0.7 * t)
    const envelope = Math.sin(Math.PI * (0.15 + 0.7 * t))
    const { top, bottom } = corridorAt(view.seed, wx, view.speed, view.world)
    const travel = view.motion ? (view.time * (0.8 + strength * 1.2)) % spacing : 0
    const x = f.toX(wx)
    for (let wy = top + ((((k * 0.45 + dir * travel) % spacing) + spacing) % spacing); wy < bottom; wy += spacing) {
      // Faded near the walls.
      const edge = Math.min(1, (wy - top) / 0.6, (bottom - wy) / 0.6)
      if (edge <= 0) continue
      ctx.globalAlpha = 0.5 * envelope * edge
      const y = f.toY(wy)
      ctx.beginPath()
      // The tip points the way it blows (dir < 0: up).
      ctx.moveTo(x - s, y - dir * s * 0.6)
      ctx.lineTo(x, y + dir * s * 0.6)
      ctx.lineTo(x + s, y - dir * s * 0.6)
      ctx.stroke()
    }
  }
  ctx.globalAlpha = 1
}

function drawStreaks(f: Frame, wind: Wind, cell: number): void {
  const { ctx, u, view } = f
  const dir = Math.sign(wind.strength)
  const strength = Math.min(1, Math.abs(wind.strength) / 6)
  const style = STYLE[wind.kind as keyof typeof STYLE]
  ctx.lineCap = 'round'
  ctx.strokeStyle = `rgb(${dir < 0 ? style.up : style.down})`
  ctx.fillStyle = ctx.strokeStyle
  ctx.lineWidth = Math.max(1.2, 0.045 * u)
  for (let i = 0; i < style.count; i++) {
    const t = unit(view.seed, 300 + cell, i)
    const wx = wind.x + t * wind.length
    const envelope = Math.sin(Math.PI * t)
    const { top, bottom } = corridorAt(view.seed, wx, view.speed, view.world)
    const span = bottom - top
    const base = unit(view.seed, 340 + cell, i) * span
    const travel = view.motion ? view.time * (1.4 + strength * 2.2) : 0
    const wy = top + ((((base + dir * travel) % span) + span) % span)
    const len = (0.5 + strength * 0.55) * envelope
    const x = f.toX(wx)
    const y = f.toY(wy)
    ctx.globalAlpha = 0.25 + 0.45 * envelope
    if (wind.kind === 'spray' || wind.kind === 'draught') {
      // Droplets rising from the pools; snowflakes drifting with the draught.
      const drift = view.motion ? Math.sin(view.time * 1.7 + i) * 0.12 * u : 0
      const r = (wind.kind === 'spray' ? 0.03 : 0.045) * u * (0.6 + envelope * 0.6)
      if (!view.motion && i % 3 !== 0) continue
      ctx.beginPath()
      ctx.arc(x + drift, y, Math.max(0.8, r), 0, TAU)
      ctx.fill()
      continue
    }
    if (wind.kind === 'heat') {
      // Wavy shimmer rising.
      const phase = view.motion ? view.time * 4 + i : i
      ctx.beginPath()
      ctx.moveTo(x, y)
      for (let k = 1; k <= 4; k++) {
        ctx.lineTo(x + Math.sin(phase + k * 1.4) * 0.06 * u, y - (len * u * k) / 4)
      }
      ctx.stroke()
      continue
    }
    if (!view.motion && i % 2 !== 0) continue
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + 0.08 * u, y - dir * len * 0.5 * u, x, y - dir * len * u)
    ctx.stroke()
  }
}

/** A water curtain: a translucent band from the ceiling to the floor, falling streaks and foam. */
function drawCurtain(f: Frame, wind: Wind, cell: number): void {
  const { ctx, u, view } = f
  const step = 0.2
  const left: { x: number; y: number }[] = []
  const right: { x: number; y: number }[] = []
  for (let wx = wind.x; wx <= wind.x + wind.length + 1e-6; wx += step) {
    const { top, bottom } = corridorAt(view.seed, wx, view.speed, view.world)
    left.push({ x: f.toX(wx), y: f.toY(top - 0.3) })
    right.push({ x: f.toX(wx), y: f.toY(bottom + 0.2) })
  }
  // The band, densest in the middle (where it pushes hardest).
  const x0 = f.toX(wind.x)
  const x1 = f.toX(wind.x + wind.length)
  const g = ctx.createLinearGradient(x0, 0, x1, 0)
  g.addColorStop(0, 'rgba(190, 250, 245, 0)')
  g.addColorStop(0.5, 'rgba(190, 250, 245, 0.4)')
  g.addColorStop(1, 'rgba(190, 250, 245, 0)')
  ctx.fillStyle = g
  ctx.beginPath()
  left.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
  for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i]!.x, right[i]!.y)
  ctx.closePath()
  ctx.fill()
  // Falling streaks (still lines with reduced motion).
  ctx.lineCap = 'round'
  ctx.strokeStyle = 'rgb(235, 255, 252)'
  ctx.lineWidth = Math.max(1, 0.04 * u)
  for (let i = 0; i < 26; i++) {
    const t = unit(view.seed, 360 + cell, i)
    const wx = wind.x + t * wind.length
    const { top, bottom } = corridorAt(view.seed, wx, view.speed, view.world)
    const span = bottom - top
    const fall = view.motion ? view.time * (6 + unit(view.seed, 380 + cell, i) * 3) : 0
    const wy = top + ((unit(view.seed, 400 + cell, i) * span + fall) % span)
    const len = 0.6 + unit(view.seed, 420 + cell, i) * 0.8
    ctx.globalAlpha = 0.35 + 0.5 * Math.sin(Math.PI * t)
    ctx.beginPath()
    ctx.moveTo(f.toX(wx), f.toY(wy))
    ctx.lineTo(f.toX(wx), f.toY(Math.min(bottom, wy + len)))
    ctx.stroke()
  }
  drawChevrons(f, wind, '235, 255, 252')
  // Foam where it hits the floor.
  ctx.globalAlpha = 0.7
  ctx.fillStyle = 'rgb(235, 255, 252)'
  for (let i = 0; i < 7; i++) {
    const wx = wind.x + (i + 0.5) * (wind.length / 7)
    const { bottom } = corridorAt(view.seed, wx, view.speed, view.world)
    const bob = view.motion ? Math.sin(view.time * 6 + i * 2) * 0.04 : 0
    ctx.beginPath()
    ctx.arc(f.toX(wx), f.toY(bottom - 0.05 + bob), (0.1 + (i % 3) * 0.04) * u, 0, TAU)
    ctx.fill()
  }
}

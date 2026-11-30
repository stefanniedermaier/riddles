/**
 * The ice cave: pale blue and white. Far away walls of translucent ice with tall facets
 * (parallax 0.15), big icicles and ice columns in the haze (parallax 0.4), snow drifting; the
 * walls have a frosty, glittering rim, frozen bubbles inside and a fringe of tiny icicles.
 * Hazards: ice stalagmites and falling icicles – they wobble and drop crumbs before they fall
 * (a still crack mark with reduced motion), fall, and stick in the floor.
 */
import { caveAt, HEIGHT, icicleAt, icicleShape, isOpen, unit, type Obstacle } from '../logic/cave'
import { alpha, drawMotes, drawSpike, glow, items, TAU, type Frame, type Palette } from './common'

export const ICE: Palette = {
  wall: '#071624',
  stone: '#12304a',
  stoneEdge: '#1a3d5c',
  ink: '#03101b',
  rim: 'rgba(235, 250, 255, 0.95)',
  rimSoft: 'rgba(190, 235, 255, 0.35)',
  hazard: '#0b2033',
  hazardHalo: 'rgba(200, 240, 255, 0.35)',
  hazardRim: 'rgba(245, 252, 255, 1)',
  hazardLine: 'rgba(170, 220, 250, 0.45)',
  mote: 'rgba(240, 250, 255, 0.75)',
  front: '#040d16',
}

const D_FACET = 141
const D_HANG = 142
const D_FROST = 143
const D_BUBBLE = 144
const D_FRINGE = 145

export function iceBack(f: Frame): void {
  drawFacets(f)
  drawHanging(f)
  drawMotes(f, 0.55, 0.035)
}

/** Tall, pale facets of the far ice walls. */
function drawFacets({ ctx, view, u, oy, left, visible, fade }: Frame): void {
  const offset = left * 0.15
  const bandBottom = oy + HEIGHT * u
  for (const i of items(offset, visible, 1.8)) {
    const r = (k: number) => unit(view.seed, D_FACET + k * 5, i)
    const x = (i * 1.8 - offset) * u
    const w = (1.4 + r(0) * 0.8) * u
    const shade = 0.06 + r(1) * 0.08
    ctx.fillStyle = `rgba(200, 235, 255, ${(shade * fade).toFixed(3)})`
    const topY = oy + r(2) * 2 * u
    const botY = bandBottom - r(3) * 2 * u
    ctx.beginPath()
    ctx.moveTo(x, topY)
    ctx.lineTo(x + w, topY + (r(4) - 0.5) * u)
    ctx.lineTo(x + w * 0.9, botY)
    ctx.lineTo(x - w * 0.1, botY + (r(5) - 0.5) * u)
    ctx.closePath()
    ctx.fill()
  }
}

/** Big icicles and ice columns far away. */
function drawHanging({ ctx, view, u, oy, left, visible, fade }: Frame): void {
  const offset = left * 0.4
  const bandBottom = oy + HEIGHT * u
  ctx.fillStyle = '#1d4466'
  ctx.globalAlpha = 0.45 * fade
  for (const i of items(offset, visible, 2.4)) {
    const r = (k: number) => unit(view.seed, D_HANG + k * 5, i)
    if (r(0) < 0.3) continue
    const x = (i * 2.4 - offset + r(1)) * u
    const w = (0.2 + r(2) * 0.35) * u
    const fromTop = r(3) < 0.65
    const len = (1.5 + r(4) * 3) * u
    ctx.beginPath()
    if (fromTop) {
      ctx.moveTo(x - w, 0)
      ctx.lineTo(x - w, oy)
      ctx.lineTo(x, oy + len)
      ctx.lineTo(x + w, oy)
      ctx.lineTo(x + w, 0)
    } else {
      ctx.moveTo(x - w * 1.4, view.height)
      ctx.lineTo(x - w * 1.4, bandBottom)
      ctx.lineTo(x, bandBottom - len * 0.7)
      ctx.lineTo(x + w * 1.4, bandBottom)
      ctx.lineTo(x + w * 1.4, view.height)
    }
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

/** Frozen bubbles in the walls, a fringe of tiny icicles on the ceiling and glittering frost. */
export function iceSurface(f: Frame, weight: (wx: number) => number): void {
  const { ctx, u, view } = f
  // Frozen bubbles just inside both walls.
  ctx.lineWidth = Math.max(1, 0.025 * u)
  for (const i of items(f.left, f.visible, 0.9)) {
    const r = (k: number) => unit(view.seed, D_BUBBLE + k * 3, i)
    if (r(0) < 0.45) continue
    const wx = i * 0.9 + r(1) * 0.4
    const w = weight(wx)
    if (w <= 0) continue
    const { top, bottom } = caveAt(view.seed, wx, view.speed, view.world)
    const onCeiling = r(2) < 0.5
    if (onCeiling && isOpen(top)) continue
    const depth = 0.3 + r(3) * 0.9
    const y = f.toY(onCeiling ? top - depth : bottom + depth)
    ctx.globalAlpha = w * 0.6
    ctx.strokeStyle = 'rgba(200, 240, 255, 0.6)'
    ctx.beginPath()
    ctx.arc(f.toX(wx), y, (0.04 + r(4) * 0.07) * u, 0, TAU)
    ctx.stroke()
  }
  // A fringe of tiny icicles on the ceiling (decoration: short and thin).
  ctx.fillStyle = 'rgba(225, 245, 255, 0.85)'
  for (const i of items(f.left, f.visible, 0.35)) {
    const r = (k: number) => unit(view.seed, D_FRINGE + k * 3, i)
    if (r(0) < 0.35) continue
    const wx = i * 0.35
    const w = weight(wx)
    if (w <= 0) continue
    const { top } = caveAt(view.seed, wx, view.speed, view.world)
    if (isOpen(top)) continue
    const len = 0.08 + r(1) * 0.2
    ctx.globalAlpha = w
    ctx.beginPath()
    ctx.moveTo(f.toX(wx - 0.04), f.toY(top - 0.03))
    ctx.lineTo(f.toX(wx), f.toY(top + len))
    ctx.lineTo(f.toX(wx + 0.04), f.toY(top - 0.03))
    ctx.fill()
  }
  // Frost glitter along both rims.
  ctx.fillStyle = '#ffffff'
  for (const i of items(f.left, f.visible, 0.45)) {
    const r = (k: number) => unit(view.seed, D_FROST + k * 3, i)
    if (r(0) < 0.5) continue
    const wx = i * 0.45 + r(1) * 0.2
    const w = weight(wx)
    if (w <= 0) continue
    const { top, bottom } = caveAt(view.seed, wx, view.speed, view.world)
    const onCeiling = r(2) < 0.5
    if (onCeiling && isOpen(top)) continue
    const twinkle = view.motion ? Math.max(0, Math.sin(view.time * 2.6 + i * 1.7)) : 0.7
    if (twinkle < 0.2) continue
    ctx.globalAlpha = w * twinkle
    const s = Math.max(1, 0.035 * u)
    ctx.beginPath()
    ctx.arc(f.toX(wx), f.toY(onCeiling ? top + 0.02 : bottom - 0.02), s, 0, TAU)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

/** An icicle in its current state: wobbling (or a crack mark), falling, or stuck in the floor with shards. */
function drawIcicle(f: Frame, icicle: Extract<Obstacle, { kind: 'icicle' }>): void {
  const { ctx, u, view, toX, toY } = f
  const state = icicleAt(icicle, view.x)
  // With reduced motion a late icicle stays where it hung (its fall would only be motion).
  const still = !view.motion && !icicle.early && state.state !== 'hang' && state.state !== 'wobble'
  const shape = still ? icicle.points : icicleShape(icicle, view.x)
  const shake = state.state === 'wobble' && view.motion ? Math.sin(view.time * 45) * 0.05 * state.wobble : 0
  const points = shape.map((p) => ({ x: p.x + shake, y: p.y })) as typeof shape
  drawSpike(f, points, 'facets', 'rgba(220, 245, 255, 0.55)')
  // A pale sheen along one side.
  const [a, , c] = points
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
  ctx.lineWidth = Math.max(1, 0.03 * u)
  ctx.beginPath()
  ctx.moveTo(toX(a.x + 0.12), toY(a.y + (c.y - a.y) * 0.2))
  ctx.lineTo(toX(c.x - 0.04), toY(a.y + (c.y - a.y) * 0.8))
  ctx.stroke()
  const base = icicle.points[0].y + 0.6
  const x = (icicle.points[0].x + icicle.points[1].x) / 2
  if (state.state === 'wobble') {
    if (view.motion) {
      // Ice crumbs trickling from where it hangs.
      ctx.fillStyle = 'rgba(235, 250, 255, 0.9)'
      for (let k = 0; k < 4; k++) {
        const t = (view.time * 1.8 + k * 0.27) % 1
        ctx.beginPath()
        ctx.arc(toX(x + (k - 1.5) * 0.12), toY(base + t * 1.6), Math.max(1, 0.03 * u), 0, TAU)
        ctx.fill()
      }
    } else {
      // A still crack mark in the ceiling instead of the wobble.
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = Math.max(1.2, 0.04 * u)
      ctx.beginPath()
      ctx.moveTo(toX(x - 0.45), toY(base - 0.05))
      ctx.lineTo(toX(x - 0.15), toY(base + 0.1))
      ctx.lineTo(toX(x + 0.05), toY(base - 0.08))
      ctx.lineTo(toX(x + 0.3), toY(base + 0.08))
      ctx.lineTo(toX(x + 0.5), toY(base - 0.04))
      ctx.stroke()
    }
  }
  if (state.state === 'stuck' && !still) {
    // Shards scattered where it hit the floor.
    ctx.fillStyle = 'rgba(225, 245, 255, 0.9)'
    for (let k = 0; k < 5; k++) {
      const dx = (k - 2) * 0.22 + (k % 2 ? 0.06 : -0.04)
      const sx = toX(c.x + dx)
      const sy = toY(icicle.floor - 0.02)
      const s = (0.05 + (k % 3) * 0.02) * u
      ctx.beginPath()
      ctx.moveTo(sx - s, sy)
      ctx.lineTo(sx, sy - s * 1.6)
      ctx.lineTo(sx + s, sy)
      ctx.closePath()
      ctx.fill()
    }
  }
}

export function iceObstacle(f: Frame, obstacle: Obstacle): void {
  if (obstacle.kind === 'icicle') drawIcicle(f, obstacle)
  else if (obstacle.kind === 'rock' || obstacle.kind === 'root') {
    drawSpike(f, obstacle.points, 'facets', 'rgba(220, 245, 255, 0.5)')
    const { ctx, u, toX, toY, view } = f
    const tip = obstacle.points[2]
    const pulse = view.motion ? 0.7 + 0.3 * Math.sin(view.time * 1.8 + tip.x) : 1
    glow(ctx, toX(tip.x), toY(tip.y), 0.35 * u, `rgba(235, 250, 255, ${alpha(0.35 * pulse)})`)
  }
}

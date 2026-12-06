/**
 * The waterfalls: a teal grotto full of falling water. Far away waterfalls pour down
 * (parallax 0.15), mist clouds drift, mossy rocks stand in the haze (parallax 0.45); the walls
 * glint wet, moss hangs from the ceiling and drops fall from it. Hazards: mossy, dripping roots
 * and wet rocks, dewy webs, springs shooting up columns of water from their pools (a pool is
 * always a spring's) and rivers whose water sinks and rises. The water curtains and the
 * driftwood they carry are drawn with the wind (`wind.ts`).
 */
import { caveAt, geyserAt, geyserColumn, HEIGHT, isOpen, obstacleIn, riverAt, riverLevel, riverSurface, crestAt, SLOT, slotsAround, unit, type Obstacle, type River } from '../logic/cave'
import { alpha, drawDrip, drawHazardBody, drawHazardEdge, drawMotes, drawSpike, glow, items, TAU, type Frame, type Palette } from './common'
import { drawWeb } from './grotto'

export const FALLS: Palette = {
  wall: '#03100f',
  stone: '#0b2422',
  stoneEdge: '#0f2e2b',
  ink: '#020908',
  rim: 'rgba(170, 255, 240, 0.85)',
  rimSoft: 'rgba(110, 230, 210, 0.25)',
  hazard: '#041210',
  hazardHalo: 'rgba(150, 255, 235, 0.3)',
  hazardRim: 'rgba(215, 255, 248, 0.95)',
  hazardLine: 'rgba(110, 190, 175, 0.35)',
  mote: 'rgba(220, 255, 250, 0.5)',
  front: '#020807',
}

const D_FALL = 131
const D_ROCK = 132
const D_MOSS = 133

export function fallsBack(f: Frame): void {
  drawFarFalls(f)
  drawMistClouds(f)
  drawRocks(f)
  drawMotes(f, 0.7, 0.035)
}

/** Distant waterfalls: pale bands with streaks running down, foam at their foot. */
function drawFarFalls({ ctx, view, u, oy, left, visible, fade }: Frame): void {
  const offset = left * 0.15
  const bandBottom = oy + HEIGHT * u
  for (const i of items(offset, visible, 5)) {
    const r = (k: number) => unit(view.seed, D_FALL + k * 5, i)
    if (r(0) < 0.4) continue
    const x = (i * 5 - offset + r(1) * 2) * u
    const w = (0.4 + r(2) * 0.7) * u
    const g = ctx.createLinearGradient(0, 0, 0, bandBottom)
    g.addColorStop(0, `rgba(170, 240, 235, ${(0.05 * fade).toFixed(3)})`)
    g.addColorStop(1, `rgba(200, 250, 245, ${(0.2 * fade).toFixed(3)})`)
    ctx.fillStyle = g
    ctx.fillRect(x - w / 2, 0, w, bandBottom)
    // Streaks running down.
    ctx.strokeStyle = `rgba(225, 255, 252, ${(0.22 * fade).toFixed(3)})`
    ctx.lineWidth = Math.max(1, 0.03 * u)
    ctx.beginPath()
    for (let k = 0; k < 4; k++) {
      const sx = x - w / 2 + ((k + 0.5) / 4) * w
      const fall = view.motion ? (view.time * (2.2 + k * 0.3) * u) % (2 * u) : k * 0.5 * u
      for (let y = -2 * u + fall; y < bandBottom; y += 2 * u) {
        ctx.moveTo(sx, y)
        ctx.lineTo(sx, y + 0.8 * u)
      }
    }
    ctx.stroke()
    ctx.globalAlpha = fade
    glow(ctx, x, bandBottom - 0.3 * u, w * 1.6, 'rgba(210, 255, 250, 0.18)')
    ctx.globalAlpha = 1
  }
}

/** Mist clouds drifting slowly. */
function drawMistClouds({ ctx, view, u, oy, left, visible, fade }: Frame): void {
  const offset = left * 0.3
  ctx.globalAlpha = fade
  for (const i of items(offset, visible, 4)) {
    if (unit(view.seed, D_FALL + 40, i) < 0.5) continue
    const drift = view.motion ? Math.sin(view.time * 0.2 + i) * 0.6 : 0
    const x = (i * 4 - offset + drift) * u
    const y = oy + (2 + unit(view.seed, D_FALL + 41, i) * 6) * u
    glow(ctx, x, y, (1.6 + unit(view.seed, D_FALL + 42, i)) * u, 'rgba(170, 235, 230, 0.1)')
  }
  ctx.globalAlpha = 1
}

/** Mossy rocks in the haze. */
function drawRocks({ ctx, view, u, oy, left, visible, fade }: Frame): void {
  const offset = left * 0.45
  const bandBottom = oy + HEIGHT * u
  ctx.fillStyle = '#0c2a29'
  ctx.globalAlpha = 0.5 * fade
  for (const i of items(offset, visible, 3.6)) {
    const r = (k: number) => unit(view.seed, D_ROCK + k * 5, i)
    if (r(0) < 0.4) continue
    const x = (i * 3.6 - offset + r(1) * 1.6) * u
    const w = (0.8 + r(2) * 1.2) * u
    const h = (1.2 + r(3) * 2.4) * u
    ctx.beginPath()
    ctx.moveTo(x - w, view.height)
    ctx.lineTo(x - w, bandBottom)
    ctx.bezierCurveTo(x - w, bandBottom - h, x + w * 0.2, bandBottom - h * 1.1, x + w, bandBottom - h * 0.3)
    ctx.lineTo(x + w, view.height)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

/** Moss and dripping water on the ceiling; rivers and the springs' pools on the floor. */
export function fallsSurface(f: Frame, weight: (wx: number) => number): void {
  const { ctx, u, view } = f
  // Moss strands from the ceiling, some with a drop falling from them.
  ctx.lineCap = 'round'
  for (const i of items(f.left, f.visible, 0.7)) {
    const r = (k: number) => unit(view.seed, D_MOSS + k * 3, i)
    if (r(0) < 0.4) continue
    const wx = i * 0.7
    const w = weight(wx)
    if (w <= 0) continue
    const { top } = caveAt(view.seed, wx, view.speed, view.world)
    if (isOpen(top)) continue
    ctx.globalAlpha = w
    const len = 0.2 + r(1) * 0.45
    ctx.strokeStyle = '#1f5a45'
    ctx.lineWidth = Math.max(1.5, 0.07 * u)
    ctx.beginPath()
    ctx.moveTo(f.toX(wx - 0.08), f.toY(top - 0.05))
    ctx.quadraticCurveTo(f.toX(wx), f.toY(top + len * 0.7), f.toX(wx + 0.04), f.toY(top + len))
    ctx.stroke()
    if (r(2) > 0.65) {
      const period = 1.6 + r(3)
      const t = view.motion ? ((view.time + r(4) * period) % period) / period : 0.3
      const dy = t * t * 3
      ctx.fillStyle = 'rgba(220, 255, 250, 0.85)'
      ctx.beginPath()
      ctx.arc(f.toX(wx + 0.04), f.toY(top + len + 0.06 + dy), Math.max(1, 0.035 * u), 0, TAU)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1
  drawRivers(f, weight)
  drawSprings(f)
}

type Geyser = Extract<Obstacle, { kind: 'geyser' }>

/**
 * Rivers: water in a basin in the floor, its surface where it stands now (it sinks and rises
 * as the firefly flies on) and its wave rolling to and fro, ripples drifting along it. The rock
 * it uncovers stays dark and wet up to the high-water line, with a pale line of foam where the
 * water reaches at its highest – so the banks show how high it comes back.
 */
function drawRivers(f: Frame, weight: (wx: number) => number): void {
  const { ctx, u, view } = f
  const seen = new Set<number>()
  for (let wx = Math.floor(f.left / (2 * SLOT)) * 2 * SLOT; wx < f.left + f.visible + 2 * SLOT; wx += 2 * SLOT) {
    const river = riverAt(view.seed, wx + 1, view.speed, view.world)
    if (!river || seen.has(river.from) || weight(river.from + SLOT) <= 0) continue
    seen.add(river.from)
    const level = riverLevel(river, view.x)
    const xs: number[] = []
    const floors: number[] = []
    for (let x = river.from; x <= river.to + 1e-6; x += 0.15) {
      xs.push(x)
      floors.push(caveAt(view.seed, x, view.speed, view.world).bottom)
    }
    // Wet rock between the high-water line and the water.
    ctx.lineCap = 'round'
    ctx.strokeStyle = 'rgba(2, 14, 14, 0.75)'
    ctx.lineWidth = Math.max(2, 0.16 * u)
    ctx.beginPath()
    let open = false
    xs.forEach((x, k) => {
      const y = floors[k]!
      const wet = y >= river.high - 0.02 && y < level
      if (wet && !open) ctx.moveTo(f.toX(x), f.toY(y) + 0.06 * u)
      if (wet) ctx.lineTo(f.toX(x), f.toY(y) + 0.06 * u)
      open = wet
    })
    ctx.stroke()
    // The foam line at the high-water mark, on both banks.
    ctx.strokeStyle = 'rgba(220, 255, 250, 0.55)'
    ctx.lineWidth = Math.max(1, 0.03 * u)
    for (const side of [0, xs.length - 1]) {
      const step = side === 0 ? 1 : -1
      let k = side
      while (k > 0 && k < xs.length - 1 && floors[k]! < river.high) k += step
      const x = f.toX(xs[k]!)
      const y = f.toY(river.high)
      ctx.beginPath()
      ctx.moveTo(x - 0.25 * u * step, y - 0.02 * u)
      ctx.lineTo(x + 0.35 * u * step, y + 0.02 * u)
      ctx.stroke()
    }
    // The water: from its surface (and its wave) down to the rock.
    const surface = xs.map((x) => riverSurface(river, x, view.x))
    const water = new Path2D()
    water.moveTo(f.toX(xs[0]!), f.toY(Math.min(surface[0]!, floors[0]!)))
    for (let k = 0; k < xs.length; k++) water.lineTo(f.toX(xs[k]!), f.toY(Math.min(surface[k]!, floors[k]!)))
    for (let k = xs.length - 1; k >= 0; k--) water.lineTo(f.toX(xs[k]!), f.toY(floors[k]!))
    water.closePath()
    const g = ctx.createLinearGradient(0, f.toY(river.peak), 0, f.toY(level + river.depth + river.amp))
    g.addColorStop(0, 'rgba(110, 225, 210, 0.8)')
    g.addColorStop(0.3, 'rgba(70, 190, 180, 0.75)')
    g.addColorStop(1, 'rgba(10, 60, 60, 0.9)')
    ctx.fillStyle = g
    ctx.fill(water)
    // The surface: a bright line where it is water, with ripples drifting along.
    ctx.save()
    ctx.clip(water)
    ctx.strokeStyle = 'rgba(225, 255, 250, 0.85)'
    ctx.lineWidth = Math.max(1.2, 0.04 * u)
    ctx.beginPath()
    xs.forEach((x, k) => {
      const y = f.toY(surface[k]!) + 0.5
      if (k === 0) ctx.moveTo(f.toX(x), y)
      else ctx.lineTo(f.toX(x), y)
    })
    ctx.stroke()
    ctx.strokeStyle = 'rgba(200, 255, 245, 0.35)'
    ctx.lineWidth = Math.max(1, 0.025 * u)
    const drift = view.motion ? view.time * 0.6 : 0
    for (let k = 0; k < 7; k++) {
      const x = river.from + ((k * 1.9 + drift) % (river.to - river.from))
      const y = f.toY(level + 0.18 + (k % 3) * 0.16)
      ctx.beginPath()
      ctx.moveTo(f.toX(x), y)
      ctx.lineTo(f.toX(x + 0.5), y)
      ctx.stroke()
    }
    ctx.restore()
    drawCrest(f, river, xs, surface)
    f.lights.push({ x: f.toX((river.from + river.to) / 2), y: f.toY(level), r: 2.5 * u, color: 'rgba(120, 230, 215, 0.2)', core: 0 })
  }
}

/**
 * The crest of a river's wave: white foam curling over at its top and spray blown off it,
 * leaning the way it rolls – so it reads as water on the move, and as something to fly over.
 */
function drawCrest(f: Frame, river: River, xs: number[], surface: number[]): void {
  const { ctx, u, view } = f
  const crest = crestAt(river, view.x)
  const ahead = crestAt(river, view.x + 0.05) - crest
  const lean = ahead === 0 ? 0 : Math.sign(ahead)
  // Foam along the upper part of the wave.
  ctx.lineCap = 'round'
  ctx.strokeStyle = 'rgba(240, 255, 252, 0.9)'
  ctx.lineWidth = Math.max(2, 0.1 * u)
  ctx.beginPath()
  let open = false
  const top = river.peak
  const level = riverLevel(river, view.x)
  xs.forEach((x, k) => {
    const y = surface[k]!
    const high = y < top + (level - top) * 0.45
    if (high && !open) ctx.moveTo(f.toX(x), f.toY(y) + 0.04 * u)
    if (high) ctx.lineTo(f.toX(x), f.toY(y) + 0.04 * u)
    open = high
  })
  ctx.stroke()
  // The lip curling over the way it rolls.
  ctx.fillStyle = 'rgba(240, 255, 252, 0.85)'
  ctx.beginPath()
  ctx.ellipse(f.toX(crest + lean * 0.35), f.toY(top + 0.08), 0.28 * u, 0.13 * u, lean * 0.4, 0, 2 * Math.PI)
  ctx.fill()
  // Spray: drops thrown up and back off the crest.
  const t = view.motion ? view.time : 0
  for (let k = 0; k < 6; k++) {
    const phase = (t * 1.6 + k / 6) % 1
    const x = crest - lean * (0.2 + phase * 0.9) + (unit(view.seed, 7 + k, river.from) - 0.5) * 0.8
    const y = top - 0.1 - Math.sin(phase * Math.PI) * (0.35 + 0.25 * unit(view.seed, 13 + k, river.from))
    ctx.fillStyle = `rgba(225, 255, 250, ${(0.7 * (1 - phase)).toFixed(2)})`
    ctx.beginPath()
    ctx.arc(f.toX(x), f.toY(y), Math.max(1, 0.05 * u), 0, 2 * Math.PI)
    ctx.fill()
  }
}

/**
 * A spring's pool in the floor (drawn over the wall): a ring of pale pebbles round dark water,
 * calm, then boiling ever harder – bubbles, little spurts and wisps of spray – before it shoots.
 */
function drawSprings(f: Frame): void {
  const { view } = f
  for (const slot of slotsAround(f.left + f.visible / 2, f.visible / 2 + 2)) {
    const o = obstacleIn(view.seed, slot, view.speed, view.world)
    if (o?.kind === 'geyser') drawSpringPool(f, o)
  }
}

function drawSpringPool(f: Frame, g: Geyser): void {
  const { ctx, u, view, toX, toY } = f
  const state = geyserAt(g, view.x)
  const x = toX(g.x)
  const y = toY(g.floor)
  const w = (g.w / 2 + 0.25) * u
  ctx.fillStyle = 'rgba(30, 110, 105, 0.95)'
  ctx.beginPath()
  ctx.ellipse(x, y + 0.03 * u, w, 0.1 * u, 0, 0, TAU)
  ctx.fill()
  const boil = state.state === 'boil' ? state.boil : state.state === 'calm' ? 0.1 : 1
  glow(ctx, x, y, w * (1.2 + boil), `rgba(150, 255, 240, ${alpha(0.15 + 0.3 * boil)})`)
  // Pebbles round the pool.
  for (const k of [-1.25, -1.05, 1.05, 1.25]) {
    const px = x + k * w
    const size = (Math.abs(k) > 1.15 ? 0.08 : 0.11) * u
    ctx.fillStyle = '#5f7f77'
    ctx.strokeStyle = 'rgba(215, 255, 248, 0.7)'
    ctx.lineWidth = Math.max(1, 0.02 * u)
    ctx.beginPath()
    ctx.ellipse(px, y - size * 0.2, size * 1.3, size, 0, Math.PI, TAU)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  if (!view.motion) return
  // Bubbles and spurts, more and higher as it boils.
  ctx.fillStyle = 'rgba(225, 255, 252, 0.9)'
  const count = 2 + Math.round(boil * 6)
  for (let i = 0; i < count; i++) {
    const t = (view.time * (1 + boil * 2.5) + i * 0.29 + g.phase) % 1
    const bx = x + Math.sin(i * 2.1 + g.x) * w * 0.7
    ctx.globalAlpha = 1 - t
    ctx.beginPath()
    ctx.arc(bx, y - t * (0.15 + boil * 0.6) * u, Math.max(1, (0.035 + 0.025 * boil) * u), 0, TAU)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

/** Drops hanging along a hazard's edge (wet look). */
function drips(f: Frame, points: readonly { x: number; y: number }[]): void {
  const { ctx, u, view, toX, toY } = f
  const [a, b, c] = points as [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }]
  ctx.fillStyle = 'rgba(225, 255, 252, 0.9)'
  for (const [p, t] of [[a, 0.45], [b, 0.6], [a, 0.8]] as const) {
    const x = p.x + (c.x - p.x) * t
    const y = p.y + (c.y - p.y) * t
    const swell = view.motion ? 0.8 + 0.2 * Math.sin(view.time * 3 + x) : 1
    ctx.beginPath()
    ctx.arc(toX(x), toY(y), Math.max(1, 0.04 * u * swell), 0, TAU)
    ctx.fill()
  }
}

/**
 * A spring's column of water: its rectangle is the hitbox (dark water with a pale rim, like
 * everything deadly), streaks rushing up inside, a crown of foam and spray on top.
 */
function drawColumn(f: Frame, g: Geyser): void {
  const { ctx, u, view, toX, toY } = f
  const column = geyserColumn(g, view.x)
  if (!column) return
  const body = new Path2D()
  column.forEach((p, i) => (i ? body.lineTo(toX(p.x), toY(p.y)) : body.moveTo(toX(p.x), toY(p.y))))
  body.closePath()
  drawHazardBody(f, body)
  const top = toY(column[2]!.y)
  const x = toX(g.x)
  const half = (g.w / 2) * u
  const fill = ctx.createLinearGradient(x - half, 0, x + half, 0)
  fill.addColorStop(0, 'rgba(20, 90, 90, 0.95)')
  fill.addColorStop(0.5, 'rgba(60, 160, 155, 0.95)')
  fill.addColorStop(1, 'rgba(20, 90, 90, 0.95)')
  ctx.fillStyle = fill
  ctx.fill(body)
  ctx.save()
  ctx.clip(body)
  ctx.strokeStyle = 'rgba(225, 255, 250, 0.55)'
  ctx.lineWidth = Math.max(1, 0.03 * u)
  ctx.lineCap = 'round'
  const rush = view.motion ? view.time * 9 : 0
  for (let k = 0; k < 4; k++) {
    const sx = x + (k / 3 - 0.5) * half * 1.3
    for (let y = toY(g.floor) - ((rush * u * 0.3 + k * 0.37 * u) % (0.9 * u)); y > top; y -= 0.9 * u) {
      ctx.beginPath()
      ctx.moveTo(sx, y)
      ctx.lineTo(sx, y - 0.35 * u)
      ctx.stroke()
    }
  }
  ctx.restore()
  drawHazardEdge(f, body)
  // The crown: foam and spray spilling over the top.
  ctx.fillStyle = 'rgba(235, 255, 252, 0.9)'
  for (let k = 0; k < 5; k++) {
    const a = Math.PI * (1.1 + (k / 4) * 0.8)
    const bob = view.motion ? Math.sin(view.time * 7 + k) * 0.03 * u : 0
    ctx.beginPath()
    ctx.arc(x + Math.cos(a) * half * 0.9, top + Math.sin(a) * half * 0.35 + bob, (0.09 + (k % 2) * 0.04) * u, 0, TAU)
    ctx.fill()
  }
  f.lights.push({ x, y: top, r: half * 3, color: 'rgba(150, 255, 240, 0.35)', core: 0 })
}

export function fallsObstacle(f: Frame, obstacle: Obstacle): void {
  if (obstacle.kind === 'geyser') drawColumn(f, obstacle)
  else if (obstacle.kind === 'web') drawWeb(f, obstacle)
  else if (obstacle.kind === 'root') {
    drawSpike(f, obstacle.points, 'strands', 'rgba(70, 160, 120, 0.45)')
    drips(f, obstacle.points)
    drawDrip(f, obstacle.points[2], 'rgba(215, 255, 250, 0.85)', 'rgba(150, 255, 240, 0.3)')
  } else if (obstacle.kind === 'rock') {
    drawSpike(f, obstacle.points, 'layers', 'rgba(70, 160, 120, 0.45)')
    drips(f, obstacle.points)
  }
}

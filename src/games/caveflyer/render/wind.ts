/**
 * Wind currents of every biome come out of the cave itself: a current that blows up rises from
 * an opening in the floor, one that blows down falls from an opening in the ceiling, in the
 * middle of the current – a shaft through the rock to the edge of the screen, in each
 * biome's own look: a dark fissure breathing cool air (grotto, cavern), a frosted crack (ice cave), a
 * glowing vent (ember depths), a little pool (spray at the waterfalls), a hollow between the
 * roots (forest; its down gusts come out of the canopy). What it blows fans out from there:
 * streaks of air, snowflakes, droplets, heat shimmer, leaves. Water curtains pour from a cleft
 * in the ceiling down to the floor (or a river's water); some carry driftwood or a stone,
 * wedged in the cleft until it wobbles loose and falls with the water. With reduced motion
 * everything stands still – the opening still shows where the current comes from.
 */
import { caveAt, corridorAt, debrisAt, isOpen, unit, waterAt, windCellsAround, windIn, type Debris, type Wind } from '../logic/cave'
import { alpha, drawHazardCircle, glow, TAU, type Frame } from './common'

export function drawWind(f: Frame): void {
  const { view } = f
  for (const cell of windCellsAround(f.left + f.visible / 2, f.visible / 2 + 16)) {
    const wind = windIn(view.seed, cell, view.speed, view.world)
    if (!wind || wind.x > f.left + f.visible || wind.x + wind.length < f.left) continue
    f.ctx.save()
    if (wind.kind === 'water') {
      drawCurtain(f, wind, cell)
    } else {
      const from = sourceOf(f, wind)
      if (from.vent) drawVent(f, wind, from.up)
      drawBlown(f, wind, cell, from.up)
    }
    f.ctx.restore()
  }
}

/** Colours (r, g, b) of what a current carries, and how many bits of it there are. */
const STYLE: Record<Exclude<Wind['kind'], 'water'>, { color: string; count: number }> = {
  air: { color: '190, 230, 255', count: 26 },
  gust: { color: '175, 225, 150', count: 24 },
  spray: { color: '220, 255, 250', count: 30 },
  heat: { color: '255, 170, 90', count: 22 },
  draught: { color: '235, 248, 255', count: 26 },
}

/** Width of a current's opening (units). */
const ventWidth = (wind: Wind): number => Math.min(2.2, Math.max(0.9, wind.length * 0.18))

/** Where a current comes from: the floor (blowing up) or the ceiling – or the forest's open canopy (no opening). */
function sourceOf(f: Frame, wind: Wind): { up: boolean; vent: boolean } {
  const up = wind.strength < 0
  if (up) return { up, vent: true }
  const { top } = caveAt(f.view.seed, wind.x + wind.length / 2, f.view.speed, f.view.world)
  return { up, vent: !isOpen(top) }
}

/**
 * The opening a current comes out of: a shaft through the rock (floor or ceiling) all the way
 * to the edge of the screen – rounded lips where it breaks the wall's rim, its walls lit by
 * the rim's colour, dark deep down (a lava vent glows from below) – and up it streams what the
 * current carries.
 */
function drawVent(f: Frame, wind: Wind, up: boolean): void {
  const { ctx, u, view } = f
  const mid = wind.x + wind.length / 2
  const w = ventWidth(wind)
  // Into the wall: down into the floor, up into the ceiling.
  const into = up ? 1 : -1
  const surface = (wx: number) => {
    const c = caveAt(view.seed, wx, view.speed, view.world)
    return up ? c.bottom : c.top
  }
  const n = 10
  const lip: { x: number; y: number }[] = []
  for (let k = 0; k <= n; k++) {
    const wx = mid - w / 2 + (w * k) / n
    lip.push({ x: f.toX(wx), y: f.toY(surface(wx)) })
  }
  const x = f.toX(mid)
  const mouth = f.toY(surface(mid))
  // The screen's edge beyond the wall (a little past it).
  const edge = up ? view.height + 0.2 * u : -0.2 * u
  // The shaft's two walls: from the lips they round in to the shaft's width, then go on
  // to the edge, a little crooked.
  const sides = [-1, 1].map((side) => {
    const corner = lip[side < 0 ? 0 : n]!
    const wall: { x: number; y: number }[] = [corner]
    const steps = 14
    for (let k = 1; k <= steps; k++) {
      const t = k / steps
      const y = corner.y + (edge - corner.y) * t
      const inset = Math.min(1, t * 6) * 0.14 * w * u
      const crook = (unit(view.seed, 480 + k, Math.round(mid * 10) + side) - 0.5) * 0.12 * u + Math.sin(t * 5 + mid) * 0.08 * u
      wall.push({ x: corner.x - side * inset + crook, y })
    }
    return wall
  })
  const left = sides[0]!
  const right = sides[1]!
  const shaft = new Path2D()
  shaft.moveTo(lip[0]!.x, lip[0]!.y)
  for (const p of left) shaft.lineTo(p.x, p.y)
  for (let k = right.length - 1; k >= 0; k--) shaft.lineTo(right[k]!.x, right[k]!.y)
  for (let k = n; k >= 0; k--) shaft.lineTo(lip[k]!.x, lip[k]!.y)
  shaft.closePath()
  // Lit at the mouth, dark deep down (or glowing from below, a lava vent).
  const kind = wind.kind as keyof typeof STYLE
  const deep = mouth + into * 2.2 * u
  const g = ctx.createLinearGradient(0, deep, 0, mouth)
  const light =
    kind === 'heat'
      ? ['rgba(190, 70, 25, 0.9)', 'rgba(60, 14, 6, 0.97)']
      : kind === 'spray'
        ? ['rgba(6, 30, 34, 0.97)', 'rgba(25, 80, 85, 0.9)']
        : kind === 'draught'
          ? ['rgba(6, 16, 28, 0.98)', 'rgba(95, 145, 180, 0.8)']
          : kind === 'gust'
            ? ['rgba(4, 8, 5, 0.98)', 'rgba(45, 70, 45, 0.85)']
            : ['rgba(2, 4, 8, 0.98)', 'rgba(45, 68, 90, 0.85)']
  g.addColorStop(0, light[0]!)
  g.addColorStop(1, light[1]!)
  ctx.fillStyle = f.pal.ink
  ctx.fill(shaft)
  ctx.fillStyle = g
  ctx.fill(shaft)
  // What the current carries, streaming up the shaft to the mouth.
  ctx.save()
  ctx.clip(shaft)
  const { color } = STYLE[kind]
  ctx.lineCap = 'round'
  ctx.lineWidth = Math.max(1, 0.04 * u)
  const shaftLength = Math.abs(edge - mouth)
  for (let k = 0; k < 9; k++) {
    const lane = unit(view.seed, 500 + k, Math.round(mid * 10))
    const t = view.motion ? (lane * 7 + view.time * (0.55 + lane * 0.3) * Math.abs(wind.strength) * 0.12) % 1 : lane
    const y = edge + (mouth - edge) * t
    const px = x + (lane - 0.5) * w * 0.6 * u
    const len = (0.35 + lane * 0.35) * u
    ctx.strokeStyle = `rgba(${color}, ${alpha(0.55 * Math.sin(Math.PI * t))})`
    ctx.beginPath()
    ctx.moveTo(px, y)
    ctx.lineTo(px, y + into * Math.min(len, shaftLength))
    ctx.stroke()
  }
  ctx.restore()
  // The shaft's walls: the wall's rim turns down (or up) into it.
  ctx.lineJoin = 'round'
  ctx.strokeStyle = kind === 'heat' ? 'rgba(255, 170, 90, 0.9)' : kind === 'draught' ? 'rgba(235, 250, 255, 0.9)' : f.pal.rim
  ctx.lineWidth = Math.max(1, 0.035 * u)
  for (const wall of sides) {
    ctx.beginPath()
    wall.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
    ctx.stroke()
  }
  const breath = view.motion ? 0.8 + 0.2 * Math.sin(view.time * 2 + mid) : 0.9
  if (kind === 'heat') {
    // A glowing vent: it lights itself (also in the dark flight).
    glow(ctx, x, mouth, w * 0.7 * u, `rgba(255, 120, 40, ${alpha(0.45 * breath)})`)
    f.lights.push({ x, y: mouth, r: w * 0.8 * u, color: 'rgba(255, 120, 40, 0.5)', core: 0 })
  } else if (kind === 'spray' && up) {
    // A little pool in the floor, its surface stirred.
    const sy = mouth + into * 0.25 * u
    ctx.strokeStyle = 'rgba(200, 255, 245, 0.8)'
    ctx.lineWidth = Math.max(1, 0.03 * u)
    ctx.beginPath()
    for (let k = 0; k <= 12; k++) {
      const px = x - w * 0.4 * u + (w * 0.8 * u * k) / 12
      const py = sy + (view.motion ? Math.sin(view.time * 5 + k) * 0.02 * u : 0)
      if (k) ctx.lineTo(px, py)
      else ctx.moveTo(px, py)
    }
    ctx.stroke()
  } else if (kind === 'draught') {
    // Frost round the crack, and small icicles on a crack in the ceiling.
    glow(ctx, x, mouth, w * 0.6 * u, `rgba(220, 240, 255, ${alpha(0.25 * breath)})`)
    if (!up) {
      ctx.fillStyle = 'rgba(225, 245, 255, 0.85)'
      for (const t of [0.12, 0.3, 0.72, 0.9]) {
        const p = lip[Math.round(t * n)]!
        ctx.beginPath()
        ctx.moveTo(p.x - 0.04 * u, p.y)
        ctx.lineTo(p.x, p.y + 0.18 * u)
        ctx.lineTo(p.x + 0.04 * u, p.y)
        ctx.fill()
      }
    }
  } else if (kind === 'gust') {
    // A hollow between roots: two roots arch over it.
    ctx.strokeStyle = '#1a2a1c'
    ctx.lineWidth = Math.max(2, 0.09 * u)
    for (const side of [-1, 1]) {
      const p = lip[side < 0 ? 1 : n - 1]!
      ctx.beginPath()
      ctx.moveTo(p.x + side * 0.3 * u, p.y + 0.05 * u)
      ctx.quadraticCurveTo(p.x - side * 0.05 * u, p.y - 0.12 * u, p.x - side * 0.2 * u, p.y + 0.1 * u)
      ctx.stroke()
    }
  } else {
    // Cool air breathing out of the fissure.
    glow(ctx, x, mouth, w * 0.6 * u, `rgba(170, 220, 255, ${alpha(0.18 * breath)})`)
  }
}

/** A small leaf (px), turned by `angle`. */
function leaf(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, size: number): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.beginPath()
  ctx.moveTo(-size, 0)
  ctx.quadraticCurveTo(0, -size * 0.6, size, 0)
  ctx.quadraticCurveTo(0, size * 0.6, -size, 0)
  ctx.fill()
  ctx.restore()
}

/**
 * What the current carries, coming out of its opening and fanning out over the current's length
 * as it goes: streaks of air, snowflakes, droplets, heat shimmer or leaves. Strongest near the
 * opening and in the middle of the current, fading towards the far wall.
 */
function drawBlown(f: Frame, wind: Wind, cell: number, up: boolean): void {
  const { ctx, u, view } = f
  const dir = up ? -1 : 1
  const strength = Math.min(1, Math.abs(wind.strength) / 6)
  const style = STYLE[wind.kind as keyof typeof STYLE]
  const mid = wind.x + wind.length / 2
  const vent = ventWidth(wind)
  ctx.lineCap = 'round'
  ctx.strokeStyle = `rgb(${style.color})`
  ctx.fillStyle = ctx.strokeStyle
  ctx.lineWidth = Math.max(1, 0.035 * u)
  for (let i = 0; i < style.count; i++) {
    if (!view.motion && i % 2 !== 0) continue
    const t = unit(view.seed, 300 + cell, i)
    // How far it has come from the opening (0 … 1 of the corridor's height).
    const speed = 0.25 + strength * 0.25
    const progress = (((unit(view.seed, 340 + cell, i) + (view.motion ? view.time * speed : 0)) % 1) + 1) % 1
    // From the opening it spreads out over the current's length.
    const spread = vent / wind.length + (1 - vent / wind.length) * Math.sqrt(progress)
    const wx = mid + (t - 0.5) * wind.length * spread
    const { top, bottom } = corridorAt(view.seed, wx, view.speed, view.world)
    const wy = up ? bottom - progress * (bottom - top) : top + progress * (bottom - top)
    const envelope = Math.sin(Math.PI * Math.min(1, Math.max(0, (wx - wind.x) / wind.length)))
    const fade = (1 - progress) ** 1.3 * Math.min(1, progress * 8)
    ctx.globalAlpha = (0.15 + 0.5 * envelope) * fade
    const x = f.toX(wx)
    const y = f.toY(wy)
    const len = 0.35 + strength * 0.4
    switch (wind.kind) {
      case 'spray':
      case 'draught': {
        // Droplets rising from the pool; snowflakes drifting out of the crack.
        const drift = view.motion ? Math.sin(view.time * 1.7 + i) * 0.12 * u : 0
        const r = (wind.kind === 'spray' ? 0.03 : 0.045) * u * (0.7 + envelope * 0.5)
        ctx.beginPath()
        ctx.arc(x + drift, y, Math.max(0.8, r), 0, TAU)
        ctx.fill()
        break
      }
      case 'heat': {
        // Wavy shimmer rising.
        const phase = view.motion ? view.time * 4 + i : i
        ctx.beginPath()
        ctx.moveTo(x, y)
        for (let k = 1; k <= 4; k++) ctx.lineTo(x + Math.sin(phase + k * 1.4) * 0.06 * u, y + (dir * len * u * k) / 4)
        ctx.stroke()
        break
      }
      case 'gust': {
        // Leaves whirled along.
        const spin = view.motion ? view.time * (2 + (i % 3)) + i : i
        leaf(ctx, x + Math.sin(spin) * 0.1 * u, y, spin, 0.1 * u)
        break
      }
      default: {
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.quadraticCurveTo(x + 0.08 * u, y + dir * len * 0.5 * u, x, y + dir * len * u)
        ctx.stroke()
      }
    }
  }
  ctx.globalAlpha = 1
}

/** A water curtain: water pouring from a cleft in the ceiling down to the floor, falling streaks and foam. */
function drawCurtain(f: Frame, wind: Wind, cell: number): void {
  const { ctx, u, view } = f
  drawVent(f, { ...wind, kind: 'spray', length: wind.length * 5 }, false)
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
  g.addColorStop(0.5, 'rgba(190, 250, 245, 0.3)')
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
  for (let i = 0; i < 18; i++) {
    const t = unit(view.seed, 360 + cell, i)
    const wx = wind.x + t * wind.length
    const { top, bottom } = corridorAt(view.seed, wx, view.speed, view.world)
    const span = bottom - top
    const fall = view.motion ? view.time * (6 + unit(view.seed, 380 + cell, i) * 3) : 0
    const wy = top + ((unit(view.seed, 400 + cell, i) * span + fall) % span)
    const len = 0.6 + unit(view.seed, 420 + cell, i) * 0.8
    ctx.globalAlpha = 0.25 + 0.45 * Math.sin(Math.PI * t)
    ctx.beginPath()
    ctx.moveTo(f.toX(wx), f.toY(wy))
    ctx.lineTo(f.toX(wx), f.toY(Math.min(bottom, wy + len)))
    ctx.stroke()
  }
  // Foam where it hits the floor (or a river's water as it stands now).
  ctx.globalAlpha = 0.7
  ctx.fillStyle = 'rgb(235, 255, 252)'
  for (let i = 0; i < 7; i++) {
    const wx = wind.x + (i + 0.5) * (wind.length / 7)
    const bottom = Math.min(caveAt(view.seed, wx, view.speed, view.world).bottom, waterAt(view.seed, wx, view.x, view.speed, view.world))
    const bob = view.motion ? Math.sin(view.time * 6 + i * 2) * 0.04 : 0
    ctx.beginPath()
    ctx.arc(f.toX(wx), f.toY(bottom - 0.05 + bob), (0.1 + (i % 3) * 0.04) * u, 0, TAU)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  if (wind.debris) drawDebris(f, wind.debris)
}

/**
 * Driftwood (a log end-on: rings and bark, a broken twig) or a mossy stone – its circle is the
 * hitbox, drawn like everything deadly. Wedged in the cleft it sits still, then shakes and
 * sheds a few drops before it comes loose; where it hits the floor it splashes.
 */
function drawDebris(f: Frame, d: Debris): void {
  const { ctx, u, view, toX, toY } = f
  const state = debrisAt(d, view.x)
  const x = toX(d.x)
  if (x < -u || x > view.width + u) return
  if (state.state === 'gone') {
    // A splash right after it has gone in.
    const since = (view.x - (d.x + (d.floor + d.r - d.at) / d.k)) / 0.6
    if (since > 1 || !view.motion) return
    ctx.fillStyle = 'rgba(235, 255, 252, 0.85)'
    ctx.globalAlpha = 1 - since
    for (let k = 0; k < 6; k++) {
      const a = Math.PI * (1.1 + (k / 5) * 0.8)
      const reach = (0.15 + since * 0.5) * u
      ctx.beginPath()
      ctx.arc(x + Math.cos(a) * reach, toY(d.floor) + Math.sin(a) * reach * 0.8, 0.05 * u, 0, TAU)
      ctx.fill()
    }
    ctx.globalAlpha = 1
    return
  }
  const shake = state.state === 'wobble' && view.motion ? Math.sin(view.time * 38) * 0.05 * u * state.wobble : 0
  const cx = x + shake
  const cy = toY(state.y)
  const r = d.r * u
  const turn = state.state === 'fall' ? (view.x - d.x) * 1.3 : 0
  // A twig sticking out (soft, no rim: not part of the hitbox).
  if (d.wood) {
    ctx.strokeStyle = '#3a2a1c'
    ctx.lineWidth = Math.max(1.5, 0.06 * u)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(turn) * r * 0.8, cy + Math.sin(turn) * r * 0.8)
    ctx.lineTo(cx + Math.cos(turn - 0.4) * r * 1.6, cy + Math.sin(turn - 0.4) * r * 1.6)
    ctx.stroke()
  }
  drawHazardCircle(f, cx, cy, r, d.wood ? '#5a3f26' : '#3c4a46')
  ctx.lineWidth = Math.max(1, 0.025 * u)
  if (d.wood) {
    // Year rings and a crack.
    ctx.strokeStyle = 'rgba(230, 200, 150, 0.6)'
    for (const k of [0.35, 0.62]) {
      ctx.beginPath()
      ctx.arc(cx, cy, r * k, 0, TAU)
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(turn + 2) * r * 0.1, cy + Math.sin(turn + 2) * r * 0.1)
    ctx.lineTo(cx + Math.cos(turn + 2) * r * 0.8, cy + Math.sin(turn + 2) * r * 0.8)
    ctx.stroke()
  } else {
    // Moss on the stone.
    ctx.fillStyle = 'rgba(90, 170, 120, 0.7)'
    ctx.beginPath()
    ctx.arc(cx - r * 0.25, cy - r * 0.35, r * 0.4, Math.PI, TAU)
    ctx.fill()
  }
  if (state.state === 'wobble' && view.motion) {
    // Drops shaken loose.
    ctx.fillStyle = 'rgba(225, 255, 252, 0.9)'
    for (let k = 0; k < 2; k++) {
      const t = (view.time * 2.5 + k * 0.5) % 1
      ctx.beginPath()
      ctx.arc(cx + (k - 0.5) * r, cy + r + t * 0.6 * u, Math.max(1, 0.035 * u), 0, TAU)
      ctx.fill()
    }
  }
}

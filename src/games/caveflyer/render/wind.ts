/**
 * Wind currents of every biome come out of the cave itself: a current that blows up rises out
 * of a hole in the floor, one that blows down out of a hole in the ceiling – as wide as the
 * current, open to the edge of the screen (the forest's down gusts come from its open sky).
 * Along the line where the wall was, the air rushes through in bright strands. What it carries
 * streams out over the whole current: streaks of air, snowflakes, droplets, heat shimmer,
 * leaves. Water curtains pour from a cleft
 * in the ceiling down to the floor (or a river's water); some carry driftwood or a stone,
 * wedged in the cleft until it wobbles loose and falls with the water. With reduced motion
 * everything stands still – the hole still shows where the current comes from.
 */
import { caveAt, corridorAt, debrisAt, holeDepthIn, unit, waterAt, windCellsAround, windIn, type Debris, type Hole, type Wind } from '../logic/cave'
import { alpha, drawHazardCircle, TAU, type Frame } from './common'

export function drawWind(f: Frame): void {
  const { view } = f
  for (const cell of windCellsAround(f.left + f.visible / 2, f.visible / 2 + 16)) {
    const wind = windIn(view.seed, cell, view.speed, view.world)
    if (!wind || wind.x > f.left + f.visible || wind.x + wind.length < f.left) continue
    f.ctx.save()
    if (wind.kind === 'water') {
      drawCurtain(f, wind, cell)
    } else {
      const hole = f.holes.find((h) => h.from === wind.x)
      if (hole) drawHole(f, wind, hole, cell)
      drawBlown(f, wind, cell, wind.strength < 0)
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

/** The void of a hole, from where the wall was towards the edge: [colour there, colour at the edge]. */
const DEPTH: Record<Exclude<Wind['kind'], 'water'>, [string, string]> = {
  air: ['rgba(0, 0, 0, 0.05)', 'rgba(2, 4, 8, 0.85)'],
  gust: ['rgba(0, 0, 0, 0.05)', 'rgba(3, 8, 4, 0.85)'],
  spray: ['rgba(10, 50, 55, 0.12)', 'rgba(4, 24, 28, 0.88)'],
  heat: ['rgba(110, 28, 10, 0.12)', 'rgba(210, 85, 30, 0.45)'],
  draught: ['rgba(150, 200, 235, 0.06)', 'rgba(6, 16, 28, 0.85)'],
}

/**
 * A current's hole: where the wall was, the cave opens to the edge of the screen (the walls
 * curve away, see `drawScene`). The void darkens towards the edge – a lava vent glows from
 * below – and what the current carries streams through it. Along the line where the wall was,
 * the air rushes in and out in bright, wavering strands: past them the current carries the
 * firefly away.
 */
function drawHole(f: Frame, wind: Wind, hole: Hole, cell: number): void {
  const { ctx, u, view } = f
  const up = hole.side > 0
  const kind = wind.kind as keyof typeof STYLE
  const { color } = STYLE[kind]
  const edge = up ? view.height + 0.6 * u : -0.6 * u
  const length = hole.to - hole.from
  const n = Math.max(12, Math.ceil(length / 0.2))
  const line: { x: number; y: number; d: number }[] = []
  for (let k = 0; k <= n; k++) {
    const wx = hole.from + (length * k) / n
    const c = caveAt(view.seed, wx, view.speed, view.world)
    line.push({ x: f.toX(wx), y: f.toY(up ? c.bottom : c.top), d: holeDepthIn(hole, wx) })
  }
  // The void, between the line and the walls curving away.
  const space = new Path2D()
  line.forEach((p, k) => (k ? space.lineTo(p.x, p.y) : space.moveTo(p.x, p.y)))
  for (let k = n; k >= 0; k--) {
    const p = line[k]!
    space.lineTo(p.x, p.y + (edge - p.y) * p.d)
  }
  space.closePath()
  const mouth = line[n >> 1]!.y
  const g = ctx.createLinearGradient(0, mouth, 0, edge)
  g.addColorStop(0, DEPTH[kind][0])
  g.addColorStop(1, DEPTH[kind][1])
  ctx.fillStyle = g
  ctx.fill(space)
  if (kind === 'heat') f.lights.push({ x: f.toX(hole.from + length / 2), y: edge, r: length * 0.45 * u, color: 'rgba(255, 110, 40, 0.35)', core: 0 })

  // What the current carries, streaming through the void towards the line.
  ctx.save()
  ctx.clip(space)
  ctx.lineCap = 'round'
  ctx.lineWidth = Math.max(1, 0.04 * u)
  const dir = up ? -1 : 1
  const count = Math.round(length * 2.2)
  for (let i = 0; i < count; i++) {
    const lane = unit(view.seed, 520 + (cell % 50), i)
    const p = line[Math.min(n, Math.round(lane * n))]!
    const t = view.motion ? (unit(view.seed, 570 + (cell % 50), i) + view.time * (0.35 + lane * 0.25)) % 1 : lane
    const y = edge + (p.y - edge) * t
    ctx.strokeStyle = `rgba(${color}, ${alpha(0.5 * Math.sin(Math.PI * t) * p.d)})`
    ctx.beginPath()
    ctx.moveTo(p.x, y)
    ctx.lineTo(p.x, y + dir * (0.3 + lane * 0.4) * u)
    ctx.stroke()
  }
  ctx.restore()

  // The line where the wall was: strands of air rushing through it, wavering.
  ctx.lineJoin = 'round'
  for (let strand = 0; strand < 3; strand++) {
    const phase = (view.motion ? view.time * (2.2 + strand * 0.7) : 0) + strand * 2.1
    ctx.strokeStyle = `rgba(${color}, ${alpha(strand === 0 ? 0.7 : 0.35)})`
    ctx.lineWidth = Math.max(1, (strand === 0 ? 0.05 : 0.03) * u)
    ctx.beginPath()
    let drawing = false
    for (const p of line) {
      if (p.d < 0.5) {
        drawing = false
        continue
      }
      const wave = Math.sin(p.x / (0.55 * u) + phase) * 0.05 * u + (strand - 1) * 0.06 * u * -dir
      if (drawing) ctx.lineTo(p.x, p.y + wave)
      else ctx.moveTo(p.x, p.y + wave)
      drawing = true
    }
    ctx.stroke()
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
 * What the current carries, coming out of its hole over the current's whole length: streaks of air, snowflakes, droplets, heat shimmer or leaves. Strongest near the
 * opening and in the middle of the current, fading towards the far wall.
 */
function drawBlown(f: Frame, wind: Wind, cell: number, up: boolean): void {
  const { ctx, u, view } = f
  const dir = up ? -1 : 1
  const strength = Math.min(1, Math.abs(wind.strength) / 6)
  const style = STYLE[wind.kind as keyof typeof STYLE]
  const mid = wind.x + wind.length / 2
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
    // Out of the hole, over the current's whole length.
    const wx = mid + (t - 0.5) * wind.length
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

/** The cleft in the ceiling a water curtain pours from: a dark notch, the rim bending into it. */
function drawCleft(f: Frame, wind: Wind): void {
  const { ctx, u, view } = f
  const n = 10
  const w = wind.length + 0.5
  const from = wind.x + wind.length / 2 - w / 2
  const lip: { x: number; y: number }[] = []
  const inner: { x: number; y: number }[] = []
  for (let k = 0; k <= n; k++) {
    const t = k / n
    const wx = from + w * t
    const y = caveAt(view.seed, wx, view.speed, view.world).top
    lip.push({ x: f.toX(wx), y: f.toY(y) })
    inner.push({ x: f.toX(wx), y: f.toY(y - 0.4 * Math.sin(Math.PI * t) ** 0.7) })
  }
  const cleft = new Path2D()
  inner.forEach((p, k) => (k ? cleft.lineTo(p.x, p.y) : cleft.moveTo(p.x, p.y)))
  for (let k = n; k >= 0; k--) cleft.lineTo(lip[k]!.x, lip[k]!.y)
  cleft.closePath()
  ctx.fillStyle = 'rgba(10, 40, 45, 0.95)'
  ctx.fill(cleft)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = f.pal.rim
  ctx.lineWidth = Math.max(1, 0.035 * u)
  ctx.beginPath()
  inner.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
  ctx.stroke()
}

/** A water curtain: water pouring from a cleft in the ceiling down to the floor, falling streaks and foam. */
function drawCurtain(f: Frame, wind: Wind, cell: number): void {
  const { ctx, u, view } = f
  drawCleft(f, wind)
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

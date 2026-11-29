/**
 * Draws the firefly grotto onto a 2D canvas – one call per frame, no state of its own.
 *
 * Layers, back to front: night gradient, far silhouettes of roots and stalactites (parallax),
 * glowing mushrooms and drifting spores (parallax), the walls with a bright moss rim, moss and
 * grass on the floor and rootlets on the ceiling, the obstacles (roots, rocks, webs), glow
 * drops, the firefly's light trail, the firefly and its warm light.
 *
 * Readability first: walls and obstacles keep a clear, bright rim everywhere; the firefly's
 * light only adds warmth. Everything decorative comes from the same seeded hashes as the cave,
 * so the grotto looks the same on every visit and after a reload.
 */
import { caveAt, dropsIn, HEIGHT, obstacleIn, slotsAround, unit, type Obstacle } from './logic/cave'
import { scrollSpeed } from './logic/engine'
import type { Speed } from './logic/types'

/** The firefly flies at this fraction of the field width. */
export const FIREFLY_AT = 0.25
/** At least this much of the grotto is visible across (narrow portrait fields). */
const MIN_VISIBLE = 8.5

/**
 * Pixels per world unit and the top of the cave band. Wide fields show the whole 10 units of
 * height; a narrow (portrait) field keeps `MIN_VISIBLE` units across and centres the cave
 * band, with rock above and below it.
 */
export function scaleOf(width: number, height: number): { u: number; top: number } {
  const u = Math.min(height / HEIGHT, width / MIN_VISIBLE)
  return { u, top: (height - HEIGHT * u) / 2 }
}

export interface SceneView {
  /** CSS pixels. */
  width: number
  height: number
  seed: number
  speed: Speed
  /** Firefly position (world units) and vertical speed. */
  x: number
  y: number
  vy: number
  /** Collected drops (not drawn). */
  taken: ReadonlySet<number>
  /** Seconds, for flutter, pulsing and drifting spores. */
  time: number
  /** Holding: the wings beat faster. */
  holding: boolean
  /** Animations (flutter, pulse, trail) allowed. */
  motion: boolean
  /** Recent firefly positions (world units), newest first. */
  trail: readonly { x: number; y: number }[]
  /** The firefly crashed: no light, drawn dimmed. */
  crashed: boolean
}

const COLORS = {
  skyTop: '#0b1d16',
  skyBottom: '#06100c',
  far: '#122a1f',
  wall: '#183323',
  wallDeep: '#0e2117',
  moss: '#7fd36a',
  mossDark: '#3f8a3a',
  grass: '#5fb552',
  rootlet: '#6b4a2f',
  root: '#5c3d24',
  rootRim: '#c08a55',
  rock: '#34433a',
  rockRim: '#a9bda4',
  web: 'rgba(225, 236, 240, 0.85)',
  drop: '#e6fffa',
  dropHalo: 'rgba(120, 255, 225, 0.38)',
  mushroom: '#7ff0d8',
  spore: 'rgba(200, 255, 170, 0.55)',
  light: '255, 205, 110',
  body: '#2a2a1f',
  belly: '#eaff7c',
  wing: 'rgba(225, 240, 255, 0.45)',
}

// Decoration channels (different from the cave's own).
const D_FAR = 101
const D_MUSH = 102
const D_TUFT = 103
const D_ROOTLET = 104
const D_SPORE = 105

export function drawScene(ctx: CanvasRenderingContext2D, view: SceneView): void {
  const { width, height } = view
  const { u, top: oy } = scaleOf(width, height)
  const visible = width / u
  const left = view.x - visible * FIREFLY_AT
  const toX = (wx: number): number => (wx - left) * u
  const toY = (wy: number): number => oy + wy * u

  // --- Night sky of the grotto.
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, COLORS.skyTop)
  sky.addColorStop(1, COLORS.skyBottom)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)

  drawFar(ctx, view, u, visible, left, oy)
  drawMushrooms(ctx, view, u, visible, left, oy)

  // --- Walls and obstacles.
  const step = Math.max(0.12, 3 / u)
  const tops: number[] = []
  const bottoms: number[] = []
  const xs: number[] = []
  for (let wx = left - step; wx <= left + visible + step; wx += step) {
    const { top, bottom } = caveAt(view.seed, wx, view.speed)
    xs.push(toX(wx))
    tops.push(toY(top))
    bottoms.push(toY(bottom))
  }
  // Obstacles first: the walls cover their bases, so roots and rocks grow out of them.
  const slots = slotsAround(left + visible / 2, visible / 2 + 2)
  for (const slot of slots) {
    const obstacle = obstacleIn(view.seed, slot, view.speed)
    if (obstacle) drawObstacle(ctx, obstacle, view, u, toX, toY)
  }
  drawWall(ctx, xs, tops, 0, u)
  drawWall(ctx, xs, bottoms, height, u)
  drawRootlets(ctx, view, u, left, visible, toX, toY)
  drawTufts(ctx, view, u, left, visible, toX, toY)

  // --- Glow drops.
  for (const slot of slots) {
    for (const drop of dropsIn(view.seed, slot, view.speed)) {
      if (view.taken.has(drop.id) || drop.x < left - 1 || drop.x > left + visible + 1) continue
      const pulse = view.motion ? 1 + 0.15 * Math.sin(view.time * 4 + drop.id) : 1
      drawGlow(ctx, toX(drop.x), toY(drop.y), 0.42 * u * pulse, COLORS.dropHalo)
      ctx.fillStyle = COLORS.drop
      ctx.beginPath()
      ctx.arc(toX(drop.x), toY(drop.y), 0.14 * u, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // --- Light trail, light and firefly.
  if (view.motion && !view.crashed) {
    view.trail.forEach((p, i) => {
      const a = 0.5 * (1 - i / view.trail.length)
      ctx.fillStyle = `rgba(${COLORS.light}, ${a.toFixed(3)})`
      ctx.beginPath()
      ctx.arc(toX(p.x), toY(p.y), (0.12 - i * 0.006) * u, 0, Math.PI * 2)
      ctx.fill()
    })
  }
  const fx = toX(view.x)
  const fy = toY(view.y)
  if (!view.crashed) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const light = ctx.createRadialGradient(fx, fy, 0, fx, fy, 2.6 * u)
    light.addColorStop(0, `rgba(${COLORS.light}, 0.32)`)
    light.addColorStop(0.35, `rgba(${COLORS.light}, 0.12)`)
    light.addColorStop(1, `rgba(${COLORS.light}, 0)`)
    ctx.fillStyle = light
    ctx.fillRect(fx - 2.6 * u, fy - 2.6 * u, 5.2 * u, 5.2 * u)
    ctx.restore()
  }
  drawFirefly(ctx, fx, fy, u, view)
}

/** A soft round glow. */
function drawGlow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
}

/** Far silhouettes: stalactites from the top, mounds at the bottom (parallax 0.25). */
function drawFar(ctx: CanvasRenderingContext2D, view: SceneView, u: number, visible: number, left: number, oy: number): void {
  const parallax = 0.25
  const spacing = 1.8
  const offset = left * parallax
  const first = Math.floor(offset / spacing) - 1
  const last = Math.ceil((offset + visible) / spacing) + 1
  ctx.fillStyle = COLORS.far
  for (let i = first; i <= last; i++) {
    const sx = (i * spacing - offset) * u
    const r = unit(view.seed, D_FAR, i)
    const len = (1.2 + r * 2.6) * u
    const w = (0.5 + unit(view.seed, D_FAR + 50, i) * 0.7) * u
    ctx.beginPath()
    ctx.moveTo(sx - w, oy)
    ctx.quadraticCurveTo(sx - w * 0.2, oy + len * 0.6, sx, oy + len)
    ctx.quadraticCurveTo(sx + w * 0.2, oy + len * 0.6, sx + w, oy)
    ctx.fill()
    const mound = (0.8 + unit(view.seed, D_FAR + 99, i) * 1.8) * u
    const h = oy + HEIGHT * u
    ctx.beginPath()
    ctx.moveTo(sx - w * 1.6, h)
    ctx.quadraticCurveTo(sx, h - mound * 1.6, sx + w * 1.6, h)
    ctx.fill()
  }
}

/** Middle layer: glowing mushrooms low in the back, drifting spores (parallax 0.55). */
function drawMushrooms(ctx: CanvasRenderingContext2D, view: SceneView, u: number, visible: number, left: number, oy: number): void {
  const parallax = 0.55
  const spacing = 2.3
  const offset = left * parallax
  const first = Math.floor(offset / spacing) - 1
  const last = Math.ceil((offset + visible) / spacing) + 1
  for (let i = first; i <= last; i++) {
    const r = unit(view.seed, D_MUSH, i)
    if (r < 0.45) continue
    const sx = (i * spacing - offset + r) * u
    const sy = oy + HEIGHT * u - (0.4 + unit(view.seed, D_MUSH + 7, i) * 1.4) * u
    ctx.globalAlpha = 0.5
    drawGlow(ctx, sx, sy, 0.5 * u, 'rgba(127, 240, 216, 0.4)')
    ctx.fillStyle = COLORS.mushroom
    ctx.beginPath()
    ctx.ellipse(sx, sy, 0.16 * u, 0.09 * u, 0, Math.PI, 0)
    ctx.fill()
    ctx.fillRect(sx - 0.025 * u, sy, 0.05 * u, 0.16 * u)
    ctx.globalAlpha = 1
  }
  // Spores drift up slowly.
  ctx.fillStyle = COLORS.spore
  const sporeSpacing = 1.1
  const sFirst = Math.floor(offset / sporeSpacing) - 1
  const sLast = Math.ceil((offset + visible) / sporeSpacing) + 1
  for (let i = sFirst; i <= sLast; i++) {
    if (unit(view.seed, D_SPORE, i) < 0.5) continue
    const drift = view.motion ? view.time * 0.25 : 0
    const base = unit(view.seed, D_SPORE + 3, i) * HEIGHT
    const wy = (((base - drift) % HEIGHT) + HEIGHT) % HEIGHT
    const sx = (i * sporeSpacing - offset + Math.sin(view.time * 0.6 + i) * (view.motion ? 0.2 : 0)) * u
    ctx.beginPath()
    ctx.arc(sx, oy + wy * u, 0.045 * u, 0, Math.PI * 2)
    ctx.fill()
  }
}

/** A wall from the edge (`edge`: 0 for the ceiling, the height for the floor) to the surface. */
function drawWall(ctx: CanvasRenderingContext2D, xs: number[], ys: number[], edge: number, u: number): void {
  const n = xs.length
  ctx.beginPath()
  ctx.moveTo(xs[0]!, edge)
  for (let i = 0; i < n; i++) ctx.lineTo(xs[i]!, ys[i]!)
  ctx.lineTo(xs[n - 1]!, edge)
  ctx.closePath()
  const surface = edge === 0 ? Math.max(...ys) : Math.min(...ys)
  const g = ctx.createLinearGradient(0, edge, 0, surface)
  g.addColorStop(0, COLORS.wallDeep)
  g.addColorStop(1, COLORS.wall)
  ctx.fillStyle = g
  ctx.fill()
  // Moss rim: a dark band and a bright line.
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(xs[0]!, ys[0]!)
  for (let i = 1; i < n; i++) ctx.lineTo(xs[i]!, ys[i]!)
  ctx.strokeStyle = COLORS.mossDark
  ctx.lineWidth = 0.22 * u
  ctx.stroke()
  ctx.strokeStyle = COLORS.moss
  ctx.lineWidth = 0.08 * u
  ctx.stroke()
}

/** Small rootlets hanging from the ceiling (decoration, outside the hitbox: they are thin). */
function drawRootlets(
  ctx: CanvasRenderingContext2D,
  view: SceneView,
  u: number,
  left: number,
  visible: number,
  toX: (x: number) => number,
  toY: (y: number) => number,
): void {
  ctx.strokeStyle = COLORS.rootlet
  ctx.lineWidth = Math.max(1, 0.045 * u)
  const spacing = 0.7
  for (let i = Math.floor(left / spacing); i <= Math.ceil((left + visible) / spacing); i++) {
    const r = unit(view.seed, D_ROOTLET, i)
    if (r < 0.55) continue
    const wx = i * spacing
    const { top } = caveAt(view.seed, wx, view.speed)
    const len = 0.15 + r * 0.3
    const sway = view.motion ? Math.sin(view.time * 1.5 + i) * 0.04 : 0
    ctx.beginPath()
    ctx.moveTo(toX(wx), toY(top - 0.05))
    ctx.quadraticCurveTo(toX(wx + 0.06 + sway), toY(top + len * 0.5), toX(wx + sway * 2), toY(top + len))
    ctx.stroke()
  }
}

/** Grass blades and moss tufts on the floor. */
function drawTufts(
  ctx: CanvasRenderingContext2D,
  view: SceneView,
  u: number,
  left: number,
  visible: number,
  toX: (x: number) => number,
  toY: (y: number) => number,
): void {
  ctx.strokeStyle = COLORS.grass
  ctx.lineWidth = Math.max(1, 0.04 * u)
  const spacing = 0.45
  for (let i = Math.floor(left / spacing); i <= Math.ceil((left + visible) / spacing); i++) {
    const r = unit(view.seed, D_TUFT, i)
    if (r < 0.4) continue
    const wx = i * spacing
    const { bottom } = caveAt(view.seed, wx, view.speed)
    const sway = view.motion ? Math.sin(view.time * 2 + i * 0.7) * 0.03 : 0
    for (const dx of [-0.06, 0, 0.07]) {
      const h = 0.12 + r * 0.16 - Math.abs(dx)
      ctx.beginPath()
      ctx.moveTo(toX(wx + dx), toY(bottom + 0.04))
      ctx.lineTo(toX(wx + dx * 1.8 + sway), toY(bottom - h))
      ctx.stroke()
    }
  }
}

function drawObstacle(
  ctx: CanvasRenderingContext2D,
  obstacle: Obstacle,
  view: SceneView,
  u: number,
  toX: (x: number) => number,
  toY: (y: number) => number,
): void {
  if (obstacle.kind === 'web') {
    drawWeb(ctx, obstacle, view, u, toX, toY)
    return
  }
  const [a, b, c] = obstacle.points
  const root = obstacle.kind === 'root'
  ctx.lineJoin = 'round'
  // Body: a slightly curved triangle.
  ctx.beginPath()
  ctx.moveTo(toX(a.x), toY(a.y))
  ctx.quadraticCurveTo(toX((a.x + c.x) / 2 - 0.12), toY((a.y + c.y) / 2), toX(c.x), toY(c.y))
  ctx.quadraticCurveTo(toX((b.x + c.x) / 2 + 0.12), toY((b.y + c.y) / 2), toX(b.x), toY(b.y))
  ctx.closePath()
  ctx.fillStyle = root ? COLORS.root : COLORS.rock
  ctx.fill()
  ctx.strokeStyle = root ? COLORS.rootRim : COLORS.rockRim
  ctx.lineWidth = 0.07 * u
  ctx.stroke()
  if (root) {
    // Twisted strands and a few side roots.
    ctx.strokeStyle = 'rgba(30, 18, 8, 0.6)'
    ctx.lineWidth = 0.04 * u
    for (const f of [0.3, 0.55]) {
      ctx.beginPath()
      ctx.moveTo(toX(a.x + (b.x - a.x) * f), toY(a.y))
      ctx.quadraticCurveTo(toX(c.x + 0.15), toY((a.y + c.y) / 2), toX(c.x), toY(c.y))
      ctx.stroke()
    }
    ctx.strokeStyle = COLORS.rootRim
    ctx.lineWidth = 0.035 * u
    const mid = { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 }
    ctx.beginPath()
    ctx.moveTo(toX(mid.x), toY(mid.y))
    ctx.quadraticCurveTo(toX(mid.x - 0.25), toY(mid.y + 0.1), toX(mid.x - 0.3), toY(mid.y + 0.35))
    ctx.stroke()
  } else {
    // Moss cap near the tip.
    ctx.fillStyle = COLORS.moss
    ctx.beginPath()
    ctx.ellipse(toX(c.x), toY(c.y + 0.12), 0.18 * u, 0.09 * u, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)'
    ctx.beginPath()
    ctx.moveTo(toX(c.x), toY(c.y))
    ctx.lineTo(toX(b.x), toY(b.y))
    ctx.lineTo(toX((b.x + c.x) / 2), toY(b.y))
    ctx.fill()
  }
}

function drawWeb(
  ctx: CanvasRenderingContext2D,
  web: Extract<Obstacle, { kind: 'web' }>,
  view: SceneView,
  u: number,
  toX: (x: number) => number,
  toY: (y: number) => number,
): void {
  const cx = toX(web.x)
  const cy = toY(web.y)
  const r = web.r * u
  const { top, bottom } = caveAt(view.seed, web.x, view.speed)
  ctx.strokeStyle = COLORS.web
  ctx.lineWidth = Math.max(1, 0.03 * u)
  // Anchor threads to the nearer wall only – the passage on the other side stays clear.
  const upwards = web.y - top < bottom - web.y
  ctx.beginPath()
  for (const dx of [-0.6, 0, 0.6]) {
    ctx.moveTo(cx + dx * r, cy + (upwards ? -1 : 1) * r * (dx === 0 ? 1 : 0.8))
    ctx.lineTo(cx + dx * r * 1.3, toY(upwards ? top - 0.2 : bottom + 0.2))
  }
  ctx.stroke()
  drawGlow(ctx, cx, cy, r * 1.2, 'rgba(220, 235, 240, 0.12)')
  const spokes = 8
  ctx.beginPath()
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
  }
  for (const ring of [0.35, 0.65, 1]) {
    for (let i = 0; i <= spokes; i++) {
      const a = (i / spokes) * Math.PI * 2
      const px = cx + Math.cos(a) * r * ring
      const py = cy + Math.sin(a) * r * ring
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
  }
  ctx.stroke()
}

function drawFirefly(ctx: CanvasRenderingContext2D, x: number, y: number, u: number, view: SceneView): void {
  const tilt = Math.atan2(view.vy, scrollSpeed(view.x, view.speed)) * 0.6
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(tilt)
  if (view.crashed) ctx.globalAlpha = 0.55
  // Wings: beat fast, faster while holding.
  const beat = view.motion ? Math.sin(view.time * (view.holding ? 70 : 42)) : 0.4
  ctx.fillStyle = COLORS.wing
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(0.02 * u, -0.12 * u)
    ctx.rotate(side * (0.5 + beat * 0.45) - 0.4)
    ctx.beginPath()
    ctx.ellipse(-0.16 * u, -0.1 * u, 0.26 * u, 0.12 * u, -0.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  // Glowing abdomen behind, body, head.
  if (!view.crashed) drawGlow(ctx, -0.26 * u, 0.04 * u, 0.55 * u, 'rgba(234, 255, 124, 0.6)')
  ctx.fillStyle = view.crashed ? '#7d8a4a' : COLORS.belly
  ctx.beginPath()
  ctx.ellipse(-0.24 * u, 0.04 * u, 0.2 * u, 0.15 * u, 0.15, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = COLORS.body
  ctx.beginPath()
  ctx.ellipse(0.02 * u, 0, 0.17 * u, 0.13 * u, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(0.2 * u, -0.02 * u, 0.1 * u, 0, Math.PI * 2)
  ctx.fill()
  // Eye and antennae.
  ctx.fillStyle = '#fff6d6'
  ctx.beginPath()
  ctx.arc(0.24 * u, -0.05 * u, 0.035 * u, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = COLORS.body
  ctx.lineWidth = Math.max(1, 0.025 * u)
  ctx.beginPath()
  ctx.moveTo(0.24 * u, -0.1 * u)
  ctx.quadraticCurveTo(0.32 * u, -0.28 * u, 0.42 * u, -0.26 * u)
  ctx.stroke()
  ctx.restore()
}

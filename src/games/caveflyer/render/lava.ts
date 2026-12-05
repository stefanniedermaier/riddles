/**
 * The ember depths: dark basalt lit from below. Far away basalt columns stand against a glow
 * (parallax 0.15), streams of lava pour down in the haze (parallax 0.4), embers rise; the
 * walls have glowing cracks along their rim. Hazards: basalt spikes with glowing cracks and
 * lava blobs jumping out of their pools – round, with a dark crust and a glowing rim, they
 * never flash. A pool is always a blob's: only where a blob jumps is there a pool, ringed with
 * glowing stones, bubbling ever harder before a jump, a column of heat marking how high it
 * goes. The only biome that lights itself: pools, cracks and blobs shine through the dark
 * flight.
 */
import { blobCharge, blobY, caveAt, HEIGHT, isOpen, obstacleIn, slotsAround, unit, type Obstacle } from '../logic/cave'
import { alpha, drawDrip, drawHazardCircle, drawSpike, glow, items, TAU, type Frame, type Palette } from './common'

export const LAVA: Palette = {
  wall: '#0d0606',
  stone: '#221010',
  stoneEdge: '#2b1410',
  ink: '#070202',
  rim: 'rgba(255, 190, 140, 0.85)',
  rimSoft: 'rgba(255, 120, 60, 0.3)',
  hazard: '#140807',
  hazardHalo: 'rgba(255, 170, 120, 0.3)',
  hazardRim: 'rgba(255, 228, 205, 0.95)',
  hazardLine: 'rgba(255, 130, 60, 0.6)',
  mote: 'rgba(255, 190, 120, 0.7)',
  front: '#050101',
}

const D_COLUMN = 151
const D_STREAM = 152
const D_CRACK = 153

export function lavaBack(f: Frame): void {
  drawColumns(f)
  drawStreams(f)
  drawEmbers(f)
}

/** Basalt columns far away, against the glow of lava below. */
function drawColumns({ ctx, view, u, oy, left, visible, fade }: Frame): void {
  const bandBottom = oy + HEIGHT * u
  // The glow from below.
  const g = ctx.createLinearGradient(0, oy + 4 * u, 0, view.height)
  g.addColorStop(0, 'rgba(255, 90, 30, 0)')
  g.addColorStop(1, `rgba(255, 90, 30, ${(0.22 * fade).toFixed(3)})`)
  ctx.fillStyle = g
  ctx.fillRect(0, oy + 4 * u, view.width, view.height - oy - 4 * u)
  const offset = left * 0.15
  ctx.fillStyle = '#2a1210'
  ctx.globalAlpha = 0.55 * fade
  for (const i of items(offset, visible, 1.1)) {
    const r = (k: number) => unit(view.seed, D_COLUMN + k * 5, i)
    if (r(0) < 0.25) continue
    const x = (i * 1.1 - offset) * u
    const w = (0.45 + r(1) * 0.3) * u
    const h = (2 + r(2) * 3.5) * u
    // Hexagonal tops: a flat cap with bevelled edges.
    ctx.beginPath()
    ctx.moveTo(x - w / 2, view.height)
    ctx.lineTo(x - w / 2, bandBottom - h + 0.12 * u)
    ctx.lineTo(x - w / 4, bandBottom - h)
    ctx.lineTo(x + w / 4, bandBottom - h)
    ctx.lineTo(x + w / 2, bandBottom - h + 0.12 * u)
    ctx.lineTo(x + w / 2, view.height)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

/** Streams of lava pouring down in the haze. */
function drawStreams({ ctx, view, u, oy, left, visible, fade }: Frame): void {
  const offset = left * 0.4
  const bandBottom = oy + HEIGHT * u
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (const i of items(offset, visible, 9)) {
    const r = (k: number) => unit(view.seed, D_STREAM + k * 5, i)
    if (r(0) < 0.5) continue
    const x = (i * 9 - offset + r(1) * 4) * u
    const w = (0.12 + r(2) * 0.12) * u
    const flicker = view.motion ? 0.85 + 0.15 * Math.sin(view.time * 3 + i) : 1
    ctx.fillStyle = `rgba(255, 120, 40, ${(0.3 * flicker * fade).toFixed(3)})`
    ctx.fillRect(x - w / 2, 0, w, bandBottom)
    glow(ctx, x, bandBottom - 0.2 * u, 1.2 * u, `rgba(255, 110, 40, ${alpha(0.3 * fade)})`)
  }
  ctx.restore()
}

/** Embers rising and glowing out. */
function drawEmbers(f: Frame): void {
  const { ctx, view, u, oy, left, visible, fade } = f
  const offset = left * 0.7
  ctx.fillStyle = 'rgb(255, 170, 90)'
  for (const i of items(offset, visible, 1.1)) {
    if (unit(view.seed, D_STREAM + 40, i) < 0.5) continue
    const rise = view.motion ? view.time * (0.4 + unit(view.seed, D_STREAM + 41, i) * 0.5) : 0
    const base = unit(view.seed, D_STREAM + 42, i) * HEIGHT
    const wy = (((base - rise) % HEIGHT) + HEIGHT) % HEIGHT
    const sway = view.motion ? Math.sin(view.time * 1.3 + i) * 0.2 : 0
    const x = (i * 1.1 - offset + sway) * u
    ctx.globalAlpha = (0.3 + 0.6 * (wy / HEIGHT)) * fade
    ctx.beginPath()
    ctx.arc(x, oy + wy * u, 0.035 * u, 0, TAU)
    ctx.fill()
  }
  ctx.globalAlpha = 1

}

/** Glowing cracks along the rims (lava pools only lie where a blob jumps – see `drawBlob`). */
export function lavaSurface(f: Frame, weight: (wx: number) => number): void {
  const { ctx, u, view } = f
  // Cracks: short glowing zigzags just inside the walls.
  ctx.lineCap = 'round'
  for (const i of items(f.left, f.visible, 0.8)) {
    const r = (k: number) => unit(view.seed, D_CRACK + k * 3, i)
    if (r(0) < 0.45) continue
    const wx = i * 0.8 + r(1) * 0.3
    const w = weight(wx)
    if (w <= 0) continue
    const { top, bottom } = caveAt(view.seed, wx, view.speed, view.world)
    const onCeiling = r(2) < 0.4
    if (onCeiling && isOpen(top)) continue
    const dir = onCeiling ? -1 : 1
    const y0 = onCeiling ? top : bottom
    const glowing = view.motion ? 0.7 + 0.3 * Math.sin(view.time * 1.5 + i) : 1
    ctx.globalAlpha = w * glowing
    ctx.strokeStyle = 'rgb(255, 140, 60)'
    ctx.lineWidth = Math.max(1, 0.04 * u)
    ctx.beginPath()
    ctx.moveTo(f.toX(wx), f.toY(y0 + dir * 0.06))
    ctx.lineTo(f.toX(wx + 0.12), f.toY(y0 + dir * (0.2 + r(3) * 0.2)))
    ctx.lineTo(f.toX(wx + 0.05), f.toY(y0 + dir * (0.4 + r(4) * 0.3)))
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  // The pools where blobs jump (blobs never stand in a blend zone).
  for (const slot of slotsAround(f.left + f.visible / 2, f.visible / 2 + 2)) {
    const obstacle = obstacleIn(view.seed, slot, view.speed, view.world)
    if (obstacle?.kind === 'blob' && weight(obstacle.x) > 0) drawSpawnFloor(f, obstacle)
  }
}

/**
 * A lava pool sunk into the floor: a flat lens whose upper edge follows the floor's line (also
 * where the floor slopes or bends), with a glow and a bright skin on top.
 */
function drawPool(f: Frame, wx: number, floor: number, width: number, w = 1, heat = 0): void {
  const { ctx, u, view } = f
  const half = width / u
  // The floor's line around the pool, shifted to the pool's own floor (a blob's pool).
  const shift = floor - caveAt(view.seed, wx, view.speed, view.world).bottom
  const n = 12
  const xs: number[] = []
  const ys: number[] = []
  for (let k = 0; k <= n; k++) {
    const px = wx - half + (2 * half * k) / n
    xs.push(f.toX(px))
    ys.push(f.toY(caveAt(view.seed, px, view.speed, view.world).bottom + shift))
  }
  const depth = (k: number) => 1 - ((2 * k) / n - 1) ** 2
  const x = f.toX(wx)
  const y = ys[n / 2]!
  const bubble = view.motion ? 0.85 + 0.15 * Math.sin(view.time * (2.2 + heat * 8) + wx) : 1
  ctx.globalAlpha = w
  glow(ctx, x, y, width * (2.2 + heat), `rgba(255, 110, 40, ${alpha((0.5 + 0.4 * heat) * bubble)})`)
  // The pool: on the floor's line at the top, a shallow bowl below it.
  ctx.fillStyle = heat > 0.6 ? '#ffb050' : '#ff8a3a'
  ctx.beginPath()
  ctx.moveTo(xs[0]!, ys[0]!)
  for (let k = 1; k <= n; k++) ctx.lineTo(xs[k]!, ys[k]! - (0.02 + 0.05 * heat) * u * depth(k))
  for (let k = n; k >= 0; k--) ctx.lineTo(xs[k]!, ys[k]! + 0.1 * u * depth(k))
  ctx.closePath()
  ctx.fill()
  // A bright skin along the surface.
  ctx.strokeStyle = '#ffd27a'
  ctx.lineWidth = Math.max(1, 0.03 * u)
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (let k = 3; k <= n - 4; k++) {
    const py = ys[k]! - 0.005 * u
    if (k === 3) ctx.moveTo(xs[k]!, py)
    else ctx.lineTo(xs[k]!, py)
  }
  ctx.stroke()
  ctx.globalAlpha = 1
  f.lights.push({ x, y, r: width * 2.6, color: 'rgba(255, 120, 50, 0.6)', core: 0 })
}

/** Where a blob jumps: a column of heat from its pool up to the top of its jump (stronger as the jump comes near). */
function drawSpawn(f: Frame, blob: Extract<Obstacle, { kind: 'blob' }>, charge: number): void {
  const { ctx, u, toX, toY } = f
  const x = toX(blob.x)
  const floor = toY(blob.floor)
  const top = toY(blob.peak - blob.r)
  const half = 0.42 * u
  // The column: a soft band up to the top of the jump, ending in a faint line.
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const strength = 0.1 + 0.22 * charge
  const g = ctx.createLinearGradient(0, floor, 0, top)
  g.addColorStop(0, `rgba(255, 120, 40, ${alpha(strength)})`)
  g.addColorStop(0.85, `rgba(255, 120, 40, ${alpha(strength * 0.45)})`)
  g.addColorStop(1, 'rgba(255, 120, 40, 0)')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.moveTo(x - half, floor)
  ctx.lineTo(x - half * 0.55, top)
  ctx.lineTo(x + half * 0.55, top)
  ctx.lineTo(x + half, floor)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = `rgba(255, 170, 90, ${alpha(0.25 + 0.35 * charge)})`
  ctx.lineWidth = Math.max(1, 0.03 * u)
  ctx.setLineDash([0.12 * u, 0.12 * u])
  ctx.beginPath()
  ctx.moveTo(x - half * 0.55, top)
  ctx.lineTo(x + half * 0.55, top)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()
}

/**
 * A blob's pool on the floor, drawn over the walls (the floor would hide it): the pool, a
 * ring of glowing stones and bubbles rising in it.
 */
function drawSpawnFloor(f: Frame, blob: Extract<Obstacle, { kind: 'blob' }>): void {
  const { ctx, u, view, toX, toY } = f
  const charge = blobCharge(blob, view.x)
  const x = toX(blob.x)
  const floor = toY(blob.floor)
  const half = 0.42 * u
  drawPool(f, blob.x, blob.floor, 0.85 * u, 1, charge)
  // Glowing stones ringing the pool, on the floor's line.
  for (const k of [-1.32, -1.06, 1.06, 1.32]) {
    const sx = blob.x + k * 0.85
    const sy = caveAt(view.seed, sx, view.speed, view.world).bottom + (blob.floor - caveAt(view.seed, blob.x, view.speed, view.world).bottom)
    const size = (Math.abs(k) > 1.2 ? 0.11 : 0.15) * u
    ctx.fillStyle = '#2a1210'
    ctx.strokeStyle = `rgba(255, 170, 90, ${alpha(0.7 + 0.3 * charge)})`
    ctx.lineWidth = Math.max(1, 0.03 * u)
    ctx.beginPath()
    ctx.ellipse(toX(sx), toY(sy) - size * 0.3, size * 1.3, size, 0, Math.PI, TAU)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  // Bubbles rising in the pool – more and faster before a jump.
  if (!view.motion) return
  ctx.fillStyle = '#ffd27a'
  const count = 2 + Math.round(charge * 4)
  for (let i = 0; i < count; i++) {
    const t = (view.time * (1.2 + charge * 2.5) + i * 0.37 + blob.phase) % 1
    const bx = x + Math.sin(i * 2.3 + blob.x) * half * 0.8
    ctx.globalAlpha = 1 - t
    ctx.beginPath()
    ctx.arc(bx, floor - t * 0.35 * u, Math.max(1, (0.04 + 0.03 * charge) * u * (1 - t * 0.5)), 0, TAU)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

/** A lava blob: its marked pool below, the blob with a dark crust, a glowing rim and a short trail. */
function drawBlob(f: Frame, blob: Extract<Obstacle, { kind: 'blob' }>): void {
  const { ctx, u, view, toX, toY } = f
  const charge = blobCharge(blob, view.x)
  drawSpawn(f, blob, charge)
  const y = blobY(blob, view.x)
  if (y - blob.r > blob.floor) return
  const x = toX(blob.x)
  const sy = toY(y)
  const r = blob.r * u
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  glow(ctx, x, sy, r * 3, 'rgba(255, 110, 40, 0.45)')
  if (view.motion) {
    // A short trail of drops below (on the way up) or above (on the way down).
    const before = blobY(blob, view.x - 0.25)
    const dir = Math.sign(y - before) || 1
    for (let k = 1; k <= 3; k++) glow(ctx, x, sy - dir * k * r * 0.9, r * (0.9 - k * 0.2), `rgba(255, 150, 60, ${alpha(0.5 - k * 0.12)})`)
  }
  ctx.restore()
  drawHazardCircle(f, x, sy, r, '#3a120a')
  // Glowing cracks in the crust.
  ctx.strokeStyle = '#ffb060'
  ctx.lineWidth = Math.max(1, 0.035 * u)
  ctx.beginPath()
  ctx.moveTo(x - r * 0.5, sy - r * 0.2)
  ctx.lineTo(x - r * 0.1, sy + r * 0.1)
  ctx.lineTo(x + r * 0.2, sy - r * 0.35)
  ctx.moveTo(x - r * 0.1, sy + r * 0.1)
  ctx.lineTo(x + r * 0.1, sy + r * 0.5)
  ctx.stroke()
  f.lights.push({ x, y: sy, r: r * 3.2, color: 'rgba(255, 120, 50, 0.7)', core: r * 0.3, coreColor: '#ffb060' })
}

export function lavaObstacle(f: Frame, obstacle: Obstacle): void {
  if (obstacle.kind === 'blob') drawBlob(f, obstacle)
  else if (obstacle.kind === 'rock' || obstacle.kind === 'root') {
    drawSpike(f, obstacle.points, 'cracks', 'rgba(255, 140, 60, 0.85)')
    const { ctx, u, toX, toY, view } = f
    const tip = obstacle.points[2]
    const inside = obstacle.kind === 'rock' ? 0.35 : -0.35
    const pulse = view.motion ? 0.75 + 0.25 * Math.sin(view.time * 1.6 + tip.x) : 1
    const cx = toX(tip.x)
    const cy = toY(tip.y + inside)
    glow(ctx, cx, cy, 0.4 * u, `rgba(255, 130, 50, ${alpha(0.4 * pulse)})`)
    f.lights.push({ x: cx, y: cy, r: 0.6 * u, color: 'rgba(255, 130, 50, 0.5)', core: 0 })
    // Molten drops falling from the hanging spikes (harmless: small, soft, no rim).
    if (obstacle.kind === 'root') drawDrip(f, tip, 'rgba(255, 190, 110, 0.9)', 'rgba(255, 120, 40, 0.35)')
  }
}

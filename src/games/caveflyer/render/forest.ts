/**
 * The night forest: out of the cave under the open sky. Stars (barely moving), the moon (fixed),
 * three layers of tree silhouettes in moonlit blue-green (parallax 0.15, 0.35, 0.6) and other
 * fireflies far away; grass, ferns and small flowers on the ground, the dark canopy along the
 * top edge. Hazards: bushes and mushrooms from the ground, Venus flytraps that snap up from it,
 * leafy branches reaching in from the canopy at a flat angle, and owls flying through from the
 * right on a wave – they blink now and then.
 */
import { capBottom, caveAt, HEIGHT, isOpen, owlAt, trapAt, trapStalk, unit, type Obstacle } from '../logic/cave'
import type { Point } from '../logic/types'
import { alpha, drawHazardBody, drawHazardCircle, drawHazardEdge, drawSpike, glow, items, TAU, type Frame, type Palette } from './common'

export const FOREST: Palette = {
  wall: '#06100b',
  stone: '#11241a',
  stoneEdge: '#173022',
  ink: '#030805',
  rim: 'rgba(190, 255, 215, 0.8)',
  rimSoft: 'rgba(120, 230, 170, 0.22)',
  hazard: '#06110c',
  hazardHalo: 'rgba(170, 240, 210, 0.3)',
  hazardRim: 'rgba(220, 255, 235, 0.95)',
  hazardLine: 'rgba(120, 190, 150, 0.35)',
  mote: 'rgba(230, 255, 160, 0.65)',
  front: '#020604',
}

const D_STAR = 161
const D_TREE = 162
const D_FLY = 165
const D_GRASS = 166
const D_CANOPY = 167

export function forestBack(f: Frame): void {
  drawSky(f)
  // Hazy and lighter than everything the firefly can touch, so they never look like obstacles.
  drawTrees(f, 0.15, 2.2, '#3a6470', 0.28, 0)
  drawTrees(f, 0.3, 1.8, '#2c5258', 0.34, 1)
  drawFireflies(f)
  drawTrees(f, 0.5, 2.9, '#24464a', 0.4, 2)
}

/** Stars (twinkling, barely moving) and the moon, fixed in the sky. */
function drawSky(f: Frame): void {
  const { ctx, view, u, oy, left, visible, fade } = f
  const offset = left * 0.02
  ctx.fillStyle = '#eef6ff'
  for (const i of items(offset, visible, 0.45)) {
    const r = (k: number) => unit(view.seed, D_STAR + k * 3, i)
    if (r(0) < 0.4) continue
    const x = (i * 0.45 - offset) * u
    const y = r(1) * (oy + 6 * u)
    const twinkle = view.motion ? 0.5 + 0.5 * Math.sin(view.time * (1 + r(2) * 2) + i) : 0.8
    ctx.globalAlpha = (0.25 + 0.6 * twinkle * r(3)) * fade
    ctx.beginPath()
    ctx.arc(x, y, Math.max(0.6, (0.015 + r(4) * 0.025) * u), 0, TAU)
    ctx.fill()
  }
  // The moon, high on the right. It stays put: it is far away, and any drift tied to the
  // distance flown would have to wrap sooner or later – in endless mode it would jump back.
  const mx = view.width * 0.78
  const my = oy + 1.6 * u
  ctx.globalAlpha = fade
  glow(ctx, mx, my, 2.4 * u, 'rgba(220, 240, 255, 0.22)')
  ctx.fillStyle = '#f3f7ff'
  ctx.beginPath()
  ctx.arc(mx, my, 0.55 * u, 0, TAU)
  ctx.fill()
  ctx.fillStyle = 'rgba(190, 205, 230, 0.6)'
  for (const [dx, dy, s] of [[-0.18, -0.12, 0.12], [0.15, 0.1, 0.09], [-0.05, 0.22, 0.07]] as const) {
    ctx.beginPath()
    ctx.arc(mx + dx * u, my + dy * u, s * u, 0, TAU)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  // Not a light of the dark flight: those are drawn again on top of everything, and the moon
  // belongs behind the trees, the canopy and the cave's walls.
}

/** A layer of tree silhouettes: pines and round trees standing on the ground. */
function drawTrees(f: Frame, parallax: number, spacing: number, color: string, opacity: number, layer: number): void {
  const { ctx, view, u, oy, left, visible, fade } = f
  const offset = left * parallax
  const ground = oy + (HEIGHT - 0.6 + layer * 0.5) * u
  ctx.fillStyle = color
  ctx.globalAlpha = opacity * fade
  // The ground of the layer.
  ctx.fillRect(0, ground, view.width, view.height - ground)
  for (const i of items(offset, visible, spacing)) {
    const r = (k: number) => unit(view.seed, D_TREE + layer * 20 + k, i)
    if (r(0) < 0.2) continue
    const x = (i * spacing - offset + r(1) * spacing * 0.6) * u
    const h = (3.5 + r(2) * 4 + layer * 1.2) * u
    const w = (0.6 + r(3) * 0.6 + layer * 0.2) * u
    ctx.fillRect(x - w * 0.08, ground - h * 0.4, w * 0.16, h * 0.4 + 1)
    ctx.beginPath()
    if (r(4) < 0.6) {
      // A pine: three stacked tiers.
      for (let k = 0; k < 3; k++) {
        const ty = ground - h * (0.25 + k * 0.25)
        const tw = w * (1 - k * 0.25)
        ctx.moveTo(x - tw, ty + h * 0.12)
        ctx.lineTo(x, ty - h * 0.3)
        ctx.lineTo(x + tw, ty + h * 0.12)
      }
    } else {
      // A round tree: a few overlapping blobs.
      for (const [dx, dy, s] of [[0, -0.75, 0.55], [-0.45, -0.55, 0.42], [0.45, -0.55, 0.42], [0, -0.45, 0.5]] as const) {
        ctx.moveTo(x + dx * w + s * w * 1.2, ground + dy * h)
        ctx.arc(x + dx * w, ground + dy * h, s * w * 1.2, 0, TAU)
      }
    }
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

/** Other fireflies far away, blinking. */
function drawFireflies(f: Frame): void {
  const { ctx, view, u, oy, left, visible, fade } = f
  const offset = left * 0.5
  for (const i of items(offset, visible, 1.4)) {
    const r = (k: number) => unit(view.seed, D_FLY + k * 3, i)
    if (r(0) < 0.55) continue
    const blink = view.motion ? Math.max(0, Math.sin(view.time * (0.8 + r(1)) + i * 2.1)) : 0.6
    if (blink < 0.1) continue
    const drift = view.motion ? Math.sin(view.time * 0.6 + i) * 0.3 : 0
    const x = (i * 1.4 - offset + drift) * u
    const y = oy + (3 + r(2) * 5.5) * u
    ctx.globalAlpha = blink * fade
    glow(ctx, x, y, 0.22 * u, 'rgba(230, 244, 106, 0.7)')
  }
  ctx.globalAlpha = 1
}

/** Grass, ferns and flowers on the ground; the dark canopy along the top edge of the open sky. */
export function forestSurface(f: Frame, weight: (wx: number) => number): void {
  const { ctx, u, view } = f
  const blades = new Path2D()
  for (const i of items(f.left, f.visible, 0.3)) {
    const r = unit(view.seed, D_GRASS, i)
    if (r < 0.25) continue
    const wx = i * 0.3
    if (weight(wx) < 0.5) continue
    const { bottom } = caveAt(view.seed, wx, view.speed, view.world)
    const sway = view.motion ? Math.sin(view.time * 1.6 + i * 0.6) * 0.05 : 0
    for (const dx of [-0.06, 0, 0.07]) {
      const h = 0.18 + r * 0.22 - Math.abs(dx)
      blades.moveTo(f.toX(wx + dx), f.toY(bottom + 0.06))
      blades.quadraticCurveTo(f.toX(wx + dx * 1.3), f.toY(bottom - h * 0.6), f.toX(wx + dx * 2.2 + sway), f.toY(bottom - h))
    }
  }
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#18402c'
  ctx.lineWidth = Math.max(1.5, 0.06 * u)
  ctx.stroke(blades)
  // Ferns and small flowers.
  for (const i of items(f.left, f.visible, 1.5)) {
    const r = (k: number) => unit(view.seed, D_GRASS + 10 + k, i)
    if (r(0) < 0.45) continue
    const wx = i * 1.5 + r(1) * 0.6
    const w = weight(wx)
    if (w <= 0) continue
    const { bottom } = caveAt(view.seed, wx, view.speed, view.world)
    const x = f.toX(wx)
    const y = f.toY(bottom + 0.02)
    ctx.globalAlpha = w
    if (r(2) < 0.5) {
      // A fern: a curved frond with leaflets.
      const s = (0.35 + r(3) * 0.25) * u
      ctx.strokeStyle = '#1f4d35'
      ctx.lineWidth = Math.max(1, 0.035 * u)
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo(x + s * 0.2, y - s, x + s * 0.7, y - s * 0.9)
      for (let k = 1; k <= 4; k++) {
        const t = k / 5
        const px = x + s * 0.7 * t * t + s * 0.2 * t
        const py = y - s * t * 0.95
        ctx.moveTo(px, py)
        ctx.lineTo(px - s * 0.18, py - s * 0.06)
        ctx.moveTo(px, py)
        ctx.lineTo(px + s * 0.12, py + s * 0.1)
      }
      ctx.stroke()
    } else {
      // A small flower glowing faintly in the moonlight.
      const s = 0.06 * u
      ctx.strokeStyle = '#1f4d35'
      ctx.lineWidth = Math.max(1, 0.03 * u)
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x, y - 0.25 * u)
      ctx.stroke()
      const hue = r(3) < 0.5 ? '230, 220, 255' : '255, 230, 160'
      glow(ctx, x, y - 0.25 * u, s * 3, `rgba(${hue}, 0.3)`)
      ctx.fillStyle = `rgb(${hue})`
      ctx.beginPath()
      ctx.arc(x, y - 0.25 * u, s, 0, TAU)
      ctx.fill()
      f.lights.push({ x, y: y - 0.25 * u, r: s * 3, color: `rgba(${hue}, 0.35)`, core: s * 0.6, coreColor: `rgb(${hue})` })
    }
  }
  ctx.globalAlpha = 1
  // The canopy: dark leaf clusters along the top edge where the sky is open – the soft limit.
  ctx.fillStyle = '#071510'
  ctx.strokeStyle = 'rgba(170, 240, 200, 0.35)'
  ctx.lineWidth = Math.max(1, 0.03 * u)
  for (const i of items(f.left, f.visible, 0.6)) {
    const r = (k: number) => unit(view.seed, D_CANOPY + k, i)
    const wx = i * 0.6 + r(0) * 0.3
    const w = weight(wx)
    if (w <= 0) continue
    const { top } = caveAt(view.seed, wx, view.speed, view.world)
    if (!isOpen(top)) continue
    const x = f.toX(wx)
    const y = f.toY(-0.15 + r(1) * 0.3)
    const s = (0.28 + r(2) * 0.2) * u
    const sway = view.motion ? Math.sin(view.time * 0.7 + i) * 0.03 * u : 0
    ctx.globalAlpha = w
    // The leaves fill everything above (in portrait the canopy hangs over the whole sky above).
    ctx.fillRect(x + sway - s * 1.15, 0, s * 2.3, y)
    ctx.beginPath()
    ctx.arc(x + sway, y, s, 0, TAU)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x + sway, y, s, 0.15 * Math.PI, 0.85 * Math.PI)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}

type Branch = Extract<Obstacle, { kind: 'branch' }>
type Tree = Extract<Obstacle, { kind: 'tree' }>
type Owl = Extract<Obstacle, { kind: 'owl' }>
type Trap = Extract<Obstacle, { kind: 'trap' }>

/** A leaf: a pointed oval at (x, y) turned by `angle`, `size` long (px). */
function leaf(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, size: number): void {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const p = (lx: number, ly: number) => [x + lx * cos - ly * sin, y + lx * sin + ly * cos] as const
  ctx.beginPath()
  ctx.moveTo(...p(0, 0))
  ctx.quadraticCurveTo(...p(size * 0.5, -size * 0.32), ...p(size, 0))
  ctx.quadraticCurveTo(...p(size * 0.5, size * 0.32), ...p(0, 0))
  ctx.fill()
  ctx.stroke()
}

/**
 * A branch reaching in from the canopy at a flat angle: bark strands and plenty of leaves along
 * it (close to its outline), a small spray of them at the tip.
 */
function drawBranch(f: Frame, branch: Branch): void {
  const { ctx, u, toX, toY, view } = f
  drawSpike(f, branch.points, 'strands')
  const [a, b, c] = branch.points
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
  const dx = c.x - m.x
  const dy = c.y - m.y
  const len = Math.hypot(dx, dy)
  const along = Math.atan2(dy, dx)
  const nx = -dy / len
  const ny = dx / len
  const half = Math.abs(b.y - a.y) / 2
  const sway = view.motion ? Math.sin(view.time * 1.1 + c.x) * 0.04 : 0
  ctx.fillStyle = '#2b6a45'
  ctx.strokeStyle = 'rgba(200, 255, 220, 0.6)'
  ctx.lineWidth = Math.max(1, 0.022 * u)
  let k = 0
  for (let t = 0.1; t < 0.95; t += 0.055, k++) {
    // Leaves on both sides, pointing forward along the branch.
    for (const side of [-1, 1]) {
      const offset = half * (1 - t) * 0.6
      const wx = m.x + dx * t + nx * side * offset + sway * t
      const wy = m.y + dy * t + ny * side * offset
      const size = (0.26 + 0.07 * Math.sin(k * 1.7 + side)) * u
      leaf(ctx, toX(wx), toY(wy), along + side * (0.75 + 0.2 * Math.sin(k * 2.3)), size)
    }
  }
  // A spray of leaves at the tip.
  for (const turn of [-0.8, -0.25, 0.3, 0.85]) leaf(ctx, toX(c.x + sway), toY(c.y), along + turn, 0.26 * u)
}

/** The stem of a bush or a mushroom: its hitbox quadrilateral, with bark or fibre lines. */
function drawStem(f: Frame, tree: Tree, lineColor: string): void {
  const { ctx, u, toX, toY } = f
  const body = new Path2D()
  tree.points.forEach((p, i) => (i ? body.lineTo(toX(p.x), toY(p.y)) : body.moveTo(toX(p.x), toY(p.y))))
  body.closePath()
  drawHazardBody(f, body)
  ctx.save()
  ctx.clip(body)
  ctx.strokeStyle = lineColor
  ctx.lineWidth = Math.max(1, 0.03 * u)
  ctx.beginPath()
  const [bl, br, tr, tl] = tree.points as [Point, Point, Point, Point]
  for (const k of [0.3, 0.55, 0.8]) {
    ctx.moveTo(toX(bl.x + (br.x - bl.x) * k), toY(bl.y))
    ctx.lineTo(toX(tl.x + (tr.x - tl.x) * k), toY(tl.y))
  }
  ctx.stroke()
  ctx.restore()
  drawHazardEdge(f, body)
}

/** A bush: a woody stem and a lumpy, leafy crown (the crown's outline stays inside its circle). */
function drawBush(f: Frame, tree: Tree): void {
  const { ctx, u, toX, toY, view } = f
  drawStem(f, tree, 'rgba(170, 130, 90, 0.35)')
  const x = toX(tree.crown.x)
  const y = toY(tree.crown.y)
  const r = tree.crown.r * u
  const lobes = 7
  const turn = tree.crown.x * 3
  const body = new Path2D()
  for (let i = 0; i <= 56; i++) {
    const a = (i / 56) * TAU
    const rho = r * (0.84 + 0.16 * Math.abs(Math.cos(((a + turn) * lobes) / 2)))
    if (i === 0) body.moveTo(x + Math.cos(a) * rho, y + Math.sin(a) * rho)
    else body.lineTo(x + Math.cos(a) * rho, y + Math.sin(a) * rho)
  }
  body.closePath()
  drawHazardBody(f, body)
  ctx.fillStyle = '#0c2419'
  ctx.fill(body)
  // Leaf clusters inside.
  ctx.save()
  ctx.clip(body)
  ctx.strokeStyle = 'rgba(140, 220, 170, 0.32)'
  ctx.lineWidth = Math.max(1, 0.03 * u)
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * TAU + turn
    const d = k % 2 ? 0.5 : 0.25
    ctx.beginPath()
    ctx.arc(x + Math.cos(a) * r * d, y + Math.sin(a) * r * d, r * 0.3, 0.15 * Math.PI, 0.95 * Math.PI)
    ctx.stroke()
  }
  ctx.restore()
  drawHazardEdge(f, body)
  // A few pale berries and moonlight on top.
  ctx.fillStyle = 'rgba(225, 235, 255, 0.75)'
  for (const [bx, by] of [[-0.35, 0.1], [0.3, -0.2], [0.05, 0.35]] as const) {
    ctx.beginPath()
    ctx.arc(x + bx * r, y + by * r, Math.max(1, 0.05 * u), 0, TAU)
    ctx.fill()
  }
  const shimmer = view.motion ? 0.8 + 0.2 * Math.sin(view.time + tree.crown.x) : 1
  glow(ctx, x - r * 0.3, y - r * 0.5, r * 0.8, `rgba(200, 240, 255, ${alpha(0.12 * shimmer)})`)
}

/** A mushroom: a stalk and a domed cap with pale spots and gills – the cap is exactly its hitbox. */
function drawMushroom(f: Frame, tree: Tree): void {
  const { ctx, u, toX, toY } = f
  drawStem(f, tree, 'rgba(220, 210, 190, 0.25)')
  const x = toX(tree.crown.x)
  const y = toY(tree.crown.y)
  const r = tree.crown.r * u
  const under = toY(capBottom(tree)) - y
  const half = Math.sqrt(r * r - under * under)
  const from = Math.atan2(under, -half)
  const to = Math.atan2(under, half)
  const cap = new Path2D()
  cap.arc(x, y, r, from, to + TAU)
  cap.closePath()
  drawHazardBody(f, cap)
  ctx.fillStyle = '#2b100d'
  ctx.fill(cap)
  ctx.save()
  ctx.clip(cap)
  // Gills along the underside.
  ctx.strokeStyle = 'rgba(230, 200, 170, 0.3)'
  ctx.lineWidth = Math.max(1, 0.025 * u)
  ctx.beginPath()
  for (let k = -3; k <= 3; k++) {
    ctx.moveTo(x + (k / 3.5) * half, y + under)
    ctx.lineTo(x + (k / 7) * half, y + under - r * 0.22)
  }
  ctx.stroke()
  // Pale spots.
  ctx.fillStyle = 'rgba(240, 235, 220, 0.8)'
  for (const [sx, sy, s] of [[-0.45, -0.25, 0.12], [0.1, -0.6, 0.1], [0.5, -0.2, 0.09], [-0.1, -0.15, 0.07]] as const) {
    ctx.beginPath()
    ctx.arc(x + sx * r, y + sy * r, s * r, 0, TAU)
    ctx.fill()
  }
  ctx.restore()
  drawHazardEdge(f, cap)
  glow(ctx, x - r * 0.3, y - r * 0.55, r * 0.7, 'rgba(255, 220, 200, 0.1)')
}

/**
 * An owl flying left through the whole view: beating wings (no deadlier than they look: only
 * the round body counts, the wings are drawn soft and without a rim), big eyes ahead, ear tufts.
 */
function drawOwl(f: Frame, owl: Owl): void {
  const { ctx, u, toX, toY, view } = f
  const at = owlAt(owl, view.x)
  const x = toX(at.x)
  const y = toY(at.y)
  const r = owl.r * u
  if (x < -3 * r || x > view.width + 3 * r) return
  const beat = view.motion ? Math.sin(view.time * 9 + owl.x) : 0.4
  // Wings: both beat together, swept back (to the right); the far one behind the body, the near
  // one in front of it. They reach out of the body's circle, so they have no hazard rim.
  const wing = (dx: number, color: string) => {
    const tipX = x + r * (1.05 + dx)
    const tipY = y - beat * r * 1.55
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(x - r * 0.2 + dx * r, y - r * 0.05)
    ctx.quadraticCurveTo(x + r * (0.1 + dx), tipY - (beat > 0 ? 0.25 : -0.25) * r, tipX, tipY)
    ctx.quadraticCurveTo(x + r * (0.7 + dx), y + r * 0.05, x + r * (0.45 + dx), y + r * 0.25)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(220, 200, 160, 0.6)'
  ctx.lineWidth = Math.max(1, 0.03 * u)
  wing(0.25, 'rgba(34, 28, 20, 0.95)')
  // Tail.
  ctx.fillStyle = 'rgba(40, 34, 26, 0.9)'
  ctx.beginPath()
  ctx.moveTo(x + r * 0.7, y + r * 0.1)
  ctx.lineTo(x + r * 1.35, y + r * 0.05)
  ctx.lineTo(x + r * 1.3, y + r * 0.4)
  ctx.closePath()
  ctx.fill()
  // Ear tufts, then the body (the hitbox).
  ctx.fillStyle = f.pal.hazard
  ctx.strokeStyle = f.pal.hazardRim
  ctx.lineWidth = Math.max(1, 0.035 * u)
  for (const ex of [-0.55, 0.05]) {
    ctx.beginPath()
    ctx.moveTo(x + (ex - 0.12) * r, y - r * 0.8)
    ctx.lineTo(x + (ex - 0.05) * r, y - r * 1.15)
    ctx.lineTo(x + (ex + 0.2) * r, y - r * 0.85)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  drawHazardCircle(f, x, y, r, '#1a1712')
  ctx.strokeStyle = 'rgba(220, 200, 160, 0.6)'
  ctx.lineWidth = Math.max(1, 0.03 * u)
  wing(0, 'rgba(70, 58, 42, 0.97)')
  // Facial disc and belly, turned to the front (left).
  ctx.fillStyle = 'rgba(200, 180, 140, 0.25)'
  ctx.beginPath()
  ctx.ellipse(x - r * 0.25, y - r * 0.15, r * 0.55, r * 0.42, 0, 0, TAU)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(x - r * 0.05, y + r * 0.45, r * 0.4, r * 0.35, 0, 0, TAU)
  ctx.fill()
  const blink = view.motion && (view.time + owl.x) % 4.3 < 0.15
  for (const ex of [-0.55, -0.05]) {
    const cx = x + ex * r
    const cy = y - r * 0.18
    if (blink) {
      ctx.strokeStyle = '#ffd27a'
      ctx.lineWidth = Math.max(1, 0.04 * u)
      ctx.beginPath()
      ctx.moveTo(cx - r * 0.18, cy)
      ctx.lineTo(cx + r * 0.18, cy)
      ctx.stroke()
      continue
    }
    ctx.fillStyle = '#ffd27a'
    ctx.beginPath()
    ctx.arc(cx, cy, r * 0.22, 0, TAU)
    ctx.fill()
    ctx.fillStyle = '#0a0806'
    ctx.beginPath()
    ctx.arc(cx - r * 0.07, cy, r * 0.11, 0, TAU)
    ctx.fill()
    f.lights.push({ x: cx, y: cy, r: r * 0.5, color: 'rgba(255, 210, 122, 0.45)', core: r * 0.1, coreColor: '#ffd27a' })
  }
  // Beak, pointing ahead.
  ctx.fillStyle = '#d9a64a'
  ctx.beginPath()
  ctx.moveTo(x - r * 0.25, y - r * 0.02)
  ctx.lineTo(x - r * 0.48, y + r * 0.1)
  ctx.lineTo(x - r * 0.25, y + r * 0.2)
  ctx.closePath()
  ctx.fill()
}

/**
 * A Venus flytrap: a stalk (its hitbox) with two leaves at its foot and a round head (its
 * hitbox) whose two jaws stand open, red inside with a glowing lure, and pale bristles along
 * their edges. In view it twitches (and the lure flares), then it snaps up with its jaws
 * shutting; behind the firefly it sinks back and opens again.
 */
function drawTrap(f: Frame, trap: Trap): void {
  const { ctx, u, toX, toY, view } = f
  const state = trapAt(trap, view.x)
  const x0 = toX(trap.x)
  if (x0 < -2 * u || x0 > view.width + 2 * u) return
  const twitch = state.state === 'twitch' && view.motion ? Math.sin(view.time * 42) * 0.05 * u * (0.4 + state.twitch) : 0
  const x = x0 + twitch
  const y = toY(state.y)
  const r = trap.r * u
  const floor = toY(trap.floor)
  // Two leaves lying at its foot (soft, no rim: not deadly).
  ctx.fillStyle = '#163a22'
  ctx.strokeStyle = 'rgba(160, 230, 170, 0.35)'
  ctx.lineWidth = Math.max(1, 0.02 * u)
  leaf(ctx, x0 - 0.05 * u, floor + 0.05 * u, Math.PI + 0.35, 0.75 * u)
  leaf(ctx, x0 + 0.05 * u, floor + 0.05 * u, -0.35, 0.75 * u)
  // The stalk, swaying with the twitch at its top.
  const stalk = new Path2D()
  trapStalk(trap, view.x).forEach((p, i) => {
    const px = toX(p.x) + (i >= 2 ? twitch : 0)
    if (i) stalk.lineTo(px, toY(p.y))
    else stalk.moveTo(px, toY(p.y))
  })
  stalk.closePath()
  drawHazardBody(f, stalk)
  ctx.fillStyle = '#123a1c'
  ctx.fill(stalk)
  drawHazardEdge(f, stalk)
  // The head: its circle is the hitbox.
  drawHazardCircle(f, x, y, r, '#2c6a2c')
  // Long pale bristles round the top of the head, out of its circle (soft, no rim: the circle
  // is what counts). Open, they stand off the two jaws; shut, they cross over the closed mouth.
  const open0 = 1 - state.up
  ctx.strokeStyle = 'rgba(215, 240, 190, 0.85)'
  ctx.lineWidth = Math.max(1.5, 0.045 * u)
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (let k = 0; k < 11; k++) {
    const side = k < 5.5 ? -1 : 1
    const t = side < 0 ? k / 5 : (k - 6) / 4.5
    // From the side of the head up to the lips of the mouth.
    const a = -Math.PI / 2 + side * (Math.PI * (0.62 - 0.5 * Math.min(1, Math.max(0, t))) + 0.5 * open0 * 0.35)
    const lean = side * (0.25 + 0.35 * (1 - open0))
    const bx = x + Math.cos(a) * r * 1.02
    const by = y + Math.sin(a) * r * 1.02
    const len = r * (0.55 + 0.15 * Math.sin(k * 2.1))
    ctx.moveTo(bx, by)
    ctx.lineTo(bx + Math.cos(a - lean) * len, by + Math.sin(a - lean) * len)
  }
  ctx.stroke()
  // The jaws open upwards from a hinge low in the head; snapped shut they meet in a line.
  const open = 1 - state.up
  const hinge = y + r * 0.45
  const spread = r * (0.12 + 0.68 * open)
  const lip = y - r * 0.72
  ctx.save()
  ctx.beginPath()
  ctx.arc(x, y, r * 0.93, 0, TAU)
  ctx.clip()
  ctx.fillStyle = '#7a1620'
  ctx.beginPath()
  ctx.moveTo(x, hinge)
  ctx.quadraticCurveTo(x - spread * 1.1, y, x - spread, lip)
  ctx.lineTo(x + spread, lip)
  ctx.quadraticCurveTo(x + spread * 1.1, y, x, hinge)
  ctx.closePath()
  ctx.fill()
  // Rows of short, pale bristles along both jaws, pointing inwards.
  ctx.strokeStyle = 'rgba(240, 245, 215, 0.9)'
  ctx.lineWidth = Math.max(1, 0.025 * u)
  ctx.beginPath()
  for (let k = 0; k <= 4; k++) {
    const t = 0.25 + k * 0.17
    const ey = hinge + (lip - hinge) * t
    const ex = spread * Math.sin(Math.PI * (0.25 + t * 0.75)) * 1.05
    const bristle = r * (0.12 + 0.1 * open)
    ctx.moveTo(x - ex, ey)
    ctx.lineTo(x - ex + bristle, ey - bristle * 0.3)
    ctx.moveTo(x + ex, ey)
    ctx.lineTo(x + ex - bristle, ey - bristle * 0.3)
  }
  ctx.stroke()
  ctx.restore()
  // The lure in the open mouth: it flares while the trap twitches.
  if (open > 0.15) {
    const flare = state.state === 'twitch' ? 0.6 + 0.4 * state.twitch : view.motion ? 0.45 + 0.15 * Math.sin(view.time * 2.5 + trap.x) : 0.5
    const ly = y - r * 0.1
    glow(ctx, x, ly, r * 1.4 * open, `rgba(255, 220, 120, ${alpha(0.5 * flare * open)})`)
    ctx.fillStyle = '#ffe9a0'
    ctx.beginPath()
    ctx.arc(x, ly, Math.max(1, r * 0.13 * open), 0, TAU)
    ctx.fill()
    f.lights.push({ x, y: ly, r: r * 1.8, color: `rgba(255, 220, 120, ${alpha(0.5 * flare * open)})`, core: r * 0.12 * open, coreColor: '#ffe9a0' })
  }
}

export function forestObstacle(f: Frame, obstacle: Obstacle): void {
  if (obstacle.kind === 'trap') {
    drawTrap(f, obstacle)
    return
  }
  if (obstacle.kind === 'tree') {
    if (obstacle.shape === 'mushroom') drawMushroom(f, obstacle)
    else drawBush(f, obstacle)
  } else if (obstacle.kind === 'owl') drawOwl(f, obstacle)
  else if (obstacle.kind === 'branch') drawBranch(f, obstacle)
}

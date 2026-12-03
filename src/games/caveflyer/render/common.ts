/**
 * Shared parts of the Cave Flyer renderer: the frame and the scale, sprites and glows,
 * the walls (in the blended palette of the biomes on screen), the look of everything that is
 * deadly, glow drops, the firefly and the darkness of the dark flight.
 */
import type { Blend, World } from '../logic/biomes'
import { caveAt, dropsIn, HEIGHT, isOpen, unit } from '../logic/cave'
import { GLOW_TIME, scrollSpeed } from '../logic/engine'
import type { Speed } from '../logic/types'

/** The firefly flies at this fraction of the field width. */
export const FIREFLY_AT = 0.25
/** At least this much of the grotto is visible across (narrow portrait fields). */
const MIN_VISIBLE = 8.5

/**
 * Pixels per world unit and the top of the cave band. Wide fields show the whole 10 units of
 * height; a narrow (portrait) field keeps `MIN_VISIBLE` units across and centres the cave
 * band, with rock (or sky) above and below it.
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
  /** The cave's version (1: grotto only, 2: with biomes). */
  world: World
  /** Firefly position (world units) and vertical speed. */
  x: number
  y: number
  vy: number
  /** Collected drops (not drawn). */
  taken: ReadonlySet<number>
  /** Seconds, for flutter, pulsing, blinking and drifting. */
  time: number
  /** Holding: the wings beat faster. */
  holding: boolean
  /** Animations (flutter, pulse, trail, drift) allowed. */
  motion: boolean
  /** Recent firefly positions (world units), newest first. */
  trail: readonly { x: number; y: number }[]
  /** The firefly crashed: no light, dizzy eyes. */
  crashed: boolean
  /** Dark flight: everything outside the firefly's light is dark. */
  dark: boolean
  /** Seconds the light is still widened by a glow drop. */
  glow: number
  /** A friend's crash on a shared grotto (metres), marked in the cave. */
  marker?: number
  /** The tutorial's mark (world units) in its colour – a steady outline (plan 28). */
  coach?: { x: number; y: number; w: number; h: number; color: string }
}

/** The colours of a biome's walls and hazards (mixed at a border). */
export interface Palette {
  wall: string
  stone: string
  stoneEdge: string
  ink: string
  rim: string
  rimSoft: string
  hazard: string
  hazardHalo: string
  hazardRim: string
  hazardLine: string
  mote: string
  front: string
}

/** Colours of the firefly and the glow drops (the same everywhere). */
const FC = {
  ink: '#04090f',
  drop: '#effcff',
  dropMid: '#8ff3ff',
  dropHalo: 'rgba(120, 235, 255, 0.45)',
  light: '225, 245, 140',
  body: '#1d2740',
  bodyLit: '#2e3d5f',
  eye: '#f6f9ff',
  pupil: '#0a0f1c',
  blush: 'rgba(255, 150, 180, 0.55)',
  lantern: '#e6f46a',
  lanternCore: '#fbffdc',
  wing: 'rgba(205, 235, 255, 0.38)',
  wingEdge: 'rgba(225, 245, 255, 0.75)',
}

/** The firefly's light colour (r, g, b). */
export const LIGHT = FC.light

type ToX = (x: number) => number
type ToY = (y: number) => number

export interface Frame {
  ctx: CanvasRenderingContext2D
  view: SceneView
  u: number
  /** Top of the cave band (px). */
  oy: number
  /** Left edge of the view in world units, and the visible width. */
  left: number
  visible: number
  toX: ToX
  toY: ToY
  /** The palette of the walls and hazards (blended at a border). */
  pal: Palette
  /** The biome blend in the middle of the view (palette and background follow it). */
  blend: Blend
  /** Opacity of the background layers being drawn (a biome fading in or out). */
  fade: number
  /** Light sources to draw again on top of the darkness (dark flight). */
  lights: Light[]
  /** Outlines of the hazards, faintly visible in the darkness (dark flight). */
  hazards: Path2D[]
}

interface Light {
  x: number
  y: number
  /** Radius of the glow (px). */
  r: number
  color: string
  /** A small solid core (px), or 0. */
  core: number
  coreColor?: string
  /** Drawn instead of the round core: a light with its own shape (an owl's eyes). */
  shape?: (ctx: CanvasRenderingContext2D) => void
}

export const TAU = Math.PI * 2

// Decoration channels (different from the cave's own).
const D_MOTE = 105
const D_STONE = 106
const D_FRONT = 110
const D_DRIP = 111

// ---------------------------------------------------------------------------
// Helpers

/**
 * Glows are pre-rendered once per colour into a small sprite and then only scaled – a new
 * radial gradient per glow and frame is the most expensive thing on a phone.
 */
const SPRITE = 64
const sprites = new Map<string, CanvasImageSource | null>()

function makeCanvas(width: number, height: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

function glowSprite(inner: string, mid?: string): CanvasImageSource | null {
  const key = `${inner}|${mid ?? ''}`
  let sprite = sprites.get(key)
  if (sprite === undefined) {
    const canvas = makeCanvas(SPRITE, SPRITE)
    const c = canvas?.getContext('2d')
    if (canvas && c) {
      const g = c.createRadialGradient(SPRITE / 2, SPRITE / 2, 0, SPRITE / 2, SPRITE / 2, SPRITE / 2)
      g.addColorStop(0, inner)
      if (mid) g.addColorStop(0.4, mid)
      g.addColorStop(1, 'rgba(0, 0, 0, 0)')
      c.fillStyle = g
      c.fillRect(0, 0, SPRITE, SPRITE)
      sprite = canvas
    } else {
      sprite = null
    }
    // Pulsing alphas make many keys; keep the cache small.
    if (sprites.size > 256) sprites.clear()
    sprites.set(key, sprite)
  }
  return sprite
}

/** Rounds an alpha so pulsing glows share a few sprites. */
export const alpha = (value: number): string => (Math.round(value * 20) / 20).toFixed(2)

/** A soft round glow (two stops). */
export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, inner: string, mid?: string): void {
  if (r <= 0) return
  const sprite = glowSprite(inner, mid)
  if (sprite) {
    ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2)
    return
  }
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, inner)
  if (mid) g.addColorStop(0.4, mid)
  g.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
}

/** Indices of decoration items spaced `spacing` apart on a layer scrolled to `offset`. */
export function* items(offset: number, visible: number, spacing: number): Generator<number> {
  const first = Math.floor(offset / spacing) - 1
  const last = Math.ceil((offset + visible) / spacing) + 1
  for (let i = first; i <= last; i++) yield i
}

// ---------------------------------------------------------------------------
// Colours

const parsed = new Map<string, [number, number, number, number]>()

/** `#rrggbb` or `rgb(a)(r, g, b[, a])` → [r, g, b, a]. */
function parse(color: string): [number, number, number, number] {
  let value = parsed.get(color)
  if (!value) {
    if (color.startsWith('#')) {
      const n = Number.parseInt(color.slice(1), 16)
      value = [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1]
    } else {
      const parts = color.slice(color.indexOf('(') + 1, color.indexOf(')')).split(',').map(Number)
      value = [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1]
    }
    parsed.set(color, value)
  }
  return value
}

/** A colour between `a` and `b`. */
function mixColor(a: string, b: string, t: number): string {
  if (t <= 0) return a
  if (t >= 1) return b
  const ca = parse(a)
  const cb = parse(b)
  const m = (i: number) => ca[i]! + (cb[i]! - ca[i]!) * t
  return `rgba(${Math.round(m(0))}, ${Math.round(m(1))}, ${Math.round(m(2))}, ${m(3).toFixed(3)})`
}

const mixed = new Map<string, Palette>()

/** A palette between two (cached in steps of 5 %). */
export function mixPalette(key: string, a: Palette, b: Palette, t: number): Palette {
  if (t <= 0) return a
  if (t >= 1) return b
  const step = Math.round(t * 20)
  const id = `${key}:${step}`
  let palette = mixed.get(id)
  if (!palette) {
    const k = step / 20
    palette = Object.fromEntries(Object.keys(a).map((name) => [name, mixColor(a[name as keyof Palette], b[name as keyof Palette], k)])) as unknown as Palette
    if (mixed.size > 400) mixed.clear()
    mixed.set(id, palette)
  }
  return palette
}

// ---------------------------------------------------------------------------
// Walls

/** A wall from the canvas edge (`edge`) to the surface: stones inside, ink outline, rim light. */
export function drawWall(f: Frame, xs: number[], ys: number[], edge: number): void {
  const { ctx, u, view } = f
  const n = xs.length
  const ceiling = edge === 0
  const path = new Path2D()
  path.moveTo(xs[0]!, edge)
  for (let i = 0; i < n; i++) path.lineTo(xs[i]!, ys[i]!)
  path.lineTo(xs[n - 1]!, edge)
  path.closePath()

  // Body: one flat colour (a gradient over such a large area costs too much on phones).
  ctx.fillStyle = f.pal.wall
  ctx.fill(path)

  // Stones near the surface (clipped to the wall): irregular, flat, low contrast – texture,
  // not objects. Batched into one path per shade (one fill each, one outline).
  ctx.save()
  ctx.clip(path)
  const spacing = 0.42
  const channel = D_STONE + (ceiling ? 0 : 50)
  const shades = [new Path2D(), new Path2D()]
  const outline = new Path2D()
  for (const i of items(f.left, f.visible, spacing)) {
    const r = (k: number) => unit(view.seed, channel + k, i)
    if (r(0) < 0.3) continue
    const wx = i * spacing + r(1) * 0.2
    const { top, bottom } = caveAt(view.seed, wx, view.speed, view.world)
    if (ceiling && isOpen(top)) continue
    const depth = 0.22 + r(2) * r(2) * 1.6
    const wy = ceiling ? top - depth : bottom + depth
    const size = (0.1 + r(3) * 0.16 + depth * 0.06) * u
    const flat = 0.5 + r(4) * 0.25
    const cx = f.toX(wx)
    const cy = f.toY(wy)
    const stone = new Path2D()
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + r(6)
      const jitter = 0.75 + unit(view.seed, channel + 7 + k, i) * 0.4
      const px = cx + Math.cos(a) * size * jitter
      const py = cy + Math.sin(a) * size * jitter * flat
      if (k === 0) stone.moveTo(px, py)
      else stone.lineTo(px, py)
    }
    stone.closePath()
    shades[r(5) < 0.5 ? 0 : 1]!.addPath(stone)
    outline.addPath(stone)
  }
  ctx.fillStyle = f.pal.stone
  ctx.fill(shades[0]!)
  ctx.fillStyle = f.pal.stoneEdge
  ctx.fill(shades[1]!)
  ctx.strokeStyle = 'rgba(2, 5, 9, 0.8)'
  ctx.lineWidth = Math.max(1, 0.035 * u)
  ctx.lineJoin = 'miter'
  ctx.stroke(outline)
  ctx.restore()

  // Surface: a soft glow into the corridor, the ink outline and the pale rim light.
  const line = new Path2D()
  line.moveTo(xs[0]!, ys[0]!)
  for (let i = 1; i < n; i++) line.lineTo(xs[i]!, ys[i]!)
  ctx.lineJoin = 'bevel'
  ctx.lineCap = 'butt'
  ctx.strokeStyle = f.pal.rimSoft
  ctx.lineWidth = 0.32 * u
  ctx.stroke(line)
  ctx.strokeStyle = f.pal.ink
  ctx.lineWidth = 0.16 * u
  ctx.stroke(line)
  ctx.save()
  ctx.translate(0, (ceiling ? 1 : -1) * 0.07 * u)
  ctx.strokeStyle = f.pal.rim
  ctx.lineWidth = Math.max(1, 0.045 * u)
  ctx.stroke(line)
  ctx.restore()
}

/** Floating light motes on a layer (`parallax`), size in units. */
export function drawMotes(f: Frame, parallax: number, size: number): void {
  const { ctx, view, u, oy, left, visible } = f
  const offset = left * parallax
  const spacing = 1.3
  ctx.fillStyle = f.pal.mote
  for (const i of items(offset, visible, spacing)) {
    const channel = D_MOTE + Math.round(parallax * 10)
    if (unit(view.seed, channel, i) < 0.55) continue
    const rise = view.motion ? view.time * (0.18 + unit(view.seed, channel + 1, i) * 0.2) : 0
    const base = unit(view.seed, channel + 2, i) * HEIGHT
    const wy = (((base - rise) % HEIGHT) + HEIGHT) % HEIGHT
    const wobble = view.motion ? Math.sin(view.time * 0.9 + i) * 0.25 : 0
    const x = (i * spacing - offset + wobble) * u
    const twinkle = view.motion ? 0.5 + 0.5 * Math.sin(view.time * 2.3 + i * 3.1) : 0.8
    ctx.globalAlpha = (0.35 + 0.65 * twinkle) * f.fade
    ctx.beginPath()
    ctx.arc(x, oy + wy * u, size * u, 0, TAU)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

// ---------------------------------------------------------------------------
// Hazards

export type Corner = { x: number; y: number }

/**
 * The common look of everything that ends a flight: a pale halo behind it (so it stands out
 * from the blue background), a near-black body, a thick ink outline and a bright contour all
 * the way round. The body is exactly the hitbox triangle – what you see is what you hit.
 */
export function hazardPath(f: Frame, [a, b, c]: readonly [Corner, Corner, Corner]): Path2D {
  const path = new Path2D()
  path.moveTo(f.toX(a.x), f.toY(a.y))
  path.lineTo(f.toX(c.x), f.toY(c.y))
  path.lineTo(f.toX(b.x), f.toY(b.y))
  path.closePath()
  return path
}

export function drawHazardBody(f: Frame, body: Path2D): void {
  const { ctx, u } = f
  ctx.lineJoin = 'round'
  ctx.strokeStyle = f.pal.hazardHalo
  ctx.lineWidth = 0.42 * u
  ctx.stroke(body)
  ctx.fillStyle = f.pal.hazard
  ctx.fill(body)
}

export function drawHazardEdge(f: Frame, body: Path2D): void {
  const { ctx, u } = f
  f.hazards.push(body)
  ctx.lineJoin = 'round'
  ctx.strokeStyle = f.pal.ink
  ctx.lineWidth = 0.16 * u
  ctx.stroke(body)
  ctx.strokeStyle = f.pal.hazardRim
  ctx.lineWidth = Math.max(1.2, 0.05 * u)
  ctx.stroke(body)
}

/** A triangle hazard with inner lines (`lines`, in world units along its body) – the plain look. */
export function drawSpike(f: Frame, points: readonly [Corner, Corner, Corner], lines: 'layers' | 'strands' | 'facets' | 'cracks', lineColor?: string): Path2D {
  const { ctx, u, toX, toY } = f
  const [a, b, c] = points
  const body = hazardPath(f, points)
  drawHazardBody(f, body)
  ctx.save()
  ctx.clip(body)
  ctx.strokeStyle = lineColor ?? f.pal.hazardLine
  ctx.lineWidth = Math.max(1, 0.035 * u)
  ctx.beginPath()
  if (lines === 'layers') {
    for (const t of [0.3, 0.55, 0.78]) {
      const y = a.y + (c.y - a.y) * t
      ctx.moveTo(toX(a.x), toY(y + 0.08))
      ctx.quadraticCurveTo(toX(c.x), toY(y - 0.1), toX(b.x), toY(y + 0.05))
    }
  } else if (lines === 'strands') {
    for (const k of [0.3, 0.7]) {
      ctx.moveTo(toX(a.x + (b.x - a.x) * k), toY(a.y))
      ctx.quadraticCurveTo(toX(c.x + (k - 0.5) * 0.5), toY((a.y + c.y) / 2), toX(c.x), toY(c.y))
    }
  } else if (lines === 'facets') {
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
    ctx.moveTo(toX(m.x), toY(m.y))
    ctx.lineTo(toX(c.x), toY(c.y))
    ctx.moveTo(toX(a.x + (b.x - a.x) * 0.25), toY(a.y))
    ctx.lineTo(toX(c.x + (m.x - c.x) * 0.45), toY(c.y + (m.y - c.y) * 0.45))
    ctx.moveTo(toX(a.x + (b.x - a.x) * 0.78), toY(a.y))
    ctx.lineTo(toX(c.x + (m.x - c.x) * 0.3), toY(c.y + (m.y - c.y) * 0.3))
  } else {
    // Zigzag cracks from the base towards the tip.
    for (const k of [0.35, 0.65]) {
      let x = a.x + (b.x - a.x) * k
      let y = a.y
      ctx.moveTo(toX(x), toY(y))
      for (let i = 1; i <= 4; i++) {
        const t = i / 5
        x = a.x + (b.x - a.x) * k + (c.x - (a.x + (b.x - a.x) * k)) * t + (i % 2 ? 0.08 : -0.08)
        y = a.y + (c.y - a.y) * t
        ctx.lineTo(toX(x), toY(y))
      }
    }
  }
  ctx.stroke()
  ctx.restore()
  drawHazardEdge(f, body)
  return body
}

/** A round hazard (a spider's body, a lava blob): halo, dark body, ink and bright contour. */
export function drawHazardCircle(f: Frame, x: number, y: number, r: number, fill?: string): void {
  const { ctx, u } = f
  ctx.strokeStyle = f.pal.hazardHalo
  ctx.lineWidth = 0.32 * u
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.stroke()
  ctx.fillStyle = fill ?? f.pal.hazard
  ctx.fill()
  ctx.strokeStyle = f.pal.ink
  ctx.lineWidth = 0.12 * u
  ctx.stroke()
  ctx.strokeStyle = f.pal.hazardRim
  ctx.lineWidth = Math.max(1.2, 0.045 * u)
  ctx.stroke()
  const outline = new Path2D()
  outline.arc(x, y, r, 0, TAU)
  f.hazards.push(outline)
}

// ---------------------------------------------------------------------------
// Dark flight

/**
 * The dark flight: darkness everywhere but around the firefly (wider for a few seconds after
 * a glow drop). The light sources – drops, crystals, glowing mushrooms, spider eyes – shine
 * through, and the walls keep a faint rim, so the grotto's shape can still be guessed.
 */
/** Strength of a glow drop's light, 1 right after the drop down to 0 when it has run out. */
const glowBoost = (view: { glow: number }): number => Math.min(1, Math.max(0, view.glow / GLOW_TIME))

export function drawDarkness(f: Frame, fx: number, fy: number, xs: number[], tops: number[], bottoms: number[], slots: number[]): void {
  const { ctx, u, view } = f
  const boost = glowBoost(view)
  const radius = (4.2 + 2 * boost) * u
  // The light shines from the lantern (the abdomen), all round, in the oval of the lantern.
  const lantern = lanternAt(f, fx, fy)
  // Close to black outside the light: only the firefly's own light shows the way.
  const dark = ctx.createRadialGradient(0, 0, radius * 0.3, 0, 0, radius)
  dark.addColorStop(0, 'rgba(1, 2, 4, 0)')
  dark.addColorStop(0.45, 'rgba(1, 2, 4, 0.72)')
  dark.addColorStop(0.8, 'rgba(1, 2, 4, 0.97)')
  dark.addColorStop(1, 'rgba(1, 2, 4, 0.99)')
  ctx.save()
  ctx.translate(lantern.x, lantern.y)
  ctx.rotate(lantern.turn)
  ctx.scale(1, lantern.squash)
  ctx.fillStyle = dark
  // Far enough to cover the view in any turn of the oval.
  const reach = (view.width + view.height) * 2
  ctx.fillRect(-reach, -reach, reach * 2, reach * 2)
  ctx.restore()
  // Faint rims of the walls and outlines of the hazards: the way can always be guessed.
  ctx.save()
  ctx.globalAlpha = 0.2
  ctx.strokeStyle = f.pal.rim
  ctx.lineWidth = Math.max(1, 0.04 * u)
  for (const ys of [tops, bottoms]) {
    ctx.beginPath()
    ctx.moveTo(xs[0]!, ys[0]!)
    for (let i = 1; i < xs.length; i++) ctx.lineTo(xs[i]!, ys[i]!)
    ctx.stroke()
  }
  // The hazards' outlines only inside the corridor: their bases hide in the walls (which cover
  // them in the light), so stalactites end at the ceiling and stalagmites at the floor.
  const corridor = new Path2D()
  corridor.moveTo(xs[0]!, tops[0]!)
  for (let i = 1; i < xs.length; i++) corridor.lineTo(xs[i]!, tops[i]!)
  for (let i = xs.length - 1; i >= 0; i--) corridor.lineTo(xs[i]!, bottoms[i]!)
  corridor.closePath()
  ctx.clip(corridor)
  ctx.globalAlpha = 0.32
  ctx.lineWidth = Math.max(1, 0.045 * u)
  for (const hazard of f.hazards) ctx.stroke(hazard)
  ctx.restore()
  // Light sources.
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = 0.7
  for (const light of f.lights) glow(ctx, light.x, light.y, light.r, light.color)
  ctx.restore()
  for (const light of f.lights) {
    if (light.shape) {
      light.shape(ctx)
      continue
    }
    if (!light.core) continue
    ctx.fillStyle = light.coreColor ?? '#fff'
    ctx.beginPath()
    ctx.arc(light.x, light.y, light.core, 0, TAU)
    ctx.fill()
  }
  for (const slot of slots) {
    for (const drop of dropsIn(view.seed, slot, view.speed, view.world)) {
      if (view.taken.has(drop.id) || drop.x < f.left - 1 || drop.x > f.left + f.visible + 1) continue
      drawDrop(f, drop.x, drop.y, drop.id)
    }
  }
}

// ---------------------------------------------------------------------------
// Drops, trail, firefly

/** A glow drop: a bobbing teardrop of light with a halo and a sparkle. */
export function drawDrop(f: Frame, wx: number, wy: number, id: number): void {
  const { ctx, u, view } = f
  const bob = view.motion ? Math.sin(view.time * 3 + id) * 0.05 : 0
  const x = f.toX(wx)
  const y = f.toY(wy + bob)
  const pulse = view.motion ? 1 + 0.12 * Math.sin(view.time * 4 + id) : 1
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  glow(ctx, x, y, 0.5 * u * pulse, FC.dropHalo)
  ctx.restore()
  const s = 0.13 * u
  ctx.fillStyle = FC.dropMid
  ctx.strokeStyle = 'rgba(4, 9, 15, 0.8)'
  ctx.lineWidth = Math.max(1, 0.03 * u)
  ctx.beginPath()
  ctx.moveTo(x, y - s * 1.6)
  ctx.bezierCurveTo(x + s * 0.4, y - s * 0.8, x + s, y - s * 0.2, x + s, y + s * 0.2)
  ctx.arc(x, y + s * 0.2, s, 0, Math.PI)
  ctx.bezierCurveTo(x - s, y - s * 0.2, x - s * 0.4, y - s * 0.8, x, y - s * 1.6)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = FC.drop
  ctx.beginPath()
  ctx.arc(x - s * 0.3, y, s * 0.32, 0, TAU)
  ctx.fill()
  // Sparkle.
  if (view.motion) {
    const t = (Math.sin(view.time * 2.2 + id * 1.3) + 1) / 2
    if (t > 0.75) {
      const k = (t - 0.75) * 4
      ctx.strokeStyle = `rgba(255, 255, 255, ${k.toFixed(3)})`
      ctx.lineWidth = Math.max(1, 0.02 * u)
      const l = 0.18 * u * k
      ctx.beginPath()
      ctx.moveTo(x + s * 0.8 - l, y - s * 1.2)
      ctx.lineTo(x + s * 0.8 + l, y - s * 1.2)
      ctx.moveTo(x + s * 0.8, y - s * 1.2 - l)
      ctx.lineTo(x + s * 0.8, y - s * 1.2 + l)
      ctx.stroke()
    }
  }
}

export function drawTrail(f: Frame): void {
  const { ctx, u, view } = f
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  view.trail.forEach((p, i) => {
    const k = 1 - i / view.trail.length
    glow(ctx, f.toX(p.x - 0.25), f.toY(p.y + 0.05), (0.22 * k + 0.05) * u, `rgba(${FC.light}, ${alpha(0.5 * k)})`)
  })
  ctx.restore()
}

/** How the firefly is drawn: tilt with the flight, squash and stretch, a little hover. */
function fireflyPose(f: Frame): { tilt: number; sx: number; sy: number; hover: number } {
  const { u, view } = f
  const tilt = Math.atan2(view.vy, scrollSpeed(view.x, view.speed)) * 0.55
  // Squash and stretch with the vertical speed; drawn a little larger than its hitbox (the
  // glow and wings are soft edges).
  const stretch = Math.min(0.12, Math.abs(view.vy) * 0.012)
  const hover = view.motion && !view.crashed ? Math.sin(view.time * 5) * 0.025 * u : 0
  return { tilt, sx: 1.3 * (1 + stretch), sy: 1.3 * (1 - stretch), hover }
}

/** The lantern (abdomen) in the firefly's own coordinates (px before its scale). */
const LANTERN = { x: -0.27, y: 0.08, rx: 0.19, ry: 0.16, turn: 0.25 }

/** Where the lantern is on screen (firefly at x, y), and the turn of its oval. */
export function lanternAt(f: Frame, x: number, y: number): { x: number; y: number; turn: number; squash: number } {
  const { u } = f
  const { tilt, sx, sy, hover } = fireflyPose(f)
  const lx = LANTERN.x * u * sx
  const ly = LANTERN.y * u * sy
  return {
    x: x + lx * Math.cos(tilt) - ly * Math.sin(tilt),
    y: y + hover + lx * Math.sin(tilt) + ly * Math.cos(tilt),
    turn: tilt + LANTERN.turn,
    squash: (LANTERN.ry * sy) / (LANTERN.rx * sx),
  }
}

/** The firefly: a round little bug with big eyes, a glowing lantern and fluttering wings. */
export function drawFirefly(f: Frame, x: number, y: number): void {
  const { ctx, u, view } = f
  const { tilt, sx, sy, hover } = fireflyPose(f)
  ctx.save()
  ctx.translate(x, y + hover)
  ctx.rotate(tilt)
  ctx.scale(sx, sy)
  const ink = Math.max(1, 0.045 * u)

  // Wings behind the body.
  const beat = view.motion && !view.crashed ? Math.sin(view.time * (view.holding ? 62 : 34)) : 0.3
  for (const [side, alpha] of [[-1, 0.7], [1, 1]] as const) {
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(-0.02 * u, -0.2 * u)
    ctx.rotate(-0.5 + side * 0.15 - beat * 0.55)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(-0.08 * u, -0.34 * u, -0.38 * u, -0.42 * u, -0.42 * u, -0.2 * u)
    ctx.bezierCurveTo(-0.44 * u, -0.04 * u, -0.2 * u, 0.02 * u, 0, 0)
    ctx.fillStyle = FC.wing
    ctx.fill()
    ctx.strokeStyle = FC.wingEdge
    ctx.lineWidth = Math.max(1, 0.025 * u)
    ctx.stroke()
    ctx.restore()
  }

  // The lantern (abdomen) behind and below.
  const lx = LANTERN.x * u
  const ly = LANTERN.y * u
  // Dark flight: after a glow drop the lantern blazes and dims as the wider light runs out.
  const boost = view.dark && !view.crashed ? glowBoost(view) : 0
  if (!view.crashed) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const flicker = view.motion ? 0.9 + 0.1 * Math.sin(view.time * 9) : 1
    glow(ctx, lx, ly, 0.7 * u * flicker, 'rgba(230, 244, 106, 0.75)', 'rgba(230, 244, 106, 0.25)')
    if (boost > 0) {
      // A bigger, whiter halo, pulsing faster while it is strong.
      const pulse = view.motion ? 0.92 + 0.08 * Math.sin(view.time * (10 + 14 * boost)) : 1
      glow(ctx, lx, ly, (0.7 + 1.1 * boost) * u * pulse, `rgba(255, 252, 200, ${alpha(0.9 * boost)})`, `rgba(240, 250, 120, ${alpha(0.45 * boost)})`)
    }
    ctx.restore()
  }
  ctx.beginPath()
  ctx.ellipse(lx, ly, LANTERN.rx * u, LANTERN.ry * u, LANTERN.turn, 0, TAU)
  ctx.fillStyle = view.crashed ? '#8a7a4a' : FC.lantern
  ctx.fill()
  ctx.strokeStyle = FC.ink
  ctx.lineWidth = ink
  ctx.stroke()
  if (!view.crashed) {
    ctx.fillStyle = FC.lanternCore
    ctx.beginPath()
    ctx.ellipse(lx - 0.03 * u, ly - 0.02 * u, 0.09 * u, 0.07 * u, 0.25, 0, TAU)
    ctx.fill()
    if (boost > 0) {
      // The core turns white-hot, growing to fill the lantern, then fades back.
      ctx.save()
      ctx.globalAlpha = boost
      ctx.fillStyle = '#fffef0'
      ctx.beginPath()
      ctx.ellipse(lx - 0.02 * u, ly - 0.01 * u, (0.09 + 0.07 * boost) * u, (0.07 + 0.06 * boost) * u, 0.25, 0, TAU)
      ctx.fill()
      ctx.restore()
    }
  }

  // Body: a round head-body with a light edge.
  const body = ctx.createRadialGradient(0.02 * u, -0.08 * u, 0.02 * u, 0, 0, 0.3 * u)
  body.addColorStop(0, FC.bodyLit)
  body.addColorStop(1, FC.body)
  ctx.fillStyle = body
  ctx.beginPath()
  ctx.arc(0.04 * u, 0, 0.26 * u, 0, TAU)
  ctx.fill()
  ctx.strokeStyle = FC.ink
  ctx.lineWidth = ink
  ctx.stroke()

  // Antennae with glowing tips.
  ctx.lineCap = 'round'
  for (const [dx, curl] of [[0.02, -1], [0.14, 1]] as const) {
    ctx.strokeStyle = FC.ink
    ctx.lineWidth = Math.max(1, 0.035 * u)
    ctx.beginPath()
    ctx.moveTo(dx * u, -0.22 * u)
    ctx.quadraticCurveTo((dx + 0.02) * u, -0.42 * u, (dx + 0.12 + curl * 0.03) * u, -0.46 * u)
    ctx.stroke()
    ctx.fillStyle = view.crashed ? '#6b7a8c' : FC.lanternCore
    ctx.beginPath()
    ctx.arc((dx + 0.12 + curl * 0.03) * u, -0.46 * u, 0.035 * u, 0, TAU)
    ctx.fill()
  }

  // Face: big eyes looking ahead (a little up or down with the flight), blush, blink.
  const look = Math.max(-1, Math.min(1, view.vy / 6)) * 0.03 * u
  const blink = view.motion && !view.crashed && view.time % 3.7 < 0.12
  for (const ex of [0.09, 0.22]) {
    const cx = ex * u
    const cy = -0.03 * u
    if (view.crashed) {
      // Dizzy little crosses.
      ctx.strokeStyle = FC.eye
      ctx.lineWidth = Math.max(1, 0.035 * u)
      const s = 0.045 * u
      ctx.beginPath()
      ctx.moveTo(cx - s, cy - s)
      ctx.lineTo(cx + s, cy + s)
      ctx.moveTo(cx + s, cy - s)
      ctx.lineTo(cx - s, cy + s)
      ctx.stroke()
    } else if (blink) {
      ctx.strokeStyle = FC.eye
      ctx.lineWidth = Math.max(1, 0.03 * u)
      ctx.beginPath()
      ctx.moveTo(cx - 0.05 * u, cy)
      ctx.quadraticCurveTo(cx, cy + 0.03 * u, cx + 0.05 * u, cy)
      ctx.stroke()
    } else {
      ctx.fillStyle = FC.eye
      ctx.beginPath()
      ctx.ellipse(cx, cy, 0.066 * u, 0.092 * u, 0, 0, TAU)
      ctx.fill()
      ctx.fillStyle = FC.pupil
      ctx.beginPath()
      ctx.ellipse(cx + 0.018 * u, cy + look, 0.04 * u, 0.058 * u, 0, 0, TAU)
      ctx.fill()
      ctx.fillStyle = FC.eye
      ctx.beginPath()
      ctx.arc(cx + 0.032 * u, cy - 0.032 * u + look, 0.016 * u, 0, TAU)
      ctx.fill()
    }
  }
  ctx.fillStyle = FC.blush
  ctx.beginPath()
  ctx.ellipse(0.25 * u, 0.08 * u, 0.04 * u, 0.022 * u, 0, 0, TAU)
  ctx.fill()
  ctx.restore()
}

// ---------------------------------------------------------------------------
// Foreground

/** Dark leaves and grass in the very front (parallax 1.4), only over the walls. */
export function drawFront(f: Frame, xs: number[], tops: number[], bottoms: number[]): void {
  const { ctx, u, view } = f
  const offset = f.left * 1.4
  // The front layer stays inside the walls: clip to both wall areas.
  ctx.save()
  const clip = new Path2D()
  const n = xs.length
  clip.moveTo(xs[0]!, 0)
  for (let i = 0; i < n; i++) clip.lineTo(xs[i]!, tops[i]! - 0.05 * u)
  clip.lineTo(xs[n - 1]!, 0)
  clip.closePath()
  clip.moveTo(xs[0]!, view.height)
  for (let i = 0; i < n; i++) clip.lineTo(xs[i]!, bottoms[i]! + 0.05 * u)
  clip.lineTo(xs[n - 1]!, view.height)
  clip.closePath()
  ctx.clip(clip)
  ctx.fillStyle = f.pal.front
  for (const i of items(offset, f.visible, 1.6)) {
    const r = unit(view.seed, D_FRONT, i)
    if (r < 0.4) continue
    const x = (i * 1.6 - offset + unit(view.seed, D_FRONT + 1, i)) * u
    const fromTop = unit(view.seed, D_FRONT + 2, i) < 0.45
    const baseY = fromTop ? 0 : view.height
    const dir = fromTop ? 1 : -1
    const reach = f.oy + (0.6 + r * 1.2) * u
    const sway = view.motion ? Math.sin(view.time * 0.9 + i) * 0.08 * u : 0
    // A cluster of three broad leaves.
    for (const [dx, k] of [[-0.25, 0.75], [0, 1], [0.3, 0.85]] as const) {
      const lx = x + dx * u
      const tipX = lx + (dx * 0.8) * u + sway
      const tipY = baseY + dir * reach * k
      ctx.beginPath()
      ctx.moveTo(lx - 0.12 * u, baseY)
      ctx.quadraticCurveTo(lx - 0.22 * u, baseY + dir * reach * k * 0.6, tipX, tipY)
      ctx.quadraticCurveTo(lx + 0.18 * u, baseY + dir * reach * k * 0.5, lx + 0.12 * u, baseY)
      ctx.fill()
    }
  }
  ctx.restore()
}

// ---------------------------------------------------------------------------
// Harmless drips

/**
 * A drop falling from a stalactite's tip, again and again: it swells at the tip, falls faster
 * and faster down to the floor and splashes. Decoration only – it never ends a flight, so it is
 * small and soft, with no rim. With reduced motion a drop just hangs at the tip.
 */
export function drawDrip(f: Frame, tip: Corner, color: string, halo: string): void {
  const { ctx, u, view, toX, toY } = f
  const x = toX(tip.x)
  const tipY = toY(tip.y)
  const r = 0.08 * u
  const drop = (y: number, size: number) => {
    ctx.beginPath()
    ctx.moveTo(x, y - size * 2.2)
    ctx.quadraticCurveTo(x + size * 1.1, y - size * 0.3, x, y + size)
    ctx.quadraticCurveTo(x - size * 1.1, y - size * 0.3, x, y - size * 2.2)
    ctx.fill()
  }
  ctx.fillStyle = color
  if (!view.motion) {
    drop(tipY + r * 1.6, r)
    return
  }
  const floor = toY(caveAt(view.seed, tip.x, view.speed, view.world).bottom)
  const fall = Math.max(0, floor - tipY)
  const period = 1.6 + unit(view.seed, D_DRIP, Math.round(tip.x * 10)) * 1.4
  const t = (view.time + tip.x * 0.37) % period
  const swell = 0.8
  if (t < swell) {
    // Swelling at the tip.
    drop(tipY + r * 1.6 * (t / swell), r * (0.4 + 0.6 * (t / swell)))
    return
  }
  // Falling: y = g t² / 2 with g so that it takes about 0.55 s to the floor of a typical cave.
  const s = t - swell
  const g = 26 * u
  const y = tipY + r * 1.6 + (g * s * s) / 2
  if (y < floor) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    glow(ctx, x, y, r * 3, halo)
    ctx.restore()
    ctx.fillStyle = color
    drop(y, r)
    return
  }
  // The splash: a few droplets jumping out and a ring, fading.
  const since = s - Math.sqrt((2 * Math.max(0, fall - r * 1.6)) / g)
  if (since > 0.35) return
  const k = since / 0.35
  ctx.globalAlpha = 1 - k
  for (const side of [-1, -0.4, 0.4, 1]) {
    const sx = x + side * r * 4 * k
    const sy = floor - r * 3 * Math.sin(Math.PI * Math.min(1, k * 1.3)) * (1 - Math.abs(side) * 0.3)
    ctx.beginPath()
    ctx.arc(sx, sy, r * 0.45, 0, TAU)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

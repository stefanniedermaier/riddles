/**
 * Draws the firefly grotto onto a 2D canvas – one call per frame, no state of its own.
 *
 * The look: a friendly, hand-inked underground world in deep blues. Layers, back to front:
 *
 * 1. a night gradient with soft distant glows (the field's CSS background, see FlyerField),
 * 2. pale, misty pillars and stalactites far away (parallax 0.15),
 * 3. slanted light shafts from cracks in the ceiling,
 * 4. silhouettes of giant mushrooms and hanging vines with glowing bulbs (parallax 0.45),
 * 5. a drifting fog band and floating motes,
 * 6. obstacles (thorny brambles, crystal-capped stalagmites, silk webs) and the walls: dark
 *    ink silhouettes with stacked stones, a thick outline and a pale rim light along the
 *    corridor, small glowing mushrooms and grass on the floor, vines on the ceiling,
 * 7. glow drops, the firefly's warm light, its trail and the firefly itself – round, with big
 *    friendly eyes, a glowing lantern and fluttering wings,
 * 8. dark leaves and grass in the very front (parallax 1.4, only over the walls); the vignette
 *    is a CSS overlay.
 *
 * Readability first: everything the firefly can touch is darker than the corridor and has a
 * pale rim; decoration in the corridor is small. All decoration comes from the same seeded
 * hashes as the cave, so the grotto looks the same after a reload.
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
}

const C = {
  far: '#1e3a55',
  farEdge: 'rgba(160, 210, 240, 0.10)',
  shaft: '200, 230, 255',
  mid: '#142b44',
  midEdge: 'rgba(150, 210, 245, 0.22)',
  bulb: '#8ff3ff',
  bulbWarm: '#ffd98a',
  fog: '120, 170, 210',
  mote: 'rgba(200, 235, 255, 0.55)',
  wall: '#050b13',
  stone: '#0f1f31',
  stoneEdge: '#14283d',
  ink: '#04090f',
  rim: 'rgba(170, 225, 255, 0.85)',
  rimSoft: 'rgba(120, 200, 255, 0.25)',
  grass: '#0c1c2c',
  grassTip: '#5f9fc4',
  glowCap: '#9af7ff',
  glowCapPink: '#ffb8e6',
  vine: '#0d1d2e',
  bramble: '#0b1620',
  thorn: '#081019',
  brambleRim: 'rgba(190, 235, 255, 0.9)',
  rock: '#142a40',
  rockLit: '#20405e',
  crystal: '#a8f2ff',
  web: 'rgba(225, 240, 255, 0.85)',
  dew: '#ffffff',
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
  front: '#03070c',
}

/** Glow colours of the giant mushrooms (r, g, b). */
const MID_GLOWS = ['143, 243, 255', '196, 170, 255', '255, 184, 230', '160, 255, 200']


// Decoration channels (different from the cave's own).
const D_FAR = 101
const D_SHAFT = 103
const D_MID = 104
const D_MOTE = 105
const D_STONE = 106
const D_GRASS = 107
const D_CAP = 108
const D_VINE = 109
const D_FRONT = 110

type ToX = (x: number) => number
type ToY = (y: number) => number

interface Frame {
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
}

const TAU = Math.PI * 2

export function drawScene(ctx: CanvasRenderingContext2D, view: SceneView): void {
  const { width, height } = view
  const { u, top: oy } = scaleOf(width, height)
  const visible = width / u
  const left = view.x - visible * FIREFLY_AT
  const f: Frame = {
    ctx,
    view,
    u,
    oy,
    left,
    visible,
    toX: (wx) => (wx - left) * u,
    toY: (wy) => oy + wy * u,
  }

  drawSky(f)
  drawFar(f)
  drawShafts(f)
  drawMid(f)
  drawFog(f)
  drawMotes(f, 0.7, 0.04)

  // --- Walls and obstacles. Obstacles first: the walls cover their bases.
  const step = Math.max(0.18, 5 / u)
  const xs: number[] = []
  const tops: number[] = []
  const bottoms: number[] = []
  for (let wx = left - step; wx <= left + visible + step; wx += step) {
    const { top, bottom } = caveAt(view.seed, wx, view.speed)
    xs.push(f.toX(wx))
    tops.push(f.toY(top))
    bottoms.push(f.toY(bottom))
  }
  const slots = slotsAround(left + visible / 2, visible / 2 + 2)
  for (const slot of slots) {
    const obstacle = obstacleIn(view.seed, slot, view.speed)
    if (obstacle) drawObstacle(f, obstacle)
  }
  drawWall(f, xs, tops, 0)
  drawWall(f, xs, bottoms, height)
  drawVines(f)
  drawFloorLife(f)

  // --- Glow drops.
  for (const slot of slots) {
    for (const drop of dropsIn(view.seed, slot, view.speed)) {
      if (view.taken.has(drop.id) || drop.x < left - 1 || drop.x > left + visible + 1) continue
      drawDrop(f, drop.x, drop.y, drop.id)
    }
  }

  // --- The firefly: trail, light, body.
  const fx = f.toX(view.x)
  const fy = f.toY(view.y)
  if (view.motion && !view.crashed) drawTrail(f)
  if (!view.crashed) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    glow(ctx, fx, fy, 3 * u, `rgba(${C.light}, 0.22)`, `rgba(${C.light}, 0.07)`)
    ctx.restore()
  }
  drawFirefly(f, fx, fy)

  // --- Foreground and vignette.
  drawFront(f, xs, tops, bottoms)
  drawMotes(f, 1.25, 0.07)
}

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
const alpha = (value: number): string => (Math.round(value * 20) / 20).toFixed(2)

/** A soft round glow (two stops). */
function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, inner: string, mid?: string): void {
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
function* items(offset: number, visible: number, spacing: number): Generator<number> {
  const first = Math.floor(offset / spacing) - 1
  const last = Math.ceil((offset + visible) / spacing) + 1
  for (let i = first; i <= last; i++) yield i
}

// ---------------------------------------------------------------------------
// Background

function drawSky({ ctx, view }: Frame): void {
  // The night gradient and the distant glows are the field's CSS background (composited by
  // the browser for free); the canvas stays transparent there.
  ctx.clearRect(0, 0, view.width, view.height)
}

/** Misty pillars and stalactites far away, lighter towards the bottom (fog). */
function drawFar({ ctx, view, u, oy, left, visible }: Frame): void {
  const offset = left * 0.15
  const bandBottom = oy + HEIGHT * u
  // Fog: the silhouettes fade into a pale haze towards the bottom (their own gradient, no
  // extra layer over the whole field).
  const haze = ctx.createLinearGradient(0, oy, 0, bandBottom)
  haze.addColorStop(0, C.far)
  haze.addColorStop(0.55, C.far)
  haze.addColorStop(1, '#2d5270')
  ctx.fillStyle = haze
  ctx.strokeStyle = C.farEdge
  ctx.lineWidth = Math.max(1, 0.04 * u)
  for (const i of items(offset, visible, 2.2)) {
    const r = unit(view.seed, D_FAR, i)
    const x = (i * 2.2 - offset + r) * u
    const w = (0.35 + unit(view.seed, D_FAR + 1, i) * 0.55) * u
    if (r < 0.55) {
      // A stalactite from the top.
      const len = (1.5 + unit(view.seed, D_FAR + 2, i) * 3.2) * u
      ctx.beginPath()
      ctx.moveTo(x - w, 0)
      ctx.lineTo(x - w, oy)
      ctx.bezierCurveTo(x - w * 0.8, oy + len * 0.55, x - w * 0.15, oy + len * 0.85, x, oy + len)
      ctx.bezierCurveTo(x + w * 0.15, oy + len * 0.85, x + w * 0.8, oy + len * 0.55, x + w, oy)
      ctx.lineTo(x + w, 0)
      ctx.fill()
      ctx.stroke()
    } else {
      // A pillar or mound from the bottom.
      const h = (1.2 + unit(view.seed, D_FAR + 3, i) * 3.4) * u
      ctx.beginPath()
      ctx.moveTo(x - w * 1.4, view.height)
      ctx.lineTo(x - w * 1.4, bandBottom)
      ctx.bezierCurveTo(x - w * 1.1, bandBottom - h * 0.7, x - w * 0.4, bandBottom - h, x, bandBottom - h)
      ctx.bezierCurveTo(x + w * 0.4, bandBottom - h, x + w * 1.1, bandBottom - h * 0.7, x + w * 1.4, bandBottom)
      ctx.lineTo(x + w * 1.4, view.height)
      ctx.fill()
      ctx.stroke()
    }
  }
}

/** Slanted light shafts from cracks in the ceiling (parallax 0.3), slowly breathing. */
function drawShafts({ ctx, view, u, oy, left, visible }: Frame): void {
  const offset = left * 0.3
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (const i of items(offset, visible, 9)) {
    if (unit(view.seed, D_SHAFT, i) < 0.4) continue
    const x = (i * 9 - offset + unit(view.seed, D_SHAFT + 1, i) * 4) * u
    const w = (0.6 + unit(view.seed, D_SHAFT + 2, i) * 0.9) * u
    const breathe = view.motion ? 0.75 + 0.25 * Math.sin(view.time * 0.5 + i * 1.7) : 1
    const g = ctx.createLinearGradient(0, oy, 0, oy + HEIGHT * u)
    g.addColorStop(0, `rgba(${C.shaft}, ${(0.14 * breathe).toFixed(3)})`)
    g.addColorStop(1, `rgba(${C.shaft}, 0)`)
    ctx.fillStyle = g
    const slant = 2.4 * u
    ctx.beginPath()
    ctx.moveTo(x - w * 0.4, oy)
    ctx.lineTo(x + w * 0.4, oy)
    ctx.lineTo(x + w + slant, oy + HEIGHT * u)
    ctx.lineTo(x - w + slant, oy + HEIGHT * u)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}

/** Giant mushrooms and hanging vines with glowing bulbs (parallax 0.45). */
function drawMid(f: Frame): void {
  // Hazy, so they read as far away and are never taken for obstacles.
  f.ctx.globalAlpha = 0.6
  drawMidItems(f)
  f.ctx.globalAlpha = 1
}

function drawMidItems({ ctx, view, u, oy, left, visible }: Frame): void {
  const offset = left * 0.45
  const bandBottom = oy + HEIGHT * u
  ctx.lineWidth = Math.max(1, 0.05 * u)
  for (const i of items(offset, visible, 3.1)) {
    const r = unit(view.seed, D_MID, i)
    const x = (i * 3.1 - offset + unit(view.seed, D_MID + 1, i) * 1.5) * u
    if (r < 0.45) {
      // A giant mushroom: stem and cap, glowing dots under the cap.
      const h = (3 + unit(view.seed, D_MID + 2, i) * 3) * u
      const capW = (0.7 + unit(view.seed, D_MID + 3, i) * 0.8) * u
      const hue = MID_GLOWS[Math.floor(unit(view.seed, D_MID + 7, i) * MID_GLOWS.length)]!
      const lean = (unit(view.seed, D_MID + 4, i) - 0.5) * 0.6 * u
      const capY = bandBottom - h
      ctx.fillStyle = C.mid
      ctx.strokeStyle = C.midEdge
      ctx.beginPath()
      ctx.moveTo(x - 0.1 * u, view.height)
      ctx.lineTo(x - 0.1 * u, bandBottom)
      ctx.quadraticCurveTo(x - 0.08 * u + lean * 0.5, bandBottom - h * 0.5, x - 0.06 * u + lean, capY)
      ctx.lineTo(x + 0.06 * u + lean, capY)
      ctx.quadraticCurveTo(x + 0.12 * u + lean * 0.5, bandBottom - h * 0.5, x + 0.1 * u, bandBottom)
      ctx.lineTo(x + 0.1 * u, view.height)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(x + lean, capY, capW, capW * 0.55, 0, Math.PI, 0)
      ctx.quadraticCurveTo(x + lean, capY + capW * 0.25, x + lean - capW, capY)
      ctx.fill()
      ctx.stroke()
      const pulse = view.motion ? 0.7 + 0.3 * Math.sin(view.time * 1.3 + i) : 1
      for (const dx of [-0.55, 0, 0.55]) {
        const bx = x + lean + dx * capW
        const by = capY + capW * 0.08
        glow(ctx, bx, by, 0.32 * u, `rgba(${hue}, ${alpha(0.5 * pulse)})`)
        ctx.fillStyle = `rgb(${hue})`
        ctx.beginPath()
        ctx.arc(bx, by, 0.045 * u, 0, TAU)
        ctx.fill()
      }
    } else if (r < 0.8) {
      // A hanging vine with a warm bulb.
      const len = (1.2 + unit(view.seed, D_MID + 5, i) * 2.6) * u
      const sway = view.motion ? Math.sin(view.time * 0.8 + i) * 0.12 * u : 0
      ctx.strokeStyle = C.mid
      ctx.lineWidth = Math.max(1.5, 0.07 * u)
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, oy)
      ctx.quadraticCurveTo(x + 0.3 * u, oy + len * 0.5, x + sway, oy + len)
      ctx.stroke()
      const warm = unit(view.seed, D_MID + 6, i) < 0.5
      glow(ctx, x + sway, oy + len, 0.45 * u, warm ? 'rgba(255, 217, 138, 0.45)' : 'rgba(143, 243, 255, 0.4)')
      ctx.fillStyle = warm ? C.bulbWarm : C.bulb
      ctx.beginPath()
      ctx.ellipse(x + sway, oy + len + 0.06 * u, 0.07 * u, 0.1 * u, 0, 0, TAU)
      ctx.fill()
      ctx.lineWidth = Math.max(1, 0.05 * u)
    }
  }
}

/** A soft fog band drifting across the middle. */
function drawFog({ ctx, view, u, oy }: Frame): void {
  const drift = view.motion ? Math.sin(view.time * 0.15) * 0.8 : 0
  const y = oy + (6.2 + drift) * u
  const g = ctx.createLinearGradient(0, y - 1.6 * u, 0, y + 1.6 * u)
  g.addColorStop(0, `rgba(${C.fog}, 0)`)
  g.addColorStop(0.5, `rgba(${C.fog}, 0.07)`)
  g.addColorStop(1, `rgba(${C.fog}, 0)`)
  ctx.fillStyle = g
  ctx.fillRect(0, y - 1.6 * u, view.width, 3.2 * u)
}

/** Floating light motes on a layer (`parallax`), size in units. */
function drawMotes({ ctx, view, u, oy, left, visible }: Frame, parallax: number, size: number): void {
  const offset = left * parallax
  const spacing = 1.3
  ctx.fillStyle = C.mote
  for (const i of items(offset, visible, spacing)) {
    const channel = D_MOTE + Math.round(parallax * 10)
    if (unit(view.seed, channel, i) < 0.55) continue
    const rise = view.motion ? view.time * (0.18 + unit(view.seed, channel + 1, i) * 0.2) : 0
    const base = unit(view.seed, channel + 2, i) * HEIGHT
    const wy = (((base - rise) % HEIGHT) + HEIGHT) % HEIGHT
    const wobble = view.motion ? Math.sin(view.time * 0.9 + i) * 0.25 : 0
    const x = (i * spacing - offset + wobble) * u
    const twinkle = view.motion ? 0.5 + 0.5 * Math.sin(view.time * 2.3 + i * 3.1) : 0.8
    ctx.globalAlpha = 0.35 + 0.65 * twinkle
    ctx.beginPath()
    ctx.arc(x, oy + wy * u, size * u, 0, TAU)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

// ---------------------------------------------------------------------------
// Walls

/** A wall from the canvas edge (`edge`) to the surface: stones inside, ink outline, rim light. */
function drawWall(f: Frame, xs: number[], ys: number[], edge: number): void {
  const { ctx, u, view } = f
  const n = xs.length
  const ceiling = edge === 0
  const path = new Path2D()
  path.moveTo(xs[0]!, edge)
  for (let i = 0; i < n; i++) path.lineTo(xs[i]!, ys[i]!)
  path.lineTo(xs[n - 1]!, edge)
  path.closePath()

  // Body: one flat colour (a gradient over such a large area costs too much on phones).
  ctx.fillStyle = C.wall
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
    const { top, bottom } = caveAt(view.seed, wx, view.speed)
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
  ctx.fillStyle = C.stone
  ctx.fill(shades[0]!)
  ctx.fillStyle = C.stoneEdge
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
  ctx.strokeStyle = C.rimSoft
  ctx.lineWidth = 0.32 * u
  ctx.stroke(line)
  ctx.strokeStyle = C.ink
  ctx.lineWidth = 0.16 * u
  ctx.stroke(line)
  ctx.save()
  ctx.translate(0, (ceiling ? 1 : -1) * 0.07 * u)
  ctx.strokeStyle = C.rim
  ctx.lineWidth = Math.max(1, 0.045 * u)
  ctx.stroke(line)
  ctx.restore()
}

/** Thin vines and small bulbs hanging from the ceiling (decoration, thin and short). */
function drawVines(f: Frame): void {
  const { ctx, u, view } = f
  const spacing = 0.9
  for (const i of items(f.left, f.visible, spacing)) {
    const r = unit(view.seed, D_VINE, i)
    if (r < 0.5) continue
    const wx = i * spacing
    const { top } = caveAt(view.seed, wx, view.speed)
    const len = 0.18 + r * 0.32
    const sway = view.motion ? Math.sin(view.time * 1.4 + i) * 0.05 : 0
    ctx.strokeStyle = C.vine
    ctx.lineWidth = Math.max(1, 0.05 * u)
    ctx.beginPath()
    ctx.moveTo(f.toX(wx), f.toY(top - 0.05))
    ctx.quadraticCurveTo(f.toX(wx + 0.08 + sway), f.toY(top + len * 0.5), f.toX(wx + sway * 2), f.toY(top + len))
    ctx.stroke()
    if (r > 0.82) {
      const bx = f.toX(wx + sway * 2)
      const by = f.toY(top + len + 0.05)
      glow(ctx, bx, by, 0.22 * u, 'rgba(143, 243, 255, 0.5)')
      ctx.fillStyle = C.bulb
      ctx.beginPath()
      ctx.arc(bx, by, 0.04 * u, 0, TAU)
      ctx.fill()
    }
  }
}

/** Grass blades with pale tips and small glowing mushrooms on the floor. */
function drawFloorLife(f: Frame): void {
  const { ctx, u, view } = f
  const spacing = 0.4
  // All blades in one path, all tips in another: two draw calls instead of hundreds.
  const blades = new Path2D()
  const tips = new Path2D()
  const tip = Math.max(0.8, 0.02 * u)
  for (const i of items(f.left, f.visible, spacing)) {
    const r = unit(view.seed, D_GRASS, i)
    if (r < 0.35) continue
    const wx = i * spacing
    const { bottom } = caveAt(view.seed, wx, view.speed)
    const sway = view.motion ? Math.sin(view.time * 1.8 + i * 0.7) * 0.04 : 0
    for (const dx of [-0.07, 0, 0.08]) {
      const h = 0.14 + r * 0.16 - Math.abs(dx)
      const tx = f.toX(wx + dx * 2 + sway)
      const ty = f.toY(bottom - h)
      blades.moveTo(f.toX(wx + dx), f.toY(bottom + 0.06))
      blades.quadraticCurveTo(f.toX(wx + dx * 1.2), f.toY(bottom - h * 0.6), tx, ty)
      tips.moveTo(tx + tip, ty)
      tips.arc(tx, ty, tip, 0, TAU)
    }
  }
  ctx.lineCap = 'round'
  ctx.strokeStyle = C.grass
  ctx.lineWidth = Math.max(1.5, 0.06 * u)
  ctx.stroke(blades)
  ctx.fillStyle = C.grassTip
  ctx.fill(tips)
  // Glowing mushrooms, small enough to stay out of the way.
  const capSpacing = 1.7
  for (const i of items(f.left, f.visible, capSpacing)) {
    const r = unit(view.seed, D_CAP, i)
    if (r < 0.5) continue
    const wx = i * capSpacing + r
    const { bottom } = caveAt(view.seed, wx, view.speed)
    const pink = unit(view.seed, D_CAP + 1, i) < 0.3
    const x = f.toX(wx)
    const y = f.toY(bottom + 0.02)
    const s = (0.09 + r * 0.06) * u
    const pulse = view.motion ? 0.75 + 0.25 * Math.sin(view.time * 1.6 + i) : 1
    glow(ctx, x, y - s * 1.6, s * 3.2, pink ? `rgba(255, 184, 230, ${alpha(0.4 * pulse)})` : `rgba(154, 247, 255, ${alpha(0.4 * pulse)})`)
    ctx.fillStyle = C.grass
    ctx.fillRect(x - s * 0.18, y - s * 1.6, s * 0.36, s * 1.6)
    ctx.fillStyle = pink ? C.glowCapPink : C.glowCap
    ctx.strokeStyle = C.ink
    ctx.lineWidth = Math.max(1, 0.03 * u)
    ctx.beginPath()
    ctx.ellipse(x, y - s * 1.6, s, s * 0.62, 0, Math.PI, 0)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
}

// ---------------------------------------------------------------------------
// Obstacles

function drawObstacle(f: Frame, obstacle: Obstacle): void {
  if (obstacle.kind === 'web') drawWeb(f, obstacle)
  else if (obstacle.kind === 'root') drawBramble(f, obstacle.points)
  else drawStalagmite(f, obstacle.points)
}

/** A thorny bramble hanging from the ceiling: dark, thorns along both sides, pale rim. */
function drawBramble(f: Frame, [a, b, c]: readonly [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }]): void {
  const { ctx, u, toX, toY } = f
  const body = new Path2D()
  body.moveTo(toX(a.x), toY(a.y))
  body.bezierCurveTo(toX(a.x + 0.05), toY((a.y + c.y) / 2), toX(c.x - 0.12), toY(c.y - 0.3), toX(c.x), toY(c.y))
  body.bezierCurveTo(toX(c.x + 0.12), toY(c.y - 0.3), toX(b.x - 0.05), toY((b.y + c.y) / 2), toX(b.x), toY(b.y))
  body.closePath()
  // Thorns: small triangles along both edges, pointing outwards and down.
  ctx.fillStyle = C.thorn
  for (const [p, q, side] of [[a, c, -1], [b, c, 1]] as const) {
    for (const t of [0.3, 0.5, 0.7, 0.86]) {
      const x = p.x + (q.x - p.x) * t
      const y = p.y + (q.y - p.y) * t
      const out = 0.16 * (1 - t * 0.5)
      ctx.beginPath()
      ctx.moveTo(toX(x - side * 0.02), toY(y - 0.08))
      ctx.lineTo(toX(x + side * out), toY(y + 0.04))
      ctx.lineTo(toX(x - side * 0.02), toY(y + 0.08))
      ctx.fill()
    }
  }
  ctx.fillStyle = C.bramble
  ctx.fill(body)
  ctx.strokeStyle = C.ink
  ctx.lineWidth = 0.1 * u
  ctx.lineJoin = 'round'
  ctx.stroke(body)
  // Rim light on the side facing the firefly (the left), and a twisted strand.
  ctx.strokeStyle = C.brambleRim
  ctx.lineWidth = Math.max(1, 0.04 * u)
  ctx.beginPath()
  ctx.moveTo(toX(a.x + 0.12), toY((a.y + c.y) / 2 - 0.2))
  ctx.bezierCurveTo(toX(a.x + 0.14), toY((a.y + c.y) / 2 + 0.3), toX(c.x - 0.12), toY(c.y - 0.5), toX(c.x - 0.02), toY(c.y - 0.12))
  ctx.stroke()
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)'
  ctx.lineWidth = Math.max(1, 0.035 * u)
  ctx.beginPath()
  ctx.moveTo(toX((a.x + b.x) / 2), toY(a.y + 0.6))
  ctx.quadraticCurveTo(toX(c.x + 0.12), toY((a.y + c.y) / 2), toX(c.x + 0.02), toY(c.y - 0.25))
  ctx.stroke()
}

/** A stalagmite with a pale rim and a glowing crystal near its tip. */
function drawStalagmite(f: Frame, [a, b, c]: readonly [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }]): void {
  const { ctx, u, toX, toY, view } = f
  const body = new Path2D()
  body.moveTo(toX(a.x), toY(a.y))
  body.bezierCurveTo(toX(a.x + 0.08), toY((a.y + c.y) / 2), toX(c.x - 0.14), toY(c.y + 0.35), toX(c.x), toY(c.y))
  body.bezierCurveTo(toX(c.x + 0.14), toY(c.y + 0.35), toX(b.x - 0.08), toY((b.y + c.y) / 2), toX(b.x), toY(b.y))
  body.closePath()
  const g = ctx.createLinearGradient(toX(a.x), 0, toX(b.x), 0)
  g.addColorStop(0, C.rockLit)
  g.addColorStop(1, C.rock)
  ctx.fillStyle = g
  ctx.fill(body)
  // Layer lines.
  ctx.save()
  ctx.clip(body)
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)'
  ctx.lineWidth = Math.max(1, 0.035 * u)
  for (const t of [0.35, 0.6, 0.8]) {
    const y = a.y + (c.y - a.y) * t
    ctx.beginPath()
    ctx.moveTo(toX(a.x), toY(y + 0.08))
    ctx.quadraticCurveTo(toX(c.x), toY(y - 0.08), toX(b.x), toY(y + 0.05))
    ctx.stroke()
  }
  ctx.restore()
  ctx.strokeStyle = C.ink
  ctx.lineWidth = 0.1 * u
  ctx.lineJoin = 'round'
  ctx.stroke(body)
  ctx.strokeStyle = C.rim
  ctx.lineWidth = Math.max(1, 0.04 * u)
  ctx.beginPath()
  ctx.moveTo(toX(c.x - 0.03), toY(c.y + 0.1))
  ctx.bezierCurveTo(toX(c.x - 0.16), toY(c.y + 0.45), toX(a.x + 0.12), toY((a.y + c.y) / 2), toX(a.x + 0.1), toY(a.y - 0.6))
  ctx.stroke()
  // The crystal.
  const pulse = view.motion ? 0.75 + 0.25 * Math.sin(view.time * 2 + c.x) : 1
  const cx = toX(c.x + 0.02)
  const cy = toY(c.y + 0.32)
  glow(ctx, cx, cy, 0.5 * u, `rgba(168, 242, 255, ${alpha(0.45 * pulse)})`)
  ctx.fillStyle = C.crystal
  ctx.strokeStyle = C.ink
  ctx.lineWidth = Math.max(1, 0.03 * u)
  ctx.beginPath()
  ctx.moveTo(cx, cy - 0.16 * u)
  ctx.lineTo(cx + 0.08 * u, cy)
  ctx.lineTo(cx, cy + 0.1 * u)
  ctx.lineTo(cx - 0.08 * u, cy)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
}

/** A silk web hanging from the nearer wall, with sparkling dew. */
function drawWeb(f: Frame, web: Extract<Obstacle, { kind: 'web' }>): void {
  const { ctx, u, toX, toY, view } = f
  const cx = toX(web.x)
  const cy = toY(web.y)
  const r = web.r * u
  const { top, bottom } = caveAt(view.seed, web.x, view.speed)
  const upwards = web.y - top < bottom - web.y
  const sway = view.motion ? Math.sin(view.time * 1.2 + web.x) * 0.03 * u : 0
  glow(ctx, cx, cy, r * 1.4, 'rgba(200, 230, 255, 0.14)')
  ctx.strokeStyle = C.web
  ctx.lineWidth = Math.max(1, 0.03 * u)
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (const dx of [-0.6, 0, 0.6]) {
    ctx.moveTo(cx + dx * r + sway, cy + (upwards ? -1 : 1) * r * (dx === 0 ? 1 : 0.8))
    ctx.lineTo(cx + dx * r * 1.3, toY(upwards ? top - 0.2 : bottom + 0.2))
  }
  const spokes = 9
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * TAU
    ctx.moveTo(cx + sway, cy)
    ctx.lineTo(cx + Math.cos(a) * r + sway, cy + Math.sin(a) * r)
  }
  // Spiral rings, sagging a little between the spokes.
  for (const ring of [0.3, 0.55, 0.8, 1]) {
    for (let i = 0; i <= spokes; i++) {
      const a = (i / spokes) * TAU
      const px = cx + Math.cos(a) * r * ring + sway
      const py = cy + Math.sin(a) * r * ring
      if (i === 0) ctx.moveTo(px, py)
      else {
        const m = a - Math.PI / spokes
        ctx.quadraticCurveTo(cx + Math.cos(m) * r * ring * 0.88 + sway, cy + Math.sin(m) * r * ring * 0.88, px, py)
      }
    }
  }
  ctx.stroke()
  // Dew drops.
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + web.x
    const ring = 0.55 + (i % 2) * 0.45
    const twinkle = view.motion ? 0.5 + 0.5 * Math.sin(view.time * 3 + i * 2) : 1
    ctx.globalAlpha = 0.5 + 0.5 * twinkle
    ctx.fillStyle = C.dew
    ctx.beginPath()
    ctx.arc(cx + Math.cos(a) * r * ring + sway, cy + Math.sin(a) * r * ring, Math.max(1, 0.035 * u), 0, TAU)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

// ---------------------------------------------------------------------------
// Drops, trail, firefly

/** A glow drop: a bobbing teardrop of light with a halo and a sparkle. */
function drawDrop(f: Frame, wx: number, wy: number, id: number): void {
  const { ctx, u, view } = f
  const bob = view.motion ? Math.sin(view.time * 3 + id) * 0.05 : 0
  const x = f.toX(wx)
  const y = f.toY(wy + bob)
  const pulse = view.motion ? 1 + 0.12 * Math.sin(view.time * 4 + id) : 1
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  glow(ctx, x, y, 0.5 * u * pulse, C.dropHalo)
  ctx.restore()
  const s = 0.13 * u
  ctx.fillStyle = C.dropMid
  ctx.strokeStyle = 'rgba(4, 9, 15, 0.8)'
  ctx.lineWidth = Math.max(1, 0.03 * u)
  ctx.beginPath()
  ctx.moveTo(x, y - s * 1.6)
  ctx.bezierCurveTo(x + s * 0.4, y - s * 0.8, x + s, y - s * 0.2, x + s, y + s * 0.2)
  ctx.arc(x, y + s * 0.2, s, 0, Math.PI)
  ctx.bezierCurveTo(x - s, y - s * 0.2, x - s * 0.4, y - s * 0.8, x, y - s * 1.6)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = C.drop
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

function drawTrail(f: Frame): void {
  const { ctx, u, view } = f
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  view.trail.forEach((p, i) => {
    const k = 1 - i / view.trail.length
    glow(ctx, f.toX(p.x - 0.25), f.toY(p.y + 0.05), (0.22 * k + 0.05) * u, `rgba(${C.light}, ${alpha(0.5 * k)})`)
  })
  ctx.restore()
}

/** The firefly: a round little bug with big eyes, a glowing lantern and fluttering wings. */
function drawFirefly(f: Frame, x: number, y: number): void {
  const { ctx, u, view } = f
  const tilt = Math.atan2(view.vy, scrollSpeed(view.x, view.speed)) * 0.55
  // Squash and stretch with the vertical speed.
  const stretch = Math.min(0.12, Math.abs(view.vy) * 0.012)
  const hover = view.motion && !view.crashed ? Math.sin(view.time * 5) * 0.025 * u : 0
  ctx.save()
  ctx.translate(x, y + hover)
  ctx.rotate(tilt)
  // Drawn a little larger than its hitbox (the glow and wings are soft edges).
  ctx.scale(1.3 * (1 + stretch), 1.3 * (1 - stretch))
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
    ctx.fillStyle = C.wing
    ctx.fill()
    ctx.strokeStyle = C.wingEdge
    ctx.lineWidth = Math.max(1, 0.025 * u)
    ctx.stroke()
    ctx.restore()
  }

  // The lantern (abdomen) behind and below.
  const lx = -0.27 * u
  const ly = 0.08 * u
  if (!view.crashed) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const flicker = view.motion ? 0.9 + 0.1 * Math.sin(view.time * 9) : 1
    glow(ctx, lx, ly, 0.7 * u * flicker, 'rgba(230, 244, 106, 0.75)', 'rgba(230, 244, 106, 0.25)')
    ctx.restore()
  }
  ctx.beginPath()
  ctx.ellipse(lx, ly, 0.19 * u, 0.16 * u, 0.25, 0, TAU)
  ctx.fillStyle = view.crashed ? '#8a7a4a' : C.lantern
  ctx.fill()
  ctx.strokeStyle = C.ink
  ctx.lineWidth = ink
  ctx.stroke()
  if (!view.crashed) {
    ctx.fillStyle = C.lanternCore
    ctx.beginPath()
    ctx.ellipse(lx - 0.03 * u, ly - 0.02 * u, 0.09 * u, 0.07 * u, 0.25, 0, TAU)
    ctx.fill()
  }

  // Body: a round head-body with a light edge.
  const body = ctx.createRadialGradient(0.02 * u, -0.08 * u, 0.02 * u, 0, 0, 0.3 * u)
  body.addColorStop(0, C.bodyLit)
  body.addColorStop(1, C.body)
  ctx.fillStyle = body
  ctx.beginPath()
  ctx.arc(0.04 * u, 0, 0.26 * u, 0, TAU)
  ctx.fill()
  ctx.strokeStyle = C.ink
  ctx.lineWidth = ink
  ctx.stroke()

  // Antennae with glowing tips.
  ctx.lineCap = 'round'
  for (const [dx, curl] of [[0.02, -1], [0.14, 1]] as const) {
    ctx.strokeStyle = C.ink
    ctx.lineWidth = Math.max(1, 0.035 * u)
    ctx.beginPath()
    ctx.moveTo(dx * u, -0.22 * u)
    ctx.quadraticCurveTo((dx + 0.02) * u, -0.42 * u, (dx + 0.12 + curl * 0.03) * u, -0.46 * u)
    ctx.stroke()
    ctx.fillStyle = view.crashed ? '#6b7a8c' : C.lanternCore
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
      ctx.strokeStyle = C.eye
      ctx.lineWidth = Math.max(1, 0.035 * u)
      const s = 0.045 * u
      ctx.beginPath()
      ctx.moveTo(cx - s, cy - s)
      ctx.lineTo(cx + s, cy + s)
      ctx.moveTo(cx + s, cy - s)
      ctx.lineTo(cx - s, cy + s)
      ctx.stroke()
    } else if (blink) {
      ctx.strokeStyle = C.eye
      ctx.lineWidth = Math.max(1, 0.03 * u)
      ctx.beginPath()
      ctx.moveTo(cx - 0.05 * u, cy)
      ctx.quadraticCurveTo(cx, cy + 0.03 * u, cx + 0.05 * u, cy)
      ctx.stroke()
    } else {
      ctx.fillStyle = C.eye
      ctx.beginPath()
      ctx.ellipse(cx, cy, 0.066 * u, 0.092 * u, 0, 0, TAU)
      ctx.fill()
      ctx.fillStyle = C.pupil
      ctx.beginPath()
      ctx.ellipse(cx + 0.018 * u, cy + look, 0.04 * u, 0.058 * u, 0, 0, TAU)
      ctx.fill()
      ctx.fillStyle = C.eye
      ctx.beginPath()
      ctx.arc(cx + 0.032 * u, cy - 0.032 * u + look, 0.016 * u, 0, TAU)
      ctx.fill()
    }
  }
  ctx.fillStyle = C.blush
  ctx.beginPath()
  ctx.ellipse(0.25 * u, 0.08 * u, 0.04 * u, 0.022 * u, 0, 0, TAU)
  ctx.fill()
  ctx.restore()
}

// ---------------------------------------------------------------------------
// Foreground

/** Dark leaves and grass in the very front (parallax 1.4), only over the walls. */
function drawFront(f: Frame, xs: number[], tops: number[], bottoms: number[]): void {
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
  ctx.fillStyle = C.front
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

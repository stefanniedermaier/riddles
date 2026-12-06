/**
 * Draws Cave Flyer onto a 2D canvas – one call per frame, no state of its own.
 *
 * Layers, back to front:
 *
 * 1. the sky of the biome (the field's CSS background, see FlyerField – it fades between the
 *    biomes with the blend this function returns),
 * 2. the biome's background layers (far, middle, fog, motes) – at a border both biomes draw
 *    theirs, fading out and in,
 * 3. obstacles (each in the look of its biome) and the walls in the blended palette,
 * 4. decoration on the walls (each biome's own, faded where they blend), cave mouths, wind,
 * 5. glow drops, the darkness of the dark flight, the firefly's light, its trail and the
 *    firefly itself,
 * 6. dark leaves in the very front and floating motes.
 *
 * Readability first: everything the firefly can touch is darker than the corridor and has a
 * pale rim, in every biome; decoration in the corridor is small. All decoration comes from the
 * same seeded hashes as the cave, so the world looks the same after a reload.
 */
import { BIOMES, biomeBlend, weightOf, type Biome, type Blend } from '../logic/biomes'
import { carriedOut, caveAt, corridorAt, dropsIn, holeDepthIn, holesAround, obstacleIn, SLOT, slotsAround, type Obstacle } from '../logic/cave'
import { CAVERN, cavernBack, cavernObstacle, cavernSurface } from './cavern'
import {
  drawDarkness,
  drawDrop,
  drawFirefly,
  drawFront,
  drawMotes,
  drawTrail,
  drawWall,
  glow,
  lanternAt,
  LIGHT,
  mixPalette,
  scaleOf,
  FIREFLY_AT,
  type Frame,
  type Palette,
  type SceneView,
} from './common'
import { FALLS, fallsBack, fallsObstacle, fallsSurface } from './falls'
import { FOREST, forestBack, forestObstacle, forestSurface } from './forest'
import { GROTTO, grottoBack, grottoObstacle, grottoSurface } from './grotto'
import { drawSnow, ICE, iceBack, iceObstacle, iceSurface } from './ice'
import { LAVA, lavaBack, lavaObstacle, lavaSurface } from './lava'
import { drawMouths } from './mouth'
import { drawWind } from './wind'

export { FIREFLY_AT, scaleOf, type SceneView }

interface BiomeArt {
  palette: Palette
  back: (f: Frame) => void
  surface: (f: Frame, weight: (wx: number) => number) => void
  obstacle: (f: Frame, obstacle: Obstacle) => void
}

const ART: Record<Biome, BiomeArt> = {
  grotto: { palette: GROTTO, back: grottoBack, surface: grottoSurface, obstacle: grottoObstacle },
  cavern: { palette: CAVERN, back: cavernBack, surface: cavernSurface, obstacle: cavernObstacle },
  falls: { palette: FALLS, back: fallsBack, surface: fallsSurface, obstacle: fallsObstacle },
  ice: { palette: ICE, back: iceBack, surface: iceSurface, obstacle: iceObstacle },
  lava: { palette: LAVA, back: lavaBack, surface: lavaSurface, obstacle: lavaObstacle },
  forest: { palette: FOREST, back: forestBack, surface: forestSurface, obstacle: forestObstacle },
}

/** Draws a frame; returns the biome blend in the middle of the view (for the sky behind). */
export function drawScene(ctx: CanvasRenderingContext2D, view: SceneView): Blend {
  const { width, height } = view
  const { u, top: oy } = scaleOf(width, height)
  const visible = width / u
  const left = view.x - visible * FIREFLY_AT
  const at = (wx: number) => biomeBlend(view.seed, wx, view.speed, view.world)
  const blend = at(left + visible / 2)
  const pal = blend.a === blend.b ? ART[blend.b].palette : mixPalette(`${blend.a}>${blend.b}`, ART[blend.a].palette, ART[blend.b].palette, blend.t)
  const f: Frame = {
    ctx,
    view,
    u,
    oy,
    left,
    visible,
    toX: (wx) => (wx - left) * u,
    toY: (wy) => oy + wy * u,
    pal,
    blend,
    fade: 1,
    lights: [],
    hazards: [],
    holes: holesAround(view.seed, left + visible / 2, visible / 2 + 2, view.speed, view.world),
  }

  // --- Background: the sky is CSS; the biomes' far layers fade into each other at a border.
  ctx.clearRect(0, 0, width, height)
  if (blend.a === blend.b) {
    ART[blend.b].back(f)
  } else {
    f.fade = 1 - blend.t
    ART[blend.a].back(f)
    f.fade = blend.t
    ART[blend.b].back(f)
    f.fade = 1
  }

  // --- Walls and obstacles. Obstacles first: the walls cover their bases.
  const step = Math.max(0.18, 5 / u)
  const xs: number[] = []
  const tops: number[] = []
  const bottoms: number[] = []
  // A current's hole: the wall curves away to the edge of the screen (and a little past it).
  const open = (wx: number, side: 1 | -1) => Math.max(0, ...f.holes.filter((h) => h.side === side).map((h) => holeDepthIn(h, wx)))
  for (let wx = left - step; wx <= left + visible + step; wx += step) {
    const { top, bottom } = caveAt(view.seed, wx, view.speed, view.world)
    xs.push(f.toX(wx))
    const t = f.toY(top)
    const b = f.toY(bottom)
    tops.push(t + (-0.6 * u - t) * open(wx, -1))
    bottoms.push(b + (height + 0.6 * u - b) * open(wx, 1))
  }
  const slots = slotsAround(left + visible / 2, visible / 2 + 2)
  for (const slot of slots) {
    const obstacle = obstacleIn(view.seed, slot, view.speed, view.world)
    // Obstacles never stand in a blend zone: the middle of their slot names their biome.
    if (obstacle) ART[at((slot + 0.5) * SLOT).b].obstacle(f, obstacle)
  }
  drawWall(f, xs, tops, 0)
  drawWall(f, xs, bottoms, height)

  // --- Decoration of every biome on screen, faded where two blend.
  const shown = new Set<Biome>()
  for (const wx of [left, left + visible / 2, left + visible]) {
    const b = at(wx)
    shown.add(b.a)
    shown.add(b.b)
  }
  ctx.save()
  clipHoles(f)
  for (const biome of BIOMES) {
    if (!shown.has(biome)) continue
    ART[biome].surface(f, shown.size === 1 ? () => 1 : (wx) => weightOf(at(wx), biome))
  }
  drawMouths(f)
  ctx.restore()
  drawWind(f)
  if (view.marker !== undefined) drawMarker(f, view.marker)

  // --- Glow drops.
  for (const slot of slots) {
    for (const drop of dropsIn(view.seed, slot, view.speed, view.world)) {
      if (view.taken.has(drop.id) || drop.x < left - 1 || drop.x > left + visible + 1) continue
      drawDrop(f, drop.x, drop.y, drop.id)
    }
  }

  if (view.coach) drawCoach(f, view.coach)

  // --- Dark flight: darkness outside the firefly's light, the light sources shine through.
  const fx = f.toX(view.x)
  const fy = f.toY(view.y)
  if (view.dark) drawDarkness(f, fx, fy, xs, tops, bottoms, slots)

  // --- The firefly: trail, light, body.
  if (view.motion && !view.crashed) drawTrail(f)
  if (!view.crashed) {
    // The light of the lantern (the abdomen), all round.
    const lantern = lanternAt(f, fx, fy)
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    glow(ctx, lantern.x, lantern.y, 3 * u, `rgba(${LIGHT}, 0.22)`, `rgba(${LIGHT}, 0.07)`)
    ctx.restore()
  }
  // Carried out through a hole: it is gone (FlyerField shows it being swept away).
  if (!view.crashed || carriedOut(view.seed, { x: view.x, y: view.y }, view.speed, view.world) === 0) drawFirefly(f, fx, fy)

  // --- Foreground.
  drawFront(f, xs, tops, bottoms)
  // Floating motes in front – in the ice cave, snowflakes falling instead.
  const snow = weightOf(blend, 'ice')
  f.fade = 1 - snow
  if (snow < 1) drawMotes(f, 1.25, 0.07)
  f.fade = snow
  if (snow > 0) drawSnow(f, 1.25, 0.09, 0.9)
  f.fade = 1
  return blend
}

/**
 * The tutorial's mark: a steady rounded outline in the mark colour, on a dark line so it stands
 * out against the pale rims and the drops' glow alike.
 */
function drawCoach(f: Frame, area: NonNullable<SceneView['coach']>): void {
  const { ctx, u } = f
  const x = f.toX(area.x)
  const y = f.toY(area.y)
  const w = area.w * u
  const h = area.h * u
  const r = Math.min(0.3 * u, w / 2, h / 2)
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)'
  ctx.lineWidth = Math.max(5, 0.13 * u)
  ctx.stroke()
  ctx.strokeStyle = area.color
  ctx.lineWidth = Math.max(2.5, 0.07 * u)
  ctx.stroke()
  ctx.restore()
}

/** Leaves out the holes (and the corridor's half next to them): no moss or grass over the void. */
function clipHoles(f: Frame): void {
  if (f.holes.length === 0) return
  const { ctx, u, view } = f
  const clip = new Path2D()
  clip.rect(-u, -u, view.width + 2 * u, view.height + 2 * u)
  for (const hole of f.holes) {
    const mid = caveAt(view.seed, (hole.from + hole.to) / 2, view.speed, view.world)
    const centre = f.toY((Math.max(mid.top, 0) + mid.bottom) / 2)
    const x0 = f.toX(hole.from + 0.15)
    const x1 = f.toX(hole.to - 0.15)
    if (hole.side > 0) clip.rect(x0, centre, x1 - x0, view.height + u - centre)
    else clip.rect(x0, -u, x1 - x0, centre + u)
  }
  ctx.clip(clip, 'evenodd')
}

/** Where a friend crashed on a shared grotto: a dashed line across the corridor and a little flag. */
function drawMarker(f: Frame, x: number): void {
  if (x < f.left - 1 || x > f.left + f.visible + 1) return
  const { ctx, u, view } = f
  const { top, bottom } = corridorAt(view.seed, x, view.speed, view.world)
  const sx = f.toX(x)
  ctx.save()
  ctx.strokeStyle = 'rgba(255, 236, 150, 0.85)'
  ctx.lineWidth = Math.max(1.5, 0.05 * u)
  ctx.setLineDash([0.18 * u, 0.14 * u])
  ctx.beginPath()
  ctx.moveTo(sx, f.toY(top))
  ctx.lineTo(sx, f.toY(bottom))
  ctx.stroke()
  ctx.setLineDash([])
  // The flag on top of the line.
  const fy = f.toY(top + 0.1)
  ctx.fillStyle = '#ffd86b'
  ctx.strokeStyle = '#3a2a00'
  ctx.lineWidth = Math.max(1, 0.03 * u)
  ctx.beginPath()
  ctx.moveTo(sx, fy)
  ctx.lineTo(sx + 0.5 * u, fy + 0.16 * u)
  ctx.lineTo(sx, fy + 0.32 * u)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

/**
 * Drawing Tilt Maze on a canvas: a wooden box with raised walls, holes, flags and a steel ball.
 *
 * The box itself (frame, floor, walls, holes, start mark) never changes during a game, so it
 * is drawn once into a cached canvas per maze, size and theme; a frame only copies it and adds
 * what moves: the goal's glowing ring, the flags, the ball and the touch stick.
 *
 * Board coordinates: world units (cell = 1) scaled by `u`, with a frame of `FRAME` cells.
 */
import { centreOf } from './logic/maze'
import { EAST, NORTH, SOUTH, WEST, type Maze } from './logic/types'
import { HOLE_R, WALL } from './logic/physics'

/** Width of the box's frame around the maze (cells). */
const FRAME = 0.42

export interface BoardScale {
  /** CSS px per cell. */
  u: number
  /** Top left corner of the maze (inside the frame), CSS px. */
  ox: number
  oy: number
}

/** The board's aspect: width / height, frame included. */
export const aspectOf = (maze: Pick<Maze, 'cols' | 'rows'>): number => (maze.cols + 2 * FRAME) / (maze.rows + 2 * FRAME)

export function scaleOf(maze: Pick<Maze, 'cols' | 'rows'>, width: number): BoardScale {
  const u = width / (maze.cols + 2 * FRAME)
  return { u, ox: FRAME * u, oy: FRAME * u }
}

export interface Palette {
  frameLight: string
  frameDark: string
  floorLight: string
  floorDark: string
  grain: string
  wall: string
  wallTop: string
  wallShadow: string
  hole: string
  holeRim: string
  goal: string
  goalLight: string
  goalDeep: string
  goalStar: string
  flag: string
  flagReached: string
  pole: string
  start: string
}

export const PALETTES: Record<'light' | 'dark', Palette> = {
  light: {
    frameLight: '#8a5a2e',
    frameDark: '#5b3618',
    floorLight: '#e6c491',
    floorDark: '#cfa269',
    grain: 'rgba(120, 72, 30, 0.13)',
    wall: '#7b4a22',
    wallTop: '#a9763f',
    wallShadow: 'rgba(60, 30, 5, 0.32)',
    hole: '#120b06',
    holeRim: 'rgba(255, 240, 210, 0.55)',
    goal: '#ffcf3f',
    goalLight: '#fff1b0',
    goalDeep: '#b07a00',
    goalStar: '#8a4b00',
    flag: '#d8433a',
    flagReached: '#2f9e44',
    pole: '#3b2412',
    start: 'rgba(90, 50, 15, 0.45)',
  },
  dark: {
    frameLight: '#4a2f19',
    frameDark: '#24150a',
    floorLight: '#6f4d30',
    floorDark: '#583a22',
    grain: 'rgba(20, 10, 2, 0.22)',
    wall: '#c99a5f',
    wallTop: '#f1d39f',
    wallShadow: 'rgba(0, 0, 0, 0.55)',
    hole: '#050302',
    holeRim: 'rgba(255, 220, 170, 0.5)',
    goal: '#ffd75e',
    goalLight: '#fff3c4',
    goalDeep: '#b8860b',
    goalStar: '#7a3f00',
    flag: '#ff6b5e',
    flagReached: '#5fd27a',
    pole: '#e8d2b0',
    start: 'rgba(255, 225, 180, 0.35)',
  },
}

export interface BoardView {
  maze: Maze
  /** Seed of the maze: wood grain follows it, so it stays put across frames. */
  seed: number
  /** CSS px. */
  width: number
  height: number
  dpr: number
  theme: 'light' | 'dark'
  ball: { x: number; y: number }
  /** 0 = rolling, up to 1 = gone into the hole at `hole`. */
  falling: number
  hole: { x: number; y: number }
  /** Index of the last checkpoint reached (−1 = none). */
  checkpoint: number
  /** Seconds (animations). */
  time: number
  /** Seconds since the goal was reached, or `null`. */
  won: number | null
  motion: boolean
  /** The touch stick: where the finger went down and where it is (CSS px on the board). */
  stick: { x: number; y: number; dx: number; dy: number } | null
  /** The tutorial's mark: cells outlined in its colour (plan 28). */
  coach?: { cells: readonly number[]; color: string }
}

type Ctx = CanvasRenderingContext2D

/** A tiny deterministic hash (wood grain). */
function noise(seed: number, i: number): number {
  let h = (seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function grain(ctx: Ctx, seed: number, x: number, y: number, w: number, h: number, color: string, spacing: number): void {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.strokeStyle = color
  const lines = Math.ceil(h / spacing) + 2
  for (let i = 0; i < lines; i++) {
    const base = y + (i + noise(seed, i) * 0.6) * spacing
    const amp = spacing * (0.15 + noise(seed, i + 500) * 0.35)
    const freq = 0.004 + noise(seed, i + 900) * 0.01
    const phase = noise(seed, i + 1300) * 10
    ctx.lineWidth = 0.6 + noise(seed, i + 1700) * 1.2
    ctx.beginPath()
    for (let px = x; px <= x + w + 8; px += 8) {
      const py = base + Math.sin(px * freq + phase) * amp + Math.sin(px * freq * 3.1 + phase) * amp * 0.3
      if (px === x) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
  }
  ctx.restore()
}

/** The wall segments of a maze, each once (north and west sides, plus the outer east/south). */
function segments(maze: Maze): [number, number, number, number][] {
  const result: [number, number, number, number][] = []
  for (let cell = 0; cell < maze.cols * maze.rows; cell++) {
    const c = cell % maze.cols
    const r = Math.floor(cell / maze.cols)
    const w = maze.walls[cell]!
    if (w & NORTH) result.push([c, r, c + 1, r])
    if (w & WEST) result.push([c, r, c, r + 1])
    if (r === maze.rows - 1 && w & SOUTH) result.push([c, r + 1, c + 1, r + 1])
    if (c === maze.cols - 1 && w & EAST) result.push([c + 1, r, c + 1, r + 1])
  }
  return result
}

function drawHole(ctx: Ctx, x: number, y: number, radius: number, p: Palette): void {
  const g = ctx.createRadialGradient(x - radius * 0.25, y - radius * 0.3, radius * 0.1, x, y, radius)
  g.addColorStop(0, p.hole)
  g.addColorStop(0.75, p.hole)
  g.addColorStop(1, 'rgba(0, 0, 0, 0.55)')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
  // A lit lower rim and a shaded upper one: the hole is a dip.
  ctx.lineWidth = Math.max(1, radius * 0.12)
  ctx.strokeStyle = p.holeRim
  ctx.beginPath()
  ctx.arc(x, y, radius, Math.PI * 0.1, Math.PI * 0.9)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)'
  ctx.beginPath()
  ctx.arc(x, y, radius, Math.PI * 1.1, Math.PI * 1.9)
  ctx.stroke()
}

/** A five-pointed star around (x, y). */
function star(ctx: Ctx, x: number, y: number, outer: number, inner: number): void {
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
  }
  ctx.closePath()
}

/**
 * The goal: a golden cup with a star, unlike the black holes at a glance (colour, rim, shape
 * inside), also for colour-blind players (bright vs. dark, star vs. plain).
 */
function drawGoal(ctx: Ctx, x: number, y: number, u: number, p: Palette): void {
  const r = u * 0.4
  // Raised golden rim.
  const rim = ctx.createLinearGradient(x - r, y - r, x + r, y + r)
  rim.addColorStop(0, p.goalLight)
  rim.addColorStop(1, p.goalDeep)
  ctx.fillStyle = rim
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(60, 30, 0, 0.55)'
  ctx.lineWidth = Math.max(1, u * 0.03)
  ctx.stroke()
  // The bowl: shaded on the upper side, lit below (a dip, like the holes, but golden).
  const inner = r * 0.74
  const bowl = ctx.createRadialGradient(x, y + inner * 0.35, inner * 0.1, x, y, inner)
  bowl.addColorStop(0, p.goalLight)
  bowl.addColorStop(0.7, p.goal)
  bowl.addColorStop(1, p.goalDeep)
  ctx.fillStyle = bowl
  ctx.beginPath()
  ctx.arc(x, y, inner, 0, Math.PI * 2)
  ctx.fill()
  // Star.
  ctx.fillStyle = p.goalStar
  star(ctx, x, y + inner * 0.04, inner * 0.62, inner * 0.26)
  ctx.fill()
}

/** Draws the unchanging box: frame, floor with grain, start mark, holes, walls and the goal cup. */
export function drawBox(ctx: Ctx, view: Pick<BoardView, 'maze' | 'seed' | 'width' | 'height' | 'theme'>): void {
  const { maze, width, height } = view
  const p = PALETTES[view.theme]
  const { u, ox, oy } = scaleOf(maze, width)
  const mw = maze.cols * u
  const mh = maze.rows * u

  ctx.clearRect(0, 0, width, height)
  // Frame.
  const frame = ctx.createLinearGradient(0, 0, width, height)
  frame.addColorStop(0, p.frameLight)
  frame.addColorStop(1, p.frameDark)
  ctx.fillStyle = frame
  roundRect(ctx, 0, 0, width, height, u * 0.35)
  ctx.fill()
  grain(ctx, view.seed + 7, 0, 0, width, height, 'rgba(0, 0, 0, 0.12)', u * 0.22)
  // Inner bevel of the frame.
  ctx.strokeStyle = 'rgba(255, 230, 190, 0.25)'
  ctx.lineWidth = Math.max(1, u * 0.04)
  roundRect(ctx, u * 0.06, u * 0.06, width - u * 0.12, height - u * 0.12, u * 0.3)
  ctx.stroke()

  // Floor.
  const floor = ctx.createLinearGradient(ox, oy, ox, oy + mh)
  floor.addColorStop(0, p.floorLight)
  floor.addColorStop(1, p.floorDark)
  ctx.fillStyle = floor
  ctx.fillRect(ox, oy, mw, mh)
  grain(ctx, view.seed, ox, oy, mw, mh, p.grain, u * 0.18)
  // The floor lies lower than the frame: shadow along its top and left edge.
  const shade = ctx.createLinearGradient(ox, oy, ox, oy + u * 0.35)
  shade.addColorStop(0, 'rgba(0, 0, 0, 0.28)')
  shade.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = shade
  ctx.fillRect(ox, oy, mw, u * 0.35)

  // Start: an engraved ring.
  const start = centreOf(maze, maze.start)
  ctx.strokeStyle = p.start
  ctx.lineWidth = Math.max(1, u * 0.05)
  ctx.beginPath()
  ctx.arc(ox + start.x * u, oy + start.y * u, u * 0.34, 0, Math.PI * 2)
  ctx.stroke()

  // Holes.
  const holeR = (HOLE_R + 0.11) * u
  for (const cell of maze.holes) {
    const h = centreOf(maze, cell)
    drawHole(ctx, ox + h.x * u, oy + h.y * u, holeR, p)
  }

  // Walls: shadow, body, lit top edge.
  const walls = segments(maze)
  const thick = Math.max(2, WALL * 2 * u)
  ctx.lineCap = 'round'
  const stroke = (color: string, width: number, dx: number, dy: number) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    for (const [ax, ay, bx, by] of walls) {
      ctx.moveTo(ox + ax * u + dx, oy + ay * u + dy)
      ctx.lineTo(ox + bx * u + dx, oy + by * u + dy)
    }
    ctx.stroke()
  }
  stroke(p.wallShadow, thick * 1.5, u * 0.05, u * 0.08)
  // The goal cup over the walls' shadow: the shadow reaches about 0.36 cells from a cell's
  // centre and would cut the cup's rim (radius 0.4) off at the top and on the left. The walls
  // themselves start 0.44 from the centre, so they never touch it.
  const goal = centreOf(maze, maze.goal)
  drawGoal(ctx, ox + goal.x * u, oy + goal.y * u, u, p)
  stroke(p.wall, thick, 0, 0)
  stroke(p.wallTop, Math.max(1, thick * 0.35), -thick * 0.18, -thick * 0.18)
}

function drawFlag(ctx: Ctx, x: number, y: number, u: number, color: string, pole: string): void {
  ctx.strokeStyle = pole
  ctx.lineWidth = Math.max(1, u * 0.05)
  ctx.beginPath()
  ctx.moveTo(x - u * 0.12, y + u * 0.22)
  ctx.lineTo(x - u * 0.12, y - u * 0.3)
  ctx.stroke()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(x - u * 0.1, y - u * 0.3)
  ctx.lineTo(x + u * 0.24, y - u * 0.18)
  ctx.lineTo(x - u * 0.1, y - u * 0.05)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
  ctx.beginPath()
  ctx.ellipse(x - u * 0.1, y + u * 0.23, u * 0.12, u * 0.04, 0, 0, Math.PI * 2)
  ctx.fill()
}

function drawBall(ctx: Ctx, x: number, y: number, r: number, falling: number, u: number): void {
  const scale = 1 - falling * 0.55
  const radius = r * scale
  // Shadow on the floor (gone while falling into the hole).
  if (falling === 0) {
    ctx.fillStyle = 'rgba(30, 15, 0, 0.3)'
    ctx.beginPath()
    ctx.ellipse(x + u * 0.07, y + u * 0.1, radius * 1.02, radius * 0.92, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  const g = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.4, radius * 0.08, x, y, radius)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(0.25, '#dfe5ea')
  g.addColorStop(0.65, '#8a96a3')
  g.addColorStop(1, '#3a434d')
  ctx.fillStyle = g
  ctx.globalAlpha = 1 - falling * 0.6
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
  // The room reflected in the steel: a soft band and a crisp highlight.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'
  ctx.beginPath()
  ctx.ellipse(x + radius * 0.15, y + radius * 0.45, radius * 0.5, radius * 0.18, -0.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(x - radius * 0.38, y - radius * 0.42, radius * 0.16, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.strokeStyle = 'rgba(20, 24, 30, 0.55)'
  ctx.lineWidth = Math.max(1, radius * 0.06)
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.stroke()
}

/**
 * The tutorial's mark: a steady ring around each marked cell, in the mark colour on a dark
 * line – outside the goal's own golden glow, and clear on the light and the dark wood alike.
 */
function drawCoach(ctx: Ctx, maze: Maze, u: number, ox: number, oy: number, coach: NonNullable<BoardView['coach']>): void {
  ctx.save()
  for (const cell of coach.cells) {
    const c = centreOf(maze, cell)
    ctx.beginPath()
    ctx.arc(ox + c.x * u, oy + c.y * u, 0.66 * u, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)'
    ctx.lineWidth = Math.max(5, 0.12 * u)
    ctx.stroke()
    ctx.strokeStyle = coach.color
    ctx.lineWidth = Math.max(3, 0.065 * u)
    ctx.stroke()
  }
  ctx.restore()
}

/** Draws a frame: the cached box plus everything that moves. */
export function drawFrame(ctx: Ctx, box: CanvasImageSource | null, view: BoardView): void {
  const { maze, width } = view
  const p = PALETTES[view.theme]
  const { u, ox, oy } = scaleOf(maze, width)
  ctx.clearRect(0, 0, view.width, view.height)
  if (box) ctx.drawImage(box, 0, 0, view.width, view.height)
  else drawBox(ctx, view)

  // Goal: a glowing ring (pulsing with motion).
  const goal = centreOf(maze, maze.goal)
  const gx = ox + goal.x * u
  const gy = oy + goal.y * u
  const pulse = view.motion ? 0.5 + 0.5 * Math.sin(view.time * 3.2) : 0.6
  ctx.strokeStyle = p.goal
  ctx.globalAlpha = 0.55 + pulse * 0.45
  ctx.lineWidth = Math.max(2, u * 0.08)
  ctx.beginPath()
  ctx.arc(gx, gy, u * (0.44 + pulse * 0.04), 0, Math.PI * 2)
  ctx.stroke()
  ctx.globalAlpha = 0.25 * pulse
  ctx.lineWidth = Math.max(3, u * 0.16)
  ctx.beginPath()
  ctx.arc(gx, gy, u * 0.5, 0, Math.PI * 2)
  ctx.stroke()
  ctx.globalAlpha = 1

  // Flags: red until reached, then green.
  maze.checkpoints.forEach((cell, index) => {
    const c = centreOf(maze, cell)
    drawFlag(ctx, ox + c.x * u + u * 0.18, oy + c.y * u, u, index <= view.checkpoint ? p.flagReached : p.flag, p.pole)
  })

  if (view.coach) drawCoach(ctx, maze, u, ox, oy, view.coach)

  // The ball (sliding into the hole while it falls).
  const f = view.falling
  const bx = view.ball.x + (view.hole.x - view.ball.x) * Math.min(1, f * 2)
  const by = view.ball.y + (view.hole.y - view.ball.y) * Math.min(1, f * 2)
  if (f < 1) drawBall(ctx, ox + bx * u, oy + by * u, maze.ball * u, f, u)

  // Goal reached: rings spreading from the goal.
  if (view.won !== null && view.motion && view.won < 1.2) {
    for (let k = 0; k < 3; k++) {
      const t = view.won - k * 0.18
      if (t <= 0 || t > 0.8) continue
      ctx.strokeStyle = p.goal
      ctx.globalAlpha = 1 - t / 0.8
      ctx.lineWidth = Math.max(2, u * 0.07)
      ctx.beginPath()
      ctx.arc(gx, gy, u * (0.4 + t * 1.6), 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }

  // Touch stick: a ring where the finger went down, a knob where it is.
  if (view.stick) {
    const { x, y, dx, dy } = view.stick
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(x, y, STICK_PX, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
    ctx.beginPath()
    ctx.arc(x + dx, y + dy, 14, 0, Math.PI * 2)
    ctx.fill()
  }
}

/** A finger this far from where it went down is full tilt (CSS px). */
export const STICK_PX = 56

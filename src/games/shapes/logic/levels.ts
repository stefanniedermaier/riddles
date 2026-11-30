import { createRng, hashSeed, type Rng } from '@/core/rng'

import { SHAPE_TEMPLATES, findTemplate, templateGeometry } from './shapes'
import {
  BELT,
  CLASSIC,
  cellCount,
  emptyField,
  exitCells,
  fieldCounts,
  isPlayable,
  playableCells,
  type Field,
  type Geometry,
} from './types'

export type LevelGoal =
  | { type: 'score'; target: number }
  | { type: 'collect'; kind: number; count: number }
  | { type: 'specials'; count: number }
  | { type: 'targets'; count: number }
  | { type: 'crates'; count: number }
  | { type: 'chains'; count: number }
  | { type: 'items'; count: number }
  | { type: 'pots'; count: number }
  | { type: 'weeds'; count: number }
  | { type: 'hives'; count: number }

export type Feature =
  | 'targets'
  | 'chains'
  | 'crates'
  | 'items'
  | 'frost'
  | 'pots'
  | 'weeds'
  | 'hives'
  | 'belts'

/** Obstacles of a level at its start. */
interface LevelLayout {
  /** Crate hit points per cell (0 = none). */
  crates: number[]
  /** Target layers (1 = garden bed, 2 = frost bed). */
  targets: number[]
  /** 1 = chained piece. */
  chains: number[]
  /** Flower pot: kind + 1. */
  pots: number[]
  /** 1 = weeds. */
  weeds: number[]
  /** Beehive: hits to fill it. */
  hives: number[]
  /** Conveyor belt direction. */
  belts: number[]
  /** Total number of drop items to bring down. */
  items: number
  /** Cells that hold a drop item at the start. */
  itemStart: number[]
  /** Maximum number of drop items on the board at the same time. */
  maxItems: number
}

export interface LevelDef {
  level: number
  /** Seed for the starting board – a level always starts with the same board. */
  seed: number
  /** Board shape. */
  geo: Geometry
  /** Template of the board shape (`classic` = full 8×8). */
  shape: string
  /** Number of piece kinds in play. */
  kinds: number
  /** Move limit. */
  moves: number
  /** Bonus points per unused move when the level is completed. */
  moveBonus: number
  goals: LevelGoal[]
  features: Feature[]
  layout: LevelLayout
}

/** Progress towards goals that are not visible on the field itself. */
export interface LevelProgress {
  /** Cleared pieces per kind. */
  collected: number[]
  specials: number
  /** Drop items brought to the bottom. */
  items: number
}

/** First level of each obstacle type (that level introduces it on its own, on an 8×8 board). */
export const FEATURE_START: Record<Feature, number> = {
  targets: 3,
  chains: 5,
  crates: 7,
  items: 9,
  frost: 11,
  pots: 14,
  weeds: 17,
  hives: 20,
  belts: 24,
}
/** First level with a shaped board. */
export const SHAPES_START = 4
/** Goal features (belts are a modifier that is added to them). */
const FEATURES: Feature[] = ['targets', 'chains', 'crates', 'items', 'frost', 'pots', 'weeds', 'hives']

/**
 * Average points and cleared pieces per kind that a casual player makes per move on the
 * classic board. Measured with a bot that plays half of its moves greedily and half randomly
 * (see docs/games/shapes.md). Fewer kinds mean more cascades and therefore more points.
 */
const POINTS_PER_MOVE = { 5: 220, 6: 145 } as const
const CLEARED_PER_KIND_PER_MOVE = { 5: 1.8, 6: 1.2 } as const

/**
 * Moves a casual player needs per obstacle unit (tuned with the same bot, see
 * `__tests__/levels.tuning.test.ts`).
 */
const MOVES_PER = {
  target: 1.9,
  chain: 3.1,
  crateHit: 0.9,
  item: 8.5,
  frost: 2.6,
  pot: 5.5,
  weed: 3,
  hiveHit: 2.4,
} as const
/** Fixed extra moves per obstacle type in a level (getting started, unlucky boards). */
const MOVES_BASE: Record<Feature, number> = {
  targets: 3,
  chains: 5,
  crates: 6,
  items: 5,
  frost: 3,
  pots: 5,
  weeds: 6,
  hives: 4,
  belts: 0,
}
/** Obstacles at a horizontal edge (board edge or next to a void) see fewer matches. */
const EDGE_WEIGHT = 1.4

const roundTo = (value: number, step: number) => Math.max(step, Math.round(value / step) * step)
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function emptyLayout(cells: number): LevelLayout {
  const zeros = () => new Array<number>(cells).fill(0)
  return {
    crates: zeros(),
    targets: zeros(),
    chains: zeros(),
    pots: zeros(),
    weeds: zeros(),
    hives: zeros(),
    belts: zeros(),
    items: 0,
    itemStart: [],
    maxItems: 0,
  }
}

/** Board shape of a level: classic for intro levels, otherwise often a template. */
function pickShape(rng: Rng, level: number, intro: boolean): { geo: Geometry; shape: string } {
  const classic = { geo: CLASSIC, shape: 'classic' }
  if (level < SHAPES_START || intro) return classic
  if (level === SHAPES_START) {
    // The first shaped board clearly is one (not just another rectangle).
    const gentle = SHAPE_TEMPLATES.filter((template) => template.gentle && template.rows.join('').includes('.'))
    const template = rng.pick(gentle)
    return { geo: templateGeometry(template), shape: template.id }
  }
  const chance = level >= 30 ? 0.65 : 0.5
  if (!rng.chance(chance)) return classic
  const pool = SHAPE_TEMPLATES.filter((template) => level >= 10 || template.gentle)
  const template = rng.pick(pool)
  const flipped = template.flip === true && rng.chance(0.5)
  return { geo: templateGeometry(template, flipped), shape: template.id + (flipped ? '-flip' : '') }
}

interface Placement {
  geo: Geometry
  occupied: Set<number>
  /** Exit cells (lowest playable cell of every column). */
  exits: Set<number>
  perColumn: number[]
  /** Obstacles on edge cells placed by the current call. */
  edgeCount: number
}

/**
 * Places `count` mirrored obstacles (cell and its horizontal mirror; the middle column of an
 * odd width mirrors onto itself) in rows `minRow`…`maxRow` on free playable cells. Returns the
 * cells used, mirrored pairs next to each other.
 */
function placeMirrored(
  rng: Rng,
  place: Placement,
  count: number,
  minRow: number,
  maxRow: number,
  maxPerColumn: number,
  allowExits = false,
  /** Limit for edge cells (board edge or next to a void at the left or right). */
  maxPerEdge = maxPerColumn,
): number[][] {
  const { geo, occupied, exits, perColumn } = place
  place.edgeCount = 0
  const candidates: [number, number][] = []
  for (let row = minRow; row <= maxRow; row++) {
    for (let col = 0; col < Math.ceil(geo.width / 2); col++) candidates.push([row, col])
  }
  rng.shuffle(candidates)
  const used: number[][] = []
  let placed = 0
  for (const [row, col] of candidates) {
    if (placed >= count) break
    const mirror = geo.width - 1 - col
    const a = row * geo.width + col
    const b = row * geo.width + mirror
    const cells = a === b ? [a] : [a, b]
    if (cells.some((cell) => !isPlayable(geo, cell) || occupied.has(cell))) continue
    if (!allowExits && cells.some((cell) => exits.has(cell))) continue
    if (cells.some((cell) => perColumn[cell % geo.width]! >= maxPerColumn)) continue
    const edge = (cell: number) =>
      cell % geo.width === 0 ||
      cell % geo.width === geo.width - 1 ||
      !isPlayable(geo, cell - 1) ||
      !isPlayable(geo, cell + 1)
    if (cells.some(edge) && place.edgeCount + cells.filter(edge).length > maxPerEdge * 2) continue
    place.edgeCount += cells.filter(edge).length
    used.push(cells)
    placed += cells.length
    for (const cell of cells) {
      occupied.add(cell)
      perColumn[cell % geo.width]!++
    }
  }
  return used
}

/**
 * Conveyor belt loops: one loop centred on the board or two mirrored loops (the right one
 * running the other way round). Each loop is the border of a rectangle of free playable cells
 * that are no exit cells.
 */
function placeBelts(rng: Rng, place: Placement, belts: number[]): void {
  const { geo, occupied, exits } = place
  const free = (cell: number) => isPlayable(geo, cell) && !occupied.has(cell) && !exits.has(cell)
  const loopCells = (r0: number, c0: number, w: number, h: number, clockwise: boolean) => {
    const path: [number, number][] = []
    for (let c = c0; c < c0 + w - 1; c++) path.push([r0, c])
    for (let r = r0; r < r0 + h - 1; r++) path.push([r, c0 + w - 1])
    for (let c = c0 + w - 1; c > c0; c--) path.push([r0 + h - 1, c])
    for (let r = r0 + h - 1; r > r0; r--) path.push([r, c0])
    const cells = path.map(([r, c]) => r * geo.width + c)
    const dirs = new Map<number, number>()
    cells.forEach((cell, i) => {
      const next = clockwise ? cells[(i + 1) % cells.length]! : cells[(i - 1 + cells.length) % cells.length]!
      const dir =
        next === cell - geo.width
          ? BELT.up
          : next === cell + 1
            ? BELT.right
            : next === cell + geo.width
              ? BELT.down
              : BELT.left
      dirs.set(cell, dir)
    })
    return dirs
  }
  type Option = Map<number, number>[]
  const options: Option[] = []
  const clockwise = rng.chance(0.5)
  for (let h = 2; h <= 3; h++) {
    for (let r0 = 1; r0 + h <= geo.height - 1; r0++) {
      // Centred loops.
      for (let w = 2; w <= 4; w++) {
        if ((geo.width - w) % 2 !== 0) continue
        const loop = loopCells(r0, (geo.width - w) / 2, w, h, clockwise)
        if ([...loop.keys()].every(free)) options.push([loop])
      }
      // Two mirrored loops.
      for (let w = 2; w <= 3; w++) {
        for (let c0 = 0; c0 + w <= Math.floor(geo.width / 2); c0++) {
          const left = loopCells(r0, c0, w, h, clockwise)
          const right = loopCells(r0, geo.width - c0 - w, w, h, !clockwise)
          if ([...left.keys(), ...right.keys()].every(free)) options.push([left, right])
        }
      }
    }
  }
  if (options.length === 0) return
  for (const loop of rng.pick(options)) {
    for (const [cell, dir] of loop) {
      belts[cell] = dir
      occupied.add(cell)
    }
  }
}

/** Deterministic definition of level `n` (1-based). Levels never end. */
export function getLevel(n: number): LevelDef {
  const level = Math.max(1, Math.floor(n))
  const seed = hashSeed('shapes-level', level)
  const rng = createRng(seed)
  const kinds = level <= 5 ? 5 : 6
  // Difficulty ramps from ~50 % to 90 % of what a casual player achieves, with a slight wobble.
  const ramp = Math.min(0.9, 0.5 + level * 0.012) + (rng.next() - 0.5) * 0.06

  // --- Which obstacles? ----------------------------------------------------------------
  const intro = (Object.keys(FEATURE_START) as Feature[]).find(
    (feature) => FEATURE_START[feature] === level,
  )
  let features: Feature[] = []
  if (intro === 'belts') features = ['targets', 'belts']
  else if (intro) features = [intro]
  else if (level >= FEATURE_START.targets && !rng.chance(0.2)) {
    const unlocked = FEATURES.filter((feature) => FEATURE_START[feature] <= level)
    const count = level >= 12 && rng.chance(0.4) ? 2 : 1
    features = rng.shuffle(unlocked.slice()).slice(0, Math.min(count, unlocked.length))
    if (level > FEATURE_START.belts + 1 && rng.chance(0.25)) features.push('belts')
  }
  features.sort((x, y) => Object.keys(FEATURE_START).indexOf(x) - Object.keys(FEATURE_START).indexOf(y))
  const goalFeatures = features.filter((feature) => feature !== 'belts')

  const { geo, shape } = pickShape(rng, level, intro !== undefined)
  // Shaped boards: fewer cells, narrow parts and holes mean fewer matches and cascades.
  // The factors were measured with a bot playing for points; a player chasing goals on an
  // unfamiliar shape gets a little less, hence 0.9.
  const template = findTemplate(shape)
  const scoreFactor = template ? (template.score ?? 1) * 0.9 : 1
  const pace = template ? (template.pace ?? 1) * 0.9 : 1
  const perMoveScore = POINTS_PER_MOVE[kinds] * ramp * scoreFactor

  const goals: LevelGoal[] = []
  let layout = emptyLayout(cellCount(geo))
  let moves: number

  if (goalFeatures.length === 0) {
    moves = Math.max(18, 30 - Math.floor((level - 1) / 3))
    goals.push({ type: 'score', target: roundTo(moves * perMoveScore, 100) })
    const perKind = moves * CLEARED_PER_KIND_PER_MOVE[kinds] * ramp * pace
    const kindOrder = rng.shuffle(Array.from({ length: kinds }, (_, i) => i))
    if (level >= 2) {
      goals.push({ type: 'collect', kind: kindOrder[0]!, count: Math.round(perKind * 0.85) })
    }
    if (level >= 4 && level % 3 === 1) {
      // Specials need room: cramped shapes ask for fewer.
      const specials = Math.min(3, 1 + Math.floor(level / 15))
      goals.push({ type: 'specials', count: Math.max(1, Math.round(specials * Math.min(1, scoreFactor * 1.4))) })
    } else if (level >= 8 && rng.chance(0.5)) {
      goals.push({ type: 'collect', kind: kindOrder[1]!, count: Math.round(perKind * 0.7) })
    }
  } else {
    // Generous at first, tighter later (from 1.5× to 1.2× of a casual player's need).
    // Levels introducing an obstacle type are extra friendly.
    const slack = (1.5 - 0.3 * clamp((level - 3) / 40, 0, 1)) * (intro ? 1.3 : 1)
    // Obstacles must fit into the move limit: a layout that would need more moves is built
    // again with fewer obstacles (deterministically, from its own seed per attempt).
    // If even the smallest amounts do not fit, the attempt needing the fewest moves is used.
    let built: { layout: LevelLayout; goals: LevelGoal[]; need: number } | null = null
    for (let attempt = 0; attempt < 6; attempt++) {
      const layoutRng = createRng(hashSeed('shapes-layout', level, attempt))
      const next = buildObstacles(layoutRng, level, kinds, geo, features, 0.8 ** attempt, pace)
      if (!built || next.need < built.need) built = next
      if (built.need * slack <= MAX_MOVES) break
    }
    layout = built!.layout
    goals.push(...built!.goals)
    moves = clamp(Math.round(built!.need * slack), 12, MAX_MOVES)
  }

  return {
    level,
    seed,
    geo,
    shape,
    kinds,
    moves,
    moveBonus: roundTo(perMoveScore * 1.2, 10),
    goals,
    features,
    layout,
  }
}

/** Most moves a level gives. */
const MAX_MOVES = 40

/**
 * Obstacle layout of an obstacle level, its goals and the moves a casual player needs for
 * them. `scale` shrinks the amounts (layouts that would not fit into the move limit).
 */
function buildObstacles(
  rng: Rng,
  level: number,
  kinds: number,
  geo: Geometry,
  features: Feature[],
  scale: number,
  pace: number,
): { layout: LevelLayout; goals: LevelGoal[]; need: number } {
  const cells = cellCount(geo)
  /** Share of the classic board's cells: smaller boards get fewer obstacles. */
  const area = playableCells(geo).length / 64
  const layout = emptyLayout(cells)
  const place: Placement = {
    geo,
    occupied: new Set<number>(),
    exits: new Set(exitCells(geo).filter((cell) => cell >= 0)),
    perColumn: new Array<number>(geo.width).fill(0),
    edgeCount: 0,
  }
  const growth = (feature: Feature) => clamp((level - FEATURE_START[feature]) / 30, 0, 1)
  // Levels combining two obstacle types get fewer of each.
  const goalFeatures = features.filter((feature) => feature !== 'belts')
  const share = (goalFeatures.length > 1 ? 0.55 : 1) * scale
  const amount = (min: number, extra: number, feature: Feature) =>
    Math.max(2, Math.round(((min + extra * growth(feature)) * share * Math.min(1, area)) / 2) * 2)
  const lastRow = geo.height - 1

  // Belts first: their loops need a free rectangle.
  if (features.includes('belts')) placeBelts(rng, place, layout.belts)
  // Fixed obstacles never sit on exit cells, so drop items can always be collected.
  if (features.includes('crates')) {
    const strong = level >= 12 ? 0.4 : 0
    for (const pair of placeMirrored(rng, place, amount(4, 10, 'crates'), 2, lastRow - 1, 2)) {
      const hp = rng.chance(strong) ? 2 : 1
      for (const cell of pair) layout.crates[cell] = hp
    }
  }
  if (features.includes('pots')) {
    for (const pair of placeMirrored(rng, place, amount(4, 6, 'pots'), 2, lastRow - 1, 2)) {
      const kind = rng.int(kinds)
      for (const cell of pair) layout.pots[cell] = kind + 1
    }
  }
  if (features.includes('hives')) {
    const count = Math.max(1, Math.round((1 + 2 * growth('hives')) * share))
    const fill = 3 + Math.round(growth('hives'))
    for (const pair of placeMirrored(rng, place, count, 2, lastRow - 1, 1)) {
      for (const cell of pair) layout.hives[cell] = fill
    }
  }
  if (features.includes('weeds')) {
    for (const pair of placeMirrored(rng, place, amount(2, 4, 'weeds'), 3, lastRow - 1, 2)) {
      for (const cell of pair) layout.weeds[cell] = 1
    }
  }
  if (features.includes('chains')) {
    for (const pair of placeMirrored(rng, place, amount(4, 6, 'chains'), 1, lastRow - 1, 3)) {
      for (const cell of pair) layout.chains[cell] = 1
    }
  }
  // Target tiles: at most one per edge column (edge cells see few matches); frost beds never
  // in the bottom row (two clears down there take very long).
  if (features.includes('frost')) {
    for (const pair of placeMirrored(rng, place, amount(3, 4, 'frost'), 1, lastRow - 1, 8, false, 1)) {
      for (const cell of pair) layout.targets[cell] = 2
    }
  }
  if (features.includes('targets')) {
    for (const pair of placeMirrored(rng, place, amount(8, 8, 'targets'), 2, lastRow, 8, true, 1)) {
      for (const cell of pair) layout.targets[cell] = 1
    }
  }
  if (features.includes('items')) {
    layout.items = Math.max(2, Math.round((2 + 2 * growth('items')) * Math.min(1, scale * 1.25)))
    layout.maxItems = layout.items
    // Up to two items start on the board in different middle columns (edge columns see few
    // matches, so items there would hardly move), already a bit down the board; the rest drop
    // in from the top later.
    const starts: number[] = []
    for (let col = 2; col <= geo.width - 3; col++) {
      const column = Array.from({ length: geo.height }, (_, row) => row * geo.width + col).filter(
        (cell) => isPlayable(geo, cell),
      )
      const cell = column[2]
      if (cell !== undefined && column.length >= 5 && !place.occupied.has(cell)) starts.push(cell)
    }
    layout.itemStart = rng.shuffle(starts).slice(0, Math.min(2, layout.items))
  }

  // --- Goals and the moves they need ----------------------------------------------------
  const goals: LevelGoal[] = []
  const counts = fieldCounts({ ...emptyField(cells), ...layout })
  /** Weighted obstacle units: hit points, cells at a horizontal edge count more. */
  const units = (values: number[]) =>
    values.reduce((sum, value, cell) => {
      if (value <= 0) return sum
      const col = cell % geo.width
      const edge =
        col === 0 || col === geo.width - 1 || !isPlayable(geo, cell - 1) || !isPlayable(geo, cell + 1)
      return sum + value * (edge ? EDGE_WEIGHT : 1)
    }, 0)
  const ones = (values: number[]) => values.map((value) => (value > 0 ? 1 : 0))
  const frostLayers = layout.targets.map((value) => (value >= 2 ? value : 0))
  const plainTargets = layout.targets.map((value) => (value === 1 ? 1 : 0))
  let need = 0
  if (counts.targets > 0) {
    goals.push({ type: 'targets', count: counts.targets })
    need += units(plainTargets) * MOVES_PER.target + units(frostLayers) * MOVES_PER.frost
    if (plainTargets.includes(1)) need += MOVES_BASE.targets
    if (frostLayers.some((value) => value > 0)) need += MOVES_BASE.frost
  }
  if (counts.crates > 0) {
    goals.push({ type: 'crates', count: counts.crates })
    need += MOVES_BASE.crates + units(layout.crates) * MOVES_PER.crateHit
  }
  if (counts.pots > 0) {
    goals.push({ type: 'pots', count: counts.pots })
    need += MOVES_BASE.pots + units(ones(layout.pots)) * MOVES_PER.pot
  }
  if (counts.hives > 0) {
    goals.push({ type: 'hives', count: counts.hives })
    need += MOVES_BASE.hives + units(layout.hives) * MOVES_PER.hiveHit
  }
  if (counts.weeds > 0) {
    goals.push({ type: 'weeds', count: counts.weeds })
    need += MOVES_BASE.weeds + units(layout.weeds) * MOVES_PER.weed
  }
  if (counts.chains > 0) {
    goals.push({ type: 'chains', count: counts.chains })
    need += MOVES_BASE.chains + units(layout.chains) * MOVES_PER.chain
  }
  if (layout.items > 0) {
    goals.push({ type: 'items', count: layout.items })
    need += MOVES_BASE.items + layout.items * MOVES_PER.item
  }
  // Two obstacle types overlap a little (one move often helps both).
  if (goalFeatures.length > 1) need *= 0.9
  // Boards with fewer cascades need more moves for the same obstacles.
  need /= clamp(pace, 0.5, 1.2)
  return { layout, goals, need }
}

/** The obstacle field a level starts with. */
export function createLevelField(def: LevelDef): Field {
  return {
    crates: def.layout.crates.slice(),
    targets: def.layout.targets.slice(),
    chains: def.layout.chains.slice(),
    pots: def.layout.pots.slice(),
    weeds: def.layout.weeds.slice(),
    hives: def.layout.hives.slice(),
    belts: def.layout.belts.slice(),
    weedClock: 0,
    itemsPending: Math.max(0, def.layout.items - def.layout.itemStart.length),
    maxItems: def.layout.maxItems,
  }
}

export interface GoalStatus {
  goal: LevelGoal
  current: number
  target: number
  done: boolean
}

export function goalStatus(
  def: LevelDef,
  score: number,
  progress: LevelProgress,
  field?: Field,
): GoalStatus[] {
  const remaining = field
    ? fieldCounts(field)
    : { crates: 0, targets: 0, chains: 0, pots: 0, weeds: 0, hives: 0 }
  return def.goals.map((goal) => {
    let current: number
    let target: number
    let done: boolean | undefined
    switch (goal.type) {
      case 'score':
        current = score
        target = goal.target
        break
      case 'collect':
        current = progress.collected[goal.kind] ?? 0
        target = goal.count
        break
      case 'specials':
        current = progress.specials
        target = goal.count
        break
      case 'items':
        current = progress.items
        target = goal.count
        break
      case 'weeds':
        // Weeds grow, so more than the starting number may have to go: done when none is left.
        current = Math.max(0, goal.count - remaining.weeds)
        target = goal.count
        done = remaining.weeds === 0
        if (!done) current = Math.min(current, target - 1)
        break
      default:
        current = goal.count - remaining[goal.type]
        target = goal.count
    }
    return {
      goal,
      current: Math.min(current, target),
      target,
      done: done ?? current >= target,
    }
  })
}

export function goalsMet(def: LevelDef, score: number, progress: LevelProgress, field?: Field): boolean {
  return goalStatus(def, score, progress, field).every((status) => status.done)
}

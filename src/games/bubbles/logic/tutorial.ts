/**
 * The Bubbles tutorial (plan 28): a hand-made field and a fixed order of bubbles. Three
 * guided shots – a red pair right above the turret, a yellow pair in a pocket that only a
 * shot off the left wall reaches, and a blue pair that holds a cluster below it – then a few
 * free shots. The steps react to the shots' events; a guided shot that does not do what the
 * step asks for, or a field that reaches the line, goes back to a checkpoint (no game over).
 */
import type { TutorialScript } from '@/core/tutorial'
import { fieldColors, shoot, type BubblesRun } from './engine'
import { COLS } from './grid'
import { EMPTY, isColor, type Shot } from './types'

/** Colours by letter: Red, Orange, Yellow, Green, Blue, Purple. */
const COLOR: Record<string, number> = { R: 0, O: 1, Y: 2, G: 3, B: 4, P: 5 }

/**
 * The field, row by row (odd rows are shifted half a bubble to the right and hold 8). The
 * shelf in row 4 hangs from the column on the right; above it, open to the left, the pocket
 * with the yellow pair.
 */
const FIELD = [
  'GGOOPPYYG',
  '.BB..YYO',
  '.OB.....P',
  'GG.....G',
  '........O',
  '....OGGP',
  '....RRBBG',
  '.....POO',
]

const cellOf = (row: number, col: number) => row * COLS + col

/** The pairs the guided steps point at. */
export const TARGETS = {
  pop: [cellOf(6, 4), cellOf(6, 5)],
  bank: [cellOf(1, 5), cellOf(1, 6)],
  drop: [cellOf(1, 1), cellOf(1, 2), cellOf(2, 2)],
} as const

/** The bubbles of the guided shots, then the practice ones (in a loop). */
const GUIDED_SHOTS: readonly Shot[] = [COLOR.R!, COLOR.Y!, COLOR.B!]
const PRACTICE_SHOTS: readonly Shot[] = [COLOR.B!, COLOR.O!, COLOR.P!, COLOR.G!, COLOR.O!, COLOR.B!, COLOR.G!]
/** Pops to practise after the guided shots. */
export const PRACTICE_POPS = 3

/** The `n`-th bubble of the tutorial – a colour still on the field (the first one if not). */
function shotAt(n: number, cells: readonly number[]): Shot {
  const shot = n < GUIDED_SHOTS.length ? GUIDED_SHOTS[n]! : PRACTICE_SHOTS[(n - GUIDED_SHOTS.length) % PRACTICE_SHOTS.length]!
  const present = fieldColors(cells)
  return present.length === 0 || present.includes(shot) ? shot : present[0]!
}

export function tutorialStart(): BubblesRun {
  const cells = new Array<number>(COLS * 14).fill(EMPTY)
  FIELD.forEach((row, r) =>
    row.split('').forEach((letter, c) => {
      if (letter !== '.') cells[cellOf(r, c)] = COLOR[letter]!
    }),
  )
  return {
    // A level without a goal and without a shot limit: no new rows, no clock.
    variant: 'levels',
    level: 0,
    speed: 'normal',
    cells,
    parity: 0,
    marked: [],
    current: shotAt(0, cells),
    next: shotAt(1, cells),
    held: null,
    colors: 6,
    goal: null,
    progress: 0,
    shotsLeft: -1,
    shots: 0,
    misses: 0,
    combo: 0,
    rows: 0,
    clockMs: 0,
    score: 0,
    rngState: 2804,
    over: false,
    won: false,
  }
}

/** A shot in the tutorial: the engine's, with the tutorial's next bubble. */
export function tutorialShot(run: BubblesRun, angle: number): ReturnType<typeof shoot> {
  const result = shoot(run, angle)
  if (result.cell < 0) return result
  const next = shotAt(result.run.shots + 1, result.run.cells)
  return { ...result, run: { ...result.run, next: isColor(result.run.next) ? next : result.run.next } }
}

/** What a shot did, for the steps. `pops`: pops in the current step so far. */
export interface BubblesEvent {
  /** Cells popped or fallen. */
  removed: number[]
  popped: number
  fallen: number
  /** The shot bounced off a wall. */
  bounced: boolean
  pops: number
}

/** The event of a shot (`pops`: the pops of the step before it). */
export function shotEvent(result: ReturnType<typeof shoot>, pops: number): BubblesEvent {
  const popped = result.popped.length
  return {
    removed: [...result.popped, ...result.fallen].map((bubble) => bubble.cell),
    popped,
    fallen: result.fallen.length,
    bounced: result.path.length > 2,
    pops: pops + (popped > 0 ? 1 : 0),
  }
}

const hits = (event: BubblesEvent, cells: readonly number[]) => cells.every((cell) => event.removed.includes(cell))

export const BUBBLES_TUTORIAL: TutorialScript<BubblesRun, never, BubblesEvent> = {
  steps: [
    { kind: 'explain', text: 'bubbles.tutorial.aim' },
    {
      kind: 'event',
      text: 'bubbles.tutorial.pop',
      target: { kind: 'cells', cells: [...TARGETS.pop] },
      until: (event) => event.popped > 0 && hits(event, TARGETS.pop),
    },
    {
      kind: 'event',
      text: 'bubbles.tutorial.bank',
      target: { kind: 'cells', cells: [...TARGETS.bank] },
      until: (event) => event.bounced && hits(event, TARGETS.bank),
    },
    {
      kind: 'event',
      text: 'bubbles.tutorial.drop',
      target: { kind: 'cells', cells: [...TARGETS.drop] },
      until: (event) => event.fallen > 0 && hits(event, TARGETS.drop),
    },
    { kind: 'event', text: 'bubbles.tutorial.practice', until: (event) => event.pops >= PRACTICE_POPS },
    { kind: 'explain', text: 'bubbles.tutorial.ceiling', target: { kind: 'control', id: 'line' } },
    { kind: 'explain', text: 'bubbles.tutorial.modes' },
  ],
}

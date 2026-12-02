/**
 * The Merge tutorial (plan 28): a 4×4 board with two tiles, and new tiles on fixed cells – a
 * 2 on a cell the script names, later on the first free cell of a fixed order – so every
 * step works the same way each time.
 *
 * ```
 *   . . . .      swipe right:  . . . 2   (the new 2 top right)
 *   2 . . .                    . . . 2
 *   . . . .                    . . . .
 *   . 4 . .                    . . . 4
 * ```
 * Then the two 2s merge into a 4, the two 4s into an 8, and a few free moves build a 16.
 */
import type { TutorialScript } from '@/core/tutorial'
import { canMove, highestTile, slide, type Direction, type MergeRun, type SlideResult, type Tile } from './engine'

const SIZE = 4
/** The tile the practice step asks for. */
export const PRACTICE_GOAL = 16

/** The cells of the two start tiles (marked in the first move). */
const START_CELLS = [4, 13]
/** Where the new tile of the first moves appears (move n → `SCRIPTED_SPAWNS[n]`). */
const SCRIPTED_SPAWNS = [3, 0, 12]
/** Later new tiles: the first free cell of this order, starting at `moves` (a little variety). */
const SPAWN_ORDER = [0, 12, 15, 3, 5, 10, 9, 6, 1, 14, 11, 4, 2, 13, 8, 7]

export function tutorialStart(): MergeRun {
  return {
    variant: 'classic',
    size: SIZE,
    tiles: [
      { id: 1, value: 2, cell: START_CELLS[0]! },
      { id: 2, value: 4, cell: START_CELLS[1]! },
    ],
    score: 0,
    moves: 0,
    rngState: 1,
    nextId: 3,
    won: false,
    keepPlaying: false,
    over: false,
  }
}

function spawnCell(tiles: readonly Tile[], moves: number): number | null {
  const taken = new Set(tiles.map((tile) => tile.cell))
  const scripted = SCRIPTED_SPAWNS[moves]
  if (scripted !== undefined && !taken.has(scripted)) return scripted
  for (let i = 0; i < SPAWN_ORDER.length; i++) {
    const cell = SPAWN_ORDER[(moves + i) % SPAWN_ORDER.length]!
    if (!taken.has(cell)) return cell
  }
  return null
}

/** The engine's move, with the new tile (always a 2) on the tutorial's fixed cell instead of a random one. */
export function tutorialSlide(run: MergeRun, direction: Direction): SlideResult {
  const outcome = slide(run, direction)
  if (!outcome.moved) return outcome
  const kept = outcome.run.tiles.filter((tile) => tile.id !== outcome.spawned?.id)
  const cell = spawnCell(kept, run.moves)
  const spawned: Tile | null = cell === null ? null : { id: outcome.spawned?.id ?? outcome.run.nextId, value: 2, cell }
  const tiles = spawned ? [...kept, spawned] : kept
  const next: MergeRun = {
    ...outcome.run,
    tiles,
    nextId: spawned ? spawned.id + 1 : outcome.run.nextId,
    rngState: run.rngState,
    won: false,
    over: !canMove(tiles, SIZE),
  }
  return { ...outcome, run: next, spawned, reachedTarget: false }
}

/** Does this move merge two tiles into one of `value`? */
const mergesInto = (value: number) => (move: Direction, run: MergeRun) => {
  const outcome = slide(run, move)
  return outcome.run.tiles.some((tile) => outcome.mergedIds.has(tile.id) && tile.value === value)
}

/** The cells of the tiles with this value (what a step with `{ kind: 'item', id: value }` marks). */
export const tilesOf = (run: MergeRun, value: number): number[] =>
  run.tiles.filter((tile) => tile.value === value).map((tile) => tile.cell)

/**
 * Moves are swipes. Targets: `cells` – these cells; `item` – every tile of the value `id`
 * (the two tiles a step asks to merge, wherever the last move put them).
 */
export const MERGE_TUTORIAL: TutorialScript<MergeRun, Direction> = {
  steps: [
    { kind: 'explain', text: 'merge.tutorial.slide' },
    {
      kind: 'act',
      text: 'merge.tutorial.slideRight',
      target: { kind: 'cells', cells: START_CELLS },
      expects: (move) => move === 'right',
      nudge: 'merge.tutorial.right',
    },
    { kind: 'explain', text: 'merge.tutorial.newTile', target: { kind: 'cells', cells: [SCRIPTED_SPAWNS[0]!] } },
    {
      kind: 'act',
      text: 'merge.tutorial.merge',
      target: { kind: 'item', id: 2 },
      expects: mergesInto(4),
      nudge: 'merge.tutorial.meet',
    },
    {
      kind: 'act',
      text: 'merge.tutorial.again',
      target: { kind: 'item', id: 4 },
      expects: mergesInto(8),
      nudge: 'merge.tutorial.meet',
    },
    {
      kind: 'act',
      text: 'merge.tutorial.practice',
      // Any move that changes the board; done once a 16 is on it.
      expects: (move, run) => slide(run, move).moved,
      nudge: 'merge.tutorial.stuckWay',
      doneWhen: (run) => highestTile(run.tiles) >= PRACTICE_GOAL,
    },
    { kind: 'explain', text: 'merge.tutorial.goal' },
  ],
}

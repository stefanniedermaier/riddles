/**
 * A bot that flies Cave Flyer – used by the tests to check that the generated grotto is
 * always passable (not shipped in the app's code paths).
 *
 * It decides in chunks of a few physics steps: a depth-first search over "hold" / "let go"
 * per chunk, about 1.3 seconds ahead, tried in the order a simple controller suggests (head
 * for the middle of the free corridor). The first sequence that survives the whole look-ahead
 * gives the next chunk's input.
 */
import { corridorAt } from './cave'
import { scrollSpeed, step, type FlyerRun } from './engine'

const CHUNK = 5
const DEPTH = 16

/** Where the controller aims: the middle of the corridor a little ahead. */
function prefersHold(run: FlyerRun): boolean {
  const ahead = run.x + scrollSpeed(run.x, run.speed) * 0.3
  const { top, bottom } = corridorAt(run.seed, ahead, run.speed, run.world)
  const target = (top + bottom) / 2
  // y grows downwards: below the target (or falling fast) → hold.
  return run.y + run.vy * 0.22 > target
}

function advance(run: FlyerRun, holding: boolean): FlyerRun | null {
  let current = run
  for (let i = 0; i < CHUNK; i++) {
    const result = step(current, holding)
    if (result.crashed) return null
    current = result.run
  }
  return current
}

/** Searches a surviving input sequence; returns its first input, or `null` if none. */
function search(run: FlyerRun, depth: number): boolean | null {
  if (depth === 0) return prefersHold(run)
  const first = prefersHold(run)
  for (const holding of [first, !first]) {
    const next = advance(run, holding)
    if (next && search(next, depth - 1) !== null) return holding
  }
  return null
}

/** The bot's input for the next `BOT_CHUNK` steps (to fly along elsewhere, e.g. the tutorial test). */
export const botHolds = (run: FlyerRun): boolean => search(run, DEPTH) ?? prefersHold(run)
export const BOT_CHUNK = CHUNK

export interface BotFlight {
  run: FlyerRun
  /** Physics steps flown. */
  steps: number
}

/** Flies until `distance` metres or a crash. */
export function flyTo(start: FlyerRun, distance: number): BotFlight {
  let run = start
  let steps = 0
  while (!run.over && run.x < distance) {
    const holding = botHolds(run)
    for (let i = 0; i < CHUNK && !run.over; i++) {
      run = step(run, holding).run
      steps++
    }
  }
  return { run, steps }
}

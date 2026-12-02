/**
 * A bot that rolls the ball through a maze – used by the tests to check that every generated
 * maze can be played with the physics as tuned (not part of the app's code paths).
 *
 * A simple steering controller along the maze's solution: it aims for the centre of the next
 * cell on the way, wants to be slow there when the way turns, and tilts towards the speed it
 * wants. No look-ahead, no tricks – if this clumsy player gets through, a person can too.
 */
import { centreOf } from './maze'
import { step, type MazeEvent, type MazeRun } from './physics'
import type { Maze, Tilt } from './types'

/** Speed the bot wants on a straight / before a turn (cells/s). */
const CRUISE = 3.2
const CAREFUL = 1.1
const GAIN = 1.4

/** The bot's tilt for the next step (also used to play the tutorial in its test). */
export function botTilt(maze: Maze, run: MazeRun): Tilt {
  const path = maze.solution
  const cell = Math.floor(run.y) * maze.cols + Math.floor(run.x)
  let index = path.indexOf(cell)
  if (index === -1) {
    // Off the way (rolled into a side corridor): back to the nearest cell of the way.
    let best = 0
    let bestD = Infinity
    path.forEach((c, i) => {
      const p = centreOf(maze, c)
      const d = Math.hypot(p.x - run.x, p.y - run.y)
      if (d < bestD) {
        bestD = d
        best = i
      }
    })
    index = Math.max(0, best - 1)
  }
  const here = centreOf(maze, path[index]!)
  const target = centreOf(maze, path[Math.min(index + 1, path.length - 1)]!)
  const after = centreOf(maze, path[Math.min(index + 2, path.length - 1)]!)
  const dx = target.x - run.x
  const dy = target.y - run.y
  const d = Math.hypot(dx, dy) || 1
  // Turning at the next cell: arrive slowly. Keep to the middle of the corridor sideways.
  const turns = Math.abs((target.x - here.x) * (after.y - target.y) - (target.y - here.y) * (after.x - target.x)) > 0.5
  const want = turns ? Math.min(CRUISE, CAREFUL + d * 2.2) : CRUISE
  const wx = (dx / d) * want
  const wy = (dy / d) * want
  return {
    x: Math.max(-1, Math.min(1, (wx - run.vx) * GAIN)),
    y: Math.max(-1, Math.min(1, (wy - run.vy) * GAIN)),
  }
}

/** Plays a maze with the bot for at most `maxSteps`; the final run and all events. */
export function playWithBot(maze: Maze, run: MazeRun, maxSteps: number): { run: MazeRun; events: MazeEvent[] } {
  let current = run
  const events: MazeEvent[] = []
  for (let i = 0; i < maxSteps && !current.won; i++) {
    const result = step(current, maze, botTilt(maze, current))
    current = result.run
    events.push(...result.events)
  }
  return { run: current, events }
}

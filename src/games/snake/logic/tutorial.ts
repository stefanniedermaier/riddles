/**
 * The Snake tutorial (plan 28): a small 9×9 board with walls, a slow snake and fruit placed
 * where it teaches something. The steps react to the game's events.
 */
import type { TutorialScript } from '@/core/tutorial'
import { neighbour, START_LENGTH, type SnakeRun } from './engine'
import type { Direction } from './types'

export const TUTORIAL_SIZE = 9
/** Time between two steps (ms) – slower than the slow speed. */
export const TUTORIAL_INTERVAL = 420

/** Turns to practise before the first fruit, and fruit to eat in the practice step. */
const PRACTICE_TURNS = 4
export const PRACTICE_FRUIT = 3

/**
 * `turns`: turns given so far in the current step; `eaten`: fruit eaten so far in the
 * tutorial (both counted by the view, which also rewinds them after a crash).
 */
export type SnakeEvent = { kind: 'turn'; direction: Direction; turns: number } | { kind: 'eat'; eaten: number }

export function tutorialStart(): SnakeRun {
  const middle = Math.floor(TUTORIAL_SIZE / 2)
  const head = middle * TUTORIAL_SIZE + middle - 1
  return {
    variant: 'classic',
    size: TUTORIAL_SIZE,
    speed: 'slow',
    layout: -1,
    body: Array.from({ length: START_LENGTH }, (_, i) => head - i),
    direction: 'right',
    food: -1,
    score: 0,
    eaten: 0,
    steps: 0,
    rngState: 1,
    over: false,
    won: false,
  }
}

const TURN_RIGHT: Record<Direction, Direction> = { up: 'right', right: 'down', down: 'left', left: 'up' }

/**
 * Where the tutorial puts the fruit: two cells ahead and two to the side – one turn away –
 * kept off the border and the snake; else the nearest free cell inside.
 */
export function tutorialFood(run: SnakeRun): number {
  const size = run.size
  const inside = (cell: number) => {
    const row = Math.floor(cell / size)
    const col = cell % size
    return cell >= 0 && row > 0 && row < size - 1 && col > 0 && col < size - 1 && !run.body.includes(cell)
  }
  const walk = (from: number, direction: Direction, n: number) => {
    let cell = from
    for (let i = 0; i < n && cell >= 0; i++) cell = neighbour(cell, direction, size, false)
    return cell
  }
  const head = run.body[0]!
  for (const side of [TURN_RIGHT[run.direction], TURN_RIGHT[TURN_RIGHT[TURN_RIGHT[run.direction]]]]) {
    const cell = walk(walk(head, run.direction, 2), side, 2)
    if (inside(cell)) return cell
  }
  let best = -1
  let bestDistance = Infinity
  for (let cell = 0; cell < size * size; cell++) {
    if (!inside(cell)) continue
    const distance = Math.abs((cell % size) - (head % size)) + Math.abs(Math.floor(cell / size) - Math.floor(head / size))
    if (distance >= 2 && distance < bestDistance) {
      bestDistance = distance
      best = cell
    }
  }
  return best
}

export const SNAKE_TUTORIAL: TutorialScript<SnakeRun, never, SnakeEvent> = {
  steps: [
    { kind: 'explain', text: 'snake.tutorial.steer' },
    { kind: 'event', text: 'snake.tutorial.turn', until: (event) => event.kind === 'turn' && event.turns >= PRACTICE_TURNS },
    { kind: 'event', text: 'snake.tutorial.eat', target: { kind: 'control', id: 'food' }, until: (event) => event.kind === 'eat' },
    { kind: 'explain', text: 'snake.tutorial.grow' },
    {
      kind: 'event',
      text: 'snake.tutorial.again',
      target: { kind: 'control', id: 'food' },
      until: (event) => event.kind === 'eat' && event.eaten >= 1 + PRACTICE_FRUIT,
    },
    { kind: 'explain', text: 'snake.tutorial.danger' },
    { kind: 'explain', text: 'snake.tutorial.modes' },
  ],
}

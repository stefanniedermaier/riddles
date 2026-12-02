/**
 * The Links tutorial (plan 28): a hand-made 5×5 board with three colours and the steps that
 * teach it.
 *
 * ```
 *   R R R G G      R: a short straight link (taught first)
 *   B B G G G      B: a link around a corner
 *   B G G G G      G: the long rest – it has to fill every cell that is left
 *   G G G G G
 *   G G G G G
 * ```
 *
 * The only solution (checked by the solver in the test).
 * The three colours are the first of the palette (red, blue, green): far from the amber of the
 * coach's marks in both themes.
 */
import type { TutorialScript } from '@/core/tutorial'
import { isSolved, sameLine } from './rules'
import type { LinksPuzzle } from './types'

/** Colour ids of the board, by their role in the steps. */
export const TUTORIAL_COLORS = { short: 0, corner: 1, rest: 2 } as const
const { short, corner, rest } = TUTORIAL_COLORS

export const TUTORIAL_PUZZLE: LinksPuzzle = {
  seed: 0,
  difficulty: 'easy',
  size: 5,
  endpoints: [
    { color: short, a: 0, b: 2 },
    { color: corner, a: 6, b: 10 },
    { color: rest, a: 3, b: 21 },
  ],
  solution: [
    [0, 1, 2],
    [6, 5, 10],
    [3, 4, 9, 14, 19, 24, 23, 22, 17, 18, 13, 8, 7, 12, 11, 16, 15, 20, 21],
  ],
}

export interface TutorialGame {
  puzzle: LinksPuzzle
  /** Line per colour, as in a real game. */
  paths: number[][]
}

export const tutorialStart = (): TutorialGame => ({ puzzle: TUTORIAL_PUZZLE, paths: TUTORIAL_PUZZLE.endpoints.map(() => []) })

/**
 * A move is a stroke: the colour drawn and its line once the stroke ended (offered once more
 * when it starts, so a stroke on the wrong colour is refused at once).
 */
export interface TutorialMove {
  color: number
  path: number[]
}

/** The stroke draws (part of) the solution line of `color`, from either of its dots. */
function partOf(color: number, move: TutorialMove): boolean {
  if (move.color !== color) return false
  const line = TUTORIAL_PUZZLE.solution[color]!
  const n = move.path.length
  return sameLine(move.path, line.slice(0, n)) || sameLine(move.path, line.slice(-n))
}

/** An act step that asks for the whole line of one colour along its marked cells. */
const drawLine = (color: number, text: 'links.tutorial.short' | 'links.tutorial.corner') =>
  ({
    kind: 'act',
    text,
    target: { kind: 'cells', cells: TUTORIAL_PUZZLE.solution[color]! },
    expects: (move: TutorialMove) => move.color === color && sameLine(move.path, TUTORIAL_PUZZLE.solution[color]!),
    // Lifting the finger half-way is fine: the line can be drawn on from its end.
    allows: (move: TutorialMove) => partOf(color, move),
    nudge: 'links.tutorial.followMarks',
  }) as const

export const LINKS_TUTORIAL: TutorialScript<TutorialGame, TutorialMove> = {
  steps: [
    { kind: 'explain', text: 'links.tutorial.goal' },
    drawLine(short, 'links.tutorial.short'),
    drawLine(corner, 'links.tutorial.corner'),
    { kind: 'explain', text: 'links.tutorial.noCross' },
    {
      kind: 'act',
      text: 'links.tutorial.fill',
      // The two dots: the way is for the player to find (the empty cells show what to fill).
      target: { kind: 'cells', cells: [TUTORIAL_PUZZLE.endpoints[rest]!.a, TUTORIAL_PUZZLE.endpoints[rest]!.b] },
      // Free play, as in a real game: any stroke counts; done once the board is solved.
      expects: () => true,
      doneWhen: (game) => isSolved(game.puzzle, game.paths),
    },
    { kind: 'explain', text: 'links.tutorial.tools', target: { kind: 'control', id: 'tools' } },
  ],
}

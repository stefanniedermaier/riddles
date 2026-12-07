/**
 * Golden tests of the seeded generators (plan 19): a shared link or the daily puzzle names a
 * puzzle by its seed and the game's generator version. A seed must give the same puzzle as
 * long as the version is the same – so for every game with seeded puzzles a few fixed seeds
 * are generated and hashed here.
 *
 * A failing test means a generator now builds other puzzles from the same seeds. If that is
 * intended, bump `seeded.version` in the game's `index.ts` (old links then offer a new puzzle)
 * and update the hash below together with the version.
 */
import { describe, expect, it } from 'vitest'

import { handleGenerateRequest as arrows } from '../arrows/logic/generator'
import { caveAt, dropsIn, obstacleIn, windAt } from '../caveflyer/logic/cave'
import { newRun, step } from '../caveflyer/logic/engine'
import { generatePuzzle as codebreaker } from '../codebreaker/logic/logic'
import { handleGenerateRequest as crowns } from '../crowns/logic/generator'
import { makePuzzle as crates } from '../crates/logic/handler'
import { handle as freecell } from '../freecell/logic/handler'
import { handleGenerateRequest as links } from '../links/logic/generator'
import { handleGenerateRequest as mines } from '../mines/logic/generator'
import { games } from '../registry'
import { handleGenerateRequest as nonogram } from '../nonogram/logic/generator'
import { generatePuzzle as pipes } from '../pipes/logic/generator'
import { handle as solitaire } from '../solitaire/logic/handler'
import { handle as spider } from '../spider/logic/handler'
import { handleGenerateRequest as sudoku } from '../sudoku/logic/generator'
import { generateMaze, transpose } from '../tiltmaze/logic/maze'
import { DIFFICULTIES as MAZE_SIZES } from '../tiltmaze/logic/types'
import { handle as tripeaks } from '../tripeaks/logic/handler'
import { generatePuzzle as watersort } from '../watersort/logic/generator'

/** FNV-1a over a JSON text (numbers rounded to keep the hash stable across engines). */
function hash(value: unknown): number {
  const text = JSON.stringify(value, (_key, v: unknown) => (typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1e6) : v))
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

const SEEDS = [1, 20251130]

/** What each game generates from a seed (the same functions the workers run). */
const GENERATE: Record<string, (seed: number) => unknown> = {
  sudoku: (seed) => [sudoku({ difficulty: 'medium', seed, size: 9 }), sudoku({ difficulty: 'easy', seed, size: 6 })],
  crowns: (seed) => crowns({ difficulty: 'easy', seed }),
  links: (seed) => links({ difficulty: 'medium', seed }),
  nonogram: (seed) => nonogram({ difficulty: 'medium', seed }),
  arrows: (seed) => arrows({ difficulty: 'medium', seed }),
  mines: (seed) => mines({ difficulty: 'medium', seed }),
  pipes: (seed) => pipes('medium', seed),
  watersort: (seed) => watersort('medium', seed),
  crates: (seed) => [crates('medium', seed), crates('medium', seed, 'exit')],
  codebreaker: (seed) => codebreaker('medium', seed),
  // Card games: the solvable deal a seed grows into (the daily), the deal itself follows from it.
  solitaire: (seed) => solitaire({ kind: 'deal', variant: 'draw1', seed }),
  spider: (seed) => spider({ kind: 'deal', variant: 'suits1', seed }),
  freecell: (seed) => freecell({ kind: 'deal', variant: 'cells4', seed }),
  tripeaks: (seed) => tripeaks({ kind: 'deal', variant: 'medium', seed }),
  // Cave Flyer: the grotto with its biomes, and a flight through it (the physics count too).
  caveflyer: (seed) => {
    const samples: number[] = []
    for (let x = 0; x < 2500; x += 1.3) {
      const c = caveAt(seed, x, 'normal')
      samples.push(c.top, c.bottom, windAt(seed, x, 'normal'))
    }
    const slots = Array.from({ length: 420 }, (_, slot) => [obstacleIn(seed, slot, 'normal'), dropsIn(seed, slot, 'normal')])
    let run = newRun(seed, 'normal')
    for (let i = 0; i < 1500; i++) run = step(run, i % 41 < 19).run
    return [samples, slots, run.x, run.y, run.score]
  },
  // Tilt Maze: the maze of every size (walls, start, goal, holes, flags). Laid back down: the
  // portrait board (v0.20) is the landscape maze of version 1 mirrored at its diagonal.
  tiltmaze: (seed) =>
    MAZE_SIZES.map((size) => {
      const maze = transpose(generateMaze(seed, size))
      return { ...maze, walls: [...maze.walls] }
    }),
}

/** Generator version and hash per game – update both together (see above). */
const GOLDEN: Record<string, { version: number; hash: number }> = {
  sudoku: { version: 1, hash: 2402684453 },
  crowns: { version: 1, hash: 1307094499 },
  links: { version: 1, hash: 4221252097 },
  nonogram: { version: 1, hash: 170376138 },
  arrows: { version: 2, hash: 2613951526 },
  mines: { version: 1, hash: 833279658 },
  pipes: { version: 1, hash: 2731638352 },
  watersort: { version: 1, hash: 322531528 },
  crates: { version: 2, hash: 3340877008 },
  codebreaker: { version: 1, hash: 384763366 },
  solitaire: { version: 1, hash: 3937207623 },
  spider: { version: 1, hash: 2470275381 },
  freecell: { version: 1, hash: 2140957980 },
  tripeaks: { version: 1, hash: 2810628334 },
  caveflyer: { version: 4, hash: 1872210538 },
  tiltmaze: { version: 3, hash: 3869596911 },
}

describe('seeded generators', () => {
  const seeded = games.filter((game) => game.seeded)

  it('cover every game with shared puzzles', () => {
    expect(seeded.map((game) => game.id).sort()).toEqual(Object.keys(GENERATE).sort())
  })

  it.each(seeded.map((game) => [game.id, game] as const))('%s builds the same puzzles from the same seeds', (id, game) => {
    const value = hash(SEEDS.map((seed) => GENERATE[id]!(seed)))
    expect({ version: game.seeded!.version, hash: value }).toEqual(GOLDEN[id])
  }, 60_000)
})

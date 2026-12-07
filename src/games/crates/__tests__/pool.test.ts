import { beforeEach, describe, expect, it, vi } from 'vitest'

import { parseRoom } from '../logic/room'
import type { CratesPuzzle } from '../logic/types'

/** A room as rooms were prepared before 0.24.0: one crate already on its platform. */
const OLD: CratesPuzzle = {
  ...parseRoom(`
########
#@ $ * #
#   . ##
########
`),
  seed: 1,
  difficulty: 'easy',
  solution: '',
  rating: 10,
}

describe('crates pool', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  it('makes a stored room anew if a crate starts on a platform', async () => {
    localStorage.setItem('riddles:crates:pool:v1', JSON.stringify({ easy: OLD }))
    const { poolOf } = await import('../pool')
    const room = await poolOf('platforms').take('easy')
    expect(room).not.toEqual(OLD)
    expect(room.crates.some((c) => room.targets.includes(c))).toBe(false)
  })
})

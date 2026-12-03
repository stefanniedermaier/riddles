import { afterEach, describe, expect, it, vi } from 'vitest'

import { newRun } from '../logic/physics'
import { generateMaze } from '../logic/maze'

describe('Tilt Maze save', () => {
  afterEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  it('drops games of older generators (their mazes no longer exist)', async () => {
    const run = { ...newRun(generateMaze(3, 'easy'), 3), x: 1.5, y: 2.5, started: true, ticks: 60 }
    localStorage.setItem('riddles:tiltmaze:current:v1', JSON.stringify({ run, elapsedMs: 1000 }))
    localStorage.setItem('riddles:tiltmaze:current:v2', JSON.stringify({ run, elapsedMs: 1000 }))
    const { saveSlot } = await import('../index')
    expect(saveSlot.load()).toBeNull()
    expect(localStorage.getItem('riddles:tiltmaze:current:v1')).toBeNull()
    expect(localStorage.getItem('riddles:tiltmaze:current:v2')).toBeNull()
  })

  it('keeps a game of the current generator', async () => {
    const run = { ...newRun(generateMaze(3, 'easy'), 3), x: 1.5, y: 2.5, started: true, ticks: 60 }
    localStorage.setItem('riddles:tiltmaze:current:v3', JSON.stringify({ run, elapsedMs: 1000 }))
    const { saveSlot } = await import('../index')
    expect(saveSlot.load()).toMatchObject({ run: { seed: 3, x: 1.5 }, elapsedMs: 1000 })
  })
})

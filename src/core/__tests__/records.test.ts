import { beforeEach, describe, expect, it } from 'vitest'

import { settings } from '@/core/settings'
import type { GameDescriptor } from '@/games/types'
import { personalRecords, recordsText } from '../records'
import { recordFinish, resetStats } from '../stats'

const game = (id: 'links' | 'merge' | 'solitaire', statKind: GameDescriptor['statKind'], variants: string[]): GameDescriptor => ({
  id,
  variants,
  statKind,
  variantLabel: (variant) => variant.toUpperCase(),
  hasSavedGame: () => false,
})

beforeEach(() => {
  resetStats()
  settings.value.locale = 'en'
})

describe('personal records', () => {
  it('are the best time per variant, in the order of the variants', () => {
    const links = game('links', 'time', ['easy', 'medium', 'hard'])
    recordFinish('links', 'hard', { timeMs: 300_000 })
    recordFinish('links', 'easy', { timeMs: 90_000 })
    recordFinish('links', 'easy', { timeMs: 70_000 })
    expect(personalRecords(links)).toEqual([
      { variant: 'easy', label: 'EASY', time: '1:10', score: undefined },
      { variant: 'hard', label: 'HARD', time: '5:00', score: undefined },
    ])
  })

  it('are the high score in score games and both in card games; zero is no record', () => {
    recordFinish('merge', 'classic', { score: 0 })
    expect(personalRecords(game('merge', 'score', ['classic']))).toEqual([])
    recordFinish('merge', 'classic', { score: 12_340 })
    expect(personalRecords(game('merge', 'score', ['classic']))[0]).toMatchObject({ score: '12,340', time: undefined })
    recordFinish('solitaire', 'draw1', { timeMs: 189_000, score: 640 })
    expect(personalRecords(game('solitaire', 'both', ['draw1']))[0]).toMatchObject({ time: '3:09', score: '640' })
  })

  it('read as a challenge, one line per variant', () => {
    const solitaire = game('solitaire', 'both', ['draw1', 'draw3'])
    recordFinish('solitaire', 'draw1', { timeMs: 189_000, score: 640 })
    recordFinish('solitaire', 'draw3', { timeMs: 250_000 })
    expect(recordsText(solitaire, personalRecords(solitaire))).toBe(
      'My personal records in Solitaire:\nDRAW1: 3:09 · 640 points\nDRAW3: 4:10\nCan you beat them?',
    )
  })
})

import type { Component } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

import type { GameId } from './modules'

/** Id of a game, derived from the module list in `modules.ts`. */
export type { GameId }

/**
 * What the app shell needs to know about a game. Each game exports one from
 * `src/games/<id>/index.ts`; its `module.ts` bundles it with routes and texts.
 *
 * Display name and tagline come from the i18n keys `<id>.name` and `<id>.tagline`.
 */
export interface GameDescriptor {
  id: GameId
  /** Difficulties or modes, used as statistics variants. */
  variants: readonly string[]
  /** Whether statistics show times (puzzles) or scores. */
  /** `both`: card games record time and points (the scoring setting picks what is shown). */
  statKind: 'time' | 'score' | 'both'
  /** Human readable label of a variant (already translated). */
  variantLabel: (variant: string) => string
  /** `true` if there is a game that can be continued. */
  hasSavedGame: () => boolean
  /**
   * Converts or removes data of older versions; run once at start-up (`core/migrations.ts`).
   * Must be idempotent.
   */
  migrate?: () => void
  /**
   * Shared puzzles and the daily puzzle (plan 19), for games whose puzzle follows from a seed.
   * Bump `version` whenever a seed would give another puzzle than before (the golden tests in
   * `games/__tests__/seeded.golden.test.ts` catch that): old links then offer a new puzzle.
   */
  seeded?: SeededGame
  /** Optional settings section rendered in the settings view. */
  settingsComponent?: () => Promise<Component | { default: Component }>
}

export interface SeededGame {
  /** Generator version (part of every seed link). */
  version: number
  /** The variant of the daily puzzle. */
  daily: string
  /**
   * Variants to choose from for today's puzzle, `daily` among them, each with a short name for
   * its button (Sudoku: 9×9 or 6×6). The day keeps one result – the first one solved.
   */
  dailyChoices?: readonly { variant: string; label: () => string }[]
  /** The play route of a given puzzle: the variant plus `seed` (and `daily`) in the query. */
  play: (variant: string, query: Record<string, string>) => RouteLocationRaw
}

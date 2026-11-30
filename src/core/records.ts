/**
 * Personal records of a game – the best time and/or the high score per variant, from the
 * statistics. Shared as an image (`core/useRecordsShare.ts`) from each lobby's app bar and
 * per game in the statistics view; `recordsText` is the text where no image can be shared.
 */
import type { GameDescriptor } from '@/games/types'
import { formatDuration, formatNumber } from './format'
import { gameName, t } from './i18n'
import { getStats } from './stats'

export interface PersonalRecord {
  variant: string
  /** Translated variant label. */
  label: string
  /** Formatted best time (`3:09`), if the game records times. */
  time?: string
  /** Formatted high score (`12,340`), if the game records scores. */
  score?: string
}

/** The records of a game in the order of its variants; variants without a record are left out. */
export function personalRecords(game: GameDescriptor): PersonalRecord[] {
  const stats = getStats(game.id)
  const records: PersonalRecord[] = []
  for (const variant of game.variants) {
    const s = stats[variant]
    if (!s) continue
    const time = game.statKind !== 'score' && s.bestTimeMs !== undefined ? formatDuration(s.bestTimeMs) : undefined
    const score = game.statKind !== 'time' && s.bestScore !== undefined && s.bestScore > 0 ? formatNumber(s.bestScore) : undefined
    if (time || score) records.push({ variant, label: game.variantLabel(variant), time, score })
  }
  return records
}

/** One line per variant: "Medium: 3:09" / "Classic: 12,340 points" / "Draw 1: 3:09 · 1,240 points". */
export function recordsText(game: GameDescriptor, records: readonly PersonalRecord[]): string {
  const lines = records.map((record) => {
    const values = [record.time, record.score !== undefined ? t('records.points', { n: record.score }) : undefined]
    return `${record.label}: ${values.filter(Boolean).join(' · ')}`
  })
  return [t('records.intro', { game: gameName(game.id) }), ...lines, t('records.beat')].join('\n')
}

/**
 * The daily puzzle (plan 19): one puzzle per game and day, the same for everyone – no backend,
 * the seed comes from the date.
 *
 * - The day is the **local** date of the device (`YYYY-MM-DD`): the daily changes at the
 *   player's midnight, and the same date gives the same puzzle everywhere.
 * - The seed: `hashSeed('daily', game, variant, date)`; each game has one daily variant
 *   (`GameDescriptor.seeded.daily`).
 * - Results (`daily:v1`): per game and day the result – a time counts once (the first finished
 *   attempt), a score keeps the best of the day (Cave Flyer). Part of the backup like all data.
 *   The result keeps the puzzle's seed, so it can still be shared later (from the lobby).
 * - The home screen's *Today's puzzles* row lists the open dailies of the games the player has
 *   not switched off (`daily:home:v1`, the game's settings), longest current streak first.
 */
import { compareCodeUnits } from './compare'
import type { GameId } from '@/games/types'
import { hashSeed } from './rng'
import { load, save, usePersistentRef } from './storage'

/** The local date as `YYYY-MM-DD`. */
export function dateKey(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** Today's key; tests replace the clock with `setDailyClock`. */
let clock: () => Date = () => new Date()

/** Today's local date key (`YYYY-MM-DD`), from the replaceable clock. */
export const today = (): string => dateKey(clock())

/** For tests: a fixed clock (or back to the real one with no argument). */
export function setDailyClock(now?: () => Date): void {
  clock = now ?? (() => new Date())
}

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

/** Is `value` a real date key (`YYYY-MM-DD`)? */
export function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const match = DATE_PATTERN.exec(value)
  if (!match) return false
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return dateKey(date) === value
}

/** The seed of a game's daily puzzle on `date`. */
export const dailySeed = (game: GameId, variant: string, date: string): number => hashSeed('daily', game, variant, date)

/** The day before / after a date key. */
function shift(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number]
  return dateKey(new Date(y, m - 1, d + days))
}

// ---------------------------------------------------------------------------
// Results

export interface DailyResult {
  /** Time (ms) or score. */
  value: number
  kind: 'time' | 'score'
  /** The generator version the puzzle was made with. */
  version: number
  /**
   * The puzzle's seed – for card games the final, solvable deal grown from the daily seed –
   * so the result can be shared later. Missing in results of older versions.
   */
  seed?: number
  /** Cave Flyer: metres flown (the friend's crash marker). */
  distance?: number
  /** The variant played, where a game offers several (`dailyChoices`); else its `daily`. */
  variant?: string
}

type DailyBook = Partial<Record<GameId, Record<string, DailyResult>>>

const KEY = 'daily:v1'

function isResult(raw: unknown): raw is DailyResult {
  const r = raw as Partial<DailyResult> | null
  return (
    typeof r === 'object' &&
    r !== null &&
    typeof r.value === 'number' &&
    Number.isFinite(r.value) &&
    r.value >= 0 &&
    (r.kind === 'time' || r.kind === 'score') &&
    Number.isInteger(r.version) &&
    (r.seed === undefined || (Number.isInteger(r.seed) && r.seed >= 0 && r.seed <= 0xffffffff)) &&
    (r.distance === undefined || (Number.isFinite(r.distance) && r.distance >= 0)) &&
    (r.variant === undefined || typeof r.variant === 'string')
  )
}

function read(): DailyBook {
  return load<DailyBook>(KEY, {}, (raw) => {
    if (typeof raw !== 'object' || raw === null) return undefined
    const book: DailyBook = {}
    for (const [game, days] of Object.entries(raw)) {
      if (typeof days !== 'object' || days === null) continue
      const valid = Object.entries(days as Record<string, unknown>).filter(
        (entry): entry is [string, DailyResult] => isDateKey(entry[0]) && isResult(entry[1]),
      )
      if (valid.length) book[game as GameId] = Object.fromEntries(valid)
    }
    return book
  })
}

/**
 * Records a finished daily: a time counts only for the first finished attempt of the day, a
 * score keeps the best of the day. Returns whether it changed the day's result.
 */
export function recordDaily(game: GameId, date: string, result: DailyResult): boolean {
  if (!isDateKey(date)) return false
  const book = read()
  const days = { ...book[game] }
  const before = days[date]
  if (before && (result.kind === 'time' || before.value >= result.value)) return false
  days[date] = result
  save(KEY, { ...book, [game]: days })
  return true
}

/** The result of a game's daily on `date`, if it was finished. */
export function dailyResult(game: GameId, date: string = today()): DailyResult | undefined {
  return read()[game]?.[date]
}

export interface DailySummary {
  /** Days with a finished daily. */
  days: number
  /** Consecutive days up to today (or yesterday, if today's is still open). */
  current: number
  longest: number
  /** The last results, newest first (at most 30). */
  recent: { date: string; result: DailyResult }[]
}

/** Days played and streaks of a game's daily. */
export function dailySummary(game: GameId, now: string = today()): DailySummary {
  const days = read()[game] ?? {}
  const dates = Object.keys(days).sort(compareCodeUnits)
  let longest = 0
  let run = 0
  let previous: string | null = null
  for (const date of dates) {
    run = previous !== null && shift(previous, 1) === date ? run + 1 : 1
    longest = Math.max(longest, run)
    previous = date
  }
  let current = 0
  let day = days[now] ? now : shift(now, -1)
  while (days[day]) {
    current++
    day = shift(day, -1)
  }
  const recent = dates
    .slice(-30)
    .reverse()
    .map((date) => ({ date, result: days[date]! }))
  return { days: dates.length, current, longest, recent }
}

/** Today's dailies with a current streak first (stable: ties keep their order). */
export function byStreak<T extends { id: GameId }>(games: readonly T[], now: string = today()): T[] {
  const streak = new Map(games.map((game) => [game.id, dailySummary(game.id, now).current]))
  return [...games].sort((a, b) => streak.get(b.id)! - streak.get(a.id)!)
}

// ---------------------------------------------------------------------------
// The home screen's row

/** Games whose daily is not listed on the home screen (the game's settings). */
const dailyHiddenOnHome = usePersistentRef<GameId[]>('daily:home:v1', [], {
  parse: (raw) =>
    Array.isArray(raw)
      ? raw.filter((id, index, list): id is GameId => typeof id === 'string' && list.indexOf(id) === index)
      : undefined,
})

/** Whether the game's daily is listed in the home screen's row (reactive; default: yes). */
export function isDailyOnHome(game: GameId): boolean {
  return !dailyHiddenOnHome.value.includes(game)
}

/** Lists a game's daily on the home screen or leaves it out. */
export function setDailyOnHome(game: GameId, shown: boolean): void {
  const hidden = dailyHiddenOnHome.value.filter((id) => id !== game)
  dailyHiddenOnHome.value = shown ? hidden : [...hidden, game]
}

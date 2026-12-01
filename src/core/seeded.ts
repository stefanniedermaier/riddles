/**
 * Shared puzzles (plan 19): the same puzzle on another device from its seed.
 *
 * - Seeds travel in links in base 36 (`encodeSeed` / `decodeSeed`), with the generator version
 *   of the game (`GameDescriptor.seeded.version`): a puzzle is only the same while the
 *   generator code is.
 * - The **origin** of the game being played (`shared:origin:v1`): where a puzzle came from –
 *   a friend's link (with the friend's result) or the daily puzzle (with its date). It is
 *   matched by seed, so it is forgotten as soon as another puzzle is played.
 */
import type { GameId } from '@/games/types'
import { isDateKey } from './daily'
import { load, save } from './storage'

/** A seed for a link: base 36, at most 7 characters. */
export const encodeSeed = (seed: number): string => (seed >>> 0).toString(36)

/** A seed from a link, or `undefined` when it is not one. */
export function decodeSeed(text: unknown): number | undefined {
  if (typeof text !== 'string' || !/^[0-9a-z]{1,7}$/.test(text)) return undefined
  const seed = Number.parseInt(text, 36)
  return seed <= 0xffffffff ? seed : undefined
}

export interface PuzzleOrigin {
  seed: number
  /** Statistics variant. */
  variant: string
  /** The daily puzzle of this date (counts as the player's daily). */
  daily?: string
  /** The friend's result from the link (display only). */
  friend?: { result: string; kind?: 'time' | 'score'; distance?: number }
  /** Cave Flyer: the speed of the shared grotto (overrides the setting for this run). */
  speed?: string
}

const KEY = 'shared:origin:v1'

type Origins = Partial<Record<GameId, PuzzleOrigin>>

function isOrigin(raw: unknown): raw is PuzzleOrigin {
  const o = raw as Partial<PuzzleOrigin> | null
  return (
    typeof o === 'object' &&
    o !== null &&
    Number.isInteger(o.seed) &&
    typeof o.variant === 'string' &&
    (o.daily === undefined || isDateKey(o.daily)) &&
    (o.friend === undefined ||
      (typeof o.friend === 'object' &&
        o.friend !== null &&
        typeof o.friend.result === 'string' &&
        (o.friend.kind === undefined || o.friend.kind === 'time' || o.friend.kind === 'score') &&
        (o.friend.distance === undefined || (Number.isFinite(o.friend.distance) && o.friend.distance >= 0)))) &&
    (o.speed === undefined || typeof o.speed === 'string')
  )
}

function read(): Origins {
  return load<Origins>(KEY, {}, (raw) => {
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return undefined
    return Object.fromEntries(Object.entries(raw).filter(([, origin]) => isOrigin(origin)))
  })
}

/** Remembers where the next game of `game` comes from. */
export function setOrigin(game: GameId, origin: PuzzleOrigin): void {
  save(KEY, { ...read(), [game]: origin })
}

/** Where the game with `seed` came from (a link or the daily), or `null`. */
export function originOf(game: GameId, seed: number | undefined): PuzzleOrigin | null {
  if (seed === undefined) return null
  const origin = read()[game]
  return origin && origin.seed === seed ? origin : null
}

/** Moves the origin to another seed (a card game turns the daily seed into its final, solvable deal). */
export function moveOrigin(game: GameId, from: number, to: number): void {
  const origin = originOf(game, from)
  if (origin) setOrigin(game, { ...origin, seed: to })
}

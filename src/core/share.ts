/**
 * Sharing: the app link (home screen) and the result of a game as a challenge link.
 *
 * Shares via the device's share sheet (Web Share API) or, where that is not available,
 * copies the text and link to the clipboard.
 */
import { gameSlug } from '@/games/slugs'
import type { GameDescriptor, GameId } from '@/games/types'
import { computed, getCurrentInstance } from 'vue'
import { dailyResult, dailySeed, isDateKey } from './daily'
import { formatDuration, formatNumber } from './format'
import { locale } from './i18n'
import { decodeSeed, encodeSeed } from './seeded'
import { LOCALE_PREFIX } from './site'
import type { RouteLocationNormalizedLoaded } from 'vue-router'

export type ShareOutcome = 'shared' | 'cancelled' | 'copied' | 'failed'

/** Public URL of the app (e.g. https://riddles.niedermaier.bayern/). */
export function appUrl(): string {
  return new URL(import.meta.env.BASE_URL, window.location.origin).href
}

/** URL of a page of the app in a language (`stars/` → …/de/stars/ for German). */
function localizedUrl(path: string): string {
  return new URL(`${LOCALE_PREFIX[locale.value]}${path}`, appUrl()).href
}

/**
 * Whether the device is an Apple one (iPhone, iPad, Mac). iPadOS reports itself as a Mac,
 * so the platform string is enough. Used to pick the share icon users know from their OS:
 * a box with an upward arrow on Apple devices, three connected nodes elsewhere.
 */
export function isApplePlatform(nav: Pick<Navigator, 'userAgent' | 'platform'> = navigator): boolean {
  const data = (nav as { userAgentData?: { platform?: string } }).userAgentData
  const platform = data?.platform || nav.platform || ''
  return /mac|iphone|ipad|ipod/i.test(platform) || /iphone|ipad|ipod|macintosh/i.test(nav.userAgent)
}

/** Shares a link with a title and text; falls back to copying "text link". */
export async function shareLink(url: string, title: string, text: string): Promise<ShareOutcome> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
      // fall back to copying
    }
  }
  try {
    await navigator.clipboard.writeText(text ? `${text} ${url}` : url)
    return 'copied'
  } catch {
    return 'failed'
  }
}

/** The lobby of a game, in the current language. */
export const gameUrl = (game: GameId): string => localizedUrl(`${gameSlug(game)}/`)

export async function shareApp(title: string, text: string): Promise<ShareOutcome> {
  const url = appUrl()
  if (typeof navigator.share === 'function') return shareLink(url, title, text)
  // The plain app link is what people expect in the clipboard here.
  try {
    await navigator.clipboard.writeText(url)
    return 'copied'
  } catch {
    return 'failed'
  }
}

// --- Challenges ------------------------------------------------------------------------

/** What a finished game shares: game, variant (difficulty/mode) and the result. */
export interface ResultShare {
  game: GameId
  /** Statistics variant, e.g. `easy`, `mini-hard`, `4x4`, `draw1`. */
  variant: string
  /** Formatted result (time like `3:09` or points like `12,340`), if any. */
  result?: string
  kind?: 'time' | 'score'
  /** A new personal best – the shared image shows a badge. */
  newBest?: boolean
  /**
   * The puzzle's seed (games with shared puzzles, plan 19): the friend can play the very same
   * puzzle. Goes with the generator `version`; `daily` marks the daily puzzle of that date.
   */
  seed?: number
  version?: number
  daily?: string
  /** Cave Flyer: metres flown (a marker in the friend's grotto) and the speed. */
  distance?: number
  speed?: string
}

export interface Challenge {
  variant: string
  result?: string
  kind?: 'time' | 'score'
  /** The very same puzzle (see `ResultShare`). */
  seed?: number
  version?: number
  daily?: string
  distance?: number
  speed?: string
}

/**
 * Link into the game's lobby with the challenge in the query, in the sharer's language
 * (the link preview shows that language). The lobby highlights the variant – it never
 * starts a game by itself, so a link cannot replace a running game. With a seed, the lobby
 * offers to play the very same puzzle (`?seed=…&gv=…`, plan 19).
 * Installed as an app (Android/Chrome), links inside the app's scope open in the app.
 */
export function challengeUrl(share: ResultShare): string {
  const query = new URLSearchParams({ challenge: share.variant })
  if (share.result) query.set('result', share.result)
  if (share.kind) query.set('kind', share.kind)
  if (share.seed !== undefined && share.version !== undefined) {
    query.set('seed', encodeSeed(share.seed))
    query.set('gv', String(share.version))
    if (share.daily) query.set('daily', share.daily)
    if (share.distance !== undefined) query.set('d', String(Math.max(0, Math.round(share.distance))))
    if (share.speed) query.set('speed', share.speed)
  }
  return `${gameUrl(share.game)}?${query.toString()}`
}

/**
 * A finished daily as a share (the lobby's daily card, after the result dialog is gone): the
 * puzzle with the seed it was played with – or, for results of older versions, the daily seed
 * itself – and the version it was made with, so a friend gets the very same puzzle.
 */
export function dailyShare(game: GameDescriptor, date: string): ResultShare | undefined {
  const seeded = game.seeded
  const done = seeded ? dailyResult(game.id, date) : undefined
  if (!seeded || !done) return undefined
  return {
    game: game.id,
    variant: done.variant ?? seeded.daily,
    result: done.kind === 'time' ? formatDuration(done.value) : formatNumber(done.value),
    kind: done.kind,
    seed: done.seed ?? dailySeed(game.id, done.variant ?? seeded.daily, date),
    version: done.version,
    daily: date,
    // The daily grotto is flown at the normal speed.
    ...(game.id === 'caveflyer' ? { speed: 'normal' } : {}),
    ...(done.distance !== undefined ? { distance: done.distance } : {}),
  }
}

/** A result from a link is shown in the lobby: only short times / numbers are accepted. */
const RESULT_PATTERN = /^[\d:.,'’ ]{1,14}$/

/** Reads and validates a challenge from the query of a lobby route. */
export function parseChallenge(
  query: Record<string, unknown>,
  variants: readonly string[],
): Challenge | null {
  const variant = query.challenge
  if (typeof variant !== 'string' || !variants.includes(variant)) return null
  const result = typeof query.result === 'string' && RESULT_PATTERN.test(query.result) ? query.result.trim() : undefined
  const kind = query.kind === 'time' || query.kind === 'score' ? query.kind : undefined
  const challenge: Challenge = { variant, result, kind }
  const seed = decodeSeed(query.seed)
  const version = typeof query.gv === 'string' && /^\d{1,4}$/.test(query.gv) ? Number(query.gv) : undefined
  if (seed !== undefined && version !== undefined) {
    challenge.seed = seed
    challenge.version = version
    if (isDateKey(query.daily)) challenge.daily = query.daily
    if (typeof query.d === 'string' && /^\d{1,6}$/.test(query.d)) challenge.distance = Number(query.d)
    if (typeof query.speed === 'string' && /^[a-z]{1,10}$/.test(query.speed)) challenge.speed = query.speed
  }
  return challenge
}

/** The current route, or undefined outside a router (component tests). */
export function useCurrentRoute() {
  const instance = getCurrentInstance()
  return computed(
    () => (instance?.proxy as { $route?: RouteLocationNormalizedLoaded } | null)?.$route,
  )
}

/** Variant named by the `challenge` query of the current route (a shared result link). */
export function useChallengeVariant() {
  const route = useCurrentRoute()
  return computed(() => {
    const challenge = route.value?.query.challenge
    return typeof challenge === 'string' ? challenge : undefined
  })
}

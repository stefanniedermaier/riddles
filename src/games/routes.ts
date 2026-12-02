import type { RouteComponent, RouteLocationNormalized, RouteLocationRaw, RouteRecordRaw } from 'vue-router'

import { gameSlug } from './slugs'

/** The part of a route the props are made of. */
export type RouteValues = Pick<RouteLocationNormalized, 'params' | 'query'>

type Lazy = () => Promise<RouteComponent | { default: RouteComponent }>

/** The route values a play view gets as props. */
export interface PlayRouteProps {
  /** `?new=<variant>`: start a new game of that variant (without it: resume). */
  newGame?: string
  /** With `?new=`: `?seed=<base 36>` – this very puzzle (a shared link or the daily, plan 19). */
  seed?: string
  /** With `?seed=`: the daily puzzle of this date (card games turn its seed into a solvable deal). */
  daily?: string
}

export const queryString = (value: unknown): string | undefined => (typeof value === 'string' ? value : undefined)

/**
 * Props of a play view: its path params (like `props: true`) plus `?new=` as `newGame` (and
 * `?seed=` / `?daily=` with it).
 * Query values are not covered by `props: true`, hence a function. The views never read the
 * route themselves.
 */
export function playProps(route: RouteValues): Record<string, unknown> & PlayRouteProps {
  return {
    ...route.params,
    newGame: queryString(route.query.new),
    seed: queryString(route.query.seed),
    daily: queryString(route.query.daily),
  }
}

/**
 * The two routes of most games: the lobby `/<slug>` (named `<id>`) and the play view
 * `/<slug>/play` (`<id>-play`; `?new=<variant>` starts a new game, without it the saved one
 * is resumed). The play view gets the route values as props (`playProps`). The slug is the
 * id unless the game was renamed (`slugs.ts`); the old addresses then redirect.
 *
 * The loaders stay literal `() => import('./…')` calls in each game's `routes.ts`, so every
 * view gets its own chunk.
 */
export function standardRoutes(
  id: string,
  lobby: Lazy,
  play: Lazy,
  props: (route: RouteValues) => Record<string, unknown> = playProps,
): RouteRecordRaw[] {
  const slug = gameSlug(id)
  const routes: RouteRecordRaw[] = [
    { path: `/${slug}`, name: id, component: lobby },
    { path: `/${slug}/play`, name: `${id}-play`, component: play, props },
  ]
  if (slug !== id) {
    // Links of older versions (e.g. shared challenges) keep working.
    routes.push(
      { path: `/${id}`, redirect: (to) => ({ name: id, query: to.query }) },
      { path: `/${id}/play`, redirect: (to) => ({ name: `${id}-play`, query: to.query }) },
    )
  }
  return routes
}

/**
 * The tutorial of a game (plan 28): `/<slug>/tutorial`, named `<id>-tutorial`. It saves nothing,
 * so it needs no guard and no props.
 */
export function tutorialRoute(id: string, view: Lazy): RouteRecordRaw {
  return { path: `/${gameSlug(id)}/tutorial`, name: `${id}-tutorial`, component: view }
}

/**
 * Router guard: `?new=` (and `?seed=` / `?daily=` with it) starts a new game and so replaces
 * the saved one – it only counts when the app navigated there itself (lobby buttons, the
 * daily, a challenge accepted in the lobby). Opened from outside – the first navigation of a
 * page load, e.g. a link that the installed app captures – it leads to the game's lobby
 * instead, which never discards a saved game. Returns the redirect, or `undefined` to go on.
 */
export function guardNewGameLink(to: RouteValues & Pick<RouteLocationNormalized, 'name'>, from: Pick<RouteLocationNormalized, 'matched'>): RouteLocationRaw | undefined {
  // Only the start location (before the first navigation) has no matched records.
  const initial = from.matched.length === 0
  if (!initial || typeof to.name !== 'string' || !to.name.endsWith('-play') || to.query.new === undefined) return undefined
  return { name: to.name.slice(0, -'-play'.length), replace: true }
}

/** The play route of a given puzzle (plan 19): `<id>-play?new=<variant>&seed=…`. */
export const seededPlay =
  (id: string) =>
  (variant: string, query: Record<string, string>): RouteLocationRaw => ({ name: `${id}-play`, query: { new: variant, ...query } })

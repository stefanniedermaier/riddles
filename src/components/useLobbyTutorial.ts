import { ref } from 'vue'
import { useRouter, type RouteLocationRaw } from 'vue-router'

import { isTutorialDone, markTutorialDone } from '@/core/tutorial'
import type { GameId } from '@/games/types'

/**
 * The tutorial in a lobby (plan 28): the route for the *How to play* card (when the game has a
 * tutorial) and the offer before a first-time player's first game – once per game: starting
 * the tutorial or skipping it both count as done.
 */
export function useLobbyTutorial(game: GameId, hasPlayed: boolean) {
  const router = useRouter()
  const name = `${game}-tutorial`
  const route: RouteLocationRaw | undefined = router.hasRoute(name) ? { name } : undefined
  /** The start that waits behind the open offer. */
  const pendingStart = ref<(() => void) | null>(null)

  /** Runs `start`, or first offers the tutorial to a new player. */
  function beforeFirstGame(start: () => void): void {
    if (route && !hasPlayed && !isTutorialDone(game)) pendingStart.value = start
    else start()
  }

  function acceptOffer(): void {
    pendingStart.value = null
    markTutorialDone(game)
    if (route) void router.push(route)
  }

  function declineOffer(): void {
    const start = pendingStart.value
    pendingStart.value = null
    markTutorialDone(game)
    start?.()
  }

  return { route, pendingStart, beforeFirstGame, acceptOffer, declineOffer }
}

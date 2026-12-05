import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { isTutorialDone, markTutorialDone } from '@/core/tutorial';
/**
 * The tutorial in a lobby (plan 28): the route for the *How to play* card (when the game has a
 * tutorial) and the offer before a first-time player's first game – once per game: starting
 * the tutorial or skipping it both count as done.
 */
export function useLobbyTutorial(game, hasPlayed) {
    const router = useRouter();
    const name = `${game}-tutorial`;
    const route = router.hasRoute(name) ? { name } : undefined;
    /** The start that waits behind the open offer. */
    const pendingStart = ref(null);
    /** Runs `start`, or first offers the tutorial to a new player. */
    function beforeFirstGame(start) {
        if (route && !hasPlayed && !isTutorialDone(game))
            pendingStart.value = start;
        else
            start();
    }
    function acceptOffer() {
        pendingStart.value = null;
        markTutorialDone(game);
        if (route)
            void router.push(route);
    }
    function declineOffer() {
        const start = pendingStart.value;
        pendingStart.value = null;
        markTutorialDone(game);
        start?.();
    }
    return { route, pendingStart, beforeFirstGame, acceptOffer, declineOffer };
}

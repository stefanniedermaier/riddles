/**
 * The life cycle of an arcade game's play view (Snake, Merge, Cave Flyer, Bubbles, Blocks,
 * Shapes) – the counterpart of `usePuzzleSession` for games played in endless runs:
 *
 * - a new run (`?new=1`, given to the view as the `newGame` prop) or the saved run of the
 *   mode; without either the view goes back to the lobby. `?new=1` is dropped right away,
 *   so a reload resumes the run instead of starting another one;
 * - a run is saved only once it has its first move (`hasMoves`; an untouched run clears the
 *   slot, so merely opening a mode leaves no "Continue" behind) and counts as started
 *   (statistics) with that move (`countStart`); it is saved again when the page is hidden,
 *   on `pagehide` and when leaving;
 * - the app in the background or the window losing focus calls `pause`;
 * - the pause menu, rules and confirm dialogs, the result and timers that end with the view;
 * - a new game while a run is going on records the run being replaced (`abandon`).
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { dialogOpen } from './dialogs';
import { isTypingTarget } from './input';
import { returnTo } from './navigation';
import { getVariantStats, recordFinish, recordStart } from './stats';
export function useArcadeSession(options) {
    const { gameId, variant, slot } = options;
    const router = useRouter();
    const isNew = options.newGame === '1';
    /** The run the view starts with: a new one, the saved one, or `null` (back to the lobby). */
    const initial = isNew ? options.create() : slot.load();
    // Drop `?new=1` right away so a reload resumes this run instead of starting another one.
    if (isNew)
        void router.replace({ name: `${gameId}-play`, params: options.params ?? {} });
    const menuOpen = ref(false);
    const showRules = ref(false);
    const confirmNew = ref(false);
    const result = ref(null);
    // --- Saving and statistics --------------------------------------------------------------
    /** Saves the run – or clears the slot while it has no move yet. */
    function persist() {
        const run = options.snapshot();
        if (!run)
            return;
        if (options.hasMoves(run))
            slot.save(run);
        else
            slot.clear();
    }
    /** Call before the move is applied: the first move of a run counts it as started. */
    function countStart(run) {
        if (!options.hasMoves(run))
            recordStart(gameId, variant);
    }
    /** Records a finished (or abandoned) run's score. */
    function finish(score) {
        const before = getVariantStats(gameId, variant).bestScore;
        const { newBestScore } = recordFinish(gameId, variant, { score });
        return { newBest: newBestScore, improved: before === undefined || score > before, best: Math.max(before ?? 0, score) };
    }
    /** The best score of the mode, including the running score. */
    function best(score) {
        return computed(() => Math.max(getVariantStats(gameId, variant).bestScore ?? 0, score()));
    }
    // --- Timers that end with the view or the run --------------------------------------------
    const timers = new Set();
    /** Runs `fn` after `ms`, unless the view is gone or a new run started by then. */
    function later(fn, ms) {
        const id = setTimeout(() => {
            timers.delete(id);
            fn();
        }, ms);
        timers.add(id);
    }
    function clearTimers() {
        for (const id of timers)
            clearTimeout(id);
        timers.clear();
    }
    // --- New game and leaving ----------------------------------------------------------------
    function inProgress() {
        const run = options.snapshot();
        return run !== null && options.hasMoves(run);
    }
    /** Replaces the run on screen with `run` (no recording): dialogs close, timers end. */
    function replace(run) {
        clearTimers();
        menuOpen.value = false;
        confirmNew.value = false;
        result.value = null;
        options.restart(run);
        persist();
    }
    /** A new run; a run going on is recorded first. */
    function startNew() {
        if (inProgress())
            options.abandon?.();
        replace(options.create());
    }
    /** "New game" in the pause menu: asks first while a run is going on. */
    function requestNew() {
        if (options.confirmNew ? options.confirmNew() : inProgress()) {
            menuOpen.value = false;
            confirmNew.value = true;
        }
        else {
            startNew();
        }
    }
    function toMenu() {
        menuOpen.value = false;
        void returnTo(router, { name: gameId });
    }
    function toHome() {
        void returnTo(router, { name: 'home' });
    }
    // --- Life cycle --------------------------------------------------------------------------
    function onVisibilityChange() {
        if (!document.hidden)
            return;
        options.pause?.();
        persist();
    }
    function onBlur() {
        options.pause?.();
    }
    function onKeydown(event) {
        if (event.ctrlKey || event.metaKey || event.altKey || dialogOpen.value || isTypingTarget(event.target))
            return;
        options.onKeydown?.(event);
    }
    function onKeyup(event) {
        options.onKeyup?.(event);
    }
    let listening = false;
    onMounted(() => {
        if (!initial) {
            // Nothing to resume – back to the lobby.
            void router.replace({ name: gameId });
            return;
        }
        if (isNew)
            persist(); // drops an older, replaced save of this mode
        listening = true;
        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('pagehide', persist);
        window.addEventListener('blur', onBlur);
        window.addEventListener('keydown', onKeydown);
        window.addEventListener('keyup', onKeyup);
    });
    onBeforeUnmount(() => {
        clearTimers();
        if (!listening)
            return;
        persist();
        document.removeEventListener('visibilitychange', onVisibilityChange);
        window.removeEventListener('pagehide', persist);
        window.removeEventListener('blur', onBlur);
        window.removeEventListener('keydown', onKeydown);
        window.removeEventListener('keyup', onKeyup);
    });
    return {
        initial,
        isNew,
        menuOpen,
        showRules,
        confirmNew,
        result,
        persist,
        countStart,
        finish,
        best,
        later,
        clearTimers,
        replace,
        startNew,
        requestNew,
        toMenu,
        toHome,
    };
}
